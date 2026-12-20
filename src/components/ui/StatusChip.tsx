import React from "react";
import { BASE_COLORS, FONT_SIZES, ROLE_INK } from "../../theme";
import { StatusGlyph } from "../diagrams/NodeIcons";
import { EmphasisValue } from "../emphasis/engine";
import { Badge } from "./Badge";

export type ChipStatus = "unknown" | "healthy" | "unhealthy";

/** Opaque chip body, so it reads on any card (including a dimmed one) and stays at full strength. */
const CHIP_STYLE: React.CSSProperties = {
  fontSize: FONT_SIZES.diagram,
  textTransform: "none",
  padding: "4px 14px",
  backgroundColor: BASE_COLORS.surface,
};

const GLYPH = {
  unknown: "unknown",
  healthy: "check",
  unhealthy: "cross",
} as const;
const COLOR = {
  unknown: BASE_COLORS.muted,
  healthy: ROLE_INK.success,
  unhealthy: ROLE_INK.danger,
} as const;
const LABEL: Record<ChipStatus, string> = {
  unknown: "?",
  healthy: "Healthy",
  unhealthy: "Unhealthy",
};
const STATE: Record<ChipStatus, "neutral" | "success" | "error"> = {
  unknown: "neutral",
  healthy: "success",
  unhealthy: "error",
};

const Icon: React.FC<{ status: ChipStatus }> = ({ status }) => (
  <StatusGlyph kind={GLYPH[status]} size={22} color={COLOR[status]} />
);

export interface StatusChipProps {
  status: ChipStatus;
  /** Status being replaced; cross-faded out as `change` goes 0 -> 1. */
  previous?: ChipStatus;
  change?: number;
  opacity?: number;
  /** 0..1 emphasis or the full value from useEmphasis(): brighter border and text (never a solid fill). */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
}

/** Status chip: outlined, icon + label (never colour alone, never a solid fill), with a cross-fade between statuses. */
export const StatusChip: React.FC<StatusChipProps> = ({
  status,
  previous,
  change = 1,
  opacity = 1,
  emphasis,
  emphasisTarget,
}) => (
  <div style={{ display: "inline-grid", opacity }}>
    {previous && change < 1 && (
      <div
        style={{
          gridArea: "1 / 1",
          opacity: 1 - change,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Badge
          label={LABEL[previous]}
          state={STATE[previous]}
          variant="outline"
          icon={<Icon status={previous} />}
          style={CHIP_STYLE}
        />
      </div>
    )}
    <div
      style={{
        gridArea: "1 / 1",
        opacity: previous ? change : 1,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Badge
        label={LABEL[status]}
        state={STATE[status]}
        variant="outline"
        icon={<Icon status={status} />}
        emphasis={emphasis}
          emphasisTarget={emphasisTarget}
        style={CHIP_STYLE}
      />
    </div>
  </div>
);
