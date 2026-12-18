import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizSwitch } from "@/components/ui/DuoQuizSwitch/DuoQuizSwitch";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  History,
  MessageSquare,
  Sparkles,
  Trophy,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import type { AttemptMode } from "@/features/quizzes/api/quizzes.api";
import {
  useCreateAttemptMutation,
  useQuizDetailQuery,
} from "@/features/quizzes/hooks/useQuizzes";
import {
  formatAttemptDateTime,
  formatAttemptModeLabel,
} from "@/features/quizzes/utils/attempt-format";
import { formatSkipReason } from "@/lib/file-validation";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./QuizDetailPage.styles";

interface QuizDetailPageProps {
  quizId: string;
  initialMode?: AttemptMode;
  initialTimerMinutes?: number;
  initialCacheHit?: boolean;
}

const TIMER_PRESETS = [15, 30, 45, 60] as const;

function formatDifficultyLabel(diff?: string): string {
  switch (diff) {
    case "easy":
      return "Dễ";
    case "medium":
      return "Trung bình";
    case "hard":
      return "Khó";
    default:
      return "Hỗn hợp";
  }
}

export function QuizDetailPage({
  quizId,
  initialMode = "IMMEDIATE",
  initialTimerMinutes = 0,
  initialCacheHit = false,
}: QuizDetailPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const detailQuery = useQuizDetailQuery(quizId);
  const createAttemptMutation = useCreateAttemptMutation();

  const [mode, setMode] = useState<AttemptMode>(initialMode);
  const [timerEnabled, setTimerEnabled] = useState(initialTimerMinutes >= 5);
  const [timerMinutes, setTimerMinutes] = useState(
    initialTimerMinutes >= 5 ? initialTimerMinutes : 30
  );
  const [startError, setStartError] = useState<string | null>(null);

  const quiz = detailQuery.data?.quiz;
  const questions = detailQuery.data?.questions ?? [];
  const attempts = detailQuery.data?.attempts ?? [];
  const attemptStats = quiz?.attemptStats;
  const completedAttempts = attempts.filter((a) => Boolean(a.completedAt));
  const pendingFlagCount = quiz?.pendingFlagCount ?? 0;

  const handleStartAttempt = async () => {
    if (!quiz) return;
    setStartError(null);
    try {
      const created = await createAttemptMutation.mutateAsync({
        quizId: quiz.id,
        mode,
      });
      const vSummary = created.verificationSummary;
      router.replace({
        pathname: "/quizzes/[quizId]/session",
        params: {
          quizId: quiz.id,
          attemptId: created.attempt.id,
          timerMinutes: mode === "REVIEW_AFTER_SUBMIT" && timerEnabled ? String(timerMinutes) : "0",
          ...(vSummary && vSummary.processedCount > 0
            ? {
                verifiedProcessed: String(vSummary.processedCount),
                verifiedRevised: String(vSummary.revisedCount),
                verifiedConfirmed: String(vSummary.confirmedCount),
              }
            : {}),
        },
      } as Href);
    } catch (err) {
      setStartError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể bắt đầu phiên làm bài. Vui lòng thử lại."
      );
    }
  };

  if (detailQuery.isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            Đang tải thông tin bộ quiz...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (detailQuery.error || !quiz) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ResponsiveContainer variant="form">
            <Pressable
              accessibilityRole="button"
              onPress={() => safeGoBack(router, "/(tabs)/subjects" as Href)}
              style={styles.backButton}
            >
              <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
              <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Quay lại</Text>
            </Pressable>
            <InfoCallout
              tone="error"
              title="Không tìm thấy bộ quiz"
              body={
                detailQuery.error instanceof ApiClientError
                  ? detailQuery.error.message
                  : "Bộ quiz không tồn tại hoặc đã bị xóa."
              }
              style={styles.callout}
            />
            <DuoQuizButton
              label="Thử tải lại"
              variant="primary"
              onPress={() => {
                void detailQuery.refetch();
              }}
            />
          </ResponsiveContainer>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const isGenerating = quiz.status === "GENERATING";
  const isReady = quiz.status === "READY";
  const isFailed = quiz.status === "FAILED_LLM";
  const skippedSummary = quiz.skippedPagesSummary ?? [];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <ResponsiveContainer variant="form">
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.replace(`/subjects/${quiz.subjectId}` as Href)
            }
            style={styles.backButton}
          >
            <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Về môn học</Text>
          </Pressable>
        </ResponsiveContainer>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="form">
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: isFailed ? colors.error : colors.border,
              },
            ]}
          >
            <View style={styles.headerRow}>
              <Text style={[styles.overline, { color: colors.primaryDark }]}>BỘ CÂU HỎI QUIZ</Text>
              <View style={styles.statusInline}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isFailed
                        ? colors.error
                        : isReady
                          ? colors.primaryDark
                          : colors.textMuted,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.statusLabel,
                    { color: isFailed ? colors.error : colors.textSecondary },
                  ]}
                >
                  {isReady ? "Sẵn sàng" : isFailed ? "Tạo thất bại" : "AI đang tạo..."}
                </Text>
              </View>
            </View>

            <Text style={[styles.title, { color: colors.textPrimary }]}>{quiz.title}</Text>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              Nguồn từ {quiz.documentIds.length} tài liệu PDF
              {attemptStats && attemptStats.completedCount > 0
                ? ` · Đã hoàn thành ${attemptStats.completedCount} lượt làm bài`
                : ""}
            </Text>

            {initialCacheHit && isReady ? (
              <Text style={[styles.metaText, { color: colors.primaryDark }]}>
                Đã tải ngay từ bộ nhớ đệm (trùng bộ tài liệu và cấu hình trước đó).
              </Text>
            ) : null}

            {quiz.customPrompt ? (
              <View
                style={[
                  styles.promptQuoteBox,
                  { backgroundColor: colors.primaryTintSurface, borderColor: colors.border },
                ]}
              >
                <View style={styles.statusInline}>
                  <MessageSquare size={14} strokeWidth={2} color={colors.primaryDark} />
                  <Text style={[styles.promptQuoteLabel, { color: colors.primaryDark }]}>
                    Yêu cầu từ ô chat
                  </Text>
                </View>
                <Text style={[styles.promptQuoteText, { color: colors.textPrimary }]}>
                  “{quiz.customPrompt}”
                </Text>
              </View>
            ) : null}

            <View style={[styles.metricsStrip, { borderTopColor: colors.border }]}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                  {isReady ? questions.length : quiz.questionCount}
                </Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Câu hỏi</Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.primaryDark }]}>
                  {formatDifficultyLabel(quiz.difficulty)}
                </Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Độ khó</Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
              <View style={styles.metricItem}>
                {attemptStats && attemptStats.bestScore !== null ? (
                  <>
                    <Text style={[styles.metricValue, { color: colors.primaryDark }]}>
                      {attemptStats.bestScore}/{attemptStats.bestTotalQuestions}
                    </Text>
                    <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                      Cao nhất ({attemptStats.bestPercent}%)
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={[styles.metricValue, { color: colors.textSecondary }]}>—</Text>
                    <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                      Điểm cao nhất
                    </Text>
                  </>
                )}
              </View>
            </View>
          </View>

          {isGenerating ? (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.generatingBox}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.generatingTitle, { color: colors.textPrimary }]}>
                  AI đang biên soạn {quiz.questionCount} câu hỏi bám nguồn...
                </Text>
                <Text style={[styles.generatingBody, { color: colors.textSecondary }]}>
                  Hệ thống đang đối chiếu từng đoạn trong slide PDF, kiểm tra trùng lặp đáp án và
                  gắn tọa độ trang nguồn. Màn hình sẽ tự cập nhật khi hoàn tất.
                </Text>
              </View>
            </View>
          ) : null}

          {isFailed ? (
            <>
              <InfoCallout
                tone="error"
                title="Không thể hoàn tất tạo câu hỏi"
                body={
                  quiz.error?.message ||
                  "AI chưa thể sinh đủ câu hỏi hợp lệ từ tài liệu đã chọn. Bạn hãy thử tạo lại hoặc điều chỉnh yêu cầu trong ô chat."
                }
                style={styles.callout}
              />
              <DuoQuizButton
                label="Tạo lại bộ quiz"
                variant="primary"
                onPress={() =>
                  router.replace({
                    pathname: "/quizzes/configure",
                    params: { subjectId: quiz.subjectId },
                  } as Href)
                }
              />
            </>
          ) : null}

          {isReady ? (
            <>
              {skippedSummary.length > 0 ? (
                <View
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                    Các trang đã bỏ qua khi tạo quiz
                  </Text>
                  <Text style={[styles.metaText, { color: colors.textMuted }]}>
                    Những trang trống, mục lục hoặc lời cảm ơn sau không được dùng để sinh câu hỏi:
                  </Text>
                  {skippedSummary.map((doc) => (
                    <View
                      key={doc.documentId}
                      style={[styles.skippedDocBlock, { borderTopColor: colors.border }]}
                    >
                      <Text style={[styles.skippedDocName, { color: colors.textPrimary }]}>
                        {doc.documentName} ({doc.skippedPages.length}/{doc.pageCount} trang)
                      </Text>
                      <Text style={[styles.skippedPageItem, { color: colors.textSecondary }]}>
                        {doc.skippedPages
                          .map((p) => `Trang ${p.page_number} (${formatSkipReason(p.reason)})`)
                          .join(" · ")}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Chọn chế độ làm bài
                </Text>

                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected: mode === "IMMEDIATE" }}
                  onPress={() => setMode("IMMEDIATE")}
                  style={[
                    styles.modeCard,
                    {
                      backgroundColor:
                        mode === "IMMEDIATE" ? colors.primaryTintSurface : colors.canvas,
                      borderColor: mode === "IMMEDIATE" ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <View style={styles.modeHeader}>
                    <Text style={[styles.modeTitle, { color: colors.textPrimary }]}>
                      Chế độ 1 · Hiển thị đáp án ngay
                    </Text>
                    {mode === "IMMEDIATE" ? (
                      <CheckCircle2 size={18} strokeWidth={2.2} color={colors.primaryDark} />
                    ) : null}
                  </View>
                  <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                    Xem đúng/sai và giải thích ngay sau mỗi câu. Câu sai tự động đưa vào lịch ôn
                    Leitner.
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ selected: mode === "REVIEW_AFTER_SUBMIT" }}
                  onPress={() => setMode("REVIEW_AFTER_SUBMIT")}
                  style={[
                    styles.modeCard,
                    {
                      backgroundColor:
                        mode === "REVIEW_AFTER_SUBMIT" ? colors.primaryTintSurface : colors.canvas,
                      borderColor: mode === "REVIEW_AFTER_SUBMIT" ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <View style={styles.modeHeader}>
                    <Text style={[styles.modeTitle, { color: colors.textPrimary }]}>
                      Chế độ 2 · Review sau khi hoàn thành
                    </Text>
                    {mode === "REVIEW_AFTER_SUBMIT" ? (
                      <CheckCircle2 size={18} strokeWidth={2.2} color={colors.primaryDark} />
                    ) : null}
                  </View>
                  <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                    Tập trung làm trọn bài như thi thử; chỉ xem kết quả, giải thích & mở nguồn sau
                    khi nộp bài.
                  </Text>
                </Pressable>

                {mode === "REVIEW_AFTER_SUBMIT" ? (
                  <>
                    <View style={[styles.timerRow, { borderTopColor: colors.border }]}>
                      <Clock size={18} strokeWidth={2} color={colors.primaryDark} />
                      <View style={styles.timerInfo}>
                        <Text style={[styles.modeTitle, { color: colors.textPrimary }]}>
                          Bấm giờ kiểm tra
                        </Text>
                        <Text style={[styles.modeDesc, { color: colors.textMuted }]}>
                          {timerEnabled ? `Giới hạn ${timerMinutes} phút` : "Không giới hạn"}
                        </Text>
                      </View>
                      <DuoQuizSwitch
                        value={timerEnabled}
                        onValueChange={setTimerEnabled}
                        accessibilityLabel="Bấm giờ kiểm tra"
                      />
                    </View>
                    {timerEnabled ? (
                      <View style={styles.chipsWrap}>
                        {TIMER_PRESETS.map((m) => {
                          const active = timerMinutes === m;
                          return (
                            <Pressable
                              key={m}
                              accessibilityRole="button"
                              onPress={() => setTimerMinutes(m)}
                              style={[
                                styles.chip,
                                {
                                  backgroundColor: active ? colors.primarySoft : colors.canvas,
                                  borderColor: active ? colors.primary : colors.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.chipText,
                                  { color: active ? colors.primaryDark : colors.textSecondary },
                                ]}
                              >
                                {m} phút
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : null}
                  </>
                ) : null}
              </View>

              {pendingFlagCount > 0 ? (
                <InfoCallout
                  title={
                    createAttemptMutation.isPending
                      ? `AI đang đối chứng ${pendingFlagCount} câu hỏi bị báo sai...`
                      : `Có ${pendingFlagCount} câu hỏi chờ AI đối chứng`
                  }
                  body={
                    createAttemptMutation.isPending
                      ? "Hệ thống đang kiểm tra lại tài liệu PDF gốc kết hợp Web Search và cập nhật câu hỏi trước khi bắt đầu phiên làm bài."
                      : "Khi bạn bắt đầu lượt làm bài mới, AI sẽ tự động đối chứng các câu bạn đã báo sai với tài liệu PDF gốc và Web Search rồi hiển thị trạng thái \"Đã đối chứng lại\"."
                  }
                  style={styles.callout}
                />
              ) : null}

              {startError ? (
                <InfoCallout tone="error" body={startError} style={styles.callout} />
              ) : null}

              <View style={styles.actions}>
                {attemptStats?.inProgressAttemptId ? (
                  <DuoQuizButton
                    label="Tiếp tục lượt làm dở"
                    variant="secondary"
                    leftIcon={<Clock size={18} strokeWidth={2} color={colors.primaryDark} />}
                    onPress={() =>
                      router.push({
                        pathname: "/quizzes/[quizId]/session",
                        params: {
                          quizId: quiz.id,
                          attemptId: attemptStats.inProgressAttemptId!,
                          timerMinutes: "0",
                        },
                      } as Href)
                    }
                  />
                ) : null}
                <DuoQuizButton
                  label={
                    createAttemptMutation.isPending && pendingFlagCount > 0
                      ? "Đang đối chứng câu hỏi..."
                      : completedAttempts.length > 0
                        ? "Làm lại bài mới"
                        : "Bắt đầu làm bài"
                  }
                  variant="primary"
                  loading={createAttemptMutation.isPending}
                  leftIcon={<Sparkles size={18} strokeWidth={2} color={colors.onPrimary} />}
                  onPress={() => {
                    void handleStartAttempt();
                  }}
                />
                <DuoQuizButton
                  label="Tạo bộ quiz khác"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: "/quizzes/configure",
                      params: { subjectId: quiz.subjectId },
                    } as Href)
                  }
                />
              </View>

              {completedAttempts.length > 0 ? (
                <View
                  style={[
                    styles.card,
                    styles.historyCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.historyHeader}>
                    <View style={styles.statusInline}>
                      <History size={16} strokeWidth={2} color={colors.primaryDark} />
                      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                        Lịch sử làm bài ({completedAttempts.length})
                      </Text>
                    </View>
                    {attemptStats?.bestScore !== null && attemptStats?.bestScore !== undefined ? (
                      <View style={styles.bestInline}>
                        <Trophy size={13} strokeWidth={2.2} color={colors.primaryDark} />
                        <Text style={[styles.bestInlineText, { color: colors.primaryDark }]}>
                          Cao nhất {attemptStats.bestScore}/{attemptStats.bestTotalQuestions}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={[styles.metaText, { color: colors.textMuted }]}>
                    Chạm vào từng lượt làm để xem lại chi tiết đáp án, giải thích và mở trang slide
                    nguồn.
                  </Text>

                  <View style={styles.historyList}>
                    {completedAttempts.map((item, idx) => (
                      <Pressable
                        key={item.id}
                        accessibilityRole="button"
                        onPress={() =>
                          router.push({
                            pathname: "/quizzes/[quizId]/result",
                            params: { quizId: quiz.id, attemptId: item.id },
                          } as Href)
                        }
                        style={[
                          styles.historyRow,
                          {
                            borderTopColor: colors.border,
                            borderTopWidth: idx === 0 ? 0 : 1,
                          },
                        ]}
                      >
                        <View style={styles.historyRowLeft}>
                          <Text style={[styles.historyDate, { color: colors.textPrimary }]}>
                            {formatAttemptDateTime(item.completedAt ?? item.startedAt)}
                          </Text>
                          <Text style={[styles.historyMode, { color: colors.textMuted }]}>
                            {formatAttemptModeLabel(item.mode)}
                          </Text>
                        </View>
                        <View style={styles.historyRowRight}>
                          <Text
                            style={[
                              styles.historyScore,
                              {
                                color: item.isBestScore
                                  ? colors.primaryDark
                                  : colors.textPrimary,
                              },
                            ]}
                          >
                            {item.score ?? 0}/{item.totalQuestions} ({item.percent ?? 0}%)
                          </Text>
                          {item.isBestScore ? (
                            <View style={styles.bestInline}>
                              <Trophy size={12} strokeWidth={2.2} color={colors.primaryDark} />
                              <Text style={[styles.bestTagText, { color: colors.primaryDark }]}>
                                Điểm cao nhất
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <ChevronRight size={16} strokeWidth={2} color={colors.textMuted} />
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}
            </>
          ) : null}
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
