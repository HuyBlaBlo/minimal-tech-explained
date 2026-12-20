import React from "react";
import { EmphasisProvider } from "../../components";
import { TRACK_02 } from "./emphasis";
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
  RADIUS,
  SEMANTIC_COLORS,
  SPRING_PRESETS,
  getLinearProgress,
  getSpringProgress,
} from "../../theme";
import { Badge, Label } from "../../components";
import {
  CapacityMeter,
  FlowConnection,
  GapMarker,
  GhostNode,
  LabeledPacket,
  NodeBox,
  PoolLane,
  ServerNode,
  VisitorsCluster,
  clamp01,
  connectionGeometry,
  mix,
  mixBox,
  stopFraction,
} from "../../components/diagrams";
import { FadeIn } from "../../components/effects";
import { CUE_LEAD_FRAMES, LEAD_IN_FRAMES, SCENES, cueVisualStart } from "./cues";
import {
  BALANCER_BETWEEN_BOX,
  BALANCER_BOX,
  CAP_CLEARANCE,
  CrossIcon,
  DRAW_FRAMES,
  ENLARGED_SERVER_BOX,
  FAIL_HOLD,
  MARKER_BOX,
  PACKET_EASING,
  PACKET_HALF_WIDTH,
  PACKET_SIZE,
  IDLE_OPACITY,
  PACKET_TRAVEL,
  POOL_BOXES,
  REQUEST_LANE_OFFSETS,
  SERVER_START_BOX,
  STALL_MARKER_OFFSETS,
  STALL_VISITOR_OFFSETS,
  STATUS_BADGE_STYLE,
  VISITORS_BOX,
  WarningIcon,
  fade,
  placeBox,
} from "./shared";

/* -------------------------------------------------------------------------- */
/* Timing: every scene-local frame comes from cues.ts                          */
/* -------------------------------------------------------------------------- */

const SCENE = SCENES["02"];
export const SCENE_02_FRAMES = SCENE.sequenceFrames;
export const SCENE_02_AUDIO_SRC = "episodes/001-load-balancer/voice/02_problem.wav";

const cue = (id: string) => {
  const c = SCENE.cues.find((x) => x.id === id);
  if (!c) {
    throw new Error(`Cue ${id} missing`);
  }
  return c;
};

const T_ENLARGE = cueVisualStart("02", "02-1");
const T_METERS = cueVisualStart("02", "02-2");
const T_BLOCKED = cueVisualStart("02", "02-3");
const T_SPOF = cueVisualStart("02", "02-4");
/** End of the "single point of failure" sentence: the Visitors->Server lanes start retracting here. */
const T_SPOF_END = cue("02-4").audioEndFrame + LEAD_IN_FRAMES - CUE_LEAD_FRAMES;
const T_POOL = cueVisualStart("02", "02-5");
const T_STALL = cueVisualStart("02", "02-6");
const T_BALANCER = cueVisualStart("02", "02-7");

const meterCue = cue("02-2");
/** The three meters are revealed evenly across the spoken cue. */
const METER_STEP = Math.round((meterCue.audioEndFrame - meterCue.audioStartFrame) / 3);
const METER_FILL_FRAMES = ANIMATION_DURATIONS.normal * 2;

/* -------------------------------------------------------------------------- */
/* Layout parameters                                                           */
/* -------------------------------------------------------------------------- */

const METER_WIDTH = ENLARGED_SERVER_BOX.w - 80;
const METER_TOP = 120;
const METER_SPACING = 76;
const METER_LABELS = ["CPU", "Memory", "Connections"] as const;
const METER_LIMIT = 0.8;

const HEADER_BLOCK_HEIGHT = 36 + 12 + 22.5; // BaseNode icon row + gap + label line
const centeredTopPadding = (h: number): number => 16 + (h - 36 - HEADER_BLOCK_HEIGHT) / 2;

const STALL_CAP_INSET = 110;
const STALL_TRAVEL = ANIMATION_DURATIONS.packetTravelFast;
const STALL_STAGGER = ANIMATION_DURATIONS.staggerDelay * 2;
const CAP_LANE = 1;

/* Traffic cadence (named parameters; the cues decide when each phase starts) */
const REQUEST_LANE_GAP = 20;
const REQUEST_LANE_OFFSET = 5;
const STALL_LANE_GAP = 30;

/* -------------------------------------------------------------------------- */
/* Packet schedules                                                            */
/* -------------------------------------------------------------------------- */

interface Spawn {
  id: string;
  lane: number;
  start: number;
}

const buildSpawns = (lanes: number, from: number, until: number, gap: number, travel: number): Spawn[] => {
  const spawns: Spawn[] = [];
  for (let lane = 0; lane < lanes; lane++) {
    for (let t = from + lane * REQUEST_LANE_OFFSET; t + travel + FAIL_HOLD <= until; t += gap) {
      spawns.push({ id: `${lane}-${t}`, lane, start: t });
    }
  }
  return spawns;
};

