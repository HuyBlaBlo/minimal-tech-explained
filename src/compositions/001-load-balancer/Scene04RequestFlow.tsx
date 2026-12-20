import React from "react";
import { EmphasisProvider } from "../../components";
import { TRACK_04 } from "./emphasis";
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  ANIMATION_DURATIONS,
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  SEMANTIC_COLORS,
  SPACING,
  getLinearProgress,
} from "../../theme";
import { Badge, Label, PoolStatusPanel, SegmentedBar, StatusChip } from "../../components";
import {
  Anchor,
  ClientNode,
  ConnectionGeometry,
  clamp01,
  FlowConnection,
  GhostNode,
  LabeledPacket,
  PoolBracket,
  PoolLane,
  BACKGROUND_STRENGTH,
  BACKGROUND_STROKE,
  POOL_CAP_INSET,
  POOL_LANE_GAP,
  POOL_REQUEST_STROKE,
  poolLaneGeometry,
  RotationPointer,
  ServerNode,
  connectionGeometry,
  mix,
  pointAtFraction,
  stopFraction,
} from "../../components/diagrams";
import { LEAD_IN_FRAMES, SCENES, cueVisualStart } from "./cues";
import { WORD } from "./scene04Words";
import {
  BALANCER_BOX,
  BROWSER_BOX,
  CrossIcon,
  DRAW_FRAMES,
  POINTER_X,
  POOL_BOXES,
  POOL_BRACKET,
  SHOP_CHIP_BOX,
  STATUS_BADGE_STYLE,
  TAG_SLOT_1_Y,
  TAG_SLOT_2_Y,
  TAG_STYLE,
  Tag,
  fade,
  placeBox,
} from "./shared";
import { EyeIcon } from "../../components/diagrams";

/* -------------------------------------------------------------------------- */
/* Timing: cue starts from cues.ts, in-sentence landings from scene04Words.ts  */
/* -------------------------------------------------------------------------- */

const SCENE = SCENES["04"];
export const SCENE_04_FRAMES = SCENE.sequenceFrames;
export const SCENE_04_AUDIO_SRC = "episodes/001-load-balancer/voice/04_flow.wav";

const cueStart = (n: number): number => cueVisualStart("04", `04-${n}`);
const T1 = cueStart(1);
const T2 = cueStart(2);
const T3 = cueStart(3);
const T5 = cueStart(5);
const T6 = cueStart(6);
const T7 = cueStart(7);
const T8 = cueStart(8);
const T9 = cueStart(9);
const T10 = cueStart(10);
const T11 = cueStart(11);
const T12 = cueStart(12);
const T13 = cueStart(13);
const T14 = cueStart(14);
const T15 = cueStart(15);
const cue9 = SCENE.cues.find((c) => c.id === "04-9");
if (!cue9) {
  throw new Error("Cue 04-9 missing");
}
/** The forwarded request must reach App-3 before the next cue: land at the end of the 04-9 sentence. */
const FORWARD_LAND = cue9.audioEndFrame + LEAD_IN_FRAMES - 6;

/* Durations (named offsets, not cue times) */
const TRAVEL = ANIMATION_DURATIONS.packetTravelNormal;
const REPLY_TRAVEL = ANIMATION_DURATIONS.packetTravelNormal + ANIMATION_DURATIONS.fast;
const CHIP_ATTACH = ANIMATION_DURATIONS.normal;
const HOLD_AT_BALANCER = ANIMATION_DURATIONS.fast;
const POINTER_MOVE = ANIMATION_DURATIONS.slide - 2;
const PROBE_PERIOD = ANIMATION_DURATIONS.sceneTransition * 10;
const PROBE_GAP_BEFORE_REPLY = ANIMATION_DURATIONS.fast - 2;
const BAR_FILL_FRAMES = ANIMATION_DURATIONS.slide * 2;
const FIRST_PROBE = T2 + DRAW_FRAMES + ANIMATION_DURATIONS.fast;

