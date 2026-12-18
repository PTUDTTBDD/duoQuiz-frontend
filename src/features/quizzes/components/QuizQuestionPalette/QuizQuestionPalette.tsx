import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from "react-native";
import Svg, { Polygon } from "react-native-svg";
import {
  ChevronDown,
  ChevronUp,
  Flag,
  LayoutGrid,
} from "@/components/ui/Icons/LucideIcons";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import type { RecordedAttemptAnswer } from "@/features/quizzes/api/quizzes.api";
import {
  chunkQuestionIndices,
  getPaletteColumnCount,
  resolveQuestionCellVisual,
  summarizePaletteStats,
  type QuizPaletteMode,
} from "@/features/quizzes/utils/question-palette";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./QuizQuestionPalette.styles";

export interface QuizQuestionPaletteProps {
  mode: QuizPaletteMode;
  questionIds: readonly string[];
  currentIndex: number;
  answersByQuestion: Readonly<Record<string, RecordedAttemptAnswer | undefined>>;
  flaggedQuestionIds?: ReadonlySet<string>;
  expanded: boolean;
  isSubmitting?: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelectQuestion: (index: number) => void;
  onRequestSubmit: () => void;
}

const DEFAULT_DRAWER_HEIGHT = 320;
const EXPAND_DURATION_MS = 240;
const COLLAPSE_DURATION_MS = 200;

