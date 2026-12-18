import { apiRequest } from "@/api/client";

export type FlagReasonCode =
  | "WRONG_ANSWER"
  | "WRONG_SOURCE"
  | "UNCLEAR"
  | "OFF_TOPIC"
  | "OTHER";

export interface FlagQuestionPayload {
  reasonCode: FlagReasonCode;
  note?: string;
}

export interface FlagQuestionResponse {
  flag: {
    id: string;
    questionId: string;
    reasonCode: FlagReasonCode;
    note: string | null;
    verificationStatus?: "PENDING" | "VERIFYING" | "ACCEPTED_FIXED" | "REJECTED_VALID" | "FAILED";
    createdAt: string;
  };
  questionStatus: "ACTIVE" | "UNDER_REVIEW" | "HIDDEN";
  remainingVerifications?: number;
}

export function flagQuestion(
  questionId: string,
  payload: FlagQuestionPayload
): Promise<FlagQuestionResponse> {
  return apiRequest<FlagQuestionResponse>(
    `/questions/${encodeURIComponent(questionId)}/flags`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

