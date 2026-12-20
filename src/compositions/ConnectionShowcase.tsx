import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BASE_COLORS, EASING_PRESETS, SPRING_PRESETS, getLinearProgress, getSpringProgress } from "../theme";
import {
  Anchor,
  ClientNode,
  FlowConnection,
  GhostNode,
  LabeledPacket,
  NodeBox,
  ServerNode,
  connectionGeometry,
  mixBox,
  stopFraction,
} from "../components/diagrams";
import { Label } from "../components";

/** Demonstrates the connection system: draw-on, follow, retract, re-route, blocked cap, ghost -> solid. */
const STEP = 60;
const T = {
  drawOn: 10,
  move: STEP,
  retract: STEP * 2,
  insert: STEP * 2 + 20,
  blocked: STEP * 3 + 10,
  ghost: STEP * 4,
} as const;
const DRAW = 20;
const RETRACT = 15;

const A: NodeBox = { cx: 300, cy: 400, w: 240, h: 140 };
const B0: NodeBox = { cx: 1500, cy: 400, w: 240, h: 140 };
const B1: NodeBox = { cx: 1500, cy: 600, w: 240, h: 140 };
const C: NodeBox = { cx: 900, cy: 500, w: 240, h: 140 };
const D: NodeBox = { cx: 1500, cy: 880, w: 240, h: 120 };

export const ConnectionShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const moveP = getSpringProgress({ frame, fps, startFrame: T.move, config: SPRING_PRESETS.smooth });
  const B = mixBox(B0, B1, moveP);
  const cIn = getSpringProgress({ frame, fps, startFrame: T.insert + RETRACT, config: SPRING_PRESETS.snappy });

  const aRight = (box: NodeBox): Anchor => ({ box, side: "right" });
  const toLeft = (box: NodeBox): Anchor => ({ box, side: "left" });

  const direct = { from: aRight(A), to: toLeft(B) };
  const directGeo = connectionGeometry(direct.from, direct.to);
  const dimP = getLinearProgress({ frame, startFrame: T.blocked, durationInFrames: 15 });
  const ghostP = 1 - getLinearProgress({ frame, startFrame: T.ghost + 20, durationInFrames: 30, easing: EASING_PRESETS.easeInOutCubic });

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* Line layer */}
      <FlowConnection
        {...direct}
        appear={{ start: T.drawOn, duration: DRAW }}
        disappear={{ start: T.retract, duration: RETRACT }}
      />
      {frame >= T.insert + RETRACT && (
        <>
          <FlowConnection
            from={aRight(A)}
            to={toLeft(C)}
            appear={{ start: T.insert + RETRACT + 12, duration: DRAW }}
          />
          <FlowConnection
            from={aRight(C)}
            to={toLeft(B)}
            appear={{ start: T.insert + RETRACT + 20, duration: DRAW }}
            dim={dimP}
            capStart={dimP}
          />
        </>
      )}
      <FlowConnection
        from={{ box: A, side: "bottom" }}
        to={{ box: D, side: "left" }}
        type="curved"
        kind="request"
        ghost={ghostP}
        appear={{ start: T.ghost, duration: DRAW }}
      />

      {/* Node layer */}
      <div style={{ position: "absolute", left: A.cx - A.w / 2, top: A.cy - A.h / 2 }}>
        <ClientNode label="A" tag="" width={A.w} style={{ height: A.h }} />
      </div>
      <div style={{ position: "absolute", left: B.cx - B.w / 2, top: B.cy - B.h / 2 }}>
        <ServerNode label="B" tag="" width={B.w} style={{ height: B.h }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: C.cx - C.w / 2,
          top: C.cy - C.h / 2,
          opacity: Math.min(1, cIn),
          transform: `scale(${0.8 + 0.2 * Math.min(1, cIn)})`,
        }}
      >
        <GhostNode label="C" width={C.w} height={C.h} fill={1} />
      </div>
      <div style={{ position: "absolute", left: D.cx - D.w / 2, top: D.cy - D.h / 2 }}>
        <ServerNode label="D" tag="" width={D.w} style={{ height: D.h }} />
      </div>

      {/* Packet layer: follows the live connection geometry (first leg only) */}
      <LabeledPacket
        path={directGeo.pathD}
        startFrame={T.drawOn + DRAW}
        durationInFrames={30}
        endFraction={stopFraction(directGeo, 20)}
        easing={EASING_PRESETS.easeInOutCubic}
        label="GET"
      />

      {/* Labels */}
      <div style={{ position: "absolute", left: 80, top: 60, display: "flex", flexDirection: "column", gap: 8 }}>
        <Label size="body" variant="muted">
          {frame < T.move
            ? "draw-on + packet"
            : frame < T.retract
              ? "B moves: connection follows"
              : frame < T.blocked
                ? "retract, then re-route through C"
                : frame < T.ghost
                  ? "blocked: dim + X cap at the sending end"
                  : "ghost -> solid"}
        </Label>
        <Label size="label" variant="muted" mono>
          {`frame ${frame}`}
        </Label>
      </div>
    </AbsoluteFill>
  );
};
