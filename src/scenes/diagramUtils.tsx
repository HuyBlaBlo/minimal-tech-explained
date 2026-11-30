import React from "react";
import {
  Point,
  getNodeAnchor,
  createConnectionPath,
} from "../components/diagrams/geometry";
import {
  ClientNode,
  ServerNode,
  DatabaseNode,
  CacheNode,
  LoadBalancerNode,
  QueueNode,
  APINode,
  CloudNode,
} from "../components/diagrams/SystemNodes";
import { BaseNode } from "../components/diagrams/BaseNode";
import {
  DiagramNodeDefinition,
  DiagramConnectionDefinition,
} from "./types";

export const DEFAULT_DIAGRAM_NODE_WIDTH = 220;
export const DEFAULT_DIAGRAM_NODE_HEIGHT = 100;

export interface ResolvedDiagramConnection extends DiagramConnectionDefinition {
  resolvedFrom: Point;
  resolvedTo: Point;
  resolvedType: "straight" | "orthogonal" | "curved";
  pathD: string;
}

/**
 * Resolves node boundaries and builds unambiguous SVG path strings for all connections.
 */
export const resolveDiagramConnections = (
  nodes: DiagramNodeDefinition[],
  connections: DiagramConnectionDefinition[]
): {
  nodeMap: Map<string, DiagramNodeDefinition>;
  resolvedConnections: ResolvedDiagramConnection[];
} => {
  const nodeMap = new Map<string, DiagramNodeDefinition>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const resolvedConnections: ResolvedDiagramConnection[] = [];

  for (const conn of connections) {
    let from = conn.from;
    let to = conn.to;

    if (conn.fromNodeId && nodeMap.has(conn.fromNodeId)) {
      const fromNode = nodeMap.get(conn.fromNodeId)!;
      const rect = {
        x: fromNode.x,
        y: fromNode.y,
        width: fromNode.width ?? DEFAULT_DIAGRAM_NODE_WIDTH,
        height: fromNode.height ?? DEFAULT_DIAGRAM_NODE_HEIGHT,
      };
      from = getNodeAnchor(rect, conn.fromAnchor ?? "right");
    }

    if (conn.toNodeId && nodeMap.has(conn.toNodeId)) {
      const toNode = nodeMap.get(conn.toNodeId)!;
      const rect = {
        x: toNode.x,
        y: toNode.y,
        width: toNode.width ?? DEFAULT_DIAGRAM_NODE_WIDTH,
        height: toNode.height ?? DEFAULT_DIAGRAM_NODE_HEIGHT,
      };
      to = getNodeAnchor(rect, conn.toAnchor ?? "left");
    }

    if (from && to) {
      const resolvedType = conn.type ?? "straight";
      const pathD = createConnectionPath({ from, to, type: resolvedType });
      resolvedConnections.push({
        ...conn,
        resolvedFrom: from,
        resolvedTo: to,
        resolvedType,
        pathD,
      });
    }
  }

  return { nodeMap, resolvedConnections };
};

/**
 * Renders the appropriate system node component based on its strongly typed NodeType.
 */
export const renderDiagramNode = (node: DiagramNodeDefinition): React.ReactElement => {
  const commonProps = {
    key: node.id,
    label: node.label,
    sublabel: node.sublabel,
    tag: node.tag,
    state: node.state ?? "default",
    pulse: node.pulse,
    animated: node.animated,
    startFrame: node.startFrame ?? 0,
    width: node.width ?? DEFAULT_DIAGRAM_NODE_WIDTH,
    accentColor: node.accentColor,
    style: {
      position: "absolute" as const,
      left: node.x,
      top: node.y,
      ...node.style,
    },
  };

  switch (node.type) {
    case "client":
      return <ClientNode {...commonProps} />;
    case "server":
      return <ServerNode {...commonProps} />;
    case "database":
      return <DatabaseNode {...commonProps} />;
    case "cache":
      return <CacheNode {...commonProps} />;
    case "loadbalancer":
      return <LoadBalancerNode {...commonProps} />;
    case "queue":
      return <QueueNode {...commonProps} />;
    case "api":
      return <APINode {...commonProps} />;
    case "cloud":
      return <CloudNode {...commonProps} />;
    default:
      return <BaseNode icon={null} {...commonProps} />;
  }
};
