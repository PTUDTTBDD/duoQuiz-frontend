import { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Trash2,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import {
  isDocumentDraftUpload,
  isDocumentInProgress,
} from "@/features/documents/api/documents.api";
import {
  documentKeys,
  useDeleteDocumentMutation,
  useDocumentStatusQuery,
  useRetryProcessDocumentMutation,
} from "@/features/documents/hooks/useDocuments";
import { formatFileSize, formatSkipReason } from "@/lib/file-validation";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./DocumentStatusPage.styles";

const PIPELINE_STEPS = [
  { key: "RENDERING", label: "Tách ảnh trang WebP độ nét cao" },
  { key: "PARSING", label: "Phân tích Markdown, OCR, bảng biểu & cắt hình vẽ" },
  { key: "UPLOADING", label: "Lưu ảnh trang & hình minh họa lên kho lưu trữ" },
  { key: "READY", label: "Hoàn tất, sẵn sàng tạo câu hỏi bám nguồn" },
] as const;

function getStepRank(status: string, stage?: string): number {
  if (status === "READY") return 4;
  if (status === "QUEUED") return 0;
  switch (stage) {
    case "DOWNLOADING":
    case "PREPARING":
    case "RENDERING_PAGES":
      return 0;
    case "PARSING_CONTENT":
      return 1;
    case "UPLOADING_ASSETS":
    case "SAVING_RESULT":
      return 2;
    case "READY":
      return 4;
    default:
      return status === "PARSING" ? 1 : 0;
  }
}

export function DocumentStatusPage({ documentId }: { documentId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useAppTheme();

  const statusQuery = useDocumentStatusQuery(documentId);
  const doc = statusQuery.data?.document;
  const rawProgress = statusQuery.data?.progress ?? 0;
  const stage = statusQuery.data?.stage;
  const stageLabel = statusQuery.data?.stageLabel;
  const processedPages = statusQuery.data?.processedPages ?? 0;
  const liveTotalPages = statusQuery.data?.totalPages ?? 0;

  const animatedProgress = useRef(new Animated.Value(rawProgress)).current;
  const retryMutation = useRetryProcessDocumentMutation(doc?.subjectId);
  const deleteMutation = useDeleteDocumentMutation(doc?.subjectId);

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: Math.max(0, Math.min(100, rawProgress)),
      duration: 380,
      useNativeDriver: false,
    }).start();
  }, [animatedProgress, rawProgress]);

  useEffect(() => {
    if (!doc) return;
    if (doc.status === "READY" || doc.status === "FAILED_PARSING") {
      void queryClient.invalidateQueries({ queryKey: documentKeys.bySubject(doc.subjectId) });
      void queryClient.invalidateQueries({ queryKey: documentKeys.detail(doc.id) });
    }
  }, [doc, queryClient]);

  const handleRetry = async () => {
    if (!doc) return;
    try {
      await retryMutation.mutateAsync(doc.id);
    } catch {
      // Lỗi hiển thị qua retryMutation.error
    }
  };

  const handleDeleteDraft = async () => {
    if (!doc) return;
    try {
      await deleteMutation.mutateAsync(doc.id);
      router.replace(`/subjects/${doc.subjectId}` as Href);
    } catch {
      // Lỗi hiển thị qua deleteMutation.error
    }
  };

  if (statusQuery.isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Đang tải trạng thái xử lý tài liệu...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (statusQuery.error || !doc) {
    const errMsg =
      statusQuery.error instanceof ApiClientError
        ? statusQuery.error.message
        : "Không thể tải trạng thái tài liệu.";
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
            <InfoCallout tone="error" title="Không tải được trạng thái" body={errMsg} style={styles.callout} />
            <DuoQuizButton
              label="Thử tải lại"
              variant="primary"
              onPress={() => {
                void statusQuery.refetch();
              }}
            />
          </ResponsiveContainer>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const inProgress = isDocumentInProgress(doc.status);
  const isDraft = isDocumentDraftUpload(doc.status);
  const isReady = doc.status === "READY";
  const isFailed = doc.status === "FAILED_PARSING";
  const totalPages = doc.pageCount ?? liveTotalPages;
  const skippedPages = Array.isArray(doc.skippedPages) ? doc.skippedPages : [];
  const usablePages = Math.max(0, totalPages - skippedPages.length);
  const currentRank = getStepRank(doc.status, stage);

  const animatedWidth = animatedProgress.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="form">
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace(`/subjects/${doc.subjectId}` as Href)}
            style={styles.backButton}
          >
            <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Về môn học</Text>
          </Pressable>

          <Text style={[styles.overline, { color: colors.primaryDark }]}>XỬ LÝ TÀI LIỆU PDF</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
            {doc.originalFilename}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {formatFileSize(doc.sizeBytes)} ·{" "}
            {isReady
              ? "Tài liệu đã sẵn sàng."
              : isFailed
                ? "Xử lý gặp sự cố."
                : isDraft
                  ? "Tải lên bị gián đoạn trước khi hoàn tất."
                  : liveTotalPages > 0
                    ? `Đang xử lý (${processedPages}/${liveTotalPages} trang)...`
                    : "Đang tự động cập nhật tiến độ thực..."}
          </Text>

          {isDraft ? (
            <>
              <InfoCallout
                tone="error"
                title="Chưa hoàn tất tải tệp lên kho lưu trữ"
                body="Quá trình tải tệp PDF trước đó đã bị gián đoạn nên tài liệu chưa được đưa vào hàng đợi xử lý. Bạn hãy xóa bản ghi này và tải lại tệp."
                style={styles.callout}
              />
              {deleteMutation.error ? (
                <InfoCallout
                  tone="error"
                  body={
                    deleteMutation.error instanceof ApiClientError
                      ? deleteMutation.error.message
                      : "Không thể xóa bản ghi này."
                  }
                  style={styles.callout}
                />
              ) : null}
              <View style={styles.actions}>
                <DuoQuizButton
                  label="Xóa bản ghi chưa hoàn tất"
                  variant="danger"
                  loading={deleteMutation.isPending}
                  leftIcon={<Trash2 size={18} strokeWidth={2} color={colors.onPrimary} />}
                  onPress={() => {
                    void handleDeleteDraft();
                  }}
                />
                <DuoQuizButton
                  label="Tải lại tệp PDF"
                  variant="secondary"
                  onPress={() =>
                    router.replace({
                      pathname: "/upload",
                      params: { subjectId: doc.subjectId },
                    } as Href)
                  }
                />
              </View>
            </>
          ) : (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: isFailed ? colors.error : colors.border,
                },
              ]}
            >
              <View style={styles.progressHeader}>
                <Text style={[styles.progressTitle, { color: colors.textPrimary }]}>
                  {isReady
                    ? "Xử lý hoàn tất"
                    : isFailed
                      ? "Xử lý thất bại"
                      : "Tiến độ phân tích"}
                </Text>
                <Text
                  style={[
                    styles.progressPercent,
                    { color: isFailed ? colors.error : colors.primaryDark },
                  ]}
                >
                  {rawProgress}%
                </Text>
              </View>

              <View style={[styles.progressTrack, { backgroundColor: colors.primarySoft }]}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: animatedWidth,
                      backgroundColor: isFailed ? colors.error : colors.primary,
                    },
                  ]}
                />
              </View>

              {inProgress && stageLabel ? (
                <Text style={[styles.liveStageText, { color: colors.textSecondary }]}>
                  {stageLabel}
                </Text>
              ) : null}

              <View style={styles.stepsList}>
                {PIPELINE_STEPS.map((step, index) => {
                  const completed = isReady || index < currentRank;
                  const active = inProgress && index === currentRank;
                  const dotColor = completed
                    ? colors.primaryDark
                    : active
                      ? colors.primary
                      : colors.border;

                  return (
                    <View key={step.key} style={styles.stepRow}>
                      {completed ? (
                        <CheckCircle2 size={16} strokeWidth={2.2} color={colors.primaryDark} />
                      ) : active ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <View style={[styles.stepDot, { backgroundColor: dotColor }]} />
                      )}
                      <Text
                        style={[
                          styles.stepText,
                          {
                            color:
                              completed || active ? colors.textPrimary : colors.textMuted,
                            fontWeight: active ? "600" : "400",
                          },
                        ]}
                      >
                        {step.label}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {isReady ? (
            <>
              <View
                style={[
                  styles.metricsStrip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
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

              {usablePages === 0 ? (
                <InfoCallout
                  tone="error"
                  title="Không đủ nội dung để tạo câu hỏi"
                  body="Toàn bộ các trang trong tệp PDF này đều trống hoặc thuộc mục lục/lời kết. Bạn hãy thử tải tệp tài liệu có nội dung học tập."
                  style={styles.callout}
                />
              ) : null}

              {skippedPages.length > 0 ? (
                <View
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.progressTitle, { color: colors.textPrimary }]}>
                    Các trang đã bỏ qua ({skippedPages.length})
                  </Text>
                  <Text style={[styles.subtitle, { color: colors.textMuted, marginBottom: 0 }]}>
                    Chỉ các trang trống, mục lục hoặc cảm ơn/Q&A được bỏ qua để tránh nhiễu khi sinh quiz:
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

              <View style={styles.actions}>
                {usablePages > 0 ? (
                  <DuoQuizButton
                    label="Tạo bộ quiz ngay"
                    variant="primary"
                    leftIcon={<Sparkles size={18} strokeWidth={2} color={colors.onPrimary} />}
                    onPress={() =>
                      router.replace({
                        pathname: "/quizzes/configure",
                        params: { subjectId: doc.subjectId, documentId: doc.id },
                      } as Href)
                    }
                  />
                ) : (
                  <DuoQuizButton
                    label="Tải tệp PDF khác"
                    variant="primary"
                    onPress={() =>
                      router.replace({
                        pathname: "/upload",
                        params: { subjectId: doc.subjectId },
                      } as Href)
                    }
                  />
                )}
                <DuoQuizButton
                  label="Xem chi tiết & ảnh trang đã tách"
                  variant="secondary"
                  onPress={() => router.replace(`/documents/${doc.id}` as Href)}
                />
              </View>
            </>
          ) : null}

          {isFailed ? (
            <>
              <InfoCallout
                tone="error"
                title="Không thể hoàn tất phân tích PDF"
                body={
                  doc.error?.message ||
                  "Đã xảy ra lỗi khi đọc hoặc OCR tệp PDF. Bạn có thể bấm Thử xử lý lại hoặc tải lên một tệp PDF khác."
                }
                style={styles.callout}
              />
              {retryMutation.error ? (
                <InfoCallout
                  tone="error"
                  body={
                    retryMutation.error instanceof ApiClientError
                      ? retryMutation.error.message
                      : "Không thể gửi yêu cầu xử lý lại."
                  }
                  style={styles.callout}
                />
              ) : null}
              <View style={styles.actions}>
                <DuoQuizButton
                  label="Thử xử lý lại"
                  variant="primary"
                  loading={retryMutation.isPending}
                  onPress={() => {
                    void handleRetry();
                  }}
                />
                <DuoQuizButton
                  label="Tải tệp PDF khác"
                  variant="secondary"
                  onPress={() =>
                    router.replace({
                      pathname: "/upload",
                      params: { subjectId: doc.subjectId },
                    } as Href)
                  }
                />
              </View>
            </>
          ) : null}
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
