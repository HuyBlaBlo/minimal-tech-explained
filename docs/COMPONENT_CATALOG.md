# Component Catalog — data-flow / caching set

All components live in `src/components/dataflow/` (import from `src/components/dataflow` or `src/components`). They are generic and reusable: no episode content, **no vendor or brand logos** (icons are original drawings, product names are plain text) and **no default numbers** (keys, values, TTLs, sizes and counts are free text supplied by the scene; TTL-like values carry an `example` tag unless the scene says they are sourced).

Common contract (type `DataflowCommonProps`):

| Prop | Meaning |
| --- | --- |
| `startFrame` / `endFrame` | Scene-local frames. 8-frame enter and exit envelopes. Omit `endFrame` to stay. |
| `emphasis` / `emphasisTarget` / `state` | The emphasis engine: amount or value, a target id in the scene track, or a static state (`idle`, `dim`, `focus`, `done`, `alert`). |

Hard rules: colours only from `src/theme` (guarded by `scripts/check-raw-colors.mjs`, which scans this directory strictly); text >= 22 px; red = danger only, amber = load meters and warnings only, LB green = the load balancer only, server = cyan outline, cache = violet, solid fill only for the single most important element; deterministic and frame-based; glow only on the single focused element.

Validation: `node scripts/check-palette.mjs` (contrast + colour-blind), `node scripts/connection-audit.mjs CachingComponentsShowcase` (zero violations), stills of `CachingComponentsShowcase` (specimens A to F) and `ComponentShowcase` (frame 540 onward).

## Tokens (`src/theme/colors.ts`)

`cache` role in `ROLE_COLORS` / `ROLE_INK` / `ROLE_FOCUS` / `ROLE_ON`; `ZONE`, `ZONE_TONES`, `CARD_HEADER_TINT`, `StatusTagKind`, `STATUS_TAG_ROLE`, `STATUS_TAG_DIM_BLEND`. The database keeps the existing `neutral` role.

## P1

### TechIcon and IconNode
- **Purpose:** an original outline icon set (24-unit grid, 2 px line, scalable) and an icon with a label under it, no card.
- **Icons:** `cpu ram disk database cache cdn browser mobile desktop server serverStack gateway queue search clock trash document` (`TECH_ICON_NAMES`). The `cache` icon is a bolt over two layers, so it differs from the `database` cylinder by shape.
- **Props:** `TechIcon { name, size: "sm" | "md" | "lg" | number, role, color, strokePx }`; `IconNode { icon, label, sublabel, role, size, children } + common`.
- **States:** colour lifts in focus, one soft glow, content pulse (the box never moves); dim blends toward the surface; alert turns red.
- **Example:** `<IconNode icon="cache" label="Cache" role="cache" size="lg" emphasisTarget="cache" />`
- **Do:** pick the role by meaning (`cache`, `server`, `neutral`). **Don't:** use an icon to imply a vendor, or colour a cache icon like a status.

### StatusTag
- **Purpose:** Hit, Miss, Stale, Expired, Evicted chips built on `Badge`.
- **Props:** `{ kind: "hit" | "miss" | "stale" | "expired" | "evicted", label? } + common`.
- **Look:** Hit = green outline + check; Miss = slate outline + hollow circle (never red or amber); Stale = amber outline + clock; Expired = dimmed, dashed, struck through + cross; Evicted = dimmed, dashed + exit arrow.
- **Example:** `<StatusTag kind="hit" startFrame={120} />`
- **Don't:** use red for a miss, or a tag without its word.

### Zone
- **Purpose:** labelled rounded region (tinted container).
- **Props:** `{ left, top, width, height } | { wrap: NodeRect[], padding, labelRoom }`, `label`, `labelAlign: "left" | "center" | "right"`, `tone: "probe" | "server" | "cache" | "client"`, `dashed`, `layer`, `icon` + common.
- **Behaviour:** calibrated tint (canvas blended toward the tone ink); opaque; low z-index (below lines, nodes, packets); not a connection anchor. Zones can sit side by side or overlap; a later or higher `layer` paints over an earlier one.
- **Example:** `<Zone wrap={[appRect]} label="Application" tone="server" />`
- **Don't:** use LB green, red or amber tones; put a lane label inside the overlap of two zones. The old `PoolBracket` is unchanged (a refactor would not stay pixel-identical).

### DataItem
- **Purpose:** a document icon plus a key that rides a connection and can leave a ghost copy.
- **Props:** `{ geometry, keyLabel, durationInFrames, from, to, role, leaveGhost, ghostAt, absorb } + common`. `geometry` is the same object the line was drawn from (`connectionGeometry`, `routeGeometry`, `branchGeometry`, `chainGeometry`).
- **Helpers:** `itemClearFraction(geometry, key)` starts and stops the item clear of the nodes; `chainGeometry(trunk, branch)` rides a whole route through a junction.
- **Example:** `<DataItem geometry={ride} keyLabel="product:42" startFrame={84} durationInFrames={40} from={clear} to={1 - clear} leaveGhost absorb />`
- **Don't:** offset it from the line; present an example key as a fact.

