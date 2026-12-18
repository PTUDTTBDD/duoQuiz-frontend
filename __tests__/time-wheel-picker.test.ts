import {
  getMiddleLoopIndex,
  getWheelVisualTier,
  normalizeCyclicValue,
  resolveWheelSelection,
} from "@/components/ui/TimeWheelPicker/TimeWheelPicker";
import { WHEEL_ITEM_HEIGHT } from "@/components/ui/TimeWheelPicker/TimeWheelPicker.styles";

describe("TimeWheelPicker cyclic wheel helpers", () => {
  it("normalizes cyclic hour (0-23) and minute (0-59) values cleanly", () => {
    expect(normalizeCyclicValue(0, 24)).toBe(0);
    expect(normalizeCyclicValue(24, 24)).toBe(0);
    expect(normalizeCyclicValue(-1, 24)).toBe(23);
    expect(normalizeCyclicValue(60, 60)).toBe(0);
    expect(normalizeCyclicValue(-1, 60)).toBe(59);
  });

  it("places initial value in the middle loop copy for seamless infinite scrolling", () => {
    expect(getMiddleLoopIndex(5, 24)).toBe(29);
    expect(getMiddleLoopIndex(55, 60)).toBe(115);
  });

  it("snaps scroll offsets to the nearest item and resolves the cyclic value", () => {
    // 29 * 44 = 1276 -> hour 05
    expect(resolveWheelSelection(29 * WHEEL_ITEM_HEIGHT + 10, 24)).toEqual({
      loopIndex: 29,
      value: 5,
    });
    // Cross upper boundary past 23 into 00 of 3rd copy (index 48 -> value 0)
    expect(resolveWheelSelection(48 * WHEEL_ITEM_HEIGHT, 24)).toEqual({
      loopIndex: 48,
      value: 0,
    });
    // Clamp negative overscroll to index 0
    expect(resolveWheelSelection(-50, 24)).toEqual({
      loopIndex: 0,
      value: 0,
    });
  });

  it("returns graduated font sizes and opacities for center, adjacent, and outer rows", () => {
    expect(getWheelVisualTier(0)).toEqual({ fontSize: 28, fontWeight: "800", opacity: 1 });
    expect(getWheelVisualTier(1)).toEqual({ fontSize: 22, fontWeight: "600", opacity: 0.58 });
    expect(getWheelVisualTier(-1)).toEqual({ fontSize: 22, fontWeight: "600", opacity: 0.58 });
    expect(getWheelVisualTier(2)).toEqual({ fontSize: 17, fontWeight: "500", opacity: 0.28 });
    expect(getWheelVisualTier(-2)).toEqual({ fontSize: 17, fontWeight: "500", opacity: 0.28 });
  });
});

