import React from "react";
import { EmphasisProvider } from "../../components";
import { TRACK_05 } from "./emphasis";
import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ANIMATION_DURATIONS,
  BASE_COLORS,
  EASING_PRESETS,
  FONT_SIZES,
  SEMANTIC_COLORS,
  SPACING,
  SPRING_PRESETS,
  getLinearProgress,
  getSpringProgress,
  ROLE_ON,
} from "../../theme";
import { Label, StatusChip } from "../../components";
import {
  Anchor,
  APIIcon,
  BACKGROUND_STRENGTH,
  BACKGROUND_STROKE,
  ClientNode,
  ConnectionGeometry,
  DetectionTimeline,
  FanLane,
  FlowConnection,
  GhostNode,
  LabeledPacket,
  NodeBox,
  POOL_CAP_INSET,
  POOL_LANE_GAP,
  POOL_REQUEST_STROKE,
  PoolBracket,
  ServerNode,
  clamp01,
  connectionGeometry,
  fanLaneGeometry,
  mix,
  mixBox,
  mixColor,
  stopFraction,
} from "../../components/diagrams";
import { LEAD_IN_FRAMES, CUE_LEAD_FRAMES, SCENES, cueVisualStart } from "./cues";
import { WORD } from "./scene05Words";
import { Scene04RequestFlow, SCENE_04_FRAMES } from "./Scene04RequestFlow";
import {
  BALANCER_BOX,
  BROWSER_BOX,
  CrossIcon,
  DRAW_FRAMES,
  PACKET_EASING,
  POOL_BOXES,
  POOL_BRACKET,
  RETRACT_FRAMES,
  Tag,
  WarningIcon,
  fade,
  placeBox,
} from "./shared";

/* -------------------------------------------------------------------------- */
/* Timing: cue starts from cues.ts, in-sentence landings from scene05Words.ts  */
/* -------------------------------------------------------------------------- */

const SCENE = SCENES["05"];
export const SCENE_05_FRAMES = SCENE.sequenceFrames;
export const SCENE_05_AUDIO_SRC = "episodes/001-load-balancer/voice/05_tradeoffs.wav";

const T_A1 = cueVisualStart("05", "05A-1");
const T_A2 = cueVisualStart("05", "05A-2");
const T_A3 = cueVisualStart("05", "05A-3");
const T_B1 = cueVisualStart("05", "05B-1");
const T_B2 = cueVisualStart("05", "05B-2");
const T_B5 = cueVisualStart("05", "05B-5");
const T_C1 = cueVisualStart("05", "05C-1");
const T_C2 = cueVisualStart("05", "05C-2");
const cueB2 = SCENE.cues.find((c) => c.id === "05B-2");
if (!cueB2) {
  throw new Error("Cue 05B-2 missing");
}
/** The layout morph to M2 starts at the end of "...becomes unreachable." (before the next sentence). */
const T_MORPH = cueB2.audioEndFrame + LEAD_IN_FRAMES - CUE_LEAD_FRAMES;

/* Durations (named offsets, not cue times) */
const TRAVEL = ANIMATION_DURATIONS.packetTravelNormal;
const LEG = ANIMATION_DURATIONS.slide - 2;
const HOLD_FROZEN = ANIMATION_DURATIONS.staggerDelay;
const STAGGER = ANIMATION_DURATIONS.staggerDelay;
const GLIDE_DELAY = RETRACT_FRAMES;
const LABEL_SWAP = ANIMATION_DURATIONS.normal;

/* 05A: both rows, one failure each */
const PX_PER_FRAME = 8; // timeline scale: the same for both rows, so the gaps compare
const A_FAIL = T_A2;
const A_PROBE = A_FAIL + ANIMATION_DURATIONS.staggerDelay;
const A_LAND = A_PROBE + TRAVEL;
const A_MARKED = WORD.early;
const P_FAIL = T_A3;
const P_REQ = WORD.errors - 2 * LEG; // real request lands on App-2 as "errors" is spoken
const P_ERR = WORD.see - 2 * LEG; // the error reaches the Browser on "see"
const P_MARKED = WORD.failure;

/* 05B */
const B_ERROR = WORD.fail;
const B_PACKET = T_B2;
const M2_SHARED_IN = WORD.so;
const M2_LBB_IN = WORD.systems;
const LBA_FAIL = WORD.balancers;
const FAILOVER_START = LBA_FAIL + ANIMATION_DURATIONS.fast;
/** The failover (Shared address -> LB-B) finishes as "That adds cost and complexity." starts. */
const FAILOVER_FRAMES = T_B5 - FAILOVER_START;
const FAILOVER_PACKET = FAILOVER_START + ANIMATION_DURATIONS.slide;
const BADGE_COST = WORD.cost;

