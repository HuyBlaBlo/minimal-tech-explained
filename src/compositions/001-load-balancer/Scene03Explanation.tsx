import React from "react";
import { EmphasisProvider } from "../../components";
import { TRACK_03 } from "./emphasis";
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
  ROLE_COLORS,
  SEMANTIC_COLORS,
  SPRING_PRESETS,
  getLinearProgress,
  getSpringProgress,
} from "../../theme";
import { Badge, StatusChip, ChipStatus, Emphasis, useHasEmphasisTrack } from "../../components";
import {
  Anchor,
  ClientNode,
  ConnectionGeometry,
  EyeIcon,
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
  TimerIcon,
  VisitorsCluster,
  clamp01,
  connectionGeometry,
  mix,
  stopFraction,
} from "../../components/diagrams";
import { LEAD_IN_FRAMES, SCENES, cueVisualStart } from "./cues";
import { WORD } from "./scene03Words";
import {
  BALANCER_BOX,
  BROWSER_BOX,
  DRAW_FRAMES,
  IDLE_OPACITY,
  PACKET_EASING,
  POINTER_X,
  POOL_BOXES,
  POOL_BRACKET,
  RETRACT_FRAMES,
  SHOP_CHIP_BOX,
  TAG_SLOT_1_Y,
  TAG_SLOT_2_Y,
  TAG_STYLE,
  Tag,
  STALL_MARKER_OFFSETS,
  STALL_VISITOR_OFFSETS,
  VISITORS_BOX,
  fade,
  placeBox,
} from "./shared";

/* -------------------------------------------------------------------------- */
/* Timing: cue starts from cues.ts, in-sentence landings from scene03Words.ts  */
/* -------------------------------------------------------------------------- */

const SCENE = SCENES["03"];
export const SCENE_03_FRAMES = SCENE.sequenceFrames;
export const SCENE_03_AUDIO_SRC = "episodes/001-load-balancer/voice/03_explanation.wav";

const T_A1 = cueVisualStart("03", "03A-1");
const T_A2 = cueVisualStart("03", "03A-2");
const T_A3 = cueVisualStart("03", "03A-3");
const T_A5 = cueVisualStart("03", "03A-5");
const T_A6 = cueVisualStart("03", "03A-6");
const T_B1 = cueVisualStart("03", "03B-1");
const T_B2 = cueVisualStart("03", "03B-2");
const T_B3 = cueVisualStart("03", "03B-3");
const T_B4 = cueVisualStart("03", "03B-4");
const T_C1 = cueVisualStart("03", "03C-1");
const T_C2 = cueVisualStart("03", "03C-2");
const T_C3 = cueVisualStart("03", "03C-3");
const T_C4 = cueVisualStart("03", "03C-4");
const T_C5 = cueVisualStart("03", "03C-5");
const T_C6 = cueVisualStart("03", "03C-6");

/* Durations (named offsets, not cue times) */
const FILL_FRAMES = ANIMATION_DURATIONS.sceneTransition + ANIMATION_DURATIONS.fast; // LB fills in
const MORPH_FRAMES = ANIMATION_DURATIONS.slide; // ghost -> solid
const BRACKET_FRAMES = ANIMATION_DURATIONS.slide + ANIMATION_DURATIONS.fast;
const TRAVEL = ANIMATION_DURATIONS.packetTravelNormal; // launch = landing - TRAVEL
const TRAVEL_LONG = ANIMATION_DURATIONS.packetTravelNormal + ANIMATION_DURATIONS.fast;
const ACTIVE_FLASH = ANIMATION_DURATIONS.slide;
const POINTER_MOVE = ANIMATION_DURATIONS.normal;
const HIGHLIGHT_HOLD = ANIMATION_DURATIONS.sceneTransition * 3;
const NAME_SWAP_STAGGER = ANIMATION_DURATIONS.staggerDelay;
const CAP_FADE = ANIMATION_DURATIONS.fast;
const CHIP_FADE = ANIMATION_DURATIONS.fast;
const TIMEOUT_HOLD_AFTER_CAP = ANIMATION_DURATIONS.slide;
const VISITORS_DIMMED = 0.45;

