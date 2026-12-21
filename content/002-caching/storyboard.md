# Storyboard — How Does Caching Reduce Database Load?

- **Episode ID:** 002-caching
- **Format:** 1920 × 1080, 30 FPS, 16:9
- **Inputs:** Approved `research.md` and `script.md` (narration approved 2026-12-21, 755 words), `STYLE_GUIDE.md`, `storyboard.template.md`, Episode 001 `storyboard.md`, `EP002_PROCESS.md`
- **Status:** **DRAFT — Timing Pending.** Visual draft only. Not audio-synced. No scene length, cue time or frame number is locked.

> **Draft rule.** The approved `script.md` is the single source of truth. This document quotes narration only as short cue fragments and does **not** change it. All durations below are planning ranges computed from word counts. They are **not** the final video duration. The final storyboard is rebuilt from the recorded voice-over, including natural pauses (Workflow step 9). Until then, scene lengths, cue frames and "global start" values stay empty.
>
> **Repo status.** No Remotion repo or folder was available when this draft was written. The lists of existing and missing components (section 5) come from the project documents only. The component gap check (EP002 step 10b) must confirm them.

---

## 0. Items that need the owner's decision

Details are in sections 6 and 7.

1. **Cache node color** (section 6, D1). Every existing semantic color already has a job in this episode.
2. **Layout of the Cache node** (D2). This draft puts Cache *above* the main row, horizontally between App and Database. This keeps left-to-right flow and avoids implying a Cache → Database link.
3. **Scene 06 takeaway cards** (D4). The script's visual cue lists three cards that do not match the three spoken takeaways. A matching set is proposed.
4. **Duration.** Word counts suggest roughly 5–6 minutes. `CHANNEL_BRIEF.md` says 3–5 minutes. The script header records 6–8 minutes as the owner's request. Confirm which target applies.

---

## 1. Timeline overview (approximate, draft)

| Scene | Goal | Narration section | Words | Approx. duration (planning range) | Start (s) | Global start frame | Frames in scene |
|---|---|---|---:|---|---:|---:|---:|
| 01 | Hook | Script Scene 01 | 57 | ~24–28 s | pending audio | pending | pending |
| 02 | Problem | Script Scene 02 | 76 | ~31–37 s | pending | pending | pending |
| 03 | Explanation | Script Scene 03 | 155 | ~64–75 s | pending | pending | pending |
| 04 | Request flow | Script Scene 04 | 136 | ~56–66 s | pending | pending | pending |
| 05 | Trade-offs | Script Scene 05 | 257 | ~106–124 s | pending | pending | pending |
| 06 | Summary | Script Scene 06 | 74 | ~31–36 s | pending | pending | pending |
| **Total** | | | **755** | **~5:15–6:05 of narration only** | | | |

- **How the ranges were made:** words ÷ 125–145 words per minute. No lead-in, tail, transitions or extra pauses are included. This pace is an assumption, not a measurement of the narrator.
- **Timing rule:** 1 second = 30 frames. Scene components use scene-local frames; the master composition owns global frames. Update every value above from the recorded WAV files.
- **Longest scenes:** Scene 05 (about a third of the narration) and Scene 03. Both are split into beats with a different visual state each, so the viewer is not looking at one static diagram.

---

## 2. Shared visual grammar (all scenes)

### 2.1 Master layout "C1" (Scenes 01–04 and 06; Scene 05 reuses it)

Indicative centres on the 1920 × 1080 canvas. Safe zone: 80 px horizontal, 60 px vertical. Final values must come from `LAYOUT` tokens.

| Element | Indicative centre | Notes |
|---|---|---|
| Browser | x ≈ 260, y ≈ 620 | Node about 280 × 140. Left edge stays ≥ 80 px |
| App | x ≈ 760, y ≈ 620 | Same row as Browser |
| **Cache (new)** | x ≈ 1180, y ≈ 300 | **Above** the main row, between App and Database in x. Appears in Scene 03 |
| Database | x ≈ 1600, y ≈ 620 | Same row. Stays in place from Scene 01 to the end, so Cache can enter without moving it |
| Title / run chip | top band, inside safe zone | Scene title top-left, `Run 1 / Run 2` chip top-right |
| Caption / step bar | y ≈ 960 | Inside the bottom safe margin |

**Why Cache sits above the row:** (a) it is horizontally *between* App and Database, as required; (b) the flow still reads left to right; (c) App has **two separate branches** (one to Cache, one to Database), which is exactly cache-aside; (d) nothing sits between Cache and Database, so no "read-through" reading is possible. See D2 for the inline alternative and why it was not chosen.

**Scene 02 variant:** three `App` cards stacked at x ≈ 760, y ≈ 380 / 620 / 860 (cards about 120 px high so the stack stays above the caption bar). The middle card is the one that stays for Scene 03.

### 2.2 Node identities (kept across scenes)

| Node | Label | Border / colour | Icon idea | Notes |
|---|---|---|---|---|
| Browser | `Browser` | `secondary` | Window | Same as Episode 001. Used from Scene 01 (no `Visitors` node; a small `Many visitors` tag is enough) |
| App | `App` | `surface` card, border by **state** | Server | Single node unless Scene 02 shows many servers |
| Database | `Database` | `accent` | Cylinder | Not listed in the 001 storyboard node table. STYLE_GUIDE reserves `accent` for databases. Check whether the node exists |
| **Cache (new)** | `Cache` | **Decision D1** | Layers / "copy" (not a lightning bolt, see D5) | Secondary line: `Copy of data` |
| Status chip | ✓ `Hit`, ○ `Miss`, `Stale`, `Cache down` | see 2.4 | Icon + text | Never colour alone |

### 2.3 Lanes and packets (direction must be unambiguous)

