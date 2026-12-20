import React from "react";
import { continueRender, delayRender, useCurrentFrame } from "remotion";

/**
 * Development-only audit of the connection system. Mount it next to a scene (see Root.tsx,
 * enabled with the `audit` input prop). For the current frame it reads the DOM and logs
 * "FLOWAUDIT {json}" with any of these violations:
 *   detached   - a visible connection end is not on a node boundary (within 2 px)
 *   hidden     - a visible connection end touches a node that is (almost) invisible
 *   overnode   - a visible part of a line runs through the inside of an opaque node
 * Nodes are the elements marked with the CSS custom property --flow-node (see placeBox()).
 * Run it with scripts/connection-audit.mjs.
 */
const TOLERANCE = 2.5;
const MIN_NODE_OPACITY = 0.25;
const OPAQUE_NODE_OPACITY = 0.5;
const INSET = 4;
const SAMPLES = 60;

interface NodeInfo {
  name: string;
  l: number;
  t: number;
  r: number;
  b: number;
  opacity: number;
}

const effectiveOpacity = (el: Element | null): number => {
  let o = 1;
  for (let e: Element | null = el; e; e = e.parentElement) {
    o *= parseFloat(getComputedStyle(e).opacity || "1");
  }
  return o;
};

const collectNodes = (): NodeInfo[] => {
  const nodes: NodeInfo[] = [];
  document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
    // Own (inline) declaration only: custom properties are inherited by all descendants.
    if (el.style.getPropertyValue("--flow-node").trim() !== "1") return;
    // The visible card is the largest element inside the wrapper (it carries scale / opacity).
    let best: Element = el;
    let bestArea = 0;
    el.querySelectorAll("*").forEach((child) => {
      // Emphasis overlays (ping ring) may extend past the card; they are not the card.
      if (child.closest("[data-emphasis-fx]")) return;
      const r = child.getBoundingClientRect();
      const area = r.width * r.height;
      if (area > bestArea) {
        bestArea = area;
        best = child;
      }
    });
    const r = best.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    nodes.push({
      name: (el.textContent || "node").trim().slice(0, 16),
      l: r.left,
      t: r.top,
      r: r.right,
      b: r.bottom,
      opacity: effectiveOpacity(best),
    });
  });
  return nodes;
};

const boundaryDistance = (n: NodeInfo, x: number, y: number): number => {
  const dx = Math.max(n.l - x, 0, x - n.r);
  const dy = Math.max(n.t - y, 0, y - n.b);
  if (dx > 0 || dy > 0) return Math.hypot(dx, dy);
  return Math.min(x - n.l, n.r - x, y - n.t, n.b - y);
};

const parsePoint = (s: string | null): [number, number] => {
  const [x, y] = (s ?? "0,0").split(",").map(Number);
  return [x, y];
};

interface Sampled {
  id: string;
  group: string;
  pts: Array<{ x: number; y: number }>;
  /** Full geometry endpoints (not the currently visible tip), used to detect continuations. */
  ends: Array<{ x: number; y: number }>;
}

const MIN_GAP = 12;
const MIN_PAIR_GAP = 16;
const LABEL_CLEARANCE = 8;
const SAMPLE_STEP = 10;
const JOIN_TOLERANCE = 6;
const JOIN_RADIUS = 24;

const segmentsCross = (a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }, d: { x: number; y: number }): boolean => {
  const o = (p: typeof a, q: typeof a, r: typeof a) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const o1 = o(a, b, c);
  const o2 = o(a, b, d);
  const o3 = o(c, d, a);
  const o4 = o(c, d, b);
  return o1 * o2 < -1e-6 && o3 * o4 < -1e-6;
};

