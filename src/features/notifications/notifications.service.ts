import { Platform } from "react-native";
import type * as ExpoNotificationsType from "expo-notifications";
import {
  buildReminderContent,
  computeNextReminderDate,
  DEFAULT_REMINDER_HOUR,
  DEFAULT_REMINDER_MINUTE,
  parseReminderTime,
  type ReminderDueSummaryInput,
} from "./reminder-schedule";

export { DEFAULT_REMINDER_HOUR, DEFAULT_REMINDER_MINUTE, parseReminderTime };

export const STUDY_REMINDER_CHANNEL_ID = "study-reminders";

export type ReminderPermissionStatus = "granted" | "denied" | "undetermined";

export interface ReminderSyncResult {
  status: "scheduled" | "disabled" | "permission_denied" | "unsupported";
  nextFireAt: Date | null;
}

export interface SyncStudyReminderUser {
  id: string;
  fullName?: string | null;
  reminderEnabled: boolean;
  reminderTime: string;
}

let runtimeConfigured = false;

function getNotificationsModule(): typeof ExpoNotificationsType | null {
  if (Platform.OS === "web") return null;
  try {
    return require("expo-notifications") as typeof ExpoNotificationsType;
  } catch {
    return null;
  }
}

/**
 * Cấu hình hiển thị thông báo ngay cả khi ứng dụng đang mở (foreground)
 * và tạo Android Notification Channel ưu tiên cao cho nhắc ôn hằng ngày.
 */
export async function configureNotificationsRuntime(): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  if (!runtimeConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    runtimeConfigured = true;
  }

  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(STUDY_REMINDER_CHANNEL_ID, {
        name: "Nhắc ôn tập DuoQuiz",
        description: "Thông báo nhắc ôn thẻ Leitner tối đa 1 lần mỗi ngày theo giờ bạn chọn.",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 220, 120, 220],
        lightColor: "#675ED0",
        sound: "default",
      });
    } catch {
      // Bỏ qua nếu môi trường không hỗ trợ kênh Android (ví dụ simulator cũ)
    }
  }
}

export async function getReminderPermissionStatus(): Promise<ReminderPermissionStatus> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return "denied";
  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.granted) return "granted";
    return perms.canAskAgain ? "undetermined" : "denied";
  } catch {
    return "denied";
  }
}

export async function requestReminderPermissionSafely(): Promise<ReminderPermissionStatus> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return "denied";
  try {
    await configureNotificationsRuntime();
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return "granted";
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted ? "granted" : "denied";
  } catch {
    return "denied";
  }
}

/**
 * Hủy toàn bộ thông báo nhắc ôn đã lên lịch trên thiết bị.
 * Bắt buộc gọi ngay khi người dùng đăng xuất hoặc phiên đăng nhập hết hạn.
 */
export async function cancelAllStudyReminders(): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.dismissAllNotificationsAsync?.();
  } catch {
    // Bỏ qua lỗi khi không có thông báo nào hoặc chạy trong môi trường giới hạn
  }
}

/**
 * Đồng bộ lịch nhắc ôn cục bộ theo đúng tài khoản đang đăng nhập và đồng hồ thời gian thực của thiết bị.
 * Chỉ đặt tối đa 1 thông báo gần nhất gắn với `user.id`; tự hủy nếu đã đăng xuất, tắt nhắc ôn hoặc chưa có quyền.
 */
export async function syncStudyReminderForUser(params: {
  user: SyncStudyReminderUser | null | undefined;
  dueSummary?: ReminderDueSummaryInput | null;
  now?: Date;
}): Promise<ReminderSyncResult> {
  const { user, dueSummary = null, now = new Date() } = params;
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return { status: "unsupported", nextFireAt: null };
  }

  if (!user || !user.reminderEnabled) {
    await cancelAllStudyReminders();
    return { status: "disabled", nextFireAt: null };
  }

  const perm = await getReminderPermissionStatus();
  if (perm !== "granted") {
    await cancelAllStudyReminders();
    return { status: "permission_denied", nextFireAt: null };
  }

  await configureNotificationsRuntime();
  await Notifications.cancelAllScheduledNotificationsAsync();

  const nextFireAt = computeNextReminderDate({
    now,
    time: user.reminderTime,
    dueSummary,
  });

  const firstName = user.fullName?.trim().split(/\s+/).slice(-1)[0] ?? null;
  const content = buildReminderContent({
    dueCount: dueSummary?.dueCount,
    totalCards: dueSummary?.totalCards,
    firstName,
  });

  await Notifications.scheduleNotificationAsync({
    content: {
      title: content.title,
      body: content.body,
      sound: "default",
      data: {
        route: "/review/session",
        userId: user.id,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: nextFireAt,
      ...(Platform.OS === "android" ? { channelId: STUDY_REMINDER_CHANNEL_ID } : {}),
    },
  });

  return { status: "scheduled", nextFireAt };
}

/**
 * Gửi 1 thông báo thử sau `delaySeconds` (mặc định 5 giây) để kiểm chứng âm thanh, popup và deep-link trên thiết bị thật.
 */
export async function sendTestStudyReminder(
  userId: string,
  delaySeconds: number = 5,
): Promise<{ scheduled: boolean; reason?: "unsupported" | "permission_denied" }> {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return { scheduled: false, reason: "unsupported" };
  }

  const perm = await requestReminderPermissionSafely();
  if (perm !== "granted") {
    return { scheduled: false, reason: "permission_denied" };
  }

  await configureNotificationsRuntime();
  const safeDelay = Math.max(2, Math.min(60, Math.round(delaySeconds)));
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Kiểm tra thông báo DuoQuiz",
      body: "Nhắc ôn đang hoạt động đúng giờ thiết bị. Chạm để mở thẳng phiên ôn tập Leitner.",
      sound: "default",
      data: {
        route: "/review/session",
        userId,
        isTest: true,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: safeDelay,
      repeats: false,
      ...(Platform.OS === "android" ? { channelId: STUDY_REMINDER_CHANNEL_ID } : {}),
    },
  });

  return { scheduled: true };
}

/**
 * Đăng ký listener bắt sự kiện người dùng chạm vào thông báo (kể cả khi app mở từ trạng thái tắt hẳn).
 */
export function subscribeNotificationResponses(
  onResponseData: (data: unknown) => void,
): () => void {
  const Notifications = getNotificationsModule();
  if (!Notifications) return () => undefined;

  void Notifications.getLastNotificationResponseAsync()
    .then((lastResponse) => {
      if (lastResponse?.notification?.request?.content?.data) {
        onResponseData(lastResponse.notification.request.content.data);
      }
    })
    .catch(() => undefined);

  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    onResponseData(response.notification.request.content.data);
  });

  return () => {
    sub.remove();
  };
}

/**
 * Alias tương thích ngược cho các lời gọi cũ.
 */
export async function scheduleDailyStudyReminder(
  enabled: boolean,
  time: string = "20:00",
  userId?: string,
  dueSummary?: ReminderDueSummaryInput | null,
): Promise<ReminderSyncResult> {
  if (!enabled || !userId) {
    await cancelAllStudyReminders();
    return { status: "disabled", nextFireAt: null };
  }
  return syncStudyReminderForUser({
    user: { id: userId, reminderEnabled: enabled, reminderTime: time },
    dueSummary,
  });
}
