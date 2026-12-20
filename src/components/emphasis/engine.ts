/**
 * Emphasis engine: pure, deterministic functions that turn an EMPHASIS TRACK (what the narration
 * stresses, and when) into a per-frame value for one target.
 *
 * A track is a list of windows { target, state, startFrame, endFrame } in SCENE-LOCAL frames.
 * Envelope per window: attack (EMPHASIS.attackFrames) -> hold while spoken -> release
 * (EMPHASIS.releaseFrames) -> settle in "done" (or back to "idle").
 */
import { spring, interpolate } from "remotion";
import {
  EASING_PRESETS,
  EMPHASIS,
  EmphasisState,
  PULSE_SETTLE_SPRING,
  PULSE_UP_SPRING,
} from "../../theme";

export type EmphasisWindowState = "focus" | "alert";

export interface EmphasisWindow {
  /** Id of the thing being stressed, e.g. "app-1", "lb", "health-checks". */
  target: string;
  /** focus = the thing being spoken about, alert = error pulse (red). */
  state: EmphasisWindowState;
  /** First frame of the spoken word (scene-local). */
  startFrame: number;
  /** Frame the word ends (scene-local). The envelope releases after this. */
  endFrame: number;
  /**
   * primary = the one main thing right now (at most one primary window at a time per scene; it
   * also gets the glow). secondary = list members and supporting emphasis. Default "primary".
   */
  level?: "primary" | "secondary";
  /**
   * Soft glow while focused. Default: only primary windows glow. List items set it so the item being
   * read glows (lists run one item at a time, so there is still a single glowing element).
   */
  glow?: boolean;
  /** What the target becomes after release. Default "done". */
  after?: "done" | "idle";
  /** Dim every other tracked target while this window is active. Default: the provider setting. */
  spotlight?: boolean;
}

export type EmphasisTrack = readonly EmphasisWindow[];

/** What a component receives for one target at one frame. All amounts are 0..1. */
export interface EmphasisValue {
  /** Focus / alert strength: the attack-hold-release envelope. */
  strength: number;
  /** Discrete label for the current look (components blend with the amounts below). */
  state: EmphasisState;
  /** Scale of the node CONTENT (1 -> 1.06 -> 1.03, then back to 1). */
  scale: number;
  /** One-shot ping ring progress: 0 = none, otherwise (0..1]. */
  ping: number;
  /** Amount the target recedes to the dim level (spotlight). */
  dim: number;
  /** Amount of the "done" look (already spoken about). */
  done: number;
  /** Amount of the alert (error) look; 0 for focus. */
  alert: number;
  /** Strength of the soft glow (primary windows only). */
  glow: number;
}

export const IDLE_EMPHASIS: EmphasisValue = {
  strength: 0,
  state: "idle",
  scale: 1,
  ping: 0,
  dim: 0,
  done: 0,
  alert: 0,
  glow: 0,
};

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Envelope of one window at a frame: attack, hold, release. */
export const windowEnvelope = (w: EmphasisWindow, frame: number): number => {
  const { attackFrames, releaseFrames } = EMPHASIS;
  const holdEnd = Math.max(w.endFrame, w.startFrame + attackFrames);
  if (frame < w.startFrame) {
    return 0;
  }
  if (frame < w.startFrame + attackFrames) {
    return EASING_PRESETS.easeOutCubic(
      clamp01((frame - w.startFrame) / attackFrames),
    );
  }
  if (frame < holdEnd) {
    return 1;
  }
  return (
    1 -
    EASING_PRESETS.easeInOutCubic(clamp01((frame - holdEnd) / releaseFrames))
  );
};

/** Frame from which a window counts as released (for done / idle). */
const holdEndOf = (w: EmphasisWindow): number =>
  Math.max(w.endFrame, w.startFrame + EMPHASIS.attackFrames);

/** 1.0 -> pulsePeak -> pulseHold, as spring-driven factors (excluding the release fade). */
const pulseFactor = (t: number, fps: number): number => {
  if (t < 0) {
    return 0;
  }
  const rise = spring({ frame: t, fps, config: PULSE_UP_SPRING });
  const settle = spring({
    frame: t - EMPHASIS.attackFrames,
    fps,
    config: PULSE_SETTLE_SPRING,
  });
  const peak = EMPHASIS.pulsePeak - 1;
  const hold = EMPHASIS.pulseHold - 1;
  return peak * rise - (peak - hold) * settle;
};

/** Targets mentioned anywhere in the track. */
export const trackTargets = (track: EmphasisTrack): string[] =>
  Array.from(new Set(track.map((w) => w.target)));

export interface EvaluateOptions {
  fps: number;
  /** Default spotlight setting for windows that do not set `spotlight`. */
  spotlight?: boolean;
}

