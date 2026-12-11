import { getResponsiveMetrics } from "@/theme/responsive";

describe("responsive layout metrics (mobile & tablet)", () => {
  it("computes compact breakpoint for small mobile screens (360x640)", () => {
    const m = getResponsiveMetrics(360, 640);
    expect(m.breakpoint).toBe("compact");
    expect(m.isCompact).toBe(true);
    expect(m.isTablet).toBe(false);
    expect(m.horizontalPadding).toBe(16);
    expect(m.gridColumns).toBe(1);
    expect(m.otpBoxSize).toBeGreaterThanOrEqual(40);
    expect(m.otpBoxSize * 6 + 5 * 8).toBeLessThanOrEqual(360);
  });

  it("computes standard mobile metrics (390x844)", () => {
    const m = getResponsiveMetrics(390, 844);
    expect(m.breakpoint).toBe("mobile");
    expect(m.isCompact).toBe(false);
    expect(m.isTablet).toBe(false);
    expect(m.horizontalPadding).toBe(20);
    expect(m.gridColumns).toBe(1);
  });

  it("computes portrait tablet metrics with centered form and 2-column grid (768x1024)", () => {
    const m = getResponsiveMetrics(768, 1024);
    expect(m.breakpoint).toBe("tablet");
    expect(m.isTablet).toBe(true);
    expect(m.isLandscape).toBe(false);
    expect(m.horizontalPadding).toBe(28);
    expect(m.formMaxWidth).toBe(480);
    expect(m.sheetMaxWidth).toBe(540);
    expect(m.bottomNavMaxWidth).toBe(640);
    expect(m.gridColumns).toBe(2);
  });

  it("computes wide landscape tablet metrics with 3-column grid (1024x768)", () => {
    const m = getResponsiveMetrics(1024, 768);
    expect(m.breakpoint).toBe("tabletWide");
    expect(m.isTablet).toBe(true);
    expect(m.isLandscape).toBe(true);
    expect(m.horizontalPadding).toBe(32);
    expect(m.formMaxWidth).toBe(520);
    expect(m.gridColumns).toBe(3);
  });
});

