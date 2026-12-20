# Component audit — Episode 001 (before Workflow step 10)

Scope: `src/components/`, `src/scenes/`, `src/compositions/`, `src/theme/`, `docs/STYLE_GUIDE.md`, `docs/ANIMATION_GUIDE.md`, compared with storyboard §2.4 and §5.
Method: source read (exports, props, SVG attributes). Nothing was rendered, so visual quality is **not** assessed.

Important structural finding: the reusable scene templates live in **`src/scenes/`**, not `src/compositions/`. `src/compositions/` only holds four showcase compositions (`ComponentShowcase`, `SceneShowcase`, `TechnicalSceneShowcase`, `AdvancedSceneShowcase`), registered in `src/Root.tsx`. Episode compositions go in `src/compositions/001-load-balancer/` (only `cues.ts` exists so far).

## Legend

EXISTS = usable as is. PARTLY = base exists, a storyboard requirement is missing. MISSING = nothing usable.

## Components (storyboard §5 and §2.2–2.3)

| Item | Status | File(s) | Gap |
| --- | --- | --- | --- |
| Node card (Browser, Load balancer, App) | EXISTS | `src/components/diagrams/BaseNode.tsx`, `SystemNodes.tsx` (`ClientNode`, `LoadBalancerNode`, `ServerNode`), `NodeIcons.tsx` | Has `NodeState` (default/active/success/warning/error/disabled), tag, sublabel, pulse. Min width 160 (`minWidth` in BaseNode). No `Visitors` cluster icon; no window/fork icon beyond existing Client/LoadBalancer icons (UNKNOWN whether they match the storyboard's "icon idea"). Dashed-outline "future" node (01 #7, 02 #7): not supported (border style is fixed). |
| Request connection (solid, primary, → head) | EXISTS | `Connection.tsx`, `AnimatedArrow.tsx` | Straight/orthogonal/curved, `state`, `color`. |
| Response connection (dashed, parallel lane, ← head) | PARTLY | `Connection.tsx` (`dashed` → `"6 6"`), `AnimatedArrow.tsx` (`reverse`) | Dashed exists. No lane-offset helper; lane offset must be computed by the scene. |
| Health probe connection (dotted, thin, secondary) | MISSING | — | `Connection` has only one dash pattern (`6 6`). `DashedLine.tsx` accepts `dashArray` but has no arrowhead. A dotted + arrowhead variant is needed (`dashArray` prop on `Connection` or a `ProbeLine`). |
| Blocked connection (dimmed, ✕ cap at sending end) | MISSING | — | No ✕ cap, no opacity/dim state. `ConnectionState` = default/active/success/error/warning. `disabled` state does not exist for connections. |
| Packet with mono label | PARTLY | `Packet.tsx` | Packet is a plain **circle** (`borderRadius: 50%`), no label. Storyboard wants a rounded rect with a mono label (`GET /products`, `200 OK`). `RequestFlowEvent` has a `label?` field in `src/scenes/types.ts`; whether `RequestFlowScene` renders it on the packet is UNKNOWN (not verified). `Packet` supports `path`, `reverse`, `loop`, `startFrame`, `durationInFrames`. |
| Status chip (✓ Healthy / ✕ Unhealthy / ? Unknown) | PARTLY | `src/components/ui/Badge.tsx` | `Badge` has success/warning/error/neutral states and a mono font but no icon slot (✓/✕/?). Storyboard: "icon + colour, never colour alone". Can be wrapped, since the glyph can be put in `label`. Text is forced to uppercase. |
| Capacity meter (CPU, Memory, Connections) | MISSING | — | No meter or bar component. `ProblemScene` shows text metrics only. |
| Timeline strip with `Detection delay` bracket (05A) | MISSING | — | `nodeStateTimeline` in `RequestFlowScene` is data, not a visual. `StepByStepScene` has a vertical step list, not a time strip. |
| Rotation pointer (round robin) | MISSING | — | Nothing. Needs to follow positions of the three App nodes and skip an unhealthy one. |
| Pool status panel (04) | MISSING | — | Closest: `InfoCard` or `CodePanel` as a container. Row component (name + status chip, appear one by one) does not exist. |
| InfoCard / takeaway card | EXISTS | `src/components/ui/InfoCard.tsx` | `title`, `description`, `children`, `accentColor`, `highlight`, `animated`, `startFrame`. `SummaryScene` already uses it for takeaways. |
| Backend pool bracket + label (03A) | MISSING | — | Not listed in §5, but needed in 03A and 04. |
| Label / mono text | EXISTS | `src/components/typography/Label.tsx` (`mono`) | |
| Effects (fade, scale, pulse, glow, shake, highlight) | EXISTS | `src/components/effects/Effects.tsx` | `Shake`, `Pulse` useful for error states. |
| Geometry (anchors on node boundary) | EXISTS | `src/components/diagrams/geometry.ts` | `getNodeAnchor`, `createConnectionPath`. |
| Icons: server, window, fork, timer, eye | PARTLY | `NodeIcons.tsx` | Has Client, Server, Database, Cache, LoadBalancer, Queue, API, Cloud. **Timer and eye: missing.** Licence of any new icon set must go to `assets-license.md`. |
| Theme tokens | EXISTS | `src/theme/` (`colors`, `layout`, `spacing`, `typography`, `animations`) | `LAYOUT` has canvas 1920 × 1080, 30 fps, safe zone 80 / 60, packet size 14. **No tokens for M1/M2 master layouts** (storyboard §2.1 says final values must come from `LAYOUT`). Colour tokens: `BASE_COLORS` has primary, secondary, success, error, warning, muted. No "dimmed/blocked" token (UNKNOWN whether `SEMANTIC_COLORS` has one; not checked in detail). |

## Scene templates (storyboard §2.4)

| Proposed template | Status | Closest existing | Gap |
| --- | --- | --- | --- |
| `FlowDiagramScene` | PARTLY | `src/scenes/RequestFlowScene.tsx` (nodes, connections, `events`, `nodeStateTimeline`), `SystemDiagramScene.tsx`, `diagramUtils.tsx` | Events and state overrides use frame numbers, but there is no cue-list input (events must be built by hand from `cues.ts`). Wrapped in a titled scene layout (`sectionTag`, `title`, `subtitle`), which may not fit the storyboard's full-canvas M1 layout. UNKNOWN: how much of the canvas the diagram stage takes. Node types are a fixed union (`NodeType`) with no "pool bracket" or "dashed ghost" type. |
| `StateChangeScene` | PARTLY | `FailureScene.tsx` (`failureEvents` → node/connection state changes) | No meters or badges driven by state. Shares the gap on meters. |
| `StepTraceScene` | PARTLY | `StepByStepScene.tsx`, `RequestFlowScene.tsx` | `StepByStepScene` is a step list beside a diagram (left column ≈ 52 %), not a diagram with a caption bar. No persistent request/response lanes. |
| `SplitCompareScene` | PARTLY | `ComparisonScene.tsx` (`left`, `right`, `diagramHeight`, `revealRightStartFrame`) | Side-by-side with tradeoffs; storyboard wants two **stacked rows** over the same node set (Active vs Passive). Orientation and shared node set need checking. |
| `RecapScene` | PARTLY | `SummaryScene.tsx` (`takeaways`, `architecturePreview`) | Takeaway cards exist. "Final diagram assembles in flow order" would be passed as `architecturePreview` content that does not exist yet. Cards "slide in from the right" (05C → 06): UNKNOWN whether animation matches. |

Other scenes in `src/scenes/` (`IntroScene`, `ProblemScene`, `ExplanationScene`, `SceneSideNote`) are not named in §2.4 and may not be needed.

## Docs check

- `docs/STYLE_GUIDE.md` (69 lines) and `docs/ANIMATION_GUIDE.md` (109 lines) were opened only through the theme files they describe; their rules were **not** re-read line by line for this audit. UNKNOWN: any rule that conflicts with the storyboard's lane / dotted-probe grammar.
- Existing components follow the frame-based rules (use `useCurrentFrame`, `spring`, `interpolate` per imports); this was not exhaustively verified.

## Summary

- EXISTS: node cards, request connection, InfoCard, labels, effects, geometry helpers, theme tokens.
- PARTLY: response connection (no lane offset), packet (no mono label / rect shape), status chip (no icon slot), icons, and all five scene templates.
- MISSING: probe (dotted) connection, blocked connection with ✕ cap, capacity meter, timeline strip, rotation pointer, pool status panel, pool bracket, timer and eye icons, M1/M2 layout tokens, dashed "ghost" node.
