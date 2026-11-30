import React from "react";
import { AbsoluteFill } from "remotion";
import { BASE_COLORS, LAYOUT, SPACING } from "../theme";
import { Badge, BadgeState, Label, SceneTitle } from "../components";
import { ScaleIn, Glow } from "../components/effects";

export interface IntroSceneProps {
  category?: string;
  categoryState?: BadgeState;
  title: string;
  subtitle?: string;
  badgeLabel?: string;
  illustration?: React.ReactNode;
  footerNote?: string;
  style?: React.CSSProperties;
}

export const IntroScene: React.FC<IntroSceneProps> = ({
  category = "SYSTEM DESIGN & ARCHITECTURE",
  categoryState = "secondary",
  title,
  subtitle,
  badgeLabel = "3-5 MIN EXPLAINER",
  illustration,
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
      {/* Top Header metadata bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: SPACING.md }}>
          <Badge label={category} state={categoryState} variant="subtle" />
          {badgeLabel && <Badge label={badgeLabel} state="primary" variant="outline" />}
        </div>
        <Label mono size="badge" variant="muted">
          MINIMAL TECH EXPLAINER
        </Label>
      </div>

      {/* Main Focus Area (Center Content) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: SPACING.xl,
          margin: "auto 0",
        }}
      >
        {illustration && (
          <Glow color={BASE_COLORS.primary} radius={32} intensity={0.4} pulseGlow>
            <ScaleIn startFrame={5} initialScale={0.85}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: SPACING.sm,
                }}
              >
                {illustration}
              </div>
            </ScaleIn>
          </Glow>
        )}

        <div style={{ maxWidth: 1200 }}>
          <SceneTitle
            title={title}
            subtitle={subtitle}
            align="center"
            animated
            startFrame={illustration ? 12 : 0}
          />
        </div>
      </div>

      {/* Bottom Footer bar */}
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
          {footerNote ?? "Production Architecture Series • 1920x1080 30FPS"}
        </Label>
        <Label mono size="badge" variant="secondary">
          HIGH SIGNAL • ZERO FLUFF
        </Label>
      </div>
    </AbsoluteFill>
  );
};
