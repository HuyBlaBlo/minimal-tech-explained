/**
 * Emphasis tracks for Episode 001 (one per scene), built from the word-level times in
 * content/001-load-balancer/timing/v3/<scene>.aligned.json.
 *
 *   visual frame = round(start * 30) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES   (scene-local)
 *
 * Rules (docs/EMPHASIS_GUIDE.md): one PRIMARY emphasis at a time per scene; list members are
 * "secondary"; a window starts on the spoken word and ends when the word ends. Ids here are the
 * `emphasisTarget` props of the scene's components. Nothing in this file is a colour or a frame number.
 */
import { EmphasisTrack, createWordClock } from "../../components/emphasis";
import { CUE_LEAD_FRAMES, FPS, LEAD_IN_FRAMES } from "./cues";
import aligned01 from "../../../content/001-load-balancer/timing/v3/01_hook.aligned.json";
import aligned02 from "../../../content/001-load-balancer/timing/v3/02_problem.aligned.json";
import aligned03 from "../../../content/001-load-balancer/timing/v3/03_explanation.aligned.json";
import aligned04 from "../../../content/001-load-balancer/timing/v3/04_flow.aligned.json";
import aligned05 from "../../../content/001-load-balancer/timing/v3/05_tradeoffs.aligned.json";
import aligned06 from "../../../content/001-load-balancer/timing/v3/06_summary.aligned.json";

const cfg = { fps: FPS, leadIn: LEAD_IN_FRAMES, cueLead: CUE_LEAD_FRAMES };
const c01 = createWordClock(aligned01, cfg);
const c02 = createWordClock(aligned02, cfg);
const c03 = createWordClock(aligned03, cfg);
const c04 = createWordClock(aligned04, cfg);
const c05 = createWordClock(aligned05, cfg);
const c06 = createWordClock(aligned06, cfg);

/** A window from the start of one spoken phrase to the end of another. */
const span = (clock: typeof c01, target: string, from: Parameters<typeof c01.find>[0], to: Parameters<typeof c01.find>[0], extra = {}) => ({
  target,
  state: "focus" as const,
  startFrame: clock.find(from).startFrame,
  endFrame: clock.find(to).endFrame,
  ...extra,
});

/* ---- Scene 01: "An online shop ... One server handles every request. It slows down. Then it crashes ..." */
export const TRACK_01: EmphasisTrack = [
  c01.focus("visitors", { word: "visitors" }),
  c01.focus("server", { word: "server", after: 7 }),
  c01.focus("server", { word: "slows down" }, { level: "primary" }),
  span(c01, "server", { word: "crashes" }, { word: "offline" }, { state: "alert" }),
  c01.focus("lb", { word: "load balancer", after: 20 }),
];

/* ---- Scene 02: one server, its limits, single point of failure, more servers, the balancer */
export const TRACK_02: EmphasisTrack = [
  c02.focus("server", { word: "server" }),
  ...c02.list([
    { target: "meter-0", query: "CPU" },
    { target: "meter-1", query: "memory" },
    { target: "meter-2", query: "connections" },
  ]),
  c02.focus("server", { word: "breaks" }, { state: "alert" }),
  c02.focus("spof", { word: "single point of failure" }),
  c02.focus("pool-1", { word: "more servers" }, { level: "secondary" }),
  c02.focus("pool-2", { word: "more servers" }, { level: "secondary" }),
  c02.focus("lb", { word: "load balancer", after: 26 }),
];

