/**
 * Centralized color tokens for minimal-tech-explainer.
 *
 * Direction: neutral charcoal canvas, ONE hue per ROLE. Servers are cyan OUTLINE cards, the load balancer is
 * the only solid node (green), clients are white outlines, everything supporting (pool container,
 * tags, probes, cards) is neutral slate. Red / orange / green status colours are reserved for state and
 * always come with an icon and a label.
 *
 * Every value is validated by `node scripts/check-palette.mjs` (WCAG AA contrast + deuteranopia /
 * protanopia simulation). Re-run it after touching any value in this file.
 * Scenes and components never contain raw colours: they import tokens from here.
 */

/** Neutral surfaces and text (charcoal, not blue-black). */
export const NEUTRAL_COLORS = {
  background: "#232526",
  surface: "#2C2F31",
  /** Raised surface (cards on cards, failed-node fill). */
  surfaceHover: "#33373A",
  surfaceSubtle: "#1B1D1E",
  text: "#F2F2F2",
  /** Secondary text. */
  muted: "#B4BAC0",
  borderSubtle: "#34383B",
  borderDefault: "#3E4346",
} as const;

/** Pure white, for masks and focus tints. */
export const WHITE = "#FFFFFF";

/** Shadows (black at low alpha) so components and scenes never write rgba() themselves. */
export const SHADOWS = {
  raised: "0 8px 24px rgba(0, 0, 0, 0.4)",
  card: "0 8px 24px rgba(0, 0, 0, 0.35)",
  cardAccent: "0 8px 32px rgba(0, 0, 0, 0.4)",
  panel: "0 12px 32px rgba(0, 0, 0, 0.45)",
  popover: "0 4px 20px rgba(0, 0, 0, 0.5)",
  soft: "0 4px 16px rgba(0, 0, 0, 0.4)",
  /** CSS drop-shadow() argument for SVG. */
  dropSvg: "0 4px 10px rgba(0, 0, 0, 0.6)",
} as const;

/**
 * Role fills ("solid"). `ROLE_ON` = text/icon on the solid fill. `ROLE_INK` = the hue as text or thin
 * line on the dark canvas (>= 4.5:1 on background, surface). `ROLE_FOCUS` = the light tint a solid
 * node lifts toward when it is in emphasis focus.
 */
export const ROLE_COLORS = {
  /** Servers / Apps: OUTLINE, icon and name in cyan on a surface card (never a solid fill). */
  server: "#4CC9F0",
  /** Load balancer: solid green, dark text. The visually strongest node. */
  loadBalancer: "#22C58B",
  /** Client / Browser / Visitors: white outline, icon and name, no fill. */
  client: "#E8ECEF",
  /** Request lines (thin) and neutral request pills. */
  request: "#E8ECEF",
  /** Response lines (dashed). */
  response: "#3FD0A0",
  /** Healthy / success: outlined chip with a check icon and a label, never a solid fill. */
  success: "#3DD68C",
  /** Danger / unhealthy / offline / failing packet. */
  danger: "#F0616D",
  /** Warning: outline plus a "!" icon and a label. */
  warning: "#F5A524",
  /** Probe / secondary / pool container / label chips: slate. */
  probe: "#94A3B8",
  /** Supporting nodes (database, cache, queue, ...): same light slate as the client. */
  neutral: "#E8ECEF",
  /** Cache (fast copy of data): its own violet hue + its own icon shape (bolt in layers). Never a status colour. */
  cache: "#C285FF",
} as const;

export type RoleName = keyof typeof ROLE_COLORS;

/** Text / icon colour on top of a solid role fill. */
export const ROLE_ON = {
  server: "#0A1A3C",
  loadBalancer: "#04281F",
  client: "#151718",
  request: "#151718",
  response: "#151718",
  success: "#151718",
  danger: "#151718",
  warning: "#151718",
  probe: "#151718",
  neutral: "#151718",
  cache: "#151718",
} as const satisfies Record<RoleName, string>;

/** Role hue as text or thin line on the dark canvas. */
export const ROLE_INK = {
  server: "#4CC9F0",
  loadBalancer: "#22C58B",
  client: "#E8ECEF",
  request: "#E8ECEF",
  response: "#3FD0A0",
  success: "#3DD68C",
  danger: "#F57C86",
  warning: "#F5A524",
  probe: "#94A3B8",
  neutral: "#E8ECEF",
  cache: "#C285FF",
} as const satisfies Record<RoleName, string>;

