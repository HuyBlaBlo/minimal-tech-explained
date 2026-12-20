import React from "react";
import {
  BASE_COLORS,
  ROLE_COLORS,
  ROLE_INK,
  ROLE_ON,
  ROLE_FOCUS,
  RoleName,
  WHITE,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  LETTER_SPACING,
  COMPONENT_SPACING,
  RADIUS,
  BORDER_WIDTH,
  EmphasisState,
  blendColors,
  withAlpha,
} from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimOpacity, glowShadow } from "../emphasis/fx";

/**
 * Colour family of a badge: success = green, warning = orange, error = danger red, neutral = muted
 * grey, primary / secondary / probe = neutral slate (tags and label chips are never a role colour),
 * server = cyan. Status badges are outlined chips; they never turn into a solid fill.
 */
export type BadgeState =
  | "success"
  | "warning"
  | "error"
  | "neutral"
  | "primary"
  | "secondary"
  | "probe"
  | "server";

export interface BadgeProps {
  label: string;
  /** Leading icon so state is never conveyed by colour alone. */
  icon?: React.ReactNode;
  state?: BadgeState;
  variant?: "solid" | "outline" | "subtle";
  /** 0..1 amount of emphasis, or the full value from useEmphasis() / <Emphasis>: brighter border and text, small glow. */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  emphasisState?: EmphasisState;
  style?: React.CSSProperties;
}

interface StateColorConfig {
  /** Text / outline colour on the dark canvas. */
  ink: string;
  /** Brighter tint used when stressed. */
  focus: string;
  /** Solid fill colour and the text on it (variant "solid" only). */
  solid: string;
  on: string;
}

const cfgOf = (role: RoleName): StateColorConfig => ({
  ink: ROLE_INK[role],
  focus: ROLE_FOCUS[role],
  solid: ROLE_COLORS[role],
  on: ROLE_ON[role],
});
const STATE_COLORS: Record<BadgeState, StateColorConfig> = {
  success: cfgOf("success"),
  warning: cfgOf("warning"),
  error: cfgOf("danger"),
  neutral: {
    ink: BASE_COLORS.muted,
    focus: WHITE,
    solid: ROLE_COLORS.neutral,
    on: ROLE_ON.neutral,
  },
  primary: cfgOf("probe"),
  secondary: cfgOf("probe"),
  probe: cfgOf("probe"),
  server: cfgOf("server"),
};

/** Small pill: coloured by role, icon + label. Subtle / outline for secondary things, solid for the stressed one. */
export const Badge: React.FC<BadgeProps> = ({
  label,
  icon,
  state = "neutral",
  variant = "subtle",
  emphasis: emphasisProp,
  emphasisTarget,
  emphasisState,
  style,
}) => {
  const cfg = STATE_COLORS[state];
  const emphasis = useEmphasisInput(emphasisProp, emphasisTarget);
  const e = resolveEmphasis(
    emphasis,
    emphasisState ?? (typeof emphasis === "number" ? "focus" : undefined),
  );

  let bg: string = withAlpha(cfg.ink, 0.14);
  let text: string = cfg.ink;
  let border: string = `${BORDER_WIDTH.hairline}px solid ${withAlpha(cfg.ink, 0.5)}`;

  if (variant === "outline") {
    bg = "transparent";
    border = `${BORDER_WIDTH.default}px solid ${cfg.ink}`;
  } else if (variant === "solid") {
    bg = cfg.solid;
    text = cfg.on;
    border = "none";
  }
  // Emphasis: brighter border and text (never a solid fill); a caller's opaque background is kept.
  if (variant !== "solid" && e.strength > 0.01) {
    border = `${BORDER_WIDTH.default}px solid ${blendColors(cfg.ink, cfg.focus, e.strength)}`;
    text = blendColors(cfg.ink, cfg.focus, e.strength);
    if (typeof style?.backgroundColor !== "string") {
      bg = withAlpha(cfg.ink, 0.14 + 0.1 * e.strength);
    }
  }
  if (typeof style?.backgroundColor === "string") {
    bg = style.backgroundColor;
  }

  const shadow = glowShadow(e, cfg.ink);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT_FAMILIES.code,
        fontSize: FONT_SIZES.badge,
        fontWeight: FONT_WEIGHTS.semiBold,
        lineHeight: LINE_HEIGHTS.tight,
        letterSpacing: LETTER_SPACING.wide,
        textTransform: "uppercase",
        color: text,
        border,
        borderRadius: RADIUS.full,
        padding: `${COMPONENT_SPACING.badgePadding.y}px ${COMPONENT_SPACING.badgePadding.x}px`,
        gap: icon ? 6 : undefined,
        boxShadow: shadow || undefined,
        opacity: dimOpacity(e),
        transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
        ...style,
        backgroundColor: bg,
      }}
    >
      {icon}
      {label}
    </span>
  );
};
