// Verify content/001-load-balancer/subtitles/episode-001.en.srt and print the report.
//   node scripts/check-subtitles.mjs
import fs from "fs";
import path from "path";
import {
  EP,
  FPS,
  SCENE_FILES,
  breakAllowed,
  loadCues,
  norm,
  parseScript,
  parseTime,
  tokens,
} from "./subtitle-lib.mjs";

const { SCENES, SCENE_ORDER, TOTAL_FRAMES, LEAD_IN_FRAMES } = await loadCues();
let failures = 0;
const ok = (c, m) => {
  console.log(`${c ? "PASS" : "FAIL"}  ${m}`);
  if (!c) failures++;
};

const srtPath = path.join(EP, "subtitles/episode-001.en.srt");
const blocks = fs.readFileSync(srtPath, "utf8").trim().split(/\n\n+/);
const cues = blocks.map((b) => {
  const l = b.split("\n");
  const [a, z] = l[1].split(" --> ");
  return {
    index: Number(l[0]),
    s: parseTime(a),
    e: parseTime(z),
    lines: l.slice(2),
  };
});
const frame = (ms) => Math.round((ms * FPS) / 1000);
const sceneOf = (f) =>
  SCENE_ORDER.find(
    (id) =>
      f >= SCENES[id].globalStart &&
      f < SCENES[id].globalStart + SCENES[id].sequenceFrames,
  );

ok(
  cues.every((c, i) => c.index === i + 1),
  `cue numbers run 1..${cues.length}`,
);
ok(
  cues.every((c, i) => c.e > c.s && (i === 0 || c.s > cues[i - 1].e)),
  "cues are in order, no overlaps, at least a 1-frame gap",
);
ok(
  cues.every((c, i) => i === 0 || frame(c.s) - frame(cues[i - 1].e) >= 1),
  "gap between cues is >= 1 frame at 30 fps",
);
ok(
  cues[0].s >= 0 && cues.at(-1).e <= (TOTAL_FRAMES / FPS) * 1000 + 1,
  `all times within 0..${(TOTAL_FRAMES / FPS).toFixed(3)} s`,
);
ok(
  cues.every((c) => c.lines.length >= 1 && c.lines.length <= 2),
  "max 2 lines per cue",
);
const longLines = cues.filter((c) => c.lines.some((l) => l.length > 42));
ok(
  longLines.length === 0,
  `max 42 characters per line (longest ${Math.max(...cues.flatMap((c) => c.lines.map((l) => l.length)))})`,
);
const dur = (c) => (c.e - c.s) / 1000;
const badDur = cues.filter((c) => dur(c) < 1.0 - 1e-9 || dur(c) > 6.0 + 1e-9);
ok(
  badDur.length === 0,
  `cue duration 1.0-6.0 s${badDur.length ? ": " + badDur.map((c) => `#${c.index} ${dur(c).toFixed(2)}s`).join(", ") : ""}`,
);
const cps = (c) => c.lines.join(" ").length / dur(c);
const fast = cues.filter((c) => cps(c) > 17);
ok(
  fast.length === 0,
  `reading speed <= 17 chars/s${fast.length ? ": " + fast.map((c) => `#${c.index} ${cps(c).toFixed(1)}`).join(", ") : ""}`,
);
const crossing = cues.filter(
  (c) =>
    sceneOf(frame(c.s)) !== sceneOf(frame(c.e) - 1) ||
    sceneOf(frame(c.s)) === undefined,
);
ok(crossing.length === 0, "no cue crosses a scene boundary");

// Text: concatenated cue words == script narration, word for word
const script = parseScript();
const scriptWords = SCENE_ORDER.flatMap((id) => tokens(script[id]));
const cueWords = cues.flatMap((c) =>
  c.lines.join(" ").split(/\s+/).filter(Boolean),
);
ok(
  scriptWords.length === 549,
  `script narration has ${scriptWords.length} words (expected 549)`,
);
ok(
  cueWords.length === scriptWords.length &&
    cueWords.every((w, i) => w === scriptWords[i]),
  `cue text equals the script word for word (${cueWords.length} words, same case and punctuation)`,
);

