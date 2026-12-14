# Storyboard — How Does a Load Balancer Work?
 
- **Episode ID:** 001-load-balancer
- **Format:** 1920 × 1080, 30 FPS, 16:9
- **Inputs:** Approved `research.md` and `script.md` (both approved 2026-12-02; script read-aloud check still pending)
- **Status:** **DRAFT — Preliminary storyboard (Workflow step 5).** Not audio-synced. No final seconds or frames are locked.
 
> **Draft rule.** All durations below are planning ranges derived from the word count (about 549 words, roughly 130 WPM). They are not the video length. Final timing comes from the recorded voice-over (Workflow steps 6–9), including natural pauses. Narration is quoted only as short cue fragments; the approved `script.md` stays the single source of truth and is **not changed** by this document.
 
---
 
## 1. Timeline overview (estimates only)
 
| Scene | Goal | Narration section | Approx. words | Planning range (s) | Start / frames |
|---|---|---|---:|---:|---|
| 01 | Hook: one server fails under load | Script Scene 01 | ~54 | 20–28 | TBD after recording |
| 02 | Problem: limits + single point of failure + need for a spreader | Script Scene 02 | ~55 | 21–28 | TBD |
| 03 | Explanation: balancer, pool, algorithms, health checks | Script Scene 03 | ~170 | 65–90 | TBD |
| 04 | Flow: follow one request and its response | Script Scene 04 | ~135 | 55–75 | TBD |
| 05 | Trade-offs: detection delay, balancer failure, one backend | Script Scene 05 | ~77 | 30–42 | TBD |
| 06 | Summary: three takeaways | Script Scene 06 | ~57 | 22–30 | TBD |
| **Total** | | | **~549** | **≈ 3:35–4:55** | |
 
Notes:
- Word counts are my approximate counts per scene. The script header says 549 words total.
- If recorded pauses push the total near 5:00, shorten **visual holds** first. Do not cut or rewrite approved narration without a written reason.
- Timing rule: 1 s = 30 frames. Scene components use **local** frames (start at 0 inside a `<Sequence>`); the master composition owns **global** frames. Account for transition overlaps when summing.
 
---
 
## 2. Shared visual grammar (applies to all scenes)
 
### 2.1 Master layout "M1" (used in scenes 03–06)
 
Indicative positions on the 1920 × 1080 canvas. Safe zone: 80 px horizontal, 60 px vertical. Final values must come from `LAYOUT` tokens.
 
| Element | Indicative centre | Notes |
|---|---|---|
| Browser (client) | x ≈ 260, y ≈ 540 | Node about 280 × 140; left edge stays ≥ 80 px |
| Load Balancer | x ≈ 860, y ≈ 540 | Primary-colour border |
| App-1 / App-2 / App-3 | x ≈ 1480, y ≈ 300 / 540 / 780 | Vertical column inside the "Backend pool" bracket |
| Backend pool bracket | x ≈ 1300–1660 | Label above bracket |
| Caption / step bar | y ≈ 960 | Inside bottom safe margin |
 
**Variant "M2"** (redundant balancers, scene 05B and 06): add `Shared address` (x ≈ 560), then LB-A (y ≈ 400) and LB-B (y ≈ 680) at x ≈ 960. Browser moves to x ≈ 240 and node widths shrink to about 220 px to stay inside the safe zone.
 
### 2.2 Node identities (keep the same across scenes)
 
| Node | Label | Border / colour | Icon idea |
|---|---|---|---|
| Visitors (scenes 01–02 only) | `Visitors` | `secondary` | Cluster of small client dots |
| Browser (scene 03 onward) | `Browser` | `secondary` | Window |
| Load balancer | `Load balancer` | `primary` | Fork / splitter |
| App servers | `App-1`, `App-2`, `App-3` (before scene 03: `Server`) | `surface` card, border by **state** | Server rack |
| Status chip | ✓ `Healthy`, ✕ `Unhealthy`, `?` unknown | `success` / `error` / `muted` | Icon + colour, never colour alone |
 
### 2.3 Connection and packet styles (direction must be unambiguous)
 
