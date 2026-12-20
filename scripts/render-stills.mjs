// Render several stills with ONE bundle (development tool).
//
//   node scripts/render-stills.mjs <outDir> <CompositionId>:<frame>[:<name>] ...
//
// Example:
//   node scripts/render-stills.mjs out/stills Episode001Scene03Explanation:600:scene03 StyleShowcase:90
//
// Frames are composition-local. Output: <outDir>/<name>.png (name defaults to <CompositionId>-<frame>).
import { createRequire } from "module";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const { bundle } = require("@remotion/bundler");
const {
  renderStill,
  selectComposition,
  openBrowser,
} = require("@remotion/renderer");

const [outDirArg, ...specs] = process.argv.slice(2);
if (!outDirArg || specs.length === 0) {
  console.error(
    "usage: node scripts/render-stills.mjs <outDir> <CompositionId>:<frame>[:<name>] ...",
  );
  process.exit(1);
}
const outDir = path.resolve(root, outDirArg);
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({
  entryPoint: path.join(root, "src/index.ts"),
  onProgress: () => {},
});
const browser = await openBrowser("chrome");
for (const spec of specs) {
  const [id, frameStr, name] = spec.split(":");
  const frame = Number(frameStr);
  const composition = await selectComposition({
    serveUrl,
    id,
    puppeteerInstance: browser,
  });
  const output = path.join(outDir, `${name ?? `${id}-${frame}`}.png`);
  await renderStill({
    composition,
    serveUrl,
    frame,
    output,
    puppeteerInstance: browser,
  });
  console.log(output);
}
await browser.close({ silent: true });
// the bundle lives in the OS temp dir (about 70 MB per run): remove it
fs.rmSync(serveUrl, { recursive: true, force: true });