| Meaning | Line style | Colour token | Arrowhead / packet |
|---|---|---|---|
| **Request** (towards the next node) | **Solid** | `primary` | Points to the destination. Packet is a small rounded rectangle. Protocol-style text in JetBrains Mono, e.g. `GET /products/42` |
| **Response** (back towards the client) | **Dashed**, separate parallel lane (offset about 40 px below / inside the request lane) | `success` for a successful response with data or `200 OK`. `muted` for `Not found` | Points back (←) |
| **Store copy** (App → Cache, cache-aside write) | Solid, **its own lane and its own geometry**, different arrowhead (filled dot) and a "copy" glyph on the packet | Cache token (D1) | Always starts at **App**, always ends at **Cache** |
| **Delete copy** (App → Cache, Scene 05) | Same lane as Store copy, ✕ glyph on the packet | Cache token (D1) | Starts at App, ends at Cache |
| **Blocked / not used** | Dimmed line, no packet | `muted` | A ✕ cap only where a request really stops (Scene 05 cache failure) |

**Lane geometry (indicative, C1):**

| Lane | Route |
|---|---|
| L1 Browser ↔ App | Straight. Request at y ≈ 600, response at y ≈ 640 |
| L2 App ↔ Database | Straight. Request at y ≈ 600, response at y ≈ 640. Passes well below Cache |
| L3 App ↔ Cache (read) | Elbow from App's top edge up to Cache's left edge. Request on the outer path, response on the inner path, about 30 px apart |
| L4 App → Cache (store / delete) | Separate elbow from App's top edge (right of L3), then into Cache's **bottom** edge |

Rules: connections attach to node **boundaries**. Labels never cover a lane or a moving packet. Packets use the same geometry as the rendered lane. Labels are at least 18 px.

### 2.4 Hit and miss must look different (not only by colour)

| Aspect | **Cache HIT** | **Cache MISS** |
|---|---|---|
| Badge | `HIT`, `success`, filled ✓ icon | `MISS`, `primary` outline, hollow ○ icon (D3) |
| Cache node | Holds the `product 42` copy chip | Shows an empty dashed slot |
| Response on L3 | Dashed `product 42` (data) | Dashed `Not found` in `muted` |
| Path length | **Short:** Browser → App → Cache → App → Browser | **Long:** also App → Database → App → (store) Cache |
| **Database** | **Dimmed** (muted border, low opacity), tag `Not used`. **No packet enters L2.** | Lit. Request and response travel on L2 |
| Step caption | `1 · Check the cache`, `2 · Respond` | `1 · Check`, `2 · Read the database`, `3 · Store a copy`, `4 · Respond` |

### 2.5 Hard rules for this episode (apply to every scene)

1. **No arrow, packet, trail, ghost line or "crossed-out" line from Database to Cache. Ever.** The only way data enters Cache is L4, from App.
2. Never draw both a read and a write on the same lane. Reads use L3, writes and deletes use L4.
3. On a hit, no packet is drawn on L2 and the Database is dimmed for the whole hit run.
4. No numbers for load, speed, hit rate or capacity. Meters are qualitative (fill level and a limit marker, no values). A TTL is shown as a draining bar, not a number. If a value ever has to appear, it is labelled `example`.
5. Responses are drawn whenever a request is shown, except where a scene says otherwise (02B, 03A).
6. Every animation must teach something: a state change, a direction, a choice or a limit. No ambient motion, glows or particles.
7. Product names (Redis, Memcached) appear as plain text only, with `e.g.`. No logos.

### 2.6 Reusable Remotion scene templates

Names come from the Episode 001 storyboard and are **proposals** until the repo is audited.

| Template | Used in this episode |
|---|---|
| `FlowDiagramScene` | 01, 02B, 03, 05 (diagram beats) |
| `StateChangeScene` | 01 (Database busy), 02A, 05 (Cache full / down) |
| `StepTraceScene` | 04 (needs hit/miss branching, see section 5) |
| `SplitCompareScene` | 05 (stale comparison and TTL trade-off), 05C (good / poor fit) |
| `RecapScene` | 06 |

---

## 3. Scene details

In every cue table: **Cue** is a short fragment of the approved narration. **Reveal order** is the order of visual events. Frames are intentionally absent.

### Scene 01 — Hook

- **Scene ID / purpose:** `S01-HOOK`. Make the problem concrete: many identical requests for one product page all reach the database, and the answer is mostly the same. End with the question "why ask every time?".
- **Narration section:** Script Scene 01, from "Imagine our online shop…" to "Let's see how caching helps."
- **Approx. duration:** ~24–28 s (planning range).
- **Template:** `FlowDiagramScene` with a `StateChangeScene` variant for the Database.
- **Visual elements:** Browser, App, Database on the main row. Request packets `GET /products/42`. Identical response packets `product 42`. A qualitative `Busy` meter on the Database. On-screen question. Optional dashed empty outline at the Cache position.
- **Node and connection layout:** Layout C1 **without Cache**. Browser (260, 620) → App (760, 620) → Database (1600, 620). Lanes L1 and L2 only. The top band holds the scene title and a `/products/42` page chip. The area above the row stays empty on purpose; Cache arrives there in Scene 03.
- **On-screen text:** `Browser`, `App`, `Database`, `Many visitors`, `GET /products/42` (mono), `Same query`, `Same answer`, `Busy`, `Why ask every time?`
- **Connections / packet directions:**
  - Browser → App: request, solid, `GET /products/42`.
  - App → Database: request, solid, identical packets (`Same query` tag).
  - Database → App → Browser: response, dashed, identical `product 42` packets (`Same answer` tag).