/* Appearance parameters (design tokens / ratios, not frames) */
const BACKGROUND_NODE_OPACITY = 0.8; // 04-1: dim the diagram slightly
const FAILED_NODE_OPACITY = 0.55; // 04-2: App-2 dimmed
const POOL_BEHIND_OPACITY = 0.7; // 04-12: pool behind the balancer boundary
const POOL_BEHIND_BLUR = 0; // lines and packets stay crisp: the pool group is dimmed, never blurred
const PROBE_PACKET_OPACITY = 0.5;
const PROBE_EMPHASIS = 1.4; // opacity factor at 04-13
const BOUNDARY_X = (BALANCER_BOX.cx + BALANCER_BOX.w / 2 + POOL_BRACKET.left) / 2;
const BAR_SEGMENTS = 5;
const BAR_FILLED = 2.4; // partly filled, never shown as a number
const LABEL_PACKET_INSET = 92; // half a "GET /products" packet + gap
const OK_PACKET_INSET = 56;
const PROBE_LABEL_INSET = 74; // half a "GET /health" packet + gap
const PROBE_ARRIVE = ANIMATION_DURATIONS.fast; // a probe to the blocked App-2 dies at its X cap this many frames after launch
const CHIP_BELOW_PACKET = SPACING.xxxl; // header chip travels below the packet, clear of every lane

/* -------------------------------------------------------------------------- */
/* Anchors, geometries and packet plans (static: no node moves in this scene)  */
/* -------------------------------------------------------------------------- */

const LANE_HALF = POOL_LANE_GAP / 2;
const browserReq = {
  from: { box: BROWSER_BOX, side: "right", offset: -LANE_HALF } as Anchor,
  to: { box: BALANCER_BOX, side: "left", offset: -LANE_HALF } as Anchor,
};
const browserRes = {
  from: { box: BALANCER_BOX, side: "left", offset: LANE_HALF } as Anchor,
  to: { box: BROWSER_BOX, side: "right", offset: LANE_HALF } as Anchor,
};
const reqGeo = (i: number): ConnectionGeometry => poolLaneGeometry(i, "request", BALANCER_BOX, POOL_BOXES);
const resGeo = (i: number): ConnectionGeometry => poolLaneGeometry(i, "response", BALANCER_BOX, POOL_BOXES);

const GEO_REQUEST = connectionGeometry(browserReq.from, browserReq.to);
const GEO_RESPONSE_BROWSER = connectionGeometry(browserRes.from, browserRes.to);
const GEO_FORWARD = reqGeo(2);
const GEO_RESPONSE_APP3 = resGeo(2);

const REQUEST_LABEL = "GET /products";
const OK_LABEL = "200 OK";

/** Forward travel: leave on "forwards", pause while the header chip attaches on "adds headers", land by the end. */
const FORWARD_TRAVEL = FORWARD_LAND - WORD.forwards;
const PAUSE_START = (WORD.adds - WORD.forwards) / FORWARD_TRAVEL;
const PAUSE_END = (WORD.adds - WORD.forwards + CHIP_ATTACH) / FORWARD_TRAVEL;
const FORWARD_PAUSE_FRACTION = 0.75; // pause on the stub into App-3, where the chip has free space
const ease = Easing.inOut(Easing.sin);
const forwardProgress = (t: number): number => {
  if (t <= PAUSE_START) return FORWARD_PAUSE_FRACTION * ease(t / PAUSE_START);
  if (t <= PAUSE_END) return FORWARD_PAUSE_FRACTION;
  return FORWARD_PAUSE_FRACTION + (1 - FORWARD_PAUSE_FRACTION) * ease((t - PAUSE_END) / (1 - PAUSE_END));
};
/** Path fraction of the forwarded packet at a frame (the chip rides along with it). */
const forwardFraction = (frame: number): number => {
  const t = Math.min(1, Math.max(0, (frame - WORD.forwards) / FORWARD_TRAVEL));
  const inset = LABEL_PACKET_INSET / GEO_FORWARD.length;
  return inset + (stopFraction(GEO_FORWARD, LABEL_PACKET_INSET) - inset) * forwardProgress(t);
};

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
  easing?: (t: number) => number;
  opacity?: number;
}

/** Distance from the card end of App-2's request lane at which a probe stops (just before the X cap). */
const GEO_BLOCKED_STOP = reqGeo(1).length - (POOL_CAP_INSET - 14);
const probeCycleSpan = TRAVEL + PROBE_GAP_BEFORE_REPLY + REPLY_TRAVEL + ANIMATION_DURATIONS.fast;
const PROBE_STARTS: number[] = [];
for (let s = FIRST_PROBE; s + probeCycleSpan <= T15; s += PROBE_PERIOD) {
  // 04-5 shows the STORED status: no probe may animate while the pool panel opens.
  const start = s < T6 && s + probeCycleSpan > T5 ? T6 : s;
  if (!PROBE_STARTS.includes(start)) {
    PROBE_STARTS.push(start);
  }
}

