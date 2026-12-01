import { describe, expect, it } from "vitest";

import {
  COZY_TEA_MOTION_KEY,
  createManualMotionStore,
  isMotionAllowed,
  parseManualMotion,
} from "./useCozyTeaMotion";

describe("parseManualMotion", () => {
  it("allows motion when nothing is saved", () => {
    expect(parseManualMotion(null)).toBe("on");
  });

  it.each(["on", "off"] as const)("restores a saved %s preference", (value) => {
    expect(parseManualMotion(value)).toBe(value);
  });

  it.each(["", "OFF", "false", "0", "{}", "reduce"])(
    "treats the invalid value %j as allowing motion",
    (value) => {
      expect(parseManualMotion(value)).toBe("on");
    },
  );
});

describe("isMotionAllowed", () => {
  it.each([
    ["on", false, true],
    ["on", true, false],
    ["off", false, false],
    ["off", true, false],
    [null, false, false],
    [null, true, false],
  ] as const)(
    "manual %s with system reduced motion %s → %s",
    (manual, systemReducesMotion, expected) => {
      expect(isMotionAllowed(manual, systemReducesMotion)).toBe(expected);
    },
  );
});

describe("COZY_TEA_MOTION_KEY", () => {
  it("is namespaced to the game", () => {
    expect(COZY_TEA_MOTION_KEY).toBe("happy-joy:cozy-tea:motion");
  });
});

/** In-memory storage whose reads and writes can be made to fail. */
function fakeStorage(initial: string | null = null) {
  const state = {
    value: initial,
    failReads: false,
    failWrites: false,
  };

  return {
    state,
    storage: {
      getItem(key: string) {
        if (state.failReads) throw new Error("blocked");
        return key === COZY_TEA_MOTION_KEY ? state.value : null;
      },
      setItem(key: string, value: string) {
        if (state.failWrites) throw new Error("quota exceeded");
        if (key === COZY_TEA_MOTION_KEY) state.value = value;
      },
    },
  };
}

describe("createManualMotionStore", () => {
  it("allows motion when nothing is saved", () => {
    const { storage } = fakeStorage();

    expect(createManualMotionStore(() => storage).read()).toBe("on");
  });

  it("persists a choice when storage works", () => {
    const { storage, state } = fakeStorage();
    const store = createManualMotionStore(() => storage);

    store.write("off");

    expect(state.value).toBe("off");
    expect(store.read()).toBe("off");
  });

  it("keeps the latest choice when saving fails but reading still works", () => {
    const { storage, state } = fakeStorage("on");
    const store = createManualMotionStore(() => storage);

    state.failWrites = true;
    store.write("off");

    expect(state.value).toBe("on");
    expect(store.read()).toBe("off");
  });

  it("keeps the latest choice when storage is fully blocked", () => {
    const { storage, state } = fakeStorage();
    const store = createManualMotionStore(() => storage);

    state.failReads = true;
    state.failWrites = true;

    expect(store.read()).toBe("on");

    store.write("off");

    expect(store.read()).toBe("off");
  });

  it("returns to stored values once saving works again", () => {
    const { storage, state } = fakeStorage("on");
    const store = createManualMotionStore(() => storage);

    state.failWrites = true;
    store.write("off");
    state.failWrites = false;
    store.write("on");
    state.value = "off"; // e.g. changed by another tab

    expect(store.read()).toBe("off");
  });

  it("follows another tab changing the preference over an unsaved choice", () => {
    const { storage, state } = fakeStorage("on");
    const store = createManualMotionStore(() => storage);

    state.failWrites = true;
    store.write("off");
    state.value = "on";
    store.handleExternalChange(COZY_TEA_MOTION_KEY);

    expect(store.read()).toBe("on");
  });

  it.each([
    ["removing the preference", COZY_TEA_MOTION_KEY],
    ["clearing all storage", null],
  ])("falls back to the default after another tab is %s", (_, key) => {
    const { storage, state } = fakeStorage("off");
    const store = createManualMotionStore(() => storage);

    state.failWrites = true;
    store.write("off");
    state.value = null;
    store.handleExternalChange(key);

    expect(store.read()).toBe("on");
  });

  it("ignores changes to unrelated keys", () => {
    const { storage, state } = fakeStorage("on");
    const store = createManualMotionStore(() => storage);

    state.failWrites = true;
    store.write("off");
    store.handleExternalChange("some-other-key");

    expect(store.read()).toBe("off");
  });

  it("notifies listeners for its own and relevant external changes only", () => {
    const { storage } = fakeStorage();
    const store = createManualMotionStore(() => storage);
    let calls = 0;
    const unlisten = store.listen(() => calls++);

    store.write("off");
    store.handleExternalChange(COZY_TEA_MOTION_KEY);
    store.handleExternalChange(null);
    store.handleExternalChange("some-other-key");
    unlisten();
    store.write("on");

    expect(calls).toBe(3);
  });
});
