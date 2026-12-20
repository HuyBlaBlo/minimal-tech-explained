import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BASE_COLORS,
  SEMANTIC_COLORS,
  ROLE_INK,
  WHITE,
  blendColors,
  SHADOWS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  LETTER_SPACING,
  SPACING,
  COMPONENT_SPACING,
  RADIUS,
  BORDER_WIDTH,
  SPRING_PRESETS,
  getSpringProgress,
} from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimOpacity, liftFill } from "../emphasis/fx";

export interface InfoCardProps {
  title?: string;
  description?: string;
  children?: React.ReactNode;
  width?: number | string;
  maxWidth?: number | string;
  /** Ignored: cards are neutral. Kept so older callers compile. */
  accentColor?: string;
  highlight?: boolean;
  /** 0..1 amount of focus, or the full value from useEmphasis() / <Emphasis> (brighter border and text, white left tick). */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  animated?: boolean;
  startFrame?: number;
  style?: React.CSSProperties;
}

export const InfoCard: React.FC<InfoCardProps> = ({
  title,
  description,
  children,
  width,
  maxWidth,
  highlight = false,
  emphasis: emphasisProp,
  emphasisTarget,
  animated = false,
  startFrame = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = animated
    ? getSpringProgress({
        frame,
        fps,
        startFrame,
        config: SPRING_PRESETS.snappy,
      })
    : 1;

  const opacity = animated ? Math.min(1, Math.max(0, progress)) : 1;
  const scale = animated ? 0.9 + progress * 0.1 : 1;
  const translateY = animated ? (1 - progress) * 16 : 0;

  const e = resolveEmphasis(useEmphasisInput(emphasisProp, emphasisTarget));
  // Cards are neutral: surface fill, neutral border, white text. Emphasis = brighter border and text
  // plus a small white tick on the left; never a role colour.
  const lift = Math.max(e.strength, highlight ? 1 : 0);
  const border = `${BORDER_WIDTH.default}px solid ${blendColors(SEMANTIC_COLORS.borderDefault, ROLE_INK.neutral, lift)}`;
  const resolvedBoxShadow =
    highlight || lift > 0 ? SHADOWS.cardAccent : SHADOWS.card;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        position: "relative",
        backgroundColor: liftFill(
          highlight ? BASE_COLORS.surfaceHover : SEMANTIC_COLORS.cardBackground,
          e,
          WHITE,
          0.25,
        ),
        border,
        borderRadius: RADIUS.lg,
        padding: `${COMPONENT_SPACING.cardPadding.y}px ${COMPONENT_SPACING.cardPadding.x}px`,
        boxShadow: resolvedBoxShadow,
        width,
        maxWidth,
        opacity: opacity * dimOpacity(e),
        transform:
          animated && (translateY !== 0 || scale !== 1)
            ? `translate3d(0, ${translateY}px, 0) scale(${scale})`
            : undefined,
        ...style,
      }}
    >
      {lift > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 6,
            top: "28%",
            height: "44%",
            width: 3,
            borderRadius: 2,
            backgroundColor: WHITE,
            opacity: lift,
          }}
        />
      )}
      {title && (
        <h3
          style={{
            margin: 0,
            marginBottom: description || children ? SPACING.xs : 0,
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.bodyLarge,
            fontWeight: FONT_WEIGHTS.semiBold,
            lineHeight: LINE_HEIGHTS.snug,
            letterSpacing: LETTER_SPACING.tight,
            color: BASE_COLORS.text,
          }}
        >
          {title}
        </h3>
      )}

      {description && (
        <p
          style={{
            margin: 0,
            marginBottom: children ? SPACING.md : 0,
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.regular,
            lineHeight: LINE_HEIGHTS.normal,
            color: blendColors(BASE_COLORS.muted, BASE_COLORS.text, lift),
          }}
        >
          {description}
        </p>
      )}

      {children}
    </div>
  );
};