/** The emphasis value of one target at one frame. */
export const evaluateEmphasis = (
  track: EmphasisTrack,
  target: string,
  frame: number,
  { fps, spotlight = false }: EvaluateOptions,
): EmphasisValue => {
  let strength = 0;
  let alertStrength = 0;
  let best: EmphasisWindow | undefined;
  let done = 0;
  let dimSource = 0;
  // A target that is not in the track at all is never dimmed or marked.
  let known = false;

  for (const w of track) {
    if (w.target === target) {
      known = true;
      const env = windowEnvelope(w, frame);
      if (w.state === "alert") {
        alertStrength = Math.max(alertStrength, env);
      }
      if (
        env > strength ||
        (env === strength && env > 0 && best && w.startFrame > best.startFrame)
      ) {
        strength = env;
        best = w;
      }
      if ((w.after ?? "done") === "done" && frame >= holdEndOf(w)) {
        done = Math.max(
          done,
          clamp01((frame - holdEndOf(w)) / EMPHASIS.releaseFrames),
        );
      }
    } else if ((w.spotlight ?? spotlight) === true) {
      dimSource = Math.max(dimSource, windowEnvelope(w, frame));
    }
  }
  // Done recedes less than idle when the spotlight dims everything else.
  const dim = known ? dimSource * (1 - strength) * (1 - 0.5 * done) : 0;
  const isAlert = alertStrength > 0.001 && alertStrength >= strength - 1e-6;

  let scale = 1;
  let ping = 0;
  let glow = 0;
  if (best && strength > 0) {
    const t = frame - best.startFrame;
    const releaseGate = frame >= holdEndOf(best) ? strength : 1;
    scale = 1 + pulseFactor(t, fps) * releaseGate;
    if (t >= 0 && t < EMPHASIS.pingFrames) {
      ping = (t + 1) / EMPHASIS.pingFrames;
    }
    glow = (best.glow ?? (best.level ?? "primary") === "primary") ? strength : 0;
  }

  // Alert look: the red ring pulses a few times while the window is active.
  const alert = isAlert
    ? alertStrength *
      (0.65 +
        0.35 *
          interpolate(
            Math.cos(
              (2 * Math.PI * (frame - (best?.startFrame ?? 0))) /
                EMPHASIS.alertPeriodFrames,
            ),
            [-1, 1],
            [0, 1],
          ))
    : 0;

  let state: EmphasisState = "idle";
  if (isAlert) {
    state = "alert";
  } else if (strength > 0.001) {
    state = "focus";
  } else if (done > 0.001) {
    state = "done";
  } else if (dim > 0.001) {
    state = "dim";
  }

  return { strength, state, scale, ping, dim, done, alert, glow };
};

/**
 * Turn the flexible component input into a full value. A plain number is the amount of `state`
 * (default "focus"), which is how the showcase and one-off uses drive a component by hand.
 */
export const resolveEmphasis = (
  input: number | EmphasisValue | undefined,
  state?: EmphasisState,
): EmphasisValue => {
  if (input === undefined && state === undefined) {
    return IDLE_EMPHASIS;
  }
  if (typeof input === "object") {
    return state && state !== input.state ? resolveEmphasis(1, state) : input;
  }
  const amount = clamp01(input ?? 1);
  switch (state ?? "focus") {
    case "dim":
      return { ...IDLE_EMPHASIS, state: "dim", dim: amount };
    case "done":
      return { ...IDLE_EMPHASIS, state: "done", done: amount };
    case "alert":
      return {
        ...IDLE_EMPHASIS,
        state: "alert",
        strength: amount,
        alert: amount,
        scale: 1 + (EMPHASIS.pulseHold - 1) * amount,
        glow: amount,
      };
    case "idle":
      return IDLE_EMPHASIS;
    case "focus":
    default:
      return {
        ...IDLE_EMPHASIS,
        state: amount > 0 ? "focus" : "idle",
        strength: amount,
        scale: 1 + (EMPHASIS.pulseHold - 1) * amount,
        glow: amount,
      };
  }
};

/** Dev check for the scene rules: at most one PRIMARY window at a time. Returns human-readable problems. */
export const validateEmphasisTrack = (track: EmphasisTrack): string[] => {
  const problems: string[] = [];
  const primaries = track.filter((w) => (w.level ?? "primary") === "primary");
  for (let i = 0; i < primaries.length; i++) {
    for (let j = i + 1; j < primaries.length; j++) {
      const a = primaries[i];
      const b = primaries[j];
      if (
        a.target !== b.target &&
        a.startFrame < b.endFrame &&
        b.startFrame < a.endFrame
      ) {
        problems.push(
          `primary windows overlap: ${a.target} [${a.startFrame}-${a.endFrame}] and ${b.target} [${b.startFrame}-${b.endFrame}]`,
        );
      }
    }
  }
  for (const w of track) {
    if (w.endFrame < w.startFrame) {
      problems.push(
        `window ends before it starts: ${w.target} [${w.startFrame}-${w.endFrame}]`,
      );
    }
  }
  return problems;
};