/** Layout rules for the M1 wiring: line gaps, crossings, labels on lines. */
const layoutAudit = (): string[] => {
  const out: string[] = [];
  const conns: Sampled[] = [];
  let origin: DOMRect | null = null;
  document.querySelectorAll<SVGSVGElement>("svg[data-flow-conn]").forEach((svg, index) => {
    const visible = parseFloat(svg.dataset.flowVisible ?? "0");
    const alpha = parseFloat(svg.dataset.flowAlpha ?? "0") * effectiveOpacity(svg.parentElement);
    if (visible < 0.02 || alpha < 0.05) return;
    const path = svg.querySelector<SVGPathElement>("path[mask]");
    if (!path) return;
    origin = origin ?? svg.getBoundingClientRect();
    const total = path.getTotalLength() * Math.min(1, visible);
    const n = Math.max(2, Math.ceil(total / SAMPLE_STEP));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const p = path.getPointAtLength((total * i) / n);
      pts.push({ x: p.x, y: p.y });
    }
    const [sx, sy] = parsePoint(svg.getAttribute("data-flow-start"));
    const [ex, ey] = parsePoint(svg.getAttribute("data-flow-end"));
    conns.push({ id: `conn#${index}`, group: svg.dataset.flowGroup ?? "", pts, ends: [{ x: sx, y: sy }, { x: ex, y: ey }] });
  });
  for (let i = 0; i < conns.length; i++) {
    for (let j = i + 1; j < conns.length; j++) {
      const A = conns[i];
      const B = conns[j];
      const paired = A.group !== "" && A.group === B.group;
      // Continuation: one connection ends exactly where the other starts (e.g. a lane entering a group
      // box and the lane leaving it on the same track). Points near that join are not "too close".
      const joins: Array<{ x: number; y: number }> = [];
      for (const a of A.ends) {
        for (const b of B.ends) {
          if (Math.hypot(a.x - b.x, a.y - b.y) <= JOIN_TOLERANCE) joins.push(a);
        }
      }
      const nearJoin = (p: { x: number; y: number }) => joins.some((j) => Math.hypot(p.x - j.x, p.y - j.y) <= JOIN_RADIUS);
      let min = Infinity;
      for (const p of A.pts) {
        if (nearJoin(p)) continue;
        for (const q of B.pts) {
          if (nearJoin(q)) continue;
          min = Math.min(min, Math.hypot(p.x - q.x, p.y - q.y));
        }
      }
      if (min < (paired ? MIN_PAIR_GAP : MIN_GAP)) {
        out.push(`gap ${A.id}[${A.group}]/${B.id}[${B.group}]${paired ? " (pair)" : ""} ${min.toFixed(1)}px`);
      }
      let crossed = false;
      for (let a = 0; a < A.pts.length - 1 && !crossed; a++) {
        for (let b = 0; b < B.pts.length - 1; b++) {
          if (segmentsCross(A.pts[a], A.pts[a + 1], B.pts[b], B.pts[b + 1])) {
            crossed = true;
            out.push(`cross ${A.id}/${B.id} near (${A.pts[a].x.toFixed(0)},${A.pts[a].y.toFixed(0)})`);
            break;
          }
        }
      }
    }
  }
  if (origin) {
    const o = origin as DOMRect;
    const labels: Array<{ name: string; r: DOMRect; opacity: number }> = [];
    document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
      if (el.style.getPropertyValue("--flow-label").trim() === "1") {
        labels.push({ name: (el.textContent || "label").trim().slice(0, 18), r: el.getBoundingClientRect(), opacity: effectiveOpacity(el) });
      }
    });
    document.querySelectorAll<SVGGElement>("svg g[data-flow-clabel]").forEach((g) => {
      labels.push({ name: `line-label ${(g.textContent || "").slice(0, 12)}`, r: g.getBoundingClientRect(), opacity: effectiveOpacity(g) });
    });
    for (const L of labels) {
      if (L.opacity < 0.05) continue;
      // Label text sits inside a wider box: measure the visible text/badge only.
      const l = L.r.left - o.left - LABEL_CLEARANCE;
      const r = L.r.right - o.left + LABEL_CLEARANCE;
      const t = L.r.top - o.top - LABEL_CLEARANCE;
      const b = L.r.bottom - o.top + LABEL_CLEARANCE;
      for (const c of conns) {
        const hit = c.pts.find((p) => p.x > l && p.x < r && p.y > t && p.y < b);
        if (hit) {
          out.push(`label "${L.name}" within 8px of ${c.id} at (${hit.x.toFixed(0)},${hit.y.toFixed(0)})`);
          break;
        }
      }
    }
  }
  return out;
};

