import type { AppColors } from "@/theme/colors";

export type QuizPaletteMode = "IMMEDIATE" | "REVIEW_AFTER_SUBMIT";

export type PreSubmitFilter =
  | "all"
  | "answered"
  | "unanswered"
  | "flagged_unanswered"
  | "flagged";

export interface PaletteAnswerLike {
  selectedIndex: number;
  isCorrect?: boolean | null;
}

export type PaletteCellVariant =
  | "correct"
  | "correct-current"
  | "wrong"
  | "wrong-current"
  | "answered"
  | "answered-current"
  | "current-unanswered"
  | "unanswered";

export interface PaletteCellVisual {
  variant: PaletteCellVariant;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  borderWidth: number;
  showCurrentIndicator: boolean;
}

export interface PaletteStats {
  total: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  flaggedCount: number;
  flaggedUnansweredCount: number;
}

export function getPaletteColumnCount(isTablet: boolean): number {
  return isTablet ? 10 : 5;
}

/**
 * Chia danh sách phần tử bất kỳ thành từng hàng có đúng `columns` ô (điền `null` cho ô trống cuối hàng)
 * để lưới luôn giãn đều 100% chiều ngang mà không kéo giãn ô lẻ.
 */
export function chunkItemsIntoGrid<T>(
  items: readonly T[],
  columns: number,
): Array<Array<T | null>> {
  const safeCols = Math.max(1, Math.floor(columns));
  if (items.length === 0) return [];

  const rows: Array<Array<T | null>> = [];
  for (let start = 0; start < items.length; start += safeCols) {
    const row: Array<T | null> = [];
    for (let offset = 0; offset < safeCols; offset += 1) {
      const idx = start + offset;
      row.push(idx < items.length ? items[idx] : null);
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Chia danh sách chỉ số câu hỏi (0..totalQuestions-1) thành từng hàng có độ dài cố định `columns`.
 */
export function chunkQuestionIndices(
  totalQuestions: number,
  columns: number,
): Array<Array<number | null>> {
  const safeTotal = Math.max(0, Math.floor(totalQuestions));
  if (safeTotal === 0) return [];
  const indices = Array.from({ length: safeTotal }, (_, i) => i);
  return chunkItemsIntoGrid(indices, columns);
}

export function resolveQuestionCellVisual(params: {
  mode: QuizPaletteMode;
  isCurrent: boolean;
  answer?: PaletteAnswerLike;
  colors: AppColors;
}): PaletteCellVisual {
  const { mode, isCurrent, answer, colors } = params;

  if (mode === "IMMEDIATE") {
    if (answer && answer.isCorrect === true) {
      return {
        variant: isCurrent ? "correct-current" : "correct",
        backgroundColor: colors.successSoft,
        borderColor: colors.success,
        textColor: colors.success,
        borderWidth: isCurrent ? 2.5 : 1.5,
        showCurrentIndicator: isCurrent,
      };
    }

    if (answer && answer.isCorrect === false) {
      return {
        variant: isCurrent ? "wrong-current" : "wrong",
        backgroundColor: colors.errorSoft,
        borderColor: colors.error,
        textColor: colors.error,
        borderWidth: isCurrent ? 2.5 : 1.5,
        showCurrentIndicator: isCurrent,
      };
    }

    if (isCurrent) {
      return {
        variant: "current-unanswered",
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        textColor: colors.onPrimary,
        borderWidth: 2,
        showCurrentIndicator: false,
      };
    }

    return {
      variant: "unanswered",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      textColor: colors.primary,
      borderWidth: 1,
      showCurrentIndicator: false,
    };
  }

  // Mode 2: REVIEW_AFTER_SUBMIT
  if (answer) {
    return {
      variant: isCurrent ? "answered-current" : "answered",
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
      textColor: colors.primaryDark,
      borderWidth: isCurrent ? 2.5 : 1.5,
      showCurrentIndicator: isCurrent,
    };
  }

  if (isCurrent) {
    return {
      variant: "current-unanswered",
      backgroundColor: colors.primary,
      borderColor: colors.primary,
      textColor: colors.onPrimary,
      borderWidth: 2,
      showCurrentIndicator: false,
    };
  }

  return {
    variant: "unanswered",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    textColor: colors.primary,
    borderWidth: 1,
    showCurrentIndicator: false,
  };
}

export function summarizePaletteStats(
  questionIds: readonly string[],
  answersByQuestion: Readonly<Record<string, PaletteAnswerLike | undefined>>,
  flaggedQuestionIds?: ReadonlySet<string>,
): PaletteStats {
  let answeredCount = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let flaggedCount = 0;
  let flaggedUnansweredCount = 0;

  for (const id of questionIds) {
    const answer = answersByQuestion[id];
    const isFlagged = Boolean(flaggedQuestionIds?.has(id));
    if (isFlagged) {
      flaggedCount += 1;
      if (!answer) {
        flaggedUnansweredCount += 1;
      }
    }
    if (!answer) continue;
    answeredCount += 1;
    if (answer.isCorrect === true) {
      correctCount += 1;
    } else if (answer.isCorrect === false) {
      wrongCount += 1;
    }
  }

  const total = questionIds.length;
  return {
    total,
    answeredCount,
    correctCount,
    wrongCount,
    unansweredCount: Math.max(0, total - answeredCount),
    flaggedCount,
    flaggedUnansweredCount,
  };
}

export function filterPaletteQuestionIndices(params: {
  questionIds: readonly string[];
  answersByQuestion: Readonly<Record<string, PaletteAnswerLike | undefined>>;
  flaggedQuestionIds: ReadonlySet<string>;
  filter: PreSubmitFilter;
}): number[] {
  const { questionIds, answersByQuestion, flaggedQuestionIds, filter } = params;
  const matched: number[] = [];

  for (let idx = 0; idx < questionIds.length; idx += 1) {
    const qId = questionIds[idx];
    const isAnswered = Boolean(answersByQuestion[qId]);
    const isFlagged = flaggedQuestionIds.has(qId);

    if (
      filter === "all" ||
      (filter === "answered" && isAnswered) ||
      (filter === "unanswered" && !isAnswered) ||
      (filter === "flagged" && isFlagged) ||
      (filter === "flagged_unanswered" && isFlagged && !isAnswered)
    ) {
      matched.push(idx);
    }
  }

  return matched;
}
