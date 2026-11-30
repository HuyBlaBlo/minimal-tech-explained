import React from "react";
import { Point, ConnectionAnchor } from "../components/diagrams/geometry";
import { NodeState } from "../components/diagrams/BaseNode";
import { ConnectionState } from "../components/diagrams/Connection";
import { BadgeState } from "../components/ui/Badge";

export type NodeType =
  | "client"
  | "server"
  | "database"
  | "cache"
  | "loadbalancer"
  | "queue"
  | "api"
  | "cloud";

export interface DiagramNodeDefinition {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  label: string;
  sublabel?: string;
  tag?: string;
  state?: NodeState;
  pulse?: boolean;
  animated?: boolean;
  startFrame?: number;
  accentColor?: string;
  style?: React.CSSProperties;
}

export interface DiagramConnectionDefinition {
  id: string;
  fromNodeId?: string;
  fromAnchor?: ConnectionAnchor;
  toNodeId?: string;
  toAnchor?: ConnectionAnchor;
  from?: Point;
  to?: Point;
  type?: "straight" | "orthogonal" | "curved";
  label?: string;
  labelOffset?: { x?: number; y?: number };
  state?: ConnectionState;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  arrowhead?: boolean;
  animated?: boolean;
  startFrame?: number;
  durationInFrames?: number;
  style?: React.CSSProperties;
}

export interface RequestFlowEvent {
  id: string;
  connectionId?: string;
  fromNodeId?: string;
  fromAnchor?: ConnectionAnchor;
  toNodeId?: string;
  toAnchor?: ConnectionAnchor;
  from?: Point;
  to?: Point;
  type?: "straight" | "orthogonal" | "curved";
  direction?: "request" | "response";
  startFrame: number;
  durationInFrames: number;
  color?: string;
  size?: number;
  glow?: boolean;
  state?: "default" | "active" | "success" | "warning" | "error";
  label?: string;
}

export interface NodeStateOverride {
  nodeId: string;
  state: NodeState;
  pulse?: boolean;
  startFrame: number;
  durationInFrames: number;
}

// ---------------------------------------------------------------------------
// Phase 4B.2: Advanced Reusable Technical Scene Types
// ---------------------------------------------------------------------------

export interface ProcessStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  tag?: string;
  tagState?: BadgeState;
  codeSnippet?: string;
  visual?: React.ReactNode;
  startFrame: number;
  durationInFrames?: number;
}

export interface FailureEvent {
  id: string;
  targetNodeId: string;
  targetConnectionId?: string;
  type: "warning" | "failure" | "recovery" | "packet_blocked" | "reroute";
  startFrame: number;
  durationInFrames?: number;
  label: string;
  description?: string;
  nodeState?: NodeState;
  nodeSublabel?: string;
  connectionState?: ConnectionState;
  pulse?: boolean;
  shake?: boolean;
}

export interface ComparisonTradeoff {
  label: string;
  value: string;
  sublabel?: string;
  state?: "neutral" | "warning" | "success" | "error";
}

export interface ComparisonSide {
  id: string;
  title: string;
  subtitle?: string;
  tag?: string;
  tagState?: BadgeState;
  nodes?: DiagramNodeDefinition[];
  connections?: DiagramConnectionDefinition[];
  visualContent?: React.ReactNode;
  tradeoffs?: ComparisonTradeoff[];
  keyPoints?: string[];
  summary?: string;
}

