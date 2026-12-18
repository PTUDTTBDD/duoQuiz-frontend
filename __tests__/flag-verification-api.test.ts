const mockApiRequest = jest.fn();

jest.mock("@/api/client", () => {
  const actual = jest.requireActual("@/api/client");
  return {
    ...actual,
    apiRequest: (...args: unknown[]) => mockApiRequest(...args),
  };
});

import { flagQuestion } from "@/features/flags/api/flags.api";
import { createAttempt } from "@/features/quizzes/api/quizzes.api";

describe("flag verification frontend API contracts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sets extended 90s timeout on createAttempt to support lazy AI verification on retake", async () => {
    mockApiRequest.mockResolvedValue({
      attempt: { id: "att-1", quizSetId: "quiz-1", mode: "IMMEDIATE", totalQuestions: 10 },
      verificationSummary: { processedCount: 1, revisedCount: 1, confirmedCount: 0, failedCount: 0 },
      questions: [],
    });

    const res = await createAttempt("quiz-1", "IMMEDIATE");
    expect(mockApiRequest).toHaveBeenCalledWith("/quizzes/quiz-1/attempts", {
      method: "POST",
      body: JSON.stringify({ mode: "IMMEDIATE" }),
      timeoutMs: 90_000,
    });
    expect(res.verificationSummary?.revisedCount).toBe(1);
  });

  it("submits question flag and returns queued verification status", async () => {
    mockApiRequest.mockResolvedValue({
      flag: {
        id: "flag-1",
        questionId: "q-1",
        reasonCode: "WRONG_ANSWER",
        note: "Trang 5 ghi y = 2",
        verificationStatus: "PENDING",
        createdAt: "2026-12-17T02:00:00.000Z",
      },
      questionStatus: "UNDER_REVIEW",
      remainingVerifications: 3,
    });

    const res = await flagQuestion("q-1", {
      reasonCode: "WRONG_ANSWER",
      note: "Trang 5 ghi y = 2",
    });
    expect(mockApiRequest).toHaveBeenCalledWith("/questions/q-1/flags", {
      method: "POST",
      body: JSON.stringify({ reasonCode: "WRONG_ANSWER", note: "Trang 5 ghi y = 2" }),
    });
    expect(res.flag.verificationStatus).toBe("PENDING");
    expect(res.remainingVerifications).toBe(3);
  });
});

