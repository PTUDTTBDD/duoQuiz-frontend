import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizSwitch } from "@/components/ui/DuoQuizSwitch/DuoQuizSwitch";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Folder,
  MessageSquare,
  Minus,
  Plus,
  Sparkles,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { KeyboardAwareScrollView } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { useSubjectDocumentsQuery } from "@/features/documents/hooks/useDocuments";
import type { AttemptMode, QuizDifficulty } from "@/features/quizzes/api/quizzes.api";
import { useGenerateQuizMutation } from "@/features/quizzes/hooks/useQuizzes";
import { previewChatPromptIntent } from "@/features/quizzes/utils/prompt-parser";
import { useSubjectsQuery } from "@/features/subjects/hooks/useSubjects";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import {
  DEFAULT_QUIZ_QUESTION_COUNT,
  MAX_QUIZ_QUESTION_COUNT,
  MIN_QUIZ_QUESTION_COUNT,
  clampQuizQuestionCount,
} from "@/lib/file-validation";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./ConfigureQuizPage.styles";

interface ConfigureQuizPageProps {
  initialSubjectId?: string;
  initialDocumentId?: string;
}

interface ChatFeedbackMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestions?: string[];
}

const QUESTION_PRESETS = [5, 10, 15, 20, 25] as const;
const TIMER_PRESETS = [15, 30, 45, 60] as const;
const DIFFICULTY_OPTIONS: Array<{ value: QuizDifficulty; label: string }> = [
  { value: "mixed", label: "Hỗn hợp" },
  { value: "easy", label: "Dễ" },
  { value: "medium", label: "Trung bình" },
  { value: "hard", label: "Khó" },
];
const QUICK_PROMPT_CHIPS = [
  "Tập trung khái niệm trọng tâm trong bài giảng",
  "Tạo câu hỏi bằng ngôn ngữ gốc của tài liệu (Tiếng Anh)",
  "Nhiều câu hỏi tình huống & vận dụng thực tế",
  "Ưu tiên câu hỏi bẫy dễ nhầm lẫn",
  "Chỉ hỏi 20 trang đầu của tài liệu",
];
const SUBJECT_PREREQUISITE_STEPS = [
  {
    step: "1",
    title: "Tạo thư mục môn học",
    description: "Tạo thư mục để gom slide và bộ quiz theo từng môn.",
  },
  {
    step: "2",
    title: "Tải lên tài liệu PDF",
    description: "Thêm slide bài giảng PDF vào môn học vừa tạo để hệ thống xử lý.",
  },
  {
    step: "3",
    title: "Cấu hình và tạo bộ quiz",
    description: "Chọn tài liệu nguồn, số câu hỏi và chế độ làm bài mong muốn.",
  },
] as const;

