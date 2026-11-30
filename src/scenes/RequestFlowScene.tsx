import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BASE_COLORS, LAYOUT, SPACING, SEMANTIC_COLORS, FONT_FAMILIES, FONT_SIZES, FONT_WEIGHTS, RADIUS } from "../theme";
import { Badge, BadgeState, Label, SceneTitle } from "../components";
import { Connection } from "../components/diagrams/Connection";
import { AnimatedArrow } from "../components/diagrams/AnimatedArrow";
import { Packet } from "../components/diagrams/Packet";
import {
  DiagramNodeDefinition,
  DiagramConnectionDefinition,
  RequestFlowEvent,
  NodeStateOverride,
} from "./types";
import {
  resolveDiagramConnections,
  renderDiagramNode,
  ResolvedDiagramConnection,
  DEFAULT_DIAGRAM_NODE_WIDTH,
  DEFAULT_DIAGRAM_NODE_HEIGHT,
} from "./diagramUtils";
import {
  getNodeAnchor,
  createConnectionPath,
} from "../components/diagrams/geometry";

export interface RequestFlowSceneProps {
  sectionTag?: string;
  sectionTagState?: BadgeState;
  title: string;
  subtitle?: string;
  nodes: DiagramNodeDefinition[];
  connections: DiagramConnectionDefinition[];
  events: RequestFlowEvent[];
  nodeStateTimeline?: NodeStateOverride[];
  sideNote?: string;
  footerNote?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}

