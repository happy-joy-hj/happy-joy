import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import MochiCharacter from "./mochi-character";
import styles from "./mochi-character.module.css";
import { MOCHI_EXPRESSIONS, type MochiExpression } from "./mochi-expressions";

type MochiProps = Parameters<typeof MochiCharacter>[0];

function render(props: MochiProps = {}) {
  return renderToStaticMarkup(createElement(MochiCharacter, props));
}

function accessoryOf(markup: string) {
  return markup.match(/data-accessory="([^"]+)"/)?.[1] ?? null;
}

const EXPECTED_ACCESSORIES: Record<MochiExpression, string | null> = {
  preparation: null,
  brewing: "teapot",
  ideal: "teacup",
  close: "teacup",
  different: "teacup",
};

describe("MochiCharacter", () => {
  it("defaults to the preparation expression", () => {
    const markup = render();

    expect(markup).toContain('data-expression="preparation"');
    expect(accessoryOf(markup)).toBeNull();
    expect(markup).toContain('data-pose="resting"');
  });

  it.each(MOCHI_EXPRESSIONS)(
    "renders the %s expression with its accessory",
    (expression) => {
      const markup = render({ expression });

      expect(markup).toContain(`data-expression="${expression}"`);
      expect(markup).toContain('data-part="character"');
      expect(markup).toContain('data-part="face"');
      expect(accessoryOf(markup)).toBe(EXPECTED_ACCESSORIES[expression]);
    },
  );

  it("gives each expression a distinct face", () => {
    const faces = MOCHI_EXPRESSIONS.map((expression) => {
      const markup = render({ expression });
      const eyes = markup.match(/data-part="eyes" data-style="([^"]+)"/)?.[1];
      const mouth = markup.match(/data-part="mouth" data-style="([^"]+)"/)?.[1];
      return `${eyes}/${mouth}`;
    });

    expect(new Set(faces).size).toBe(MOCHI_EXPRESSIONS.length);
  });

  it("keeps the ground shadow outside the character group", () => {
    const markup = render({ expression: "ideal" });

    expect(markup.indexOf('data-part="ground-shadow"')).toBeLessThan(
      markup.indexOf('data-part="character"'),
    );
    expect(markup.match(/data-part="ground-shadow"/g)).toHaveLength(1);
  });

  it("is decorative by default", () => {
    const markup = render();

    expect(markup).toContain('aria-hidden="true"');
    expect(markup).not.toContain("role=");
    expect(markup).not.toContain("<title");
  });

  it("is labelled when a title is provided", () => {
    const markup = render({ title: "Mochi smiling" });
    const labelledBy = markup.match(/aria-labelledby="([^"]+)"/)?.[1];

    expect(markup).toContain('role="img"');
    expect(markup).not.toContain("aria-hidden");
    expect(labelledBy).toBeTruthy();
    expect(markup).toContain(`<title id="${labelledBy}">Mochi smiling</title>`);
  });

  it("keeps SVG definition ids unique across instances", () => {
    const markup = renderToStaticMarkup(
      createElement(
        Fragment,
        null,
        ...MOCHI_EXPRESSIONS.map((expression) =>
          createElement(MochiCharacter, { key: expression, expression }),
        ),
        createElement(MochiCharacter, { key: "duplicate" }),
      ),
    );

    const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);

    const references = [...markup.matchAll(/url\(#([^)]+)\)/g)].map(
      ([, id]) => id,
    );
    expect(references.length).toBeGreaterThan(0);
    for (const reference of references) {
      expect(ids).toContain(reference);
    }
  });
});

/** Number of <g> groups enclosing the tag that contains `index`. */
function groupDepthAt(markup: string, index: number) {
  const before = markup.slice(0, markup.lastIndexOf("<", index));
  return (
    (before.match(/<g[\s>]/g)?.length ?? 0) -
    (before.match(/<\/g>/g)?.length ?? 0)
  );
}

function elementWithPart(markup: string, part: string) {
  return markup.match(new RegExp(`<g[^>]*data-part="${part}"[^>]*>`))?.[0];
}

