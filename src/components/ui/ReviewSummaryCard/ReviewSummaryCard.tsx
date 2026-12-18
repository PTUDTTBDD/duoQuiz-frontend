import { Text, View } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";
import { DuoQuizButton } from "../DuoQuizButton/DuoQuizButton";
import { styles } from "./ReviewSummaryCard.styles";

interface ReviewSummaryCardProps {
  variant: "due" | "done";
  dueCount?: number;
  subjectCount?: number;
  upcomingCount?: number;
  nextDueLabel?: string | null;
  totalCards?: number;
  userName?: string | null;
  onActionPress: () => void;
  onEarlyPracticePress?: () => void;
}

export function ReviewSummaryCard({
  variant,
  dueCount = 0,
  subjectCount = 0,
  upcomingCount = 0,
  nextDueLabel = null,
  totalCards = 0,
  userName,
  onActionPress,
  onEarlyPracticePress,
}: ReviewSummaryCardProps) {
  const { colors } = useAppTheme();

  if (variant === "due") {
    const padded = String(dueCount).padStart(2, "0");
    return (
      <View style={[styles.card, { backgroundColor: colors.primary }]}>
        <Text style={[styles.overline, { color: colors.primarySoft }]}>ÔN TẬP HÔM NAY</Text>
        <Text style={[styles.headline, { color: colors.onPrimary }]}>{padded} câu hỏi</Text>
        <Text style={[styles.subtitle, { color: colors.primarySoft }]}>
          {subjectCount > 0
            ? `Có ${subjectCount} môn học đang chờ bạn ôn lại`
            : "Các câu trả lời sai trước đó đã đến hạn ôn lại"}
        </Text>
        <DuoQuizButton label="Ôn tập ngay" variant="secondary" onPress={onActionPress} />
      </View>
    );
  }

  const hasUpcoming = upcomingCount > 0;
  const overline = totalCards === 0 ? "BẮT ĐẦU LUYỆN TẬP" : "HÔM NAY ĐÃ HOÀN THÀNH";
  const headline =
    totalCards === 0
      ? userName
        ? `Sẵn sàng nhé, ${userName}!`
        : "Sẵn sàng ôn tập!"
      : userName
        ? `Giỏi lắm, ${userName}!`
        : "Đã xong phiên hôm nay!";

  const subtitle =
    totalCards === 0
      ? "Chưa có câu sai nào trong hàng đợi Leitner. Hãy làm bài quiz từ slide PDF để bắt đầu."
      : nextDueLabel
        ? `Không còn câu đến hạn hôm nay. Lịch ôn kế tiếp: ${nextDueLabel} (${upcomingCount} thẻ đang chờ).`
        : `Không còn câu hỏi cần ôn hôm nay (${upcomingCount} thẻ đang trong chu kỳ nhớ).`;

  return (
    <View style={[styles.card, { backgroundColor: colors.primarySoft }]}>
      <Text style={[styles.overline, { color: colors.primaryDark }]}>{overline}</Text>
      <Text style={[styles.headline, { color: colors.textPrimary }]}>{headline}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      <View style={styles.actionsRow}>
        {hasUpcoming && onEarlyPracticePress ? (
          <DuoQuizButton
            label={`Ôn sớm ${upcomingCount} câu chưa đến hạn`}
            variant="primary"
            onPress={onEarlyPracticePress}
          />
        ) : (
          <DuoQuizButton label="Xem môn học" variant="primary" onPress={onActionPress} />
        )}
      </View>
    </View>
  );
}
