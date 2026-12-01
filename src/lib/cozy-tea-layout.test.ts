import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { COZY_TEA_LAYOUT_QUERIES, getCozyTeaLayout } from "./cozy-tea-layout";

const normalize = (query: string) => query.replace(/\s+/g, " ").trim();

function variantQuery(css: string, name: string) {
  const match = css.match(
    new RegExp(`@custom-variant ${name} \\{\\s*@media ([^{]+)\\{`),
  );

  return match ? normalize(match[1]) : null;
}

describe("Cozy Tea layout queries", () => {
  const css = readFileSync(
    new URL("../styles/globals.css", import.meta.url),
    "utf8",
  );

  it.each([
    ["cozy-side", COZY_TEA_LAYOUT_QUERIES.sideBySide],
    ["cozy-expanded", COZY_TEA_LAYOUT_QUERIES.expanded],
  ])("keeps the %s Tailwind variant in sync with JavaScript", (name, query) => {
    expect(variantQuery(css, name)).toBe(normalize(query));
  });
});

describe("getCozyTeaLayout", () => {
  const matching =
    (...queries: string[]) =>
    (query: string) =>
      queries.includes(query);

  it("is compact when neither larger layout matches", () => {
    expect(getCozyTeaLayout(matching())).toBe("compact");
  });

  it("is expanded when only the expanded query matches", () => {
    expect(getCozyTeaLayout(matching(COZY_TEA_LAYOUT_QUERIES.expanded))).toBe(
      "expanded",
    );
  });

  it("is side-by-side when the side-by-side query matches", () => {
    expect(getCozyTeaLayout(matching(COZY_TEA_LAYOUT_QUERIES.sideBySide))).toBe(
      "side-by-side",
    );
  });

  it("prefers side-by-side if both were ever reported", () => {
    expect(
      getCozyTeaLayout(
        matching(
          COZY_TEA_LAYOUT_QUERIES.sideBySide,
          COZY_TEA_LAYOUT_QUERIES.expanded,
        ),
      ),
    ).toBe("side-by-side");
  });
});
