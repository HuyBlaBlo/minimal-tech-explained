import React from "react";
import { useCurrentFrame } from "remotion";
import {
  BASE_COLORS,
  ROLE_COLORS,
  ROLE_INK,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LAYOUT,
  EASING_PRESETS,
  SEMANTIC_COLORS,
} from "../../theme";
import { Point } from "./geometry";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimOpacity } from "../emphasis/fx";
import {
  Anchor,
  RouteType,
  clamp01,
  connectionGeometry,
  viaGeometry,
  mix,
  mixColor,
  pointAtFraction,
  tangentAtFraction,
} from "./flow";

export interface TimeWindow {
  start: number;
  duration: number;
}

/**
 * Line grammar: request = thin solid light grey, origin dot + solid arrowhead.
 * response = dashed green, origin dot on the RESPONDING side + arrowhead back.
 * probe = dotted slate. A ghost is a possible path: dashed, muted.
 */
export type ConnectionKind = "request" | "response" | "probe";

interface LineStyle {
  color: string;
  width: number;
  dash: number;
  gap: number;
  opacity: number;
}

const KIND_STYLE: Record<ConnectionKind, LineStyle> = {
  request: { color: ROLE_COLORS.request, width: 3, dash: 10, gap: 0, opacity: 1 },
  response: { color: ROLE_COLORS.response, width: 3, dash: 10, gap: 8, opacity: 1 },
  probe: { color: ROLE_INK.probe, width: 2, dash: 0.1, gap: 9, opacity: 1 },
};
/** "Ghost" = a possible path: dashed, thinner, lower contrast. */
const GHOST_STYLE: LineStyle = { color: BASE_COLORS.muted, width: 2.5, dash: 6, gap: 8, opacity: 0.8 };
export const DIMMED_LINE_OPACITY = 0.4;

const CAP_RADIUS = 16;
/** Origin dot radius (before the stroke width term). */
const EMPHASIS_DOT_RADIUS = 4;
/** Distance of a cap's centre from the node boundary along the line. */
export const CAP_INSET = CAP_RADIUS + 4;
const SOLID_GAP_LIMIT = 0.5;

export interface FlowConnectionProps {
  from: Anchor;
  to: Anchor;
  kind?: ConnectionKind;
  /** Colour override (e.g. error colour for a failing response). */
  color?: string;
  type?: RouteType;
  /** x of the vertical spine for type "hvh". */
  spineX?: number;
  /** Additive: explicit bend points (rounded corners, radius `radius`). Overrides `type` / `spineX`. */
  via?: Point[];
  radius?: number;
  /** Overall strength 0..1 (layered emphasis: background lanes use <= 0.25). */
  opacity?: number;
  strokeWidth?: number;
  /** Draw-on window (from the source). Omit = already drawn. */
  appear?: TimeWindow;
  /** Retract window (toward the source, then fade). Omit = never retracts. */
  disappear?: TimeWindow;
  /** 0..1 morph from the kind style to the ghost style. */
  ghost?: number;
  /** 0..1 morph to dimmed. */
  dim?: number;
  /** 0..1 emphasis (thicker; glow only for the single element in emphasis focus). */
  highlight?: number;
  /** Emphasis input (0..1 or the value from useEmphasis()): thicker line + glow; dim recedes it. */
  emphasis?: number | EmphasisValue;
  /** Small dot at the origin (on the sending node's edge). Default true. */
  originDot?: boolean;
  /** 0..1 X cap at the sending end / at the receiving end. */
  capStart?: number;
  capEnd?: number;
  /** Distance of the caps' centres from the node boundary (default CAP_INSET). */
  capInset?: number;
  arrowhead?: boolean;
  /** Lanes of one pair (request + response of the same link) share a group for the layout audit. */
  group?: string;
  label?: string;
  /** Path fraction of the label centre. */
  labelAt?: number;
}

const lerpStyle = (a: LineStyle, b: LineStyle, t: number): LineStyle => ({
  color: mixColor(a.color, b.color, t),
  width: mix(a.width, b.width, t),
  dash: mix(a.dash, b.dash, t),
  gap: mix(a.gap, b.gap, t),
  opacity: mix(a.opacity, b.opacity, t),
});

/**
 * One connection between two node boundaries. Frame-driven lifecycle (draw-on /
 * retract), style morphs (ghost <-> solid <-> dimmed), X caps and an optional label.
 * Render it in the LINE layer: below nodes, packets and badges.
 */