| Meaning | Line style | Colour token | Arrowhead | Packet |
|---|---|---|---|---|
| **Request** (towards backend) | Solid | `primary` | Points to destination (→) | Small rounded rect, mono label, e.g. `GET /products` |
| **Response** (back towards client) | **Dashed**, separate lane offset below the request lane | `success` for 200 OK, `error` for failures | Points back (←) | Rect with mono label, e.g. `200 OK` |
| **Health probe** (LB → app) | **Dotted**, thin | `secondary` | Points to the app | Tiny packet `GET /health` |
| **Blocked / no new requests** | Dimmed line with ✕ cap **at the sending end** | `muted` / `error` | None | No packet |
 
Rules: request and response use separate parallel lanes so labels never cover paths or moving packets. Labels are at least 18 px. Connections attach to node boundaries.
 
### 2.4 Reusable Remotion scene templates (proposed names)
 
I cannot see `src/components/` or `src/compositions/` from here. These names are **proposals** and must be matched against the real repo before Workflow step 10. Reuse existing components where they already exist.
 
| Template | Purpose | Used in |
|---|---|---|
| `FlowDiagramScene` | Nodes + connections + packet choreography, driven by a cue list in local frames | 01, 02B, 03A–C, 05B, 05C |
| `StateChangeScene` | Node status changes (neutral → warning → error), meters, badges | 01 (status), 02A |
| `StepTraceScene` | `FlowDiagramScene` plus a step caption bar and persistent request/response lanes | 04 |
| `SplitCompareScene` | Two stacked rows or panels sharing the same node set, for contrast | 05A |
| `RecapScene` | Rebuilt final diagram + three takeaway cards | 06 |
 
---
 
## 3. Scene details
 
### Scene 01 — Hook
 
- **Scene ID / purpose:** `S01-HOOK`. Make the failure concrete: one server, many requests, site offline, then hint at the fix.
- **Narration section:** Script Scene 01, from "Imagine an online shop on launch day" to "Let's see how it works." (~54 words).
- **Approx. duration:** 20–28 s (estimate).
- **Template:** `FlowDiagramScene` with a `StateChangeScene` status variant.
- **Visual elements:** `Visitors` cluster, one `Server` node with a qualitative load meter (no numbers), request packets, a response lane, status badge, and a dashed outline node for the load balancer at the end.
- **Node and connection layout:** Visitors at left (x ≈ 300, y ≈ 540) → Server at right (x ≈ 1300, y ≈ 540). The dashed `Load balancer` outline slots in between at the end.
- **On-screen text:** `Visitors`, `Server`, `Slow`, `Offline`, and (at the end) `Load balancer` on the dashed outline.
- **Connections / packet directions:**
  - Visitors → Server: requests, solid, arrowhead →.
  - Server → Visitors: response lane, dashed. It carries fewer and slower packets as load rises, then **no packets** when the server fails.
  - On failure, requests still arrive and stop at the Server boundary with a ✕. Show where they fail, not just a red border.
- **Visual states:** Server neutral → warning (`Slow`) → error (`Offline`).
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "an online shop on launch day" | Server node fades in with the neutral state. Small `Online shop` label above it. |
| 2 | "A viral post sends many visitors" | Visitors cluster appears. Request packets start thin, then get denser. |
| 3 | "One server handles every request" | All request lanes converge on the single Server. Emphasise the single arrow target. |
| 4 | "It slows down" | Load meter rises, state turns warning. Response packets thin out and slow. |
| 5 | "Then it crashes… offline" | State turns error. Requests stop at the boundary with ✕. Response lane goes empty. `Offline` badge. |
| 6 | "How do websites avoid this?" | Hold the offline state. Optional question text on screen. |
| 7 | "put a load balancer in front of their servers" | Dashed `Load balancer` outline appears **between** Visitors and Server. It does not animate traffic yet. |
 
- **Transition → 02:** Match cut. The Server card stays and enlarges to host the capacity meters. Visitors remain.
- **Audio / SFX:** None planned. Decide at Workflow step 13.
- **Risks:** No user counts or traffic numbers (no verified figures). Do not draw a response arrow once the server is down.
- **Acceptance:** Viewer sees many requests → one server → failure → a box placed in front.
 
---
 
### Scene 02 — Problem
 
