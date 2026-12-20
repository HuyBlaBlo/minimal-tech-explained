# Storyboard — How Does a Load Balancer Work?

- **Episode ID:** 001-load-balancer
- **Format:** 1920 × 1080, 30 FPS, 16:9
- **Inputs:** Approved `research.md` and `script.md` (approved 2026-12-02; recording checked by ear 2026-12-14), recorded voice-over, `timing/v3/cue-table.csv`
- **Status:** **AUDIO-SYNCED (Workflow step 9), updated 2026-12-14.** Scene lengths are measured from the recorded voice-over. Cue times come from forced alignment of the approved script text to the audio (stable-ts, `large-v3`). Individual cues are not yet checked by ear; see section 7 and check them in Remotion Studio at step 11.

> **Sync rule.** Narration is quoted only as short cue fragments; the approved `script.md` stays the single source of truth and is **not changed** by this document. Audio frames are counted from the start of each scene's WAV file. Scene-local (Sequence) frames add the lead-in. Final values live in `src/compositions/001-load-balancer/cues.ts` (to be generated from `timing/v3/cue-table.csv`); if a number here differs from that file, the file is wrong or this document is stale.

---

## 1. Timeline (measured)

### 1.1 Frame conventions

- 1 s = 30 frames. Audio frame = `round(seconds × 30)` from the start of the scene WAV.
- **Lead-in:** 9 frames (0.3 s) of silence before the audio starts inside each scene `<Sequence>`.
- **Tail:** 9 frames (0.3 s) after the audio ends.
- **Sequence-local frame of a cue** = audio frame + 9.
- **Visual start** = cue start − 6 frames (`CUE_LEAD_FRAMES = 6`), so the action is visible when the word is spoken. In Sequence-local frames this is **audio frame + 3**. One constant; adjust it after the first preview, not cue by cue.
- Scene changes (cut or short crossfade) happen inside the 18 frames (0.6 s) made by one tail plus the next lead-in. No overlap between Sequences, so the audio of two scenes never overlaps.
- Sequence length = `ceil(audio duration × 30)` + 9 + 9.

### 1.2 Scene table

| Scene           | Audio file           |   Audio (s) | Audio frames (ceil) | Sequence frames | Global start | Global end |
| --------------- | -------------------- | ----------: | ------------------: | --------------: | -----------: | ---------: |
| 01 Hook         | `01_hook.wav`        |      26.598 |                 798 |             816 |            0 |        816 |
| 02 Problem      | `02_problem.wav`     |      28.115 |                 844 |             862 |          816 |       1678 |
| 03 Explanation  | `03_explanation.wav` |      78.653 |                2360 |            2378 |         1678 |       4056 |
| 04 Request flow | `04_flow.wav`        |      60.035 |                1802 |            1820 |         4056 |       5876 |
| 05 Trade-offs   | `05_tradeoffs.wav`   |      33.267 |                 999 |            1017 |         5876 |       6893 |
| 06 Summary      | `06_summary.wav`     |      22.252 |                 668 |             686 |         6893 |       7579 |
| **Total**       |                      | **248.920** |            **7471** |        **7579** |              |            |

- Narration only: 248.92 s (4:08.92). With lead-in and tail: **7579 frames = 252.63 s (4:12.63)**. Inside the 3–5 minute target.
- Global frame = Sequence global start + scene-local frame. Scene components use **local** frames starting at 0; the master composition owns the global timeline.
- The recorded audio is the loudness-processed version (about -14 LUFS). Remotion reads it from `public/episodes/001-load-balancer/voice/`. The same files must be in `voice/`.

### 1.3 Sub-beats (audio frames, from the cue table)

| Sub-beat                 | First cue start | Last cue end | Length (s) |
| ------------------------ | --------------: | -----------: | ---------: |
| 03A Balancer and pool    |              45 |          965 |       30.7 |
| 03B Algorithms           |            1050 |         1577 |       17.6 |
| 03C Health checks        |            1642 |         2336 |       23.1 |
| 05A Detection takes time |              11 |          397 |       12.9 |
| 05B Balancer can fail    |             419 |          769 |       11.7 |
| 05C One backend          |             805 |          990 |        6.2 |

---

## 2. Shared visual grammar (applies to all scenes)

### 2.1 Master layout "M1" (used in scenes 03–06)

Indicative positions on the 1920 × 1080 canvas. Safe zone: 80 px horizontal, 60 px vertical. Final values must come from `LAYOUT` tokens.

| Element               | Indicative centre             | Notes                                             |
| --------------------- | ----------------------------- | ------------------------------------------------- |
| Browser (client)      | x ≈ 260, y ≈ 540              | Node about 280 × 140; left edge stays ≥ 80 px     |
| Load Balancer         | x ≈ 860, y ≈ 540              | Primary-colour border                             |
| App-1 / App-2 / App-3 | x ≈ 1480, y ≈ 300 / 540 / 780 | Vertical column inside the "Backend pool" bracket |
| Backend pool bracket  | x ≈ 1300–1660                 | Label above bracket                               |
| Caption / step bar    | y ≈ 960                       | Inside bottom safe margin                         |

