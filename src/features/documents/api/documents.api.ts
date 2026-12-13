import { apiRequest } from "@/api/client";
import type { components } from "@/api/generated/schema";

export type DocumentItem = components["schemas"]["Document"];
export type DocumentStatus = DocumentItem["status"];
export type SkippedPageItem = DocumentItem["skippedPages"][number];

export interface CreateDocumentPayload {
  subjectId: string;
  originalFilename: string;
  mimeType: "application/pdf";
  sizeBytes: number;
}

export interface CreateDocumentResponse {
  document: DocumentItem;
  uploadUrl: string;
  uploadMethod: string;
  uploadHeaders: Record<string, string>;
  uploadExpiresInSeconds: number;
}

export interface ListDocumentsResponse {
  documents: DocumentItem[];
}

export interface DocumentPageSummary {
  pageNumber: number;
  width?: number;
  height?: number;
  isSkipped: boolean;
  skipReason: string | null;
  imageUrl?: string;
  imageExpiresInSeconds?: number;
}

export interface DocumentDetailResponse {
  document: DocumentItem;
  pages: DocumentPageSummary[];
}

export interface ProcessDocumentResponse {
  document: DocumentItem;
  queued: boolean;
}

export interface DocumentStatusResponse {
  document: DocumentItem;
  progress: number;
  stage?: string;
  stageLabel?: string;
  processedPages?: number;
  totalPages?: number;
}

export interface DocumentPageImage {
  pageNumber: number;
  width: number;
  height: number;
  isSkipped: boolean;
  skipReason: string | null;
  previousPageNumber: number | null;
  nextPageNumber: number | null;
  imageUrl: string;
  imageExpiresInSeconds: number;
}

export interface DocumentPageResponse {
  page: DocumentPageImage;
}

export type DocumentLimits = components["schemas"]["DocumentLimits"];

export function isDocumentInProgress(status: DocumentStatus): boolean {
  return status === "QUEUED" || status === "PARSING";
}

export function isDocumentDraftUpload(status: DocumentStatus): boolean {
  return status === "UPLOADED";
}

export function createDocument(payload: CreateDocumentPayload): Promise<CreateDocumentResponse> {
  return apiRequest<CreateDocumentResponse>("/documents", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listDocuments(subjectId?: string): Promise<ListDocumentsResponse> {
  const query = subjectId ? `?subjectId=${encodeURIComponent(subjectId)}` : "";
  return apiRequest<ListDocumentsResponse>(`/documents${query}`);
}

export function getDocument(documentId: string): Promise<DocumentDetailResponse> {
  return apiRequest<DocumentDetailResponse>(`/documents/${encodeURIComponent(documentId)}`);
}

export function processDocument(
  documentId: string,
  options?: { force?: boolean }
): Promise<ProcessDocumentResponse> {
  const query = options?.force ? "?force=true" : "";
  return apiRequest<ProcessDocumentResponse>(
    `/documents/${encodeURIComponent(documentId)}/process${query}`,
    {
      method: "POST",
    }
  );
}

export function getDocumentStatus(documentId: string): Promise<DocumentStatusResponse> {
  return apiRequest<DocumentStatusResponse>(
    `/documents/${encodeURIComponent(documentId)}/status`
  );
}

export function getDocumentPage(
  documentId: string,
  pageNumber: number
): Promise<DocumentPageResponse> {
  return apiRequest<DocumentPageResponse>(
    `/documents/${encodeURIComponent(documentId)}/pages/${pageNumber}`
  );
}

export function deleteDocument(documentId: string): Promise<void> {
  return apiRequest<void>(`/documents/${encodeURIComponent(documentId)}`, {
    method: "DELETE",
  });
}

export function getDocumentLimits(): Promise<DocumentLimits> {
  return apiRequest<DocumentLimits>("/documents/limits");
}

