import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BASE_COLORS,
  SPRING_PRESETS,
  ANIMATION_DURATIONS,
  getSpringProgress,
  getLinearProgress,
} from "../../theme";
import { Point } from "./geometry";
import { Connection } from "./Connection";

/** Opacity used for "dimmed" nodes and lines (not available / blocked). */
export const DIMMED_OPACITY = 0.4;

export interface DimmedProps {
  dimmed?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/** Dimmed state wrapper for nodes and other elements. */
export const Dimmed: React.FC<DimmedProps> = ({ dimmed = true, children, style }) => (
  <div style={{ opacity: dimmed ? DIMMED_OPACITY : 1, ...style }}>{children}</div>
);

export interface BlockCapProps {
  /** Centre of the cap, in the same coordinate space as the connection. */
  x: number;
  y: number;
  radius?: number;
  color?: string;
  /** Frame at which the cap pops in. Omit for always visible. */
  startFrame?: number;
  opacity?: number;
}

/** Round X marker showing exactly where traffic is blocked. */
export const BlockCap: React.FC<BlockCapProps> = ({
  x,
  y,
  radius = 16,
  color = BASE_COLORS.error,
  startFrame,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress =
    startFrame === undefined
      ? 1
      : getSpringProgress({ frame, fps, startFrame, config: SPRING_PRESETS.snappy });
  const arm = radius * 0.42;

  return (
    <svg
      width={radius * 2 + 4}
      height={radius * 2 + 4}
      viewBox={`${-radius - 2} ${-radius - 2} ${radius * 2 + 4} ${radius * 2 + 4}`}
      style={{
        position: "absolute",
        left: x - radius - 2,
        top: y - radius - 2,
        opacity: Math.min(1, Math.max(0, progress)) * opacity,
        transform: `scale(${0.6 + 0.4 * progress})`,
        pointerEvents: "none",
        zIndex: 12,
      }}
    >
      <circle r={radius} fill={BASE_COLORS.background} stroke={color} strokeWidth={3} />
      <path
        d={`M ${-arm} ${-arm} L ${arm} ${arm} M ${arm} ${-arm} L ${-arm} ${arm}`}
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

export interface BlockedConnectionProps {
  from: Point;
  to: Point;
  /** Which end carries the X: the sending end ("start", default) or the receiving end. */
  capAt?: "start" | "end";
  /** Draw the X cap (turn off when several lanes share one cap). */
  cap?: boolean;
  dashed?: boolean;
  arrowhead?: boolean;
  dimmed?: boolean;
  color?: string;
  strokeWidth?: number;
  /** Fade-in start; omit for always visible. */
  startFrame?: number;
  /** Opacity of the X cap only (0..1), for fading it out while the line stays. */
  capOpacity?: number;
}

/**
 * Dimmed connection with an X cap next to the node at the chosen end.
 * Default: the cap sits at the SENDING end ("nothing is sent from here").
 */
export const BlockedConnection: React.FC<BlockedConnectionProps> = ({
  from,
  to,
  capAt = "start",
  cap = true,
  dashed = false,
  arrowhead = false,
  dimmed = true,
  color = BASE_COLORS.muted,
  strokeWidth = 2,
  startFrame,
  capOpacity = 1,
}) => {
  const frame = useCurrentFrame();
  const appear =
    startFrame === undefined
      ? 1
      : getLinearProgress({ frame, startFrame, durationInFrames: ANIMATION_DURATIONS.fast });

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const capRadius = 16;
  const inset = capRadius + 4;
  const capPoint =
    capAt === "start"
      ? { x: from.x + (dx / len) * inset, y: from.y + (dy / len) * inset }
      : { x: to.x - (dx / len) * inset, y: to.y - (dy / len) * inset };

  return (
    <>
      <Connection
        from={from}
        to={to}
        color={color}
        strokeWidth={strokeWidth}
        dashed={dashed}
        arrowhead={arrowhead}
        style={{ opacity: (dimmed ? DIMMED_OPACITY : 1) * appear }}
      />
      {cap && <BlockCap x={capPoint.x} y={capPoint.y} radius={capRadius} startFrame={startFrame} opacity={capOpacity} />}
    </>
  );
};
