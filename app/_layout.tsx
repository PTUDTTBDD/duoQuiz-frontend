import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments, type Href } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "@/api/query-client";
import { useAuthStore } from "@/features/auth/store/auth.store";
import {
  cancelAllStudyReminders,
  configureNotificationsRuntime,
  subscribeNotificationResponses,
  syncStudyReminderForUser,
} from "@/features/notifications/notifications.service";
import { resolveNotificationTargetRoute } from "@/features/notifications/reminder-schedule";
import { useDueReviewsQuery } from "@/features/reviews/hooks/useReviews";
import { useAutoOtaUpdates } from "@/lib/ota-updates";
import { useAppFonts } from "@/theme/fonts";
import { ThemeProvider } from "@/theme/ThemeProvider";

function OtaUpdatesWatcher() {
  useAutoOtaUpdates();
  return null;
}

function AuthBootstrapWatcher() {
  const router = useRouter();
  const segments = useSegments();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const sessionExpired = useAuthStore((state) => state.sessionExpired);
  const bootstrapSession = useAuthStore((state) => state.bootstrapSession);
  const startedRef = useRef(false);

  useEffect(() => {
    if (isHydrated || startedRef.current) return;
    startedRef.current = true;
    void bootstrapSession();
  }, [bootstrapSession, isHydrated]);

  useEffect(() => {
    if (!isHydrated || sessionExpired) return;
    const rootSegment = segments[0];
    const isPublicRoute =
      !rootSegment || rootSegment === "(auth)" || rootSegment === "onboarding";
    if (!isPublicRoute && !accessToken && !refreshToken) {
      router.replace("/(auth)/sign-in" as Href);
    }
  }, [accessToken, isHydrated, refreshToken, router, segments, sessionExpired]);

  return null;
}

function SessionExpirationGuard() {
  const router = useRouter();
  const segments = useSegments();
  const sessionExpired = useAuthStore((state) => state.sessionExpired);

  useEffect(() => {
    if (!sessionExpired) return;
    const isAlreadyInAuth = segments[0] === "(auth)";
    if (!isAlreadyInAuth) {
      router.replace("/(auth)/session-expired" as Href);
    }
  }, [router, segments, sessionExpired]);

  return null;
}

function StudyReminderSyncWatcher() {
  const router = useRouter();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const dueQuery = useDueReviewsQuery(
    { scope: "due", limit: 20 },
    { enabled: Boolean(isHydrated && user && accessToken) },
  );
  const summary = dueQuery.data?.summary ?? null;
  const dueCount = summary?.dueCount;
  const totalCards = summary?.totalCards;
  const nextDueAt = summary?.nextDueAt ?? null;
  const userId = user?.id ?? null;
  const userFullName = user?.fullName ?? null;
  const reminderEnabled = user?.reminderEnabled ?? false;
  const reminderTime = user?.reminderTime ?? "20:00";

  const activeUserIdRef = useRef<string | null>(null);
  activeUserIdRef.current = userId;
  const summaryRef = useRef(summary);
  summaryRef.current = summary;

  useEffect(() => {
    void configureNotificationsRuntime();
  }, []);

  // Đồng bộ lịch nhắc ôn mỗi khi user, trạng thái bật/tắt, giờ nhắc hoặc số câu đến hạn thay đổi
  useEffect(() => {
    if (!isHydrated) return;
    if (!userId) {
      void cancelAllStudyReminders();
      return;
    }
    void syncStudyReminderForUser({
      user: {
        id: userId,
        fullName: userFullName,
        reminderEnabled,
        reminderTime,
      },
      dueSummary:
        typeof totalCards === "number" && typeof dueCount === "number"
          ? { totalCards, dueCount, nextDueAt }
          : null,
    });
  }, [
    dueCount,
    isHydrated,
    nextDueAt,
    reminderEnabled,
    reminderTime,
    totalCards,
    userFullName,
    userId,
  ]);

  // Đồng bộ lại theo đồng hồ thực của thiết bị mỗi khi người dùng quay lại app từ nền
  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState !== "active") return;
      const currentUser = useAuthStore.getState().user;
      if (!currentUser) {
        void cancelAllStudyReminders();
        return;
      }
      void syncStudyReminderForUser({
        user: currentUser,
        dueSummary: summaryRef.current,
      });
    });
    return () => sub.remove();
  }, []);

  // Xử lý chạm vào thông báo (kể cả khi mở từ cold start) — chỉ điều hướng nếu khớp đúng tài khoản đang đăng nhập
  useEffect(() => {
    if (!isHydrated || !user?.id) return;
    return subscribeNotificationResponses((payload) => {
      const target = resolveNotificationTargetRoute({
        payload,
        activeUserId: activeUserIdRef.current,
      });
      if (target) {
        router.push(target as Href);
      }
    });
  }, [isHydrated, router, user?.id]);

  return null;
}

export default function RootLayout() {
  // Non-blocking preload of Computer Modern / Latin Modern Math fonts for LaTeX math rendering
  useAppFonts();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <PaperProvider>
              <OtaUpdatesWatcher />
              <AuthBootstrapWatcher />
              <SessionExpirationGuard />
              <StudyReminderSyncWatcher />
              <Stack screenOptions={{ headerShown: false }} />
            </PaperProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