/* 05C */
const C_REQ = T_C2;
const C_LAND = C_REQ + 2 * LEG;
const C_ERR = C_LAND + ANIMATION_DURATIONS.fast;

/* -------------------------------------------------------------------------- */
/* Layout                                                                      */
/* -------------------------------------------------------------------------- */

const H = POOL_LANE_GAP / 2;
const box = (cx: number, cy: number, w: number, h: number): NodeBox => ({ cx, cy, w, h });

/** 05A: two stacked rows sharing one mini diagram. */
const ROW_CY = [330, 710] as const;
const MINI_W = 200;
const MINI_H = 120;
const ROW_BROWSER = (r: number) => box(360, ROW_CY[r], MINI_W, MINI_H);
const ROW_LB = (r: number) => box(960, ROW_CY[r], MINI_W, MINI_H);
const ROW_APP = (r: number) => box(1560, ROW_CY[r], MINI_W, MINI_H);
const STRIP_DY = 150;
const STRIP_LEFT = 360;
const STRIP_RIGHT = 1700;

/** 05B: M2 (shared address + two balancers + pool bracket). */
const SHARED_BOX = box(600, 540, 200, 120);
const LBA_BOX = box(980, 400, 220, 140);
const LBB_BOX = box(980, 680, 220, 140);
const BRACKET_BOX = box(
  (POOL_BRACKET.left + POOL_BRACKET.right) / 2,
  (POOL_BRACKET.top + POOL_BRACKET.bottom) / 2,
  POOL_BRACKET.right - POOL_BRACKET.left,
  POOL_BRACKET.bottom - POOL_BRACKET.top
);
const M2_TARGETS = [LBA_BOX, LBB_BOX] as const;
/** 05C: one backend plus an empty dashed slot. */
const M3_TARGETS = [POOL_BOXES[0]] as const;
const SLOT_BOX = POOL_BOXES[1];
const M3_BRACKET = { ...POOL_BRACKET, bottom: SLOT_BOX.cy + SLOT_BOX.h / 2 + SPACING.xl };

/* -------------------------------------------------------------------------- */
/* Lane helpers                                                                */
/* -------------------------------------------------------------------------- */

const requestAnchors = (a: NodeBox, b: NodeBox, aSide: "right" | "left" = "right", bSide: "left" | "right" = "left") => ({
  from: { box: a, side: aSide, offset: -H } as Anchor,
  to: { box: b, side: bSide, offset: -H } as Anchor,
});
const responseAnchors = (a: NodeBox, b: NodeBox, aSide: "right" | "left" = "right", bSide: "left" | "right" = "left") => ({
  from: { box: b, side: bSide, offset: H } as Anchor,
  to: { box: a, side: aSide, offset: H } as Anchor,
});
const straight = (anchors: { from: Anchor; to: Anchor }): ConnectionGeometry =>
  connectionGeometry(anchors.from, anchors.to);

