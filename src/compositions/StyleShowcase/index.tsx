/**
 * StyleShowcase: the reference page for the graphics system (docs/STYLE_GUIDE.md, docs/EMPHASIS_GUIDE.md).
 * 720 frames, six pages of 120 frames each:
 *   1 palette by role + solid vs outline      4 label change (Server -> App-1) + focus pulse
 *   2 component states: nodes                 5 sequential list + spotlight
 *   3 component states: pills, cards, meters  6 line grammar (request / response / probe / ghost / blocked)
 * Components receive only `emphasis` / `state`; this file contains no raw colours.
 */
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  ROLE_COLORS,
  ROLE_INK,
  ROLE_ON,
  RoleName,
  EmphasisState,
} from "../../theme";
import {
  Badge,
  CapacityMeter,
  ClientNode,
  EmphasisProvider,
  resolveEmphasis,
  EmphasisTrack,
  EmphasisWindow,
  FlowConnection,
  GhostNode,
  InfoCard,
  LabeledPacket,
  LoadBalancerNode,
  NodeBox,
  PacketPill,
  PoolBracket,
  SegmentedBar,
  ServerNode,
  StatusChip,
  StatusGlyph,
  VisitorsCluster,
  connectionGeometry,
  stopFraction,
  useEmphasis,
} from "../../components";

const PAGE = 120;
const STATES: readonly EmphasisState[] = [
  "idle",
  "dim",
  "focus",
  "done",
  "alert",
];
const COLS = [500, 790, 1080, 1370, 1660] as const;

/* ------------------------------ layout helpers ------------------------------ */
const Title: React.FC<{ title: string; note: string }> = ({ title, note }) => (
  <div style={{ position: "absolute", left: 80, top: 44 }}>
    <div
      style={{
        fontFamily: FONT_FAMILIES.primary,
        fontSize: FONT_SIZES.heading,
        fontWeight: FONT_WEIGHTS.bold,
        color: BASE_COLORS.text,
      }}
    >
      {title}
    </div>
    <div
      style={{
        marginTop: 6,
        fontFamily: FONT_FAMILIES.primary,
        fontSize: FONT_SIZES.label,
        color: BASE_COLORS.muted,
      }}
    >
      {note}
    </div>
  </div>
);

const Caption: React.FC<{
  x: number;
  y: number;
  w?: number;
  children: React.ReactNode;
  color?: string;
  mono?: boolean;
}> = ({ x, y, w = 260, children, color = BASE_COLORS.muted, mono = false }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      fontFamily: mono ? FONT_FAMILIES.code : FONT_FAMILIES.primary,
      fontSize: FONT_SIZES.label,
      fontWeight: FONT_WEIGHTS.medium,
      color,
      lineHeight: 1.3,
    }}
  >
    {children}
  </div>
);

const Cell: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({
  x,
  y,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: "translate(-50%, -50%)",
    }}
  >
    {children}
  </div>
);

const Header: React.FC<{ y: number }> = ({ y }) => (
  <>
    {STATES.map((s, i) => (
      <Cell key={s} x={COLS[i]} y={y}>
        <Badge
          label={s}
          state={
            s === "alert"
              ? "error"
              : s === "focus"
                ? "server"
                : s === "done"
                  ? "success"
                  : "neutral"
          }
          variant="outline"
        />
      </Cell>
    ))}
  </>
);

/* ------------------------------ page 1: palette ------------------------------ */
const ROLE_NOTES: Array<[RoleName, string]> = [
  ["server", "Server / App (cyan outline card, not solid)"],
  ["loadBalancer", "Load balancer (the only solid node)"],
  ["client", "Client / Browser (white outline, no fill)"],
  ["request", "Request line and packet pills (neutral)"],
  ["response", "Response line (dashed teal)"],
  ["success", "Healthy: outlined chip + check + label"],
  ["danger", "Danger / offline: X + label"],
  ["warning", "Warning: ! + label"],
  ["probe", "Probe, pool container, tags (slate)"],
];

