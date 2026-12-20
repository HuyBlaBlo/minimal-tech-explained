/**
 * Word-synchronised visual frames for Scene 05 (scene-local frames, inside the Sequence).
 *
 * Source: content/001-load-balancer/timing/v3/05_tradeoffs.aligned.json
 * (each constant below is the START time, in seconds, of the named spoken word).
 * visual frame = round(start * 30) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES
 * i.e. the same rule cueVisualStart() uses for cue starts. cues.ts is not edited.
 */
import { CUE_LEAD_FRAMES, FPS, LEAD_IN_FRAMES } from "./cues";

const wordFrame = (startSeconds: number): number =>
  Math.round(startSeconds * FPS) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES;

export const WORD = {
  /** "Active checks find problems early." (05A-2): the failure is marked on "early". */
  early: wordFrame(7.56),
  /** "Passive checks learn from real errors, so some users may see a failure first." (05A-3) */
  errors: wordFrame(10.22),
  see: wordFrame(11.94),
  failure: wordFrame(12.36),
  /** "Second, the balancer itself can fail." (05B-1): the balancer turns error on "fail". */
  fail: wordFrame(15.8),
  /** "If you have only one, everything behind it becomes unreachable." (05B-2) */
  everything: wordFrame(18.06),
  behind: wordFrame(18.18),
  unreachable: wordFrame(19.06),
  /** "So production systems use redundant balancers." (05B-3 / 05B-4) */
  so: wordFrame(20.68),
  systems: wordFrame(21.32),
  balancers: wordFrame(22.76),
  /** "That adds cost and complexity." (05B-5) */
  cost: wordFrame(24.38),
  /** "A balancer also cannot fix a single-server setup." (05C-1) */
  singleServer: wordFrame(28.5),
  /** "With only one backend, there is nothing to fail over to." (05C-2) */
  backend: wordFrame(30.62),
  nothing: wordFrame(31.54),
} as const;