- **Scene ID / purpose:** `S02-PROBLEM`. Explain two limits of one server (finite resources, single point of failure) and why extra servers need something to spread requests.
- **Narration section:** Script Scene 02, "Why does one server fail?" to "That is the job of a load balancer." (~55 words).
- **Approx. duration:** 21–28 s (estimate).
- **Templates:** `StateChangeScene` (02A), then `FlowDiagramScene` (02B).
- **Visual elements:** Enlarged Server card with three meters (`CPU`, `Memory`, `Connections`) and a limit marker, a `Single point of failure` badge, two new `Server` cards, a `?` marker, and the dashed `Load balancer` outline resolving from `?`.
- **Node and connection layout:** 02A: Visitors left, one enlarged Server card centre-right (about 520 × 360). 02B: the card shrinks to the top pool position (App-1 slot), two new cards appear in the App-2 and App-3 slots (names stay `Server` until scene 03), and the balancer slot sits at x ≈ 860.
- **On-screen text:** `CPU`, `Memory`, `Connections`, `Limit`, `Single point of failure`, `?`, `Load balancer`.
- **Connections / packet directions:** Visitors → Server (request, solid →, stops at the failed server). In 02B: Visitors → balancer slot → three servers as **dashed outline arrows** pointing towards the servers (a possible path, not live traffic).
- **Visual states:** Server error (carried over) → neutral with meters → meters at limit → error + badge. New servers idle (muted).
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "Why does one server fail?" | Server card (still red from scene 01) enlarges. Error resets to neutral as meters appear. |
| 2 | "limited CPU, memory, and connections" | Three meters reveal one at a time. Each fills to its limit marker (qualitative, no numbers). |
| 3 | "if it breaks, nothing else can answer" | Request packets arrive and stop at the server (✕). The area beside the server is visibly empty: no other path. |
| 4 | "single point of failure" | `Single point of failure` badge appears on the server, with a highlighted outline. |
| 5 | "So we add more servers" | Server card shrinks to the top slot. Two new `Server` cards appear below it. |
| 6 | "help only if something spreads the requests" | Request packets stall at the Visitors side. A `?` marks the empty gap. New servers stay idle, with no arrows. |
| 7 | "the job of a load balancer" | `?` resolves into the dashed `Load balancer` outline. Dashed arrows → the three servers. Hold. |
 
- **Transition → 03:** The dashed balancer outline fills in to a full node. Visitors become `Browser`; the three servers get names `App-1…3` in scene 03.
- **Risks:** Meters must not imply measured values. Keep the "failed server" error colour consistent with scene 01. Do not show a working balancer yet; scene 03 explains it.
- **Acceptance:** Viewer sees both limits and the missing piece between clients and several servers.
 
---
 
### Scene 03 — Explanation
 
- **Scene ID / purpose:** `S03-EXPLAIN`. Define the balancer and pool, show two algorithms, show active vs passive health checks. This is the longest scene, so it has three beats with a different visual state each, to avoid a static diagram.
- **Narration section:** Script Scene 03 (~170 words), split as 03A "A load balancer is software or hardware…" → "…talks to the servers." · 03B "To choose a server…" → "…fewest active connections." · 03C "But the balancer must also know…" → "A failed server gets no new requests."
- **Approx. duration:** 65–90 s (03A ≈ 25–30, 03B ≈ 18–28, 03C ≈ 25–35; estimates).
- **Template:** `FlowDiagramScene` on layout M1 for all three beats.
- **Visual elements:** `Browser`, `Load balancer`, `Backend pool` bracket with `App-1/2/3`, an address chip, numbered request packets, an algorithm badge, connection dots, a timer icon, `GET /health` code chip, status chips.
 
#### 03A — Balancer and pool
 
- **On-screen text:** `Load balancer`, `Backend pool`, `App-1`, `App-2`, `App-3`, `shop.example`, `Browser`.
- **Connections:** `shop.example` → Load balancer (address points to the balancer, not to a server). Browser → Load balancer (request, →). Load balancer → each App (request, →). Responses are **not** drawn in 03A. They appear in scene 04.
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "software or hardware that sits in front of several servers" | Balancer node appears at M1 centre. Three server cards appear behind it. |
| 2 | "decides which server handles each request" | Thin request arrows branch from the balancer to the three servers. |
| 3 | "called the backend pool" | Bracket forms around the servers with the `Backend pool` label. |
| 4 | "App-1, App-2, and App-3" | Names appear one by one, in step with speech. |
| 5 | "the shop's address points to the load balancer" | `shop.example` chip appears with an arrow to the **balancer** only. |
| 6 | "Customers talk to the balancer. The balancer talks to the servers." | `Browser` appears. Highlight Browser → balancer, then balancer → pool. |
 
