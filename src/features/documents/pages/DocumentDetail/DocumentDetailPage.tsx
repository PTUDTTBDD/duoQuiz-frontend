import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { BottomSheetModal } from "@/components/ui/BottomSheetModal/BottomSheetModal";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import {
  ArrowLeft,
  Sparkles,
  Trash2,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { isDocumentInProgress } from "@/features/documents/api/documents.api";
import {
  useDeleteDocumentMutation,
  useDocumentDetailQuery,
} from "@/features/documents/hooks/useDocuments";
import { formatFileSize, formatSkipReason } from "@/lib/file-validation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./DocumentDetailPage.styles";

export function DocumentDetailPage({ documentId }: { documentId: string }) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const detailQuery = useDocumentDetailQuery(documentId);
  const doc = detailQuery.data?.document;
  const pages = detailQuery.data?.pages ?? [];
  const deleteMutation = useDeleteDocumentMutation(doc?.subjectId);

  const [deleteVisible, setDeleteVisible] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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
              onPress={() => router.back()}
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

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="content">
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
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.overline, { color: colors.primaryDark }]}>CHI TIẾT TÀI LIỆU</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {doc.originalFilename}
            </Text>
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              Dung lượng: {formatFileSize(doc.sizeBytes)}
            </Text>

            <View style={styles.statsRow}>
              <View
                style={[
                  styles.pill,
                  {
                    backgroundColor:
                      doc.status === "READY" ? colors.successSoft : colors.primarySoft,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: doc.status === "READY" ? colors.success : colors.primaryDark },
                  ]}
                >
                  {doc.status === "READY" ? "Sẵn sàng" : doc.status}
                </Text>
              </View>
              <View style={[styles.pill, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.pillText, { color: colors.primaryDark }]}>
                  {totalPages} trang tổng cộng
                </Text>
              </View>
              <View style={[styles.pill, { backgroundColor: colors.successSoft }]}>
                <Text style={[styles.pillText, { color: colors.success }]}>
                  {usablePages} trang khả dụng
                </Text>
              </View>
              {skippedPages.length > 0 ? (
                <View style={[styles.pill, { backgroundColor: colors.warningSoft }]}>
                  <Text style={[styles.pillText, { color: colors.warning }]}>
                    {skippedPages.length} trang bỏ qua
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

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

            <DuoQuizButton
              label="Xóa tài liệu"
              variant="danger"
              disabled={inProgress}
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
                Trang ít chữ / bị bỏ qua ({skippedPages.length})
              </Text>
              {skippedPages.map((item) => (
                <View
                  key={`${item.page_number}-${item.reason}`}
                  style={[styles.skippedRow, { borderTopColor: colors.border }]}
                >
                  <View style={[styles.pill, { backgroundColor: colors.warningSoft }]}>
                    <Text style={[styles.pillText, { color: colors.warning }]}>
                      Trang {item.page_number}
                    </Text>
                  </View>
                  <Text style={[styles.skippedReason, { color: colors.textSecondary }]}>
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
                Xem ảnh trang đã tách ({pages.length})
              </Text>
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                Chạm vào từng trang để mở ảnh WebP đối chiếu nguồn từ Cloudflare R2.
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
                        backgroundColor: p.isSkipped
                          ? colors.warningSoft
                          : colors.primaryTintSurface,
                        borderColor: p.isSkipped ? colors.warning : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.pageTileTitle, { color: colors.textPrimary }]}>
                      Trang {p.pageNumber}
                    </Text>
                    <Text
                      style={[
                        styles.pageTileSub,
                        { color: p.isSkipped ? colors.warning : colors.primaryDark },
                      ]}
                    >
                      {p.isSkipped ? "Bỏ qua" : "Xem WebP →"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </ResponsiveContainer>
      </ScrollView>

      <BottomSheetModal
        visible={deleteVisible}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteVisible(false);
        }}
        title="Xóa tài liệu PDF?"
        subtitle={`Tệp "${doc.originalFilename}" và toàn bộ ${totalPages} ảnh trang WebP sẽ bị xóa vĩnh viễn khỏi PostgreSQL và Cloudflare R2.`}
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
