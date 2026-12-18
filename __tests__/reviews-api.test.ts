const mockApiRequest = jest.fn();

jest.mock("@/api/client", () => {
  const actual = jest.requireActual("@/api/client");
  return {
    ...actual,
    apiRequest: (...args: unknown[]) => mockApiRequest(...args),
  };
});

import { buildApiUrl } from "@/api/client";
import { getDueReviews, submitReviewAnswer } from "@/features/reviews/api/reviews.api";

describe("reviews API paths & buildApiUrl deduplication", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls /reviews/due and /reviews/:questionId/answer without duplicate /api/v1 prefix", async () => {
    mockApiRequest.mockResolvedValue({});

    await getDueReviews({ scope: "due", limit: 20 });
    expect(mockApiRequest).toHaveBeenCalledWith("/reviews/due?limit=20&scope=due");

    await submitReviewAnswer("q-123", { selectedIndex: 1, practiceEarly: true });
    expect(mockApiRequest).toHaveBeenCalledWith("/reviews/q-123/answer", {
      method: "POST",
      body: JSON.stringify({ selectedIndex: 1, practiceEarly: true }),
    });
  });

  it("prevents duplicate /api/v1 prefix in buildApiUrl even if caller passes it", () => {
    expect(buildApiUrl("http://localhost:4000/api/v1", "/reviews/due")).toBe(
      "http://localhost:4000/api/v1/reviews/due",
    );
    expect(buildApiUrl("http://localhost:4000/api/v1/", "/api/v1/reviews/due?limit=20")).toBe(
      "http://localhost:4000/api/v1/reviews/due?limit=20",
    );
  });
});