- **Visual states:** Database neutral → warning with `Busy` meter (no numbers).

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 1 | "online shop… one very popular product page" | Browser, App, Database fade in left to right. Lanes appear faint (idle). `/products/42` chip in the top band | Introduce the cast |
| 2 | "Many visitors open it… the same request" | `Many visitors` tag on Browser. A stream of **identical** `GET /products/42` packets travels Browser → App | Many identical requests |
| 3 | "the application asks the database the same question" | Each arriving packet is followed by an identical packet on L2 (`Same query`). Database starts to show the `Busy` meter | Every request reaches the database |
| 4 | "the answer is the same" | Identical dashed `product 42` packets return Database → App → Browser (`Same answer`) | Repeated work, same result |
| 5 | "So why ask the database every time?" | Packets pause. L2 is highlighted. Text `Why ask every time?`. Hold | The question the episode answers |
| 6 | "Let's see how caching helps." (optional) | A dashed empty outline (no label, or `?`) appears at the Cache position | Set up Scene 03 (same grammar as the dashed balancer outline in 001) |

- **Transition → 02:** Match cut. The Database card stays and grows in place to host the meters. Browser, App and lanes dim into the background.
- **Audio / SFX:** None planned. Decide at Workflow step 13.
- **Risk to check:** No visitor counts or load numbers. Packets must look identical, so the repetition is visible. Do not show Cache yet (only the optional empty outline).
- **Acceptance:** The viewer sees the same request, the same query and the same answer repeating, and a Database that is working hard.

---

### Scene 02 — Problem

- **Scene ID / purpose:** `S02-PROBLEM`. Show that each read is real work, that a database has limits, and that more app servers do not remove the limit.
- **Narration section:** Script Scene 02, "For every read, the database does real work…" to "We want fewer repeated reads to reach it."
- **Approx. duration:** ~31–37 s.
- **Template:** `StateChangeScene` (02A), then `FlowDiagramScene` (02B).
- **Visual elements:** Enlarged Database card (about 520 × 360). Three step chips (`Run query`, `Find data`, `Send back`). Three qualitative meters (`CPU`, `Memory`, `Connections`) with limit markers, in the same style as Episode 001 Scene 02. A queue of waiting packets. Three `App` cards.
- **Node and connection layout:**
  - **02A:** Database enlarged in place (right edge stays inside the safe zone). Browser and App dimmed on the left with L1/L2 still visible.
  - **02B:** Database back to node size at (1600, 620). Three `App` cards at x ≈ 760 (y ≈ 380 / 620 / 860). Browser at (260, 620) with thin request lines to each App. Each App has a request lane to the one Database.
- **On-screen text:** `Run query`, `Find data`, `Send back`, `CPU`, `Memory`, `Connections`, `Limit`, `Waiting`, `Many app servers`, `One database`, `Fewer repeated reads`.
- **Connections / packet directions:** 02A: request packets arrive at the Database boundary and queue there. One dashed response packet leaves the Database at `Send back`. 02B: requests only (Browser → each App → Database). Responses are omitted here on purpose; the point is convergence on one database.
- **Visual states:** Database neutral → meters at limit → `Waiting` queue + warning border.

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 1 | "the database does real work" | Database grows (match cut). Other nodes dim | Focus on the database |
| 2 | "runs the query, finds the data, sends it back" | Three step chips appear one at a time inside the card. At `Send back`, a dashed response packet leaves toward App | What "real work" means for one read |
| 3 | "resources are limited… connections" | Meters `CPU`, `Memory`, `Connections` appear one by one, each with a limit marker and no values. `Connections` is emphasised (script names it specifically) | Finite resources |
| 4 | "many reads arrive together… more work and more waiting" | A burst of identical request packets arrives. Meters rise toward the limit markers. Extra packets stack at the boundary with a `Waiting` tag. Border turns warning | Load causes waiting |
| 5 | "More application servers do not remove this limit" | Database shrinks back. Meters collapse into one small `Busy` strip. The App card splits into three | Adding servers does not help the database |
| 6 | "Many servers can still share one database" | Request lanes from all three Apps converge on the one Database. Labels `Many app servers`, `One database`. Database stays `Busy` | The shared bottleneck |
| 7 | "fewer repeated reads to reach it" | The converging lane segment is highlighted once. Text `Fewer repeated reads`. Hold | Define the goal |

- **Transition → 03:** The top and bottom `App` cards fade out. The middle `App` stays. Meters fade to neutral. Database stays at its position.
- **Risk to check:** Meters must not imply measured values. Do not draw a cache yet. Keep the warning colour consistent with Scene 01.
- **Acceptance:** The viewer understands "each read costs work, resources are limited, more servers still hit the same database."

---

### Scene 03 — Explanation

- **Scene ID / purpose:** `S03-EXPLAIN`. Define a cache, its scope and its place in the diagram, then show a hit and a miss as ideas. The full flow is animated in Scene 04, not here.
- **Narration section:** Script Scene 03, in three beats: **03A** "This is where a cache helps…" to "The cache does not replace the database." · **03B** "In this video, we mean an application cache…" to "…two common examples." · **03C** "When the application asks the cache…" to "…come from the database."
- **Approx. duration:** ~64–75 s. 03A ≈ 29–34 s (70 words), 03B ≈ 18–21 s (43 words), 03C ≈ 17–20 s (42 words).
- **Template:** `FlowDiagramScene` on layout C1 for all three beats.
- **Visual elements:** The new Cache node. Record chips (`product 42` copy; a stack of rows in the Database). Tags (`Copy`, `Temporary`, `In memory`, `Complete data`, `Source of truth`, `Separate system`). An `Application cache` bracket. `HIT` and `MISS` badges. Lanes L2 and L3.
- **Node and connection layout:** C1 with Cache at (1180, 300). App has two separate branches: L3 to Cache and L2 to Database. **No line between Cache and Database.**
- **On-screen text:** `Cache`, `Copy of data`, `Copy`, `Temporary`, `In memory`, `Complete data`, `Source of truth`, `Application cache`, `Not covered: browser cache, CDN`, `Separate system`, `e.g. Redis`, `e.g. Memcached`, `HIT`, `MISS`, `Not used`.
- **Connections / packet directions:** 03A: none. 03B: L3 appears (request up solid, response down dashed). 03C: single demo packets only (hit: App → Cache, then dashed `product 42` back; miss: App → Cache, dashed `Not found` back, then one request App → Database).

