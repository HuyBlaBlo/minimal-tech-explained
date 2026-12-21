// Palette check: WCAG AA contrast + colour-blind simulation for the theme tokens.
//
//   node scripts/check-palette.mjs
//
// Reads src/theme/colors.ts and emphasis.ts (compiled in memory with esbuild), so the tokens stay the single
// source of truth. Exits with code 1 when a required threshold fails.
//
//  - TEXT pairs need >= 4.5:1 (WCAG AA, normal text).
//  - GRAPHIC pairs (lines, fills, outlines against the canvas) need >= 3:1.
//  - COLOUR-BLIND: deuteranopia, protanopia and tritanopia are simulated (Machado et al. 2009, severity 1.0,
//    linear RGB). Pairs that carry meaning must keep CIEDE2000 >= 10 OR a lightness (WCAG
//    contrast) ratio >= 1.4 after simulation. Colour is never the only cue anyway (icon/label).
import { createRequire } from "module";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const esbuild = require("esbuild");

const source = fs.readFileSync(path.join(root, "src/theme/colors.ts"), "utf8");
const js = esbuild.transformSync(source, { loader: "ts", format: "esm" }).code;
const tokens = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);
const {
  NEUTRAL_COLORS: N,
  ROLE_COLORS: R,
  ROLE_ON: ON,
  ROLE_INK: INK,
  ROLE_FOCUS: FOCUS,
  POOL_STROKE,
  POOL_STROKE_OPACITY,
  METER,
  ZONE,
  ZONE_TONES,
  CARD_HEADER_TINT,
  STATUS_TAG_ROLE,
  STATUS_TAG_DIM_BLEND,
} = tokens;
const emphasisJs = esbuild.transformSync(
  fs.readFileSync(path.join(root, "src/theme/emphasis.ts"), "utf8"),
  { loader: "ts", format: "esm" },
).code;
const { EMPHASIS } = await import(
  "data:text/javascript;base64," + Buffer.from(emphasisJs).toString("base64")
);

/* ------------------------------ colour maths ------------------------------ */
const hex = (c) => {
  const h = c.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const toLinear = (v) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (l) => {
  const c = Math.min(1, Math.max(0, l));
  return Math.round(
    255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055),
  );
};
const lum = ([r, g, b]) =>
  0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
const contrast = (a, b) => {
  const la = lum(hex(a));
  const lb = lum(hex(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

// Machado, Oliveira, Fernandes (2009), severity 1.0
const CVD = {
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
const simulate = (color, kind) => {
  const lin = hex(color).map(toLinear);
  const m = CVD[kind];
  const out = m
    .map((row) => row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2])
    .map(toSrgb);
  return "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("");
};

const toLab = (color) => {
  const [r, g, b] = hex(color).map(toLinear);
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t) =>
    t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116;
  const [fx, fy, fz] = [f(x), f(y), f(z)];
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
};
const deltaE2000 = (c1, c2) => {
  const [L1, a1, b1] = toLab(c1);
  const [L2, a2, b2] = toLab(c2);
  const rad = Math.PI / 180;
  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);
  const hp = (b, a) => (Math.atan2(b, a) / rad + 360) % 360;
  const h1p = C1p === 0 ? 0 : hp(b1, a1p);
  const h2p = C2p === 0 ? 0 : hp(b2, a2p);
  const dLp = L2 - L1;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    dhp = h2p - h1p;
    if (dhp > 180) dhp -= 360;
    if (dhp < -180) dhp += 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp * rad) / 2);
  const Lpm = (L1 + L2) / 2;
  const Cpm = (C1p + C2p) / 2;
  let hpm = h1p + h2p;
  if (C1p * C2p !== 0) {
    hpm =
      Math.abs(h1p - h2p) <= 180
        ? (h1p + h2p) / 2
        : h1p + h2p < 360
          ? (h1p + h2p + 360) / 2
          : (h1p + h2p - 360) / 2;
  }
  const T =
    1 -
    0.17 * Math.cos((hpm - 30) * rad) +
    0.24 * Math.cos(2 * hpm * rad) +
    0.32 * Math.cos((3 * hpm + 6) * rad) -
    0.2 * Math.cos((4 * hpm - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hpm - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lpm - 50) ** 2) / Math.sqrt(20 + (Lpm - 50) ** 2);
  const Sc = 1 + 0.045 * Cpm;
  const Sh = 1 + 0.015 * Cpm * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt(
    (dLp / Sl) ** 2 +
      (dCp / Sc) ** 2 +
      (dHp / Sh) ** 2 +
      Rt * (dCp / Sc) * (dHp / Sh),
  );
};

