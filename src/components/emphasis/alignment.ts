/**
 * Build emphasis windows from word-level times (content/<episode>/timing/v3/<scene>.aligned.json).
 *
 *   visual frame = round(seconds * FPS) + LEAD_IN - CUE_LEAD
 *
 * The constants come from the episode's cues.ts (LEAD_IN_FRAMES, CUE_LEAD_FRAMES), so the same rule
 * as cueVisualStart() applies. Frames are SCENE-LOCAL (inside the scene <Sequence>).
 */
import { EmphasisWindow } from "./engine";

export interface AlignedWord {
  word: string;
  start: number;
  end: number;
  probability?: number;
}

export interface WordClockConfig {
  fps: number;
  /** Frames the voice-over is delayed inside the scene Sequence (cues.ts LEAD_IN_FRAMES). */
  leadIn: number;
  /** Frames the visual cue leads the spoken word (cues.ts CUE_LEAD_FRAMES). */
  cueLead: number;
}

/** Lower-case and strip punctuation, keeping letters, digits and hyphens ("App-1," -> "app-1"). */
export const normalizeWord = (word: string): string =>
  word.toLowerCase().replace(/[^a-z0-9-]/g, "");

export interface WordQuery {
  /** The spoken word to look for (compared normalised). Several words match a phrase in sequence. */
  word: string;
  /** 1-based occurrence among matches (default 1). */
  nth?: number;
  /** Only search words starting at or after this time in seconds (useful for repeated words). */
  after?: number;
}

export interface WordSpan {
  startSeconds: number;
  endSeconds: number;
  /** Visual frame of the word start (cue lead applied). */
  startFrame: number;
  /** Visual frame of the word end (lead-in applied, no cue lead: the word is over when it is over). */
  endFrame: number;
}

export interface WordClock {
  frame: (seconds: number) => number;
  /** Find a word or phrase; throws when it is missing so a typo never silently disappears. */
  find: (query: WordQuery | string) => WordSpan;
  /** One focus window on a spoken word or phrase. */
  focus: (
    target: string,
    query: WordQuery | string,
    extra?: Partial<EmphasisWindow>,
  ) => EmphasisWindow;
  /** Sequential list: one window per query, each exactly on its word. */
  list: (
    items: ReadonlyArray<{ target: string; query: WordQuery | string }>,
    extra?: Partial<EmphasisWindow>,
  ) => EmphasisWindow[];
}

export const createWordClock = (
  words: readonly AlignedWord[],
  cfg: WordClockConfig,
): WordClock => {
  const frame = (seconds: number): number =>
    Math.round(seconds * cfg.fps) + cfg.leadIn - cfg.cueLead;
  const endFrame = (seconds: number): number =>
    Math.round(seconds * cfg.fps) + cfg.leadIn;

  const find = (q: WordQuery | string): WordSpan => {
    const query: WordQuery = typeof q === "string" ? { word: q } : q;
    const parts = query.word.split(/\s+/).map(normalizeWord).filter(Boolean);
    const nth = query.nth ?? 1;
    let seen = 0;
    for (let i = 0; i + parts.length <= words.length; i++) {
      if (query.after !== undefined && words[i].start < query.after) {
        continue;
      }
      if (parts.every((p, k) => normalizeWord(words[i + k].word) === p)) {
        seen++;
        if (seen === nth) {
          const first = words[i];
          const last = words[i + parts.length - 1];
          return {
            startSeconds: first.start,
            endSeconds: last.end,
            startFrame: frame(first.start),
            endFrame: endFrame(last.end),
          };
        }
      }
    }
    throw new Error(
      `createWordClock: word "${query.word}" (occurrence ${nth}) not found in the aligned words`,
    );
  };

  const focus: WordClock["focus"] = (target, query, extra = {}) => {
    const span = find(query);
    return {
      target,
      state: "focus",
      startFrame: span.startFrame,
      endFrame: span.endFrame,
      ...extra,
    };
  };

  const list: WordClock["list"] = (items, extra = {}) =>
    items.map((item) =>
      focus(item.target, item.query, { level: "secondary", glow: true, ...extra }),
    );

  return { frame, find, focus, list };
};
