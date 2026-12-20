import React from "react";
import { EmphasisProvider } from "../../components";
import { TRACK_01 } from "./emphasis";
import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ANIMATION_DURATIONS,
  BASE_COLORS,
  DEFAULT_INTERPOLATE_OPTIONS,
  EASING_PRESETS,
  SEMANTIC_COLORS,
  SPRING_PRESETS,
  getSpringProgress,
} from "../../theme";
import { Badge, Label } from "../../components";
import {
  CAP_INSET,
  CapacityMeter,
  CapacityMeterState,
  FlowConnection,
  GhostNode,
  LabeledPacket,
  ServerNode,
  VisitorsCluster,
  boxLeft,
  boxRight,
  connectionGeometry,
  mix,
  stopFraction,
} from "../../components/diagrams";
import { Shake } from "../../components/effects";
import { LEAD_IN_FRAMES, SCENES, cueVisualStart } from "./cues";
import {
  BALANCER_BETWEEN_BOX,
  CAP_CLEARANCE,
  CrossIcon,
  DRAW_FRAMES,
  FAIL_HOLD,
  PACKET_EASING,
  PACKET_HALF_WIDTH,
  PACKET_SIZE,
  PACKET_TRAVEL,
  REQUEST_LANE_OFFSETS,
  RESPONSE_LANE_OFFSET,
  RETRACT_FRAMES,
  SERVER_START_BOX,
  STATUS_BADGE_STYLE,
  VISITORS_BOX,
  WarningIcon,
  fade,
  placeBox,
} from "./shared";

/* -------------------------------------------------------------------------- */
/* Timing: every scene-local frame comes from cues.ts                          */
/* -------------------------------------------------------------------------- */

const SCENE = SCENES["01"];
export const SCENE_01_FRAMES = SCENE.sequenceFrames;
export const SCENE_01_AUDIO_SRC = "episodes/001-load-balancer/voice/01_hook.wav";

const T_SERVER = cueVisualStart("01", "01-1");
const T_VISITORS = cueVisualStart("01", "01-2");
const T_CONVERGE = cueVisualStart("01", "01-3");
const T_SLOW = cueVisualStart("01", "01-4");
const T_OFFLINE = cueVisualStart("01", "01-5");
const T_BALANCER = cueVisualStart("01", "01-7");
/** Insertion order at 01-7: old lanes retract, the node scales in, then its two ghost connections draw on. */
const T_NODE = T_BALANCER + RETRACT_FRAMES;
const T_GHOST_LANES = T_NODE + ANIMATION_DURATIONS.popIn;

/* Traffic cadence (named parameters; cue times above decide when each phase starts) */
const REQUEST_GAP = { thin: 44, growing: 24, dense: 10, offline: 12 } as const; // frames between packets per lane
const RESPONSE_GAP = { first: 48, steady: 30, slowing: 80 } as const;
const RESPONSE_TRAVEL = { normal: ANIMATION_DURATIONS.packetTravelNormal, slow: 60 } as const;
const LOAD_LEVELS = { start: 0.1, visitors: 0.18, converge: 0.5, slow: 0.62, high: 0.95, offline: 1 } as const;
const LOAD_LIMIT = 0.8;
const CAP_LANE = 1; // one X cap on the converged point (all lanes end there)
const TARGET_RING_RADIUS = 22;

/* -------------------------------------------------------------------------- */
/* Deterministic packet schedules                                              */
/* -------------------------------------------------------------------------- */

interface RequestSpawn {
  id: string;
  lane: number;
  start: number;
  fails: boolean;
}
interface ResponseSpawn {
  id: string;
  start: number;
  duration: number;
}

const requestGap = (t: number): number =>
  Math.round(
    interpolate(
      t,
      [T_VISITORS, T_CONVERGE, T_SLOW, T_OFFLINE, T_BALANCER],
      [REQUEST_GAP.thin, REQUEST_GAP.growing, REQUEST_GAP.dense, REQUEST_GAP.dense, REQUEST_GAP.offline],
      DEFAULT_INTERPOLATE_OPTIONS
    )
  );

