import type { AttemptMode, QuizAttemptStats } from "../api/quizzes.api";

export function formatQuizAchievementSummary(stats?: QuizAttemptStats): string {
  if (!stats || stats.completedCount === 0) {
    return stats?.inProgressAttemptId ? "Có lượt làm dở" : "Chưa làm bài";
  }
  const bestScore = stats.bestScore ?? 0;
  const bestTotal = stats.bestTotalQuestions ?? 0;
  const bestPercent = stats.bestPercent ?? 0;
  return `Điểm cao nhất: ${bestScore}/${bestTotal} (${bestPercent}%) · ${stats.completedCount} lượt làm`;
}

export function formatAttemptModeLabel(mode: AttemptMode): string {
  return mode === "IMMEDIATE" ? "Xem đáp án ngay" : "Thi thử · Review cuối bài";
}

export function formatAttemptDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} · ${hours}:${minutes}`;
}

