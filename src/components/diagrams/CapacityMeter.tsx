import React from "react";
import {
  BASE_COLORS,
  ROLE_COLORS,
  ROLE_INK,
  METER,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  SPACING,
} from "../../theme";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimOpacity, glowShadow, liftFill } from "../emphasis/fx";
import { StatusGlyph } from "./NodeIcons";

export type CapacityMeterState = "default" | "warning" | "error";

export interface CapacityMeterProps {
  /** Qualitative fill, 0..1. Never shows a number. */
  level: number;
  /** Position of the limit marker, 0..1. */
  limit?: number;
  state?: CapacityMeterState;
  /** Optional short caption above the bar (e.g. "CPU"). */
  label?: string;
  /** Optional caption on the limit marker (e.g. "Limit"). */
  limitLabel?: string;
  /** 0..1 amount of focus, or the full value from useEmphasis(): brighter fill, outline and glow. */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

/** One amber hue for the whole animation; red only at the overload moment ("error"). */
const STATE_COLOR: Record<CapacityMeterState, string> = {
  default: METER.fill,
  warning: METER.fill,
  error: ROLE_COLORS.danger,
};

/** Presentational bar meter with a limit marker. The parent drives `level` per frame. */
export const CapacityMeter: React.FC<CapacityMeterProps> = ({
  level,
  limit = 0.8,
  state = "default",
  label,
  limitLabel,
  emphasis: emphasisProp,
  emphasisTarget,
  width = 280,
  height = 16,
  style,
}) => {
  const clamped = Math.min(1, Math.max(0, level));
  const e = resolveEmphasis(useEmphasisInput(emphasisProp, emphasisTarget));
  const color = liftFill(STATE_COLOR[state], e);
  const markerOverhang = 8;

  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: SPACING.xs, opacity: dimOpacity(e), ...style }}>
      {(label || limitLabel) && (
        <div style={{ position: "relative", height: Math.round(FONT_SIZES.label * 1.4) }}>
          {label && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: FONT_FAMILIES.code,
                fontSize: FONT_SIZES.label,
                fontWeight: FONT_WEIGHTS.semiBold,
                color: METER.label,
              }}
            >
              {state !== "default" && (
                <StatusGlyph kind={state === "error" ? "cross" : "alert"} size={16} color={state === "error" ? ROLE_INK.danger : ROLE_INK.warning} />
              )}
              {label}
            </span>
          )}
          {limitLabel && (
            <span
              style={{
                position: "absolute",
                left: `${limit * 100}%`,
                top: 0,
                transform: "translateX(-50%)",
                fontFamily: FONT_FAMILIES.code,
                fontSize: FONT_SIZES.label,
                fontWeight: FONT_WEIGHTS.semiBold,
                color: BASE_COLORS.text,
                whiteSpace: "nowrap",
              }}
            >
              {limitLabel}
            </span>
          )}
        </div>
      )}
      <div style={{ position: "relative", width, height }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: METER.track,
            border: `${e.strength > 0.05 ? 2.5 : 0}px solid ${ROLE_INK.request}`,
            boxShadow: glowShadow(e, STATE_COLOR[state]) || undefined,
            borderRadius: RADIUS.full,
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: `${clamped * 100}%`,
              height: "100%",
              backgroundColor: color,
              borderRadius: RADIUS.full,
            }}
          />
        </div>
        {/* Limit marker */}
        <div
          style={{
            position: "absolute",
            left: `${limit * 100}%`,
            top: -markerOverhang,
            width: 3,
            height: height + markerOverhang * 2,
            marginLeft: -1.5,
            borderRadius: 2,
            backgroundColor: METER.limit,
          }}
        />
      </div>
    </div>
  );
};
