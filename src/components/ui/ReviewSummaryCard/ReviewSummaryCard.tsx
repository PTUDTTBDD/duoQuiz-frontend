import { Text, View } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";
import { DuoQuizButton } from "../DuoQuizButton/DuoQuizButton";
import { styles } from "./ReviewSummaryCard.styles";

interface ReviewSummaryCardProps {
  variant: "due" | "done";
  dueCount?: number;
  subjectCount?: number;
  userName?: string | null;
  onActionPress: () => void;
}

export function ReviewSummaryCard({
  variant,
  dueCount = 0,
  subjectCount = 0,
  userName,
  onActionPress,
}: ReviewSummaryCardProps) {
  const { colors } = useAppTheme();

  if (variant === "due") {
    const padded = String(dueCount).padStart(2, "0");
    return (
      <View style={[styles.card, { backgroundColor: colors.primary }]}>
        <Text style={[styles.overline, { color: colors.primarySoft }]}>ÔN TẬP HÔM NAY</Text>
        <Text style={[styles.headline, { color: colors.onPrimary }]}>{padded} câu hỏi</Text>
        <Text style={[styles.subtitle, { color: colors.primarySoft }]}>
          Từ {subjectCount} môn học đang chờ bạn
        </Text>
        <DuoQuizButton label="Ôn tập ngay" variant="secondary" onPress={onActionPress} />
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.primarySoft }]}>
      <Text style={[styles.overline, { color: colors.primaryDark }]}>HÔM NAY ĐÃ HOÀN THÀNH</Text>
      <Text style={[styles.headline, { color: colors.textPrimary }]}>
        {userName ? `Giỏi lắm, ${userName}! 🎉` : "Giỏi lắm! 🎉"}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Không còn câu hỏi cần ôn hôm nay.
      </Text>
      <DuoQuizButton label="Xem môn học" variant="primary" onPress={onActionPress} />
    </View>
  );
}

