"use client";

import { useCallback, useSyncExternalStore } from "react";

export const COZY_TEA_MOTION_KEY = "happy-joy:cozy-tea:motion";

export type ManualMotion = "on" | "off";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Unknown or missing stored values fall back to allowing motion. */
export function parseManualMotion(raw: string | null): ManualMotion {
  return raw === "off" ? "off" : "on";
}

/** Motion runs only when the player allows it and the system does not object. */
export function isMotionAllowed(
  manual: ManualMotion | null,
  systemReducesMotion: boolean,
): boolean {
  return manual === "on" && !systemReducesMotion;
}

// --- Manual preference (localStorage, with an in-memory fallback) ----------

type MotionStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * Holds the manual preference. localStorage is the source of truth while it
 * works. Only when saving fails does the player's latest choice override what
 * storage reports, and that unsaved choice is dropped again by the next
 * successful save or by an external change (another tab setting, removing or
 * clearing the preference).
 */
export function createManualMotionStore(getStorage: () => MotionStorage) {
  let unsavedChoice: ManualMotion | null = null;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  return {
    read(): ManualMotion {
      if (unsavedChoice !== null) {
        return unsavedChoice;
      }

      try {
        return parseManualMotion(getStorage().getItem(COZY_TEA_MOTION_KEY));
      } catch {
        // Storage can be blocked (privacy settings, sandboxed frames).
        return "on";
      }
    },

    write(value: ManualMotion) {
      try {
        getStorage().setItem(COZY_TEA_MOTION_KEY, value);
        unsavedChoice = null;
      } catch {
        // Keep the choice for this session; it just won't persist.
        unsavedChoice = value;
      }

      notify();
    },

    /**
     * Applies a localStorage change made elsewhere. `key` is null when the
     * whole storage area was cleared.
     */
    handleExternalChange(key: string | null) {
      if (key !== null && key !== COZY_TEA_MOTION_KEY) {
        return;
      }

      unsavedChoice = null;
      notify();
    },

    listen(listener: () => void) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}

const manualStore = createManualMotionStore(() => window.localStorage);

function isLocalStorageEvent(event: StorageEvent) {
  try {
    return event.storageArea === window.localStorage;
  } catch {
    return false;
  }
}

function subscribeManual(listener: () => void) {
  const unlisten = manualStore.listen(listener);

  const onStorage = (event: StorageEvent) => {
    if (isLocalStorageEvent(event)) {
      manualStore.handleExternalChange(event.key);
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    unlisten();
    window.removeEventListener("storage", onStorage);
  };
}

const readManual = () => manualStore.read();

// --- System preference (prefers-reduced-motion) ------------------------------

function subscribeSystem(listener: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);

  query.addEventListener("change", listener);

  return () => query.removeEventListener("change", listener);
}

function readSystem() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Cozy Tea Corner's shared motion preference.
 *
 * `manual` is `null` until it has been read on the client (server render and
 * hydration), during which `motionEnabled` stays false so nothing animates
 * before a saved "off" preference is known.
 */
export function useCozyTeaMotion() {
  const manual = useSyncExternalStore<ManualMotion | null>(
    subscribeManual,
    readManual,
    () => null,
  );
  const systemReducesMotion = useSyncExternalStore(
    subscribeSystem,
    readSystem,
    () => false,
  );

  const setManual = useCallback((value: ManualMotion) => {
    manualStore.write(value);
  }, []);

  return {
    manual,
    resolved: manual !== null,
    systemReducesMotion,
    motionEnabled: isMotionAllowed(manual, systemReducesMotion),
    setManual,
  };
}
