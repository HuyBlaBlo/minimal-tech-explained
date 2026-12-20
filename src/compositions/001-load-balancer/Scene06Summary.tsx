import React from "react";
import { EmphasisProvider } from "../../components";
import { TRACK_06 } from "./emphasis";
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
  BORDER_WIDTH,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  SEMANTIC_COLORS,
  SPACING,
  SPRING_PRESETS,
  getSpringProgress,
  ROLE_ON,
} from "../../theme";
import { Badge, InfoCard, StatusChip } from "../../components";
import {
  Anchor,
  APIIcon,
  BACKGROUND_STRENGTH,
  BACKGROUND_STROKE,
  ClientNode,
  ConnectionGeometry,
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
  mixColor,
  stopFraction,
} from "../../components/diagrams";
import { LEAD_IN_FRAMES, SCENES, cueVisualStart } from "./cues";
import { WORD } from "./scene06Words";
import { Scene05TradeOffs, SCENE_05_FRAMES } from "./Scene05TradeOffs";
import { DRAW_FRAMES, PACKET_EASING, fade, placeBox } from "./shared";

/* -------------------------------------------------------------------------- */
/* Timing: cue starts from cues.ts, in-sentence frames from scene06Words.ts    */
/* -------------------------------------------------------------------------- */

const SCENE = SCENES["06"];
export const SCENE_06_FRAMES = SCENE.sequenceFrames;
export const SCENE_06_AUDIO_SRC = "episodes/001-load-balancer/voice/06_summary.wav";

const T2 = cueVisualStart("06", "06-2");
const T3 = cueVisualStart("06", "06-3");
const T4 = cueVisualStart("06", "06-4");
const T5 = cueVisualStart("06", "06-5");

/** Slow fade of everything to the background colour; ends exactly on the last frame. */
export const FADE_OUT_FRAMES = 30;
const FADE_OUT_START = SCENE_06_FRAMES - 1 - FADE_OUT_FRAMES;

/* Hand-off from Scene 05: hold its last frame, dissolve it, then recombine in flow order */
const HOLD_FROZEN = ANIMATION_DURATIONS.staggerDelay * 2;
const DISSOLVE_FRAMES = ANIMATION_DURATIONS.normal - 1;
const ASSEMBLE = HOLD_FROZEN + DISSOLVE_FRAMES - ANIMATION_DURATIONS.staggerDelay; // first node: starts as the dissolve ends
const STEP = ANIMATION_DURATIONS.fast; // flow-order stagger between nodes
const NODE_IN = ANIMATION_DURATIONS.popIn;
const LANE_STEP = ANIMATION_DURATIONS.normal;
const ASSEMBLED = ASSEMBLE + 4 * STEP + 5 * LANE_STEP + DRAW_FRAMES;

/* Layers: one emphasised at a time, the rest stays at the background strength */
const REST_STRENGTH = 0.5;
const LEG = ANIMATION_DURATIONS.slide - 4;
const PROBE_TRAVEL = ANIMATION_DURATIONS.slide;
const CARD_SLIDE_DISTANCE = 1920 - 1180;
const CARD_DONE = ANIMATION_DURATIONS.slide + ANIMATION_DURATIONS.fast;
const DIM_FRAMES = ANIMATION_DURATIONS.slide;
const LEFT_DIMMED = 0.4;

/* -------------------------------------------------------------------------- */
/* Layout: the diagram is laid out at its rendered size (no scale transform)   */
/* so every label stays at the 22 px token. Area x 80-1100, cards x 1180-1840. */
/* -------------------------------------------------------------------------- */