**Variant "M2"** (redundant balancers, scene 05B and 06): add `Shared address` (x ≈ 560), then LB-A (y ≈ 400) and LB-B (y ≈ 680) at x ≈ 960. Browser moves to x ≈ 240 and node widths shrink to about 220 px to stay inside the safe zone.

### 2.2 Node identities (keep the same across scenes)

| Node                         | Label                                                 | Border / colour                     | Icon idea                         |
| ---------------------------- | ----------------------------------------------------- | ----------------------------------- | --------------------------------- |
| Visitors (scenes 01–02 only) | `Visitors`                                            | `secondary`                         | Cluster of small client dots      |
| Browser (scene 03 onward)    | `Browser`                                             | `secondary`                         | Window                            |
| Load balancer                | `Load balancer`                                       | `primary`                           | Fork / splitter                   |
| App servers                  | `App-1`, `App-2`, `App-3` (before scene 03: `Server`) | `surface` card, border by **state** | Server rack                       |
| Status chip                  | ✓ `Healthy`, ✕ `Unhealthy`, `?` unknown               | `success` / `error` / `muted`       | Icon + colour, never colour alone |

### 2.3 Connection and packet styles (direction must be unambiguous)

| Meaning                            | Line style                                              | Colour token                               | Arrowhead                 | Packet                                               |
| ---------------------------------- | ------------------------------------------------------- | ------------------------------------------ | ------------------------- | ---------------------------------------------------- |
| **Request** (towards backend)      | Solid                                                   | `primary`                                  | Points to destination (→) | Small rounded rect, mono label, e.g. `GET /products` |
| **Response** (back towards client) | **Dashed**, separate lane offset below the request lane | `success` for 200 OK, `error` for failures | Points back (←)           | Rect with mono label, e.g. `200 OK`                  |
| **Health probe** (LB → app)        | **Dotted**, thin                                        | `secondary`                                | Points to the app         | Tiny packet `GET /health`                            |
| **Blocked / no new requests**      | Dimmed line with ✕ cap **at the sending end**           | `muted` / `error`                          | None                      | No packet                                            |

Rules: request and response use separate parallel lanes so labels never cover paths or moving packets. Labels are at least 18 px. Connections attach to node boundaries.

### 2.4 Reusable Remotion scene templates (proposed names)

The repo components have not been audited yet. These names are **proposals** and must be matched against the real repo before Workflow step 10. Reuse existing components where they already exist.

| Template            | Purpose                                                                          | Used in                  |
| ------------------- | -------------------------------------------------------------------------------- | ------------------------ |
| `FlowDiagramScene`  | Nodes + connections + packet choreography, driven by a cue list in local frames  | 01, 02B, 03A–C, 05B, 05C |
| `StateChangeScene`  | Node status changes (neutral → warning → error), meters, badges                  | 01 (status), 02A         |
| `StepTraceScene`    | `FlowDiagramScene` plus a step caption bar and persistent request/response lanes | 04                       |
| `SplitCompareScene` | Two stacked rows or panels sharing the same node set, for contrast               | 05A                      |
| `RecapScene`        | Rebuilt final diagram + three takeaway cards                                     | 06                       |

---

## 3. Scene details

In every cue table: **Audio fr** = cue start counted from the start of the WAV file. **Visual fr** = Sequence-local frame where the visual action starts (audio frame + 3). The audio itself starts at Sequence-local frame 9.

### Scene 01 — Hook

- **Scene ID / purpose:** `S01-HOOK`. Make the failure concrete: one server, many requests, site offline, then hint at the fix.
- **Narration section:** Script Scene 01, from "Imagine an online shop on launch day" to "Let's see how it works."
- **Measured:** audio 798 frames (26.6 s); Sequence 816 frames (global 0–816).
- **Template:** `FlowDiagramScene` with a `StateChangeScene` status variant.
- **Visual elements:** `Visitors` cluster, one `Server` node with a qualitative load meter (no numbers), request packets, a response lane, status badge, and a dashed outline node for the load balancer at the end.
- **Node and connection layout:** Visitors at left (x ≈ 300, y ≈ 540) → Server at right (x ≈ 1300, y ≈ 540). The dashed `Load balancer` outline slots in between at the end.
- **On-screen text:** `Visitors`, `Server`, `Slow`, `Offline`, and (at the end) `Load balancer` on the dashed outline.
- **Connections / packet directions:**
  - Visitors → Server: requests, solid, arrowhead →.
  - Server → Visitors: response lane, dashed. It carries fewer and slower packets as load rises, then **no packets** when the server fails.
  - On failure, requests still arrive and stop at the Server boundary with a ✕. Show where they fail, not just a red border.
- **Visual states:** Server neutral → warning (`Slow`) → error (`Offline`).

