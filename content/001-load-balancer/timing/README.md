# Timing data — Episode 001 (Workflow steps 7 and 8)

Data only. No existing file was modified; everything here is new. No animation or storyboard work was done (steps 9 and 10 not started).

## What was run

| Item | Value |
|---|---|
| Audio tools | `ffprobe` / `ffmpeg` n9.1 (`loudnorm=print_format=json`, `silencedetect=noise=-50dB:d=0.1`) |
| ASR | `faster-whisper` 1.2.1, `ctranslate2` 4.9.3, PyAV 16.1.0, Python 3.12.16, CPU, `compute_type=int8` |
| Model | **`large-v3`** (final), `language="en"`, `word_timestamps=True`, `vad_filter=False`, `beam_size=5`, `condition_on_previous_text=False` |
| First attempt | `small.en` was run first. It produced many misheard words (e.g. "staff" for "shop"), so it was replaced by `large-v3`. The `small.en` output was discarded. |
| Virtualenv | Outside the repo (session scratchpad), so nothing to git-ignore. PyAV had to be pinned to 16.1.0 because the newest release (19.1.0) broke `faster-whisper` 1.2.1. |
| Transcripts | `*.words.json` are the raw `large-v3` word timestamps, unedited. Audio was never modified. |
| Analysis scripts | Python scripts kept in the session scratchpad, not in the repo. Say so if you want them added to `timing/`. |

## Files created (all in `content/001-load-balancer/timing/`)

- `audio-report.md`, `audio-report.json` — Step A
- `01_hook.words.json`, `02_problem.words.json`, `03_explanation.words.json`, `04_flow.words.json`, `05_tradeoffs.words.json`, `06_summary.words.json` — Step B
- `script-vs-recording.md` — Step C
- `cue-table.csv`, `cue-table.md` — Step D
- `README.md` — this file

## File mapping used (differs from your brief)

The brief says scene 04 → `04_request_flow.wav` and scene 05 → `05__failure.wav`. **Those files no longer exist in the working tree.** `voice/` now holds `04_flow.wav` and `05_tradeoffs.wav`, which match the names in the `script.md` timing table. `git status` shows the old names as deleted and the new names as untracked. I did not rename anything. I confirmed with SHA-256 that the new files are byte-identical to the committed `04_request_flow.wav` and `05__failure.wav`. There is no `voice/raw/` folder at the moment.

## Key numbers

- Total narration: **248.920355 s**, **7471 frames** (sum of per-file minimums, `ceil(duration×30)`). Both match your totals. Ceil of the total alone would be 7468 frames.
- Cues: 60 cue rows → **32 high, 20 medium, 8 low**.
- Script vs recording (ASR-based): **no scene matches exactly.** Differences per scene: 01 → 5, 02 → 5, 03 → 17, 04 → 23, 05 → 10, 06 → 7.

## Problems found

### 1. Loudness is far below target (all six files)

Target is -14 LUFS. Measured: -26.3 to -29.0 LUFS, i.e. **12.3 to 15.0 LU too quiet**. True peaks are -3.2 to -9.0 dBTP, so there is headroom to raise gain. Nothing was normalized. This also affects ASR accuracy.

| File | LUFS | Δ vs -14 | True peak (dBTP) |
|---|---:|---:|---:|
| 01_hook | -28.60 | -14.60 | -8.97 |
| 02_problem | -26.83 | -12.83 | -6.34 |
| 03_explanation | -28.21 | -14.21 | -5.95 |
| 04_flow | -26.29 | -12.29 | -3.24 |
| 05_tradeoffs | -29.04 | -15.04 | -8.76 |
| 06_summary | -26.51 | -12.51 | -5.16 |

The files also differ from each other by up to 2.8 LU, so they would not be level-matched when joined.

### 2. Leading and trailing silence

Silence at -50 dB, ≥ 0.1 s. Values are in seconds.

- Several files have **no detectable silence at the start or end**, so speech is cut tight: 01 (neither end), 03 (no lead), 04 (no lead), 05 (no trail), 06 (no lead). Whisper also reports the first word at `0.000` in these files, which may be an ASR artefact rather than true onset; check by ear.
- Longest tail: `04_flow.wav`, 0.720 s. Longest lead: `02_problem.wav`, 0.279 s.
- Hard cuts at scene boundaries may need small fades or padding. That is a step 9 decision.

