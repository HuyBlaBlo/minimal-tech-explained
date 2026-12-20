# Check clips — Episode 001 v3

Each clip is exactly 96000 samples (2.000 s at 48 kHz, mono, pcm_s16le), cut from `timing/v2/processed/<scene file>.wav`: 0.5 s before and 1.5 s after the v3 cue start. The cue should therefore begin at **0.500 s** in the clip. Where the cue is within 0.5 s of the start of the scene file, the clip starts at sample 0 instead (the window cannot go before the file), and the cue position in the clip is smaller; this is stated in the table. Originals untouched.

| Clip | Scene file | Cue | v3 start (s) | v3 start frame | Clip begins at (s) | Cue position in clip (s) | Check_by_ear | Expected words (from script) |
|---|---|---|---:|---:|---:|---:|---|---|
| `01_5.wav` | `01_hook.wav` | 01 #5 | 12.080 | 362 | 11.580 | 0.500 | yes | Then it crashes, and the whole shop goes offline. |
| `02_1.wav` | `02_problem.wav` | 02 #1 | 0.280 | 8 | 0.000 | 0.280 | yes | Why does one server fail? |
| `03A_4.wav` | `03_explanation.wav` | 03A #4 | 17.240 | 517 | 16.740 | 0.500 | no | App-1, App-2, and App-3. |
| `03B_2.wav` | `03_explanation.wav` | 03B #2 | 40.060 | 1202 | 39.560 | 0.500 | yes | round robin: server one, server two, server three, and then again. |
| `03B_4.wav` | `03_explanation.wav` | 03B #4 | 49.300 | 1479 | 48.800 | 0.500 | yes | picks the server with the fewest active connections. |
| `03C_5.wav` | `03_explanation.wav` | 03C #5 | 73.620 | 2209 | 73.120 | 0.500 | no | marked as failed. |
| `04_6.wav` | `04_flow.wav` | 04 #6 | 14.200 | 426 | 13.700 | 0.500 | no | App-1 is healthy. App-2 is unhealthy. App-3 is healthy. |
| `04_8.wav` | `04_flow.wav` | 04 #8 | 23.220 | 697 | 22.720 | 0.500 | no | It picks App-3. |
| `04_9.wav` | `04_flow.wav` | 04 #9 | 25.560 | 767 | 25.060 | 0.500 | yes | forwards the request to App-3, and adds headers such as X-Forwarded-For. |
| `04_10.wav` | `04_flow.wav` | 04 #10 | 31.820 | 955 | 31.320 | 0.500 | yes | App-3 sends 200 OK back to the balancer. |
| `04_11.wav` | `04_flow.wav` | 04 #11 | 34.920 | 1048 | 34.420 | 0.500 | no | The balancer sends 200 OK to the browser. |
| `04_14.wav` | `04_flow.wav` | 04 #14 | 47.640 | 1429 | 47.140 | 0.500 | yes | App-2 stays out of the pool until it passes enough checks in a row. |
| `05A_2.wav` | `05_tradeoffs.wav` | 05A #2 | 6.520 | 196 | 6.020 | 0.500 | yes | Active checks find problems early. |
| `05A_3.wav` | `05_tradeoffs.wav` | 05A #3 | 8.880 | 266 | 8.380 | 0.500 | yes | Passive checks learn from real errors, so some users may see a failure first. |
| `05B_3.wav` | `05_tradeoffs.wav` | 05B #3 | 20.780 | 623 | 20.280 | 0.500 | yes | production systems use redundant balancers. |
| `06_1.wav` | `06_summary.wav` | 06 #1 | 1.700 | 51 | 1.200 | 0.500 | yes | spreads requests across several servers, and it avoids the broken ones. |
