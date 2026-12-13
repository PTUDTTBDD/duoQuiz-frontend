import { useLocalSearchParams } from "expo-router";
import { QuizResultPage } from "@/features/quizzes/pages/QuizResult/QuizResultPage";

export default function QuizResultRoute() {
  const { quizId, attemptId } = useLocalSearchParams<{
    quizId?: string;
    attemptId?: string;
  }>();
  return (
    <QuizResultPage
      quizId={quizId ?? ""}
      attemptId={typeof attemptId === "string" ? attemptId : ""}
    />
  );
}
