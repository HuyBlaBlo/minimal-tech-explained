import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RoleName,
} from "../../theme";
import {
  ConnectionGeometry,
  pointAtFraction,
  tangentAtFraction,
} from "../diagrams/flow";
import { NodeRect } from "../diagrams/geometry";
import {
  DataflowCommonProps,
  monoWidth,
  toneLook,
  useDataflowLook,
} from "./common";

export type LineLabelSide = "above" | "below";

export interface LabelBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

const LABEL_H = 32;
/** Clearance between a label and ANY line (the connection audit uses 8 px; labels keep 14 px from their own lane). */
const OWN_GAP = 14;
const AVOID_CLEARANCE = 10;

/**
 * Place a label BESIDE a lane: on the normal of the path at `at`, `gap` px away from the line, centred
 * along it. "above" = the side with smaller y for horizontal lanes (left of travel for vertical ones).
 */
export const placeLineLabel = (
  geometry: ConnectionGeometry,
  at: number,
  side: LineLabelSide,
  width: number,
  height = LABEL_H,
  gap = OWN_GAP,
): LabelBox => {
  const p = pointAtFraction(geometry, at);
  const t = tangentAtFraction(geometry, at);
  let nx = -t.y;
  let ny = t.x;
  // Make "above" mean up (or left for vertical lanes), "below" down (or right).
  const wantUp = side === "above";
  if (Math.abs(ny) >= Math.abs(nx) ? ny < 0 !== wantUp : nx < 0 !== wantUp) {
    nx = -nx;
    ny = -ny;
  }
  const half = Math.abs(nx) * (width / 2) + Math.abs(ny) * (height / 2);
  const cx = p.x + nx * (gap + half);
  const cy = p.y + ny * (gap + half);
  return { left: cx - width / 2, top: cy - height / 2, width, height };
};

const pathPoints = (
  g: ConnectionGeometry,
  step = 8,
): Array<{ x: number; y: number }> => {
  const n = Math.max(2, Math.ceil(g.length / step));
  const out = [];
  for (let i = 0; i <= n; i++) {
    out.push(pointAtFraction(g, i / n));
  }
  return out;
};

/** True when any of the geometries (sampled) or boxes comes within `clearance` px of the label box. */
export const labelCollides = (
  box: LabelBox,
  geometries: readonly ConnectionGeometry[],
  boxes: readonly NodeRect[] = [],
  clearance = AVOID_CLEARANCE,
): boolean => {
  const l = box.left - clearance;
  const r = box.left + box.width + clearance;
  const t = box.top - clearance;
  const b = box.top + box.height + clearance;
  for (const g of geometries) {
    for (const p of pathPoints(g)) {
      if (p.x > l && p.x < r && p.y > t && p.y < b) {
        return true;
      }
    }
  }
  return boxes.some(
    (n) => n.x < r && n.x + n.width > l && n.y < b && n.y + n.height > t,
  );
};

export interface LineLabelProps extends DataflowCommonProps {
  geometry: ConnectionGeometry;
  /** Free text (a request path, a status word). */
  text: string;
  /** Path fraction of the label centre. */
  at?: number;
  side?: LineLabelSide;
  /** Other lanes the label must stay clear of; the label flips to the other side when it would touch one. */
  avoid?: readonly ConnectionGeometry[];
  /** Node boxes the label must stay clear of. */
  avoidBoxes?: readonly NodeRect[];
  role?: RoleName;
  mono?: boolean;
}

/**
 * Text beside a lane (never on it). The box is computed from the lane geometry; it tries the requested
 * side, flips when it would touch another lane or a node box, and warns once if neither side is clear.
 * Marked as a flow label so scripts/connection-audit.mjs checks it against every visible line.
 */
export const LineLabel: React.FC<LineLabelProps> = ({
  geometry,
  text,
  at = 0.5,
  side = "above",
  avoid = [],
  avoidBoxes = [],
  role = "neutral",
  mono = true,
  ...common
}) => {
  const { presence, e } = useDataflowLook(common);
  const font = FONT_SIZES.label;
  const width =
    (mono ? monoWidth(text, font) : Math.ceil(text.length * font * 0.56)) + 8;
  const own = [geometry, ...avoid];
  let box = placeLineLabel(geometry, at, side, width);
  if (labelCollides(box, avoid, avoidBoxes)) {
    const flipped = placeLineLabel(
      geometry,
      at,
      side === "above" ? "below" : "above",
      width,
    );
    if (!labelCollides(flipped, avoid, avoidBoxes)) {
      box = flipped;
    } else if (typeof console !== "undefined" && own.length > 0) {
      console.warn(
        `[LineLabel] "${text}" touches another lane or node on both sides`,
      );
    }
  }
  if (presence <= 0.001) {
    return null;
  }
  const look = toneLook(role, e);
  return (
    <div
      data-line-label={text}
      style={{
        position: "absolute",
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: mono ? FONT_FAMILIES.code : FONT_FAMILIES.primary,
        fontSize: font,
        fontWeight: mono ? FONT_WEIGHTS.medium : FONT_WEIGHTS.semiBold,
        color: role === "neutral" ? BASE_COLORS.muted : look.text,
        whiteSpace: "nowrap",
        opacity: presence,
        ["--flow-label" as string]: "1",
      }}
    >
      {text}
    </div>
  );
};