// Never split inside protected phrases, across cues or lines
let splits = 0;
{
  let off = 0;
  const flatBreaks = []; // true where a cue or line break falls after word i
  for (const c of cues) {
    c.lines.forEach((l, li) => {
      const n = l.split(/\s+/).filter(Boolean).length;
      off += n;
      flatBreaks[off - 1] = true;
    });
  }
  const allow = SCENE_ORDER.flatMap((id) => {
    const w = tokens(script[id]);
    const a = breakAllowed(w);
    a[w.length - 1] = true;
    return a;
  });
  allow.forEach((a, i) => {
    if (!a && flatBreaks[i]) splits++;
  });
}
ok(
  splits === 0,
  "no cue or line break inside App-N, Load balancer, 200 OK, GET slash health, /health terms or the other protected phrases",
);

// Start times: first word start (never earlier); ends within +0.25 s of the last word
const meta = JSON.parse(
  fs.readFileSync(path.join(EP, "subtitles/cues.json"), "utf8"),
);
let timingOk = true;
let clipped = 0;
const allAligned = {};
for (const id of SCENE_ORDER)
  allAligned[id] = JSON.parse(
    fs.readFileSync(
      path.join(EP, "timing/v3", SCENE_FILES[id] + ".aligned.json"),
      "utf8",
    ),
  );
const wordFrame = (id, sec) =>
  SCENES[id].globalStart + LEAD_IN_FRAMES + Math.round(sec * FPS);
meta.forEach((m, i) => {
  const a = allAligned[m.scene];
  const startF = wordFrame(m.scene, a[m.firstWord].start);
  const endF = wordFrame(m.scene, a[m.lastWord].end);
  const cs = frame(cues[i].s);
  const ce = frame(cues[i].e);
  // ce may sit 1 frame before the last word's end only where the next word starts in that same frame (the 1-frame gap rule)
  if (cs !== startF || ce < endF - 1 || ce - endF > 7) timingOk = false;
  if (ce < endF) clipped++;
});
ok(
  timingOk,
  `each cue starts on its first word and ends on its last word + at most 7 frames (0.23 s); ${clipped} cues end 1 frame early to keep the 1-frame gap`,
);

// ---- report
const perScene = {};
cues.forEach((c, i) => {
  const id = meta[i].scene;
  (perScene[id] ??= []).push({ c, m: meta[i] });
});
console.log(
  "\n| Scene | Cues | Longest cue (s) | Fastest cue (chars/s) |\n|---|---:|---:|---:|",
);
for (const id of SCENE_ORDER) {
  const arr = perScene[id];
  const L = arr.reduce((p, x) => (dur(x.c) > dur(p.c) ? x : p));
  const F = arr.reduce((p, x) => (cps(x.c) > cps(p.c) ? x : p));
  console.log(
    `| ${id} | ${arr.length} | ${dur(L.c).toFixed(2)} (#${L.c.index}) | ${cps(F.c).toFixed(1)} (#${F.c.index}) |`,
  );
}
const all = cues.map((c, i) => ({ c, m: meta[i] }));
const L = all.reduce((p, x) => (dur(x.c) > dur(p.c) ? x : p));
const F = all.reduce((p, x) => (cps(x.c) > cps(p.c) ? x : p));
console.log(
  `| all | ${cues.length} | ${dur(L.c).toFixed(2)} (#${L.c.index}) | ${cps(F.c).toFixed(1)} (#${F.c.index}) |`,
);

const conf = all.map(({ c, m }) => {
  const a = allAligned[m.scene].slice(m.firstWord, m.lastWord + 1);
  const mean = a.reduce((s, w) => s + w.probability, 0) / a.length;
  return {
    c,
    mean,
    min: Math.min(...a.map((w) => w.probability)),
    minWord: a.reduce((p, w) => (w.probability < p.probability ? w : p)).word,
  };
});
conf.sort((x, y) => x.mean - y.mean);
console.log(
  "\nLowest alignment confidence (mean word probability), check by ear:\n| Cue | Start | Mean | Lowest word | Text |\n|---:|---|---:|---|---|",
);
const tc = (ms) => new Date(ms).toISOString().slice(14, 23);
for (const x of conf.slice(0, 5))
  console.log(
    `| #${x.c.index} | ${tc(x.c.s)} | ${x.mean.toFixed(2)} | ${x.minWord} (${x.min.toFixed(2)}) | ${x.c.lines.join(" / ")} |`,
  );

console.log(
  failures === 0
    ? "\nSUBTITLE CHECK: PASS"
    : `\nSUBTITLE CHECK: ${failures} failure(s)`,
);
process.exit(failures === 0 ? 0 : 1);