**03A — What a cache is**

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 1 | "This is where a cache helps" | The Cache node appears above the row, between App and Database | Introduce the new node |
| 2 | "keeps a copy of data" | A `product 42` chip appears **inside** Cache with tag `Copy`. It appears in place; it does not travel from the Database | A cache holds a copy |
| 3 | "in memory… skip the database query" | `In memory` tag on Cache. No speed label | Where the copy lives |
| 4 | "usually temporary" | The copy chip gets a dashed outline and tag `Temporary` | The copy does not last forever |
| 5 | "keeps the complete data… source of truth" | Database shows a stack of rows (`Complete data`) and tag `Source of truth` | The database holds the real data |
| 6 | "does not replace the database" | Hold both nodes side by side. Tags `Copy` and `Source of truth` stay visible | Not a replacement |

**03B — Scope and placement**

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 7 | "an application cache… browser cache or a CDN" | A bracket `Application cache` around App, Cache and Database. A muted caption `Not covered: browser cache, CDN` | Set scope. No browser-cache or CDN drawings |
| 8 | "talks to the cache directly" | L3 draws in (request up, response down). One short demo packet each way | The application, not the database, talks to the cache |
| 9 | "a separate system, used next to the database" | Tag `Separate system` on Cache. L2 is visible beside L3. The two branches from App are clearly separate | Cache sits beside the database, not in front of it |
| 10 | "Redis and Memcached" | Muted text `e.g. Redis`, `e.g. Memcached` under Cache. Text only | Examples, not requirements |

**03C — Hit and miss as ideas**

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 11 | "the item is there… cache hit" | Read packet App → Cache. Dashed `product 42` returns. `HIT` badge. **Database dims**, tag `Not used` | Define a hit |
| 12 | "The database is not used." | Hold. No packet on L2 | The database is not touched |
| 13 | "the item is not there… cache miss" | Cache copy chip is removed (empty dashed slot). Read packet App → Cache. Dashed `Not found` (muted) returns. `MISS` badge. Database un-dims | Define a miss |
| 14 | "must come from the database" | One request packet travels App → Database on L2 and stops with the Database lit. **No store step and no response are animated here** | A miss goes to the database. The full flow is Scene 04 |

- **Transition → 04:** Badges fade. Cache stays empty (it ended empty in 03C). The step bar slides up and the `Run 1` chip appears. This is why the hit demo comes before the miss demo.
- **Risk to check:** (1) No arrow from Database to Cache, including the `Copy` chip: it must appear in place. (2) Do not animate the store step here. (3) Do not draw a browser cache or CDN node. (4) No "fast" label on Cache; the script makes no speed claim.
- **Acceptance:** The viewer can say what a cache is, that the database stays the source of truth, where the cache sits, and the difference between a hit and a miss.

---

### Scene 04 — Request Flow

- **Scene ID / purpose:** `S04-FLOW`. Trace cache-aside end to end on one diagram: a first request that misses, then a second request that hits. Make clear that **the application** writes to the cache.
- **Narration section:** Script Scene 04, "Let's follow the request for product 42…" to "…no longer reach the database."
- **Approx. duration:** ~56–66 s. Run 1 (miss) ≈ 36–41 s (86 words). Run 2 (hit) ≈ 21–24 s (50 words).
- **Template:** `StepTraceScene` on layout C1. Needs hit/miss branching and persistent Cache state between runs (section 5).
- **Visual elements:** Full C1 diagram. Step caption bar. `Run 1` / `Run 2` chip. `MISS` / `HIT` badges. `Cache-aside` badge on App. `Not found` and `product 42` response packets. A `Store copy` packet on L4. A callout `Written by the application`.
- **On-screen text:** `Cache-aside`, `The application does the work`, `Run 1 · first request`, `Run 2 · next request`, `1 · Check the cache`, `2 · Read the database`, `3 · Store a copy in the cache`, `4 · Respond`, `Not found`, `Store copy`, `Written by the application`, `Extra work`, `GET /products/42` (mono), `200 OK`, `Not used`, `Reads no longer reach the database`.

**Connections / packet directions (audit):**

