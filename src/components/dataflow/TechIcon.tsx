import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  LETTER_SPACING,
  RoleName,
  SPACING,
} from "../../theme";
import {
  DataflowCommonProps,
  bodyText,
  mutedText,
  toneLook,
  useDataflowLook,
} from "./common";

/**
 * Original outline icon set (24 x 24 grid, rounded caps). All shapes are drawn for this project; none
 * imitates a vendor or brand mark. The `cache` icon is a bolt over two layers so it differs from the
 * `database` cylinder by SHAPE, not only by colour.
 */
export type TechIconName =
  | "cpu"
  | "ram"
  | "disk"
  | "database"
  | "cache"
  | "cdn"
  | "browser"
  | "mobile"
  | "desktop"
  | "server"
  | "serverStack"
  | "gateway"
  | "queue"
  | "search"
  | "clock"
  | "trash"
  | "document";

export const TECH_ICON_NAMES: readonly TechIconName[] = [
  "cpu",
  "ram",
  "disk",
  "database",
  "cache",
  "cdn",
  "browser",
  "mobile",
  "desktop",
  "server",
  "serverStack",
  "gateway",
  "queue",
  "search",
  "clock",
  "trash",
  "document",
];

export type TechIconSize = "sm" | "md" | "lg";
export const TECH_ICON_PX: Record<TechIconSize, number> = {
  sm: 28,
  md: 40,
  lg: 64,
};

const SHAPES: Record<TechIconName, React.ReactNode> = {
  cpu: (
    <>
      <rect x="5" y="5" width="14" height="14" rx="2.2" />
      <rect x="9.2" y="9.2" width="5.6" height="5.6" rx="1" />
      <path d="M9 2.5V5 M15 2.5V5 M9 19V21.5 M15 19V21.5 M2.5 9H5 M2.5 15H5 M19 9H21.5 M19 15H21.5" />
    </>
  ),
  ram: (
    <>
      <rect x="2" y="6.5" width="20" height="10" rx="1.8" />
      <rect x="4.8" y="9.3" width="3.4" height="4.4" rx="0.6" />
      <rect x="10.3" y="9.3" width="3.4" height="4.4" rx="0.6" />
      <rect x="15.8" y="9.3" width="3.4" height="4.4" rx="0.6" />
      <path d="M5.5 16.5V19.5 M9.5 16.5V19.5 M14.5 16.5V19.5 M18.5 16.5V19.5" />
    </>
  ),
  disk: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="12" cy="10" r="3.6" />
      <path d="M12 10h.01 M7 16.2h6 M17 16.2h.01" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5.5" rx="8.5" ry="3" />
      <path d="M3.5 5.5v13c0 1.65 3.8 3 8.5 3s8.5-1.35 8.5-3v-13" />
      <path d="M3.5 12c0 1.65 3.8 3 8.5 3s8.5-1.35 8.5-3" />
    </>
  ),
  cache: (
    <>
      <polygon points="13.2 1.8 6.8 9.2 11 9.2 10 13.4 16.6 5.8 12.4 5.8 13.2 1.8" />
      <path d="M3 15.2 L12 19.2 L21 15.2" />
      <path d="M3 19.2 L12 23.2 L21 19.2" />
    </>
  ),
  cdn: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <ellipse cx="12" cy="12" rx="4" ry="9.2" />
      <path d="M2.8 12h18.4 M4.4 7.2h15.2 M4.4 16.8h15.2" />
    </>
  ),
  browser: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="3" />
      <path d="M2.5 9.5h19 M6.2 6.8h.01 M9.4 6.8h.01 M8 14.5h8" />
    </>
  ),
  mobile: (
    <>
      <rect x="6.5" y="2" width="11" height="20" rx="2.8" />
      <path d="M10.5 5h3 M12 18.6h.01" />
    </>
  ),
  desktop: (
    <>
      <rect x="2" y="3.5" width="20" height="13.5" rx="2" />
      <path d="M8 21h8 M12 17v4" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="6.5" width="18" height="11" rx="2.2" />
      <path d="M7 12h.01 M11.5 12H17" />
    </>
  ),
  serverStack: (
    <>
      <rect x="3" y="3" width="18" height="5" rx="1.8" />
      <rect x="3" y="9.5" width="18" height="5" rx="1.8" />
      <rect x="3" y="16" width="18" height="5" rx="1.8" />
      <path d="M7 5.5h.01 M7 12h.01 M7 18.5h.01 M12 5.5h5" />
    </>
  ),
  gateway: (
    <>
      <path d="M5 21V10a7 7 0 0 1 14 0v11" />
      <path d="M2.5 21h19 M8.5 14.5h7 M13 12l2.5 2.5L13 17" />
    </>
  ),
  queue: (
    <>
      <path d="M4 6h16 M4 12h16 M4 18h16" />
      <polyline points="9 3 12 6 9 9" />
      <polyline points="15 15 18 18 15 21" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4L21 21" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9.2" />
      <polyline points="12 6.8 12 12 15.6 14.2" />
    </>
  ),
  trash: (
    <>
      <path d="M3.5 7h17 M9 7V4h6v3 M5.8 7l1.1 13.5h10.2L18.2 7 M10 11v6 M14 11v6" />
    </>
  ),
  document: (
    <>
      <path d="M6 2.5h8l5 5v14H6z M14 2.5v5h5 M9.2 12h6 M9.2 16h6" />
    </>
  ),
};

