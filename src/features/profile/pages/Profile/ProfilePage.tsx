import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState, Linking, Platform, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  BellRing,
  CheckCircle2,
  ChevronRight,
  Clock,
  KeyRound,
  LogOut,
  Palette,
  RefreshCw,
  User as UserIcon,
} from "@/components/ui/Icons/LucideIcons";
import { ApiClientError } from "@/api/client";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal/BottomSheetModal";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizInput } from "@/components/ui/DuoQuizInput/DuoQuizInput";
import { DuoQuizSwitch } from "@/components/ui/DuoQuizSwitch/DuoQuizSwitch";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { KeyboardAwareScrollView } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { TimeWheelPicker } from "@/components/ui/TimeWheelPicker/TimeWheelPicker";
import { logoutSession, updateCurrentUser } from "@/features/auth/api/auth.api";
import { signOutGoogleSafely } from "@/features/auth/services/google-signin.service";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import {
  getReminderPermissionStatus,
  inspectScheduledStudyReminders,
  requestReminderPermissionSafely,
  sendTestStudyReminder,
  subscribeReminderSyncUpdates,
  syncStudyReminderForUser,
  type ReminderPermissionStatus,
  type ScheduledReminderInspection,
} from "@/features/notifications/notifications.service";
import {
  computeNextReminderDate,
  formatCountdownToReminder,
  formatDeviceClock,
  formatReminderTime,
  isSameLocalDay,
  parseReminderTime,
} from "@/features/notifications/reminder-schedule";
import { useDueReviewsQuery } from "@/features/reviews/hooks/useReviews";
import {
  checkAndFetchOtaUpdate,
  getOtaUpdateInfo,
  promptReloadForOtaUpdate,
} from "@/lib/ota-updates";
import type { ThemeMode } from "@/lib/secure-storage";
import { useAppTheme, useThemeStore } from "@/theme/ThemeProvider";
import { styles } from "./ProfilePage.styles";

export type SettingsSection = "menu" | "account" | "theme" | "reminder";

interface ProfilePageProps {
  initialSection?: SettingsSection;
}

const REMINDER_PRESETS = ["19:00", "20:00", "21:00"] as const;

const THEME_OPTIONS: Array<{ value: ThemeMode; title: string; desc: string }> = [
  {
    value: "light",
    title: "Sáng",
    desc: "Nền sáng, văn bản tối, dễ đọc ban ngày.",
  },
  {
    value: "dark",
    title: "Tối",
    desc: "Nền tối để giảm chói trong điều kiện thiếu sáng.",
  },
  {
    value: "system",
    title: "Theo hệ thống",
    desc: "Tự thay đổi theo cài đặt giao diện thiết bị.",
  },
];

