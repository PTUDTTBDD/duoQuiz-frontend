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
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  FileCheck2,
  FileText,
  Sparkles,
  Trash2,
  Upload,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import {
  isDocumentInProgress,
  type DocumentItem,
} from "@/features/documents/api/documents.api";
import {
  useDeleteDocumentMutation,
  useRetryProcessDocumentMutation,
  useSubjectDocumentsQuery,
} from "@/features/documents/hooks/useDocuments";
import { getSubjectById } from "@/features/subjects/api/subjects.api";
import { SUBJECTS_QUERY_KEY } from "@/features/subjects/hooks/useSubjects";
import { formatFileSize } from "@/lib/file-validation";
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
  const retryMutation = useRetryProcessDocumentMutation(subjectId);
  const deleteMutation = useDeleteDocumentMutation(subjectId);

  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const subject = subjectQuery.data;
  const documents = documentsQuery.data ?? [];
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

  const renderStatusBadge = (doc: DocumentItem) => {
    if (doc.status === "READY") {
      return (
        <View style={[styles.statusBadge, { backgroundColor: colors.successSoft }]}>
          <Text style={[styles.statusText, { color: colors.success }]}>Sẵn sàng</Text>
        </View>
      );
    }
    if (doc.status === "FAILED_PARSING") {
      return (
        <View style={[styles.statusBadge, { backgroundColor: colors.errorSoft }]}>
          <Text style={[styles.statusText, { color: colors.error }]}>Lỗi xử lý</Text>
        </View>
      );
    }
    const label =
      doc.status === "PARSING"
        ? "Đang phân tích & OCR..."
        : doc.status === "QUEUED"
          ? "Đang chờ xử lý..."
          : "Đã tải lên";
    return (
      <View style={[styles.statusBadge, { backgroundColor: colors.primarySoft }]}>
        <ActivityIndicator size="small" color={colors.primaryDark} />
        <Text style={[styles.statusText, { color: colors.primaryDark }]}>{label}</Text>
      </View>
    );
  };

  const renderDocumentCard = ({ item }: { item: DocumentItem }) => {
    const inProgress = isDocumentInProgress(item.status);
    const isFailed = item.status === "FAILED_PARSING";
    const isReady = item.status === "READY";
    const skippedCount = Array.isArray(item.skippedPages) ? item.skippedPages.length : 0;

    const iconBg = isReady
      ? colors.successSoft
      : isFailed
        ? colors.errorSoft
        : colors.primarySoft;

    const metaParts = [formatFileSize(item.sizeBytes)];
    if (typeof item.pageCount === "number" && item.pageCount > 0) {
      metaParts.push(`${item.pageCount} trang`);
    }
    if (skippedCount > 0) {
      metaParts.push(`${skippedCount} trang bỏ qua`);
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
            <View style={[styles.docIconWrap, { backgroundColor: iconBg }]}>
              {isReady ? (
                <FileCheck2 size={20} strokeWidth={2} color={colors.success} />
              ) : isFailed ? (
                <AlertTriangle size={20} strokeWidth={2} color={colors.error} />
              ) : (
                <Clock size={20} strokeWidth={2} color={colors.primaryDark} />
              )}
            </View>

            <View style={styles.docBody}>
              <Text style={[styles.docTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                {item.originalFilename}
              </Text>
              <Text style={[styles.docMeta, { color: colors.textSecondary }]}>
                {metaParts.join(" • ")}
              </Text>
              <View style={styles.badgeRow}>{renderStatusBadge(item)}</View>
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
            <Trash2 size={18} strokeWidth={2} color={colors.textMuted} />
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

  const renderHeader = () => (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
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

        <View style={styles.statsRow}>
          <View style={[styles.statPill, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.statText, { color: colors.primaryDark }]}>
              {documents.length} tài liệu PDF
            </Text>
          </View>
          <View style={[styles.statPill, { backgroundColor: colors.successSoft }]}>
            <Text style={[styles.statText, { color: colors.success }]}>
              {readyCount} sẵn sàng tạo quiz
            </Text>
          </View>
          {processingCount > 0 ? (
            <View style={[styles.statPill, { backgroundColor: colors.warningSoft }]}>
              <Text style={[styles.statText, { color: colors.warning }]}>
                {processingCount} đang xử lý
              </Text>
            </View>
          ) : null}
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

      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        TÀI LIỆU TRONG MÔN HỌC
      </Text>
    </>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ResponsiveContainer variant="content" style={{ flex: 1 }}>
        {documentsQuery.isLoading ? (
          <View style={styles.listContent}>
            {renderHeader()}
            <View style={styles.centerLoader}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.docMeta, { color: colors.textSecondary }]}>
                Đang tải danh sách tài liệu...
              </Text>
            </View>
          </View>
        ) : (
          <FlatList
            data={documents}
            keyExtractor={(item) => item.id}
            renderItem={renderDocumentCard}
            ListHeaderComponent={renderHeader}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={documentsQuery.isRefetching}
                onRefresh={() => {
                  void subjectQuery.refetch();
                  void documentsQuery.refetch();
                }}
                tintColor={colors.primary}
              />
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
                  Tải lên slide bài giảng PDF (tối đa 25 MB, 150 trang) để DuoQuiz tự tách trang,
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
