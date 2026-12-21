# Emphasis Guide — lighting up what the narration stresses

When the narration stresses something, the matching element must **visibly light up at that moment**, loudly enough for a viewer who is not paying attention. A label that merely changes from "Server" to "App-1" is not enough. Emphasis is data (a track of windows per scene), not hand-written animation, so every episode gets the same behaviour.

- Tokens: `src/theme/emphasis.ts` (`EMPHASIS`, `EmphasisState`). Colours come from `src/theme/colors.ts` roles.
- Engine and API: `src/components/emphasis/` (`engine.ts`, `alignment.ts`, `Emphasis.tsx`, `fx.tsx`, `AnimatedLabel.tsx`).
- Reference page: the `StyleShowcase` composition (states of every component, label change, sequential list, line grammar).
- Episode tracks: `src/compositions/001-load-balancer/emphasis.ts` (one track per scene; audit in `docs/EMPHASIS_MAP_001.md`).

## 1. WHEN to emphasise

| Trigger in the narration | Target | State | Level |
|---|---|---|---|
| A named thing is spoken **for the first time** ("the load balancer", "health checks") | its node / tag / container | `focus` | primary |
| A **list** is read item by item ("App-1, App-2, and App-3") | each item, on its own word | `focus`, one after another | secondary (the previous item settles in `done`) |
| A **contrast** is made ("active ... passive", "Round robin ... least connections") | the item named now; with `spotlight` the other side recedes | `focus` (+ spotlight) | primary |
| A **failure** happens ("marked as failed", "times out") | the failing node, its chip, the blocked lane | `alert` | primary |

Do not emphasise decoration, repeat mentions of something already settled in `done`, or more than one thing at a time (rules below).

## 2. WHAT effect

`focus` is a combination, so it works even when the viewer looks away for a moment:

1. **Inner ring** in the node, drawn INSIDE its boundary (dark green on the balancer, white-cyan on server cards), so a line is never covered.
2. **Fill brightening** toward the role's focus tint (`ROLE_FOCUS`: server `#B5E8F8`: the card blends about 16% cyan into its surface and the outline brightens; load balancer a light green; client white). Neutral things (cards, chips, the pool container) get a brighter border and text instead; a card also gets a small white tick on the left. Status chips never turn solid.
3. **Scale pulse of the content**, spring-driven: 1.0 -> 1.06 -> 1.03, then back on release. The node box does not scale, so its lines stay attached.
4. **Ping ring**: a one-shot ring that leaves the boundary and fades over 20 frames, at the start.
5. **Soft glow** around the ONE element in focus (glow exists nowhere else: lines and packets are crisp, no blur). Primary windows glow; list items glow too (`glow: true`, they run one at a time); other secondary windows do not.

Other states: `done` (already spoken about: a little brighter, thin inner ring), `dim` (spotlight: node colours blend 55% toward the surface, so a dimmed server card still reads as a cyan-grey server; chips and badges stay at full strength), `alert` (red pulsing ring and glow), `idle`.

**Envelope** (frames at 30 FPS): attack 7 -> hold while the word is spoken -> release 11 -> settle in `done` (default) or `idle` (`after: "idle"`).

**Label change:** when a node's text changes with the narration, pass `previousLabel` and `labelChangeFrame` (the window's start frame). The old text slides up and out, the new text slides in with a flash plate in the role accent. Always combine it with a `focus` window on the same word.

**Spotlight:** `spotlight: true` on a window (or `<EmphasisProvider spotlight>`) recedes every other TRACKED target (calibrated tint, not raw opacity) while it is active. Use it for contrasts and for "this one, not those"; do not use it on lists.

## 3. Rules

- **At most one primary emphasis at a time per scene.** Secondary emphasis is allowed for list members and supporting items. `validateEmphasisTrack()` warns in the console when two primary windows overlap.
- Emphasis **never hides or moves** a line, label or packet. Nodes and lines keep their geometry; the ring is inside the boundary and the ping is thin and short.
- **Glow on one element only** (blur is the expensive effect). Measure render time after adding tracks to a scene.
- Scenes **never contain colours** or `EMPHASIS` numbers: they pass the `emphasis` value to components and the components decide the look.
- State is never colour alone: alert uses a ring plus the failure icon / label of the node or chip.

## 4. API

```tsx
// scene root
<EmphasisProvider track={TRACK_03} spotlight={false}>
  ...
  <Emphasis target="app-1">
    {(e) => <ServerNode label="App-1" previousLabel="Server" labelChangeFrame={WORD.app1} emphasis={e} />}
  </Emphasis>
</EmphasisProvider>

// or in your own component
const e = useEmphasis("app-1");          // EmphasisValue: strength, state, scale, ping, dim, done, alert, glow
<ServerNode emphasis={e} />               // components accept: emphasis (0..1 OR the value above) and optional state
<ServerNode emphasis={1} state="alert" /> // by hand (showcase, one-offs): amount of that state
```

