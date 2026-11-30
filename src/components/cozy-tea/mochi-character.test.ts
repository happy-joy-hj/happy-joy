import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import MochiCharacter, {
  MOCHI_EXPRESSIONS,
  type MochiExpression,
} from "./mochi-character";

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
