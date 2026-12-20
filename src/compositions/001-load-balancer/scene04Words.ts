/**
 * Word-synchronised visual frames for Scene 04 (scene-local frames, inside the Sequence).
 *
 * Source: content/001-load-balancer/timing/v3/04_flow.aligned.json
 * (each constant below is the START time, in seconds, of the named spoken word).
 * visual frame = round(start * 30) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES
 * i.e. the same rule cueVisualStart() uses for cue starts. cues.ts is not edited.
 */
import { CUE_LEAD_FRAMES, FPS, LEAD_IN_FRAMES } from "./cues";

const wordFrame = (startSeconds: number): number =>
  Math.round(startSeconds * FPS) + LEAD_IN_FRAMES - CUE_LEAD_FRAMES;

export const WORD = {
  /** "The browser sends GET slash products to the load balancer." (04-4) */
  get: wordFrame(8.64),
  toBalancer: wordFrame(10.66),
  /** "App-1 is healthy. App-2 is unhealthy. App-3 is healthy." (04-6) */
  app1: wordFrame(14.2),
  app2: wordFrame(15.92),
  app3: wordFrame(17.3),
  /** "Round robin now runs over the healthy servers only." (04-7) */
  runs: wordFrame(20.28),
  over: wordFrame(20.62),
  healthyServers: wordFrame(21.24),
  only: wordFrame(22.1),
  /** "The balancer forwards the request to App-3, and adds headers such as X-Forwarded-For." (04-9) */
  forwards: wordFrame(25.56),
  adds: wordFrame(28.3),
  xForwardedFor: wordFrame(29.8),
  /** "App-3 sends 200 OK back to the balancer." (04-10) */
  app3Sends: wordFrame(32.08),
  backToBalancer: wordFrame(34.02),
  /** "The balancer sends 200 OK to the browser." (04-11) */
  balancerSends: wordFrame(35.3),
  toBrowser: wordFrame(37.22),
} as const;
