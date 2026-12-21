/**
 * Connection-system geometry. Connections attach to node BOUNDARIES: an anchor is a
 * node box (centre + size, evaluated for the current frame) plus the side that faces
 * the other node and an optional lane offset along that edge. Scenes build the boxes
 * per frame, so a moving, scaling or morphing node drags its connections with it.
 */
import { getLength, getPointAtLength } from "@remotion/paths";
import { Point, createConnectionPath } from "./geometry";

export interface NodeBox {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export type Side = "left" | "right" | "top" | "bottom";

export interface Anchor {
  box: NodeBox;
  side: Side;
  /** Shift along the edge in px (y for left/right sides, x for top/bottom). */
  offset?: number;
}

/** "hvh" = horizontal, vertical spine, horizontal (orthogonal routing with rounded corners). */
export type RouteType = "straight" | "curved" | "hvh";

export interface ConnectionGeometry {
  pathD: string;
  length: number;
  start: Point;
  end: Point;
}

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export const mixBox = (a: NodeBox, b: NodeBox, t: number): NodeBox => ({
  cx: mix(a.cx, b.cx, t),
  cy: mix(a.cy, b.cy, t),
  w: mix(a.w, b.w, t),
  h: mix(a.h, b.h, t),
});

export const boxLeft = (b: NodeBox): number => b.cx - b.w / 2;
export const boxRight = (b: NodeBox): number => b.cx + b.w / 2;
export const boxTop = (b: NodeBox): number => b.cy - b.h / 2;
export const boxBottom = (b: NodeBox): number => b.cy + b.h / 2;

export const anchorPoint = ({ box, side, offset = 0 }: Anchor): Point => {
  switch (side) {
    case "left":
      return { x: boxLeft(box), y: box.cy + offset };
    case "right":
      return { x: boxRight(box), y: box.cy + offset };
    case "top":
      return { x: box.cx + offset, y: boxTop(box) };
    case "bottom":
    default:
      return { x: box.cx + offset, y: boxBottom(box) };
  }
};

/** Polyline with rounded corners (quadratic corner of radius r, clamped to half of each segment). */
export const roundedPolyline = (pts: Point[], r: number): string => {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const l1 = Math.max(1e-6, Math.hypot(p1.x - p0.x, p1.y - p0.y));
    const l2 = Math.max(1e-6, Math.hypot(p2.x - p1.x, p2.y - p1.y));
    const rad = Math.min(r, l1 / 2, l2 / 2);
    const a = { x: p1.x - ((p1.x - p0.x) / l1) * rad, y: p1.y - ((p1.y - p0.y) / l1) * rad };
    const b = { x: p1.x + ((p2.x - p1.x) / l2) * rad, y: p1.y + ((p2.y - p1.y) / l2) * rad };
    d += ` L ${a.x} ${a.y} Q ${p1.x} ${p1.y} ${b.x} ${b.y}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L ${last.x} ${last.y}`;
};

export const ROUTE_RADIUS = 16;

export const connectionGeometry = (
  from: Anchor,
  to: Anchor,
  type: RouteType = "straight",
  spineX?: number
): ConnectionGeometry => {
  const start = anchorPoint(from);
  const end = anchorPoint(to);
  let pathD: string;
  if (type === "hvh") {
    pathD =
      spineX === undefined || Math.abs(start.y - end.y) < 0.5
        ? createConnectionPath({ from: start, to: end, type: "straight" })
        : roundedPolyline(
            [start, { x: spineX, y: start.y }, { x: spineX, y: end.y }, end],
            ROUTE_RADIUS
          );
  } else {
    pathD = createConnectionPath({ from: start, to: end, type });
  }
  return { pathD, length: Math.max(1, getLength(pathD)), start, end };
};

/**
 * Route through explicit waypoints with rounded corners (additive, used by lane trees and bypass routes).
 * Start and end are anchor points on node boundaries; `via` are the bend points in between.
 */
export const viaGeometry = (from: Anchor, to: Anchor, via: Point[], radius: number = ROUTE_RADIUS): ConnectionGeometry => {
  const start = anchorPoint(from);
  const end = anchorPoint(to);
  const pathD = roundedPolyline([start, ...via, end], radius);
  return { pathD, length: Math.max(1, getLength(pathD)), start, end };
};

export const pointAtFraction = (geo: ConnectionGeometry, fraction: number): Point => {
  const p = getPointAtLength(geo.pathD, geo.length * clamp01(fraction));
  return p ?? geo.start;
};

/** Unit tangent at a path fraction. */
export const tangentAtFraction = (geo: ConnectionGeometry, fraction: number): Point => {
  const eps = 1.5 / geo.length;
  const a = pointAtFraction(geo, fraction - eps);
  const b = pointAtFraction(geo, fraction + eps);
  const len = Math.max(1e-6, Math.hypot(b.x - a.x, b.y - a.y));
  return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
};

/** Path fraction that stops `insetPx` before the end (e.g. in front of an X cap). */
export const stopFraction = (geo: ConnectionGeometry, insetPx: number): number =>
  clamp01(1 - insetPx / geo.length);

const parseColor = (hex: string): [number, number, number] => {
  const rgb = hex.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);
  if (rgb) {
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  }
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

export const mixColor = (a: string, b: string, t: number): string => {
  const [ar, ag, ab] = parseColor(a);
  const [br, bg, bb] = parseColor(b);
  const c = (x: number, y: number) => Math.round(mix(x, y, t));
  return `rgb(${c(ar, br)}, ${c(ag, bg)}, ${c(ab, bb)})`;
};