const PalettePage: React.FC = () => (
  <AbsoluteFill>
    <Title
      title="Colour by role"
      note="One strong hue per role. Important = solid fill; secondary = outline / line icon. State is never colour alone."
    />
    {ROLE_NOTES.map(([role, note], i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const x = 80 + col * 355;
      const y = 190 + row * 230;
      return (
        <div
          key={role}
          style={{ position: "absolute", left: x, top: y, width: 400 }}
        >
          <div
            style={{
              height: 100,
              borderRadius: 18,
              backgroundColor: ROLE_COLORS[role],
              color: ROLE_ON[role],
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_FAMILIES.code,
              fontSize: FONT_SIZES.body,
              fontWeight: FONT_WEIGHTS.bold,
            }}
          >
            {role}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_FAMILIES.primary,
              fontSize: FONT_SIZES.label,
              color: ROLE_INK[role],
              fontWeight: FONT_WEIGHTS.semiBold,
            }}
          >
            {note}
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: FONT_FAMILIES.code,
              fontSize: FONT_SIZES.badge,
              color: BASE_COLORS.muted,
            }}
          >
            {ROLE_COLORS[role]} · ink {ROLE_INK[role]}
          </div>
        </div>
      );
    })}
    <div
      style={{
        position: "absolute",
        left: 80,
        top: 730,
        display: "flex",
        gap: 40,
        alignItems: "center",
      }}
    >
      <ServerNode
        label="App-1"
        width={260}
        style={{ height: 120, justifyContent: "center", alignItems: "center" }}
      />
      <ClientNode
        label="Browser"
        width={260}
        style={{ height: 120, justifyContent: "center", alignItems: "center" }}
      />
      <Badge label="Round robin" state="primary" />
      <Badge label="GET /health" state="probe" />
      <PacketPill label="req 1" role="client" />
      <PacketPill label="200 OK" role="response" />
      <StatusChip status="healthy" />
      <StatusChip status="unhealthy" />
    </div>
    <Caption x={80} y={880} w={1700}>
      Solid (server, load balancer) = what the story is about. Outline (client,
      data stores, pools) = supporting cast. Status always pairs a colour with
      an icon and a label.
    </Caption>
  </AbsoluteFill>
);

/* ------------------------------ page 2: node states ------------------------------ */
const NodeRow: React.FC<{
  y: number;
  label: string;
  render: (s: EmphasisState) => React.ReactNode;
}> = ({ y, label, render }) => (
  <>
    <Caption x={70} y={y - 14} w={330} mono>
      {label}
    </Caption>
    {STATES.map((s, i) => (
      <Cell key={s} x={COLS[i]} y={y}>
        {render(s)}
      </Cell>
    ))}
  </>
);

const NODE_STYLE: React.CSSProperties = {
  height: 130,
  justifyContent: "center",
  alignItems: "center",
};

const NodeStatesPage: React.FC = () => (
  <AbsoluteFill>
    <Title
      title="Component states: nodes"
      note="idle · dim (receded) · focus (spoken about) · done (already spoken about) · alert (error pulse)"
    />
    <Header y={185} />
    <NodeRow
      y={330}
      label="ServerNode / App"
      render={(s) => (
        <ServerNode
          label="App-1"
          width={240}
          state={s}
          emphasis={1}
          style={NODE_STYLE}
        />
      )}
    />
    <NodeRow
      y={510}
      label="LoadBalancerNode"
      render={(s) => (
        <LoadBalancerNode
          label="Load balancer"
          width={240}
          state={s}
          emphasis={1}
          style={NODE_STYLE}
        />
      )}
    />
    <NodeRow
      y={690}
      label="ClientNode"
      render={(s) => (
        <ClientNode
          label="Browser"
          width={240}
          state={s}
          emphasis={1}
          style={NODE_STYLE}
        />
      )}
    />
    <NodeRow
      y={880}
      label="VisitorsCluster · GhostNode"
      render={(s) =>
        s === "idle" || s === "focus" ? (
          <VisitorsCluster
            count={6}
            columns={3}
            width={240}
            height={150}
            startFrame={-60}
            emphasis={s === "focus" ? 1 : undefined}
          />
        ) : s === "dim" ? (
          <GhostNode
            label="Load balancer"
            width={240}
            height={130}
            fill={0}
            emphasis={1}
          />
        ) : s === "done" ? (
          <GhostNode label="Load balancer" width={240} height={130} fill={1} />
        ) : (
          <ServerNode
            label="App-2"
            width={240}
            state="error"
            style={NODE_STYLE}
          />
        )
      }
    />
  </AbsoluteFill>
);

