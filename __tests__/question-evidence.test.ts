import {
  formatEvidenceBannerTitle,
  resolveQuestionEvidenceSummary,
} from "@/features/documents/utils/question-evidence";
import type { AttemptReviewItem } from "@/features/quizzes/api/quizzes.api";

const SAMPLE_REVIEW: AttemptReviewItem[] = [
  {
    questionId: "q-1",
    questionText: "Đạo hàm của $f(x) = x^2$ là gì?",
    options: ["$x$", "$2x$", "$x^2$", "$2$"],
    difficulty: "easy",
    correctIndex: 1,
    selectedIndex: 1,
    isCorrect: true,
    explanation: "Áp dụng công thức $(x^n)' = n x^{n-1}$.",
    sources: [],
    mediaAssets: [],
    sourceUnavailableReason: null,
  },
  {
    questionId: "q-2",
    questionText: "Bạo lực học đường được định nghĩa như thế nào?",
    options: ["Xung đột ngoài xã hội", "Vi phạm quy chế thi", "Hành vi cố ý gây tổn hại", "Áp lực học tập"],
    difficulty: "medium",
    correctIndex: 2,
    selectedIndex: 0,
    isCorrect: false,
    explanation: "Theo báo cáo ở trang 9.",
    sources: [],
    mediaAssets: [],
    sourceUnavailableReason: null,
  },
  {
    questionId: "q-3",
    questionText: "Tiệm cận ngang của đồ thị hàm số là đường nào?",
    options: ["$y = 1$", "$y = -2$", "$x = 1$", "$x = -2$"],
    difficulty: "hard",
    correctIndex: 1,
    selectedIndex: null,
    isCorrect: false,
    explanation: "Giới hạn tại vô cực bằng -2.",
    sources: [],
    mediaAssets: [],
    sourceUnavailableReason: null,
  },
];

describe("question-evidence utils", () => {
  it("returns null when questionId is missing or not found in review", () => {
    expect(resolveQuestionEvidenceSummary({ review: SAMPLE_REVIEW })).toBeNull();
    expect(
      resolveQuestionEvidenceSummary({ review: SAMPLE_REVIEW, questionId: "unknown" })
    ).toBeNull();
  });

  it("extracts question and correct option with no wrong option when user answered correctly", () => {
    const result = resolveQuestionEvidenceSummary({
      review: SAMPLE_REVIEW,
      questionId: "q-1",
      questionNumber: 1,
    });

    expect(result).toEqual({
      questionId: "q-1",
      questionNumber: 1,
      questionText: "Đạo hàm của $f(x) = x^2$ là gì?",
      status: "correct",
      correctOption: { index: 1, letter: "B", text: "$2x$" },
      wrongSelectedOption: null,
    });
  });

  it("extracts both correct option and wrong selected option when user answered incorrectly", () => {
    const result = resolveQuestionEvidenceSummary({
      review: SAMPLE_REVIEW,
      questionId: "q-2",
      questionNumber: 9,
    });

    expect(result).toEqual({
      questionId: "q-2",
      questionNumber: 9,
      questionText: "Bạo lực học đường được định nghĩa như thế nào?",
      status: "wrong",
      correctOption: { index: 2, letter: "C", text: "Hành vi cố ý gây tổn hại" },
      wrongSelectedOption: { index: 0, letter: "A", text: "Xung đột ngoài xã hội" },
    });
  });

  it("handles unanswered questions cleanly and falls back to 1-based review index", () => {
    const result = resolveQuestionEvidenceSummary({
      review: SAMPLE_REVIEW,
      questionId: "q-3",
    });

    expect(result).toMatchObject({
      questionId: "q-3",
      questionNumber: 3,
      status: "unanswered",
      correctOption: { index: 1, letter: "B", text: "$y = -2$" },
      wrongSelectedOption: null,
    });
  });

  it("replaces raw storage key filenames with the original PDF filename in banner title", () => {
    expect(
      formatEvidenceBannerTitle({
        sourceLabel: "Nguồn câu 9 · users_6a70842c-c35a-4b11-901a-source.pdf · Trang 9",
        documentFilename: "Bao_cao_bao_luc_hoc_duong.pdf",
        questionNumber: 9,
        pageNumber: 9,
      })
    ).toBe("Nguồn câu 9 · Bao_cao_bao_luc_hoc_duong.pdf · Trang 9");

    expect(
      formatEvidenceBannerTitle({
        sourceLabel: "Nguồn câu 9 · users_6a70842c-c35a-4b11 · Trang 9",
        documentFilename: "Slide_Chuong_1.pdf",
        pageNumber: 9,
      })
    ).toBe("Nguồn câu 9 · Slide_Chuong_1.pdf · Trang 9");
  });
});
