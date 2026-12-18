import { Platform } from "react-native";

type MockScheduledEntry = {
  identifier: string;
  content: {
    title?: string;
    body?: string;
    data?: Record<string, unknown>;
  };
  trigger: Record<string, unknown> | null;
};

const mockScheduledStore = new Map<string, MockScheduledEntry>();
const mockImmediateDeliveries: MockScheduledEntry[] = [];
let mockStoredOverride: { userId: string; dateKey: string; time: string } | null = null;

jest.mock("@/lib/secure-storage", () => ({
  saveReminderTodayOverride: jest.fn(async (val: { userId: string; dateKey: string; time: string }) => {
    mockStoredOverride = val;
  }),
  getReminderTodayOverride: jest.fn(async () => mockStoredOverride),
  clearReminderTodayOverride: jest.fn(async () => {
    mockStoredOverride = null;
  }),
}));

jest.mock("expo-notifications", () => ({
  AndroidImportance: { HIGH: 4 },
  SchedulableTriggerInputTypes: {
    DATE: "date",
    TIME_INTERVAL: "timeInterval",
  },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn().mockResolvedValue(undefined),
  getPermissionsAsync: jest.fn().mockResolvedValue({ granted: true, canAskAgain: true }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  getAllScheduledNotificationsAsync: jest.fn(async () => Array.from(mockScheduledStore.values())),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => {
    mockScheduledStore.delete(id);
  }),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {
    mockScheduledStore.clear();
  }),
  dismissAllNotificationsAsync: jest.fn().mockResolvedValue(undefined),
  scheduleNotificationAsync: jest.fn(async (req: MockScheduledEntry) => {
    const id = req.identifier ?? `auto-${mockScheduledStore.size + 1}`;
    const entry = { ...req, identifier: id };
    if (!req.trigger || !("type" in req.trigger)) {
      mockImmediateDeliveries.push(entry);
    } else {
      mockScheduledStore.set(id, entry);
    }
    return id;
  }),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  getLastNotificationResponseAsync: jest.fn().mockResolvedValue(null),
}));

import {
  cancelAllStudyReminders,
  deliverForegroundStudyReminderIfDue,
  inspectScheduledStudyReminders,
  sendTestStudyReminder,
  STUDY_REMINDER_SLOT_PREFIX,
  STUDY_REMINDER_TEST_ID,
  syncStudyReminderForUser,
} from "@/features/notifications/notifications.service";

describe("notifications.service multi-layer scheduling & race protection", () => {
  const originalOS = Platform.OS;

  beforeAll(() => {
    Object.defineProperty(Platform, "OS", { configurable: true, value: "android" });
  });

  afterAll(() => {
    Object.defineProperty(Platform, "OS", { configurable: true, value: originalOS });
  });

  beforeEach(async () => {
    mockScheduledStore.clear();
    mockImmediateDeliveries.length = 0;
    mockStoredOverride = null;
    await cancelAllStudyReminders();
    jest.clearAllMocks();
  });

  it("preserves pending 5s test notification and serializes concurrent syncs without losing slots", async () => {
    const now = new Date(2026, 11, 18, 13, 25, 0, 0);
    const user = {
      id: "user-1",
      fullName: "Chí Công",
      reminderEnabled: true,
      reminderTime: "13:30",
    };

    await sendTestStudyReminder(user.id, 5);
    expect(mockScheduledStore.has(STUDY_REMINDER_TEST_ID)).toBe(true);

    // Mô phỏng 2 lời gọi sync chạy song song (ProfilePage + StudyReminderSyncWatcher)
    const [res1, res2] = await Promise.all([
      syncStudyReminderForUser({
        user,
        dueSummary: { totalCards: 3, dueCount: 0, nextDueAt: new Date(2026, 11, 21, 9, 0).toISOString() },
        now,
        explicitUserSave: true,
      }),
      syncStudyReminderForUser({
        user,
        dueSummary: { totalCards: 3, dueCount: 0, nextDueAt: new Date(2026, 11, 21, 9, 0).toISOString() },
        now,
        explicitUserSave: false,
      }),
    ]);

    // Cả hai lượt đều giữ nguyên lịch hôm nay 13:30 nhờ explicitTodayOverride bền vững
    expect(res1.status).toBe("scheduled");
    expect(res2.status).toBe("scheduled");
    expect(res2.nextFireAt?.getDate()).toBe(18);
    expect(res2.nextFireAt?.getHours()).toBe(13);
    expect(res2.nextFireAt?.getMinutes()).toBe(30);
    expect(res2.scheduledCount).toBe(5);

    // Thông báo thử 5 giây không bị hủy nhầm
    expect(mockScheduledStore.has(STUDY_REMINDER_TEST_ID)).toBe(true);

    // Kiểm chứng đọc trực tiếp từ OS
    const inspection = await inspectScheduledStudyReminders(user.id, now);
    expect(inspection.supported).toBe(true);
    expect(inspection.count).toBe(5);
    expect(inspection.nextFireAt?.getDate()).toBe(18);
  });

  it("delivers foreground fallback once, cancels slot-0, and deduplicates repeat attempts", async () => {
    const now = new Date(2026, 11, 18, 13, 29, 0, 0);
    const targetDate = new Date(2026, 11, 18, 13, 30, 0, 0);
    const user = {
      id: "user-fg",
      fullName: "Chí Công",
      reminderEnabled: true,
      reminderTime: "13:30",
    };

    await syncStudyReminderForUser({
      user,
      dueSummary: { totalCards: 2, dueCount: 2, nextDueAt: null },
      now,
    });
    expect(mockScheduledStore.has(`${STUDY_REMINDER_SLOT_PREFIX}0`)).toBe(true);

    const first = await deliverForegroundStudyReminderIfDue({
      user,
      targetDate,
      dueSummary: { totalCards: 2, dueCount: 2, nextDueAt: null },
    });
    const second = await deliverForegroundStudyReminderIfDue({
      user,
      targetDate,
      dueSummary: { totalCards: 2, dueCount: 2, nextDueAt: null },
    });

    expect(first).toBe(true);
    expect(second).toBe(false);
    expect(mockImmediateDeliveries).toHaveLength(1);
    expect(mockScheduledStore.has(`${STUDY_REMINDER_SLOT_PREFIX}0`)).toBe(false);
  });
});