/* ------------------------------ page 3: other components ------------------------------ */
const POOL_Y = 940;
const OtherStatesPage: React.FC = () => (
  <AbsoluteFill>
    <Title
      title="Component states: pills, cards, meters, pool"
      note="Every component takes `emphasis` (0..1) and an optional `state`; scenes pass nothing else."
    />
    <Header y={170} />
    <NodeRow
      y={250}
      label="Badge (tag pill)"
      render={(s) => (
        <Badge
          label="Round robin"
          state="primary"
          variant="outline"
          emphasis={1}
          emphasisState={s}
        />
      )}
    />
    <NodeRow
      y={330}
      label="PacketPill (request)"
      render={(s) => (
        <PacketPill
          label="req 1"
          role="client"
          emphasis={s === "focus" ? 1 : undefined}
          style={s === "dim" ? { opacity: 0.45 } : undefined}
        />
      )}
    />
    <NodeRow
      y={410}
      label="StatusChip"
      render={(s) => (
        <StatusChip
          status={
            s === "alert" ? "unhealthy" : s === "idle" ? "unknown" : "healthy"
          }
          emphasis={s === "focus" ? 1 : undefined}
        />
      )}
    />
    <NodeRow
      y={500}
      label="CapacityMeter"
      render={(s) => (
        <CapacityMeter
          level={s === "alert" ? 0.92 : 0.55}
          limit={0.8}
          width={220}
          state={s === "alert" ? "error" : "default"}
          label="CPU"
          emphasis={s === "focus" ? 1 : s === "dim" ? undefined : undefined}
          style={s === "dim" ? { opacity: 0.45 } : undefined}
        />
      )}
    />
    <NodeRow
      y={590}
      label="SegmentedBar"
      render={(s) => (
        <SegmentedBar
          segments={8}
          filled={s === "alert" ? 8 : 5}
          width={220}
          emphasis={s === "focus" ? 1 : undefined}
          style={s === "dim" ? { opacity: 0.45 } : undefined}
        />
      )}
    />
    <NodeRow
      y={715}
      label="InfoCard"
      render={(s) => (
        <InfoCard
          title="Health checks"
          width={250}
                    emphasis={s === "idle" ? undefined : resolveEmphasis(1, s)}
          style={{ padding: "14px 18px" }}
        />
      )}
    />
    <Caption x={70} y={POOL_Y - 52} w={330} mono>
      PoolBracket (container)
    </Caption>
    {STATES.map((s, i) => (
      <PoolBracket
        key={s}
        left={COLS[i] - 110}
        top={POOL_Y - 40}
        right={COLS[i] + 110}
        bottom={POOL_Y + 60}
        label="Backend pool"
        startFrame={-90}
        durationInFrames={10}
        emphasis={s === "idle" ? undefined : resolveEmphasis(1, s)}
      />
    ))}
    <Caption x={1710} y={150} w={200}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <StatusGlyph kind="check" size={16} color={ROLE_INK.response} /> icon +
        label
      </span>
    </Caption>
  </AbsoluteFill>
);

/* ------------------------------ page 4: label change ------------------------------ */
const track = (windows: EmphasisWindow[]): EmphasisTrack => windows;
const LABEL_TRACK: EmphasisTrack = track([
  {
    target: "a1",
    state: "focus",
    startFrame: 20,
    endFrame: 44,
    level: "secondary",
  },
  {
    target: "a2",
    state: "focus",
    startFrame: 48,
    endFrame: 72,
    level: "secondary",
  },
  {
    target: "a3",
    state: "focus",
    startFrame: 76,
    endFrame: 100,
    level: "secondary",
  },
]);

const NamedApp: React.FC<{ id: string; n: number; changeAt: number }> = ({
  id,
  n,
  changeAt,
}) => {
  const e = useEmphasis(id);
  return (
    <ServerNode
      label={`App-${n}`}
      previousLabel="Server"
      labelChangeFrame={changeAt}
      emphasis={e}
      width={300}
      style={{ height: 190, justifyContent: "center", alignItems: "center" }}
    />
  );
};

