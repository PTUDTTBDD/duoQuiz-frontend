import { computeKeyboardScrollDelta, resolveKeyboardMetrics } from "@/lib/keyboard";

describe("keyboard scroll & metrics helpers", () => {
  it("computes positive scroll delta when input bottom + buffer is covered by keyboard", () => {
    const delta = computeKeyboardScrollDelta({
      inputY: 560,
      inputHeight: 72,
      keyboardTopY: 540,
      extraBuffer: 96,
    });
    // desiredBottomY = 560 + 72 + 96 = 728; delta = 728 - 540 = 188
    expect(delta).toBe(188);
  });

  it("returns 0 when input is already clearly above the keyboard with buffer", () => {
    const delta = computeKeyboardScrollDelta({
      inputY: 220,
      inputHeight: 72,
      keyboardTopY: 540,
      extraBuffer: 96,
    });
    // desiredBottomY = 388 <= 540
    expect(delta).toBe(0);
  });

  it("returns 0 when keyboardTopY or inputHeight is non-positive", () => {
    expect(
      computeKeyboardScrollDelta({ inputY: 500, inputHeight: 60, keyboardTopY: 0 })
    ).toBe(0);
    expect(
      computeKeyboardScrollDelta({ inputY: 500, inputHeight: 0, keyboardTopY: 540 })
    ).toBe(0);
  });

  it("prefers valid endCoordinates.screenY on Android Edge-to-Edge", () => {
    const metrics = resolveKeyboardMetrics({ height: 320, screenY: 560 }, 880);
    expect(metrics).toEqual({
      isVisible: true,
      height: 320,
      topY: 560,
    });
  });

  it("falls back to windowHeight - height when OEM reports invalid screenY", () => {
    const metrics = resolveKeyboardMetrics({ height: 300, screenY: 0 }, 840);
    expect(metrics).toEqual({
      isVisible: true,
      height: 300,
      topY: 540,
    });
  });

  it("returns hidden state when keyboard height is 0", () => {
    expect(resolveKeyboardMetrics({ height: 0, screenY: 840 }, 840)).toEqual({
      isVisible: false,
      height: 0,
      topY: 0,
    });
  });
});

