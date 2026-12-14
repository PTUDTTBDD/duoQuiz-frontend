import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ApiClientError } from "@/api/client";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal/BottomSheetModal";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { StandaloneBottomNav } from "@/components/ui/DuoQuizBottomNav/DuoQuizBottomNav";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  FileText,
  ListChecks,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { formatQuizAchievementSummary } from "@/features/quizzes/utils/attempt-format";
import {
  isDocumentDraftUpload,
  isDocumentInProgress,
  type DocumentItem,
} from "@/features/documents/api/documents.api";
import {
  useDeleteDocumentMutation,
  useDocumentLimitsQuery,
  useRetryProcessDocumentMutation,
  useSubjectDocumentsQuery,
} from "@/features/documents/hooks/useDocuments";
import { useQuizzesListQuery } from "@/features/quizzes/hooks/useQuizzes";
import { getSubjectById } from "@/features/subjects/api/subjects.api";
import { SUBJECTS_QUERY_KEY } from "@/features/subjects/hooks/useSubjects";
import { formatFileSize, MAX_PDF_PAGES } from "@/lib/file-validation";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./SubjectDetailPage.styles";

interface SubjectDetailPageProps {
  subjectId: string;
}

export function SubjectDetailPage({ subjectId }: SubjectDetailPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const subjectQuery = useQuery({
    queryKey: [...SUBJECTS_QUERY_KEY, subjectId],
    queryFn: async () => (await getSubjectById(subjectId)).subject,
    enabled: Boolean(subjectId),
  });

  const documentsQuery = useSubjectDocumentsQuery(subjectId);
  const quizzesQuery = useQuizzesListQuery(subjectId);
  const { data: limits } = useDocumentLimitsQuery();
  const maxPdfPages = limits?.maxPdfPages ?? MAX_PDF_PAGES;
  const retryMutation = useRetryProcessDocumentMutation(subjectId);
  const deleteMutation = useDeleteDocumentMutation(subjectId);

  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const subject = subjectQuery.data;
  const documents = documentsQuery.data ?? [];
  const quizzes = quizzesQuery.data ?? [];
  const readyCount = documents.filter((d) => d.status === "READY").length;
  const processingCount = documents.filter((d) => isDocumentInProgress(d.status)).length;

  const handleOpenDocument = (doc: DocumentItem) => {
    if (doc.status === "READY") {
      router.push(`/documents/${doc.id}` as Href);
    } else {
      router.push(`/documents/${doc.id}/status` as Href);
    }
  };

  const handleRetryDocument = async (doc: DocumentItem) => {
    setActionError(null);
    try {
      await retryMutation.mutateAsync(doc.id);
      router.push(`/documents/${doc.id}/status` as Href);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể thử xử lý lại tài liệu. Vui lòng thử lại."
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể xóa tài liệu lúc này. Vui lòng thử lại."
      );
    }
  };

  const renderStatusIndicator = (doc: DocumentItem) => {
    if (doc.status === "READY") {
      return (
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: colors.primaryDark }]} />
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>Sẵn sàng tạo quiz</Text>
        </View>
      );
    }
    if (doc.status === "FAILED_PARSING") {
      return (
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: colors.error }]} />
          <Text style={[styles.statusText, { color: colors.error }]}>Lỗi xử lý PDF</Text>
        </View>
      );
    }
    if (isDocumentDraftUpload(doc.status)) {
      return (
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: colors.textMuted }]} />
          <Text style={[styles.statusText, { color: colors.textMuted }]}>
            Chưa hoàn tất tải lên
          </Text>
        </View>
      );
    }
    const label = doc.status === "PARSING" ? "Đang phân tích & OCR..." : "Đang chờ xử lý...";
    return (
      <View style={styles.statusRow}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.statusText, { color: colors.primaryDark }]}>{label}</Text>
      </View>
    );
  };

  const renderDocumentCard = ({ item }: { item: DocumentItem }) => {
    const inProgress = isDocumentInProgress(item.status);
    const isFailed = item.status === "FAILED_PARSING";
    const isReady = item.status === "READY";
    const isDraft = isDocumentDraftUpload(item.status);
    const skippedCount = Array.isArray(item.skippedPages) ? item.skippedPages.length : 0;

    const metaParts = [formatFileSize(item.sizeBytes)];
    if (typeof item.pageCount === "number" && item.pageCount > 0) {
      metaParts.push(`${item.pageCount} trang`);
    }
    if (skippedCount > 0) {
      metaParts.push(`${skippedCount} bỏ qua`);
    }

    return (
      <View
        style={[
          styles.docCard,
          {
            backgroundColor: colors.surface,
            borderColor: isFailed ? colors.error : colors.border,
          },
        ]}
      >
        <View style={styles.docTopRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => handleOpenDocument(item)}
            style={styles.docMainPress}
          >
            <View
              style={[
                styles.docIconWrap,
                {
                  backgroundColor: isFailed ? colors.errorSoft : colors.canvas,
                  borderColor: isFailed ? colors.error : colors.border,
                },
              ]}
            >
              {isReady ? (
                <FileCheck2 size={18} strokeWidth={1.9} color={colors.primaryDark} />
              ) : isFailed ? (
                <AlertTriangle size={18} strokeWidth={1.9} color={colors.error} />
              ) : isDraft ? (
                <FileText size={18} strokeWidth={1.9} color={colors.textMuted} />
              ) : (
                <Clock size={18} strokeWidth={1.9} color={colors.primary} />
              )}
            </View>

            <View style={styles.docBody}>
              <Text style={[styles.docTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                {item.originalFilename}
              </Text>
              <Text style={[styles.docMeta, { color: colors.textMuted }]}>
                {metaParts.join(" · ")}
              </Text>
              {renderStatusIndicator(item)}
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Xóa tài liệu ${item.originalFilename}`}
            disabled={inProgress}
            onPress={() => {
              setActionError(null);
              setDeleteTarget(item);
            }}
            style={[styles.moreBtn, inProgress ? { opacity: 0.35 } : null]}
          >
            <Trash2 size={17} strokeWidth={1.9} color={colors.textMuted} />
          </Pressable>
        </View>

        {isFailed ? (
          <View style={styles.errorStrip}>
            <Text style={[styles.errorText, { color: colors.error }]}>
              {item.error?.message ||
                "Không thể đọc nội dung tệp PDF này. Bạn có thể thử xử lý lại hoặc tải tệp rõ chữ hơn."}
            </Text>
            <DuoQuizButton
              label="Thử xử lý lại"
              variant="secondary"
              loading={retryMutation.isPending && retryMutation.variables === item.id}
              onPress={() => {
                void handleRetryDocument(item);
              }}
            />
          </View>
        ) : null}
      </View>
    );
  };

  const stickyHeader = (
    <View
      style={[
        styles.stickyHeader,
        { backgroundColor: colors.canvas, borderBottomColor: colors.border },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => safeGoBack(router, "/(tabs)/subjects" as Href)}
        style={styles.backButton}
      >
        <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
        <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Quay lại môn học</Text>
      </Pressable>

      <View
        style={[
          styles.headerCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.headerTopRow}>
          <View
            style={[
              styles.colorBar,
              { backgroundColor: subject?.color || colors.primary },
            ]}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.overline, { color: colors.primaryDark }]}>MÔN HỌC</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
              {subject?.name || "Đang tải môn học..."}
            </Text>
          </View>
        </View>

        {subject?.description ? (
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {subject.description}
          </Text>
        ) : null}

        <View style={[styles.metricsStrip, { borderTopColor: colors.border }]}>
          <View style={[styles.metricItem, styles.metricItemCentered]}>
            <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
              {documents.length}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Tài liệu PDF</Text>
          </View>

          <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

          <View style={[styles.metricItem, styles.metricItemCentered]}>
            <Text style={[styles.metricValue, { color: colors.primaryDark }]}>{readyCount}</Text>
            <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Sẵn sàng quiz</Text>
          </View>

          <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

          <View style={[styles.metricItem, styles.metricItemCentered]}>
            <Text
              style={[
                styles.metricValue,
                { color: processingCount > 0 ? colors.primary : colors.textMuted },
              ]}
            >
              {processingCount}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Đang xử lý</Text>
          </View>
        </View>
      </View>

      {actionError ? (
        <InfoCallout tone="error" body={actionError} style={styles.sheetError} />
      ) : null}

      <View style={styles.actionsRow}>
        <DuoQuizButton
          label="Tải PDF lên"
          variant="primary"
          leftIcon={<Upload size={18} strokeWidth={2} color={colors.onPrimary} />}
          onPress={() =>
            router.push({
              pathname: "/upload",
              params: { subjectId },
            } as Href)
          }
          style={styles.actionFlex}
        />
        <DuoQuizButton
          label="Tạo quiz"
          variant="secondary"
          disabled={readyCount === 0}
          leftIcon={<Sparkles size={18} strokeWidth={2} color={colors.primaryDark} />}
          onPress={() =>
            router.push({
              pathname: "/quizzes/configure",
              params: { subjectId },
            } as Href)
          }
          style={styles.actionFlex}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor: colors.canvas }]}
    >
      <ResponsiveContainer variant="content" style={{ flex: 1 }} contentStyle={{ flex: 1 }}>
        {stickyHeader}
        {documentsQuery.isLoading ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.docMeta, { color: colors.textSecondary }]}>
              Đang tải danh sách tài liệu...
            </Text>
          </View>
        ) : (
          <FlatList
            style={styles.listFlex}
            data={documents}
            keyExtractor={(item) => item.id}
            renderItem={renderDocumentCard}
            ListHeaderComponent={
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                TÀI LIỆU TRONG MÔN HỌC
              </Text>
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={documentsQuery.isRefetching || quizzesQuery.isRefetching}
                onRefresh={() => {
                  void subjectQuery.refetch();
                  void documentsQuery.refetch();
                  void quizzesQuery.refetch();
                }}
                tintColor={colors.primary}
              />
            }
            ListFooterComponent={
              quizzes.length > 0 ? (
                <View style={styles.quizzesSection}>
                  <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                    BỘ QUIZ ĐÃ TẠO ({quizzes.length})
                  </Text>
                  {quizzes.map((quiz) => {
                    const isReadyQuiz = quiz.status === "READY";
                    const isFailedQuiz = quiz.status === "FAILED_LLM";
                    const hasBest = (quiz.attemptStats?.completedCount ?? 0) > 0;
                    return (
                      <Pressable
                        key={quiz.id}
                        accessibilityRole="button"
                        onPress={() => router.push(`/quizzes/${quiz.id}` as Href)}
                        style={[
                          styles.quizCard,
                          {
                            backgroundColor: colors.surface,
                            borderColor: isFailedQuiz ? colors.error : colors.border,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.docIconWrap,
                            {
                              backgroundColor: colors.primaryTintSurface,
                              borderColor: colors.border,
                            },
                          ]}
                        >
                          <ListChecks
                            size={19}
                            strokeWidth={2}
                            color={isFailedQuiz ? colors.error : colors.primaryDark}
                          />
                        </View>
                        <View style={styles.quizBody}>
                          <Text
                            style={[styles.docTitle, { color: colors.textPrimary }]}
                            numberOfLines={2}
                          >
                            {quiz.title}
                          </Text>
                          <Text style={[styles.docMeta, { color: colors.textMuted }]}>
                            {quiz.questionCount} câu ·{" "}
                            {isReadyQuiz
                              ? "Sẵn sàng làm bài"
                              : isFailedQuiz
                                ? "Tạo thất bại"
                                : "Đang tạo câu hỏi..."}
                          </Text>
                          {isReadyQuiz ? (
                            <View style={styles.quizAchievementRow}>
                              {hasBest ? (
                                <Trophy size={13} strokeWidth={2.2} color={colors.primaryDark} />
                              ) : null}
                              <Text
                                style={[
                                  styles.quizAchievementText,
                                  {
                                    color:
                                      hasBest || quiz.attemptStats?.inProgressAttemptId
                                        ? colors.primaryDark
                                        : colors.textMuted,
                                  },
                                ]}
                                numberOfLines={1}
                              >
                                {formatQuizAchievementSummary(quiz.attemptStats)}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <ChevronRight size={18} strokeWidth={2} color={colors.textMuted} />
                      </Pressable>
                    );
                  })}
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <FileText size={32} strokeWidth={1.8} color={colors.primary} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  Chưa có tài liệu PDF nào
                </Text>
                <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                  Tải lên slide bài giảng PDF (tối đa 25 MB, {maxPdfPages} trang) để DuoQuiz tự tách trang,
                  OCR và chuẩn bị sinh câu hỏi.
                </Text>
                <DuoQuizButton
                  label="Chọn tệp PDF đầu tiên"
                  variant="primary"
                  onPress={() =>
                    router.push({
                      pathname: "/upload",
                      params: { subjectId },
                    } as Href)
                  }
                />
              </View>
            }
          />
        )}
      </ResponsiveContainer>

      <StandaloneBottomNav activeTab="subjects" />

      <BottomSheetModal
        visible={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null);
        }}
        title="Xóa tài liệu PDF?"
        subtitle={
          deleteTarget
            ? `Tệp "${deleteTarget.originalFilename}" cùng toàn bộ ảnh trang đã tách sẽ bị xóa vĩnh viễn khỏi hệ thống và kho lưu trữ.`
            : undefined
        }
      >
        {actionError ? (
          <InfoCallout tone="error" body={actionError} style={styles.sheetError} />
        ) : null}
        <View style={styles.sheetRow}>
          <DuoQuizButton
            label="Giữ lại"
            variant="secondary"
            disabled={deleteMutation.isPending}
            onPress={() => setDeleteTarget(null)}
            style={styles.sheetFlex}
          />
          <DuoQuizButton
            label="Xóa vĩnh viễn"
            variant="danger"
            loading={deleteMutation.isPending}
            onPress={() => {
              void handleConfirmDelete();
            }}
            style={styles.sheetFlex}
          />
        </View>
      </BottomSheetModal>
    </SafeAreaView>
  );
}
