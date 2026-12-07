"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { getMochiDialogContent } from "../../lib/cozy-tea";

import MochiCharacter, { type MochiReaction } from "./mochi-character";
import type { MochiExpression } from "./mochi-expressions";

export type MochiDialogSummary = {
  temperature: string;
  steeping: string;
  flavor: string;
};

type MochiDialogProps = {
  /** Owned by the page; the native dialog follows it. */
  open: boolean;
  /** Called once whenever the dialog closes while `open` is true. */
  onClose: () => void;
  /** Runs right after the native dialog has closed, e.g. to restore focus. */
  onAfterClose?: () => void;
  expression: MochiExpression;
  /** Whether the dialog currently owns Mochi's motion (idle + reactions). */
  motionEnabled: boolean;
  /**
   * The current reaction event. The enlarged Mochi only plays events that
   * arrive while it owns motion and is visible; events that arrive while the
   * dialog is closed are treated as handled, so opening never replays them.
   */
  reaction?: MochiReaction;
  /** Small label above the heading, e.g. "Brewing" or "Ideal match". */
  contextLabel: string;
  /** The submitted brew, only while showing its result. */
  summary: MochiDialogSummary | null;
};

/** Shared body-scroll lock for the modal; restores the original inline styles. */
function lockPageScroll() {
  const root = document.documentElement;
  const body = document.body;
  const scrollbarWidth = window.innerWidth - root.clientWidth;
  const previous = {
    overflow: root.style.overflow,
    paddingRight: body.style.paddingRight,
  };

  if (scrollbarWidth > 0) {
    // Add to (not replace) any padding the body already has.
    const currentPadding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
  }

  root.style.overflow = "hidden";

  return () => {
    root.style.overflow = previous.overflow;
    body.style.paddingRight = previous.paddingRight;
  };
}

/**
 * Enlarged, reaction-only view of Mochi. It never offers gameplay actions:
 * every button just closes it.
 */
