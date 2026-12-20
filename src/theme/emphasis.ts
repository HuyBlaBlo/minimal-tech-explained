/**
 * Emphasis tokens: how things "light up" when the narration stresses them.
 * Frame numbers assume 30 FPS. See docs/EMPHASIS_GUIDE.md and docs/ANIMATION_GUIDE.md.
 */
import { SpringConfig } from "remotion";

/** idle = resting, dim = receded (spotlight), focus = being spoken about, done = already spoken about, alert = error pulse. */
export type EmphasisState = "idle" | "dim" | "focus" | "done" | "alert";

export const EMPHASIS = {
  /** Envelope: frames from the start of the spoken word to full strength. */
  attackFrames: 7,
  /** Envelope: frames from the end of the spoken word back to rest (or to "done"). */
  releaseFrames: 11,
  /** One-shot "ping" ring: duration in frames and how far it travels outward (px). */
  pingFrames: 20,
  pingTravel: 26,
  /** Scale pulse on the node content: 1.0 -> peak -> hold. */
  pulsePeak: 1.06,
  pulseHold: 1.03,
  /** Spotlight: opacity the other targets recede to. */
  dimLevel: 0.45,
  /** Calibrated dim for nodes: blend of the node colours toward the surface colour (not raw opacity). */
  dimBlend: 0.55,
  /** Fill brightening (blend toward white) at full focus / when done. */
  focusLift: 0.26,
  doneLift: 0.1,
  /** Inner ring (inside the node boundary, so it never covers a line). */
  ringWidth: 4,
  doneRingWidth: 3,
  ringInset: 7,
  doneRingOpacity: 0.6,
  /** Soft glow around the ONE focused element (px blur / spread). */
  glowBlur: 30,
  glowSpread: 4,
  glowAlpha: 0.55,
  /** Alert: pulses per second of the error ring (frames per cycle). */
  alertPeriodFrames: 16,
  /** Label change animation (AnimatedLabel). */
  labelOutFrames: 8,
  labelInFrames: 10,
  labelSlidePx: 18,
  /** The flash plate holds fully for labelFlashHold frames, then fades over labelFlashFrames. */
  labelFlashHold: 9,
  labelFlashFrames: 16,
} as const;

/** Spring that drives the quick 0 -> 1.06 part of the pulse (settles in about the attack time). */
export const PULSE_UP_SPRING: SpringConfig = {
  damping: 16,
  mass: 0.5,
  stiffness: 320,
  overshootClamping: false,
};
/** Spring that eases the pulse back from 1.06 to 1.03. */
export const PULSE_SETTLE_SPRING: SpringConfig = {
  damping: 22,
  mass: 0.9,
  stiffness: 140,
  overshootClamping: true,
};
