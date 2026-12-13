import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteDocument,
  getDocument,
  getDocumentLimits,
  getDocumentPage,
  getDocumentStatus,
  isDocumentInProgress,
  listDocuments,
  processDocument,
} from "../api/documents.api";
import { MAX_PDF_PAGES, MAX_PDF_SIZE_BYTES } from "@/lib/file-validation";

export const DOCUMENT_POLL_INTERVAL_MS = 1500;

export const documentKeys = {
  all: ["documents"] as const,
  limits: ["documents", "limits"] as const,
  bySubject: (subjectId: string) => ["documents", "subject", subjectId] as const,
  detail: (documentId: string) => ["documents", "detail", documentId] as const,
  status: (documentId: string) => ["documents", "status", documentId] as const,
  page: (documentId: string, pageNumber: number) =>
    ["documents", "page", documentId, pageNumber] as const,
};

export function useDocumentLimitsQuery() {
  return useQuery({
    queryKey: documentKeys.limits,
    queryFn: getDocumentLimits,
    staleTime: 5 * 60 * 1000,
    retry: false,
    placeholderData: {
      maxPdfPages: MAX_PDF_PAGES,
      maxPdfSizeBytes: MAX_PDF_SIZE_BYTES,
    },
  });
}

export function useSubjectDocumentsQuery(subjectId: string) {
  return useQuery({
    queryKey: documentKeys.bySubject(subjectId),
    queryFn: async () => {
      const res = await listDocuments(subjectId);
      return res.documents;
    },
    enabled: Boolean(subjectId),
    refetchInterval: (query) => {
      const docs = query.state.data;
      if (docs?.some((doc) => isDocumentInProgress(doc.status))) {
        return 4000;
      }
      return false;
    },
  });
}

export function useDocumentDetailQuery(documentId: string) {
  return useQuery({
    queryKey: documentKeys.detail(documentId),
    queryFn: () => getDocument(documentId),
    enabled: Boolean(documentId),
    staleTime: 8 * 60 * 1000, // Pre-signed WebP URLs có hiệu lực 15 phút
  });
}

export function useDocumentStatusQuery(documentId: string) {
  return useQuery({
    queryKey: documentKeys.status(documentId),
    queryFn: () => getDocumentStatus(documentId),
    enabled: Boolean(documentId),
    refetchInterval: (query) => {
      const status = query.state.data?.document.status;
      if (!status || isDocumentInProgress(status)) {
        return DOCUMENT_POLL_INTERVAL_MS;
      }
      return false;
    },
  });
}

export function useDocumentPageQuery(
  documentId: string,
  pageNumber: number,
  enabled = true
) {
  return useQuery({
    queryKey: documentKeys.page(documentId, pageNumber),
    queryFn: () => getDocumentPage(documentId, pageNumber),
    enabled: Boolean(documentId) && pageNumber > 0 && enabled,
    staleTime: 10 * 60 * 1000, // Signed WebP URL có hiệu lực 15 phút
  });
}

export type RetryProcessInput = string | { documentId: string; force?: boolean };

export function useRetryProcessDocumentMutation(subjectId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RetryProcessInput) =>
      typeof input === "string"
        ? processDocument(input)
        : processDocument(input.documentId, { force: input.force }),
    onSuccess: (_data, input) => {
      const documentId = typeof input === "string" ? input : input.documentId;
      void queryClient.invalidateQueries({ queryKey: documentKeys.status(documentId) });
      void queryClient.invalidateQueries({ queryKey: documentKeys.detail(documentId) });
      if (subjectId) {
        void queryClient.invalidateQueries({ queryKey: documentKeys.bySubject(subjectId) });
      } else {
        void queryClient.invalidateQueries({ queryKey: documentKeys.all });
      }
    },
  });
}

export function useDeleteDocumentMutation(subjectId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (documentId: string) => deleteDocument(documentId),
    onSuccess: (_data, documentId) => {
      queryClient.removeQueries({ queryKey: documentKeys.detail(documentId) });
      queryClient.removeQueries({ queryKey: documentKeys.status(documentId) });
      if (subjectId) {
        void queryClient.invalidateQueries({ queryKey: documentKeys.bySubject(subjectId) });
      } else {
        void queryClient.invalidateQueries({ queryKey: documentKeys.all });
      }
    },
  });
}

