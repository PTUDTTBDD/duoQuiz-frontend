import { apiRequest } from "@/api/client";
import type {
  QuestionMediaAsset,
  QuestionSource,
  QuestionVerificationDetail,
  QuestionVerificationStatus,
} from "@/features/quizzes/api/quizzes.api";

export type ReviewScope = "due" | "early";

export interface LeitnerBoxesCount {
  box1: number;
  box2: number;
  box3: number;
  box4: number;
}

export interface ReviewDueSummary {
  totalCards: number;
  dueCount: number;
  dueSubjectCount: number;
  upcomingCount: number;
  masteredCount: number;
  nextDueAt: string | null;
  boxes: LeitnerBoxesCount;
}

export interface ReviewDueCard {
  cardId: string;
  questionId: string;
  subjectId: string;
  subjectName: string;
  box: number;
  intervalDays: number;
  wrongCount: number;
  correctStreak: number;
  status: "ACTIVE" | "MASTERED";
  lastReviewedAt: string | null;
  nextReviewAt: string;
  question: {
    id: string;
    questionText: string;
    options: string[];
    difficulty: string;
    verificationStatus?: QuestionVerificationStatus;
    verifiedAt?: string | null;
    mediaAssets: QuestionMediaAsset[];
  };
}

export interface DueReviewsResponse {
  scope: ReviewScope;
  summary: ReviewDueSummary;
  dueCards: ReviewDueCard[];
}

export interface SubmitReviewAnswerResponse {
  reviewEventId: string | null;
  questionId: string;
  selectedIndex: number;
  alreadyReviewed: boolean;
  isEarlyPractice: boolean;
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
  sources: QuestionSource[];
  sourceUnavailableReason: string | null;
  verification?: QuestionVerificationDetail | null;
  previousBox: number;
  newBox: number;
  intervalDays: number;
  status: "ACTIVE" | "MASTERED";
  correctStreak: number;
  wrongCount: number;
  nextReviewAt: string;
}

export function getDueReviews(params?: {
  subjectId?: string;
  limit?: number;
  scope?: ReviewScope;
}): Promise<DueReviewsResponse> {
  const qs = new URLSearchParams();
  if (params?.subjectId) qs.set("subjectId", params.subjectId);
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.scope) qs.set("scope", params.scope);
  const query = qs.toString();
  return apiRequest<DueReviewsResponse>(`/reviews/due${query ? `?${query}` : ""}`);
}

export function submitReviewAnswer(
  questionId: string,
  payload: { selectedIndex: number; practiceEarly?: boolean },
): Promise<SubmitReviewAnswerResponse> {
  return apiRequest<SubmitReviewAnswerResponse>(
    `/reviews/${encodeURIComponent(questionId)}/answer`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}
