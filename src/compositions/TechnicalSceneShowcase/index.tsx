import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import {
  SystemDiagramScene,
  RequestFlowScene,
  DiagramNodeDefinition,
  DiagramConnectionDefinition,
  RequestFlowEvent,
  NodeStateOverride,
} from "../../scenes";
import { BASE_COLORS } from "../../theme";

export const TechnicalSceneShowcase: React.FC = () => {
  // ---------------------------------------------------------------------------
  // DEMO 1: SystemDiagramScene Data (Frames 0 - 300)
  // Architecture: Client -> Load Balancer -> Server A / Server B -> Database
  // ---------------------------------------------------------------------------
  const systemNodes: DiagramNodeDefinition[] = [
    {
      id: "client",
      type: "client",
      x: 120,
      y: 300,
      label: "Web & Mobile Client",
      sublabel: "TLS 1.3 / HTTP/2",
      animated: true,
      startFrame: 0,
      state: "active",
      pulse: true,
    },
    {
      id: "lb",
      type: "loadbalancer",
      x: 520,
      y: 300,
      width: 240,
      label: "Ingress Balancer",
      sublabel: "Weighted Round-Robin",
      animated: true,
      startFrame: 6,
      state: "default",
    },
    {
      id: "serverA",
      type: "server",
      x: 960,
      y: 160,
      label: "App Server A",
      sublabel: "Active Worker 01",
      animated: true,
      startFrame: 12,
      state: "default",
    },
    {
      id: "serverB",
      type: "server",
      x: 960,
      y: 440,
      label: "App Server B",
      sublabel: "Active Worker 02",
      animated: true,
      startFrame: 16,
      state: "default",
    },
    {
      id: "db",
      type: "database",
      x: 1400,
      y: 300,
      width: 230,
      label: "Postgres Primary",
      sublabel: "Multi-AZ Replication",
      animated: true,
      startFrame: 22,
      state: "default",
    },
  ];

  const systemConnections: DiagramConnectionDefinition[] = [
    {
      id: "conn-client-lb",
      fromNodeId: "client",
      toNodeId: "lb",
      label: "HTTPS /api/v1",
      labelOffset: { y: -30 },
      state: "active",
      type: "straight",
      animated: true,
      startFrame: 15,
      durationInFrames: 20,
    },
    {
      id: "conn-lb-serverA",
      fromNodeId: "lb",
      toNodeId: "serverA",
      label: "Slot 1 (40%)",
      labelOffset: { y: -30 },
      state: "default",
      type: "orthogonal",
      animated: true,
      startFrame: 30,
      durationInFrames: 20,
    },
    {
      id: "conn-lb-serverB",
      fromNodeId: "lb",
      toNodeId: "serverB",
      label: "Slot 2 (60%)",
      labelOffset: { y: 30 },
      state: "default",
      type: "orthogonal",
      animated: true,
      startFrame: 35,
      durationInFrames: 20,
    },
    {
      id: "conn-serverA-db",
      fromNodeId: "serverA",
      toNodeId: "db",
      label: "Pool Connection A",
      labelOffset: { y: -30 },
      state: "default",
      type: "orthogonal",
      animated: true,
      startFrame: 50,
      durationInFrames: 20,
    },
    {
      id: "conn-serverB-db",
      fromNodeId: "serverB",
      toNodeId: "db",
      label: "Pool Connection B",
      labelOffset: { y: 30 },
      state: "default",
      type: "orthogonal",
      animated: true,
      startFrame: 55,
      durationInFrames: 20,
    },
  ];

  // ---------------------------------------------------------------------------
  // DEMO 2: RequestFlowScene Data (Frames 300 - 600)
  // Request / Response Round-trip:
  // Client -> Load Balancer -> Server -> Database -> Server -> LB -> Client
  // ---------------------------------------------------------------------------
  const flowNodes: DiagramNodeDefinition[] = [
    {
      id: "client",
      type: "client",
      x: 120,
      y: 300,
      label: "Checkout Client",
      sublabel: "Order Submission",
      state: "default",
    },
    {
      id: "lb",
      type: "loadbalancer",
      x: 520,
      y: 300,
      label: "Edge Gateway",
      sublabel: "TLS Termination",
      state: "default",
    },
    {
      id: "server",
      type: "server",
      x: 960,
      y: 180,
      label: "Order Service Pod",
      sublabel: "Idempotent Worker",
      state: "default",
    },
    {
      id: "cache",
      type: "cache",
      x: 960,
      y: 440,
      label: "Session Cache",
      sublabel: "Redis Sentinel",
      state: "default",
    },
    {
      id: "db",
      type: "database",
      x: 1400,
      y: 300,
      label: "Ledger DB Primary",
      sublabel: "ACID Isolation",
      state: "default",
    },
  ];

  const flowConnections: DiagramConnectionDefinition[] = [
    {
      id: "rf-client-lb",
      fromNodeId: "client",
      toNodeId: "lb",
      label: "POST /checkout",
      labelOffset: { y: -30 },
      type: "straight",
      state: "active",
    },
    {
      id: "rf-lb-server",
      fromNodeId: "lb",
      toNodeId: "server",
      label: "gRPC /processOrder",
      labelOffset: { y: -30 },
      type: "orthogonal",
      state: "active",
    },
    {
      id: "rf-server-cache",
      fromNodeId: "server",
      toNodeId: "cache",
      fromAnchor: "bottom",
      toAnchor: "top",
      label: "Token Check",
      labelOffset: { x: 70, y: 0 },
      type: "straight",
      dashed: true,
      state: "default",
    },
    {
      id: "rf-server-db",
      fromNodeId: "server",
      toNodeId: "db",
      label: "SQL COMMIT",
      labelOffset: { y: -30 },
      type: "orthogonal",
      state: "active",
    },
  ];

  // Full round-trip events: Request outward, Response backward
  const flowEvents: RequestFlowEvent[] = [
    {
      id: "req-1",
      connectionId: "rf-client-lb",
      direction: "request",
      startFrame: 15,
      durationInFrames: 25,
      label: "1. Client POST /checkout",
      state: "active",
    },
    {
      id: "req-2",
      connectionId: "rf-lb-server",
      direction: "request",
      startFrame: 45,
      durationInFrames: 25,
      label: "2. Edge Gateway -> Order Service",
      state: "active",
    },
    {
      id: "req-3",
      connectionId: "rf-server-db",
      direction: "request",
      startFrame: 80,
      durationInFrames: 25,
      label: "3. Write Ledger Entry",
      state: "active",
    },
    {
      id: "res-4",
      connectionId: "rf-server-db",
      direction: "response",
      startFrame: 120,
      durationInFrames: 25,
      label: "4. Database Commit Success",
      state: "success",
    },
    {
      id: "res-5",
      connectionId: "rf-lb-server",
      direction: "response",
      startFrame: 155,
      durationInFrames: 25,
      label: "5. gRPC Status OK",
      state: "success",
    },
    {
      id: "res-6",
      connectionId: "rf-client-lb",
      direction: "response",
      startFrame: 190,
      durationInFrames: 25,
      label: "6. HTTP 201 Created",
      state: "success",
    },
  ];

  // Dynamic node timeline transitions matching packet arrival
  const flowNodeStateTimeline: NodeStateOverride[] = [
    { nodeId: "client", state: "active", pulse: true, startFrame: 10, durationInFrames: 30 },
    { nodeId: "lb", state: "active", pulse: true, startFrame: 40, durationInFrames: 30 },
    { nodeId: "server", state: "active", pulse: true, startFrame: 70, durationInFrames: 50 },
    { nodeId: "db", state: "success", pulse: true, startFrame: 105, durationInFrames: 40 },
    { nodeId: "server", state: "success", pulse: false, startFrame: 145, durationInFrames: 35 },
    { nodeId: "lb", state: "success", pulse: false, startFrame: 180, durationInFrames: 35 },
    { nodeId: "client", state: "success", pulse: true, startFrame: 215, durationInFrames: 70 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* =========================================================================
          SCENE 1 (Frames 0 - 300): SystemDiagramScene Template Demo
          Demonstrates: Multi-node topology, progressive reveals, orthogonal routing
          ========================================================================= */}
      <Sequence durationInFrames={300}>
        <SystemDiagramScene
          sectionTag="PHASE 4B.1 • SYSTEM TOPOLOGY"
          sectionTagState="primary"
          title="Distributed Microservice Topology"
          subtitle="Progressive reveal of ingress load distribution across dual backend nodes to database"
          sideNote="Weighted round-robin evenly partitions connection load while preserving database affinity."
          nodes={systemNodes}
          connections={systemConnections}
          footerNote="Scene 1/2 • SystemDiagramScene Template Preview"
          statusLabel="PROGRESSIVE TOPOLOGY REVEAL"
        />
      </Sequence>

      {/* =========================================================================
          SCENE 2 (Frames 300 - 600): RequestFlowScene Template Demo
          Demonstrates: Request/response round-trip, orthogonal packet path tracking
          ========================================================================= */}
      <Sequence from={300} durationInFrames={300}>
        <RequestFlowScene
          sectionTag="PHASE 4B.1 • REQUEST FLOW"
          sectionTagState="secondary"
          title="End-to-End Checkout Request Lifecycle"
          subtitle="Data packets travel forward and backward along identical connection wire geometries"
          sideNote="Response direction automatically reverses traversal progress on shared connection paths."
          nodes={flowNodes}
          connections={flowConnections}
          events={flowEvents}
          nodeStateTimeline={flowNodeStateTimeline}
          footerNote="Scene 2/2 • RequestFlowScene Template Preview"
          statusLabel="BIDIRECTIONAL PACKET TRACKING"
        />
      </Sequence>
    </AbsoluteFill>
  );
};
