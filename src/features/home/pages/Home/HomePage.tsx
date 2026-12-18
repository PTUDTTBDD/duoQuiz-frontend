import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState, Platform, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import { CourseCard } from "@/components/ui/CourseCard/CourseCard";
import { Bell, BellRing, ChevronRight } from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { ReviewSummaryCard } from "@/components/ui/ReviewSummaryCard/ReviewSummaryCard";
import { useAuthStore } from "@/features/auth/store/auth.store";
import {
  getLastReminderSyncSnapshot,
  getReminderPermissionStatus,
  subscribeReminderSyncUpdates,
  type ReminderPermissionStatus,
  type ReminderSyncSnapshot,
} from "@/features/notifications/notifications.service";
import {
  computeNextReminderDate,
  formatCountdownToReminder,
  formatNextDueLabel,
} from "@/features/notifications/reminder-schedule";
import { useDueReviewsQuery } from "@/features/reviews/hooks/useReviews";
import { useSubjectsQuery } from "@/features/subjects/hooks/useSubjects";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./HomePage.styles";

const LEITNER_BOX_META = [
  { key: "box1", label: "Hộp 1", interval: "1 ngày" },
  { key: "box2", label: "Hộp 2", interval: "3 ngày" },
  { key: "box3", label: "Hộp 3", interval: "7 ngày" },
  { key: "box4", label: "Hộp 4", interval: "14 ngày" },
] as const;

