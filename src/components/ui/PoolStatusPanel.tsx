import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BASE_COLORS,
  BORDER_WIDTH,
  COMPONENT_SPACING,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  SEMANTIC_COLORS,
  SHADOWS,
  SPACING,
  SPRING_PRESETS,
  getLinearProgress,
  getSpringProgress,
} from "../../theme";
import { StatusChip, ChipStatus } from "./StatusChip";

export interface PoolStatusRow {
  name: string;
  status: ChipStatus;
  /** Frame at which this row appears. */
  appearFrame: number;
}

export interface PoolStatusPanelProps {
  title: string;
  rows: readonly PoolStatusRow[];
  /** Frame at which the panel opens. */
  startFrame: number;
  width?: number;
  /** Extra opacity multiplier (fade-out by the scene). */
  opacity?: number;
  style?: React.CSSProperties;
}

/** Opaque card that lists stored status rows (name + icon/label chip). Rows appear one at a time. */
export const PoolStatusPanel: React.FC<PoolStatusPanelProps> = ({
  title,
  rows,
  startFrame,
  width = 320,
  opacity = 1,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = getSpringProgress({ frame, fps, startFrame, config: SPRING_PRESETS.snappy });
  if (open <= 0 || opacity <= 0) {
    return null;
  }

  return (
    <div
      style={{
        width,
        boxSizing: "border-box",
        backgroundColor: BASE_COLORS.surface,
        border: `${BORDER_WIDTH.thick}px solid ${SEMANTIC_COLORS.borderDefault}`,
        borderRadius: RADIUS.lg,
        padding: `${COMPONENT_SPACING.cardPadding.y}px ${COMPONENT_SPACING.cardPadding.x}px`,
        display: "flex",
        flexDirection: "column",
        gap: SPACING.md,
        opacity: Math.min(1, open) * opacity,
        transform: `scale(${0.92 + 0.08 * Math.min(1, open)})`,
        transformOrigin: "50% 0%",
        boxShadow: SHADOWS.raised,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: FONT_FAMILIES.primary,
          fontSize: FONT_SIZES.body,
          fontWeight: FONT_WEIGHTS.semiBold,
          color: BASE_COLORS.text,
        }}
      >
        {title}
      </span>
      {rows.map((row) => {
        const p = getLinearProgress({ frame, startFrame: row.appearFrame, durationInFrames: 10 });
        return (
          <div
            key={row.name}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: p,
              transform: `translateX(${(1 - p) * 12}px)`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_FAMILIES.primary,
                fontSize: FONT_SIZES.label,
                fontWeight: FONT_WEIGHTS.semiBold,
                color: BASE_COLORS.text,
              }}
            >
              {row.name}
            </span>
            <StatusChip status={row.status} />
          </div>
        );
      })}
    </div>
  );
};