Scenes normally do not call `useEmphasis` themselves: every shared component also takes `emphasisTarget="app-1"` (an id from the scene track) and reads its own value. Each scene file exports a wrapper that mounts `<EmphasisProvider track={TRACK_0N}>` around the scene.

Every shared component takes `emphasis` (and `state` where it makes sense): `ServerNode`, `LoadBalancerNode`, `ClientNode`, `VisitorsCluster`, `GhostNode`, `PoolBracket`, `Badge`, `StatusChip`, `InfoCard`, `CapacityMeter`, `SegmentedBar`, `FlowConnection`, `PacketPill` / `LabeledPacket`. Without a provider (or for an unknown target) `useEmphasis` returns the idle value and nothing changes, so a scene without a track renders exactly as before.

An **emphasis track** is `EmphasisWindow[]`:

```ts
{ target: "app-1", state: "focus" | "alert", startFrame, endFrame,   // scene-local frames
  level?: "primary" | "secondary",   // default primary
  after?: "done" | "idle",           // default done
  spotlight?: boolean }              // default: provider setting
```

## 5. Writing `emphasis.ts` for a scene

One file per episode: `src/compositions/<episode-id>/emphasis.ts`, one exported track per scene. Windows come from the **aligned words** (`content/<episode-id>/timing/v3/<scene>.aligned.json`, each entry has `word`, `start`, `end` in seconds). Never type frame numbers by hand.

```ts
import { createWordClock, EmphasisTrack } from "../../components/emphasis";
import { CUE_LEAD_FRAMES, FPS, LEAD_IN_FRAMES } from "./cues";
import aligned03 from "../../../content/<episode-id>/timing/v3/03_explanation.aligned.json";

const clock03 = createWordClock(aligned03, { fps: FPS, leadIn: LEAD_IN_FRAMES, cueLead: CUE_LEAD_FRAMES });

export const TRACK_03: EmphasisTrack = [
  clock03.focus("lb", { word: "load balancer" }),                      // first mention
  ...clock03.list([                                                     // list, each on its word
    { target: "app-1", query: { word: "App-1" } },
    { target: "app-2", query: { word: "App-2" } },
    { target: "app-3", query: { word: "App-3" } },
  ]),
  clock03.focus("health", { word: "health check" }, { spotlight: true }),
  clock03.focus("app-2", { word: "failed" }, { state: "alert" }),       // failure
];
```

The helper computes `start = round(seconds * FPS) + LEAD_IN - CUE_LEAD` (named constants from `cues.ts`) and `end = round(seconds * FPS) + LEAD_IN`; `word` is matched without punctuation and case ("App-1," matches "App-1"); a phrase matches consecutive words; `nth` and `after` (seconds) pick a repeat. A missing word throws, so a typo can never silently drop an emphasis.

Steps:
1. Fill the **Emphasis targets** table in the storyboard (cue -> target -> state -> level).
2. Add the targets as ids in `emphasis.ts` (`"app-1"`, `"lb"`, `"health"`), reading times from the aligned JSON.
3. In the scene, wrap each emphasised component in `<Emphasis target="...">` and pass the value as `emphasis`.
4. Scrub the Studio around each window: before / start+7 (full) / end+11 (released). Check that no line, label or packet moved.
5. Run `npm run lint`, the connection audit and `node scripts/check-raw-colors.mjs`.

## 6. Data-flow components and emphasis (caching set)

Every `src/components/dataflow/` component takes the same emphasis inputs as the rest of the library: `emphasis` (0..1 or the value from `useEmphasis()`), `emphasisTarget` (an id in the scene track) and `state` (`idle`, `dim`, `focus`, `done`, `alert`). Targets to track in `emphasis.ts`: a node, a lane (`LaneBranch.emphasisTarget`), a zone, a table (`DataTable emphasisTarget`), a card, a tag.

| State | Zone | Icon / IconNode | Table / BrowserWindow | ComponentCard | StatusTag | Lane |
| --- | --- | --- | --- | --- | --- | --- |
| focus | brighter border + tint | lighter icon, one soft glow, content pulse | brighter frame, glow | header turns solid (wipe), ring | brighter outline | thicker line, glow |
| dim | tint and label recede (calibrated, label stays 4.5:1) | colours blend toward the surface | frame recedes | tint recedes | chip recedes | line recedes |
| done | slightly lifted border | slightly lifted icon | slightly lifted frame | thin ring | lifted | unchanged |
| alert | red ring pulse | red icon + glow | red frame | red outline | red outline | red glow |

Rules: one PRIMARY window at a time, so at most one element glows. Use `alert` only for danger (not for eviction, a miss or a stale entry: those have their own tags). Row state changes inside a table (hit, stale, expired, evicted) are NOT emphasis: they are data events (`TableRow.events`); a table-level focus window can run at the same time to point at the table while its rows change.
