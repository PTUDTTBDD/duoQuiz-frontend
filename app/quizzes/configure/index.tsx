import { useLocalSearchParams } from "expo-router";
import { ConfigureQuizPage } from "@/features/quizzes/pages/ConfigureQuiz/ConfigureQuizPage";

export default function ConfigureQuizRoute() {
  const { subjectId, documentId } = useLocalSearchParams<{
    subjectId?: string;
    documentId?: string;
  }>();
  return (
    <ConfigureQuizPage
      initialSubjectId={typeof subjectId === "string" ? subjectId : undefined}
      initialDocumentId={typeof documentId === "string" ? documentId : undefined}
    />
  );
}
