import {
  computeBboxAutoZoomTransform,
  parseBboxParam,
} from "../src/features/documents/utils/viewer-gestures";

describe("Source Viewer bbox parsing & auto-zoom transform", () => {
  it("parses valid normalized bbox JSON and rejects malformed input", () => {
    expect(parseBboxParam(JSON.stringify({ x: 0.1, y: 0.2, width: 0.5, height: 0.15 }))).toEqual({
      x: 0.1,
      y: 0.2,
      width: 0.5,
      height: 0.15,
    });
    expect(parseBboxParam("not-json")).toBeNull();
    expect(parseBboxParam(JSON.stringify({ x: 0.1, y: 0.2, width: 0, height: 0.1 }))).toBeNull();
  });

  it("computes bounded zoom scale and clamped pan offsets centered toward the target bbox", () => {
    const topLeft = computeBboxAutoZoomTransform(
      { x: 0.05, y: 0.08, width: 0.4, height: 0.12 },
      340,
      480,
      360,
      540
    );
    expect(topLeft.scale).toBeGreaterThanOrEqual(1.6);
    expect(topLeft.scale).toBeLessThanOrEqual(3.0);
    // Top-left box requires positive translateX and positive translateY to pull into center
    expect(topLeft.translateX).toBeGreaterThan(0);
    expect(topLeft.translateY).toBeGreaterThan(0);

    const bottomRight = computeBboxAutoZoomTransform(
      { x: 0.55, y: 0.78, width: 0.4, height: 0.14 },
      340,
      480,
      360,
      540
    );
    expect(bottomRight.translateX).toBeLessThan(0);
    expect(bottomRight.translateY).toBeLessThan(0);
  });
});