|   # | Narration cue                                   | Audio fr | Visual fr | Visual action                                                                                                                           |
| --: | ----------------------------------------------- | -------: | --------: | --------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | "an online shop on launch day"                  |       12 |        15 | Server node fades in with the neutral state. Small `Online shop` label above it.                                                        |
|   2 | "A viral post sends many visitors"              |      102 |       105 | Visitors cluster appears. Request packets start thin, then get denser.                                                                  |
|   3 | "One server handles every request"              |      232 |       235 | All request lanes converge on the single Server. Emphasise the single arrow target.                                                     |
|   4 | "It slows down"                                 |      325 |       328 | Load meter rises, state turns warning. Response packets thin out and slow.                                                              |
|   5 | "Then it crashes… offline"                      |      362 |       365 | State turns error. Requests stop at the boundary with ✕. Response lane goes empty. `Offline` badge. (Sentence runs to audio frame 481.) |
|   6 | "How do websites avoid this?"                   |      514 |       517 | Hold the offline state. Optional question text on screen.                                                                               |
|   7 | "put a load balancer in front of their servers" |      611 |       614 | Dashed `Load balancer` outline appears **between** Visitors and Server. It does not animate traffic yet.                                |

- **Transition → 02:** Match cut inside the 18-frame gap. The Server card stays and enlarges to host the capacity meters. Visitors remain.
- **Audio / SFX:** None planned. Decide at Workflow step 13.
- **Risks:** No user counts or traffic numbers (no verified figures). Do not draw a response arrow once the server is down.
- **Acceptance:** Viewer sees many requests → one server → failure → a box placed in front.

---

### Scene 02 — Problem

- **Scene ID / purpose:** `S02-PROBLEM`. Explain two limits of one server (finite resources, single point of failure) and why extra servers need something to spread requests.
- **Narration section:** Script Scene 02, "Why does one server fail?" to "That is the job of a load balancer."
- **Measured:** audio 844 frames (28.1 s); Sequence 862 frames (global 816–1678).
- **Templates:** `StateChangeScene` (02A), then `FlowDiagramScene` (02B).
- **Visual elements:** Enlarged Server card with three meters (`CPU`, `Memory`, `Connections`) and a limit marker, a `Single point of failure` badge, two new `Server` cards, a `?` marker, and the dashed `Load balancer` outline resolving from `?`.
- **Node and connection layout:** 02A: Visitors left, one enlarged Server card centre-right (about 520 × 360). 02B: the card shrinks to the top pool position (App-1 slot), two new cards appear in the App-2 and App-3 slots (names stay `Server` until scene 03), and the balancer slot sits at x ≈ 860.
- **On-screen text:** `CPU`, `Memory`, `Connections`, `Limit`, `Single point of failure`, `?`, `Load balancer`.
- **Connections / packet directions:** Visitors → Server (request, solid →, stops at the failed server). In 02B: Visitors → balancer slot → three servers as **dashed outline arrows** pointing towards the servers (a possible path, not live traffic).
- **Visual states:** Server error (carried over) → neutral with meters → meters at limit → error + badge. New servers idle (muted).

|   # | Narration cue                                 | Audio fr | Visual fr | Visual action                                                                                                  |
| --: | --------------------------------------------- | -------: | --------: | -------------------------------------------------------------------------------------------------------------- |
|   1 | "Why does one server fail?"                   |        8 |        11 | Server card (still red from scene 01) enlarges. Error resets to neutral as meters appear.                      |
|   2 | "limited CPU, memory, and connections"        |       98 |       101 | Three meters reveal one at a time. Each fills to its limit marker (qualitative, no numbers).                   |
|   3 | "if it breaks, nothing else can answer"       |      237 |       240 | Request packets arrive and stop at the server (✕). The area beside the server is visibly empty: no other path. |
|   4 | "single point of failure"                     |      379 |       382 | `Single point of failure` badge appears on the server, with a highlighted outline.                             |
|   5 | "So we add more servers"                      |      448 |       451 | Server card shrinks to the top slot. Two new `Server` cards appear below it.                                   |
|   6 | "help only if something spreads the requests" |      571 |       574 | Request packets stall at the Visitors side. A `?` marks the empty gap. New servers stay idle, with no arrows.  |
|   7 | "the job of a load balancer"                  |      752 |       755 | `?` resolves into the dashed `Load balancer` outline. Dashed arrows → the three servers. Hold.                 |

- **Transition → 03:** The dashed balancer outline fills in to a full node. Visitors become `Browser`; the three servers get names `App-1…3` in scene 03.
- **Risks:** Meters must not imply measured values. Keep the "failed server" error colour consistent with scene 01. Do not show a working balancer yet; scene 03 explains it.
- **Acceptance:** Viewer sees both limits and the missing piece between clients and several servers.

---

### Scene 03 — Explanation

