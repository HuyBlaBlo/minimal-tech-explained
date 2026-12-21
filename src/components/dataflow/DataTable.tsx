import React from "react";
import {
  BASE_COLORS,
  EASING_PRESETS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  ROLE_INK,
  SEMANTIC_COLORS,
  StatusTagKind,
  blendColors,
} from "../../theme";
import { dimAmount, dimColor } from "../emphasis/fx";
import { clamp01 } from "../diagrams/flow";
import {
  DataflowCommonProps,
  bodyText,
  mutedText,
  toneLook,
  useDataflowLook,
} from "./common";
import { StatusTag } from "./StatusTag";

export type RowState = "idle" | "new" | "hit" | "stale" | "expired" | "evicted";

export interface TableColumn {
  key: string;
  label: string;
  /** Width in px. */
  width: number;
  mono?: boolean;
  /** Small muted tag shown after the header word (e.g. "example" on a TTL column). */
  headerTag?: string;
}

export interface TableRowEvent {
  /** Scene-local frame at which the row takes this state. */
  frame: number;
  state: RowState;
}

export interface TableRow {
  id: string;
  /** Free text per column key. */
  cells: Record<string, string>;
  /** Frame the row slides in (state "new"). */
  enterFrame: number;
  /** State changes after the row entered, in frame order. */
  events?: readonly TableRowEvent[];
}

export const ROW_STATE_TAG: Partial<Record<RowState, StatusTagKind>> = {
  hit: "hit",
  stale: "stale",
  expired: "expired",
  evicted: "evicted",
};

/** Frames of the slide-in / slide-out and of the highlight that follows a state change. */
export const ROW_SLIDE_FRAMES = 10;
export const ROW_HIGHLIGHT_FRAMES = 36;
const SLIDE_PX = 56;
export const TABLE_ROW_H = 56;
const STATUS_W = 190;

/** State of a row at a frame (and the frame it entered that state). */
export const rowStateAt = (
  row: TableRow,
  frame: number,
): { state: RowState | "hidden"; since: number } => {
  if (frame < row.enterFrame) {
    return { state: "hidden", since: row.enterFrame };
  }
  let state: RowState = "new";
  let since = row.enterFrame;
  for (const ev of row.events ?? []) {
    if (frame >= ev.frame) {
      state = ev.state;
      since = ev.frame;
    }
  }
  return { state, since };
};

export interface DataTableProps extends DataflowCommonProps {
  left: number;
  top: number;
  columns: readonly TableColumn[];
  rows: readonly TableRow[];
  /** Fixed number of row slots (the table never grows). Default 5. */
  maxRows?: number;
  rowHeight?: number;
  /** Show the status tag column (Hit / Stale / Expired / Evicted). Default true. */
  showStatus?: boolean;
  /** Outline role of the frame. Default "client" (white); the cache panel passes "cache". */
  role?: "client" | "cache" | "probe";
  /** Optional title above the header (inside the frame). */
  title?: string;
  /** Extra frame width kept for the content slot (rare). */
  style?: React.CSSProperties;
}

export const tableWidth = (
  columns: readonly TableColumn[],
  showStatus: boolean,
): number =>
  columns.reduce((a, c) => a + c.width, 0) +
  (showStatus ? STATUS_W : 0) +
  2 * 2;

export const tableHeight = (
  maxRows: number,
  rowHeight = TABLE_ROW_H,
  title = false,
): number => (title ? rowHeight : 0) + rowHeight + maxRows * rowHeight + 2 * 2;

const cellStyle = (
  width: number,
  mono: boolean | undefined,
): React.CSSProperties => ({
  width,
  boxSizing: "border-box",
  padding: "0 16px",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  fontFamily: mono ? FONT_FAMILIES.code : FONT_FAMILIES.primary,
  fontSize: FONT_SIZES.label,
  fontWeight: mono ? FONT_WEIGHTS.medium : FONT_WEIGHTS.regular,
});

/**
 * Data table with a fixed header, fixed row slots and per-row states: idle, new (slide in + highlight),
 * hit (highlight + Hit tag), stale (Stale tag), expired (muted + strike + Expired tag), evicted (slides
 * out + Evicted tag). All values are free text; nothing is computed or invented. Row height is fixed
 * (56 px) and text is clipped with an ellipsis, so the table never overflows its frame.
 */
