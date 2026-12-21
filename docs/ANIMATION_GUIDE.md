# Animation Guide — Remotion Conventions

All motion should explain a system behavior or guide the viewer's attention. Prefer predictable, restrained transitions over decorative animation.

## Rules

1. Derive motion from `useCurrentFrame()` and `useVideoConfig()`; keep rendering deterministic.
2. Reuse `SPRING_PRESETS`, `ANIMATION_DURATIONS`, `EASING_PRESETS` and interpolation helpers from `src/theme/animations.ts`.
3. Clamp interpolation outside a defined animation window (`extrapolateLeft: "clamp"`, `extrapolateRight: "clamp"`).
4. Use springs for arrivals, scaling and spatial changes. Linear progress is appropriate for fades, constant-speed packets and progress indicators.
5. Use small, meaningful staggers instead of introducing all nodes together.
6. Do not use unseeded randomness, `setInterval`, wall-clock timers or CSS keyframe timing for rendered animations.
7. Preserve an element's position and identity when a diagram changes; avoid resetting the full composition unnecessarily.

## Shared spring presets

Use these exported values rather than recreating configs:

| Preset | Damping | Mass | Stiffness | Overshoot clamp | Typical use |
|---|---:|---:|---:|---|---|
| `snappy` | 18 | 0.8 | 180 | Yes | Node / card appearance |
| `smooth` | 24 | 1.0 | 120 | No | Layout changes, camera pans |
| `gentle` | 30 | 1.2 | 90 | No | Subtle emphasis and reveals |

At 30 FPS, `ANIMATION_DURATIONS` provides a starting point: 4-frame stagger, 12-frame pop-in, 15-frame normal transition, 15-frame scene transition, and 12/24/45-frame packet movements. These are **design defaults, not network latency measurements**.

## Effect behavior

| Effect | Expected behavior |
|---|---|
| `FadeIn` | Opacity 0 → 1, then stays visible |
| `FadeOut` | Opacity 1 → 0, then stays hidden |
| `ScaleIn` | Slightly smaller → full size, optional fade |
| `Pulse` | Subtle repeated emphasis for active objects |
| `Glow` | Highlight an active or important system element |
| `Shake` | Brief damped feedback for errors; ends at zero offset |
| `Highlight` | Draw attention to one region without concealing neighbors |

Do not let effects cause unwanted layout shifts, hide essential labels or compete with narration.

## Nodes, connections and packets

- Introduce architecture nodes in the order the narration mentions them.
- Draw or reveal connection paths before moving a packet along them.
- Packet position must match the actual SVG path, including bends and return paths.
- Keep connection labels readable at all times, including while packets pass.
- Visually distinguish success, warning, failure and recovery through consistent semantic colors.
- In a failure scene, clearly depict the cause, affected node, failed request and resulting response or retry (only if technically accurate for the chosen system).

## Emphasis (narration-synced highlighting)

Full guide: `docs/EMPHASIS_GUIDE.md`. Tokens: `src/theme/emphasis.ts`. Engine: `src/components/emphasis/`.

| State | Meaning | Look |
|---|---|---|
| `idle` | resting | role colour as designed |
| `dim` | receded (spotlight) | node colours blend 55% toward the surface (blue-grey server), chips stay full strength |
| `focus` | being spoken about | inner ring, fill brightening, content scale pulse, one-shot ping ring, soft glow (primary only) |
| `done` | already spoken about | slightly brighter fill + thin inner ring, so viewers see progress |
| `alert` | error pulse | ring and glow in danger red, pulsing |

**Envelope (30 FPS):** attack **7** frames (ease-out) -> hold while the word is spoken -> release **11** frames -> settle in `done` (or `idle` with `after: "idle"`). Scale pulse **1.0 -> 1.06 -> 1.03** (two springs), then back to 1.0 on release. Ping ring: 20 frames, expands 26 px and fades. Spotlight dim level 0.45. All numbers are `EMPHASIS` in `src/theme/emphasis.ts`; never copy them into a component.

**Label change** (`Server` -> `App-1`): `AnimatedLabel` / `previousLabel` + `labelChangeFrame`. Old text slides up 18 px and fades out in 8 frames; new text slides in from below in 10 frames on a flash plate in the role accent (dark plate with coloured text on a solid node) that holds 9 frames, then fades in 16. Pair it with a focus window on the same word so the node also pulses.

**Line draw-on with origin dot:** a connection draws from its source (`appear={{ start, duration: 15 }}`, ease-out); the origin dot on the sending edge appears with the first pixels, the arrowhead rides the tip. Retract (`disappear`) runs back toward the source and fades the dot last.

Do:
- Start an emphasis window on the word's start frame (minus the cue lead) and end it on the word's end.
- Let list items light up one after another; the earlier ones settle in `done`.
- Keep emphasis on the node boundary, content and overlays: the ring is drawn INSIDE the node boundary, the scale pulse scales the node CONTENT, so lines never move or get covered. The ping ring is the only overlay that passes over lines, for 20 frames, thin and fading.

Don't:
- Run two primary emphases at the same time in a scene (`validateEmphasisTrack` warns).
- Add blur / glow to many elements (one glowing element at a time; lines and packets are always crisp: no glow, no blur).
- Move, resize or hide a line, label or packet to make room for emphasis.
- Drive emphasis with timers or CSS keyframes; use the track.

