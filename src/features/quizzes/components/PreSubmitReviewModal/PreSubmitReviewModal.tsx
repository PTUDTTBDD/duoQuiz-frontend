import { useMemo } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Polygon } from "react-native-svg";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { ArrowLeft, Clock } from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import type { RecordedAttemptAnswer } from "@/features/quizzes/api/quizzes.api";
import {
  chunkQuestionIndices,
  getPaletteColumnCount,
  resolveQuestionCellVisual,
  summarizePaletteStats,
} from "@/features/quizzes/utils/question-palette";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./PreSubmitReviewModal.styles";

export interface PreSubmitReviewModalProps {
  visible: boolean;
  questionIds: readonly string[];
  currentIndex: number;
  answersByQuestion: Readonly<Record<string, RecordedAttemptAnswer | undefined>>;
  flaggedQuestionIds: ReadonlySet<string>;
  remainingTimeLabel?: string | null;
  lowTime?: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onJumpToQuestion: (index: number) => void;
  onConfirmSubmit: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function PreSubmitReviewModal({
  visible,
  questionIds,
  currentIndex,
  answersByQuestion,
  flaggedQuestionIds,
  remainingTimeLabel = null,
  lowTime = false,
  isSubmitting = false,
  onClose,
  onJumpToQuestion,
  onConfirmSubmit,
}: PreSubmitReviewModalProps) {
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();

  const stats = useMemo(
    () => summarizePaletteStats(questionIds, answersByQuestion, flaggedQuestionIds),
    [answersByQuestion, flaggedQuestionIds, questionIds],
  );

  const columns = getPaletteColumnCount(isTablet);
  const rows = useMemo(
    () => chunkQuestionIndices(questionIds.length, columns),
    [columns, questionIds.length],
  );

  const warningMessage = useMemo(() => {
    if (stats.flaggedUnansweredCount > 0) {
      return `Bạn còn ${stats.flaggedUnansweredCount} câu đã đặt cờ nhưng chưa trả lời (tổng cộng ${stats.unansweredCount} câu chưa làm). Các câu bỏ trống sẽ tính là sai và đưa vào Hộp 1 Leitner.`;
    }
    if (stats.unansweredCount > 0) {
      return `Bạn còn ${stats.unansweredCount} câu chưa trả lời. Các câu bỏ trống sẽ tính là sai và đưa vào Hộp 1 Leitner.`;
    }
    if (stats.flaggedCount > 0) {
      return `Bạn đã chọn đáp án cho tất cả ${stats.total} câu, trong đó có ${stats.flaggedCount} câu đang đặt cờ cần rà lại nếu muốn.`;
    }
    return null;
  }, [stats.flaggedCount, stats.flaggedUnansweredCount, stats.total, stats.unansweredCount]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View
          style={[
            styles.topBar,
            { backgroundColor: colors.surface, borderBottomColor: colors.border },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={styles.backBtn}
          >
            <ArrowLeft size={19} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Làm tiếp</Text>
          </Pressable>

          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            Kiểm tra trước khi nộp
          </Text>

          {remainingTimeLabel ? (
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
                size={13}
                strokeWidth={2}
                color={lowTime ? colors.error : colors.primaryDark}
              />
              <Text
                style={[
                  styles.timerText,
                  { color: lowTime ? colors.error : colors.primaryDark },
                ]}
              >
                {remainingTimeLabel}
              </Text>
            </View>
          ) : (
            <Text style={[styles.timerText, { color: colors.textMuted }]}>
              {stats.answeredCount}/{stats.total}
            </Text>
          )}
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer variant="content">
            <View style={styles.statsGrid}>
              <View
                style={[
                  styles.statCard,
                  { backgroundColor: colors.primaryTintSurface, borderColor: colors.primarySoft },
                ]}
              >
                <Text style={[styles.statValue, { color: colors.primaryDark }]}>
                  {stats.answeredCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Đã trả lời</Text>
              </View>

              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: stats.unansweredCount > 0 ? colors.warningSoft : colors.surface,
                    borderColor: stats.unansweredCount > 0 ? colors.warning : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statValue,
                    { color: stats.unansweredCount > 0 ? colors.warning : colors.textPrimary },
                  ]}
                >
                  {stats.unansweredCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Chưa trả lời</Text>
              </View>

              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: stats.flaggedCount > 0 ? colors.errorSoft : colors.surface,
                    borderColor: stats.flaggedCount > 0 ? colors.error : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statValue,
                    { color: stats.flaggedCount > 0 ? colors.error : colors.textPrimary },
                  ]}
                >
                  {stats.flaggedCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Đã đặt cờ</Text>
              </View>

              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor:
                      stats.flaggedUnansweredCount > 0 ? colors.errorSoft : colors.surface,
                    borderColor:
                      stats.flaggedUnansweredCount > 0 ? colors.error : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statValue,
                    {
                      color:
                        stats.flaggedUnansweredCount > 0 ? colors.error : colors.textPrimary,
                    },
                  ]}
                >
                  {stats.flaggedUnansweredCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Cờ · Chưa làm
                </Text>
              </View>
            </View>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendSwatch,
                    { backgroundColor: colors.primarySoft, borderColor: colors.primary },
                  ]}
                />
                <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Đã chọn</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendSwatch,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                />
                <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
                  Chưa trả lời
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendFlagSwatch,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Svg width={7} height={7} viewBox="0 0 10 10" style={styles.flagCornerTriangle}>
                    <Polygon points="0,0 10,0 10,10" fill={colors.error} />
                  </Svg>
                </View>
                <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>Đã đặt cờ</Text>
              </View>
            </View>

