import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import {
  BASE_COLORS,
  LAYOUT,
  SPACING,
  FONT_FAMILIES,
  FONT_WEIGHTS,
  RADIUS,
  SPRING_PRESETS,
} from "../theme";
import { Badge, BadgeState, Label, SceneTitle } from "../components";
import { Connection } from "../components/diagrams/Connection";
import { ComparisonSide } from "./types";
import {
  resolveDiagramConnections,
  renderDiagramNode,
} from "./diagramUtils";

export interface ComparisonSceneProps {
  sectionTag?: string;
  sectionTagState?: BadgeState;
  title: string;
  subtitle?: string;
  left: ComparisonSide;
  right: ComparisonSide;
  revealRightStartFrame?: number;
  sideNote?: string;
  footerNote?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}

export const ComparisonScene: React.FC<ComparisonSceneProps> = ({
  sectionTag = "ARCHITECTURAL COMPARISON",
  sectionTagState = "secondary",
  title,
  subtitle,
  left,
  right,
  revealRightStartFrame = 0,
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

  // Helper to render mini diagram container for a side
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
            height: 230,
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
          <div
            style={{
              maxWidth: 380,
              backgroundColor: BASE_COLORS.surface,
              border: `1px solid ${BASE_COLORS.surfaceHover}`,
              borderRadius: 12,
              padding: `${SPACING.sm}px ${SPACING.md}px`,
              textAlign: "right",
            }}
          >
            <Label mono size="badge" variant="muted">
              EVALUATION CRITERIA
            </Label>
            <div style={{ marginTop: 4, color: BASE_COLORS.text, fontSize: 15, lineHeight: 1.4 }}>
              {sideNote}
            </div>
          </div>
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
        {/* Left Option Column */}
        <div
          style={{
            flex: 1,
            backgroundColor: `${BASE_COLORS.surface}90`,
            borderRadius: RADIUS.lg,
            border: `1.5px solid ${BASE_COLORS.surfaceHover}`,
            padding: SPACING.lg,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxSizing: "border-box",
          }}
        >
          {/* Side Header */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.xs }}>
              <Badge
                label={left.tag ?? "APPROACH A"}
                state={left.tagState ?? "secondary"}
                variant="subtle"
              />
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.primary,
                fontSize: 22,
                fontWeight: FONT_WEIGHTS.bold,
                color: BASE_COLORS.text,
                marginBottom: 4,
              }}
            >
              {left.title}
            </div>
            {left.subtitle && (
              <div
                style={{
                  fontFamily: FONT_FAMILIES.primary,
                  fontSize: 14,
                  color: BASE_COLORS.muted,
                  marginBottom: SPACING.sm,
                }}
              >
                {left.subtitle}
              </div>
            )}
          </div>

          {/* Diagram Stage for Option A */}
          {renderSideDiagram(left)}

          {/* Tradeoffs Grid for Option A */}
          {left.tradeoffs && left.tradeoffs.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: SPACING.sm, marginTop: SPACING.sm }}>
              {left.tradeoffs.map((metric, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: `${BASE_COLORS.surfaceSubtle}80`,
                    border: `1px solid ${BASE_COLORS.surfaceHover}`,
                    borderRadius: RADIUS.sm,
                    padding: `${SPACING.xs + 2}px ${SPACING.sm}px`,
                  }}
                >
                  <Label mono size="badge" variant="muted">
                    {metric.label}
                  </Label>
                  <div
                    style={{
                      fontFamily: FONT_FAMILIES.primary,
                      fontSize: 16,
                      fontWeight: FONT_WEIGHTS.bold,
                      color:
                        metric.state === "error"
                          ? BASE_COLORS.error
                          : metric.state === "warning"
                          ? BASE_COLORS.warning
                          : metric.state === "success"
                          ? BASE_COLORS.success
                          : BASE_COLORS.text,
                      marginTop: 2,
                    }}
                  >
                    {metric.value}
                  </div>
                  {metric.sublabel && (
                    <div style={{ fontSize: 12, color: BASE_COLORS.muted, marginTop: 2 }}>
                      {metric.sublabel}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Synthesis Note for Option A */}
          {left.summary && (
            <div
              style={{
                backgroundColor: `${BASE_COLORS.surfaceSubtle}50`,
                borderLeft: `3px solid ${BASE_COLORS.muted}`,
                padding: `${SPACING.xs}px ${SPACING.sm}px`,
                borderRadius: RADIUS.sm,
                fontSize: 13,
                color: BASE_COLORS.muted,
                lineHeight: 1.4,
                marginTop: SPACING.sm,
              }}
            >
              {left.summary}
            </div>
          )}
        </div>

        {/* Center Glowing VS Pill */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 44,
            height: 44,
            borderRadius: "50%",
            backgroundColor: BASE_COLORS.surface,
            border: `2px solid ${BASE_COLORS.primary}`,
            boxShadow: `0 0 20px ${BASE_COLORS.primary}40`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_FAMILIES.code,
            fontSize: 14,
            fontWeight: FONT_WEIGHTS.bold,
            color: BASE_COLORS.primary,
            zIndex: 15,
          }}
        >
          VS
        </div>

        {/* Right Option Column */}
        <div
          style={{
            flex: 1,
            backgroundColor: `${BASE_COLORS.surface}90`,
            borderRadius: RADIUS.lg,
            border: `1.5px solid ${BASE_COLORS.primary}50`,
            padding: SPACING.lg,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxSizing: "border-box",
            opacity: rightOpacity,
            transform: rightTransform,
            boxShadow: `0 0 24px ${BASE_COLORS.primary}10`,
          }}
        >
          {/* Side Header */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.xs }}>
              <Badge
                label={right.tag ?? "APPROACH B"}
                state={right.tagState ?? "primary"}
                variant="subtle"
              />
            </div>
            <div
              style={{
                fontFamily: FONT_FAMILIES.primary,
                fontSize: 22,
                fontWeight: FONT_WEIGHTS.bold,
                color: BASE_COLORS.text,
                marginBottom: 4,
              }}
            >
              {right.title}
            </div>
            {right.subtitle && (
              <div
                style={{
                  fontFamily: FONT_FAMILIES.primary,
                  fontSize: 14,
                  color: BASE_COLORS.muted,
                  marginBottom: SPACING.sm,
                }}
              >
                {right.subtitle}
              </div>
            )}
          </div>

          {/* Diagram Stage for Option B */}
          {renderSideDiagram(right)}

          {/* Tradeoffs Grid for Option B */}
          {right.tradeoffs && right.tradeoffs.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: SPACING.sm, marginTop: SPACING.sm }}>
              {right.tradeoffs.map((metric, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: `${BASE_COLORS.surfaceSubtle}80`,
                    border: `1px solid ${BASE_COLORS.surfaceHover}`,
                    borderRadius: RADIUS.sm,
                    padding: `${SPACING.xs + 2}px ${SPACING.sm}px`,
                  }}
                >
                  <Label mono size="badge" variant="muted">
                    {metric.label}
                  </Label>
                  <div
                    style={{
                      fontFamily: FONT_FAMILIES.primary,
                      fontSize: 16,
                      fontWeight: FONT_WEIGHTS.bold,
                      color:
                        metric.state === "error"
                          ? BASE_COLORS.error
                          : metric.state === "warning"
                          ? BASE_COLORS.warning
                          : metric.state === "success"
                          ? BASE_COLORS.success
                          : BASE_COLORS.text,
                      marginTop: 2,
                    }}
                  >
                    {metric.value}
                  </div>
                  {metric.sublabel && (
                    <div style={{ fontSize: 12, color: BASE_COLORS.muted, marginTop: 2 }}>
                      {metric.sublabel}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Synthesis Note for Option B */}
          {right.summary && (
            <div
              style={{
                backgroundColor: `${BASE_COLORS.surfaceSubtle}50`,
                borderLeft: `3px solid ${BASE_COLORS.primary}`,
                padding: `${SPACING.xs}px ${SPACING.sm}px`,
                borderRadius: RADIUS.sm,
                fontSize: 13,
                color: BASE_COLORS.text,
                lineHeight: 1.4,
                marginTop: SPACING.sm,
              }}
            >
              {right.summary}
            </div>
          )}
        </div>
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
