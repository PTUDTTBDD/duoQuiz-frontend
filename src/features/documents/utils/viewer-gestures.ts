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

