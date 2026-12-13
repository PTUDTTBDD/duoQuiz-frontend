import { useLocalSearchParams } from "expo-router";
import { DocumentViewerPage } from "@/features/documents/pages/DocumentViewer/DocumentViewerPage";
import { parseBboxParam } from "@/features/documents/utils/viewer-gestures";

export default function DocumentViewerRoute() {
  const { documentId, page, bbox, sourceLabel } = useLocalSearchParams<{
    documentId: string;
    page?: string;
    bbox?: string;
    sourceLabel?: string;
  }>();
  const parsedPage = Number(page ?? 1);
  const highlightBbox = parseBboxParam(typeof bbox === "string" ? bbox : undefined);

  return (
    <DocumentViewerPage
      documentId={documentId ?? ""}
      initialPage={Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1}
      highlightBbox={highlightBbox}
      sourceLabel={typeof sourceLabel === "string" ? sourceLabel : undefined}
    />
  );
}