const LabelChangePage: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Title
        title="Label change + focus pulse"
        note="Server -> App-1 on the spoken word: old text slides out, new text slides in with a role-colour flash; the node pulses, rings, pings."
      />
      <EmphasisProvider track={LABEL_TRACK}>
        {[0, 1, 2].map((i) => (
          <Cell key={i} x={460 + i * 500} y={470}>
            <NamedApp
              id={`a${i + 1}`}
              n={i + 1}
              changeAt={LABEL_TRACK[i].startFrame}
            />
          </Cell>
        ))}
      </EmphasisProvider>
      <Caption x={80} y={800} w={1700}>
        frame {frame}: attack 7 · hold while spoken · release 11 · then settle
        in "done". The ping ring and the inner ring come from `emphasis`; the
        label animation from `previousLabel` + `labelChangeFrame`.
      </Caption>
    </AbsoluteFill>
  );
};

/* ------------------------------ page 5: sequential list + spotlight ------------------------------ */
const LIST_TRACK: EmphasisTrack = [
  {
    target: "l1",
    state: "focus",
    startFrame: 12,
    endFrame: 34,
    level: "secondary",
  },
  {
    target: "l2",
    state: "focus",
    startFrame: 38,
    endFrame: 60,
    level: "secondary",
  },
  {
    target: "l3",
    state: "focus",
    startFrame: 64,
    endFrame: 86,
    level: "secondary",
  },
];
/** Separate provider: the spotlight only dims targets of its own track. */
const SPOTLIGHT_TRACK: EmphasisTrack = [
  {
    target: "s-browser",
    state: "focus",
    startFrame: 12,
    endFrame: 34,
    spotlight: true,
  },
  {
    target: "s-lb",
    state: "focus",
    startFrame: 38,
    endFrame: 60,
    spotlight: true,
  },
  {
    target: "s-app",
    state: "focus",
    startFrame: 64,
    endFrame: 86,
    spotlight: true,
  },
  {
    target: "s-app",
    state: "alert",
    startFrame: 92,
    endFrame: 112,
    spotlight: true,
  },
];

const Tracked: React.FC<{
  id: string;
  children: (e: ReturnType<typeof useEmphasis>) => React.ReactNode;
}> = ({ id, children }) => <>{children(useEmphasis(id))}</>;

