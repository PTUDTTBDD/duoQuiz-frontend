import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal/BottomSheetModal";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flag,
  XCircle,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { QuestionMediaGallery } from "@/components/ui/QuestionMediaGallery/QuestionMediaGallery";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { RichMathText } from "@/components/ui/RichMathText/RichMathText";
import type {
  RecordedAttemptAnswer,
  VerificationBatchSummary,
} from "@/features/quizzes/api/quizzes.api";
import { PreSubmitReviewModal } from "@/features/quizzes/components/PreSubmitReviewModal/PreSubmitReviewModal";
import {
  QuestionVerificationBadge,
  QuestionVerificationCard,
} from "@/features/quizzes/components/QuestionVerificationBadge/QuestionVerificationBadge";
import { QuizQuestionPalette } from "@/features/quizzes/components/QuizQuestionPalette/QuizQuestionPalette";
import {
  useAttemptQuery,
  useCompleteAttemptMutation,
  useSubmitAnswerMutation,
} from "@/features/quizzes/hooks/useQuizzes";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import {
  clearAttemptFlaggedQuestionIds,
  getAttemptFlaggedQuestionIds,
  saveAttemptFlaggedQuestionIds,
} from "@/lib/secure-storage";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./QuizSessionPage.styles";

interface QuizSessionPageProps {
  quizId: string;
  attemptId: string;
  timerMinutes?: number;
  initialVerificationSummary?: VerificationBatchSummary;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function QuizSessionPage({
  quizId,
  attemptId,
  timerMinutes = 0,
  initialVerificationSummary,
}: QuizSessionPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const attemptQuery = useAttemptQuery(attemptId);
  const submitMutation = useSubmitAnswerMutation(attemptId);
  const completeMutation = useCompleteAttemptMutation(attemptId);

  const attempt = attemptQuery.data?.attempt;
  const questions = useMemo(() => attemptQuery.data?.questions ?? [], [attemptQuery.data?.questions]);
  const questionIds = useMemo(() => questions.map((q) => q.id), [questions]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paletteExpanded, setPaletteExpanded] = useState(false);
  const [flaggedQuestionIds, setFlaggedQuestionIds] = useState<Set<string>>(() => new Set());
  const [answersByQuestion, setAnswersByQuestion] = useState<
    Record<string, RecordedAttemptAnswer>
  >({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [showVerificationBanner, setShowVerificationBanner] = useState(
    Boolean(initialVerificationSummary && initialVerificationSummary.processedCount > 0)
  );
  const [exitModalVisible, setExitModalVisible] = useState(false);
  const [submitModalVisible, setSubmitModalVisible] = useState(false);
  const [preSubmitVisible, setPreSubmitVisible] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(
    timerMinutes >= 5 ? timerMinutes * 60 : null
  );
  const autoSubmittedRef = useRef(false);
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // Nạp lại danh sách câu đã đặt cờ theo attemptId khi tiếp tục lượt làm dở
  useEffect(() => {
    let cancelled = false;
    void getAttemptFlaggedQuestionIds(attemptId).then((ids) => {
      if (!cancelled) {
        setFlaggedQuestionIds(new Set(ids));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  useEffect(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, [currentIndex]);

  // Sync recorded answers if user reloads an in-progress attempt
  useEffect(() => {
    const serverAnswers = attemptQuery.data?.answers;
    if (!serverAnswers || serverAnswers.length === 0) return;
    setAnswersByQuestion((prev) => {
      const next = { ...prev };
      for (const ans of serverAnswers) {
        if (!next[ans.questionId]) {
          next[ans.questionId] = ans;
        }
      }
      return next;
    });
  }, [attemptQuery.data?.answers]);

  // Redirect straight to result if attempt was already completed
  useEffect(() => {
    if (attempt?.completedAt) {
      router.replace({
        pathname: "/quizzes/[quizId]/result",
        params: { quizId, attemptId },
      } as Href);
    }
  }, [attempt?.completedAt, attemptId, quizId, router]);

  const handleCompleteAttempt = useCallback(async () => {
    if (completeMutation.isPending) return;
    setActionError(null);
    setSubmitModalVisible(false);
    setPreSubmitVisible(false);
    try {
      const completed = await completeMutation.mutateAsync();
      const totalQuestions = completed.review.length || questions.length;
      const correctCount = completed.review.filter((item) => item.isCorrect).length;
      const accuracyPct =
        totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      void trackEvent("quiz_completed", {
        mode: completed.attempt.mode,
        total_questions: totalQuestions,
        correct_count: correctCount,
        accuracy_pct: accuracyPct,
        flagged_count: flaggedQuestionIds.size,
      });
      await clearAttemptFlaggedQuestionIds(attemptId);
      router.replace({
        pathname: "/quizzes/[quizId]/result",
        params: { quizId, attemptId },
      } as Href);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể nộp bài lúc này. Vui lòng thử lại."
      );
    }
  }, [attemptId, completeMutation, flaggedQuestionIds.size, questions.length, quizId, router]);

  // Optional countdown timer for REVIEW_AFTER_SUBMIT test mode
  useEffect(() => {
    if (
      !attempt ||
      attempt.mode !== "REVIEW_AFTER_SUBMIT" ||
      attempt.completedAt ||
      remainingSeconds === null
    ) {
      return;
    }

    if (remainingSeconds <= 0) {
      if (!autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void handleCompleteAttempt();
      }
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, handleCompleteAttempt, remainingSeconds]);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answersByQuestion[currentQuestion.id] : undefined;
  const isCurrentFlagged = currentQuestion ? flaggedQuestionIds.has(currentQuestion.id) : false;
  const answeredCount = Object.keys(answersByQuestion).length;
  const isImmediate = attempt?.mode === "IMMEDIATE";
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleToggleFlagCurrent = useCallback(() => {
    if (!currentQuestion || isImmediate) return;
    setFlaggedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      void saveAttemptFlaggedQuestionIds(attemptId, Array.from(next));
      return next;
    });
  }, [attemptId, currentQuestion, isImmediate]);

  const handleRequestSubmit = useCallback(() => {
    if (!isImmediate) {
      setPreSubmitVisible(true);
      return;
    }
    if (answeredCount < questions.length) {
      setSubmitModalVisible(true);
    } else {
      void handleCompleteAttempt();
    }
  }, [answeredCount, handleCompleteAttempt, isImmediate, questions.length]);

  const handleSelectOption = async (optionIndex: number) => {
    if (!currentQuestion || !attempt || submitMutation.isPending) return;
    const existingAnswer = answersByQuestion[currentQuestion.id];
    // Mode 1 (IMMEDIATE) locks answer once revealed; Mode 2 (REVIEW_AFTER_SUBMIT) allows changing choice until submit
    if (isImmediate && existingAnswer) return;
    if (!isImmediate && existingAnswer?.selectedIndex === optionIndex) return;

    setActionError(null);
    try {
      const res = await submitMutation.mutateAsync({
        questionId: currentQuestion.id,
        selectedIndex: optionIndex,
      });

      setAnswersByQuestion((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          questionId: res.questionId,
          selectedIndex: res.selectedIndex,
          isCorrect: res.isCorrect,
          correctIndex: res.correctIndex,
          explanation: res.explanation,
          sources: res.sources,
          sourceUnavailableReason: res.sourceUnavailableReason,
          verification: res.verification,
        },
      }));
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể ghi nhận câu trả lời. Vui lòng thử lại."
      );
    }
  };

  if (attemptQuery.isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            Đang tải đề bài...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (attemptQuery.error || !attempt || !currentQuestion) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerLoader}>
          <InfoCallout
            tone="error"
            title="Không tải được phiên làm bài"
            body={
              attemptQuery.error instanceof ApiClientError
                ? attemptQuery.error.message
                : "Phiên làm bài không tồn tại hoặc chưa được khởi tạo."
            }
            style={styles.callout}
          />
          <DuoQuizButton
            label="Quay về bộ quiz"
            variant="primary"
            onPress={() => router.replace(`/quizzes/${quizId}` as Href)}
          />
        </View>
      </SafeAreaView>
    );
  }

  const progressRatio = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;
  const lowTime = remainingSeconds !== null && remainingSeconds <= 60;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => setExitModalVisible(true)}
          style={styles.exitButton}
        >
          <ArrowLeft size={19} strokeWidth={2} color={colors.primaryDark} />
          <Text style={[styles.exitLabel, { color: colors.primaryDark }]}>Thoát</Text>
        </Pressable>

