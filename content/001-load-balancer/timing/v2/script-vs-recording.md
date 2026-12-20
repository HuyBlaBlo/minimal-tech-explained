# Script vs recording — v2 (processed audio)

Compares the approved Narration blocks in `script.md` with the faster-whisper `large-v3` transcript of `timing/v2/processed/*.wav`. The transcript is automatic, so some differences are ASR errors, not reading differences. Same normalisation as v1. "Same as v1?" = the identical difference (same type, script words and heard words) also appeared in the v1 diff (`timing/script-vs-recording.md`, from the unprocessed audio). Nothing here judges acceptability.

| Scene | File | Script words | Heard words | v1 diffs | v2 diffs | Result |
|---|---|---:|---:|---:|---:|---|
| 01 | `01_hook.wav` | 55 | 56 | 5 | 5 | 5 difference(s) |
| 02 | `02_problem.wav` | 55 | 54 | 5 | 6 | 6 difference(s) |
| 03 | `03_explanation.wav` | 173 | 174 | 17 | 18 | 18 difference(s) |
| 04 | `04_flow.wav` | 144 | 152 | 23 | 24 | 24 difference(s) |
| 05 | `05_tradeoffs.wav` | 79 | 81 | 10 | 9 | 9 difference(s) |
| 06 | `06_summary.wav` | 58 | 58 | 7 | 8 | 8 difference(s) |

## Scene 01 — `01_hook.wav`

| # | Type | Script says | Transcript heard | At (s) | same as v1? (yes/no) |
|---:|---|---|---|---:|---|
| 1 | changed | … **imagine** | **it made** | 0.00 | yes |
| 2 | changed | …an online **shop** | **store** | 1.14 | yes |
| 3 | changed | …the whole **shop** | **store** | 14.56 | yes |
| 4 | changed | …shop goes **offline** | **on supply** | 15.18 | yes |
| 5 | missing | …them put **a** | **—** | 20.74 | yes |

## Scene 02 — `02_problem.wav`

| # | Type | Script says | Transcript heard | At (s) | same as v1? (yes/no) |
|---:|---|---|---|---:|---|
| 1 | changed | … **why does** | **what if** | 0.00 | yes |
| 2 | changed | …one server **fail** | **fails** | 1.00 | yes |
| 3 | changed | …has limited **cpu** | **cpus** | 3.82 | yes |
| 4 | changed | …memory and **connections** | **connection** | 6.08 | yes |
| 5 | changed | …a single **point of** | **pointer** | 13.02 | no |
| 6 | changed | …if something **spreads** | **separates** | 21.16 | yes |

## Scene 03 — `03_explanation.wav`

| # | Type | Script says | Transcript heard | At (s) | same as v1? (yes/no) |
|---:|---|---|---|---:|---|
| 1 | changed | …hardware that **sits** | **is** | 3.94 | yes |
| 2 | changed | …server handles **each request** | **its requests** | 8.20 | no |
| 3 | missing | …servers behind **it** | **—** | 11.22 | yes |
| 4 | changed | …one server **customers talk** | **customer talks** | 25.72 | yes |
| 5 | extra | …the balancer **—** | **and** | 28.66 | yes |
| 6 | changed | …to the **servers** | **server** | 31.50 | yes |
| 7 | changed | …robin server **one** | **1** | 40.96 | yes |
| 8 | changed | …one server **two** | **2** | 42.08 | yes |
| 9 | changed | …two server **three** | **3** | 42.98 | yes |
| 10 | changed | …then again **other** | **all the** | 44.84 | yes |
| 11 | changed | …for example **picks** | **pick** | 48.94 | yes |
| 12 | changed | …but the **balancer** | **banister** | 54.34 | yes |
| 13 | changed | …runs health **checks** | **check** | 58.94 | yes |
| 14 | changed | …checks an **active** | **anti** | 60.02 | no |
| 15 | changed | …health check **is** | **and** | 61.34 | no |
| 16 | changed | …like get **slash** | **select** | 64.48 | yes |
| 17 | changed | …slash health **sent on a** | **send all the** | 65.44 | yes |
| 18 | changed | …requests fail **or** | **all** | 71.82 | yes |

Present in v1, **not** in v2:

| Type | Script says | v1 heard |
|---|---|---|
| changed | …server handles **each** | **its** |
| changed | …called the **backend** | **back end** |

## Scene 04 — `04_flow.wav`