#### 03B — Algorithms
 
- **On-screen text:** `Algorithm = a rule`, `Round robin`, `Least connections`, request numbers `1 2 3 1`.
- **Connections:** Balancer → App-n (request, →). Numbered packets land on App-1, App-2, App-3, then App-1 again.
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "uses an algorithm. That just means a rule." | Badge `Algorithm = a rule` near the balancer. |
| 2 | "round robin: server one, two, three, and then again" | `Round robin` tag. Packets 1, 2, 3, 1 go to App-1, App-2, App-3, App-1. A small cycle pointer wraps around. |
| 3 | "Other rules exist." | Tag swaps to `Least connections`. Each App shows small dots for open connections (illustrative example, e.g. 3 / 2 / 1). |
| 4 | "picks the server with the fewest active connections" | Next packet goes to the App with the fewest dots. That App is highlighted. |
 
#### 03C — Health checks
 
- **On-screen text:** `Health checks`, `Active`, `Passive`, `GET /health` (mono), `Test request on a timer`, `Watches real traffic`, `Marked failed`, `No new requests`.
- **Connections:** Active probe: balancer → App-n (dotted, →), result returns App-n → balancer as `200 OK` (dashed, ←). Passive: Browser/real request → balancer → App-2 (solid →), **no response returns** (timeout) and the balancer marks App-2 failed.
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "must also know which servers are working" | Each App gets a `?` status chip. |
| 2 | "So it runs health checks." | Section tag `Health checks` appears. |
| 3 | "An active health check is a test request… sent on a timer" | `Active` tag + timer icon at the balancer. Dotted `GET /health` probes go out to all three. Replies return. Chips become ✓ (for the demo, App-2 reply is missing and its chip stays `?` until the next beat). |
| 4 | "A passive health check watches real traffic" | Tag swaps to `Passive`, with an eye icon on the balancer. A real request goes to App-2. It stops there with no reply (timeout ✕). |
| 5 | "marked as failed" | App-2 chip becomes ✕ `Unhealthy`. |
| 6 | "A failed server gets no new requests." | Balancer → App-2 line dims, with a ✕ cap **at the balancer end**. Next packets go to App-1 and App-3 only. |
 
- **Transition → 04:** None needed. App-2 stays ✕ and the layout stays M1. Algorithm and health tags fade out; a `Follow one request` chip fades in.
- **Risks:** (1) Beat 03C-4 shows a user-style request failing. That is correct for passive checks, but keep it brief so it does not steal scene 05's point. (2) Illustrative connection dots must be marked "example" in the notes, not in the video. (3) The label `shop.example` is an invented, reserved example name (RFC 2606), not a real site. (4) Responses are omitted in 03A and 03B on purpose, so viewers see the full request/response pair first in scene 04.
- **Acceptance:** Viewer can say what the pool is, what a rule is, and how active and passive checks differ.
 
---
 
### Scene 04 — Request Flow
 
- **Scene ID / purpose:** `S04-FLOW`. Trace one request end to end, including the response path, while App-2 is out.
- **Narration section:** Script Scene 04, "Now let's follow one request." to "We will keep it simple here." (~135 words).
- **Approx. duration:** 55–75 s (estimate).
- **Template:** `StepTraceScene` on layout M1.
- **Visual elements:** M1 diagram with App-2 already ✕. Packets `GET /products`, `200 OK`. A small **pool status** panel at the balancer. A rotation pointer around the pool. An `X-Forwarded-For` header chip. Dotted background probes. A `Passes in a row` segmented bar under App-2. A `Proxy model` badge.
- **On-screen text:** `Follow one request`, `GET /products`, `Pool status`, `App-1 Healthy`, `App-2 Unhealthy`, `App-3 Healthy`, `Round robin`, `X-Forwarded-For: 203.0.113.10` (mono; documentation IP range from RFC 5737, not a real client), `200 OK`, `Passes in a row`, `Proxy model`.
 
