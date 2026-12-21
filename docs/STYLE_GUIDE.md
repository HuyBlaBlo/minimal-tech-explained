# Style Guide — Minimalist Tech Explainer

Use this guide for all compositions, scenes, diagrams, titles, UI panels and thumbnails. Reuse the tokens defined in `src/theme/`; do not duplicate values in components.

## Canvas and layout

- Production canvas: **1920 × 1080**, **30 FPS**, **16:9**.
- Safe margins: **80px horizontal** and **60px vertical**, as defined by `LAYOUT.safeZone` in `src/theme/layout.ts`.
- Maintain consistent visual alignment and gaps. Keep labels, nodes, packets and arrowheads inside their containers and safe zones.
- Prefer left-to-right layouts for request flows; use top-to-bottom layouts for hierarchy or secondary paths.
- Empty space is useful for focus, but avoid large unexplained dead zones in final video scenes.

## Color palette (by role)

All values are tokens in `src/theme/colors.ts`. The canvas is a **neutral charcoal**, not blue-black; only the load balancer carries a strong solid fill; servers are cyan outlines. Scenes and components never contain raw colours: they import tokens. `node scripts/check-palette.mjs` validates the whole palette (WCAG AA contrast and deuteranopia / protanopia / tritanopia simulation); run it after changing any value, and `node scripts/check-raw-colors.mjs` fails when a scene or composition contains a raw hex / rgb colour or a hard-coded font.

### Neutrals (`NEUTRAL_COLORS`, also `BASE_COLORS.*`)

| Token | Hex | Use |
|---|---|---|
| `background` | `#232526` | Canvas |
| `surface` | `#2C2F31` | Cards, chips, server cards, panels |
| `surfaceHover` (raised) | `#33373A` | Raised cards, failed-node fill |
| `surfaceSubtle` | `#1B1D1E` | Code, terminal |
| `borderDefault` | `#3E4346` | Card borders, meter track |
| `text` | `#F2F2F2` | Primary text |
| `muted` | `#B4BAC0` | Secondary text, meter labels |

### Roles (`ROLE_COLORS` = fill / line, `ROLE_ON` = text on a fill, `ROLE_INK` = hue as text or thin line on dark, `ROLE_FOCUS` = emphasis tint)

| Role | Colour | Where |
|---|---|---|
| `server` | `#4CC9F0` cyan | Servers / Apps are **outline cards**: surface fill `#2C2F31`, 2 px cyan outline, cyan icon and name. **Never a solid fill.** Focus: fill blends about 16% cyan into the surface, outline brightens, glow on that one card. |
| `loadBalancer` | `#22C58B` fill, text `#04281F` | The only **solid-filled** node: slightly larger, fork icon, bold label |
| `client` | `#E8ECEF` | Browser, Visitors: white outline, icon and name, no fill |
| `request` | `#E8ECEF` | Request lines (thin) and neutral request pills |
| `response` | `#3FD0A0` | Response lines (dashed) |
| `success` | `#3DD68C` | Healthy: outlined chip + check icon + label (never solid) |
| `danger` | `#F0616D` (text ink `#F57C86`) | Unhealthy / offline: X icon + label; a packet is red only while failing |
| `warning` | `#F5A524` | Warning outline + "!" icon + label |
| `probe` | `#94A3B8` slate | Probes, pool container, label chips and tags |
| `neutral` | `#E8ECEF` | Databases, caches, queues (outline) |
| `METER.fill` | `#D9A441` amber | Load meters (CPU, memory, connections, capacity): ONE hue for the whole animation, track `#3E4346`, white Limit tick, labels `#B4BAC0` / `#F2F2F2`. Red only at the overload moment, with an X icon. |

Pool container stroke: `POOL_STROKE` `#94A3B8` at `POOL_STROKE_OPACITY` 0.6 (the proposed `#7C8794` at 0.6 measured 2.4:1 against the canvas; this is 3.11:1).

`BASE_COLORS.primary / secondary / accent / success / warning / error` remain for older code (`primary` = white highlight, never a role colour). Prefer the role tokens in new code.

