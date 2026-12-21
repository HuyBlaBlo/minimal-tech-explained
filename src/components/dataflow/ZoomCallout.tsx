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
import { NodeRect, Point } from "../diagrams/geometry";
import { clamp01 } from "../diagrams/flow";
import {
  DataflowCommonProps,
  bodyText,
  toneLook,
  useDataflowLook,
} from "./common";
import { TechIcon, TechIconName } from "./TechIcon";

export interface ZoomCalloutProps extends DataflowCommonProps {
  /** Icon tile centre (px) and edge length. */
  sourceCenter: Point;
  sourceSize?: number;
  icon: TechIconName;
  /** Muted label under the tile. */
  label?: string;
  role?: RoleName;
  /** The magnified panel box. Lines run corner to corner on the facing sides, so they never cross. */
  panel: NodeRect;
  /** Frames the lines take to draw on and the panel to open. Default 18. */
  openFrames?: number;
  /** Content of the panel (positioned from the panel's top-left). */
  children?: React.ReactNode;
}

/** Corner pairs on the facing sides of two boxes (top-top, bottom-bottom): the lines can never cross each other. */
export const calloutLines = (
  s: NodeRect,
  p: NodeRect,
): Array<[Point, Point]> => {
  const sc = { x: s.x + s.width / 2, y: s.y + s.height / 2 };
  const pc = { x: p.x + p.width / 2, y: p.y + p.height / 2 };
  const horizontal =
    Math.abs(pc.x - sc.x) / (p.width / 2 + s.width / 2) >=
    Math.abs(pc.y - sc.y) / (p.height / 2 + s.height / 2);
  if (horizontal) {
    const sx = pc.x > sc.x ? s.x + s.width : s.x;
    const px = pc.x > sc.x ? p.x : p.x + p.width;
    return [
      [
        { x: sx, y: s.y },
        { x: px, y: p.y },
      ],
      [
        { x: sx, y: s.y + s.height },
        { x: px, y: p.y + p.height },
      ],
    ];
  }
  const sy = pc.y > sc.y ? s.y + s.height : s.y;
  const py = pc.y > sc.y ? p.y : p.y + p.height;
  return [
    [
      { x: s.x, y: sy },
      { x: p.x, y: py },
    ],
    [
      { x: s.x + s.width, y: sy },
      { x: p.x + p.width, y: py },
    ],
  ];
};

/**
 * A small icon tile joined by two thin lines to a magnified panel ("zoom into the database": its icon, then
 * the table). Geometry comes from the two boxes only; the panel opens from the tile along the lines.
 */
export const ZoomCallout: React.FC<ZoomCalloutProps> = ({
  sourceCenter,
  sourceSize = 76,
  icon,
  label,
  role = "neutral",
  panel,
  openFrames = 18,
  children,
  ...common
}) => {
  const { frame, presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const look = toneLook(role, e);
  const src: NodeRect = {
    x: sourceCenter.x - sourceSize / 2,
    y: sourceCenter.y - sourceSize / 2,
    width: sourceSize,
    height: sourceSize,
  };
  const open = EASING_PRESETS.easeOutCubic(
    clamp01((frame - (common.startFrame ?? 0) - 6) / openFrames),
  );
  const lines = calloutLines(src, panel);
  const panelOpacity = clamp01((open - 0.3) / 0.7);
  return (
    <div style={{ opacity: presence }}>
      <svg
        width={1920}
        height={1080}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          overflow: "visible",
          pointerEvents: "none",
        }}
      >
        {lines.map(([a, b], i) => {
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={ROLE_INK.probe}
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray={`${len} ${len}`}
              strokeDashoffset={len * (1 - open)}
              data-callout-line=""
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: src.x,
          top: src.y,
          width: src.width,
          height: src.height,
          ["--flow-node" as string]: "1",
        }}
      >
        <div
          data-callout-source=""
          style={{
            width: src.width,
            height: src.height,
            boxSizing: "border-box",
            borderRadius: RADIUS.md,
            border: `2px solid ${look.line}`,
            backgroundColor: BASE_COLORS.surface,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            filter: look.glow,
          }}
        >
          <TechIcon name={icon} size="md" color={look.ink} />
        </div>
      </div>
      {label && (
        <div
          style={{
            position: "absolute",
            left: src.x - 40,
            width: src.width + 80,
            top: src.y + src.height + 10,
            textAlign: "center",
            fontFamily: FONT_FAMILIES.primary,
            fontSize: FONT_SIZES.label,
            fontWeight: FONT_WEIGHTS.semiBold,
            color: bodyText(e),
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
      <div
        data-callout-panel=""
        style={{
          position: "absolute",
          left: panel.x,
          top: panel.y,
          width: panel.width,
          height: panel.height,
          opacity: panelOpacity,
          transform: `scale(${0.9 + 0.1 * open})`,
          transformOrigin: `${src.x + src.width / 2 - panel.x}px ${src.y + src.height / 2 - panel.y}px`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
