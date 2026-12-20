# Processed voice copies — Episode 001 (v2)

Copies of `voice/*.wav` (originals untouched). Target: -14 LUFS ±0.5, true peak ≤ -1.0 dBTP, 48 kHz mono pcm_s16le, identical sample count.

## Results (measured with the same `loudnorm=print_format=json` method as `timing/audio-report.json`)

| File | LUFS (orig → new) | True peak dBTP (orig → new) | LRA (orig → new) | Applied gain (dB) | Samples orig / new | Rate / ch / codec | Verdict |
|---|---|---|---|---:|---|---|---|
| `01_hook.wav` | -28.60 → **-14.11** | -8.97 → **-1.45** | 5.2 → 2.9 | +20.69 | 1276726 / 1276726 | 48000 / 1 / pcm_s16le | PASS |
| `02_problem.wav` | -26.83 → **-14.11** | -6.34 → **-1.43** | 4.9 → 1.8 | +20.12 | 1349536 / 1349536 | 48000 / 1 / pcm_s16le | PASS |
| `03_explanation.wav` | -28.21 → **-14.12** | -5.95 → **-1.45** | 5.8 → 3.2 | +19.98 | 3775333 / 3775333 | 48000 / 1 / pcm_s16le | PASS |
| `04_flow.wav` | -26.29 → **-14.14** | -3.24 → **-1.42** | 5.2 → 2.5 | +19.42 | 2881677 / 2881677 | 48000 / 1 / pcm_s16le | PASS |
| `05_tradeoffs.wav` | -29.04 → **-14.12** | -8.76 → **-1.32** | 4.9 → 2.6 | +21.47 | 1596824 / 1596824 | 48000 / 1 / pcm_s16le | PASS |
| `06_summary.wav` | -26.51 → **-14.11** | -5.16 → **-1.03** | 6.9 → 1.7 | +20.03 | 1068081 / 1068081 | 48000 / 1 / pcm_s16le | PASS |

- Spread between files: 0.03 LU (requirement: about 1 LU).
- **Overall: ALL FILES PASS.**

## Processing chain

`highpass 80 Hz → acompressor (3:1, threshold -26 dB, knee 6 dB, attack 10 ms, release 200 ms) → volume (per-file gain) → alimiter (limit 0.84 ≈ -1.5 dBFS, attack 3 ms, release 60 ms)`

The per-file gain is not a fixed number. A first estimate comes from loudnorm's measurement of the compressed signal (`gain = -14 - measured LUFS`). It is then trimmed over 3–5 renders, re-measuring the *final limited output* each time, until it lands within ±0.15 LU of -14. Single-pass `loudnorm` with a limiter after it ended at -14.8 to -15.3 LUFS, because the limiter removes level after the normalisation, so it was dropped. Output samples are identical in count, so timing from `timing/` v1 stays valid in sample terms.

## Commands

Measurement of the compressed signal (before gain), per file:

```
ffmpeg -hide_banner -nostats -i voice/<file>.wav -af "highpass=f=80,acompressor=threshold=-26dB:ratio=3:attack=10:release=200:makeup=1:knee=6,loudnorm=print_format=json" -f null -
```

Final render (gain differs per file; value from the table above, rounded to 3 decimals in the actual command):

```
ffmpeg -y -hide_banner -loglevel error -i voice/01_hook.wav -af highpass=f=80,acompressor=threshold=-26dB:ratio=3:attack=10:release=200:makeup=1:knee=6,volume=20.690dB,alimiter=limit=0.84:attack=3:release=60:level=disabled -ar 48000 -ac 1 -c:a pcm_s16le timing/v2/processed/01_hook.wav
ffmpeg -y -hide_banner -loglevel error -i voice/02_problem.wav -af highpass=f=80,acompressor=threshold=-26dB:ratio=3:attack=10:release=200:makeup=1:knee=6,volume=20.120dB,alimiter=limit=0.84:attack=3:release=60:level=disabled -ar 48000 -ac 1 -c:a pcm_s16le timing/v2/processed/02_problem.wav
ffmpeg -y -hide_banner -loglevel error -i voice/03_explanation.wav -af highpass=f=80,acompressor=threshold=-26dB:ratio=3:attack=10:release=200:makeup=1:knee=6,volume=19.980dB,alimiter=limit=0.84:attack=3:release=60:level=disabled -ar 48000 -ac 1 -c:a pcm_s16le timing/v2/processed/03_explanation.wav
ffmpeg -y -hide_banner -loglevel error -i voice/04_flow.wav -af highpass=f=80,acompressor=threshold=-26dB:ratio=3:attack=10:release=200:makeup=1:knee=6,volume=19.420dB,alimiter=limit=0.84:attack=3:release=60:level=disabled -ar 48000 -ac 1 -c:a pcm_s16le timing/v2/processed/04_flow.wav
ffmpeg -y -hide_banner -loglevel error -i voice/05_tradeoffs.wav -af highpass=f=80,acompressor=threshold=-26dB:ratio=3:attack=10:release=200:makeup=1:knee=6,volume=21.470dB,alimiter=limit=0.84:attack=3:release=60:level=disabled -ar 48000 -ac 1 -c:a pcm_s16le timing/v2/processed/05_tradeoffs.wav
ffmpeg -y -hide_banner -loglevel error -i voice/06_summary.wav -af highpass=f=80,acompressor=threshold=-26dB:ratio=3:attack=10:release=200:makeup=1:knee=6,volume=20.030dB,alimiter=limit=0.84:attack=3:release=60:level=disabled -ar 48000 -ac 1 -c:a pcm_s16le timing/v2/processed/06_summary.wav
```

Verification of each output:

```
ffmpeg -hide_banner -nostats -i timing/v2/processed/<file>.wav -af loudnorm=print_format=json -f null -
ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate,channels,codec_name,duration_ts -of json <file>
```

## Caveats (honest notes)

- **Large gain:** about +19 to +21 dB was applied after compression, so the room noise and breaths are raised by about the same amount. I have not listened to the files; check noise floor, breaths and any pumping by ear.
- **Dynamics reduced more than "light":** LRA dropped from 4.9–6.9 LU to 1.7–3.2 LU. If it sounds flat, a lower ratio (2:1) or higher threshold with a smaller final limiter reduction would be the next step. That would be another run.
- **True peak on `06_summary.wav`** is close to the limit, -5.16 → **-1.03**; still ≤ -1.0 dBTP but with the least margin. loudnorm's true-peak estimate is an approximation, not a certified meter.
- Samples are 16-bit with no dither added by me; ffmpeg's default float→s16 conversion was used.