const ListPage: React.FC = () => (
  <AbsoluteFill>
    <Title
      title="Sequential list and spotlight"
      note="Top: a list read item by item (each on its word, earlier items settle in done). Bottom: spotlight dims the others to 45%; the last step is an alert."
    />
    <EmphasisProvider track={LIST_TRACK}>
      {[0, 1, 2].map((i) => (
        <Cell key={i} x={460 + i * 500} y={330}>
          <Tracked id={`l${i + 1}`}>
            {(e) => (
              <ServerNode
                label={`App-${i + 1}`}
                emphasis={e}
                width={300}
                style={{
                  height: 160,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
            )}
          </Tracked>
        </Cell>
      ))}
    </EmphasisProvider>
    <EmphasisProvider track={SPOTLIGHT_TRACK}>
      <Cell x={460} y={700}>
        <Tracked id="s-browser">
          {(e) => (
            <ClientNode
              label="Browser"
              emphasis={e}
              width={280}
              style={{
                height: 150,
                justifyContent: "center",
                alignItems: "center",
              }}
            />
          )}
        </Tracked>
      </Cell>
      <Cell x={960} y={700}>
        <Tracked id="s-lb">
          {(e) => (
            <LoadBalancerNode
              label="Load balancer"
              emphasis={e}
              width={280}
              style={{
                height: 150,
                justifyContent: "center",
                alignItems: "center",
              }}
            />
          )}
        </Tracked>
      </Cell>
      <Cell x={1460} y={700}>
        <Tracked id="s-app">
          {(e) => (
            <ServerNode
              label="App-1"
              emphasis={e}
              width={280}
              style={{
                height: 150,
                justifyContent: "center",
                alignItems: "center",
              }}
            />
          )}
        </Tracked>
      </Cell>
    </EmphasisProvider>
  </AbsoluteFill>
);

/* ------------------------------ page 6: line grammar ------------------------------ */
const mini = (cx: number, cy: number): NodeBox => ({ cx, cy, w: 170, h: 84 });
const LINE_ROWS = [
  {
    y: 215,
    caption: "request: thin light grey, origin dot, solid arrowhead",
    kind: "request" as const,
  },
  {
    y: 355,
    caption: "response: dashed green, dot at the RESPONDING side",
    kind: "response" as const,
  },
  {
    y: 495,
    caption: "probe: dotted slate (health check)",
    kind: "probe" as const,
  },
  {
    y: 635,
    caption: "ghost: a possible path, dashed and muted",
    kind: "ghost" as const,
  },
  {
    y: 775,
    caption: "blocked: dimmed line, X cap on its own stub",
    kind: "blocked" as const,
  },
  {
    y: 915,
    caption: "emphasis on a line: thicker + glow",
    kind: "emphasis" as const,
  },
];

const LinesPage: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Title
        title="Line grammar"
        note="Each lane has its own origin dot on the node edge. Labels travel with packets; they never sit on a line."
      />
      {LINE_ROWS.map((row) => {
        const a = mini(700, row.y);
        const b = mini(1300, row.y);
        const reverse = row.kind === "response";
        const from = reverse ? b : a;
        const to = reverse ? a : b;
        const sides = {
          from: reverse ? "left" : "right",
          to: reverse ? "right" : "left",
        } as const;
        const geo = connectionGeometry(
          { box: from, side: sides.from },
          { box: to, side: sides.to },
        );
        const hasPacket =
          row.kind === "request" ||
          row.kind === "response" ||
          row.kind === "probe";
        return (
          <React.Fragment key={row.kind}>
            <Caption x={80} y={row.y - 22} w={500}>
              {row.caption}
            </Caption>
            <FlowConnection
              from={{ box: from, side: sides.from }}
              to={{ box: to, side: sides.to }}
              kind={
                row.kind === "response" || row.kind === "probe"
                  ? row.kind
                  : "request"
              }
              ghost={row.kind === "ghost" ? 1 : 0}
              dim={row.kind === "blocked" ? 1 : 0}
              capEnd={row.kind === "blocked" ? 1 : 0}
              capInset={row.kind === "blocked" ? 28 : undefined}
              emphasis={
                row.kind === "emphasis"
                  ? frame % 60 < 30
                    ? 1
                    : 0.2
                  : undefined
              }
              appear={{ start: 6, duration: 18 }}
            />
            <Cell x={a.cx} y={a.cy}>
              <ClientNode
                label="Browser"
                width={a.w}
                style={{
                  height: a.h,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
            </Cell>
            <Cell x={b.cx} y={b.cy}>
              <LoadBalancerNode
                label="Balancer"
                width={b.w}
                style={{
                  height: b.h,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              />
            </Cell>
            {hasPacket && (
              <LabeledPacket
                path={geo.pathD}
                startFraction={0.14}
                endFraction={stopFraction(geo, 80)}
                startFrame={30}
                durationInFrames={50}
                label={
                  row.kind === "response"
                    ? "200 OK"
                    : row.kind === "probe"
                      ? "GET /health"
                      : "req 1"
                }
                role={
                  row.kind === "response"
                    ? "response"
                    : row.kind === "probe"
                      ? "probe"
                      : "client"
                }
              />
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------ composition ------------------------------ */
export const STYLE_SHOWCASE_FRAMES = PAGE * 6;

export const StyleShowcase: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
    <Sequence durationInFrames={PAGE} layout="none" name="Palette">
      <PalettePage />
    </Sequence>
    <Sequence
      from={PAGE}
      durationInFrames={PAGE}
      layout="none"
      name="Node states"
    >
      <NodeStatesPage />
    </Sequence>
    <Sequence
      from={PAGE * 2}
      durationInFrames={PAGE}
      layout="none"
      name="Other states"
    >
      <OtherStatesPage />
    </Sequence>
    <Sequence
      from={PAGE * 3}
      durationInFrames={PAGE}
      layout="none"
      name="Label change"
    >
      <LabelChangePage />
    </Sequence>
    <Sequence
      from={PAGE * 4}
      durationInFrames={PAGE}
      layout="none"
      name="List and spotlight"
    >
      <ListPage />
    </Sequence>
    <Sequence
      from={PAGE * 5}
      durationInFrames={PAGE}
      layout="none"
      name="Line grammar"
    >
      <LinesPage />
    </Sequence>
  </AbsoluteFill>
);