export function ProfilePage({ initialSection = "menu" }: ProfilePageProps) {
  const router = useRouter();
  const { colors, mode } = useAppTheme();
  const setThemeMode = useThemeStore((state) => state.setThemeMode);
  const previewDark = useThemeStore((state) => state.previewDark);
  const setPreviewDark = useThemeStore((state) => state.setPreviewDark);

  const user = useAuthStore((state) => state.user);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const authProvider = useAuthStore((state) => state.authProvider);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  const dueQuery = useDueReviewsQuery(
    { scope: "due", limit: 20 },
    { enabled: Boolean(user) },
  );

  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [fullNameInput, setFullNameInput] = useState(user?.fullName ?? "");
  const [selectedTheme, setSelectedTheme] = useState<ThemeMode>(mode);
  const [reminderEnabled, setReminderEnabled] = useState(user?.reminderEnabled ?? true);
  const [reminderTime, setReminderTime] = useState(user?.reminderTime ?? "20:00");
  const [permissionStatus, setPermissionStatus] = useState<ReminderPermissionStatus>("undetermined");
  const [scheduledInspection, setScheduledInspection] =
    useState<ScheduledReminderInspection | null>(null);
  const [now, setNow] = useState(() => new Date());

  const [isSaving, setIsSaving] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutSheetVisible, setLogoutSheetVisible] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const otaInfo = getOtaUpdateInfo();

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    setFullNameInput(user?.fullName ?? "");
    setReminderEnabled(user?.reminderEnabled ?? true);
    setReminderTime(user?.reminderTime ?? "20:00");
  }, [user]);

  useEffect(() => {
    setSelectedTheme(mode);
  }, [mode]);

  const refreshReminderDiagnostics = useCallback(() => {
    setNow(new Date());
    void getReminderPermissionStatus().then(setPermissionStatus);
    void inspectScheduledStudyReminders(user?.id).then(setScheduledInspection);
  }, [user?.id]);

  useEffect(() => {
    if (section === "reminder") {
      refreshReminderDiagnostics();
      const unsubSync = subscribeReminderSyncUpdates(() => {
        void inspectScheduledStudyReminders(user?.id).then(setScheduledInspection);
      });
      const clockTimer = setInterval(() => setNow(new Date()), 15_000);
      const appSub = AppState.addEventListener("change", (state) => {
        if (state === "active") {
          refreshReminderDiagnostics();
        }
      });
      return () => {
        unsubSync();
        clearInterval(clockTimer);
        appSub.remove();
      };
    }
    if (section !== "theme" && previewDark) {
      setPreviewDark(false);
    }
    return undefined;
  }, [previewDark, refreshReminderDiagnostics, section, setPreviewDark, user?.id]);

  const savedReminderEnabled = user?.reminderEnabled ?? false;
  const savedReminderTime = user?.reminderTime ?? "20:00";
  const hasUnsavedReminderChanges =
    reminderEnabled !== savedReminderEnabled || reminderTime.trim() !== savedReminderTime;

  const parsedTime = useMemo(() => parseReminderTime(reminderTime), [reminderTime]);
  const previewNextFireDate = useMemo(() => {
    const hasConfirmedTodaySchedule = Boolean(
      scheduledInspection?.nextFireAt && isSameLocalDay(scheduledInspection.nextFireAt, now),
    );
    return computeNextReminderDate({
      now,
      time: reminderTime,
      dueSummary: dueQuery.data?.summary ?? null,
      allowTodayOverride: hasUnsavedReminderChanges || hasConfirmedTodaySchedule,
    });
  }, [
    dueQuery.data?.summary,
    hasUnsavedReminderChanges,
    now,
    reminderTime,
    scheduledInspection?.nextFireAt,
  ]);

  const dueSummary = dueQuery.data?.summary ?? null;
  const isTodayZeroDueWithCards =
    Boolean(dueSummary) && (dueSummary?.dueCount ?? 0) === 0 && (dueSummary?.totalCards ?? 0) > 0;

  const isGoogleAccount = authProvider === "google";

  const handleSaveProfile = async () => {
    const trimmed = fullNameInput.trim();
    if (!trimmed) {
      setFeedback({ tone: "error", text: "Vui lòng nhập tên hiển thị." });
      return;
    }

    setFeedback(null);
    setIsSaving(true);
    try {
      const { user: updated } = await updateCurrentUser({ fullName: trimmed });
      setUser(updated);
      setFeedback({ tone: "success", text: "Đã cập nhật thông tin tài khoản." });
    } catch (error) {
      setFeedback({
        tone: "error",
        text: error instanceof ApiClientError ? error.message : "Không thể cập nhật hồ sơ.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyTheme = async () => {
    await setThemeMode(selectedTheme);
    setFeedback({ tone: "success", text: "Đã áp dụng chế độ màn hình." });
  };

  const handleSaveReminder = async () => {
    const trimmedTime = reminderTime.trim();
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(trimmedTime)) {
      setFeedback({ tone: "error", text: "Giờ nhắc ôn cần theo định dạng 24h (VD: 20:00)." });
      return;
    }

    setFeedback(null);
    setIsSaving(true);
    try {
      let effectiveEnabled = reminderEnabled;
      if (effectiveEnabled) {
        const perm = await requestReminderPermissionSafely();
        setPermissionStatus(perm);
        if (perm !== "granted") {
          effectiveEnabled = false;
          setReminderEnabled(false);
          setFeedback({
            tone: "error",
            text: "Bạn chưa cấp quyền thông báo. Hãy bật quyền trong Cài đặt hệ thống để nhận nhắc ôn.",
          });
          return;
        }
      }

      const { user: updated } = await updateCurrentUser({
        reminderEnabled: effectiveEnabled,
        reminderTime: trimmedTime,
      });

      // Đồng bộ kèm explicitUserSave TRƯỚC khi gọi setUser để lưu override hôm nay trước khi watcher chạy
      const syncResult = await syncStudyReminderForUser({
        user: updated,
        dueSummary: dueQuery.data?.summary ?? null,
        explicitUserSave: true,
      });
      setUser(updated);
      const inspection = await inspectScheduledStudyReminders(updated.id);
      setScheduledInspection(inspection);
      setNow(new Date());
      void trackEvent("reminder_updated", {
        enabled: updated.reminderEnabled,
        has_next_fire: Boolean(syncResult.nextFireAt),
        sync_status: syncResult.status,
      });

      if (updated.reminderEnabled && syncResult.status === "error") {
        setFeedback({
          tone: "error",
          text:
            syncResult.errorMessage ??
            "Đã lưu lên tài khoản nhưng hệ điều hành không đặt được lịch thông báo. Vui lòng kiểm tra quyền thông báo và thử lại.",
        });
        return;
      }

      setFeedback({
        tone: "success",
        text: updated.reminderEnabled
          ? syncResult.nextFireAt
            ? `Đã lưu nhắc ôn lúc ${updated.reminderTime}. Lần nhắc kế tiếp: ${formatCountdownToReminder(syncResult.nextFireAt)}.`
            : `Đã lưu giờ nhắc ôn lúc ${updated.reminderTime}.`
          : "Đã tắt thông báo nhắc ôn và hủy lịch trên thiết bị.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        text: error instanceof ApiClientError ? error.message : "Không thể lưu cài đặt nhắc ôn.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestReminder = async () => {
    if (!user || isSendingTest) return;
    setFeedback(null);
    setIsSendingTest(true);
    try {
      const result = await sendTestStudyReminder(user.id, 5);
      if (result.scheduled) {
        setPermissionStatus("granted");
        setFeedback({
          tone: "success",
          text: "Đã đặt thông báo thử! Sau 5 giây điện thoại sẽ đổ chuông và hiện thông báo — chạm vào để mở thẳng phiên ôn tập.",
        });
      } else if (result.reason === "unsupported") {
        setFeedback({
          tone: "error",
          text: "Thông báo cục bộ chỉ hỗ trợ trên ứng dụng điện thoại Android/iOS (bản APK hoặc Expo Go).",
        });
      } else {
        setPermissionStatus("denied");
        setFeedback({
          tone: "error",
          text: "Bạn chưa cấp quyền thông báo cho DuoQuiz. Hãy bật quyền trong Cài đặt hệ thống.",
        });
      }
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      if (refreshToken) {
        await logoutSession(refreshToken).catch(() => undefined);
      }
      await signOutGoogleSafely();
      void trackEvent("auth_logout");
      await clearSession();
      setLogoutSheetVisible(false);
      router.replace("/(auth)/sign-in");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleCheckOtaUpdate = async () => {
    setFeedback(null);
    setIsCheckingUpdate(true);
    try {
      const result = await checkAndFetchOtaUpdate();
      if (result.status === "downloaded") {
        setFeedback({ tone: "success", text: result.message });
        promptReloadForOtaUpdate();
      } else if (result.status === "up-to-date") {
        setFeedback({ tone: "success", text: result.message });
      } else {
        setFeedback({ tone: "error", text: result.message });
      }
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const openSection = (next: SettingsSection) => {
    setFeedback(null);
    setSection(next);
  };

  const renderBackHeader = () => (
    <Pressable
      accessibilityRole="button"
      onPress={() => openSection("menu")}
      style={styles.backButton}
    >
      <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
      <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Quay lại cài đặt</Text>
    </Pressable>
  );

  const renderMenu = () => (
    <>
      <Text style={[styles.overline, { color: colors.primaryDark }]}>CÀI ĐẶT</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Tài khoản & giao diện</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Chủ động quản lý trải nghiệm học tập.
      </Text>

      {feedback ? (
        <InfoCallout tone={feedback.tone} body={feedback.text} style={styles.feedbackBox} />
      ) : null}

      <View style={styles.menuList}>
        <Pressable
          accessibilityRole="button"
          onPress={() => openSection("account")}
          style={({ pressed }) => [
            styles.menuCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed ? styles.menuCardPressed : null,
          ]}
        >
          <View style={[styles.menuIconWrap, { backgroundColor: colors.primarySoft }]}>
            <UserIcon size={20} strokeWidth={2} color={colors.primaryDark} />
          </View>
          <View style={styles.menuBody}>
            <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>
              Thông tin tài khoản
            </Text>
            <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
              {user?.email ?? "Tên, email, đổi mật khẩu"}
            </Text>
          </View>
          <ChevronRight size={20} strokeWidth={2} color={colors.textMuted} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => openSection("theme")}
          style={({ pressed }) => [
            styles.menuCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed ? styles.menuCardPressed : null,
          ]}
        >
          <View style={[styles.menuIconWrap, { backgroundColor: colors.primarySoft }]}>
            <Palette size={20} strokeWidth={2} color={colors.primaryDark} />
          </View>
          <View style={styles.menuBody}>
            <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Chế độ màn hình</Text>
            <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
              Sáng • Tối • Theo hệ thống
            </Text>
          </View>
          <ChevronRight size={20} strokeWidth={2} color={colors.textMuted} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => openSection("reminder")}
          style={({ pressed }) => [
            styles.menuCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed ? styles.menuCardPressed : null,
          ]}
        >
          <View style={[styles.menuIconWrap, { backgroundColor: colors.primarySoft }]}>
            <Bell size={20} strokeWidth={2} color={colors.primaryDark} />
          </View>
          <View style={styles.menuBody}>
            <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Nhắc ôn tập</Text>
            <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
              {reminderEnabled ? `Đang bật • ${reminderTime} hằng ngày` : "Đang tắt thông báo"}
            </Text>
          </View>
          <ChevronRight size={20} strokeWidth={2} color={colors.textMuted} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={isCheckingUpdate}
          onPress={() => {
            void handleCheckOtaUpdate();
          }}
          style={({ pressed }) => [
            styles.menuCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed ? styles.menuCardPressed : null,
          ]}
        >
          <View style={[styles.menuIconWrap, { backgroundColor: colors.primarySoft }]}>
            <RefreshCw size={20} strokeWidth={2} color={colors.primaryDark} />
          </View>
          <View style={styles.menuBody}>
            <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>
              {isCheckingUpdate ? "Đang kiểm tra cập nhật..." : "Kiểm tra cập nhật (OTA)"}
            </Text>
            <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
              v{otaInfo.appVersion} • Runtime {otaInfo.runtimeVersion} • Kênh {otaInfo.channel}
            </Text>
          </View>
          <ChevronRight size={20} strokeWidth={2} color={colors.textMuted} />
        </Pressable>
      </View>

      <DuoQuizButton
        label="Đăng xuất"
        variant="primary"
        leftIcon={<LogOut size={18} strokeWidth={2} color={colors.onPrimary} />}
        onPress={() => setLogoutSheetVisible(true)}
      />
    </>
  );

  const renderAccountSection = () => (
    <>
      {renderBackHeader()}
      <Text style={[styles.overline, { color: colors.primaryDark }]}>HỒ SƠ CÁ NHÂN</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>
        {isGoogleAccount ? "Tài khoản Google" : "Tài khoản Email"}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Dữ liệu môn học, PDF và lịch ôn được đồng bộ theo tài khoản này.
      </Text>

      {feedback ? (
        <InfoCallout tone={feedback.tone} body={feedback.text} style={styles.feedbackBox} />
      ) : null}

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.badgeText, { color: colors.primaryDark }]}>
            {isGoogleAccount ? "Đăng nhập bằng Google OAuth" : "Đăng nhập bằng Email & Mật khẩu"}
          </Text>
        </View>

        <DuoQuizInput
          label="Email"
          value={user?.email ?? ""}
          onChangeText={() => undefined}
          editable={false}
        />

        <DuoQuizInput
          label="Tên hiển thị"
          value={fullNameInput}
          onChangeText={setFullNameInput}
          placeholder="Nhập tên của bạn"
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => {
            if (!isSaving) {
              void handleSaveProfile();
            }
          }}
          editable={!isSaving}
        />

        <DuoQuizButton
          label="Lưu tên hiển thị"
          variant="primary"
          loading={isSaving}
          onPress={() => {
            void handleSaveProfile();
          }}
        />
      </View>

      {isGoogleAccount ? (
        <InfoCallout
          title="Mật khẩu được quản lý bởi Google"
          body="Tài khoản đăng nhập qua Google không sử dụng mật khẩu nội bộ của DuoQuiz."
        />
      ) : (
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Bảo mật mật khẩu</Text>
          <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
            Xác minh qua mã OTP gửi về email đăng ký để đặt mật khẩu mới an toàn.
          </Text>
          <DuoQuizButton
            label="Đổi mật khẩu qua OTP"
            variant="secondary"
            leftIcon={<KeyRound size={18} strokeWidth={2} color={colors.primaryDark} />}
            onPress={() =>
              router.push({
                pathname: "/(auth)/forgot-password",
                params: { email: user?.email ?? "", from: "settings" },
              })
            }
          />
        </View>
      )}
    </>
  );

  const renderThemeSection = () => (
    <>
      {renderBackHeader()}
      <Text style={[styles.overline, { color: colors.primaryDark }]}>GIAO DIỆN</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Chế độ màn hình</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Lựa chọn được lưu trên thiết bị và áp dụng ngay lập tức.
      </Text>

      {feedback ? (
        <InfoCallout tone={feedback.tone} body={feedback.text} style={styles.feedbackBox} />
      ) : null}

      {THEME_OPTIONS.map((option) => {
        const isSelected = selectedTheme === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => {
              setPreviewDark(false);
              setSelectedTheme(option.value);
            }}
            style={[
              styles.radioCard,
              {
                backgroundColor: colors.surface,
                borderColor: isSelected ? colors.primary : colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.radioCircle,
                { borderColor: isSelected ? colors.primary : colors.textMuted },
              ]}
            >
              {isSelected ? (
                <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />
              ) : null}
            </View>
            <View style={styles.menuBody}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>{option.title}</Text>
              <Text
                style={[
                  styles.menuSub,
                  { color: isSelected ? colors.primaryDark : colors.textSecondary },
                ]}
              >
                {option.desc}
                {isSelected && mode === option.value ? " • Đang chọn" : ""}
              </Text>
            </View>
          </Pressable>
        );
      })}

      <View style={styles.actions}>
        <DuoQuizButton
          label={
            selectedTheme === "dark"
              ? "Áp dụng chế độ tối"
              : selectedTheme === "system"
                ? "Áp dụng theo hệ thống"
                : "Áp dụng chế độ sáng"
          }
          variant="primary"
          onPress={() => {
            void handleApplyTheme();
          }}
        />
        <DuoQuizButton
          label={previewDark ? "Tắt xem thử chế độ tối" : "Xem thử chế độ tối"}
          variant="secondary"
          onPress={() => setPreviewDark(!previewDark)}
        />
      </View>
    </>
  );

  const renderReminderSection = () => (
    <>
      {renderBackHeader()}
      <Text style={[styles.overline, { color: colors.primaryDark }]}>NHẮC ÔN TẬP</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Lịch nhắc hằng ngày</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        DuoQuiz chỉ gửi tối đa 1 thông báo cục bộ mỗi ngày vào giờ bạn chọn.
      </Text>

      {feedback ? (
        <InfoCallout tone={feedback.tone} body={feedback.text} style={styles.feedbackBox} />
      ) : null}

      {permissionStatus === "denied" ? (
        <InfoCallout
          tone="error"
          title="Quyền thông báo đang bị tắt"
          body="Trên Android 13+, bạn cần cấp quyền thông báo cho DuoQuiz để nhận nhắc ôn đúng giờ."
          style={styles.feedbackBox}
        >
          <DuoQuizButton
            label="Mở Cài đặt hệ thống"
            variant="secondary"
            onPress={() => {
              void Linking.openSettings();
            }}
          />
        </InfoCallout>
      ) : null}

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.menuBody}>
            <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Bật nhắc ôn tập</Text>
            <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
              Nhắc bạn quay lại ôn câu hỏi đến hạn theo hộp Leitner.
            </Text>
          </View>
          <DuoQuizSwitch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            accessibilityLabel="Bật nhắc ôn tập"
          />
        </View>
      </View>

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Chọn giờ theo đồng hồ thiết bị</Text>
        <View style={styles.presetRow}>
          {REMINDER_PRESETS.map((preset) => {
            const active = reminderTime === preset;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                disabled={!reminderEnabled || isSaving}
                onPress={() => setReminderTime(preset)}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                    opacity: reminderEnabled ? 1 : 0.5,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? colors.primaryDark : colors.textPrimary },
                  ]}
                >
                  {preset}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TimeWheelPicker
          hour={parsedTime.hour}
          minute={parsedTime.minute}
          disabled={!reminderEnabled || isSaving}
          onChange={(nextHour, nextMinute) =>
            setReminderTime(formatReminderTime(nextHour, nextMinute))
          }
        />

        {hasUnsavedReminderChanges ? (
          <InfoCallout
            tone="violet"
            title="Bạn có thay đổi chưa lưu"
            body={
              reminderEnabled
                ? `Bấm “Lưu cài đặt nhắc ôn” bên dưới để áp dụng lịch mới (${reminderTime}) lên thiết bị.${
                    isTodayZeroDueWithCards && isSameLocalDay(previewNextFireDate, now)
                      ? " Hôm nay bạn chưa có thẻ đến hạn, nhưng bấm Lưu vẫn sẽ đặt nhắc cho khung giờ hôm nay."
                      : ""
                  }`
                : "Bấm “Lưu cài đặt nhắc ôn” bên dưới để tắt và hủy toàn bộ lịch nhắc trên thiết bị."
            }
          />
        ) : null}

        <View
          style={[
            styles.clockInfoBox,
            { backgroundColor: colors.canvas, borderColor: colors.border },
          ]}
        >
          <View style={styles.clockInfoRow}>
            <Clock size={14} strokeWidth={2} color={colors.textMuted} />
            <Text style={[styles.clockInfoText, { color: colors.textSecondary }]}>
              Giờ thiết bị hiện tại:{" "}
              <Text style={{ fontWeight: "700", color: colors.textPrimary }}>
                {formatDeviceClock(now)}
              </Text>
            </Text>
          </View>
          <View style={styles.clockInfoRow}>
            <BellRing
              size={14}
              strokeWidth={2}
              color={reminderEnabled ? colors.primaryDark : colors.textMuted}
            />
            <Text style={[styles.clockInfoText, { color: colors.textSecondary }]}>
              {reminderEnabled
                ? `Lần nhắc dự kiến: ${formatCountdownToReminder(previewNextFireDate, now)}`
                : "Thông báo nhắc ôn đang tắt (khi đăng xuất cũng tự động hủy toàn bộ lịch)."}
            </Text>
          </View>

          {Platform.OS !== "web" && savedReminderEnabled && permissionStatus === "granted" ? (
            <View style={[styles.clockInfoRow, styles.osStatusRow, { borderTopColor: colors.border }]}>
              {scheduledInspection?.nextFireAt ? (
                <>
                  <CheckCircle2 size={14} strokeWidth={2.2} color={colors.success} />
                  <Text style={[styles.clockInfoText, { color: colors.success }]}>
                    Đã đặt lịch trên máy:{" "}
                    <Text style={{ fontWeight: "700", color: colors.success }}>
                      {formatCountdownToReminder(scheduledInspection.nextFireAt, now)}
                    </Text>
                    {scheduledInspection.count > 1
                      ? ` · tự nhắc ${scheduledInspection.count} ngày tới`
                      : ""}
                  </Text>
                </>
              ) : (
                <>
                  <AlertTriangle size={14} strokeWidth={2.2} color={colors.warning} />
                  <Text style={[styles.clockInfoText, { color: colors.warning }]}>
                    Chưa thấy lịch đang chờ trên hệ điều hành — hãy bấm “Lưu cài đặt nhắc ôn” để
                    đồng bộ lại.
                  </Text>
                </>
              )}
            </View>
          ) : null}
        </View>

        <DuoQuizButton
          label={hasUnsavedReminderChanges ? "Lưu cài đặt nhắc ôn (có thay đổi)" : "Lưu cài đặt nhắc ôn"}
          variant="primary"
          loading={isSaving}
          onPress={() => {
            void handleSaveReminder();
          }}
        />

        {Platform.OS !== "web" ? (
          <DuoQuizButton
            label="Gửi thông báo thử (sau 5 giây)"
            variant="secondary"
            loading={isSendingTest}
            onPress={() => {
              void handleSendTestReminder();
            }}
          />
        ) : null}

        {Platform.OS === "android" ? (
          <InfoCallout
            tone="neutral"
            title="Để thông báo nổ đúng giờ khi tắt màn hình"
            body="Trên Android 12+ (đặc biệt Samsung, Xiaomi, OPPO, Vivo), chế độ tiết kiệm pin có thể làm thông báo chạy nền trễ vài phút. Hãy đặt Pin của DuoQuiz thành “Không hạn chế” trong Cài đặt ứng dụng."
            style={styles.androidTipBox}
          >
            <DuoQuizButton
              label="Mở Cài đặt pin & thông báo ứng dụng"
              variant="secondary"
              onPress={() => {
                void Linking.openSettings();
              }}
            />
          </InfoCallout>
        ) : null}
      </View>
    </>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        extraScrollBuffer={110}
      >
        <ResponsiveContainer variant="form">
          {section === "menu" ? renderMenu() : null}
          {section === "account" ? renderAccountSection() : null}
          {section === "theme" ? renderThemeSection() : null}
          {section === "reminder" ? renderReminderSection() : null}
        </ResponsiveContainer>
      </KeyboardAwareScrollView>

      <BottomSheetModal
        visible={logoutSheetVisible}
        onClose={() => {
          if (!isLoggingOut) setLogoutSheetVisible(false);
        }}
        title="Đăng xuất khỏi DuoQuiz?"
        subtitle="Phiên đăng nhập hiện tại trên thiết bị này sẽ bị thu hồi. Dữ liệu môn học và tiến độ vẫn được lưu trên tài khoản của bạn."
      >
        <View style={styles.sheetRow}>
          <DuoQuizButton
            label="Ở lại"
            variant="secondary"
            disabled={isLoggingOut}
            onPress={() => setLogoutSheetVisible(false)}
            style={styles.sheetFlex}
          />
          <DuoQuizButton
            label="Đăng xuất"
            variant="danger"
            loading={isLoggingOut}
            onPress={() => {
              void handleConfirmLogout();
            }}
            style={styles.sheetFlex}
          />
        </View>
      </BottomSheetModal>
    </SafeAreaView>
  );
}
