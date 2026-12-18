import {
  chunkItemsIntoGrid,
  chunkQuestionIndices,
  filterPaletteQuestionIndices,
  getPaletteColumnCount,
  resolveQuestionCellVisual,
  summarizePaletteStats,
} from "@/features/quizzes/utils/question-palette";
import { darkColors, lightColors } from "@/theme/colors";

describe("question-palette utils", () => {
  it("returns 5 columns on mobile and 10 columns on tablet", () => {
    expect(getPaletteColumnCount(false)).toBe(5);
    expect(getPaletteColumnCount(true)).toBe(10);
  });

  it("chunks 25 questions into 5 full rows of 5 on mobile with zero trailing placeholders", () => {
    const rows = chunkQuestionIndices(25, 5);
    expect(rows).toHaveLength(5);
    expect(rows[0]).toEqual([0, 1, 2, 3, 4]);
    expect(rows[4]).toEqual([20, 21, 22, 23, 24]);
  });

  it("pads incomplete trailing rows with null placeholders so grid stays aligned full-width", () => {
    const rows = chunkQuestionIndices(12, 5);
    expect(rows).toEqual([
      [0, 1, 2, 3, 4],
      [5, 6, 7, 8, 9],
      [10, 11, null, null, null],
    ]);

    const tabletRows = chunkQuestionIndices(25, 10);
    expect(tabletRows).toHaveLength(3);
    expect(tabletRows[2]).toEqual([20, 21, 22, 23, 24, null, null, null, null, null]);
  });

  it("resolves Mode 1 (IMMEDIATE) cell colors cleanly for all states", () => {
    const unanswered = resolveQuestionCellVisual({
      mode: "IMMEDIATE",
      isCurrent: false,
      colors: lightColors,
    });
    expect(unanswered).toMatchObject({
      variant: "unanswered",
      backgroundColor: lightColors.surface,
      textColor: lightColors.primary,
      showCurrentIndicator: false,
    });

    const currentUnanswered = resolveQuestionCellVisual({
      mode: "IMMEDIATE",
      isCurrent: true,
      colors: lightColors,
    });
    expect(currentUnanswered).toMatchObject({
      variant: "current-unanswered",
      backgroundColor: lightColors.primary,
      textColor: lightColors.onPrimary,
      showCurrentIndicator: false,
    });

    const correct = resolveQuestionCellVisual({
      mode: "IMMEDIATE",
      isCurrent: false,
      answer: { selectedIndex: 1, isCorrect: true },
      colors: lightColors,
    });
    expect(correct).toMatchObject({
      variant: "correct",
      backgroundColor: lightColors.successSoft,
      borderColor: lightColors.success,
      textColor: lightColors.success,
      borderWidth: 1.5,
      showCurrentIndicator: false,
    });

    const correctCurrent = resolveQuestionCellVisual({
      mode: "IMMEDIATE",
      isCurrent: true,
      answer: { selectedIndex: 1, isCorrect: true },
      colors: lightColors,
    });
    expect(correctCurrent).toMatchObject({
      variant: "correct-current",
      backgroundColor: lightColors.successSoft,
      borderColor: lightColors.success,
      textColor: lightColors.success,
      borderWidth: 2.5,
      showCurrentIndicator: true,
    });

    const wrongCurrent = resolveQuestionCellVisual({
      mode: "IMMEDIATE",
      isCurrent: true,
      answer: { selectedIndex: 0, isCorrect: false },
      colors: darkColors,
    });
    expect(wrongCurrent).toMatchObject({
      variant: "wrong-current",
      backgroundColor: darkColors.errorSoft,
      borderColor: darkColors.error,
      textColor: darkColors.error,
      borderWidth: 2.5,
      showCurrentIndicator: true,
    });
  });

  it("resolves Mode 2 (REVIEW_AFTER_SUBMIT) cell colors consistently without leaking correctness", () => {
    const unanswered = resolveQuestionCellVisual({
      mode: "REVIEW_AFTER_SUBMIT",
      isCurrent: false,
      colors: lightColors,
    });
    expect(unanswered).toMatchObject({
      variant: "unanswered",
      backgroundColor: lightColors.surface,
      textColor: lightColors.primary,
    });

    const answered = resolveQuestionCellVisual({
      mode: "REVIEW_AFTER_SUBMIT",
      isCurrent: false,
      answer: { selectedIndex: 2, isCorrect: false },
      colors: lightColors,
    });
    expect(answered).toMatchObject({
      variant: "answered",
      backgroundColor: lightColors.primarySoft,
      borderColor: lightColors.primary,
      textColor: lightColors.primaryDark,
      showCurrentIndicator: false,
    });

    const answeredCurrent = resolveQuestionCellVisual({
      mode: "REVIEW_AFTER_SUBMIT",
      isCurrent: true,
      answer: { selectedIndex: 2, isCorrect: true },
      colors: lightColors,
    });
    expect(answeredCurrent).toMatchObject({
      variant: "answered-current",
      backgroundColor: lightColors.primarySoft,
      borderWidth: 2.5,
      showCurrentIndicator: true,
    });
  });

  it("summarizes answered, correct, wrong, unanswered, and flagged counts accurately", () => {
    const flagged = new Set(["q2", "q4", "q5"]);
    const stats = summarizePaletteStats(
      ["q1", "q2", "q3", "q4", "q5"],
      {
        q1: { selectedIndex: 0, isCorrect: true },
        q2: { selectedIndex: 1, isCorrect: false },
        q3: { selectedIndex: 2, isCorrect: null },
      },
      flagged,
    );

    expect(stats).toEqual({
      total: 5,
      answeredCount: 3,
      correctCount: 1,
      wrongCount: 1,
      unansweredCount: 2,
      flaggedCount: 3,
      flaggedUnansweredCount: 2,
    });
  });

  it("filters pre-submit review question indices across all 5 states and chunks filtered rows cleanly", () => {
    const questionIds = ["q1", "q2", "q3", "q4", "q5", "q6"];
    const answers = {
      q1: { selectedIndex: 0 },
      q2: { selectedIndex: 2 },
      q5: { selectedIndex: 1 },
    };
    const flagged = new Set(["q2", "q3", "q6"]);

    expect(
      filterPaletteQuestionIndices({ questionIds, answersByQuestion: answers, flaggedQuestionIds: flagged, filter: "all" }),
    ).toEqual([0, 1, 2, 3, 4, 5]);
    expect(
      filterPaletteQuestionIndices({ questionIds, answersByQuestion: answers, flaggedQuestionIds: flagged, filter: "answered" }),
    ).toEqual([0, 1, 4]);
    expect(
      filterPaletteQuestionIndices({ questionIds, answersByQuestion: answers, flaggedQuestionIds: flagged, filter: "unanswered" }),
    ).toEqual([2, 3, 5]);
    expect(
      filterPaletteQuestionIndices({ questionIds, answersByQuestion: answers, flaggedQuestionIds: flagged, filter: "flagged" }),
    ).toEqual([1, 2, 5]);
    expect(
      filterPaletteQuestionIndices({ questionIds, answersByQuestion: answers, flaggedQuestionIds: flagged, filter: "flagged_unanswered" }),
    ).toEqual([2, 5]);

    expect(chunkItemsIntoGrid([2, 5], 5)).toEqual([[2, 5, null, null, null]]);
  });
});