/* -------------------------------------------------------------------------- */
/* Layout (M1)                                                                 */
/* -------------------------------------------------------------------------- */

const SERVER_ACCENT = ROLE_COLORS.server;

const LANE_HALF = POOL_LANE_GAP / 2;
/** Browser <-> balancer: a request lane (upper) and a response lane (lower), like every pool link. */
const browserReq = {
  from: { box: BROWSER_BOX, side: "right", offset: -LANE_HALF } as Anchor,
  to: { box: BALANCER_BOX, side: "left", offset: -LANE_HALF } as Anchor,
};
const reqGeo = (i: number): ConnectionGeometry => poolLaneGeometry(i, "request", BALANCER_BOX, POOL_BOXES);
const resGeo = (i: number): ConnectionGeometry => poolLaneGeometry(i, "response", BALANCER_BOX, POOL_BOXES);
const POOL_CAP_CLEARANCE = POOL_CAP_INSET + 16 + 14 + 2; // cap radius + half a packet + gap

/* -------------------------------------------------------------------------- */
/* Packet plans (static geometry: no node moves in this scene)                 */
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
  startInset: number;
  stopInset: number;
}

const plan = (p: PacketPlan): PacketPlan => p;
const LABELLED_INSET = 24;
const PLAIN_INSET = 16;
const PROBE_SIZE = 9;
const LABEL_INSET = 74; // half a "GET /health" packet + gap
const OK_INSET = 54;
const REPLY_SIZE = 10;

const PACKETS: PacketPlan[] = [
  // 03B-2: numbered round-robin packets, landing on "one", "two", "three", "again"
  ...(
    [
      { id: "rr1", app: 0, land: WORD.one, label: "1" },
      { id: "rr2", app: 1, land: WORD.two, label: "2" },
      { id: "rr3", app: 2, land: WORD.three, label: "3" },
      { id: "rr4", app: 0, land: WORD.again, label: "1" },
    ] as const
  ).map((r) =>
    plan({
      id: r.id,
      geo: reqGeo(r.app),
      start: r.land - TRAVEL,
      travel: TRAVEL,
      label: r.label,
      color: SEMANTIC_COLORS.packet.default,
      size: 14,
      startInset: LABELLED_INSET,
      stopInset: LABELLED_INSET,
    })
  ),
  // 03B-4: least connections -> App-3 (fewest dots), landing on "fewest"
  plan({
    id: "least",
    geo: reqGeo(2),
    start: WORD.fewest - TRAVEL,
    travel: TRAVEL,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    startInset: PLAIN_INSET,
    stopInset: PLAIN_INSET,
  }),
  // 03C-3: dotted probes to all three apps, landing on "test request"
  ...[0, 1, 2].map((i) =>
    plan({
      id: `probe${i}`,
      geo: reqGeo(i),
      start: WORD.testRequest - TRAVEL,
      travel: TRAVEL,
      // Only ONE "GET /health" label at a time: it travels with App-1's probe packet.
      label: i === 0 ? "GET /health" : undefined,
      color: SEMANTIC_COLORS.packet.secondary,
      size: PROBE_SIZE,
      startInset: i === 0 ? LABEL_INSET : PLAIN_INSET,
      stopInset: i === 0 ? LABEL_INSET : PLAIN_INSET,
    })
  ),
  // 03C-3: replies from App-1 and App-3 only, landing on "timer"
  ...[0, 2].map((i) =>
    plan({
      id: `reply${i}`,
      geo: resGeo(i),
      start: WORD.timer - TRAVEL_LONG,
      travel: TRAVEL_LONG,
      label: i === 0 ? "200 OK" : undefined,
      color: SEMANTIC_COLORS.packet.success,
      size: REPLY_SIZE,
      startInset: i === 0 ? OK_INSET : PLAIN_INSET,
      stopInset: i === 0 ? OK_INSET : PLAIN_INSET,
    })
  ),
  // 03C-4: a real request Browser -> Load balancer -> App-2; it stops there (timeout)
  plan({
    id: "real1",
    geo: connectionGeometry(browserReq.from, browserReq.to),
    start: WORD.real,
    travel: TRAVEL,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    startInset: PLAIN_INSET,
    stopInset: PLAIN_INSET,
  }),
  plan({
    id: "real2",
    geo: reqGeo(1),
    start: WORD.real + TRAVEL,
    travel: TRAVEL_LONG,
    hold: WORD.timeOut + TIMEOUT_HOLD_AFTER_CAP - (WORD.real + TRAVEL + TRAVEL_LONG),
    color: SEMANTIC_COLORS.packet.error,
    size: 14,
    startInset: PLAIN_INSET,
    stopInset: POOL_CAP_CLEARANCE,
  }),
  // 03C-6: after App-2 is marked failed, the next packets go to App-1 and App-3 only
  plan({
    id: "after1",
    geo: reqGeo(0),
    start: WORD.no - TRAVEL,
    travel: TRAVEL,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    startInset: PLAIN_INSET,
    stopInset: PLAIN_INSET,
  }),
  plan({
    id: "after2",
    geo: reqGeo(2),
    start: WORD.requests - TRAVEL,
    travel: TRAVEL,
    color: SEMANTIC_COLORS.packet.default,
    size: 14,
    startInset: PLAIN_INSET,
    stopInset: PLAIN_INSET,
  }),
];

