# Cue table v3 — forced alignment, Episode 001

Times come from **forced alignment of the approved `script.md` narration** to `timing/v2/processed/*.wav` (stable-ts 2.19.1, `faster-whisper` `large-v3` backend, CPU int8). Cue text is searched in the script narration, not in an ASR transcript. Local frame = `round(seconds*30)` from 0 at the start of each scene file. Word times are on a 20 ms grid. `check_by_ear` = min word probability < 0.5, or any word shorter than 0.04 s or longer than 1.2 s inside the cue.

**60 of 60 cues have a time. 44 are flagged check_by_ear.**

| Scene | Beat | # | Narration cue | Matched script words | Start (s) | End (s) | Start fr | End fr | Min prob | Check by ear | Flag reason | Method / notes | v2 conf. | v2 start fr | Δ start vs v2 (fr) |
|---|---|---:|---|---|---:|---:|---:|---:|---:|---|---|---|---|---:|---:|
| 01 | 01 | 1 | an online shop on launch day | an online shop on launch day. | 0.400 | 2.580 | 12 | 77 | 0.175 | yes | min prob 0.17<0.5 | exact | high | 16 | -4 |
| 01 | 01 | 2 | A viral post sends many visitors | A viral post sends many visitors | 3.400 | 5.540 | 102 | 166 | 0.795 | no |  | exact | high | 82 | 20 |
| 01 | 01 | 3 | One server handles every request | One server handles every request. | 7.720 | 10.020 | 232 | 301 | 0.824 | no |  | exact | high | 205 | 27 |
| 01 | 01 | 4 | It slows down | It slows down. | 10.840 | 11.710 | 325 | 351 | 0.564 | no |  | exact | high | 298 | 27 |
| 01 | 01 | 5 | Then it crashes… offline | Then it crashes, and the whole shop goes offline. | 12.080 | 16.020 | 362 | 481 | 0.395 | yes | min prob 0.40<0.5 | exact | low |  |  |
| 01 | 01 | 6 | How do websites avoid this? | How do websites avoid this? | 17.140 | 18.760 | 514 | 563 | 0.703 | no |  | exact | high | 475 | 39 |
| 01 | 01 | 7 | put a load balancer in front of their servers | put a load balancer in front of their servers. | 20.380 | 24.340 | 611 | 730 | 0.006 | yes | min prob 0.01<0.5 | exact | high | 611 | 0 |
| 02 | 02 | 1 | Why does one server fail? | Why does one server fail? | 0.280 | 1.450 | 8 | 44 | 0.000 | yes | min prob 0.00<0.5 | exact | low |  |  |
| 02 | 02 | 2 | limited CPU, memory, and connections | limited CPU, memory, and connections. | 3.260 | 6.840 | 98 | 205 | 0.291 | yes | min prob 0.29<0.5 | exact | medium | 97 | 1 |
| 02 | 02 | 3 | if it breaks, nothing else can answer | if it breaks, nothing else can answer. | 7.900 | 10.840 | 237 | 325 | 0.866 | no |  | exact | high | 232 | 5 |
| 02 | 02 | 4 | single point of failure | single point of failure. | 12.620 | 14.220 | 379 | 427 | 0.274 | yes | min prob 0.27<0.5 | exact | medium | 379 | 0 |
| 02 | 02 | 5 | So we add more servers | So we add more servers. | 14.940 | 17.000 | 448 | 510 | 0.308 | yes | min prob 0.31<0.5 | exact | high | 439 | 9 |
| 02 | 02 | 6 | help only if something spreads the requests | help only if something spreads the requests | 19.020 | 22.740 | 571 | 682 | 0.003 | yes | min prob 0.00<0.5 | exact | high | 571 | 0 |
| 02 | 02 | 7 | the job of a load balancer | the job of a load balancer. | 25.080 | 27.600 | 752 | 828 | 0.905 | no |  | exact | high | 753 | -1 |
| 03 | 03A | 1 | software or hardware that sits in front of several servers | software or hardware that sits in front of several servers. | 1.500 | 6.060 | 45 | 182 | 0.221 | yes | min prob 0.22<0.5 | exact | high | 45 | 0 |
| 03 | 03A | 2 | decides which server handles each request | decides which server handles each request. | 6.460 | 9.200 | 194 | 276 | 0.227 | yes | min prob 0.23<0.5 | exact | medium | 194 | 0 |
| 03 | 03A | 3 | called the backend pool | called the backend pool. | 11.640 | 13.000 | 349 | 390 | 0.186 | yes | min prob 0.19<0.5 | exact | high | 347 | 2 |
| 03 | 03A | 4 | App-1, App-2, and App-3 | App-1, App-2, and App-3. | 17.240 | 19.520 | 517 | 586 | 0.501 | no |  | exact | high | 509 | 8 |
| 03 | 03A | 5 | the shop's address points to the load balancer | the shop's address points to the load balancer, | 20.880 | 23.980 | 626 | 719 | 0.702 | no |  | exact | high | 614 | 12 |
| 03 | 03A | 6 | Customers talk to the balancer. The balancer talks to the servers. | Customers talk to the balancer. The balancer talks to the servers. | 26.600 | 32.180 | 798 | 965 | 0.000 | yes | min prob 0.00<0.5 | exact | medium | 772 | 26 |
| 03 | 03B | 1 | uses an algorithm. That just means a rule. | uses an algorithm. That just means a rule. | 35.000 | 38.100 | 1050 | 1143 | 0.247 | yes | min prob 0.25<0.5 | exact | high | 1051 | -1 |
| 03 | 03B | 2 | round robin: server one, two, three, and then again | round robin: server one, server two, server three, and then again. | 40.060 | 45.060 | 1202 | 1352 | 0.251 | yes | min prob 0.25<0.5 | anchored (first 3 / last 3 words; cue paraphrases script). Matched by first and last words only (paraphrase). Words in between were not compared | medium | 1202 | 0 |
| 03 | 03B | 3 | Other rules exist. | Other rules exist. | 45.540 | 46.380 | 1366 | 1391 | 0.003 | yes | min prob 0.00<0.5 | exact | low |  |  |
| 03 | 03B | 4 | picks the server with the fewest active connections | picks the server with the fewest active connections. | 49.300 | 52.560 | 1479 | 1577 | 0.008 | yes | min prob 0.01<0.5 | exact | medium | 1468 | 11 |
| 03 | 03C | 1 | must also know which servers are working | must also know which servers are working. | 54.740 | 57.520 | 1642 | 1726 | 0.732 | no |  | exact | high | 1645 | -3 |
| 03 | 03C | 2 | So it runs health checks. | So it runs health checks. | 58.120 | 59.480 | 1744 | 1784 | 0.155 | yes | min prob 0.15<0.5 | exact | medium | 1726 | 18 |
| 03 | 03C | 3 | An active health check is a test request… sent on a timer | An active health check is a test request, like GET slash health, sent on a timer. | 59.940 | 66.760 | 1798 | 2003 | 0.000 | yes | min prob 0.00<0.5; 'a' 0.04s<0.04 | exact | medium | 1787 | 11 |
| 03 | 03C | 4 | A passive health check watches real traffic | A passive health check watches real traffic. | 67.160 | 70.220 | 2015 | 2107 | 0.852 | no |  | exact | high | 2004 | 11 |
| 03 | 03C | 5 | marked as failed | marked as failed. | 73.620 | 75.000 | 2209 | 2250 | 0.535 | no |  | exact | high | 2209 | 0 |
| 03 | 03C | 6 | A failed server gets no new requests. | A failed server gets no new requests. | 75.720 | 77.880 | 2272 | 2336 | 0.822 | no |  | exact | high | 2262 | 10 |
| 04 | 04 | 1 | Now let's follow one request. | Now let's follow one request. | 0.300 | 1.920 | 9 | 58 | 0.276 | yes | min prob 0.28<0.5 | exact | high | 0 | 9 |
| 04 | 04 | 2 | App-2 is failing its health checks. | App-2 is failing its health checks. | 2.660 | 4.480 | 80 | 134 | 0.269 | yes | min prob 0.27<0.5 | exact | medium | 64 | 16 |
| 04 | 04 | 3 | A customer opens the product page. | A customer opens the product page. | 5.060 | 7.040 | 152 | 211 | 0.000 | yes | min prob 0.00<0.5 | exact | low |  |  |
| 04 | 04 | 4 | The browser sends GET slash products to the load balancer. | The browser sends GET slash products to the load balancer. | 7.520 | 11.400 | 226 | 342 | 0.000 | yes | min prob 0.00<0.5 | exact | medium | 212 | 14 |
| 04 | 04 | 5 | The balancer checks the pool. | The balancer checks the pool. | 11.940 | 13.540 | 358 | 406 | 0.735 | no |  | exact | high | 343 | 15 |
| 04 | 04 | 6 | App-1 is healthy. App-2 is unhealthy. App-3 is healthy. | App-1 is healthy. App-2 is unhealthy. App-3 is healthy. | 14.200 | 19.040 | 426 | 571 | 0.610 | no |  | exact | high | 407 | 19 |
| 04 | 04 | 7 | Round robin now runs over the healthy servers only. | Round robin now runs over the healthy servers only. | 19.620 | 22.660 | 589 | 680 | 0.000 | yes | min prob 0.00<0.5 | exact | medium | 572 | 17 |
| 04 | 04 | 8 | It picks App-3. | It picks App-3. | 23.220 | 24.500 | 697 | 735 | 0.795 | no |  | exact | medium | 686 | 11 |
| 04 | 04 | 9 | forwards the request to App-3, and adds headers such as X-Forwarded-For | forwards the request to App-3, and adds headers such as X-Forwarded-For. | 25.560 | 30.800 | 767 | 924 | 0.000 | yes | min prob 0.00<0.5 | exact | low |  |  |
| 04 | 04 | 10 | App-3 sends 200 OK back to the balancer. | App-3 sends 200 OK back to the balancer. | 31.820 | 34.600 | 955 | 1038 | 0.009 | yes | min prob 0.01<0.5 | exact | medium | 940 | 15 |
| 04 | 04 | 11 | The balancer sends 200 OK to the browser. | The balancer sends 200 OK to the browser. | 34.920 | 37.900 | 1048 | 1137 | 0.764 | no |  | exact | medium | 1030 | 18 |
| 04 | 04 | 12 | never knows which server replied | never knows which server replied. | 41.280 | 43.700 | 1238 | 1311 | 0.075 | yes | min prob 0.07<0.5 | exact | high | 1238 | 0 |
| 04 | 04 | 13 | health checks keep running | health checks keep running. | 45.300 | 46.650 | 1359 | 1400 | 0.206 | yes | min prob 0.21<0.5 | exact | medium | 1355 | 4 |
| 04 | 04 | 14 | App-2 stays out of the pool until it passes enough checks in a row. | App-2 stays out of the pool until it passes enough checks in a row. | 47.640 | 51.800 | 1429 | 1554 | 0.000 | yes | min prob 0.00<0.5; 'of' 0.02s<0.04 | exact | low |  |  |
| 04 | 04 | 15 | This is the proxy model… We will keep it simple here. | This is the proxy model. Some designs forward traffic without ending the client connection. We will keep it simple here. | 52.400 | 58.970 | 1572 | 1769 | 0.015 | yes | min prob 0.01<0.5; 'will' 0.00s<0.04 | exact | high | 1570 | 2 |
| 05 | 05A | 1 | A load balancer is powerful, but it has limits. / First, detection takes time. | A load balancer is powerful, but it has limits. First, detection takes time. | 0.360 | 6.020 | 11 | 181 | 0.079 | yes | min prob 0.08<0.5 | exact | medium | 0 | 11 |
| 05 | 05A | 2 | Active checks find problems early. | Active checks find problems early. | 6.520 | 8.210 | 196 | 246 | 0.083 | yes | min prob 0.08<0.5 | exact | low |  |  |
| 05 | 05A | 3 | Passive checks learn from real errors, so some users may see a failure first. | Passive checks learn from real errors, so some users may see a failure first. | 8.880 | 13.220 | 266 | 397 | 0.003 | yes | min prob 0.00<0.5 | exact | low |  |  |
| 05 | 05B | 1 | Second, the balancer itself can fail. | Second, the balancer itself can fail. | 13.980 | 16.340 | 419 | 490 | 0.679 | yes | 'the' 0.04s<0.04 | exact | high | 409 | 10 |
| 05 | 05B | 2 | If you have only one, everything behind it becomes unreachable. | If you have only one, everything behind it becomes unreachable. | 16.780 | 19.610 | 503 | 588 | 0.129 | yes | min prob 0.13<0.5 | exact | high | 491 | 12 |
| 05 | 05B | 3 | production systems use redundant balancers | production systems use redundant balancers. | 20.780 | 23.680 | 623 | 710 | 0.159 | yes | min prob 0.16<0.5 | exact | high | 626 | -3 |
| 05 | 05B | 4 | (same sentence, failover) | So production systems use redundant balancers. | 20.680 | 23.680 | 620 | 710 | 0.159 | yes | min prob 0.16<0.5 | same sentence as 05B #3 (storyboard gives no text of its own). Window = whole sentence containing 05B #3 (starts at its first word 'So', so it begins -3 frames before 05B #3). Gap between this sentence end and 05B #5 start: 0.340 s (10 frames) | low |  |  |
| 05 | 05B | 5 | That adds cost and complexity. | That adds cost and complexity. | 24.020 | 25.630 | 721 | 769 | 0.274 | yes | min prob 0.27<0.5 | exact | high | 710 | 11 |
| 05 | 05C | 1 | A balancer also cannot fix a single-server setup. | A balancer also cannot fix a single-server setup. | 26.840 | 29.680 | 805 | 890 | 0.002 | yes | min prob 0.00<0.5 | exact | high | 788 | 17 |
| 05 | 05C | 2 | With only one backend, there is nothing to fail over to. | With only one backend, there is nothing to fail over to. | 30.160 | 33.000 | 905 | 990 | 0.000 | yes | min prob 0.00<0.5 | exact | high | 892 | 13 |
| 06 | 06 | 1 | spreads requests across several servers, and it avoids the broken ones | spreads requests across several servers, and it avoids the broken ones. | 1.700 | 6.180 | 51 | 185 | 0.033 | yes | min prob 0.03<0.5 | exact | low |  |  |
| 06 | 06 | 2 | It does not make one server faster. | It does not make one server faster. | 6.860 | 8.680 | 206 | 260 | 0.041 | yes | min prob 0.04<0.5 | exact | medium | 190 | 16 |
| 06 | 06 | 3 | Health checks are what create availability. | Health checks are what create availability. | 9.380 | 11.110 | 281 | 333 | 0.172 | yes | min prob 0.17<0.5 | exact | high | 272 | 9 |
| 06 | 06 | 4 | every choice has a trade-off, even the balancer itself, which needs a backup | every choice has a trade-off, even the balancer itself, which needs a backup. | 12.420 | 16.800 | 373 | 504 | 0.024 | yes | min prob 0.02<0.5 | exact | high | 368 | 5 |
| 06 | 06 | 5 | slash health endpoint, you will know why it is there | slash health endpoint, you will know why it is there. | 18.640 | 21.780 | 559 | 653 | 0.002 | yes | min prob 0.00<0.5 | exact | medium | 559 | 0 |

