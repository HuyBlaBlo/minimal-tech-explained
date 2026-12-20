import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  EmphasisTrack,
  EmphasisValue,
  IDLE_EMPHASIS,
  evaluateEmphasis,
  validateEmphasisTrack,
} from "./engine";

interface EmphasisContextValue {
  track: EmphasisTrack;
  spotlight: boolean;
}

const EmphasisContext = React.createContext<EmphasisContextValue | null>(null);

export interface EmphasisProviderProps {
  /** The scene's emphasis track (frames are scene-local). */
  track: EmphasisTrack;
  /** Dim every other tracked target while a window is active (a window can override with `spotlight`). */
  spotlight?: boolean;
  children: React.ReactNode;
}

/** Provide a scene's emphasis track to every <Emphasis> / useEmphasis below it. Place it inside the scene root. */
export const EmphasisProvider: React.FC<EmphasisProviderProps> = ({
  track,
  spotlight = false,
  children,
}) => {
  const value = React.useMemo(() => ({ track, spotlight }), [track, spotlight]);
  React.useEffect(() => {
    for (const problem of validateEmphasisTrack(track)) {
      console.warn(`[emphasis] ${problem}`);
    }
  }, [track]);
  return (
    <EmphasisContext.Provider value={value}>
      {children}
    </EmphasisContext.Provider>
  );
};

/** True when an emphasis track is provided (lets a scene opt in label animations, etc.). */
export const useHasEmphasisTrack = (): boolean =>
  React.useContext(EmphasisContext) !== null;

/**
 * Emphasis value (0..1 strength, state, pulse, ping, dim, done) of one target for the current frame.
 * Without a provider, or for an unknown target, this is the idle value and nothing changes.
 */
export const useEmphasis = (target: string | undefined): EmphasisValue => {
  const ctx = React.useContext(EmphasisContext);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!ctx || target === undefined) {
    return IDLE_EMPHASIS;
  }
  return evaluateEmphasis(ctx.track, target, frame, {
    fps,
    spotlight: ctx.spotlight,
  });
};

export interface EmphasisProps {
  target: string;
  children: (emphasis: EmphasisValue) => React.ReactNode;
}

/**
 * Render-prop wrapper: `<Emphasis target="app-1">{(e) => <ServerNode emphasis={e} />}</Emphasis>`.
 * Scenes never compute colours: the component turns the value into its look.
 */
export const Emphasis: React.FC<EmphasisProps> = ({ target, children }) => (
  <>{children(useEmphasis(target))}</>
);

/**
 * Resolve a component's emphasis input: an explicit `emphasis` prop wins; otherwise `emphasisTarget`
 * reads the scene's track (idle when there is no provider). Scenes pass only an id, never colours.
 */
export const useEmphasisInput = (emphasis: number | EmphasisValue | undefined, emphasisTarget: string | undefined): number | EmphasisValue | undefined => {
  const fromTrack = useEmphasis(emphasisTarget);
  if (emphasis !== undefined) {
    return emphasis;
  }
  return emphasisTarget === undefined ? undefined : fromTrack;
};