/** Light tint a role lifts toward when stressed (focus). */
export const ROLE_FOCUS = {
  server: "#B5E8F8",
  loadBalancer: "#A8F2D3",
  client: "#FFFFFF",
  request: "#FFFFFF",
  response: "#C4F3E3",
  success: "#B4F3D2",
  danger: "#FFC2C7",
  warning: "#FFD79A",
  probe: "#D3DCE8",
  neutral: "#FFFFFF",
  cache: "#E4C9FF",
} as const satisfies Record<RoleName, string>;

/**
 * Zones (labelled region containers, see components/dataflow/Zone): a CALIBRATED tint, not raw opacity.
 * fill = background blended toward the tone ink by `fill`; border = background blended toward the ink by
 * `stroke`. Allowed tones: probe (slate), server (cyan), cache (violet), client (white). Never the
 * load-balancer green, never danger red, never warning amber.
 */
export const ZONE = {
  fill: 0.1,
  fillFocus: 0.18,
  stroke: 0.7,
  strokeFocus: 1,
  dash: "12 9",
  /** Label recede at full spotlight dim: blend toward the surface (keeps the label >= 4.5:1 on the dimmed tint). */
  labelDim: 0.08,
} as const;
export type ZoneTone = "probe" | "server" | "cache" | "client";
export const ZONE_TONES: readonly ZoneTone[] = ["probe", "server", "cache", "client"];

/** Architecture card header: blend of the surface toward the role ink at rest / when done (title ink stays >= 4.5:1). */
export const CARD_HEADER_TINT = { rest: 0.07, done: 0.1 } as const;

/**
 * Status tags for cached data. Every tag carries an icon AND a word, never colour alone:
 * hit = green outline + check, miss = slate outline + hollow circle (NOT red, NOT amber),
 * stale = amber outline + clock, expired = dimmed + cross, evicted = dimmed + exit arrow.
 */
export type StatusTagKind = "hit" | "miss" | "stale" | "expired" | "evicted";
export const STATUS_TAG_ROLE: Record<StatusTagKind, RoleName> = {
  hit: "success",
  miss: "probe",
  stale: "warning",
  expired: "probe",
  evicted: "probe",
};
/** Expired / evicted chips are dimmed: their ink is the muted text colour blended this far toward the surface. */
export const STATUS_TAG_DIM_BLEND = 0.15;

/** Pool / network container: neutral slate dashed outline (effective colour is stroke at this opacity over the canvas). */
export const POOL_STROKE = "#94A3B8";
export const POOL_STROKE_OPACITY = 0.6;

/** Load meters (CPU, memory, connections, capacity): one earthy amber hue for the whole animation. */
export const METER = { fill: "#D9A441", track: "#3E4346", limit: "#FFFFFF", label: "#B4BAC0" } as const;

/**
 * Legacy base palette (kept so existing components and scenes keep working). Keys map to roles:
 * primary = bright neutral (highlights are white, never a role colour), secondary = client slate,
 * accent = probe slate. Use ROLE_* in new code.
 */
export const BASE_COLORS = {
  background: NEUTRAL_COLORS.background,
  surface: NEUTRAL_COLORS.surface,
  surfaceHover: NEUTRAL_COLORS.surfaceHover,
  surfaceSubtle: NEUTRAL_COLORS.surfaceSubtle,
  primary: NEUTRAL_COLORS.text,
  secondary: ROLE_INK.client,
  accent: ROLE_INK.probe,
  text: NEUTRAL_COLORS.text,
  muted: NEUTRAL_COLORS.muted,
  error: ROLE_INK.danger,
  success: ROLE_INK.success,
  warning: ROLE_INK.warning,
} as const;

