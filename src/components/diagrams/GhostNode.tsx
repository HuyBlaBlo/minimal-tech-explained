import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BASE_COLORS,
  ROLE_COLORS,
  ROLE_INK,
  ROLE_ON,
  ROLE_FOCUS,
  WHITE,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  LETTER_SPACING,
  COMPONENT_SPACING,
  RADIUS,
  BORDER_WIDTH,
  SPACING,
  SPRING_PRESETS,
  blendColors,
  readableOn,
  SHADOWS,
  getSpringProgress,
} from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { AnimatedLabel } from "../emphasis/AnimatedLabel";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { EmphasisFx, dimOpacity, glowShadow, liftFill } from "../emphasis/fx";
import { LoadBalancerIcon, StatusGlyph } from "./NodeIcons";
import { DIMMED_OPACITY } from "./BlockedConnection";
import { clamp01 } from "./flow";

export interface GhostNodeProps {
  label: string;
  icon?: React.ReactNode;
  /** Role hue of the outline and the final fill. Default: load balancer. */
  accentColor?: string;
  width?: number | string;
  height?: number | string;
  /** 0..1: dashed outline -> solid card. The fill is always opaque (lines never show through). */
  fill?: number;
  /** 0..1: failed / offline look (neutral raised card, danger outline and icon, X badge). Never a red fill. */
  failed?: number;
  /** 0..1 amount of focus, or the full value from useEmphasis() / <Emphasis>. */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  animated?: boolean;
  startFrame?: number;
  /** Extra opacity multiplier (0..1), e.g. for cross-fades. */
  opacity?: number;
  dimmed?: boolean;
  previousLabel?: string;
  labelChangeFrame?: number;
  style?: React.CSSProperties;
}

/**
 * Dashed-outline placeholder for a component that is proposed but not built yet
 * (e.g. the Load balancer slot). With `fill` it morphs into the solid load-balancer node
 * (green fill, dark label, line icon).
 */
export const GhostNode: React.FC<GhostNodeProps> = ({
  label,
  icon,
  accentColor = ROLE_COLORS.loadBalancer,
  width = 240,
  height,
  fill = 0,
  failed = 0,
  emphasis: emphasisProp,
  emphasisTarget,
  animated = false,
  startFrame = 0,
  opacity = 1,
  dimmed = false,
  previousLabel,
  labelChangeFrame,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = animated ? getSpringProgress({ frame, fps, startFrame, config: SPRING_PRESETS.snappy }) : 1;
  const f = clamp01(fill);
  const e = resolveEmphasis(useEmphasisInput(emphasisProp, emphasisTarget));

  const dashColor = accentColor === ROLE_COLORS.loadBalancer ? ROLE_INK.loadBalancer : accentColor;
  const fa = clamp01(failed);
  const failFill = blendColors(BASE_COLORS.surfaceHover, accentColor, 0.08);
  const bg0 =
    f < 0.5
      ? liftFill(blendColors(BASE_COLORS.background, accentColor, f), e, dashColor, 0.55)
      : liftFill(blendColors(BASE_COLORS.background, accentColor, f), e, accentColor === ROLE_COLORS.loadBalancer ? ROLE_FOCUS.loadBalancer : WHITE);
  // Text on the solid fill: white on the load-balancer green, dark when the fill is animated to a light colour (e.g. failure).
  const onFill = accentColor === ROLE_COLORS.loadBalancer ? ROLE_ON.loadBalancer : readableOn(accentColor);
  const bg = blendColors(bg0, failFill, fa);
  const textColor = blendColors(blendColors(BASE_COLORS.text, onFill, f), BASE_COLORS.text, fa);
  const iconColor = blendColors(blendColors(dashColor, onFill, f), ROLE_INK.danger, fa);
  const glow = glowShadow(e, accentColor);
  const shadow = [f > 0.5 ? SHADOWS.raised : "", glow].filter(Boolean).join(", ");

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: SPACING.sm,
        width,
        height,
        minWidth: 160,
        backgroundColor: bg,
        border: `${BORDER_WIDTH.thick}px solid transparent`,
        borderRadius: RADIUS.lg,
        padding: `${COMPONENT_SPACING.nodePadding.y}px ${COMPONENT_SPACING.nodePadding.x}px`,
        boxSizing: "border-box",
        boxShadow: shadow || undefined,
        opacity: clamp01(progress) * opacity * (dimmed ? DIMMED_OPACITY : 1) * dimOpacity(e),
        transform: `scale(${0.9 + 0.1 * Math.min(1, progress)})`,
        userSelect: "none",
        ...style,
      }}
    >
      {/* Dashed outline fades out as the solid fill arrives */}
      <div
        style={{
          position: "absolute",
          inset: -BORDER_WIDTH.thick,
          borderRadius: RADIUS.lg,
          border: `${BORDER_WIDTH.thick}px dashed ${dashColor}`,
          opacity: 1 - f,
          pointerEvents: "none",
        }}
      />
      {fa > 0.01 && (
        <>
          <div
            style={{
              position: "absolute",
              inset: -BORDER_WIDTH.thick,
              borderRadius: RADIUS.lg,
              border: `${BORDER_WIDTH.thick}px solid ${ROLE_INK.danger}`,
              opacity: fa,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              width: 30,
              height: 30,
              borderRadius: RADIUS.full,
              backgroundColor: ROLE_COLORS.danger,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: fa,
            }}
          >
            <StatusGlyph kind="cross" size={18} color={ROLE_ON.danger} />
          </div>
        </>
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: SPACING.sm,
          transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
        }}
      >
        <div style={{ color: iconColor }}>{icon ?? <LoadBalancerIcon size={44} color={iconColor} />}</div>
        <AnimatedLabel
          text={label}
          previousText={previousLabel}
          changeFrame={labelChangeFrame}
          color={textColor}
          flashPlate={ROLE_ON.loadBalancer}
          flashText={ROLE_INK.loadBalancer}
          fontSize={FONT_SIZES.diagram}
          wrap={typeof width === "number" && width < 240}
          fontFamily={FONT_FAMILIES.primary}
          fontWeight={FONT_WEIGHTS.semiBold}
          style={{ lineHeight: LINE_HEIGHTS.snug, letterSpacing: LETTER_SPACING.tight }}
        />
      </div>
      <EmphasisFx value={e} radius={RADIUS.lg} palette={{ ring: f > 0.5 ? onFill : dashColor, ping: ROLE_FOCUS.loadBalancer }} />
    </div>
  );
};
