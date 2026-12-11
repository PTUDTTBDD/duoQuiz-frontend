import { Platform } from "react-native";
import type * as ExpoNotificationsType from "expo-notifications";

export const DEFAULT_REMINDER_HOUR = 20;
export const DEFAULT_REMINDER_MINUTE = 0;

export type ReminderPermissionStatus = "granted" | "denied" | "undetermined";

function getNotificationsModule(): typeof ExpoNotificationsType | null {
  if (Platform.OS === "web") return null;
  try {
    return require("expo-notifications") as typeof ExpoNotificationsType;
  } catch {
    return null;
  }
}

export function parseReminderTime(time: string): { hour: number; minute: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  if (!match) {
    return { hour: DEFAULT_REMINDER_HOUR, minute: DEFAULT_REMINDER_MINUTE };
  }
  return { hour: Number(match[1]), minute: Number(match[2]) };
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
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return "granted";
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted ? "granted" : "denied";
  } catch {
    return "denied";
  }
}

/**
 * Schedule at most 1 local daily notification (default 20:00) with deep-link payload to /review/session.
 */
export async function scheduleDailyStudyReminder(
  enabled: boolean,
  time: string = "20:00"
): Promise<void> {
  const Notifications = getNotificationsModule();
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) {
    return;
  }

  const { hour, minute } = parseReminderTime(time);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Đến giờ ôn nhanh 5 phút",
      body: "Bạn có câu hỏi cần ôn lại trên DuoQuiz.",
      data: { route: "/review/session" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}
