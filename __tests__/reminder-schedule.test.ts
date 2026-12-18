import {
  buildReminderContent,
  buildReminderFireKey,
  computeNextReminderDate,
  computeStudyReminderPlan,
  formatCountdownToReminder,
  formatNextDueLabel,
  formatReminderTime,
  parseReminderTime,
  resolveNotificationTargetRoute,
} from "@/features/notifications/reminder-schedule";

describe("reminder-schedule real-time local clock logic", () => {
  it("parses and formats 24h HH:MM safely with wraparound", () => {
    expect(parseReminderTime("08:05")).toEqual({ hour: 8, minute: 5 });
    expect(parseReminderTime("invalid")).toEqual({ hour: 20, minute: 0 });
    expect(formatReminderTime(24, 0)).toBe("00:00");
    expect(formatReminderTime(-1, -1)).toBe("23:59");
    expect(formatReminderTime(20, 5)).toBe("20:05");
  });

  it("schedules today at HH:MM when due cards exist and local clock has not passed HH:MM", () => {
    const now = new Date(2026, 11, 17, 14, 30, 0, 0); // 17 Dec 2026 14:30 local
    const next = computeNextReminderDate({
      now,
      time: "20:00",
      dueSummary: { totalCards: 5, dueCount: 3, nextDueAt: null },
    });

    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(11);
    expect(next.getDate()).toBe(17);
    expect(next.getHours()).toBe(20);
    expect(next.getMinutes()).toBe(0);
    expect(formatCountdownToReminder(next, now)).toBe("Hôm nay 20:00 (còn 5 giờ 30 phút)");
  });

  it("rolls to tomorrow at HH:MM when today HH:MM has already passed", () => {
    const now = new Date(2026, 11, 17, 21, 10, 0, 0);
    const next = computeNextReminderDate({
      now,
      time: "20:00",
      dueSummary: { totalCards: 5, dueCount: 2, nextDueAt: null },
    });

    expect(next.getDate()).toBe(18);
    expect(next.getHours()).toBe(20);
    expect(next.getMinutes()).toBe(0);
    expect(formatCountdownToReminder(next, now)).toBe("Ngày mai lúc 20:00");
  });

  it("defers reminder to the next upcoming due card day when today has zero due cards", () => {
    const now = new Date(2026, 11, 17, 10, 0, 0, 0);
    const threeDaysLater = new Date(2026, 11, 20, 9, 15, 0, 0).toISOString();

    const next = computeNextReminderDate({
      now,
      time: "20:00",
      dueSummary: { totalCards: 4, dueCount: 0, nextDueAt: threeDaysLater },
    });

    expect(next.getDate()).toBe(20);
    expect(next.getHours()).toBe(20);
    expect(next.getMinutes()).toBe(0);
    expect(formatCountdownToReminder(next, now)).toBe("20/12 lúc 20:00");
  });

  it("allows scheduling today when user explicitly saved a time even if dueCount is zero", () => {
    const now = new Date(2026, 11, 17, 13, 25, 55, 0); // 5 seconds before 13:26
    const threeDaysLater = new Date(2026, 11, 20, 9, 15, 0, 0).toISOString();

    const plan = computeStudyReminderPlan({
      now,
      time: "13:26",
      dueSummary: { totalCards: 4, dueCount: 0, nextDueAt: threeDaysLater },
      allowTodayOverride: true,
      backupDays: 4,
    });

    expect(plan).toHaveLength(5);
    expect(plan[0]).toMatchObject({
      slotIndex: 0,
      isBackupDay: false,
      isExplicitTodayOverride: true,
    });
    expect(plan[0].fireAt.getDate()).toBe(17);
    expect(plan[0].fireAt.getHours()).toBe(13);
    expect(plan[0].fireAt.getMinutes()).toBe(26);

    // Backup slots resume from the real nextDueAt day (20/12) instead of zero-due intermediate days
    expect(plan[1].fireAt.getDate()).toBe(20);
    expect(plan[2].fireAt.getDate()).toBe(21);
    expect(plan[3].fireAt.getDate()).toBe(22);
    expect(plan[4].fireAt.getDate()).toBe(23);

    const overrideCopy = buildReminderContent({
      dueCount: 0,
      totalCards: 4,
      firstName: "Công",
      isExplicitTodayOverride: true,
    });
    expect(overrideCopy.body).toContain("ôn sớm");
    expect(buildReminderFireKey("u-1", plan[0].fireAt)).toBe("u-1:2026-12-17:13:26");
  });

  it("builds dynamic notification text with exact due count and formats nextDueLabel", () => {
    const content = buildReminderContent({ dueCount: 6, totalCards: 10, firstName: "Công" });
    expect(content.title).toContain("Công");
    expect(content.body).toContain("6 câu hỏi");

    const now = new Date(2026, 11, 17, 10, 0, 0, 0);
    const tomorrow = new Date(2026, 11, 18, 15, 30, 0, 0).toISOString();
    expect(formatNextDueLabel(tomorrow, now)).toBe("Ngày mai lúc 15:30");
  });

  it("blocks notification deep-links when logged out or when userId mismatches active account", () => {
    expect(
      resolveNotificationTargetRoute({
        payload: { route: "/review/session", userId: "user-A" },
        activeUserId: null,
      }),
    ).toBeNull();

    expect(
      resolveNotificationTargetRoute({
        payload: { route: "/review/session", userId: "user-A" },
        activeUserId: "user-B",
      }),
    ).toBeNull();

    expect(
      resolveNotificationTargetRoute({
        payload: { route: "/review/session", userId: "user-A" },
        activeUserId: "user-A",
      }),
    ).toBe("/review/session");
  });
});

