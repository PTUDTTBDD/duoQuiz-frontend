export const MIN_VIEWER_ZOOM = 1;
export const MAX_VIEWER_ZOOM = 4;
export const DOUBLE_TAP_ZOOM = 2.2;
export const SWIPE_DISTANCE_THRESHOLD = 60;
export const SWIPE_VELOCITY_THRESHOLD = 500;

export function clampZoom(scale: number): number {
  "worklet";
  if (!Number.isFinite(scale)) return MIN_VIEWER_ZOOM;
  return Math.max(MIN_VIEWER_ZOOM, Math.min(MAX_VIEWER_ZOOM, scale));
}

export function clampPanOffset(
  offset: number,
  contentSize: number,
  viewportSize: number,
  scale: number
): number {
  "worklet";
  const scaledSize = contentSize * scale;
  const maxOffset = Math.max(0, (scaledSize - viewportSize) / 2);
  if (maxOffset <= 0) return 0;
  return Math.max(-maxOffset, Math.min(maxOffset, offset));
}

export type SwipePageDirection = "next" | "prev" | "none";

/**
 * Xác định hướng chuyển trang từ cử chỉ vuốt ngang khi ở mức zoom 1x:
 * - Vuốt sang trái (translationX âm / velocityX âm) -> trang sau ("next")
 * - Vuốt sang phải (translationX dương / velocityX dương) -> trang trước ("prev")
 */
export function resolveSwipeDirection(
  translationX: number,
  velocityX: number,
  hasPrev: boolean,
  hasNext: boolean
): SwipePageDirection {
  "worklet";
  const swipedLeft =
    translationX <= -SWIPE_DISTANCE_THRESHOLD || velocityX <= -SWIPE_VELOCITY_THRESHOLD;
  if (swipedLeft && hasNext) {
    return "next";
  }
  const swipedRight =
    translationX >= SWIPE_DISTANCE_THRESHOLD || velocityX >= SWIPE_VELOCITY_THRESHOLD;
  if (swipedRight && hasPrev) {
    return "prev";
  }
  return "none";
}

export interface FittedImageSize {
  width: number;
  height: number;
}

export interface NormalizedBBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function parseBboxParam(raw?: string | null): NormalizedBBox | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<NormalizedBBox>;
    if (
      typeof parsed.x === "number" &&
      typeof parsed.y === "number" &&
      typeof parsed.width === "number" &&
      typeof parsed.height === "number" &&
      Number.isFinite(parsed.x) &&
      Number.isFinite(parsed.y) &&
      Number.isFinite(parsed.width) &&
      Number.isFinite(parsed.height) &&
      parsed.width > 0 &&
      parsed.height > 0
    ) {
      return {
        x: Math.max(0, Math.min(1, parsed.x)),
        y: Math.max(0, Math.min(1, parsed.y)),
        width: Math.max(0.01, Math.min(1, parsed.width)),
        height: Math.max(0.01, Math.min(1, parsed.height)),
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function computeBboxAutoZoomTransform(
  bbox: NormalizedBBox,
  fittedWidth: number,
  fittedHeight: number,
  viewportWidth: number,
  viewportHeight: number
): { scale: number; translateX: number; translateY: number } {
  const safeFittedW = Math.max(120, fittedWidth);
  const safeFittedH = Math.max(180, fittedHeight);
  const safeViewW = Math.max(120, viewportWidth);
  const safeViewH = Math.max(180, viewportHeight);

  const boxPixelW = Math.max(24, bbox.width * safeFittedW);
  const boxPixelH = Math.max(24, bbox.height * safeFittedH);

  const scaleX = (safeViewW * 0.8) / boxPixelW;
  const scaleY = (safeViewH * 0.65) / boxPixelH;
  const targetScale = clampZoom(Math.max(1.6, Math.min(3.0, Math.min(scaleX, scaleY))));

  const cx = (bbox.x + bbox.width / 2 - 0.5) * safeFittedW;
  const cy = (bbox.y + bbox.height / 2 - 0.5) * safeFittedH;

  const translateX = clampPanOffset(-cx * targetScale, safeFittedW, safeViewW, targetScale);
  const translateY = clampPanOffset(-cy * targetScale, safeFittedH, safeViewH, targetScale);

  return {
    scale: Number(targetScale.toFixed(2)),
    translateX: Math.round(translateX),
    translateY: Math.round(translateY),
  };
}

export function computeFittedPageSize(
  viewportWidth: number,
  viewportHeight: number,
  aspectRatio: number
): FittedImageSize {
  const safeW = Math.max(120, viewportWidth);
  const safeH = Math.max(180, viewportHeight);
  const safeRatio = Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : 0.72;

  let width = safeW;
  let height = width / safeRatio;
  if (height > safeH) {
    height = safeH;
    width = height * safeRatio;
  }
  return {
    width: Math.round(width),
    height: Math.round(height),
  };
}

