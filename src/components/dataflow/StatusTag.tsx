import React from "react";
import {
  BASE_COLORS,
  FONT_SIZES,
  ROLE_INK,
  StatusTagKind,
  STATUS_TAG_DIM_BLEND,
  blendColors,
} from "../../theme";
import { StatusGlyph } from "../diagrams/NodeIcons";
import { Badge, BadgeState } from "../ui/Badge";
import { DataflowCommonProps, useDataflowLook } from "./common";
import { TechIcon } from "./TechIcon";

export const STATUS_TAG_LABEL: Record<StatusTagKind, string> = {
  hit: "Hit",
  miss: "Miss",
  stale: "Stale",
  expired: "Expired",
  evicted: "Evicted",
};

const BADGE_STATE: Record<StatusTagKind, BadgeState> = {
  hit: "success",
  miss: "probe",
  stale: "warning",
  expired: "neutral",
  evicted: "neutral",
};

const GLYPH = 22;

/** Hollow circle = "nothing found" (Miss). Distinct from the dashed "unknown" glyph and from the red cross. */
const HollowCircle: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width={GLYPH}
    height={GLYPH}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={3}
    strokeLinecap="round"
  >
    <circle cx="12" cy="12" r="7" />
  </svg>
);

/** Arrow leaving a bracket = pushed out of the store (Evicted). */
const ExitArrow: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width={GLYPH}
    height={GLYPH}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 4H4.5v16H10" />
    <path d="M9 12h11 M15.5 7.5L20 12l-4.5 4.5" />
  </svg>
);

const iconFor = (kind: StatusTagKind, color: string): React.ReactNode => {
  switch (kind) {
    case "hit":
      return <StatusGlyph kind="check" size={GLYPH} color={color} />;
    case "miss":
      return <HollowCircle color={color} />;
    case "stale":
      return (
        <TechIcon name="clock" size={GLYPH} color={color} strokePx={2.5} />
      );
    case "expired":
      return <StatusGlyph kind="cross" size={GLYPH} color={color} />;
    case "evicted":
    default:
      return <ExitArrow color={color} />;
  }
};

export interface StatusTagProps extends DataflowCommonProps {
  kind: StatusTagKind;
  /** Replace the word (free text). The icon still carries the meaning. */
  label?: string;
  style?: React.CSSProperties;
}

/**
 * Status tag for cached data: Hit (green + check), Miss (slate + hollow circle, never red or amber),
 * Stale (amber + clock), Expired (dimmed + cross, struck through), Evicted (dimmed + exit arrow).
 * Outline chip on an opaque surface, built on Badge. Word AND icon, so colour is never the only cue.
 */
export const StatusTag: React.FC<StatusTagProps> = ({
  kind,
  label,
  style,
  ...common
}) => {
  const { presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const dimmed = kind === "expired" || kind === "evicted";
  const ink = dimmed
    ? blendColors(BASE_COLORS.muted, BASE_COLORS.surface, STATUS_TAG_DIM_BLEND)
    : ROLE_INK[
        kind === "hit" ? "success" : kind === "stale" ? "warning" : "probe"
      ];
  return (
    <span
      style={{
        display: "inline-flex",
        opacity: presence,
        transform: `scale(${0.92 + 0.08 * presence})`,
      }}
      data-status-tag={kind}
    >
      <Badge
        label={label ?? STATUS_TAG_LABEL[kind]}
        state={BADGE_STATE[kind]}
        variant="outline"
        icon={iconFor(kind, ink)}
        emphasis={e}
        style={{
          fontSize: FONT_SIZES.diagram,
          textTransform: "none",
          padding: "4px 14px",
          backgroundColor: BASE_COLORS.surface,
          ...(dimmed
            ? {
                color: ink,
                borderColor: ink,
                borderStyle: "dashed",
                textDecoration: kind === "expired" ? "line-through" : undefined,
              }
            : {}),
          ...style,
        }}
      />
    </span>
  );
};
