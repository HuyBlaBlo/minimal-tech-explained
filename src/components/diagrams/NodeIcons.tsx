import React from "react";

export interface NodeIconProps {
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}

// 1. Client Icon: a browser window (original drawing)
export const ClientIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <rect x="3" y="4.5" width="18" height="15" rx="3" />
    <line x1="3" y1="9.5" x2="21" y2="9.5" />
    <line x1="6.8" y1="7" x2="6.81" y2="7" />
    <line x1="10" y1="7" x2="10.01" y2="7" />
    <line x1="9" y1="14.5" x2="15" y2="14.5" />
  </svg>
);

// 2. Server Icon: three stacked units with an indicator light each (original drawing)
export const ServerIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <rect x="3" y="3" width="18" height="5" rx="1.8" />
    <rect x="3" y="9.5" width="18" height="5" rx="1.8" />
    <rect x="3" y="16" width="18" height="5" rx="1.8" />
    <line x1="7" y1="5.5" x2="7.01" y2="5.5" />
    <line x1="7" y1="12" x2="7.01" y2="12" />
    <line x1="7" y1="18.5" x2="7.01" y2="18.5" />
    <line x1="12" y1="5.5" x2="17" y2="5.5" />
  </svg>
);

// 3. Database Icon (Cylinder)
export const DatabaseIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
  </svg>
);

// 4. Cache Icon (Lightning / Fast RAM)
export const CacheIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

// 5. Load Balancer Icon: one input fanning out to three targets (original drawing)
export const LoadBalancerIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <circle cx="4.5" cy="12" r="2.2" />
    <circle cx="19.5" cy="4.5" r="2" />
    <circle cx="19.5" cy="12" r="2" />
    <circle cx="19.5" cy="19.5" r="2" />
    <path d="M6.7 12 H10 C12 12 12.5 4.5 17.5 4.5" />
    <line x1="10" y1="12" x2="17.5" y2="12" />
    <path d="M10 12 C12 12 12.5 19.5 17.5 19.5" />
  </svg>
);

// 6. Queue Icon (Layers / Message Buffer)
export const QueueIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <line x1="4" y1="6" x2="20" y2="6" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="18" x2="20" y2="18" />
    <polyline points="9 3 12 6 9 9" />
    <polyline points="15 15 18 18 15 21" />
  </svg>
);

// 7. API / Gateway Icon (Plug / Connector)
export const APIIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

// 8. Cloud Icon
export const CloudIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
  </svg>
);

// 9. Timer Icon (stopwatch) - original
export const TimerIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <circle cx="12" cy="13.5" r="7.5" />
    <line x1="12" y1="13.5" x2="12" y2="9" />
    <line x1="12" y1="13.5" x2="15" y2="15" />
    <line x1="9.5" y1="2.5" x2="14.5" y2="2.5" />
    <line x1="12" y1="2.5" x2="12" y2="6" />
  </svg>
);

// 10. Eye Icon (watching) - original
export const EyeIcon: React.FC<NodeIconProps> = ({ size = 24, color = "currentColor", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M2 12 C5 6.5 8.5 5 12 5 C15.5 5 19 6.5 22 12 C19 17.5 15.5 19 12 19 C8.5 19 5 17.5 2 12 Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

/** Status glyphs (original, line style): state is never colour alone. */
export type StatusGlyphKind = "check" | "cross" | "alert" | "unknown";

export const StatusGlyph: React.FC<{ kind: StatusGlyphKind; size?: number; color?: string; style?: React.CSSProperties }> = ({
  kind,
  size = 18,
  color = "currentColor",
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={style}>
    {kind === "check" && <path d="M4.5 12.5 L10 18 L20 6.5" />}
    {kind === "cross" && (
      <>
        <line x1="5.5" y1="5.5" x2="18.5" y2="18.5" />
        <line x1="18.5" y1="5.5" x2="5.5" y2="18.5" />
      </>
    )}
    {kind === "alert" && (
      <>
        <line x1="12" y1="4.5" x2="12" y2="14" />
        <line x1="12" y1="19.2" x2="12.01" y2="19.2" />
      </>
    )}
    {kind === "unknown" && <circle cx="12" cy="12" r="7" strokeDasharray="3 4" />}
  </svg>
);
