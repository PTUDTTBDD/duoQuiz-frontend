import { apiRequest } from "@/api/client";
import type { components } from "@/api/generated/schema";

export type QuizSummary = components["schemas"]["QuizSummary"];
export type QuizAttemptStats = components["schemas"]["QuizAttemptStats"];
export type QuizAttemptHistoryItem = components["schemas"]["QuizAttemptHistoryItem"];
export type AttemptResultStats = components["schemas"]["AttemptResultStats"];
export type QuizQuestionPublic = components["schemas"]["QuizQuestionPublic"];
export type QuestionMediaAsset = components["schemas"]["QuestionMediaAsset"];
export type QuestionSource = components["schemas"]["QuestionSource"];
export type QuestionVerificationStatus = components["schemas"]["QuestionVerificationStatus"];
export type QuestionVerificationDetail = components["schemas"]["QuestionVerificationDetail"];
export type VerificationBatchSummary = components["schemas"]["VerificationBatchSummary"];
export type AttemptSummary = components["schemas"]["AttemptSummary"];
export type AttemptReviewItem = components["schemas"]["AttemptReviewItem"];
export type AttemptMode = AttemptSummary["mode"];
export type QuizDifficulty = "easy" | "medium" | "hard" | "mixed";

export interface QuizSkippedDocSummary {
  documentId: string;
  documentName: string;
  pageCount: number;
  skippedPages: Array<{ page_number: number; reason: string }>;
}

export interface GenerateQuizPayload {
  subjectId: string;
  documentIds: string[];
  questionCount: number;
  difficulty: QuizDifficulty;
  title?: string;
  customPrompt?: string;
}

export interface GenerateQuizResponse {
  quiz: QuizSummary;
  cacheHit: boolean;
}

export interface ListQuizzesResponse {
  quizzes: QuizSummary[];
}

export interface QuizDetailResponse {
  quiz: QuizSummary & {
    pendingFlagCount?: number;
    skippedPagesSummary?: QuizSkippedDocSummary[];
    error: { code: string; message: string } | null;
  };
  questions: QuizQuestionPublic[];
  attempts?: QuizAttemptHistoryItem[];
}

export interface CreateAttemptResponse {
  attempt: AttemptSummary;
  verificationSummary?: VerificationBatchSummary;
  questions: QuizQuestionPublic[];
}

export interface SubmitAnswerResponse {
  attemptId: string;
  questionId: string;
  selectedIndex: number;
  alreadyAnswered: boolean;
  recorded: boolean;
  isCorrect?: boolean;
  correctIndex?: number;
  explanation?: string;
  sources?: QuestionSource[];
  sourceUnavailableReason?: string | null;
  verification?: QuestionVerificationDetail | null;
}

export interface CompleteAttemptResponse {
  attempt: AttemptSummary;
  attemptStats?: AttemptResultStats;
  review: AttemptReviewItem[];
}

export interface RecordedAttemptAnswer {
  questionId: string;
  selectedIndex: number;
  isCorrect?: boolean;
  correctIndex?: number;
  explanation?: string;
  sources?: QuestionSource[];
  sourceUnavailableReason?: string | null;
  verification?: QuestionVerificationDetail | null;
}

export interface GetAttemptResponse {
  attempt: AttemptSummary;
  attemptStats?: AttemptResultStats | null;
  questions: QuizQuestionPublic[];
  answers: RecordedAttemptAnswer[];
  review: AttemptReviewItem[] | null;
}

export function generateQuiz(payload: GenerateQuizPayload): Promise<GenerateQuizResponse> {
  return apiRequest<GenerateQuizResponse>("/quizzes/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listQuizzes(subjectId?: string): Promise<ListQuizzesResponse> {
  const query = subjectId ? `?subjectId=${encodeURIComponent(subjectId)}` : "";
  return apiRequest<ListQuizzesResponse>(`/quizzes${query}`);
}

export function getQuiz(quizId: string): Promise<QuizDetailResponse> {
  return apiRequest<QuizDetailResponse>(`/quizzes/${encodeURIComponent(quizId)}`);
}

export function createAttempt(quizId: string, mode: AttemptMode): Promise<CreateAttemptResponse> {
  // Extended timeout to accommodate lazy AI fact-checking when pending flags exist on this quiz
  return apiRequest<CreateAttemptResponse>(`/quizzes/${encodeURIComponent(quizId)}/attempts`, {
    method: "POST",
    body: JSON.stringify({ mode }),
    timeoutMs: 90_000,
  });
}

export function getAttempt(attemptId: string): Promise<GetAttemptResponse> {
  return apiRequest<GetAttemptResponse>(`/attempts/${encodeURIComponent(attemptId)}`);
}

export function submitAttemptAnswer(
  attemptId: string,
  payload: { questionId: string; selectedIndex: number }
): Promise<SubmitAnswerResponse> {
  return apiRequest<SubmitAnswerResponse>(`/attempts/${encodeURIComponent(attemptId)}/answers`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function completeAttempt(attemptId: string): Promise<CompleteAttemptResponse> {
  return apiRequest<CompleteAttemptResponse>(`/attempts/${encodeURIComponent(attemptId)}/complete`, {
    method: "POST",
  });
}

export function recordSourceOpened(payload: {
  questionId: string;
  documentId: string;
  pageNumber: number;
  attemptId?: string;
  reviewEventId?: string;
  hadBbox?: boolean;
}): Promise<unknown> {
  return apiRequest("/telemetry/source-opened", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

