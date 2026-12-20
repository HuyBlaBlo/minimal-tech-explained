/**
 * Cue timing for Episode 001 (How Does a Load Balancer Work?).
 *
 * Source: content/001-load-balancer/timing/v3/cue-table.csv (forced alignment v3).
 * - audioStartFrame / audioEndFrame count from the start of each scene's WAV file.
 * - Inside a scene <Sequence>, the audio starts at scene-local frame LEAD_IN_FRAMES,
 *   so use cueVisualStart() for scene-local visual timing.
 * - Many cues are flagged check_by_ear in the CSV; values here are NOT final until
 *   verified by ear in Remotion Studio (Workflow step 10+).
 */

export const FPS = 30;
export const LEAD_IN_FRAMES = 9;
export const TAIL_FRAMES = 9;
export const CUE_LEAD_FRAMES = 6;
export const TOTAL_FRAMES = 7579;

export type SceneId = "01" | "02" | "03" | "04" | "05" | "06";

export interface Cue {
  /** Unique within the episode, e.g. "03B-2" (sub-beat + cue order). */
  id: string;
  /** Narration cue text as written in the CSV (may be abbreviated). */
  text: string;
  /** Frame in the WAV file where the cue starts. */
  audioStartFrame: number;
  /** Frame in the WAV file where the cue ends. */
  audioEndFrame: number;
}

export interface SceneTiming {
  id: SceneId;
  audioFile: string;
  /** ceil(duration * 30) of the WAV file. */
  audioFrames: number;
  /** audioFrames + LEAD_IN_FRAMES + TAIL_FRAMES: the <Sequence> length. */
  sequenceFrames: number;
  /** Global frame where this scene's Sequence starts. */
  globalStart: number;
  cues: readonly Cue[];
}

const SCENE_01_CUES: readonly Cue[] = [
    {
      id: "01-1",
      text: "an online shop on launch day",
      audioStartFrame: 12,
      audioEndFrame: 77,
    },
    {
      id: "01-2",
      text: "A viral post sends many visitors",
      audioStartFrame: 102,
      audioEndFrame: 166,
    },
    {
      id: "01-3",
      text: "One server handles every request",
      audioStartFrame: 232,
      audioEndFrame: 301,
    },
    {
      id: "01-4",
      text: "It slows down",
      audioStartFrame: 325,
      audioEndFrame: 351,
    },
    {
      id: "01-5",
      text: "Then it crashes… offline",
      audioStartFrame: 362,
      audioEndFrame: 481,
    },
    {
      id: "01-6",
      text: "How do websites avoid this?",
      audioStartFrame: 514,
      audioEndFrame: 563,
    },
    {
      id: "01-7",
      text: "put a load balancer in front of their servers",
      audioStartFrame: 611,
      audioEndFrame: 730,
    },
];

const SCENE_02_CUES: readonly Cue[] = [
    {
      id: "02-1",
      text: "Why does one server fail?",
      audioStartFrame: 8,
      audioEndFrame: 44,
    },
    {
      id: "02-2",
      text: "limited CPU, memory, and connections",
      audioStartFrame: 98,
      audioEndFrame: 205,
    },
    {
      id: "02-3",
      text: "if it breaks, nothing else can answer",
      audioStartFrame: 237,
      audioEndFrame: 325,
    },
    {
      id: "02-4",
      text: "single point of failure",
      audioStartFrame: 379,
      audioEndFrame: 427,
    },
    {
      id: "02-5",
      text: "So we add more servers",
      audioStartFrame: 448,
      audioEndFrame: 510,
    },
    {
      id: "02-6",
      text: "help only if something spreads the requests",
      audioStartFrame: 571,
      audioEndFrame: 682,
    },
    {
      id: "02-7",
      text: "the job of a load balancer",
      audioStartFrame: 752,
      audioEndFrame: 828,
    },
];

