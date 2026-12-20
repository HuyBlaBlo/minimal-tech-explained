# Audio report — Episode 001

Measured with ffprobe / ffmpeg loudnorm (print_format=json) / silencedetect (noise -50 dB, d=0.1). Nothing normalized or edited.

| File | Duration (s) | SR (Hz) | Ch | Codec | Min frames (ceil) | Round frames | LUFS | Δ vs -14 | True peak (dBTP) | LRA | Lead sil (s) | Trail sil (s) |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `01_hook.wav` | 26.598458 | 48000 | 1 | pcm_s16le | 798 | 798 | -28.60 | -14.60 | -8.97 | 5.2 | 0.000 | 0.000 |
| `02_problem.wav` | 28.115333 | 48000 | 1 | pcm_s16le | 844 | 843 | -26.83 | -12.83 | -6.34 | 4.9 | 0.279 | 0.124 |
| `03_explanation.wav` | 78.652771 | 48000 | 1 | pcm_s16le | 2360 | 2360 | -28.21 | -14.21 | -5.95 | 5.8 | 0.000 | 0.614 |
| `04_flow.wav` | 60.034938 | 48000 | 1 | pcm_s16le | 1802 | 1801 | -26.29 | -12.29 | -3.24 | 5.2 | 0.000 | 0.720 |
| `05_tradeoffs.wav` | 33.267167 | 48000 | 1 | pcm_s16le | 999 | 998 | -29.04 | -15.04 | -8.76 | 4.9 | 0.162 | 0.000 |
| `06_summary.wav` | 22.251688 | 48000 | 1 | pcm_s16le | 668 | 668 | -26.51 | -12.51 | -5.16 | 6.9 | 0.000 | 0.329 |

**Total:** 248.920355 s; frames (sum of per-file minimums) = 7471; frames (ceil of total) = 7468.

## Cross-check

- Your total 248.920355 s vs measured 248.920355 s: match.
- Your 7471 frames vs measured 7471: match.

Silence note: leading/trailing values come from silencedetect at -50 dB; 0.000 means no silence of ≥0.1 s at that edge.
