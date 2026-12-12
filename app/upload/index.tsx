import { useLocalSearchParams } from "expo-router";
import { UploadPage } from "@/features/documents/pages/Upload/UploadPage";

export default function UploadRoute() {
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  return <UploadPage initialSubjectId={subjectId} />;
}
