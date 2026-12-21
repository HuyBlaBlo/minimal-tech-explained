import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LAYOUT,
  STATUS_TAG_ROLE,
  StatusTagKind,
  ZONE_TONES,
} from "../../theme";
import {
  BaseNode,
  ConnectionAudit,
  FlowConnection,
  NodeBox,
  ServerNode,
  DatabaseNode,
  APINode,
} from "../../components/diagrams";
import {
  Emphasis,
  EmphasisProvider,
  EmphasisTrack,
} from "../../components/emphasis";
import {
  BrowserWindow,
  CacheTable,
  ComponentCard,
  DataItem,
  IconNode,
  LaneTree,
  StatusTag,
  TECH_ICON_NAMES,
  TableRow,
  TechIcon,
  TechIconName,
  TtlBar,
  VersionCompare,
  ZoomCallout,
  Zone,
  bypassVia,
  branchGeometry,
  trunkGeometry,
  chainGeometry,
  itemClearFraction,
  LineLabel,
  routeGeometry,
  cardHeight,
  tableWidth,
  tableHeight,
} from "../../components/dataflow";

/** Specimen lengths (frames) and where each starts in the composition. */
export const SPECIMENS = [
  { id: "A", name: "Zones, trunk, lanes, bypass, tags", frames: 240 },
  { id: "B", name: "Architecture recap and status tags", frames: 150 },
  { id: "C", name: "Icon sheet: idle and focus", frames: 90 },
  { id: "D", name: "Browser window with cache table", frames: 330 },
  { id: "E", name: "Zoom callout and TTL bar", frames: 210 },
  { id: "F", name: "Fresh versus stale", frames: 150 },
] as const;
export const SPECIMEN_STARTS: number[] = SPECIMENS.map((_, i) =>
  SPECIMENS.slice(0, i).reduce((a, s) => a + s.frames, 0),
);
export const CACHING_SHOWCASE_FRAMES = SPECIMENS.reduce(
  (a, s) => a + s.frames,
  0,
);

const boxOf = (cx: number, cy: number, w = 240, h = 120): NodeBox => ({
  cx,
  cy,
  w,
  h,
});
const rectOf = (b: NodeBox) => ({
  x: b.cx - b.w / 2,
  y: b.cy - b.h / 2,
  width: b.w,
  height: b.h,
});
const place = (b: NodeBox): React.CSSProperties => ({
  position: "absolute",
  left: b.cx - b.w / 2,
  top: b.cy - b.h / 2,
  ["--flow-node" as string]: "1",
});

const Caption: React.FC<{ id: string; name: string }> = ({ id, name }) => (
  <div
    style={{
      position: "absolute",
      left: LAYOUT.safeZone.x,
      top: 40,
      fontFamily: FONT_FAMILIES.primary,
      fontSize: FONT_SIZES.bodyLarge,
      fontWeight: FONT_WEIGHTS.semiBold,
      color: BASE_COLORS.muted,
      display: "flex",
      gap: 14,
    }}
  >
    <span style={{ fontFamily: FONT_FAMILIES.code, color: BASE_COLORS.text }}>
      {id}
    </span>
    {name}
  </div>
);

/* ---------------------------------- A ---------------------------------- */
const A_TRACK: EmphasisTrack = [
  { target: "app", state: "focus", startFrame: 14, endFrame: 56 },
  { target: "lane-a", state: "focus", startFrame: 76, endFrame: 112 },
  { target: "cache", state: "focus", startFrame: 118, endFrame: 160 },
  { target: "bypass", state: "focus", startFrame: 166, endFrame: 200 },
  {
    target: "db",
    state: "alert",
    startFrame: 206,
    endFrame: 236,
    level: "secondary",
  },
];
const APP = boxOf(330, 560);
const CACHE = boxOf(1120, 330);
const SERVICE = boxOf(1120, 560);
const DB = boxOf(1120, 790);
const GATEWAY = boxOf(1640, 560);
const JUNCTION = { x: 700, y: 560 };
const LANES = [
  {
    id: "lane-a",
    leave: "top" as const,
    to: { box: CACHE, side: "left" as const },
    label: "lane A",
    labelSide: "above" as const,
    labelAt: 0.74,
    emphasisTarget: "lane-a",
  },
  {
    id: "lane-b",
    leave: "right" as const,
    to: { box: SERVICE, side: "left" as const },
    label: "lane B",
    labelSide: "below" as const,
    labelAt: 0.5,
  },
  {
    id: "lane-c",
    leave: "bottom" as const,
    to: { box: DB, side: "left" as const },
    label: "lane C",
    labelSide: "below" as const,
    labelAt: 0.74,
  },
];
const BYPASS_FROM = { box: APP, side: "top" as const };
const BYPASS_TO = { box: GATEWAY, side: "top" as const };
const BYPASS_VIA = bypassVia(
  { x: APP.cx, y: APP.cy - APP.h / 2 },
  { x: GATEWAY.cx, y: GATEWAY.cy - GATEWAY.h / 2 },
  150,
);