/* ---- Scene 03: the explanation (list of Apps, algorithms, health checks) */
export const TRACK_03: EmphasisTrack = [
  c03.focus("lb", { word: "load balancer" }),
  c03.focus("pool", { word: "backend pool" }),
  c03.focus("pool", { word: "pool", after: 15 }),
  ...c03.list([
    { target: "app-1", query: { word: "App-1" } },
    { target: "app-2", query: { word: "App-2" } },
    { target: "app-3", query: { word: "App-3" } },
  ]),
  c03.focus("lb", { word: "load balancer", nth: 2 }),
  c03.focus("browser", { word: "customers" }),
  c03.focus("lb", { word: "balancer", after: 29 }),
  c03.focus("pool", { word: "servers", after: 31 }),
  c03.focus("tag-algorithm", { word: "algorithm" }),
  c03.focus("tag-round", { word: "round robin" }),
  ...c03.list(
    [
      { target: "app-1", query: { word: "one", after: 41 } },
      { target: "app-2", query: { word: "two", after: 42 } },
      { target: "app-3", query: { word: "three", after: 43 } },
      { target: "app-1", query: { word: "again", after: 44 } },
    ],
    { after: "idle" },
  ),
  c03.focus("tag-least", { word: "least connections" }),
  c03.focus("app-3", { word: "fewest" }, { level: "secondary" }),
  c03.focus("tag-health", { word: "health checks", after: 58 }),
  c03.focus("tag-active", { word: "active", after: 59.5 }),
  c03.focus("tag-passive", { word: "passive" }),
  c03.focus("app-2", { word: "failed", after: 74 }, { state: "alert" }),
];

/* ---- Scene 04: follow one request */
export const TRACK_04: EmphasisTrack = [
  c04.focus("app-2", { word: "App-2 is failing" }, { state: "alert" }),
  c04.focus("browser", { word: "customer" }),
  c04.focus("browser", { word: "browser" }),
  c04.focus("lb", { word: "load balancer" }),
  c04.focus("pool", { word: "pool", after: 12 }),
  ...c04.list([
    { target: "app-1", query: { word: "App-1", after: 14 } },
    { target: "app-2", query: { word: "App-2", after: 15 } },
    { target: "app-3", query: { word: "App-3", after: 17 } },
  ]),
  c04.focus("chip-0", { word: "healthy", after: 14.3 }, { level: "secondary" }),
  c04.focus("chip-1", { word: "unhealthy" }, { level: "secondary" }),
  c04.focus("chip-2", { word: "healthy", after: 17.5 }, { level: "secondary" }),
  c04.focus("tag-round", { word: "round robin" }),
  c04.focus("app-3", { word: "App-3", after: 23 }),
  c04.focus("app-3", { word: "App-3", after: 27 }),
  c04.focus("app-3", { word: "App-3", after: 31 }),
  c04.focus("lb", { word: "balancer", after: 34.5 }),
  c04.focus("browser", { word: "browser", after: 36.5 }),
  c04.focus("browser", { word: "customer", after: 38 }),
  c04.focus("tag-health", { word: "health checks", after: 44.5 }),
  c04.focus("app-2", { word: "App-2", after: 47 }),
  c04.focus("passes", { word: "passes enough checks" }),
];

/* ---- Scene 05: trade-offs */
export const TRACK_05: EmphasisTrack = [
  c05.focus("row-active", { word: "active checks" }),
  c05.focus("row-passive", { word: "passive checks" }),
  c05.focus("row-passive", { word: "see a failure first" }, { state: "alert" }),
  c05.focus("lb", { word: "itself can fail" }, { state: "alert" }),
  c05.focus("lb", { word: "redundant balancers" }),
  c05.focus("lbb", { word: "redundant balancers" }, { level: "secondary" }),
  c05.focus("app-1", { word: "single-server setup" }),
  c05.focus("pool", { word: "backend" }),
];

/* ---- Scene 06: summary */
export const TRACK_06: EmphasisTrack = [
  // secondary: the first takeaway card slides in on the very next word
  c06.focus("lb", { word: "load balancer" }, { level: "secondary" }),
  c06.focus("card-1", { word: "spreads requests" }),
  c06.focus("pool", { word: "servers", after: 3 }),
  c06.focus("app-2", { word: "broken ones" }, { state: "alert" }),
  c06.focus("card-2", { word: "health checks" }),
  c06.focus("card-3", { word: "trade-off" }),
  c06.focus("lb", { word: "balancer itself" }),
  c06.focus("lbb", { word: "backup" }),
  c06.focus("code", { word: "health endpoint" }),
];
