import { useLocalSearchParams } from "expo-router";
import type { ReviewScope } from "@/features/reviews/api/reviews.api";
import { ReviewSessionPage } from "@/features/reviews/pages/ReviewSession/ReviewSessionPage";

export default function ReviewSessionRoute() {
  const { scope, subjectId } = useLocalSearchParams<{
    scope?: string;
    subjectId?: string;
  }>();

  const resolvedScope: ReviewScope = scope === "early" ? "early" : "due";

  return (
    <ReviewSessionPage
      scope={resolvedScope}
      subjectId={typeof subjectId === "string" && subjectId.length > 0 ? subjectId : undefined}
    />
  );
}
