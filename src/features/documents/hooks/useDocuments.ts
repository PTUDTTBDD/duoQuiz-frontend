import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteDocument,
  getDocument,
  getDocumentPage,
  getDocumentStatus,
  isDocumentInProgress,
  listDocuments,
  processDocument,
} from "../api/documents.api";

export const DOCUMENT_POLL_INTERVAL_MS = 2500;

export const documentKeys = {
  all: ["documents"] as const,
  bySubject: (subjectId: string) => ["documents", "subject", subjectId] as const,
  detail: (documentId: string) => ["documents", "detail", documentId] as const,
  status: (documentId: string) => ["documents", "status", documentId] as const,
  page: (documentId: string, pageNumber: number) =>
    ["documents", "page", documentId, pageNumber] as const,
};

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

export function useDocumentPageQuery(documentId: string, pageNumber: number) {
  return useQuery({
    queryKey: documentKeys.page(documentId, pageNumber),
    queryFn: () => getDocumentPage(documentId, pageNumber),
    enabled: Boolean(documentId) && pageNumber > 0,
    staleTime: 10 * 60 * 1000, // Signed WebP URL có hiệu lực 15 phút
  });
}

export function useRetryProcessDocumentMutation(subjectId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (documentId: string) => processDocument(documentId),
    onSuccess: (_data, documentId) => {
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