### 3. Script mismatches (ASR-based, not human-verified)

Full list in `script-vs-recording.md`. The transcript is automatic, so some entries are probably recognition errors, not reading differences. Items that are worth listening to:

- **02:** "Why does one server fail?" heard as "What if one server fails?" (also changes the cue 1 match).
- **01:** "goes offline" heard as "goes on supply" (almost certainly ASR); "shop" heard as "store" twice.
- **03 and 04:** "backend pool" (heard "back-end pool"), "round robin" (heard "round-robin" / "Probe Robin" in 04), "GET slash health" (heard "get select health"), "X-Forwarded-For" (heard "it forwarded for"), "App-3" in 04 (heard "R3"), "200 OK" (heard "Rok"). These look like ASR trouble with technical terms; they need an ear check, not a script change.
- **05:** "Active checks find problems early" (heard "to active check file problem early"); "If you have only one" (heard "a new one"); "That adds" (heard "thus add").
- **06:** "spreads" heard as "suppress"; "which needs a backup" heard as "will need a backup"; "slash health" heard as "Slack health".

### 4. Low-confidence cues (8; times and frames left empty)

| Cue | Reason |
|---|---|
| 01 #5 "Then it crashes… offline" | "offline" not recognised (heard "on supply") |
| 02 #1 "Why does one server fail?" | Heard "What if one server fails?"; only 2/5 words match |
| 03B #3 "Other rules exist." | Not aligned ("All the rules exist") |
| 04 #2 "App-2 is failing its health checks." | Start words not recognised ("After it's failing…") |
| 05A #2 "Active checks find problems early." | Heard "active check file problem early" |
| 05A #3 "Passive checks learn from real errors…" | Start not aligned ("The patch check…") |
| 05B #4 "(same sentence, failover)" | No quoted text in the storyboard cue; it points at the same sentence as cue 3 |
| 06 #1 "spreads requests across several servers…" | "spreads" heard as "suppress", so the start is unaligned |

### 5. Medium-confidence cues (20)

Boundary words were aligned one to one, but some words inside the cue were misheard. Timestamps are probably within a few tenths of a second; confirm by ear before locking. 03A #3, 03A #6, 03B #2, 03B #4, 03C #2, 03C #3 and almost all of scene 04 (cues 3, 6–11, 13, 14) are in this group. See `cue-table.md` notes for each.

### 6. Naming inconsistencies

- Your brief names `04_request_flow.wav` and `05__failure.wav`. The files on disk are `04_flow.wav` and `05_tradeoffs.wav`. These now agree with the `script.md` timing table.
- Git still tracks the old names (shown as deleted) and the new files are untracked. That is a working-tree state I found, not something I did.
- `voice/raw/` does not exist.
- Storyboard sub-beats exist only for scenes 03 (A–C) and 05 (A–C). Scenes 01, 02, 04 and 06 use the scene number as the beat.

### 7. Other notes

- Cue matching works through the approved script text: the cue fragment is found in `script.md`, then mapped to the transcript through a word alignment. This is why a cue can still be placed when a few words were misheard. Word timestamps from Whisper are typically good to about ±0.1–0.3 s.
- The storyboard cue for 04 #9 and 03C #3 spans a long stretch of speech, so its end time covers the whole clause.
- `script.md` still says the read-aloud check is pending. The recording may have come from that check.

## Decisions you still have to make

1. **Loudness:** raise all files to about -14 LUFS (and level-match them) before final timing, or leave levels to the editor (Remotion vs Kdenlive)? A gain change does not change duration or cue times.
2. **Script mismatches:** for each difference in `script-vs-recording.md`, is it acceptable, does it need a re-take, or does the script need updating? (Start with scene 02 "Why does one server fail?" and the technical terms in scenes 03–06.)
3. **Low-confidence cues:** fill in the 8 low cues by ear/waveform, or re-run ASR on a loudness-normalised copy of the audio? (That would be a derived copy, not an edit of the originals.)
4. **File naming:** confirm `04_flow.wav` and `05_tradeoffs.wav` as the official names, and whether the renames should be committed.
5. **Edge padding:** should scene audio get lead-in and tail padding, given several files start and end with no silence?
6. **Cue semantics:** the cue table gives the start of the narration phrase. Decide whether visuals should lead or lag that time by a fixed offset.