const H = POOL_LANE_GAP / 2;
const box = (cx: number, cy: number, w: number, h: number): NodeBox => ({ cx, cy, w, h });
const BROWSER = box(135, 540, 110, 110);
const SHARED = box(350, 540, 160, 110);
const LBA = box(610, 480, 120, 100);
const LBB = box(610, 600, 120, 100);
const BRACKET = { left: 770, top: 285, right: 1105, bottom: 795 } as const;
const STRIP = box(BRACKET.left, (BRACKET.top + BRACKET.bottom) / 2, 2, BRACKET.bottom - BRACKET.top);
const APP_W = 200;
const APP_H = 156;
const APPS: readonly NodeBox[] = [
  box(985, 370, APP_W, APP_H),
  box(985, 540, APP_W, APP_H),
  box(985, 710, APP_W, APP_H),
];
const LB_TARGETS = [LBA, LBB] as const;
const SPINE_SHARED = ANIMATION_DURATIONS.slide * 2; // compact: nearest spine 40 px from the Shared address
const SPINE_POOL = ANIMATION_DURATIONS.slide + ANIMATION_DURATIONS.fast + 2; // 30 px inside the bracket
const CODE_CHIP = { cx: 985, cy: BRACKET.bottom + SPACING.xxxl };

const CARDS_X = 1180;
const CARD_W = 660;
const CARD_H = 170;
const CARD_GAP = SPACING.xxl - SPACING.xs;
const CARD_TOP = 540 - (3 * CARD_H + 2 * CARD_GAP) / 2;

const COMPACT_NODE: React.CSSProperties = { minWidth: 0, padding: `${SPACING.md}px ${SPACING.sm}px` };

/* -------------------------------------------------------------------------- */
/* Anchors, geometries, packets                                                */
/* -------------------------------------------------------------------------- */

const reqA = (a: NodeBox, b: NodeBox, bOffset = -H) => ({
  from: { box: a, side: "right", offset: -H } as Anchor,
  to: { box: b, side: "left", offset: bOffset } as Anchor,
});
const resA = (a: NodeBox, b: NodeBox, bOffset = H) => ({
  from: { box: b, side: "left", offset: bOffset } as Anchor,
  to: { box: a, side: "right", offset: H } as Anchor,
});
const lbStripAnchors = (lb: NodeBox, role: "request" | "response") => {
  const base = lb.cy - STRIP.cy;
  return role === "request"
    ? { from: { box: lb, side: "right", offset: -H } as Anchor, to: { box: STRIP, side: "left", offset: base - H } as Anchor }
    : { from: { box: STRIP, side: "left", offset: base + H } as Anchor, to: { box: lb, side: "right", offset: H } as Anchor };
};
const straight = (a: { from: Anchor; to: Anchor }): ConnectionGeometry => connectionGeometry(a.from, a.to);
const fanGeo = (i: number, role: "request" | "response") => fanLaneGeometry(STRIP, APPS, i, role, SPINE_POOL);

const REQUEST_LEGS = [
  { id: "r1", geo: straight(reqA(BROWSER, SHARED)), travel: LEG },
  { id: "r2", geo: fanLaneGeometry(SHARED, LB_TARGETS, 0, "request", SPINE_SHARED), travel: LEG + ANIMATION_DURATIONS.staggerDelay },
  { id: "r3", geo: straight(lbStripAnchors(LBA, "request")), travel: LEG - ANIMATION_DURATIONS.staggerDelay },
  { id: "r4", geo: fanGeo(0, "request"), travel: LEG },
] as const;
const REQUEST_TOTAL = REQUEST_LEGS.reduce((sum, l) => sum + l.travel, 0);
/** The request lands on App-1 as "...the broken ones." ends (it SKIPS App-2). */
const REQUEST_START = WORD.ones - REQUEST_TOTAL;
const REQUEST_END = WORD.ones;
const PROBE_END = T3 + 2 * PROBE_TRAVEL + ANIMATION_DURATIONS.fast;
const PLAIN_INSET = 16;
const CAP_CLEARANCE = POOL_CAP_INSET + 16 + 14 + 2;

interface PacketPlan {
  id: string;
  geo: ConnectionGeometry;
  start: number;
  travel: number;
  color: string;
  size: number;
  stopInset: number;
}