- **Scene ID / purpose:** `S03-EXPLAIN`. Define the balancer and pool, show two algorithms, show active vs passive health checks. This is the longest scene, so it has three beats with a different visual state each, to avoid a static diagram.
- **Narration section:** Script Scene 03, split as 03A "A load balancer is software or hardware…" → "…talks to the servers." · 03B "To choose a server…" → "…fewest active connections." · 03C "But the balancer must also know…" → "A failed server gets no new requests."
- **Measured:** audio 2360 frames (78.7 s); Sequence 2378 frames (global 1678–4056). Beats: 03A ≈ 30.7 s, 03B ≈ 17.6 s, 03C ≈ 23.1 s (section 1.3).
- **Template:** `FlowDiagramScene` on layout M1 for all three beats.
- **Visual elements:** `Browser`, `Load balancer`, `Backend pool` bracket with `App-1/2/3`, an address chip, numbered request packets, an algorithm badge, connection dots, a timer icon, `GET /health` code chip, status chips.

#### 03A — Balancer and pool

- **On-screen text:** `Load balancer`, `Backend pool`, `App-1`, `App-2`, `App-3`, `shop.example`, `Browser`.
- **Connections:** `shop.example` → Load balancer (address points to the balancer, not to a server). Browser → Load balancer (request, →). Load balancer → each App (request, →). Responses are **not** drawn in 03A. They appear in scene 04.

|   # | Narration cue                                                        | Audio fr | Visual fr | Visual action                                                                |
| --: | -------------------------------------------------------------------- | -------: | --------: | ---------------------------------------------------------------------------- |
|   1 | "software or hardware that sits in front of several servers"         |       45 |        48 | Balancer node appears at M1 centre. Three server cards appear behind it.     |
|   2 | "decides which server handles each request"                          |      194 |       197 | Thin request arrows branch from the balancer to the three servers.           |
|   3 | "called the backend pool"                                            |      349 |       352 | Bracket forms around the servers with the `Backend pool` label.              |
|   4 | "App-1, App-2, and App-3"                                            |      517 |       520 | Names appear one by one, in step with speech (names end at audio frame 586). |
|   5 | "the shop's address points to the load balancer"                     |      626 |       629 | `shop.example` chip appears with an arrow to the **balancer** only.          |
|   6 | "Customers talk to the balancer. The balancer talks to the servers." |      798 |       801 | `Browser` appears. Highlight Browser → balancer, then balancer → pool.       |

#### 03B — Algorithms

- **On-screen text:** `Algorithm = a rule`, `Round robin`, `Least connections`, request numbers `1 2 3 1`.
- **Connections:** Balancer → App-n (request, →). Numbered packets land on App-1, App-2, App-3, then App-1 again.

|   # | Narration cue                                         | Audio fr | Visual fr | Visual action                                                                                                                                                       |
| --: | ----------------------------------------------------- | -------: | --------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | "uses an algorithm. That just means a rule."          |     1050 |      1053 | Badge `Algorithm = a rule` near the balancer.                                                                                                                       |
|   2 | "round robin: server one, two, three, and then again" |     1202 |      1205 | `Round robin` tag. Packets 1, 2, 3, 1 go to App-1, App-2, App-3, App-1, one per spoken "server" (cue runs to audio frame 1352). A small cycle pointer wraps around. |
|   3 | "Other rules exist."                                  |     1366 |      1369 | Tag swaps to `Least connections`. Each App shows small dots for open connections (illustrative example, e.g. 3 / 2 / 1).                                            |
|   4 | "picks the server with the fewest active connections" |     1479 |      1482 | Next packet goes to the App with the fewest dots. That App is highlighted.                                                                                          |

#### 03C — Health checks

- **On-screen text:** `Health checks`, `Active`, `Passive`, `GET /health` (mono), `Test request on a timer`, `Watches real traffic`, `Marked failed`, `No new requests`.
- **Connections:** Active probe: balancer → App-n (dotted, →), result returns App-n → balancer as `200 OK` (dashed, ←). Passive: Browser/real request → balancer → App-2 (solid →), **no response returns** (timeout) and the balancer marks App-2 failed.

|   # | Narration cue                                               | Audio fr | Visual fr | Visual action                                                                                                                                                                                                                                             |
| --: | ----------------------------------------------------------- | -------: | --------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | "must also know which servers are working"                  |     1642 |      1645 | Each App gets a `?` status chip.                                                                                                                                                                                                                          |
|   2 | "So it runs health checks."                                 |     1744 |      1747 | Section tag `Health checks` appears.                                                                                                                                                                                                                      |
|   3 | "An active health check is a test request… sent on a timer" |     1798 |      1801 | `Active` tag + timer icon at the balancer. Dotted `GET /health` probes go out to all three. Replies return (cue runs to audio frame 2003, about 6.8 s). Chips become ✓ (for the demo, App-2 reply is missing and its chip stays `?` until the next beat). |
|   4 | "A passive health check watches real traffic"               |     2015 |      2018 | Tag swaps to `Passive`, with an eye icon on the balancer. A real request goes to App-2. It stops there with no reply (timeout ✕).                                                                                                                         |
|   5 | "marked as failed"                                          |     2209 |      2212 | App-2 chip becomes ✕ `Unhealthy`.                                                                                                                                                                                                                         |
|   6 | "A failed server gets no new requests."                     |     2272 |      2275 | Balancer → App-2 line dims, with a ✕ cap **at the balancer end**. Next packets go to App-1 and App-3 only.                                                                                                                                                |