/** Straight pair between two nodes level with each other (request upper, response lower). */
const Pair: React.FC<{
  a: NodeBox;
  b: NodeBox;
  group: string;
  strength?: number;
  appear?: { start: number; duration: number };
  disappear?: { start: number; duration: number };
  ghost?: number;
  dim?: number;
  capStart?: number;
  capEnd?: number;
  responseColor?: string;
  bToA?: boolean;
  bOffsetY?: number;
}> = ({ a, b, group, strength = 1, appear, disappear, ghost = 0, dim = 0, capStart = 0, capEnd = 0, responseColor, bOffsetY = 0 }) => {
  const req = requestAnchors(a, b);
  const res = responseAnchors(a, b);
  req.to = { ...req.to, offset: -H + bOffsetY };
  res.from = { ...res.from, offset: H + bOffsetY };
  const width = (full: number) => mix(BACKGROUND_STROKE, full, clamp01((strength - BACKGROUND_STRENGTH) / (1 - BACKGROUND_STRENGTH)));
  return (
    <>
      <FlowConnection
        {...req}
        group={group}
        opacity={strength}
        strokeWidth={width(POOL_REQUEST_STROKE)}
        appear={appear}
        disappear={disappear}
        ghost={ghost}
        dim={dim}
        capStart={capStart}
        capEnd={capEnd}
        capInset={POOL_CAP_INSET}
      />
      <FlowConnection
        {...res}
        kind="response"
        color={responseColor}
        group={group}
        opacity={strength}
        strokeWidth={width(2)}
        appear={appear ? { ...appear, start: appear.start + STAGGER } : undefined}
        disappear={disappear}
        ghost={ghost}
        dim={dim}
      />
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Packets (static geometry: boxes are settled when packets travel)            */
/* -------------------------------------------------------------------------- */

interface PacketPlan {
  id: string;
  geo: ConnectionGeometry;
  start: number;
  travel: number;
  hold?: number;
  label?: string;
  color: string;
  size: number;
  inset: number;
  stopInset?: number;
}

const ERROR_LABEL = "Error";
const ERROR_INSET = 46;
const PLAIN_INSET = 16;
const CAP_CLEARANCE_POOL = POOL_CAP_INSET + 16 + 14 + 2;
const m1ReqGeo = straight(requestAnchors(BROWSER_BOX, BALANCER_BOX));
const m1ResGeo = straight(responseAnchors(BROWSER_BOX, BALANCER_BOX));
const m2BrowserReq = straight(requestAnchors(BROWSER_BOX, SHARED_BOX));
const m2ToB = fanLaneGeometry(SHARED_BOX, M2_TARGETS, 1, "request");
const bracketLane = (lb: NodeBox, role: "request" | "response") => {
  const off = lb.cy - BRACKET_BOX.cy;
  const from: Anchor = { box: lb, side: "right", offset: role === "request" ? -H : H };
  const to: Anchor = { box: BRACKET_BOX, side: "left", offset: off + (role === "request" ? -H : H) };
  return role === "request" ? { from, to } : { from: to, to: from };
};
const m2BToBracket = straight(bracketLane(LBB_BOX, "request"));
const c1Req2 = fanLaneGeometry(BALANCER_BOX, M3_TARGETS, 0, "request");
const c1Res2 = fanLaneGeometry(BALANCER_BOX, M3_TARGETS, 0, "response");

const rowReq = (r: number, which: "browser" | "app") =>
  which === "browser" ? straight(requestAnchors(ROW_BROWSER(r), ROW_LB(r))) : straight(requestAnchors(ROW_LB(r), ROW_APP(r)));
const rowRes = (r: number, which: "browser" | "app") =>
  which === "browser" ? straight(responseAnchors(ROW_BROWSER(r), ROW_LB(r))) : straight(responseAnchors(ROW_LB(r), ROW_APP(r)));

const PACKETS: PacketPlan[] = [
  // 05A active row: a probe on the request lane, no reply
  {
    id: "probe",
    geo: rowReq(0, "app"),
    start: A_PROBE,
    travel: TRAVEL,
    color: SEMANTIC_COLORS.packet.secondary,
    size: 9,
    inset: PLAIN_INSET,
    stopInset: CAP_CLEARANCE_POOL,
  },
  // 05A passive row: ONE real request, then ONE error coming back
  { id: "p-req1", geo: rowReq(1, "browser"), start: P_REQ, travel: LEG, color: SEMANTIC_COLORS.packet.default, size: 12, inset: PLAIN_INSET },
  { id: "p-req2", geo: rowReq(1, "app"), start: P_REQ + LEG, travel: LEG, color: SEMANTIC_COLORS.packet.default, size: 12, inset: PLAIN_INSET },
  {
    id: "p-err1",
    geo: rowRes(1, "app"),
    start: P_ERR,
    travel: LEG,
    label: ERROR_LABEL,
    color: SEMANTIC_COLORS.packet.error,
    size: 12,
    inset: ERROR_INSET,
  },
  {
    id: "p-err2",
    geo: rowRes(1, "browser"),
    start: P_ERR + LEG,
    travel: LEG,
    label: ERROR_LABEL,
    color: SEMANTIC_COLORS.packet.error,
    size: 12,
    inset: ERROR_INSET,
  },
  // 05B-2: the request from the Browser stops at the (down) balancer's X cap
  {
    id: "b-stop",
    geo: m1ReqGeo,
    start: B_PACKET,
    travel: TRAVEL,
    hold: ANIMATION_DURATIONS.fast,
    color: SEMANTIC_COLORS.packet.error,
    size: 14,
    inset: PLAIN_INSET,
    stopInset: CAP_CLEARANCE_POOL,
  },
  // 05B-4: traffic resumes through LB-B
  { id: "f-1", geo: m2BrowserReq, start: FAILOVER_PACKET, travel: LEG, color: SEMANTIC_COLORS.packet.default, size: 14, inset: PLAIN_INSET },
  { id: "f-2", geo: m2ToB, start: FAILOVER_PACKET + LEG, travel: TRAVEL, color: SEMANTIC_COLORS.packet.default, size: 14, inset: PLAIN_INSET },
  { id: "f-3", geo: m2BToBracket, start: FAILOVER_PACKET + LEG + TRAVEL, travel: TRAVEL, color: SEMANTIC_COLORS.packet.default, size: 14, inset: PLAIN_INSET },
  // 05C-2: the request stops at App-1 (X cap); the error goes back to the Browser
  { id: "c-req1", geo: m1ReqGeo, start: C_REQ, travel: LEG, color: SEMANTIC_COLORS.packet.default, size: 14, inset: PLAIN_INSET },
  {
    id: "c-req2",
    geo: c1Req2,
    start: C_REQ + LEG,
    travel: LEG,
    hold: ANIMATION_DURATIONS.fast,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    inset: PLAIN_INSET,
    stopInset: CAP_CLEARANCE_POOL,
  },
  {
    id: "c-err1",
    geo: c1Res2,
    start: C_ERR,
    travel: LEG,
    label: ERROR_LABEL,
    color: SEMANTIC_COLORS.packet.error,
    size: 12,
    inset: ERROR_INSET,
  },
  {
    id: "c-err2",
    geo: m1ResGeo,
    start: C_ERR + LEG,
    travel: LEG,
    label: ERROR_LABEL,
    color: SEMANTIC_COLORS.packet.error,
    size: 12,
    inset: ERROR_INSET,
  },
];

/* -------------------------------------------------------------------------- */
/* Small local pieces                                                          */
/* -------------------------------------------------------------------------- */

const nodeStyle = (b: NodeBox): React.CSSProperties => ({
  height: b.h,
  justifyContent: "center",
  alignItems: "center",
});

const ErrorMark: React.FC<{ b: NodeBox; opacity: number }> = ({ b, opacity }) =>
  opacity <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: b.cx + b.w / 2 - SPACING.xxl + SPACING.xs,
        top: b.cy - b.h / 2 + SPACING.sm,
        opacity,
        zIndex: 15,
      }}
    >
      <CrossIcon color={BASE_COLORS.error} />
    </div>
  );

