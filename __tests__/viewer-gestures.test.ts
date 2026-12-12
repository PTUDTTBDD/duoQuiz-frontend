import {
  clampPanOffset,
  clampZoom,
  computeFittedPageSize,
  MAX_VIEWER_ZOOM,
  MIN_VIEWER_ZOOM,
  resolveSwipeDirection,
} from "@/features/documents/utils/viewer-gestures";

describe("viewer-gestures helpers", () => {
  it("clamps zoom scale cleanly between 1x and 4x", () => {
    expect(clampZoom(0.4)).toBe(MIN_VIEWER_ZOOM);
    expect(clampZoom(1)).toBe(1);
    expect(clampZoom(2.5)).toBe(2.5);
    expect(clampZoom(9)).toBe(MAX_VIEWER_ZOOM);
    expect(clampZoom(Number.NaN)).toBe(MIN_VIEWER_ZOOM);
  });

  it("clamps pan offset within scaled bounds and returns 0 when unzoomed", () => {
    expect(clampPanOffset(50, 300, 300, 1)).toBe(0);
    // At 2x scale, scaledWidth = 600, viewport = 300 -> maxOffset = 150
    expect(clampPanOffset(120, 300, 300, 2)).toBe(120);
    expect(clampPanOffset(260, 300, 300, 2)).toBe(150);
    expect(clampPanOffset(-260, 300, 300, 2)).toBe(-150);
  });

  it("resolves left swipe as next page and right swipe as previous page", () => {
    expect(resolveSwipeDirection(-80, -100, true, true)).toBe("next");
    expect(resolveSwipeDirection(-20, -600, true, true)).toBe("next");
    expect(resolveSwipeDirection(-80, -100, true, false)).toBe("none");

    expect(resolveSwipeDirection(80, 100, true, true)).toBe("prev");
    expect(resolveSwipeDirection(20, 600, true, true)).toBe("prev");
    expect(resolveSwipeDirection(80, 100, false, true)).toBe("none");

    expect(resolveSwipeDirection(25, 100, true, true)).toBe("none");
  });

  it("fits portrait and landscape pages inside the viewport while preserving aspect ratio", () => {
    const portrait = computeFittedPageSize(360, 600, 0.7);
    expect(portrait.width).toBe(360);
    expect(portrait.height).toBeLessThanOrEqual(600);

    const tallPortrait = computeFittedPageSize(500, 400, 0.7);
    expect(tallPortrait.height).toBe(400);
    expect(tallPortrait.width).toBe(280);
  });
});