            <View
              style={[
                styles.gridCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.gridHint, { color: colors.textMuted }]}>
                Chạm vào bất kỳ câu hỏi nào bên dưới để quay lại kiểm tra hoặc sửa đáp án.
              </Text>

              {rows.map((row, rowIndex) => (
                <View key={`review-row-${rowIndex}`} style={styles.gridRow}>
                  {row.map((questionIdx, colIndex) => {
                    if (questionIdx === null) {
                      return (
                        <View
                          key={`review-empty-${rowIndex}-${colIndex}`}
                          style={styles.cellSpacer}
                        />
                      );
                    }

                    const qId = questionIds[questionIdx];
                    const answer = answersByQuestion[qId];
                    const isCurrent = questionIdx === currentIndex;
                    const isFlagged = flaggedQuestionIds.has(qId);
                    const visual = resolveQuestionCellVisual({
                      mode: "REVIEW_AFTER_SUBMIT",
                      isCurrent,
                      answer,
                      colors,
                    });
                    const choiceLetter =
                      answer !== undefined
                        ? OPTION_LETTERS[answer.selectedIndex] ?? "✓"
                        : "—";

                    return (
                      <Pressable
                        key={qId}
                        accessibilityRole="button"
                        accessibilityLabel={`Câu ${questionIdx + 1}${isFlagged ? ", đã đặt cờ" : ""}${answer ? `, đã chọn ${choiceLetter}` : ", chưa trả lời"}`}
                        onPress={() => onJumpToQuestion(questionIdx)}
                        style={[
                          styles.cell,
                          {
                            backgroundColor: visual.backgroundColor,
                            borderColor: visual.borderColor,
                            borderWidth: visual.borderWidth,
                          },
                        ]}
                      >
                        {isFlagged ? (
                          <Svg
                            pointerEvents="none"
                            width={14}
                            height={14}
                            viewBox="0 0 14 14"
                            style={styles.flagCornerTriangle}
                          >
                            <Polygon points="0,0 14,0 14,14" fill={colors.error} />
                          </Svg>
                        ) : null}
                        <Text style={[styles.cellNumber, { color: visual.textColor }]}>
                          {questionIdx + 1}
                        </Text>
                        <Text
                          style={[
                            styles.cellChoice,
                            {
                              color: answer
                                ? visual.textColor
                                : isCurrent
                                  ? colors.onPrimary
                                  : colors.textMuted,
                            },
                          ]}
                        >
                          {choiceLetter}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>

            {warningMessage ? (
              <InfoCallout
                tone={stats.unansweredCount > 0 ? "error" : "neutral"}
                body={warningMessage}
                style={styles.warningCallout}
              />
            ) : (
              <InfoCallout
                tone="success"
                body={`Tuyệt vời! Bạn đã hoàn thành toàn bộ ${stats.total}/${stats.total} câu hỏi và sẵn sàng nộp bài.`}
                style={styles.warningCallout}
              />
            )}
          </ResponsiveContainer>
        </ScrollView>

        <View
          style={[
            styles.footerBar,
            { backgroundColor: colors.surface, borderTopColor: colors.border },
          ]}
        >
          <ResponsiveContainer variant="content">
            <View style={styles.footerRow}>
              <DuoQuizButton
                label="Quay lại làm tiếp"
                variant="secondary"
                disabled={isSubmitting}
                onPress={onClose}
                style={styles.footerFlex}
              />
              <DuoQuizButton
                label="Xác nhận nộp bài"
                variant="primary"
                loading={isSubmitting}
                onPress={onConfirmSubmit}
                style={styles.footerFlex}
              />
            </View>
          </ResponsiveContainer>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