| # | Type | Script says | Transcript heard | At (s) | same as v1? (yes/no) |
|---:|---|---|---|---:|---|
| 1 | changed | …its health **checks a** | **check the** | 4.02 | yes |
| 2 | changed | …a customer **opens** | **open** | 5.52 | no |
| 3 | changed | …opens the **product page** | **broke bay** | 6.30 | yes |
| 4 | changed | …the browser **sends** | **send** | 8.08 | no |
| 5 | changed | …sends get **slash products** | **select product** | 9.06 | yes |
| 6 | changed | …the balancer **checks** | **check** | 12.40 | no |
| 7 | extra | …is unhealthy **—** | **and** | 17.06 | no |
| 8 | changed | …is healthy **round** | **but** | 19.08 | no |
| 9 | changed | …robin now **runs** | **run** | 20.26 | no |
| 10 | changed | …the healthy **servers** | **server** | 21.64 | yes |
| 11 | changed | …only it **picks** | **pick** | 23.30 | no |
| 12 | changed | …the balancer **forwards** | **for work** | 25.56 | no |
| 13 | changed | …3 and **adds headers** | **and add header** | 28.32 | no |
| 14 | changed | …such as **x** | **its** | 29.80 | no |
| 15 | changed | …forwarded for **app** | **a** | 31.32 | no |
| 16 | changed | …3 sends **200 ok** | **to a row k** | 32.42 | no |
| 17 | changed | …balancer sends **200 ok** | **to a row k** | 35.82 | no |
| 18 | changed | …and never **knows** | **knew** | 41.76 | yes |
| 19 | extra | …server replied **—** | **it** | 43.26 | no |
| 20 | changed | …background health **checks keep** | **check keeps** | 45.46 | yes |
| 21 | changed | …keep running **app 2 stays out of** | **up to stay off** | 47.24 | no |
| 22 | changed | …pool until **it passes enough** | **the passing knob** | 49.52 | no |
| 23 | changed | …is the **proxy** | **forcing** | 53.06 | yes |
| 24 | changed | …model some **designs forward** | **design for work** | 54.34 | yes |

Present in v1, **not** in v2:

| Type | Script says | v1 heard |
|---|---|---|
| changed | …one request **app 2 is** | **after its** |
| changed | …the pool **app 1** | **up one** |
| changed | …is healthy **app 2** | **up two** |
| changed | …is unhealthy **app 3** | **and up three** |
| changed | …is healthy **round** | **probe** |
| changed | …it picks **app 3** | **up three** |
| changed | …the balancer **forwards** | **forward** |
| changed | …request to **app** | **r** |
| changed | …3 and **adds headers** | **add header** |
| changed | …such as **x** | **it** |
| changed | …forwarded for **app** | **r** |
| changed | …3 sends **200 ok** | **to rok** |
| changed | …balancer sends **200 ok** | **to rok** |
| changed | …keep running **app** | **r** |
| changed | …pool until **it passes enough** | **the positive node** |

## Scene 05 — `05_tradeoffs.wav`

| # | Type | Script says | Transcript heard | At (s) | same as v1? (yes/no) |
|---:|---|---|---|---:|---|
| 1 | changed | …a **load balancer is** | **lot of balancers are** | 0.46 | yes |
| 2 | extra | …takes time **—** | **to** | 5.96 | yes |
| 3 | changed | …time active **checks find problems** | **check file problem** | 6.72 | yes |
| 4 | changed | …problems early **passive checks learn** | **the patch check learns** | 8.36 | yes |
| 5 | changed | …you have **only** | **a new** | 17.18 | yes |
| 6 | missing | …everything behind **it** | **—** | 18.66 | yes |
| 7 | changed | …also cannot **fix** | **fit** | 28.00 | yes |
| 8 | missing | …with only **one** | **—** | 30.52 | yes |
| 9 | changed | …nothing to **fail** | **fall** | 32.14 | yes |

Present in v1, **not** in v2:

| Type | Script says | v1 heard |
|---|---|---|
| changed | …redundant balancers **that adds** | **thus add** |

## Scene 06 — `06_summary.wav`

| # | Type | Script says | Transcript heard | At (s) | same as v1? (yes/no) |
|---:|---|---|---|---:|---|
| 1 | changed | …so a **load** | **lot** | 1.14 | no |
| 2 | changed | …load balancer **spreads requests across several servers** | **spritz request a cross server of server** | 1.72 | no |
| 3 | changed | …the broken **ones** | **one** | 5.74 | yes |
| 4 | changed | …ones it **does not** | **doesnt** | 6.92 | yes |
| 5 | changed | …faster health **checks** | **check** | 9.54 | no |
| 6 | changed | …balancer itself **which needs** | **will need** | 15.22 | yes |
| 7 | changed | …see a **slash** | **slack** | 18.64 | yes |
| 8 | changed | …know why **it is** | **its** | 21.06 | yes |

Present in v1, **not** in v2:

| Type | Script says | v1 heard |
|---|---|---|
| changed | …so a **load balancer spreads** | **lot of balancers suppress** |
| changed | …are what **create** | **creates** |

