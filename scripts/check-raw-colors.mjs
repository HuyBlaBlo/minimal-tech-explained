// Guard: scene files must use theme tokens, never raw colours or hard-coded fonts.
//
//   node scripts/check-raw-colors.mjs            # scenes + compositions + src/components/dataflow (fails on a violation)
//   node scripts/check-raw-colors.mjs --all      # also report src/components (informational, never fails)
//
// A violation is, outside src/theme/:
//   - a hex colour (#fff, #ffffff, #ffffffaa) or an rgb()/rgba()/hsl()/hsla() literal
//   - a hard-coded font: fontFamily set to a string literal, or a font-family declaration
// Comments are ignored. Tokens live in src/theme/ (colors.ts, typography.ts, emphasis.ts).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// src/components/dataflow is the strict, token-only component set (caching / data-flow diagrams): it is guarded like a scene.
const SCENE_DIRS = ["src/scenes", "src/compositions", "src/components/dataflow"];
const INFO_DIRS = ["src/components"];
const all = process.argv.includes("--all");

const walk = (dir) => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) out.push(full);
  }
  return out;
};

const walkAll = (dir) => {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkAll(full));
    else if (/\.(tsx?|jsx?|mjs|md|json)$/.test(entry.name)) out.push(full);
  }
  return out;
};

const stripComments = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(
      /(^|[^:"'`\\])\/\/.*$/gm,
      (m, p1) => p1 + " ".repeat(m.length - p1.length),
    );

const RULES = [
  {
    name: "hex colour",
    re: /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b(?![\w-])/g,
  },
  { name: "rgb/hsl colour", re: /\b(?:rgba?|hsla?)\(/g },
  { name: "hard-coded fontFamily", re: /fontFamily\s*[:=]\s*\{?\s*["'`]/g },
  { name: "font-family declaration", re: /font-family\s*:/g },
];

const scan = (dirs) => {
  const hits = [];
  for (const dir of dirs) {
    for (const file of walk(path.join(root, dir))) {
      const rel = path.relative(root, file);
      if (rel.startsWith("src/theme/")) continue;
      const text = stripComments(fs.readFileSync(file, "utf8"));
      text.split("\n").forEach((line, i) => {
        for (const rule of RULES) {
          rule.re.lastIndex = 0;
          if (rule.re.test(line))
            hits.push({
              rel,
              line: i + 1,
              rule: rule.name,
              text: line.trim().slice(0, 110),
            });
        }
      });
    }
  }
  return hits;
};

// Removed palette values (old yellow / azure-solid server, violet probe, cyan client, old response teal, ...):
// they must not appear anywhere in source, docs, templates or scripts.
const LEGACY = ["F2C94C", "9C8434", "8A78FF", "9B8CFF", "A89BFF", "35C6F4", "0A8663", "34D3A4", "08805F", "F5731F", "FF8142", "FF8A3D", "4F8CFF", "5EEAD4", "7BA7FF", "BBD3FF", "CBD5E1", "D5D9DE", "8A97A8", "9AA0A6", "C9FAF1"];
const legacyHits = [];
for (const dir of ["src", "docs", "content/templates", "scripts", "README.md", "AGENTS.md"]) {
  const full = path.join(root, dir);
  const files = fs.existsSync(full) && fs.statSync(full).isFile() ? [full] : walkAll(full);
  for (const file of files) {
    if (file.endsWith("check-raw-colors.mjs")) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const hexValue of LEGACY) {
      if (text.toUpperCase().includes(hexValue)) legacyHits.push(`${path.relative(root, file)}: legacy colour #${hexValue}`);
    }
  }
}
for (const h of legacyHits) console.log(`LEGACY ${h}`);

const violations = scan(SCENE_DIRS);
for (const v of violations)
  console.log(`VIOLATION ${v.rel}:${v.line}  [${v.rule}]  ${v.text}`);
console.log(
  `\nScenes + compositions: ${violations.length} violation(s) in ${SCENE_DIRS.join(", ")} (src/theme/ ignored)`,
);

if (all) {
  const info = scan(INFO_DIRS);
  const byFile = new Map();
  for (const h of info) byFile.set(h.rel, (byFile.get(h.rel) ?? 0) + 1);
  console.log(
    `\nInformational: ${info.length} literal(s) in ${INFO_DIRS.join(", ")} (shared components may hold shadow/overlay literals; prefer tokens):`,
  );
  for (const [f, n] of byFile)
    console.log(`  ${n.toString().padStart(3)}  ${f}`);
}
console.log(`Legacy palette values: ${legacyHits.length}`);
process.exit(violations.length === 0 && legacyHits.length === 0 ? 0 : 1);
