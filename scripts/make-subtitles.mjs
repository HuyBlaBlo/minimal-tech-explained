// Build English subtitles for Episode 001 from the APPROVED script and the forced-alignment word times.
//
//   node scripts/make-subtitles.mjs
//
// Output: content/001-load-balancer/subtitles/episode-001.en.srt (+ .vtt) and cues.json (cue -> word range,
// used by check-subtitles.mjs for the alignment-confidence report).
// Text comes from script.md (the aligned JSON only supplies times; a text mismatch aborts).
// Global frame of a word = globalStart(scene) + LEAD_IN + round(seconds * 30)  (all read from cues.ts).
import fs from "fs";
import path from "path";
import {
  EP,
  SCENE_FILES,
  FPS,
  breakAllowed,
  fmtSrt,
  loadCues,
  norm,
  parseScript,
  tokens,
} from "./subtitle-lib.mjs";

const MAX_LINE = 42;
const IDEAL = 35;
const MAX_CPS = 17;
const MIN_DUR = 1.0;
const MAX_DUR = 6.0;
const TAIL_FRAMES = 7; // 0.233 s after the last word (limit 0.25 s)
const MAX_CUE_WORDS = 20;

const CONJ_PREP = new Set(
  "and but or so that which because if when while to in on of for with from by at into behind between across until like such than as only not".split(
    " ",
  ),
);

const cues = await loadCues();
const { SCENES, SCENE_ORDER, LEAD_IN_FRAMES, TOTAL_FRAMES } = cues;
const script = parseScript();
const outCues = [];
let globalIndex = 0;

