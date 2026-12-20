import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { ArrowLeft, CheckCircle2, Flag } from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { KeyboardAwareScrollView } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { RichMathText } from "@/components/ui/RichMathText/RichMathText";
import { flagQuestion, type FlagReasonCode } from "@/features/flags/api/flags.api";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./FlagQuestionPage.styles";

interface FlagQuestionPageProps {
  questionId: string;
  questionPreview?: string;
}

const FLAG_REASONS: Array<{ code: FlagReasonCode; title: string; desc: string }> = [
  {
    code: "WRONG_ANSWER",
    title: "Đáp án đúng bị sai",
    desc: "Đáp án hoặc phần giải thích mâu thuẫn với nội dung bài giảng.",
  },
  {
    code: "WRONG_SOURCE",
    title: "Sai trang slide nguồn",
    desc: "Trang nguồn được gắn không chứa nội dung liên quan tới câu hỏi.",
  },
  {
    code: "UNCLEAR",
    title: "Câu hỏi hoặc phương án mơ hồ",
    desc: "Diễn đạt khó hiểu, công thức bị lỗi hoặc có nhiều hơn 1 đáp án đúng.",
  },
  {
    code: "OFF_TOPIC",
    title: "Lệch nội dung tài liệu",
    desc: "AI đưa kiến thức không có trong tệp PDF bạn đã tải lên.",
  },
  {
    code: "OTHER",
    title: "Lý do khác",
    desc: "Ghi chú thêm chi tiết bên dưới để nhóm phát triển cải thiện chất lượng.",
  },
];

export function FlagQuestionPage({ questionId, questionPreview }: FlagQuestionPageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useAppTheme();

  const [reasonCode, setReasonCode] = useState<FlagReasonCode>("WRONG_ANSWER");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!questionId || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await flagQuestion(questionId, {
        reasonCode,
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      void trackEvent("question_flagged", {
        reason_code: reasonCode,
        has_note: Boolean(note.trim()),
      });
      await queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      setSubmitted(true);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409 && err.code === "QUESTION_ALREADY_FLAGGED") {
        setSubmitted(true);
      } else {
        setErrorMsg(
          err instanceof ApiClientError
            ? err.message
            : "Không thể gửi báo cáo lúc này. Vui lòng thử lại."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer variant="form">
          <Pressable
            accessibilityRole="button"
            onPress={() => safeGoBack(router, "/(tabs)/subjects" as Href)}
            style={styles.backButton}
          >
            <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Quay lại</Text>
          </Pressable>

          <Text style={[styles.overline, { color: colors.primaryDark }]}>
            PHẢN HỒI CHẤT LƯỢNG CÂU HỎI
          </Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Báo cáo câu hỏi sai</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Phản hồi của bạn giúp DuoQuiz đánh giá chất lượng câu hỏi AI và cải thiện độ chính xác
            trích dẫn nguồn.
          </Text>

          {submitted ? (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.successBox}>
                <CheckCircle2 size={44} strokeWidth={2} color={colors.success} />
                <Text style={[styles.successTitle, { color: colors.textPrimary }]}>
                  Đã ghi nhận báo cáo của bạn
                </Text>
                <Text style={[styles.successBody, { color: colors.textSecondary }]}>
                  Phản hồi đã được lưu vào hàng chờ đối chứng. Khi bạn bấm &ldquo;Làm lại&rdquo; bộ
                  quiz này, AI sẽ tự động đối chiếu câu hỏi với tài liệu PDF gốc kết hợp Web Search
                  để xác minh và chỉnh sửa nếu cần.
                </Text>
              </View>
              <DuoQuizButton
                label="Quay lại màn hình trước"
                variant="primary"
                onPress={() => safeGoBack(router, "/(tabs)/subjects" as Href)}
              />
            </View>
          ) : (
            <>
              {questionPreview ? (
                <View
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.previewBox,
                      { backgroundColor: colors.canvas, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.previewLabel, { color: colors.primaryDark }]}>
                      CÂU HỎI ĐANG BÁO CÁO
                    </Text>
                    <RichMathText
                      content={questionPreview}
                      textStyle={styles.previewText}
                      color={colors.textPrimary}
                    />
                  </View>
                </View>
              ) : null}

              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Chọn lý do chính
                </Text>
                {FLAG_REASONS.map((item) => {
                  const selected = reasonCode === item.code;
                  return (
                    <Pressable
                      key={item.code}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => setReasonCode(item.code)}
                      style={[
                        styles.reasonOption,
                        {
                          backgroundColor: selected
                            ? colors.primaryTintSurface
                            : colors.canvas,
                          borderColor: selected ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <View style={styles.reasonTextWrap}>
                        <Text style={[styles.reasonTitle, { color: colors.textPrimary }]}>
                          {item.title}
                        </Text>
                        <Text style={[styles.reasonDesc, { color: colors.textMuted }]}>
                          {item.desc}
                        </Text>
                      </View>
                      {selected ? (
                        <CheckCircle2 size={18} strokeWidth={2.2} color={colors.primaryDark} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>

              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Ghi chú bổ sung (tùy chọn)
                </Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  multiline
                  maxLength={500}
                  placeholder="VD: Trang 12 ghi tiệm cận đứng là x = -1 nhưng đáp án chọn y = -1..."
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: colors.canvas,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                />
                <Text style={[styles.charCount, { color: colors.textMuted }]}>
                  {note.length}/500 ký tự
                </Text>
              </View>

              {errorMsg ? (
                <InfoCallout tone="error" body={errorMsg} style={styles.callout} />
              ) : null}

              <DuoQuizButton
                label="Gửi báo cáo"
                variant="primary"
                loading={submitting}
                leftIcon={<Flag size={17} strokeWidth={2} color={colors.onPrimary} />}
                onPress={() => {
                  void handleSubmit();
                }}
              />
            </>
          )}
        </ResponsiveContainer>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
