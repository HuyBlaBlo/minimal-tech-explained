import React from "react";
import { useCurrentFrame } from "remotion";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LAYOUT,
  EASING_PRESETS,
  RADIUS,
  ROLE_FOCUS,
  ROLE_INK,
  POOL_STROKE,
  POOL_STROKE_OPACITY,
  blendColors,
  withAlpha,
} from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimOpacity, glowShadow } from "../emphasis/fx";
import { clamp01 } from "./flow";

export interface PoolBracketProps {
  left: number;
  top: number;
  right: number;
  bottom: number;
  label: string;
  /** Frame at which the container starts drawing on, and how long it takes. */
  startFrame: number;
  durationInFrames: number;
  /** Border colour at rest. Default: neutral slate. */
  color?: string;
  /** Optional icon inside the label chip. */
  icon?: React.ReactNode;
  /** 0..1 amount of focus, or the full value from useEmphasis(): brighter border and chip text. */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  /** Render an invisible 2 px node strip on the LEFT boundary so lanes can end exactly on the bracket. */
  anchorLeft?: boolean;
}

/**
 * Pool / network container: a dashed rounded outline around a group of nodes, in a muted tone of the
 * neutral slate, with a small label chip above it. The border draws on; the chip follows.
 */
export const PoolBracket: React.FC<PoolBracketProps> = ({
  left,
  top,
  right,
  bottom,
  label,
  startFrame,
  durationInFrames,
  color = POOL_STROKE,
  icon,
  emphasis: emphasisProp,
  emphasisTarget,
  anchorLeft = false,
}) => {
  const frame = useCurrentFrame();
  const maskId = React.useId();
  const p = EASING_PRESETS.easeInOutCubic(clamp01((frame - startFrame) / durationInFrames));
  const e = resolveEmphasis(useEmphasisInput(emphasisProp, emphasisTarget));
  if (p <= 0) {
    return null;
  }
  const r = RADIUS.xl;
  const d = `M ${left + r} ${top} H ${right - r} Q ${right} ${top} ${right} ${top + r} V ${bottom - r} Q ${right} ${bottom} ${right - r} ${bottom} H ${left + r} Q ${left} ${bottom} ${left} ${bottom - r} V ${top + r} Q ${left} ${top} ${left + r} ${top} Z`;
  const labelOpacity = clamp01((p - 0.5) / 0.5);
  const lift = Math.max(e.strength, e.done * 0.35);
  const stroke = blendColors(color, ROLE_FOCUS.probe, lift);
  const strokeOpacity = POOL_STROKE_OPACITY + (1 - POOL_STROKE_OPACITY) * lift;
  const strokeW = 2.5 + 1.5 * e.strength;
  const chipFill = blendColors(BASE_COLORS.surface, BASE_COLORS.surfaceHover, e.strength);
  const chipText = blendColors(ROLE_INK.probe, ROLE_FOCUS.probe, e.strength);
  const chipBorder = blendColors(color, ROLE_FOCUS.probe, lift);

  return (
    <>
      {anchorLeft && (
        <div
          style={{
            position: "absolute",
            left: left - 1,
            top,
            width: 2,
            height: bottom - top,
            opacity: p,
            pointerEvents: "none",
            ["--flow-node" as string]: "1",
          }}
        />
      )}
      <svg
        width={LAYOUT.width}
        height={LAYOUT.height}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}
      >
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={LAYOUT.width} height={LAYOUT.height}>
            <path d={d} pathLength={1} fill="none" stroke="white" strokeWidth={strokeW + 8} strokeDasharray={`${p} 1.01`} />
          </mask>
        </defs>
        <path
          d={d}
          pathLength={1}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeW}
          strokeLinecap="round"
          strokeDasharray="0.011 0.008"
          opacity={strokeOpacity * dimOpacity(e)}
          mask={`url(#${maskId})`}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left,
          width: right - left,
          top: top - 54,
          display: "flex",
          justifyContent: "center",
          opacity: labelOpacity * dimOpacity(e),
          zIndex: 20,
          ["--flow-label" as string]: "1",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label + 2,
            fontWeight: FONT_WEIGHTS.semiBold,
            color: chipText,
            backgroundColor: chipFill,
            border: `2px solid ${chipBorder}`,
            borderRadius: RADIUS.full,
            padding: "5px 18px",
            boxShadow: glowShadow(e, ROLE_FOCUS.probe) || `0 0 0 4px ${withAlpha(BASE_COLORS.background, 1)}`,
            transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
          }}
        >
          {icon}
          {label}
        </span>
      </div>
    </>
  );
};
