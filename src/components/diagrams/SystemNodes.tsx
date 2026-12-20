import React from "react";
import { BaseNode, BaseNodeProps } from "./BaseNode";
import {
  ClientIcon,
  ServerIcon,
  DatabaseIcon,
  CacheIcon,
  LoadBalancerIcon,
  QueueIcon,
  APIIcon,
  CloudIcon,
} from "./NodeIcons";
import { SEMANTIC_COLORS } from "../../theme";
import { ChipStatus, StatusChip } from "../ui/StatusChip";

/** Icon size inside system nodes. */
const ICON = 30;

export interface SystemNodeProps {
  label?: string;
  sublabel?: string;
  tag?: string;
  /** Domain state (default, active, success, warning, error, disabled) or an emphasis state (idle, dim, focus, done, alert). */
  state?: BaseNodeProps["state"];
  /** 0..1 amount of `state` (default focus) or the full value from useEmphasis() / <Emphasis>. */
  emphasis?: BaseNodeProps["emphasis"];
  /** Target id in the scene's emphasis track (see docs/EMPHASIS_GUIDE.md). */
  emphasisTarget?: string;
  /** Label change animation (Server -> App-1). */
  previousLabel?: string;
  labelChangeFrame?: number;
  animated?: boolean;
  startFrame?: number;
  pulse?: boolean;
  width?: number | string;
  /** Legacy colour override for the role fill. Prefer roles; scenes should not pass colours. */
  accentColor?: string;
  style?: React.CSSProperties;
}

// 1. ClientNode: line icon, light-blue outline, coloured name
export const ClientNode: React.FC<SystemNodeProps> = ({ label = "Client", sublabel, tag = "", ...rest }) => (
  <BaseNode
    label={label}
    sublabel={sublabel}
    tag={tag}
    icon={<ClientIcon size={ICON} />}
    role="client"
    variant="outline"
    glowColor={SEMANTIC_COLORS.clientNode.glow}
    {...rest}
  />
);

export interface ServerNodeProps extends SystemNodeProps {
  /** Health status chip (icon + label) shown at the bottom of the card. */
  status?: ChipStatus;
}

// 2. ServerNode / App: cyan outline card on the surface (never solid), optional status chip
export const ServerNode: React.FC<ServerNodeProps> = ({ label = "App Server", sublabel, tag = "", status, ...rest }) => (
  <BaseNode
    label={label}
    sublabel={sublabel}
    tag={tag}
    icon={<ServerIcon size={ICON} />}
    role="server"
    variant="outline"
    glowColor={SEMANTIC_COLORS.serverNode.glow}
    {...rest}
  >
    {status && (
      <div style={{ marginTop: 10, display: "flex", justifyContent: "center" }}>
        <StatusChip status={status} />
      </div>
    )}
  </BaseNode>
);

// 3. DatabaseNode (secondary: neutral outline)
export const DatabaseNode: React.FC<SystemNodeProps> = ({ label = "PostgreSQL", sublabel, tag = "DB", ...rest }) => (
  <BaseNode label={label} sublabel={sublabel} tag={tag} icon={<DatabaseIcon size={ICON} />} role="neutral" variant="outline" {...rest} />
);

// 4. CacheNode
export const CacheNode: React.FC<SystemNodeProps> = ({ label = "Redis Cache", sublabel, tag = "CACHE", ...rest }) => (
  <BaseNode label={label} sublabel={sublabel} tag={tag} icon={<CacheIcon size={ICON} />} role="neutral" variant="outline" {...rest} />
);

// 5. LoadBalancerNode: solid green, dark label (the hero)
export const LoadBalancerNode: React.FC<SystemNodeProps> = ({ label = "Load Balancer", sublabel, tag = "", ...rest }) => (
  <BaseNode
    label={label}
    sublabel={sublabel}
    tag={tag}
    icon={<LoadBalancerIcon size={ICON + 8} />}
    role="loadBalancer"
    variant="solid"
    glowColor={SEMANTIC_COLORS.loadBalancerNode.glow}
    {...rest}
  />
);

// 6. QueueNode
export const QueueNode: React.FC<SystemNodeProps> = ({ label = "Message Queue", sublabel, tag = "QUEUE", ...rest }) => (
  <BaseNode label={label} sublabel={sublabel} tag={tag} icon={<QueueIcon size={ICON} />} role="neutral" variant="outline" {...rest} />
);

// 7. APINode
export const APINode: React.FC<SystemNodeProps> = ({ label = "API Gateway", sublabel, tag = "GATEWAY", ...rest }) => (
  <BaseNode label={label} sublabel={sublabel} tag={tag} icon={<APIIcon size={ICON} />} role="neutral" variant="outline" {...rest} />
);

// 8. CloudNode
export const CloudNode: React.FC<SystemNodeProps> = ({ label = "Cloud VPC", sublabel, tag = "CLOUD", ...rest }) => (
  <BaseNode label={label} sublabel={sublabel} tag={tag} icon={<CloudIcon size={ICON} />} role="neutral" variant="outline" {...rest} />
);
