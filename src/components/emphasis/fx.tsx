import React from "react";
import {
  BASE_COLORS,
  EMPHASIS,
  ROLE_INK,
  WHITE,
  blendColors,
  withAlpha,
} from "../../theme";
import { EmphasisValue } from "./engine";

/** Colours an emphasis effect needs from the component that renders it. */
export interface EmphasisPalette {
  /** Ring colour (inside the node boundary). */
  ring: string;
  /** Ping ring and glow colour. */
  ping: string;
}

/**
 * Lift a fill for focus / done (the "brighter, more saturated" read). Solid role fills lift toward
 * white; dark outline cards pass their role `tint` so they glow in the role hue instead of turning grey.
 */
export const liftFill = (fill: string, e: EmphasisValue, tint: string = WHITE, scale = 1): string => {
  const base = EMPHASIS.focusLift * Math.max(e.strength, 0) + EMPHASIS.doneLift * e.done * (1 - e.strength);
  return base <= 0.001 ? fill : blendColors(fill, tint, Math.min(1, base * scale));
};

/** Amount (0..1) a node's colours blend toward the surface when receded (spotlight dim). */
export const dimAmount = (e: EmphasisValue): number => EMPHASIS.dimBlend * e.dim;

/** A node colour receded toward the surface colour by `amount` (calibrated tint: the hue stays readable). */
export const dimColor = (color: string, amount: number): string =>
  amount <= 0.001 ? color : blendColors(color, BASE_COLORS.surface, amount);

/** Opacity multiplier for the receded (spotlight) state. */
export const dimOpacity = (e: EmphasisValue): number =>
  1 - (1 - EMPHASIS.dimLevel) * e.dim;

/** Soft glow around the ONE focused element; empty string when there is none. */
export const glowShadow = (e: EmphasisValue, color: string): string => {
  const g = Math.max(e.glow, e.alert > 0 ? e.alert : 0);
  if (g <= 0.01) {
    return "";
  }
  const c = e.alert > 0 ? ROLE_INK.danger : color;
  return `0 0 ${Math.round(EMPHASIS.glowBlur * g)}px ${EMPHASIS.glowSpread}px ${withAlpha(c, EMPHASIS.glowAlpha * g)}`;
};

export interface EmphasisFxProps {
  value: EmphasisValue;
  /** Corner radius of the node this overlay sits on (px). */
  radius: number;
  palette: EmphasisPalette;
}

/**
 * Overlay for a node: an inner ring (inside the boundary, so it never covers a line), a thin "done"
 * ring, and a one-shot ping ring that expands past the boundary and fades. Render as the LAST
 * child of a `position: relative` node root. Frame-driven by `value`; no timers.
 */
export const EmphasisFx: React.FC<EmphasisFxProps> = ({
  value,
  radius,
  palette,
}) => {
  const active = Math.max(value.strength, value.alert);
  const ringColor =
    value.alert > 0.01
      ? blendColors(palette.ring, ROLE_INK.danger, Math.min(1, value.alert))
      : palette.ring;
  const pingColor = value.alert > 0.01 ? ROLE_INK.danger : palette.ping;
  const inset = EMPHASIS.ringInset;
  const showDone = value.done > 0.01 && active < 0.99;
  return (
    <>
      {showDone && (
        <div
          style={{
            position: "absolute",
            inset,
            borderRadius: Math.max(2, radius - inset),
            border: `${EMPHASIS.doneRingWidth}px solid ${palette.ring}`,
            opacity: EMPHASIS.doneRingOpacity * value.done * (1 - active),
            pointerEvents: "none",
            boxSizing: "border-box",
          }}
        />
      )}
      {active > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset,
            borderRadius: Math.max(2, radius - inset),
            border: `${EMPHASIS.ringWidth}px solid ${ringColor}`,
            opacity: active,
            pointerEvents: "none",
            boxSizing: "border-box",
          }}
        />
      )}
      {value.ping > 0 && (
        <div
          data-emphasis-fx=""
          style={{
            position: "absolute",
            inset: -EMPHASIS.pingTravel * value.ping,
            borderRadius: radius + EMPHASIS.pingTravel * value.ping,
            border: `3px solid ${pingColor}`,
            opacity: 0.9 * (1 - value.ping),
            pointerEvents: "none",
            boxSizing: "border-box",
          }}
        />
      )}
    </>
  );
};

/** Neutral text colour used on dark canvases when a component has no role. */
export const FALLBACK_TEXT = BASE_COLORS.text;