const SpecimenA: React.FC = () => {
  const laneA = branchGeometry(JUNCTION, LANES[0]);
  const ride = chainGeometry(
    trunkGeometry({ box: APP, side: "right" }, JUNCTION),
    laneA,
  );
  const clear = itemClearFraction(ride, "product:42");
  const bypass = routeGeometry(BYPASS_FROM, BYPASS_TO, BYPASS_VIA);
  return (
    <EmphasisProvider track={A_TRACK} spotlight>
      <Zone
        wrap={[rectOf(APP)]}
        label="Application"
        tone="server"
        startFrame={0}
        padding={44}
        labelRoom={44}
      />
      <Zone
        wrap={[rectOf(CACHE), rectOf(SERVICE), rectOf(DB)]}
        label="Data tier"
        tone="cache"
        dashed
        startFrame={4}
        padding={36}
        labelRoom={44}
      />
      <div style={place(APP)}>
        <ServerNode
          label="App"
          width={APP.w}
          style={{ height: APP.h }}
          emphasisTarget="app"
        />
      </div>
      <div style={place(CACHE)}>
        <BaseNode
          label="Cache"
          icon={<TechIcon name="cache" size={28} />}
          role="cache"
          tag=""
          width={CACHE.w}
          style={{ height: CACHE.h }}
          emphasisTarget="cache"
        />
      </div>
      <div style={place(SERVICE)}>
        <BaseNode
          label="Service"
          icon={<TechIcon name="serverStack" size={28} />}
          role="neutral"
          width={SERVICE.w}
          style={{ height: SERVICE.h }}
          emphasisTarget="service"
        />
      </div>
      <div style={place(DB)}>
        <DatabaseNode
          label="Database"
          tag=""
          width={DB.w}
          style={{ height: DB.h }}
          emphasisTarget="db"
        />
      </div>
      <div style={place(GATEWAY)}>
        <APINode
          label="Gateway"
          tag=""
          width={GATEWAY.w}
          style={{ height: GATEWAY.h }}
          emphasisTarget="gateway"
        />
      </div>

      <LaneTree
        source={{ box: APP, side: "right" }}
        junction={JUNCTION}
        branches={LANES}
        startFrame={6}
        stagger={8}
      />
      <Emphasis target="bypass">
        {(e) => (
          <FlowConnection
            from={BYPASS_FROM}
            to={BYPASS_TO}
            via={BYPASS_VIA}
            kind="probe"
            appear={{ start: 52, duration: 28 }}
            emphasis={e}
            originDot={false}
          />
        )}
      </Emphasis>
      <LineLabel
        geometry={bypass}
        text="bypass"
        at={0.5}
        side="above"
        startFrame={80}
      />

      <StatusTag
        kind="hit"
        startFrame={124}
        style={{
          position: "absolute",
          left: CACHE.cx + CACHE.w / 2 + 62,
          top: CACHE.cy - 20,
        }}
      />
      <StatusTag
        kind="miss"
        startFrame={124}
        style={{
          position: "absolute",
          left: SERVICE.cx + SERVICE.w / 2 + 62,
          top: SERVICE.cy - 20,
        }}
      />
      <DataItem
        geometry={ride}
        keyLabel="product:42"
        startFrame={84}
        durationInFrames={40}
        from={clear}
        to={1 - clear}
        leaveGhost
        absorb
      />
    </EmphasisProvider>
  );
};