const buildRequestSpawns = (): RequestSpawn[] => {
  const spawns: RequestSpawn[] = [];
  REQUEST_LANE_OFFSETS.forEach((_, lane) => {
    let t = T_VISITORS + DRAW_FRAMES + lane * 7;
    // All traffic is gone before the old lanes retract at 01-7.
    while (t + PACKET_TRAVEL + FAIL_HOLD <= T_BALANCER) {
      spawns.push({ id: `req-${lane}-${t}`, lane, start: t, fails: t + PACKET_TRAVEL >= T_OFFLINE });
      t += requestGap(t);
    }
  });
  return spawns;
};

const buildResponseSpawns = (): ResponseSpawn[] => {
  const spawns: ResponseSpawn[] = [];
  let t = T_VISITORS + DRAW_FRAMES + PACKET_TRAVEL;
  for (;;) {
    const duration = Math.round(
      interpolate(t, [T_SLOW, T_OFFLINE], [RESPONSE_TRAVEL.normal, RESPONSE_TRAVEL.slow], DEFAULT_INTERPOLATE_OPTIONS)
    );
    if (t + duration > T_OFFLINE) break; // the response lane goes empty once the Server is offline
    spawns.push({ id: `res-${t}`, start: t, duration });
    const gap = interpolate(
      t,
      [T_VISITORS, T_CONVERGE, T_SLOW, T_OFFLINE],
      [RESPONSE_GAP.first, RESPONSE_GAP.steady, RESPONSE_GAP.steady, RESPONSE_GAP.slowing],
      DEFAULT_INTERPOLATE_OPTIONS
    );
    t += Math.round(gap);
  }
  return spawns;
};

const REQUEST_SPAWNS = buildRequestSpawns();
const RESPONSE_SPAWNS = buildResponseSpawns();

/* -------------------------------------------------------------------------- */
/* Scene                                                                       */
/* -------------------------------------------------------------------------- */

