import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  BASE_COLORS,
  LAYOUT,
  SPACING,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  SEMANTIC_COLORS,
} from "../theme";
import { Badge, BadgeState, Label, SceneTitle } from "../components";
import { Connection } from "../components/diagrams/Connection";
import { Packet } from "../components/diagrams/Packet";
import { Shake } from "../components/effects";
import {
  DiagramNodeDefinition,
  DiagramConnectionDefinition,
  RequestFlowEvent,
  FailureEvent,
} from "./types";
import {
  resolveDiagramConnections,
  renderDiagramNode,
  ResolvedDiagramConnection,
} from "./diagramUtils";

export interface FailureSceneProps {
  sectionTag?: string;
  sectionTagState?: BadgeState;
  title: string;
  subtitle?: string;
  nodes: DiagramNodeDefinition[];
  connections: DiagramConnectionDefinition[];
  failureEvents: FailureEvent[];
  flowEvents?: RequestFlowEvent[];
  sideNote?: string;
  footerNote?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}

export const FailureScene: React.FC<FailureSceneProps> = ({
  sectionTag = "INCIDENT & SYSTEM FAILURE",
  sectionTagState = "error",
  title,
  subtitle,
  nodes,
  connections,
  failureEvents,
  flowEvents = [],
  sideNote,
  footerNote = "Deterministic Incident Simulation • Failure Domain Isolation",
  statusLabel = "FAILURE MODE ANALYSIS",
  style,
}) => {
  const frame = useCurrentFrame();
  const { resolvedConnections } = resolveDiagramConnections(nodes, connections);

  const connectionMap = new Map<string, ResolvedDiagramConnection>();
  for (const c of resolvedConnections) {
    connectionMap.set(c.id, c);
  }

  // Find the currently active failure or recovery event
  let activeFailureEvent: FailureEvent | undefined;
  for (let i = failureEvents.length - 1; i >= 0; i--) {
    const ev = failureEvents[i];
    if (frame >= ev.startFrame) {
      if (!ev.durationInFrames || frame < ev.startFrame + ev.durationInFrames) {
        activeFailureEvent = ev;
        break;
      }
    }
  }

  // Compute dynamic node states based on timeline failure events
  const dynamicNodes = nodes.map((node) => {
    // Find the latest active event targeting this node
    let matchedEvent: FailureEvent | undefined;
    for (let i = failureEvents.length - 1; i >= 0; i--) {
      const ev = failureEvents[i];
      if (ev.targetNodeId === node.id && frame >= ev.startFrame) {
        if (!ev.durationInFrames || frame < ev.startFrame + ev.durationInFrames) {
          matchedEvent = ev;
          break;
        }
      }
    }

    if (matchedEvent) {
      const resolvedState =
        matchedEvent.nodeState ??
        (matchedEvent.type === "failure"
          ? "error"
          : matchedEvent.type === "warning"
          ? "warning"
          : matchedEvent.type === "recovery"
          ? "success"
          : node.state);

      return {
        ...node,
        state: resolvedState,
        sublabel: matchedEvent.nodeSublabel ?? node.sublabel,
        pulse: matchedEvent.pulse ?? (resolvedState === "error" || resolvedState === "warning"),
        shake: matchedEvent.shake,
        eventStartFrame: matchedEvent.startFrame,
      };
    }

    return node;
  });

  // Compute dynamic connection states based on timeline failure events
  const dynamicConnections = resolvedConnections.map((conn) => {
    let matchedEvent: FailureEvent | undefined;
    for (let i = failureEvents.length - 1; i >= 0; i--) {
      const ev = failureEvents[i];
      if (ev.targetConnectionId === conn.id && frame >= ev.startFrame) {
        if (!ev.durationInFrames || frame < ev.startFrame + ev.durationInFrames) {
          matchedEvent = ev;
          break;
        }
      }
    }

    if (matchedEvent) {
      return {
        ...conn,
        state:
          matchedEvent.connectionState ??
          (matchedEvent.type === "failure"
            ? "error"
            : matchedEvent.type === "warning"
            ? "warning"
            : matchedEvent.type === "recovery"
            ? "success"
            : conn.state),
      };
    }

    return conn;
  });

  // Find currently active request flow event
  const activeFlow = flowEvents.find(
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
            {activeFailureEvent ? (
              <Badge
                label={
                  activeFailureEvent.type === "failure"
                    ? "OUTAGE DETECTED"
                    : activeFailureEvent.type === "warning"
                    ? "DEGRADED PERFORMANCE"
                    : activeFailureEvent.type === "recovery"
                    ? "RECOVERY ACTIVE"
                    : "CIRCUIT BREAKER"
                }
                state={
                  activeFailureEvent.type === "failure"
                    ? "error"
                    : activeFailureEvent.type === "warning"
                    ? "warning"
                    : activeFailureEvent.type === "recovery"
                    ? "success"
                    : "secondary"
                }
                variant="outline"
              />
            ) : (
              <Badge label="BASELINE HEALTHY" state="success" variant="outline" />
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
              FAILURE PROFILE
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
          border: `1px solid ${activeFailureEvent?.type === "failure" ? `${BASE_COLORS.error}60` : BASE_COLORS.surfaceHover}`,
          overflow: "hidden",
        }}
      >
        {/* Layer 1: Connections */}
        {dynamicConnections.map((conn) => (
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

        {/* Layer 2: System Nodes with deterministic Shake on failure */}
        {dynamicNodes.map((node) => {
          // If node has shake enabled during an event
          if ("shake" in node && node.shake && "eventStartFrame" in node) {
            return (
              <div
                key={node.id}
                style={{
                  position: "absolute",
                  left: node.x,
                  top: node.y,
                }}
              >
                <Shake
                  startFrame={node.eventStartFrame as number}
                  durationInFrames={30}
                  amplitude={8}
                >
                  {renderDiagramNode({
                    ...node,
                    x: 0,
                    y: 0,
                  })}
                </Shake>
              </div>
            );
          }

          return renderDiagramNode(node);
        })}

        {/* Layer 3: Packets traveling along verified path strings */}
        {flowEvents.map((event) => {
          let pathD: string | null = null;

          if (event.connectionId && connectionMap.has(event.connectionId)) {
            pathD = connectionMap.get(event.connectionId)!.pathD;
          }

          if (!pathD) {
            return null;
          }

          let resolvedColor = event.color;
          if (!resolvedColor) {
            switch (event.state) {
              case "error":
                resolvedColor = BASE_COLORS.error;
                break;
              case "warning":
                resolvedColor = BASE_COLORS.warning;
                break;
              case "success":
                resolvedColor = BASE_COLORS.success;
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

        {/* Active Incident HUD Banner */}
        {activeFailureEvent && (
          <div
            style={{
              position: "absolute",
              top: SPACING.md,
              left: SPACING.md,
              display: "flex",
              alignItems: "center",
              gap: 12,
              backgroundColor: `${BASE_COLORS.surface}F0`,
              border: `1.5px solid ${activeFailureEvent.type === "failure" ? BASE_COLORS.error : activeFailureEvent.type === "recovery" ? BASE_COLORS.success : BASE_COLORS.warning}`,
              borderRadius: RADIUS.md,
              padding: `8px 18px`,
              backdropFilter: "blur(8px)",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.5)",
              zIndex: 25,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor:
                  activeFailureEvent.type === "failure"
                    ? BASE_COLORS.error
                    : activeFailureEvent.type === "recovery"
                    ? BASE_COLORS.success
                    : BASE_COLORS.warning,
                boxShadow: `0 0 10px ${
                  activeFailureEvent.type === "failure"
                    ? BASE_COLORS.error
                    : activeFailureEvent.type === "recovery"
                    ? BASE_COLORS.success
                    : BASE_COLORS.warning
                }`,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: FONT_FAMILIES.code,
                  fontSize: FONT_SIZES.badge,
                  fontWeight: FONT_WEIGHTS.bold,
                  color:
                    activeFailureEvent.type === "failure"
                      ? BASE_COLORS.error
                      : activeFailureEvent.type === "recovery"
                      ? BASE_COLORS.success
                      : BASE_COLORS.warning,
                  letterSpacing: "0.04em",
                }}
              >
                {activeFailureEvent.label}
              </span>
              {activeFailureEvent.description && (
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.primary,
                    fontSize: 13,
                    color: BASE_COLORS.muted,
                  }}
                >
                  {activeFailureEvent.description}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Live Active Packet Flow Label HUD */}
        {activeFlow?.label && (
          <div
            style={{
              position: "absolute",
              bottom: SPACING.md,
              right: SPACING.md,
              display: "flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: `${BASE_COLORS.surface}E6`,
              border: `1px solid ${BASE_COLORS.surfaceHover}`,
              borderRadius: RADIUS.sm,
              padding: `6px 14px`,
              zIndex: 20,
            }}
          >
            <Label mono size="badge" variant={activeFlow.state === "error" ? "error" : "primary"}>
              {activeFlow.label}
            </Label>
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
        <Label mono size="badge" variant={activeFailureEvent?.type === "failure" ? "error" : "primary"}>
          {statusLabel}
        </Label>
      </div>
    </AbsoluteFill>
  );
};
