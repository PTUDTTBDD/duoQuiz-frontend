import { useLocalSearchParams } from "expo-router";
import { QuizSessionPage } from "@/features/quizzes/pages/QuizSession/QuizSessionPage";

export default function QuizSessionRoute() {
  const { quizId, attemptId, timerMinutes } = useLocalSearchParams<{
    quizId?: string;
    attemptId?: string;
    timerMinutes?: string;
  }>();
  const parsedTimer = timerMinutes ? Number.parseInt(timerMinutes, 10) : 0;

  return (
    <QuizSessionPage
      quizId={quizId ?? ""}
      attemptId={typeof attemptId === "string" ? attemptId : ""}
      timerMinutes={Number.isFinite(parsedTimer) && parsedTimer >= 5 ? parsedTimer : 0}
    />
  );
}
