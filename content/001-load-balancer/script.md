# English Narration Script — How Does a Load Balancer Work?

- **Episode ID:** 001-load-balancer
- **Target duration:** 3–5 minutes (verify strictly using recorded narration)
- **Initial draft length:** approximately 400–650 words (based on 130 WPM technical pacing with visual pauses)
- **Audience:** Beginner software developers
- **Research file:** `content/001-load-balancer/research.md`
- **Status:** Approved (narration approved by the channel owner on 2026-12-02). Read-aloud check pending before final recording. 549 words; the duration is an estimate only and must be measured from the recorded voice-over.

## Video objective

**Question to answer:** How does a load balancer receive, distribute, and protect traffic across multiple servers, and what are its limits?

**Three takeaways:**

1. A load balancer directs traffic across several servers and avoids broken ones. It does not make a single server faster.
2. Health checks create availability. Active checks find problems early; passive checks learn from real errors.
3. Every choice has a trade-off, and the balancer itself needs redundancy.

## Scene 01 — Hook

**Narration:**

> Imagine an online shop on launch day.
> A viral post sends many visitors to the site.
> One server handles every request.
> It slows down. Then it crashes, and the whole shop goes offline.
> How do websites avoid this?
> Most of them put a load balancer in front of their servers.
> Let's see how it works.

**Visual cue:** One server, a stream of requests, server turns warning color then error color; site offline.

**Technical claim / source:** Single server overload and crash take the site down. https://www.cloudflare.com/learning/performance/what-is-load-balancing/

## Scene 02 — Problem

**Narration:**

> Why does one server fail?
> A single machine has limited CPU, memory, and connections.
> And if it breaks, nothing else can answer.
> This is called a single point of failure.
> So we add more servers.
> But extra servers help only if something spreads the requests between them.
> That is the job of a load balancer.

**Visual cue:** Server capacity limits, then more servers appear with no traffic path to them.

**Technical claim / source:** Finite CPU, memory and connections; extra servers need something to spread requests. https://www.nginx.com/resources/glossary/reverse-proxy-vs-load-balancer/ ; single point of failure: https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html

## Scene 03 — Explanation

**Narration:**

> A load balancer is software or hardware that sits in front of several servers.
> It decides which server handles each request.
> The group of servers behind it is called the backend pool.
> In our shop, the pool has three servers: App-1, App-2, and App-3.
> Usually, the shop's address points to the load balancer, not to one server.
> Customers talk to the balancer. The balancer talks to the servers.
>
> To choose a server, the balancer uses an algorithm. That just means a rule.
> The simplest rule is round robin: server one, server two, server three, and then again.
> Other rules exist. Least connections, for example, picks the server with the fewest active connections.
>
> But the balancer must also know which servers are working.
> So it runs health checks.
> An active health check is a test request, like GET slash health, sent on a timer.
> A passive health check watches real traffic. If real requests fail or time out, the server is marked as failed.
> A failed server gets no new requests.

**Visual cue:** Balancer node in front of the pool; round-robin arrows 1-2-3; "least connections" label; health-check probes (active) vs. watching real traffic (passive).

**Technical claim / source:** Definitions of load balancer, backend pool, algorithm, round robin, least connections, active and passive health checks. https://www.cloudflare.com/learning/performance/types-of-load-balancing-algorithms/ ; https://nginx.org/en/docs/http/load_balancing.html ; https://www.haproxy.com/documentation/haproxy-configuration-tutorials/reliability/health-checks/ ; DNS points to balancer: https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html

## Scene 04 — Request Flow

**Narration:**

> Now let's follow one request.
> App-2 is failing its health checks.
> A customer opens the product page.
> The browser sends GET slash products to the load balancer.
> The balancer checks the pool.
> App-1 is healthy. App-2 is unhealthy. App-3 is healthy.
> Round robin now runs over the healthy servers only.
> It picks App-3.
> The balancer forwards the request to App-3, and adds headers such as X-Forwarded-For.
>
> App-3 sends 200 OK back to the balancer.
> The balancer sends 200 OK to the browser.
> The customer gets one answer, and never knows which server replied.
>
> In the background, health checks keep running.
> App-2 stays out of the pool until it passes enough checks in a row.
>
> This is the proxy model. Some designs forward traffic without ending the client connection.
> We will keep it simple here.

