/**
 * Cozy Tea Corner's three responsive layouts.
 *
 * - compact: phones and short or narrow windows (56px sticky Mochi bar).
 * - expanded: tablet portrait and tall medium windows (sticky panel with a
 *   128px Mochi, 160px when the viewport is at least 1100px tall).
 * - side-by-side: landscape tablets, laptops and desktops (two columns).
 *
 * These media queries are the single definition of the layouts. The same
 * strings back the `cozy-expanded:` and `cozy-side:` Tailwind variants in
 * src/styles/globals.css (a test keeps them identical), so JavaScript can ask
 * which layout is showing with `window.matchMedia` instead of re-deriving
 * breakpoints. The two queries never match at the same time.
 */
export const COZY_TEA_LAYOUT_QUERIES = {
  sideBySide:
    "(min-width: 900px) and (min-height: 500px) and (orientation: landscape)",
  expanded:
    "(min-width: 768px) and (min-height: 700px) and (orientation: portrait), (min-width: 768px) and (max-width: 899.98px) and (min-height: 700px)",
} as const;

export type CozyTeaLayout = "compact" | "expanded" | "side-by-side";

/**
 * Whether an accepted brew should open the enlarged Mochi dialog by itself
 * (checked once, when brewing starts): yes in the compact and expanded layouts
 * (where Mochi is small), no side by side (where the large character panel is
 * already visible), and never when the dialog is already open.
 */
export function shouldAutoOpenMochiDialog(
  layout: CozyTeaLayout,
  isDialogOpen: boolean,
): boolean {
  return !isDialogOpen && layout !== "side-by-side";
}

/**
 * Resolves the active layout from a media-query matcher, e.g.
 * `getCozyTeaLayout((query) => window.matchMedia(query).matches)`.
 */
export function getCozyTeaLayout(
  matches: (query: string) => boolean,
): CozyTeaLayout {
  if (matches(COZY_TEA_LAYOUT_QUERIES.sideBySide)) {
    return "side-by-side";
  }

  if (matches(COZY_TEA_LAYOUT_QUERIES.expanded)) {
    return "expanded";
  }

  return "compact";
}
