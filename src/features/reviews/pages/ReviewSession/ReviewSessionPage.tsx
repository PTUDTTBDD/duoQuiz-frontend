import { type ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Flag,
  XCircle,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { QuestionMediaGallery } from "@/components/ui/QuestionMediaGallery/QuestionMediaGallery";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { RichMathText } from "@/components/ui/RichMathText/RichMathText";
import { formatNextDueLabel } from "@/features/notifications/reminder-schedule";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import { recordSourceOpened, type QuestionSource } from "@/features/quizzes/api/quizzes.api";
import {
  QuestionVerificationBadge,
  QuestionVerificationCard,
} from "@/features/quizzes/components/QuestionVerificationBadge/QuestionVerificationBadge";
import type {
  ReviewDueCard,
  ReviewScope,
  SubmitReviewAnswerResponse,
} from "@/features/reviews/api/reviews.api";
import {
  useDueReviewsQuery,
  useSubmitReviewAnswerMutation,
} from "@/features/reviews/hooks/useReviews";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./ReviewSessionPage.styles";

interface ReviewSessionPageProps {
  scope?: ReviewScope;
  subjectId?: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function ReviewSessionPage({ scope = "due", subjectId }: ReviewSessionPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const isEarlyScope = scope === "early";

  const dueQuery = useDueReviewsQuery({ scope, subjectId, limit: 25 });
  const answerMutation = useSubmitReviewAnswerMutation();

  // Giữ snapshot danh sách thẻ của phiên ôn hiện tại để invalidate query sau mỗi câu không làm giật index
  const [sessionCards, setSessionCards] = useState<ReviewDueCard[]>([]);
  const [initializedScopeKey, setInitializedScopeKey] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersByQuestion, setAnswersByQuestion] = useState<
    Record<string, SubmitReviewAnswerResponse>
  >({});
  const [actionError, setActionError] = useState<string | null>(null);
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const scopeKey = `${scope}:${subjectId ?? "all"}`;

  useEffect(() => {
    if (!dueQuery.data || initializedScopeKey === scopeKey) return;
    setSessionCards(dueQuery.data.dueCards);
    setCurrentIndex(0);
    setAnswersByQuestion({});
    setActionError(null);
    setInitializedScopeKey(scopeKey);
  }, [dueQuery.data, initializedScopeKey, scopeKey]);

  useEffect(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, [currentIndex]);

  const summary = dueQuery.data?.summary;
  const currentCard = sessionCards[currentIndex];
  const currentResult = currentCard ? answersByQuestion[currentCard.questionId] : undefined;
  const isLastCard = sessionCards.length > 0 && currentIndex === sessionCards.length - 1;

  const sessionStats = useMemo(() => {
    const entries = Object.values(answersByQuestion);
    const reviewedCount = entries.length;
    const correctCount = entries.filter((r) => r.isCorrect).length;
    const promotedCount = entries.filter(
      (r) => !r.isEarlyPractice && r.isCorrect && r.newBox > r.previousBox,
    ).length;
    const resetCount = entries.filter((r) => !r.isEarlyPractice && !r.isCorrect).length;
    return { reviewedCount, correctCount, promotedCount, resetCount };
  }, [answersByQuestion]);

  const handleSelectOption = async (optionIndex: number) => {
    if (!currentCard || currentResult || answerMutation.isPending) return;
    setActionError(null);
    try {
      const res = await answerMutation.mutateAsync({
        questionId: currentCard.questionId,
        selectedIndex: optionIndex,
        practiceEarly: isEarlyScope,
      });
      setAnswersByQuestion((prev) => ({
        ...prev,
        [currentCard.questionId]: res,
      }));
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể ghi nhận câu trả lời ôn tập. Vui lòng thử lại.",
      );
    }
  };

  const handleOpenSource = (source: QuestionSource) => {
    if (!currentCard) return;
    void recordSourceOpened({
      questionId: currentCard.questionId,
      documentId: source.documentId,
      pageNumber: source.pageNumber,
      hadBbox: Boolean(source.bbox),
    }).catch(() => undefined);

    router.push({
      pathname: "/documents/[documentId]/viewer",
      params: {
        documentId: source.documentId,
        page: String(source.pageNumber),
        ...(source.bbox ? { bbox: JSON.stringify(source.bbox) } : {}),
        sourceLabel: `Nguồn ôn tập · ${source.documentName} · Trang ${source.pageNumber}`,
      },
    } as Href);
  };

  const handleFinishSession = () => {
    const accuracyPct =
      sessionStats.reviewedCount > 0
        ? Math.round((sessionStats.correctCount / sessionStats.reviewedCount) * 100)
        : 0;
    void trackEvent("review_session_completed", {
      scope: isEarlyScope ? "early" : "due",
      total_cards: sessionStats.reviewedCount,
      correct_count: sessionStats.correctCount,
      promoted_count: sessionStats.promotedCount,
      reset_count: sessionStats.resetCount,
      accuracy_pct: accuracyPct,
    });
    router.replace({
      pathname: "/review/completed",
      params: {
        reviewed: String(sessionStats.reviewedCount),
        correct: String(sessionStats.correctCount),
        promoted: String(sessionStats.promotedCount),
        reset: String(sessionStats.resetCount),
        early: isEarlyScope ? "1" : "0",
      },
    } as Href);
  };

  if (dueQuery.isLoading && initializedScopeKey !== scopeKey) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Đang tải hàng đợi ôn tập Leitner...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (dueQuery.error && sessionCards.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerWrap}>
          <InfoCallout
            tone="error"
            title="Không tải được phiên ôn tập"
            body={
              dueQuery.error instanceof ApiClientError
                ? dueQuery.error.message
                : "Vui lòng kiểm tra kết nối mạng và thử lại."
            }
            style={styles.callout}
          />
          <DuoQuizButton
            label="Quay về trang chủ"
            variant="primary"
            onPress={() => router.replace("/(tabs)/home" as Href)}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (!currentCard) {
    const upcomingCount = summary?.upcomingCount ?? 0;
    const nextDueLabel = formatNextDueLabel(summary?.nextDueAt);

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
            onPress={() => router.replace("/(tabs)/home" as Href)}
            style={styles.exitButton}
          >
            <ArrowLeft size={19} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.exitLabel, { color: colors.primaryDark }]}>Trang chủ</Text>
          </Pressable>
          <Text style={[styles.counterText, { color: colors.textPrimary }]}>Ôn tập Leitner</Text>
          <View style={{ width: 64 }} />
        </View>

        <View style={styles.centerWrap}>
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <CheckCircle2 size={44} strokeWidth={1.8} color={colors.success} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {isEarlyScope
                ? "Chưa có thẻ nào để ôn sớm"
                : "Bạn đã hoàn thành các câu đến hạn!"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {!isEarlyScope && upcomingCount > 0
                ? `Hiện có ${upcomingCount} câu trong hàng đợi Leitner${nextDueLabel ? ` (lịch kế tiếp: ${nextDueLabel})` : ""}. Bạn có thể ôn sớm ngay bây giờ mà không làm thay đổi lịch hộp.`
                : "Hãy làm thêm bài quiz từ slide PDF; mọi câu trả lời sai sẽ tự động được đưa vào Hộp 1 để bạn ôn lại đúng lúc."}
            </Text>
            <View style={styles.emptyActions}>
              {!isEarlyScope && upcomingCount > 0 ? (
                <DuoQuizButton
                  label={`Ôn sớm ${upcomingCount} câu chưa đến hạn`}
                  variant="primary"
                  onPress={() => router.replace("/review/session?scope=early" as Href)}
                />
              ) : null}
              <DuoQuizButton
                label="Về trang chủ"
                variant={!isEarlyScope && upcomingCount > 0 ? "secondary" : "primary"}
                onPress={() => router.replace("/(tabs)/home" as Href)}
              />
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const progressRatio = ((currentIndex + 1) / sessionCards.length) * 100;
  const primarySource = currentResult?.sources[0] ?? null;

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
          onPress={() => router.replace("/(tabs)/home" as Href)}
          style={styles.exitButton}
        >
          <ArrowLeft size={19} strokeWidth={2} color={colors.primaryDark} />
          <Text style={[styles.exitLabel, { color: colors.primaryDark }]}>Thoát</Text>
        </Pressable>

        <Text style={[styles.counterText, { color: colors.textPrimary }]}>
          Thẻ {currentIndex + 1} / {sessionCards.length}
        </Text>

        <View
          style={[
            styles.boxPill,
            {
              backgroundColor: isEarlyScope ? colors.infoSoft : colors.primaryTintSurface,
              borderColor: isEarlyScope ? colors.info : colors.primary,
            },
          ]}
        >
          <Text
            style={[
              styles.boxPillText,
              { color: isEarlyScope ? colors.info : colors.primaryDark },
            ]}
          >
            {isEarlyScope ? `Ôn sớm · Hộp ${currentCard.box}` : `Hộp ${currentCard.box} / 4`}
          </Text>
        </View>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.primarySoft }]}>
        <View
          style={[
            styles.progressFill,
            { backgroundColor: colors.primary, width: `${progressRatio}%` },
          ]}
        />
      </View>

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer variant="content">
          {isEarlyScope ? (
            <InfoCallout
              body="Chế độ ôn sớm: hệ thống vẫn chấm đúng/sai, hiện giải thích & mở nguồn slide, đồng thời giữ nguyên hộp và lịch đến hạn Leitner của bạn."
              style={styles.earlyBanner}
            />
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
              <Text style={[styles.subjectTag, { color: colors.primaryDark }]} numberOfLines={1}>
                {currentCard.subjectName.toUpperCase()}
              </Text>
              <Text style={[styles.metaTag, { color: colors.textMuted }]}>
                Đã sai {currentCard.wrongCount} lần
              </Text>
            </View>

            <QuestionVerificationBadge status={currentCard.question.verificationStatus} />

            <RichMathText
              content={currentCard.question.questionText}
              textStyle={styles.questionTextStyle}
            />

            <QuestionMediaGallery assets={currentCard.question.mediaAssets} />
          </View>

          <View style={styles.optionsList}>
            {currentCard.question.options.map((optionText, idx) => {
              const revealed = Boolean(currentResult);
              const isSelected = currentResult?.selectedIndex === idx;
              const isCorrectOption = revealed && currentResult?.correctIndex === idx;
              const isWrongSelected = revealed && isSelected && currentResult?.isCorrect === false;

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
              }

              return (
                <Pressable
                  key={`${currentCard.cardId}-opt-${idx}`}
                  accessibilityRole="button"
                  disabled={answerMutation.isPending || revealed}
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
                    <RichMathText content={optionText} textStyle={styles.optionTextStyle} />
                  </View>
                </Pressable>
              );
            })}
          </View>

          {currentResult ? (
            <View
              style={[
                styles.feedbackCard,
                {
                  backgroundColor: currentResult.isCorrect ? colors.successSoft : colors.errorSoft,
                  borderColor: currentResult.isCorrect ? colors.success : colors.error,
                },
              ]}
            >
              <View style={styles.feedbackHeader}>
                {currentResult.isCorrect ? (
                  <CheckCircle2 size={20} strokeWidth={2.2} color={colors.success} />
                ) : (
                  <XCircle size={20} strokeWidth={2.2} color={colors.error} />
                )}
                <Text
                  style={[
                    styles.feedbackTitle,
                    { color: currentResult.isCorrect ? colors.success : colors.error },
                  ]}
                >
                  {currentResult.isCorrect
                    ? "Chính xác!"
                    : `Chưa đúng · Đáp án đúng là ${OPTION_LETTERS[currentResult.correctIndex]}`}
                </Text>
              </View>

              <View
                style={[
                  styles.boxTransitionPill,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.boxTransitionText, { color: colors.textPrimary }]}>
                  {currentResult.isEarlyPractice
                    ? `Ôn sớm · Giữ nguyên Hộp ${currentResult.newBox} (hẹn ${formatNextDueLabel(currentResult.nextReviewAt) ?? `${currentResult.intervalDays} ngày`})`
                    : currentResult.isCorrect
                      ? currentResult.status === "MASTERED"
                        ? `Hộp ${currentResult.previousBox} → Hộp 4 (Thành thạo · Ôn lại sau ${currentResult.intervalDays} ngày)`
                        : `Hộp ${currentResult.previousBox} → Hộp ${currentResult.newBox} · Ôn lại sau ${currentResult.intervalDays} ngày`
                      : `Quay về Hộp 1 · Ôn lại sau 1 ngày`}
                </Text>
              </View>

              {currentResult.explanation ? (
                <RichMathText content={currentResult.explanation} color={colors.textPrimary} />
              ) : null}

              <QuestionVerificationCard verification={currentResult.verification} />

              <View style={styles.feedbackActions}>
                {primarySource ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleOpenSource(primarySource)}
                    style={[
                      styles.inlineActionBtn,
                      { backgroundColor: colors.surface, borderColor: colors.primary },
                    ]}
                  >
                    <BookOpen size={15} strokeWidth={2} color={colors.primaryDark} />
                    <Text style={[styles.inlineActionText, { color: colors.primaryDark }]}>
                      Mở nguồn (Trang {primarySource.pageNumber})
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({
                      pathname: "/questions/[questionId]/flag",
                      params: {
                        questionId: currentCard.questionId,
                        questionPreview: currentCard.question.questionText.slice(0, 140),
                      },
                    } as Href)
                  }
                  style={[
                    styles.inlineActionBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Flag size={15} strokeWidth={2} color={colors.textSecondary} />
                  <Text style={[styles.inlineActionText, { color: colors.textSecondary }]}>
                    Báo câu sai
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </ResponsiveContainer>
      </ScrollView>

      <View
        style={[
          styles.footerBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <ResponsiveContainer variant="content">
          {!isLastCard ? (
            <DuoQuizButton
              label={currentResult ? "Thẻ tiếp theo →" : "Chọn đáp án để tiếp tục"}
              variant="primary"
              disabled={!currentResult}
              onPress={() => setCurrentIndex((i) => Math.min(sessionCards.length - 1, i + 1))}
            />
          ) : (
            <DuoQuizButton
              label={currentResult ? "Hoàn thành phiên ôn" : "Chọn đáp án để hoàn thành"}
              variant="primary"
              disabled={!currentResult}
              onPress={handleFinishSession}
            />
          )}
        </ResponsiveContainer>
      </View>
    </SafeAreaView>
  );
}
