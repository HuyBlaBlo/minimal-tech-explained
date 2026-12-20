import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  BASE_COLORS,
  SEMANTIC_COLORS,
  ROLE_COLORS,
  ROLE_INK,
  ROLE_ON,
  ROLE_FOCUS,
  RoleName,
  EmphasisState,
  EMPHASIS,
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
  blendColors,
  getSpringProgress,
  readableOn,
  SHADOWS,
  WHITE,
  withAlpha,
} from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { AnimatedLabel } from "../emphasis/AnimatedLabel";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { EmphasisFx, dimAmount, dimColor, glowShadow, liftFill } from "../emphasis/fx";
import { StatusGlyph, StatusGlyphKind } from "./NodeIcons";

/** Persistent domain states of a node (legacy API). */
export type NodeDomainState = "default" | "active" | "success" | "warning" | "error" | "disabled";
/**
 * `state` accepts the domain states above AND the emphasis states (idle, dim, focus, done, alert).
 * "active" is the legacy name for a static focus look.
 */
export type NodeState = NodeDomainState | EmphasisState;

const EMPHASIS_STATES: readonly string[] = ["idle", "dim", "focus", "done", "alert"];

export interface BaseNodeProps {
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  tag?: string;
  state?: NodeState;
  /**
   * Emphasis input: a 0..1 amount of `state` (default focus), or the full value from
   * useEmphasis() / <Emphasis>. Scenes pass only this (never colours).
   */
  emphasis?: number | EmphasisValue;
  /** Read the emphasis value of this target id from the scene track (alternative to `emphasis`). */
  emphasisTarget?: string;
  /** Role of the node: picks the colour family. Default "neutral". */
  role?: RoleName;
  /** solid = important node (role fill, dark/white text); outline = secondary (line icon, coloured name). */
  variant?: "solid" | "outline";
  /** Legacy: overrides the role's solid colour. */
  accentColor?: string;
  glowColor?: string;
  /** Label change animation (Server -> App-1): the text it replaces, and the frame it changes. */
  previousLabel?: string;
  labelChangeFrame?: number;
  /** Show the corner glyph for success / warning / error (icon + colour, never colour alone). Default true. */
  stateGlyph?: boolean;
  animated?: boolean;
  startFrame?: number;
  pulse?: boolean;
  width?: number | string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const GLYPH: Partial<Record<NodeDomainState, { kind: StatusGlyphKind; color: string }>> = {
  success: { kind: "check", color: ROLE_COLORS.success },
  warning: { kind: "alert", color: ROLE_COLORS.warning },
  error: { kind: "cross", color: ROLE_COLORS.danger },
};

/** Card behind every system node: solid role fill or outline, emphasis states, label change. */
export const BaseNode: React.FC<BaseNodeProps> = ({
  label,
  sublabel,
  icon,
  tag,
  state = "default",
  emphasis: emphasisProp,
  emphasisTarget,
  role = "neutral",
  variant = "outline",
  accentColor,
  glowColor,
  previousLabel,
  labelChangeFrame,
  stateGlyph = true,
  animated = false,
  startFrame = 0,
  pulse = false,
  width = 240,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // --- emphasis input -------------------------------------------------------------------------
  const isEmphasisState = EMPHASIS_STATES.includes(state);
  const domain: NodeDomainState = isEmphasisState ? "default" : (state as NodeDomainState);
  const emphasisState: EmphasisState | undefined = isEmphasisState
    ? (state as EmphasisState)
    : domain === "active"
      ? "focus"
      : undefined;
  const emphasis = useEmphasisInput(emphasisProp, emphasisTarget);
  const e = resolveEmphasis(emphasis, emphasisState ?? (typeof emphasis === "number" ? "focus" : undefined));

  // --- entrance -------------------------------------------------------------------------------
  const progress = animated ? getSpringProgress({ frame, fps, startFrame, config: SPRING_PRESETS.snappy }) : 1;
  const entrance = animated ? Math.min(1, Math.max(0, progress)) : 1;
  const scaleEntrance = animated ? 0.85 + progress * 0.15 : 1;
  const translateY = animated ? (1 - progress) * 20 : 0;
  const pulseFactor = pulse && domain === "active" ? 1 + 0.03 * Math.sin(((frame - startFrame) / fps) * Math.PI * 2) : 1;

  // --- colours --------------------------------------------------------------------------------
  const solid = variant === "solid";
  const solidFill = accentColor ?? ROLE_COLORS[role];
  const ink = accentColor ?? ROLE_INK[role];
  const onSolid = accentColor ? readableOn(accentColor) : ROLE_ON[role];
  const failed = domain === "error";
  const { opacity: styleOpacity, ...restStyle } = style ?? {};
  // Receded: node colours blend toward the surface (a dimmed cyan server stays cyan-grey).
  // A scene-supplied style.opacity < 1 is treated the same way, so nodes stay opaque over their lines.
  const dimT = Math.min(1, dimAmount(e) + (typeof styleOpacity === "number" && styleOpacity < 1 ? 1 - styleOpacity : 0));

  let fill: string = solid ? solidFill : role === "server" ? BASE_COLORS.surface : BASE_COLORS.background;
  let borderColor: string = solid ? "transparent" : ink;
  let textColor: string = solid ? onSolid : BASE_COLORS.text;
  let iconColor: string = solid ? onSolid : ink;
  let nameColor: string = solid ? onSolid : role === "client" || role === "server" ? ink : BASE_COLORS.text;
  let borderWidth: number = solid ? 0 : BORDER_WIDTH.thick;

  switch (domain) {
    case "error":
      // Offline / failed: neutral raised card with a faint tint of its role, danger outline, danger icon.
      fill = blendColors(BASE_COLORS.surfaceHover, solidFill, 0.08);
      borderColor = ROLE_INK.danger;
      borderWidth = BORDER_WIDTH.thick;
      textColor = BASE_COLORS.text;
      nameColor = BASE_COLORS.text;
      iconColor = ROLE_INK.danger;
      break;
    case "warning":
      borderColor = ROLE_INK.warning;
      borderWidth = BORDER_WIDTH.thick;
      break;
    case "success":
      borderColor = ROLE_INK.success;
      borderWidth = BORDER_WIDTH.thick;
      break;
    case "disabled":
      fill = solid ? blendColors(solidFill, BASE_COLORS.background, 0.7) : BASE_COLORS.background;
      borderColor = solid ? "transparent" : SEMANTIC_COLORS.borderDefault;
      textColor = BASE_COLORS.muted;
      nameColor = BASE_COLORS.muted;
      iconColor = BASE_COLORS.muted;
      break;
    default:
      break;
  }

  if (!failed && domain !== "disabled") {
    fill = solid ? liftFill(fill, e, accentColor ? WHITE : ROLE_FOCUS[role]) : liftFill(fill, e, ink, role === "server" ? 0.16 / EMPHASIS.focusLift : 0.55);
  }
  if (dimT > 0.001 && !failed) {
    fill = dimColor(fill, dimT);
    if (solid) {
      const readable = blendColors(onSolid, readableOn(fill), Math.min(1, dimT / 0.2));
      nameColor = readable;
      iconColor = readable;
      textColor = readable;
    } else {
      borderColor = domain === "default" ? dimColor(borderColor, dimT * 0.8) : borderColor;
      iconColor = dimColor(iconColor, dimT * 0.8);
      nameColor = role === "client" || role === "server" ? dimColor(nameColor, dimT * 0.35) : nameColor;
    }
  }

  const hidden = typeof styleOpacity === "number" && styleOpacity <= 0.02 ? 0 : 1;
  const opacity = (domain === "disabled" ? 0.35 : 1) * entrance * hidden;
  const palette = {
    ring: solid ? ROLE_ON[role] : blendColors(ink, WHITE, 0.55),
    ping: solid ? (accentColor ? solidFill : ROLE_FOCUS[role]) : ink,
  };
  const focusShadow = glowShadow(e, glowColor ?? (solid ? solidFill : ink));
  const baseShadow = solid ? SHADOWS.raised : "none";
  const boxShadow = [baseShadow, focusShadow].filter((x) => x && x !== "none").join(", ") || "none";

  const glyph = stateGlyph ? GLYPH[domain] : undefined;
  const nodeRadius = RADIUS.lg;

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        width,
        minWidth: 160,
        backgroundColor: fill,
        border: `${borderWidth}px solid ${borderColor}`,
        borderRadius: nodeRadius,
        padding: `${COMPONENT_SPACING.nodePadding.y}px ${COMPONENT_SPACING.nodePadding.x}px`,
        boxShadow,
        transform: `translate3d(0, ${translateY}px, 0) scale(${scaleEntrance * pulseFactor})`,
        boxSizing: "border-box",
        userSelect: "none",
        ...restStyle,
        opacity,
      }}
    >
      {/* Content block: the focus pulse scales THIS, so the node boundary (and its lines) never move */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: style?.alignItems ?? "stretch",
          justifyContent: style?.justifyContent ?? "flex-start",
          flex: 1,
          minWidth: 0,
          transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
          transformOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: SPACING.sm,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 44,
              height: 44,
              borderRadius: RADIUS.md,
              backgroundColor: solid ? withAlpha(onSolid, 0.12) : withAlpha(ink, 0.12),
              color: iconColor,
            }}
          >
            {icon}
          </div>

          {tag && (
            <span
              style={{
                fontFamily: FONT_FAMILIES.code,
                fontSize: FONT_SIZES.badge,
                fontWeight: FONT_WEIGHTS.semiBold,
                lineHeight: LINE_HEIGHTS.tight,
                letterSpacing: LETTER_SPACING.wide,
                color: iconColor,
                backgroundColor: solid ? withAlpha(onSolid, 0.12) : withAlpha(ink, 0.12),
                padding: "3px 8px",
                borderRadius: RADIUS.sm,
                textTransform: "uppercase",
              }}
            >
              {tag}
            </span>
          )}
        </div>

        <AnimatedLabel
          text={label}
          previousText={previousLabel}
          changeFrame={labelChangeFrame}
          color={nameColor}
          flashPlate={solid ? ROLE_ON[role] : ink}
          flashText={solid ? solidFill : BASE_COLORS.background}
          fontWeight={role === "loadBalancer" ? FONT_WEIGHTS.bold : FONT_WEIGHTS.semiBold}
          fontSize={FONT_SIZES.diagram}
          wrap={typeof width === "number" && width < 240}
          style={{ overflow: "hidden", textOverflow: "ellipsis", color: nameColor }}
        />

        {sublabel && (
          <span
            style={{
              marginTop: SPACING.xxs,
              fontFamily: FONT_FAMILIES.code,
              fontSize: FONT_SIZES.badge,
              fontWeight: FONT_WEIGHTS.regular,
              lineHeight: LINE_HEIGHTS.normal,
              color: solid ? withAlpha(textColor, 0.8) : BASE_COLORS.muted,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {sublabel}
          </span>
        )}
        {children}
      </div>

      {glyph && (
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 30,
            height: 30,
            borderRadius: RADIUS.full,
            backgroundColor: glyph.color,
            color: ROLE_ON.danger,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StatusGlyph kind={glyph.kind} size={18} color={ROLE_ON.danger} />
        </div>
      )}

      <EmphasisFx value={e} radius={nodeRadius} palette={palette} />
    </div>
  );
};
