import { apiRequest } from "@/api/client";
import type { components } from "@/api/generated/schema";

export type Subject = components["schemas"]["Subject"];
export type SubjectsResponse = components["schemas"]["SubjectsResponse"];
export type SubjectResponse = components["schemas"]["SubjectResponse"];

export interface CreateSubjectPayload {
  name: string;
  description?: string | null;
  color?: string | null;
}

export interface UpdateSubjectPayload {
  name?: string;
  description?: string | null;
  color?: string | null;
}

export function listSubjects(): Promise<SubjectsResponse> {
  return apiRequest<SubjectsResponse>("/subjects");
}

export function getSubjectById(subjectId: string): Promise<SubjectResponse> {
  return apiRequest<SubjectResponse>(`/subjects/${subjectId}`);
}

export function createSubject(payload: CreateSubjectPayload): Promise<SubjectResponse> {
  return apiRequest<SubjectResponse>("/subjects", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSubject(
  subjectId: string,
  payload: UpdateSubjectPayload
): Promise<SubjectResponse> {
  return apiRequest<SubjectResponse>(`/subjects/${subjectId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteSubject(subjectId: string): Promise<void> {
  return apiRequest<void>(`/subjects/${subjectId}`, {
    method: "DELETE",
  });
}

