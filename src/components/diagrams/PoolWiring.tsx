/**
 * Pool wiring (layout M1): balancer -> Backend pool, orthogonal routing, TWO lanes per server.
 *
 * USAGE (scenes 03-06):
 *   <PoolLane index={0} role="request"  balancer={BALANCER_BOX} pool={POOL_BOXES} appear={...} />
 *   <PoolLane index={0} role="response" balancer={BALANCER_BOX} pool={POOL_BOXES} appear={...} />
 *   const geo = poolLaneGeometry(0, "request", BALANCER_BOX, POOL_BOXES);  // for LabeledPacket paths
 *
 * Rules built in (see the connection clarity pass):
 *  - request lane = upper, solid primary, arrowhead to the server; response lane = lower, dashed
 *    success colour, arrowhead back to the balancer. They never share a track: every lane has its own
 *    horizontal track on the balancer edge (6 tracks, POOL_LANE_GAP apart), its own vertical spine
 *    (nested, POOL_LANE_GAP apart), and a horizontal stub into the left edge of the card.
 *  - probes and health replies are PACKETS on these lanes; the lanes are never restyled for them.
 *  - for layered emphasis pass `opacity` (<= BACKGROUND_STRENGTH) and a thinner `strokeWidth` to
 *    lanes that are not part of the current layer.
 *  - a blocked server keeps its pair, dimmed, with the X cap ON ITS OWN request stub
 *    (`capStart` + `capInset={POOL_CAP_INSET}`), never at a shared junction.
 * No labels belong on lanes: labels travel with packets or sit in fixed slots >= 8 px from lines.
 */
import React from "react";
import { FlowConnection, FlowConnectionProps } from "./FlowConnection";
import { Anchor, ConnectionGeometry, NodeBox, boxRight, connectionGeometry } from "./flow";

/** Distance between neighbouring tracks, spines and the two lanes entering one card. */
export const POOL_LANE_GAP = 30;
/** Distance of an X cap from the balancer edge on a blocked server's request stub. */
export const POOL_CAP_INSET = 24;
/** Strength of lanes that are not part of the current layer. */
export const BACKGROUND_STRENGTH = 0.25;
export const BACKGROUND_STROKE = 1.5;
/** Request lane stroke width at full strength. */
export const POOL_REQUEST_STROKE = 2;

export type PoolLaneRole = "request" | "response";

const SPINE_FIRST = 96; // distance of the nearest spine from the source edge

export interface PoolLaneAnchors {
  from: Anchor;
  to: Anchor;
  spineX: number;
}

/**
 * Lane anchors from ONE source node to N targets (right edge -> left edge): 2 tracks per target on the
 * source edge (request above response), a nested spine per lane, a stub into the target card.
 * A target level with the source gets a straight pair; above: response is the outer lane; below: request.
 */
export const fanLaneAnchors = (
  source: NodeBox,
  targets: readonly NodeBox[],
  index: number,
  role: PoolLaneRole,
  /** Distance of the nearest spine from the source edge (compact layouts use less than the default). */
  spineFirst: number = SPINE_FIRST
): PoolLaneAnchors => {
  const half = POOL_LANE_GAP / 2;
  const slot = index * 2 + (role === "request" ? 0 : 1);
  const trackOffset = (slot - (2 * targets.length - 1) / 2) * POOL_LANE_GAP;
  const stub = role === "request" ? -half : half;
  const target = targets[index];
  const sourceAnchor: Anchor = { box: source, side: "right", offset: trackOffset };
  const targetAnchor: Anchor = { box: target, side: "left", offset: stub };
  const up = target.cy < source.cy;
  const isOuter = up ? role === "response" : role === "request";
  const spineX = boxRight(source) + spineFirst + (isOuter ? POOL_LANE_GAP : 0);
  return role === "request"
    ? { from: sourceAnchor, to: targetAnchor, spineX }
    : { from: targetAnchor, to: sourceAnchor, spineX };
};

export const fanLaneGeometry = (
  source: NodeBox,
  targets: readonly NodeBox[],
  index: number,
  role: PoolLaneRole,
  spineFirst: number = SPINE_FIRST
): ConnectionGeometry => {
  const a = fanLaneAnchors(source, targets, index, role, spineFirst);
  return connectionGeometry(a.from, a.to, "hvh", a.spineX);
};

export const poolLaneAnchors = fanLaneAnchors;
export const poolLaneGeometry = (
  index: number,
  role: PoolLaneRole,
  balancer: NodeBox,
  pool: readonly NodeBox[]
): ConnectionGeometry => fanLaneGeometry(balancer, pool, index, role);

export interface FanLaneProps extends Omit<FlowConnectionProps, "from" | "to" | "type" | "spineX" | "kind" | "group"> {
  index: number;
  role: PoolLaneRole;
  source: NodeBox;
  targets: readonly NodeBox[];
  /** Pair id for the layout audit (defaults to `pool-<index>`). */
  group?: string;
  spineFirst?: number;
}

export const FanLane: React.FC<FanLaneProps> = ({ index, role, source, targets, group, spineFirst, ...rest }) => {
  const a = fanLaneAnchors(source, targets, index, role, spineFirst);
  return (
    <FlowConnection
      from={a.from}
      to={a.to}
      type="hvh"
      spineX={a.spineX}
      kind={role}
      group={group ?? `pool-${index}`}
      strokeWidth={role === "request" ? POOL_REQUEST_STROKE : 2}
      {...rest}
    />
  );
};

export interface PoolLaneProps extends Omit<FlowConnectionProps, "from" | "to" | "type" | "spineX" | "kind" | "group"> {
  index: number;
  role: PoolLaneRole;
  balancer: NodeBox;
  pool: readonly NodeBox[];
}

export const PoolLane: React.FC<PoolLaneProps> = ({ index, role, balancer, pool, ...rest }) => (
  <FanLane index={index} role={role} source={balancer} targets={pool} {...rest} />
);
