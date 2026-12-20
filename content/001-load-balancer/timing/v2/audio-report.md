# Audio report v2 — Episode 001

**Source analysed:** `timing/v2/processed/*.wav` (the processed copies), not `voice/`. At the time of this run every file in `voice/` is still **byte-identical to `voice/raw/`** (see SHA table), so `voice/` does not yet contain the processed audio.

Measured with ffprobe, ffmpeg `loudnorm=print_format=json` and `silencedetect` (d=0.1). Silence in seconds; 0.000 = none ≥0.1 s at that edge.

| File | Duration (s) | Samples | SR | Ch | Codec | Bits | Min frames | LUFS | TP (dBTP) | LRA | Lead/Trail @-50 dB | Lead/Trail @-40 dB | Flags |
|---|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|---|---|---|
| `01_hook.wav` | 26.598458 | 1276726 | 48000 | 1 | pcm_s16le | 16 | 798 | -14.11 | -1.45 | 2.9 | 0.000 / 0.000 | 0.000 / 0.000 | none |
| `02_problem.wav` | 28.115333 | 1349536 | 48000 | 1 | pcm_s16le | 16 | 844 | -14.11 | -1.43 | 1.8 | 0.000 / 0.000 | 0.000 / 0.000 | none |
| `03_explanation.wav` | 78.652771 | 3775333 | 48000 | 1 | pcm_s16le | 16 | 2360 | -14.12 | -1.45 | 3.2 | 0.000 / 0.000 | 0.000 / 0.000 | none |
| `04_flow.wav` | 60.034938 | 2881677 | 48000 | 1 | pcm_s16le | 16 | 1802 | -14.14 | -1.42 | 2.5 | 0.000 / 0.000 | 0.000 / 0.403 | none |
| `05_tradeoffs.wav` | 33.267167 | 1596824 | 48000 | 1 | pcm_s16le | 16 | 999 | -14.12 | -1.32 | 2.6 | 0.000 / 0.000 | 0.000 / 0.000 | none |
| `06_summary.wav` | 22.251688 | 1068081 | 48000 | 1 | pcm_s16le | 16 | 668 | -14.11 | -1.03 | 1.7 | 0.000 / 0.000 | 0.000 / 0.198 | none |

Total: 248.920355 s, 7471 frames (sum of per-file minimums), 11948177 samples. LUFS spread between files: 0.03 LU.

## Sample counts vs v1 and vs `voice/raw/`

| File | Samples v2 | v1 (duration×48000, rounded) | Δ vs v1 | raw samples | Δ vs raw |
|---|---:|---:|---:|---:|---:|
| `01_hook.wav` | 1276726 | 1276726 | +0 | 1276726 | +0 |
| `02_problem.wav` | 1349536 | 1349536 | +0 | 1349536 | +0 |
| `03_explanation.wav` | 3775333 | 3775333 | +0 | 3775333 | +0 |
| `04_flow.wav` | 2881677 | 2881677 | +0 | 2881677 | +0 |
| `05_tradeoffs.wav` | 1596824 | 1596824 | +0 | 1596824 | +0 |
| `06_summary.wav` | 1068081 | 1068081 | +0 | 1068081 | +0 |

v1 stored durations in seconds only (6 decimals), so v1 samples are derived and carry ±0.5 sample rounding uncertainty.

## SHA-256 check

| File | processed ≠ raw? | `voice/` == raw? |
|---|---|---|
| `01_hook.wav` | yes (differs) | **yes — voice/ still unprocessed** |
| `02_problem.wav` | yes (differs) | **yes — voice/ still unprocessed** |
| `03_explanation.wav` | yes (differs) | **yes — voice/ still unprocessed** |
| `04_flow.wav` | yes (differs) | **yes — voice/ still unprocessed** |
| `05_tradeoffs.wav` | yes (differs) | **yes — voice/ still unprocessed** |
| `06_summary.wav` | yes (differs) | **yes — voice/ still unprocessed** |
