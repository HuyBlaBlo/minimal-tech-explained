// Connection audit for episode scenes (development tool, not part of the video build).
// Renders every frame of a composition WITHOUT screenshots (imageFormat "none") with the
// `audit` input prop on, collects the "FLOWAUDIT" console lines written by ConnectionAudit
// and prints violations grouped by frame range.
//
//   node scripts/connection-audit.mjs Episode001Scene04RequestFlow [Episode001Scene01Hook ...]
//
// For Scene03+ the layout rules also run: gap (lines of different connections closer than 12 px,
// request/response pairs closer than 16 px), cross (two connections cross), label (a static
// label within 8 px of a line).
// Violations: detached (connection end not on a node boundary within 2 px), hidden (end on a
// node that is almost invisible), overnode (visible line passes through an opaque node).
import { createRequire } from "module";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const { bundle } = require("@remotion/bundler");
const { renderFrames, selectComposition, openBrowser } = require("@remotion/renderer");

const ids = process.argv.slice(2);
if (ids.length === 0) {
  console.error("usage: node scripts/connection-audit.mjs <CompositionId> [...]");
  process.exit(1);
}

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), onProgress: () => {} });
const browser = await openBrowser("chrome");
let failed = false;

for (const id of ids) {
  // Layout rules (gaps, crossings, labels on lines) apply to the M1 wiring scenes (03, 04, and later 05, 06).
  const inputProps = { audit: true, auditLayout: /Scene0[3-6]|CachingComponentsShowcase/.test(id) };
  const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser });
  const byFrame = new Map();
  let seen = 0;
  await renderFrames({
    composition,
    serveUrl,
    inputProps,
    imageFormat: "none",
    outputDir: null,
    puppeteerInstance: browser,
    concurrency: 8,
    onFrameUpdate: () => {},
    onBrowserLog: (log) => {
      if (!log.text.startsWith("FLOWAUDIT ")) return;
      const { f, v, n } = JSON.parse(log.text.slice("FLOWAUDIT ".length));
      seen++;
      if (process.env.AUDIT_DEBUG && f < Number(process.env.AUDIT_DEBUG)) console.log(`  [debug] f${f} nodes: ${n}`);
      if (v.length) byFrame.set(f, v);
    },
  });

  // Group consecutive frames with the same violation signature (ids stripped of numbers that drift).
  const signature = (v) => v.map((x) => x.replace(/\(\d+,\d+\)/g, "(..)").replace(/\d+(\.\d+)?px/g, "Npx").replace(/opacity [\d.]+/, "opacity N")).sort().join(" | ");
  const frames = [...byFrame.keys()].sort((a, b) => a - b);
  const groups = [];
  for (const f of frames) {
    const sig = signature(byFrame.get(f));
    const last = groups[groups.length - 1];
    if (last && last.sig === sig && f - last.to <= 1) last.to = f;
    else groups.push({ from: f, to: f, sig, example: byFrame.get(f) });
  }
  console.log(`\n== ${id}: ${composition.durationInFrames} frames, ${seen} audited, ${frames.length} with violations`);
  for (const g of groups) {
    console.log(`  frames ${g.from}-${g.to}: ${g.example.join("; ")}`);
    failed = true;
  }
  if (groups.length === 0) console.log("  OK: no violations");
}
await browser.close({ silent: true });
// the bundle lives in the OS temp dir (about 70 MB per run): remove it
fs.rmSync(serveUrl, { recursive: true, force: true });
process.exit(failed ? 2 : 0);