export function ConfigureQuizPage({
  initialSubjectId,
  initialDocumentId,
}: ConfigureQuizPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const subjectsQuery = useSubjectsQuery();
  const subjects = useMemo(() => subjectsQuery.data ?? [], [subjectsQuery.data]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId ?? "");
  const isSubjectsLoading = !initialSubjectId && subjectsQuery.isLoading;
  const isSubjectsError = !initialSubjectId && subjectsQuery.isError && subjects.length === 0;
  const hasNoSubjects =
    !initialSubjectId && !subjectsQuery.isLoading && !subjectsQuery.isError && subjects.length === 0;

  useEffect(() => {
    if (initialSubjectId) return;
    if (subjects.length === 0) {
      if (selectedSubjectId) {
        setSelectedSubjectId("");
      }
      return;
    }
    if (!selectedSubjectId || !subjects.some((subj) => subj.id === selectedSubjectId)) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [initialSubjectId, selectedSubjectId, subjects]);

  const docsQuery = useSubjectDocumentsQuery(selectedSubjectId);
  const readyDocs = useMemo(
    () => (docsQuery.data ?? []).filter((d) => d.status === "READY"),
    [docsQuery.data]
  );

  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(
    initialDocumentId ? [initialDocumentId] : []
  );

  useEffect(() => {
    if (readyDocs.length === 0) {
      setSelectedDocIds([]);
      return;
    }
    setSelectedDocIds((prev) => {
      const stillValid = prev.filter((id) => readyDocs.some((d) => d.id === id));
      if (stillValid.length > 0) return stillValid;
      if (initialDocumentId && readyDocs.some((d) => d.id === initialDocumentId)) {
        return [initialDocumentId];
      }
      return [readyDocs[0].id];
    });
  }, [readyDocs, initialDocumentId]);

  const [questionCount, setQuestionCount] = useState<number>(DEFAULT_QUIZ_QUESTION_COUNT);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>("mixed");
  const [mode, setMode] = useState<AttemptMode>("IMMEDIATE");
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(30);
  const [customPrompt, setCustomPrompt] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatFeedbackMessage[]>([]);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const generateMutation = useGenerateQuizMutation();
  const promptPreview = useMemo(() => previewChatPromptIntent(customPrompt), [customPrompt]);

  const toggleDoc = (docId: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const applySuggestion = (suggestion: string) => {
    setCustomPrompt(suggestion);
    setGeneralError(null);
  };

  const handleGenerate = async () => {
    if (hasNoSubjects) {
      setGeneralError("Bạn cần tạo thư mục môn học trước khi tạo bộ quiz.");
      return;
    }
    if (!selectedSubjectId || selectedDocIds.length === 0) {
      setGeneralError("Vui lòng chọn môn học và ít nhất 1 tài liệu PDF đã sẵn sàng.");
      return;
    }

    setGeneralError(null);
    const trimmedPrompt = customPrompt.trim();

    try {
      const clampedCount = clampQuizQuestionCount(questionCount);
      const result = await generateMutation.mutateAsync({
        subjectId: selectedSubjectId,
        documentIds: selectedDocIds,
        questionCount: clampedCount,
        difficulty,
        ...(trimmedPrompt ? { customPrompt: trimmedPrompt } : {}),
      });

      void trackEvent("quiz_generated", {
        question_count: clampedCount,
        difficulty,
        mode,
        doc_count: selectedDocIds.length,
        cache_hit: result.cacheHit,
        has_custom_prompt: Boolean(trimmedPrompt),
        timer_enabled: mode === "REVIEW_AFTER_SUBMIT" && timerEnabled,
      });

      router.replace({
        pathname: "/quizzes/[quizId]",
        params: {
          quizId: result.quiz.id,
          mode,
          timerMinutes: mode === "REVIEW_AFTER_SUBMIT" && timerEnabled ? String(timerMinutes) : "0",
          cacheHit: result.cacheHit ? "1" : "0",
        },
      } as Href);
    } catch (err) {
      void trackEvent("quiz_generation_failed", {
        error_code: err instanceof ApiClientError ? err.code : "UNKNOWN",
        difficulty,
        mode,
        has_custom_prompt: Boolean(trimmedPrompt),
      });
      if (
        err instanceof ApiClientError &&
        (err.code === "PROMPT_CONSTRAINT_VIOLATION" || err.code === "PROMPT_NO_MATCHING_CONTENT")
      ) {
        const details = err.details as {
          assistantMessage?: string;
          suggestions?: string[];
        };
        const assistantText =
          typeof details?.assistantMessage === "string" && details.assistantMessage
            ? details.assistantMessage
            : err.message;
        const suggestions = Array.isArray(details?.suggestions)
          ? details.suggestions.filter((s): s is string => typeof s === "string")
          : [];

        setChatHistory((prev) => [
          ...prev.slice(-4),
          {
            id: `u-${Date.now()}`,
            role: "user",
            text: trimmedPrompt,
          },
          {
            id: `a-${Date.now() + 1}`,
            role: "assistant",
            text: assistantText,
            suggestions,
          },
        ]);
        return;
      }

      setGeneralError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể khởi tạo bộ quiz lúc này. Vui lòng thử lại."
      );
    }
  };

  const selectedSkippedTotal = useMemo(() => {
    return readyDocs
      .filter((d) => selectedDocIds.includes(d.id))
      .reduce((sum, d) => sum + (Array.isArray(d.skippedPages) ? d.skippedPages.length : 0), 0);
  }, [readyDocs, selectedDocIds]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <ResponsiveContainer variant="form">
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              safeGoBack(
                router,
                (selectedSubjectId ? `/subjects/${selectedSubjectId}` : "/(tabs)/subjects") as Href
              )
            }
            style={styles.backButton}
          >
            <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>
              {initialSubjectId ? "Về môn học" : "Quay lại"}
            </Text>
          </Pressable>
        </ResponsiveContainer>
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer variant="form">
          <Text style={[styles.overline, { color: colors.primaryDark }]}>CẤU HÌNH BỘ QUIZ</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Tạo bài trắc nghiệm</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Chọn tài liệu nguồn, số lượng câu hỏi (1–25) và nhập yêu cầu riêng để AI tạo bộ quiz bám
            sát 100% slide bài giảng.
          </Text>

          {isSubjectsLoading ? (
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.loaderBox}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
                  Đang kiểm tra danh sách thư mục môn học...
                </Text>
              </View>
            </View>
          ) : isSubjectsError ? (
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <InfoCallout
                tone="error"
                title="Không tải được danh sách môn học"
                body={
                  subjectsQuery.error instanceof ApiClientError
                    ? subjectsQuery.error.message
                    : "Vui lòng kiểm tra kết nối mạng và thử tải lại."
                }
              />
              <DuoQuizButton
                label="Thử tải lại"
                variant="secondary"
                onPress={() => {
                  void subjectsQuery.refetch();
                }}
              />
            </View>
          ) : hasNoSubjects ? (
            <View
              style={[
                styles.prerequisiteCard,
                { backgroundColor: colors.surface, borderColor: colors.primary },
              ]}
            >
              <View
                style={[
                  styles.prerequisiteIconWrap,
                  { backgroundColor: colors.primarySoft, borderColor: colors.border },
                ]}
              >
                <Folder size={26} strokeWidth={2} color={colors.primaryDark} />
              </View>
              <Text style={[styles.prerequisiteTitle, { color: colors.textPrimary }]}>
                Cần tạo thư mục môn học trước khi tạo quiz
              </Text>
              <Text style={[styles.prerequisiteBody, { color: colors.textSecondary }]}>
                Bạn chưa tạo thư mục cho môn học nào. Hãy tạo ít nhất một thư mục chứa môn học để
                lưu slide bài giảng PDF, sau đó mới có thể cấu hình và tạo bộ quiz.
              </Text>

              <View style={styles.prerequisiteStepsList}>
                {SUBJECT_PREREQUISITE_STEPS.map((item, index) => {
                  const isCurrentStep = index === 0;
                  return (
                    <View
                      key={item.step}
                      style={[
                        styles.prerequisiteStepRow,
                        {
                          backgroundColor: isCurrentStep
                            ? colors.primaryTintSurface
                            : colors.canvas,
                          borderColor: isCurrentStep ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.prerequisiteStepBadge,
                          {
                            backgroundColor: isCurrentStep
                              ? colors.primary
                              : colors.surface,
                            borderColor: isCurrentStep ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.prerequisiteStepNum,
                            {
                              color: isCurrentStep
                                ? colors.onPrimary
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {item.step}
                        </Text>
                      </View>
                      <View style={styles.prerequisiteStepBody}>
                        <Text
                          style={[
                            styles.prerequisiteStepTitle,
                            {
                              color: isCurrentStep
                                ? colors.primaryDark
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[
                            styles.prerequisiteStepDesc,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {item.description}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>

              <View style={styles.prerequisiteActions}>
                <DuoQuizButton
                  label="Tạo thư mục môn học ngay"
                  variant="primary"
                  leftIcon={<Plus size={18} strokeWidth={2.2} color={colors.onPrimary} />}
                  onPress={() => router.push("/subjects/create" as Href)}
                />
                <DuoQuizButton
                  label="Mở tab Môn học"
                  variant="secondary"
                  leftIcon={<Folder size={17} strokeWidth={2} color={colors.primaryDark} />}
                  onPress={() => router.push("/(tabs)/subjects" as Href)}
                />
              </View>
            </View>
          ) : (
            <>
              {!initialSubjectId && subjects.length > 0 ? (
                <View
                  style={[
                    styles.sectionCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                    1. Môn học
                  </Text>
                  <View style={styles.chipsWrap}>
                    {subjects.map((subj) => {
                      const active = subj.id === selectedSubjectId;
                      return (
                        <Pressable
                          key={subj.id}
                          accessibilityRole="button"
                          onPress={() => setSelectedSubjectId(subj.id)}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: active ? colors.primarySoft : colors.canvas,
                              borderColor: active ? colors.primary : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              { color: active ? colors.primaryDark : colors.textPrimary },
                            ]}
                          >
                            {subj.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <FileText size={17} strokeWidth={2} color={colors.primaryDark} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Tài liệu PDF nguồn ({selectedDocIds.length}/{readyDocs.length})
                </Text>
              </View>
            </View>

            {docsQuery.isLoading ? (
              <View style={styles.loaderBox}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
                  Đang tải danh sách tài liệu...
                </Text>
              </View>
            ) : readyDocs.length === 0 ? (
              <>
                <InfoCallout
                  title="Chưa có tài liệu PDF sẵn sàng"
                  body="Hãy tải lên ít nhất một tệp PDF và đợi hệ thống phân tích xong để tạo bộ quiz."
                />
                <DuoQuizButton
                  label="Tải tệp PDF lên ngay"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: "/upload",
                      params: selectedSubjectId ? { subjectId: selectedSubjectId } : {},
                    } as Href)
                  }
                />
              </>
            ) : (
              <>
                {readyDocs.map((doc) => {
                  const checked = selectedDocIds.includes(doc.id);
                  const total = doc.pageCount ?? 0;
                  const skipped = Array.isArray(doc.skippedPages) ? doc.skippedPages.length : 0;
                  const usable = Math.max(0, total - skipped);

                  return (
                    <Pressable
                      key={doc.id}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                      onPress={() => toggleDoc(doc.id)}
                      style={[
                        styles.docRow,
                        {
                          backgroundColor: checked ? colors.primaryTintSurface : colors.canvas,
                          borderColor: checked ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          {
                            backgroundColor: checked ? colors.primary : colors.surface,
                            borderColor: checked ? colors.primary : colors.border,
                          },
                        ]}
                      >
                        {checked ? (
                          <CheckCircle2 size={14} strokeWidth={2.4} color={colors.onPrimary} />
                        ) : null}
                      </View>
                      <View style={styles.docInfo}>
                        <Text
                          style={[styles.docName, { color: colors.textPrimary }]}
                          numberOfLines={2}
                        >
                          {doc.originalFilename}
                        </Text>
                        <Text style={[styles.docMeta, { color: colors.textMuted }]}>
                          {usable} trang khả dụng
                          {skipped > 0 ? ` · ${skipped} trang bỏ qua` : ""}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
                {selectedSkippedTotal > 0 ? (
                  <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
                    Lưu ý: {selectedSkippedTotal} trang trống/mục lục trong các tệp đã chọn sẽ tự
                    động được bỏ qua để tránh sinh câu hỏi nhiễu.
                  </Text>
                ) : null}
              </>
            )}
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Số lượng câu hỏi & Độ khó
            </Text>
            <View style={styles.stepperRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Giảm số câu hỏi"
                onPress={() => setQuestionCount((c) => Math.max(MIN_QUIZ_QUESTION_COUNT, c - 1))}
                style={[
                  styles.stepperButton,
                  { backgroundColor: colors.canvas, borderColor: colors.border },
                ]}
              >
                <Minus size={18} strokeWidth={2.2} color={colors.textPrimary} />
              </Pressable>
              <View style={styles.stepperCenter}>
                <Text style={[styles.stepperValue, { color: colors.primaryDark }]}>
                  {questionCount}
                </Text>
                <Text style={[styles.stepperUnit, { color: colors.textMuted }]}>
                  câu hỏi (1–25 · mặc định 10 cho phiên ~5 phút)
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tăng số câu hỏi"
                onPress={() => setQuestionCount((c) => Math.min(MAX_QUIZ_QUESTION_COUNT, c + 1))}
                style={[
                  styles.stepperButton,
                  { backgroundColor: colors.canvas, borderColor: colors.border },
                ]}
              >
                <Plus size={18} strokeWidth={2.2} color={colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.chipsWrap}>
              {QUESTION_PRESETS.map((preset) => {
                const active = questionCount === preset;
                return (
                  <Pressable
                    key={preset}
                    accessibilityRole="button"
                    onPress={() => setQuestionCount(preset)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.canvas,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.primaryDark : colors.textSecondary },
                      ]}
                    >
                      {preset} câu
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.chipsWrap}>
              {DIFFICULTY_OPTIONS.map((item) => {
                const active = difficulty === item.value;
                return (
                  <Pressable
                    key={item.value}
                    accessibilityRole="button"
                    onPress={() => setDifficulty(item.value)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.canvas,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.primaryDark : colors.textSecondary },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.sectionTitleRow}>
              <MessageSquare size={17} strokeWidth={2} color={colors.primaryDark} />
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Ô chat yêu cầu sinh quiz theo ý muốn
              </Text>
            </View>
            <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
              Nhập tự do chương, khoảng trang, độ khó hoặc phong cách câu hỏi (bám 100% slide đã
              chọn). Nếu lệnh vượt ràng buộc hoặc không có trong PDF, DuoQuiz sẽ phản hồi gợi ý ngay
              tại đây.
            </Text>

            <View style={styles.chipsWrap}>
              {QUICK_PROMPT_CHIPS.map((chipText) => (
                <Pressable
                  key={chipText}
                  accessibilityRole="button"
                  onPress={() => applySuggestion(chipText)}
                  style={[
                    styles.suggestionChip,
                    { backgroundColor: colors.primaryTintSurface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.suggestionChipText, { color: colors.primaryDark }]}>
                    {chipText}
                  </Text>
                </Pressable>
              ))}
            </View>

            {chatHistory.length > 0 ? (
              <View style={styles.chatMessagesList}>
                {chatHistory.map((msg) =>
                  msg.role === "user" ? (
                    <View
                      key={msg.id}
                      style={[styles.userBubble, { backgroundColor: colors.primary }]}
                    >
                      <Text style={[styles.userBubbleText, { color: colors.onPrimary }]}>
                        {msg.text}
                      </Text>
                    </View>
                  ) : (
                    <View
                      key={msg.id}
                      style={[
                        styles.assistantBubble,
                        { backgroundColor: colors.errorSoft, borderColor: colors.error },
                      ]}
                    >
                      <Text style={[styles.assistantLabel, { color: colors.error }]}>
                        Trợ lý DuoQuiz · Kiểm tra ràng buộc
                      </Text>
                      <Text style={[styles.assistantText, { color: colors.textPrimary }]}>
                        {msg.text}
                      </Text>
                      {msg.suggestions && msg.suggestions.length > 0 ? (
                        <View style={styles.chipsWrap}>
                          {msg.suggestions.map((sug) => (
                            <Pressable
                              key={sug}
                              accessibilityRole="button"
                              onPress={() => applySuggestion(sug)}
                              style={[
                                styles.suggestionChip,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                              ]}
                            >
                              <Text
                                style={[styles.suggestionChipText, { color: colors.primaryDark }]}
                              >
                                Dùng gợi ý: {sug}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  )
                )}
              </View>
            ) : null}

            <View
              style={[
                styles.chatBox,
                {
                  backgroundColor: colors.canvas,
                  borderColor: promptPreview.countOutOfRange ? colors.error : colors.border,
                },
              ]}
            >
              <TextInput
                value={customPrompt}
                onChangeText={setCustomPrompt}
                multiline
                maxLength={500}
                placeholder="VD: Tạo 12 câu khó về TCP Congestion Control từ trang 30 đến 80, nhiều câu tình huống..."
                placeholderTextColor={colors.textMuted}
                style={[styles.chatInput, { color: colors.textPrimary }]}
              />
              {promptPreview.badges.length > 0 ? (
                <View style={styles.intentRow}>
                  {promptPreview.badges.map((badge) => (
                    <View
                      key={badge}
                      style={[
                        styles.intentTag,
                        {
                          backgroundColor: promptPreview.countOutOfRange
                            ? colors.errorSoft
                            : colors.primarySoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.intentTagText,
                          {
                            color: promptPreview.countOutOfRange
                              ? colors.error
                              : colors.primaryDark,
                          },
                        ]}
                      >
                        {badge}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
              <View style={styles.chatFooterRow}>
                <Text style={[styles.charCounter, { color: colors.textMuted }]}>
                  {customPrompt.trim().length}/500 ký tự · Tự động đồng bộ cấu hình
                </Text>
                {customPrompt.length > 0 ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setCustomPrompt("");
                      setChatHistory([]);
                    }}
                  >
                    <Text style={[styles.clearPromptText, { color: colors.primaryDark }]}>
                      Xóa lệnh
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          </View>

          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Chế độ làm bài mặc định
            </Text>
            <View style={styles.modeGrid}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: mode === "IMMEDIATE" }}
                onPress={() => setMode("IMMEDIATE")}
                style={[
                  styles.modeCard,
                  {
                    backgroundColor:
                      mode === "IMMEDIATE" ? colors.primaryTintSurface : colors.canvas,
                    borderColor: mode === "IMMEDIATE" ? colors.primary : colors.border,
                  },
                ]}
              >
                <View style={styles.modeTitleRow}>
                  <Text style={[styles.modeTitle, { color: colors.textPrimary }]}>
                    Chế độ 1 · Hiển thị đáp án ngay
                  </Text>
                  {mode === "IMMEDIATE" ? (
                    <CheckCircle2 size={18} strokeWidth={2.2} color={colors.primaryDark} />
                  ) : null}
                </View>
                <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                  Chấm đúng/sai và hiện giải thích ngay sau từng câu trả lời để ghi nhớ tức thì.
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: mode === "REVIEW_AFTER_SUBMIT" }}
                onPress={() => setMode("REVIEW_AFTER_SUBMIT")}
                style={[
                  styles.modeCard,
                  {
                    backgroundColor:
                      mode === "REVIEW_AFTER_SUBMIT" ? colors.primaryTintSurface : colors.canvas,
                    borderColor: mode === "REVIEW_AFTER_SUBMIT" ? colors.primary : colors.border,
                  },
                ]}
              >
                <View style={styles.modeTitleRow}>
                  <Text style={[styles.modeTitle, { color: colors.textPrimary }]}>
                    Chế độ 2 · Review sau khi hoàn thành
                  </Text>
                  {mode === "REVIEW_AFTER_SUBMIT" ? (
                    <CheckCircle2 size={18} strokeWidth={2.2} color={colors.primaryDark} />
                  ) : null}
                </View>
                <Text style={[styles.modeDesc, { color: colors.textSecondary }]}>
                  Chỉ lưu đáp án khi làm bài; chỉ hiện điểm, đáp án đúng & giải thích sau khi nộp
                  toàn bài.
                </Text>
              </Pressable>
            </View>

            {mode === "REVIEW_AFTER_SUBMIT" ? (
              <>
                <View style={[styles.timerToggleRow, { borderTopColor: colors.border }]}>
                  <Clock size={18} strokeWidth={2} color={colors.primaryDark} />
                  <View style={styles.timerToggleText}>
                    <Text style={[styles.modeTitle, { color: colors.textPrimary }]}>
                      Bấm giờ kiểm tra (tùy chọn)
                    </Text>
                    <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
                      {timerEnabled
                        ? `Tự động nộp bài sau ${timerMinutes} phút`
                        : "Mặc định tắt — làm bài không giới hạn thời gian"}
                    </Text>
                  </View>
                  <DuoQuizSwitch
                    value={timerEnabled}
                    onValueChange={setTimerEnabled}
                    accessibilityLabel="Bấm giờ kiểm tra"
                  />
                </View>

                {timerEnabled ? (
                  <View style={styles.chipsWrap}>
                    {TIMER_PRESETS.map((minutes) => {
                      const active = timerMinutes === minutes;
                      return (
                        <Pressable
                          key={minutes}
                          accessibilityRole="button"
                          onPress={() => setTimerMinutes(minutes)}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: active ? colors.primarySoft : colors.canvas,
                              borderColor: active ? colors.primary : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              { color: active ? colors.primaryDark : colors.textSecondary },
                            ]}
                          >
                            {minutes} phút
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </>
            ) : null}
          </View>

          {generalError ? (
            <InfoCallout tone="error" title="Không thể tạo bộ quiz" body={generalError} style={styles.callout} />
          ) : null}

          <DuoQuizButton
            label={
              generateMutation.isPending
                ? "Đang kiểm tra & khởi tạo quiz..."
                : `Tạo bộ quiz (${promptPreview.detectedCount && !promptPreview.countOutOfRange ? promptPreview.detectedCount : questionCount} câu)`
            }
            variant="primary"
            loading={generateMutation.isPending}
            disabled={readyDocs.length === 0 || selectedDocIds.length === 0}
            leftIcon={<Sparkles size={18} strokeWidth={2} color={colors.onPrimary} />}
            onPress={() => {
              void handleGenerate();
            }}
          />
            </>
          )}
        </ResponsiveContainer>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
