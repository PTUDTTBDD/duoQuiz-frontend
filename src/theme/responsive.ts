import { useMemo } from "react";
import { useWindowDimensions } from "react-native";

export type Breakpoint = "compact" | "mobile" | "tablet" | "tabletWide";

export interface ResponsiveMetrics {
  width: number;
  height: number;
  breakpoint: Breakpoint;
  isCompact: boolean;
  isTablet: boolean;
  isLandscape: boolean;
  horizontalPadding: number;
  formMaxWidth: number;
  contentMaxWidth: number;
  wideMaxWidth: number;
  sheetMaxWidth: number;
  bottomNavMaxWidth: number;
  gridColumns: number;
  otpBoxSize: number;
}

export function getResponsiveMetrics(width: number, height: number): ResponsiveMetrics {
  const safeWidth = Math.max(width, 320);
  const safeHeight = Math.max(height, 480);

  let breakpoint: Breakpoint = "mobile";
  if (safeWidth < 380) {
    breakpoint = "compact";
  } else if (safeWidth >= 1024) {
    breakpoint = "tabletWide";
  } else if (safeWidth >= 768) {
    breakpoint = "tablet";
  }

  const isCompact = breakpoint === "compact";
  const isTablet = breakpoint === "tablet" || breakpoint === "tabletWide";
  const isLandscape = safeWidth > safeHeight;

  const horizontalPadding =
    breakpoint === "compact"
      ? 16
      : breakpoint === "mobile"
        ? 20
        : breakpoint === "tablet"
          ? 28
          : 32;

  const formMaxWidth = breakpoint === "tabletWide" ? 520 : isTablet ? 480 : safeWidth;
  const contentMaxWidth = breakpoint === "tabletWide" ? 1120 : isTablet ? 960 : safeWidth;
  const wideMaxWidth = breakpoint === "tabletWide" ? 1200 : isTablet ? 1000 : safeWidth;
  const sheetMaxWidth = breakpoint === "tabletWide" ? 560 : isTablet ? 540 : safeWidth;
  const bottomNavMaxWidth = breakpoint === "tabletWide" ? 680 : isTablet ? 640 : safeWidth;
  const gridColumns = breakpoint === "tabletWide" ? 3 : breakpoint === "tablet" ? 2 : 1;

  // Keep 6 OTP boxes cleanly within the available form/card inner width
  const effectiveFormWidth = Math.min(safeWidth, formMaxWidth);
  const innerWidth = effectiveFormWidth - horizontalPadding * 2 - 40;
  const computedOtpSize = Math.floor((innerWidth - 5 * 8) / 6);
  const otpBoxSize = Math.max(40, Math.min(54, computedOtpSize));

  return {
    width: safeWidth,
    height: safeHeight,
    breakpoint,
    isCompact,
    isTablet,
    isLandscape,
    horizontalPadding,
    formMaxWidth,
    contentMaxWidth,
    wideMaxWidth,
    sheetMaxWidth,
    bottomNavMaxWidth,
    gridColumns,
    otpBoxSize,
  };
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  return useMemo(() => getResponsiveMetrics(width, height), [width, height]);
}