## Step 3 — cues whose start differs from v2 by more than 6 frames (30)

| Scene | Beat | # | Cue | v2 start fr | v3 start fr | Δ fr | Δ s |
|---|---|---:|---|---:|---:|---:|---:|
| 01 | 01 | 2 | A viral post sends many visitors | 82 | 102 | +20 | +0.67 |
| 01 | 01 | 3 | One server handles every request | 205 | 232 | +27 | +0.90 |
| 01 | 01 | 4 | It slows down | 298 | 325 | +27 | +0.90 |
| 01 | 01 | 6 | How do websites avoid this? | 475 | 514 | +39 | +1.30 |
| 02 | 02 | 5 | So we add more servers | 439 | 448 | +9 | +0.30 |
| 03 | 03A | 4 | App-1, App-2, and App-3 | 509 | 517 | +8 | +0.27 |
| 03 | 03A | 5 | the shop's address points to the load balancer | 614 | 626 | +12 | +0.40 |
| 03 | 03A | 6 | Customers talk to the balancer. The balancer talks to the servers. | 772 | 798 | +26 | +0.87 |
| 03 | 03B | 4 | picks the server with the fewest active connections | 1468 | 1479 | +11 | +0.37 |
| 03 | 03C | 2 | So it runs health checks. | 1726 | 1744 | +18 | +0.60 |
| 03 | 03C | 3 | An active health check is a test request… sent on a timer | 1787 | 1798 | +11 | +0.37 |
| 03 | 03C | 4 | A passive health check watches real traffic | 2004 | 2015 | +11 | +0.37 |
| 03 | 03C | 6 | A failed server gets no new requests. | 2262 | 2272 | +10 | +0.33 |
| 04 | 04 | 1 | Now let's follow one request. | 0 | 9 | +9 | +0.30 |
| 04 | 04 | 2 | App-2 is failing its health checks. | 64 | 80 | +16 | +0.53 |
| 04 | 04 | 4 | The browser sends GET slash products to the load balancer. | 212 | 226 | +14 | +0.47 |
| 04 | 04 | 5 | The balancer checks the pool. | 343 | 358 | +15 | +0.50 |
| 04 | 04 | 6 | App-1 is healthy. App-2 is unhealthy. App-3 is healthy. | 407 | 426 | +19 | +0.63 |
| 04 | 04 | 7 | Round robin now runs over the healthy servers only. | 572 | 589 | +17 | +0.57 |
| 04 | 04 | 8 | It picks App-3. | 686 | 697 | +11 | +0.37 |
| 04 | 04 | 10 | App-3 sends 200 OK back to the balancer. | 940 | 955 | +15 | +0.50 |
| 04 | 04 | 11 | The balancer sends 200 OK to the browser. | 1030 | 1048 | +18 | +0.60 |
| 05 | 05A | 1 | A load balancer is powerful, but it has limits. / First, detection takes time. | 0 | 11 | +11 | +0.37 |
| 05 | 05B | 1 | Second, the balancer itself can fail. | 409 | 419 | +10 | +0.33 |
| 05 | 05B | 2 | If you have only one, everything behind it becomes unreachable. | 491 | 503 | +12 | +0.40 |
| 05 | 05B | 5 | That adds cost and complexity. | 710 | 721 | +11 | +0.37 |
| 05 | 05C | 1 | A balancer also cannot fix a single-server setup. | 788 | 805 | +17 | +0.57 |
| 05 | 05C | 2 | With only one backend, there is nothing to fail over to. | 892 | 905 | +13 | +0.43 |
| 06 | 06 | 2 | It does not make one server faster. | 190 | 206 | +16 | +0.53 |
| 06 | 06 | 3 | Health checks are what create availability. | 272 | 281 | +9 | +0.30 |

