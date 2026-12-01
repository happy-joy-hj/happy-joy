import { describe, expect, it } from "vitest";

import {
  SENCHA_MATCH_FEEDBACK,
  celsiusToFahrenheit,
  evaluateSenchaBrew,
  explainSenchaBrew,
  fahrenheitToCelsius,
  getMochiDialogContent,
  getMochiExpression,
  getMochiMotionOwners,
  INITIAL_MOCHI_REACTION,
  nextMochiReaction,
} from "./cozy-tea";

import type { SenchaBrewResult } from "./cozy-tea";

describe("evaluateSenchaBrew", () => {
  it.each([
    [70, 1, "gentle", "ideal"],
    [70, 3, "fuller", "close"],
    [70, 5, "strong", "different"],
    [85, 1, "brisk", "close"],
    [85, 3, "strong", "different"],
    [85, 5, "intense", "different"],
    [100, 1, "brisk", "different"],
    [100, 3, "intense", "different"],
    [100, 5, "intense", "different"],
  ] as const)(
    "evaluates %i°C for %i minute(s)",
    (temperature, steepMinutes, flavor, match) => {
      expect(evaluateSenchaBrew(temperature, steepMinutes)).toEqual({
        flavor,
        match,
      });
    },
  );

  it("returns consistent results for identical inputs", () => {
    const first = evaluateSenchaBrew(70, 1);
    const second = evaluateSenchaBrew(70, 1);

    expect(first).toEqual(second);
  });
});

describe("celsiusToFahrenheit", () => {
  it.each([
    [70, 158],
    [85, 185],
    [100, 212],
  ])("converts %i°C to %i°F", (celsius, fahrenheit) => {
    expect(celsiusToFahrenheit(celsius)).toBe(fahrenheit);
  });
});

describe("fahrenheitToCelsius", () => {
  it.each([
    [158, 70],
    [185, 85],
    [212, 100],
  ])("converts %i°F to %i°C", (fahrenheit, celsius) => {
    expect(fahrenheitToCelsius(fahrenheit)).toBeCloseTo(celsius);
  });
});

describe("temperature conversion round trip", () => {
  it("preserves the original temperature", () => {
    const originalCelsius = 72.5;
    const fahrenheit = celsiusToFahrenheit(originalCelsius);
    const convertedBack = fahrenheitToCelsius(fahrenheit);

    expect(convertedBack).toBeCloseTo(originalCelsius);
  });
});

describe("explainSenchaBrew", () => {
  it.each([
    [70, 1, "one-minute"],
    [70, 3, "Three minutes"],
    [70, 5, "Five minutes"],
    [85, 1, "one-minute"],
    [85, 3, "Three minutes"],
    [85, 5, "Five minutes"],
    [100, 1, "one-minute"],
    [100, 3, "Three minutes"],
    [100, 5, "Five minutes"],
  ] as const)(
    "explains %i°C for %i minute(s)",
    (temperature, steepMinutes, expectedSteepDescription) => {
      const explanation = explainSenchaBrew(temperature, steepMinutes);

      expect(explanation).toContain(`${temperature}°C`);
      expect(explanation).toContain(expectedSteepDescription);
    },
  );
});

describe("getMochiExpression", () => {
  const previousResult: SenchaBrewResult = {
    flavor: "gentle",
    match: "ideal",
  };

  it("is welcoming in Preparation before any brew", () => {
    expect(getMochiExpression("preparation", null)).toBe("preparation");
  });

  it("stays welcoming in Preparation after a previous brew", () => {
    expect(getMochiExpression("preparation", previousResult)).toBe(
      "preparation",
    );
  });

  it("anticipates the tea while brewing without a previous brew", () => {
    expect(getMochiExpression("brewing", null)).toBe("brewing");
  });

  it("anticipates the tea while brewing after a previous brew", () => {
    expect(getMochiExpression("brewing", previousResult)).toBe("brewing");
  });

  it.each(["ideal", "close", "different"] as const)(
    "reacts to a %s match in the Result view",
    (match) => {
      expect(getMochiExpression("result", { flavor: "strong", match })).toBe(
        match,
      );
    },
  );

  it("falls back to Preparation if the Result view has no result", () => {
    expect(getMochiExpression("result", null)).toBe("preparation");
  });

  it("matches the result category for every sencha brew", () => {
    for (const temperature of [70, 85, 100] as const) {
      for (const steepMinutes of [1, 3, 5] as const) {
        const result = evaluateSenchaBrew(temperature, steepMinutes);

        expect(getMochiExpression("result", result)).toBe(result.match);
      }
    }
  });
});