const SCENE_03_CUES: readonly Cue[] = [
    {
      id: "03A-1",
      text: "software or hardware that sits in front of several servers",
      audioStartFrame: 45,
      audioEndFrame: 182,
    },
    {
      id: "03A-2",
      text: "decides which server handles each request",
      audioStartFrame: 194,
      audioEndFrame: 276,
    },
    {
      id: "03A-3",
      text: "called the backend pool",
      audioStartFrame: 349,
      audioEndFrame: 390,
    },
    {
      id: "03A-4",
      text: "App-1, App-2, and App-3",
      audioStartFrame: 517,
      audioEndFrame: 586,
    },
    {
      id: "03A-5",
      text: "the shop's address points to the load balancer",
      audioStartFrame: 626,
      audioEndFrame: 719,
    },
    {
      id: "03A-6",
      text: "Customers talk to the balancer. The balancer talks to the servers.",
      audioStartFrame: 798,
      audioEndFrame: 965,
    },
    {
      id: "03B-1",
      text: "uses an algorithm. That just means a rule.",
      audioStartFrame: 1050,
      audioEndFrame: 1143,
    },
    {
      id: "03B-2",
      text: "round robin: server one, two, three, and then again",
      audioStartFrame: 1202,
      audioEndFrame: 1352,
    },
    {
      id: "03B-3",
      text: "Other rules exist.",
      audioStartFrame: 1366,
      audioEndFrame: 1391,
    },
    {
      id: "03B-4",
      text: "picks the server with the fewest active connections",
      audioStartFrame: 1479,
      audioEndFrame: 1577,
    },
    {
      id: "03C-1",
      text: "must also know which servers are working",
      audioStartFrame: 1642,
      audioEndFrame: 1726,
    },
    {
      id: "03C-2",
      text: "So it runs health checks.",
      audioStartFrame: 1744,
      audioEndFrame: 1784,
    },
    {
      id: "03C-3",
      text: "An active health check is a test request… sent on a timer",
      audioStartFrame: 1798,
      audioEndFrame: 2003,
    },
    {
      id: "03C-4",
      text: "A passive health check watches real traffic",
      audioStartFrame: 2015,
      audioEndFrame: 2107,
    },
    {
      id: "03C-5",
      text: "marked as failed",
      audioStartFrame: 2209,
      audioEndFrame: 2250,
    },
    {
      id: "03C-6",
      text: "A failed server gets no new requests.",
      audioStartFrame: 2272,
      audioEndFrame: 2336,
    },
];

const SCENE_04_CUES: readonly Cue[] = [
    {
      id: "04-1",
      text: "Now let's follow one request.",
      audioStartFrame: 9,
      audioEndFrame: 58,
    },
    {
      id: "04-2",
      text: "App-2 is failing its health checks.",
      audioStartFrame: 80,
      audioEndFrame: 134,
    },
    {
      id: "04-3",
      text: "A customer opens the product page.",
      audioStartFrame: 152,
      audioEndFrame: 211,
    },
    {
      id: "04-4",
      text: "The browser sends GET slash products to the load balancer.",
      audioStartFrame: 226,
      audioEndFrame: 342,
    },
    {
      id: "04-5",
      text: "The balancer checks the pool.",
      audioStartFrame: 358,
      audioEndFrame: 406,
    },
    {
      id: "04-6",
      text: "App-1 is healthy. App-2 is unhealthy. App-3 is healthy.",
      audioStartFrame: 426,
      audioEndFrame: 571,
    },
    {
      id: "04-7",
      text: "Round robin now runs over the healthy servers only.",
      audioStartFrame: 589,
      audioEndFrame: 680,
    },
    {
      id: "04-8",
      text: "It picks App-3.",
      audioStartFrame: 697,
      audioEndFrame: 735,
    },
    {
      id: "04-9",
      text: "forwards the request to App-3, and adds headers such as X-Forwarded-For",
      audioStartFrame: 767,
      audioEndFrame: 924,
    },
    {
      id: "04-10",
      text: "App-3 sends 200 OK back to the balancer.",
      audioStartFrame: 955,
      audioEndFrame: 1038,
    },
    {
      id: "04-11",
      text: "The balancer sends 200 OK to the browser.",
      audioStartFrame: 1048,
      audioEndFrame: 1137,
    },
    {
      id: "04-12",
      text: "never knows which server replied",
      audioStartFrame: 1238,
      audioEndFrame: 1311,
    },
    {
      id: "04-13",
      text: "health checks keep running",
      audioStartFrame: 1359,
      audioEndFrame: 1400,
    },
    {
      id: "04-14",
      text: "App-2 stays out of the pool until it passes enough checks in a row.",
      audioStartFrame: 1429,
      audioEndFrame: 1554,
    },
    {
      id: "04-15",
      text: "This is the proxy model… We will keep it simple here.",
      audioStartFrame: 1572,
      audioEndFrame: 1769,
    },
];

