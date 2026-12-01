import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import {
  BASE_COLORS,
  BORDER_WIDTH,
  LAYOUT,
  SPACING,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  RADIUS,
  SPRING_PRESETS,
} from "../theme";
import { Badge, BadgeState, Label, SceneTitle } from "../components";
import { Connection } from "../components/diagrams/Connection";
import { ComparisonSide, ComparisonTradeoff } from "./types";
import {
  resolveDiagramConnections,
  renderDiagramNode,
} from "./diagramUtils";
import { SceneSideNote } from "./SceneSideNote";

/**
 * Coordinate space available to each side's mini diagram (node x/y are relative to it).
 * Width follows the two-column layout inside the safe zone; keep every node's
 * `x + width` within it. A diagram node renders roughly 130px tall.
 */
export const COMPARISON_DIAGRAM_STAGE = {
  width:
    (LAYOUT.contentWidth - SPACING.lg) / 2 - SPACING.lg * 2 - BORDER_WIDTH.default * 2,
  height: 300,
} as const;

export interface ComparisonSceneProps {
  sectionTag?: string;
  sectionTagState?: BadgeState;
  title: string;
  subtitle?: string;
  left: ComparisonSide;
  right: ComparisonSide;
  revealRightStartFrame?: number;
  /** Height of each side's diagram stage in px. */
  diagramHeight?: number;
  sideNote?: string;
  footerNote?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}

const tradeoffColor = (state: ComparisonTradeoff["state"]): string => {
  switch (state) {
    case "error":
      return BASE_COLORS.error;
    case "warning":
      return BASE_COLORS.warning;
    case "success":
      return BASE_COLORS.success;
    default:
      return BASE_COLORS.text;
  }
};

