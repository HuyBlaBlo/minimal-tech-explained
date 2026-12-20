# Emphasis map — Episode 001 (audit and result)

Frames are scene-local: `round(start * 30) + 9 - 6` (start of the spoken word); the window ends at `round(end * 30) + 9`. Tracks live in `src/compositions/001-load-balancer/emphasis.ts`, built from `content/001-load-balancer/timing/v3/<scene>.aligned.json`. `node scripts/check-emphasis.mjs` builds every track (a missing word throws) and validates "one primary at a time".

## Audit: before this pass

| Scene | Used the emphasis engine? | Notes |
|---|---|---|
| 01 Hook | No | no track, no `emphasisTarget` |
| 02 Problem | No | meters and badge had no emphasis |
| 03 Explanation | Partly | only the temporary specimen composition (`Episode001Scene03EmphasisSpecimen`, App-1/2/3 + pool); the real scene rendered without a provider, so no glow; tags, balancer and Browser had no emphasis |
| 04 Request flow | No | |
| 05 Trade-offs | No | |
| 06 Summary | No | scene-driven highlights for the chip and a sub-line only |

## Result: every scene has a track

`level`: P = primary (glow), L = list item (glow, secondary), S = secondary (no glow). Target ids are `emphasisTarget` props.

| Scene | Spoken term (time) | Target | State / level |
|---|---|---|---|
| 01 | "visitors" (5.1 s) | `visitors` (VisitorsCluster) | focus P |
| 01 | "server" (7.8) / "slows down" (10.9) | `server` | focus P |
| 01 | "crashes ... offline" (12.6-15.6) | `server` | alert P |
| 01 | "load balancer" (21.4) | `lb` (ghost balancer) | focus P |
| 02 | "server" (0.7) | `server` | focus P |
| 02 | "CPU" (3.8) / "memory" (4.9) / "connections" (6.1) | `meter-0/1/2` | focus L, one after another |
| 02 | "breaks" (8.4) | `server` | alert P |
| 02 | "single point of failure" (12.6) | `spof` badge | focus P |
| 02 | "more servers" (15.7) | `pool-1`, `pool-2` | focus S |
| 02 | "load balancer" (26.4) | `lb` | focus P |
| 03 | "load balancer" (0.3, 22.9), "balancer" (29.8) | `lb` | focus P |
| 03 | "backend pool" (12.2), "pool" (15.2), "servers" (31.5) | `pool` | focus P |
| 03 | "App-1" (17.2), "App-2" (18.1), "App-3" (18.9) | `app-1/2/3` (label Server -> App-N with flash) | focus L |
| 03 | "customers" (26.6) | `browser` | focus P |
| 03 | "algorithm" (35.7), "round robin" (40.1), "least connections" (46.8) | `tag-algorithm`, `tag-round`, `tag-least` | focus P |
| 03 | "one / two / three / again" (41.5-44.6) | `app-1/2/3/1` | focus L (then idle) |
| 03 | "fewest" (50.9) | `app-3` | focus S |
| 03 | "health checks" (58.6), "active" (60.0), "passive" (67.6) | `tag-health`, `tag-active`, `tag-passive` | focus P |
| 03 | "failed" (74.3) | `app-2` | alert P |
| 04 | "App-2 is failing" (2.7) | `app-2` | alert P |
| 04 | "customer" (5.2), "browser" (7.6, 37.2), "customer" (38.8) | `browser` | focus P |
| 04 | "load balancer" (10.3), "balancer" (35.0) | `lb` | focus P |
| 04 | "pool" (13.1) | `pool` | focus P |
| 04 | "App-1" (14.2), "App-2" (15.9), "App-3" (17.3) | `app-1/2/3` | focus L |
| 04 | "healthy / unhealthy / healthy" | `chip-0/1/2` (status chips) | focus S |
| 04 | "round robin" (19.6) | `tag-round` | focus P |
| 04 | "App-3" (23.7, 27.1, 31.8) | `app-3` | focus P |
| 04 | "health checks" (45.3) | `tag-health` | focus P |
| 04 | "App-2" (47.6) | `app-2` | focus P |
| 04 | "passes enough checks" (49.8) | `passes` (segmented bar) | focus P |
| 05 | "active checks" (6.5), "passive checks" (8.9) | `row-active`, `row-passive` (App rows) | focus P |
| 05 | "see a failure first" (11.9) | `row-passive` | alert P |
| 05 | "itself can fail" (15.0) | `lb` | alert P |
| 05 | "redundant balancers" (21.7) | `lb` (P), `lbb` (S) | focus |
| 05 | "single-server setup" (28.5), "backend" (30.6) | `app-1`, `pool` | focus P |
| 06 | "load balancer" (1.2) | `lb` (LB-A) | focus S |
| 06 | "spreads requests" (1.7) | `card-1` | focus P |
| 06 | "servers" (3.6) | `pool` | focus P |
| 06 | "broken ones" (5.5) | `app-2` | alert P |
| 06 | "health checks" (9.4), "trade-off" (13.2) | `card-2`, `card-3` | focus P |
| 06 | "balancer itself" (14.6), "backup" (16.4) | `lb`, `lbb` | focus P |
| 06 | "health endpoint" (18.8) | `code` ("GET /health") | focus P |

Not emphasised on purpose: transitional words without an on-screen element ("simplest", "rule", "timer"), narration about headers or the proxy model (no element exists), and "one server faster" (negative statement).
