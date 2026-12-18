import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizSwitch } from "@/components/ui/DuoQuizSwitch/DuoQuizSwitch";
import { BellRing, CheckCircle2 } from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { updateCurrentUser } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/auth.store";
import {
  requestReminderPermissionSafely,
  syncStudyReminderForUser,
} from "@/features/notifications/notifications.service";
import {
  computeNextReminderDate,
  formatCountdownToReminder,
} from "@/features/notifications/reminder-schedule";
import { useDueReviewsQuery } from "@/features/reviews/hooks/useReviews";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./ReviewCompletedPage.styles";

interface ReviewCompletedPageProps {
  reviewedCount: number;
  correctCount: number;
  promotedCount: number;
  resetCount: number;
  isEarlyPractice: boolean;
}

export function ReviewCompletedPage({
  reviewedCount,
  correctCount,
  promotedCount,
  resetCount,
  isEarlyPractice,
}: ReviewCompletedPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const dueQuery = useDueReviewsQuery({ scope: "due", limit: 20 });

  const [savingReminder, setSavingReminder] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const accuracy =
    reviewedCount > 0 ? Math.round((correctCount / reviewedCount) * 100) : 100;

  const reminderEnabled = user?.reminderEnabled ?? false;
  const reminderTime = user?.reminderTime ?? "20:00";

  const nextReminderText = useMemo(() => {
    if (!reminderEnabled) return "Đang tắt nhắc ôn hằng ngày.";
    const nextDate = computeNextReminderDate({
      now: new Date(),
      time: reminderTime,
      dueSummary: dueQuery.data?.summary ?? null,
    });
    return `Lần nhắc kế tiếp: ${formatCountdownToReminder(nextDate)}`;
  }, [dueQuery.data?.summary, reminderEnabled, reminderTime]);

  const handleToggleReminder = async (nextEnabled: boolean) => {
    if (!user || savingReminder) return;
    setNotice(null);
    setSavingReminder(true);
    try {
      if (nextEnabled) {
        const perm = await requestReminderPermissionSafely();
        if (perm !== "granted") {
          setNotice("Chưa cấp quyền thông báo. Bạn có thể bật trong Cài đặt thiết bị.");
          return;
        }
      }
      const { user: updated } = await updateCurrentUser({
        reminderEnabled: nextEnabled,
        reminderTime,
      });
      setUser(updated);
      await syncStudyReminderForUser({
        user: updated,
        dueSummary: dueQuery.data?.summary ?? null,
      });
    } catch {
      setNotice("Không thể cập nhật trạng thái nhắc ôn lúc này.");
    } finally {
      setSavingReminder(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="form">
          <View
            style={[
              styles.heroCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.successSoft }]}>
              <CheckCircle2 size={34} strokeWidth={2} color={colors.success} />
            </View>
            <Text style={[styles.overline, { color: colors.primaryDark }]}>
              {isEarlyPractice ? "HOÀN THÀNH ÔN SỚM" : "HOÀN THÀNH PHIÊN ÔN"}
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Bạn đã ôn xong {reviewedCount} thẻ!
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {isEarlyPractice
                ? "Các thẻ ôn sớm đã được củng cố lại và vẫn giữ nguyên lịch hộp Leitner ban đầu."
                : "Các thẻ trả lời đúng đã tự động thăng hộp để giãn khoảng cách ôn, thẻ sai quay về Hộp 1."}
            </Text>

            <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
              <View style={styles.statCell}>
                <Text style={[styles.statValue, { color: colors.success }]}>{accuracy}%</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Tỷ lệ nhớ</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={[styles.statValue, { color: colors.primaryDark }]}>
                  {isEarlyPractice ? correctCount : promotedCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                  {isEarlyPractice ? "Trả lời đúng" : "Thăng hộp"}
                </Text>
              </View>
              <View style={styles.statCell}>
                <Text style={[styles.statValue, { color: colors.error }]}>
                  {isEarlyPractice ? Math.max(0, reviewedCount - correctCount) : resetCount}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                  {isEarlyPractice ? "Cần xem lại" : "Về Hộp 1"}
                </Text>
              </View>
            </View>
          </View>

          {notice ? <InfoCallout tone="error" body={notice} style={{ marginBottom: 14 }} /> : null}

          <View
            style={[
              styles.reminderCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.reminderTopRow}>
              <View style={styles.reminderHeaderLeft}>
                <BellRing size={20} strokeWidth={2} color={colors.primaryDark} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.reminderTitle, { color: colors.textPrimary }]}>
                    Nhắc ôn tập mỗi ngày ({reminderTime})
                  </Text>
                  <Text style={[styles.reminderSub, { color: colors.textSecondary }]}>
                    {nextReminderText}
                  </Text>
                </View>
              </View>
              <DuoQuizSwitch
                value={reminderEnabled}
                disabled={savingReminder}
                onValueChange={(next) => {
                  void handleToggleReminder(next);
                }}
                accessibilityLabel="Bật nhắc ôn hằng ngày"
              />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/(tabs)/profile?section=reminder" as Href)}
              style={styles.reminderLinkBtn}
            >
              <Text style={[styles.reminderLinkText, { color: colors.primaryDark }]}>
                Đổi giờ nhắc ôn hoặc gửi thông báo thử →
              </Text>
            </Pressable>
          </View>

          <View style={styles.actions}>
            <DuoQuizButton
              label="Về trang chủ"
              variant="primary"
              onPress={() => router.replace("/(tabs)/home" as Href)}
            />
            <DuoQuizButton
              label="Làm thêm bộ quiz"
              variant="secondary"
              onPress={() => router.replace("/(tabs)/review" as Href)}
            />
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
