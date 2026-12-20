# Draft cue table v2 — Episode 001 (processed audio)

Same method as v1 (`timing/cue-table.md`): cue fragment located in `script.md`, mapped to the `large-v3` word timestamps through a word alignment. Source audio: `timing/v2/processed/*.wav`. Local frame = `round(seconds*30)` from 0 at the start of each scene file. `low` = no confident match: times and frames left empty. Whisper word times are typically good to ±0.1–0.3 s.

Confidence: **high** = first/last cue words heard exactly and ≥80 % of cue words match; **medium** = ≥50 % match with boundaries aligned 1:1; **low** = not found / boundary words not recognised. `changed_vs_v1` is filled when confidence changed or start/end moved by more than 3 frames.

| Scene | Beat | # | Narration cue | Matched (as transcribed) | Start (s) | End (s) | Start fr | End fr | Conf. | Notes | changed_vs_v1 |
|---|---|---:|---|---|---:|---:|---:|---:|---|---|---|
| 01 | 01 | 1 | an online shop on launch day | an online store on launch day | 0.540 | 2.720 | 16 | 82 | high | 5/6 cue words match transcript exactly |  |
| 01 | 01 | 2 | A viral post sends many visitors | A viral post sends many visitors | 2.720 | 5.540 | 82 | 166 | high |  | start -4 fr, end +0 fr (v1 86–166) |
| 01 | 01 | 3 | One server handles every request | One server handles every request | 6.840 | 9.920 | 205 | 298 | high |  | start -9 fr, end +2 fr (v1 214–296) |
| 01 | 01 | 4 | It slows down | It slows down, | 9.920 | 11.600 | 298 | 348 | high |  | start -11 fr, end +0 fr (v1 309–348) |
| 01 | 01 | 5 | Then it crashes… offline |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |  |
| 01 | 01 | 6 | How do websites avoid this? | How do websites avoid this? | 15.820 | 18.600 | 475 | 558 | high |  | start -24 fr, end +1 fr (v1 499–557) |
| 01 | 01 | 7 | put a load balancer in front of their servers | put load balancer in front of their servers | 20.360 | 24.280 | 611 | 728 | high | 8/9 cue words match transcript exactly |  |
| 02 | 02 | 1 | Why does one server fail? | What if one server fails? |  |  |  |  | low | 2/5 cue words match transcript exactly; too many mismatched words |  |
| 02 | 02 | 2 | limited CPU, memory, and connections | limited CPUs, memory, and connection | 3.240 | 6.520 | 97 | 196 | medium | 3/5 cue words match transcript exactly |  |
| 02 | 02 | 3 | if it breaks, nothing else can answer | if it breaks, nothing else can answer | 7.720 | 10.660 | 232 | 320 | high |  |  |
| 02 | 02 | 4 | single point of failure | single -pointer failure | 12.620 | 14.020 | 379 | 421 | medium | 2/4 cue words match transcript exactly | confidence high→medium |
| 02 | 02 | 5 | So we add more servers | So, we add more servers | 14.640 | 16.900 | 439 | 507 | high |  | start +11 fr, end +0 fr (v1 428–507) |
| 02 | 02 | 6 | help only if something spreads the requests | help only if something separates the requests | 19.020 | 22.740 | 571 | 682 | high | 6/7 cue words match transcript exactly |  |
| 02 | 02 | 7 | the job of a load balancer | the job of a load balancer | 25.100 | 27.480 | 753 | 824 | high |  |  |
| 03 | 03A | 1 | software or hardware that sits in front of several servers | software or hardware that is in front of several servers. | 1.500 | 5.760 | 45 | 173 | high | 9/10 cue words match transcript exactly |  |
| 03 | 03A | 2 | decides which server handles each request | decides which server handles its requests. | 6.460 | 8.920 | 194 | 268 | medium | 4/6 cue words match transcript exactly | confidence high→medium |
| 03 | 03A | 3 | called the backend pool | called the backend pool. | 11.580 | 12.720 | 347 | 382 | high |  | confidence medium→high |
| 03 | 03A | 4 | App-1, App-2, and App-3 | app1, app2, and app3. | 16.980 | 19.320 | 509 | 580 | high |  |  |
| 03 | 03A | 5 | the shop's address points to the load balancer | the shop's address points to the load balancer, | 20.480 | 23.920 | 614 | 718 | high |  |  |
| 03 | 03A | 6 | Customers talk to the balancer. The balancer talks to the servers. | customer talks to the balancer, and the balancer talks to the server | 25.720 | 31.940 | 772 | 958 | medium | 8/11 cue words match transcript exactly |  |
| 03 | 03B | 1 | uses an algorithm. That just means a rule. | uses an algorithm, that just means a rule | 35.020 | 37.900 | 1051 | 1137 | high |  |  |
| 03 | 03B | 2 | round robin: server one, two, three, and then again | round robin, server1, server2, server3, and then again | 40.080 | 44.840 | 1202 | 1345 | medium | cue paraphrases script; matched by first/last 3 words; 8/11 cue words match transcript exactly |  |
| 03 | 03B | 3 | Other rules exist. |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |  |
| 03 | 03B | 4 | picks the server with the fewest active connections | pick the server with the fewest active connections | 48.940 | 52.180 | 1468 | 1565 | medium | 7/8 cue words match transcript exactly |  |
| 03 | 03C | 1 | must also know which servers are working | must also know which servers are working, | 54.820 | 57.360 | 1645 | 1721 | high |  |  |
| 03 | 03C | 2 | So it runs health checks. | so it runs health check, | 57.520 | 59.340 | 1726 | 1780 | medium | 4/5 cue words match transcript exactly |  |
| 03 | 03C | 3 | An active health check is a test request… sent on a timer | an anti -health check, and a test request, like get select health, send all the timer. | 59.560 | 66.580 | 1787 | 1997 | medium | 10/16 cue words match transcript exactly |  |
| 03 | 03C | 4 | A passive health check watches real traffic | A passive health check watches real traffic. | 66.800 | 69.980 | 2004 | 2099 | high |  | start -7 fr, end +2 fr (v1 2011–2097) |
| 03 | 03C | 5 | marked as failed | marked as failed. | 73.620 | 74.680 | 2209 | 2240 | high |  |  |
| 03 | 03C | 6 | A failed server gets no new requests. | A failed server gets no new requests. | 75.400 | 77.680 | 2262 | 2330 | high |  |  |
| 04 | 04 | 1 | Now let's follow one request. | Now, let's follow one request, | 0.000 | 1.820 | 0 | 55 | high |  |  |
| 04 | 04 | 2 | App-2 is failing its health checks. | app2 is failing its health check, | 2.120 | 4.340 | 64 | 130 | medium | 6/7 cue words match transcript exactly | confidence low→medium; v1 had no time |
| 04 | 04 | 3 | A customer opens the product page. | the customer open the broke bay, |  |  |  |  | low | 2/6 cue words match transcript exactly; too many mismatched words | confidence medium→low; v2 has no time |
| 04 | 04 | 4 | The browser sends GET slash products to the load balancer. | the browser send get select product to the load balancer, | 7.060 | 11.180 | 212 | 335 | medium | 7/10 cue words match transcript exactly | confidence high→medium |
| 04 | 04 | 5 | The balancer checks the pool. | the balancer check the pool, | 11.440 | 13.340 | 343 | 400 | high | 4/5 cue words match transcript exactly |  |
| 04 | 04 | 6 | App-1 is healthy. App-2 is unhealthy. App-3 is healthy. | app1 is healthy, app2 is unhealthy, and app3 is healthy, | 13.560 | 18.860 | 407 | 566 | high |  | confidence medium→high; start -3 fr, end +4 fr (v1 410–562) |
| 04 | 04 | 7 | Round robin now runs over the healthy servers only. | but robin now run over the healthy server only, | 19.080 | 22.540 | 572 | 676 | medium | 6/9 cue words match transcript exactly | start -12 fr, end +0 fr (v1 584–676) |
| 04 | 04 | 8 | It picks App-3. | it pick app3, | 22.880 | 24.320 | 686 | 730 | medium | 3/4 cue words match transcript exactly | start +4 fr, end +0 fr (v1 682–730) |
| 04 | 04 | 9 | forwards the request to App-3, and adds headers such as X-Forwarded-For |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) | confidence medium→low; v2 has no time |
| 04 | 04 | 10 | App-3 sends 200 OK back to the balancer. | A3 sends to a row K back to the balancer | 31.320 | 34.340 | 940 | 1030 | medium | 6/9 cue words match transcript exactly | start -4 fr, end +0 fr (v1 944–1030) |
| 04 | 04 | 11 | The balancer sends 200 OK to the browser. | The balancer sends to a row K to the browser | 34.340 | 37.580 | 1030 | 1127 | medium | 6/8 cue words match transcript exactly | start -8 fr, end +0 fr (v1 1038–1127) |
| 04 | 04 | 12 | never knows which server replied | never knew which server replied | 41.280 | 43.260 | 1238 | 1298 | high | 4/5 cue words match transcript exactly |  |
| 04 | 04 | 13 | health checks keep running | health check keeps running | 45.180 | 46.520 | 1355 | 1396 | medium | 2/4 cue words match transcript exactly |  |
| 04 | 04 | 14 | App-2 stays out of the pool until it passes enough checks in a row. |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) | confidence medium→low; v2 has no time |
| 04 | 04 | 15 | This is the proxy model… We will keep it simple here. | This is the forcing model Some design for work traffic without ending the client connection We will keep it simple here. | 52.320 | 58.840 | 1570 | 1765 | high | 17/20 cue words match transcript exactly | start +13 fr, end +0 fr (v1 1557–1765) |
| 05 | 05A | 1 | A load balancer is powerful, but it has limits. / First, detection takes time. | A lot of balancers are powerful, but it has limits. First, detection takes time | 0.000 | 5.960 | 0 | 179 | medium | 10/13 cue words match transcript exactly |  |
| 05 | 05A | 2 | Active checks find problems early. | active check file problem early. |  |  |  |  | low | 2/5 cue words match transcript exactly; too many mismatched words |  |
| 05 | 05A | 3 | Passive checks learn from real errors, so some users may see a failure first. |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |  |
| 05 | 05B | 1 | Second, the balancer itself can fail. | Second, the balancer itself can fail. | 13.640 | 16.080 | 409 | 482 | high |  |  |
| 05 | 05B | 2 | If you have only one, everything behind it becomes unreachable. | If you have a new one, everything behind becomes unreachable. | 16.360 | 19.880 | 491 | 596 | high | 8/10 cue words match transcript exactly |  |
| 05 | 05B | 3 | production systems use redundant balancers | production systems use redundant balancers. | 20.880 | 23.680 | 626 | 710 | high |  | start +5 fr, end +0 fr (v1 621–710) |
| 05 | 05B | 4 | (same sentence, failover) |  |  |  |  |  | low | No quoted narration text in cue; nothing to match |  |
| 05 | 05B | 5 | That adds cost and complexity. | That adds cost and complexity. | 23.680 | 25.640 | 710 | 769 | high |  | confidence medium→high |
| 05 | 05C | 1 | A balancer also cannot fix a single-server setup. | A balancer also cannot fit a single server setup, | 26.280 | 29.520 | 788 | 886 | high | 8/9 cue words match transcript exactly |  |
| 05 | 05C | 2 | With only one backend, there is nothing to fail over to. | with only backend, there is nothing to fall over to. | 29.740 | 32.740 | 892 | 982 | high | 9/11 cue words match transcript exactly |  |
| 06 | 06 | 1 | spreads requests across several servers, and it avoids the broken ones |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |  |
| 06 | 06 | 2 | It does not make one server faster. | It doesn't make one server faster. | 6.320 | 8.560 | 190 | 257 | medium | 5/7 cue words match transcript exactly |  |
| 06 | 06 | 3 | Health checks are what create availability. | Health check are what create availability. | 9.080 | 11.040 | 272 | 331 | high | 5/6 cue words match transcript exactly |  |
| 06 | 06 | 4 | every choice has a trade-off, even the balancer itself, which needs a backup | every choice has a trade -off. Even the balancer itself will need a backup. | 12.280 | 16.640 | 368 | 499 | high | 12/14 cue words match transcript exactly |  |
| 06 | 06 | 5 | slash health endpoint, you will know why it is there | slack health endpoint, you will know why it's there. | 18.640 | 21.600 | 559 | 648 | medium | 7/10 cue words match transcript exactly |  |

