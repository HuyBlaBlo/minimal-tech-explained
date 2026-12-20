import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { getPointAtLength, getLength } from "@remotion/paths";
import { RoleName, DEFAULT_INTERPOLATE_OPTIONS } from "../../theme";
import { EmphasisValue } from "../emphasis/engine";
import { PacketPill } from "./PacketPill";

export interface LabeledPacketProps {
  /** SVG path in the direction of travel (start -> end). */
  path: string;
  startFrame: number;
  /** Frames spent travelling along the path. */
  durationInFrames: number;
  /**
   * Frames the packet rests at the end of the path and fades out
   * (e.g. a request stopped at a failed server). 0 = vanish on arrival.
   */
  holdFrames?: number;
  /** Path fractions the packet travels between (e.g. stop short of an X cap). */
  startFraction?: number;
  endFraction?: number;
  /** Easing of the travel progress (default linear). */
  easing?: (t: number) => number;
  /** Optional mono label (e.g. "GET /products"). Omit for a plain small packet. */
  label?: string;
  /** Role colour of the pill (the sender's role, e.g. "client"). Ignored when `color` is given. */
  role?: RoleName;
  color?: string;
  /** 0..1 emphasis or the value from useEmphasis(): white outline + stronger glow. */
  emphasis?: number | EmphasisValue;
  /** Packet height; width is `size * 2` without a label, or fits the label. */
  size?: number;
  /** Soft glow: off by default (packets stay crisp); only for the single focused element. */
  glow?: boolean;
  /** Overall opacity multiplier (e.g. quiet background probes). */
  opacity?: number;
  /** Rotate to follow the path tangent (kept upright for labels). */
  alignToPath?: boolean;
  style?: React.CSSProperties;
}

const FADE_IN_FRAMES = 4;
const HOLD_FADE_FRAMES = 6;

/**
 * Rounded-rectangle packet that travels along an SVG path, with an optional
 * monospace label. Frame-based and deterministic; hidden outside its window.
 */
export const LabeledPacket: React.FC<LabeledPacketProps> = ({
  path,
  startFrame,
  durationInFrames,
  holdFrames = 0,
  startFraction = 0,
  endFraction = 1,
  easing,
  label,
  role,
  color,
  emphasis,
  size = 14,
  glow = false,
  opacity = 1,
  alignToPath = label === undefined,
  style,
}) => {
  const frame = useCurrentFrame();
  const elapsed = frame - startFrame;

  if (elapsed < 0 || elapsed > durationInFrames + holdFrames) {
    return null;
  }

  const totalLength = getLength(path);
  const linear = Math.min(1, elapsed / Math.max(1, durationInFrames));
  const eased = easing ? easing(linear) : linear;
  const travelled = startFraction + (endFraction - startFraction) * eased;
  const point = getPointAtLength(path, travelled * totalLength);
  const ahead = getPointAtLength(path, Math.min(totalLength, travelled * totalLength + 1));
  const behind = getPointAtLength(path, Math.max(0, travelled * totalLength - 1));

  if (!point || !ahead || !behind) {
    return null;
  }

  let angle = 0;
  if (alignToPath) {
    angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
    if (angle > 90) angle -= 180;
    if (angle < -90) angle += 180;
  }

  const fadeIn = interpolate(elapsed, [0, FADE_IN_FRAMES], [0, 1], DEFAULT_INTERPOLATE_OPTIONS);
  const fadeOut =
    holdFrames > 0
      ? interpolate(
          elapsed,
          [durationInFrames + holdFrames - HOLD_FADE_FRAMES, durationInFrames + holdFrames],
          [1, 0],
          DEFAULT_INTERPOLATE_OPTIONS
        )
      : 1;

  return (
    <PacketPill
      label={label}
      role={role}
      color={color}
      size={size}
      glow={glow}
      emphasis={emphasis}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        opacity: Math.min(fadeIn, fadeOut) * opacity,
        transform: `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%) rotate(${angle}deg)`,
        pointerEvents: "none",
        zIndex: 10,
        ...style,
      }}
    />
  );
};
