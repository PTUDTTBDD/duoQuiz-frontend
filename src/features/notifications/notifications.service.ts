import { Platform } from "react-native";
import type * as ExpoNotificationsType from "expo-notifications";
import {
  clearReminderTodayOverride,
  getReminderTodayOverride,
  saveReminderTodayOverride,
  type StoredReminderTodayOverride,
} from "@/lib/secure-storage";
import {
  buildReminderContent,
  buildReminderFireKey,
  computeStudyReminderPlan,
  DEFAULT_REMINDER_BACKUP_DAYS,
  DEFAULT_REMINDER_HOUR,
  DEFAULT_REMINDER_MINUTE,
  formatLocalDateKey,
  parseReminderTime,
  type ReminderDueSummaryInput,
  type ReminderNotificationPayload,
} from "./reminder-schedule";

export { DEFAULT_REMINDER_HOUR, DEFAULT_REMINDER_MINUTE, parseReminderTime };

export const STUDY_REMINDER_CHANNEL_ID = "study-reminders";
export const STUDY_REMINDER_SLOT_PREFIX = "duoquiz-study-reminder-slot-";
export const STUDY_REMINDER_TEST_ID = "duoquiz-study-reminder-test";
export const STUDY_REMINDER_FOREGROUND_PREFIX = "duoquiz-study-reminder-fg-";

export type ReminderPermissionStatus = "granted" | "denied" | "undetermined";

export interface ReminderSyncResult {
  status: "scheduled" | "disabled" | "permission_denied" | "unsupported" | "error";
  nextFireAt: Date | null;
  scheduledCount?: number;
  usedTodayOverride?: boolean;
  errorMessage?: string;
}

export interface ReminderSyncSnapshot extends ReminderSyncResult {
  userId: string | null;
  syncedAt: number;
}

export interface ScheduledReminderInspection {
  supported: boolean;
  count: number;
  nextFireAt: Date | null;
  fireDates: Date[];
}

export interface SyncStudyReminderUser {
  id: string;
  fullName?: string | null;
  reminderEnabled: boolean;
  reminderTime: string;
}

let runtimeConfigured = false;
let reminderTaskQueue: Promise<unknown> = Promise.resolve();
let memoryTodayOverride: StoredReminderTodayOverride | null = null;
let lastSyncSnapshot: ReminderSyncSnapshot | null = null;

const deliveredFireKeys = new Set<string>();
const syncListeners = new Set<(snapshot: ReminderSyncSnapshot) => void>();

function getNotificationsModule(): typeof ExpoNotificationsType | null {
  if (Platform.OS === "web") return null;
  try {
    return require("expo-notifications") as typeof ExpoNotificationsType;
  } catch {
    return null;
  }
}

/**
 * Tuần tự hóa toàn bộ thao tác hủy/đặt lịch thông báo trên thiết bị để triệt tiêu race condition
 * khi ProfilePage, StudyReminderSyncWatcher và AppState cùng đồng bộ một lúc.
 */
function enqueueReminderTask<T>(task: () => Promise<T>): Promise<T> {
  const next = reminderTaskQueue.then(task, task);
  reminderTaskQueue = next.catch(() => undefined);
  return next;
}

function emitSyncSnapshot(snapshot: ReminderSyncSnapshot): void {
  lastSyncSnapshot = snapshot;
  syncListeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch {
      // Bỏ qua lỗi từ subscriber đơn lẻ
    }
  });
}

export function getLastReminderSyncSnapshot(): ReminderSyncSnapshot | null {
  return lastSyncSnapshot;
}

export function subscribeReminderSyncUpdates(
  listener: (snapshot: ReminderSyncSnapshot) => void,
): () => void {
  syncListeners.add(listener);
  return () => {
    syncListeners.delete(listener);
  };
}