const audit = (): { v: string[]; n: string } => {
  const clientNodes = collectNodes();
  const violations: string[] = [];
  document.querySelectorAll<SVGSVGElement>("svg[data-flow-conn]").forEach((svg, index) => {
    // Compare in the connection's own coordinate system (the page may be offset before capture).
    const origin = svg.getBoundingClientRect();
    const nodes = clientNodes.map((n) => ({
      ...n,
      l: n.l - origin.left,
      r: n.r - origin.left,
      t: n.t - origin.top,
      b: n.b - origin.top,
    }));
    const visible = parseFloat(svg.dataset.flowVisible ?? "0");
    // Ancestor opacity (e.g. a whole layer cross-fading): nodes in the same layer fade together with it.
    const layerOpacity = effectiveOpacity(svg.parentElement);
    const alpha = parseFloat(svg.dataset.flowAlpha ?? "0") * layerOpacity;
    if (visible < 0.02 || alpha < 0.05) return;
    const id = `conn#${index}`;
    const ends: Array<[string, [number, number]]> = [["start", parsePoint(svg.getAttribute("data-flow-start"))]];
    if (visible >= 0.995) ends.push(["end", parsePoint(svg.getAttribute("data-flow-end"))]);
    for (const [label, [x, y]] of ends) {
      const near = nodes.filter((n) => boundaryDistance(n, x, y) <= TOLERANCE);
      if (near.length === 0) {
        const closest = nodes.reduce<{ d: number; name: string }>(
          (acc, n) => {
            const d = boundaryDistance(n, x, y);
            return d < acc.d ? { d, name: n.name } : acc;
          },
          { d: Infinity, name: "-" }
        );
        violations.push(`detached ${id} ${label} (${x.toFixed(0)},${y.toFixed(0)}) nearest "${closest.name}" ${closest.d.toFixed(1)}px`);
      } else if (near.every((n) => n.opacity / Math.max(layerOpacity, 0.001) < MIN_NODE_OPACITY)) {
        violations.push(`hidden ${id} ${label} node "${near[0].name}" opacity ${near[0].opacity.toFixed(2)}`);
      }
    }
    const path = svg.querySelector<SVGPathElement>("path[mask]");
    if (path) {
      const total = path.getTotalLength() * Math.min(1, visible);
      const reported = new Set<string>();
      for (let i = 0; i <= SAMPLES; i++) {
        const p = path.getPointAtLength((total * i) / SAMPLES);
        for (const n of nodes) {
          if (n.opacity < OPAQUE_NODE_OPACITY) continue;
          if (p.x > n.l + INSET && p.x < n.r - INSET && p.y > n.t + INSET && p.y < n.b - INSET && !reported.has(n.name)) {
            reported.add(n.name);
            violations.push(`overnode ${id} through "${n.name}" at (${p.x.toFixed(0)},${p.y.toFixed(0)})`);
          }
        }
      }
    }
  });
  return { v: violations, n: clientNodes.map((n) => `${n.name}@${n.l.toFixed(0)},${n.t.toFixed(0)}-${n.r.toFixed(0)},${n.b.toFixed(0)}o${n.opacity.toFixed(2)}`).join(" ") };
};

export const ConnectionAudit: React.FC<{ layout?: boolean }> = ({ layout = false }) => {
  const frame = useCurrentFrame();
  const [handle] = React.useState(() => delayRender("connection audit"));
  const lastFrame = React.useRef<number | null>(null);

  React.useLayoutEffect(() => {
    if (lastFrame.current === frame) return;
    lastFrame.current = frame;
    // Wait for fonts and one paint so the measured layout is final.
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => {
        const { v, n } = audit();
        if (layout) v.push(...layoutAudit());
        console.log(`FLOWAUDIT ${JSON.stringify({ f: frame, v, n })}`);
        continueRender(handle);
      });
    });
  }, [frame, handle, layout]);

  return null;
};
