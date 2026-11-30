import React from "react";
import { AbsoluteFill } from "remotion";
import { BASE_COLORS, LAYOUT, SPACING } from "../theme";
import { Badge, InfoCard, Label, SceneTitle } from "../components";
import { FadeIn, ScaleIn } from "../components/effects";

export interface SummaryTakeaway {
  title: string;
  description: string;
  tag?: string;
  accentColor?: string;
}

export interface SummarySceneProps {
  sectionTag?: string;
  title?: string;
  subtitle?: string;
  takeaways: SummaryTakeaway[];
  architecturePreview?: React.ReactNode;
  footerNote?: string;
  style?: React.CSSProperties;
}

export const SummaryScene: React.FC<SummarySceneProps> = ({
  sectionTag = "KEY TAKEAWAYS",
  title = "Summary & Mental Model",
  subtitle = "3 core engineering principles to remember when designing this system at scale",
  takeaways,
  architecturePreview,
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
          <Badge label={sectionTag} state="success" variant="subtle" />
          <Label mono size="badge" variant="success">
            FINAL ARCHITECTURE RECAP
          </Label>
        </div>
        <SceneTitle
          title={title}
          subtitle={subtitle}
          animated
          startFrame={0}
        />
      </div>

      {/* Main Content Area */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: SPACING.lg,
          margin: `${SPACING.md}px 0`,
          flex: 1,
          justifyContent: "center",
        }}
      >
        {/* Optional Visual Architecture Snapshot */}
        {architecturePreview && (
          <FadeIn startFrame={8} durationInFrames={18}>
            <div
              style={{
                width: "100%",
                height: 220,
                backgroundColor: `${BASE_COLORS.surfaceSubtle}90`,
                border: `1px solid ${BASE_COLORS.surfaceHover}`,
                borderRadius: 14,
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              {architecturePreview}
            </div>
          </FadeIn>
        )}

        {/* 3 Columns Takeaway Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(takeaways.length, 3)}, 1fr)`,
            gap: SPACING.xl,
            width: "100%",
          }}
        >
          {takeaways.map((item, idx) => (
            <ScaleIn
              key={idx}
              startFrame={12 + idx * 6}
              initialScale={0.88}
              style={{ display: "flex" }}
            >
              <InfoCard
                title={item.title}
                description={item.description}
                accentColor={item.accentColor ?? (idx === 0 ? BASE_COLORS.primary : idx === 1 ? BASE_COLORS.secondary : BASE_COLORS.accent)}
                highlight={idx === 0}
                style={{
                  width: "100%",
                  height: "100%",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                }}
              >
                {item.tag && (
                  <div style={{ marginTop: "auto", paddingTop: SPACING.md }}>
                    <Badge label={item.tag} state="neutral" variant="outline" />
                  </div>
                )}
              </InfoCard>
            </ScaleIn>
          ))}
        </div>
      </div>

      {/* Bottom Footer */}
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
          {footerNote ?? "Minimal Tech Explainer • System Design Mental Models"}
        </Label>
        <Label mono size="badge" variant="success">
          READY FOR PRODUCTION
        </Label>
      </div>
    </AbsoluteFill>
  );
};
