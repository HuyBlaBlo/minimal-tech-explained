// Shared helpers for make-subtitles.mjs and check-subtitles.mjs (Episode 001).
import { createRequire } from "module";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

export const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const require = createRequire(path.join(root, "package.json"));
const esbuild = require("esbuild");
export const EP = path.join(root, "content/001-load-balancer");
export const FPS = 30;

/** Read SCENES / LEAD_IN_FRAMES / TOTAL_FRAMES from cues.ts (never hard-coded here). */
export const loadCues = async () => {
  const js = esbuild.transformSync(
    fs.readFileSync(
      path.join(root, "src/compositions/001-load-balancer/cues.ts"),
      "utf8",
    ),
    { loader: "ts", format: "esm" },
  ).code;
  return import(
    "data:text/javascript;base64," + Buffer.from(js).toString("base64")
  );
};

export const SCENE_FILES = {
  "01": "01_hook",
  "02": "02_problem",
  "03": "03_explanation",
  "04": "04_flow",
  "05": "05_tradeoffs",
  "06": "06_summary",
};

/** Approved narration per scene: the "> ..." block under "**Narration:**" of each "## Scene NN" section. */
export const parseScript = () => {
  const lines = fs.readFileSync(path.join(EP, "script.md"), "utf8").split("\n");
  const scenes = {};
  let scene = null;
  let inNarr = false;
  for (const line of lines) {
    const m = line.match(/^## Scene (\d\d)\b/);
    if (m) {
      scene = m[1];
      inNarr = false;
      continue;
    }
    if (/^## /.test(line)) {
      scene = null;
      continue;
    }
    if (scene && /^\*\*Narration:\*\*/.test(line)) {
      inNarr = true;
      scenes[scene] = [];
      continue;
    }
    if (scene && inNarr) {
      if (line.startsWith(">"))
        scenes[scene].push(line.replace(/^>\s?/, "").trim());
      else if (line.trim() !== "") inNarr = false;
    }
  }
  return scenes; // { "01": [sentenceLine, ...] }
};

export const tokens = (linesArr) =>
  linesArr.join(" ").split(/\s+/).filter(Boolean);

/** Protected phrases: never split inside them (compared on normalised words). */
export const PROTECTED = [
  ["load", "balancer"],
  ["200", "ok"],
  ["get", "slash", "health"],
  ["round", "robin"],
  ["least", "connections"],
  ["single", "point", "of", "failure"],
  ["backend", "pool"],
  ["health", "check"],
  ["health", "checks"],
];
export const norm = (w) => w.toLowerCase().replace(/[^a-z0-9\-/]/g, "");

/** boundaryAllowed[i] = may a cue/line break fall between word i and i+1? */
export const breakAllowed = (words) => {
  const n = words.map((w) => norm(w));
  const ok = new Array(words.length).fill(true);
  for (let i = 0; i < n.length; i++) {
    // "App-1", numbers and code terms are single tokens already; protect multi-word phrases
    for (const ph of PROTECTED) {
      if (
        ph.every(
          (p, k) =>
            n[i + k] === p ||
            n[i + k] === p + "s" ||
            (p === "check" && n[i + k] === "checks"),
        )
      ) {
        for (let k = 0; k < ph.length - 1; k++) ok[i + k] = false;
      }
    }
  }
  // "GET slash <path>" is one code term
  for (let i = 0; i + 2 < n.length; i++) {
    if (n[i] === "get" && n[i + 1] === "slash") {
      ok[i] = false;
      ok[i + 1] = false;
    }
  }
  return ok;
};

export const fmtSrt = (frame, vtt = false) => {
  const ms = Math.round((frame / FPS) * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (x, n = 2) => String(x).padStart(n, "0");
  return `${p(h)}:${p(m)}:${p(s)}${vtt ? "." : ","}${p(r, 3)}`;
};
export const parseTime = (t) => {
  const m = t.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  return (
    (Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) * 1000 +
    Number(m[4])
  );
};
