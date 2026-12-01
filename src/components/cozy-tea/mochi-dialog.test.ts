import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import MochiDialog, { MochiDialogTrigger } from "./mochi-dialog";
import type { MochiExpression } from "./mochi-expressions";

function renderDialog(
  expression: MochiExpression,
  summary: Parameters<typeof MochiDialog>[0]["summary"] = null,
  motionEnabled = true,
) {
  return renderToStaticMarkup(
    createElement(MochiDialog, {
      open: false,
      onClose: () => {},
      expression,
      motionEnabled,
      contextLabel: "Ideal match",
      summary,
    }),
  );
}

const buttonLabels = (markup: string) =>
  [...markup.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map(
    ([tag, inner]) =>
      (
        tag.match(/aria-label="([^"]+)"/)?.[1] ?? inner.replace(/<[^>]+>/g, "")
      ).trim(),
  );

describe("MochiDialog", () => {
  it("is named by its heading", () => {
    const markup = renderDialog("ideal");
    const labelledBy = markup.match(
      /<dialog[^>]*aria-labelledby="([^"]+)"/,
    )?.[1];

    expect(labelledBy).toBeTruthy();
    expect(markup).toContain(`<h2 id="${labelledBy}"`);
    expect(markup).toContain("Mochi is delighted!");
  });

  it.each([
    ["preparation", "Back to preparing"],
    ["brewing", "Continue brewing"],
    ["ideal", "Continue"],
    ["close", "Continue"],
    ["different", "Continue"],
  ] as const)("offers only Close and %s dismissal", (expression, dismiss) => {
    expect(buttonLabels(renderDialog(expression))).toEqual(["Close", dismiss]);
  });

  it("shows the submitted brew summary when given one", () => {
    const markup = renderDialog("close", {
      temperature: "158°F",
      steeping: "3 min",
      flavor: "fuller",
    });

    expect(markup).toContain("158°F");
    expect(markup).toContain("3 min");
    expect(markup).toContain("fuller");
  });

  it("shows no brew summary without one", () => {
    expect(renderDialog("brewing")).not.toContain("<dl");
  });

  it("only animates its controls when motion is allowed", () => {
    const buttonClasses = (markup: string) =>
      [...markup.matchAll(/<button[^>]*class="([^"]*)"/g)].map(([, c]) => c);

    for (const classes of buttonClasses(renderDialog("ideal", null, true))) {
      expect(classes).toMatch(/motion-safe:transition/);
    }

    for (const classes of buttonClasses(renderDialog("ideal", null, false))) {
      expect(classes).not.toMatch(/transition|duration/);
    }
  });

  it("renders the same markup whether or not a reaction is passed", () => {
    const withoutReaction = renderDialog("ideal");
    const withReaction = renderToStaticMarkup(
      createElement(MochiDialog, {
        open: false,
        onClose: () => {},
        expression: "ideal",
        motionEnabled: true,
        reaction: { reaction: "ideal", id: 9 },
        contextLabel: "Ideal match",
        summary: null,
      }),
    );

    expect(withReaction).toBe(withoutReaction);
  });

  it("shows the visible expression's enlarged Mochi", () => {
    expect(renderDialog("different")).toContain('data-expression="different"');
  });
});

describe("MochiDialogTrigger", () => {
  function renderTrigger(motionEnabled = true) {
    return renderToStaticMarkup(
      createElement(MochiDialogTrigger, {
        onOpen: () => {},
        motionEnabled,
        character: createElement("svg", { "data-expression": "preparation" }),
        description: createElement("span", null, "Mochi's order"),
      }),
    );
  }

  it("is one accessible dialog-opening button around the whole panel", () => {
    const markup = renderTrigger();

    expect(markup).toMatch(/^<button type="button"/);
    expect(markup).toContain('aria-label="View enlarged Mochi"');
    expect(markup).toContain('aria-haspopup="dialog"');
    expect(markup).toContain("data-mochi-dialog-trigger");
    expect(markup.match(/<button/g)).toHaveLength(1);
    expect(markup).toContain('data-expression="preparation"');
    expect(markup).toContain("Mochi&#x27;s order");
  });

  it("describes itself with the panel's visible text", () => {
    const markup = renderTrigger();
    const describedBy = markup.match(/aria-describedby="([^"]+)"/)?.[1];

    expect(describedBy).toBeTruthy();
    expect(markup).toMatch(
      new RegExp(`<span id="${describedBy}"[^>]*><span>Mochi&#x27;s order`),
    );
  });

  it("keeps button content to phrasing elements", () => {
    const markup = renderTrigger();

    expect(markup).not.toMatch(/<(div|p|h[1-6]|a|input|select|textarea)[\s>]/);
  });

  it("only scales Mochi on hover or press when motion is allowed", () => {
    expect(renderTrigger(true)).toContain("group-hover:scale-105");
    expect(renderTrigger(false)).not.toMatch(/scale-|transition/);
  });
});
