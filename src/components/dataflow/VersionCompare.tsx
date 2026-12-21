import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  RoleName,
  ROLE_INK,
  SEMANTIC_COLORS,
  StatusTagKind,
} from "../../theme";
import { clamp01 } from "../diagrams/flow";
import {
  DataflowCommonProps,
  bodyText,
  mutedText,
  presenceAt,
  toneLook,
  useDataflowLook,
} from "./common";
import { StatusTag } from "./StatusTag";
import { TechIcon, TechIconName } from "./TechIcon";

export interface ValueCardSpec {
  /** Where the value lives, e.g. "Database". */
  title: string;
  icon: TechIconName;
  role: RoleName;
  /** Version word, e.g. "v2". Free text. */
  version: string;
  /** The value itself. Free text, one or two short lines. */
  value: string;
  /** Tag under the title; `tagFrame` delays it. */
  tag?: StatusTagKind;
  tagFrame?: number;
}

export interface VersionCompareProps extends DataflowCommonProps {
  left: number;
  top: number;
  /** Width of each card. Default 420. */
  cardWidth?: number;
  /** Gap between the cards (holds the arrow). Default 160. */
  gap?: number;
  /** Fresh side (usually the database holding the new version). */
  fresh: ValueCardSpec;
  /** Side that is behind (usually the cache holding the old version). */
  stale: ValueCardSpec;
  /** What sits between the cards: an arrow ("copy not refreshed"), a timeline, or nothing. */
  between?: "arrow" | "timeline" | "none";
  /** Free text over the arrow / timeline. */
  betweenLabel?: string;
}

const CARD_H = 220;

const Card: React.FC<{
  spec: ValueCardSpec;
  width: number;
  e: ReturnType<typeof useDataflowLook>["e"];
}> = ({ spec, width, e }) => {
  const look = toneLook(spec.role, e);
  return (
    <div
      style={{
        width,
        height: CARD_H,
        boxSizing: "border-box",
        borderRadius: RADIUS.lg,
        border: `2px solid ${look.line}`,
        backgroundColor: BASE_COLORS.surface,
        padding: "16px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          fontFamily: FONT_FAMILIES.primary,
          fontSize: FONT_SIZES.label,
          fontWeight: FONT_WEIGHTS.semiBold,
          color: look.text,
        }}
      >
        <TechIcon name={spec.icon} size="sm" color={look.ink} />
        <span style={{ flex: 1, whiteSpace: "nowrap" }}>{spec.title}</span>
        <span
          style={{
            fontFamily: FONT_FAMILIES.code,
            fontWeight: FONT_WEIGHTS.medium,
            color: mutedText(e),
          }}
        >
          {spec.version}
        </span>
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          borderRadius: RADIUS.md,
          backgroundColor: BASE_COLORS.background,
          fontFamily: FONT_FAMILIES.code,
          fontSize: FONT_SIZES.label,
          fontWeight: FONT_WEIGHTS.medium,
          color: bodyText(e),
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}
      >
        {spec.value}
      </div>
      <div style={{ height: 40, display: "flex", alignItems: "center" }}>
        {spec.tag && (
          <StatusTag kind={spec.tag} startFrame={spec.tagFrame ?? 0} />
        )}
      </div>
    </div>
  );
};

/**
 * Fresh versus stale: two value cards side by side (for example the database with the new version and the
 * cache still holding the old one with a Stale tag), with an optional arrow or timeline between them.
 * Everything is free text supplied by the scene.
 */
export const VersionCompare: React.FC<VersionCompareProps> = ({
  left,
  top,
  cardWidth = 420,
  gap = 160,
  fresh,
  stale,
  between = "arrow",
  betweenLabel,
  ...common
}) => {
  const { frame, presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const staleIn = presenceAt(
    frame,
    (common.startFrame ?? 0) + 10,
    common.endFrame,
  );
  const mid = left + cardWidth + gap / 2;
  const y = top + CARD_H / 2;
  const arrowInk = BASE_COLORS.muted;
  return (
    <div style={{ opacity: presence }}>
      <div
        style={{
          position: "absolute",
          left,
          top,
          ["--flow-node" as string]: "1",
        }}
      >
        <Card spec={fresh} width={cardWidth} e={e} />
      </div>
      <div
        style={{
          position: "absolute",
          left: left + cardWidth + gap,
          top,
          opacity: staleIn,
          ["--flow-node" as string]: "1",
        }}
      >
        <Card spec={stale} width={cardWidth} e={e} />
      </div>
      {between === "arrow" && (
        <svg
          width={gap}
          height={80}
          style={{
            position: "absolute",
            left: left + cardWidth,
            top: y - 40,
            overflow: "visible",
            opacity: staleIn,
          }}
        >
          <path
            d={`M 12 40 H ${gap - 22}`}
            stroke={arrowInk}
            strokeWidth={3}
            strokeDasharray="10 8"
            strokeLinecap="round"
            fill="none"
          />
          <polygon
            points={`${gap - 12},40 ${gap - 28},32 ${gap - 28},48`}
            fill={arrowInk}
          />
        </svg>
      )}
      {between === "timeline" && (
        <svg
          width={cardWidth * 2 + gap}
          height={70}
          style={{
            position: "absolute",
            left,
            top: top + CARD_H + 24,
            overflow: "visible",
            opacity: staleIn,
          }}
        >
          <line
            x1={cardWidth / 2}
            y1={22}
            x2={cardWidth * 1.5 + gap}
            y2={22}
            stroke={arrowInk}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle
            cx={cardWidth / 2}
            cy={22}
            r={9}
            fill={BASE_COLORS.background}
            stroke={ROLE_INK.request}
            strokeWidth={3}
          />
          <circle
            cx={cardWidth * 1.5 + gap}
            cy={22}
            r={9}
            fill={BASE_COLORS.background}
            stroke={ROLE_INK.request}
            strokeWidth={3}
          />
          <polygon
            points={`${cardWidth * 1.5 + gap + 34},22 ${cardWidth * 1.5 + gap + 18},14 ${cardWidth * 1.5 + gap + 18},30`}
            fill={arrowInk}
          />
        </svg>
      )}
      {betweenLabel && between !== "none" && (
        <div
          style={{
            position: "absolute",
            left: between === "arrow" ? mid - (gap - 24) / 2 : left,
            width: between === "arrow" ? gap - 24 : cardWidth * 2 + gap,
            top: between === "arrow" ? y - 84 : top + CARD_H + 66,
            textAlign: "center",
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semiBold,
            color: BASE_COLORS.muted,
            opacity: clamp01(staleIn),
            whiteSpace: "nowrap",
            borderColor: SEMANTIC_COLORS.borderSubtle,
          }}
        >
          {betweenLabel}
        </div>
      )}
    </div>
  );
};