**Connections / packet directions (audit):**
 
| Step | Source → destination | Type | Label |
|---|---|---|---|
| 1 | Browser → Load balancer | Request (solid, →) | `GET /products` |
| 2 | Load balancer → App-3 | Request (solid, →) | `GET /products` + header chip |
| 3 | App-3 → Load balancer | Response (dashed, ←) | `200 OK` |
| 4 | Load balancer → Browser | Response (dashed, ←) | `200 OK` |
| bg | Load balancer → App-1/2/3 | Probe (dotted, →) | `GET /health` |
| bg | App-1, App-3 → Load balancer | Probe result (←) | `200 OK` |
| bg | App-2 → Load balancer | **No result** (timeout ✕) | — |
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "Now let's follow one request." | `Follow one request` chip. Dim the background. |
| 2 | "App-2 is failing its health checks." | App-2 shows ✕, dimmed. A background probe to App-2 gets no reply (timeout ✕). |
| 3 | "A customer opens the product page." | Browser node highlights. |
| 4 | "The browser sends GET slash products to the load balancer." | `GET /products` travels Browser → balancer on the request lane. |
| 5 | "The balancer checks the pool." | `Pool status` panel opens at the balancer. It reads the **stored** status; it does **not** send a probe now. |
| 6 | "App-1 is healthy. App-2 is unhealthy. App-3 is healthy." | Rows appear one at a time in step with speech: ✓, ✕, ✓. |
| 7 | "Round robin now runs over the healthy servers only." | Rotation pointer circles the pool. It reaches App-2's slot, **skips** it, and continues. |
| 8 | "It picks App-3." | App-3 glows with the primary colour. |
| 9 | "forwards the request to App-3, and adds headers such as X-Forwarded-For" | Packet leaves balancer → App-3. The `X-Forwarded-For` chip attaches to the packet. |
| 10 | "App-3 sends 200 OK back to the balancer." | `200 OK` travels App-3 → balancer on the response lane (←). |
| 11 | "The balancer sends 200 OK to the browser." | `200 OK` travels balancer → Browser (←). |
| 12 | "never knows which server replied" | Pool is visually behind the balancer boundary. Browser shows only `200 OK`, no server name. |
| 13 | "health checks keep running" | Low-contrast dotted probes loop to all three. |
| 14 | "App-2 stays out of the pool until it passes enough checks in a row." | `Passes in a row` bar under App-2. It is partly filled and **unnumbered** (thresholds are vendor-specific). App-2 stays out. |
| 15 | "This is the proxy model… We will keep it simple here." | `Proxy model` badge on the balancer. A muted caption: `Other designs: passthrough`. No extra animation. |
 
- **Transition → 05:** Clear the request lane. Dim the pool. Slide the diagram aside to make room for the comparison rows in 05A.
- **Risks:** (1) "The balancer checks the pool" could be read as a live probe; the visual shows a status lookup only (see open question 1). (2) The skip at step 7 is an illustrative way to explain why App-3 is chosen; do not claim it matches one product's exact behavior. (3) Request and response lanes must stay separate. Check arrowheads on mobile size.
- **Acceptance:** Viewer sees request → balancer → App-3 and response → balancer → browser, with App-2 receiving none of it.
 
---
 
### Scene 05 — Trade-offs / Failure
 
- **Scene ID / purpose:** `S05-TRADEOFFS`. Show three limits: detection takes time, the balancer can fail, one backend gives nothing to fail over to.
- **Narration section:** Script Scene 05, "A load balancer is powerful, but it has limits." to "…nothing to fail over to." (~77 words).
- **Approx. duration:** 30–42 s (05A ≈ 10–14, 05B ≈ 13–18, 05C ≈ 6–10; estimates).
- **Templates:** `SplitCompareScene` (05A), `FlowDiagramScene` (05B, 05C).
 
#### 05A — Detection takes time
 
