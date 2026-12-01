import React from "react";
import { AbsoluteFill } from "remotion";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LAYOUT,
  SPACING,
} from "../theme";
import { Badge, InfoCard, Label, SceneTitle } from "../components";
import { FadeIn } from "../components/effects";

export interface ProblemMetric {
  label: string;
  value: string;
  sublabel?: string;
  state?: "error" | "warning" | "neutral";
}

export interface ProblemSceneProps {
  sectionTag?: string;
  title: string;
  subtitle?: string;
  problemStatement?: string;
  impactMetrics?: ProblemMetric[];
  visualContent?: React.ReactNode;
  footerNote?: string;
  style?: React.CSSProperties;
}

export const ProblemScene: React.FC<ProblemSceneProps> = ({
  sectionTag = "THE SCALING BOTTLENECK",
  title,
  subtitle,
  problemStatement,
  impactMetrics = [],
  visualContent,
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
      {/* Top Header */}
      <div style={{ display: "flex", flexDirection: "column", gap: SPACING.xs, width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: SPACING.md, marginBottom: SPACING.xs }}>
          <Badge label={sectionTag} state="error" variant="subtle" />
          <Label mono size="badge" variant="error">
            FAILURE MODE / ARCHITECTURE CHALLENGE
          </Label>
        </div>
        <SceneTitle
          title={title}
          subtitle={subtitle}
          animated
          startFrame={0}
        />
      </div>

      {/* Main Split Body: Left Narrative & Metrics / Right Visual Breakdown */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: visualContent ? "480px 1fr" : "1fr",
          gap: SPACING.xxl,
          alignItems: "center",
          margin: `${SPACING.md}px 0`,
          flex: 1,
        }}
      >
        {/* Left Column: Context Card + Metric Pills */}
        <div style={{ display: "flex", flexDirection: "column", gap: SPACING.lg }}>
          {problemStatement && (
            <FadeIn startFrame={8} durationInFrames={15}>
              <InfoCard
                title="The Failure Scenario"
                description={problemStatement}
                accentColor={BASE_COLORS.error}
                highlight
                style={{ width: "100%" }}
              />
            </FadeIn>
          )}

          {impactMetrics.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: SPACING.sm }}>
              <Label mono size="badge" variant="muted">
                MEASURED SYSTEM IMPACT
              </Label>
              <div style={{ display: "grid", gridTemplateColumns: impactMetrics.length > 2 ? "1fr 1fr" : "1fr", gap: SPACING.md }}>
                {impactMetrics.map((metric, idx) => (
                  <FadeIn key={idx} startFrame={14 + idx * 5} durationInFrames={15}>
                    <div
                      style={{
                        backgroundColor: BASE_COLORS.surface,
                        border: `1.5px solid ${metric.state === "error" ? BASE_COLORS.error : metric.state === "warning" ? BASE_COLORS.warning : BASE_COLORS.surfaceHover}`,
                        borderRadius: 12,
                        padding: `${SPACING.sm}px ${SPACING.md}px`,
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      <span
                        style={{
                          fontSize: FONT_SIZES.bodyLarge,
                          fontWeight: FONT_WEIGHTS.bold,
                          color: metric.state === "error" ? BASE_COLORS.error : metric.state === "warning" ? BASE_COLORS.warning : BASE_COLORS.text,
                          fontFamily: FONT_FAMILIES.code,
                        }}
                      >
                        {metric.value}
                      </span>
                      <Label mono size="badge" variant="muted">
                        {metric.label}
                      </Label>
                      {metric.sublabel && (
                        <span
                          style={{
                            fontFamily: FONT_FAMILIES.primary,
                            fontSize: FONT_SIZES.badge,
                            color: BASE_COLORS.muted,
                            opacity: 0.8,
                          }}
                        >
                          {metric.sublabel}
                        </span>
                      )}
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Visual Component / Interactive Diagram Preview */}
        {visualContent && (
          <FadeIn startFrame={12} durationInFrames={20} style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                width: "100%",
                height: "100%",
                maxHeight: 640,
                backgroundColor: `${BASE_COLORS.surfaceSubtle}90`,
                border: `1px solid ${BASE_COLORS.surfaceHover}`,
                borderRadius: 16,
                position: "relative",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {visualContent}
            </div>
          </FadeIn>
        )}
      </div>

      {/* Footer bar */}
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
          {footerNote ?? "Diagnostic Breakdown • What breaks when traffic scales 10x"}
        </Label>
        <Badge label="ROOT CAUSE IDENTIFIED" state="error" variant="subtle" />
      </div>
    </AbsoluteFill>
  );
};
