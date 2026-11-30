import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BASE_COLORS, LAYOUT, SPACING } from "../theme";
import { Badge, BadgeState, Label, SceneTitle } from "../components";
import { Connection } from "../components/diagrams/Connection";
import { AnimatedArrow } from "../components/diagrams/AnimatedArrow";
import {
  DiagramNodeDefinition,
  DiagramConnectionDefinition,
} from "./types";
import {
  resolveDiagramConnections,
  renderDiagramNode,
} from "./diagramUtils";

export interface SystemDiagramSceneProps {
  sectionTag?: string;
  sectionTagState?: BadgeState;
  title: string;
  subtitle?: string;
  nodes: DiagramNodeDefinition[];
  connections: DiagramConnectionDefinition[];
  sideNote?: string;
  footerNote?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}

export const SystemDiagramScene: React.FC<SystemDiagramSceneProps> = ({
  sectionTag = "SYSTEM ARCHITECTURE",
  sectionTagState = "primary",
  title,
  subtitle,
  nodes,
  connections,
  sideNote,
  footerNote = "Production Topology • Frame-Accurate Architecture",
  statusLabel = "ARCHITECTURE TOPOLOGY",
  style,
}) => {
  const frame = useCurrentFrame();
  const { resolvedConnections } = resolveDiagramConnections(nodes, connections);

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
              ARCHITECTURE NOTE
            </Label>
            <div style={{ marginTop: 4, color: BASE_COLORS.text, fontSize: 15, lineHeight: 1.4 }}>
              {sideNote}
            </div>
          </div>
        )}
      </div>

      {/* Main Diagram Stage */}
      <div
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          margin: `${SPACING.md}px 0`,
          backgroundColor: `${BASE_COLORS.surfaceSubtle}90`,
          borderRadius: 16,
          border: `1px solid ${BASE_COLORS.surfaceHover}`,
          overflow: "hidden",
        }}
      >
        {/* Layer 1: Rendered Connections (Progressive or Static) */}
        {resolvedConnections.map((conn) => {
          const start = conn.startFrame ?? 0;
          const duration = conn.durationInFrames ?? 20;

          if (conn.animated) {
            // Before reveal starts
            if (frame < start) {
              return null;
            }

            // During arrow drawing animation
            if (frame < start + duration) {
              return (
                <AnimatedArrow
                  key={conn.id}
                  from={conn.resolvedFrom}
                  to={conn.resolvedTo}
                  type={conn.resolvedType}
                  startFrame={start}
                  durationInFrames={duration}
                  color={conn.color}
                  strokeWidth={conn.strokeWidth}
                  arrowhead={conn.arrowhead ?? true}
                />
              );
            }

            // Once fully revealed, show full Connection with optional label
            return (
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
            );
          }

          // Static connection with optional startFrame
          if (conn.startFrame !== undefined && frame < conn.startFrame) {
            return null;
          }

          return (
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
          );
        })}

        {/* Layer 2: Rendered Nodes */}
        {nodes.map((node) => renderDiagramNode(node))}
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
        <Label mono size="badge" variant="primary">
          {statusLabel}
        </Label>
      </div>
    </AbsoluteFill>
  );
};