const PACKETS: PacketPlan[] = [
  {
    id: "get",
    geo: GEO_REQUEST,
    start: WORD.get,
    travel: WORD.toBalancer - WORD.get,
    hold: HOLD_AT_BALANCER,
    label: REQUEST_LABEL,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    inset: LABEL_PACKET_INSET,
    easing: ease,
  },
  {
    id: "forward",
    geo: GEO_FORWARD,
    start: WORD.forwards,
    travel: FORWARD_TRAVEL,
    label: REQUEST_LABEL,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    inset: LABEL_PACKET_INSET,
    easing: forwardProgress,
  },
  {
    id: "ok-app3",
    geo: GEO_RESPONSE_APP3,
    start: WORD.app3Sends,
    travel: WORD.backToBalancer - WORD.app3Sends,
    label: OK_LABEL,
    color: SEMANTIC_COLORS.packet.success,
    size: 14,
    inset: OK_PACKET_INSET,
    easing: ease,
  },
  {
    id: "ok-browser",
    geo: GEO_RESPONSE_BROWSER,
    start: WORD.balancerSends,
    travel: WORD.toBrowser - WORD.balancerSends,
    label: OK_LABEL,
    color: SEMANTIC_COLORS.packet.success,
    size: 14,
    inset: OK_PACKET_INSET,
    easing: ease,
  },
  // Background health checks: quiet small packets on the request lanes, replies on the response lanes.
  // Only ONE "GET /health" label at a time (App-1's packet). A probe to the blocked App-2 dies at its X cap.
  ...PROBE_STARTS.flatMap((s) => [
    ...[0, 1, 2].map(
      (i): PacketPlan => ({
        id: `probe-${s}-${i}`,
        geo: reqGeo(i),
        start: s,
        travel: i === 1 ? PROBE_ARRIVE : TRAVEL,
        hold: i === 1 ? ANIMATION_DURATIONS.fast : 0,
        label: i === 0 ? "GET /health" : undefined,
        color: SEMANTIC_COLORS.packet.secondary,
        size: i === 1 ? 7 : 9,
        inset: i === 0 ? PROBE_LABEL_INSET : i === 1 ? 5 : 16,
        stopInset: i === 0 ? PROBE_LABEL_INSET : i === 1 ? GEO_BLOCKED_STOP : 16,
        easing: ease,
        opacity: PROBE_PACKET_OPACITY,
      })
    ),
    ...[0, 2].map(
      (i): PacketPlan => ({
        id: `probe-reply-${s}-${i}`,
        geo: resGeo(i),
        start: s + TRAVEL + PROBE_GAP_BEFORE_REPLY,
        travel: REPLY_TRAVEL,
        color: SEMANTIC_COLORS.packet.success,
        size: 9,
        inset: 16,
        easing: ease,
        opacity: PROBE_PACKET_OPACITY,
      })
    ),
  ]),
];

/** The X cap on App-2's request stub pulses each time a probe dies there (timeout, no reply ever returns). */
const capPulse = (frame: number): number =>
  Math.max(0, ...PROBE_STARTS.map((s) => 1 - Math.abs(frame - (s + PROBE_ARRIVE)) / ANIMATION_DURATIONS.fast));

const APP_LABELS = ["App-1", "App-2", "App-3"] as const;
const POINTER_STOPS = [
  { frame: WORD.runs, y: POOL_BOXES[0].cy },
  { frame: WORD.healthyServers, y: POOL_BOXES[1].cy },
  { frame: WORD.only, y: POOL_BOXES[2].cy },
];

const pulse = (frame: number, from: number, to: number): number =>
  fade(frame, from) * (1 - fade(frame, to));

/* -------------------------------------------------------------------------- */
/* Scene                                                                       */
/* -------------------------------------------------------------------------- */

