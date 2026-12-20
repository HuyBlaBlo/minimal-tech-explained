import React from "react";
import {
  ROLE_COLORS,
  ROLE_ON,
  RoleName,
  SEMANTIC_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
} from "../../theme";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimOpacity } from "../emphasis/fx";

export interface PacketPillProps {
  /** Mono label, e.g. "req 1", "GET /health", "200 OK". Omit for a plain small packet. */
  label?: string;
  /** Role colour of the pill = the SENDER's role (client for requests, probe for health checks, response for replies). */
  role?: RoleName;
  /** Explicit fill (overrides role). */
  color?: string;
  /** Plain packet height, or minimum height of a labelled pill. */
  size?: number;
  /** Soft glow: off by default (packets stay crisp); only for the single focused element. */
  glow?: boolean;
  /** 0..1 emphasis or the value from useEmphasis(): white outline, stronger glow; dim recedes it. */
  emphasis?: number | EmphasisValue;
  style?: React.CSSProperties;
}

/**
 * Coloured pill with a monospace label: the visual of a request / reply / probe. Colour comes from
 * the sender's role, so "req 1" and "req 2" from different clients can be told apart.
 * Static and presentational; LabeledPacket moves it along a path.
 */
export const PacketPill: React.FC<PacketPillProps> = ({
  label,
  role,
  color,
  size = 14,
  glow = false,
  emphasis,
  style,
}) => {
  const e = resolveEmphasis(emphasis);
  const fill =
    color ?? (role ? ROLE_COLORS[role] : SEMANTIC_COLORS.packet.default);
  const text =
    role && fill === ROLE_COLORS[role]
      ? ROLE_ON[role]
      : SEMANTIC_COLORS.canvasBackground;
  const height = label ? Math.max(size, FONT_SIZES.label + 10) : size;
  return (
    <div
      style={{
        width: label ? undefined : size * 2,
        height,
        padding: label ? "0 12px" : undefined,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: label ? RADIUS.full : RADIUS.sm,
        backgroundColor: fill,
        color: text,
        outline:
          e.strength > 0.05
            ? `${Math.round(2 + 2 * e.strength)}px solid ${SEMANTIC_COLORS.textPrimary}`
            : undefined,
        fontFamily: FONT_FAMILIES.code,
        fontSize: FONT_SIZES.label,
        fontWeight: FONT_WEIGHTS.bold,
        whiteSpace: "nowrap",
        boxShadow: glow || e.glow > 0.01 ? `0 0 ${size}px ${fill}99` : undefined,
        opacity: dimOpacity(e),
        boxSizing: "border-box",
        ...style,
      }}
    >
      {label}
    </div>
  );
};
