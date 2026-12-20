/**
 * Episode 001 master composition (workflow step 12).
 *
 * Places the six approved scenes with <Sequence> at the global starts from cues.ts. Each scene keeps
 * its OWN voice-over (Html5Audio inside the scene, starting at scene-local LEAD_IN_FRAMES), so the voice
 * is embedded exactly once: this file adds no voice audio. Scene 06 shows a frozen copy of Scene 05's
 * last frame while it assembles; that copy sits past Scene 05's audio window, so it is silent.
 *
 * Slots for later steps (all off by default, no content yet): OutroSlot (0 frames), music / SFX
 * (step 13) and subtitles (step 14).
 */
import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { BASE_COLORS } from "../../theme";
import { SCENES, SCENE_ORDER, SceneId, TOTAL_FRAMES } from "./cues";
import { Scene01Hook } from "./Scene01Hook";
import { Scene02Problem } from "./Scene02Problem";
import { Scene03Explanation } from "./Scene03Explanation";
import { Scene04RequestFlow } from "./Scene04RequestFlow";
import { Scene05TradeOffs } from "./Scene05TradeOffs";
import { Scene06Summary } from "./Scene06Summary";

const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  "01": Scene01Hook,
  "02": Scene02Problem,
  "03": Scene03Explanation,
  "04": Scene04RequestFlow,
  "05": Scene05TradeOffs,
  "06": Scene06Summary,
};
const SCENE_NAMES: Record<SceneId, string> = {
  "01": "Scene 01 Hook",
  "02": "Scene 02 Problem",
  "03": "Scene 03 Explanation",
  "04": "Scene 04 Request flow",
  "05": "Scene 05 Trade-offs",
  "06": "Scene 06 Summary",
};

/** Outro / end card: reserved after Scene 06 so it can be added without moving any scene. 0 frames for now. */
export const OUTRO_FRAMES = 0;
export const OUTRO_START = SCENES["06"].globalStart + SCENES["06"].sequenceFrames;

export const MASTER_FRAMES = TOTAL_FRAMES + OUTRO_FRAMES;

// Import-time assertion: the Sequence lengths (plus the outro slot) must add up to the composition duration,
// back to back, starting at 0.
(() => {
  let cursor = 0;
  for (const id of SCENE_ORDER) {
    if (SCENES[id].globalStart !== cursor) {
      throw new Error(`Master: scene ${id} starts at ${SCENES[id].globalStart}, expected ${cursor}`);
    }
    cursor += SCENES[id].sequenceFrames;
  }
  if (cursor !== TOTAL_FRAMES || cursor + OUTRO_FRAMES !== MASTER_FRAMES || OUTRO_START !== cursor) {
    throw new Error(`Master: Sequence lengths sum to ${cursor}, composition is ${MASTER_FRAMES} frames`);
  }
})();

/** Step 13 placeholder: music / SFX bed. Renders nothing unless `music` is passed. */
export interface MusicTrackProps {
  /** staticFile path, e.g. "episodes/001-load-balancer/music/bed". */
  src: string;
  volume?: number;
}
/** Step 14 placeholder: subtitles. Renders nothing yet. */
export interface SubtitlesProps {
  enabled: boolean;
  /** Reserved for the caption file path (step 14). */
  src?: string;
}

export interface Episode001MasterProps extends Record<string, unknown> {
  /** Step 13 (off by default). */
  music?: MusicTrackProps | null;
  /** Step 14 (off by default). */
  subtitles?: SubtitlesProps | null;
}

const MusicSlot: React.FC<{ music?: MusicTrackProps | null }> = ({ music }) =>
  music ? <Html5Audio src={staticFile(music.src)} volume={music.volume ?? 0.15} loop /> : null;

const SubtitlesSlot: React.FC<{ subtitles?: SubtitlesProps | null }> = ({ subtitles }) => {
  void subtitles; // step 14: render captions here
  return null;
};

/** Reserved end card (step: later). Not mounted while OUTRO_FRAMES is 0. */
export const OutroSlot: React.FC = () => <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }} />;

export const Episode001Master: React.FC<Episode001MasterProps> = ({ music = null, subtitles = null }) => (
  <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
    {SCENE_ORDER.map((id) => {
      const Scene = SCENE_COMPONENTS[id];
      return (
        <Sequence key={id} from={SCENES[id].globalStart} durationInFrames={SCENES[id].sequenceFrames} name={SCENE_NAMES[id]}>
          <Scene />
        </Sequence>
      );
    })}
    {OUTRO_FRAMES > 0 && (
      <Sequence from={OUTRO_START} durationInFrames={OUTRO_FRAMES} name="OutroSlot">
        <OutroSlot />
      </Sequence>
    )}
    <MusicSlot music={music} />
    <SubtitlesSlot subtitles={subtitles} />
  </AbsoluteFill>
);