- **Visual elements:** Two stacked rows on a shared mini-diagram (Browser, Load balancer, App-2). Each row has a timeline strip with a `Detection delay` bracket.
- **On-screen text:** `Detection takes time`, `Active: probe finds it`, `Passive: a user finds it first`, `Error`.
- **Connections:**
  - Active row: App-2 fails → dotted probe from balancer → App-2 gets no reply → `Marked failed`. Later user requests are routed elsewhere.
  - Passive row: App-2 fails → a real request Browser → balancer → App-2 (solid →) → error response App-2 → balancer → Browser (dashed ←, `error` colour) → `Marked failed`.
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "A load balancer is powerful, but it has limits." / "First, detection takes time." | Title `Detection takes time`. The two rows appear. |
| 2 | "Active checks find problems early." | Active row plays: failure → probe → ✕ → marked failed, with no user involved. |
| 3 | "Passive checks learn from real errors, so some users may see a failure first." | Passive row plays: a real request reaches the failed server, an error returns to the Browser, then the balancer marks it failed. |
 
- **Risks:** Show a detection gap in **both** rows so viewers do not think active checks are instant. Say "some users may see…" visually as a single user, not "all users". Use the generic label `Error`, not a specific HTTP status.
 
#### 05B — The balancer itself can fail
 
- **Visual elements:** M1 with a single balancer, then variant M2: `Shared address`, `LB-A (active)`, `LB-B (standby)`, pool of three Apps.
- **On-screen text:** `Balancer down`, `Servers unreachable`, `Shared address`, `LB-A (active)`, `LB-B (standby)`, `Cost + complexity`.
- **Connections:** Single balancer: Browser → Load balancer stops at the balancer boundary (✕). The Apps stay green but have no incoming traffic. M2: Browser → Shared address → LB-A (solid) and → LB-B (dashed, standby). LB-A and LB-B → pool. After failure of LB-A the active path moves: Shared address → LB-B becomes solid and the LB-A line dims.
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "Second, the balancer itself can fail." | Balancer turns error. |
| 2 | "If you have only one, everything behind it becomes unreachable." | Request stops at the balancer (✕). Healthy Apps stay green, but with dim, empty lines. `Servers unreachable`. |
| 3 | "production systems use redundant balancers" | Layout morphs to M2. LB-B appears as standby. |
| 4 | (same sentence, failover) | LB-A fails; the shared address moves to LB-B; traffic resumes through LB-B. |
| 5 | "That adds cost and complexity." | `Cost + complexity` badge. Extra nodes visibly present. |
 
- **Risks:** Active/standby is **one** example. Cloud balancers also spread over zones, and active-active exists. Label it `Example` in the notes, not as the only design. Do not name a product.
 
#### 05C — One backend
 
- **Visual elements:** Browser → Load balancer → App-1 only, plus an empty dashed slot.
- **On-screen text:** `Nothing to fail over to`.
- **Connections:** Browser → balancer → App-1 (request, →). App-1 fails (error). The request stops at App-1 (✕) and the error goes back to the Browser. The empty dashed slot has no line.
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "A balancer also cannot fix a single-server setup." | Balancer with one App. |
| 2 | "With only one backend, there is nothing to fail over to." | App-1 fails, request stops, dashed empty slot appears with `Nothing to fail over to`. |
 
- **Risks:** Do not show a "marked unhealthy" status here. Some products ignore failure marking for a single server (NGINX, per research), and the narration does not claim it.
- **Transition → 06:** Elements recombine into the final diagram. Cards for takeaways slide in from the right.
- **Acceptance (scene 05):** Each of the three limits shows **where** the failure happens and what happens to the response.
 
---
 
### Scene 06 — Summary
 
- **Scene ID / purpose:** `S06-SUMMARY`. Recap the mechanism and the three takeaways. Close the loop on `/health`.
- **Narration section:** Script Scene 06, "So, a load balancer spreads requests…" to "…why it is there." (~57 words).
- **Approx. duration:** 22–30 s (estimate).
- **Template:** `RecapScene`.
- **Visual elements:** Final diagram at about 60% scale on the left (Browser → redundant balancers → pool, App-2 shown out). Three takeaway cards on the right. A `/health` code chip near the pool.
- **On-screen text (max about 6 words each):**
  1. `Spreads requests, skips broken servers` (sub: `Does not speed up one server`)
  2. `Health checks create availability`
  3. `Every choice is a trade-off` (sub: `Even the balancer needs a backup`)
  - Code chip: `GET /health`
- **Connections / packet directions:** Same as scene 04: request Browser → balancer → healthy App, response back. Probes dotted to all Apps. No new flows.
 
