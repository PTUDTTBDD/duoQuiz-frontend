export const DEFAULT_REMINDER_HOUR = 20;
export const DEFAULT_REMINDER_MINUTE = 0;
export const MIN_REMINDER_LEAD_MS = 2_000;
export const DEFAULT_REMINDER_BACKUP_DAYS = 4;

export interface ReminderDueSummaryInput {
  totalCards: number;
  dueCount: number;
  nextDueAt?: string | null;
}

export interface ReminderNotificationPayload {
  route?: string;
  userId?: string;
  isTest?: boolean;
  fireKey?: string;
  slotIndex?: number;
  scheduledAtMs?: number;
  deliveredByForegroundFallback?: boolean;
}

export interface PlannedReminderSlot {
  slotIndex: number;
  fireAt: Date;
  isBackupDay: boolean;
  isExplicitTodayOverride: boolean;
}

export function parseReminderTime(time: string): { hour: number; minute: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  if (!match) {
    return { hour: DEFAULT_REMINDER_HOUR, minute: DEFAULT_REMINDER_MINUTE };
  }
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

export function formatReminderTime(hour: number, minute: number): string {
  const safeHour = ((Math.trunc(hour) % 24) + 24) % 24;
  const safeMinute = ((Math.trunc(minute) % 60) + 60) % 60;
  return `${String(safeHour).padStart(2, "0")}:${String(safeMinute).padStart(2, "0")}`;
}

export function formatDeviceClock(now: Date): string {
  return formatReminderTime(now.getHours(), now.getMinutes());
}

export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildReminderFireKey(userId: string, targetDate: Date): string {
  return `${userId}:${formatLocalDateKey(targetDate)}:${formatReminderTime(
    targetDate.getHours(),
    targetDate.getMinutes(),
  )}`;
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildLocalDateAtTime(baseDate: Date, dayOffset: number, hour: number, minute: number): Date {
  return new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + dayOffset,
    hour,
    minute,
    0,
    0,
  );
}

/**
 * Tính chính xác mốc thời gian thực (theo giờ địa phương của thiết bị) cho thông báo nhắc ôn kế tiếp:
 * - Khi `allowTodayOverride` là `true` (người dùng vừa chủ động chọn và lưu giờ nhắc):
 *   ưu tiên đặt vào `HH:MM` hôm nay nếu còn cách hiện tại > 2 giây (kể cả khi hôm nay chưa có thẻ đến hạn).
 * - Khi đang có câu đến hạn (`dueCount > 0`) hoặc chưa có thẻ nào (`totalCards === 0`):
 *   đặt vào `HH:MM` hôm nay nếu còn cách hiện tại > 2 giây, ngược lại đặt sang `HH:MM` ngày mai.
 * - Khi hôm nay đã ôn xong hết (`dueCount === 0` và `totalCards > 0`) và không có override:
 *   dời sang ngày có thẻ đến hạn kế tiếp (`nextDueAt`) lúc `HH:MM` (tối thiểu là ngày mai lúc `HH:MM`)
 *   để tránh làm phiền trong ngày đã hoàn thành.
 */
export function computeNextReminderDate(params: {
  now: Date;
  time: string;
  dueSummary?: ReminderDueSummaryInput | null;
  allowTodayOverride?: boolean;
}): Date {
  const { now, time, dueSummary, allowTodayOverride = false } = params;
  const { hour, minute } = parseReminderTime(time);

  const todayTarget = buildLocalDateAtTime(now, 0, hour, minute);
  const tomorrowTarget = buildLocalDateAtTime(now, 1, hour, minute);

  const canScheduleToday = todayTarget.getTime() > now.getTime() + MIN_REMINDER_LEAD_MS;
  const dueCount = dueSummary?.dueCount ?? 0;
  const totalCards = dueSummary?.totalCards ?? 0;

  if (allowTodayOverride && canScheduleToday) {
    return todayTarget;
  }

  if (dueCount === 0 && totalCards > 0) {
    if (dueSummary?.nextDueAt) {
      const parsedNextDue = new Date(dueSummary.nextDueAt);
      if (!Number.isNaN(parsedNextDue.getTime())) {
        const candidate = buildLocalDateAtTime(parsedNextDue, 0, hour, minute);
        // Nếu ngày đến hạn tiếp theo rơi vào ngày mai trở đi và sau thời điểm hiện tại, dùng đúng ngày đó
        if (
          !isSameLocalDay(candidate, now) &&
          candidate.getTime() > now.getTime() + MIN_REMINDER_LEAD_MS
        ) {
          return candidate;
        }
      }
    }
    return tomorrowTarget;
  }

  if (canScheduleToday) {
    return todayTarget;
  }
  return tomorrowTarget;
}

/**
 * Lập kế hoạch chuỗi thông báo nhắc ôn (mốc chính + tối đa `backupDays` ngày dự phòng liên tiếp).
 * - Nếu người dùng chưa mở app vào ngày đến hạn, các mốc dự phòng giúp máy vẫn nhắc mỗi ngày 1 lần đúng `HH:MM`.
 * - Nếu mốc chính là lịch hôm nay do người dùng chủ động đặt khi `dueCount === 0`, các mốc dự phòng sẽ bắt đầu
 *   từ đúng ngày có thẻ đến hạn kế tiếp để không làm phiền vào những ngày không có thẻ.
 */
export function computeStudyReminderPlan(params: {
  now: Date;
  time: string;
  dueSummary?: ReminderDueSummaryInput | null;
  allowTodayOverride?: boolean;
  backupDays?: number;
}): PlannedReminderSlot[] {
  const {
    now,
    time,
    dueSummary,
    allowTodayOverride = false,
    backupDays = DEFAULT_REMINDER_BACKUP_DAYS,
  } = params;
  const { hour, minute } = parseReminderTime(time);
  const safeBackupDays = Math.max(0, Math.min(7, Math.trunc(backupDays)));

  const dueCount = dueSummary?.dueCount ?? 0;
  const totalCards = dueSummary?.totalCards ?? 0;

  const primaryDate = computeNextReminderDate({
    now,
    time,
    dueSummary,
    allowTodayOverride,
  });

  const isExplicitTodayOverride = Boolean(
    allowTodayOverride && dueCount === 0 && totalCards > 0 && isSameLocalDay(primaryDate, now),
  );

  const slots: PlannedReminderSlot[] = [
    {
      slotIndex: 0,
      fireAt: primaryDate,
      isBackupDay: false,
      isExplicitTodayOverride,
    },
  ];

  const seenDateKeys = new Set<string>([formatLocalDateKey(primaryDate)]);

  if (safeBackupDays === 0) {
    return slots;
  }

  const backupAnchor = isExplicitTodayOverride
    ? computeNextReminderDate({
        now,
        time,
        dueSummary,
        allowTodayOverride: false,
      })
    : buildLocalDateAtTime(primaryDate, 1, hour, minute);

  let dayOffset = 0;
  while (slots.length < 1 + safeBackupDays && dayOffset < safeBackupDays + 4) {
    const candidate = buildLocalDateAtTime(backupAnchor, dayOffset, hour, minute);
    dayOffset += 1;

    if (candidate.getTime() <= now.getTime() + MIN_REMINDER_LEAD_MS) {
      continue;
    }

    const key = formatLocalDateKey(candidate);
    if (seenDateKeys.has(key)) {
      continue;
    }

    seenDateKeys.add(key);
    slots.push({
      slotIndex: slots.length,
      fireAt: candidate,
      isBackupDay: true,
      isExplicitTodayOverride: false,
    });
  }

  return slots;
}

export function buildReminderContent(params: {
  dueCount?: number;
  totalCards?: number;
  firstName?: string | null;
  isExplicitTodayOverride?: boolean;
  isBackupDay?: boolean;
}): { title: string; body: string } {
  const dueCount = Math.max(0, params.dueCount ?? 0);
  const totalCards = Math.max(0, params.totalCards ?? 0);
  const greeting = params.firstName?.trim() ? `${params.firstName.trim()} ơi, đến` : "Đến";

  if (params.isExplicitTodayOverride) {
    return {
      title: `${greeting} giờ ôn tập DuoQuiz`,
      body: "Bạn đã hẹn nhắc vào giờ này — mở DuoQuiz để ôn sớm các thẻ Leitner hoặc làm nhanh 1 bộ quiz nhé.",
    };
  }

  if (params.isBackupDay) {
    return {
      title: `${greeting} giờ ôn nhanh 5 phút`,
      body: "Mở DuoQuiz để kiểm tra và ôn lại các câu hỏi đến hạn theo lịch Leitner của bạn.",
    };
  }

  if (dueCount > 0) {
    return {
      title: `${greeting} giờ ôn nhanh 5 phút`,
      body: `Bạn có ${dueCount} câu hỏi đến hạn cần ôn lại trên DuoQuiz.`,
    };
  }

  if (totalCards > 0) {
    return {
      title: `${greeting} giờ củng cố kiến thức`,
      body: "Mở DuoQuiz để kiểm tra lại các thẻ ôn tập Leitner của bạn.",
    };
  }

  return {
    title: `${greeting} giờ luyện quiz 5 phút`,
    body: "Làm một bộ quiz ngắn trên DuoQuiz để duy trì thói quen học tập nhé.",
  };
}

export function formatCountdownToReminder(targetDate: Date, now: Date = new Date()): string {
  const hhmm = formatReminderTime(targetDate.getHours(), targetDate.getMinutes());
  const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
  const totalMinutes = Math.max(1, Math.ceil(diffMs / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (isSameLocalDay(targetDate, now)) {
    const remain =
      hours > 0
        ? minutes > 0
          ? `còn ${hours} giờ ${minutes} phút`
          : `còn ${hours} giờ`
        : `còn ${minutes} phút`;
    return `Hôm nay ${hhmm} (${remain})`;
  }

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (isSameLocalDay(targetDate, tomorrow)) {
    return `Ngày mai lúc ${hhmm}`;
  }

  const day = String(targetDate.getDate()).padStart(2, "0");
  const month = String(targetDate.getMonth() + 1).padStart(2, "0");
  return `${day}/${month} lúc ${hhmm}`;
}

export function formatNextDueLabel(
  nextDueAt: string | null | undefined,
  now: Date = new Date(),
): string | null {
  if (!nextDueAt) return null;
  const target = new Date(nextDueAt);
  if (Number.isNaN(target.getTime())) return null;

  if (target.getTime() <= now.getTime()) {
    return "Ngay bây giờ";
  }
  if (isSameLocalDay(target, now)) {
    return `Hôm nay lúc ${formatReminderTime(target.getHours(), target.getMinutes())}`;
  }
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (isSameLocalDay(target, tomorrow)) {
    return `Ngày mai lúc ${formatReminderTime(target.getHours(), target.getMinutes())}`;
  }

  const day = String(target.getDate()).padStart(2, "0");
  const month = String(target.getMonth() + 1).padStart(2, "0");
  return `${day}/${month} lúc ${formatReminderTime(target.getHours(), target.getMinutes())}`;
}

/**
 * Bảo vệ deep-link thông báo: chỉ mở phiên ôn nếu tài khoản đang đăng nhập trùng khớp với userId trong payload.
 */
export function resolveNotificationTargetRoute(params: {
  payload: unknown;
  activeUserId: string | null | undefined;
}): string | null {
  if (!params.activeUserId) return null;
  if (!params.payload || typeof params.payload !== "object") return null;

  const data = params.payload as ReminderNotificationPayload;
  if (typeof data.route !== "string" || !data.route.startsWith("/")) {
    return null;
  }
  if (data.userId && data.userId !== params.activeUserId) {
    return null;
  }
  return data.route;
}