const Scene04RequestFlowInner: React.FC = () => {
  const frame = useCurrentFrame();
  const lb = BALANCER_BOX;
  const browser = BROWSER_BOX;

  const bgDim = fade(frame, T1);
  const failedDim = fade(frame, T2);
  const selected = pulse(frame, T8, T12);
  const poolBehind = fade(frame, T12, ANIMATION_DURATIONS.sceneTransition);
  // Layered emphasis: one layer at full strength at a time (the main flow), everything else <= BACKGROUND_STRENGTH.
  const strokeFor = (strength: number, full: number): number =>
    mix(BACKGROUND_STROKE, full, clamp01((strength - BACKGROUND_STRENGTH) / (1 - BACKGROUND_STRENGTH)));
  const poolBg = mix(1, BACKGROUND_STRENGTH, bgDim);
  const sApp3Req = mix(poolBg, 1, pulse(frame, T9, T12));
  const sApp3Res = mix(BACKGROUND_STRENGTH, 1, pulse(frame, T10, T12));
  // 04-13: the (already running) background probes are emphasised gently.
  const probeEmphasis = mix(1, PROBE_EMPHASIS, fade(frame, T13, ANIMATION_DURATIONS.slide));
  const sBrowser = mix(BACKGROUND_STRENGTH, 1, fade(frame, T3, ANIMATION_DURATIONS.normal));

  const appOpacity = (i: number): number => {
    if (i === 1) return mix(mix(1, BACKGROUND_NODE_OPACITY, bgDim), FAILED_NODE_OPACITY, failedDim);
    if (i === 2) return mix(mix(1, BACKGROUND_NODE_OPACITY, bgDim), 1, selected);
    return mix(1, BACKGROUND_NODE_OPACITY, bgDim);
  };

  const activePackets = PACKETS.filter(
    (p) => frame >= p.start && frame <= p.start + p.travel + (p.hold ?? 0)
  );

  const hlRequest = pulse(frame, WORD.get, WORD.toBalancer + HOLD_AT_BALANCER);
  const chipPoint = pointAtFraction(GEO_FORWARD, forwardFraction(frame));
  const chipOpacity = fade(frame, WORD.adds, ANIMATION_DURATIONS.fast) * (1 - fade(frame, FORWARD_LAND + HOLD_AT_BALANCER));
  const panelOpacity = 1 - fade(frame, T9);
  const sceneTagOpacity = 1 - fade(frame, 0, LEAD_IN_FRAMES);
  const skipOpacity = pulse(frame, WORD.healthyServers, WORD.only + ANIMATION_DURATIONS.fast);

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* Voice-over: starts at scene-local frame LEAD_IN_FRAMES. Added once, here only. */}
      <Sequence from={LEAD_IN_FRAMES} durationInFrames={SCENE.audioFrames} layout="none" name="Voice 04_flow">
        <Html5Audio src={staticFile(SCENE_04_AUDIO_SRC)} />
      </Sequence>

      {/* ---------------- LINE LAYER ---------------- */}
      {/* Request lanes (upper), balancer -> each App. App-2: dimmed pair, X cap on its own stub */}
      {[0, 1, 2].map((i) => {
        const strength = i === 0 ? poolBg : i === 2 ? sApp3Req : 1;
        return (
          <PoolLane
            key={`req-${i}`}
            index={i}
            role="request"
            balancer={lb}
            pool={POOL_BOXES}
            dim={i === 1 ? 1 : 0}
            opacity={strength}
            strokeWidth={i === 1 ? POOL_REQUEST_STROKE : strokeFor(strength, POOL_REQUEST_STROKE)}
            capStart={i === 1 ? 1 + 0.4 * capPulse(frame) : 0}
            capInset={POOL_CAP_INSET}
          />
        );
      })}
      <FlowConnection
        from={{ box: SHOP_CHIP_BOX, side: "bottom" }}
        to={{ box: lb, side: "top" }}
        strokeWidth={BACKGROUND_STROKE}
        opacity={BACKGROUND_STRENGTH}
      />

      {/* Response lanes (lower, dashed, success). App-1 / App-3: quiet until used; App-2: dimmed, never used */}
      {[0, 2].map((i) => {
        const strength = i === 2 ? sApp3Res : BACKGROUND_STRENGTH;
        return (
          <PoolLane
            key={`res-${i}`}
            index={i}
            role="response"
            balancer={lb}
            pool={POOL_BOXES}
            opacity={strength}
            strokeWidth={strokeFor(strength, 2)}
            appear={{ start: T2 + i * ANIMATION_DURATIONS.staggerDelay, duration: DRAW_FRAMES }}
          />
        );
      })}
      <PoolLane index={1} role="response" balancer={lb} pool={POOL_BOXES} dim={1} />

      {/* Browser <-> balancer: request lane (upper) and response lane (lower) */}
      <FlowConnection
        {...browserReq}
        group="browser"
        strokeWidth={strokeFor(sBrowser, 3)}
        opacity={sBrowser}
        highlight={hlRequest}
      />
      <FlowConnection
        {...browserRes}
        kind="response"
        group="browser"
        appear={{ start: T11, duration: DRAW_FRAMES }}
      />

      {/* 04-12: the balancer boundary: the pool sits behind it */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}
      >
        <line
          x1={BOUNDARY_X}
          x2={BOUNDARY_X}
          y1={POOL_BRACKET.top - SPACING.xl}
          y2={POOL_BRACKET.bottom + SPACING.xl}
          stroke={BASE_COLORS.muted}
          strokeWidth={2}
          strokeDasharray="10 8"
          opacity={poolBehind * 0.8}
        />
      </svg>

      {/* ---------------- NODE LAYER (opaque cards) ---------------- */}
      <div style={placeBox(browser)}>
        <ClientNode
          emphasisTarget="browser"
          label="Browser"
          tag=""
          state={pulse(frame, T3, T5) > 0.5 ? "active" : "default"}
          width={browser.w}
          style={{ height: browser.h, justifyContent: "center", alignItems: "center" }}
        />
      </div>

      <div style={placeBox(lb)}>
        <GhostNode emphasisTarget="lb" label="Load balancer" width={lb.w} height={lb.h} fill={1} />
      </div>

      <div style={{ ...placeBox(SHOP_CHIP_BOX), display: "flex", justifyContent: "center", alignItems: "center", zIndex: 5, opacity: mix(1, BACKGROUND_NODE_OPACITY, bgDim) }}>
        <Badge label="shop.example" state="secondary" variant="outline" style={{ ...TAG_STYLE, fontSize: FONT_SIZES.body - 2 }} />
      </div>

      {/* Pool group (apps, chips, bracket): dimmed and blurred behind the balancer boundary at 04-12 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: mix(1, POOL_BEHIND_OPACITY, poolBehind),
          filter: poolBehind > 0 ? `blur(${POOL_BEHIND_BLUR * poolBehind}px)` : undefined,
        }}
      >
        {POOL_BOXES.map((box, i) => (
          <div key={`app-${i}`} style={placeBox(box)}>
            <ServerNode
              emphasisTarget={`app-${i + 1}`}
              label={APP_LABELS[i]}
              tag=""
              state={i === 2 && selected > 0.5 ? "active" : "default"}
              width={box.w}
              style={{ height: box.h, justifyContent: "center", alignItems: "center", opacity: appOpacity(i) }}
            />
          </div>
        ))}
        <PoolBracket {...POOL_BRACKET} emphasisTarget="pool" label="Backend pool" startFrame={-SCENE.sequenceFrames} durationInFrames={1} />
        {POOL_BOXES.map((box, i) => (
          <div
            key={`chip-${i}`}
            style={{
              position: "absolute",
              left: box.cx - 100,
              width: 200,
              top: box.cy + box.h / 2 - 54,
              display: "flex",
              justifyContent: "center",
              zIndex: 20,
              // The chip of a failed App stays at full strength (only the group-wide background dim applies).
              opacity: i === 1 ? mix(1, BACKGROUND_NODE_OPACITY, bgDim) : appOpacity(i),
            }}
          >
            <StatusChip emphasisTarget={`chip-${i}`} status={i === 1 ? "unhealthy" : "healthy"} />
          </div>
        ))}
      </div>

      {/* 04-14: unnumbered "Passes in a row" bar under App-2 */}
      {frame >= T14 && (
        <div
          style={{
            position: "absolute",
            // Wider than the card so the label stays on ONE line; centred on the card, inside the 40 px gap between App-2 and App-3.
            left: POOL_BOXES[1].cx - 220,
            width: 440,
            height: 24,
            top: POOL_BOXES[1].cy + POOL_BOXES[1].h / 2 + SPACING.xs,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: SPACING.sm,
            opacity: fade(frame, T14),
            zIndex: 20,
          }}
        >
          <SegmentedBar
            emphasisTarget="passes"
            segments={BAR_SEGMENTS}
            filled={BAR_FILLED * getLinearProgress({ frame, startFrame: T14, durationInFrames: BAR_FILL_FRAMES })}
            width={SPACING.huge + SPACING.xl}
          />
          <Label size="label" variant="muted" style={{ lineHeight: 1, whiteSpace: "nowrap" }}>
            Passes in a row
          </Label>
        </div>
      )}

      {/* ---------------- PACKET LAYER ---------------- */}
      {activePackets.map((p) => (
        <LabeledPacket
          key={p.id}
          path={p.geo.pathD}
          startFraction={p.inset / p.geo.length}
          endFraction={stopFraction(p.geo, p.stopInset ?? p.inset)}
          easing={p.easing}
          startFrame={p.start}
          durationInFrames={p.travel}
          holdFrames={p.hold ?? 0}
          label={p.label}
          color={p.color}
          size={p.size}
          opacity={p.opacity === undefined ? undefined : Math.min(1, p.opacity * (p.id.startsWith("probe") ? probeEmphasis : 1))}
        />
      ))}
      <RotationPointer
        x={POINTER_X}
        stops={POINTER_STOPS}
        moveFrames={POINTER_MOVE}
        opacity={1 - fade(frame, T9)}
      />

      {/* ---------------- BADGE / LABEL LAYER ---------------- */}
      {/* Scene 03 tags fade out; "Follow one request" fades in */}
      <Tag x={lb.cx} y={TAG_SLOT_1_Y} label="Health checks" target="tag-health" state="secondary" opacity={sceneTagOpacity} />
      <Tag
        x={lb.cx}
        y={TAG_SLOT_2_Y}
        label="Passive"
        state="warning"
        icon={<EyeIcon size={FONT_SIZES.code} color={BASE_COLORS.warning} />}
        opacity={sceneTagOpacity}
      />
      <Tag x={320} y={SPACING.huge + SPACING.xxs * 2} label="Follow one request" state="primary" opacity={fade(frame, T1)} />

      {/* 04-5/6: stored pool status (no probe is sent for it) */}
      <div style={{ position: "absolute", left: lb.cx - 160, top: TAG_SLOT_1_Y + 40 }}>
        <PoolStatusPanel
          title="Pool status"
          startFrame={T5}
          opacity={panelOpacity}
          rows={[
            { name: "App-1", status: "healthy", appearFrame: WORD.app1 },
            { name: "App-2", status: "unhealthy", appearFrame: WORD.app2 },
            { name: "App-3", status: "healthy", appearFrame: WORD.app3 },
          ]}
        />
      </div>

      {/* 04-7: Round robin tag; pointer skips App-2 (cross beside its slot) */}
      <Tag x={lb.cx} y={TAG_SLOT_1_Y} label="Round robin" target="tag-round" state="primary" opacity={fade(frame, T7) * (1 - fade(frame, T12))} />
      {skipOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: POINTER_X + SPACING.xxl - FONT_SIZES.body / 2,
            top: POOL_BOXES[1].cy - FONT_SIZES.body / 2,
            opacity: skipOpacity,
            zIndex: 15,
          }}
        >
          <CrossIcon color={BASE_COLORS.error} />
        </div>
      )}

      {/* 04-9: header chip rides along with the forwarded packet */}
      {chipOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: chipPoint.x - SPACING.huge - 200,
            width: 400,
            top: chipPoint.y + CHIP_BELOW_PACKET - SPACING.lg + SPACING.xxs,
            display: "flex",
            justifyContent: "center",
            opacity: chipOpacity,
            zIndex: 20,
          }}
        >
          <Badge
            label="X-Forwarded-For: 203.0.113.10"
            state="secondary"
            variant="outline"
            style={{ ...TAG_STYLE, fontSize: FONT_SIZES.label }}
          />
        </div>
      )}

      {/* 04-11/12: the Browser only ever shows the response, never a server name */}
      <Tag
        x={browser.cx}
        y={browser.cy + browser.h / 2 + SPACING.xxl}
        label="200 OK"
        state="success"
        opacity={fade(frame, WORD.toBrowser)}
      />

      {/* 04-15: proxy model badge + muted caption */}
      <Tag
        x={lb.cx}
        y={TAG_SLOT_1_Y}
        label="Proxy model"
        state="secondary"
        icon={undefined}
        opacity={fade(frame, T15)}
        style={STATUS_BADGE_STYLE}
      />
      <div
        style={{
          position: "absolute",
          left: lb.cx - 250,
          width: 500,
          top: TAG_SLOT_2_Y - SPACING.sm,
          textAlign: "center",
          opacity: fade(frame, T15),
          zIndex: 20,
        }}
      >
        <Label size="label" variant="muted" style={{ fontFamily: FONT_FAMILIES.primary, fontWeight: FONT_WEIGHTS.medium }}>
          Other designs: passthrough
        </Label>
      </div>
    </AbsoluteFill>
  );
};

/** The scene with its emphasis track (src/compositions/001-load-balancer/emphasis.ts). */
export const Scene04RequestFlow: React.FC = () => (
  <EmphasisProvider track={TRACK_04}>
    <Scene04RequestFlowInner />
  </EmphasisProvider>
);
