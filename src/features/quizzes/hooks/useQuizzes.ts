import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reviewKeys } from "@/features/reviews/hooks/useReviews";
import {
  completeAttempt,
  createAttempt,
  generateQuiz,
  getAttempt,
  getQuiz,
  listQuizzes,
  submitAttemptAnswer,
  type AttemptMode,
  type GenerateQuizPayload,
} from "../api/quizzes.api";

export const QUIZ_POLL_INTERVAL_MS = 2000;

export const quizKeys = {
  all: ["quizzes"] as const,
  bySubject: (subjectId?: string) => ["quizzes", "subject", subjectId ?? "all"] as const,
  detail: (quizId: string) => ["quizzes", "detail", quizId] as const,
  attempt: (attemptId: string) => ["attempts", attemptId] as const,
};

export function useQuizzesListQuery(subjectId?: string) {
  return useQuery({
    queryKey: quizKeys.bySubject(subjectId),
    queryFn: async () => {
      const res = await listQuizzes(subjectId);
      return res.quizzes;
    },
    refetchInterval: (query) => {
      const items = query.state.data;
      if (items?.some((q) => q.status === "GENERATING")) {
        return 4000;
      }
      return false;
    },
  });
}

export function useQuizDetailQuery(quizId: string) {
  return useQuery({
    queryKey: quizKeys.detail(quizId),
    queryFn: () => getQuiz(quizId),
    enabled: Boolean(quizId),
    refetchInterval: (query) => {
      const status = query.state.data?.quiz.status;
      if (!status || status === "GENERATING") {
        return QUIZ_POLL_INTERVAL_MS;
      }
      return false;
    },
  });
}

export function useGenerateQuizMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateQuizPayload) => generateQuiz(payload),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: quizKeys.bySubject(data.quiz.subjectId) });
      void queryClient.invalidateQueries({ queryKey: quizKeys.bySubject(undefined) });
    },
  });
}

export function useCreateAttemptMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ quizId, mode }: { quizId: string; mode: AttemptMode }) =>
      createAttempt(quizId, mode),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: quizKeys.all });
    },
  });
}

export function useAttemptQuery(attemptId: string | undefined) {
  return useQuery({
    queryKey: quizKeys.attempt(attemptId ?? ""),
    queryFn: () => getAttempt(attemptId!),
    enabled: Boolean(attemptId),
    staleTime: 60_000,
  });
}

export function useSubmitAnswerMutation(attemptId: string) {
  return useMutation({
    mutationFn: (payload: { questionId: string; selectedIndex: number }) =>
      submitAttemptAnswer(attemptId, payload),
  });
}

export function useCompleteAttemptMutation(attemptId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => completeAttempt(attemptId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: quizKeys.attempt(attemptId) });
      void queryClient.invalidateQueries({ queryKey: quizKeys.all });
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
    },
  });
}

