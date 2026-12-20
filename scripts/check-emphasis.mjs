// Numeric check of the emphasis engine (src/components/emphasis/engine.ts) and the word clock.
//
//   node scripts/check-emphasis.mjs
//
// Verifies the envelope (attack 7 / hold / release 11), the scale pulse (1.0 -> ~1.06 -> 1.03 -> 1.0),
// done / idle settling, spotlight dimming, unknown targets, primary-overlap validation and the
// aligned-word frame rule. Exits 1 on a failed assertion.
import { createRequire } from "module";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const esbuild = require("esbuild");

const load = async (entry) => {
  const r = await esbuild.build({
    entryPoints: [path.join(root, entry)],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    external: ["remotion"],
    plugins: [
      {
        name: "theme-shim",
        setup(b) {
          // The engine only needs the emphasis tokens and the easing presets, not fonts.
          b.onResolve({ filter: /^\.\.\/\.\.\/theme$/ }, () => ({
            path: "theme-shim",
            namespace: "shim",
          }));
          b.onLoad({ filter: /.*/, namespace: "shim" }, () => ({
            contents: `export * from ${JSON.stringify(path.join(root, "src/theme/emphasis"))};
export { EASING_PRESETS } from ${JSON.stringify(path.join(root, "src/theme/animations"))};`,
            loader: "ts",
            resolveDir: root,
          }));
        },
      },
    ],
  });
  const m = { exports: {} };
  new Function("module", "exports", "require", r.outputFiles[0].text)(
    m,
    m.exports,
    require,
  );
  return m.exports;
};

const { evaluateEmphasis, validateEmphasisTrack } = await load(
  "src/components/emphasis/engine.ts",
);
const { createWordClock } = await load("src/components/emphasis/alignment.ts");

let failures = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) failures++;
};
const near = (a, b, tol) => Math.abs(a - b) <= tol;

const track = [
  { target: "a", state: "focus", startFrame: 100, endFrame: 130 },
  { target: "b", state: "focus", startFrame: 130, endFrame: 160 },
  {
    target: "c",
    state: "focus",
    startFrame: 200,
    endFrame: 220,
    after: "idle",
  },
];
const ev = (t, f, track2 = track, spotlight = false) =>
  evaluateEmphasis(track2, t, f, { fps: 30, spotlight });

ok(
  ev("a", 99).state === "idle" && ev("a", 99).strength === 0,
  "before the window: idle, strength 0",
);
ok(
  ev("a", 107).strength === 1 && near(ev("a", 107).scale, 1.06, 0.01),
  "end of attack (7 frames): strength 1, scale ~1.06",
);
ok(
  near(ev("a", 125).scale, 1.03, 0.005) && ev("a", 125).state === "focus",
  "hold: scale settles at 1.03, state focus",
);
ok(
  ev("a", 121).ping === 0 && ev("a", 105).ping > 0,
  "ping ring runs only in the first 20 frames",
);
ok(
  ev("a", 135).strength < 1 &&
    ev("a", 135).strength > 0 &&
    ev("a", 135).done > 0,
  "release: strength falls while done rises",
);
ok(
  ev("a", 141).state === "done" &&
    ev("a", 141).done === 1 &&
    ev("a", 141).scale === 1,
  "after release (11 frames): done, scale back to 1",
);
ok(
  ev("c", 240).state === "idle" && ev("c", 240).done === 0,
  'after: "idle" returns to idle',
);
ok(ev("zzz", 110).state === "idle", "unknown target stays idle");
ok(
  ev("b", 110, [{ ...track[0], spotlight: true }, track[1]]).dim === 1,
  "spotlight dims another tracked target to the dim level",
);
ok(ev("b", 110).dim === 0, "no spotlight by default");
ok(
  validateEmphasisTrack([
    { target: "a", state: "focus", startFrame: 0, endFrame: 50 },
    { target: "b", state: "focus", startFrame: 40, endFrame: 80 },
  ]).length === 1,
  "overlapping primary windows are reported",
);
ok(
  validateEmphasisTrack([
    {
      target: "a",
      state: "focus",
      startFrame: 0,
      endFrame: 50,
      level: "secondary",
    },
    {
      target: "b",
      state: "focus",
      startFrame: 40,
      endFrame: 80,
      level: "secondary",
    },
  ]).length === 0,
  "overlapping secondary (list) windows are allowed",
);

// Word clock rule: frame = round(start * FPS) + LEAD_IN - CUE_LEAD
const aligned = JSON.parse(
  fs.readFileSync(
    path.join(
      root,
      "content/001-load-balancer/timing/v3/03_explanation.aligned.json",
    ),
    "utf8",
  ),
);
const clock = createWordClock(aligned, { fps: 30, leadIn: 9, cueLead: 6 });
const app1 = clock.find("App-1");
ok(
  app1.startFrame === Math.round(17.24 * 30) + 9 - 6,
  `"App-1" starts at frame ${app1.startFrame} (round(17.24*30)+9-6 = ${Math.round(17.24 * 30) + 9 - 6})`,
);
ok(
  clock.find({ word: "pool", after: 15 }).startSeconds === 15.18,
  '"pool" after 15 s is the 15.18 s occurrence',
);
let threw = false;
try {
  clock.find("definitely-not-spoken");
} catch {
  threw = true;
}
ok(threw, "a missing word throws");

// Episode tracks: build them from the aligned JSON and validate (a missing word throws here)
{
  const r = await esbuild.build({
    entryPoints: [path.join(root, "src/compositions/001-load-balancer/emphasis.ts")],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    loader: { ".json": "json" },
    plugins: [
      {
        name: "engine-only",
        setup(b) {
          b.onResolve({ filter: /components\/emphasis$/ }, () => ({ path: "engine-only", namespace: "eo" }));
          b.onResolve({ filter: /^\.\.\/\.\.\/theme$/ }, () => ({ path: "theme-shim2", namespace: "eo" }));
          b.onLoad({ filter: /^engine-only$/, namespace: "eo" }, () => ({
            contents: `export * from ${JSON.stringify(path.join(root, "src/components/emphasis/alignment"))}; export * from ${JSON.stringify(path.join(root, "src/components/emphasis/engine"))};`,
            loader: "ts",
            resolveDir: root,
          }));
          b.onLoad({ filter: /^theme-shim2$/, namespace: "eo" }, () => ({
            contents: `export * from ${JSON.stringify(path.join(root, "src/theme/emphasis"))}; export { EASING_PRESETS } from ${JSON.stringify(path.join(root, "src/theme/animations"))};`,
            loader: "ts",
            resolveDir: root,
          }));
        },
      },
    ],
    external: ["remotion"],
  });
  const m = { exports: {} };
  new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require);
  for (const [name, trackDef] of Object.entries(m.exports)) {
    const problems = validateEmphasisTrack(trackDef);
    ok(problems.length === 0, `${name}: ${trackDef.length} windows, ${problems.length} problem(s)${problems.length ? ": " + problems.join("; ") : ""}`);
  }
}

console.log(
  failures === 0
    ? "\nEMPHASIS CHECK: PASS"
    : `\nEMPHASIS CHECK: ${failures} failure(s)`,
);
process.exit(failures === 0 ? 0 : 1);
