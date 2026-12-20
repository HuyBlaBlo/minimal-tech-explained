/**
 * Word-synchronised visual frames for Scene 06 (scene-local frames, inside the Sequence).
 *
 * Source: content/001-load-balancer/timing/v3/06_summary.aligned.json
 * (each constant below is the START time, in seconds, of the named spoken word).
 * visual frame = round(start * 30) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES
 * i.e. the same rule cueVisualStart() uses for cue starts. cues.ts is not edited.
 */
import { CUE_LEAD_FRAMES, FPS, LEAD_IN_FRAMES } from "./cues";

const wordFrame = (startSeconds: number): number =>
  Math.round(startSeconds * FPS) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES;

export const WORD = {
  /** "...a load balancer spreads requests across several servers, and it avoids the broken ones." (06-1) */
  spreads: wordFrame(1.7),
  avoids: wordFrame(4.74),
  ones: wordFrame(5.74),
  /** "Health checks are what create availability." (06-3) */
  checks: wordFrame(9.52),
  availability: wordFrame(10.46),
  /** "...even the balancer itself, which needs a backup." (06-4) */
  backup: wordFrame(16.4),
  /** "Next time you see a slash health endpoint, you will know why it is there." (06-5) */
  slash: wordFrame(18.64),
} as const;