| Run | Step | Source → destination | Type | Label |
|---|---|---|---|---|
| 1 | 0 | Browser → App | Request, solid (L1) | `GET /products/42` |
| 1 | 1 | App → Cache | Request, solid (L3) | `Get product 42` |
| 1 | 1 | Cache → App | Response, dashed, `muted` (L3) | `Not found` |
| 1 | 2 | App → Database | Request, solid (L2) | `Read product 42` |
| 1 | 2 | Database → App | Response, dashed (L2) | `product 42` |
| 1 | 3 | **App → Cache** | **Store copy, own lane (L4)** | `Store copy` |
| 1 | 4 | App → Browser | Response, dashed (L1) | `200 OK` |
| 2 | 0 | Browser → App | Request, solid (L1) | `GET /products/42` |
| 2 | 1 | App → Cache | Request, solid (L3) | `Get product 42` |
| 2 | 1 | Cache → App | Response, dashed, `success` (L3) | `product 42` |
| 2 | 2 | App → Browser | Response, dashed (L1) | `200 OK` |
| 2 | — | Anything → Database | **None. Database dimmed.** | — |
| Both | — | Database → Cache | **Never drawn** | — |

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 1 | "Let's follow the request for product 42" | `Run 1` chip. Cache shows an empty slot. Browser → App request packet | Start of run 1 |
| 2 | "called cache-aside. The application does the work." | `Cache-aside` badge. App border highlights, other nodes stay neutral | Who is responsible |
| 3 | "Step one… checks the cache" | Caption `1 · Check the cache`. Read packet App → Cache | Step 1 |
| 4 | "The cache has nothing… cache miss" | Dashed `Not found` returns to App. `MISS` badge on Cache. Hold | Define the miss in action |
| 5 | "Step two… reads the product from the database" | Caption `2 · Read the database`. Request App → Database. Database lights. Dashed `product 42` returns to App | Long path through the database |
| 6 | "Step three… stores a copy in the cache" | Caption `3 · Store a copy in the cache`. A `Store copy` packet leaves **App** on L4 and ends at Cache. The `product 42` chip fills the empty slot. Database stays idle | The application writes to the cache |
| 7 | "The database does not fill the cache by itself. The application writes to it." | Callout `Written by the application` beside L4. The Database is visibly idle and has no outgoing lane to Cache. Hold | Prevent the common misconception |
| 8 | "Step four… sends the response to the browser" | Caption `4 · Respond`. Dashed `200 OK` App → Browser | Complete run 1 |
| 9 | "The first request did extra work." | Tag `Extra work`. Optional faint trace of the visited path | Cost of the first request |
| 10 | "Now the next request… arrives" | Packets clear. Chip becomes `Run 2`. Cache keeps its `product 42` copy. Browser → App request | Start of run 2 |
| 11 | "Step… checks the cache. This time, the product is there" | Caption `1 · Check the cache`. Read packet App → Cache. Dashed `product 42` returns | Short path |
| 12 | "This is a cache hit." | `HIT` badge (success, ✓). **Database dims** with tag `Not used` | Define the hit in action |
| 13 | "sends the response. The database is not used at all." | Caption `2 · Respond`. Dashed `200 OK` App → Browser. L2 stays empty. Hold | Hit path never reaches the database |
| 14 | "repeated reads no longer reach the database" | Two or three quick repeat requests loop over the short path only. Text `Reads no longer reach the database`. Database stays dimmed | Payoff of the pattern |
| 15 | (optional, no narration) | Faint miss path and bright hit path side by side | Show that the hit path is shorter. Cut if it feels long |