export const RequestFlowScene: React.FC<RequestFlowSceneProps> = ({
  sectionTag = "REQUEST LIFECYCLE",
  sectionTagState = "primary",
  title,
  subtitle,
  nodes,
  connections,
  events,
  nodeStateTimeline = [],
  sideNote,
  footerNote = "End-to-End Execution Flow • Frame-Accurate Packet Transport",
  statusLabel = "PACKET FLOW SIMULATION",
  style,
}) => {
  const frame = useCurrentFrame();
  const { nodeMap, resolvedConnections } = resolveDiagramConnections(nodes, connections);

  const connectionMap = new Map<string, ResolvedDiagramConnection>();
  for (const c of resolvedConnections) {
    connectionMap.set(c.id, c);
  }

  // Determine current active nodes from nodeStateTimeline
  const activeNodes = nodes.map((node) => {
    const activeOverride = nodeStateTimeline.find(
      (override) =>
        override.nodeId === node.id &&
        frame >= override.startFrame &&
        frame < override.startFrame + override.durationInFrames
    );

    if (activeOverride) {
      return {
        ...node,
        state: activeOverride.state,
        pulse: activeOverride.pulse ?? node.pulse ?? (activeOverride.state === "active"),
      };
    }
    return node;
  });

  // Find currently active event for live HUD badge
  const activeEvent = events.find(
    (ev) => frame >= ev.startFrame && frame <= ev.startFrame + ev.durationInFrames
  );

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
            {activeEvent && (
              <Badge
                label={activeEvent.direction === "response" ? "RESPONSE IN-FLIGHT" : "REQUEST IN-FLIGHT"}
                state={
                  activeEvent.state === "error"
                    ? "error"
                    : activeEvent.state === "warning"
                    ? "warning"
                    : activeEvent.state === "success"
                    ? "success"
                    : "primary"
                }
                variant="outline"
              />
            )}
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
              FLOW SPECIFICATION
            </Label>
            <div style={{ marginTop: 4, color: BASE_COLORS.text, fontSize: 15, lineHeight: 1.4 }}>
              {sideNote}
            </div>
          </div>
        )}
      </div>

      {/* Main Request Flow Diagram Stage */}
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
        {/* Layer 1: Rendered Connections */}
        {resolvedConnections.map((conn) => {
          const start = conn.startFrame ?? 0;
          const duration = conn.durationInFrames ?? 20;

          if (conn.animated) {
            if (frame < start) {
              return null;
            }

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

        {/* Layer 2: Rendered Nodes with dynamic state updates */}
        {activeNodes.map((node) => renderDiagramNode(node))}

        {/* Layer 3: Animated Packets along exact connection paths */}
        {events.map((event) => {
          // Resolve exact path for this event
          let pathD: string | null = null;

          if (event.connectionId && connectionMap.has(event.connectionId)) {
            // Reuses the identical path string generated by the connection
            pathD = connectionMap.get(event.connectionId)!.pathD;
          } else {
            let from = event.from;
            let to = event.to;

            if (event.fromNodeId && nodeMap.has(event.fromNodeId)) {
              const fn = nodeMap.get(event.fromNodeId)!;
              from = getNodeAnchor(
                { x: fn.x, y: fn.y, width: fn.width ?? DEFAULT_DIAGRAM_NODE_WIDTH, height: fn.height ?? DEFAULT_DIAGRAM_NODE_HEIGHT },
                event.fromAnchor ?? "right"
              );
            }

            if (event.toNodeId && nodeMap.has(event.toNodeId)) {
              const tn = nodeMap.get(event.toNodeId)!;
              to = getNodeAnchor(
                { x: tn.x, y: tn.y, width: tn.width ?? DEFAULT_DIAGRAM_NODE_WIDTH, height: tn.height ?? DEFAULT_DIAGRAM_NODE_HEIGHT },
                event.toAnchor ?? "left"
              );
            }

            if (from && to) {
              pathD = createConnectionPath({ from, to, type: event.type ?? "straight" });
            }
          }

          if (!pathD) {
            return null;
          }

          // Resolve packet color from semantic states
          let resolvedColor = event.color;
          if (!resolvedColor) {
            switch (event.state) {
              case "success":
                resolvedColor = BASE_COLORS.success;
                break;
              case "error":
                resolvedColor = BASE_COLORS.error;
                break;
              case "warning":
                resolvedColor = BASE_COLORS.warning;
                break;
              case "active":
                resolvedColor = BASE_COLORS.primary;
                break;
              default:
                resolvedColor = SEMANTIC_COLORS.packet.default;
                break;
            }
          }

          return (
            <Packet
              key={event.id}
              path={pathD}
              reverse={event.direction === "response"}
              startFrame={event.startFrame}
              durationInFrames={event.durationInFrames}
              color={resolvedColor}
              size={event.size ?? 16}
              glow={event.glow ?? true}
            />
          );
        })}

        {/* Live Active Operation HUD */}
        {activeEvent?.label && (
          <div
            style={{
              position: "absolute",
              top: SPACING.md,
              left: SPACING.md,
              display: "flex",
              alignItems: "center",
              gap: 10,
              backgroundColor: `${BASE_COLORS.surface}E6`,
              border: `1px solid ${BASE_COLORS.surfaceHover}`,
              borderRadius: RADIUS.md,
              padding: `8px 16px`,
              backdropFilter: "blur(8px)",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.4)",
              zIndex: 20,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor:
                  activeEvent.state === "error"
                    ? BASE_COLORS.error
                    : activeEvent.state === "success"
                    ? BASE_COLORS.success
                    : activeEvent.state === "warning"
                    ? BASE_COLORS.warning
                    : BASE_COLORS.primary,
                boxShadow: `0 0 8px ${
                  activeEvent.state === "error"
                    ? BASE_COLORS.error
                    : activeEvent.state === "success"
                    ? BASE_COLORS.success
                    : activeEvent.state === "warning"
                    ? BASE_COLORS.warning
                    : BASE_COLORS.primary
                }`,
              }}
            />
            <span
              style={{
                fontFamily: FONT_FAMILIES.code,
                fontSize: FONT_SIZES.badge,
                fontWeight: FONT_WEIGHTS.bold,
                color: BASE_COLORS.text,
                letterSpacing: "0.04em",
              }}
            >
              {activeEvent.label}
            </span>
          </div>
        )}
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