export const FlowConnection: React.FC<FlowConnectionProps> = ({
  from,
  to,
  kind = "request",
  color,
  type = "straight",
  spineX,
  via,
  radius,
  opacity: strength = 1,
  strokeWidth,
  appear,
  disappear,
  ghost = 0,
  dim = 0,
  highlight = 0,
  emphasis,
  originDot = true,
  capStart = 0,
  capEnd = 0,
  capInset = CAP_INSET,
  arrowhead = true,
  group,
  label,
  labelAt = 0.5,
}) => {
  const frame = useCurrentFrame();
  const maskId = React.useId();

  const pa = appear ? EASING_PRESETS.easeOutCubic(clamp01((frame - appear.start) / appear.duration)) : 1;
  const rawRetract = disappear ? clamp01((frame - disappear.start) / disappear.duration) : 0;
  if (pa <= 0 || rawRetract >= 1) {
    return null;
  }
  const pd = EASING_PRESETS.easeInOutCubic(rawRetract);
  const visible = pa * (1 - pd);
  const fadeOut = 1 - clamp01((rawRetract - 0.55) / 0.45);

  const geo = via ? viaGeometry(from, to, via, radius) : connectionGeometry(from, to, type, spineX);
  const L = geo.length;

  let base: LineStyle = { ...KIND_STYLE[kind] };
  if (color) base.color = color;
  if (strokeWidth !== undefined) base.width = strokeWidth;
  base = lerpStyle(base, GHOST_STYLE, clamp01(ghost));
  const d = clamp01(dim);
  base = {
    ...base,
    color: mixColor(base.color, BASE_COLORS.muted, d),
    opacity: base.opacity * mix(1, DIMMED_LINE_OPACITY, d),
  };
  const em = resolveEmphasis(emphasis);
  const h = clamp01(Math.max(highlight, em.strength));
  const width = base.width + 1.5 * h;
  const opacity = base.opacity * fadeOut * strength * dimOpacity(em);
  const dashed = base.gap >= SOLID_GAP_LIMIT;

  const tip = pointAtFraction(geo, visible);
  const dir = tangentAtFraction(geo, Math.max(visible, 0.02));
  const arrowLen = 9 + 2 * base.width;
  const arrowHalf = 5 + base.width;
  const arrowOpacity = clamp01(visible / 0.08);
  const nx = -dir.y;
  const ny = dir.x;
  const arrowPoints = [
    `${tip.x},${tip.y}`,
    `${tip.x - dir.x * arrowLen + nx * arrowHalf},${tip.y - dir.y * arrowLen + ny * arrowHalf}`,
    `${tip.x - dir.x * arrowLen - nx * arrowHalf},${tip.y - dir.y * arrowLen - ny * arrowHalf}`,
  ].join(" ");

  const capAt = (fraction: number, amount: number, key: string) => {
    const raw = Math.min(1.5, Math.max(0, amount));
    const a = raw * (1 - clamp01(rawRetract * 2.5)) * (pa >= 0.98 ? 1 : 0);
    if (a <= 0) return null;
    const p = pointAtFraction(geo, fraction);
    const arm = CAP_RADIUS * 0.42;
    return (
      <g key={key} transform={`translate(${p.x} ${p.y}) scale(${0.6 + 0.4 * a})`} opacity={Math.min(1, a)}>
        <circle r={CAP_RADIUS} fill={BASE_COLORS.background} stroke={BASE_COLORS.error} strokeWidth={3} />
        <path
          d={`M ${-arm} ${-arm} L ${arm} ${arm} M ${arm} ${-arm} L ${-arm} ${arm}`}
          stroke={BASE_COLORS.error}
          strokeWidth={3.5}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  };

  const labelPoint = pointAtFraction(geo, labelAt);
  const labelOpacity = label ? clamp01((visible - labelAt) / 0.1) * fadeOut * mix(1, DIMMED_LINE_OPACITY, d) : 0;
  const labelWidth = label ? label.length * 11 + 26 : 0;

  return (
    <svg
      width={LAYOUT.width}
      height={LAYOUT.height}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
      data-flow-conn=""
      data-flow-kind={kind}
      data-flow-group={group ?? ""}
      data-flow-visible={visible.toFixed(3)}
      data-flow-alpha={opacity.toFixed(3)}
      data-flow-start={`${geo.start.x.toFixed(1)},${geo.start.y.toFixed(1)}`}
      data-flow-end={`${geo.end.x.toFixed(1)},${geo.end.y.toFixed(1)}`}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={LAYOUT.width} height={LAYOUT.height}>
          <path
            d={geo.pathD}
            fill="none"
            stroke="white"
            strokeWidth={width + 8}
            strokeDasharray={`${L} ${L + 10}`}
            strokeDashoffset={L * (1 - visible)}
          />
        </mask>
      </defs>
      <g style={{ filter: em.glow > 0.01 ? `drop-shadow(0 0 ${8 * em.glow}px ${base.color})` : undefined }}>
        <path
          d={geo.pathD}
          fill="none"
          stroke={base.color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={dashed ? `${base.dash} ${base.gap}` : undefined}
          opacity={opacity}
          mask={`url(#${maskId})`}
        />
        {arrowhead && <polygon points={arrowPoints} fill={base.color} opacity={opacity * arrowOpacity} />}
        {originDot && ghost < 0.5 && (
          <circle
            cx={geo.start.x}
            cy={geo.start.y}
            r={EMPHASIS_DOT_RADIUS + 0.8 * width}
            fill={base.color}
            opacity={opacity * clamp01(visible / 0.03) * (1 - clamp01(ghost * 2))}
            data-flow-origin=""
          />
        )}
      </g>
      {capAt(Math.min(1, capInset / L), capStart, "cap-start")}
      {capAt(Math.max(0, 1 - capInset / L), capEnd, "cap-end")}
      {label && labelOpacity > 0 && (
        <g data-flow-clabel="" transform={`translate(${labelPoint.x} ${labelPoint.y})`} opacity={labelOpacity}>
          <rect
            x={-labelWidth / 2}
            y={-16}
            width={labelWidth}
            height={32}
            rx={6}
            fill={BASE_COLORS.surface}
            stroke={base.color}
            strokeWidth={1.5}
          />
          <text
            x={0}
            y={6}
            textAnchor="middle"
            fill={SEMANTIC_COLORS.textPrimary}
            fontFamily={FONT_FAMILIES.code}
            fontSize={FONT_SIZES.label}
            fontWeight={FONT_WEIGHTS.bold}
          >
            {label}
          </text>
        </g>
      )}
    </svg>
  );
};