const RR_LANDINGS = [WORD.one, WORD.two, WORD.three, WORD.again] as const;
const RR_APPS = [0, 1, 2, 0] as const;
const AFTER_LANDINGS = [
  { app: 0, land: WORD.no },
  { app: 2, land: WORD.requests },
] as const;
const DOTS = [3, 2, 1] as const; // illustrative open connections per app (no text about numbers)
const APP_NAME_FRAMES = [WORD.app1, WORD.app2, WORD.app3] as const;

/* -------------------------------------------------------------------------- */
/* Small local pieces                                                          */
/* -------------------------------------------------------------------------- */

/** 1 while frame is in [from, to), with short fades at both edges. */
const windowOpacity = (frame: number, from: number, to?: number): number =>
  fade(frame, from) * (to === undefined ? 1 : 1 - fade(frame, to));

const pulse = (frame: number, from: number, to: number): number =>
  fade(frame, from, ANIMATION_DURATIONS.fast) * (1 - fade(frame, to, ANIMATION_DURATIONS.fast));

/* -------------------------------------------------------------------------- */
/* Scene                                                                       */
/* -------------------------------------------------------------------------- */

const Scene03ExplanationInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Emphasis hooks (session 1): inert unless a track is provided, e.g. by the specimen composition.
  const hasEmphasis = useHasEmphasisTrack();

  const visitors = VISITORS_BOX;
  const lb = BALANCER_BOX;

  // 03A-1: ghost balancer fills in; servers un-mute
  const fill = getLinearProgress({ frame, startFrame: T_A1, durationInFrames: FILL_FRAMES, easing: EASING_PRESETS.easeInOutCubic });
  const unmute = fade(frame, T_A1, FILL_FRAMES);
  // 03A-2: ghost arrows become thin solid request connections
  const ghost = 1 - getLinearProgress({ frame, startFrame: T_A2, durationInFrames: MORPH_FRAMES, easing: EASING_PRESETS.easeInOutCubic });

  // 03A-6: highlight Browser -> Load balancer first, then Load balancer -> pool
  const hlBrowser = pulse(frame, T_A6 + ANIMATION_DURATIONS.popIn + DRAW_FRAMES, WORD.balancerTalks);
  const hlPool = pulse(frame, WORD.balancerTalks, WORD.balancerTalks + HIGHLIGHT_HOLD);

  // 03C-6: Load balancer -> App-2 dims, X cap moves from the receiving end to the sending (balancer) end
  const dimApp2 = fade(frame, T_C6, DRAW_FRAMES);
  const capEndApp2 =
    getSpringProgress({ frame, fps, startFrame: WORD.timeOut, config: SPRING_PRESETS.snappy }) *
    (1 - fade(frame, T_C6, CAP_FADE));
  const capStartApp2 = getSpringProgress({
    frame,
    fps,
    startFrame: T_C6 + CAP_FADE,
    config: SPRING_PRESETS.snappy,
  });

  // Layered emphasis: one layer at full strength at a time, everything else <= BACKGROUND_STRENGTH.
  const bgOn = fade(frame, T_B1);
  let sBrowserBg = bgOn; // background from 03B on, full again for the passive request (03C-4/5)
  sBrowserBg = mix(sBrowserBg, 0, fade(frame, T_C4));
  sBrowserBg = mix(sBrowserBg, 1, fade(frame, T_C6));
  // Pool request lanes App-1 / App-3: background while the passive request goes to App-2.
  const sPool = mix(mix(1, BACKGROUND_STRENGTH, fade(frame, T_C4)), 1, fade(frame, T_C6));

  // Visitors: dimmed unconnected group, then they become the single Browser node
  const visitorsOpacity = mix(1, VISITORS_DIMMED, fade(frame, 0, LEAD_IN_FRAMES)) * (1 - fade(frame, T_A6, RETRACT_FRAMES));

  // Per-app highlight (active border + glow)
  const appActive = (i: number): boolean => {
    if (RR_LANDINGS.some((land, k) => RR_APPS[k] === i && frame >= land && frame < land + ACTIVE_FLASH)) return true;
    if (i === 2 && frame >= T_B4 && frame < T_C1) return true;
    return AFTER_LANDINGS.some((a) => a.app === i && frame >= a.land && frame < a.land + ACTIVE_FLASH);
  };

  // Chips: "?" -> Healthy (App-1, App-3 on the reply) / Unhealthy (App-2 when marked failed)
  const chipStatus = (i: number): { status: ChipStatus; previous?: ChipStatus; change: number } => {
    if (i === 1) {
      return frame >= T_C5
        ? { status: "unhealthy", previous: "unknown", change: fade(frame, T_C5, CHIP_FADE) }
        : { status: "unknown", change: 1 };
    }
    return frame >= WORD.timer
      ? { status: "healthy", previous: "unknown", change: fade(frame, WORD.timer, CHIP_FADE) }
      : { status: "unknown", change: 1 };
  };

  const activePackets = PACKETS.filter(
    (p) => frame >= p.start && frame <= p.start + p.travel + (p.hold ?? 0)
  );

  const pointerStops = RR_LANDINGS.map((land, k) => ({ frame: land, y: POOL_BOXES[RR_APPS[k]].cy }));

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* Voice-over: starts at scene-local frame LEAD_IN_FRAMES. Added once, here only. */}
      <Sequence from={LEAD_IN_FRAMES} durationInFrames={SCENE.audioFrames} layout="none" name="Voice 03_explanation">
        <Html5Audio src={staticFile(SCENE_03_AUDIO_SRC)} />
      </Sequence>

      {/* ---------------- LINE LAYER ---------------- */}
      {/* Scene 02 end state: the ghost lanes into the balancer retract in the first lead-in frames */}
      {frame < LEAD_IN_FRAMES &&
        STALL_VISITOR_OFFSETS.map((vo, lane) => (
          <FlowConnection
            key={`old-${lane}`}
            from={{ box: visitors, side: "right", offset: vo }}
            to={{ box: lb, side: "left", offset: STALL_MARKER_OFFSETS[lane] }}
            ghost={1}
            disappear={{ start: 0, duration: LEAD_IN_FRAMES }}
          />
        ))}

      {/* Request lanes, balancer -> each App: the ghost lanes (carried over) turn into thin solid lanes */}
      {[0, 1, 2].map((i) => (
        <PoolLane
          key={`req-${i}`}
          index={i}
          role="request"
          balancer={lb}
          pool={POOL_BOXES}
          ghost={ghost}
          dim={i === 1 ? dimApp2 : 0}
          highlight={hlPool}
          opacity={i === 1 ? 1 : sPool}
          strokeWidth={i === 1 ? POOL_REQUEST_STROKE : mix(BACKGROUND_STROKE, POOL_REQUEST_STROKE, sPool)}
          capEnd={i === 1 ? capEndApp2 : 0}
          capStart={i === 1 ? capStartApp2 : 0}
          capInset={POOL_CAP_INSET}
        />
      ))}

      {/* 03A-5: the shop address points to the balancer only */}
      <FlowConnection
        from={{ box: SHOP_CHIP_BOX, side: "bottom" }}
        to={{ box: lb, side: "top" }}
        strokeWidth={mix(POOL_REQUEST_STROKE, BACKGROUND_STROKE, bgOn)}
        opacity={mix(1, BACKGROUND_STRENGTH, bgOn)}
        appear={{ start: T_A5 + ANIMATION_DURATIONS.fast, duration: DRAW_FRAMES }}
      />

      {/* 03A-6: Browser -> balancer request lane (response lane only appears from scene 04) */}
      <FlowConnection
        {...browserReq}
        group="browser"
        strokeWidth={mix(3, BACKGROUND_STROKE, sBrowserBg)}
        opacity={mix(1, BACKGROUND_STRENGTH, sBrowserBg)}
        highlight={hlBrowser}
        appear={{ start: T_A6 + ANIMATION_DURATIONS.popIn, duration: DRAW_FRAMES }}
      />

      {/* 03C-3: response lanes (dashed, success) for the probe replies. App-2's lane stays empty. */}
      {[0, 1, 2].map((i) => (
        <PoolLane
          key={`res-${i}`}
          index={i}
          role="response"
          balancer={lb}
          pool={POOL_BOXES}
          appear={{ start: WORD.timer - TRAVEL_LONG - DRAW_FRAMES - ANIMATION_DURATIONS.slide + i * ANIMATION_DURATIONS.staggerDelay, duration: DRAW_FRAMES }}
          disappear={{ start: T_C4, duration: RETRACT_FRAMES }}
        />
      ))}
      {/* 03C-6: App-2 keeps ONE dimmed lane pair (its response lane comes back dimmed) */}
      <PoolLane
        index={1}
        role="response"
        balancer={lb}
        pool={POOL_BOXES}
        dim={1}
        appear={{ start: T_C6, duration: DRAW_FRAMES }}
      />

      {/* ---------------- NODE LAYER (opaque cards) ---------------- */}
      {visitorsOpacity > 0 && (
        <div style={{ ...placeBox(visitors), opacity: visitorsOpacity }}>
          <VisitorsCluster startFrame={-SCENE.sequenceFrames} width={visitors.w} height={visitors.h} />
        </div>
      )}
      {frame >= T_A6 && (
        <div style={placeBox(BROWSER_BOX)}>
          <ClientNode
            emphasisTarget="browser"
            label="Browser"
            tag=""
            animated
            startFrame={T_A6}
            width={BROWSER_BOX.w}
            style={{ height: BROWSER_BOX.h, justifyContent: "center", alignItems: "center" }}
          />
        </div>
      )}

      <div style={placeBox(lb)}>
        <GhostNode emphasisTarget="lb" label="Load balancer" width={lb.w} height={lb.h} fill={fill} />
      </div>

      {/* 03A-5: shop.example address chip (invented example name) */}
      {frame >= T_A5 && (
        <div style={{ ...placeBox(SHOP_CHIP_BOX), display: "flex", justifyContent: "center", alignItems: "center", opacity: fade(frame, T_A5), zIndex: 5 }}>
          <Badge label="shop.example" state="secondary" variant="outline" style={{ ...TAG_STYLE, fontSize: 22 }} />
        </div>
      )}

      {POOL_BOXES.map((box, i) => {
        const named = frame >= APP_NAME_FRAMES[i];
        const opacity = i === 0 ? 1 : mix(IDLE_OPACITY, 1, unmute);
        return (
          <div key={`app-${i}`} style={placeBox(box)}>
            <Emphasis target={`app-${i + 1}`}>
              {(e) => (
                <ServerNode
                  label={named || hasEmphasis ? `App-${i + 1}` : "Server"}
                  previousLabel={hasEmphasis ? "Server" : undefined}
                  labelChangeFrame={hasEmphasis ? APP_NAME_FRAMES[i] : undefined}
                  emphasis={e}
                  tag=""
                  state={appActive(i) ? "active" : "default"}
                  accentColor={SERVER_ACCENT}
                  width={box.w}
                  style={{ height: box.h, justifyContent: "center", alignItems: "center", opacity }}
                />
              )}
            </Emphasis>
          </div>
        );
      })}

      {/* 03A-3: Backend pool bracket + label */}
      <Emphasis target="pool">
        {(e) => <PoolBracket {...POOL_BRACKET} label="Backend pool" startFrame={T_A3} durationInFrames={BRACKET_FRAMES} emphasis={e} />}
      </Emphasis>

      {/* ---------------- PACKET LAYER ---------------- */}
      {activePackets.map((p) => (
        <LabeledPacket
          key={p.id}
          path={p.geo.pathD}
          startFraction={p.startInset / p.geo.length}
          endFraction={stopFraction(p.geo, p.stopInset)}
          easing={PACKET_EASING}
          startFrame={p.start}
          durationInFrames={p.travel}
          holdFrames={p.hold ?? 0}
          label={p.label}
          color={p.color}
          size={p.size}
        />
      ))}
      <RotationPointer
        x={POINTER_X}
        stops={pointerStops}
        moveFrames={POINTER_MOVE}
        opacity={1 - fade(frame, T_B3)}
      />

      {/* ---------------- BADGE / LABEL LAYER ---------------- */}
      {/* 03B: algorithm badge and tags (slot 1: rule / health checks, slot 2: variant / mode) */}
      <Tag x={lb.cx} y={TAG_SLOT_1_Y} label="Algorithm = a rule" target="tag-algorithm" state="secondary" opacity={windowOpacity(frame, T_B1, T_C1)} />
      <Tag x={lb.cx} y={TAG_SLOT_2_Y} label="Round robin" target="tag-round" state="primary" opacity={windowOpacity(frame, T_B2, T_B3)} />
      <Tag x={lb.cx} y={TAG_SLOT_2_Y} label="Least connections" target="tag-least" state="primary" opacity={windowOpacity(frame, T_B3, T_C1)} />

      {/* 03B-3: illustrative open-connection dots (no text about them) */}
      {POOL_BOXES.map((box, i) => {
        const fadeOut = 1 - fade(frame, T_C1);
        if (frame < T_B3 || fadeOut <= 0) return null;
        return Array.from({ length: DOTS[i] }, (_, j) => {
          const p = clamp01(
            getSpringProgress({
              frame,
              fps,
              startFrame: T_B3,
              delay: i * NAME_SWAP_STAGGER * 3 + j * NAME_SWAP_STAGGER,
              config: SPRING_PRESETS.snappy,
            })
          );
          return (
            <div
              key={`dot-${i}-${j}`}
              style={{
                position: "absolute",
                left: box.cx + (j - (DOTS[i] - 1) / 2) * 26 - 7,
                top: box.cy + box.h / 2 - 40,
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: BASE_COLORS.secondary,
                opacity: p * fadeOut,
                transform: `scale(${0.5 + 0.5 * p})`,
                zIndex: 20,
              }}
            />
          );
        });
      })}

      {/* 03C: section tag, mode tag with icon, status chips */}
      <Tag x={lb.cx} y={TAG_SLOT_1_Y} label="Health checks" target="tag-health" state="secondary" opacity={windowOpacity(frame, T_C2)} />
      <Tag
        x={lb.cx}
        y={TAG_SLOT_2_Y}
        label="Active"
        target="tag-active"
        state="primary"
        icon={<TimerIcon size={20} color={BASE_COLORS.primary} />}
        opacity={windowOpacity(frame, T_C3, T_C4)}
      />
      <Tag
        x={lb.cx}
        y={TAG_SLOT_2_Y}
        label="Passive"
        target="tag-passive"
        state="warning"
        icon={<EyeIcon size={20} color={BASE_COLORS.warning} />}
        opacity={windowOpacity(frame, T_C4)}
      />
      {POOL_BOXES.map((box, i) => {
        if (frame < T_C1) return null;
        const c = chipStatus(i);
        const appear = fade(frame, T_C1 + i * ANIMATION_DURATIONS.staggerDelay * 2);
        return (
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
            }}
          >
            <StatusChip status={c.status} previous={c.previous} change={c.change} opacity={appear} />
          </div>
        );
      })}

    </AbsoluteFill>
  );
};

/** The scene with its emphasis track (src/compositions/001-load-balancer/emphasis.ts). */
export const Scene03Explanation: React.FC = () => (
  <EmphasisProvider track={TRACK_03}>
    <Scene03ExplanationInner />
  </EmphasisProvider>
);