- **Hold requirement:** The miss moment (#4), the store moment (#6–7) and the hit moment (#12–13) each need a clear hold. Exact holds come from the recording.
- **Recording hint:** `EP002_PROCESS.md` suggests recording Scene 04 in per-step clips, which makes the holds easier to set.
- **Transition → 05:** Clear lanes and packets. Dim the Database. The diagram stays in place (Scene 05 reuses C1). The step bar is replaced by the three-step tracker.
- **Risk to check:**
  1. **No Database → Cache arrow, trail, ghost or crossed-out line**, in any frame. The store step must start at App.
  2. On a hit, check frames before, during and after: no packet on L2, Database dimmed throughout.
  3. L3 and L4 must not overlap. Read and store must look different.
  4. `Not found` must not use the failure colour. A miss is normal, not an error.
  5. Packet and lane share the same geometry (the problem seen in Episode 001).
  6. Labels must stay readable at mobile size. This scene has the most labels.
- **Acceptance:** The viewer can see: miss → database → **app stores** → respond; then hit → respond with the database untouched.

---

### Scene 05 — Trade-offs / Failure

- **Scene ID / purpose:** `S05-TRADEOFFS`. Show the price of caching: stale data (and where it comes from), TTL, invalidation, limited memory, one more system to run. End with good fit and poor fit.
- **Narration section:** Script Scene 05, "But caching has a price." to "…the results are rarely reused."
- **Approx. duration:** ~106–124 s. This is the longest scene, so it is split into eight beats with a persistent tracker.
- **Template:** `SplitCompareScene` (05A, 05C) with `StateChangeScene` (05B). Uses layout C1 with extra overlays.
- **Visual elements:** The C1 diagram. A value chip inside the Cache node and inside the Database node (`Old description` / `New description`). `Stale` badge. A time strip at the bottom. A TTL drain bar on the Cache node. Short/long TTL comparison rows. A `Delete copy` packet. A zoom callout of Cache memory with item slots. A failed-Cache state. Two fit cards.
- **Persistent tracker (top band):** `1 Stale data` · `2 Limited memory` · `3 One more system`. It follows the spoken "First / Second / Third". The current item is highlighted.
- **Beat sizes** (words from `script.md`, not durations): 05A-1 intro and stale 40 · 05A-2 TTL 36 · 05A-3 TTL trade-off 27 · 05A-4 invalidation 33 · 05A-5 overlapping requests 29 · 05B-1 memory 23 · 05B-2 cache down 18 · 05C fit 51. Approximate seconds: ~17–19, 15–17, 11–13, 14–16, 12–14, 10–11, 7–9, 21–25.

#### 05A — Freshness (where staleness comes from)

- **On-screen text:** `Stale`, `Old description`, `New description`, `Update`, `Time to live`, `Expired`, `Short TTL → more database reads`, `Long TTL → stale for longer`, `TTL limits staleness, no guarantee`, `1 Update the database`, `2 Delete the cached copy`, `3 Next read: fresh copy`, `First`, `Then`, `Overlapping requests`.
- **Connections / packet directions:** An `Update` request goes **App → Database only** (L2, solid, with a dashed `OK` back). **Nothing is drawn toward Cache** during the update. `Delete copy` goes App → Cache on L4. Every fresh copy is stored by **App → Cache** on L4.

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 1 | "But caching has a price. First, cached data can become stale." | Tracker item `1 Stale data`. Cache and Database both hold `Old description`. An equality mark shows they match. Time strip starts: `Cache filled` | Starting state: same value |
| 2 | "Stale data is a cached value that no longer matches the database" | The definition appears as a short tag `Stale = no longer matches the database` | Define stale |
| 3 | "the product description changes in the database" | An `Update` packet goes App → Database on L2. The Database chip changes to `New description` (flash once). **Cache stays untouched.** Time strip: `Database updated` | Where staleness comes from |
| 4 | "but the cache still holds the old copy" | The match mark becomes a mismatch. `Stale` badge (warning) on the Cache chip. Time strip: `Cache still old` | The consequence |
| 5 | "One tool is TTL, or time to live… how long an item may stay" | A drain bar appears on the Cache node with the label `Time to live`. No numbers | Define TTL |
| 6 | "Then the item expires." | The bar empties. The copy turns `Expired` and leaves Cache. Cache shows an empty slot | Expiry |
| 7 | "The next request is a miss, and the application loads a fresh copy." | A compact replay of the miss path: App → Cache (`Not found`), App → Database, then **App stores** `New description` into Cache on L4. `Stale` badge disappears. Time strip: `Fresh copy stored` | Refresh after expiry. The application writes |
| 8 | "A short TTL means more database reads. A long TTL means data can stay stale for longer." | The diagram dims. Two rows appear: a short bar with `More database reads` and a long bar with `Stale for longer` | TTL trade-off, qualitative only |
| 9 | "TTL limits staleness, but it does not guarantee fresh data." | Tag `TTL limits staleness, no guarantee` | Honest limit of TTL |
| 10 | "Another tool is invalidation… deleting a cached item" | Rows fade. The diagram returns with a stale Cache copy. Tag `Invalidation = delete the cached copy` | Define invalidation |
| 11 | "updates the database first. Then it deletes the cached copy." | Step chips `1 Update the database`, `2 Delete the cached copy` with labels `First` and `Then`. Update packet App → Database. Then a `Delete copy` packet (✕ glyph) App → Cache. Cache copy fades out | The order matters |
| 12 | "The next read loads the new value." | Compact replay of the miss path ending with App → Cache store of `New description`. Chip `3 Next read: fresh copy` | Invalidation works in the normal case |
| 13 | "If two requests overlap at the same time, an older value can still end up back in the cache." | Minimal timeline with two overlapping bars `Request A` and `Request B`. An old value is stored into Cache by **App** (L4). `Stale` returns. Keep to this single idea | Invalidation is not perfect |

- **Beat 13 limit:** `research.md` allows only this one intuitive sentence, with no race-condition detail. If the mini-timeline is hard to read, fall back to one static card: `Overlapping requests` + old value back in Cache.
- **Risk to check:** The `Update` must never be drawn toward Cache. Do not show the TTL as a recommended number. Keep `Stale` in the warning colour only (not error). No Database → Cache arrow in any replay.

#### 05B — Limits and failure

- **On-screen text:** `Memory`, `Full`, `Evicted`, `Cache down`, `Busy`.
- **Connections / packet directions:** Eviction: App stores a new copy on L4; one old chip leaves Cache. Failure: the read request App → Cache stops at Cache's boundary with a ✕. No response comes back on L3. App then sends the read on L2, the Database responds, and App still returns `200 OK` to the Browser.

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 14 | "Second, cache memory is limited." | Tracker item `2 Limited memory`. A zoom callout opens on Cache with item slots and a `Memory` meter that fills to `Full` (qualitative, no values) | Memory is finite |
| 15 | "the cache must evict, or remove, some items" | A new copy is stored by App on L4. One old chip fades out with `Evicted` | Eviction (no policy named) |
| 16 | "Those reads reach the database again." | Callout closes. A request for the evicted item goes App → Cache (`Not found`), then App → Database. Database lights | Evicted items become misses |
| 17 | "Third, a cache is one more system to run." | Tracker item `3 One more system`. Cache gets a small "to operate" marker (service icon) | One more moving part |
| 18 | "If it fails, the database gets those reads again." | Cache turns error with `Cache down`. Read request stops at Cache with ✕. Reads go App → Database. Database meter returns to `Busy`. Browser still gets `200 OK` | Show **where** it fails and what happens to the response |

- **Risk to check:** Do not suggest the database crashes (the script says only that it gets those reads again). Do not name an eviction policy. Do not draw a ✕ on the Database.

#### 05C — Good fit and poor fit

- **Template:** `SplitCompareScene`.
- **Visual elements:** Two `InfoCard`-style cards side by side. Left: `Good fit` ✓ (`success`). Right: `Poor fit` ✕ (`warning`, not error). Each card has a short example chip.
- **On-screen text:** `Good fit`, `Read often`, `Changes rarely`, `Product name and description`, `Poor fit`, `Must always be exact`, `Final price at checkout`, `Different every time`, `Results rarely reused`.

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 19 | "A good fit is data that is read often and changes rarely" | Diagram slides aside. `Good fit` card with its two lines and the product chip | Good fit |
| 20 | "A poor fit is data that must always be exact" | `Poor fit` card with `Must always be exact` and the checkout-price chip | Poor fit 1 |
| 21 | "Queries that are different every time… rarely reused" | Third line `Different every time` and `Results rarely reused` added to the poor-fit card | Poor fit 2 |

- **Transition → 06:** Cards slide out to the right. The diagram recombines at its scene-06 scale.
- **Risk to check (Scene 05 as a whole):** (1) Cognitive load: only one beat is on screen at a time, and the tracker shows progress. (2) `research.md` notes that the checkout-price wording should be re-opened in the source before the final storyboard. (3) Every cache write in every replay starts at App.
- **Acceptance:** The viewer sees **why** the cache can be stale (the database changes, the cache does not), what TTL and invalidation do and do not fix, and that a cache has memory and operating limits.

---

### Scene 06 — Summary

- **Scene ID / purpose:** `S06-SUMMARY`. Recap the three spoken takeaways on a rebuilt diagram.
- **Narration section:** Script Scene 06, "Let's finish with three takeaways." to "…memory limits and complexity."
- **Approx. duration:** ~31–36 s.
- **Template:** `RecapScene`.
- **Visual elements:** The C1 diagram at about 60% scale on the left. Three takeaway cards on the right. Each card lights a matching part of the diagram when it appears.
- **On-screen text (proposed, matches the spoken takeaways; see D4):**
  1. `Fewer reads reach the database` (sub: `The database stays the source of truth`)
  2. `The application does the work` (sub: `Check · read · store`)
  3. `Cached data can be stale` (sub: `TTL and invalidation help`)
- **Connections / packet directions:** Same as Scene 04: hit path for card 1, the three application-driven lanes for card 2. No new flows. No Database → Cache arrow.

| # | Cue (short) | Reveal order / visual action | Purpose |
|---:|---|---|---|
| 1 | "Let's finish with three takeaways." | Diagram rebuilds in flow order: Browser, App, Cache, Database | Return to the full picture |
| 2 | "One. A cache keeps copies… fewer reads reach the database" | Card 1 appears. One hit run plays over the short path. Database dimmed with tag `Source of truth` | Takeaway 1 |
| 3 | "Two. In cache-aside, the application does the work." | Card 2 appears. App highlights. L3 (check), L2 (read) and L4 (store) light one after another | Takeaway 2 |
| 4 | "Three. Cached data can be stale." | Card 3 appears. `Stale` badge on the Cache copy | Takeaway 3 |
| 5 | "TTL and invalidation help… memory limits and complexity" | A small TTL ring pulses once on Cache. Hold, then fade | Close the loop |

- **Transition (end):** Slow fade out. The end card, outro and branding are not defined in the project documents (open question 5).
- **Risk to check:** Keep each card to a few words so it is readable on mobile. Dim the diagram once all three cards are in so it does not compete.
- **Acceptance:** The three cards match the three spoken takeaways in `script.md`.

---

## 4. Transition concept (summary)

Principle: **one persistent diagram that evolves**. Node identities and colours stay the same. A cut or a short crossfade inside the gap between scenes is enough. The Database never moves.

| Boundary | Concept |
|---|---|
| 01 → 02 | Match cut: the Database card stays and grows to hold the meters |
| 02 → 03 | Extra `App` cards fade out, the middle `App` stays. The Cache node enters above the row |
| 03 → 04 | Continuity: Cache is already empty after the miss demo. Step bar and `Run 1` chip slide in |
| 04 → 05 | Clear lanes. The same diagram stays. The step bar becomes the three-step tracker |
| 05 → 06 | Fit cards slide out. The diagram recombines at smaller scale. Takeaway cards slide in |

---

## 5. Components

Based only on project documents. The repo was not available, so nothing here is verified against code.

### 5.1 Components that already exist (or are documented as existing)

| Component / asset | Evidence | Reuse |
|---|---|---|
| Theme tokens (`BASE_COLORS`, `SEMANTIC_COLORS`, `LAYOUT`, `FONT_SIZES`) and fonts (`FONT_FAMILIES`, `TYPOGRAPHY_PRESETS`) | STYLE_GUIDE | Reuse as is |
| `SceneTitle`, `Label`, `InfoCard`, `Badge`, `CodePanel` | STYLE_GUIDE | Reuse. `InfoCard` for takeaway and fit cards. `Badge` for `HIT` / `MISS` / `Stale` (check variants) |
| Generic node, connection, packet and effect components | STYLE_GUIDE | Reuse. Check lane offsets and elbow routes |
| Browser and App node look, request / response lane grammar (solid vs dashed, separate lanes) | 001 storyboard 2.2–2.3 | Reuse the grammar. Component status unverified |

### 5.2 Named in the Episode 001 storyboard, **not verified** in the repo

The 001 storyboard calls these "proposals" or "unknown". Treat them as reusable only after the gap check.

| Component | Needed for |
|---|---|
| `FlowDiagramScene`, `StateChangeScene`, `StepTraceScene`, `SplitCompareScene`, `RecapScene` | All scenes |
| Capacity meter (`CPU`, `Memory`, `Connections`) | 02A, 05B |
| Status chip (✓ / ✕ / ?) | Badges |
| Dashed and dotted connection variants | Response lanes |
| Timeline strip | 05A (extended with event markers) |
| Step caption bar | 04 |

### 5.3 Components that are missing (new for Episode 002)

| # | Missing component | Where it is needed |
|---:|---|---|
| 1 | **Cache node** (own colour token, layers icon, `Copy of data` line, slots for a copy chip and an empty state) | 03–06 |
| 2 | **Database node** with a `dimmed` state (the Database is not in the 001 node table) | 01–06, dimmed on every hit |
| 3 | **Hit / miss branching** in one `StepTraceScene`: two runs, a `Run` chip, `HIT` / `MISS` badges, Cache state that persists from run 1 to run 2 | 03C, 04 |
| 4 | **Elbow lane routing** with an offset request / response pair (L3) | 03B–06 |
| 5 | **Store / delete lane and packet style** (L4: own geometry, filled-dot arrowhead, copy glyph, ✕ glyph for delete) | 04, 05 |
| 6 | **Stale-data comparison**: value chips inside nodes, equality / mismatch mark, `Stale` badge, bottom time strip with event markers | 05A |
| 7 | **TTL drain bar** on the Cache node, plus short / long TTL comparison rows | 05A |
| 8 | **Overlapping-requests mini timeline** (two bars). Optional, with a static fallback | 05A |
| 9 | **Eviction zoom callout** (item slots, `Memory` meter, `Evicted` tag) | 05B |
| 10 | **Failed Cache state** (`Cache down`, request stops with ✕, empty response lane) | 05B |
| 11 | **Three-step tracker** (`1 Stale data`, `2 Limited memory`, `3 One more system`) | 05 |
| 12 | **Scope bracket and muted caption** (`Application cache`, `Not covered: browser cache, CDN`) | 03B |
| 13 | **Good fit / poor fit cards** (`InfoCard` variant with ✓ / ✕) | 05C |
| 14 | **Many-App stack** (three `App` cards with converging lanes) | 02B |
| 15 | **Icons:** layers / copy, cylinder, window, server, ✓, ✕, ○. Original or licensed. Record in `assets-license.md` | All |
| 16 | **Audio / SFX** | Decide at Workflow step 13 |

Risk for the shared library: changes to node, connection and packet components must not alter the Episode 001 scenes. Prefer new props and variants over changed defaults.

---

## 6. Design decisions needed

### D1 — Cache node colour (the main decision)

Current use of colours in this episode:

| Token | Existing meaning | Used in this episode for |
|---|---|---|
| `primary` | Request flow, active highlight | Request lanes, `MISS` outline |
| `secondary` | Clients, networking | Browser |
| `accent` | Databases and storage | Database |
| `success` | Healthy / success | `HIT`, successful responses, good fit |
| `warning` | Warning / overload | `Busy`, `Stale`, poor fit |
| `error` | Failure | `Cache down` only |
| `muted` | Secondary info | Dimmed Database, `Not found` |

Every hue already has a job, and Cache has to be told apart from Database at a glance.

| Option | What it is | Pro | Con |
|---|---|---|---|
| **A (recommended)** | **One new semantic token** (for example `SEMANTIC_COLORS.cache`) used for the Cache border, icon and the L4 store / delete lane | Clear identity. The store lane is visibly "going into the cache". No clash with any meaning above | Adds one colour to the palette. The hue still has to be chosen and tested |
| B | Reuse `secondary` (the Browser colour) with a different icon | No new token | Two nodes share a colour, so Cache can be read as a client. Weak separation from Browser |
| C | Neutral card: `surfaceHover` with a light `text`-coloured border | No new token. No semantic clash | Can read as "highlighted / active". Weak identity. Poor lane colour for L4 |

If A is chosen, test the new hue against the canvas `#0B171A` and the card `#14272B` for contrast, and against `accent` (`#B79AF7`), `error` (`#F07878`) and `primary` (`#7DE3D1`) for separation, including for colour-blind viewers. The palette is not changed by this draft.

`EP002_PROCESS.md` prefers an existing token. This draft recommends A only because none of the existing hues is free. If the owner wants no new colour, C is the fallback.

### D2 — Cache placement
- **Chosen in this draft (C1):** Cache above the main row, horizontally between App and Database. App has two separate branches.
- **Alternative (inline row):** Browser → App → Cache → Database in one line. Not chosen: it can read as "the cache sits in front of the database", which is not cache-aside, and the App → Database lane would have to jump over Cache. Use it only if the owner prefers the familiar inline picture.
- Note: `script.md` Scene 03 visual cue says "beside or above App (triangle or L layout)". C1 is close to that, and it keeps Cache between App and Database in x.

### D3 — Miss badge colour
- **Proposed:** `primary` outline with a hollow ○ icon, as in `EP002_PROCESS.md`. A miss is normal, not a failure, so `warning` and `error` are avoided. Hit and miss also differ by icon, text, path length, response label and dimmed Database.
- Alternative: `warning`. Conflicts with `Busy` and `Stale`.

### D4 — Scene 06 cards
- `script.md` Scene 06 visual cue lists: `Repeated reads hit the cache`, `The database stays the source of truth`, `Cached data can be stale`. The spoken takeaways are: (1) fewer reads reach the database, the database is the source of truth; (2) in cache-aside the application does the work; (3) cached data can be stale. Takeaway 2 has no card in the visual cue.
- **Proposed:** the three cards in Scene 06 above. This changes only the on-screen text. The narration is not changed.

### D5 — Cache icon
- **Proposed:** layers / "copy" icon. A lightning bolt suggests speed, and the script makes no speed claim.

---

## 7. Open questions and flags

1. **Duration target.** Narration alone is about 5:15–6:05 by word count. `CHANNEL_BRIEF.md` says 3–5 minutes. `script.md` records 6–8 minutes as the owner's request. Confirm the target before the final storyboard. Measure only from recorded WAV files.
2. **Script not yet read aloud.** The last checkbox in `script.md` ("read aloud and approved before final recording") is open. If wording changes during practice, the cue fragments here must be re-checked. Narration is not changed by this draft.
3. **Research re-check.** `script.md` recommends a live re-check of sources S1, S2, S4, S5 and S10 before the final storyboard. S5 (checkout-price wording) affects Scene 05C.
4. **Database node.** It is not in the 001 node table. Confirm in the repo whether a Database node component exists.
5. **End card / outro / branding / subtitle style** are not defined in the project documents (same open point as Episode 001).
6. **Repo audit.** Run the component gap check (EP002 step 10b) before implementing any scene.
7. **Scene 04 recording.** Per-step clips are recommended, so the miss and hit holds can be set without re-recording the whole scene.
8. **Overlap beat (05A #13).** Limited by the research note. Static fallback ready.

---

## 8. Storyboard approval

- [ ] Every scene has one clear purpose and a matching narration cue.
- [ ] Diagram behavior and error / response logic have been checked.
- [ ] No Database → Cache arrow in any scene, and the hit path never reaches the Database.
- [ ] On-screen text remains readable at mobile size.
- [ ] Timings can be updated after recording without redesigning everything.
- [ ] Existing Remotion components are reused wherever possible (repo audit pending).
- [ ] Decisions D1–D5 made by the owner.

**Next step:** owner reviews D1–D5 and the flags above. Then record the voice-over, measure the WAV files, and finalize this storyboard (Workflow steps 7–9). The component gap check follows.