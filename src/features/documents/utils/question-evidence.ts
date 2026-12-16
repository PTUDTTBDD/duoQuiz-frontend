import type { AttemptReviewItem } from "@/features/quizzes/api/quizzes.api";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export type EvidenceAnswerStatus = "correct" | "wrong" | "unanswered";

export interface EvidenceOptionDisplay {
  index: number;
  letter: string;
  text: string;
}

export interface QuestionEvidenceSummary {
  questionId: string;
  questionNumber: number;
  questionText: string;
  status: EvidenceAnswerStatus;
  correctOption: EvidenceOptionDisplay;
  wrongSelectedOption: EvidenceOptionDisplay | null;
}

function getOptionLetter(index: number): string {
  return OPTION_LETTERS[index] ?? String.fromCharCode(65 + Math.max(0, index));
}

export function resolveQuestionEvidenceSummary(params: {
  review: readonly AttemptReviewItem[];
  questionId?: string;
  questionNumber?: number;
}): QuestionEvidenceSummary | null {
  const { review, questionId, questionNumber } = params;
  if (!questionId || review.length === 0) return null;

  const matchedIndex = review.findIndex((item) => item.questionId === questionId);
  if (matchedIndex < 0) return null;

  const item = review[matchedIndex];
  const resolvedNumber =
    typeof questionNumber === "number" && Number.isFinite(questionNumber) && questionNumber > 0
      ? Math.floor(questionNumber)
      : matchedIndex + 1;

  const safeCorrectIndex =
    item.correctIndex >= 0 && item.correctIndex < item.options.length ? item.correctIndex : 0;

  const correctOption: EvidenceOptionDisplay = {
    index: safeCorrectIndex,
    letter: getOptionLetter(safeCorrectIndex),
    text: item.options[safeCorrectIndex] ?? "",
  };

  let status: EvidenceAnswerStatus = "unanswered";
  let wrongSelectedOption: EvidenceOptionDisplay | null = null;

  if (item.isCorrect) {
    status = "correct";
  } else if (
    item.selectedIndex !== null &&
    item.selectedIndex >= 0 &&
    item.selectedIndex < item.options.length
  ) {
    status = "wrong";
    if (item.selectedIndex !== safeCorrectIndex) {
      wrongSelectedOption = {
        index: item.selectedIndex,
        letter: getOptionLetter(item.selectedIndex),
        text: item.options[item.selectedIndex] ?? "",
      };
    }
  }

  return {
    questionId: item.questionId,
    questionNumber: resolvedNumber,
    questionText: item.questionText,
    status,
    correctOption,
    wrongSelectedOption,
  };
}

/**
 * Chuẩn hóa tiêu đề banner nguồn: nếu chuỗi chứa mã lưu trữ kỹ thuật (ví dụ `users_<uuid>...`),
 * tự động thay bằng tên tệp PDF gốc thân thiện từ metadata tài liệu.
 */
export function formatEvidenceBannerTitle(params: {
  sourceLabel?: string;
  documentFilename?: string | null;
  questionNumber?: number;
  pageNumber: number;
}): string {
  const { sourceLabel, documentFilename, questionNumber, pageNumber } = params;
  const cleanName = documentFilename?.trim();

  if (questionNumber && questionNumber > 0 && cleanName) {
    return `Nguồn câu ${questionNumber} · ${cleanName} · Trang ${pageNumber}`;
  }

  if (sourceLabel) {
    const looksLikeStorageKey = /\busers_[0-9a-f-]{8,}/i.test(sourceLabel);
    if (looksLikeStorageKey && cleanName) {
      return sourceLabel.replace(/\busers_[^\s·]+/gi, cleanName);
    }
    return sourceLabel;
  }

  if (cleanName) {
    return `${cleanName} · Trang ${pageNumber}`;
  }

  return `Đoạn nguồn · Trang ${pageNumber}`;
}

