import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LAYOUT,
  SEMANTIC_COLORS,
  SPACING,
} from "../../theme";
import { clamp01 } from "./flow";

export interface DetectionTimelineProps {
  /** Time axis extent and vertical position (canvas px). */
  left: number;
  right: number;
  y: number;
  /** Where the delay starts (the failure) and where the bracket currently ends (grows with time). */
  startX: number;
  endX: number;
  /** 0..1: the failure marker (X) is shown. */
  failShown: number;
  /** 0..1: the end marker (detection) is shown. */
  doneShown: number;
  /** 0..1: bracket + label visibility. */
  bracketShown: number;
  label: string;
  opacity?: number;
}

const BRACKET_HEIGHT = SPACING.lg - SPACING.xxs;
const LABEL_GAP = SPACING.sm;

/**
 * Timeline strip: an axis with a failure marker and a bracket that grows until detection.
 * The bracket label is a static label (kept clear of every line).
 */
export const DetectionTimeline: React.FC<DetectionTimelineProps> = ({
  left,
  right,
  y,
  startX,
  endX,
  failShown,
  doneShown,
  bracketShown,
  label,
  opacity = 1,
}) => {
  if (opacity <= 0) {
    return null;
  }
  const top = y - SPACING.sm - BRACKET_HEIGHT;
  const bracket = `M ${startX} ${y - SPACING.sm} V ${top} H ${endX} V ${y - SPACING.sm}`;
  const arm = 6;
  return (
    <>
      <svg
        width={LAYOUT.width}
        height={LAYOUT.height}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", opacity }}
      >
        <line x1={left} x2={right} y1={y} y2={y} stroke={SEMANTIC_COLORS.borderDefault} strokeWidth={3} strokeLinecap="round" />
        <polygon
          points={`${right + 8},${y} ${right - 4},${y - 7} ${right - 4},${y + 7}`}
          fill={SEMANTIC_COLORS.borderDefault}
        />
        {failShown > 0 && (
          <g transform={`translate(${startX} ${y})`} opacity={clamp01(failShown)}>
            <circle r={11} fill={BASE_COLORS.background} stroke={BASE_COLORS.error} strokeWidth={2.5} />
            <path d={`M ${-arm / 1.5} ${-arm / 1.5} L ${arm / 1.5} ${arm / 1.5} M ${arm / 1.5} ${-arm / 1.5} L ${-arm / 1.5} ${arm / 1.5}`} stroke={BASE_COLORS.error} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        )}
        {bracketShown > 0 && endX > startX + 1 && (
          <path d={bracket} fill="none" stroke={BASE_COLORS.warning} strokeWidth={3} strokeLinejoin="round" opacity={clamp01(bracketShown)} />
        )}
        {doneShown > 0 && (
          <g transform={`translate(${endX} ${y})`} opacity={clamp01(doneShown)}>
            <circle r={11} fill={BASE_COLORS.background} stroke={BASE_COLORS.warning} strokeWidth={2.5} />
            <path d="M -5 0 L -1.5 4 L 5 -4" fill="none" stroke={BASE_COLORS.warning} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </svg>
      {bracketShown > 0 && endX > startX + 1 && (
        <div
          style={{
            position: "absolute",
            left: (startX + endX) / 2 - 150,
            width: 300,
            top: top - LABEL_GAP - Math.round(FONT_SIZES.label * 1.4),
            textAlign: "center",
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semiBold,
            color: BASE_COLORS.warning,
            opacity: clamp01(bracketShown) * opacity,
            ["--flow-label" as string]: "1",
          }}
        >
          {label}
        </div>
      )}
    </>
  );
};
