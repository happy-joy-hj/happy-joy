import { useEffect, useRef, type RefObject } from "react";

import type { MochiExpression } from "./mochi-expressions";

/**
 * A one-time reaction request. A new `id` replays the reaction even when the
 * reaction name is unchanged (e.g. two identical brews in a row).
 */
export type MochiReaction = {
  reaction: MochiExpression;
  id: number;
};

type ReactionAnimation = {
  duration: number;
  easing: string;
  /** Whole-character movement, applied to the outer `character` group. */
  character: Keyframe[];
  /** Optional emphasis for the Ideal sparkles. */
  sparkles?: Keyframe[];
  /** Optional ground-shadow response (on the ellipse, not the idle group). */
  shadow?: Keyframe[];
};

const REST: Keyframe = { transform: "none" };

/*
 * Transforms use SVG user units around Mochi's base (100, 179). Amplitudes are
 * kept small enough that the leaf and sparkles stay inside the 200×200 viewBox
 * even at the peak of the idle breath.
 */
const REACTION_ANIMATIONS: Record<MochiExpression, ReactionAnimation> = {
  preparation: {
    duration: 900,
    easing: "ease-in-out",
    character: [
      REST,
      { offset: 0.22, transform: "translateY(-2px) rotate(-4deg)" },
      { offset: 0.48, transform: "rotate(3.5deg)" },
      { offset: 0.72, transform: "rotate(-1.5deg)" },
      REST,
    ],
  },
  brewing: {
    // Shorter than the 1.2s brewing timer so it settles before the result.
    duration: 1000,
    easing: "ease-in-out",
    character: [
      REST,
      { offset: 0.35, transform: "translateX(-3px) rotate(-5deg)" },
      { offset: 0.7, transform: "translateX(-2px) rotate(-4deg)" },
      REST,
    ],
  },
  ideal: {
    duration: 1100,
    easing: "ease-in-out",
    character: [
      REST,
      { offset: 0.15, transform: "scale(1.05, 0.94)" },
      { offset: 0.35, transform: "translateY(-3px) scale(0.97, 1.03)" },
      { offset: 0.55, transform: "translateY(-7px)" },
      { offset: 0.75, transform: "scale(1.04, 0.95)" },
      { offset: 0.88, transform: "scale(0.99, 1.01)" },
      REST,
    ],
    sparkles: [
      { transform: "scale(0.6)", opacity: 0.3 },
      // Scaled as one group, so keep it modest to stay inside the viewBox.
      { offset: 0.5, transform: "scale(1.1)", opacity: 1 },
      { transform: "scale(1)", opacity: 1 },
    ],
    shadow: [
      REST,
      { offset: 0.15, transform: "scaleX(1.04)" },
      { offset: 0.55, transform: "scale(0.86, 0.8)", opacity: 0.7 },
      { offset: 0.75, transform: "scaleX(1.03)" },
      REST,
    ],
  },
  close: {
    duration: 850,
    easing: "ease-in-out",
    character: [
      REST,
      { offset: 0.3, transform: "rotate(4deg) scale(1.02, 0.97)" },
      { offset: 0.55, transform: "rotate(3deg)" },
      { offset: 0.75, transform: "rotate(2deg) scale(1.015, 0.98)" },
      REST,
    ],
  },
  different: {
    duration: 950,
    easing: "ease-out",
    character: [
      REST,
      { offset: 0.18, transform: "scale(0.97, 1.04)" },
      { offset: 0.35, transform: "rotate(3deg) scale(0.99, 1.02)" },
      { offset: 0.52, transform: "rotate(-3deg)" },
      { offset: 0.7, transform: "rotate(2deg)" },
      { offset: 0.85, transform: "rotate(-1deg)" },
      REST,
    ],
  },
};

function canPlay(element: Element) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }

  // Skip instances hidden with `display: none` (e.g. the inactive responsive
  // copy) so they never hold a reaction to show later.
  return typeof element.checkVisibility === "function"
    ? element.checkVisibility()
    : element.getClientRects().length > 0;
}

type ReactionTargets = {
  character: RefObject<SVGGElement | null>;
  sparkles: RefObject<SVGGElement | null>;
  shadow: RefObject<SVGEllipseElement | null>;
};

/**
 * Plays each new reaction once, keyed by its id. Each id is handled exactly
 * once: it either plays or, if motion is off / the instance is hidden / the
 * expression no longer matches, it is skipped for good. Re-renders, expression
 * changes, visibility changes and motion changes never replay a handled id.
 *
 * A running reaction is cancelled when it is replaced, when motion is
 * disabled, when the visible expression no longer matches it, or on unmount.
 * A reaction interrupted before finishing is released so that an immediate
 * re-run of the same effect (e.g. React Strict Mode) can decide again.
 */
export function useMochiReaction(
  reaction: MochiReaction | undefined,
  expression: MochiExpression,
  motionEnabled: boolean,
  targets: ReactionTargets,
) {
  const running = useRef<{
    reaction: MochiExpression;
    animations: Animation[];
  } | null>(null);
  const handledId = useRef<number | null>(null);
  const expressionRef = useRef(expression);
  const targetsRef = useRef(targets);

  useEffect(() => {
    expressionRef.current = expression;
    targetsRef.current = targets;
  });

  const reactionId = reaction?.id;
  const reactionName = reaction?.reaction;

  useEffect(() => {
    const character = targetsRef.current.character.current;

    if (
      reactionId === undefined ||
      reactionName === undefined ||
      handledId.current === reactionId
    ) {
      return;
    }

    handledId.current = reactionId;

    if (
      !motionEnabled ||
      character === null ||
      reactionName !== expressionRef.current ||
      !canPlay(character)
    ) {
      return;
    }

    const spec = REACTION_ANIMATIONS[reactionName];
    const timing = { duration: spec.duration, easing: spec.easing };
    const animations = [character.animate(spec.character, timing)];
    const sparkles = targetsRef.current.sparkles.current;
    const shadow = targetsRef.current.shadow.current;

    if (spec.sparkles && sparkles) {
      animations.push(sparkles.animate(spec.sparkles, timing));
    }

    if (spec.shadow && shadow) {
      animations.push(shadow.animate(spec.shadow, timing));
    }

    const current = { reaction: reactionName, animations };
    running.current = current;

    // Drop the reference once the whole reaction has finished. Uses the
    // finish event rather than `finished` promises, which reject on cancel.
    animations[0].onfinish = () => {
      if (running.current === current) {
        running.current = null;
      }
    };

    return () => {
      const interrupted = animations.some(
        (animation) => animation.playState !== "finished",
      );

      animations.forEach((animation) => animation.cancel());

      if (running.current === current) {
        running.current = null;
      }

      if (interrupted && handledId.current === reactionId) {
        handledId.current = null;
      }
    };
  }, [reactionId, reactionName, motionEnabled]);

  useEffect(() => {
    const current = running.current;

    if (current && current.reaction !== expression) {
      current.animations.forEach((animation) => animation.cancel());
      running.current = null;
    }
  }, [expression]);
}
