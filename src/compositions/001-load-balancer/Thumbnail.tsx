/**
 * Episode 001 thumbnail (1280 x 720 still): client -> one large load balancer -> three servers,
 * the middle server failed, requests only to the two healthy ones. Shared components and role
 * tokens only; nodes are laid out at a smaller size and scaled up so icons and strokes read at 320 x 180.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { BASE_COLORS, FONT_FAMILIES, FONT_WEIGHTS } from "../../theme";
import { ClientNode, FlowConnection, LoadBalancerNode, NodeBox, ServerNode } from "../../components";

export const THUMB_WIDTH = 1280;
export const THUMB_HEIGHT = 720;
const SAFE = 60;

const CLIENT: NodeBox = { cx: 220, cy: 440, w: 320, h: 200 }; // min node width is 160 (x2 scale)
const LB: NodeBox = { cx: 590, cy: 440, w: 330, h: 300 };
const SERVERS: readonly NodeBox[] = [
  { cx: 1050, cy: 285, w: 320, h: 130 },
  { cx: 1050, cy: 440, w: 320, h: 130 },
  { cx: 1050, cy: 595, w: 320, h: 130 },
];
const SCALE = 2;
const LINE_WIDTH = 7;

/** Lay a node out at 1/SCALE size and scale it up around its own box so icons and strokes stay large. */
const Scaled: React.FC<{ box: NodeBox; children: React.ReactNode }> = ({ box, children }) => (
  <div style={{ position: "absolute", left: box.cx - box.w / 2, top: box.cy - box.h / 2, width: box.w, height: box.h }}>
    <div style={{ width: box.w / SCALE, height: box.h / SCALE, transform: `scale(${SCALE})`, transformOrigin: "0 0" }}>{children}</div>
  </div>
);

const fill = (b: NodeBox): React.CSSProperties => ({ height: b.h / SCALE, justifyContent: "center", alignItems: "center" });

export const Episode001Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
    <div
      style={{
        position: "absolute",
        left: SAFE,
        right: SAFE,
        top: SAFE,
        textAlign: "center",
        fontFamily: FONT_FAMILIES.primary,
        fontWeight: FONT_WEIGHTS.bold,
        fontSize: 124,
        lineHeight: 1,
        letterSpacing: "-0.02em",
        color: BASE_COLORS.text,
        whiteSpace: "nowrap",
      }}
    >
      LOAD BALANCER
    </div>

    <FlowConnection from={{ box: CLIENT, side: "right" }} to={{ box: LB, side: "left" }} strokeWidth={LINE_WIDTH} />
    {[0, 2].map((i) => (
      <FlowConnection
        key={i}
        from={{ box: LB, side: "right", offset: i === 0 ? -60 : 60 }}
        to={{ box: SERVERS[i], side: "left" }}
        type="hvh"
        spineX={LB.cx + LB.w / 2 + 75}
        strokeWidth={LINE_WIDTH}
      />
    ))}

    <Scaled box={CLIENT}>
      <ClientNode label="" tag="" width={CLIENT.w / SCALE} style={fill(CLIENT)} />
    </Scaled>
    <Scaled box={LB}>
      <LoadBalancerNode label="" tag="" width={LB.w / SCALE} style={fill(LB)} />
    </Scaled>
    {SERVERS.map((b, i) => (
      <Scaled key={i} box={b}>
        <ServerNode label="" tag="" state={i === 1 ? "error" : "default"} width={b.w / SCALE} style={fill(b)} />
      </Scaled>
    ))}
  </AbsoluteFill>
);
