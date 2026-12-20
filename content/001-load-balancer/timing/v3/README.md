# Timing v3 — forced alignment, Episode 001

Data only. No existing file was modified; `voice/`, `voice/raw/`, `script.md`, `storyboard.md`, `research.md`, `timing/` (v1) and `timing/v2/` were not touched. Everything new is in `timing/v3/`.

## Method

- **Audio:** `timing/v2/processed/*.wav` (same sample counts as `voice/raw/`, so frames are identical). Note that `voice/` itself still holds the unprocessed audio.
- **Text:** the approved Narration block of each scene from `script.md`, all lines in order, original wording (including "GET slash health" and "X-Forwarded-For"). The aligned word count equals the script word count in all six scenes (55, 55, 170, 134, 78, 57).
- **Alignment:** **stable-ts** `model.align(audio, text, language="en")` using the **faster-whisper `large-v3` backend** (`stable_whisper.load_faster_whisper("large-v3", device="cpu", compute_type="int8")`). WhisperX was not needed.
- **Cue mapping:** every cue's quoted text from `storyboard.md` is searched in the **script narration** (never in an ASR transcript), then mapped to the aligned words. Frame = `round(seconds*30)`, local to each scene file.
- **Versions:** stable-ts 2.19.1, faster-whisper 1.2.1, ctranslate2 4.9.3, openai-whisper 20250625, torch 2.15.0+cpu, Python 3.12.16. The virtualenv is outside the repo. The first install attempt pulled in several GB of CUDA libraries and failed on disk space, so I removed those from the scratch venv and installed the CPU build of torch.
- **Caveats:** word times are on a 20 ms grid. `probability` is stable-ts' word probability. Several words get very low values in forced alignment even when the timing looks right, so the flag below is cautious.

## Files

- `01_hook.aligned.json` … `06_summary.aligned.json`: `word`, `start`, `end`, `probability` per script word.
- `cue-table.csv`, `cue-table.md`: all 60 cues, with `visual_action`, min word probability, `check_by_ear`, flag reason, match method, and v2 comparison columns. The md also has the step 3 lists and per-scene frame totals.
- `clips/`: 16 check clips plus `clips/INDEX.md`.
- `onset-check.json`: an extra, independent energy check (see below).
- `README.md`

## Numbers

- **Cues with a time: 60 of 60.** No cue text was missing from the script.
- **Flagged `check_by_ear`: 44 of 60.** Reasons: 40 low probability only, 3 low probability plus an abnormal word duration, 1 abnormal word duration only. Per scene: 01 → 3, 02 → 5, 03 → 10, 04 → 11, 05 → 10, 06 → 5. The 0.5 probability threshold flags almost three quarters of the cues, so it separates cues poorly. 16 cues are unflagged.
- **Words with probability < 0.5 over all scenes:** 6, 9, 29, 30, 17, 8 (scenes 01–06), out of 55, 55, 170, 134, 78, 57.
- **v3 vs v2 start frames (50 cues that had a v2 time):** 36 are later in v3, 9 identical, 5 earlier; median +10 frames, max +39. **30 cues differ by more than 6 frames** (list in `cue-table.md`). 10 cues were low/empty in v2 and now have a time (all 10 are flagged `check_by_ear`).

## Special cases

- **03B #2** ("round robin: server one, two, three, and then again") paraphrases the script ("server one, server two, server three"). It was matched by its first and last three words only, as requested. Words in between were not compared. Window 40.060–45.060 s.
- **05B #4** ("(same sentence, failover)") is output as the window of the whole sentence that contains 05B #3: "So production systems use redundant balancers.", 20.680–23.680 s (frames 620–710). It begins 3 frames before 05B #3 because 05B #3 starts at "production". **Your note that no gap exists before 05B #5 does not hold exactly in the data:** the sentence ends 0.340 s (10 frames) before "That adds cost and complexity." starts.

## Independent check against the audio energy (extra, not requested)

v3 starts are mostly later than v2 because v2 (free transcription) tended to put a word's start at the end of the previous speech, before a pause. A look at the 10 ms RMS level of the processed audio supports v3: before cues such as 01 #6, 04 #11, 03A #6 and 01 #2 there is a clear pause (about -45 to -50 dB) between v2's start and v3's start, and speech begins at or just after v3's start. Run over all cues (`onset-check.json`): 42 of 60 cues have a detectable pause-then-speech onset within ±0.6 s of the v3 start. For those, the median difference (v3 start minus onset) is −0.035 s, and 28 of 42 are within ±0.15 s. The rest (range −0.54 to +0.58 s) are where the aligner and the energy onset disagree. This check is a rough heuristic (threshold-based), not a ground truth. Listen to the clips for the final decision.

## Problems

- 44 cues flagged, including most of the hard-sync ones. Flagged does not mean wrong; it means the aligner was unsure of a word or gave an odd duration.
- The voice recording is the processed copy, but `voice/` still has the original; the video must use one consistent source.
- Cue 02 #1 starts at 0.280 s, near the start of its file, so clip `02_1.wav` cannot include 0.5 s before the cue; it starts at sample 0 and the cue is at 0.280 s in the clip (stated in `clips/INDEX.md`).
- Scene 04 has the most flags (11): technical terms and fast speech there.

## Decisions left for you

1. **Which cue starts to trust:** listen to the 16 clips (cue should start at 0.500 s in each, 0.280 s in `02_1.wav`) and decide whether v3 can be used as-is or needs per-cue corrections.
2. **Check_by_ear policy:** keep the strict flag (44 of 60) or only review cues with an abnormal word duration or very low probability (for example < 0.2)?
3. **Cue start meaning:** should visuals start at the first word of the cue phrase, or lead/lag it by a fixed offset (for example 3–6 frames earlier so the action is visible when the word is said)?
4. **05B #4:** the failover visual spans the same sentence as 05B #3; there is a 0.34 s pause before 05B #5. Decide how the failover animation should use that time.
5. **03B #2:** accept the paraphrase match, or change the storyboard cue to the exact script wording?
6. **Audio source:** copy the processed files into `voice/`, or have Remotion read `timing/v2/processed/`.
7. **Next step:** if v3 is accepted, step 9 (scene durations and animation cues) can use `timing/v3/cue-table.csv` directly.