### BrowserWindow, DataTable and CacheTable
- **BrowserWindow:** `{ left, top, width, height, tabLabel, addressText, typeStart, charsPerFrame, children } + common`; children are positioned from the content area's top-left (`BROWSER_CHROME_H` below the top).
- **DataTable:** `{ left, top, columns: {key,label,width,mono,headerTag}[], rows: {id,cells,enterFrame,events[]}[], maxRows, rowHeight, showStatus, role, title } + common`. Row states: `idle`, `new` (slide in + highlight), `hit` (highlight + Hit tag), `stale` (Stale tag), `expired` (muted + strike + Expired tag), `evicted` (slides out + Evicted tag). Fixed row slots (56 px) and ellipsis, so it never overflows. `tableWidth()` and `tableHeight()` give the frame size.
- **CacheTable:** key / value / TTL preset, violet frame. The TTL header carries an `example` tag unless `ttlSourced`.
- **Example:** `<CacheTable left={40} top={40} maxRows={5} rows={rows} emphasisTarget="table" />`
- **Don't:** write TTL numbers as fact without a source; exceed `maxRows`.

### TtlBar
- **Purpose:** a bar that drains over `drainFrames`.
- **Props:** `{ left, top, width, drainStart, drainFrames, label, expiredLabel, sourced } + common`.
- **States:** violet until the last quarter, then amber with a "!" icon; empty = dimmed dashed outline, cross icon, struck-through label. `example` tag unless `sourced`.
- **Don't:** put a number in the label unless it is sourced.

### VersionCompare
- **Purpose:** fresh versus stale value cards (for example database v2 versus cache v1 with a Stale tag).
- **Props:** `{ left, top, cardWidth, gap, fresh, stale, between: "arrow" | "timeline" | "none", betweenLabel } + common`; a card is `{ title, icon, role, version, value, tag?, tagFrame? }`.
- **Example:** see specimen F.

## P2

### Connection extensions (additive)
- `FlowConnection` gained optional `via` (bend points) and `radius`; without them it renders exactly as before. `viaGeometry()` in `flow.ts` builds the same path as geometry.
- **Routes (`routes.ts`):** `elbowVia`, `spineVia`, `bypassVia(start, end, laneY)`, `routeGeometry`, `defaultBranchVia`, `chainGeometry`.
- **LaneTree:** `{ source, junction, branches: LaneBranch[], trunkFrames, branchFrames, stagger, showJunction } + common`. One trunk into a junction dot, then lanes that leave the dot on different sides (`top`, `right`, `bottom`), so they nest instead of crossing and start >= 12 px apart. Each branch has an optional `label`, `labelSide` and `emphasisTarget`. `branchGeometry()` and `trunkGeometry()` expose the geometry for labels and items.
- **Bypass:** a `FlowConnection` with `via={bypassVia(...)}` and top or bottom anchors, over or around the nodes in between.
- **LineLabel:** `{ geometry, text, at, side: "above" | "below", avoid, avoidBoxes } + common`. Sits beside a lane (never on it), 14 px away; flips to the other side when it would touch another lane or node, and warns if both sides collide. `placeLineLabel()` and `labelCollides()` are exported.
- **Rules that still hold:** anchors on node boundaries within 2 px, >= 12 px between lanes (16 px for a request/response pair), zero crossings (checked by `scripts/connection-audit.mjs`).

### ComponentCard
- **Purpose:** architecture card: icon tile + title block + chips.
- **Props:** `{ left, top, width, icon, title, subtitle, role, variant: "compact" | "full", chips } + common`; `cardHeight()` returns the fixed height for anchors.
- **States:** the header is a tint with role-coloured title; in focus the solid header layer wipes over it. Dim, done (thin ring), alert (red outline).
- **Don't:** make several cards solid at once.

### ZoomCallout
- **Purpose:** a small icon tile joined by two thin lines to a magnified panel (a database icon to its table).
- **Props:** `{ sourceCenter, sourceSize, icon, label, role, panel: NodeRect, openFrames, children } + common`. Lines join the facing corners (`calloutLines()`), so they never cross each other; keep other nodes out of the cone.
- **Example:** see specimen E.

## Showcase

`CachingComponentsShowcase` (Studio / `npx remotion still`) has six specimens: A zones + trunk + lanes + bypass + tags + item, B architecture recap + tags + zones, C icon sheet (idle and focus), D browser window + cache table (new, hit, stale, expired, evicted), E zoom callout + TTL bar, F fresh versus stale. A and D carry an emphasis sequence (focus, dim, done, alert). `ComponentShowcase` has a short section at its end.
