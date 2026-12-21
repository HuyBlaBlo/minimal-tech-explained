// Shared helpers for the dataflow components.
import { useCurrentFrame } from "remotion";
import {
  BASE_COLORS,
  EASING_PRESETS,
  EmphasisState,
  RoleName,
  ROLE_FOCUS,
  ROLE_INK,
  blendColors,
  withAlpha,
} from "../../theme";
import { clamp01 } from "../diagrams/flow";
import { useEmphasisInput } from "../emphasis/Emphasis";
import { EmphasisValue, resolveEmphasis } from "../emphasis/engine";
import { dimAmount, dimColor } from "../emphasis/fx";

/** Enter / exit envelope length (frames), in line with the emphasis system (attack 7, release 11). */
export const ENTER_FRAMES = 8;
export const EXIT_FRAMES = 8;

/**
 * Props every dataflow component takes: a visibility window in SCENE-LOCAL frames and the emphasis input
 * (`emphasis` = amount or value, `emphasisTarget` = id in the scene track, `state` = static emphasis state).
 */
export interface DataflowCommonProps {
  /** Frame the component starts to enter (default 0 = already visible from the first frame). */
  startFrame?: number;
  /** Frame the component starts to leave. Omit = stays. */
  endFrame?: number;
  /** 0..1 amount of `state` (default focus) or the full value from useEmphasis(). */
  emphasis?: number | EmphasisValue;
  /** Target id in the scene emphasis track. */
  emphasisTarget?: string;
  /** Static emphasis state: idle / dim / focus / done / alert. */
  state?: EmphasisState;
}

/** 0..1 visibility at a frame: eased enter after startFrame, eased exit after endFrame. */
export const presenceAt = (
  frame: number,
  startFrame = 0,
  endFrame?: number,
  enterFrames = ENTER_FRAMES,
  exitFrames = EXIT_FRAMES,
): number => {
  const enter =
    startFrame <= 0 && enterFrames <= 0
      ? 1
      : EASING_PRESETS.easeOutCubic(
          clamp01((frame - startFrame) / enterFrames),
        );
  const exit =
    endFrame === undefined
      ? 1
      : 1 -
        EASING_PRESETS.easeInOutCubic(clamp01((frame - endFrame) / exitFrames));
  return enter * exit;
};

/** Presence + resolved emphasis for one component, in one call. */
export const useDataflowLook = (
  p: DataflowCommonProps,
): { frame: number; presence: number; e: EmphasisValue } => {
  const frame = useCurrentFrame();
  const input = useEmphasisInput(p.emphasis, p.emphasisTarget);
  const e = resolveEmphasis(
    input,
    p.state ?? (typeof input === "number" ? "focus" : undefined),
  );
  return {
    frame,
    presence: presenceAt(frame, p.startFrame ?? 0, p.endFrame),
    e,
  };
};

export interface ToneLook {
  /** Icon / title / line colour. */
  ink: string;
  /** Text colour (receded less than the line so it stays at 4.5:1). */
  text: string;
  /** Outline colour. */
  line: string;
  /** Tint amount (0..1) of the role ink in the surface behind it. */
  tint: number;
  /** CSS drop-shadow() argument for the single focused element, or undefined. */
  glow: string | undefined;
}

/** Emphasis states turned into colours for one role (calibrated blends, never raw opacity). */
export const toneLook = (role: RoleName, e: EmphasisValue): ToneLook => {
  const ink = ROLE_INK[role];
  const lift = Math.min(1, 0.7 * e.strength + 0.2 * e.done * (1 - e.strength));
  let base = blendColors(ink, ROLE_FOCUS[role], lift);
  if (e.alert > 0.01) {
    base = blendColors(base, ROLE_INK.danger, Math.min(1, e.alert));
  }
  const amount = dimAmount(e);
  const g = Math.max(e.glow, e.alert);
  return {
    ink: dimColor(base, amount * 0.8),
    text: dimColor(base, amount * 0.35),
    line: dimColor(base, amount * 0.8),
    tint: 0.12 + 0.12 * e.strength + 0.04 * e.done,
    glow:
      g > 0.01
        ? `drop-shadow(0 0 ${Math.round(14 * g)}px ${withAlpha(e.alert > 0.01 ? ROLE_INK.danger : base, 0.7 * g)})`
        : undefined,
  };
};

/** Neutral text colour that recedes with the spotlight dim (never below 4.5:1 on the surface). */
export const bodyText = (e: EmphasisValue): string =>
  dimColor(BASE_COLORS.text, dimAmount(e) * 0.35);
export const mutedText = (e: EmphasisValue): string =>
  dimColor(BASE_COLORS.muted, dimAmount(e) * 0.35);

/** Approximate width of a monospace run at a font size (JetBrains Mono advance = 0.6 em). */
export const monoWidth = (text: string, fontSize: number): number =>
  Math.ceil(text.length * fontSize * 0.6);
