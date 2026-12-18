import { useEffect, useRef, useState } from "react";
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
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  XCircle,
} from "@/components/ui/Icons/LucideIcons";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { RichMathText } from "@/components/ui/RichMathText/RichMathText";
import type { QuestionEvidenceSummary } from "@/features/documents/utils/question-evidence";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./QuestionEvidenceDockPanel.styles";

export interface QuestionEvidenceDockPanelProps {
  evidence: QuestionEvidenceSummary;
  expanded: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const DEFAULT_DRAWER_HEIGHT = 280;
const EXPAND_DURATION_MS = 240;
const COLLAPSE_DURATION_MS = 200;

export function QuestionEvidenceDockPanel({
  evidence,
  expanded,
  onToggle,
  onClose,
}: QuestionEvidenceDockPanelProps) {
  const { colors } = useAppTheme();
  const { height: windowHeight } = useWindowDimensions();

  const [isDrawerMounted, setIsDrawerMounted] = useState(expanded);
  const [drawerHeight, setDrawerHeight] = useState(DEFAULT_DRAWER_HEIGHT);
  const slideAnim = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  const bodyMaxHeight = Math.max(160, Math.min(300, Math.round(windowHeight * 0.36)));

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

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [drawerHeight, 0],
  });
  const backdropOpacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.28],
  });

  const isCorrect = evidence.status === "correct";
  const isWrong = evidence.status === "wrong";

  const statusBg = isCorrect
    ? colors.successSoft
    : isWrong
      ? colors.errorSoft
      : colors.canvas;
  const statusBorder = isCorrect
    ? colors.success
    : isWrong
      ? colors.error
      : colors.border;
  const statusColor = isCorrect
    ? colors.success
    : isWrong
      ? colors.error
      : colors.textSecondary;
  const statusLabel = isCorrect
    ? "Trả lời đúng"
    : isWrong
      ? "Trả lời sai"
      : "Chưa trả lời";

  return (
    <>
      {isDrawerMounted ? (
        <View style={styles.overlayHost} pointerEvents={expanded ? "auto" : "none"}>
          <Animated.View
            style={[
              styles.backdrop,
              {
                backgroundColor: colors.overlay,
                opacity: backdropOpacity,
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chạm vào vùng ngoài để thu gọn câu hỏi và đáp án"
              onPress={onClose}
              style={styles.backdropPressable}
            />
          </Animated.View>

          <Animated.View
            onLayout={handleDrawerLayout}
            pointerEvents={expanded ? "auto" : "none"}
            style={[
              styles.drawerSheet,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                transform: [{ translateY }],
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thu gọn câu hỏi và đáp án"
              onPress={onClose}
              style={styles.handleWrap}
            >
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </Pressable>

            <ResponsiveContainer variant="content">
              <View style={styles.drawerHeaderRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Thu gọn nội dung câu hỏi"
                  onPress={onClose}
                  style={styles.drawerHeaderLeft}
                >
                  <Text style={[styles.drawerTitle, { color: colors.textPrimary }]}>
                    Câu {evidence.questionNumber}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: statusBg, borderColor: statusBorder },
                    ]}
                  >
                    {isCorrect ? (
                      <CheckCircle2 size={12} strokeWidth={2.2} color={statusColor} />
                    ) : isWrong ? (
                      <XCircle size={12} strokeWidth={2.2} color={statusColor} />
                    ) : null}
                    <Text style={[styles.statusBadgeText, { color: statusColor }]}>
                      {statusLabel}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Thu gọn bảng đối chiếu câu hỏi"
                  onPress={onClose}
                  style={[
                    styles.collapseBtn,
                    { backgroundColor: colors.canvas, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.collapseBtnText, { color: colors.textSecondary }]}>
                    Thu gọn
                  </Text>
                  <ChevronDown size={15} strokeWidth={2.2} color={colors.textSecondary} />
                </Pressable>
              </View>

              <ScrollView
                style={[styles.bodyScroll, { maxHeight: bodyMaxHeight }]}
                contentContainerStyle={styles.bodyContent}
                showsVerticalScrollIndicator
              >
                <View
                  style={[
                    styles.questionBox,
                    { backgroundColor: colors.canvas, borderColor: colors.border },
                  ]}
                >
                  <RichMathText
                    content={evidence.questionText}
                    textStyle={styles.questionText}
                  />
                </View>

                <View
                  style={[
                    styles.optionCard,
                    { backgroundColor: colors.successSoft, borderColor: colors.success },
                  ]}
                >
                  <View style={styles.optionHeaderRow}>
                    <CheckCircle2 size={14} strokeWidth={2.2} color={colors.success} />
                    <Text style={[styles.optionTag, { color: colors.success }]}>
                      Đáp án đúng
                    </Text>
                  </View>
                  <View style={styles.optionContentRow}>
                    <View style={[styles.letterPill, { backgroundColor: colors.success }]}>
                      <Text style={[styles.letterText, { color: colors.onPrimary }]}>
                        {evidence.correctOption.letter}
                      </Text>
                    </View>
                    <View style={styles.optionTextWrap}>
                      <RichMathText
                        content={evidence.correctOption.text}
                        textStyle={styles.optionText}
                      />
                    </View>
                  </View>
                </View>

                {evidence.wrongSelectedOption ? (
                  <View
                    style={[
                      styles.optionCard,
                      { backgroundColor: colors.errorSoft, borderColor: colors.error },
                    ]}
                  >
                    <View style={styles.optionHeaderRow}>
                      <XCircle size={14} strokeWidth={2.2} color={colors.error} />
                      <Text style={[styles.optionTag, { color: colors.error }]}>
                        Bạn đã chọn (sai)
                      </Text>
                    </View>
                    <View style={styles.optionContentRow}>
                      <View style={[styles.letterPill, { backgroundColor: colors.error }]}>
                        <Text style={[styles.letterText, { color: colors.onPrimary }]}>
                          {evidence.wrongSelectedOption.letter}
                        </Text>
                      </View>
                      <View style={styles.optionTextWrap}>
                        <RichMathText
                          content={evidence.wrongSelectedOption.text}
                          textStyle={styles.optionText}
                        />
                      </View>
                    </View>
                  </View>
                ) : evidence.status === "unanswered" ? (
                  <View
                    style={[
                      styles.unansweredNote,
                      { backgroundColor: colors.canvas, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.unansweredNoteText, { color: colors.textSecondary }]}>
                      Bạn chưa chọn đáp án cho câu hỏi này.
                    </Text>
                  </View>
                ) : null}
              </ScrollView>
            </ResponsiveContainer>
          </Animated.View>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          expanded ? "Thu gọn câu hỏi và đáp án" : "Mở rộng câu hỏi và đáp án"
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
              <Text style={[styles.dockTitle, { color: colors.textPrimary }]}>
                Câu {evidence.questionNumber}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: statusBg, borderColor: statusBorder },
                ]}
              >
                {isCorrect ? (
                  <CheckCircle2 size={12} strokeWidth={2.2} color={statusColor} />
                ) : isWrong ? (
                  <XCircle size={12} strokeWidth={2.2} color={statusColor} />
                ) : null}
                <Text style={[styles.statusBadgeText, { color: statusColor }]}>
                  {statusLabel}
                </Text>
              </View>
            </View>

            <View style={styles.dockBarRight}>
              <Text style={[styles.dockActionText, { color: colors.primaryDark }]}>
                {expanded ? "Thu gọn" : "Xem câu hỏi"}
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

