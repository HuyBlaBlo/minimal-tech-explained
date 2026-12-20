import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BASE_COLORS,
  ROLE_INK,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  LETTER_SPACING,
  COMPONENT_SPACING,
  ANIMATION_DURATIONS,
  RADIUS,
  BORDER_WIDTH,
  SPACING,
  SPRING_PRESETS,
  getSpringProgress,
} from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { EmphasisFx, dimOpacity, glowShadow, liftFill } from "../emphasis/fx";

export interface VisitorsClusterProps {
  label?: string;
  /** Number of visitor dots (laid out in `columns`). */
  count?: number;
  columns?: number;
  width?: number;
  height?: number;
  accentColor?: string;
  /** 0..1 amount of focus, or the full value from useEmphasis(): ring, ping, glow, content pulse. */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  startFrame?: number;
  style?: React.CSSProperties;
}

const VisitorGlyph: React.FC<{ color: string; size: number }> = ({
  color,
  size,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
);

/** Card showing many small client glyphs, which appear one by one. */
export const VisitorsCluster: React.FC<VisitorsClusterProps> = ({
  label = "Visitors",
  count = 12,
  columns = 4,
  width = 260,
  height = 220,
  accentColor = ROLE_INK.client,
  emphasis: emphasisProp,
  emphasisTarget,
  startFrame = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const e = resolveEmphasis(useEmphasisInput(emphasisProp, emphasisTarget));
  const cardProgress = getSpringProgress({
    frame,
    fps,
    startFrame,
    config: SPRING_PRESETS.snappy,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: SPACING.lg,
        width,
        height,
        position: "relative",
        backgroundColor: liftFill(BASE_COLORS.background, e, accentColor, 0.55),
        border: `${BORDER_WIDTH.thick}px solid ${accentColor}`,
        borderRadius: RADIUS.lg,
        padding: `${COMPONENT_SPACING.nodePadding.y}px ${COMPONENT_SPACING.nodePadding.x}px`,
        boxShadow: glowShadow(e, accentColor) || undefined,
        boxSizing: "border-box",
        opacity: Math.min(1, Math.max(0, cardProgress)) * dimOpacity(e),
        userSelect: "none",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: SPACING.lg,
          transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, 36px)`,
            gap: SPACING.md,
          }}
        >
          {Array.from({ length: count }, (_, i) => {
            const p = getSpringProgress({
              frame,
              fps,
              startFrame,
              delay:
                ANIMATION_DURATIONS.staggerDelay +
                i * ANIMATION_DURATIONS.staggerDelay,
              config: SPRING_PRESETS.snappy,
            });
            return (
              <div
                key={i}
                style={{
                  opacity: Math.min(1, Math.max(0, p)),
                  transform: `scale(${0.6 + 0.4 * p})`,
                }}
              >
                <VisitorGlyph color={accentColor} size={36} />
              </div>
            );
          })}
        </div>
        <span
          style={{
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semiBold,
            lineHeight: LINE_HEIGHTS.snug,
            letterSpacing: LETTER_SPACING.tight,
            color: accentColor,
          }}
        >
          {label}
        </span>
      </div>
      <EmphasisFx
        value={e}
        radius={RADIUS.lg}
        palette={{ ring: ROLE_INK.client, ping: ROLE_INK.client }}
      />
    </div>
  );
};
