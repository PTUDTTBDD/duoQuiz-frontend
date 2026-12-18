import { useState } from "react";
import { Linking, Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
} from "@/components/ui/Icons/LucideIcons";
import { RichMathText } from "@/components/ui/RichMathText/RichMathText";
import type {
  QuestionVerificationDetail,
  QuestionVerificationStatus,
} from "@/features/quizzes/api/quizzes.api";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./QuestionVerificationBadge.styles";

interface QuestionVerificationBadgeProps {
  status?: QuestionVerificationStatus | null;
  style?: StyleProp<ViewStyle>;
}

/**
 * Nhãn trạng thái "Đã đối chứng lại" an toàn (không lộ đáp án trong lúc đang làm bài).
 */
export function QuestionVerificationBadge({ status, style }: QuestionVerificationBadgeProps) {
  const { colors } = useAppTheme();

  if (!status || status === "NONE") {
    return null;
  }

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel="Câu hỏi đã được AI đối chứng lại"
      style={[
        styles.badge,
        {
          backgroundColor: colors.primaryTintSurface,
          borderColor: colors.primarySoft,
        },
        style,
      ]}
    >
      <ShieldCheck size={12} strokeWidth={2.2} color={colors.primaryDark} />
      <Text style={[styles.badgeText, { color: colors.primaryDark }]}>Đã đối chứng lại</Text>
    </View>
  );
}

interface QuestionVerificationCardProps {
  verification?: QuestionVerificationDetail | null;
  attemptCompletedAt?: string | null;
  defaultExpanded?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Khối chi tiết đối chứng (chỉ hiển thị sau khi đã chọn đáp án ở Chế độ 1 hoặc trang Review/Kết quả).
 */
export function QuestionVerificationCard({
  verification,
  attemptCompletedAt,
  defaultExpanded = false,
  style,
}: QuestionVerificationCardProps) {
  const { colors } = useAppTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!verification || verification.status === "NONE") {
    return null;
  }

  const verdictHeading =
    verification.status === "VERIFIED_REVISED"
      ? "Đã đối chứng lại · Đã chỉnh sửa câu hỏi"
      : "Đã đối chứng lại · Đã xác minh câu gốc chính xác";

  const revisedAfterAttempt =
    Boolean(attemptCompletedAt && verification.verifiedAt) &&
    new Date(verification.verifiedAt!).getTime() > new Date(attemptCompletedAt!).getTime();

  const handleOpenUrl = (url: string) => {
    void Linking.openURL(url).catch(() => undefined);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((prev) => !prev)}
        style={[styles.cardHeader, { backgroundColor: colors.primaryTintSurface }]}
      >
        <View style={styles.cardHeaderLeft}>
          <ShieldCheck size={15} strokeWidth={2.2} color={colors.primaryDark} />
          <Text style={[styles.cardTitle, { color: colors.primaryDark }]} numberOfLines={2}>
            {verdictHeading}
          </Text>
        </View>
        {expanded ? (
          <ChevronUp size={16} strokeWidth={2.2} color={colors.primaryDark} />
        ) : (
          <ChevronDown size={16} strokeWidth={2.2} color={colors.primaryDark} />
        )}
      </Pressable>

      {expanded ? (
        <View style={[styles.cardBody, { borderTopColor: colors.border }]}>
          {revisedAfterAttempt ? (
            <Text style={[styles.staleNote, { color: colors.textMuted }]}>
              Lưu ý: Câu hỏi này đã được AI đối chứng lại sau thời điểm bạn hoàn thành lượt làm bài
              này.
            </Text>
          ) : null}

          {verification.summary ? (
            <RichMathText content={verification.summary} color={colors.textPrimary} />
          ) : null}

          {verification.pdfPages.length > 0 ? (
            <View style={styles.sourcesList}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                Tài liệu PDF đã đối chiếu
              </Text>
              {verification.pdfPages.map((p, index) => (
                <Text
                  key={`${p.documentId}-${p.pageNumber}-${index}`}
                  style={[styles.pdfSourceText, { color: colors.textSecondary }]}
                >
                  • {p.documentName} — Trang {p.pageNumber}
                </Text>
              ))}
            </View>
          ) : null}

          {verification.webSources.length > 0 ? (
            <View style={styles.sourcesList}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                Nguồn Web Search tham khảo
              </Text>
              {verification.webSources.map((src, index) => (
                <Pressable
                  key={`${src.url}-${index}`}
                  accessibilityRole="link"
                  onPress={() => handleOpenUrl(src.url)}
                  style={styles.webLinkRow}
                >
                  <ExternalLink size={12} strokeWidth={2} color={colors.primaryDark} />
                  <Text
                    style={[styles.webLinkText, { color: colors.primaryDark }]}
                    numberOfLines={2}
                  >
                    {src.title || src.url}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

