import React from "react";
import {
  BASE_COLORS,
  EASING_PRESETS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  RoleName,
  ROLE_INK,
} from "../../theme";
import { ConnectionGeometry, clamp01, pointAtFraction } from "../diagrams/flow";
import {
  DataflowCommonProps,
  ENTER_FRAMES,
  EXIT_FRAMES,
  monoWidth,
  toneLook,
  useDataflowLook,
} from "./common";
import { TechIcon } from "./TechIcon";

export interface DataItemProps extends DataflowCommonProps {
  /** The SAME geometry the connection draws with (connectionGeometry / viaGeometry / branchGeometry). */
  geometry: ConnectionGeometry;
  /** Short key shown on the item, e.g. "product:42". Free text (an illustration, never a fact). */
  keyLabel: string;
  /** Frames the trip takes, starting at `startFrame`. */
  durationInFrames: number;
  /** Colour role of the item outline. Default neutral (white). */
  role?: RoleName;
  /** Leave a dashed ghost copy where the item set off (the original stays behind). Default none. */
  leaveGhost?: boolean;
  /** Path fraction where the ghost stays (default: where the item set off, `from`). */
  ghostAt?: number;
  /** Path fraction the item sets off from (default 0). Use itemClearFraction() to start clear of a node. */
  from?: number;
  /** Fade the item out over its last frames of travel (it is absorbed by the node it reaches). */
  absorb?: boolean;
  /** Fraction of the path the item travels to (default 1 = the end). */
  to?: number;
}

const ITEM_H = 44;
const PAD_X = 12;
const ICON = 24;
const FONT = FONT_SIZES.label;

export const dataItemWidth = (keyLabel: string): number =>
  PAD_X * 2 + ICON + 8 + monoWidth(keyLabel, FONT);

/** Path fraction at which an item (centre on the line) first clears the node at the start / end by 16 px. */
export const itemClearFraction = (
  geometry: ConnectionGeometry,
  keyLabel: string,
): number => clamp01((dataItemWidth(keyLabel) / 2 + 16) / geometry.length);

const Pill: React.FC<{
  keyLabel: string;
  color: string;
  textColor: string;
  dashed?: boolean;
}> = ({ keyLabel, color, textColor, dashed }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      height: ITEM_H,
      padding: `0 ${PAD_X}px`,
      boxSizing: "border-box",
      borderRadius: RADIUS.md,
      border: `2px ${dashed ? "dashed" : "solid"} ${color}`,
      backgroundColor: BASE_COLORS.surface,
      fontFamily: FONT_FAMILIES.code,
      fontSize: FONT,
      fontWeight: FONT_WEIGHTS.medium,
      color: textColor,
      whiteSpace: "nowrap",
    }}
  >
    <TechIcon name="document" size={ICON} color={color} strokePx={2} />
    {keyLabel}
  </div>
);

/**
 * A data item (document icon + key) that rides a connection. Its centre is `pointAtFraction(geometry, f)`
 * of the very geometry the line is drawn from, so it can never drift off the line. Optionally leaves a
 * dashed ghost copy where it set off ("the App keeps its copy and stores one in the cache").
 */
export const DataItem: React.FC<DataItemProps> = ({
  geometry,
  keyLabel,
  durationInFrames,
  role = "neutral",
  leaveGhost = false,
  ghostAt,
  from = 0,
  absorb = false,
  to = 1,
  ...common
}) => {
  const { frame, presence, e } = useDataflowLook({
    ...common,
    startFrame: undefined,
  });
  const start = common.startFrame ?? 0;
  const t = clamp01((frame - start) / Math.max(1, durationInFrames));
  const travel = from + (to - from) * EASING_PRESETS.easeInOutCubic(t);
  const enter = clamp01((frame - start + 1) / ENTER_FRAMES);
  const exit =
    common.endFrame === undefined
      ? 1
      : 1 - clamp01((frame - common.endFrame) / EXIT_FRAMES);
  const absorbFade = absorb ? 1 - clamp01((t - 0.85) / 0.15) : 1;
  const opacity = enter * exit * absorbFade * presence;
  if (frame < start - 1 || opacity <= 0.001) {
    return null;
  }
  const look = toneLook(role, e);
  const w = dataItemWidth(keyLabel);
  const p = pointAtFraction(geometry, travel);
  const g = pointAtFraction(geometry, ghostAt ?? from);
  const ghostOpacity = leaveGhost ? clamp01((t - 0.04) / 0.1) * exit : 0;
  return (
    <>
      {ghostOpacity > 0.01 && (
        <div
          data-data-item-ghost={keyLabel}
          style={{
            position: "absolute",
            left: g.x - w / 2,
            top: g.y - ITEM_H / 2,
            opacity: ghostOpacity * 0.85,
          }}
        >
          <Pill
            keyLabel={keyLabel}
            color={ROLE_INK.probe}
            textColor={BASE_COLORS.muted}
            dashed
          />
        </div>
      )}
      <div
        data-data-item={keyLabel}
        style={{
          position: "absolute",
          left: p.x - w / 2,
          top: p.y - ITEM_H / 2,
          opacity,
          filter: look.glow,
          transform: e.scale !== 1 ? `scale(${e.scale})` : undefined,
          zIndex: 30,
        }}
      >
        <Pill
          keyLabel={keyLabel}
          color={look.ink}
          textColor={BASE_COLORS.text}
        />
      </div>
    </>
  );
};