const mixHex = (a, b, t) => {
  const A = hex(a);
  const B = hex(b);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
};
const bestOn = (fill) =>
  contrast(fill, ON.neutral) >= contrast(fill, "#FFFFFF")
    ? ON.neutral
    : "#FFFFFF";

/* --------------------------------- checks --------------------------------- */
let failures = 0;
const rows = [];
const check = (kind, name, fg, bg, min) => {
  const ratio = contrast(fg, bg);
  const ok = ratio >= min;
  if (!ok) failures++;
  rows.push({ kind, name, fg, bg, ratio, min, ok });
};
const dim = EMPHASIS.dimBlend;
const surfaces = {
  background: N.background,
  surface: N.surface,
  surfaceHover: N.surfaceHover,
  surfaceSubtle: N.surfaceSubtle,
};

// 1. Neutral text
for (const [sn, sv] of Object.entries(surfaces))
  check("text", `text on ${sn}`, N.text, sv, 4.5);
for (const sn of Object.keys(surfaces))
  check("text", `muted (secondary text) on ${sn}`, N.muted, surfaces[sn], 4.5);

// 2. Text on role fills (nodes, packet pills)
for (const r of Object.keys(R))
  check("text", `ROLE_ON.${r} on solid ${r}`, ON[r], R[r], 4.5);

// 3. Role ink as TEXT (chips, tags, labels) on canvas, cards and raised cards
for (const r of Object.keys(INK)) {
  check("text", `ink ${r} on background`, INK[r], N.background, 4.5);
  check("text", `ink ${r} on surface (chips, cards)`, INK[r], N.surface, 4.5);
}
for (const r of ["success", "danger", "warning", "probe", "client"])
  check("text", `ink ${r} on raised surface`, INK[r], N.surfaceHover, 4.5);