- **Transition → 04:** None needed. App-2 stays ✕ and the layout stays M1. Algorithm and health tags fade out; a `Follow one request` chip fades in.
- **Risks:** (1) Beat 03C-4 shows a user-style request failing. That is correct for passive checks, but keep it brief so it does not steal scene 05's point. (2) Illustrative connection dots must be marked "example" in the notes, not in the video. (3) The label `shop.example` is an invented, reserved example name (RFC 2606), not a real site. (4) Responses are omitted in 03A and 03B on purpose, so viewers see the full request/response pair first in scene 04.
- **Acceptance:** Viewer can say what the pool is, what a rule is, and how active and passive checks differ.

---

### Scene 04 — Request Flow

- **Scene ID / purpose:** `S04-FLOW`. Trace one request end to end, including the response path, while App-2 is out.
- **Narration section:** Script Scene 04, "Now let's follow one request." to "We will keep it simple here."
- **Measured:** audio 1802 frames (60.0 s); Sequence 1820 frames (global 4056–5876).
- **Template:** `StepTraceScene` on layout M1.
- **Visual elements:** M1 diagram with App-2 already ✕. Packets `GET /products`, `200 OK`. A small **pool status** panel at the balancer. A rotation pointer around the pool. An `X-Forwarded-For` header chip. Dotted background probes. A `Passes in a row` segmented bar under App-2. A `Proxy model` badge.
- **On-screen text:** `Follow one request`, `GET /products`, `Pool status`, `App-1 Healthy`, `App-2 Unhealthy`, `App-3 Healthy`, `Round robin`, `X-Forwarded-For: 203.0.113.10` (mono; documentation IP range from RFC 5737, not a real client), `200 OK`, `Passes in a row`, `Proxy model`.

**Connections / packet directions (audit):**

| Step | Source → destination         | Type                      | Label                         |
| ---- | ---------------------------- | ------------------------- | ----------------------------- |
| 1    | Browser → Load balancer      | Request (solid, →)        | `GET /products`               |
| 2    | Load balancer → App-3        | Request (solid, →)        | `GET /products` + header chip |
| 3    | App-3 → Load balancer        | Response (dashed, ←)      | `200 OK`                      |
| 4    | Load balancer → Browser      | Response (dashed, ←)      | `200 OK`                      |
| bg   | Load balancer → App-1/2/3    | Probe (dotted, →)         | `GET /health`                 |
| bg   | App-1, App-3 → Load balancer | Probe result (←)          | `200 OK`                      |
| bg   | App-2 → Load balancer        | **No result** (timeout ✕) | —                             |

|   # | Narration cue                                                             | Audio fr | Visual fr | Visual action                                                                                                                |
| --: | ------------------------------------------------------------------------- | -------: | --------: | ---------------------------------------------------------------------------------------------------------------------------- |
|   1 | "Now let's follow one request."                                           |        9 |        12 | `Follow one request` chip. Dim the background.                                                                               |
|   2 | "App-2 is failing its health checks."                                     |       80 |        83 | App-2 shows ✕, dimmed. A background probe to App-2 gets no reply (timeout ✕).                                                |
|   3 | "A customer opens the product page."                                      |      152 |       155 | Browser node highlights.                                                                                                     |
|   4 | "The browser sends GET slash products to the load balancer."              |      226 |       229 | `GET /products` travels Browser → balancer on the request lane.                                                              |
|   5 | "The balancer checks the pool."                                           |      358 |       361 | `Pool status` panel opens at the balancer. It reads the **stored** status; it does **not** send a probe now.                 |
|   6 | "App-1 is healthy. App-2 is unhealthy. App-3 is healthy."                 |      426 |       429 | Rows appear one at a time in step with speech: ✓, ✕, ✓ (sentence runs to audio frame 571).                                   |
|   7 | "Round robin now runs over the healthy servers only."                     |      589 |       592 | Rotation pointer circles the pool. It reaches App-2's slot, **skips** it, and continues.                                     |
|   8 | "It picks App-3."                                                         |      697 |       700 | App-3 glows with the primary colour.                                                                                         |
|   9 | "forwards the request to App-3, and adds headers such as X-Forwarded-For" |      767 |       770 | Packet leaves balancer → App-3. The `X-Forwarded-For` chip attaches to the packet.                                           |
|  10 | "App-3 sends 200 OK back to the balancer."                                |      955 |       958 | `200 OK` travels App-3 → balancer on the response lane (←).                                                                  |
|  11 | "The balancer sends 200 OK to the browser."                               |     1048 |      1051 | `200 OK` travels balancer → Browser (←).                                                                                     |
|  12 | "never knows which server replied"                                        |     1238 |      1241 | Pool is visually behind the balancer boundary. Browser shows only `200 OK`, no server name.                                  |
|  13 | "health checks keep running"                                              |     1359 |      1362 | Low-contrast dotted probes loop to all three.                                                                                |
|  14 | "App-2 stays out of the pool until it passes enough checks in a row."     |     1429 |      1432 | `Passes in a row` bar under App-2. It is partly filled and **unnumbered** (thresholds are vendor-specific). App-2 stays out. |
|  15 | "This is the proxy model… We will keep it simple here."                   |     1572 |      1575 | `Proxy model` badge on the balancer. A muted caption: `Other designs: passthrough`. No extra animation.                      |