export function markReminderFireKeyDelivered(fireKey: string): void {
  if (!fireKey) return;
  deliveredFireKeys.add(fireKey);
  if (deliveredFireKeys.size > 40) {
    const oldest = deliveredFireKeys.values().next().value;
    if (oldest) {
      deliveredFireKeys.delete(oldest);
    }
  }
}

export function hasReminderFireKeyDelivered(fireKey: string): boolean {
  return Boolean(fireKey) && deliveredFireKeys.has(fireKey);
}

async function persistTodayOverride(override: StoredReminderTodayOverride): Promise<void> {
  memoryTodayOverride = override;
  try {
    if (typeof saveReminderTodayOverride === "function") {
      await saveReminderTodayOverride(override);
    }
  } catch {
    // Fallback an toàn bằng bộ nhớ tạm trong phiên
  }
}

async function readTodayOverride(): Promise<StoredReminderTodayOverride | null> {
  if (memoryTodayOverride) {
    return memoryTodayOverride;
  }
  try {
    if (typeof getReminderTodayOverride === "function") {
      const stored = await getReminderTodayOverride();
      memoryTodayOverride = stored;
      return stored;
    }
  } catch {
    // Bỏ qua lỗi đọc storage
  }
  return null;
}

async function wipeTodayOverride(): Promise<void> {
  memoryTodayOverride = null;
  try {
    if (typeof clearReminderTodayOverride === "function") {
      await clearReminderTodayOverride();
    }
  } catch {
    // Bỏ qua lỗi xóa storage
  }
}

function extractScheduledFireDate(request: ExpoNotificationsType.NotificationRequest): Date | null {
  const data = request.content?.data as ReminderNotificationPayload | undefined;
  if (typeof data?.scheduledAtMs === "number" && Number.isFinite(data.scheduledAtMs)) {
    return new Date(data.scheduledAtMs);
  }

  const trigger = request.trigger as unknown as Record<string, unknown> | null | undefined;
  if (!trigger || typeof trigger !== "object") {
    return null;
  }

  const rawValue = trigger.value ?? trigger.timestamp ?? trigger.date;
  if (typeof rawValue === "number" && Number.isFinite(rawValue)) {
    return new Date(rawValue);
  }
  if (rawValue instanceof Date && !Number.isNaN(rawValue.getTime())) {
    return rawValue;
  }
  return null;
}

function isTestNotificationRequest(request: ExpoNotificationsType.NotificationRequest): boolean {
  if (request.identifier === STUDY_REMINDER_TEST_ID) {
    return true;
  }
  const data = request.content?.data as ReminderNotificationPayload | undefined;
  return Boolean(data?.isTest);
}

async function cancelExistingStudyReminderSlots(
  Notifications: typeof ExpoNotificationsType,
): Promise<void> {
  if (typeof Notifications.getAllScheduledNotificationsAsync === "function") {
    try {
      const existing = await Notifications.getAllScheduledNotificationsAsync();
      const nonTestIds = existing
        .filter((req) => !isTestNotificationRequest(req))
        .map((req) => req.identifier);

      if (nonTestIds.length > 0 && typeof Notifications.cancelScheduledNotificationAsync === "function") {
        await Promise.all(
          nonTestIds.map((id) =>
            Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined),
          ),
        );
      }
      return;
    } catch {
      // Nếu không đọc được danh sách lịch cũ, fallback sang hủy theo slot cố định bên dưới
    }
  }

  if (typeof Notifications.cancelScheduledNotificationAsync === "function") {
    const slotIds = Array.from(
      { length: DEFAULT_REMINDER_BACKUP_DAYS + 2 },
      (_, idx) => `${STUDY_REMINDER_SLOT_PREFIX}${idx}`,
    );
    await Promise.all(
      slotIds.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)),
    );
    return;
  }

  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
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
  return enqueueReminderTask(async () => {
    await wipeTodayOverride();
    const Notifications = getNotificationsModule();
    if (Notifications) {
      try {
        await Notifications.cancelAllScheduledNotificationsAsync();
        await Notifications.dismissAllNotificationsAsync?.();
      } catch {
        // Bỏ qua lỗi khi không có thông báo nào hoặc chạy trong môi trường giới hạn
      }
    }
    emitSyncSnapshot({
      status: "disabled",
      nextFireAt: null,
      scheduledCount: 0,
      usedTodayOverride: false,
      userId: null,
      syncedAt: Date.now(),
    });
  });
}

