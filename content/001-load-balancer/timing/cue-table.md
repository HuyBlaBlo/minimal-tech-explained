# Draft cue table — Episode 001

Cue start/end come from faster-whisper word timestamps, mapped through the approved script text (so a cue is still found even when ASR misheard some words). Local frame = `round(seconds*30)` from 0 at the start of each scene WAV. `low` = not matched with confidence: times and frames left empty. Word timestamps from Whisper are typically good to ±0.1–0.3 s; verify by ear/waveform before final lock.

Confidence: **high** = first/last cue words heard exactly and ≥80 % of cue words match; **medium** = ≥50 % match, boundaries aligned 1:1; **low** = not found / boundary words not recognised.

| Scene | Beat | # | Narration cue | Matched (as transcribed) | Start (s) | End (s) | Start fr | End fr | Conf. | Notes |
|---|---|---:|---|---|---:|---:|---:|---:|---|---|
| 01 | 01 | 1 | an online shop on launch day | an online store on launch day. | 0.520 | 2.700 | 16 | 81 | high | 5/6 cue words match transcript exactly |
| 01 | 01 | 2 | A viral post sends many visitors | A viral post sends many visitors | 2.860 | 5.540 | 86 | 166 | high |  |
| 01 | 01 | 3 | One server handles every request | One server handles every request. | 7.140 | 9.860 | 214 | 296 | high |  |
| 01 | 01 | 4 | It slows down | It slows down, | 10.300 | 11.600 | 309 | 348 | high |  |
| 01 | 01 | 5 | Then it crashes… offline |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |
| 01 | 01 | 6 | How do websites avoid this? | How do websites avoid this? | 16.620 | 18.580 | 499 | 557 | high |  |
| 01 | 01 | 7 | put a load balancer in front of their servers | put load balancer in front of their servers. | 20.380 | 24.260 | 611 | 728 | high | 8/9 cue words match transcript exactly |
| 02 | 02 | 1 | Why does one server fail? | What if one server fails? |  |  |  |  | low | 2/5 cue words match transcript exactly; too many mismatched words |
| 02 | 02 | 2 | limited CPU, memory, and connections | limited CPUs, memory, and connection, | 3.260 | 6.520 | 98 | 196 | medium | 3/5 cue words match transcript exactly |
| 02 | 02 | 3 | if it breaks, nothing else can answer | if it breaks, nothing else can answer. | 7.740 | 10.640 | 232 | 319 | high |  |
| 02 | 02 | 4 | single point of failure | single point of failure. | 12.620 | 14.020 | 379 | 421 | high |  |
| 02 | 02 | 5 | So we add more servers | So, we add more servers, | 14.280 | 16.900 | 428 | 507 | high |  |
| 02 | 02 | 6 | help only if something spreads the requests | help only if something separates the requests | 19.000 | 22.740 | 570 | 682 | high | 6/7 cue words match transcript exactly |
| 02 | 02 | 7 | the job of a load balancer | the job of a load balancer. | 25.080 | 27.460 | 752 | 824 | high |  |
| 03 | 03A | 1 | software or hardware that sits in front of several servers | software or hardware that is in front of several servers. | 1.480 | 5.740 | 44 | 172 | high | 9/10 cue words match transcript exactly |
| 03 | 03A | 2 | decides which server handles each request | decides which server handles its request. | 6.460 | 8.920 | 194 | 268 | high | 5/6 cue words match transcript exactly |
| 03 | 03A | 3 | called the backend pool | called the back -end pool. | 11.580 | 12.700 | 347 | 381 | medium | 3/4 cue words match transcript exactly |
| 03 | 03A | 4 | App-1, App-2, and App-3 | app1, app2, and app3. | 16.960 | 19.320 | 509 | 580 | high |  |
| 03 | 03A | 5 | the shop's address points to the load balancer | the shop's address points to the load balancer, | 20.480 | 23.900 | 614 | 717 | high |  |
| 03 | 03A | 6 | Customers talk to the balancer. The balancer talks to the servers. | customer talks to the balancer, and the balancer talks to the server. | 25.720 | 31.940 | 772 | 958 | medium | 8/11 cue words match transcript exactly |
| 03 | 03B | 1 | uses an algorithm. That just means a rule. | uses an algorithm, that just means a rule. | 35.000 | 37.880 | 1050 | 1136 | high |  |
| 03 | 03B | 2 | round robin: server one, two, three, and then again | round -robin, server1, server2, server3, and then again. | 40.080 | 44.800 | 1202 | 1344 | medium | cue paraphrases script; matched by first/last 3 words; 8/11 cue words match transcript exactly |
| 03 | 03B | 3 | Other rules exist. |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |
| 03 | 03B | 4 | picks the server with the fewest active connections | pick the server with the fewest active connections. | 48.940 | 52.180 | 1468 | 1565 | medium | 7/8 cue words match transcript exactly |
| 03 | 03C | 1 | must also know which servers are working | must also know which servers are working. | 54.800 | 57.320 | 1644 | 1720 | high |  |
| 03 | 03C | 2 | So it runs health checks. | So it runs health check, | 57.620 | 59.320 | 1729 | 1780 | medium | 4/5 cue words match transcript exactly |
| 03 | 03C | 3 | An active health check is a test request… sent on a timer | an active health check is a test request, like get select health, send all the timer. | 59.560 | 66.560 | 1787 | 1997 | medium | 12/16 cue words match transcript exactly |
| 03 | 03C | 4 | A passive health check watches real traffic | A passive health check watches real traffic. | 67.020 | 69.900 | 2011 | 2097 | high |  |
| 03 | 03C | 5 | marked as failed | marked as failed. | 73.620 | 74.640 | 2209 | 2239 | high |  |
| 03 | 03C | 6 | A failed server gets no new requests. | A failed server gets no new requests. | 75.380 | 77.680 | 2261 | 2330 | high |  |
| 04 | 04 | 1 | Now let's follow one request. | Now, let's follow one request. | 0.000 | 1.800 | 0 | 54 | high |  |
| 04 | 04 | 2 | App-2 is failing its health checks. |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |
| 04 | 04 | 3 | A customer opens the product page. | the customer opens the broke bay. | 4.540 | 6.820 | 136 | 205 | medium | 3/6 cue words match transcript exactly |
| 04 | 04 | 4 | The browser sends GET slash products to the load balancer. | The browser sends get select product to the load balancer. | 7.040 | 11.160 | 211 | 335 | high | 8/10 cue words match transcript exactly |
| 04 | 04 | 5 | The balancer checks the pool. | The balancer checks the pool. | 11.440 | 13.320 | 343 | 400 | high |  |
| 04 | 04 | 6 | App-1 is healthy. App-2 is unhealthy. App-3 is healthy. | Up one is healthy, up two is unhealthy, and up three is healthy. | 13.660 | 18.740 | 410 | 562 | medium | 6/12 cue words match transcript exactly |
| 04 | 04 | 7 | Round robin now runs over the healthy servers only. | Probe Robin now runs over the healthy server only. | 19.480 | 22.540 | 584 | 676 | medium | 7/9 cue words match transcript exactly |
| 04 | 04 | 8 | It picks App-3. | It picks up three. | 22.720 | 24.320 | 682 | 730 | medium | 2/4 cue words match transcript exactly |
| 04 | 04 | 9 | forwards the request to App-3, and adds headers such as X-Forwarded-For | forward the request to R3 and add header such as it forwarded for. | 25.540 | 30.760 | 766 | 923 | medium | 9/14 cue words match transcript exactly |
| 04 | 04 | 10 | App-3 sends 200 OK back to the balancer. | R3 sends to Rok back to the balancer. | 31.460 | 34.340 | 944 | 1030 | medium | 6/9 cue words match transcript exactly |
| 04 | 04 | 11 | The balancer sends 200 OK to the browser. | The balancer sends to Rok to the browser. | 34.600 | 37.580 | 1038 | 1127 | medium | 6/8 cue words match transcript exactly |
| 04 | 04 | 12 | never knows which server replied | never knew which server replied. | 41.260 | 43.240 | 1238 | 1297 | high | 4/5 cue words match transcript exactly |
| 04 | 04 | 13 | health checks keep running | health check keeps running. | 45.180 | 46.520 | 1355 | 1396 | medium | 2/4 cue words match transcript exactly |
| 04 | 04 | 14 | App-2 stays out of the pool until it passes enough checks in a row. | R2 stays out of the pool until the positive node checks in a row. | 47.020 | 51.500 | 1411 | 1545 | medium | 11/15 cue words match transcript exactly |
| 04 | 04 | 15 | This is the proxy model… We will keep it simple here. | This is the forcing model. some design for work traffic without ending the client connection. We will keep it simple here. | 51.900 | 58.820 | 1557 | 1765 | high | 17/20 cue words match transcript exactly |
| 05 | 05A | 1 | A load balancer is powerful, but it has limits. / First, detection takes time. | A lot of balancers are powerful, but it has limits. First, detection takes time | 0.000 | 5.960 | 0 | 179 | medium | 10/13 cue words match transcript exactly |
| 05 | 05A | 2 | Active checks find problems early. | active check file problem early. |  |  |  |  | low | 2/5 cue words match transcript exactly; too many mismatched words |
| 05 | 05A | 3 | Passive checks learn from real errors, so some users may see a failure first. |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |
| 05 | 05B | 1 | Second, the balancer itself can fail. | Second, the balancer itself can fail. | 13.620 | 16.120 | 409 | 484 | high |  |
| 05 | 05B | 2 | If you have only one, everything behind it becomes unreachable. | If you have a new one, everything behind becomes unreachable. | 16.340 | 19.880 | 490 | 596 | high | 8/10 cue words match transcript exactly |
| 05 | 05B | 3 | production systems use redundant balancers | production systems use redundant balancers, | 20.700 | 23.680 | 621 | 710 | high |  |
| 05 | 05B | 4 | (same sentence, failover) |  |  |  |  |  | low | No quoted narration text in cue; nothing to match |
| 05 | 05B | 5 | That adds cost and complexity. | thus add cost and complexity. | 23.680 | 25.640 | 710 | 769 | medium | 3/5 cue words match transcript exactly |
| 05 | 05C | 1 | A balancer also cannot fix a single-server setup. | A balancer also cannot fit a single server setup, | 26.280 | 29.520 | 788 | 886 | high | 8/9 cue words match transcript exactly |
| 05 | 05C | 2 | With only one backend, there is nothing to fail over to. | with only backend, there is nothing to fall over to. | 29.740 | 32.740 | 892 | 982 | high | 9/11 cue words match transcript exactly |
| 06 | 06 | 1 | spreads requests across several servers, and it avoids the broken ones |  |  |  |  |  | low | start or end word not aligned to transcript (ASR differs there) |
| 06 | 06 | 2 | It does not make one server faster. | It doesn't make one server faster. | 6.340 | 8.540 | 190 | 256 | medium | 5/7 cue words match transcript exactly |
| 06 | 06 | 3 | Health checks are what create availability. | Health checks are what creates availability, | 9.180 | 11.040 | 275 | 331 | high | 5/6 cue words match transcript exactly |
| 06 | 06 | 4 | every choice has a trade-off, even the balancer itself, which needs a backup | every choice has a trade -off. Even the balancer itself will need a backup. | 12.260 | 16.680 | 368 | 500 | high | 12/14 cue words match transcript exactly |
| 06 | 06 | 5 | slash health endpoint, you will know why it is there | Slack health endpoint, you will know why it's there. | 18.640 | 21.620 | 559 | 649 | medium | 7/10 cue words match transcript exactly |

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