const PACKETS: PacketPlan[] = [
  ...REQUEST_LEGS.map((leg, k): PacketPlan => ({
    id: leg.id,
    geo: leg.geo,
    start: REQUEST_START + REQUEST_LEGS.slice(0, k).reduce((s, l) => s + l.travel, 0),
    travel: leg.travel,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    stopInset: PLAIN_INSET,
  })),
  // 06-3: small probe packets on the request lanes to all three; replies from App-1 / App-3 only
  ...[0, 1, 2].map((i): PacketPlan => ({
    id: `probe-${i}`,
    geo: fanGeo(i, "request"),
    start: T3,
    travel: PROBE_TRAVEL,
    color: SEMANTIC_COLORS.packet.secondary,
    size: 9,
    stopInset: i === 1 ? CAP_CLEARANCE : PLAIN_INSET,
  })),
  ...[0, 2].map((i): PacketPlan => ({
    id: `reply-${i}`,
    geo: fanGeo(i, "response"),
    start: T3 + PROBE_TRAVEL + ANIMATION_DURATIONS.fast,
    travel: PROBE_TRAVEL,
    color: SEMANTIC_COLORS.packet.success,
    size: 9,
    stopInset: PLAIN_INSET,
  })),
];

const pulse = (frame: number, from: number, to: number): number =>
  fade(frame, from) * (1 - fade(frame, to));

/* -------------------------------------------------------------------------- */
/* Small local pieces                                                          */
/* -------------------------------------------------------------------------- */

const Pair: React.FC<{
  req: { from: Anchor; to: Anchor };
  res: { from: Anchor; to: Anchor };
  group: string;
  strength: number;
  appear: { start: number; duration: number };
  ghost?: number;
}> = ({ req, res, group, strength, appear, ghost = 0 }) => {
  const width = (full: number) =>
    mix(BACKGROUND_STROKE, full, clamp01((strength - BACKGROUND_STRENGTH) / (1 - BACKGROUND_STRENGTH)));
  return (
    <>
      <FlowConnection {...req} group={group} opacity={strength} strokeWidth={width(POOL_REQUEST_STROKE)} appear={appear} ghost={ghost} />
      <FlowConnection
        {...res}
        kind="response"
        group={group}
        opacity={strength}
        strokeWidth={width(2)}
        appear={{ ...appear, start: appear.start + ANIMATION_DURATIONS.staggerDelay }}
        ghost={ghost}
      />
    </>
  );
};

const Card: React.FC<{ index: number; start: number; title: string; children?: React.ReactNode }> = ({
  index,
  start,
  title,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = clamp01(getSpringProgress({ frame, fps, startFrame: start, config: SPRING_PRESETS.snappy }));
  if (frame < start) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        left: CARDS_X,
        top: CARD_TOP + index * (CARD_H + CARD_GAP),
        width: CARD_W,
        height: CARD_H,
        transform: `translate3d(${(1 - p) * CARD_SLIDE_DISTANCE}px, 0, 0)`,
        opacity: Math.min(1, p * 2),
        zIndex: 20,
      }}
    >
      <InfoCard emphasisTarget={`card-${index + 1}`} title={title} width={CARD_W} style={{ height: CARD_H, justifyContent: "center", boxSizing: "border-box" }}>
        {children}
      </InfoCard>
    </div>
  );
};

const SubLine: React.FC<{ text: string; highlight: number }> = ({ text, highlight }) => (
  <span
    style={{
      fontFamily: FONT_FAMILIES.primary,
      fontSize: FONT_SIZES.body,
      fontWeight: highlight > 0.5 ? FONT_WEIGHTS.semiBold : FONT_WEIGHTS.regular,
      color: mixColor(BASE_COLORS.muted, BASE_COLORS.primary, highlight),
      borderLeft: `${BORDER_WIDTH.accent}px solid ${mixColor(BASE_COLORS.surface, BASE_COLORS.primary, highlight)}`,
      paddingLeft: SPACING.sm,
    }}
  >
    {text}
  </span>
);

/* -------------------------------------------------------------------------- */
/* Scene                                                                       */
/* -------------------------------------------------------------------------- */