export function QuizQuestionPalette({
  mode,
  questionIds,
  currentIndex,
  answersByQuestion,
  flaggedQuestionIds,
  expanded,
  isSubmitting = false,
  onToggle,
  onClose,
  onSelectQuestion,
  onRequestSubmit,
}: QuizQuestionPaletteProps) {
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();
  const { height: windowHeight } = useWindowDimensions();

  const [isDrawerMounted, setIsDrawerMounted] = useState(expanded);
  const [drawerHeight, setDrawerHeight] = useState(DEFAULT_DRAWER_HEIGHT);
  const slideAnim = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  const columns = getPaletteColumnCount(isTablet);
  const rows = useMemo(
    () => chunkQuestionIndices(questionIds.length, columns),
    [questionIds.length, columns]
  );
  const stats = useMemo(
    () => summarizePaletteStats(questionIds, answersByQuestion, flaggedQuestionIds),
    [questionIds, answersByQuestion, flaggedQuestionIds]
  );

  const isImmediate = mode === "IMMEDIATE";
  const gridMaxHeight = Math.max(180, Math.min(300, Math.round(windowHeight * 0.36)));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== "web";
    if (expanded) {
      setIsDrawerMounted(true);
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: EXPAND_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: COLLAPSE_DURATION_MS,
        easing: Easing.in(Easing.cubic),
        useNativeDriver,
      }).start(({ finished }) => {
        if (finished) {
          setIsDrawerMounted(false);
        }
      });
    }
  }, [expanded, slideAnim]);

  const handleDrawerLayout = (event: LayoutChangeEvent) => {
    const nextHeight = Math.ceil(event.nativeEvent.layout.height);
    if (nextHeight > 0 && Math.abs(nextHeight - drawerHeight) > 4) {
      setDrawerHeight(nextHeight);
    }
  };

  if (questionIds.length <= 1) {
    return null;
  }

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [drawerHeight, 0],
  });

  return (
    <>
      {isDrawerMounted ? (
        <View
          style={styles.overlayHost}
          pointerEvents={expanded ? "auto" : "none"}
        >
          <Animated.View
            style={[
              styles.backdrop,
              {
                backgroundColor: colors.overlay,
                opacity: slideAnim,
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thu gọn danh sách câu hỏi"
              onPress={onClose}
              style={styles.backdropPressable}
            />
          </Animated.View>

          <Animated.View
            onLayout={handleDrawerLayout}
            style={[
              styles.drawerSheet,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                transform: [{ translateY }],
              },
            ]}
          >
            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>

            <ResponsiveContainer variant="content">
              <View style={styles.drawerHeaderRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Thu gọn danh sách câu hỏi"
                  onPress={onClose}
                  style={styles.drawerTitleButton}
                >
                  <LayoutGrid size={17} strokeWidth={2} color={colors.primary} />
                  <Text
                    style={[styles.drawerTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    Danh sách câu ({stats.answeredCount}/{stats.total})
                  </Text>
                </Pressable>

                <View style={styles.drawerHeaderActions}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isSubmitting}
                    onPress={() => {
                      onClose();
                      onRequestSubmit();
                    }}
                    style={[
                      styles.quickSubmitBtn,
                      {
                        backgroundColor: colors.primaryTintSurface,
                        borderColor: colors.primary,
                        opacity: isSubmitting ? 0.6 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.quickSubmitText, { color: colors.primaryDark }]}>
                      Nộp bài
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Thu gọn bảng câu hỏi"
                    onPress={onClose}
                    style={[
                      styles.collapseIconBtn,
                      {
                        backgroundColor: colors.canvas,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <ChevronDown size={17} strokeWidth={2.2} color={colors.textSecondary} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.legendRow}>
                {isImmediate ? (
                  <>
                    <View style={styles.legendItem}>
                      <View
                        style={[
                          styles.legendSwatch,
                          {
                            backgroundColor: colors.successSoft,
                            borderColor: colors.success,
                          },
                        ]}
                      />
                      <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
                        Đúng ({stats.correctCount})
                      </Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View
                        style={[
                          styles.legendSwatch,
                          {
                            backgroundColor: colors.errorSoft,
                            borderColor: colors.error,
                          },
                        ]}
                      />
                      <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
                        Sai ({stats.wrongCount})
                      </Text>
                    </View>
                  </>
                ) : (
                  <View style={styles.legendItem}>
                    <View
                      style={[
                        styles.legendSwatch,
                        {
                          backgroundColor: colors.primarySoft,
                          borderColor: colors.primary,
                        },
                      ]}
                    />
                    <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
                      Đã chọn ({stats.answeredCount})
                    </Text>
                  </View>
                )}

                <View style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendSwatch,
                      {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary,
                      },
                    ]}
                  />
                  <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
                    Đang mở
                  </Text>
                </View>

                <View style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendSwatch,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  />
                  <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
                    Chưa làm ({stats.unansweredCount})
                  </Text>
                </View>

                {!isImmediate ? (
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
                    <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
                      Đặt cờ ({stats.flaggedCount})
                    </Text>
                  </View>
                ) : null}
              </View>

              <ScrollView
                style={[styles.gridScroll, { maxHeight: gridMaxHeight }]}
                contentContainerStyle={styles.gridContainer}
                showsVerticalScrollIndicator={false}
              >
                {rows.map((row, rowIndex) => (
                  <View key={`row-${rowIndex}`} style={styles.gridRow}>
                    {row.map((questionIdx, colIndex) => {
                      if (questionIdx === null) {
                        return (
                          <View
                            key={`empty-${rowIndex}-${colIndex}`}
                            style={styles.cellSpacer}
                          />
                        );
                      }

                      const qId = questionIds[questionIdx];
                      const isCurrent = questionIdx === currentIndex;
                      const isFlagged = !isImmediate && Boolean(flaggedQuestionIds?.has(qId));
                      const visual = resolveQuestionCellVisual({
                        mode,
                        isCurrent,
                        answer: answersByQuestion[qId],
                        colors,
                      });

                      return (
                        <Pressable
                          key={qId}
                          accessibilityRole="button"
                          accessibilityLabel={`Câu ${questionIdx + 1}${isFlagged ? " (đã đặt cờ)" : ""}`}
                          accessibilityState={{ selected: isCurrent }}
                          onPress={() => {
                            onSelectQuestion(questionIdx);
                            onClose();
                          }}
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
                              width={12}
                              height={12}
                              viewBox="0 0 12 12"
                              style={styles.flagCornerTriangle}
                            >
                              <Polygon points="0,0 12,0 12,12" fill={colors.error} />
                            </Svg>
                          ) : null}
                          <Text style={[styles.cellText, { color: visual.textColor }]}>
                            {questionIdx + 1}
                          </Text>
                          {visual.showCurrentIndicator ? (
                            <View
                              style={[
                                styles.activeDot,
                                { backgroundColor: visual.borderColor },
                              ]}
                            />
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </ScrollView>
            </ResponsiveContainer>
          </Animated.View>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          expanded ? "Thu gọn danh sách câu hỏi" : "Mở rộng danh sách câu hỏi"
        }
        onPress={onToggle}
        style={[
          styles.dockBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
        ]}
      >
        <ResponsiveContainer variant="content">
          <View style={styles.dockBarRow}>
            <View style={styles.dockBarLeft}>
              <LayoutGrid size={16} strokeWidth={2} color={colors.primary} />
              <Text
                style={[styles.dockBarTitle, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                Danh sách câu hỏi
              </Text>
              <View style={[styles.countPill, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.countPillText, { color: colors.primaryDark }]}>
                  {stats.answeredCount}/{stats.total}
                </Text>
              </View>
              {isImmediate && stats.answeredCount > 0 ? (
                <View style={styles.miniStatsRow}>
                  <Text style={[styles.miniStatText, { color: colors.success }]}>
                    ✓{stats.correctCount}
                  </Text>
                  <Text style={[styles.miniStatText, { color: colors.error }]}>
                    ✕{stats.wrongCount}
                  </Text>
                </View>
              ) : !isImmediate && stats.flaggedCount > 0 ? (
                <View style={[styles.flagCountPill, { backgroundColor: colors.errorSoft }]}>
                  <Flag size={11} strokeWidth={2.4} color={colors.error} />
                  <Text style={[styles.flagCountText, { color: colors.error }]}>
                    {stats.flaggedCount}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.dockBarRight}>
              <Text style={[styles.dockActionLabel, { color: colors.primaryDark }]}>
                {expanded ? "Thu gọn" : "Mở rộng"}
              </Text>
              {expanded ? (
                <ChevronDown size={17} strokeWidth={2.2} color={colors.primaryDark} />
              ) : (
                <ChevronUp size={17} strokeWidth={2.2} color={colors.primaryDark} />
              )}
            </View>
          </View>
        </ResponsiveContainer>
      </Pressable>
    </>
  );
}

