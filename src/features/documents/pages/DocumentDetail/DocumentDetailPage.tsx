import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal/BottomSheetModal";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import {
  ArrowLeft,
  RefreshCw,
  Sparkles,
  Trash2,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { isDocumentInProgress } from "@/features/documents/api/documents.api";
import {
  useDeleteDocumentMutation,
  useDocumentDetailQuery,
  useRetryProcessDocumentMutation,
} from "@/features/documents/hooks/useDocuments";
import { formatFileSize, formatSkipReason } from "@/lib/file-validation";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./DocumentDetailPage.styles";

export function DocumentDetailPage({ documentId }: { documentId: string }) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const detailQuery = useDocumentDetailQuery(documentId);
  const doc = detailQuery.data?.document;
  const pages = detailQuery.data?.pages ?? [];
  const deleteMutation = useDeleteDocumentMutation(doc?.subjectId);
  const reparseMutation = useRetryProcessDocumentMutation(doc?.subjectId);

  const [deleteVisible, setDeleteVisible] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reparseError, setReparseError] = useState<string | null>(null);

  const handleReparse = async () => {
    if (!doc) return;
    setReparseError(null);
    try {
      await reparseMutation.mutateAsync({ documentId: doc.id, force: true });
      router.replace(`/documents/${doc.id}/status` as Href);
    } catch (err) {
      setReparseError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể yêu cầu phân tích lại tài liệu lúc này. Vui lòng thử lại."
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!doc) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(doc.id);
      setDeleteVisible(false);
      router.replace(`/subjects/${doc.subjectId}` as Href);
    } catch (err) {
      setDeleteError(
        err instanceof ApiClientError
          ? err.message
          : "Không thể xóa tài liệu lúc này. Vui lòng thử lại."
      );
    }
  };

  if (detailQuery.isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            Đang tải chi tiết tài liệu...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (detailQuery.error || !doc) {
    const errMsg =
      detailQuery.error instanceof ApiClientError
        ? detailQuery.error.message
        : "Không tìm thấy thông tin tài liệu.";
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ResponsiveContainer variant="form">
            <Pressable
              accessibilityRole="button"
              onPress={() => safeGoBack(router, "/(tabs)/subjects" as Href)}
              style={styles.backButton}
            >
              <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
              <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Quay lại</Text>
            </Pressable>
            <InfoCallout tone="error" title="Lỗi tải tài liệu" body={errMsg} style={styles.callout} />
            <DuoQuizButton
              label="Thử tải lại"
              variant="primary"
              onPress={() => {
                void detailQuery.refetch();
              }}
            />
          </ResponsiveContainer>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const totalPages = doc.pageCount ?? pages.length;
  const skippedPages = Array.isArray(doc.skippedPages) ? doc.skippedPages : [];
  const usablePages = Math.max(0, totalPages - skippedPages.length);
  const inProgress = isDocumentInProgress(doc.status);
  const isFailed = doc.status === "FAILED_PARSING";

  const statusText =
    doc.status === "READY"
      ? "Sẵn sàng"
      : isFailed
        ? "Lỗi xử lý"
        : inProgress
          ? "Đang xử lý"
          : "Chưa hoàn tất";

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ResponsiveContainer variant="content" style={{ flex: 1 }} contentStyle={{ flex: 1 }}>
        <View
          style={[
            styles.stickyHeader,
            { backgroundColor: colors.canvas, borderBottomColor: colors.border },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace(`/subjects/${doc.subjectId}` as Href)}
            style={styles.backButton}
          >
            <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Về môn học</Text>
          </Pressable>

          <View
            style={[
              styles.headerCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerMetaRow}>
              <Text style={[styles.overline, { color: colors.primaryDark }]}>CHI TIẾT TÀI LIỆU</Text>
              <View style={styles.statusInline}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isFailed
                        ? colors.error
                        : doc.status === "READY"
                          ? colors.primaryDark
                          : colors.textMuted,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.statusLabel,
                    {
                      color: isFailed ? colors.error : colors.textSecondary,
                    },
                  ]}
                >
                  {statusText}
                </Text>
              </View>
            </View>

            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {doc.originalFilename}
            </Text>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              Dung lượng: {formatFileSize(doc.sizeBytes)}
            </Text>

            <View style={[styles.metricsStrip, { borderTopColor: colors.border }]}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                  {totalPages}
                </Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Tổng trang</Text>
              </View>

              <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.primaryDark }]}>
                  {usablePages}
                </Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Khả dụng</Text>
              </View>

              <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />

              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: colors.textSecondary }]}>
                  {skippedPages.length}
                </Text>
                <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Bỏ qua</Text>
              </View>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scrollFlex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {reparseError ? (
            <InfoCallout tone="error" body={reparseError} style={styles.callout} />
          ) : null}

          <View style={styles.actionsRow}>
            {doc.status === "READY" && usablePages > 0 ? (
              <DuoQuizButton
                label="Tạo bộ quiz từ tài liệu này"
                variant="primary"
                leftIcon={<Sparkles size={18} strokeWidth={2} color={colors.onPrimary} />}
                onPress={() =>
                  router.push({
                    pathname: "/quizzes/configure",
                    params: { subjectId: doc.subjectId, documentId: doc.id },
                  } as Href)
                }
              />
            ) : null}

            {inProgress ? (
              <DuoQuizButton
                label="Xem tiến độ xử lý"
                variant="primary"
                onPress={() => router.push(`/documents/${doc.id}/status` as Href)}
              />
            ) : null}

            {doc.status === "READY" || doc.status === "FAILED_PARSING" ? (
              <DuoQuizButton
                label="Phân tích lại tài liệu"
                variant="secondary"
                loading={reparseMutation.isPending}
                leftIcon={<RefreshCw size={17} strokeWidth={2} color={colors.primaryDark} />}
                onPress={() => {
                  void handleReparse();
                }}
              />
            ) : null}

            <DuoQuizButton
              label="Xóa tài liệu"
              variant="danger"
              disabled={inProgress || reparseMutation.isPending}
              leftIcon={<Trash2 size={18} strokeWidth={2} color={colors.onPrimary} />}
              onPress={() => {
                setDeleteError(null);
                setDeleteVisible(true);
              }}
            />
          </View>

          {skippedPages.length > 0 ? (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Trang đã bỏ qua ({skippedPages.length})
              </Text>
              {skippedPages.map((item) => (
                <View
                  key={`${item.page_number}-${item.reason}`}
                  style={[styles.skippedRow, { borderTopColor: colors.border }]}
                >
                  <Text style={[styles.skippedPageText, { color: colors.textPrimary }]}>
                    Trang {item.page_number}
                  </Text>
                  <Text style={[styles.skippedReason, { color: colors.textMuted }]}>
                    {formatSkipReason(item.reason)}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {pages.length > 0 ? (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Ảnh trang đã tách ({pages.length})
              </Text>
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                Chạm vào từng trang để mở ảnh WebP đối chiếu nguồn từ kho lưu trữ.
              </Text>
              <View style={styles.pagesGrid}>
                {pages.map((p) => (
                  <Pressable
                    key={p.pageNumber}
                    accessibilityRole="button"
                    onPress={() =>
                      router.push(
                        `/documents/${doc.id}/viewer?page=${p.pageNumber}` as Href
                      )
                    }
                    style={[
                      styles.pageTile,
                      {
                        backgroundColor: p.isSkipped ? colors.canvas : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pageTileTitle,
                        { color: p.isSkipped ? colors.textMuted : colors.textPrimary },
                      ]}
                    >
                      Trang {p.pageNumber}
                    </Text>
                    <Text
                      style={[
                        styles.pageTileSub,
                        { color: p.isSkipped ? colors.textMuted : colors.primaryDark },
                      ]}
                    >
                      {p.isSkipped ? "Đã bỏ qua" : "Xem trang →"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>
      </ResponsiveContainer>

      <BottomSheetModal
        visible={deleteVisible}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteVisible(false);
        }}
        title="Xóa tài liệu PDF?"
        subtitle={`Tệp "${doc.originalFilename}" và toàn bộ ${totalPages} ảnh trang WebP sẽ bị xóa vĩnh viễn khỏi hệ thống và kho lưu trữ.`}
      >
        {deleteError ? (
          <InfoCallout tone="error" body={deleteError} style={styles.callout} />
        ) : null}
        <View style={styles.sheetRow}>
          <DuoQuizButton
            label="Giữ lại"
            variant="secondary"
            disabled={deleteMutation.isPending}
            onPress={() => setDeleteVisible(false)}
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