/**
 * Đồng bộ lịch nhắc ôn cục bộ theo đúng tài khoản đang đăng nhập và đồng hồ thời gian thực của thiết bị.
 * - Tuần tự hóa qua hàng đợi để tránh hủy đè lịch khi nhiều màn hình cùng đồng bộ.
 * - Không hủy nhầm thông báo thử 5 giây đang chờ.
 * - Đặt mốc chính + 4 ngày dự phòng liên tiếp để nếu người dùng quên mở app, các ngày sau vẫn nhắc đúng giờ.
 * - Nếu người dùng chủ động bấm Lưu (`explicitUserSave: true`), lưu override trong ngày hôm nay để vẫn nhắc
 *   đúng giờ hôm nay ngay cả khi hôm đó chưa có thẻ đến hạn (`dueCount === 0`).
 */
export async function syncStudyReminderForUser(params: {
  user: SyncStudyReminderUser | null | undefined;
  dueSummary?: ReminderDueSummaryInput | null;
  now?: Date;
  explicitUserSave?: boolean;
}): Promise<ReminderSyncResult> {
  return enqueueReminderTask(async () => {
    const { user, dueSummary = null, now = new Date(), explicitUserSave = false } = params;
    const Notifications = getNotificationsModule();
    if (!Notifications) {
      const result: ReminderSyncResult = {
        status: "unsupported",
        nextFireAt: null,
        scheduledCount: 0,
        usedTodayOverride: false,
      };
      emitSyncSnapshot({ ...result, userId: user?.id ?? null, syncedAt: Date.now() });
      return result;
    }

    if (!user || !user.reminderEnabled) {
      await wipeTodayOverride();
      await cancelExistingStudyReminderSlots(Notifications);
      const result: ReminderSyncResult = {
        status: "disabled",
        nextFireAt: null,
        scheduledCount: 0,
        usedTodayOverride: false,
      };
      emitSyncSnapshot({ ...result, userId: user?.id ?? null, syncedAt: Date.now() });
      return result;
    }

    const perm = await getReminderPermissionStatus();
    if (perm !== "granted") {
      await cancelExistingStudyReminderSlots(Notifications);
      const result: ReminderSyncResult = {
        status: "permission_denied",
        nextFireAt: null,
        scheduledCount: 0,
        usedTodayOverride: false,
      };
      emitSyncSnapshot({ ...result, userId: user.id, syncedAt: Date.now() });
      return result;
    }

    const todayKey = formatLocalDateKey(now);
    let allowTodayOverride = false;

    if (explicitUserSave) {
      await persistTodayOverride({
        userId: user.id,
        dateKey: todayKey,
        time: user.reminderTime,
      });
      allowTodayOverride = true;
    } else {
      const existingOverride = await readTodayOverride();
      if (
        existingOverride &&
        existingOverride.userId === user.id &&
        existingOverride.dateKey === todayKey &&
        existingOverride.time === user.reminderTime
      ) {
        allowTodayOverride = true;
      } else if (existingOverride) {
        await wipeTodayOverride();
      }
    }

    await configureNotificationsRuntime();
    await cancelExistingStudyReminderSlots(Notifications);

    const plan = computeStudyReminderPlan({
      now,
      time: user.reminderTime,
      dueSummary,
      allowTodayOverride,
      backupDays: DEFAULT_REMINDER_BACKUP_DAYS,
    });

    // Lọc bỏ mốc nào đã được bắn trong phiên hiện tại (ví dụ vừa bắn bằng foreground fallback)
    const activeSlots = plan.filter(
      (slot) => !hasReminderFireKeyDelivered(buildReminderFireKey(user.id, slot.fireAt)),
    );

    const slotsToSchedule = activeSlots.length > 0 ? activeSlots : plan;
    const firstName = user.fullName?.trim().split(/\s+/).slice(-1)[0] ?? null;

    let scheduledCount = 0;
    let firstScheduledDate: Date | null = null;
    let firstUsedOverride = false;
    let lastErrorMessage: string | undefined;

    for (const slot of slotsToSchedule) {
      const fireKey = buildReminderFireKey(user.id, slot.fireAt);
      const content = buildReminderContent({
        dueCount: dueSummary?.dueCount,
        totalCards: dueSummary?.totalCards,
        firstName,
        isExplicitTodayOverride: slot.isExplicitTodayOverride,
        isBackupDay: slot.isBackupDay,
      });

      try {
        await Notifications.scheduleNotificationAsync({
          identifier: `${STUDY_REMINDER_SLOT_PREFIX}${slot.slotIndex}`,
          content: {
            title: content.title,
            body: content.body,
            sound: "default",
            data: {
              route: "/review/session",
              userId: user.id,
              fireKey,
              slotIndex: slot.slotIndex,
              scheduledAtMs: slot.fireAt.getTime(),
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: slot.fireAt,
            ...(Platform.OS === "android" ? { channelId: STUDY_REMINDER_CHANNEL_ID } : {}),
          },
        });

        if (!firstScheduledDate) {
          firstScheduledDate = slot.fireAt;
          firstUsedOverride = slot.isExplicitTodayOverride;
        }
        scheduledCount += 1;
      } catch (err) {
        lastErrorMessage =
          err instanceof Error ? err.message : "Hệ điều hành không chấp nhận yêu cầu đặt lịch.";
      }
    }

    if (scheduledCount === 0) {
      const result: ReminderSyncResult = {
        status: "error",
        nextFireAt: null,
        scheduledCount: 0,
        usedTodayOverride: false,
        errorMessage: lastErrorMessage ?? "Không thể đặt lịch thông báo trên thiết bị.",
      };
      emitSyncSnapshot({ ...result, userId: user.id, syncedAt: Date.now() });
      return result;
    }

    const result: ReminderSyncResult = {
      status: "scheduled",
      nextFireAt: firstScheduledDate,
      scheduledCount,
      usedTodayOverride: firstUsedOverride,
    };
    emitSyncSnapshot({ ...result, userId: user.id, syncedAt: Date.now() });
    return result;
  });
}

/**
 * Đọc trực tiếp danh sách lịch nhắc ôn đang chờ trong hệ điều hành để kiểm chứng tức thì trên UI.
 */
export async function inspectScheduledStudyReminders(
  userId?: string | null,
  now: Date = new Date(),
): Promise<ScheduledReminderInspection> {
  const Notifications = getNotificationsModule();
  if (!Notifications || typeof Notifications.getAllScheduledNotificationsAsync !== "function") {
    return {
      supported: false,
      count: 0,
      nextFireAt: null,
      fireDates: [],
    };
  }

  try {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    const nowMs = now.getTime();
    const matchedDates: Date[] = [];

    for (const req of all) {
      if (isTestNotificationRequest(req)) continue;
      const data = req.content?.data as ReminderNotificationPayload | undefined;
      if (userId && data?.userId && data.userId !== userId) continue;

      const fireDate = extractScheduledFireDate(req);
      if (fireDate && fireDate.getTime() > nowMs - 60_000) {
        matchedDates.push(fireDate);
      }
    }

    matchedDates.sort((a, b) => a.getTime() - b.getTime());

    return {
      supported: true,
      count: matchedDates.length,
      nextFireAt: matchedDates[0] ?? null,
      fireDates: matchedDates,
    };
  } catch {
    return {
      supported: true,
      count: 0,
      nextFireAt: null,
      fireDates: [],
    };
  }
}

/**
 * Lớp dự phòng bắn thông báo đúng giây `:00` khi người dùng đang mở ứng dụng (foreground),
 * khắc phục độ trễ vài phút của Android inexact alarm (`setAndAllowWhileIdle`) trên Android 12+.
 * Tự động hủy slot-0 tương ứng và đánh dấu dedupe key để không bao giờ bắn trùng 2 lần.
 */
export async function deliverForegroundStudyReminderIfDue(params: {
  user: SyncStudyReminderUser;
  targetDate: Date;
  dueSummary?: ReminderDueSummaryInput | null;
  isExplicitTodayOverride?: boolean;
}): Promise<boolean> {
  return enqueueReminderTask(async () => {
    const { user, targetDate, dueSummary = null, isExplicitTodayOverride = false } = params;
    const Notifications = getNotificationsModule();
    if (!Notifications || !user.reminderEnabled) return false;

    const fireKey = buildReminderFireKey(user.id, targetDate);
    if (hasReminderFireKeyDelivered(fireKey)) {
      return false;
    }

    const perm = await getReminderPermissionStatus();
    if (perm !== "granted") return false;

    await configureNotificationsRuntime();
    markReminderFireKeyDelivered(fireKey);

    // Hủy slot chính trên OS trước khi bắn để tránh inexact alarm bắn trùng vài phút sau
    if (typeof Notifications.cancelScheduledNotificationAsync === "function") {
      await Notifications.cancelScheduledNotificationAsync(`${STUDY_REMINDER_SLOT_PREFIX}0`).catch(
        () => undefined,
      );
    }

    const firstName = user.fullName?.trim().split(/\s+/).slice(-1)[0] ?? null;
    const content = buildReminderContent({
      dueCount: dueSummary?.dueCount,
      totalCards: dueSummary?.totalCards,
      firstName,
      isExplicitTodayOverride,
    });

    await Notifications.scheduleNotificationAsync({
      identifier: `${STUDY_REMINDER_FOREGROUND_PREFIX}${Date.now()}`,
      content: {
        title: content.title,
        body: content.body,
        sound: "default",
        data: {
          route: "/review/session",
          userId: user.id,
          fireKey,
          deliveredByForegroundFallback: true,
        },
      },
      trigger:
        Platform.OS === "android" ? { channelId: STUDY_REMINDER_CHANNEL_ID } : null,
    });

    return true;
  });
}

/**
 * Đăng ký listener theo dõi các thông báo nhắc ôn do hệ điều hành bắn khi app đang mở,
 * giúp đồng bộ dedupe key để foreground fallback không bắn trùng.
 */
export function subscribeForegroundReminderDeliveries(
  onDelivered?: (fireKey: string) => void,
): () => void {
  const Notifications = getNotificationsModule();
  if (!Notifications || typeof Notifications.addNotificationReceivedListener !== "function") {
    return () => undefined;
  }

  const sub = Notifications.addNotificationReceivedListener((notification) => {
    const data = notification.request?.content?.data as ReminderNotificationPayload | undefined;
    if (typeof data?.fireKey === "string" && data.fireKey) {
      markReminderFireKeyDelivered(data.fireKey);
      onDelivered?.(data.fireKey);
    }
  });

  return () => {
    sub.remove();
  };
}

/**
 * Gửi 1 thông báo thử sau `delaySeconds` (mặc định 5 giây) để kiểm chứng âm thanh, popup và deep-link trên thiết bị thật.
 * Sử dụng identifier riêng biệt nên không bị hủy khi đồng bộ lịch nhắc thật.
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
  if (typeof Notifications.cancelScheduledNotificationAsync === "function") {
    await Notifications.cancelScheduledNotificationAsync(STUDY_REMINDER_TEST_ID).catch(
      () => undefined,
    );
  }

  await Notifications.scheduleNotificationAsync({
    identifier: STUDY_REMINDER_TEST_ID,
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