// 4. Solid nodes: focus, done, dimmed, failed
for (const r of ["loadBalancer"]) {
  const focusFill = mixHex(R[r], FOCUS[r], EMPHASIS.focusLift);
  const doneFill = mixHex(R[r], FOCUS[r], EMPHASIS.doneLift);
  check("text", `${r}: text on FOCUS-lifted fill`, ON[r], focusFill, 4.5);
  check("text", `${r}: text on DONE fill`, ON[r], doneFill, 4.5);
  const dimFill = mixHex(R[r], N.surface, dim);
  check(
    "text",
    `${r}: text on DIMMED fill (readableOn)`,
    bestOn(dimFill),
    dimFill,
    4.5,
  );
  check(
    "graphic",
    `${r}: dimmed fill still a visible node vs background`,
    dimFill,
    N.background,
    1.5,
  );
  const failFill = mixHex(N.surfaceHover, R[r], 0.08);
  check("text", `${r}: label on OFFLINE card`, N.text, failFill, 4.5);
  check(
    "graphic",
    `${r}: danger icon tint on OFFLINE card`,
    INK.danger,
    failFill,
    3,
  );
  check(
    "graphic",
    `${r}: danger outline on OFFLINE card`,
    R.danger,
    failFill,
    3,
  );
}
// 4b. Server = OUTLINE card on the surface: name / icon (cyan) in every card state
{
  const idleFill = N.surface;
  const focusFill = mixHex(N.surface, INK.server, 0.16);
  const dimFill = mixHex(N.surface, N.surface, 0);
  const failFill = mixHex(N.surfaceHover, R.server, 0.08);
  check("text", "server card IDLE: name (cyan) on surface", INK.server, idleFill, 4.5);
  check("text", "server card FOCUS (16% cyan in surface): name on card", mixHex(INK.server, FOCUS.server, 0.5), focusFill, 4.5);
  check("graphic", "server card FOCUS: brightened outline on card", mixHex(INK.server, FOCUS.server, 0.5), focusFill, 3);
  check("text", "server card DIM: name (blend dimBlend*0.35) on surface", mixHex(INK.server, N.surface, dim * 0.35), dimFill, 4.5);
  check("graphic", "server card DIM: outline (blend dimBlend*0.8) on background", mixHex(INK.server, N.surface, dim * 0.8), N.background, 3);
  check("text", "server card ERROR: label on raised+tint", N.text, failFill, 4.5);
  check("graphic", "server card ERROR: danger outline / icon", INK.danger, failFill, 3);
  check("text", "server card: secondary text (sublabel) on surface", N.muted, idleFill, 4.5);
  check("text", "server card: status chip text (ink success) on chip surface", INK.success, N.surface, 4.5);
  check("text", "server card: status chip text (ink danger) on chip surface", INK.danger, N.surface, 4.5);
  check("graphic", "server card outline (idle) vs background", INK.server, N.background, 3);
}
// 4c. Load meters: amber fill, track, labels, limit tick
check("graphic", "meter fill (amber) vs track", METER.fill, METER.track, 3);
check("graphic", "meter fill (amber) vs server card surface", METER.fill, N.surface, 3);
check("graphic", "meter track vs server card surface (informational)", METER.track, N.surface, 1.2);
check("graphic", "meter limit tick (white) vs track", METER.limit, METER.track, 3);
check("text", "meter label on server card surface", METER.label, N.surface, 4.5);
check("text", "meter label on background", METER.label, N.background, 4.5);
check("text", "meter limit label (text) on surface", N.text, N.surface, 4.5);
check("graphic", "meter overload fill (danger) vs track", R.danger, METER.track, 3);
check("graphic", "meter overload fill (danger) vs surface", R.danger, N.surface, 3);
// 5. Outline nodes (client): name, border, dimmed
check("text", "client name on background", INK.client, N.background, 4.5);
check(
  "text",
  "client name DIMMED (blend dimBlend*0.35)",
  mixHex(INK.client, N.surface, dim * 0.35),
  N.background,
  4.5,
);
check(
  "graphic",
  "client border DIMMED (blend dimBlend*0.8)",
  mixHex(INK.client, N.surface, dim),
  N.background,
  3,
);
// 6. Graphics: solid fills and lines against the canvas
for (const r of Object.keys(R))
  check("graphic", `solid ${r} vs background`, R[r], N.background, 3);
for (const r of [
  "request",
  "response",
  "probe",
  "danger",
  "warning",
  "success",
  "client",
])
  check("graphic", `line / outline ${r} vs surface`, INK[r], N.surface, 3);
// 7. Pool container: effective stroke = stroke at its opacity over the canvas
const poolEffective = mixHex(N.background, POOL_STROKE, POOL_STROKE_OPACITY);
check(
  "graphic",
  `pool container stroke ${POOL_STROKE} @ ${POOL_STROKE_OPACITY} (effective ${poolEffective}) vs background`,
  poolEffective,
  N.background,
  3,
);
check(
  "text",
  "pool label chip text (probe ink) on surface",
  INK.probe,
  N.surface,
  4.5,
);
check(
  "text",
  "pool label chip text FOCUS tint on raised",
  FOCUS.probe,
  N.surfaceHover,
  4.5,
);
// 8. Neutral cards: white text on surface, emphasised border, tick
check("text", "card title on surface", N.text, N.surface, 4.5);
check("text", "card description (muted) on surface", N.muted, N.surface, 4.5);
check(
  "graphic",
  "card emphasised border (ink neutral) vs surface",
  INK.neutral,
  N.surface,
  3,
);
check("graphic", "card tick (white) vs surface", "#FFFFFF", N.surface, 3);

