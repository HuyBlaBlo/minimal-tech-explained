import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import {
  BASE_COLORS,
  LAYOUT,
  SPACING,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  SPRING_PRESETS,
} from "../theme";
import { Badge, BadgeState, Label, SceneTitle, CodePanel } from "../components";
import { ProcessStep } from "./types";

export interface StepByStepSceneProps {
  sectionTag?: string;
  sectionTagState?: BadgeState;
  title: string;
  subtitle?: string;
  steps: ProcessStep[];
  sideNote?: string;
  footerNote?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}

export const StepByStepScene: React.FC<StepByStepSceneProps> = ({
  sectionTag = "EXECUTION WORKFLOW",
  sectionTagState = "primary",
  title,
  subtitle,
  steps,
  sideNote,
  footerNote = "Sequential Protocol Execution • Step-by-Step Simulation",
  statusLabel = "PIPELINE SIMULATION",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Find active step index based on frame timeline
  let activeIndex = -1;
  for (let i = steps.length - 1; i >= 0; i--) {
    if (frame >= steps[i].startFrame) {
      activeIndex = i;
      break;
    }
  }

  const activeStep = activeIndex >= 0 ? steps[activeIndex] : steps[0];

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
            <Badge
              label={`STEP ${Math.max(1, activeIndex + 1)} OF ${steps.length}`}
              state="secondary"
              variant="outline"
            />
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
              ARCHITECTURE NOTE
            </Label>
            <div style={{ marginTop: 4, color: BASE_COLORS.text, fontSize: 15, lineHeight: 1.4 }}>
              {sideNote}
            </div>
          </div>
        )}
      </div>

      {/* Main Dual-Column Content Stage */}
      <div
        style={{
          position: "relative",
          width: "100%",
          flex: 1,
          margin: `${SPACING.md}px 0`,
          display: "flex",
          gap: SPACING.lg,
          boxSizing: "border-box",
        }}
      >
        {/* Left Column: Sequential Step Timeline Cards (52% width) */}
        <div
          style={{
            flex: "1 1 52%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: SPACING.sm,
            height: "100%",
          }}
        >
          {steps.map((step, idx) => {
            const isRevealed = frame >= step.startFrame;
            const isCurrent = idx === activeIndex;
            const isCompleted = activeIndex > idx;

            // Deterministic entrance animation using Remotion spring
            const animProgress = spring({
              frame: Math.max(0, frame - step.startFrame),
              fps,
              config: SPRING_PRESETS.snappy,
            });

            const opacity = isRevealed ? interpolate(animProgress, [0, 1], [0, 1]) : 0.35;
            const translateX = isRevealed ? interpolate(animProgress, [0, 1], [-20, 0]) : -20;

            const borderColor = isCurrent
              ? BASE_COLORS.primary
              : isCompleted
              ? `${BASE_COLORS.success}80`
              : `${BASE_COLORS.surfaceHover}80`;

            const bgColor = isCurrent
              ? `${BASE_COLORS.surface}F0`
              : isCompleted
              ? `${BASE_COLORS.surface}90`
              : `${BASE_COLORS.surfaceSubtle}60`;

            return (
              <div
                key={step.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: SPACING.md,
                  padding: `${SPACING.sm + 4}px ${SPACING.md}px`,
                  backgroundColor: bgColor,
                  borderRadius: RADIUS.lg,
                  border: `1.5px solid ${borderColor}`,
                  boxShadow: isCurrent
                    ? `0 0 20px ${BASE_COLORS.primary}20, inset 0 0 12px ${BASE_COLORS.primary}10`
                    : "none",
                  opacity,
                  transform: `translateX(${translateX}px)`,
                  boxSizing: "border-box",
                }}
              >
                {/* Step Number Circle */}
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isCurrent
                      ? BASE_COLORS.primary
                      : isCompleted
                      ? BASE_COLORS.success
                      : BASE_COLORS.surfaceHover,
                    color: isCurrent || isCompleted ? BASE_COLORS.background : BASE_COLORS.muted,
                    fontFamily: FONT_FAMILIES.code,
                    fontSize: FONT_SIZES.badge,
                    fontWeight: FONT_WEIGHTS.bold,
                    flexShrink: 0,
                    boxShadow: isCurrent ? `0 0 10px ${BASE_COLORS.primary}80` : "none",
                  }}
                >
                  {isCompleted ? "✓" : `0${step.stepNumber}`}
                </div>

                {/* Step Text Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 2 }}>
                    <span
                      style={{
                        fontFamily: FONT_FAMILIES.primary,
                        fontSize: FONT_SIZES.body,
                        fontWeight: isCurrent ? FONT_WEIGHTS.bold : FONT_WEIGHTS.semiBold,
                        color: isCurrent ? BASE_COLORS.text : isCompleted ? BASE_COLORS.text : BASE_COLORS.muted,
                      }}
                    >
                      {step.title}
                    </span>
                    {step.tag && (
                      <Badge
                        label={step.tag}
                        state={isCurrent ? step.tagState ?? "primary" : isCompleted ? "success" : "neutral"}
                        variant={isCurrent ? "solid" : "subtle"}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_FAMILIES.primary,
                      fontSize: 14,
                      lineHeight: 1.4,
                      color: isCurrent ? BASE_COLORS.text : BASE_COLORS.muted,
                    }}
                  >
                    {step.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Active Step Stage Visualizer (48% width) */}
        <div
          style={{
            flex: "1 1 48%",
            backgroundColor: `${BASE_COLORS.surfaceSubtle}90`,
            borderRadius: RADIUS.lg,
            border: `1px solid ${BASE_COLORS.surfaceHover}`,
            padding: SPACING.lg,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxSizing: "border-box",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Active Step Header Banner */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.md }}>
            <div style={{ display: "flex", alignItems: "center", gap: SPACING.sm }}>
              <Badge
                label={`ACTIVE PHASE: 0${activeStep.stepNumber}`}
                state="primary"
                variant="subtle"
              />
              <span
                style={{
                  fontFamily: FONT_FAMILIES.primary,
                  fontSize: FONT_SIZES.body,
                  fontWeight: FONT_WEIGHTS.bold,
                  color: BASE_COLORS.text,
                }}
              >
                {activeStep.title}
              </span>
            </div>
            <Label mono size="badge" variant="muted">
              LIVE SIMULATION
            </Label>
          </div>

          {/* Active Visual Slot / Code Panel Slot */}
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              position: "relative",
            }}
          >
            {activeStep.visual ? (
              activeStep.visual
            ) : activeStep.codeSnippet ? (
              <CodePanel
                code={activeStep.codeSnippet}
                language="typescript"
                title={`Step ${activeStep.stepNumber}: ${activeStep.title}`}
                style={{ width: "100%", maxHeight: 380 }}
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: SPACING.xl,
                  textAlign: "center",
                  gap: SPACING.md,
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    backgroundColor: `${BASE_COLORS.primary}20`,
                    border: `2px solid ${BASE_COLORS.primary}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_FAMILIES.code,
                    fontSize: 24,
                    fontWeight: FONT_WEIGHTS.bold,
                    color: BASE_COLORS.primary,
                    boxShadow: `0 0 24px ${BASE_COLORS.primary}40`,
                  }}
                >
                  0{activeStep.stepNumber}
                </div>
                <div style={{ color: BASE_COLORS.text, fontSize: 18, fontWeight: FONT_WEIGHTS.semiBold }}>
                  {activeStep.title}
                </div>
                <div style={{ color: BASE_COLORS.muted, fontSize: 15, maxWidth: 440, lineHeight: 1.5 }}>
                  {activeStep.description}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Execution Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: `1px solid ${BASE_COLORS.surfaceHover}`,
              paddingTop: SPACING.sm,
              marginTop: SPACING.md,
            }}
          >
            <Label mono size="badge" variant="muted">
              PIPELINE PROGRESS
            </Label>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              {steps.map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: i === activeIndex ? 24 : 8,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor:
                      i === activeIndex
                        ? BASE_COLORS.primary
                        : i < activeIndex
                        ? BASE_COLORS.success
                        : `${BASE_COLORS.surfaceHover}90`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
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
        <Label mono size="badge" variant="primary">
          {statusLabel}
        </Label>
      </div>
    </AbsoluteFill>
  );
};
