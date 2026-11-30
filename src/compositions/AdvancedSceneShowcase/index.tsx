import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import {
  StepByStepScene,
  FailureScene,
  ComparisonScene,
  ProcessStep,
  DiagramNodeDefinition,
  DiagramConnectionDefinition,
  FailureEvent,
  RequestFlowEvent,
  ComparisonSide,
} from "../../scenes";
import { BASE_COLORS } from "../../theme";

export const AdvancedSceneShowcase: React.FC = () => {
  // ---------------------------------------------------------------------------
  // DEMO 1: StepByStepScene Data (Frames 0 - 300)
  // Process: "How an API Request Is Processed"
  // ---------------------------------------------------------------------------
  const processSteps: ProcessStep[] = [
    {
      id: "step-1",
      stepNumber: 1,
      title: "Client Sends Request",
      description: "Client performs DNS resolution, initiates TLS 1.3 handshake, and transmits HTTP/2 POST payload.",
      tag: "TLS HANDSHAKE",
      tagState: "secondary",
      startFrame: 0,
      codeSnippet: `// Step 1: Client Ingestion
const res = await fetch("https://api.system.internal/v1/orders", {
  method: "POST",
  headers: {
    "Authorization": "Bearer eyJhbGciOi...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ orderId: "ord_9102", amount: 149.00 }),
});`,
    },
    {
      id: "step-2",
      stepNumber: 2,
      title: "API Gateway Ingress",
      description: "Edge gateway validates JWT signature, checks token-bucket rate limits, and matches routing rules.",
      tag: "AUTH & RATE LIMIT",
      tagState: "primary",
      startFrame: 75,
      codeSnippet: `// Step 2: Edge Gateway Rules
export const gatewayHandler = (req: Request) => {
  const token = verifyJwt(req.headers.get("Authorization"));
  const rateLimit = checkTokenBucket(token.userId, { max: 100, refillRate: 10 });
  if (!rateLimit.allowed) throw new HttpError(429, "Too Many Requests");
  return routeToService(req, "orders-cluster");
};`,
    },
    {
      id: "step-3",
      stepNumber: 3,
      title: "Backend Validates & Processes",
      description: "Assigned worker pod executes business invariants, updates ledger in PostgreSQL, and enqueues event.",
      tag: "ACID TRANSACTION",
      tagState: "primary",
      startFrame: 150,
      codeSnippet: `// Step 3: Transaction Execution
await db.transaction(async (tx) => {
  const user = await tx.select().from(users).where(eq(id, userId)).forUpdate();
  if (user.balance < order.amount) throw new InsufficientFunds();
  await tx.update(users).set({ balance: user.balance - order.amount });
  await tx.insert(orders).values(order);
});`,
    },
    {
      id: "step-4",
      stepNumber: 4,
      title: "Server Returns Response",
      description: "Worker serializes JSON payload, returns HTTP 201 Created status, and client updates UI state.",
      tag: "HTTP 201 SUCCESS",
      tagState: "success",
      startFrame: 225,
      codeSnippet: `// Step 4: Serialized Response
return new Response(
  JSON.stringify({
    status: "CONFIRMED",
    orderId: "ord_9102",
    timestamp: Date.now(),
  }),
  { status: 201, headers: { "Content-Type": "application/json" } }
);`,
    },
  ];

  // ---------------------------------------------------------------------------
  // DEMO 2: FailureScene Data (Frames 300 - 600)
  // Scenario: Backend Server Failure & Managed Rerouting
  // ---------------------------------------------------------------------------
  const failureNodes: DiagramNodeDefinition[] = [
    {
      id: "client",
      type: "client",
      x: 120,
      y: 300,
      label: "API Client",
      sublabel: "Active Connection",
      state: "default",
    },
    {
      id: "lb",
      type: "loadbalancer",
      x: 520,
      y: 300,
      width: 240,
      label: "Health Checking Proxy",
      sublabel: "Dynamic Pool Router",
      state: "default",
    },
    {
      id: "serverA",
      type: "server",
      x: 960,
      y: 160,
      label: "Primary Server A",
      sublabel: "Worker Pod 01",
      state: "default",
    },
    {
      id: "serverB",
      type: "server",
      x: 960,
      y: 440,
      label: "Standby Server B",
      sublabel: "Worker Pod 02",
      state: "default",
    },
    {
      id: "db",
      type: "database",
      x: 1400,
      y: 300,
      label: "Postgres Cluster",
      sublabel: "Storage Health: 100%",
      state: "default",
    },
  ];

  const failureConnections: DiagramConnectionDefinition[] = [
    {
      id: "conn-client-lb",
      fromNodeId: "client",
      toNodeId: "lb",
      label: "HTTPS POST",
      labelOffset: { y: -30 },
      type: "straight",
      state: "active",
    },
    {
      id: "conn-lb-serverA",
      fromNodeId: "lb",
      toNodeId: "serverA",
      label: "Primary Route",
      labelOffset: { y: -30 },
      type: "orthogonal",
      state: "active",
    },
    {
      id: "conn-lb-serverB",
      fromNodeId: "lb",
      toNodeId: "serverB",
      label: "Failover Route",
      labelOffset: { y: 30 },
      type: "orthogonal",
      dashed: true,
      state: "default",
    },
    {
      id: "conn-serverA-db",
      fromNodeId: "serverA",
      toNodeId: "db",
      type: "orthogonal",
      state: "active",
    },
    {
      id: "conn-serverB-db",
      fromNodeId: "serverB",
      toNodeId: "db",
      type: "orthogonal",
      dashed: true,
      state: "default",
    },
  ];

  const failureTimeline: FailureEvent[] = [
    {
      id: "fail-warn",
      targetNodeId: "serverA",
      type: "warning",
      startFrame: 40,
      durationInFrames: 30,
      label: "MEMORY PRESSURE DETECTED",
      description: "Server A heap memory exceeds 94% threshold.",
      nodeSublabel: "Heap Pressure (94%)",
    },
    {
      id: "fail-crash",
      targetNodeId: "serverA",
      targetConnectionId: "conn-lb-serverA",
      type: "failure",
      startFrame: 70,
      durationInFrames: 110,
      label: "SERVER A UNRESPONSIVE (503)",
      description: "Container runtime killed process (OOM). Health check timeout.",
      nodeSublabel: "OOM KILLED (Down)",
      shake: true,
      pulse: true,
    },
    {
      id: "failover-active",
      targetNodeId: "serverB",
      targetConnectionId: "conn-lb-serverB",
      type: "recovery",
      startFrame: 180,
      durationInFrames: 120,
      label: "STANDBY SERVER B PROMOTED",
      description: "Proxy detected failed health check and rerouted traffic to Server B.",
      nodeSublabel: "Active Worker 02 (Healthy)",
      nodeState: "success",
      connectionState: "active",
      pulse: true,
    },
  ];

  const failureFlows: RequestFlowEvent[] = [
    // Request 1: Normal request to Server A before crash
    {
      id: "flow-1",
      connectionId: "conn-client-lb",
      direction: "request",
      startFrame: 10,
      durationInFrames: 25,
      label: "Normal Client Request",
      state: "active",
    },
    // Request 2: Request sent right as Server A crashes
    {
      id: "flow-2",
      connectionId: "conn-lb-serverA",
      direction: "request",
      startFrame: 65,
      durationInFrames: 25,
      label: "Request Hits Failing Node",
      state: "warning",
    },
    // Response 3: 503 error packet returning to Client
    {
      id: "flow-3",
      connectionId: "conn-client-lb",
      direction: "response",
      startFrame: 110,
      durationInFrames: 25,
      label: "503 Service Unavailable",
      state: "error",
    },
    // Request 4: Rerouted request to Standby Server B after failover
    {
      id: "flow-4",
      connectionId: "conn-lb-serverB",
      direction: "request",
      startFrame: 200,
      durationInFrames: 25,
      label: "Rerouted Traffic -> Server B",
      state: "success",
    },
  ];

  // ---------------------------------------------------------------------------
  // DEMO 3: ComparisonScene Data (Frames 600 - 900)
  // Comparison: Single Server vs Load-Balanced Architecture
  // ---------------------------------------------------------------------------
  const leftComparisonSide: ComparisonSide = {
    id: "single-server",
    title: "Single Server Architecture",
    subtitle: "Direct client connection to a standalone monolithic backend host",
    tag: "SIMPLE / MONOLITHIC",
    tagState: "secondary",
    nodes: [
      {
        id: "ss-client",
        type: "client",
        x: 40,
        y: 65,
        width: 170,
        label: "Client",
        sublabel: "HTTP Direct",
        state: "default",
      },
      {
        id: "ss-server",
        type: "server",
        x: 290,
        y: 65,
        width: 180,
        label: "Monolith Host",
        sublabel: "Single Process",
        state: "warning",
      },
      {
        id: "ss-db",
        type: "database",
        x: 550,
        y: 65,
        width: 170,
        label: "Local DB",
        sublabel: "Embedded / Co-located",
        state: "default",
      },
    ],
    connections: [
      {
        id: "ss-c1",
        fromNodeId: "ss-client",
        toNodeId: "ss-server",
        type: "straight",
        state: "default",
      },
      {
        id: "ss-c2",
        fromNodeId: "ss-server",
        toNodeId: "ss-db",
        type: "straight",
        state: "default",
      },
    ],
    tradeoffs: [
      { label: "AVAILABILITY", value: "99.0%", sublabel: "SPOF Risk", state: "warning" },
      { label: "SCALE LIMIT", value: "Vertical Only", sublabel: "1 Host Max", state: "neutral" },
      { label: "COMPLEXITY", value: "Minimal", sublabel: "Zero Overhead", state: "success" },
    ],
    summary: "Well-suited for internal prototypes, early MVP validation, or batch scripts where high availability is not a priority.",
  };

  const rightComparisonSide: ComparisonSide = {
    id: "load-balanced",
    title: "Load-Balanced Cluster",
    subtitle: "Ingress proxy distributing incoming requests across redundant stateless workers",
    tag: "HIGH AVAILABILITY",
    tagState: "primary",
    nodes: [
      {
        id: "lb-client",
        type: "client",
        x: 30,
        y: 65,
        width: 160,
        label: "Clients",
        sublabel: "Distributed Traffic",
        state: "active",
      },
      {
        id: "lb-ingress",
        type: "loadbalancer",
        x: 240,
        y: 65,
        width: 170,
        label: "Ingress LB",
        sublabel: "Health Checked",
        state: "active",
        pulse: true,
      },
      {
        id: "lb-s1",
        type: "server",
        x: 480,
        y: 15,
        width: 160,
        label: "App Node 1",
        sublabel: "Stateless Worker",
        state: "success",
      },
      {
        id: "lb-s2",
        type: "server",
        x: 480,
        y: 115,
        width: 160,
        label: "App Node 2",
        sublabel: "Stateless Worker",
        state: "success",
      },
      {
        id: "lb-db",
        type: "database",
        x: 690,
        y: 65,
        width: 160,
        label: "Shared DB",
        sublabel: "Managed Replica",
        state: "default",
      },
    ],
    connections: [
      {
        id: "lb-c1",
        fromNodeId: "lb-client",
        toNodeId: "lb-ingress",
        type: "straight",
        state: "active",
      },
      {
        id: "lb-c2",
        fromNodeId: "lb-ingress",
        toNodeId: "lb-s1",
        type: "orthogonal",
        state: "success",
      },
      {
        id: "lb-c3",
        fromNodeId: "lb-ingress",
        toNodeId: "lb-s2",
        type: "orthogonal",
        state: "success",
      },
      {
        id: "lb-c4",
        fromNodeId: "lb-s1",
        toNodeId: "lb-db",
        type: "orthogonal",
        state: "default",
      },
      {
        id: "lb-c5",
        fromNodeId: "lb-s2",
        toNodeId: "lb-db",
        type: "orthogonal",
        state: "default",
      },
    ],
    tradeoffs: [
      { label: "AVAILABILITY", value: "99.99%", sublabel: "N+1 Redundant", state: "success" },
      { label: "SCALE LIMIT", value: "Horizontal", sublabel: "Elastic Nodes", state: "success" },
      { label: "COMPLEXITY", value: "Moderate", sublabel: "Proxy Config", state: "warning" },
    ],
    summary: "Production standard for customer-facing systems requiring zero-downtime rolling updates, failover, and elasticity.",
  };

  return (
    <AbsoluteFill style={{ backgroundColor: BASE_COLORS.background }}>
      {/* =========================================================================
          SCENE 1 (Frames 0 - 300): StepByStepScene Template Demo
          Demonstrates: Sequential process steps, active timeline highlights, code panel
          ========================================================================= */}
      <Sequence durationInFrames={300}>
        <StepByStepScene
          sectionTag="PHASE 4B.2 • STEP-BY-STEP"
          sectionTagState="primary"
          title="How an API Request Is Processed"
          subtitle="A deterministic 4-stage pipeline from client TLS dispatch to validated server response"
          sideNote="Each step maintains explicit state boundaries and failure domains."
          steps={processSteps}
          footerNote="Scene 1/3 • StepByStepScene Template Preview"
          statusLabel="SEQUENTIAL PROCESS WORKFLOW"
        />
      </Sequence>

      {/* =========================================================================
          SCENE 2 (Frames 300 - 600): FailureScene Template Demo
          Demonstrates: Node failure, OOM crash, 503 error packet, managed failover
          ========================================================================= */}
      <Sequence from={300} durationInFrames={300}>
        <FailureScene
          sectionTag="PHASE 4B.2 • FAILURE MODE"
          sectionTagState="error"
          title="Backend Worker Outage & Rerouting"
          subtitle="Simulating node failure consequences, blocked client requests, and explicit proxy failover"
          sideNote="Failover policies must be configured with deliberate health check thresholds to avoid flapping."
          nodes={failureNodes}
          connections={failureConnections}
          failureEvents={failureTimeline}
          flowEvents={failureFlows}
          footerNote="Scene 2/3 • FailureScene Template Preview"
          statusLabel="INCIDENT IMPACT ANALYSIS"
        />
      </Sequence>

      {/* =========================================================================
          SCENE 3 (Frames 600 - 900): ComparisonScene Template Demo
          Demonstrates: Side-by-side architecture comparison, trade-offs, progressive reveal
          ========================================================================= */}
      <Sequence from={600} durationInFrames={300}>
        <ComparisonScene
          sectionTag="PHASE 4B.2 • COMPARISON"
          sectionTagState="secondary"
          title="Single Server vs Load-Balanced Architecture"
          subtitle="Evaluating availability, scale limits, and complexity across deployment topologies"
          sideNote="Architecture choices are trade-offs: evaluate based on workload and operational budget."
          left={leftComparisonSide}
          right={rightComparisonSide}
          revealRightStartFrame={20}
          footerNote="Scene 3/3 • ComparisonScene Template Preview"
          statusLabel="SIDE-BY-SIDE EVALUATION"
        />
      </Sequence>
    </AbsoluteFill>
  );
};