- **Transition → 05:** Clear the request lane. Dim the pool. Slide the diagram aside to make room for the comparison rows in 05A.
- **Risks:** (1) "The balancer checks the pool" could be read as a live probe; the visual shows a status lookup only. The narration stays as approved. (2) The skip at step 7 is an illustrative way to explain why App-3 is chosen; do not claim it matches one product's exact behavior. (3) Request and response lanes must stay separate. Check arrowheads on mobile size. (4) Cues 9, 10 and 14 had weak alignment in the first pass; check them first at step 11.
- **Acceptance:** Viewer sees request → balancer → App-3 and response → balancer → browser, with App-2 receiving none of it.

---

### Scene 05 — Trade-offs / Failure

- **Scene ID / purpose:** `S05-TRADEOFFS`. Show three limits: detection takes time, the balancer can fail, one backend gives nothing to fail over to.
- **Narration section:** Script Scene 05, "A load balancer is powerful, but it has limits." to "…nothing to fail over to."
- **Measured:** audio 999 frames (33.3 s); Sequence 1017 frames (global 5876–6893). Beats: 05A ≈ 12.9 s, 05B ≈ 11.7 s, 05C ≈ 6.2 s (section 1.3).
- **Templates:** `SplitCompareScene` (05A), `FlowDiagramScene` (05B, 05C).

#### 05A — Detection takes time

- **Visual elements:** Two stacked rows on a shared mini-diagram (Browser, Load balancer, App-2). Each row has a timeline strip with a `Detection delay` bracket.
- **On-screen text:** `Detection takes time`, `Active: probe finds it`, `Passive: a user finds it first`, `Error`.
- **Connections:**
  - Active row: App-2 fails → dotted probe from balancer → App-2 gets no reply → `Marked failed`. Later user requests are routed elsewhere.
  - Passive row: App-2 fails → a real request Browser → balancer → App-2 (solid →) → error response App-2 → balancer → Browser (dashed ←, `error` colour) → `Marked failed`.

|   # | Narration cue                                                                      | Audio fr | Visual fr | Visual action                                                                                                                                            |
| --: | ---------------------------------------------------------------------------------- | -------: | --------: | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | "A load balancer is powerful, but it has limits." / "First, detection takes time." |       11 |        14 | Title `Detection takes time`. The two rows appear.                                                                                                       |
|   2 | "Active checks find problems early."                                               |      196 |       199 | Active row plays (about 1.7 s of speech): failure → probe → ✕ → marked failed, with no user involved.                                                    |
|   3 | "Passive checks learn from real errors, so some users may see a failure first."    |      266 |       269 | Passive row plays (about 4.4 s of speech): a real request reaches the failed server, an error returns to the Browser, then the balancer marks it failed. |

- **Risks:** Show a detection gap in **both** rows so viewers do not think active checks are instant. Say "some users may see…" visually as a single user, not "all users". Use the generic label `Error`, not a specific HTTP status. The active row has only about 1.7 s of speech, so keep its animation short and simple.

#### 05B — The balancer itself can fail

- **Visual elements:** M1 with a single balancer, then variant M2: `Shared address`, `LB-A (active)`, `LB-B (standby)`, pool of three Apps.
- **On-screen text:** `Balancer down`, `Servers unreachable`, `Shared address`, `LB-A (active)`, `LB-B (standby)`, `Cost + complexity`.
- **Connections:** Single balancer: Browser → Load balancer stops at the balancer boundary (✕). The Apps stay green but have no incoming traffic. M2: Browser → Shared address → LB-A (solid) and → LB-B (dashed, standby). LB-A and LB-B → pool. After failure of LB-A the active path moves: Shared address → LB-B becomes solid and the LB-A line dims.

**Timing plan for 05B (audio frames).** The sentence "So production systems use redundant balancers." runs from frame 620 to 710 (3.0 s), and "That adds cost and complexity." starts at 721 (a 0.34 s pause). Three seconds is too short for the layout morph plus the failover. So the morph starts earlier and the failover finishes under the next sentence:

| Audio fr | What happens                                                                                                |
| -------: | ----------------------------------------------------------------------------------------------------------- |
|      419 | "Second, the balancer itself can fail." Balancer turns error.                                               |
|      503 | "If you have only one…" Request stops at the balancer. `Servers unreachable`. Hold until 588.               |
|      588 | **Morph to M2 starts** (before the next sentence begins).                                                   |
|  620–650 | "So production systems use redundant balancers." LB-B (standby) fades in; `Shared address` appears.         |
|      680 | LB-A fails (proposed time; set by eye in Studio).                                                           |
|  690–730 | Shared address moves to LB-B; traffic resumes through LB-B. Runs **under** "That adds cost and complexity." |
|      721 | "That adds cost and complexity." `Cost + complexity` badge appears at about frame 740.                      |

