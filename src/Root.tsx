import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ComponentShowcase } from "./compositions/ComponentShowcase";
import { SceneShowcase } from "./compositions/SceneShowcase";
import { TechnicalSceneShowcase } from "./compositions/TechnicalSceneShowcase";
import { AdvancedSceneShowcase } from "./compositions/AdvancedSceneShowcase";
import { LAYOUT } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Preserved sandbox composition */}
      <MyComposition />

      {/* Reusable Component Preview Composition (Phase 3A, 3B, 3C & 3D) */}
      <Composition
        id="ComponentShowcase"
        component={ComponentShowcase}
        durationInFrames={600}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Narrative Scene Templates Showcase (Phase 4A) */}
      <Composition
        id="SceneShowcase"
        component={SceneShowcase}
        durationInFrames={600}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Technical Diagram & Request Flow Showcase (Phase 4B.1) */}
      <Composition
        id="TechnicalSceneShowcase"
        component={TechnicalSceneShowcase}
        durationInFrames={600}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Advanced Technical Scenes Showcase (Phase 4B.2) */}
      <Composition
        id="AdvancedSceneShowcase"
        component={AdvancedSceneShowcase}
        durationInFrames={900}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />
    </>
  );
};