for (const id of SCENE_ORDER) {
  const aligned = JSON.parse(
    fs.readFileSync(
      path.join(EP, "timing/v3", SCENE_FILES[id] + ".aligned.json"),
      "utf8",
    ),
  );
  const words = tokens(script[id]);
  if (
    words.length !== aligned.length ||
    words.some((w, i) => w !== aligned[i].word)
  ) {
    throw new Error(
      `Scene ${id}: script.md narration and aligned words differ`,
    );
  }
  const gs = SCENES[id].globalStart;
  const sceneEnd = gs + SCENES[id].sequenceFrames;
  const f0 = aligned.map(
    (a) => gs + LEAD_IN_FRAMES + Math.round(a.start * FPS),
  );
  const f1 = aligned.map((a, i) =>
    Math.max(f0[i], gs + LEAD_IN_FRAMES + Math.round(a.end * FPS)),
  );
  const allow = breakAllowed(words);
  const n = words.length;
  // sentence boundaries: sentStart[i] / sentEnd[i] are the first / last word index of the sentence containing word i
  const sentStart = new Array(n).fill(0);
  const sentEnd = new Array(n).fill(n - 1);
  for (let i = 0, st = 0; i < n; i++) {
    sentStart[i] = st;
    if (/[.?!]$/.test(words[i])) st = i + 1;
  }
  for (let i = n - 1, en = n - 1; i >= 0; i--) {
    sentEnd[i] = en;
    if (i > 0 && /[.?!]$/.test(words[i - 1])) en = i - 1;
  }
  const charsOf = (a, b) => words.slice(a, b + 1).join(" ").length;

  const WEAK_END = new Set(
    "a an the of to in is its our their for with and or but that as by at on from".split(
      " ",
    ),
  );
  /** Penalty for ending a cue / line after word i. */
  const boundary = (i) => {
    if (i === n - 1) return 0;
    const w = words[i];
    if (/[.?!]$/.test(w)) return 0;
    if (/[,;:]$/.test(w)) return 2;
    if (WEAK_END.has(norm(w))) return 40; // never leave an article / preposition dangling at the end of a line
    if (CONJ_PREP.has(norm(words[i + 1]))) return 6;
    return 30; // mid-phrase: avoid
  };

  /** Best 1- or 2-line layout for words a..b (inclusive); null if impossible. */
  const layout = (a, b) => {
    const text = words.slice(a, b + 1).join(" ");
    if (text.length <= MAX_LINE) {
      return {
        lines: [text],
        cost:
          Math.max(0, text.length - IDEAL) * 0.7 + (text.length < 14 ? 1 : 0),
      };
    }
    let best = null;
    for (let k = a; k < b; k++) {
      if (!allow[k]) continue;
      const l1 = words.slice(a, k + 1).join(" ");
      const l2 = words.slice(k + 1, b + 1).join(" ");
      if (l1.length > MAX_LINE || l2.length > MAX_LINE) continue;
      const cost =
        boundary(k) * 0.6 +
        Math.abs(l1.length - l2.length) * 0.15 +
        Math.max(0, l1.length - IDEAL) * 0.7 +
        Math.max(0, l2.length - IDEAL) * 0.7 +
        2.5; // two lines cost a little more than one
      if (!best || cost < best.cost) best = { lines: [l1, l2], cost };
    }
    return best;
  };

  // DP over cue boundaries
  const INF = 1e9;
  const best = new Array(n + 1).fill(INF);
  const prev = new Array(n + 1).fill(-1);
  const violation = new Array(n + 1).fill("");
  best[0] = 0;
  for (let b = 0; b < n; b++) {
    if (best[b] >= INF) continue;
    for (let e = b; e < Math.min(n, b + MAX_CUE_WORDS); e++) {
      if (e < n - 1 && !allow[e]) continue; // never end a cue inside a protected phrase
      const lay = layout(b, e);
      if (!lay) continue;
      const nextStart = e + 1 < n ? f0[e + 1] : sceneEnd;
      const endF = Math.min(f1[e] + TAIL_FRAMES, nextStart - 1, sceneEnd);
      const dur = (endF - f0[b]) / FPS;
      const chars = words.slice(b, e + 1).join(" ").length;
      const cps = chars / dur;
      let penalty = 0;
      let note = "";
      if (dur < MIN_DUR) {
        penalty += 200 + (MIN_DUR - dur) * 100;
        note = "short";
      }
      if (dur > MAX_DUR) {
        penalty += 200 + (dur - MAX_DUR) * 100;
        note = "long";
      }
      if (cps > MAX_CPS) {
        penalty += 150 + (cps - MAX_CPS) * 50;
        note = "cps";
      }
      penalty += Math.max(0, cps - 14) * 1.5; // prefer comfortable reading speed
      // Refinement rules
      let rules = 0;
      const endsSentence = e === n - 1 || /[.?!]$/.test(words[e]);
      if (!endsSentence) {
        // 1. never end a cue on the first words (up to 4) of a sentence ("Usually,", "In our shop,", "Health checks are")
        if (e - sentStart[e] + 1 <= 4) rules += 100;
        // 2. a split sentence: both halves >= 20 characters if possible
        if (charsOf(Math.max(b, sentStart[e]), e) < 20) rules += 15;
      }
      if (b > sentStart[b]) {
        // this cue starts mid-sentence: its piece of that sentence should also be >= 20 characters
        if (charsOf(b, Math.min(e, sentEnd[b])) < 20) rules += 15;
      }
      const widow = e - b + 1 <= 2 ? 5 : e - b + 1 <= 3 ? 2 : 0; // avoid orphan cues of one or two words
      const cost =
        best[b] + 3 + boundary(e) + lay.cost + penalty + widow + rules;
      if (cost < best[e + 1]) {
        best[e + 1] = cost;
        prev[e + 1] = b;
        violation[e + 1] = note;
      }
    }
  }
  if (best[n] >= INF) throw new Error(`Scene ${id}: no valid segmentation`);
  const spans = [];
  for (let e = n; e > 0; e = prev[e]) spans.unshift([prev[e], e - 1]);

  spans.forEach(([a, b], idx) => {
    const lay = layout(a, b);
    const nextStart = idx + 1 < spans.length ? f0[spans[idx + 1][0]] : sceneEnd;
    const start = f0[a];
    const end = Math.min(f1[b] + TAIL_FRAMES, nextStart - 1, sceneEnd);
    outCues.push({
      index: ++globalIndex,
      scene: id,
      startFrame: start,
      endFrame: end,
      lines: lay.lines,
      firstWord: a,
      lastWord: b,
    });
  });
}

// Global guard: cues in order, gap >= 1 frame, inside the episode
for (let i = 0; i < outCues.length; i++) {
  const c = outCues[i];
  if (c.endFrame <= c.startFrame)
    throw new Error(`cue ${c.index}: empty duration`);
  if (c.endFrame > TOTAL_FRAMES)
    throw new Error(`cue ${c.index}: beyond the episode`);
  if (i > 0 && c.startFrame < outCues[i - 1].endFrame + 1)
    throw new Error(`cue ${c.index}: overlaps / no 1-frame gap`);
}

const dir = path.join(EP, "subtitles");
fs.mkdirSync(dir, { recursive: true });
const srt = outCues
  .map(
    (c) =>
      `${c.index}\n${fmtSrt(c.startFrame)} --> ${fmtSrt(c.endFrame)}\n${c.lines.join("\n")}\n`,
  )
  .join("\n");
const vtt =
  "WEBVTT\n\n" +
  outCues
    .map(
      (c) =>
        `${fmtSrt(c.startFrame, true)} --> ${fmtSrt(c.endFrame, true)}\n${c.lines.join("\n")}\n`,
    )
    .join("\n");
fs.writeFileSync(path.join(dir, "episode-001.en.srt"), srt);
fs.writeFileSync(path.join(dir, "episode-001.en.vtt"), vtt);
fs.writeFileSync(path.join(dir, "cues.json"), JSON.stringify(outCues, null, 1));
console.log(
  `${outCues.length} cues -> ${path.join(dir, "episode-001.en.srt")}`,
);