|   # | Narration cue                                                     | Audio fr |                Visual fr | Visual action                                                                                                 |
| --: | ----------------------------------------------------------------- | -------: | -----------------------: | ------------------------------------------------------------------------------------------------------------- |
|   1 | "Second, the balancer itself can fail."                           |      419 |                      422 | Balancer turns error.                                                                                         |
|   2 | "If you have only one, everything behind it becomes unreachable." |      503 |                      506 | Request stops at the balancer (✕). Healthy Apps stay green, but with dim, empty lines. `Servers unreachable`. |
|   3 | "production systems use redundant balancers"                      |      623 | 591 (morph starts early) | Layout morphs to M2. LB-B appears as standby.                                                                 |
|   4 | (same sentence, failover)                                         |  620–710 |           683 (proposed) | LB-A fails; the shared address moves to LB-B; traffic resumes through LB-B.                                   |
|   5 | "That adds cost and complexity."                                  |      721 |                      724 | `Cost + complexity` badge. Extra nodes visibly present.                                                       |

- **Risks:** Active/standby is **one** example. Cloud balancers also spread over zones, and active-active exists. Label it `Example` in the notes, not as the only design. Do not name a product.

#### 05C — One backend

- **Visual elements:** Browser → Load balancer → App-1 only, plus an empty dashed slot.
- **On-screen text:** `Nothing to fail over to`.
- **Connections:** Browser → balancer → App-1 (request, →). App-1 fails (error). The request stops at App-1 (✕) and the error goes back to the Browser. The empty dashed slot has no line.

|   # | Narration cue                                              | Audio fr | Visual fr | Visual action                                                                         |
| --: | ---------------------------------------------------------- | -------: | --------: | ------------------------------------------------------------------------------------- |
|   1 | "A balancer also cannot fix a single-server setup."        |      805 |       808 | Balancer with one App.                                                                |
|   2 | "With only one backend, there is nothing to fail over to." |      905 |       908 | App-1 fails, request stops, dashed empty slot appears with `Nothing to fail over to`. |

- **Risks:** Do not show a "marked unhealthy" status here. Some products ignore failure marking for a single server (NGINX, per research), and the narration does not claim it.
- **Transition → 06:** Elements recombine into the final diagram. Cards for takeaways slide in from the right.
- **Acceptance (scene 05):** Each of the three limits shows **where** the failure happens and what happens to the response.

---

### Scene 06 — Summary

- **Scene ID / purpose:** `S06-SUMMARY`. Recap the mechanism and the three takeaways. Close the loop on `/health`.
- **Narration section:** Script Scene 06, "So, a load balancer spreads requests…" to "…why it is there."
- **Measured:** audio 668 frames (22.3 s); Sequence 686 frames (global 6893–7579).
- **Template:** `RecapScene`.
- **Visual elements:** Final diagram at about 60% scale on the left (Browser → redundant balancers → pool, App-2 shown out). Three takeaway cards on the right. A `/health` code chip near the pool.
- **On-screen text (max about 6 words each):**
  1. `Spreads requests, skips broken servers` (sub: `Does not speed up one server`)
  2. `Health checks create availability`
  3. `Every choice is a trade-off` (sub: `Even the balancer needs a backup`)
  - Code chip: `GET /health`
- **Connections / packet directions:** Same as scene 04: request Browser → balancer → healthy App, response back. Probes dotted to all Apps. No new flows.

|   # | Narration cue                                                                  | Audio fr | Visual fr | Visual action                                                                                     |
| --: | ------------------------------------------------------------------------------ | -------: | --------: | ------------------------------------------------------------------------------------------------- |
|   1 | "spreads requests across several servers, and it avoids the broken ones"       |       51 |        54 | Final diagram assembles in flow order. Card 1 appears. One request flows through and skips App-2. |
|   2 | "It does not make one server faster."                                          |      206 |       209 | Sub-line of card 1 highlights.                                                                    |
|   3 | "Health checks are what create availability."                                  |      281 |       284 | Dotted probes pulse once. Card 2 appears.                                                         |
|   4 | "every choice has a trade-off, even the balancer itself, which needs a backup" |      373 |       376 | Card 3 appears. LB-B is highlighted.                                                              |
|   5 | "slash health endpoint, you will know why it is there"                         |      559 |       562 | `GET /health` chip highlights near the pool. Hold, then fade.                                     |

- **Transition (end):** Slow fade out. The end card or outro is **not defined** in the project docs (see open question 4).
- **Risks:** Keep cards short for mobile. The diagram must not compete with the cards, so dim it once all cards are in.
- **Acceptance:** Three takeaways match `script.md` and `research.md` Section 7.

---

## 4. Transition concept (summary)

Principle: **one persistent diagram that evolves**, not new pictures each scene. Node identities and colours stay the same (style guide). A plain cut or a short crossfade inside the 18-frame gap between two scenes is enough.

