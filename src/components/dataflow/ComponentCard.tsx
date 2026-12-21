import React from "react";
import {
  BASE_COLORS,
  EmphasisState,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  RoleName,
  ROLE_COLORS,
  ROLE_FOCUS,
  ROLE_INK,
  ROLE_ON,
  SHADOWS,
  WHITE,
  ZONE,
  CARD_HEADER_TINT,
  blendColors,
  withAlpha,
} from "../../theme";
import { EmphasisFx, dimAmount, dimColor, glowShadow } from "../emphasis/fx";
import {
  DataflowCommonProps,
  bodyText,
  useDataflowLook,
} from "./common";
import { TechIcon, TechIconName } from "./TechIcon";

export interface CardChip {
  label: string;
  icon?: TechIconName;
}

export interface ComponentCardProps extends DataflowCommonProps {
  left: number;
  top: number;
  width?: number;
  icon: TechIconName;
  title: string;
  /** Muted line under the title (free text). */
  subtitle?: string;
  role?: RoleName;
  /** compact = header only; full = header + chips in rows. */
  variant?: "compact" | "full";
  chips?: readonly (string | CardChip)[];
}

export const CARD_HEADER_H = 104;
const CHIP_H = 44;
const CHIP_GAP = 10;
const BODY_PAD = 18;

const chipOf = (c: string | CardChip): CardChip =>
  typeof c === "string" ? { label: c } : c;
const chipWidth = (c: CardChip): number =>
  Math.ceil(c.label.length * FONT_SIZES.label * 0.58) + 34 + (c.icon ? 32 : 0);

/** Number of chip rows when the chips wrap inside `width` (same rule the flex-wrap body uses). */
export const chipRows = (
  chips: readonly (string | CardChip)[],
  width: number,
): number => {
  const inner = width - 2 * BODY_PAD;
  let rows = chips.length > 0 ? 1 : 0;
  let used = 0;
  for (const c of chips.map(chipOf)) {
    const w = chipWidth(c);
    if (used > 0 && used + CHIP_GAP + w > inner) {
      rows += 1;
      used = w;
    } else {
      used += (used > 0 ? CHIP_GAP : 0) + w;
    }
  }
  return rows;
};

/** Fixed card height for a variant (so connection anchors are known). */
export const cardHeight = (
  variant: "compact" | "full",
  chips: readonly (string | CardChip)[],
  width: number,
): number => {
  if (variant === "compact" || chips.length === 0) {
    return CARD_HEADER_H;
  }
  const rows = chipRows(chips, width);
  return CARD_HEADER_H + 2 * BODY_PAD + rows * CHIP_H + (rows - 1) * CHIP_GAP;
};

/**
 * Architecture card: icon tile + title block (tinted header, role-coloured title) + body with chips. The
 * header turns SOLID only while the card is in focus (solid = the most important element), and drops back
 * to the tint when released. Compact = header only; full = chips in rows.
 */