export const ComparisonScene: React.FC<ComparisonSceneProps> = ({
  sectionTag = "ARCHITECTURAL COMPARISON",
  sectionTagState = "secondary",
  title,
  subtitle,
  left,
  right,
  revealRightStartFrame = 0,
  diagramHeight = COMPARISON_DIAGRAM_STAGE.height,
  sideNote,
  footerNote = "Architectural Trade-Off Analysis • Context-Dependent Decisions",
  statusLabel = "PATTERN COMPARISON",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Animation for the right side progressive reveal
  const rightProgress = spring({
    frame: Math.max(0, frame - revealRightStartFrame),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const rightOpacity = revealRightStartFrame > 0 ? interpolate(rightProgress, [0, 1], [0.35, 1]) : 1;
  const rightTransform = revealRightStartFrame > 0 ? `translateX(${interpolate(rightProgress, [0, 1], [20, 0])}px)` : "none";

  // Mini diagram container for a side
  const renderSideDiagram = (side: ComparisonSide) => {
    if (side.visualContent) {
      return side.visualContent;
    }

    if (side.nodes && side.nodes.length > 0) {
      const { resolvedConnections } = resolveDiagramConnections(
        side.nodes,
        side.connections ?? []
      );

      return (
        <div
          style={{
            position: "relative",
            width: "100%",
            height: diagramHeight,
            flexShrink: 0,
            backgroundColor: `${BASE_COLORS.surfaceSubtle}80`,
            borderRadius: RADIUS.md,
            border: `1px solid ${BASE_COLORS.surfaceHover}`,
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {resolvedConnections.map((conn) => (
            <Connection
              key={conn.id}
              from={conn.resolvedFrom}
              to={conn.resolvedTo}
              type={conn.resolvedType}
              label={conn.label}
              labelOffset={conn.labelOffset}
              state={conn.state}
              color={conn.color}
              strokeWidth={conn.strokeWidth}
              dashed={conn.dashed}
              arrowhead={conn.arrowhead ?? true}
            />
          ))}

          {side.nodes.map((node) => renderDiagramNode(node))}
        </div>
      );
    }

    return null;
  };

  const renderColumn = (side: ComparisonSide, variant: "left" | "right") => {
    const isRight = variant === "right";

    return (
      <div
        style={{
          flex: 1,
          minWidth: 0,
          backgroundColor: `${BASE_COLORS.surface}90`,
          borderRadius: RADIUS.lg,
          border: `${BORDER_WIDTH.default}px solid ${isRight ? `${BASE_COLORS.primary}50` : BASE_COLORS.surfaceHover}`,
          padding: SPACING.lg,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: SPACING.sm,
          boxSizing: "border-box",
          ...(isRight
            ? {
                opacity: rightOpacity,
                transform: rightTransform,
                boxShadow: `0 0 24px ${BASE_COLORS.primary}10`,
              }
            : {}),
        }}
      >
        {/* Side Header */}
        <div>
          <div style={{ display: "flex", alignItems: "center", marginBottom: SPACING.xs }}>
            <Badge
              label={side.tag ?? (isRight ? "APPROACH B" : "APPROACH A")}
              state={side.tagState ?? (isRight ? "primary" : "secondary")}
              variant="subtle"
            />
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILIES.primary,
              fontSize: FONT_SIZES.body,
              fontWeight: FONT_WEIGHTS.bold,
              lineHeight: LINE_HEIGHTS.snug,
              color: BASE_COLORS.text,
              marginBottom: SPACING.xxs,
            }}
          >
            {side.title}
          </div>
          {side.subtitle && (
            <div
              style={{
                fontFamily: FONT_FAMILIES.primary,
                fontSize: FONT_SIZES.label,
                lineHeight: LINE_HEIGHTS.normal,
                color: BASE_COLORS.muted,
              }}
            >
              {side.subtitle}
            </div>
          )}
        </div>

        {/* Diagram Stage */}
        {renderSideDiagram(side)}

        {/* Tradeoffs Grid */}
        {side.tradeoffs && side.tradeoffs.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: SPACING.sm }}>
            {side.tradeoffs.map((metric, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: `${BASE_COLORS.surfaceSubtle}80`,
                  border: `1px solid ${BASE_COLORS.surfaceHover}`,
                  borderRadius: RADIUS.sm,
                  padding: `${SPACING.xs}px ${SPACING.sm}px`,
                }}
              >
                <Label mono size="badge" variant="muted">
                  {metric.label}
                </Label>
                <div
                  style={{
                    fontFamily: FONT_FAMILIES.primary,
                    fontSize: FONT_SIZES.label,
                    fontWeight: FONT_WEIGHTS.bold,
                    lineHeight: LINE_HEIGHTS.snug,
                    color: tradeoffColor(metric.state),
                    marginTop: SPACING.xxs,
                  }}
                >
                  {metric.value}
                </div>
                {metric.sublabel && (
                  <div
                    style={{
                      fontFamily: FONT_FAMILIES.primary,
                      fontSize: FONT_SIZES.badge,
                      lineHeight: LINE_HEIGHTS.normal,
                      color: BASE_COLORS.muted,
                      marginTop: SPACING.xxs,
                    }}
                  >
                    {metric.sublabel}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Synthesis Note */}
        {side.summary && (
          <div
            style={{
              backgroundColor: `${BASE_COLORS.surfaceSubtle}50`,
              borderLeft: `${BORDER_WIDTH.accent}px solid ${isRight ? BASE_COLORS.primary : BASE_COLORS.muted}`,
              padding: `${SPACING.xs}px ${SPACING.sm}px`,
              borderRadius: RADIUS.sm,
              fontFamily: FONT_FAMILIES.primary,
              fontSize: FONT_SIZES.label,
              lineHeight: LINE_HEIGHTS.normal,
              color: isRight ? BASE_COLORS.text : BASE_COLORS.muted,
            }}
          >
            {side.summary}
          </div>
        )}
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BASE_COLORS.background,
        padding: `${LAYOUT.safeZone.y}px ${LAYOUT.safeZone.x}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        ...style,
      }}
    >
      {/* Top Header Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: SPACING.xs }}>
          <div style={{ display: "flex", alignItems: "center", gap: SPACING.md, marginBottom: SPACING.xs }}>
            <Badge label={sectionTag} state={sectionTagState} variant="subtle" />
            <Badge label="SIDE-BY-SIDE TRADE-OFFS" state="secondary" variant="outline" />
          </div>
          <SceneTitle
            title={title}
            subtitle={subtitle}
            animated
            startFrame={0}
          />
        </div>

        {sideNote && (
          <SceneSideNote heading="EVALUATION CRITERIA">{sideNote}</SceneSideNote>
        )}
      </div>

      {/* Main Dual-Column Comparison Stage */}
      <div
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          margin: `${SPACING.md}px 0`,
          display: "flex",
          gap: SPACING.lg,
          boxSizing: "border-box",
        }}
      >
        {renderColumn(left, "left")}

        {/* Center Glowing VS Pill */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 44,
            height: 44,
            borderRadius: RADIUS.full,
            backgroundColor: BASE_COLORS.surface,
            border: `${BORDER_WIDTH.thick}px solid ${BASE_COLORS.primary}`,
            boxShadow: `0 0 20px ${BASE_COLORS.primary}40`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_FAMILIES.code,
            fontSize: FONT_SIZES.badge,
            fontWeight: FONT_WEIGHTS.bold,
            color: BASE_COLORS.primary,
            zIndex: 15,
          }}
        >
          VS
        </div>

        {renderColumn(right, "right")}
      </div>

      {/* Bottom Footer Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1px solid ${BASE_COLORS.surfaceHover}`,
          paddingTop: SPACING.md,
          width: "100%",
        }}
      >
        <Label mono size="badge" variant="muted">
          {footerNote}
        </Label>
        <Label mono size="badge" variant="secondary">
          {statusLabel}
        </Label>
      </div>
    </AbsoluteFill>
  );
};