Confidence counts — v1: high 32, medium 20, low 8; v2: high 32, medium 18, low 10. Cues with a `changed_vs_v1` note: 22.

## Low-confidence cues: gap windows (no time guessed)

Window = end of the previous confident (high/medium) cue in the same scene → start of the next confident cue (or scene start/end). The cue's start lies somewhere inside this window; nothing narrower is claimed.

| Scene | Beat | # | Cue | Previous confident | Next confident | Window start (s) | Window end (s) | Start fr | End fr | Length (s) | Why low |
|---|---|---:|---|---|---|---:|---:|---:|---:|---:|---|
| 01 | 01 | 5 | Then it crashes… offline | 01#4 | 01#6 | 11.600 | 15.820 | 348 | 475 | 4.220 | start or end word not aligned to transcript (ASR differs there) |
| 02 | 02 | 1 | Why does one server fail? | scene start | 02#2 | 0.000 | 3.240 | 0 | 97 | 3.240 | 2/5 cue words match transcript exactly; too many mismatched words |
| 03 | 03B | 3 | Other rules exist. | 03B#2 | 03B#4 | 44.840 | 48.940 | 1345 | 1468 | 4.100 | start or end word not aligned to transcript (ASR differs there) |
| 04 | 04 | 3 | A customer opens the product page. | 04#2 | 04#4 | 4.340 | 7.060 | 130 | 212 | 2.720 | 2/6 cue words match transcript exactly; too many mismatched words |
| 04 | 04 | 9 | forwards the request to App-3, and adds headers such as X-Forwarded-For | 04#8 | 04#10 | 24.320 | 31.320 | 730 | 940 | 7.000 | start or end word not aligned to transcript (ASR differs there) |
| 04 | 04 | 14 | App-2 stays out of the pool until it passes enough checks in a row. | 04#13 | 04#15 | 46.520 | 52.320 | 1396 | 1570 | 5.800 | start or end word not aligned to transcript (ASR differs there) |
| 05 | 05A | 2 | Active checks find problems early. | 05A#1 | 05B#1 | 5.960 | 13.640 | 179 | 409 | 7.680 | 2/5 cue words match transcript exactly; too many mismatched words |
| 05 | 05A | 3 | Passive checks learn from real errors, so some users may see a failure first. | 05A#1 | 05B#1 | 5.960 | 13.640 | 179 | 409 | 7.680 | start or end word not aligned to transcript (ASR differs there) |
| 05 | 05B | 4 | (same sentence, failover) | 05B#3 | 05B#5 | 23.680 | 23.680 | 710 | 710 | 0.000 | No quoted narration text in cue; nothing to match |
| 06 | 06 | 1 | spreads requests across several servers, and it avoids the broken ones | scene start | 06#2 | 0.000 | 6.320 | 0 | 190 | 6.320 | start or end word not aligned to transcript (ASR differs there) |

## Per-scene total frames

| Scene | File | Duration (s) | Total frames (ceil ×30) |
|---|---|---:|---:|
| 01 | `01_hook.wav` | 26.598458 | 798 |
| 02 | `02_problem.wav` | 28.115333 | 844 |
| 03 | `03_explanation.wav` | 78.652771 | 2360 |
| 04 | `04_flow.wav` | 60.034938 | 1802 |
| 05 | `05_tradeoffs.wav` | 33.267167 | 999 |
| 06 | `06_summary.wav` | 22.251688 | 668 |
| **Total** | | 248.920355 | 7471 |
