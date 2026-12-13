import { useLocalSearchParams } from "expo-router";
import type { AttemptMode } from "@/features/quizzes/api/quizzes.api";
import { QuizDetailPage } from "@/features/quizzes/pages/QuizDetail/QuizDetailPage";

export default function QuizDetailRoute() {
  const { quizId, mode, timerMinutes, cacheHit } = useLocalSearchParams<{
    quizId?: string;
    mode?: string;
    timerMinutes?: string;
    cacheHit?: string;
  }>();
  const initialMode: AttemptMode =
    mode === "REVIEW_AFTER_SUBMIT" ? "REVIEW_AFTER_SUBMIT" : "IMMEDIATE";
  const parsedTimer = timerMinutes ? Number.parseInt(timerMinutes, 10) : 0;

  return (
    <QuizDetailPage
      quizId={quizId ?? ""}
      initialMode={initialMode}
      initialTimerMinutes={Number.isFinite(parsedTimer) && parsedTimer >= 5 ? parsedTimer : 0}
      initialCacheHit={cacheHit === "1"}
    />
  );
}