## Data-flow components (caching set)

All `src/components/dataflow/` components are frame-based and take scene-local frames:

- `startFrame` / `endFrame`: enter and exit envelopes of 8 frames each (`ENTER_FRAMES`, `EXIT_FRAMES`), in line with the emphasis attack (7) and release (11). Without `endFrame` a component stays.
- Lanes: `LaneTree` draws the trunk first (`trunkFrames`, 14), then each branch `stagger` frames (8) after the previous one, each over `branchFrames` (16). A bypass lane is a `FlowConnection` with `via` bend points.
- `DataItem`: travels `from`..`to` of a path fraction over `durationInFrames` with ease-in-out; a ghost copy fades in just after it leaves. Use `itemClearFraction()` so the item starts and stops clear of the nodes.
- `DataTable` rows: slide-in 10 frames + 36-frame highlight; slide-out 10 frames on eviction; the row slot stays (fixed row height). Row state changes are `events: [{ frame, state }]`.
- `TtlBar`: drains linearly from `drainStart` over `drainFrames`; amber in the last quarter; dimmed with a cross when empty.
- `BrowserWindow` address typing: `typeStart` + `charsPerFrame`; the caret blink is frame-based.
- `ComponentCard` focus: the solid header layer wipes over the tint from the left (no colour blend), so text is always on its own checked fill.
- No CSS transitions or keyframes, no timers. Frame positions must be explicit: the audit and the showcase use sequence-local frames.

## Sequence-local frames versus composition-global frames

Understanding frame context in Remotion is essential:

- **Composition-global frames:** The frame count of the master composition timeline starting at `0` for the very first frame of the video up to `totalDurationInFrames - 1`.
- **Sequence-local frames:** Inside `<Sequence from={startFrame} durationInFrames={duration}>`, calling `useCurrentFrame()` returns `0` on the first frame of that sequence, regardless of `startFrame`.
- **Rule:** Write individual scene components using **sequence-local frames** (frame `0` = start of scene). When assembling scenes in the master composition, pass `startFrame` or arrange them sequentially using `TransitionSeries` or consecutive `<Sequence>` blocks.

### Converting narration timestamps to frames

At 30 FPS:
$$\text{Frame} = \text{round}(\text{Time in seconds} \times 30)$$

- Example: A narration cue occurring at second `2.40` in the scene audio translates to local frame:
  $$\text{round}(2.40 \times 30) = 72$$
- Example: An entire scene audio of `18.5` seconds requires:
  $$\text{round}(18.5 \times 30) = 555 \text{ frames}$$
  Add a buffer (e.g. 15–30 frames / 0.5–1.0s) for visual breathing room and transition overlaps.

### Practical timing example: Scene 01 (Hook)

Recorded audio: `01_hook.wav` = 12.0 seconds.
Target scene duration: $12.0 \times 30 = 360$ frames + 15 frames transition buffer = **375 frames**.

| Local frame range | Visual action | Audio / Narration cue |
|---|---|---|
| Frame 0–20 | Fade in canvas & SceneTitle: "The Problem with Scale" | Spoken: *"Imagine your application suddenly receives..."* |
| Frame 25–45 | Snappy entrance of User client node & Single Web Server node | Spoken: *"...ten times its normal traffic."* |
| Frame 50–90 | Animated arrows with red warning packets flooding the server | Spoken: *"Requests start queuing up, CPU spikes to 100%..."* |
| Frame 95–130 | Server node switches state to Warning -> Error (`Shake` effect) | Spoken: *"...and eventually, the server crashes."* |
| Frame 135–340 | Server stays in error state, dropped packet indicator visible | Spoken: *"How do massive services survive this surge?"* |
| Frame 345–375 | Smooth fade-out of title / hold nodes for Scene 02 transition | Natural speech pause & transition to Scene 02 |

### Handling re-recorded sentences without breaking the episode

If a single scene's narration is re-recorded:
1. Re-measure the new WAV duration in Audacity (e.g., changes from 12.0s / 360 frames to 13.5s / 405 frames).
2. Adjust only that scene component's internal animation cues (sequence-local frames) to align with the new speech timings.
3. In the master composition, update that scene's `durationInFrames`. Because downstream scenes are either chained or offset by the previous scene's duration, downstream visual logic remains intact—only their global start times shift.

## Timeline and `Sequence`

For every timed effect, test at three local frames: **before**, **midway**, **after**. For `FadeOut`, opacity should be approximately **1 / 0.5 / 0**. Check that its post-animation state is maintained. Note that `visibility: hidden` does not remove the element's space from flex/grid layouts.

If using `TransitionSeries`, account for overlap transitions when calculating total composition duration.

## Scene timing and narration

- Draft scene durations from the script, then adapt strictly to the measured voice-over.
- Sync node reveals, packet movements and labels to actual narration cues.
- If a diagram needs more explanation time, extend that scene; do not rush the voice to match arbitrary frames.
- Keep transitions short enough that they do not delay the explanation.

## Validation

- `npm run lint` passes without errors or warnings.
- Remotion Studio Play and timeline scrubbing produce the exact same result at any given frame.
- Check the first, middle, last and boundary frames of each scene.
- No clipping, flashing, drifting packets, unexpected fades or label overlaps.
- The final video is inspected after render, not only in Remotion Studio.
