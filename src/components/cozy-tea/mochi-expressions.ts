// Shared, directive-free so server components can read the list too.
export const MOCHI_EXPRESSIONS = [
  "preparation",
  "brewing",
  "ideal",
  "close",
  "different",
] as const;

export type MochiExpression = (typeof MOCHI_EXPRESSIONS)[number];
