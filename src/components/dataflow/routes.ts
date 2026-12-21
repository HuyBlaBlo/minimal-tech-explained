import { getLength } from "@remotion/paths";
import { Point } from "../diagrams/geometry";
import {
  Anchor,
  ConnectionGeometry,
  anchorPoint,
  viaGeometry,
} from "../diagrams/flow";

/** Bend points for a single elbow from `start` to `end`: "v" = vertical first, "h" = horizontal first. */
export const elbowVia = (
  start: Point,
  end: Point,
  first: "v" | "h",
): Point[] =>
  first === "v" ? [{ x: start.x, y: end.y }] : [{ x: end.x, y: start.y }];

/** Bend points for a horizontal / vertical / horizontal route whose vertical leg sits at `spineX`. */
export const spineVia = (start: Point, end: Point, spineX: number): Point[] => [
  { x: spineX, y: start.y },
  { x: spineX, y: end.y },
];

/**
 * Bypass route: leaves the source on `laneY` (a y ABOVE or BELOW the nodes in between), runs along it and
 * drops into the target. Both ends are top / bottom anchors, so the lane never crosses a node.
 */
export const bypassVia = (start: Point, end: Point, laneY: number): Point[] => [
  { x: start.x, y: laneY },
  { x: end.x, y: laneY },
];

/** Geometry of a route (anchors + bend points), the single source for the line, the labels and the items. */
export const routeGeometry = (
  from: Anchor,
  to: Anchor,
  via: Point[] = [],
  radius?: number,
): ConnectionGeometry => viaGeometry(from, to, via, radius);

/** Default via for a lane that leaves a junction on `leave` and enters `to`. */
export const defaultBranchVia = (
  start: Point,
  to: Anchor,
  leave: "top" | "right" | "bottom",
): Point[] => {
  const end = anchorPoint(to);
  if (leave === "right") {
    if (Math.abs(end.y - start.y) < 0.5) return [];
    return spineVia(start, end, (start.x + end.x) / 2);
  }
  // Leaves vertically: go to the target height, then run horizontally into the target.
  return elbowVia(start, end, "v");
};

const MOVE_PREFIX = /^\s*M\s*[-\d.eE+]+[\s,]+[-\d.eE+]+/;

/**
 * Chain geometries end to end (e.g. trunk + branch through a junction dot) into one path a DataItem can ride.
 * The gap between one end and the next start is bridged with a straight segment.
 */
export const chainGeometry = (
  ...parts: ConnectionGeometry[]
): ConnectionGeometry => {
  let pathD = parts[0].pathD;
  for (const next of parts.slice(1)) {
    pathD += ` L ${next.start.x} ${next.start.y}${next.pathD.replace(MOVE_PREFIX, "")}`;
  }
  return {
    pathD,
    length: Math.max(1, getLength(pathD)),
    start: parts[0].start,
    end: parts[parts.length - 1].end,
  };
};
