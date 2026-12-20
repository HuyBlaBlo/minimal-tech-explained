// Static checks for Episode001Master (workflow step 12).
//   node scripts/check-master.mjs
// - scene global starts and lengths in cues.ts match the approved numbers and sum to 7579
// - each scene file embeds its voice exactly once; Master.tsx embeds no voice (only the optional music slot)
// - each voice WAV exists in public/ and its length matches audioFrames
// - prints the absolute frame at which each voice starts (globalStart + LEAD_IN_FRAMES)
import { createRequire } from "module";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const esbuild = require("esbuild");
const dir = path.join(root, "src/compositions/001-load-balancer");
const js = esbuild.transformSync(fs.readFileSync(path.join(dir, "cues.ts"), "utf8"), { loader: "ts", format: "esm" }).code;
const cues = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
const { SCENES, SCENE_ORDER, LEAD_IN_FRAMES, TOTAL_FRAMES } = cues;

let failures = 0;
const ok = (c, m) => {
  console.log(`${c ? "PASS" : "FAIL"}  ${m}`);
  if (!c) failures++;
};
const APPROVED_LEN = { "01": 816, "02": 862, "03": 2378, "04": 1820, "05": 1017, "06": 686 };
const APPROVED_START = { "01": 0, "02": 816, "03": 1678, "04": 4056, "05": 5876, "06": 6893 };
const files = { "01": "Scene01Hook", "02": "Scene02Problem", "03": "Scene03Explanation", "04": "Scene04RequestFlow", "05": "Scene05TradeOffs", "06": "Scene06Summary" };

let sum = 0;
for (const id of SCENE_ORDER) {
  const s = SCENES[id];
  sum += s.sequenceFrames;
  ok(s.sequenceFrames === APPROVED_LEN[id] && s.globalStart === APPROVED_START[id], `scene ${id}: length ${s.sequenceFrames}, global start ${s.globalStart}`);
  const src = fs.readFileSync(path.join(dir, files[id] + ".tsx"), "utf8");
  const count = (src.match(/<Html5Audio\b/g) || []).length;
  ok(count === 1 && src.includes(s.audioFile), `scene ${id}: embeds its voice (${s.audioFile}) exactly once`);
  const wav = path.join(root, "public/episodes/001-load-balancer/voice", s.audioFile);
  if (fs.existsSync(wav)) {
    const b = fs.readFileSync(wav);
    const byteRate = b.readUInt32LE(28);
    const dataSize = (() => {
      let o = 12;
      while (o < b.length - 8) {
        const id4 = b.toString("ascii", o, o + 4);
        const size = b.readUInt32LE(o + 4);
        if (id4 === "data") return size;
        o += 8 + size;
      }
      return 0;
    })();
    const frames = Math.ceil((dataSize / byteRate) * 30);
    ok(frames === s.audioFrames, `scene ${id}: ${s.audioFile} is ${(dataSize / byteRate).toFixed(3)} s = ${frames} frames (cues.ts audioFrames ${s.audioFrames})`);
  } else ok(false, `scene ${id}: ${wav} missing`);
  console.log(`      voice ${id} starts at absolute frame ${s.globalStart} + ${LEAD_IN_FRAMES} = ${s.globalStart + LEAD_IN_FRAMES}, ends at ${s.globalStart + LEAD_IN_FRAMES + s.audioFrames}`);
}
ok(sum === TOTAL_FRAMES && sum === 7579, `scene lengths sum to ${sum} (TOTAL_FRAMES ${TOTAL_FRAMES})`);
const master = fs.readFileSync(path.join(dir, "Master.tsx"), "utf8");
const voiceRefs = (master.match(/["'`][^"'`\n]*\.wav/g) || []).length;
ok(voiceRefs === 0, "Master.tsx references no voice file (voice lives only in the scenes)");
ok((master.match(/<Html5Audio\b/g) || []).length === 1 && master.includes("music ?"), "Master.tsx has only the optional music slot as audio");
console.log(failures === 0 ? "\nMASTER CHECK: PASS" : `\nMASTER CHECK: ${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