export const DataTable: React.FC<DataTableProps> = ({
  left,
  top,
  columns,
  rows,
  maxRows = 5,
  rowHeight = TABLE_ROW_H,
  showStatus = true,
  role = "client",
  title,
  style,
  ...common
}) => {
  const { frame, presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const look = toneLook(role === "client" ? "client" : role, e);
  const width = tableWidth(columns, showStatus);
  const height = tableHeight(maxRows, rowHeight, Boolean(title));
  const slots = rows.slice(0, maxRows);
  const headerTop = title ? rowHeight : 0;
  return (
    <div
      data-data-table=""
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        boxSizing: "border-box",
        border: `2px solid ${look.line}`,
        borderRadius: RADIUS.lg,
        backgroundColor: BASE_COLORS.surface,
        overflow: "hidden",
        opacity: presence,
        filter: look.glow,
        ...style,
      }}
    >
      {title && (
        <div
          style={{
            height: rowHeight,
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semiBold,
            color: look.text,
            borderBottom: `1.5px solid ${SEMANTIC_COLORS.borderDefault}`,
          }}
        >
          {title}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: headerTop,
          height: rowHeight,
          display: "flex",
          alignItems: "center",
          backgroundColor: BASE_COLORS.surfaceHover,
          borderBottom: `1.5px solid ${SEMANTIC_COLORS.borderDefault}`,
          fontFamily: FONT_FAMILIES.primary,
          fontSize: FONT_SIZES.label,
          fontWeight: FONT_WEIGHTS.semiBold,
          color: mutedText(e),
        }}
      >
        {columns.map((c) => (
          <div
            key={c.key}
            style={{
              ...cellStyle(c.width, false),
              fontWeight: FONT_WEIGHTS.semiBold,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {c.label}
            {c.headerTag && (
              <span
                style={{
                  fontFamily: FONT_FAMILIES.code,
                  fontSize: FONT_SIZES.label,
                  fontWeight: FONT_WEIGHTS.medium,
                  color: BASE_COLORS.muted,
                  border: `1.5px dashed ${BASE_COLORS.muted}`,
                  borderRadius: RADIUS.full,
                  padding: "0 10px",
                  lineHeight: "26px",
                }}
              >
                {c.headerTag}
              </span>
            )}
          </div>
        ))}
        {showStatus && <div style={cellStyle(STATUS_W, false)}>Status</div>}
      </div>
      {slots.map((row, i) => {
        const { state, since } = rowStateAt(row, frame);
        if (state === "hidden") {
          return null;
        }
        const age = frame - since;
        const slideIn =
          state === "new"
            ? EASING_PRESETS.easeOutCubic(clamp01(age / ROW_SLIDE_FRAMES))
            : 1;
        const slideOut =
          state === "evicted"
            ? EASING_PRESETS.easeInOutCubic(clamp01(age / ROW_SLIDE_FRAMES))
            : 0;
        const gone = state === "evicted" && age >= ROW_SLIDE_FRAMES + 6;
        if (gone) {
          return null;
        }
        const flash = 1 - clamp01(age / ROW_HIGHLIGHT_FRAMES);
        const flashInk = state === "hit" ? ROLE_INK.success : ROLE_INK.cache;
        const flashAmount =
          state === "new" || state === "hit" ? 0.2 * flash : 0;
        const rowFill = blendColors(BASE_COLORS.surface, flashInk, flashAmount);
        const expired = state === "expired";
        const textColor = expired ? BASE_COLORS.muted : bodyText(e);
        const tag = ROW_STATE_TAG[state as RowState];
        return (
          <div
            key={row.id}
            data-row-state={state}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: headerTop + rowHeight + i * rowHeight,
              height: rowHeight,
              display: "flex",
              alignItems: "center",
              backgroundColor: rowFill,
              borderBottom:
                i < maxRows - 1
                  ? `1px solid ${SEMANTIC_COLORS.borderSubtle}`
                  : undefined,
              transform: `translateX(${(1 - slideIn) * -SLIDE_PX + slideOut * SLIDE_PX}px)`,
              opacity: slideIn * (1 - slideOut),
              color: textColor,
              textDecoration: expired ? "line-through" : undefined,
              textDecorationThickness: 2,
            }}
          >
            {columns.map((c) => (
              <div
                key={c.key}
                style={{ ...cellStyle(c.width, c.mono), color: textColor }}
              >
                {row.cells[c.key] ?? ""}
              </div>
            ))}
            {showStatus && (
              <div
                style={{
                  ...cellStyle(STATUS_W, false),
                  padding: "0 8px",
                  display: "flex",
                  alignItems: "center",
                  textDecoration: "none",
                }}
              >
                {tag && <StatusTag kind={tag} startFrame={since} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export interface CacheTableProps extends Omit<
  DataTableProps,
  "columns" | "role"
> {
  /** Column titles (free text). Defaults: Key / Value / TTL. */
  keyLabel?: string;
  valueLabel?: string;
  ttlLabel?: string;
  /** Column widths. */
  keyWidth?: number;
  valueWidth?: number;
  ttlWidth?: number;
  /**
   * Set only when the TTL values come from a verified source. Otherwise the TTL header carries an
   * "example" tag: no TTL value is ever a fact by default.
   */
  ttlSourced?: boolean;
}

/** Cache-store panel: key / value / TTL columns, violet frame, "example" tag on TTL unless sourced. */
export const CacheTable: React.FC<CacheTableProps> = ({
  keyLabel = "Key",
  valueLabel = "Value",
  ttlLabel = "TTL",
  keyWidth = 250,
  valueWidth = 250,
  ttlWidth = 190,
  ttlSourced = false,
  ...rest
}) => (
  <DataTable
    {...rest}
    role="cache"
    columns={[
      { key: "key", label: keyLabel, width: keyWidth, mono: true },
      { key: "value", label: valueLabel, width: valueWidth, mono: true },
      {
        key: "ttl",
        label: ttlLabel,
        width: ttlWidth,
        mono: true,
        headerTag: ttlSourced ? undefined : "example",
      },
    ]}
  />
);

/** Colour helpers re-exported for specimens. */
export const dimmedRowText = (amount: number): string =>
  dimColor(BASE_COLORS.muted, amount);
export const rowDimAmount = dimAmount;
