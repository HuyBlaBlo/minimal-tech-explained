import React from "react";
import {
  BASE_COLORS,
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  RADIUS,
  SEMANTIC_COLORS,
  SHADOWS,
} from "../../theme";
import {
  DataflowCommonProps,
  bodyText,
  mutedText,
  toneLook,
  useDataflowLook,
} from "./common";
import { TechIcon } from "./TechIcon";

export interface BrowserWindowProps extends DataflowCommonProps {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Tab title (free text). */
  tabLabel?: string;
  /** Address text. With `typeStart` it is typed out; without, it is shown whole. Free text. */
  addressText?: string;
  /** Frame the address starts to type. */
  typeStart?: number;
  /** Characters typed per frame (default 0.5). */
  charsPerFrame?: number;
  /** Content slot (absolute children are positioned relative to the content area's top-left). */
  children?: React.ReactNode;
}

export const BROWSER_TAB_H = 56;
export const BROWSER_BAR_H = 64;
/** Height of the chrome (tab strip + address bar) above the content area. */
export const BROWSER_CHROME_H = BROWSER_TAB_H + BROWSER_BAR_H;

/**
 * A generic browser window: tab strip, address bar (optionally typing), and a content slot. Client role
 * (white outline). Drawn from original shapes; no real browser UI or logo is imitated.
 */
export const BrowserWindow: React.FC<BrowserWindowProps> = ({
  left,
  top,
  width,
  height,
  tabLabel = "Page",
  addressText,
  typeStart,
  charsPerFrame = 0.5,
  children,
  ...common
}) => {
  const { frame, presence, e } = useDataflowLook(common);
  if (presence <= 0.001) {
    return null;
  }
  const look = toneLook("client", e);
  const typed =
    addressText === undefined
      ? ""
      : typeStart === undefined
        ? addressText
        : addressText.slice(
            0,
            Math.max(0, Math.floor((frame - typeStart) * charsPerFrame)),
          );
  const caret =
    typeStart !== undefined && typed.length < (addressText?.length ?? 0)
      ? true
      : Math.floor(frame / 15) % 2 === 0 &&
        typeStart !== undefined &&
        frame >= typeStart;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        opacity: presence,
        ["--flow-node" as string]: "1",
      }}
    >
      <div
        data-browser-window=""
        style={{
          width,
          height,
          boxSizing: "border-box",
          border: `2px solid ${look.line}`,
          borderRadius: RADIUS.xl,
          backgroundColor: BASE_COLORS.background,
          boxShadow: SHADOWS.card,
          overflow: "hidden",
          position: "relative",
          filter: look.glow,
        }}
      >
        <div
          style={{
            height: BROWSER_TAB_H,
            display: "flex",
            alignItems: "flex-end",
            gap: 14,
            padding: "0 18px",
            backgroundColor: BASE_COLORS.surfaceSubtle,
          }}
        >
          <div style={{ display: "flex", gap: 8, alignSelf: "center" }}>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 14,
                  border: `2px solid ${mutedText(e)}`,
                  boxSizing: "border-box",
                }}
              />
            ))}
          </div>
          <div
            style={{
              height: 42,
              padding: "0 20px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              borderRadius: `${RADIUS.md}px ${RADIUS.md}px 0 0`,
              backgroundColor: BASE_COLORS.surface,
              fontFamily: FONT_FAMILIES.primary,
              fontSize: FONT_SIZES.label,
              fontWeight: FONT_WEIGHTS.semiBold,
              color: bodyText(e),
              whiteSpace: "nowrap",
            }}
          >
            <TechIcon name="document" size={24} color={look.ink} />
            {tabLabel}
          </div>
        </div>
        <div
          style={{
            height: BROWSER_BAR_H,
            display: "flex",
            alignItems: "center",
            padding: "0 18px",
            backgroundColor: BASE_COLORS.surface,
            borderBottom: `1.5px solid ${SEMANTIC_COLORS.borderDefault}`,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 42,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 16px",
              borderRadius: RADIUS.full,
              border: `1.5px solid ${SEMANTIC_COLORS.borderDefault}`,
              backgroundColor: BASE_COLORS.background,
              fontFamily: FONT_FAMILIES.code,
              fontSize: FONT_SIZES.label,
              fontWeight: FONT_WEIGHTS.medium,
              color: bodyText(e),
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <TechIcon name="search" size={24} color={mutedText(e)} />
            <span>{typed}</span>
            {caret && (
              <span
                style={{
                  width: 2,
                  height: 26,
                  backgroundColor: look.ink,
                  display: "inline-block",
                }}
              />
            )}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: BROWSER_CHROME_H,
            right: 0,
            bottom: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