/** Requests stop at the single server; the lanes retract only after the last packet is done. */
const SERVER_SPAWNS = buildSpawns(REQUEST_LANE_OFFSETS.length, T_BLOCKED + DRAW_FRAMES, T_SPOF_END, REQUEST_LANE_GAP, PACKET_TRAVEL);
/** Requests stall right behind the Visitors boundary (X cap at the sending end). */
const STALL_SPAWNS = buildSpawns(
  STALL_VISITOR_OFFSETS.length,
  T_STALL + DRAW_FRAMES + STALL_STAGGER * 2,
  T_BALANCER,
  STALL_LANE_GAP,
  STALL_TRAVEL
);

/* -------------------------------------------------------------------------- */
/* Scene                                                                       */
/* -------------------------------------------------------------------------- */

const Scene02ProblemInner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pEnlarge = getSpringProgress({ frame, fps, startFrame: T_ENLARGE, config: SPRING_PRESETS.smooth });
  const pPool = getSpringProgress({ frame, fps, startFrame: T_POOL, config: SPRING_PRESETS.smooth });
  const server: NodeBox = mixBox(mixBox(SERVER_START_BOX, ENLARGED_SERVER_BOX, pEnlarge), POOL_BOXES[0], pPool);
  const visitors = VISITORS_BOX;

  const serverState =
    frame < T_ENLARGE ? "error" : frame < T_SPOF ? "default" : frame < T_POOL ? "error" : "default";
  const headerTop = mix(centeredTopPadding(server.h), 28, pEnlarge * (1 - pPool));

  // "?" marker in the empty balancer slot, which morphs into the ghost Load balancer at 02-7.
  const morph = getSpringProgress({ frame, fps, startFrame: T_BALANCER, config: SPRING_PRESETS.smooth });
  const slotBox = mixBox(MARKER_BOX, BALANCER_BOX, clamp01(morph));
  const capPop = getSpringProgress({ frame, fps, startFrame: T_BLOCKED + DRAW_FRAMES, config: SPRING_PRESETS.snappy });
  const stallCapPop = getSpringProgress({
    frame,
    fps,
    startFrame: T_STALL + DRAW_FRAMES + STALL_STAGGER * 2,
    config: SPRING_PRESETS.snappy,
  });

  // Scene 01 end state (match cut): ghost Load balancer in between, retracts in the lead-in.
  const oldBalancer = BALANCER_BETWEEN_BOX;
  const oldBalancerOpacity = 1 - fade(frame, LEAD_IN_FRAMES);
  const oldRemnants = 1 - fade(frame, T_ENLARGE);

  const spofIn = clamp01(getSpringProgress({ frame, fps, startFrame: T_SPOF, config: SPRING_PRESETS.snappy }));
  // Highlight, badge and meters hold until the sentence ends, then fade with the lanes, before the card moves.
  const spofOpacity = spofIn * (1 - fade(frame, T_SPOF_END, T_POOL - T_SPOF_END));
  const meterOpacity = 1 - fade(frame, T_SPOF_END, T_POOL - T_SPOF_END);

  const serverLaneAnchors = (lane: number) => ({
    from: { box: visitors, side: "right" as const, offset: REQUEST_LANE_OFFSETS[lane] },
    to: { box: server, side: "left" as const },
  });
  const stallAnchors = (lane: number) => ({
    from: { box: visitors, side: "right" as const, offset: STALL_VISITOR_OFFSETS[lane] },
    to: { box: slotBox, side: "left" as const, offset: STALL_MARKER_OFFSETS[lane] },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* Voice-over: starts at scene-local frame LEAD_IN_FRAMES. Added once, here only. */}
      <Sequence from={LEAD_IN_FRAMES} durationInFrames={SCENE.audioFrames} layout="none" name="Voice 02_problem">
        <Html5Audio src={staticFile(SCENE_02_AUDIO_SRC)} />
      </Sequence>

      {/* ---------------- LINE LAYER ---------------- */}
      {/* Match cut: Scene 01's two ghost connections retract in the lead-in, before their nodes fade */}
      {frame < LEAD_IN_FRAMES && (
        <>
          <FlowConnection
            from={{ box: visitors, side: "right" }}
            to={{ box: oldBalancer, side: "left" }}
            ghost={1}
            disappear={{ start: 0, duration: LEAD_IN_FRAMES }}
          />
          <FlowConnection
            from={{ box: oldBalancer, side: "right" }}
            to={{ box: SERVER_START_BOX, side: "left" }}
            ghost={1}
            disappear={{ start: 0, duration: LEAD_IN_FRAMES }}
          />
        </>
      )}

      {/* 02-3: lanes anchor to the enlarged Server boundary; retract BEFORE the card moves (02-5) */}
      {REQUEST_LANE_OFFSETS.map((_, lane) => (
        <FlowConnection
          key={`srv-${lane}`}
          {...serverLaneAnchors(lane)}
          appear={{ start: T_BLOCKED, duration: DRAW_FRAMES }}
          disappear={{ start: T_SPOF_END, duration: T_POOL - T_SPOF_END }}
          capEnd={lane === CAP_LANE ? capPop : 0}
        />
      ))}

      {/* 02-6 / 02-7: short dimmed lanes toward the "?" slot, which then turn into ghost lanes */}
      {STALL_VISITOR_OFFSETS.map((_, lane) => (
        <FlowConnection
          key={`stall-${lane}`}
          {...stallAnchors(lane)}
          appear={{ start: T_STALL + STALL_STAGGER * lane, duration: DRAW_FRAMES }}
          dim={1 - clamp01(morph)}
          ghost={clamp01(morph)}
          capStart={stallCapPop * (1 - clamp01(morph * 2))}
          capInset={STALL_CAP_INSET}
        />
      ))}

      {/* Possible paths (not live traffic): balancer -> each server, request lane only, ghost style */}
      {POOL_BOXES.map((_, i) => (
        <PoolLane
          key={`ghost-${i}`}
          index={i}
          role="request"
          balancer={slotBox}
          pool={POOL_BOXES}
          ghost={1}
          appear={{
            start: T_BALANCER + ANIMATION_DURATIONS.slide + i * ANIMATION_DURATIONS.staggerDelay,
            duration: DRAW_FRAMES,
          }}
        />
      ))}

      {/* ---------------- NODE LAYER ---------------- */}
      <div style={placeBox(visitors)}>
        <VisitorsCluster startFrame={-SCENE.sequenceFrames} width={visitors.w} height={visitors.h} />
      </div>

      {oldBalancerOpacity > 0 && (
        <div style={placeBox(oldBalancer)}>
          <GhostNode label="Load balancer" width={oldBalancer.w} height={oldBalancer.h} opacity={oldBalancerOpacity} />
        </div>
      )}

      {/* Scene 01 remnants that fade as the Server card enlarges: label, small meter, Offline badge */}
      {frame < T_ENLARGE + ANIMATION_DURATIONS.fast && (
        <>
          <div
            style={{
              position: "absolute",
              left: server.cx - 150,
              width: 300,
              top: server.cy - server.h / 2 - 44,
              textAlign: "center",
              opacity: oldRemnants,
            }}
          >
            <Label size="body" variant="muted">
              Online shop
            </Label>
          </div>
          <div
            style={{
              position: "absolute",
              left: server.cx - server.w / 2,
              top: server.cy + server.h / 2 + 34,
              width: server.w,
              opacity: oldRemnants,
              zIndex: 20,
            }}
          >
            <CapacityMeter level={1} limit={METER_LIMIT} state="error" width={server.w} />
          </div>
          <div
            style={{
              position: "absolute",
              left: server.cx - server.w / 2,
              top: server.cy + server.h / 2 + 34 + 16 + 28,
              width: server.w,
              display: "flex",
              justifyContent: "center",
              opacity: oldRemnants,
              zIndex: 20,
            }}
          >
            <Badge label="Offline" state="error" variant="outline" icon={<CrossIcon color={BASE_COLORS.error} />} style={STATUS_BADGE_STYLE} />
          </div>
        </>
      )}

      {/* The one Server: same card as Scene 01, enlarged (02A), then shrunk to the top pool slot (02B) */}
      <div style={placeBox(server)}>
        <ServerNode
          emphasisTarget="server"
          label="Server"
          tag=""
          state={serverState}
          width={server.w}
          style={{ height: server.h, justifyContent: "flex-start", alignItems: "center", paddingTop: headerTop }}
        />
      </div>

      {/* 02-5: two new idle servers in the pool slots (no lines to them yet) */}
      {[1, 2].map((slot) => (
        <div key={`pool-${slot}`} style={placeBox(POOL_BOXES[slot])}>
          <FadeIn
            startFrame={T_POOL + slot * ANIMATION_DURATIONS.staggerDelay * 2}
            durationInFrames={ANIMATION_DURATIONS.normal}
            translateY={12}
          >
            <ServerNode
              emphasisTarget={`pool-${slot}`}
              label="Server"
              tag=""
              width={POOL_BOXES[slot].w}
              style={{ height: POOL_BOXES[slot].h, justifyContent: "center", alignItems: "center", opacity: IDLE_OPACITY }}
            />
          </FadeIn>
        </div>
      ))}

      {/* 02-6: "?" marks the empty slot; 02-7: it morphs into the ghost Load balancer */}
      <GapMarker x={MARKER_BOX.cx} y={MARKER_BOX.cy} size={MARKER_BOX.w} startFrame={T_STALL} endFrame={T_BALANCER} />
      {frame >= T_BALANCER && (
        <div style={placeBox(slotBox)}>
          <GhostNode
            emphasisTarget="lb"
            label="Load balancer"
            width={slotBox.w}
            height={slotBox.h}
            opacity={clamp01((morph - 0.25) / 0.5)}
          />
        </div>
      )}

      {/* 02-4: highlighted outline around the Server */}
      {frame >= T_SPOF && spofOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: server.cx - server.w / 2 - 12,
            top: server.cy - server.h / 2 - 12,
            width: server.w + 24,
            height: server.h + 24,
            boxSizing: "border-box",
            border: `3px solid ${BASE_COLORS.error}`,
            borderRadius: RADIUS.xl,
            opacity: spofOpacity,
            pointerEvents: "none",
          }}
        />
      )}

      {/* ---------------- PACKET LAYER ---------------- */}
      {SERVER_SPAWNS.filter((s) => frame >= s.start && frame <= s.start + PACKET_TRAVEL + FAIL_HOLD).map((s) => {
        const { from, to } = serverLaneAnchors(s.lane);
        const geo = connectionGeometry(from, to);
        return (
          <LabeledPacket
            key={`p-${s.id}`}
            path={geo.pathD}
            startFraction={(PACKET_HALF_WIDTH + 2) / geo.length}
            endFraction={stopFraction(geo, CAP_CLEARANCE)}
            easing={PACKET_EASING}
            startFrame={s.start}
            durationInFrames={PACKET_TRAVEL}
            holdFrames={FAIL_HOLD}
            color={SEMANTIC_COLORS.packet.error}
            size={PACKET_SIZE}
          />
        );
      })}
      {STALL_SPAWNS.filter((s) => frame >= s.start && frame <= s.start + STALL_TRAVEL + FAIL_HOLD).map((s) => {
        const { from, to } = stallAnchors(s.lane);
        const geo = connectionGeometry(from, to);
        return (
          <LabeledPacket
            key={`s-${s.id}`}
            path={geo.pathD}
            startFraction={(PACKET_HALF_WIDTH + 2) / geo.length}
            endFraction={(STALL_CAP_INSET - 16 - PACKET_HALF_WIDTH - 2) / geo.length}
            easing={PACKET_EASING}
            startFrame={s.start}
            durationInFrames={STALL_TRAVEL}
            holdFrames={FAIL_HOLD}
            color={SEMANTIC_COLORS.packet.error}
            size={PACKET_SIZE}
          />
        );
      })}

      {/* ---------------- BADGE / LABEL LAYER ---------------- */}
      {/* 02-2: three meters inside the enlarged card, revealed one at a time */}
      {frame >= T_METERS && meterOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: server.cx - METER_WIDTH / 2,
            top: server.cy - server.h / 2 + METER_TOP,
            width: METER_WIDTH,
            opacity: meterOpacity,
            zIndex: 20,
          }}
        >
          {METER_LABELS.map((name, i) => {
            const start = T_METERS + i * METER_STEP;
            const fill = getLinearProgress({
              frame,
              startFrame: start,
              durationInFrames: METER_FILL_FRAMES,
              easing: EASING_PRESETS.easeOutCubic,
            });
            return (
              <div
                key={name}
                style={{ position: "absolute", left: 0, top: i * METER_SPACING, width: METER_WIDTH, opacity: fade(frame, start) }}
              >
                <CapacityMeter
                  emphasisTarget={`meter-${i}`}
                  label={name}
                  limitLabel="Limit"
                  level={fill * METER_LIMIT}
                  limit={METER_LIMIT}
                  state={fill >= 1 ? "warning" : "default"}
                  width={METER_WIDTH}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* 02-4: "Single point of failure" badge */}
      {frame >= T_SPOF && spofOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            left: server.cx - 200,
            width: 400,
            top: server.cy - server.h / 2 - 12 - 14 - 44,
            display: "flex",
            justifyContent: "center",
            opacity: spofOpacity,
            zIndex: 20,
          }}
        >
          <Badge
            emphasisTarget="spof"
            label="Single point of failure"
            state="error"
            variant="outline"
            icon={<WarningIcon color={BASE_COLORS.error} />}
            style={STATUS_BADGE_STYLE}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

/** The scene with its emphasis track (src/compositions/001-load-balancer/emphasis.ts). */
export const Scene02Problem: React.FC = () => (
  <EmphasisProvider track={TRACK_02}>
    <Scene02ProblemInner />
  </EmphasisProvider>
);