| Order | Narration cue | Visual action |
|---|---|---|
| 1 | "spreads requests across several servers, and it avoids the broken ones" | Final diagram assembles in flow order. Card 1 appears. One request flows through and skips App-2. |
| 2 | "It does not make one server faster." | Sub-line of card 1 highlights. |
| 3 | "Health checks are what create availability." | Dotted probes pulse once. Card 2 appears. |
| 4 | "every choice has a trade-off, even the balancer itself, which needs a backup" | Card 3 appears. LB-B is highlighted. |
| 5 | "slash health endpoint, you will know why it is there" | `GET /health` chip highlights near the pool. Hold, then fade. |
 
- **Transition (end):** Slow fade out. The end card or outro is **not defined** in the project docs (see open question 5).
- **Risks:** Keep cards short for mobile. The diagram must not compete with the cards, so dim it once all cards are in.
- **Acceptance:** Three takeaways match `script.md` and `research.md` Section 7.
 
---
 
## 4. Transition concept (summary)
 
Principle: **one persistent diagram that evolves**, not new pictures each scene. Node identities and colours stay the same (style guide). A plain cut or a short crossfade is enough; length is set at audio-sync, not now.
 
| Boundary | Concept |
|---|---|
| 01 → 02 | Match cut: the server card persists and grows to hold the meters. |
| 02 → 03 | The dashed balancer outline fills in; Visitors become Browser; servers get names. |
| 03 → 04 | Continuity: same layout, App-2 already ✕. Only tags change. |
| 04 → 05 | Clear lanes and dim the pool; diagram slides aside for the comparison rows. |
| 05 → 06 | Elements recombine into the final diagram; takeaway cards slide in. |
 
---
 
## 5. Additional needs
 
| Asset / component | Already available? | Needed action | License / source |
|---|---|---|---|
| Node cards (Client, Load balancer, App) | Unknown (repo not visible to this draft) | Check `src/components/`, reuse or add | Original |
| Connection styles: request, response, probe, blocked | Unknown | Check, add the dashed/dotted variants if missing | Original |
| Packet component with mono label | Unknown | Check | Original |
| Status chip (✓ / ✕ / ?) | Unknown | Check | Original |
| Capacity meter (CPU, Memory, Connections) | Unknown | Likely add | Original |
| Timeline strip with `Detection delay` bracket | Unknown | Likely add (scene 05A) | Original |
| Rotation pointer for round robin | Unknown | Likely add | Original |
| Pool status panel | Unknown | Likely add (scene 04) | Original |
| Takeaway card | Unknown | Check `InfoCard` | Original |
| Icons (server, window, fork, timer, eye) | Unknown | Choose a licensed or original icon set | To be recorded in `assets-license.md` |
| Audio / SFX | No | Decide at Workflow step 13 | TBD |
 
---
 
## 6. Open questions for the channel owner
 
1. **Scene 04, "The balancer checks the pool."** This can sound like a live check per request. In real balancers the status comes from the earlier health checks. The storyboard draws a **status lookup**, not a probe. If you want it removed from the reader's mind in the narration, that is a script change that needs your approval. I am **not** proposing a change by default.
2. **Scene 03 length.** About 1:05–1:30 is the longest block. It has three beats with different visuals. Check after recording whether it feels long.
3. **Client label.** The storyboard uses `Visitors` (scenes 01–02) and `Browser` (scene 03 onward). Narration also says "customers". Confirm this naming.
4. **Passthrough note in scene 04.** Planned as text only. Confirm this is enough.
5. **Outro / end card, channel branding, and subtitle style** are not defined in the project docs.
6. **Read-aloud check** on the script is still pending. A read-aloud change would require updating the cues here.
 
---
 
## 7. Storyboard approval (draft state)
 
- [ ] Every scene has one clear purpose and a matching narration cue.
- [ ] Diagram behavior and error/response logic have been checked.
- [ ] On-screen text remains readable at mobile size.
- [ ] Timings can be updated after recording without redesigning everything.
- [ ] Existing Remotion components are reused wherever possible.
 
**Next step:** record the voice-over per scene (Workflow step 6–7), then convert actual durations to frames and update this file to "Audio-synced" (step 8–9).
 