const Scene06SummaryInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const frozenOpacity = 1 - fade(frame, HOLD_FROZEN, DISSOLVE_FRAMES);
  const contentOpacity = 1 - fade(frame, FADE_OUT_START, FADE_OUT_FRAMES);
  const nodeIn = (at: number) => fade(frame, at, NODE_IN);
  const spring = (at: number) => clamp01(getSpringProgress({ frame, fps, startFrame: at, config: SPRING_PRESETS.snappy }));

  /* assembly in flow order: Browser, Shared address, balancers, pool; then lanes in the same order */
  const tBrowser = ASSEMBLE;
  const tShared = tBrowser + STEP;
  const tLbA = tShared + STEP;
  const tLbB = tLbA + STEP;
  const tPool = tLbB + STEP;
  const tLaneBrowser = tPool + LANE_STEP;
  const tLaneShared = tLaneBrowser + LANE_STEP;
  const tLaneLb = tLaneShared + LANE_STEP;
  const tLaneFan = tLaneLb + LANE_STEP;

  /* layered emphasis */
  const layerReq = pulse(frame, REQUEST_START - ANIMATION_DURATIONS.fast, REQUEST_END + ANIMATION_DURATIONS.fast);
  const layerProbe = pulse(frame, T3 - ANIMATION_DURATIONS.fast, PROBE_END);
  const assembling = 1 - fade(frame, ASSEMBLED, ANIMATION_DURATIONS.normal);
  const strengthOf = (member: "path" | "fan" | "other"): number => {
    let s = REST_STRENGTH;
    if (member === "path") {
      s = mix(s, 1, layerReq);
      s = mix(s, BACKGROUND_STRENGTH, layerProbe);
    } else if (member === "fan") {
      s = mix(s, 1, layerProbe);
      s = mix(s, BACKGROUND_STRENGTH, layerReq);
    } else {
      s = mix(s, BACKGROUND_STRENGTH, Math.max(layerReq, layerProbe));
    }
    return mix(s, 1, assembling);
  };

  /* dim the diagram once all three cards are in; the pool and the chip stay readable */
  const dim = fade(frame, T4 + CARD_DONE, DIM_FRAMES);
  const leftOpacity = mix(1, LEFT_DIMMED, dim);
  const lbbHighlight = pulse(frame, WORD.backup, T5);
  const lbbOpacity = Math.max(leftOpacity, lbbHighlight);
  const chipHighlight = fade(frame, WORD.slash);

  const capPop = spring(tPool + LANE_STEP);
  const activePackets = PACKETS.filter((p) => frame >= p.start && frame <= p.start + p.travel);

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* Voice-over: starts at scene-local frame LEAD_IN_FRAMES. Added once, here only. */}
      <Sequence from={LEAD_IN_FRAMES} durationInFrames={SCENE.audioFrames} layout="none" name="Voice 06_summary">
        <Html5Audio src={staticFile(SCENE_06_AUDIO_SRC)} />
      </Sequence>

      <div style={{ position: "absolute", inset: 0, opacity: contentOpacity }}>
        {/* ---------- Scene 05's last frame (continuity), dissolved before the diagram recombines ---------- */}
        {frozenOpacity > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: frozenOpacity }}>
            <Sequence from={-(SCENE_05_FRAMES - 1)} layout="none" name="Scene 05 last frame">
              <Scene05TradeOffs />
            </Sequence>
          </div>
        )}

        {/* ---------- LEFT GROUP: Browser, Shared address, LB-A, LB-B (+ their lanes) ---------- */}
        <div style={{ position: "absolute", inset: 0, opacity: leftOpacity }}>
          <Pair req={reqA(BROWSER, SHARED)} res={resA(BROWSER, SHARED)} group="browser-shared" strength={strengthOf("path")} appear={{ start: tLaneBrowser, duration: DRAW_FRAMES }} />
          {([0, 1] as const).map((i) => (
            <React.Fragment key={`shared-${i}`}>
              <FanLane
                index={i}
                role="request"
                source={SHARED}
                targets={LB_TARGETS}
                spineFirst={SPINE_SHARED}
                group={`shared-${i === 0 ? "a" : "b"}`}
                ghost={i === 1 ? 1 : 0}
                opacity={strengthOf(i === 0 ? "path" : "other")}
                highlight={i === 1 ? lbbHighlight : 0}
                appear={{ start: tLaneShared + i * ANIMATION_DURATIONS.staggerDelay, duration: DRAW_FRAMES }}
              />
              <FanLane
                index={i}
                role="response"
                source={SHARED}
                targets={LB_TARGETS}
                spineFirst={SPINE_SHARED}
                group={`shared-${i === 0 ? "a" : "b"}`}
                ghost={i === 1 ? 1 : 0}
                opacity={strengthOf(i === 0 ? "path" : "other")}
                highlight={i === 1 ? lbbHighlight : 0}
                appear={{ start: tLaneShared + (i + 1) * ANIMATION_DURATIONS.staggerDelay, duration: DRAW_FRAMES }}
              />
            </React.Fragment>
          ))}
          {([LBA, LBB] as const).map((lb, i) => (
            <Pair
              key={`lb-strip-${i}`}
              req={lbStripAnchors(lb, "request")}
              res={lbStripAnchors(lb, "response")}
              group={`lb-${i === 0 ? "a" : "b"}`}
              strength={strengthOf(i === 0 ? "path" : "other")}
              ghost={i === 1 ? 1 : 0}
              appear={{ start: tLaneLb + i * ANIMATION_DURATIONS.staggerDelay, duration: DRAW_FRAMES }}
            />
          ))}

          <div style={{ ...placeBox(BROWSER), opacity: nodeIn(tBrowser) }}>
            <ClientNode emphasisTarget="browser" label="Browser" tag="" width={BROWSER.w} style={{ ...COMPACT_NODE, height: BROWSER.h, justifyContent: "center", alignItems: "center" }} />
          </div>
          <div style={{ ...placeBox(SHARED), opacity: nodeIn(tShared) }}>
            <GhostNode label="Shared address" fill={1} icon={<APIIcon size={36} color={ROLE_ON.loadBalancer} />} width={SHARED.w} height={SHARED.h} style={COMPACT_NODE} />
          </div>
          <div style={{ ...placeBox(LBA), opacity: nodeIn(tLbA) }}>
            <GhostNode emphasisTarget="lb" label="LB-A" fill={1} width={LBA.w} height={LBA.h} style={COMPACT_NODE} />
          </div>
        </div>

        {/* LB-B (standby): outline only; highlighted (glow) when "backup" is spoken */}
        {lbbHighlight > 0 && (
          <div
            style={{
              position: "absolute",
              left: LBB.cx - LBB.w / 2 - SPACING.xs,
              top: LBB.cy - LBB.h / 2 - SPACING.xs,
              width: LBB.w + 2 * SPACING.xs,
              height: LBB.h + 2 * SPACING.xs,
              boxSizing: "border-box",
              borderRadius: RADIUS.xl,
              border: `${BORDER_WIDTH.accent}px solid ${BASE_COLORS.primary}`,
              boxShadow: `0 0 ${SPACING.lg}px ${BASE_COLORS.primary}`,
              opacity: lbbHighlight,
              pointerEvents: "none",
            }}
          />
        )}
        <div style={{ ...placeBox(LBB), opacity: nodeIn(tLbB) * lbbOpacity }}>
          <GhostNode emphasisTarget="lbb" label="LB-B" fill={0} width={LBB.w} height={LBB.h} style={COMPACT_NODE} />
        </div>

        {/* ---------- POOL GROUP: bracket, lanes inside, servers (readable even when the rest is dimmed) ---------- */}
        <div style={{ position: "absolute", inset: 0, opacity: nodeIn(tPool) }}>
          <PoolBracket {...BRACKET} emphasisTarget="pool" label="Backend pool" startFrame={tPool} durationInFrames={ANIMATION_DURATIONS.slide} anchorLeft />
        </div>
        {[0, 1, 2].map((i) => (
          <React.Fragment key={`fan-${i}`}>
            <FanLane
              index={i}
              role="request"
              source={STRIP}
              targets={APPS}
              spineFirst={SPINE_POOL}
              dim={i === 1 ? 1 : 0}
              opacity={i === 1 ? 1 : strengthOf(i === 0 ? "path" : "fan")}
              strokeWidth={i === 1 ? POOL_REQUEST_STROKE : undefined}
              capStart={i === 1 ? capPop : 0}
              capInset={POOL_CAP_INSET}
              appear={{ start: tLaneFan + i * ANIMATION_DURATIONS.staggerDelay, duration: DRAW_FRAMES }}
            />
            <FanLane
              index={i}
              role="response"
              source={STRIP}
              targets={APPS}
              spineFirst={SPINE_POOL}
              dim={i === 1 ? 1 : 0}
              opacity={i === 1 ? 1 : strengthOf(i === 0 ? "path" : "fan")}
              appear={{ start: tLaneFan + (i + 1) * ANIMATION_DURATIONS.staggerDelay, duration: DRAW_FRAMES }}
            />
          </React.Fragment>
        ))}
        {APPS.map((b, i) => (
          <div key={`app-${i}`} style={{ ...placeBox(b), opacity: nodeIn(tPool) }}>
            <ServerNode
              emphasisTarget={`app-${i + 1}`}
              label={`App-${i + 1}`}
              tag=""
              state={i === 1 ? "dim" : "default"}
              emphasis={i === 1 ? 1 : undefined}
              width={b.w}
              style={{ ...COMPACT_NODE, height: b.h, justifyContent: "flex-start", alignItems: "center", paddingTop: SPACING.md - SPACING.xxs }}
            />
          </div>
        ))}
        {APPS.map((b, i) => (
          <div
            key={`chip-${i}`}
            style={{
              position: "absolute",
              left: b.cx - b.w / 2,
              width: b.w,
              top: b.cy + b.h / 2 - 50,
              display: "flex",
              justifyContent: "center",
              zIndex: 20,
              opacity: nodeIn(tPool + STEP),
            }}
          >
            <StatusChip status={i === 1 ? "unhealthy" : "healthy"} />
          </div>
        ))}

        {/* "GET /health": code chip near the pool, highlighted on 06-5 */}
        <div
          style={{
            position: "absolute",
            left: CODE_CHIP.cx - 150,
            width: 300,
            top: CODE_CHIP.cy - SPACING.lg,
            display: "flex",
            justifyContent: "center",
            opacity: nodeIn(tPool + STEP),
            transform: `scale(${1 + 0.12 * chipHighlight})`,
            zIndex: 20,
            ["--flow-label" as string]: "1",
          }}
        >
          <Badge
            emphasisTarget="code"
            label="GET /health"
            state="primary"
            variant={chipHighlight > 0.5 ? "solid" : "outline"}
            style={{ fontSize: FONT_SIZES.code, textTransform: "none", padding: `${SPACING.xs}px ${SPACING.md}px`, boxShadow: chipHighlight > 0 ? `0 0 ${SPACING.lg * chipHighlight}px ${BASE_COLORS.primary}` : undefined }}
          />
        </div>

        {/* ---------- PACKET LAYER ---------- */}
        {activePackets.map((p) => (
          <LabeledPacket
            key={p.id}
            path={p.geo.pathD}
            startFraction={PLAIN_INSET / p.geo.length}
            endFraction={stopFraction(p.geo, p.stopInset)}
            easing={PACKET_EASING}
            startFrame={p.start}
            durationInFrames={p.travel}
            color={p.color}
            size={p.size}
          />
        ))}

        {/* ---------- CARDS (slide in from the right) ---------- */}
        <Card index={0} start={WORD.spreads} title="Spreads requests, skips broken servers">
          <SubLine text="Does not speed up one server" highlight={fade(frame, T2)} />
        </Card>
        <Card index={1} start={T3} title="Health checks create availability" />
        <Card index={2} start={T4} title="Every choice is a trade-off">
          <SubLine text="Even the balancer needs a backup" highlight={0} />
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/** The scene with its emphasis track (src/compositions/001-load-balancer/emphasis.ts). */
export const Scene06Summary: React.FC = () => (
  <EmphasisProvider track={TRACK_06}>
    <Scene06SummaryInner />
  </EmphasisProvider>
);