export default function MochiDialog({
  open,
  onClose,
  onAfterClose,
  expression,
  motionEnabled,
  reaction,
  contextLabel,
  summary,
}: MochiDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pointerDownOnBackdrop = useRef(false);
  const headingId = useId();
  const content = getMochiDialogContent(expression);
  // Control transitions follow the shared motion setting and system safeguard.
  const closeMotion = motionEnabled ? "motion-safe:transition-colors" : "";
  const continueMotion = motionEnabled
    ? "motion-safe:transition-[filter,box-shadow] motion-safe:duration-150"
    : "";

  // Keep the native dialog in step with `open`, without repeat showModal().
  // A layout effect, so the dialog is already shown before any passive effect
  // (such as the enlarged Mochi's reaction playback) checks its visibility.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open === open) {
      return;
    }

    if (open) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [open]);

  // Lock page scrolling only while open; always undone on close or unmount.
  useEffect(() => {
    if (!open) {
      return;
    }

    return lockPageScroll();
  }, [open]);

  // Never leave a modal dialog behind if the page unmounts while it is open.
  useEffect(() => {
    const dialog = dialogRef.current;

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  function handleNativeClose() {
    // Fires for every path (Escape, buttons, backdrop, programmatic close).
    if (open) {
      onClose();
    }

    onAfterClose?.();
  }

  function handlePointerDown(event: PointerEvent<HTMLDialogElement>) {
    pointerDownOnBackdrop.current = event.target === event.currentTarget;
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    // The content wrapper fills the dialog box, so only backdrop clicks target
    // the dialog itself. Requiring the press to start there too avoids closing
    // after a drag (e.g. text selection) that ends outside the content.
    if (event.target === event.currentTarget && pointerDownOnBackdrop.current) {
      onClose();
    }

    pointerDownOnBackdrop.current = false;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onClose={handleNativeClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-3xl border border-primary/15 bg-surface p-0 text-foreground shadow-xl backdrop:bg-[rgba(62,69,66,0.45)] backdrop:backdrop-blur-[2px] [@media(max-height:500px)_and_(orientation:landscape)]:w-[min(40rem,calc(100vw-2rem))]"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`absolute top-3 right-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-lg bg-surface/90 p-0 text-primary ring-1 ring-border ring-inset hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none ${closeMotion}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
        >
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </button>

      <div className="flex max-h-[calc(100dvh-2rem)] flex-col items-center gap-4 overflow-y-auto bg-gradient-to-b from-surface to-surface-muted/70 px-5 pt-6 pb-5 text-center sm:px-7 [@media(max-height:500px)_and_(orientation:landscape)]:flex-row [@media(max-height:500px)_and_(orientation:landscape)]:text-left">
        <MochiCharacter
          expression={expression}
          reaction={reaction}
          motionEnabled={motionEnabled}
          className="block size-[clamp(7.5rem,min(60vw,40dvh),17.5rem)] shrink-0 [@media(max-height:500px)_and_(orientation:landscape)]:size-[clamp(7.5rem,55dvh,13rem)]"
        />

        <div className="flex w-full min-w-0 flex-col gap-3">
          <div className="flex flex-col gap-1" aria-live="polite">
            <p className="text-xs leading-5 font-semibold tracking-wide text-muted-foreground uppercase">
              {contextLabel}
            </p>

            <h2
              id={headingId}
              className="text-2xl leading-tight font-semibold text-primary"
            >
              {content.heading}
            </h2>
          </div>

          <p className="text-sm leading-6 text-muted-foreground">
            {content.message}
          </p>

          {summary && (
            <dl className="flex flex-wrap justify-center gap-x-4 gap-y-1 rounded-xl border border-border/70 bg-surface/80 px-4 py-2 text-sm [@media(max-height:500px)_and_(orientation:landscape)]:justify-start">
              {(
                [
                  ["Temperature", summary.temperature],
                  ["Steeping", summary.steeping],
                  ["Flavor", summary.flavor],
                ] as const
              ).map(([term, value]) => (
                <div key={term} className="flex gap-1">
                  <dt className="text-muted-foreground">{term}:</dt>
                  <dd
                    className={`font-semibold ${term === "Flavor" ? "capitalize" : ""}`}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`min-h-11 w-full cursor-pointer rounded-xl bg-[#295F53] px-3 py-2 font-semibold text-white hover:shadow-sm hover:brightness-95 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none ${continueMotion}`}
          >
            {content.dismissLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

type MochiDialogTriggerProps = {
  onOpen: (trigger: HTMLButtonElement) => void;
  /** Allows the hover/press scale and transitions (shared motion setting). */
  motionEnabled: boolean;
  /** The Mochi illustration. */
  character: ReactNode;
  /** The panel's visible text; also exposed as the button's description. */
  description: ReactNode;
  /** Layout of the button itself (position, visibility, spacing). */
  className?: string;
  /** Look of the whole panel, rendered inside the button. */
  panelClassName?: string;
  descriptionClassName?: string;
  /** Sizes the always-visible enlarge badge for the trigger's Mochi size. */
  badgeClassName?: string;
};

/**
 * A whole Mochi panel (character + text) as one button that opens the
 * enlarged dialog. Everything inside is phrasing content (spans), so the
 * markup stays valid and nothing interactive is nested.
 */
export function MochiDialogTrigger({
  onOpen,
  motionEnabled,
  character,
  description,
  className = "",
  panelClassName = "",
  descriptionClassName = "",
  badgeClassName = "size-5",
}: MochiDialogTriggerProps) {
  const descriptionId = useId();

  // Transitions and scaling only run when motion is allowed (and the system
  // does not request reduced motion). Colour, border and shadow feedback stay.
  const panelMotion = motionEnabled
    ? "motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-200"
    : "";
  const characterMotion = motionEnabled
    ? "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:scale-105 motion-safe:group-active:scale-[0.97]"
    : "";
  const badgeMotion = motionEnabled
    ? "motion-safe:transition-colors motion-safe:duration-200"
    : "";

  return (
    <button
      type="button"
      aria-label="View enlarged Mochi"
      aria-haspopup="dialog"
      aria-describedby={descriptionId}
      data-mochi-dialog-trigger=""
      onClick={(event) => onOpen(event.currentTarget)}
      className={`group w-full cursor-pointer bg-transparent p-0 text-left focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none ${className}`}
    >
      <span className={`${panelMotion} ${panelClassName}`}>
        <span className={`relative inline-block shrink-0 ${characterMotion}`}>
          {character}

          <span
            aria-hidden="true"
            className={`absolute right-0 bottom-0 flex items-center justify-center rounded-full bg-primary text-white shadow-sm ring-2 ring-white/80 group-hover:bg-[#295F53] group-active:bg-[#295F53] ${badgeMotion} ${badgeClassName}`}
          >
            <svg
              viewBox="0 0 20 20"
              className="size-[60%]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3h5v5M17 3l-5.5 5.5M8 17H3v-5M3 17l5.5-5.5" />
            </svg>
          </span>
        </span>

        <span id={descriptionId} className={descriptionClassName}>
          {description}
        </span>
      </span>
    </button>
  );
}
