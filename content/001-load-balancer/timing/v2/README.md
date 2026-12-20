# Timing analysis v2 — Episode 001 (processed audio)

Data only. Nothing existing was modified. Everything new is in `timing/v2/`. `timing/v2/processed/` and the v1 files in `timing/` were left as they were.

## IMPORTANT: what was analysed

You chose to run on `timing/v2/processed/*.wav`, **not** on `voice/`. At the time of this run all six files in `voice/` are still **byte-identical to `voice/raw/`** (SHA-256 equal, modification time 14:32), so `voice/` does **not** contain the processed audio. The check "processed differs from raw" passes for the processed copies, and fails for `voice/` (see `audio-report.md`, SHA table). Before step 9 someone has to put the processed files into `voice/` (or point the project at `timing/v2/processed/`).

## What was run

| Item | Value |
|---|---|
| Audio tools | ffmpeg / ffprobe n9.1: `loudnorm=print_format=json`, `silencedetect=noise=-50dB:d=0.1` and `noise=-40dB:d=0.1` |
| ASR | `faster-whisper` 1.2.1, `ctranslate2` 4.9.3, PyAV 16.1.0, Python 3.12.16, CPU `int8` |
| Model | `large-v3`, `language="en"`, `word_timestamps=True`, `vad_filter=False`, `beam_size=5`, `condition_on_previous_text=False` |
| Virtualenv | Outside the repo (session scratchpad) |
| Scripts | Same logic as v1, kept in the session scratchpad (not in the repo). v2 adds the -40 dB silence, SHA and sample-count checks, the "same as v1" column, `changed_vs_v1` and the gap windows. |

## Files created

- `audio-report.md`, `audio-report.json` (step 1)
- `01_hook.words.json`, `02_problem.words.json`, `03_explanation.words.json`, `04_flow.words.json`, `05_tradeoffs.words.json`, `06_summary.words.json` (step 2)
- `script-vs-recording.md` (step 3)
- `cue-table.csv`, `cue-table.md` (steps 4 and 5; the gap windows for low cues are in the second section of `cue-table.md`)
- `low-cue-gaps.json` (same gap data, machine readable)
- `README.md`

## Results

### Audio

- All six files: 48 kHz, mono, `pcm_s16le`, 16-bit.
- LUFS -14.11 to -14.14, spread 0.03 LU. **No file is outside -14 ± 1.**
- True peak -1.03 to -1.45 dBTP. **No file is above -1.0 dBTP.** `06_summary.wav` (-1.03) has the least margin.
- LRA 1.7 to 3.2 LU (original 4.9 to 6.9 LU).
- **Sample counts are identical** to `voice/raw/` and to v1 for all six files (difference 0). Total 11,948,177 samples = 248.920355 s. Per-file minimum frames are unchanged: 798, 844, 2360, 1802, 999, 668. Total 7471.
- Silence: at -50 dB there is **none** at either edge in any processed file (the +20 dB gain raised the noise floor above the threshold, so this measure no longer says much). At -40 dB there is a tail only on `04_flow.wav` (0.403 s) and `06_summary.wav` (0.198 s). In v1 the -50 dB values were up to 0.72 s, so the numbers are **not comparable** between v1 and v2.

### Script vs recording (ASR-based)

Still **no scene matches exactly**: 5, 6, 18, 24, 9, 8 differences for scenes 01–06 (v1: 5, 5, 17, 23, 10, 7). The "same as v1?" column marks which are unchanged. Loudness processing did not make the transcription clearly better; some words were heard differently in v2 (for example "single point of failure" as "single-pointer failure" in 02, "spreads requests across several servers" as "spritz request a cross-server of server" in 06). These are ASR changes, not changes in what was recorded.

### Cues

- 60 cues. v1: 32 high, 20 medium, 8 low. **v2: 32 high, 18 medium, 10 low.**
- 22 cues carry a `changed_vs_v1` note (confidence changed or start/end moved by more than 3 frames).
- Of the 49 cues that have a time in both versions: 25 have an identical start frame, 12 have a start that moved by more than 3 frames (largest −24 frames = 0.8 s, on 01 cue 6), and 1 has an end that moved by more than 3 frames (4 frames).
- **The audio timing did not change** (same sample counts, same speech positions; only gain and dynamics were changed). So start shifts between v1 and v2 are word-timestamp variation in Whisper, mostly where it attaches a pause to the start of the next word. This means a cue start can be uncertain by up to about 0.8 s, not just ±0.1–0.3 s. Treat all cue times as drafts until checked against the waveform.

### Low cues and gap windows (no time guessed)

10 low cues, listed in `cue-table.md` with the window between the previous and next confident cue. Longest windows: 05A #2 and #3 (5.960–13.640 s, 7.68 s), 04 #9 (24.320–31.320 s, 7.00 s), 04 #14 (46.520–52.320 s, 5.80 s). 05B #4 has a zero-length window (23.680 s), because it refers to the same sentence as cue 3 and has no text of its own to match.

## Problems

1. `voice/` still holds the unprocessed audio (see above).
2. New low cues in v2: 04 #3 (now "customer opens the broke bay", 2/6 words match), 04 #9 and 04 #14 (start or end words misheard). 04 #2 improved from low to medium.
3. Several confidence changes high ↔ medium (02 #4, 03A #2, 03A #3, 04 #4, 04 #6, 05B #5) come from different misheard words, not from audio timing.
4. The -50 dB silence measure is now uninformative on the processed files (always 0.000 s). Use the -40 dB column or a waveform check for padding decisions.
5. The loudness chain adds about +20 dB of gain, so noise and breaths are louder and the LRA is roughly halved. Not listened to.
6. The storyboard cue for 05B #4 ("same sentence, failover") has no text to match. That is a storyboard wording issue, not an audio issue.

## Decisions left for you

1. **Which audio is canonical?** Copy the processed files into `voice/` (and decide what happens to the originals in `voice/raw/`), or keep `timing/v2/processed/` as the source?
2. **Is the processing acceptable by ear?** Check noise floor, breaths, pumping and the flat dynamics (LRA 1.7–3.2). If not, a gentler pass (e.g. 2:1) can be run on the raw files.
3. **Script differences:** decide which are real reading differences, and whether any need a re-take or a script update. Start with scene 02 ("Why does one server fail?" heard as "What if one server fails?") and the technical terms in scenes 03–06.
4. **Cue times:** because Whisper starts can move by up to 0.8 s, do you want the 10 low cues and the medium cues finalised by ear or waveform (or by forced alignment against the script text) before step 9?
5. **Cue offset:** should visuals lead or lag the start of the narration phrase by a fixed number of frames?
6. **Edge padding:** the processed files have little or no measurable silence at the edges at -50 dB. Decide whether to add lead-in/tail padding in the video.
7. **File naming:** `04_flow.wav` and `05_tradeoffs.wav` are still untracked renames (old names show as deleted in git).
