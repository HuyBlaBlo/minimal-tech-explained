import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_WEIGHTS,
  SPRING_PRESETS,
  ANIMATION_DURATIONS,
  getSpringProgress,
  getLinearProgress,
} from "../../theme";

export interface GapMarkerProps {
  /** Centre of the marker in canvas coordinates. */
  x: number;
  y: number;
  size?: number;
  symbol?: string;
  color?: string;
  startFrame: number;
  /** Frame at which the marker fades out (e.g. when the missing piece resolves). */
  endFrame?: number;
}

/** Dashed circle with a symbol, marking a missing piece in a diagram. */
export const GapMarker: React.FC<GapMarkerProps> = ({
  x,
  y,
  size = 96,
  symbol = "?",
  color = BASE_COLORS.warning,
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = getSpringProgress({ frame, fps, startFrame, config: SPRING_PRESETS.snappy });
  const out =
    endFrame === undefined
      ? 0
      : getLinearProgress({ frame, startFrame: endFrame, durationInFrames: ANIMATION_DURATIONS.fast });
  const opacity = Math.min(1, Math.max(0, appear)) * (1 - out);
  if (opacity <= 0) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        boxSizing: "border-box",
        borderRadius: "50%",
        backgroundColor: BASE_COLORS.background,
        border: `3px dashed ${color}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT_FAMILIES.code,
        fontWeight: FONT_WEIGHTS.bold,
        fontSize: size * 0.5,
        color,
        opacity,
        transform: `scale(${0.8 + 0.2 * Math.min(1, appear)})`,
        pointerEvents: "none",
        // Marks this element as a diagram node for the connection audit.
        ["--flow-node" as string]: "1",
      }}
    >
      {symbol}
    </div>
  );
};