describe("MochiCharacter idle animation hooks", () => {
  it.each(MOCHI_EXPRESSIONS)(
    "enables breathing and the shadow for %s",
    (expression) => {
      const markup = render({ expression, className: "size-14" });

      expect(markup).toMatch(
        new RegExp(`<svg[^>]*class="${styles.idle} size-14"`),
      );
      expect(elementWithPart(markup, "idle")).toContain(styles.breathe);
      expect(elementWithPart(markup, "ground-shadow")).toContain(styles.shadow);
    },
  );

  it.each(["preparation", "brewing", "close", "different"] as const)(
    "blinks the open eyes for %s",
    (expression) => {
      expect(elementWithPart(render({ expression }), "eyes")).toContain(
        styles.blink,
      );
    },
  );

  it("does not blink the closed Ideal eyes", () => {
    const markup = render({ expression: "ideal" });

    expect(elementWithPart(markup, "eyes")).not.toContain(styles.blink);
    expect(markup).not.toContain(styles.blink);
  });

  it("animates steam only while brewing", () => {
    for (const expression of MOCHI_EXPRESSIONS) {
      const steamCount = render({ expression }).split(styles.steam).length - 1;

      expect(steamCount).toBe(expression === "brewing" ? 2 : 0);
    }
  });

  it("breathes with the held teacup but keeps the teapot stationary", () => {
    const cupMarkup = render({ expression: "ideal" });
    const idleStart = cupMarkup.indexOf('data-part="idle"');
    const cupStart = cupMarkup.indexOf('data-accessory="teacup"');

    expect(idleStart).toBeGreaterThan(-1);
    expect(cupStart).toBeGreaterThan(idleStart);
    expect(groupDepthAt(cupMarkup, cupStart)).toBeGreaterThanOrEqual(2);

    const potMarkup = render({ expression: "brewing" });
    const potStart = potMarkup.indexOf('data-accessory="teapot"');

    expect(potStart).toBeGreaterThan(-1);
    expect(groupDepthAt(potMarkup, potStart)).toBe(0);
  });
});

describe("MochiCharacter reaction hooks", () => {
  it("sets up the outer character group for reactions, apart from breathing", () => {
    const markup = render({ reaction: { reaction: "preparation", id: 1 } });
    const character = elementWithPart(markup, "character");
    const idle = elementWithPart(markup, "idle");

    expect(character).toContain(styles.reactionCharacter);
    expect(character).not.toContain(styles.breathe);
    expect(idle).toContain(styles.breathe);
    expect(idle).not.toContain(styles.reactionCharacter);
  });

  it("gives the shadow ellipse its own reaction hook apart from the idle shadow", () => {
    const markup = render();

    expect(elementWithPart(markup, "ground-shadow")).not.toContain(
      styles.reactionShadow,
    );
    expect(markup).toMatch(
      new RegExp(`<ellipse[^>]*class="${styles.reactionShadow}"`),
    );
  });

  it("only gives Ideal a sparkle reaction target", () => {
    for (const expression of MOCHI_EXPRESSIONS) {
      expect(render({ expression }).includes(styles.reactionSparkles)).toBe(
        expression === "ideal",
      );
    }
  });

  it("renders identically with or without a reaction request", () => {
    for (const expression of MOCHI_EXPRESSIONS) {
      expect(
        render({ expression, reaction: { reaction: expression, id: 7 } }),
      ).toBe(render({ expression }));
    }
  });
});

describe("MochiCharacter motion control", () => {
  it("enables idle animation by default", () => {
    expect(render({ className: "size-14" })).toMatch(
      new RegExp(`<svg[^>]*class="${styles.idle} size-14"`),
    );
  });

  it.each(MOCHI_EXPRESSIONS)(
    "drops only the idle hook for %s when motion is disabled",
    (expression) => {
      const enabled = render({ expression, className: "size-14" });
      const disabled = render({
        expression,
        className: "size-14",
        motionEnabled: false,
      });

      expect(disabled).not.toContain(styles.idle);
      expect(disabled).toContain('class="size-14"');
      expect(disabled).toBe(
        enabled.replace(`class="${styles.idle} size-14"`, 'class="size-14"'),
      );
    },
  );

  it("keeps accessible labelling when motion is disabled", () => {
    const markup = render({ title: "Mochi", motionEnabled: false });

    expect(markup).toContain('role="img"');
    expect(markup).toMatch(/<title id="[^"]+">Mochi<\/title>/);
  });
});
