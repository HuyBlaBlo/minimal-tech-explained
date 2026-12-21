import React from "react";
import { BASE_COLORS, ROLE_INK } from "../../theme";
import { ConnectionKind, FlowConnection } from "../diagrams/FlowConnection";
import {
  Anchor,
  ConnectionGeometry,
  NodeBox,
  anchorPoint,
  clamp01,
} from "../diagrams/flow";
import { Point } from "../diagrams/geometry";
import { useEmphasis } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { DataflowCommonProps, presenceAt, useDataflowLook } from "./common";
import { LineLabel, LineLabelSide } from "./LineLabel";
import { defaultBranchVia, routeGeometry } from "./routes";

export const JUNCTION_SIZE = 24;

export interface LaneBranch {
  id: string;
  /** Where the lane ends (a node boundary). */
  to: Anchor;
  /** Side of the junction dot the lane leaves from. The lanes of one tree must use different sides. */
  leave: "top" | "right" | "bottom";
  /** Explicit bend points; default: an elbow (or a spine) chosen from `leave`. */
  via?: Point[];
  kind?: ConnectionKind;
  color?: string;
  /** Free text beside the lane (never on it). */
  label?: string;
  labelSide?: LineLabelSide;
  /** Path fraction of the label centre (pick a straight stretch). */
  labelAt?: number;
  /** Emphasis target id of this lane in the scene track. */
  emphasisTarget?: string;
  /** Static 0..1 emphasis / value. */
  emphasis?: number | EmphasisValue;
  /** 0..1 morph to ghost (a possible path) / to dimmed. */
  ghost?: number;
  dim?: number;
  /** Dashed "possible" lane that is not drawn on (always shown). */
  group?: string;
}

export interface LaneTreeProps extends DataflowCommonProps {
  /** The trunk leaves this anchor and ends on the LEFT side of the junction dot. */
  source: Anchor;
  /** Centre of the junction dot. */
  junction: Point;
  branches: readonly LaneBranch[];
  /** Frames the trunk takes to draw on, then each branch (default 14 / 16). */
  trunkFrames?: number;
  branchFrames?: number;
  /** Frames between the draw-on start of one branch and the next (per-branch stagger). Default 8. */
  stagger?: number;
  /** Junction dot on / off. Default on. */
  showJunction?: boolean;
  /** Trunk line kind (default request). */
  trunkKind?: ConnectionKind;
  /** Frame offsets of the first branch after the trunk has arrived. Default 0. */
  branchDelay?: number;
}

const junctionBox = (p: Point): NodeBox => ({
  cx: p.x,
  cy: p.y,
  w: JUNCTION_SIZE,
  h: JUNCTION_SIZE,
});

/** Geometry of one branch lane: the single source for the drawn line, labels and travelling items. */
export const branchGeometry = (
  junction: Point,
  b: Pick<LaneBranch, "leave" | "to" | "via">,
): ConnectionGeometry => {
  const from: Anchor = { box: junctionBox(junction), side: b.leave };
  const start = anchorPoint(from);
  return routeGeometry(
    from,
    b.to,
    b.via ?? defaultBranchVia(start, b.to, b.leave),
  );
};

/** Geometry of the trunk (source -> junction dot). */
export const trunkGeometry = (
  source: Anchor,
  junction: Point,
): ConnectionGeometry =>
  routeGeometry(source, { box: junctionBox(junction), side: "left" });

const Lane: React.FC<{
  junction: Point;
  b: LaneBranch;
  start: number;
  duration: number;
  endFrame?: number;
}> = ({ junction, b, start, duration, endFrame }) => {
  const tracked = useEmphasis(b.emphasisTarget);
  const e = b.emphasis !== undefined ? resolveEmphasis(b.emphasis) : tracked;
  const from: Anchor = { box: junctionBox(junction), side: b.leave };
  const via = b.via ?? defaultBranchVia(anchorPoint(from), b.to, b.leave);
  return (
    <FlowConnection
      from={from}
      to={b.to}
      via={via}
      kind={b.kind ?? "request"}
      color={b.color}
      appear={{ start, duration }}
      disappear={
        endFrame === undefined ? undefined : { start: endFrame, duration: 8 }
      }
      emphasis={e}
      ghost={b.ghost}
      dim={b.dim}
      group={b.group}
      originDot={false}
    />
  );
};

/**
 * One trunk that splits at a junction dot into several lanes (rounded elbows, per-branch draw-on
 * stagger). Lanes leave the dot on different sides, so they nest instead of crossing and start >= 12 px
 * apart. Labels sit beside the lanes (LineLabel), never on them.
 */
export const LaneTree: React.FC<LaneTreeProps> = ({
  source,
  junction,
  branches,
  trunkFrames = 14,
  branchFrames = 16,
  stagger = 8,
  showJunction = true,
  trunkKind = "request",
  branchDelay = 0,
  ...common
}) => {
  const { frame, presence } = useDataflowLook(common);
  const start = common.startFrame ?? 0;
  const jBox = junctionBox(junction);
  if (presence <= 0.001) {
    return null;
  }
  const dotAppear = clamp01((frame - (start + trunkFrames - 4)) / 6);
  const geos = branches.map((b) => branchGeometry(junction, b));
  return (
    <>
      <FlowConnection
        from={source}
        to={{ box: jBox, side: "left" }}
        kind={trunkKind}
        arrowhead={false}
        appear={{ start, duration: trunkFrames }}
        disappear={
          common.endFrame === undefined
            ? undefined
            : { start: common.endFrame, duration: 8 }
        }
      />
      {showJunction && (
        <div
          data-junction=""
          style={{
            position: "absolute",
            left: junction.x - JUNCTION_SIZE / 2,
            top: junction.y - JUNCTION_SIZE / 2,
            width: JUNCTION_SIZE,
            height: JUNCTION_SIZE,
            boxSizing: "border-box",
            borderRadius: JUNCTION_SIZE,
            border: `3px solid ${ROLE_INK.request}`,
            backgroundColor: BASE_COLORS.background,
            opacity: dotAppear * presenceAt(frame, 0, common.endFrame),
            ["--flow-node" as string]: "1",
            zIndex: 5,
          }}
        />
      )}
      {branches.map((b, i) => (
        <Lane
          key={b.id}
          junction={junction}
          b={b}
          start={start + trunkFrames + branchDelay + i * stagger}
          duration={branchFrames}
          endFrame={common.endFrame}
        />
      ))}
      {branches.map((b, i) =>
        b.label ? (
          <LineLabel
            key={`label-${b.id}`}
            geometry={geos[i]}
            text={b.label}
            at={b.labelAt ?? 0.5}
            side={b.labelSide ?? "above"}
            startFrame={
              start + trunkFrames + branchDelay + i * stagger + branchFrames
            }
            endFrame={common.endFrame}
            avoid={geos.filter((_, j) => j !== i)}
            emphasisTarget={b.emphasisTarget}
          />
        ) : null,
      )}
    </>
  );
};