const SCENE_05_CUES: readonly Cue[] = [
    {
      id: "05A-1",
      text: "A load balancer is powerful, but it has limits. / First, detection takes time.",
      audioStartFrame: 11,
      audioEndFrame: 181,
    },
    {
      id: "05A-2",
      text: "Active checks find problems early.",
      audioStartFrame: 196,
      audioEndFrame: 246,
    },
    {
      id: "05A-3",
      text: "Passive checks learn from real errors, so some users may see a failure first.",
      audioStartFrame: 266,
      audioEndFrame: 397,
    },
    {
      id: "05B-1",
      text: "Second, the balancer itself can fail.",
      audioStartFrame: 419,
      audioEndFrame: 490,
    },
    {
      id: "05B-2",
      text: "If you have only one, everything behind it becomes unreachable.",
      audioStartFrame: 503,
      audioEndFrame: 588,
    },
    {
      id: "05B-3",
      text: "production systems use redundant balancers",
      audioStartFrame: 623,
      audioEndFrame: 710,
    },
    {
      // PROPOSAL: the failover visual (LB-A fails, shared address moves to LB-B) is not
      // in the narration; timing is proposed, see storyboard section 3, scene 05B.
      // Window = whole sentence containing 05B-3 (620-710). Set by eye in Studio.
      id: "05B-4",
      text: "(same sentence, failover)",
      audioStartFrame: 620,
      audioEndFrame: 710,
    },
    {
      id: "05B-5",
      text: "That adds cost and complexity.",
      audioStartFrame: 721,
      audioEndFrame: 769,
    },
    {
      id: "05C-1",
      text: "A balancer also cannot fix a single-server setup.",
      audioStartFrame: 805,
      audioEndFrame: 890,
    },
    {
      id: "05C-2",
      text: "With only one backend, there is nothing to fail over to.",
      audioStartFrame: 905,
      audioEndFrame: 990,
    },
];

const SCENE_06_CUES: readonly Cue[] = [
    {
      id: "06-1",
      text: "spreads requests across several servers, and it avoids the broken ones",
      audioStartFrame: 51,
      audioEndFrame: 185,
    },
    {
      id: "06-2",
      text: "It does not make one server faster.",
      audioStartFrame: 206,
      audioEndFrame: 260,
    },
    {
      id: "06-3",
      text: "Health checks are what create availability.",
      audioStartFrame: 281,
      audioEndFrame: 333,
    },
    {
      id: "06-4",
      text: "every choice has a trade-off, even the balancer itself, which needs a backup",
      audioStartFrame: 373,
      audioEndFrame: 504,
    },
    {
      id: "06-5",
      text: "slash health endpoint, you will know why it is there",
      audioStartFrame: 559,
      audioEndFrame: 653,
    },
];

export const SCENES = {
  "01": {
    id: "01",
    audioFile: "01_hook.wav",
    audioFrames: 798,
    sequenceFrames: 816,
    globalStart: 0,
    cues: SCENE_01_CUES,
  },
  "02": {
    id: "02",
    audioFile: "02_problem.wav",
    audioFrames: 844,
    sequenceFrames: 862,
    globalStart: 816,
    cues: SCENE_02_CUES,
  },
  "03": {
    id: "03",
    audioFile: "03_explanation.wav",
    audioFrames: 2360,
    sequenceFrames: 2378,
    globalStart: 1678,
    cues: SCENE_03_CUES,
  },
  "04": {
    id: "04",
    audioFile: "04_flow.wav",
    audioFrames: 1802,
    sequenceFrames: 1820,
    globalStart: 4056,
    cues: SCENE_04_CUES,
  },
  "05": {
    id: "05",
    audioFile: "05_tradeoffs.wav",
    audioFrames: 999,
    sequenceFrames: 1017,
    globalStart: 5876,
    cues: SCENE_05_CUES,
  },
  "06": {
    id: "06",
    audioFile: "06_summary.wav",
    audioFrames: 668,
    sequenceFrames: 686,
    globalStart: 6893,
    cues: SCENE_06_CUES,
  },
} as const satisfies Record<SceneId, SceneTiming>;

export const SCENE_ORDER: readonly SceneId[] = ["01", "02", "03", "04", "05", "06"];

/**
 * Scene-local frame (inside the scene's <Sequence>) at which a cue's visual should
 * start: audio start + lead-in offset - visual lead (visual slightly precedes speech).
 */
export const cueVisualStart = (sceneId: SceneId, cueId: string): number => {
  const cue = SCENES[sceneId].cues.find((c) => c.id === cueId);
  if (!cue) {
    throw new Error(`Unknown cue "${cueId}" in scene ${sceneId}`);
  }
  return cue.audioStartFrame + LEAD_IN_FRAMES - CUE_LEAD_FRAMES;
};

// Sanity checks at import time.
(() => {
  let cursor = 0;
  for (const id of SCENE_ORDER) {
    const s = SCENES[id];
    if (s.sequenceFrames !== s.audioFrames + LEAD_IN_FRAMES + TAIL_FRAMES) {
      throw new Error(`Scene ${id}: sequenceFrames mismatch`);
    }
    if (s.globalStart !== cursor) {
      throw new Error(`Scene ${id}: globalStart ${s.globalStart} !== ${cursor}`);
    }
    for (const c of s.cues) {
      if (c.audioEndFrame < c.audioStartFrame || c.audioEndFrame > s.audioFrames) {
        throw new Error(`Scene ${id}: cue ${c.id} outside audio range`);
      }
    }
    cursor += s.sequenceFrames;
  }
  if (cursor !== TOTAL_FRAMES) {
    throw new Error(`Episode 001 scene frames add up to ${cursor}, expected ${TOTAL_FRAMES}`);
  }
})();
