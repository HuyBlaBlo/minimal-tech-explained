import { Composition, Still } from "remotion";
import { MyComposition } from "./Composition";
import { ComponentShowcase } from "./compositions/ComponentShowcase";
import { SceneShowcase } from "./compositions/SceneShowcase";
import { TechnicalSceneShowcase } from "./compositions/TechnicalSceneShowcase";
import { AdvancedSceneShowcase } from "./compositions/AdvancedSceneShowcase";
import { Scene01Hook, SCENE_01_FRAMES } from "./compositions/001-load-balancer/Scene01Hook";
import { Scene02Problem, SCENE_02_FRAMES } from "./compositions/001-load-balancer/Scene02Problem";
import { Scene03Explanation, SCENE_03_FRAMES } from "./compositions/001-load-balancer/Scene03Explanation";
import { Scene04RequestFlow, SCENE_04_FRAMES } from "./compositions/001-load-balancer/Scene04RequestFlow";
import { Scene05TradeOffs, SCENE_05_FRAMES } from "./compositions/001-load-balancer/Scene05TradeOffs";
import { Scene06Summary, SCENE_06_FRAMES } from "./compositions/001-load-balancer/Scene06Summary";
import { ConnectionShowcase } from "./compositions/ConnectionShowcase";
import { Episode001Thumbnail, THUMB_HEIGHT, THUMB_WIDTH } from "./compositions/001-load-balancer/Thumbnail";
import { Episode001Master, MASTER_FRAMES } from "./compositions/001-load-balancer/Master";
import { CachingComponentsShowcase, CACHING_SHOWCASE_FRAMES } from "./compositions/CachingComponentsShowcase";
import { StyleShowcase, STYLE_SHOWCASE_FRAMES } from "./compositions/StyleShowcase";
import { ConnectionAudit } from "./components/diagrams";
import { LAYOUT } from "./theme";

/**
 * Development: with the `audit` input prop, a scene also mounts the connection audit
 * (see scripts/connection-audit.mjs). Normal renders never set it.
 */
interface AuditProps extends Record<string, unknown> {
  audit?: boolean;
  auditLayout?: boolean;
}
const withAudit = (Scene: React.ComponentType): React.FC<AuditProps> => {
  const Audited: React.FC<AuditProps> = ({ audit, auditLayout }) => (
    <>
      <Scene />
      {audit ? <ConnectionAudit layout={auditLayout} /> : null}
    </>
  );
  return Audited;
};
const AuditedScene01 = withAudit(Scene01Hook);
const AuditedScene02 = withAudit(Scene02Problem);
const AuditedScene03 = withAudit(Scene03Explanation);
const AuditedScene04 = withAudit(Scene04RequestFlow);
const AuditedScene05 = withAudit(Scene05TradeOffs);
const AuditedScene06 = withAudit(Scene06Summary);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Preserved sandbox composition */}
      <MyComposition />

      {/* Reusable Component Preview Composition (Phase 3A, 3B, 3C & 3D) */}
      <Composition
        id="ComponentShowcase"
        component={ComponentShowcase}
        durationInFrames={690}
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

      {/* Connection system demo: draw-on, follow, retract, re-route, blocked cap, ghost -> solid */}
      <Composition
        id="ConnectionShowcase"
        component={ConnectionShowcase}
        durationInFrames={330}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Graphics system reference: palette by role, component states, label change, list, line grammar */}
      <Composition
        id="StyleShowcase"
        component={StyleShowcase}
        durationInFrames={STYLE_SHOWCASE_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Caching component set: generic specimens for Episode 002 and later (no episode scene) */}
      <Composition
        id="CachingComponentsShowcase"
        component={CachingComponentsShowcase}
        defaultProps={{ audit: false, auditLayout: false }}
        durationInFrames={CACHING_SHOWCASE_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Episode 001 thumbnail (1280x720 still) */}
      <Still id="Episode001Thumbnail" component={Episode001Thumbnail} width={THUMB_WIDTH} height={THUMB_HEIGHT} />

      {/* Episode 001 master (workflow step 12): all six scenes at their global starts, voice once */}
      <Composition
        id="Episode001Master"
        component={Episode001Master}
        defaultProps={{ music: null, subtitles: null }}
        durationInFrames={MASTER_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Episode 001 (Load Balancer) - Scene 01 Hook: scene-local frames, audio included */}
      <Composition
        id="Episode001Scene01Hook"
        component={AuditedScene01}
        defaultProps={{ audit: false }}
        durationInFrames={SCENE_01_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Episode 001 - Scene 02 Problem: scene-local frames, audio included */}
      <Composition
        id="Episode001Scene02Problem"
        component={AuditedScene02}
        defaultProps={{ audit: false }}
        durationInFrames={SCENE_02_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Episode 001 - Scene 03 Explanation: scene-local frames, audio included */}
      <Composition
        id="Episode001Scene03Explanation"
        component={AuditedScene03}
        defaultProps={{ audit: false }}
        durationInFrames={SCENE_03_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Episode 001 - Scene 04 Request Flow: scene-local frames, audio included */}
      <Composition
        id="Episode001Scene04RequestFlow"
        component={AuditedScene04}
        defaultProps={{ audit: false }}
        durationInFrames={SCENE_04_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Episode 001 - Scene 05 Trade-offs: scene-local frames, audio included */}
      <Composition
        id="Episode001Scene05TradeOffs"
        component={AuditedScene05}
        defaultProps={{ audit: false }}
        durationInFrames={SCENE_05_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />

      {/* Episode 001 - Scene 06 Summary: scene-local frames, audio included */}
      <Composition
        id="Episode001Scene06Summary"
        component={AuditedScene06}
        defaultProps={{ audit: false }}
        durationInFrames={SCENE_06_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />
    </>
  );
};
