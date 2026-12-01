"use client";

import { useId, useRef } from "react";

import styles from "./mochi-character.module.css";
import type { MochiExpression } from "./mochi-expressions";
import { useMochiReaction, type MochiReaction } from "./mochi-reactions";

export type { MochiExpression } from "./mochi-expressions";
export type { MochiReaction } from "./mochi-reactions";

const MOCHI_COLORS = {
  bodyHighlight: "#FFFDF7",
  body: "#FFF7E8",
  bodyShade: "#F3E2C8",
  outline: "#A88A70",
  leafLight: "#BCD5AC",
  leaf: "#A0BF8F",
  leafShade: "#88A877",
  leafDetail: "#68865D",
  face: "#594538",
  eyeDeep: "#45352B",
  eyeWarm: "#8E6C55",
  blush: "#F2B6AB",
  tongue: "#E89C8F",
  shadow: "#A88A70",
  ceramicLight: "#E3EFEA",
  ceramic: "#C9DFD7",
  ceramicShade: "#A8C7BC",
  ceramicBand: "#82A898",
  ceramicOutline: "#7B968B",
  tea: "#B7CD7E",
  teaShade: "#9DB866",
  steam: "#A88A70",
  sparkle: "#EFC46F",
} as const;

const BODY_PATH =
  "M100 53 C139 52 166 80 171 119 C176 154 161 178.5 100 178.5 C39 178.5 24 154 29 119 C34 80 61 54 100 53 Z";

const EYE_CENTERS = [
  { side: "left", cx: 76 },
  { side: "right", cx: 124 },
] as const;

const EYE_CY = 115;

type EyeStyle = "open" | "focused" | "happy" | "relaxed" | "wide";

type MouthStyle = "smile" | "expectant" | "grin" | "gentle" | "round";

type ArmPose = "resting" | "holding";

type Accessory = "teapot" | "teacup";

type ExpressionConfig = {
  eyes: EyeStyle;
  mouth: MouthStyle;
  arms: ArmPose;
  accessory: Accessory | null;
  brows: boolean;
  sparkles: boolean;
  /** Shifts and tilts the whole face, e.g. to look toward the teapot. */
  faceTransform?: string;
};

const EXPRESSIONS: Record<MochiExpression, ExpressionConfig> = {
  preparation: {
    eyes: "open",
    mouth: "smile",
    arms: "resting",
    accessory: null,
    brows: false,
    sparkles: false,
  },
  brewing: {
    eyes: "focused",
    mouth: "expectant",
    arms: "resting",
    accessory: "teapot",
    brows: false,
    sparkles: false,
    faceTransform: "translate(-6 3) rotate(-6 100 120)",
  },
  ideal: {
    eyes: "happy",
    mouth: "grin",
    arms: "holding",
    accessory: "teacup",
    brows: false,
    sparkles: true,
  },
  close: {
    eyes: "relaxed",
    mouth: "gentle",
    arms: "holding",
    accessory: "teacup",
    brows: false,
    sparkles: false,
  },
  different: {
    eyes: "wide",
    mouth: "round",
    arms: "holding",
    accessory: "teacup",
    brows: true,
    sparkles: false,
  },
};

type MouthShape = {
  d: string;
  filled: boolean;
  tongue?: { cy: number; rx: number; ry: number };
};

const MOUTHS: Record<MouthStyle, MouthShape> = {
  smile: {
    d: "M89 130.5 C91 144 109 144 111 130.5 C103.5 133.5 96.5 133.5 89 130.5 Z",
    filled: true,
    tongue: { cy: 140, rx: 6, ry: 3 },
  },
  expectant: {
    d: "M100 131 C104.5 131 107 133.5 107 136.5 C107 139.5 104 141.5 100 141.5 C96 141.5 93 139.5 93 136.5 C93 133.5 95.5 131 100 131 Z",
    filled: true,
    tongue: { cy: 141, rx: 4.5, ry: 2.4 },
  },
  grin: {
    d: "M85 129 C87.5 148 112.5 148 115 129 C106 132.5 94 132.5 85 129 Z",
    filled: true,
    tongue: { cy: 142.5, rx: 8, ry: 4 },
  },
  gentle: {
    d: "M90 132 Q100 140.5 110 132",
    filled: false,
  },
  round: {
    d: "M100 129.5 C104 129.5 106.5 132.5 106.5 136 C106.5 139.5 103.8 142 100 142 C96.2 142 93.5 139.5 93.5 136 C93.5 132.5 96 129.5 100 129.5 Z",
    filled: true,
    tongue: { cy: 141, rx: 4.5, ry: 2.6 },
  },
};

type OpenEyeShape = {
  rx: number;
  ry: number;
  offsetX: number;
  offsetY: number;
  highlight: number;
};

