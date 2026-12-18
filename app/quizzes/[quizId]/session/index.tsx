import { useLocalSearchParams } from "expo-router";
import { QuizSessionPage } from "@/features/quizzes/pages/QuizSession/QuizSessionPage";

export default function QuizSessionRoute() {
  const {
    quizId,
    attemptId,
    timerMinutes,
    verifiedProcessed,
    verifiedRevised,
    verifiedConfirmed,
  } = useLocalSearchParams<{
    quizId?: string;
    attemptId?: string;
    timerMinutes?: string;
    verifiedProcessed?: string;
    verifiedRevised?: string;
    verifiedConfirmed?: string;
  }>();
  const parsedTimer = timerMinutes ? Number.parseInt(timerMinutes, 10) : 0;
  const parsedProcessed = verifiedProcessed ? Number.parseInt(verifiedProcessed, 10) : 0;
  const parsedRevised = verifiedRevised ? Number.parseInt(verifiedRevised, 10) : 0;
  const parsedConfirmed = verifiedConfirmed ? Number.parseInt(verifiedConfirmed, 10) : 0;

  return (
    <QuizSessionPage
      quizId={quizId ?? ""}
      attemptId={typeof attemptId === "string" ? attemptId : ""}
      timerMinutes={Number.isFinite(parsedTimer) && parsedTimer >= 5 ? parsedTimer : 0}
      initialVerificationSummary={
        Number.isFinite(parsedProcessed) && parsedProcessed > 0
          ? {
              processedCount: parsedProcessed,
              revisedCount: Number.isFinite(parsedRevised) ? parsedRevised : 0,
              confirmedCount: Number.isFinite(parsedConfirmed) ? parsedConfirmed : 0,
              failedCount: 0,
            }
          : undefined
      }
    />
  );
}
