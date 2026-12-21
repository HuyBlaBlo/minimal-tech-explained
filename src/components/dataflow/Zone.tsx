import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LAYOUT,
  RADIUS,
  ROLE_FOCUS,
  ROLE_INK,
  SPACING,
  ZONE,
  ZoneTone,
  blendColors,
} from "../../theme";
import { NodeRect } from "../diagrams/geometry";
import { dimAmount, dimColor } from "../emphasis/fx";
import { DataflowCommonProps, useDataflowLook } from "./common";

export type ZoneLabelAlign = "left" | "center" | "right";

export interface ZoneProps extends DataflowCommonProps {
  /** Explicit box (px, canvas coordinates). Use this OR `wrap`. */
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  /** Wrap these node boxes automatically (left/top/width/height boxes) with `padding`. */
  wrap?: readonly NodeRect[];
  padding?: number;
  /** Extra room above the content for the label when wrapping. Default 52. */
  labelRoom?: number;
  label?: string;
  labelAlign?: ZoneLabelAlign;
  /** probe (slate) / server (cyan) / cache (violet) / client (white). Never LB green, danger red or amber. */
  tone?: ZoneTone;
  dashed?: boolean;
  /** Paint order among zones (a later / higher zone sits on top of an earlier one). Always below lines and nodes. */
  layer?: number;
  /** Optional icon shown before the label. */
  icon?: React.ReactNode;
}

/** Bounding box of a set of node boxes plus padding (and room for the label above). */
export const wrapBoxes = (
  boxes: readonly NodeRect[],
  padding = 28,
  labelRoom = 52,
): { left: number; top: number; width: number; height: number } => {
  const l = Math.min(...boxes.map((b) => b.x)) - padding;
  const t = Math.min(...boxes.map((b) => b.y)) - padding - labelRoom;
  const r = Math.max(...boxes.map((b) => b.x + b.width)) + padding;
  const b = Math.max(...boxes.map((b2) => b2.y + b2.height)) + padding;
  return { left: l, top: t, width: r - l, height: b - t };
};

/**
 * Labelled rounded region. The tint is CALIBRATED (background blended toward the tone ink), so two zones
 * can sit side by side or overlap and every label keeps >= 4.5:1. It is opaque, sits at a low z-index
 * (below lines, nodes and packets) and is not a connection anchor. Focus brightens the border and tint.
 */
export const Zone: React.FC<ZoneProps> = ({
  left = 0,
  top = 0,
  width = 400,
  height = 240,
  wrap,
  padding = 28,
  labelRoom = 52,
  label,
  labelAlign = "left",
  tone = "probe",
  dashed = false,
  layer = 0,
  icon,
  ...common
}) => {
  const { presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const box =
    wrap && wrap.length > 0
      ? wrapBoxes(wrap, padding, labelRoom)
      : { left, top, width, height };
  const ink = ROLE_INK[tone];
  const lift = Math.max(e.strength, 0.35 * e.done);
  const fill = dimColor(
    blendColors(
      BASE_COLORS.background,
      ink,
      ZONE.fill + (ZONE.fillFocus - ZONE.fill) * e.strength,
    ),
    dimAmount(e) * 0.8,
  );
  const stroke = dimColor(
    blendColors(
      blendColors(BASE_COLORS.background, ink, ZONE.stroke),
      ROLE_FOCUS[tone],
      lift,
    ),
    dimAmount(e) * 0.8,
  );
  const text = dimColor(
    blendColors(ink, ROLE_FOCUS[tone], lift),
    dimAmount(e) * 0.35,
  );
  const justify =
    labelAlign === "left"
      ? "flex-start"
      : labelAlign === "right"
        ? "flex-end"
        : "center";
  return (
    <div
      data-zone={label ?? ""}
      style={{
        position: "absolute",
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        boxSizing: "border-box",
        borderRadius: RADIUS.xl,
        backgroundColor: fill,
        border: `${2.5 + 1.5 * e.strength}px ${dashed ? "dashed" : "solid"} ${stroke}`,
        opacity: presence,
        zIndex: layer,
        pointerEvents: "none",
        maxWidth: LAYOUT.width,
      }}
    >
      {label && (
        <div
          style={{
            display: "flex",
            justifyContent: justify,
            alignItems: "center",
            gap: SPACING.xs,
            padding: `${SPACING.sm}px ${SPACING.lg}px`,
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semiBold,
            color: text,
            whiteSpace: "nowrap",
          }}
        >
          {icon}
          {label}
        </div>
      )}
    </div>
  );
};
