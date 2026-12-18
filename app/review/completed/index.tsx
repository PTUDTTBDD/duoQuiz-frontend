import { useLocalSearchParams } from "expo-router";
import { ReviewCompletedPage } from "@/features/reviews/pages/ReviewCompleted/ReviewCompletedPage";

function toCount(raw: string | undefined): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

export default function ReviewCompletedRoute() {
  const { reviewed, correct, promoted, reset, early } = useLocalSearchParams<{
    reviewed?: string;
    correct?: string;
    promoted?: string;
    reset?: string;
    early?: string;
  }>();

  return (
    <ReviewCompletedPage
      reviewedCount={toCount(reviewed)}
      correctCount={toCount(correct)}
      promotedCount={toCount(promoted)}
      resetCount={toCount(reset)}
      isEarlyPractice={early === "1"}
    />
  );
}