const OPEN_EYES: Record<Exclude<EyeStyle, "happy">, OpenEyeShape> = {
  open: { rx: 9, ry: 12, offsetX: 0, offsetY: 0, highlight: 3.6 },
  focused: { rx: 9.5, ry: 12.5, offsetX: -1.5, offsetY: 1, highlight: 3.8 },
  relaxed: { rx: 8.5, ry: 10, offsetX: 0, offsetY: 2, highlight: 3.1 },
  wide: { rx: 10, ry: 13.5, offsetX: 0, offsetY: -1, highlight: 4.1 },
};

function sparklePath(cx: number, cy: number, r: number) {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z`;
}

type MochiCharacterProps = {
  /** Facial expression and matching tea accessory. Defaults to preparation. */
  expression?: MochiExpression;
  /**
   * Accessible name. When omitted, Mochi is treated as decorative and hidden
   * from assistive technology (use this when nearby text already conveys
   * meaning).
   */
  title?: string;
  /** Controls sizing and layout. The artwork scales to fit the box. */
  className?: string;
  /**
   * One-time reaction to play. A new `id` plays it again; the same `id` never
   * replays. It only plays while it matches the visible `expression`.
   */
  reaction?: MochiReaction;
  /**
   * Allows idle and reaction animation. Defaults to true; the system
   * `prefers-reduced-motion` setting still suppresses motion either way.
   */
  motionEnabled?: boolean;
};

export default function MochiCharacter({
  expression = "preparation",
  title,
  className = "block h-auto w-full",
  reaction,
  motionEnabled = true,
}: MochiCharacterProps) {
  const baseId = useId();
  const characterRef = useRef<SVGGElement>(null);
  const sparklesRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  useMochiReaction(reaction, expression, motionEnabled, {
    character: characterRef,
    sparkles: sparklesRef,
    shadow: shadowRef,
  });

  const id = (part: string) => `${baseId}-mochi-${part}`;
  const titleId = id("title");
  const config = EXPRESSIONS[expression];
  const mouth = MOUTHS[config.mouth];

  const accessibilityProps = title
    ? { role: "img", "aria-labelledby": titleId }
    : { "aria-hidden": true, focusable: false };

  const ceramicFill = `url(#${id("ceramic-fill")})`;

  return (
    <svg
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      className={motionEnabled ? `${styles.idle} ${className}` : className}
      data-expression={expression}
      {...accessibilityProps}
    >
      {title && <title id={titleId}>{title}</title>}

      <defs>
        <radialGradient id={id("body-fill")} cx="0.4" cy="0.32" r="0.75">
          <stop offset="0" stopColor={MOCHI_COLORS.bodyHighlight} />
          <stop offset="0.55" stopColor={MOCHI_COLORS.body} />
          <stop offset="1" stopColor={MOCHI_COLORS.bodyShade} />
        </radialGradient>

        <radialGradient id={id("highlight")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={id("base-shade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={MOCHI_COLORS.bodyShade} stopOpacity="0" />
          <stop
            offset="1"
            stopColor={MOCHI_COLORS.bodyShade}
            stopOpacity="0.9"
          />
        </linearGradient>

        <radialGradient id={id("blush")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={MOCHI_COLORS.blush} stopOpacity="0.9" />
          <stop offset="0.6" stopColor={MOCHI_COLORS.blush} stopOpacity="0.6" />
          <stop offset="1" stopColor={MOCHI_COLORS.blush} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={id("leaf-fill")} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={MOCHI_COLORS.leafShade} />
          <stop offset="0.5" stopColor={MOCHI_COLORS.leaf} />
          <stop offset="1" stopColor={MOCHI_COLORS.leafLight} />
        </linearGradient>

        {config.eyes !== "happy" && (
          <radialGradient
            id={id("eye-fill")}
            cx="0.5"
            cy="0.78"
            r="0.72"
            fx="0.45"
            fy="0.9"
          >
            <stop offset="0" stopColor={MOCHI_COLORS.eyeWarm} />
            <stop offset="0.5" stopColor={MOCHI_COLORS.face} />
            <stop offset="1" stopColor={MOCHI_COLORS.eyeDeep} />
          </radialGradient>
        )}

        <clipPath id={id("body-clip")}>
          <path d={BODY_PATH} />
        </clipPath>

        {mouth.filled && (
          <clipPath id={id("mouth-clip")}>
            <path d={mouth.d} />
          </clipPath>
        )}

        {config.accessory && (
          <linearGradient id={id("ceramic-fill")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={MOCHI_COLORS.ceramicLight} />
            <stop offset="0.45" stopColor={MOCHI_COLORS.ceramic} />
            <stop offset="1" stopColor={MOCHI_COLORS.ceramicShade} />
          </linearGradient>
        )}
      </defs>

      <g data-part="ground-shadow" className={styles.shadow}>
        <ellipse
          ref={shadowRef}
          className={styles.reactionShadow}
          cx="100"
          cy="183"
          rx="60"
          ry="7"
          fill={MOCHI_COLORS.shadow}
          opacity="0.18"
        />
      </g>

      <g
        ref={characterRef}
        data-part="character"
        className={styles.reactionCharacter}
      >
        {/* Continuous idle motion lives here; `character` takes reactions. */}
        <g data-part="idle" className={styles.breathe}>
          {config.arms === "resting" && (
            <g
              data-part="arms"
              data-pose="resting"
              fill={`url(#${id("body-fill")})`}
              stroke={MOCHI_COLORS.outline}
              strokeWidth="4"
            >
              <ellipse
                data-part="arm-left"
                cx="31"
                cy="149"
                rx="13.5"
                ry="10.5"
                transform="rotate(-48 31 149)"
              />
              <ellipse
                data-part="arm-right"
                cx="169"
                cy="149"
                rx="13.5"
                ry="10.5"
                transform="rotate(48 169 149)"
              />
            </g>
          )}

          <g data-part="body">
            <path d={BODY_PATH} fill={`url(#${id("body-fill")})`} />

            <g clipPath={`url(#${id("body-clip")})`}>
              <rect
                x="20"
                y="140"
                width="160"
                height="45"
                fill={`url(#${id("base-shade")})`}
              />
              <ellipse
                cx="70"
                cy="80"
                rx="24"
                ry="13"
                transform="rotate(-28 70 80)"
                fill={`url(#${id("highlight")})`}
              />
            </g>

            <path
              d={BODY_PATH}
              fill="none"
              stroke={MOCHI_COLORS.outline}
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>

          <g data-part="leaf" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M99 54 C99 48 101 44 105 41"
              fill="none"
              stroke={MOCHI_COLORS.leafDetail}
              strokeWidth="3.5"
            />
            <path
              d="M104 42 C104 26 118 15 141 14 C141 32 127 44 104 42 Z"
              fill={`url(#${id("leaf-fill")})`}
              stroke={MOCHI_COLORS.leafDetail}
              strokeWidth="3"
            />
            <path
              d="M107 39 Q121 30 135 19"
              fill="none"
              stroke={MOCHI_COLORS.leafDetail}
              strokeWidth="2"
              opacity="0.8"
            />
          </g>

          <g data-part="face" transform={config.faceTransform}>
            <g data-part="blush">
              <ellipse
                cx="59"
                cy="134"
                rx="13"
                ry="8"
                fill={`url(#${id("blush")})`}
              />
              <ellipse
                cx="141"
                cy="134"
                rx="13"
                ry="8"
                fill={`url(#${id("blush")})`}
              />
            </g>

            {config.brows && (
              <g
                data-part="brows"
                fill="none"
                stroke={MOCHI_COLORS.face}
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.7"
              >
                <path d="M69 94 Q76 89 83 93" />
                <path d="M117 93 Q124 89 131 94" />
              </g>
            )}

            <g
              data-part="eyes"
              data-style={config.eyes}
              className={config.eyes === "happy" ? undefined : styles.blink}
            >
              {EYE_CENTERS.map(({ side, cx }) => (
                <g key={side} data-part={`eye-${side}`}>
                  {config.eyes === "happy" ? (
                    <path
                      d={`M${cx - 10} ${EYE_CY + 4} Q${cx} ${EYE_CY - 11} ${cx + 10} ${EYE_CY + 4}`}
                      fill="none"
                      stroke={MOCHI_COLORS.face}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  ) : (
                    <OpenEye
                      cx={cx}
                      shape={OPEN_EYES[config.eyes]}
                      fill={`url(#${id("eye-fill")})`}
                    />
                  )}
                </g>
              ))}
            </g>

            <g data-part="mouth" data-style={config.mouth}>
              {mouth.filled ? (
                <>
                  <path d={mouth.d} fill={MOCHI_COLORS.face} />
                  {mouth.tongue && (
                    <ellipse
                      cx="100"
                      cy={mouth.tongue.cy}
                      rx={mouth.tongue.rx}
                      ry={mouth.tongue.ry}
                      fill={MOCHI_COLORS.tongue}
                      clipPath={`url(#${id("mouth-clip")})`}
                    />
                  )}
                </>
              ) : (
                <path
                  d={mouth.d}
                  fill="none"
                  stroke={MOCHI_COLORS.face}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              )}
            </g>
          </g>

          {config.accessory === "teacup" && (
            <g
              data-part="accessory"
              data-accessory="teacup"
              strokeLinejoin="round"
            >
              <path
                d="M79 150 L121 150 L118.5 171 C118 175.5 115 178 110.5 178 L89.5 178 C85 178 82 175.5 81.5 171 Z"
                fill={ceramicFill}
                stroke={MOCHI_COLORS.ceramicOutline}
                strokeWidth="3"
              />
              <path
                d="M80.4 161 L119.6 161"
                stroke={MOCHI_COLORS.ceramicBand}
                strokeWidth="3"
              />
              <ellipse
                cx="100"
                cy="150"
                rx="21"
                ry="4.5"
                fill={MOCHI_COLORS.tea}
                stroke={MOCHI_COLORS.ceramicOutline}
                strokeWidth="2.5"
              />
              <path
                d="M86 151.5 Q100 154.5 114 151.5"
                fill="none"
                stroke={MOCHI_COLORS.teaShade}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {config.arms === "holding" && (
            <g
              data-part="arms"
              data-pose="holding"
              fill={`url(#${id("body-fill")})`}
              stroke={MOCHI_COLORS.outline}
              strokeWidth="3.5"
            >
              <ellipse
                data-part="arm-left"
                cx="79"
                cy="163"
                rx="9.5"
                ry="8"
                transform="rotate(-25 79 163)"
              />
              <ellipse
                data-part="arm-right"
                cx="121"
                cy="163"
                rx="9.5"
                ry="8"
                transform="rotate(25 121 163)"
              />
            </g>
          )}

          {config.sparkles && (
            <g
              ref={sparklesRef}
              data-part="sparkles"
              className={styles.reactionSparkles}
              fill={MOCHI_COLORS.sparkle}
            >
              <path d={sparklePath(44, 50, 10)} />
              <path d={sparklePath(164, 46, 7.5)} />
              <path d={sparklePath(180, 92, 5.5)} />
              <path d={sparklePath(24, 92, 5)} />
            </g>
          )}
        </g>
      </g>

      {config.accessory === "teapot" && (
        <g
          data-part="accessory"
          data-accessory="teapot"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <g
            data-part="steam"
            fill="none"
            stroke={MOCHI_COLORS.steam}
            strokeWidth="2.5"
            opacity="0.5"
          >
            <path className={styles.steam} d="M10 140 C5 132 14 127 9 118" />
            <path
              className={styles.steam}
              d="M20 136 C15.5 129 24 124 19.5 115"
            />
          </g>

          <ellipse
            cx="38"
            cy="184"
            rx="27"
            ry="4"
            fill={MOCHI_COLORS.shadow}
            opacity="0.18"
          />
          <path
            d="M20 167 C14 165 10 158 7 148 C13 151 18 156 22 159"
            fill={ceramicFill}
            stroke={MOCHI_COLORS.ceramicOutline}
            strokeWidth="3"
          />
          <path
            d="M57 160 C67 158 70 172 59 177"
            fill="none"
            stroke={MOCHI_COLORS.ceramicOutline}
            strokeWidth="4.5"
          />
          <path
            d="M18 168 C18 155 27 150 38 150 C49 150 58 155 58 168 C58 177 50 182 38 182 C26 182 18 177 18 168 Z"
            fill={ceramicFill}
            stroke={MOCHI_COLORS.ceramicOutline}
            strokeWidth="3"
          />
          <path
            d="M19.5 165 Q38 170 56.5 165"
            fill="none"
            stroke={MOCHI_COLORS.ceramicBand}
            strokeWidth="3"
          />
          <path
            d="M27 151.5 C28 146 33 144 38 144 C43 144 48 146 49 151.5 Z"
            fill={ceramicFill}
            stroke={MOCHI_COLORS.ceramicOutline}
            strokeWidth="2.5"
          />
          <circle
            cx="38"
            cy="142"
            r="3"
            fill={MOCHI_COLORS.ceramicBand}
            stroke={MOCHI_COLORS.ceramicOutline}
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}

function OpenEye({
  cx,
  shape,
  fill,
}: {
  cx: number;
  shape: OpenEyeShape;
  fill: string;
}) {
  const x = cx + shape.offsetX;
  const y = EYE_CY + shape.offsetY;
  const glossX = x + shape.rx * 0.3;
  const glossY = y - shape.ry * 0.42;

  return (
    <>
      <ellipse cx={x} cy={y} rx={shape.rx} ry={shape.ry} fill={fill} />
      <ellipse
        data-part="eye-gloss"
        cx={glossX}
        cy={glossY}
        rx={shape.highlight * 1.05}
        ry={shape.highlight * 0.85}
        transform={`rotate(-30 ${glossX} ${glossY})`}
        fill="#FFFFFF"
      />
      <circle
        cx={x - shape.rx * 0.33}
        cy={y + shape.ry * 0.45}
        r={shape.highlight * 0.42}
        fill="#FFFFFF"
        opacity="0.8"
      />
    </>
  );
}
