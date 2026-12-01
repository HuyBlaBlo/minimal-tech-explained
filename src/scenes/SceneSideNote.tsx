import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_HEIGHTS,
  RADIUS,
  SPACING,
} from "../theme";
import { Label } from "../components";

export interface SceneSideNoteProps {
  heading: string;
  children: React.ReactNode;
  maxWidth?: number;
}

/**
 * Small right-aligned note card shown in the top-right header area of scene templates.
 */
export const SceneSideNote: React.FC<SceneSideNoteProps> = ({
  heading,
  children,
  maxWidth = 400,
}) => {
  return (
    <div
      style={{
        maxWidth,
        backgroundColor: BASE_COLORS.surface,
        border: `1px solid ${BASE_COLORS.surfaceHover}`,
        borderRadius: RADIUS.lg,
        padding: `${SPACING.sm}px ${SPACING.md}px`,
        textAlign: "right",
        boxSizing: "border-box",
      }}
    >
      <Label mono size="badge" variant="muted">
        {heading}
      </Label>
      <div
        style={{
          marginTop: SPACING.xxs,
          fontFamily: FONT_FAMILIES.primary,
          fontSize: FONT_SIZES.label,
          fontWeight: FONT_WEIGHTS.regular,
          lineHeight: LINE_HEIGHTS.normal,
          color: BASE_COLORS.text,
        }}
      >
        {children}
      </div>
    </div>
  );
};