describe("nextMochiReaction", () => {
  it("greets the player when the game opens", () => {
    expect(INITIAL_MOCHI_REACTION.reaction).toBe("preparation");
  });

  it("anticipates the tea when a brew starts", () => {
    expect(
      nextMochiReaction(INITIAL_MOCHI_REACTION, { type: "brew-started" })
        .reaction,
    ).toBe("brewing");
  });

  it.each([
    [70, 1, "ideal"],
    [70, 3, "close"],
    [100, 5, "different"],
  ] as const)(
    "reacts to a %i°C %i-minute brew with %s",
    (temperature, steepMinutes, reaction) => {
      const result = evaluateSenchaBrew(temperature, steepMinutes);

      expect(
        nextMochiReaction(INITIAL_MOCHI_REACTION, {
          type: "brew-completed",
          result,
        }).reaction,
      ).toBe(reaction);
    },
  );

  it("greets again for a new cup", () => {
    const afterResult = nextMochiReaction(INITIAL_MOCHI_REACTION, {
      type: "brew-completed",
      result: evaluateSenchaBrew(70, 1),
    });

    expect(nextMochiReaction(afterResult, { type: "new-cup" }).reaction).toBe(
      "preparation",
    );
  });

  it("gives repeated identical brews a new identity every time", () => {
    const result = evaluateSenchaBrew(70, 1);
    let event = INITIAL_MOCHI_REACTION;
    const ids = [event.id];

    for (let cup = 0; cup < 3; cup++) {
      event = nextMochiReaction(event, { type: "brew-started" });
      ids.push(event.id);
      event = nextMochiReaction(event, { type: "brew-completed", result });
      ids.push(event.id);

      expect(event.reaction).toBe("ideal");

      event = nextMochiReaction(event, { type: "new-cup" });
      ids.push(event.id);
    }

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("does not modify the previous event", () => {
    const previous = { ...INITIAL_MOCHI_REACTION };

    nextMochiReaction(previous, { type: "new-cup" });

    expect(previous).toEqual(INITIAL_MOCHI_REACTION);
  });
});

describe("getMochiDialogContent", () => {
  it("shows Mochi's order while preparing", () => {
    expect(getMochiDialogContent("preparation")).toEqual({
      heading: "Mochi's order",
      message: expect.stringContaining("smooth, gentle green tea"),
      dismissLabel: "Back to preparing",
    });
  });

  it("shows anticipation while brewing", () => {
    const content = getMochiDialogContent("brewing");

    expect(content.heading).toBe("Mochi is waiting for her tea...");
    expect(content.dismissLabel).toBe("Continue brewing");
  });

  it.each(["ideal", "close", "different"] as const)(
    "reuses the approved %s feedback",
    (match) => {
      expect(getMochiDialogContent(match)).toEqual({
        heading: SENCHA_MATCH_FEEDBACK[match].title,
        message: SENCHA_MATCH_FEEDBACK[match].description,
        dismissLabel: "Continue",
      });
    },
  );

  it("only ever offers dismissal, never a gameplay action", () => {
    const gameplayActions = /new cup|brew tea|brew again|°|min/i;

    for (const expression of [
      "preparation",
      "brewing",
      "ideal",
      "close",
      "different",
    ] as const) {
      expect(getMochiDialogContent(expression).dismissLabel).not.toMatch(
        gameplayActions,
      );
    }
  });
});

describe("getMochiMotionOwners", () => {
  it("lets the main game animate while the dialog is closed", () => {
    expect(getMochiMotionOwners(true, false)).toEqual({
      background: true,
      dialog: false,
    });
  });

  it("moves all motion to the dialog while it is open", () => {
    expect(getMochiMotionOwners(true, true)).toEqual({
      background: false,
      dialog: true,
    });
  });

  it.each([false, true])(
    "lets nothing animate when motion is off (dialog open=%s)",
    (isDialogOpen) => {
      expect(getMochiMotionOwners(false, isDialogOpen)).toEqual({
        background: false,
        dialog: false,
      });
    },
  );

  it("never lets both places animate at once", () => {
    for (const motion of [false, true]) {
      for (const open of [false, true]) {
        const owners = getMochiMotionOwners(motion, open);

        expect(owners.background && owners.dialog).toBe(false);
      }
    }
  });
});

describe("a brew inside one dialog", () => {
  it("gives brewing and the result separate events to play in turn", () => {
    const started = nextMochiReaction(INITIAL_MOCHI_REACTION, {
      type: "brew-started",
    });
    const completed = nextMochiReaction(started, {
      type: "brew-completed",
      result: evaluateSenchaBrew(85, 3),
    });

    expect([started.reaction, completed.reaction]).toEqual([
      "brewing",
      "different",
    ]);
    expect(completed.id).toBeGreaterThan(started.id);
  });

  it("hands the result back to the main game after an early dismissal", () => {
    // Open while brewing, closed before the result arrives.
    expect(getMochiMotionOwners(true, true).dialog).toBe(true);
    expect(getMochiMotionOwners(true, false)).toEqual({
      background: true,
      dialog: false,
    });
  });
});

describe("brew completions as dialog events", () => {
  it("gives each completion of the same brew its own event", () => {
    const result = evaluateSenchaBrew(70, 1);
    const first = nextMochiReaction(INITIAL_MOCHI_REACTION, {
      type: "brew-completed",
      result,
    });
    const restarted = nextMochiReaction(
      nextMochiReaction(first, { type: "new-cup" }),
      { type: "brew-started" },
    );
    const second = nextMochiReaction(restarted, {
      type: "brew-completed",
      result,
    });

    expect(second.reaction).toBe(first.reaction);
    expect(second.id).not.toBe(first.id);
  });
});