/* ---------------------------------- B ---------------------------------- */
const CARD_W = 360;
const CARD_GAP = 96;
const CARDS = [
  {
    icon: "browser" as TechIconName,
    title: "Client",
    subtitle: "request",
    role: "client" as const,
    chips: ["Page", "Click"],
  },
  {
    icon: "serverStack" as TechIconName,
    title: "App",
    subtitle: "logic",
    role: "server" as const,
    chips: ["Handler", "Check cache", "Fill cache"],
  },
  {
    icon: "cache" as TechIconName,
    title: "Cache",
    subtitle: "fast copies",
    role: "cache" as const,
    chips: [
      { label: "Key", icon: "search" as TechIconName },
      "Value",
      { label: "TTL", icon: "clock" as TechIconName },
      "Eviction",
    ],
  },
  {
    icon: "database" as TechIconName,
    title: "Database",
    subtitle: "source of truth",
    role: "neutral" as const,
    chips: ["Tables", "Queries"],
  },
];
const SpecimenB: React.FC = () => {
  const left0 =
    (LAYOUT.width - (CARDS.length * CARD_W + (CARDS.length - 1) * CARD_GAP)) /
    2;
  const top = 250;
  const boxes = CARDS.map((c, i) => {
    const h = cardHeight("full", c.chips, CARD_W);
    return { x: left0 + i * (CARD_W + CARD_GAP), y: top, w: CARD_W, h };
  });
  const row = Math.max(...boxes.map((b) => b.h));
  const kinds: StatusTagKind[] = ["hit", "miss", "stale", "expired", "evicted"];
  return (
    <>
      {CARDS.map((c, i) => (
        <ComponentCard
          key={c.title}
          left={boxes[i].x}
          top={top}
          width={CARD_W}
          icon={c.icon}
          title={c.title}
          subtitle={c.subtitle}
          role={c.role}
          chips={c.chips}
          startFrame={i * 6}
          state={i === 2 && true ? "focus" : undefined}
        />
      ))}
      {CARDS.slice(0, -1).map((c, i) => (
        <FlowConnection
          key={c.title}
          from={{
            box: boxOf(
              boxes[i].x + CARD_W / 2,
              top + boxes[i].h / 2,
              CARD_W,
              boxes[i].h,
            ),
            side: "right",
          }}
          to={{
            box: boxOf(
              boxes[i + 1].x + CARD_W / 2,
              top + boxes[i + 1].h / 2,
              CARD_W,
              boxes[i + 1].h,
            ),
            side: "left",
          }}
          appear={{ start: 24 + i * 8, duration: 14 }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: left0,
          top: top + row + 90,
          display: "flex",
          gap: 28,
          alignItems: "center",
        }}
      >
        {kinds.map((k, i) => (
          <StatusTag key={k} kind={k} startFrame={50 + i * 6} />
        ))}
        <span
          style={{
            fontFamily: FONT_FAMILIES.code,
            fontSize: FONT_SIZES.label,
            color: BASE_COLORS.muted,
          }}
        >
          roles: {kinds.map((k) => STATUS_TAG_ROLE[k]).join(" / ")}
        </span>
      </div>
      {ZONE_TONES.map((t, i) => (
        <Zone
          key={t}
          left={left0 + i * 250}
          top={top + row + 170}
          width={220}
          height={110}
          label={t}
          tone={t}
          dashed={i % 2 === 1}
          startFrame={70 + i * 6}
        />
      ))}
    </>
  );
};

/* ---------------------------------- C ---------------------------------- */
const roleOfIcon = (n: TechIconName) =>
  n === "cache"
    ? ("cache" as const)
    : n === "server" || n === "serverStack"
      ? ("server" as const)
      : ("neutral" as const);
const SpecimenC: React.FC = () => {
  const perRow = 9;
  const cellW = 188;
  const left0 = (LAYOUT.width - perRow * cellW) / 2;
  const rows: Array<{ state?: "focus"; top: number }> = [
    { top: 150 },
    { top: 330 },
    { top: 570, state: "focus" },
    { top: 750, state: "focus" },
  ];
  return (
    <>
      {rows.map((r, ri) => {
        const names = TECH_ICON_NAMES.slice(
          (ri % 2) * perRow,
          (ri % 2) * perRow + perRow,
        );
        return names.map((n, i) => (
          <div
            key={`${ri}-${n}`}
            style={{
              position: "absolute",
              left: left0 + i * cellW,
              top: r.top,
              width: cellW,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <IconNode
              icon={n}
              label={n}
              role={roleOfIcon(n)}
              size="lg"
              state={r.state}
              startFrame={ri * 4 + i}
            />
          </div>
        ));
      })}
      <div
        style={{
          position: "absolute",
          left: LAYOUT.safeZone.x,
          top: 520,
          fontFamily: FONT_FAMILIES.code,
          fontSize: FONT_SIZES.label,
          color: BASE_COLORS.muted,
        }}
      >
        focus state
      </div>
    </>
  );
};

/* ---------------------------------- D ---------------------------------- */
const D_ROWS: TableRow[] = [
  {
    id: "r1",
    cells: { key: "user:7", value: "profile", ttl: "short" },
    enterFrame: 24,
    events: [
      { frame: 150, state: "hit" },
      { frame: 270, state: "evicted" },
    ],
  },
  {
    id: "r2",
    cells: { key: "product:42", value: "details", ttl: "medium" },
    enterFrame: 44,
    events: [{ frame: 180, state: "stale" }],
  },
  {
    id: "r3",
    cells: { key: "page:home", value: "html", ttl: "short" },
    enterFrame: 64,
    events: [{ frame: 210, state: "expired" }],
  },
  {
    id: "r4",
    cells: { key: "cart:3", value: "items", ttl: "long" },
    enterFrame: 232,
  },
  {
    id: "r5",
    cells: { key: "feed:top", value: "list", ttl: "medium" },
    enterFrame: 248,
  },
];
const D_TRACK: EmphasisTrack = [
  { target: "table", state: "focus", startFrame: 140, endFrame: 200 },
  { target: "window", state: "focus", startFrame: 8, endFrame: 22 },
  {
    target: "table",
    state: "alert",
    startFrame: 262,
    endFrame: 300,
    level: "secondary",
  },
];
const SpecimenD: React.FC = () => {
  const cols = tableWidth(
    [
      { key: "a", label: "", width: 250 },
      { key: "b", label: "", width: 250 },
      { key: "c", label: "", width: 190 },
    ],
    true,
  );
  const rowsMax = 5;
  const th = tableHeight(rowsMax);
  const winW = cols + 80;
  const winH = 120 + th + 80;
  const left = (LAYOUT.width - winW) / 2;
  return (
    <EmphasisProvider track={D_TRACK} spotlight>
      <BrowserWindow
        left={left}
        top={150}
        width={winW}
        height={winH}
        tabLabel="Page"
        addressText="example.test/page"
        typeStart={4}
        emphasisTarget="window"
      >
        <CacheTable
          left={40}
          top={40}
          maxRows={rowsMax}
          rows={D_ROWS}
          emphasisTarget="table"
          startFrame={14}
        />
      </BrowserWindow>
    </EmphasisProvider>
  );
};

/* ---------------------------------- E ---------------------------------- */
const SpecimenE: React.FC = () => {
  const panelW = tableWidth(
    [
      { key: "a", label: "", width: 250 },
      { key: "b", label: "", width: 250 },
      { key: "c", label: "", width: 190 },
    ],
    true,
  );
  const panel = { x: 880, y: 230, width: panelW, height: tableHeight(4) };
  const rows: TableRow[] = [
    {
      id: "e1",
      cells: { key: "user:7", value: "profile", ttl: "short" },
      enterFrame: 30,
    },
    {
      id: "e2",
      cells: { key: "product:42", value: "details", ttl: "medium" },
      enterFrame: 40,
    },
    {
      id: "e3",
      cells: { key: "page:home", value: "html", ttl: "short" },
      enterFrame: 50,
    },
    {
      id: "e4",
      cells: { key: "cart:3", value: "items", ttl: "long" },
      enterFrame: 60,
    },
  ];
  return (
    <>
      <ZoomCallout
        sourceCenter={{ x: 400, y: 410 }}
        icon="cache"
        role="cache"
        label="Cache"
        panel={panel}
        startFrame={4}
      >
        <CacheTable left={0} top={0} maxRows={4} rows={rows} startFrame={0} />
      </ZoomCallout>
      <TtlBar
        left={880}
        top={700}
        width={420}
        drainStart={50}
        drainFrames={120}
        label="TTL"
        startFrame={20}
      />
      <TtlBar
        left={1380}
        top={700}
        width={420}
        drainStart={0}
        drainFrames={1}
        label="TTL"
        sourced
        startFrame={20}
        state="dim"
      />
    </>
  );
};

/* ---------------------------------- F ---------------------------------- */
const SpecimenF: React.FC = () => (
  <>
    <VersionCompare
      left={330}
      top={170}
      fresh={{
        title: "Database",
        icon: "database",
        role: "neutral",
        version: "v2",
        value: "name: new",
      }}
      stale={{
        title: "Cache",
        icon: "cache",
        role: "cache",
        version: "v1",
        value: "name: old",
        tag: "stale",
        tagFrame: 50,
      }}
      gap={260}
      between="arrow"
      betweenLabel="not refreshed"
    />
    <VersionCompare
      left={330}
      top={560}
      startFrame={20}
      fresh={{
        title: "Database",
        icon: "database",
        role: "neutral",
        version: "v2",
        value: "name: new",
        tag: "hit",
        tagFrame: 80,
      }}
      stale={{
        title: "Cache",
        icon: "cache",
        role: "cache",
        version: "v1",
        value: "name: old",
        tag: "expired",
        tagFrame: 90,
      }}
      gap={260}
      between="timeline"
      betweenLabel="time"
    />
  </>
);

/** Showcase of the caching component set (generic specimens only; no Episode 002 scene). */
export const CachingComponentsShowcase: React.FC<{
  audit?: boolean;
  auditLayout?: boolean;
}> = ({ audit, auditLayout }) => {
  const bodies = [
    SpecimenA,
    SpecimenB,
    SpecimenC,
    SpecimenD,
    SpecimenE,
    SpecimenF,
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {SPECIMENS.map((s, i) => {
        const Body = bodies[i];
        return (
          <Sequence
            key={s.id}
            from={SPECIMEN_STARTS[i]}
            durationInFrames={s.frames}
            layout="none"
          >
            <AbsoluteFill>
              <Caption id={s.id} name={s.name} />
              <Body />
              {audit ? <ConnectionAudit layout={auditLayout} /> : null}
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