## Step 3 — cues that were low or empty in v2 (10)

| Scene | Beat | # | Cue | v2 | v3 start (s) | v3 start fr | v3 end fr | Check by ear |
|---|---|---:|---|---|---:|---:|---:|---|
| 01 | 01 | 5 | Then it crashes… offline | low | 12.080 | 362 | 481 | yes |
| 02 | 02 | 1 | Why does one server fail? | low | 0.280 | 8 | 44 | yes |
| 03 | 03B | 3 | Other rules exist. | low | 45.540 | 1366 | 1391 | yes |
| 04 | 04 | 3 | A customer opens the product page. | low | 5.060 | 152 | 211 | yes |
| 04 | 04 | 9 | forwards the request to App-3, and adds headers such as X-Forwarded-For | low | 25.560 | 767 | 924 | yes |
| 04 | 04 | 14 | App-2 stays out of the pool until it passes enough checks in a row. | low | 47.640 | 1429 | 1554 | yes |
| 05 | 05A | 2 | Active checks find problems early. | low | 6.520 | 196 | 246 | yes |
| 05 | 05A | 3 | Passive checks learn from real errors, so some users may see a failure first. | low | 8.880 | 266 | 397 | yes |
| 05 | 05B | 4 | (same sentence, failover) | low | 20.680 | 620 | 710 | yes |
| 06 | 06 | 1 | spreads requests across several servers, and it avoids the broken ones | low | 1.700 | 51 | 185 | yes |

## Per-scene total frames

| Scene | File | Duration (s) | Total frames |
|---|---|---:|---:|
| 01 | `01_hook.wav` | 26.598458 | 798 |
| 02 | `02_problem.wav` | 28.115333 | 844 |
| 03 | `03_explanation.wav` | 78.652771 | 2360 |
| 04 | `04_flow.wav` | 60.034938 | 1802 |
| 05 | `05_tradeoffs.wav` | 33.267167 | 999 |
| 06 | `06_summary.wav` | 22.251688 | 668 |