        <Text style={[styles.counterText, { color: colors.textPrimary }]}>
          Câu {currentIndex + 1} / {questions.length}
        </Text>

        {!isImmediate && remainingSeconds !== null ? (
          <View
            style={[
              styles.timerPill,
              {
                backgroundColor: lowTime ? colors.errorSoft : colors.primaryTintSurface,
                borderColor: lowTime ? colors.error : colors.border,
              },
            ]}
          >
            <Clock
              size={14}
              strokeWidth={2}
              color={lowTime ? colors.error : colors.primaryDark}
            />
            <Text
              style={[
                styles.timerText,
                { color: lowTime ? colors.error : colors.primaryDark },
              ]}
            >
              {formatCountdown(remainingSeconds)}
            </Text>
          </View>
        ) : (
          <Text style={[styles.modeTag, { color: colors.textMuted }]}>
            {answeredCount}/{questions.length} đã trả lời
          </Text>
        )}
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.primarySoft }]}>
        <View
          style={[
            styles.progressFill,
            { backgroundColor: colors.primary, width: `${progressRatio}%` },
          ]}
        />
      </View>

      <View style={styles.bodyContainer}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
        <ResponsiveContainer variant="content">
          {showVerificationBanner &&
          initialVerificationSummary &&
          initialVerificationSummary.processedCount > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng thông báo đối chứng câu hỏi"
              onPress={() => setShowVerificationBanner(false)}
            >
              <InfoCallout
                title={`AI vừa đối chứng lại ${initialVerificationSummary.processedCount} câu hỏi`}
                body={`Đã chỉnh sửa ${initialVerificationSummary.revisedCount} câu và xác minh giữ nguyên ${initialVerificationSummary.confirmedCount} câu dựa trên tài liệu gốc & Web Search. Các câu liên quan đều có nhãn "Đã đối chứng lại". (Chạm để ẩn)`}
                style={styles.callout}
              />
            </Pressable>
          ) : null}

          {actionError ? (
            <InfoCallout tone="error" body={actionError} style={styles.callout} />
          ) : null}

          <View
            style={[
              styles.questionCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.questionMetaRow}>
              <Text style={[styles.questionBadge, { color: colors.primaryDark }]}>
                CÂU {currentIndex + 1} ·{" "}
                {currentQuestion.difficulty === "easy"
                  ? "DỄ"
                  : currentQuestion.difficulty === "hard"
                    ? "KHÓ"
                    : "TRUNG BÌNH"}
              </Text>
              {isImmediate ? (
                <Text style={[styles.modeTag, { color: colors.textMuted }]}>
                  Hiển thị đáp án ngay
                </Text>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isCurrentFlagged ? "Bỏ đặt cờ câu hỏi này" : "Đặt cờ câu hỏi này để xem lại"
                  }
                  accessibilityState={{ selected: isCurrentFlagged }}
                  onPress={handleToggleFlagCurrent}
                  style={[
                    styles.flagToggleBtn,
                    {
                      backgroundColor: isCurrentFlagged ? colors.errorSoft : colors.canvas,
                      borderColor: isCurrentFlagged ? colors.error : colors.border,
                    },
                  ]}
                >
                  <Flag
                    size={13}
                    strokeWidth={2.2}
                    color={isCurrentFlagged ? colors.error : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.flagToggleText,
                      { color: isCurrentFlagged ? colors.error : colors.textSecondary },
                    ]}
                  >
                    {isCurrentFlagged ? "Đã đặt cờ" : "Đặt cờ"}
                  </Text>
                </Pressable>
              )}
            </View>

            <QuestionVerificationBadge status={currentQuestion.verificationStatus} />

            <RichMathText
              content={currentQuestion.questionText}
              textStyle={styles.questionTextStyle}
            />

            <QuestionMediaGallery assets={currentQuestion.mediaAssets} />
          </View>

          <View style={styles.optionsList}>
            {currentQuestion.options.map((optionText, idx) => {
              const isSelected = currentAnswer?.selectedIndex === idx;
              const revealed = isImmediate && Boolean(currentAnswer);
              const isCorrectOption = revealed && currentAnswer?.correctIndex === idx;
              const isWrongSelected = revealed && isSelected && currentAnswer?.isCorrect === false;

              let borderColor = colors.border;
              let backgroundColor = colors.surface;
              let letterBg = colors.canvas;
              let letterColor = colors.textPrimary;

              if (isCorrectOption) {
                borderColor = colors.success;
                backgroundColor = colors.successSoft;
                letterBg = colors.success;
                letterColor = colors.onPrimary;
              } else if (isWrongSelected) {
                borderColor = colors.error;
                backgroundColor = colors.errorSoft;
                letterBg = colors.error;
                letterColor = colors.onPrimary;
              } else if (isSelected) {
                borderColor = colors.primary;
                backgroundColor = colors.primaryTintSurface;
                letterBg = colors.primary;
                letterColor = colors.onPrimary;
              }

              return (
                <Pressable
                  key={`${currentQuestion.id}-opt-${idx}`}
                  accessibilityRole="button"
                  disabled={submitMutation.isPending || (isImmediate && Boolean(currentAnswer))}
                  onPress={() => {
                    void handleSelectOption(idx);
                  }}
                  style={[styles.optionCard, { backgroundColor, borderColor }]}
                >
                  <View
                    style={[
                      styles.optionLetterBox,
                      { backgroundColor: letterBg, borderColor },
                    ]}
                  >
                    <Text style={[styles.optionLetter, { color: letterColor }]}>
                      {OPTION_LETTERS[idx]}
                    </Text>
                  </View>
                  <View style={styles.optionBody}>
                    <RichMathText
                      content={optionText}
                      textStyle={styles.optionTextStyle}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>

          {isImmediate && currentAnswer ? (
            <View
              style={[
                styles.feedbackCard,
                {
                  backgroundColor: currentAnswer.isCorrect
                    ? colors.successSoft
                    : colors.errorSoft,
                  borderColor: currentAnswer.isCorrect ? colors.success : colors.error,
                },
              ]}
            >
              <View style={styles.feedbackHeader}>
                {currentAnswer.isCorrect ? (
                  <CheckCircle2 size={20} strokeWidth={2.2} color={colors.success} />
                ) : (
                  <XCircle size={20} strokeWidth={2.2} color={colors.error} />
                )}
                <Text
                  style={[
                    styles.feedbackTitle,
                    {
                      color: currentAnswer.isCorrect ? colors.success : colors.error,
                    },
                  ]}
                >
                  {currentAnswer.isCorrect
                    ? "Chính xác!"
                    : `Chưa đúng · Đáp án đúng là ${OPTION_LETTERS[currentAnswer.correctIndex ?? 0]}`}
                </Text>
              </View>

              {currentAnswer.explanation ? (
                <RichMathText
                  content={currentAnswer.explanation}
                  color={colors.textPrimary}
                />
              ) : null}

              <QuestionVerificationCard verification={currentAnswer.verification} />

              <Text style={[styles.feedbackHint, { color: colors.textSecondary }]}>
                {currentAnswer.isCorrect
                  ? "Bạn có thể đối chiếu slide nguồn cho câu này ở màn hình Review cuối bài."
                  : "Câu trả lời sai này sẽ tự động được đưa vào Hộp 1 Leitner sau khi bạn hoàn thành bài."}
              </Text>
            </View>
          ) : null}
        </ResponsiveContainer>
        </ScrollView>

        <QuizQuestionPalette
          mode={attempt.mode}
          questionIds={questionIds}
          currentIndex={currentIndex}
          answersByQuestion={answersByQuestion}
          flaggedQuestionIds={isImmediate ? undefined : flaggedQuestionIds}
          expanded={paletteExpanded}
          isSubmitting={completeMutation.isPending}
          onToggle={() => setPaletteExpanded((prev) => !prev)}
          onClose={() => setPaletteExpanded(false)}
          onSelectQuestion={(idx) => setCurrentIndex(idx)}
          onRequestSubmit={handleRequestSubmit}
        />
      </View>

      <View
        style={[
          styles.footerBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <ResponsiveContainer variant="content">
          <View style={styles.footerButtonsRow}>
            {currentIndex > 0 ? (
              <DuoQuizButton
                label="Câu trước"
                variant="secondary"
                onPress={() => {
                  setPaletteExpanded(false);
                  setCurrentIndex((i) => Math.max(0, i - 1));
                }}
                style={styles.footerBtnFlex}
              />
            ) : null}

            {!isLastQuestion ? (
              <DuoQuizButton
                label={isImmediate ? "Câu tiếp theo →" : "Tiếp tục →"}
                variant="primary"
                onPress={() => {
                  setPaletteExpanded(false);
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
                }}
                style={styles.footerBtnFlex}
              />
            ) : (
              <DuoQuizButton
                label={isImmediate ? "Hoàn thành & Xem kết quả" : "Nộp bài"}
                variant="primary"
                loading={completeMutation.isPending}
                onPress={() => {
                  setPaletteExpanded(false);
                  handleRequestSubmit();
                }}
                style={styles.footerBtnFlex}
              />
            )}
          </View>
        </ResponsiveContainer>
      </View>

      <BottomSheetModal
        visible={exitModalVisible}
        onClose={() => setExitModalVisible(false)}
        title="Rời phiên làm bài?"
        subtitle="Các câu bạn đã chọn vẫn được lưu tạm, nhưng bài chưa được tính điểm cho tới khi bạn nộp bài."
      >
        <View style={styles.sheetRow}>
          <DuoQuizButton
            label="Tiếp tục làm"
            variant="secondary"
            onPress={() => setExitModalVisible(false)}
            style={styles.sheetFlex}
          />
          <DuoQuizButton
            label="Thoát ra"
            variant="danger"
            onPress={() => {
              setExitModalVisible(false);
              router.replace(`/quizzes/${quizId}` as Href);
            }}
            style={styles.sheetFlex}
          />
        </View>
      </BottomSheetModal>

      <BottomSheetModal
        visible={submitModalVisible}
        onClose={() => setSubmitModalVisible(false)}
        title="Xác nhận nộp bài?"
        subtitle={`Bạn đã trả lời ${answeredCount}/${questions.length} câu. Các câu chưa chọn sẽ được tính là sai và đưa vào lịch ôn Leitner.`}
      >
        <View style={styles.sheetRow}>
          <DuoQuizButton
            label="Làm thêm"
            variant="secondary"
            onPress={() => setSubmitModalVisible(false)}
            style={styles.sheetFlex}
          />
          <DuoQuizButton
            label="Nộp bài ngay"
            variant="primary"
            loading={completeMutation.isPending}
            onPress={() => {
              void handleCompleteAttempt();
            }}
            style={styles.sheetFlex}
          />
        </View>
      </BottomSheetModal>

      {!isImmediate ? (
        <PreSubmitReviewModal
          visible={preSubmitVisible}
          questionIds={questionIds}
          currentIndex={currentIndex}
          answersByQuestion={answersByQuestion}
          flaggedQuestionIds={flaggedQuestionIds}
          remainingTimeLabel={
            remainingSeconds !== null ? formatCountdown(remainingSeconds) : null
          }
          lowTime={lowTime}
          isSubmitting={completeMutation.isPending}
          onClose={() => setPreSubmitVisible(false)}
          onJumpToQuestion={(idx) => {
            setPreSubmitVisible(false);
            setCurrentIndex(idx);
          }}
          onConfirmSubmit={() => {
            void handleCompleteAttempt();
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}