**Visual cue:** Left-to-right flow Browser → Balancer → App-3 and back; App-2 marked unhealthy, no traffic; background probes loop to all three.

**Technical claim / source:** Healthy-only filtering, X-Forwarded-For, response through the balancer, proxy vs. passthrough. https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html ; https://docs.cloud.google.com/load-balancing/docs/choosing-load-balancer ; threshold behaviour: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html

## Scene 05 — Trade-offs / Failure

**Narration:**

> A load balancer is powerful, but it has limits.
> First, detection takes time.
> Active checks find problems early.
> Passive checks learn from real errors, so some users may see a failure first.
>
> Second, the balancer itself can fail.
> If you have only one, everything behind it becomes unreachable.
> So production systems use redundant balancers.
> That adds cost and complexity.
>
> A balancer also cannot fix a single-server setup.
> With only one backend, there is nothing to fail over to.

**Visual cue:** Failed request hitting a passive-check server; then a single balancer failing; then a standby balancer taking over (active/standby).

**Technical claim / source:** Passive checks expose real users to errors: https://nginx.org/en/docs/http/load_balancing.html ; redundant balancers: https://docs.nginx.com/nginx/admin-guide/high-availability/ha-keepalived/ ; https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html ; one backend adds no availability: https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/

## Scene 06 — Summary

**Narration:**

> So, a load balancer spreads requests across several servers, and it avoids the broken ones.
> It does not make one server faster.
> Health checks are what create availability.
> And every choice has a trade-off, even the balancer itself, which needs a backup.
> Next time you see a slash health endpoint, you will know why it is there.

**Visual cue:** Final diagram with all nodes; three concise takeaways.

**Technical claim / source:** Summary of the points above; `/health` endpoint role: https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html

## Timing after voice recording

| Scene     | Audio file                 | Actual duration (s) | Frames @ 30 FPS | Notes |
| --------- | -------------------------- | ------------------: | --------------: | ----- |
| 01        | `voice/01_hook.wav`        |                     |                 |       |
| 02        | `voice/02_problem.wav`     |                     |                 |       |
| 03        | `voice/03_explanation.wav` |                     |                 |       |
| 04        | `voice/04_flow.wav`        |                     |                 |       |
| 05        | `voice/05_tradeoffs.wav`   |                     |                 |       |
| 06        | `voice/06_summary.wav`     |                     |                 |       |
| **Total** |                            |                     |                 |       |

## Pronunciation notes

| Technical term              | Pronunciation / stress / pause note                |
| --------------------------- | -------------------------------------------------- |
| load balancer               | /loʊd ˈbælənsər/. Stress "BAL"                     |
| backend pool                | "BACK-end", then a long "pool"                     |
| algorithm                   | /ˈælɡərɪðəm/. Stress "AL"                          |
| round robin                 | "ROUND ROB-in". Stress "ROB"                       |
| health check                | Say the "th" clearly, then "check"                 |
| GET slash health / products | Say "get slash health". Short pause before "slash" |
| X-Forwarded-For             | "X FOR-warded FOR". Stress the first "FOR"         |
| 200 OK                      | "two hundred O-K"                                  |
| CPU                         | "C-P-U"                                            |
| single point of failure     | "SIN-gle POINT of FAIL-ure"                        |
| unhealthy                   | /ʌnˈhelθi/. Stress "HEL"                           |
| redundant                   | /rɪˈdʌndənt/. Stress "DUN"                         |
| proxy                       | /ˈprɒksi/. Stress "PROX"                           |
| connections                 | /kəˈnekʃənz/. Stress "NEC"                         |
| complexity                  | /kəmˈpleksəti/. Stress "PLEX"                      |
| fail over                   | "fail OH-ver"                                      |

## Script approval

- [x] Technical facts match approved research.
- [x] English is natural, concise and beginner-friendly.
- [x] Request/response directions are correct.
- [x] No unnecessary claims, metrics or filler.
- [ ] Script has been read aloud and approved before final recording.
