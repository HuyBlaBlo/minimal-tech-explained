import React from "react";
import { METER, RADIUS, ROLE_INK, SEMANTIC_COLORS, SPACING } from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimOpacity, glowShadow, liftFill } from "../emphasis/fx";

export interface SegmentedBarProps {
  segments: number;
  /** Filled amount in segments (may be fractional). Never rendered as a number. */
  filled: number;
  width: number;
  height?: number;
  color?: string;
  /** 0..1 amount of focus, or the full value from useEmphasis(): brighter fill, outline and glow. */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  style?: React.CSSProperties;
}

/** Unnumbered segmented progress bar. */
export const SegmentedBar: React.FC<SegmentedBarProps> = ({
  segments,
  filled,
  width,
  height = 12,
  color = METER.fill,
  emphasis: emphasisProp,
  emphasisTarget,
  style,
}) => {
  const e = resolveEmphasis(useEmphasisInput(emphasisProp, emphasisTarget));
  const fillColor = liftFill(color, e);
  const gap = SPACING.xxs;
  const segWidth = (width - gap * (segments - 1)) / segments;
  return (
    <div style={{ display: "flex", gap, width, height, opacity: dimOpacity(e), boxShadow: glowShadow(e, color) || undefined, ...style }}>
      {Array.from({ length: segments }, (_, i) => {
        const amount = Math.min(1, Math.max(0, filled - i));
        return (
          <div
            key={i}
            style={{
              position: "relative",
              width: segWidth,
              height,
              borderRadius: RADIUS.sm / 2,
              backgroundColor: METER.track,
              border: `${e.strength > 0.05 ? 2 : 1}px solid ${e.strength > 0.05 ? ROLE_INK.request : SEMANTIC_COLORS.borderDefault}`,
              boxSizing: "border-box",
              overflow: "hidden",
            }}
          >
            <div style={{ width: `${amount * 100}%`, height: "100%", backgroundColor: fillColor }} />
          </div>
        );
      })}
    </div>
  );
};
