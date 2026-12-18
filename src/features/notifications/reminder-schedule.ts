export const DEFAULT_REMINDER_HOUR = 20;
export const DEFAULT_REMINDER_MINUTE = 0;

export interface ReminderDueSummaryInput {
  totalCards: number;
  dueCount: number;
  nextDueAt?: string | null;
}

export interface ReminderNotificationPayload {
  route?: string;
  userId?: string;
  isTest?: boolean;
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

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Tính chính xác mốc thời gian thực (theo giờ địa phương của thiết bị) cho thông báo nhắc ôn kế tiếp:
 * - Nếu đang có câu đến hạn (`dueCount > 0`) hoặc chưa có thẻ nào (`totalCards === 0`):
 *   đặt vào `HH:MM` hôm nay nếu còn cách hiện tại > 15 giây, ngược lại đặt sang `HH:MM` ngày mai.
 * - Nếu hôm nay đã ôn xong hết (`dueCount === 0` và `totalCards > 0`):
 *   dời sang ngày có thẻ đến hạn kế tiếp (`nextDueAt`) lúc `HH:MM` (tối thiểu là ngày mai lúc `HH:MM`)
 *   để tránh làm phiền trong ngày đã hoàn thành.
 */
export function computeNextReminderDate(params: {
  now: Date;
  time: string;
  dueSummary?: ReminderDueSummaryInput | null;
}): Date {
  const { now, time, dueSummary } = params;
  const { hour, minute } = parseReminderTime(time);

  const todayTarget = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0,
    0,
  );
  const tomorrowTarget = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    hour,
    minute,
    0,
    0,
  );

  const minLeadMs = 15_000;
  const dueCount = dueSummary?.dueCount ?? 0;
  const totalCards = dueSummary?.totalCards ?? 0;

  if (dueCount === 0 && totalCards > 0) {
    if (dueSummary?.nextDueAt) {
      const parsedNextDue = new Date(dueSummary.nextDueAt);
      if (!Number.isNaN(parsedNextDue.getTime())) {
        const candidate = new Date(
          parsedNextDue.getFullYear(),
          parsedNextDue.getMonth(),
          parsedNextDue.getDate(),
          hour,
          minute,
          0,
          0,
        );
        // Nếu ngày đến hạn tiếp theo rơi vào ngày mai trở đi và sau thời điểm hiện tại, dùng đúng ngày đó
        if (!isSameLocalDay(candidate, now) && candidate.getTime() > now.getTime() + minLeadMs) {
          return candidate;
        }
      }
    }
    return tomorrowTarget;
  }

  if (todayTarget.getTime() > now.getTime() + minLeadMs) {
    return todayTarget;
  }
  return tomorrowTarget;
}

export function buildReminderContent(params: {
  dueCount?: number;
  totalCards?: number;
  firstName?: string | null;
}): { title: string; body: string } {
  const dueCount = Math.max(0, params.dueCount ?? 0);
  const totalCards = Math.max(0, params.totalCards ?? 0);
  const greeting = params.firstName?.trim() ? `${params.firstName.trim()} ơi, đến` : "Đến";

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

export function formatNextDueLabel(nextDueAt: string | null | undefined, now: Date = new Date()): string | null {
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