| Boundary | Concept                                                                           |
| -------- | --------------------------------------------------------------------------------- |
| 01 → 02  | Match cut: the server card persists and grows to hold the meters.                 |
| 02 → 03  | The dashed balancer outline fills in; Visitors become Browser; servers get names. |
| 03 → 04  | Continuity: same layout, App-2 already ✕. Only tags change.                       |
| 04 → 05  | Clear lanes and dim the pool; diagram slides aside for the comparison rows.       |
| 05 → 06  | Elements recombine into the final diagram; takeaway cards slide in.               |

---

## 5. Additional needs

| Asset / component                                    | Already available?             | Needed action                                    | License / source                      |
| ---------------------------------------------------- | ------------------------------ | ------------------------------------------------ | ------------------------------------- |
| Node cards (Client, Load balancer, App)              | Unknown (repo not audited yet) | Check `src/components/`, reuse or add            | Original                              |
| Connection styles: request, response, probe, blocked | Unknown                        | Check, add the dashed/dotted variants if missing | Original                              |
| Packet component with mono label                     | Unknown                        | Check                                            | Original                              |
| Status chip (✓ / ✕ / ?)                              | Unknown                        | Check                                            | Original                              |
| Capacity meter (CPU, Memory, Connections)            | Unknown                        | Likely add                                       | Original                              |
| Timeline strip with `Detection delay` bracket        | Unknown                        | Likely add (scene 05A)                           | Original                              |
| Rotation pointer for round robin                     | Unknown                        | Likely add                                       | Original                              |
| Pool status panel                                    | Unknown                        | Likely add (scene 04)                            | Original                              |
| Takeaway card                                        | Unknown                        | Check `InfoCard`                                 | Original                              |
| Icons (server, window, fork, timer, eye)             | Unknown                        | Choose a licensed or original icon set           | To be recorded in `assets-license.md` |
| Audio / SFX                                          | No                             | Decide at Workflow step 13                       | TBD                                   |

---

## 6. Open questions and decisions

**Decided (2026-12-14):**

- Recording accepted as is; narration unchanged. Question 1 of the draft (the wording "The balancer checks the pool") stays as approved; the visual draws a status lookup, not a live probe.
- File names: `04_flow.wav`, `05_tradeoffs.wav`.
- Lead-in and tail: 9 frames each. Visual lead: 6 frames (`CUE_LEAD_FRAMES`).
- Client label: `Visitors` in scenes 01–02, `Browser` from scene 03.
- Passthrough in scene 04: text caption only.
- Scene 03 length (78.7 s) is inside the earlier planning range (65–90 s); it keeps three beats with different visuals.

**Still open:**

1. Audio source: copy the processed files into `voice/` (originals into `voice/raw/`) and into `public/episodes/001-load-balancer/voice/`. Same sample counts, so no frame changes.
2. Cue check by ear: 16 clips are in `timing/v3/clips/`. The cues most likely to need a manual correction are in scene 04 (cues 9, 10, 14) and scene 05A (cues 2, 3). Final check happens in Remotion Studio (step 11).
3. 05B failover timing (section 3, scene 05B): the times from frame 680 are proposals; set them by eye in Studio.
4. Outro / end card, channel branding, and subtitle style are not defined in the project docs.

---

## 7. Sync quality notes

- **Method:** forced alignment of the approved `script.md` text to the processed audio (`timing/v3/`). All 60 cues have a time. Word times are on a 20 ms grid.
- **Cross-check:** an independent energy check found a pause-then-speech onset within ±0.6 s of the aligned start for 42 of 60 cues; for those, the median difference was −0.035 s and 28 of 42 were within ±0.15 s. For the other cues the aligner and the energy check disagree by up to about 0.5 s. This is a rough heuristic, not ground truth.
- **Earlier timing (free transcription) was less reliable:** cue starts moved by up to 0.8 s between two runs, so v1 and v2 tables are not used.
- **Probability flags:** 44 of 60 cues carry a low-probability flag in `timing/v3/cue-table.csv`. The flag is too strict to be useful on its own (quiet technical terms get low scores even when the time looks right). Use the clips and the preview instead.
- **Hard-sync cues** (check these first at step 11): 01 #5, 02 #1, 03A #4, 03B #2, 03B #4, 03C #5, 04 #6, 04 #8, 04 #9, 04 #10, 04 #11, 04 #14, 05A #2, 05A #3, 05B #3–#5, 06 #1.

---

## 8. Storyboard approval

- [x] Every scene has one clear purpose and a matching narration cue.
- [ ] Diagram behavior and error/response logic have been checked.
- [ ] On-screen text remains readable at mobile size.
- [x] Timings are updated from the recorded voice-over (scene lengths, cue frames, padding).
- [ ] Existing Remotion components are reused wherever possible (repo audit pending).

**Next step:** audit the repo components and generate `cues.ts` from `timing/v3/cue-table.csv` (Workflow step 10), then build scene 01 first.