export function HomePage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();
  const user = useAuthStore((state) => state.user);

  const subjectsQuery = useSubjectsQuery();
  const dueQuery = useDueReviewsQuery({ scope: "due", limit: 20 });
  const refetchDue = dueQuery.refetch;

  const [now, setNow] = useState(() => new Date());
  const [permissionStatus, setPermissionStatus] = useState<ReminderPermissionStatus>("undetermined");
  const [reminderSyncSnapshot, setReminderSyncSnapshot] = useState<ReminderSyncSnapshot | null>(
    () => getLastReminderSyncSnapshot(),
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshPermission = useCallback(() => {
    void getReminderPermissionStatus().then(setPermissionStatus);
  }, []);

  // Cập nhật đồng hồ thực của thiết bị mỗi 30 giây để đếm ngược nhắc ôn luôn khớp thời gian thực
  useEffect(() => {
    refreshPermission();
    const unsubSync = subscribeReminderSyncUpdates(setReminderSyncSnapshot);
    const timer = setInterval(() => setNow(new Date()), 30_000);
    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setNow(new Date());
        refreshPermission();
      }
    });
    return () => {
      unsubSync();
      clearInterval(timer);
      appStateSub.remove();
    };
  }, [refreshPermission]);

  // Đồng bộ lại mỗi khi người dùng quay lại tab Home (chỉ phụ thuộc hàm refetch ổn định, tránh vòng lặp re-render)
  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
      refreshPermission();
      void refetchDue();
    }, [refetchDue, refreshPermission]),
  );

  const subjects = subjectsQuery.data ?? [];
  const recentSubjects = subjects.slice(0, 4);
  const firstName = user?.fullName?.trim().split(/\s+/).slice(-1)[0] ?? null;

  const summary = dueQuery.data?.summary;
  const dueCount = summary?.dueCount ?? 0;
  const dueSubjectCount = summary?.dueSubjectCount ?? 0;
  const upcomingCount = summary?.upcomingCount ?? 0;
  const totalCards = summary?.totalCards ?? 0;
  const masteredCount = summary?.masteredCount ?? 0;
  const boxes = summary?.boxes ?? { box1: 0, box2: 0, box3: 0, box4: 0 };

  const nextDueLabel = useMemo(
    () => formatNextDueLabel(summary?.nextDueAt, now),
    [now, summary?.nextDueAt],
  );

  const reminderEnabled = user?.reminderEnabled ?? false;
  const reminderTime = user?.reminderTime ?? "20:00";

  const reminderStatus = useMemo(() => {
    if (!reminderEnabled) {
      return {
        active: false,
        warning: false,
        title: "Nhắc ôn hằng ngày đang tắt",
        subtitle: "Chạm để bật thông báo nhắc ôn 1 lần/ngày theo giờ thiết bị.",
      };
    }

    if (Platform.OS !== "web" && permissionStatus !== "granted") {
      return {
        active: false,
        warning: true,
        title: `Nhắc ôn lúc ${reminderTime} · Chưa cấp quyền`,
        subtitle: "Chạm để cấp quyền thông báo cho DuoQuiz trên thiết bị này.",
      };
    }

    const syncedNextFire =
      reminderSyncSnapshot &&
      reminderSyncSnapshot.status === "scheduled" &&
      reminderSyncSnapshot.userId === user?.id &&
      reminderSyncSnapshot.nextFireAt &&
      reminderSyncSnapshot.nextFireAt.getTime() > now.getTime()
        ? reminderSyncSnapshot.nextFireAt
        : null;

    const nextFireAt =
      syncedNextFire ??
      computeNextReminderDate({
        now,
        time: reminderTime,
        dueSummary: summary ?? null,
      });
    const countdown = formatCountdownToReminder(nextFireAt, now);

    return {
      active: true,
      warning: false,
      title: `Nhắc ôn đang bật · ${reminderTime}`,
      subtitle:
        Platform.OS === "web"
          ? `Lịch kế tiếp: ${countdown} (đẩy thông báo trên app Android/iOS).`
          : `Lần nhắc kế tiếp: ${countdown}`,
    };
  }, [now, permissionStatus, reminderEnabled, reminderSyncSnapshot, reminderTime, summary, user?.id]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setNow(new Date());
    refreshPermission();
    try {
      await Promise.all([subjectsQuery.refetch(), dueQuery.refetch()]);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <ResponsiveContainer variant="content" contentStyle={{ gap: 18 }}>
          <View style={styles.header}>
            <Text style={[styles.overline, { color: colors.primaryDark }]}>DUOQUIZ</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {firstName ? `Chào ${firstName}` : "Sẵn sàng ôn tập"}
            </Text>
          </View>

          <ReviewSummaryCard
            variant={dueCount > 0 ? "due" : "done"}
            dueCount={dueCount}
            subjectCount={dueSubjectCount}
            upcomingCount={upcomingCount}
            nextDueLabel={nextDueLabel}
            totalCards={totalCards}
            userName={firstName}
            onActionPress={() =>
              router.push((dueCount > 0 ? "/review/session" : "/(tabs)/subjects") as Href)
            }
            onEarlyPracticePress={
              upcomingCount > 0
                ? () => router.push("/review/session?scope=early" as Href)
                : undefined
            }
          />

          {/* Thanh tổng quan 4 hộp Leitner */}
          <View
            style={[
              styles.statusCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.statusHeaderRow}>
              <Text style={[styles.statusTitle, { color: colors.textMuted }]}>
                SỐ CÂU CẦN ÔN CHO TỪNG MỐC
              </Text>
              <View
                style={[
                  styles.masteredPill,
                  {
                    backgroundColor:
                      masteredCount > 0 ? colors.successSoft : colors.primaryTintSurface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.masteredPillText,
                    { color: masteredCount > 0 ? colors.success : colors.primaryDark },
                  ]}
                >
                  {masteredCount > 0
                    ? `${masteredCount} câu thành thạo`
                    : `${totalCards} thẻ đang theo dõi`}
                </Text>
              </View>
            </View>

            <Text style={[styles.statusBreakdownText, { color: colors.textSecondary }]}>
              {totalCards === 0
                ? "Mọi câu trả lời sai trong bài quiz sẽ tự vào Hộp 1 để bạn ôn lại theo lịch."
                : dueCount > 0 && upcomingCount > 0
                  ? `${dueCount} câu đã đến hạn ôn ngay · ${upcomingCount} câu chưa đến hạn (chờ đợt ôn tiếp theo).`
                  : dueCount > 0
                    ? `Toàn bộ ${dueCount} câu đang theo dõi đều đã đến hạn ôn ngay.`
                    : `0 câu đến hạn hôm nay
${upcomingCount} câu chờ đợt ôn tiếp theo${nextDueLabel ? ` (${nextDueLabel})` : ""}.`}
            </Text>

            <View style={styles.boxesRow}>
              {LEITNER_BOX_META.map((item) => {
                const count = boxes[item.key];
                const isBox4 = item.key === "box4";
                const isBox1Hot = item.key === "box1" && count > 0;
                const valueColor = isBox4 && count > 0
                  ? colors.success
                  : isBox1Hot
                    ? colors.primaryDark
                    : colors.textPrimary;
                const bg = isBox4 && count > 0
                  ? colors.successSoft
                  : isBox1Hot
                    ? colors.primaryTintSurface
                    : colors.canvas;
                const border = isBox4 && count > 0
                  ? colors.success
                  : isBox1Hot
                    ? colors.primary
                    : colors.border;

                return (
                  <View
                    key={item.key}
                    style={[styles.boxCell, { backgroundColor: bg, borderColor: border }]}
                  >
                    <Text style={[styles.boxValue, { color: valueColor }]}>{count}</Text>
                    <Text style={[styles.boxName, { color: colors.textSecondary }]}>
                      {item.label}
                    </Text>
                    <Text style={[styles.boxInterval, { color: colors.textMuted }]}>
                      {item.interval}
                    </Text>
                  </View>
                );
              })}
            </View>

            {totalCards > 0 ? (
              <Text style={[styles.statusFootNote, { color: colors.textMuted }]}>
                Làm đúng một câu trong đợt ôn thì câu đó sẽ được thăng cấp hộp để giãn lịch nhắc · Ôn sai thì câu đó quay về Hộp 1 để ôn tiếp vào phiên hôm sau.
              </Text>
            ) : null}
          </View>

          {/* Thanh trạng thái thông báo nhắc ôn realtime */}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/profile?section=reminder" as Href)}
            style={[
              styles.reminderBar,
              {
                backgroundColor: reminderStatus.warning ? colors.warningSoft : colors.surface,
                borderColor: reminderStatus.warning
                  ? colors.warning
                  : reminderStatus.active
                    ? colors.primary
                    : colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.reminderIconWrap,
                {
                  backgroundColor: reminderStatus.warning
                    ? colors.surface
                    : reminderStatus.active
                      ? colors.primarySoft
                      : colors.canvas,
                },
              ]}
            >
              {reminderStatus.active ? (
                <BellRing size={18} strokeWidth={2} color={colors.primaryDark} />
              ) : (
                <Bell
                  size={18}
                  strokeWidth={2}
                  color={reminderStatus.warning ? colors.warning : colors.textMuted}
                />
              )}
            </View>
            <View style={styles.reminderBody}>
              <Text
                style={[
                  styles.reminderTitle,
                  { color: reminderStatus.warning ? colors.warning : colors.textPrimary },
                ]}
                numberOfLines={1}
              >
                {reminderStatus.title}
              </Text>
              <Text
                style={[styles.reminderSubtitle, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                {reminderStatus.subtitle}
              </Text>
            </View>
            <ChevronRight size={18} strokeWidth={2} color={colors.textMuted} />
          </Pressable>

          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Môn học của bạn
              </Text>
              <Pressable hitSlop={8} onPress={() => router.push("/(tabs)/subjects")}>
                <Text style={[styles.seeAll, { color: colors.primaryDark }]}>Xem tất cả</Text>
              </Pressable>
            </View>

            {recentSubjects.length === 0 ? (
              <InfoCallout
                title="Bắt đầu với môn học đầu tiên"
                body="Vào tab Môn học để tạo môn, sau đó tải slide PDF lên để DuoQuiz tự sinh câu hỏi."
              />
            ) : (
              <View style={[styles.grid, isTablet ? styles.gridTablet : null]}>
                {recentSubjects.map((subject) => (
                  <View key={subject.id} style={isTablet ? styles.gridItemTablet : undefined}>
                    <CourseCard
                      title={subject.name}
                      subtitle={subject.description || "Chưa có mô tả"}
                      statusLabel="Mở môn học"
                      accentColor={subject.color}
                      onPress={() => router.push(`/subjects/${subject.id}`)}
                    />
                  </View>
                ))}
              </View>
            )}
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
