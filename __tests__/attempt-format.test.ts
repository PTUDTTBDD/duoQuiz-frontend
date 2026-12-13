import {
  formatAttemptDateTime,
  formatAttemptModeLabel,
  formatQuizAchievementSummary,
} from "@/features/quizzes/utils/attempt-format";

describe("attempt-format helpers", () => {
  it("formats achievement summary for untouched, in-progress and completed quizzes", () => {
    expect(formatQuizAchievementSummary(undefined)).toBe("Chưa làm bài");
    expect(
      formatQuizAchievementSummary({
        completedCount: 0,
        inProgressAttemptId: "att-1",
        bestScore: null,
        bestTotalQuestions: null,
        bestPercent: null,
        lastAttemptAt: null,
      })
    ).toBe("Có lượt làm dở");

    expect(
      formatQuizAchievementSummary({
        completedCount: 3,
        inProgressAttemptId: null,
        bestScore: 18,
        bestTotalQuestions: 20,
        bestPercent: 90,
        lastAttemptAt: "2026-12-13T10:30:00.000Z",
      })
    ).toBe("Điểm cao nhất: 18/20 (90%) · 3 lượt làm");
  });

  it("formats attempt mode labels and timestamps cleanly", () => {
    expect(formatAttemptModeLabel("IMMEDIATE")).toBe("Xem đáp án ngay");
    expect(formatAttemptModeLabel("REVIEW_AFTER_SUBMIT")).toBe("Thi thử · Review cuối bài");
    expect(formatAttemptDateTime("2026-12-13T08:05:00.000Z")).toMatch(/^\d{2}\/\d{2}\/2026 · \d{2}:\d{2}$/);
  });
});

