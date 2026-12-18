import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDueReviews,
  submitReviewAnswer,
  type ReviewScope,
} from "../api/reviews.api";

export const reviewKeys = {
  all: ["reviews"] as const,
  due: (params?: { subjectId?: string; limit?: number; scope?: ReviewScope }) =>
    [
      "reviews",
      "due",
      params?.scope ?? "due",
      params?.subjectId ?? "all",
      params?.limit ?? 20,
    ] as const,
};

export function useDueReviewsQuery(
  params?: { subjectId?: string; limit?: number; scope?: ReviewScope },
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: reviewKeys.due(params),
    queryFn: () => getDueReviews(params),
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
  });
}

export function useSubmitReviewAnswerMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      questionId,
      selectedIndex,
      practiceEarly = false,
    }: {
      questionId: string;
      selectedIndex: number;
      practiceEarly?: boolean;
    }) => submitReviewAnswer(questionId, { selectedIndex, practiceEarly }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