const failTag = (label: string, x: number, y: number, opacity: number, icon: React.ReactNode, state: "error" | "warning" | "neutral" = "error") => (
  <Tag x={x} y={y} label={label} state={state} icon={icon} opacity={opacity} />
);

/* -------------------------------------------------------------------------- */
/* Scene                                                                       */
/* -------------------------------------------------------------------------- */

const Scene05TradeOffsInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ---- hand-off from Scene 04: hold its last frame, then dissolve it before 05A-1 ---- */
  const frozenOpacity = 1 - fade(frame, HOLD_FROZEN, T_A1 - 2 * HOLD_FROZEN + 1);

  /* ---- 05A ---- */
  const rowsIn = fade(frame, T_A1 - HOLD_FROZEN, ANIMATION_DURATIONS.normal);
  const rowsOut = 1 - fade(frame, T_B1 - ANIMATION_DURATIONS.normal, ANIMATION_DURATIONS.normal);
  const rowsOpacity = rowsIn * rowsOut;
  const rowLaneAppear = { start: T_A1 + ANIMATION_DURATIONS.fast, duration: DRAW_FRAMES };
  const rowStrength = (r: number): number =>
    r === 0
      ? mix(BACKGROUND_STRENGTH, 1, fade(frame, T_A2) * (1 - fade(frame, T_A3)))
      : mix(BACKGROUND_STRENGTH, 1, fade(frame, T_A3));
  const aFailed = frame >= A_FAIL;
  const pFailed = frame >= P_FAIL;
  const timelineX = (fail: number, now: number, marked: number) => STRIP_LEFT + (Math.min(now, marked) - fail) * PX_PER_FRAME;
  const springIn = (start: number) => clamp01(getSpringProgress({ frame, fps, startFrame: start, config: SPRING_PRESETS.snappy }));
  const aCap = springIn(A_LAND);
  const errorMix = fade(frame, P_ERR - ANIMATION_DURATIONS.fast, ANIMATION_DURATIONS.fast);

  /* ---- 05B / 05C: node motion ---- */
  const bIn = fade(frame, T_B1, ANIMATION_DURATIONS.normal);
  const morph = getSpringProgress({ frame, fps, startFrame: T_MORPH + GLIDE_DELAY, config: SPRING_PRESETS.smooth });
  const back = getSpringProgress({ frame, fps, startFrame: T_C1 + 2 * GLIDE_DELAY, config: SPRING_PRESETS.smooth });
  const lbBox = mixBox(mixBox(BALANCER_BOX, LBA_BOX, clamp01(morph)), BALANCER_BOX, clamp01(back));
  const lbLabel =
    frame >= T_C1 + 2 * GLIDE_DELAY + LABEL_SWAP
      ? "Load balancer"
      : frame >= T_MORPH + GLIDE_DELAY + LABEL_SWAP
        ? "LB-A (active)"
        : "Load balancer";
  const err1 = fade(frame, B_ERROR) * (1 - fade(frame, T_MORPH + GLIDE_DELAY, ANIMATION_DURATIONS.normal));
  const err2 = fade(frame, LBA_FAIL) * (1 - fade(frame, T_C1 + 2 * GLIDE_DELAY, ANIMATION_DURATIONS.normal));
  const lbErr = Math.max(err1, err2);
  const failover = getLinearProgress({
    frame,
    startFrame: FAILOVER_START,
    durationInFrames: FAILOVER_FRAMES,
    easing: EASING_PRESETS.easeInOutCubic,
  });

  const m1Strength = 1 - fade(frame, WORD.behind, ANIMATION_DURATIONS.normal) * (1 - BACKGROUND_STRENGTH);
  const poolOpacity = bIn * (1 - 0); // apps 1 stays through the scene
  const appsOutOpacity = 1 - fade(frame, T_C1 + RETRACT_FRAMES, ANIMATION_DURATIONS.normal);
  const sharedIn = springIn(M2_SHARED_IN);
  const lbbIn = springIn(M2_LBB_IN);
  const m2Out = 1 - fade(frame, T_C1 + RETRACT_FRAMES, ANIMATION_DURATIONS.normal);
  const m2Appear = (offset: number) => ({ start: T_MORPH + GLIDE_DELAY + offset, duration: DRAW_FRAMES });
  const m2Gone = { start: T_C1, duration: RETRACT_FRAMES };
  const lbaCap = springIn(LBA_FAIL);
  const app1Fail = springIn(C_LAND);
  const slotIn = fade(frame, T_C1 + 2 * GLIDE_DELAY, ANIMATION_DURATIONS.normal);
  const m3BracketStart = T_C1 + RETRACT_FRAMES;
  const oldBracketOpacity = 1 - fade(frame, T_C1 + RETRACT_FRAMES, ANIMATION_DURATIONS.normal);
  const m3Lanes = { start: T_C1 + 2 * GLIDE_DELAY + LABEL_SWAP, duration: DRAW_FRAMES };
  const b2Cap = springIn(B_PACKET + TRAVEL);

  const activePackets = PACKETS.filter((p) => frame >= p.start && frame <= p.start + p.travel + (p.hold ?? 0));

  const showBalancerNode = frame >= T_B1;

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* Voice-over: starts at scene-local frame LEAD_IN_FRAMES. Added once, here only. */}
      <Sequence from={LEAD_IN_FRAMES} durationInFrames={SCENE.audioFrames} layout="none" name="Voice 05_tradeoffs">
        <Html5Audio src={staticFile(SCENE_05_AUDIO_SRC)} />
      </Sequence>

      {/* ---------------- Scene 04's last frame (continuity), dissolved before 05A-1 ---------------- */}
      {frozenOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: frozenOpacity }}>
          {/* Negative offset: this scene's frame 0 is Scene 04's last frame (Freeze would clamp to this composition's length) */}
          <Sequence from={-(SCENE_04_FRAMES - 1)} layout="none" name="Scene 04 last frame">
            <Scene04RequestFlow />
          </Sequence>
        </div>
      )}

      {/* ================= 05A: two stacked rows sharing one mini diagram ================= */}
      {rowsOpacity > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: rowsOpacity }}>
          {/* LINE LAYER */}
          {[0, 1].map((r) => (
            <React.Fragment key={`row-lanes-${r}`}>
              <Pair a={ROW_BROWSER(r)} b={ROW_LB(r)} group={`row${r}-browser`} strength={rowStrength(r)} appear={rowLaneAppear} responseColor={r === 1 ? mixColor(BASE_COLORS.success, BASE_COLORS.error, errorMix) : undefined} />
              <Pair
                a={ROW_LB(r)}
                b={ROW_APP(r)}
                group={`row${r}-app`}
                strength={rowStrength(r)}
                appear={{ ...rowLaneAppear, start: rowLaneAppear.start + STAGGER }}
                capEnd={r === 0 ? aCap : 0}
                responseColor={r === 1 ? mixColor(BASE_COLORS.success, BASE_COLORS.error, errorMix) : undefined}
              />
            </React.Fragment>
          ))}

          {/* NODE LAYER */}
          {[0, 1].map((r) => (
            <React.Fragment key={`row-nodes-${r}`}>
              <div style={{ ...placeBox(ROW_BROWSER(r)), opacity: r === 0 ? mix(1, BACKGROUND_STRENGTH * 2.2, 1) : 1 }}>
                <ClientNode label="Browser" tag="" width={MINI_W} style={nodeStyle(ROW_BROWSER(r))} />
              </div>
              <div style={placeBox(ROW_LB(r))}>
                <GhostNode label="Load balancer" fill={1} width={MINI_W} height={MINI_H} />
              </div>
              <div style={placeBox(ROW_APP(r))}>
                <ServerNode
                  emphasisTarget={r === 0 ? "row-active" : "row-passive"}
                  label="App-2"
                  tag=""
                  state={(r === 0 ? aFailed : pFailed) ? "error" : "default"}
                  width={MINI_W}
                  style={nodeStyle(ROW_APP(r))}
                />
              </div>
              <ErrorMark b={ROW_APP(r)} opacity={(r === 0 ? aFailed : pFailed) ? 1 : 0} />
            </React.Fragment>
          ))}

          {/* BADGE / LABEL LAYER */}
          <div
            style={{
              position: "absolute",
              left: 0,
              width: 1920,
              top: SPACING.xxxl,
              textAlign: "center",
              opacity: fade(frame, T_A1),
              zIndex: 20,
              ["--flow-label" as string]: "1",
            }}
          >
            <Label size="heading" color={BASE_COLORS.text} weight="semiBold">
              Detection takes time
            </Label>
          </div>
          {[0, 1].map((r) => (
            <div
              key={`row-label-${r}`}
              style={{
                position: "absolute",
                left: SPACING.huge + SPACING.xl,
                top: ROW_CY[r] - MINI_H / 2 - SPACING.xxxl,
                opacity: fade(frame, T_A1 + ANIMATION_DURATIONS.fast),
                zIndex: 20,
                ["--flow-label" as string]: "1",
              }}
            >
              <Label size="body" color={BASE_COLORS.text} weight="semiBold">
                {r === 0 ? "Active: probe finds it" : "Passive: a user finds it first"}
              </Label>
            </div>
          ))}
          <DetectionTimeline
            left={STRIP_LEFT}
            right={STRIP_RIGHT}
            y={ROW_CY[0] + STRIP_DY}
            startX={STRIP_LEFT}
            endX={timelineX(A_FAIL, frame, A_MARKED)}
            failShown={fade(frame, A_FAIL)}
            doneShown={fade(frame, A_MARKED)}
            bracketShown={fade(frame, A_FAIL)}
            label="Detection delay"
            opacity={fade(frame, T_A1)}
          />
          <DetectionTimeline
            left={STRIP_LEFT}
            right={STRIP_RIGHT}
            y={ROW_CY[1] + STRIP_DY}
            startX={STRIP_LEFT}
            endX={timelineX(P_FAIL, frame, P_MARKED)}
            failShown={fade(frame, P_FAIL)}
            doneShown={fade(frame, P_MARKED)}
            bracketShown={fade(frame, P_FAIL)}
            label="Detection delay"
            opacity={fade(frame, T_A1)}
          />
          <Tag
            x={ROW_APP(0).cx}
            y={ROW_CY[0] - MINI_H / 2 - SPACING.xl}
            label="Marked failed"
            state="error"
            icon={<CrossIcon color={BASE_COLORS.error} />}
            opacity={fade(frame, A_MARKED)}
          />
          <Tag
            x={ROW_APP(1).cx}
            y={ROW_CY[1] - MINI_H / 2 - SPACING.xl}
            label="Marked failed"
            state="error"
            icon={<CrossIcon color={BASE_COLORS.error} />}
            opacity={fade(frame, P_MARKED)}
          />
        </div>
      )}

      {/* ================= 05B / 05C: M1 -> M2 -> M3 ================= */}
      {frame >= T_B1 && (
        <>
          {/* ---------- LINE LAYER ---------- */}
          {/* M1: single balancer. Browser lanes, then 3 request/response pairs to the pool */}
          <Pair
            a={BROWSER_BOX}
            b={BALANCER_BOX}
            group="m1-browser"
            appear={{ start: T_B1 + ANIMATION_DURATIONS.normal, duration: DRAW_FRAMES }}
            disappear={{ start: T_MORPH, duration: RETRACT_FRAMES }}
            capEnd={b2Cap}
          />
          {[0, 1, 2].map((i) => (
            <React.Fragment key={`m1-pool-${i}`}>
              <FanLane
                index={i}
                role="request"
                source={BALANCER_BOX}
                targets={POOL_BOXES}
                opacity={m1Strength}
                strokeWidth={mix(BACKGROUND_STROKE, POOL_REQUEST_STROKE, clamp01((m1Strength - BACKGROUND_STRENGTH) / (1 - BACKGROUND_STRENGTH)))}
                appear={{ start: T_B1 + ANIMATION_DURATIONS.normal + STAGGER * (i + 1), duration: DRAW_FRAMES }}
                disappear={{ start: T_MORPH, duration: RETRACT_FRAMES }}
              />
              <FanLane
                index={i}
                role="response"
                source={BALANCER_BOX}
                targets={POOL_BOXES}
                opacity={m1Strength}
                strokeWidth={mix(BACKGROUND_STROKE, 2, clamp01((m1Strength - BACKGROUND_STRENGTH) / (1 - BACKGROUND_STRENGTH)))}
                appear={{ start: T_B1 + ANIMATION_DURATIONS.normal + STAGGER * (i + 2), duration: DRAW_FRAMES }}
                disappear={{ start: T_MORPH, duration: RETRACT_FRAMES }}
              />
            </React.Fragment>
          ))}

          {/* M2: Browser -> Shared address -> LB-A (solid) / LB-B (standby, then active); each balancer -> pool group */}
          <Pair a={BROWSER_BOX} b={SHARED_BOX} group="m2-browser" appear={m2Appear(ANIMATION_DURATIONS.slide + ANIMATION_DURATIONS.fast)} disappear={m2Gone} />
          {(["request", "response"] as const).map((role) => (
            <React.Fragment key={`m2-shared-${role}`}>
              <FanLane
                index={0}
                role={role}
                source={SHARED_BOX}
                targets={M2_TARGETS}
                group="m2-shared-a"
                dim={failover}
                appear={m2Appear(ANIMATION_DURATIONS.slide * 2 + (role === "response" ? STAGGER : 0))}
                disappear={m2Gone}
              />
              <FanLane
                index={1}
                role={role}
                source={SHARED_BOX}
                targets={M2_TARGETS}
                group="m2-shared-b"
                ghost={1 - failover}
                appear={m2Appear(ANIMATION_DURATIONS.slide * 2 + ANIMATION_DURATIONS.fast + (role === "response" ? STAGGER : 0))}
                disappear={m2Gone}
              />
            </React.Fragment>
          ))}
          <FlowConnection
            {...bracketLane(LBA_BOX, "request")}
            group="m2-a-pool"
            strokeWidth={POOL_REQUEST_STROKE}
            dim={failover}
            capStart={lbaCap}
            capInset={POOL_CAP_INSET}
            appear={m2Appear(ANIMATION_DURATIONS.slide * 2)}
            disappear={m2Gone}
          />
          <FlowConnection
            {...bracketLane(LBA_BOX, "response")}
            kind="response"
            group="m2-a-pool"
            strokeWidth={2}
            dim={failover}
            appear={m2Appear(ANIMATION_DURATIONS.slide * 2 + STAGGER)}
            disappear={m2Gone}
          />
          <FlowConnection
            {...bracketLane(LBB_BOX, "request")}
            group="m2-b-pool"
            strokeWidth={POOL_REQUEST_STROKE}
            ghost={1 - failover}
            appear={m2Appear(ANIMATION_DURATIONS.slide * 2 + ANIMATION_DURATIONS.fast)}
            disappear={m2Gone}
          />
          <FlowConnection
            {...bracketLane(LBB_BOX, "response")}
            kind="response"
            group="m2-b-pool"
            strokeWidth={2}
            ghost={1 - failover}
            appear={m2Appear(ANIMATION_DURATIONS.slide * 2 + ANIMATION_DURATIONS.fast + STAGGER)}
            disappear={m2Gone}
          />

          {/* M3: Browser -> balancer -> App-1 only */}
          <Pair a={BROWSER_BOX} b={BALANCER_BOX} group="m3-browser" appear={m3Lanes} />
          <FanLane index={0} role="request" source={BALANCER_BOX} targets={M3_TARGETS} group="m3-app" appear={{ ...m3Lanes, start: m3Lanes.start + STAGGER }} capEnd={app1Fail} capInset={POOL_CAP_INSET} />
          <FanLane index={0} role="response" source={BALANCER_BOX} targets={M3_TARGETS} group="m3-app" appear={{ ...m3Lanes, start: m3Lanes.start + 2 * STAGGER }} color={mixColor(BASE_COLORS.success, BASE_COLORS.error, fade(frame, C_ERR - ANIMATION_DURATIONS.fast, ANIMATION_DURATIONS.fast))} />

          {/* ---------- NODE LAYER ---------- */}
          <div style={{ ...placeBox(BROWSER_BOX), opacity: bIn }}>
            <ClientNode label="Browser" tag="" width={BROWSER_BOX.w} style={nodeStyle(BROWSER_BOX)} />
          </div>

          {/* The pool (apps + chips + bracket): stays through M1 and M2; shrinks to one backend in M3 */}
          <div style={{ position: "absolute", inset: 0, opacity: poolOpacity * oldBracketOpacity }}>
            <PoolBracket {...POOL_BRACKET} label="Backend pool" startFrame={T_B1} durationInFrames={ANIMATION_DURATIONS.slide + ANIMATION_DURATIONS.fast} anchorLeft />
          </div>
          {POOL_BOXES.map((b, i) => (
            <div key={`app-${i}`} style={{ ...placeBox(b), opacity: poolOpacity * (i === 0 ? 1 : appsOutOpacity) }}>
              <ServerNode
                emphasisTarget={`app-${i + 1}`}
                label={`App-${i + 1}`}
                tag=""
                state={i === 0 && app1Fail > 0.5 ? "error" : "default"}
                width={b.w}
                style={nodeStyle(b)}
              />
            </div>
          ))}
          {POOL_BOXES.map((b, i) => (
            <div
              key={`chip-${i}`}
              style={{
                position: "absolute",
                left: b.cx - 100,
                width: 200,
                top: b.cy + b.h / 2 - 54,
                display: "flex",
                justifyContent: "center",
                zIndex: 20,
                opacity: poolOpacity * (1 - fade(frame, T_C1)),
              }}
            >
              <StatusChip status="healthy" />
            </div>
          ))}
          <ErrorMark b={POOL_BOXES[0]} opacity={app1Fail} />

          {/* 05C: new bracket + the empty dashed slot */}
          <PoolBracket {...M3_BRACKET} emphasisTarget="pool" label="Backend pool" startFrame={m3BracketStart} durationInFrames={ANIMATION_DURATIONS.slide} />
          {frame >= T_C1 && (
            <div style={{ ...placeBox(SLOT_BOX), opacity: slotIn }}>
              <GhostNode label="" icon={<span />} width={SLOT_BOX.w} height={SLOT_BOX.h} />
            </div>
          )}

          {/* Shared address, LB-B (standby -> active) */}
          {sharedIn > 0 && m2Out > 0 && (
            <div style={{ ...placeBox(SHARED_BOX), opacity: Math.min(1, sharedIn) * m2Out, transform: `scale(${0.9 + 0.1 * Math.min(1, sharedIn)})` }}>
              <GhostNode label="Shared address" fill={1} icon={<APIIcon size={36} color={ROLE_ON.loadBalancer} />} width={SHARED_BOX.w} height={SHARED_BOX.h} />
            </div>
          )}
          {lbbIn > 0 && m2Out > 0 && (
            <div style={{ ...placeBox(LBB_BOX), opacity: Math.min(1, lbbIn) * m2Out, transform: `scale(${0.9 + 0.1 * Math.min(1, lbbIn)})` }}>
              <GhostNode emphasisTarget="lbb" label="LB-B (standby)" fill={failover} width={LBB_BOX.w} height={LBB_BOX.h} />
            </div>
          )}

          {/* The balancer: single (M1) -> LB-A (M2) -> single again (M3). Same node throughout. */}
          {showBalancerNode && (
            <div style={{ ...placeBox(lbBox), opacity: bIn }}>
              <GhostNode
                emphasisTarget="lb"
                label={lbLabel}
                fill={1}
                failed={lbErr}
                width={lbBox.w}
                height={lbBox.h}
              />
            </div>
          )}
          <ErrorMark b={lbBox} opacity={lbErr > 0.5 ? 1 : 0} />

          {/* ---------- PACKET LAYER ---------- */}
        </>
      )}
      {activePackets.map((p) => (
        <LabeledPacket
          key={p.id}
          path={p.geo.pathD}
          startFraction={p.inset / p.geo.length}
          endFraction={stopFraction(p.geo, p.stopInset ?? p.inset)}
          easing={PACKET_EASING}
          startFrame={p.start}
          durationInFrames={p.travel}
          holdFrames={p.hold ?? 0}
          label={p.label}
          color={p.color}
          size={p.size}
        />
      ))}

      {/* ---------- BADGE / LABEL LAYER ---------- */}
      {failTag(
        "Balancer down",
        BALANCER_BOX.cx,
        BALANCER_BOX.cy + BALANCER_BOX.h / 2 + SPACING.xxl,
        fade(frame, B_ERROR) * (1 - fade(frame, T_MORPH)),
        <CrossIcon color={BASE_COLORS.error} />
      )}
      {failTag(
        "Servers unreachable",
        BALANCER_BOX.cx,
        BALANCER_BOX.cy + BALANCER_BOX.h / 2 + SPACING.xxl + SPACING.xxxl,
        fade(frame, WORD.everything) * (1 - fade(frame, T_MORPH)),
        <WarningIcon color={BASE_COLORS.error} />
      )}
      {failTag(
        "Cost + complexity",
        LBB_BOX.cx,
        LBB_BOX.cy + LBB_BOX.h / 2 + SPACING.xxl,
        fade(frame, BADGE_COST) * (1 - fade(frame, T_C1)),
        <WarningIcon color={BASE_COLORS.warning} />,
        "warning"
      )}
      <div
        style={{
          position: "absolute",
          left: SLOT_BOX.cx - SLOT_BOX.w / 2,
          width: SLOT_BOX.w,
          top: SLOT_BOX.cy - FONT_SIZES.label,
          textAlign: "center",
          opacity: fade(frame, WORD.nothing),
          zIndex: 20,
          ["--flow-label" as string]: "1",
        }}
      >
        <Label size="label" color={BASE_COLORS.text} weight="semiBold">
          Nothing to fail over to
        </Label>
      </div>
    </AbsoluteFill>
  );
};

/** The scene with its emphasis track (src/compositions/001-load-balancer/emphasis.ts). */
export const Scene05TradeOffs: React.FC = () => (
  <EmphasisProvider track={TRACK_05}>
    <Scene05TradeOffsInner />
  </EmphasisProvider>
);
