import React from "react";
import { useCurrentFrame } from "remotion";
import {
  EASING_PRESETS,
  EMPHASIS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LETTER_SPACING,
  LINE_HEIGHTS,
  RADIUS,
  blendColors,
} from "../../theme";

export interface AnimatedLabelProps {
  /** Current text. */
  text: string;
  /** Text it replaces. Omit for a static label. */
  previousText?: string;
  /** Scene-local frame at which the text changes (usually the start frame of the spoken word). */
  changeFrame?: number;
  /** Resting text colour. */
  color: string;
  /** Plate colour of the change flash (role accent, or a dark plate on a solid node). */
  flashPlate: string;
  /** Text colour on the flash plate; it eases back to `color`. */
  flashText: string;
  /** Allow wrapping to two lines (narrow nodes). */
  wrap?: boolean;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  style?: React.CSSProperties;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/**
 * A label whose text change is unmistakable: the old text slides up and fades out, the new text
 * slides in from below WITH a colour flash (a plate in the role accent whose fade-out reveals the
 * resting colour). Pair it with a focus pulse on the node (the node's `emphasis` input).
 * Frame-driven; before `changeFrame` it shows the old text, after the animation it is a plain label.
 */
export const AnimatedLabel: React.FC<AnimatedLabelProps> = ({
  text,
  previousText,
  changeFrame,
  color,
  flashPlate,
  flashText,
  wrap = false,
  fontSize = FONT_SIZES.diagram,
  fontFamily = FONT_FAMILIES.primary,
  fontWeight = FONT_WEIGHTS.semiBold,
  style,
}) => {
  const frame = useCurrentFrame();
  const base: React.CSSProperties = {
    fontFamily,
    fontSize,
    fontWeight,
    lineHeight: LINE_HEIGHTS.snug,
    letterSpacing: LETTER_SPACING.tight,
    whiteSpace: wrap ? "normal" : "nowrap",
    textAlign: wrap ? "center" : undefined,
    ...style,
  };

  if (previousText === undefined || changeFrame === undefined) {
    return <span style={{ ...base, color }}>{text}</span>;
  }

  const t = frame - changeFrame;
  if (t < 0) {
    return <span style={{ ...base, color }}>{previousText}</span>;
  }
  const {
    labelOutFrames,
    labelInFrames,
    labelSlidePx,
    labelFlashHold,
    labelFlashFrames,
  } = EMPHASIS;
  if (t >= labelFlashHold + labelFlashFrames + 4) {
    return <span style={{ ...base, color }}>{text}</span>;
  }

  const out = EASING_PRESETS.easeOutCubic(clamp01(t / labelOutFrames));
  const inn = EASING_PRESETS.snappyOut(clamp01(t / labelInFrames));
  const flash =
    1 -
    EASING_PRESETS.easeInOutCubic(
      clamp01((t - labelFlashHold) / labelFlashFrames),
    );
  const newColor = blendColors(color, flashText, flash);

  return (
    <span
      style={{ ...base, position: "relative", display: "inline-grid", color }}
    >
      {/* Old text: slides up, fades out */}
      <span
        style={{
          gridArea: "1 / 1",
          opacity: 1 - out,
          transform: `translateY(${-labelSlidePx * out}px)`,
          textAlign: "center",
        }}
      >
        {previousText}
      </span>
      {/* New text on a flash plate: slides in from below */}
      <span
        style={{
          gridArea: "1 / 1",
          opacity: inn,
          transform: `translateY(${labelSlidePx * (1 - inn)}px)`,
          textAlign: "center",
          color: newColor,
          position: "relative",
          padding: "0 14px",
          margin: "0 -14px",
          borderRadius: RADIUS.sm,
          isolation: "isolate",
        }}
      >
        <span
          style={{
            position: "absolute",
            inset: "-3px 0",
            borderRadius: RADIUS.sm,
            backgroundColor: flashPlate,
            opacity: flash,
            zIndex: -1,
          }}
        />
        {text}
      </span>
    </span>
  );
};
