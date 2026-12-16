import { useLocalSearchParams } from "expo-router";
import { DocumentViewerPage } from "@/features/documents/pages/DocumentViewer/DocumentViewerPage";
import { parseBboxParam } from "@/features/documents/utils/viewer-gestures";

export default function DocumentViewerRoute() {
  const { documentId, page, bbox, sourceLabel, attemptId, questionId, questionNumber } =
    useLocalSearchParams<{
      documentId: string;
      page?: string;
      bbox?: string;
      sourceLabel?: string;
      attemptId?: string;
      questionId?: string;
      questionNumber?: string;
    }>();
  const parsedPage = Number(page ?? 1);
  const parsedQuestionNumber = Number(questionNumber);
  const highlightBbox = parseBboxParam(typeof bbox === "string" ? bbox : undefined);

  return (
    <DocumentViewerPage
      documentId={documentId ?? ""}
      initialPage={Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1}
      highlightBbox={highlightBbox}
      sourceLabel={typeof sourceLabel === "string" ? sourceLabel : undefined}
      attemptId={typeof attemptId === "string" ? attemptId : undefined}
      questionId={typeof questionId === "string" ? questionId : undefined}
      questionNumber={
        Number.isFinite(parsedQuestionNumber) && parsedQuestionNumber > 0
          ? parsedQuestionNumber
          : undefined
      }
    />
  );
}