// 2. Semantic Architecture & Diagram Tokens
export const SEMANTIC_COLORS = {
  canvasBackground: NEUTRAL_COLORS.background,
  cardBackground: NEUTRAL_COLORS.surface,
  cardBackgroundHover: NEUTRAL_COLORS.surfaceHover,
  terminalBackground: NEUTRAL_COLORS.surfaceSubtle,

  borderSubtle: NEUTRAL_COLORS.borderSubtle,
  borderDefault: NEUTRAL_COLORS.borderDefault,
  borderFocus: ROLE_INK.neutral,
  borderError: ROLE_INK.danger,
  borderSuccess: ROLE_INK.success,

  textPrimary: NEUTRAL_COLORS.text,
  textMuted: NEUTRAL_COLORS.muted,
  textHighlight: NEUTRAL_COLORS.text,
  textCode: ROLE_INK.probe,

  clientNode: { bg: NEUTRAL_COLORS.background, border: ROLE_INK.client, accent: ROLE_COLORS.client, glow: "rgba(232, 236, 239, 0.30)" },
  serverNode: { bg: NEUTRAL_COLORS.surface, border: ROLE_INK.server, accent: ROLE_COLORS.server, glow: "rgba(76, 201, 240, 0.40)" },
  databaseNode: { bg: NEUTRAL_COLORS.background, border: ROLE_INK.neutral, accent: ROLE_COLORS.neutral, glow: "rgba(232, 236, 239, 0.25)" },
  cacheNode: { bg: NEUTRAL_COLORS.background, border: ROLE_INK.neutral, accent: ROLE_COLORS.neutral, glow: "rgba(232, 236, 239, 0.25)" },
  loadBalancerNode: { bg: ROLE_COLORS.loadBalancer, border: ROLE_COLORS.loadBalancer, accent: ROLE_COLORS.loadBalancer, glow: "rgba(34, 197, 139, 0.40)" },
  queueNode: { bg: NEUTRAL_COLORS.background, border: ROLE_INK.neutral, accent: ROLE_COLORS.neutral, glow: "rgba(232, 236, 239, 0.25)" },
  apiNode: { bg: NEUTRAL_COLORS.background, border: ROLE_INK.neutral, accent: ROLE_COLORS.neutral, glow: "rgba(232, 236, 239, 0.25)" },
  cloudNode: { bg: NEUTRAL_COLORS.background, border: ROLE_INK.neutral, accent: ROLE_COLORS.neutral, glow: "rgba(232, 236, 239, 0.25)" },

  connectionLine: {
    default: ROLE_COLORS.request,
    active: ROLE_INK.request,
    secondary: ROLE_INK.probe,
    error: ROLE_INK.danger,
  },

  // Packets are neutral pills; they turn danger-red only while failing or blocked.
  packet: {
    default: ROLE_COLORS.request,
    secondary: ROLE_COLORS.probe,
    accent: ROLE_COLORS.probe,
    error: ROLE_COLORS.danger,
    success: ROLE_COLORS.response,
  },

  status: {
    healthy: ROLE_INK.success,
    warning: ROLE_INK.warning,
    error: ROLE_INK.danger,
    idle: NEUTRAL_COLORS.muted,
  },
} as const;

/* ---------------------------------------------------------------------------------------------- */
/* Colour helpers (pure, deterministic)                                                            */
/* ---------------------------------------------------------------------------------------------- */

/** Parse "#rrggbb" or "rgb(r, g, b)" into [r, g, b]. */
export const parseRgb = (color: string): [number, number, number] => {
  const m = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m) {
    return [Number(m[1]), Number(m[2]), Number(m[3])];
  }
  const h = color.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

/** Linear blend of two colours, t in 0..1 (0 = a). Returns "rgb(r, g, b)". */
export const blendColors = (a: string, b: string, t: number): string => {
  const [ar, ag, ab] = parseRgb(a);
  const [br, bg, bb] = parseRgb(b);
  const k = Math.min(1, Math.max(0, t));
  const c = (x: number, y: number) => Math.round(x + (y - x) * k);
  return `rgb(${c(ar, br)}, ${c(ag, bg)}, ${c(ab, bb)})`;
};

/** A colour with alpha, e.g. for soft fills and glows. */
export const withAlpha = (color: string, alpha: number): string => {
  const [r, g, b] = parseRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${Math.min(1, Math.max(0, alpha))})`;
};

const channel = (v: number): number => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** WCAG contrast ratio between two colours (1..21). */
export const contrastRatio = (a: string, b: string): number => {
  const lum = (color: string): number => {
    const [r, g, bl] = parseRgb(color);
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(bl);
  };
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

/** The more readable of dark ink and white on a given fill (used when a node fill is animated between colours). */
export const readableOn = (fill: string): string =>
  contrastRatio(fill, ROLE_ON.neutral) >= contrastRatio(fill, WHITE) ? ROLE_ON.neutral : WHITE;

export type NeutralColors = typeof NEUTRAL_COLORS;
export type RoleColors = typeof ROLE_COLORS;
export type BaseColors = typeof BASE_COLORS;
export type SemanticColors = typeof SEMANTIC_COLORS;