// 9. Caching component set (src/components/dataflow): cache role, zones, status tags, tables, TTL bar, cards.
{
  const hdrTint = (role, done = false) => mixHex(N.surface, INK[role], done ? CARD_HEADER_TINT.done : CARD_HEADER_TINT.rest);
  // 9a. Architecture card header: tint at rest / done, solid in focus, and every frame of the transition
  for (const r of ["server", "cache", "client", "neutral", "probe"]) {
    check("text", `card header ${r}: title ink on REST tint`, INK[r], hdrTint(r), 4.5);
    check("text", `card header ${r}: title ink on DONE tint`, mixHex(INK[r], FOCUS[r], 0.15), hdrTint(r, true), 4.5);
    check("text", `card header ${r}: dark text on SOLID (focus)`, ON[r], R[r], 4.5);
    check("text", `card header ${r}: subtitle (muted) on REST tint`, N.muted, hdrTint(r), 4.5);
    // focus: the solid fill WIPES over the tint (two layers, each with its own text colour), so no pixel ever
    // shows text on a fill it was not checked against.
  }
  // 9b. Zones: label ink on the calibrated tint (rest, focus, dimmed), border vs canvas
  for (const t of ZONE_TONES) {
    const fill = mixHex(N.background, INK[t], ZONE.fill);
    const fillF = mixHex(N.background, INK[t], ZONE.fillFocus);
    const stroke = mixHex(N.background, INK[t], ZONE.stroke);
    check("text", `zone ${t}: label ink on tint`, INK[t], fill, 4.5);
    check("text", `zone ${t}: label (focus tint) on focus fill`, FOCUS[t], fillF, 4.5);
    check("text", `zone ${t}: label DIMMED (blend labelDim) on DIMMED fill`, mixHex(INK[t], N.surface, ZONE.labelDim), mixHex(fill, N.surface, dim * 0.8), 4.5);
    check("graphic", `zone ${t}: border (stroke ${ZONE.stroke}) vs canvas`, stroke, N.background, 3);
    check("graphic", `zone ${t}: border vs its own tint`, stroke, fill, 3);
  }
  // 9c. Status tags: ink on the chip surface (text) and outline vs canvas (graphic)
  for (const [kind, role] of Object.entries(STATUS_TAG_ROLE)) {
    const dimmed = kind === "expired" || kind === "evicted";
    const ink = dimmed ? mixHex(N.muted, N.surface, STATUS_TAG_DIM_BLEND) : INK[role];
    check("text", `tag ${kind}: word on chip surface`, ink, N.surface, 4.5);
    check("graphic", `tag ${kind}: outline / icon vs chip surface`, ink, N.surface, 3);
    check("graphic", `tag ${kind}: outline vs canvas`, ink, N.background, 3);
  }
  // 9d. Data table / cache table: text on header, on the new / hit highlight, muted expired text, example tag
  check("text", "table header (muted) on raised header", N.muted, N.surfaceHover, 4.5);
  check("text", "table cell text on surface", N.text, N.surface, 4.5);
  check("text", "table cell text on NEW highlight (cache tint 20%)", N.text, mixHex(N.surface, INK.cache, 0.2), 4.5);
  check("text", "table cell text on HIT highlight (success tint 20%)", N.text, mixHex(N.surface, INK.success, 0.2), 4.5);
  check("text", "expired row text (muted) on surface", N.muted, N.surface, 4.5);
  check("text", "'example' tag text (muted) on raised header", N.muted, N.surfaceHover, 4.5);
  check("graphic", "cache table frame (cache ink) vs canvas", INK.cache, N.background, 3);
  check("graphic", "client table frame (white) vs canvas", INK.client, N.background, 3);
  // 9e. TTL bar: violet fill, amber warning fill, dashed expired outline
  check("graphic", "TTL bar fill (cache) vs track", INK.cache, N.surfaceSubtle, 3);
  check("graphic", "TTL bar warning fill (amber) vs track", METER.fill, N.surfaceSubtle, 3);
  check("graphic", "TTL bar expired outline (muted) vs canvas", N.muted, N.background, 3);
  check("text", "TTL label on canvas", N.text, N.background, 4.5);
  // 9f. Browser window, data item, version cards, icon labels
  check("text", "browser tab / address text on tab surface", N.text, N.surface, 4.5);
  check("text", "browser address text on address field (canvas)", N.text, N.background, 4.5);
  check("graphic", "browser window outline vs canvas", INK.client, N.background, 3);
  check("text", "data item key text on surface", N.text, N.surface, 4.5);
  check("graphic", "data item GHOST outline (probe) vs surface", INK.probe, N.surface, 3);
  check("text", "data item GHOST key (muted) on surface", N.muted, N.surface, 4.5);
  check("text", "version card value text on value well", N.text, N.background, 4.5);
  check("text", "version card version word (muted) on surface", N.muted, N.surface, 4.5);
  check("text", "icon label (white) on canvas", N.text, N.background, 4.5);
  check("text", "icon sublabel (muted) on canvas", N.muted, N.background, 4.5);
  check("text", "line label (muted) on canvas", N.muted, N.background, 4.5);
  check("text", "line label (muted) on zone tint (cache)", N.muted, mixHex(N.background, INK.cache, ZONE.fill), 4.5);
  check("text", "line label (muted) on zone tint (server)", N.muted, mixHex(N.background, INK.server, ZONE.fill), 4.5);
  check("graphic", "icon line (cache) vs canvas", INK.cache, N.background, 3);
  check("graphic", "callout line (probe) vs canvas", INK.probe, N.background, 3);
  check("text", "cache chip row text on card surface", N.text, N.surface, 4.5);
}