### Rules

- **Solid vs outline:** only the load balancer is solid. Servers, clients, data stores, the pool container, tags and cards are outlines or neutral surfaces. Never put small text on a coloured solid fill other than the balancer's own label.
- **State is never colour alone.** Healthy = check + "Healthy"; unhealthy / offline = X + label; warning = "!" + label; a blocked lane has an X cap.
- **Offline / failed node:** neutral raised fill with a faint tint of its role, danger outline, X badge in the corner, danger icon tint, plus a chip. Never mix red into the fill. **Warning node:** warning outline and a "!" chip; the fill is unchanged.
- **Dim (receded):** node colours blend toward the surface colour (calibrated tint, not raw opacity), so a dimmed server still reads as a cyan-grey server. Chips and badges on a dimmed node stay at full strength.
- **Cards are neutral:** surface fill, `#3E4346` border, white text. Emphasis = brighter border and text plus a small white tick on the left; never a role colour.
- **Crisp lines and packets:** no glow, no blur. Glow exists only on the single element currently in emphasis focus.
- **Contrast:** text >= 4.5:1, graphics >= 3:1, for every text role on every card state (idle, dim, focus, error): `node scripts/check-palette.mjs`. It also simulates deuteranopia, protanopia and tritanopia. `node scripts/check-raw-colors.mjs` fails on raw colours / fonts in scenes and on any legacy palette value anywhere.

### Text legibility (enforced in the components)

- **Minimum in-diagram label size is 22 px** at 1920x1080 (`FONT_SIZES.diagram` / `label` / `code`). Meter labels may be 20 px semibold (`FONT_SIZES.badge`). Nothing smaller appears in a scene; narrow nodes wrap to two lines instead of shrinking.
- Text on its real background: white / `#B4BAC0` on cards, `ROLE_ON` on the balancer fill, status ink on chip surfaces.
- **Meter labels sit outside the track** (above it), never on top of the fill; the Limit tick is a white mark across the track.

### Line grammar

| Line | Look | Origin dot | Arrowhead |
|---|---|---|---|
| Request | thin (2-3 px) solid `#E8ECEF` | on the SENDING node edge | solid triangle at the receiver |
| Response | dashed green `#3FD0A0` | on the RESPONDING node edge | solid triangle back at the requester |
| Probe | dotted slate | on the balancer edge | solid triangle |
| Ghost (possible path) | dashed, muted grey | none | muted triangle |
| Blocked | dimmed request line + red X cap on its own stub | on the sender | none beyond the cap |

Every lane has its own origin dot on the node edge (no shared junctions); lanes of one link never overlap. Request and response differ by solid vs dashed and by arrow direction as well as colour. Straight lines with distinct origin dots are fine when clarity checks pass (>= 12 px between lines, no crossings, labels never on lines); keep orthogonal routing (`FanLane`, `PoolLane`) where straight lines would cross. Labels never sit on lines: they travel with packets (pills) or sit in fixed slots at least 8 px away.

### Tags and containers

- **Pill tags:** small rounded pills (`Badge`, `PacketPill`) with a mono label ("req 1", "GET /health", "Round robin"). Request pills are neutral light grey; tag / code chips are slate-outlined mono chips.
- **Pool / network container:** `PoolBracket`: dashed rounded outline in neutral slate, a small slate label chip above it ("Backend pool"). Stressed = brighter stroke and chip text.

## Typography

- **Inter:** scene titles, subtitles, body, card names.
- **JetBrains Mono:** commands, code, IP addresses, protocol labels, metrics.
- Fonts are loaded through `src/theme/fonts.ts` using `@remotion/google-fonts`; import and reuse `FONT_FAMILIES` / `TYPOGRAPHY_PRESETS`.
- Use the configured `FONT_SIZES` as defaults: scene title 56px, heading 44px, subheading 36px, body 24px, label 18px, code 20px, badge 14px.
- Use fewer words on screen. Avoid tiny fonts for essential information; enlarge important connection labels when necessary.
- Test at reduced playback size to approximate mobile viewing.

