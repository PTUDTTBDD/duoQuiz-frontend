import { useMemo, useState } from "react";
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
  RefreshCw,
  Trophy,
  XCircle,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { QuestionMediaGallery } from "@/components/ui/QuestionMediaGallery/QuestionMediaGallery";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { RichMathText } from "@/components/ui/RichMathText/RichMathText";
import {
  recordSourceOpened,
  type AttemptReviewItem,
  type QuestionSource,
} from "@/features/quizzes/api/quizzes.api";
import {
  QuestionVerificationBadge,
  QuestionVerificationCard,
} from "@/features/quizzes/components/QuestionVerificationBadge/QuestionVerificationBadge";
import { useAttemptQuery, useQuizDetailQuery } from "@/features/quizzes/hooks/useQuizzes";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./QuizResultPage.styles";

interface QuizResultPageProps {
  quizId: string;
  attemptId: string;
}

type ReviewFilter = "all" | "wrong" | "correct";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function QuizResultPage({ quizId, attemptId }: QuizResultPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const attemptQuery = useAttemptQuery(attemptId);
  const quizQuery = useQuizDetailQuery(quizId);
  const [filter, setFilter] = useState<ReviewFilter>("all");

  const attempt = attemptQuery.data?.attempt;
  const attemptStats = attemptQuery.data?.attemptStats ?? null;
  const review = useMemo(() => attemptQuery.data?.review ?? [], [attemptQuery.data?.review]);

  const correctCount = useMemo(() => review.filter((r) => r.isCorrect).length, [review]);
  const wrongCount = Math.max(0, review.length - correctCount);
  const scorePercent =
    review.length > 0 ? Math.round((correctCount / review.length) * 100) : 0;

  const filteredReview = useMemo(() => {
    if (filter === "wrong") return review.filter((r) => !r.isCorrect);
    if (filter === "correct") return review.filter((r) => r.isCorrect);
    return review;
  }, [filter, review]);

  const handleOpenSource = (
    item: AttemptReviewItem,
    source: QuestionSource,
    questionNumber: number
  ) => {
    // GĐ5 Telemetry: log explicit user click on "Mở nguồn" (for both correct & wrong answers)
    void recordSourceOpened({
      questionId: item.questionId,
      documentId: source.documentId,
      pageNumber: source.pageNumber,
      attemptId,
      hadBbox: Boolean(source.bbox),
    }).catch(() => undefined);

    router.push({
      pathname: "/documents/[documentId]/viewer",
      params: {
        documentId: source.documentId,
        page: String(source.pageNumber),
        ...(source.bbox ? { bbox: JSON.stringify(source.bbox) } : {}),
        sourceLabel: `Nguồn câu ${questionNumber} · ${source.documentName} · Trang ${source.pageNumber}`,
        attemptId,
        questionId: item.questionId,
        questionNumber: String(questionNumber),
      },
    } as Href);
  };

  if (attemptQuery.isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.summarySubtitle, { color: colors.textSecondary }]}>
            Đang tổng hợp kết quả và đáp án chi tiết...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (attemptQuery.error || !attempt || !attempt.completedAt) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerLoader}>
          <InfoCallout
            tone="error"
            title="Chưa có kết quả bài làm"
            body={
              attemptQuery.error instanceof ApiClientError
                ? attemptQuery.error.message
                : "Lượt làm bài chưa hoàn tất hoặc không tìm thấy."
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

  const subjectId = quizQuery.data?.quiz.subjectId;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <ResponsiveContainer variant="content" style={styles.topBarInner}>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.replace(
                (subjectId ? `/subjects/${subjectId}` : `/quizzes/${quizId}`) as Href
              )
            }
            style={styles.backButton}
          >
            <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>
              {subjectId ? "Về môn học" : "Về bộ quiz"}
            </Text>
          </Pressable>
          <Text style={[styles.topBarScore, { color: colors.textSecondary }]}>
            {correctCount}/{review.length} ({scorePercent}%)
          </Text>
        </ResponsiveContainer>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="content">
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.overline, { color: colors.primaryDark }]}>
              KẾT QUẢ PHIÊN QUIZ
            </Text>
            <View style={styles.scoreHeadlineRow}>
              <Text style={[styles.scoreBig, { color: colors.textPrimary }]}>
                {correctCount}/{review.length}
              </Text>
              <Text
                style={[
                  styles.scorePercent,
                  { color: scorePercent >= 80 ? colors.success : colors.primaryDark },
                ]}
              >
                ({scorePercent}%)
              </Text>
            </View>

            {attemptStats?.isNewBestScore ? (
              <View
                style={[
                  styles.recordBanner,
                  { backgroundColor: colors.primaryTintSurface, borderColor: colors.primary },
                ]}
              >
                <Trophy size={16} strokeWidth={2.2} color={colors.primaryDark} />
                <View style={styles.recordBannerBody}>
                  <Text style={[styles.recordBannerTitle, { color: colors.primaryDark }]}>
                    Kỷ lục điểm mới!
                  </Text>
                  <Text style={[styles.recordBannerDesc, { color: colors.textSecondary }]}>
                    {attemptStats.previousBestScore !== null
                      ? `Vượt kỷ lục trước đó (${attemptStats.previousBestScore}/${attemptStats.bestTotalQuestions}) · Lượt làm thứ ${attemptStats.completedAttemptCount}`
                      : `Điểm mốc đầu tiên của bạn cho bộ quiz này · Tiếp tục phát huy!`}
                  </Text>
                </View>
              </View>
            ) : attemptStats && attemptStats.completedAttemptCount > 1 ? (
              <View style={styles.bestComparisonRow}>
                <Trophy size={14} strokeWidth={2} color={colors.primaryDark} />
                <Text style={[styles.bestComparisonText, { color: colors.textSecondary }]}>
                  Điểm cao nhất của bạn: {attemptStats.bestScore}/{attemptStats.bestTotalQuestions}{" "}
                  ({attemptStats.bestPercent}%) · {attemptStats.completedAttemptCount} lượt làm
                </Text>
              </View>
            ) : null}

            <Text style={[styles.summarySubtitle, { color: colors.textSecondary }]}>
              {wrongCount === 0
                ? "Xuất sắc! Bạn đã trả lời đúng toàn bộ câu hỏi. Bạn vẫn có thể bấm 'Mở nguồn' ở bất kỳ câu nào để đối chiếu lại slide gốc."
                : `${wrongCount} câu trả lời sai đã tự động được thêm vào Hộp 1 (Leitner) để bạn ôn lại vào ngày mai.`}
            </Text>

            <View style={[styles.metricsStrip, { borderTopColor: colors.border }]}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.success }]}>
                  {correctCount}
                </Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Câu đúng</Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.error }]}>{wrongCount}</Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Câu sai</Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.primaryDark }]}>
                  {wrongCount}
                </Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Vào Leitner</Text>
              </View>
            </View>
          </View>

          <View style={styles.filterRow}>
            {(
              [
                { key: "all", label: `Tất cả (${review.length})` },
                { key: "wrong", label: `Câu sai (${wrongCount})` },
                { key: "correct", label: `Câu đúng (${correctCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  accessibilityRole="button"
                  onPress={() => setFilter(tab.key)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      { color: active ? colors.primaryDark : colors.textSecondary },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {filteredReview.map((item) => {
            const originalNumber =
              review.findIndex((r) => r.questionId === item.questionId) + 1;
            const primarySource = item.sources[0] ?? null;

            return (
              <View
                key={item.questionId}
                style={[
                  styles.reviewCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.reviewHeader}>
                  <Text style={[styles.reviewNumber, { color: colors.primaryDark }]}>
                    CÂU {originalNumber}
                  </Text>
                  <View style={styles.reviewStatusRow}>
                    {item.isCorrect ? (
                      <CheckCircle2 size={16} strokeWidth={2.2} color={colors.success} />
                    ) : (
                      <XCircle size={16} strokeWidth={2.2} color={colors.error} />
                    )}
                    <Text
                      style={[
                        styles.reviewStatusText,
                        { color: item.isCorrect ? colors.success : colors.error },
                      ]}
                    >
                      {item.isCorrect
                        ? "Trả lời đúng"
                        : item.selectedIndex === null
                          ? "Chưa trả lời"
                          : "Trả lời sai"}
                    </Text>
                  </View>
                </View>

                <QuestionVerificationBadge status={item.verification?.status} />

                <RichMathText
                  content={item.questionText}
                  textStyle={styles.questionTextStyle}
                />

                <QuestionMediaGallery assets={item.mediaAssets} />

                <View style={styles.optionsStack}>
                  {item.options.map((opt, idx) => {
                    const isCorrectOpt = idx === item.correctIndex;
                    const isUserWrong = idx === item.selectedIndex && !item.isCorrect;

                    const bg = isCorrectOpt
                      ? colors.successSoft
                      : isUserWrong
                        ? colors.errorSoft
                        : colors.canvas;
                    const border = isCorrectOpt
                      ? colors.success
                      : isUserWrong
                        ? colors.error
                        : colors.border;
                    const letterColor = isCorrectOpt
                      ? colors.success
                      : isUserWrong
                        ? colors.error
                        : colors.textSecondary;

                    return (
                      <View
                        key={`${item.questionId}-r-${idx}`}
                        style={[styles.optionRow, { backgroundColor: bg, borderColor: border }]}
                      >
                        <Text style={[styles.optionLetter, { color: letterColor }]}>
                          {OPTION_LETTERS[idx]}.
                        </Text>
                        <View style={styles.optionContent}>
                          <RichMathText content={opt} />
                        </View>
                      </View>
                    );
                  })}
                </View>

                <View
                  style={[
                    styles.explanationBox,
                    { backgroundColor: colors.primaryTintSurface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.explanationLabel, { color: colors.primaryDark }]}>
                    Giải thích
                  </Text>
                  <RichMathText content={item.explanation} color={colors.textPrimary} />
                </View>

                <QuestionVerificationCard
                  verification={item.verification}
                  attemptCompletedAt={attempt.completedAt}
                />

                <View style={[styles.sourceBox, { borderTopColor: colors.border }]}>
                  {primarySource ? (
                    <Text style={[styles.sourceInfoText, { color: colors.textMuted }]}>
                      Nguồn: {primarySource.documentName} · Trang {primarySource.pageNumber}
                      {primarySource.bbox ? " (có đóng khung & phóng to đoạn nguồn)" : ""}
                    </Text>
                  ) : (
                    <Text style={[styles.sourceInfoText, { color: colors.textMuted }]}>
                      Chưa xác định được trang slide nguồn tương ứng cho câu hỏi này.
                    </Text>
                  )}

                  <View style={styles.reviewActionsRow}>
                    {primarySource ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => handleOpenSource(item, primarySource, originalNumber)}
                        style={[
                          styles.inlineActionBtn,
                          {
                            backgroundColor: colors.primarySoft,
                            borderColor: colors.primary,
                          },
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
                            questionId: item.questionId,
                            questionPreview: item.questionText.slice(0, 140),
                          },
                        } as Href)
                      }
                      style={[
                        styles.inlineActionBtn,
                        { backgroundColor: colors.canvas, borderColor: colors.border },
                      ]}
                    >
                      <Flag size={15} strokeWidth={2} color={colors.textSecondary} />
                      <Text style={[styles.inlineActionText, { color: colors.textSecondary }]}>
                        Báo câu sai
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}

          <View style={styles.bottomActions}>
            <DuoQuizButton
              label="Làm lại bộ quiz này"
              variant="primary"
              leftIcon={<RefreshCw size={17} strokeWidth={2} color={colors.onPrimary} />}
              onPress={() => router.replace(`/quizzes/${quizId}` as Href)}
            />
            {subjectId ? (
              <DuoQuizButton
                label="Về chi tiết môn học"
                variant="secondary"
                onPress={() => router.replace(`/subjects/${subjectId}` as Href)}
              />
            ) : null}
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