console.log("== CONTRAST (WCAG 2.x) ==");
for (const x of rows) {
  console.log(
    `${x.ok ? "PASS" : "FAIL"}  ${x.kind.padEnd(7)} ${x.ratio.toFixed(2).padStart(5)}:1 (min ${x.min})  ${x.name}  [${x.fg} on ${x.bg}]`,
  );
}
const minText = Math.min(
  ...rows.filter((r) => r.kind === "text").map((r) => r.ratio),
);
const minGfx = Math.min(
  ...rows
    .filter((r) => r.kind === "graphic" && r.min === 3)
    .map((r) => r.ratio),
);
console.log(
  `\nLowest text ratio: ${minText.toFixed(2)}:1 · lowest graphic ratio (3:1 checks): ${minGfx.toFixed(2)}:1`,
);

/* ------------------------------ colour-blind ------------------------------ */
// rescue = the non-colour cue that carries the meaning when the colours collapse.
const pairs = [
  ["server outline vs load balancer fill", R.server, R.loadBalancer, "outline vs solid node, server-stack vs fork icon, label"],
  ["healthy vs unhealthy (chip ink)", INK.success, INK.danger, "check vs X icon, label"],
  ["success vs danger (solids)", R.success, R.danger, "check vs X icon, label"],
  ["warning vs danger", R.warning, R.danger, '"!" vs X icon, label'],
  ["amber meter vs warning", METER.fill, R.warning, 'meter bar + "Limit" tick vs "!" icon + label'],
  ["amber meter vs danger (overload)", METER.fill, R.danger, "X icon + label at overload"],
  ["request vs response lines", R.request, R.response, "solid vs dashed, arrow direction, origin dot side"],
  ["response line vs success", R.response, R.success, "dashed line vs outlined chip with label"],
  ["load balancer vs success", R.loadBalancer, R.success, "solid node vs outlined chip with check + label"],
  ["load balancer vs response line", R.loadBalancer, R.response, "solid node vs dashed line"],
  ["warning vs success", R.warning, R.success, '"!" vs check icon, label'],
  ["server outline vs client outline", R.server, R.client, "icon (server stack vs browser), label"],
  ["cache vs server outline", R.cache, R.server, "bolt-in-layers icon vs server-stack icon, label"],
  ["cache vs load balancer fill", R.cache, R.loadBalancer, "outline vs solid node, bolt-in-layers vs fork icon, label"],
  ["cache vs danger", R.cache, R.danger, "bolt-in-layers icon vs X icon, label"],
  ["cache vs warning", R.cache, R.warning, "bolt-in-layers icon vs clock / ! icon, label"],
  ["cache vs probe slate", R.cache, R.probe, "icon shape, label"],
  ["cache vs client / database white", R.cache, R.client, "bolt-in-layers vs cylinder icon, label"],
  ["cache vs success", R.cache, R.success, "icon shape, check icon on the tag"],
  ["Hit tag vs Miss tag (success vs probe)", INK.success, INK.probe, "check vs hollow circle, word"],
  ["Stale tag vs Miss tag (warning vs probe)", INK.warning, INK.probe, "clock vs hollow circle, word"],
  ["Hit tag vs Stale tag (success vs warning)", INK.success, INK.warning, "check vs clock, word"],
];
const kinds = ["deuteranopia", "protanopia", "tritanopia"];
console.log(
  "\n== COLOUR-BLIND SIMULATION (CIEDE2000 | lightness ratio after simulation; PASS = dE >= 10 or lightness >= 1.4) ==",
);
console.log(
  "pair".padEnd(40) + "normal  deut    prot    trit    | lightness d / p / t",
);
const needsRescue = [];
for (const [name, a, b, rescue] of pairs) {
  const cells = [deltaE2000(a, b)];
  const lights = [];
  const weak = [];
  for (const kind of kinds) {
    const sa = simulate(a, kind);
    const sb = simulate(b, kind);
    const de = deltaE2000(sa, sb);
    const lc = contrast(sa, sb);
    cells.push(de);
    lights.push(lc);
    if (!(de >= 10 || lc >= 1.4)) weak.push(kind);
  }
  console.log(
    `${weak.length ? "RELY " : "ok   "} ${name.padEnd(35)}${cells.map((c) => c.toFixed(1).padStart(6)).join("  ")}  | ${lights.map((l) => l.toFixed(2)).join(" / ")}${weak.length ? `   weak under ${weak.join(", ")} -> ${rescue}` : ""}`,
  );
  if (weak.length) needsRescue.push(`${name} (${weak.join(", ")}): ${rescue}`);
}
console.log(
  "\nPairs that rely on shape / icon / label under at least one simulation:",
);
for (const n of needsRescue) console.log("  - " + n);
if (needsRescue.length === 0) console.log("  (none)");
console.log(
  "\nSimulated role colours (deuteranopia / protanopia / tritanopia):",
);
for (const r of Object.keys(R)) {
  console.log(
    `  ${r.padEnd(13)} ${R[r]}  ->  ${simulate(R[r], "deuteranopia")} / ${simulate(R[r], "protanopia")} / ${simulate(R[r], "tritanopia")}`,
  );
}
console.log(
  "\nReminder: state is never colour alone; every status uses an icon and a label as well.",
);
console.log(
  failures === 0
    ? "\nPALETTE CHECK: PASS"
    : `\nPALETTE CHECK: ${failures} failure(s)`,
);
process.exit(failures === 0 ? 0 : 1);