## Components and diagrams

- Reuse existing `SceneTitle`, `Label`, `InfoCard`, `Badge`, `CodePanel`, node, connection, packet and effect components located in `src/components/`.
- Diagram nodes: solid role fill (server, load balancer) or dark outline card (client and supporting nodes), an original line icon, short title, optional secondary line.
- Icons are original line drawings (`NodeIcons.tsx`); do not paste brand or third-party icons.
- Keep connections attached to **node boundaries**, not through the centers of nodes or text.
- Arrowheads should clearly indicate request versus response direction. Labels must not cover paths or moving packets.
- For error flows, show **where the failure occurs** and **what happens to the response**, not only a red border.
- Use restrained glows/shadows; effects must not obscure text.
- The diagram can evolve between scenes, but preserve node identities and colors so viewers can follow it.

## Code and terminal panels

- Use a dark surface with high-contrast JetBrains Mono.
- Preserve indentation and whitespace.
- Show only the lines needed for the current explanation.
- Prefer original example code or carefully attributed snippets; never fabricate a real command/output as factual evidence.

## Thumbnail direction

- 1280 × 720, 16:9; one simple visual idea with a clear focal point.
- High contrast and limited text (ideally 2–4 words, if any).
- Match the channel palette, but thumbnail legibility takes priority over exact in-video layout.
- Use original diagrams and properly licensed assets.

## Caching and data-flow roles (added for Episode 002 and later)

Components live in `src/components/dataflow/`; every colour comes from `src/theme/colors.ts`. See `docs/COMPONENT_CATALOG.md`.

| Role / token | Value | Use |
| --- | --- | --- |
| `cache` (`ROLE_COLORS`, `ROLE_INK`, `ROLE_FOCUS`, `ROLE_ON`) | violet `#C285FF` (focus tint `#E4C9FF`, text on a solid fill `#151718`) | The cache only: its own icon (a bolt over two layers), its zone, its table frame, the TTL bar. Never a status colour. |
| Database | existing `neutral` role (white outline) | Unchanged. The cylinder icon tells it apart from the cache. |
| `ZONE` | tint 0.10, focus tint 0.18, border 0.70, label recede 0.08 | Labelled region containers: calibrated blend of the canvas toward the tone ink, never raw opacity. Tones: `probe`, `server`, `cache`, `client`. Never LB green, danger red or warning amber. |
| `CARD_HEADER_TINT` | rest 0.07, done 0.10 | Architecture card header tint. It turns solid only in focus. |
| `STATUS_TAG_ROLE` | see below | Status tags for cached data. |

### Status tags (icon + word, never colour alone)

| Tag | Look | Icon |
| --- | --- | --- |
| Hit | green outline chip | check |
| Miss | slate outline chip (NOT red, NOT amber) | hollow circle |
| Stale | amber outline chip (a warning) | clock |
| Expired | dimmed, dashed, struck through | cross |
| Evicted | dimmed, dashed | arrow leaving a bracket |

### Rules for the data-flow set

- No vendor or brand logos. Icons are original outline drawings; product names appear as plain text only.
- No numbers by default. Keys, values, TTLs, sizes and counts are free text supplied by the scene. A TTL column or bar shows an `example` tag unless the scene sets `ttlSourced` / `sourced` for a verified value.
- Minimum text size 22 px (monospace keys too). Contrast and colour-blind results for every new token and state: `node scripts/check-palette.mjs`.
- Solid fill stays reserved for the single most important element (the LB node, or a focused architecture card header). Glow only on the single focused element; never on a line that is not the focused element.
- Colour-blind note: the cache violet and the server cyan converge under deuteranopia, so the cache is always told apart by its icon, its label and its outline-versus-icon shape as well.

## Visual acceptance check

Before approving a scene: verify typography, safe zones, spacing, node geometry, arrow direction, packet alignment, contrast, clipping, and mobile readability. Always inspect the rendered MP4 before publishing.
