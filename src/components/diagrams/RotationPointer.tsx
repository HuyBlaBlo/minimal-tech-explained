import React from "react";
import { useCurrentFrame } from "remotion";
import { BASE_COLORS, EASING_PRESETS } from "../../theme";
import { clamp01, mix } from "./flow";

export interface PointerStop {
  /** Frame at which the pointer has ARRIVED on this stop. */
  frame: number;
  y: number;
}

export interface RotationPointerProps {
  x: number;
  stops: readonly PointerStop[];
  /** Frames a hop between stops takes (it leaves `moveFrames` before the next stop's frame). */
  moveFrames: number;
  /** Sideways bulge of the wrap-around hop (last stop back to the first), in px. */
  wrapBulge?: number;
  /** Overall opacity (0..1). */
  opacity?: number;
}

/** Small caret that hops between pool slots and loops from the last back to the first. */
export const RotationPointer: React.FC<RotationPointerProps> = ({
  x,
  stops,
  moveFrames,
  wrapBulge = 36,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (stops.length === 0 || frame < stops[0].frame || opacity <= 0) {
    return null;
  }

  let y = stops[0].y;
  let bulge = 0;
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1];
    const next = stops[i];
    const t = clamp01((frame - (next.frame - moveFrames)) / moveFrames);
    if (t > 0) {
      const e = EASING_PRESETS.easeInOutCubic(t);
      y = mix(prev.y, next.y, e);
      if (next.y < prev.y) {
        bulge = Math.sin(Math.PI * e) * wrapBulge;
      } else {
        bulge = 0;
      }
    }
  }

  return (
    <svg
      width={44}
      height={44}
      viewBox="-22 -22 44 44"
      style={{
        position: "absolute",
        left: x + bulge - 22,
        top: y - 22,
        opacity,
        pointerEvents: "none",
        zIndex: 15,
      }}
    >
      <circle r={17} fill={BASE_COLORS.background} stroke={BASE_COLORS.accent} strokeWidth={3} />
      <polygon points="-7,0 5,-8 5,8" fill={BASE_COLORS.accent} />
    </svg>
  );
};
