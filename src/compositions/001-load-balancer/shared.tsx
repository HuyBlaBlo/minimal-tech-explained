/**
 * Shared layout, timing helpers and small pieces for the Episode 001 scenes.
 * Boxes are node centre + size; connections anchor to their boundaries (see flow.ts).
 */
import React from "react";
import { Easing } from "remotion";
import { ANIMATION_DURATIONS, BASE_COLORS, FONT_SIZES, SPACING, getLinearProgress } from "../../theme";
import { Badge } from "../../components";
import { CAP_INSET, NodeBox } from "../../components/diagrams";

/* Node boxes (1920 x 1080 canvas). Layout M1: Browser/Visitors left, balancer centre, pool right. */
export const VISITORS_BOX: NodeBox = { cx: 300, cy: 540, w: 260, h: 220 };
export const SERVER_START_BOX: NodeBox = { cx: 1300, cy: 540, w: 300, h: 220 };
/** Scene 01: balancer slot between Visitors and the single Server. */
export const BALANCER_BETWEEN_BOX: NodeBox = {
  cx: (VISITORS_BOX.cx + VISITORS_BOX.w / 2 + SERVER_START_BOX.cx - SERVER_START_BOX.w / 2) / 2,
  cy: 540,
  w: 240,
  h: 220,
};
export const ENLARGED_SERVER_BOX: NodeBox = { cx: 1300, cy: 540, w: 520, h: 360 };
export const BALANCER_BOX: NodeBox = { cx: 860, cy: 540, w: 240, h: 220 };
export const MARKER_BOX: NodeBox = { cx: 860, cy: 540, w: 96, h: 96 };
export const POOL_BOXES: readonly NodeBox[] = [
  { cx: 1480, cy: 300, w: 300, h: 200 },
  { cx: 1480, cy: 540, w: 300, h: 200 },
  { cx: 1480, cy: 780, w: 300, h: 200 },
];
export const BROWSER_BOX: NodeBox = { cx: 260, cy: 540, w: 240, h: 200 };

/** Idle (not yet active) servers are shown at reduced opacity; Scene 03 un-mutes them. */
export const IDLE_OPACITY = 0.55;

/** Vertical lane offsets of the four request lanes on a node edge. */
export const REQUEST_LANE_OFFSETS = [-60, -20, 20, 60] as const;
/** Response lane sits below the request lanes. */
export const RESPONSE_LANE_OFFSET = 85;

/** Scene 02/03: three short lanes from Visitors toward the "?" slot / ghost Load balancer. */
export const STALL_VISITOR_OFFSETS = [-36, 0, 36] as const;
export const STALL_MARKER_OFFSETS = [-14, 0, 14] as const;

/* Timing parameters (durations, not cue times). */
export const DRAW_FRAMES = ANIMATION_DURATIONS.normal;
export const RETRACT_FRAMES = ANIMATION_DURATIONS.normal; // 15: inside the 12-18 window
export const PACKET_TRAVEL = ANIMATION_DURATIONS.packetTravelNormal;
export const FAIL_HOLD = ANIMATION_DURATIONS.fast;
export const PACKET_SIZE = 14;
export const PACKET_HALF_WIDTH = PACKET_SIZE; // plain packet width = 2 * size
export const PACKET_EASING = Easing.inOut(Easing.sin);
/** Distance in front of the node boundary at which a packet stops (clear of the X cap). */
export const CAP_CLEARANCE = CAP_INSET + 16 + PACKET_HALF_WIDTH + 2;

/** Place an absolutely positioned element at a node box. */
export const placeBox = (b: NodeBox): React.CSSProperties => ({
  position: "absolute",
  left: b.cx - b.w / 2,
  top: b.cy - b.h / 2,
  // Marks this element as a diagram node for the connection audit (see ConnectionAudit).
  ["--flow-node" as string]: "1",
});

export const fade = (frame: number, startFrame: number, frames: number = ANIMATION_DURATIONS.fast): number =>
  getLinearProgress({ frame, startFrame, durationInFrames: frames });

/* Status icons (state is never colour alone). */
export const WarningIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 L22 20 H2 Z" />
    <line x1="12" y1="10" x2="12" y2="14" />
    <line x1="12" y1="17.2" x2="12.01" y2="17.2" />
  </svg>
);

export const CrossIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
    <line x1="5" y1="5" x2="19" y2="19" />
    <line x1="19" y1="5" x2="5" y2="19" />
  </svg>
);

export const STATUS_BADGE_STYLE: React.CSSProperties = {
  fontSize: FONT_SIZES.label,
  textTransform: "none",
  padding: "6px 14px",
  backgroundColor: BASE_COLORS.background,
};

/* Layout shared by Scenes 03 and 04 (layout M1). */
export const POOL_BRACKET = { left: 1300, top: 168, right: 1660, bottom: 912 } as const;
/** h = measured height of the rendered chip, so the arrow starts exactly on its edge. */
export const SHOP_CHIP_BOX: NodeBox = { cx: BALANCER_BOX.cx, cy: 290, w: 210, h: 42.2 };
export const TAG_SLOT_1_Y = 695;
export const TAG_SLOT_2_Y = 760;
export const POINTER_X = 1705;
export const PROBE_LANE = -22;
export const REPLY_LANE = 22;

export const TAG_STYLE: React.CSSProperties = {
  fontSize: FONT_SIZES.code,
  textTransform: "none",
  padding: `${SPACING.xs}px ${SPACING.md}px`,
  backgroundColor: BASE_COLORS.background,
};

/** Centred pill tag (Badge) at a canvas position. */
export const Tag: React.FC<{
  x: number;
  y: number;
  label: string;
  state: "secondary" | "primary" | "warning" | "neutral" | "success" | "error";
  icon?: React.ReactNode;
  opacity: number;
  /** Target id in the scene emphasis track. */
  target?: string;
  style?: React.CSSProperties;
}> = ({ x, y, label, state, icon, opacity, target, style }) => {
  if (opacity <= 0) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: x - 200,
        width: 400,
        top: y - 22,
        display: "flex",
        justifyContent: "center",
        opacity,
        zIndex: 20,
        // Static label: the layout audit keeps lines at least 8 px away from it.
        ["--flow-label" as string]: "1",
      }}
    >
      <Badge label={label} state={state} variant="outline" icon={icon} emphasisTarget={target} style={{ ...TAG_STYLE, ...style }} />
    </div>
  );
};
