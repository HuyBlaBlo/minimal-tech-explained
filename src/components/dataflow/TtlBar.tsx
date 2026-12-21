import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  METER,
  RADIUS,
  blendColors,
} from "../../theme";
import { StatusGlyph } from "../diagrams/NodeIcons";
import { clamp01 } from "../diagrams/flow";
import {
  DataflowCommonProps,
  bodyText,
  toneLook,
  useDataflowLook,
} from "./common";
import { TechIcon } from "./TechIcon";

export interface TtlBarProps extends DataflowCommonProps {
  left: number;
  top: number;
  width?: number;
  /** Frame the bar starts to drain (scene-local) and how many frames it takes to empty. */
  drainStart: number;
  drainFrames: number;
  /** Free text, e.g. "TTL". Never a number by default. */
  label?: string;
  /** Text shown once it ran out. Default "Expired". */
  expiredLabel?: string;
  /** Set only when the TTL comes from a verified source; otherwise an "example" tag is shown. */
  sourced?: boolean;
}

const BAR_H = 20;

/**
 * TTL bar: drains over `drainFrames`; violet (cache) until the last quarter, then amber with a "!" icon
 * (warning); when empty it is dimmed with a cross and the label is struck through. Free-text label.
 */
export const TtlBar: React.FC<TtlBarProps> = ({
  left,
  top,
  width = 360,
  drainStart,
  drainFrames,
  label = "TTL",
  expiredLabel = "Expired",
  sourced = false,
  ...common
}) => {
  const { frame, presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const drained = clamp01((frame - drainStart) / Math.max(1, drainFrames));
  const remaining = 1 - drained;
  const expired = remaining <= 0;
  const warn = clamp01((0.25 - remaining) / 0.04) * (expired ? 0 : 1);
  const look = toneLook("cache", e);
  const fill = blendColors(look.ink, METER.fill, warn);
  const icon = expired ? (
    <StatusGlyph kind="cross" size={24} color={BASE_COLORS.muted} />
  ) : warn > 0.5 ? (
    <StatusGlyph kind="alert" size={24} color={METER.fill} />
  ) : (
    <TechIcon name="clock" size={24} color={look.ink} strokePx={2.5} />
  );
  return (
    <div
      data-ttl-bar={expired ? "expired" : warn > 0.5 ? "warning" : "running"}
      style={{
        position: "absolute",
        left,
        top,
        width,
        opacity: presence,
        filter: look.glow,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 10,
          fontFamily: FONT_FAMILIES.primary,
          fontSize: FONT_SIZES.label,
          fontWeight: FONT_WEIGHTS.semiBold,
          whiteSpace: "nowrap",
        }}
      >
        {icon}
        <span
          style={{
            color: expired ? BASE_COLORS.muted : bodyText(e),
            textDecoration: expired ? "line-through" : undefined,
            textDecorationThickness: 2,
          }}
        >
          {label}
        </span>
        {!sourced && (
          <span
            style={{
              fontFamily: FONT_FAMILIES.code,
              fontWeight: FONT_WEIGHTS.medium,
              color: BASE_COLORS.muted,
              border: `1.5px dashed ${BASE_COLORS.muted}`,
              borderRadius: RADIUS.full,
              padding: "0 10px",
              lineHeight: "26px",
            }}
          >
            example
          </span>
        )}
        {expired && (
          <span style={{ color: BASE_COLORS.muted }}>{expiredLabel}</span>
        )}
      </div>
      <div
        style={{
          height: BAR_H,
          borderRadius: RADIUS.full,
          border: `2px ${expired ? "dashed" : "solid"} ${expired ? BASE_COLORS.muted : look.line}`,
          boxSizing: "border-box",
          backgroundColor: BASE_COLORS.surfaceSubtle,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${remaining * 100}%`,
            height: "100%",
            backgroundColor: fill,
            borderRadius: RADIUS.full,
          }}
        />
      </div>
    </div>
  );
};
