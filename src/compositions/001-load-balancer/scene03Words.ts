/**
 * Word-synchronised visual frames for Scene 03 (scene-local frames, inside the Sequence).
 *
 * Source: content/001-load-balancer/timing/v3/03_explanation.aligned.json
 * (each constant below is the START time, in seconds, of the named spoken word).
 * visual frame = round(start * 30) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES
 * i.e. the same rule cueVisualStart() uses for cue starts. cues.ts is not edited.
 */
import { CUE_LEAD_FRAMES, FPS, LEAD_IN_FRAMES } from "./cues";

const wordFrame = (startSeconds: number): number =>
  Math.round(startSeconds * FPS) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES;

export const WORD = {
  /** "App-1," "App-2," "and App-3." (03A-4) */
  app1: wordFrame(17.24),
  app2: wordFrame(18.08),
  app3: wordFrame(18.9),
  /** "The balancer talks to the servers." (03A-6): highlight moves on to the pool */
  balancerTalks: wordFrame(29.8),
  /** "server one, server two, server three, and then again" (03B-2) */
  one: wordFrame(41.64),
  two: wordFrame(42.54),
  three: wordFrame(43.34),
  again: wordFrame(44.58),
  /** "...picks the server with the fewest active connections" (03B-4) */
  fewest: wordFrame(50.86),
  /** "An active health check is a test request, like GET slash health, sent on a timer." (03C-3) */
  testRequest: wordFrame(62.06),
  timer: wordFrame(66.24),
  /** "A passive health check watches real traffic. If real requests fail or time out..." (03C-4) */
  real: wordFrame(69.22),
  timeOut: wordFrame(72.3),
  /** "...the server is marked as failed." (03C-5) */
  marked: wordFrame(73.62),
  /** "A failed server gets no new requests." (03C-6) */
  no: wordFrame(76.78),
  requests: wordFrame(77.28),
} as const;