const Scene01HookInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isWarning = frame >= T_SLOW && frame < T_OFFLINE;
  const isOffline = frame >= T_OFFLINE;
  const serverState = isOffline ? "error" : isWarning ? "warning" : "default";
  const meterState: CapacityMeterState = isOffline ? "error" : isWarning ? "warning" : "default";

  const converge = getSpringProgress({ frame, fps, startFrame: T_CONVERGE, config: SPRING_PRESETS.smooth });
  const capPop = getSpringProgress({ frame, fps, startFrame: T_OFFLINE, config: SPRING_PRESETS.snappy });

  const load = interpolate(
    frame,
    [T_SERVER, T_VISITORS, T_CONVERGE, T_SLOW, T_SLOW + ANIMATION_DURATIONS.slide, T_OFFLINE],
    [
      LOAD_LEVELS.start,
      LOAD_LEVELS.visitors,
      LOAD_LEVELS.converge,
      LOAD_LEVELS.slow,
      LOAD_LEVELS.high,
      LOAD_LEVELS.offline,
    ],
    { ...DEFAULT_INTERPOLATE_OPTIONS, easing: EASING_PRESETS.easeOutCubic }
  );

  const targetRing = getSpringProgress({
    frame,
    fps,
    startFrame: T_CONVERGE + ANIMATION_DURATIONS.fast,
    config: SPRING_PRESETS.snappy,
  });
  const targetRingOpacity = Math.max(0, Math.min(1, targetRing)) * (1 - fade(frame, T_OFFLINE));

  const server = SERVER_START_BOX;
  const visitors = VISITORS_BOX;
  const requestAnchors = (lane: number) => ({
    from: { box: visitors, side: "right" as const, offset: REQUEST_LANE_OFFSETS[lane] },
    // Lanes start spread out on the Server edge and converge on ONE point.
    to: { box: server, side: "left" as const, offset: mix(REQUEST_LANE_OFFSETS[lane], 0, converge) },
  });
  const responseAnchors = {
    from: { box: server, side: "left" as const, offset: RESPONSE_LANE_OFFSET },
    to: { box: visitors, side: "right" as const, offset: RESPONSE_LANE_OFFSET },
  };

  const balancerBox = BALANCER_BETWEEN_BOX;
  const labelCenterX = server.cx;

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* Voice-over: starts at scene-local frame LEAD_IN_FRAMES. Added once, here only. */}
      <Sequence from={LEAD_IN_FRAMES} durationInFrames={SCENE.audioFrames} layout="none" name="Voice 01_hook">
        <Html5Audio src={staticFile(SCENE_01_AUDIO_SRC)} />
      </Sequence>

      {/* ---------------- LINE LAYER (below nodes) ---------------- */}
      {REQUEST_LANE_OFFSETS.map((_, lane) => (
        <FlowConnection
          key={`req-${lane}`}
          {...requestAnchors(lane)}
          appear={{ start: T_VISITORS, duration: DRAW_FRAMES }}
          disappear={{ start: T_BALANCER, duration: RETRACT_FRAMES }}
          capEnd={lane === CAP_LANE ? capPop * Number(isOffline) : 0}
          highlight={converge * 0.3}
        />
      ))}

      {/* Response lane: separate, dashed, parallel; gone completely once the Server is offline */}
      <FlowConnection
        {...responseAnchors}
        kind="response"
        appear={{ start: T_VISITORS + DRAW_FRAMES, duration: DRAW_FRAMES }}
        disappear={{ start: T_OFFLINE, duration: RETRACT_FRAMES }}
      />

      {/* 01-7: two ghost connections, attached to the balancer boundary (in left, out right) */}
      <FlowConnection
        from={{ box: visitors, side: "right" }}
        to={{ box: balancerBox, side: "left" }}
        ghost={1}
        appear={{ start: T_GHOST_LANES, duration: DRAW_FRAMES }}
      />
      <FlowConnection
        from={{ box: balancerBox, side: "right" }}
        to={{ box: server, side: "left" }}
        ghost={1}
        appear={{ start: T_GHOST_LANES + ANIMATION_DURATIONS.staggerDelay * 2, duration: DRAW_FRAMES }}
      />

      {/* ---------------- NODE LAYER (opaque cards) ---------------- */}
      <div style={placeBox(visitors)}>
        <VisitorsCluster emphasisTarget="visitors" startFrame={T_VISITORS} width={visitors.w} height={visitors.h} />
      </div>

      <div
        style={{
          position: "absolute",
          left: labelCenterX - 150,
          width: 300,
          top: server.cy - server.h / 2 - 44,
          textAlign: "center",
          opacity: fade(frame, T_SERVER + ANIMATION_DURATIONS.staggerDelay),
        }}
      >
        <Label size="body" variant="muted">
          Online shop
        </Label>
      </div>

      <div style={placeBox(server)}>
        <Shake startFrame={T_OFFLINE} durationInFrames={ANIMATION_DURATIONS.slide} amplitude={8}>
          <ServerNode
            emphasisTarget="server"
            label="Server"
            tag=""
            state={serverState}
            animated
            startFrame={T_SERVER}
            width={server.w}
            style={{ height: server.h, justifyContent: "center", alignItems: "center" }}
          />
        </Shake>
      </div>

      {frame >= T_NODE && (
        <div style={placeBox(balancerBox)}>
          <GhostNode emphasisTarget="lb" label="Load balancer" animated startFrame={T_NODE} width={balancerBox.w} height={balancerBox.h} />
        </div>
      )}

      {/* Single arrow target: ring on the Server boundary, replaced by the X when it fails */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: targetRingOpacity }}
      >
        <circle
          cx={boxLeft(server)}
          cy={server.cy}
          r={TARGET_RING_RADIUS * (0.7 + 0.3 * Math.min(1, targetRing))}
          fill="none"
          stroke={BASE_COLORS.primary}
          strokeWidth={3}
        />
      </svg>

      {/* ---------------- PACKET LAYER ---------------- */}
      {REQUEST_SPAWNS.filter(
        (s) => frame >= s.start && frame <= s.start + PACKET_TRAVEL + (s.fails ? FAIL_HOLD : 0)
      ).map((s) => {
        const { from, to } = requestAnchors(s.lane);
        const geo = connectionGeometry(from, to);
        return (
          <LabeledPacket
            key={s.id}
            path={geo.pathD}
            startFraction={(PACKET_HALF_WIDTH + 2) / geo.length}
            endFraction={stopFraction(geo, s.fails ? CAP_CLEARANCE : PACKET_HALF_WIDTH + 2)}
            easing={PACKET_EASING}
            startFrame={s.start}
            durationInFrames={PACKET_TRAVEL}
            holdFrames={s.fails ? FAIL_HOLD : 0}
            color={s.fails ? SEMANTIC_COLORS.packet.error : SEMANTIC_COLORS.packet.default}
            size={PACKET_SIZE}
          />
        );
      })}

      {RESPONSE_SPAWNS.filter((s) => frame >= s.start && frame <= s.start + s.duration).map((s) => {
        const geo = connectionGeometry(responseAnchors.from, responseAnchors.to);
        return (
          <LabeledPacket
            key={s.id}
            path={geo.pathD}
            startFraction={(PACKET_HALF_WIDTH + 4) / geo.length}
            endFraction={stopFraction(geo, PACKET_HALF_WIDTH + 4)}
            easing={PACKET_EASING}
            startFrame={s.start}
            durationInFrames={s.duration}
            color={SEMANTIC_COLORS.packet.success}
            size={PACKET_SIZE}
          />
        );
      })}

      {/* ---------------- BADGE / LABEL LAYER ---------------- */}
      <div
        style={{
          position: "absolute",
          left: server.cx - server.w / 2,
          top: server.cy + server.h / 2 + 34,
          width: server.w,
          opacity: fade(frame, T_SERVER + ANIMATION_DURATIONS.staggerDelay),
          zIndex: 20,
        }}
      >
        <CapacityMeter level={load} limit={LOAD_LIMIT} state={meterState} width={server.w} />
      </div>
      <div
        style={{
          position: "absolute",
          left: server.cx - server.w / 2,
          top: server.cy + server.h / 2 + 34 + 16 + 28,
          width: server.w,
          display: "flex",
          justifyContent: "center",
          zIndex: 20,
        }}
      >
        {isWarning && (
          <div style={{ opacity: fade(frame, T_SLOW) }}>
            <Badge
              label="Slow"
              state="warning"
              variant="outline"
              icon={<WarningIcon color={BASE_COLORS.warning} />}
              style={STATUS_BADGE_STYLE}
            />
          </div>
        )}
        {isOffline && (
          <div style={{ opacity: fade(frame, T_OFFLINE) }}>
            <Badge
              label="Offline"
              state="error"
              variant="outline"
              icon={<CrossIcon color={BASE_COLORS.error} />}
              style={STATUS_BADGE_STYLE}
            />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** Cap geometry reference (cap sits CAP_INSET in front of the Server edge). */
export const SCENE_01_CAP_INSET = CAP_INSET;
export const SCENE_01_SERVER_RIGHT = boxRight(SERVER_START_BOX);

/** The scene with its emphasis track (src/compositions/001-load-balancer/emphasis.ts). */
export const Scene01Hook: React.FC = () => (
  <EmphasisProvider track={TRACK_01}>
    <Scene01HookInner />
  </EmphasisProvider>
);