const HeaderLayer: React.FC<{
  background: string;
  titleColor: string;
  subColor: string;
  icon: TechIconName;
  title: string;
  subtitle?: string;
  clip?: string;
}> = ({ background, titleColor, subColor, icon, title, subtitle, clip }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      gap: 16,
      padding: "0 20px",
      backgroundColor: background,
      clipPath: clip,
    }}
  >
    <div
      style={{
        width: 60,
        height: 60,
        borderRadius: RADIUS.md,
        backgroundColor: blendColors(background, titleColor, 0.14),
        border: `2px solid ${withAlpha(titleColor, 0.5)}`,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <TechIcon name={icon} size={36} color={titleColor} />
    </div>
    <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
      <span
        style={{
          fontFamily: FONT_FAMILIES.primary,
          fontSize: FONT_SIZES.bodyLarge - 2,
          fontWeight: FONT_WEIGHTS.bold,
          color: titleColor,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {title}
      </span>
      {subtitle && (
        <span
          style={{
            fontFamily: FONT_FAMILIES.code,
            fontSize: FONT_SIZES.label,
            color: subColor,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {subtitle}
        </span>
      )}
    </div>
  </div>
);

export const ComponentCard: React.FC<ComponentCardProps> = ({
  left,
  top,
  width = 380,
  icon,
  title,
  subtitle,
  role = "server",
  variant = "full",
  chips = [],
  ...common
}) => {
  const { presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const height = cardHeight(variant, chips, width);
  const ink = ROLE_INK[role];
  const dim = dimAmount(e);
  const strength = Math.max(0, e.strength);
  const solid = ROLE_COLORS[role];
  const tint = dimColor(
    blendColors(
      BASE_COLORS.surface,
      ink,
      CARD_HEADER_TINT.rest +
        (CARD_HEADER_TINT.done - CARD_HEADER_TINT.rest) * e.done,
    ),
    dim,
  );
  const inkNow = dimColor(
    blendColors(ink, ROLE_FOCUS[role], 0.15 * e.done),
    ZONE.labelDim * e.dim,
  );
  const border =
    e.alert > 0.01
      ? blendColors(ink, ROLE_INK.danger, e.alert)
      : dimColor(blendColors(ink, WHITE, 0.2 * strength), dim * 0.8);
  const shadow = glowShadow(e, solid);
  const rows = variant === "full" ? chips.map(chipOf) : [];
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        opacity: presence,
        transform: `translateY(${(1 - presence) * 14}px)`,
        ["--flow-node" as string]: "1",
      }}
    >
      <div
        data-component-card={title}
        style={{
          width,
          height,
          boxSizing: "border-box",
          borderRadius: RADIUS.lg,
          border: `2px solid ${border}`,
          backgroundColor: BASE_COLORS.surface,
          boxShadow: [SHADOWS.card, shadow].filter(Boolean).join(", "),
          overflow: "hidden",
        }}
      >
        {/* Header: the tint layer is always there; in focus the SOLID layer wipes over it from the left.
            Each layer carries its own text colour, so no pixel ever shows text on an unchecked fill. */}
        <div
          style={{
            position: "relative",
            height: CARD_HEADER_H - 4,
            transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
            transformOrigin: "50% 50%",
          }}
        >
          <HeaderLayer
            background={tint}
            titleColor={inkNow}
            subColor={dimColor(BASE_COLORS.muted, ZONE.labelDim * e.dim)}
            icon={icon}
            title={title}
            subtitle={subtitle}
          />
          {strength > 0.01 && (
            <HeaderLayer
              background={solid}
              titleColor={ROLE_ON[role]}
              subColor={ROLE_ON[role]}
              icon={icon}
              title={title}
              subtitle={subtitle}
              clip={`inset(0 ${((1 - strength) * 100).toFixed(2)}% 0 0)`}
            />
          )}
        </div>
        {rows.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: CHIP_GAP,
              padding: BODY_PAD,
              alignContent: "flex-start",
            }}
          >
            {rows.map((c) => (
              <span
                key={c.label}
                style={{
                  height: CHIP_H,
                  boxSizing: "border-box",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "0 16px",
                  borderRadius: RADIUS.full,
                  border: `1.5px solid ${dimColor(ROLE_INK.probe, dim * 0.8)}`,
                  backgroundColor: BASE_COLORS.surface,
                  fontFamily: FONT_FAMILIES.primary,
                  fontSize: FONT_SIZES.label,
                  fontWeight: FONT_WEIGHTS.semiBold,
                  color: bodyText(e),
                  whiteSpace: "nowrap",
                }}
              >
                {c.icon && (
                  <TechIcon
                    name={c.icon}
                    size={24}
                    color={dimColor(ROLE_INK.probe, dim * 0.8)}
                  />
                )}
                {c.label}
              </span>
            ))}
          </div>
        )}
        <EmphasisFx
          value={e}
          radius={RADIUS.lg}
          palette={{ ring: blendColors(ink, WHITE, 0.55), ping: ink }}
        />
      </div>
    </div>
  );
};

export type { EmphasisState };
