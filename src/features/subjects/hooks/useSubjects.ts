import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject,
  type CreateSubjectPayload,
  type UpdateSubjectPayload,
} from "../api/subjects.api";

export const SUBJECTS_QUERY_KEY = ["subjects"] as const;

export function useSubjectsQuery() {
  return useQuery({
    queryKey: SUBJECTS_QUERY_KEY,
    queryFn: async () => {
      const response = await listSubjects();
      return response.subjects;
    },
  });
}

export function useCreateSubjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSubjectPayload) => createSubject(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SUBJECTS_QUERY_KEY });
    },
  });
}

export function useUpdateSubjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ subjectId, payload }: { subjectId: string; payload: UpdateSubjectPayload }) =>
      updateSubject(subjectId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SUBJECTS_QUERY_KEY });
    },
  });
}

export function useDeleteSubjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (subjectId: string) => deleteSubject(subjectId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: SUBJECTS_QUERY_KEY });
    },
  });
}

