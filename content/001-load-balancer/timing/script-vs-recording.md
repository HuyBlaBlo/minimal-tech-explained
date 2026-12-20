# Script vs recording

Compares the approved Narration blocks in `script.md` with the faster-whisper transcript of each WAV. **Important:** the right-hand side is an automatic transcript (see README for model), not a human transcription, so some differences are ASR mistakes rather than reading differences. Listen to the timestamps given to tell the two apart. Nothing here judges whether a difference is acceptable.

Normalisation: lowercase; punctuation removed; apostrophes removed (`let's`→`lets`); hyphens and `/` split into words (`/` → `slash`); letter/digit boundaries split (`app1`→`app 1`). Script text already spells out `slash`.

| Scene | File | Script words | Heard words | Result |
|---|---|---:|---:|---|
| 01 | `01_hook.wav` | 55 | 56 | 5 difference(s) |
| 02 | `02_problem.wav` | 55 | 55 | 5 difference(s) |
| 03 | `03_explanation.wav` | 173 | 175 | 17 difference(s) |
| 04 | `04_flow.wav` | 144 | 145 | 23 difference(s) |
| 05 | `05_tradeoffs.wav` | 79 | 81 | 10 difference(s) |
| 06 | `06_summary.wav` | 58 | 57 | 7 difference(s) |

## Scene 01 — `01_hook.wav`

| # | Type | Script says | Transcript heard | At (s) |
|---:|---|---|---|---:|
| 1 | changed | … **imagine** | **it made** | 0.00 |
| 2 | changed | …an online **shop** | **store** | 1.14 |
| 3 | changed | …the whole **shop** | **store** | 14.56 |
| 4 | changed | …shop goes **offline** | **on supply** | 15.16 |
| 5 | missing | …them put **a** | **—** | 20.78 |

## Scene 02 — `02_problem.wav`

| # | Type | Script says | Transcript heard | At (s) |
|---:|---|---|---|---:|
| 1 | changed | … **why does** | **what if** | 0.00 |
| 2 | changed | …one server **fail** | **fails** | 1.00 |
| 3 | changed | …has limited **cpu** | **cpus** | 3.82 |
| 4 | changed | …memory and **connections** | **connection** | 6.06 |
| 5 | changed | …if something **spreads** | **separates** | 21.18 |

## Scene 03 — `03_explanation.wav`

| # | Type | Script says | Transcript heard | At (s) |
|---:|---|---|---|---:|
| 1 | changed | …hardware that **sits** | **is** | 3.94 |
| 2 | changed | …server handles **each** | **its** | 8.20 |
| 3 | missing | …servers behind **it** | **—** | 11.20 |
| 4 | changed | …called the **backend** | **back end** | 12.18 |
| 5 | changed | …one server **customers talk** | **customer talks** | 25.72 |
| 6 | extra | …the balancer **—** | **and** | 28.66 |
| 7 | changed | …to the **servers** | **server** | 31.50 |
| 8 | changed | …robin server **one** | **1** | 40.96 |
| 9 | changed | …one server **two** | **2** | 42.08 |
| 10 | changed | …two server **three** | **3** | 43.00 |
| 11 | changed | …then again **other** | **all the** | 45.20 |
| 12 | changed | …for example **picks** | **pick** | 48.94 |
| 13 | changed | …but the **balancer** | **banister** | 54.34 |
| 14 | changed | …runs health **checks** | **check** | 58.94 |
| 15 | changed | …like get **slash** | **select** | 64.48 |
| 16 | changed | …slash health **sent on a** | **send all the** | 65.44 |
| 17 | changed | …requests fail **or** | **all** | 71.82 |

## Scene 04 — `04_flow.wav`

| # | Type | Script says | Transcript heard | At (s) |
|---:|---|---|---|---:|
| 1 | changed | …one request **app 2 is** | **after its** | 2.12 |
| 2 | changed | …its health **checks a** | **check the** | 4.04 |
| 3 | changed | …opens the **product page** | **broke bay** | 6.30 |
| 4 | changed | …sends get **slash products** | **select product** | 9.06 |
| 5 | changed | …the pool **app 1** | **up one** | 13.66 |
| 6 | changed | …is healthy **app 2** | **up two** | 15.46 |
| 7 | changed | …is unhealthy **app 3** | **and up three** | 17.02 |
| 8 | changed | …is healthy **round** | **probe** | 19.48 |
| 9 | changed | …the healthy **servers** | **server** | 21.66 |
| 10 | changed | …it picks **app 3** | **up three** | 23.70 |
| 11 | changed | …the balancer **forwards** | **forward** | 25.54 |
| 12 | changed | …request to **app** | **r** | 27.14 |
| 13 | changed | …3 and **adds headers** | **add header** | 28.26 |
| 14 | changed | …such as **x** | **it** | 29.80 |
| 15 | changed | …forwarded for **app** | **r** | 31.46 |
| 16 | changed | …3 sends **200 ok** | **to rok** | 32.44 |
| 17 | changed | …balancer sends **200 ok** | **to rok** | 35.84 |
| 18 | changed | …and never **knows** | **knew** | 41.76 |
| 19 | changed | …background health **checks keep** | **check keeps** | 45.48 |
| 20 | changed | …keep running **app** | **r** | 47.02 |
| 21 | changed | …pool until **it passes enough** | **the positive node** | 49.50 |
| 22 | changed | …is the **proxy** | **forcing** | 53.04 |
| 23 | changed | …model some **designs forward** | **design for work** | 54.24 |

## Scene 05 — `05_tradeoffs.wav`

| # | Type | Script says | Transcript heard | At (s) |
|---:|---|---|---|---:|
| 1 | changed | …a **load balancer is** | **lot of balancers are** | 0.46 |
| 2 | extra | …takes time **—** | **to** | 5.96 |
| 3 | changed | …time active **checks find problems** | **check file problem** | 6.70 |
| 4 | changed | …problems early **passive checks learn** | **the patch check learns** | 8.34 |
| 5 | changed | …you have **only** | **a new** | 17.18 |
| 6 | missing | …everything behind **it** | **—** | 18.66 |
| 7 | changed | …redundant balancers **that adds** | **thus add** | 23.68 |
| 8 | changed | …also cannot **fix** | **fit** | 28.00 |
| 9 | missing | …with only **one** | **—** | 30.52 |
| 10 | changed | …nothing to **fail** | **fall** | 32.14 |

## Scene 06 — `06_summary.wav`

| # | Type | Script says | Transcript heard | At (s) |
|---:|---|---|---|---:|
| 1 | changed | …so a **load balancer spreads** | **lot of balancers suppress** | 1.16 |
| 2 | changed | …the broken **ones** | **one** | 5.74 |
| 3 | changed | …ones it **does not** | **doesnt** | 6.90 |
| 4 | changed | …are what **create** | **creates** | 10.20 |
| 5 | changed | …balancer itself **which needs** | **will need** | 15.24 |
| 6 | changed | …see a **slash** | **slack** | 18.64 |
| 7 | changed | …know why **it is** | **its** | 21.08 |

