import React from "react";
import { AbsoluteFill } from "remotion";
import { BASE_COLORS, LAYOUT, SPACING } from "../theme";
import { Badge, BadgeState, Label, SceneTitle } from "../components";

export interface ExplanationSceneProps {
  stepNumber?: number;
  totalSteps?: number;
  stepTag?: string;
  stepTagState?: BadgeState;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  sideNote?: string;
  footerNote?: string;
  style?: React.CSSProperties;
}

export const ExplanationScene: React.FC<ExplanationSceneProps> = ({
  stepNumber,
  totalSteps,
  stepTag = "CORE MECHANISM",
  stepTagState = "primary",
  title,
  subtitle,
  children,
  sideNote,
  footerNote,
  style,
}) => {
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
            <Badge label={stepTag} state={stepTagState} variant="subtle" />
            {stepNumber && totalSteps && (
              <Badge
                label={`STEP ${stepNumber} OF ${totalSteps}`}
                state="secondary"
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
              maxWidth: 360,
              backgroundColor: BASE_COLORS.surface,
              border: `1px solid ${BASE_COLORS.surfaceHover}`,
              borderRadius: 12,
              padding: `${SPACING.sm}px ${SPACING.md}px`,
              textAlign: "right",
            }}
          >
            <Label mono size="badge" variant="muted">
              ENGINEERING NOTE
            </Label>
            <div style={{ marginTop: 4, color: BASE_COLORS.text, fontSize: 15, lineHeight: 1.4 }}>
              {sideNote}
            </div>
          </div>
        )}
      </div>

      {/* Main Diagram & Content Stage (Custom interactive layout) */}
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
        {children}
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
          {footerNote ?? "Interactive System Simulation • Frame-Accurate Visualization"}
        </Label>
        <Label mono size="badge" variant="primary">
          STEP-BY-STEP DEEP DIVE
        </Label>
      </div>
    </AbsoluteFill>
  );
};