export interface TechIconProps {
  name: TechIconName;
  size?: TechIconSize | number;
  /** Role colour of the line. Default neutral (white). A raw `color` wins. */
  role?: RoleName;
  color?: string;
  /** Stroke width in px. Default 2 px (grows a little with large icons so they keep their weight). */
  strokePx?: number;
  style?: React.CSSProperties;
}

/** Outline icon: 2 px line, scalable, colour from a role (or a given colour). Pure SVG, no animation. */
export const TechIcon: React.FC<TechIconProps> = ({
  name,
  size = "md",
  role = "neutral",
  color,
  strokePx,
  style,
}) => {
  const px = typeof size === "number" ? size : TECH_ICON_PX[size];
  const stroke = strokePx ?? Math.max(2, (2 * px) / 40);
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      stroke={
        color ??
        toneLook(role, {
          strength: 0,
          state: "idle",
          scale: 1,
          ping: 0,
          dim: 0,
          done: 0,
          alert: 0,
          glow: 0,
        }).ink
      }
      strokeWidth={(stroke * 24) / px}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, ...style }}
      data-tech-icon={name}
    >
      {SHAPES[name]}
    </svg>
  );
};

export interface IconNodeProps extends DataflowCommonProps {
  icon: TechIconName;
  label: string;
  /** Second line (muted, monospace). Free text. */
  sublabel?: string;
  role?: RoleName;
  size?: TechIconSize;
  /** Extra content under the label (a tag, a meter). */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Icon with a label under it, no card: the light "technical diagram" node. Emphasis lifts the icon colour,
 * pulses the content (never the box) and adds ONE soft glow while focused.
 */
export const IconNode: React.FC<IconNodeProps> = ({
  icon,
  label,
  sublabel,
  role = "neutral",
  size = "md",
  children,
  style,
  ...common
}) => {
  const { presence, e } = useDataflowLook(common);
  const look = toneLook(role, e);
  if (presence <= 0.001) {
    return null;
  }
  return (
    <div
      style={{
        display: "inline-flex",
        opacity: presence,
        ["--flow-node" as string]: "1",
        ...style,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          gap: SPACING.xs,
        }}
      >
        <div
          style={{
            transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
            filter: look.glow,
            display: "flex",
          }}
        >
          <TechIcon name={icon} size={size} color={look.ink} />
        </div>
        <span
          style={{
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.diagram,
            fontWeight: FONT_WEIGHTS.semiBold,
            lineHeight: LINE_HEIGHTS.snug,
            letterSpacing: LETTER_SPACING.tight,
            color: role === "neutral" ? bodyText(e) : look.text,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
        {sublabel && (
          <span
            style={{
              fontFamily: FONT_FAMILIES.code,
              fontSize: FONT_SIZES.label,
              fontWeight: FONT_WEIGHTS.regular,
              color: mutedText(e),
              whiteSpace: "nowrap",
              marginTop: -4,
            }}
          >
            {sublabel}
          </span>
        )}
        {children}
      </div>
    </div>
  );
};

/** Muted background colour helper re-exported for specimens that draw plates behind icons. */
export const ICON_PLATE = BASE_COLORS.surface;
