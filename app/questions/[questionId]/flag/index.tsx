import { useLocalSearchParams } from "expo-router";
import { FlagQuestionPage } from "@/features/flags/pages/FlagQuestion/FlagQuestionPage";

export default function FlagQuestionRoute() {
  const { questionId, questionPreview } = useLocalSearchParams<{
    questionId: string;
    questionPreview?: string;
  }>();
  return (
    <FlagQuestionPage
      questionId={questionId ?? ""}
      questionPreview={typeof questionPreview === "string" ? questionPreview : undefined}
    />
  );
}
