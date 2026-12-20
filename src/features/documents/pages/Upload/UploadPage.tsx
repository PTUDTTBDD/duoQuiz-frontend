import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import { useRouter, type Href } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Plus,
  Upload,
  X,
} from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { KeyboardAwareScrollView } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { documentKeys, useDocumentLimitsQuery } from "@/features/documents/hooks/useDocuments";
import {
  runSequentialPdfUploadQueue,
  type SelectedPdfAsset,
  type SequentialUploadController,
  type UploadQueueItemState,
} from "@/features/documents/services/pdf-upload.service";
import { useSubjectsQuery } from "@/features/subjects/hooks/useSubjects";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import { formatFileSize, MAX_PDF_PAGES, validatePdfFile } from "@/lib/file-validation";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./UploadPage.styles";

interface UploadPageProps {
  initialSubjectId?: string;
}

export function UploadPage({ initialSubjectId }: UploadPageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useAppTheme();
  const subjectsQuery = useSubjectsQuery();
  const subjects = useMemo(() => subjectsQuery.data ?? [], [subjectsQuery.data]);
  const { data: limits } = useDocumentLimitsQuery();
  const maxPdfPages = limits?.maxPdfPages ?? MAX_PDF_PAGES;

  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId ?? "");
  const [queue, setQueue] = useState<UploadQueueItemState[]>([]);
  const [invalidMessages, setInvalidMessages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [batchFinished, setBatchFinished] = useState(false);
  const uploadControllerRef = useRef<SequentialUploadController | null>(null);

  useEffect(() => {
    if (initialSubjectId) {
      setSelectedSubjectId(initialSubjectId);
    } else if (!selectedSubjectId && subjects.length > 0) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [initialSubjectId, selectedSubjectId, subjects]);

  const handlePickFiles = async () => {
    if (isUploading) return;
    setInvalidMessages([]);

    const picked = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      multiple: true,
      // Android: giữ nguyên content:// URI để expo-file-system v58 stream trực tiếp trên cả Expo Go và Release APK
      copyToCacheDirectory: Platform.OS !== "android",
    });

    if (picked.canceled || !picked.assets?.length) {
      return;
    }

    const nextValid: UploadQueueItemState[] = [];
    const nextInvalid: string[] = [];

    for (const raw of picked.assets) {
      const name = raw.name || "document.pdf";
      const validation = validatePdfFile({
        name,
        mimeType: raw.mimeType ?? null,
        size: raw.size ?? null,
      });

      if (!validation.valid) {
        nextInvalid.push(`${name}: ${validation.reason ?? "Tệp không hợp lệ."}`);
        continue;
      }

      const webFile = (raw as { file?: Blob }).file ?? null;
      const asset: SelectedPdfAsset = {
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        uri: raw.uri,
        size: typeof raw.size === "number" ? raw.size : null,
        mimeType: raw.mimeType ?? "application/pdf",
        webFile,
      };
      nextValid.push({
        asset,
        status: "pending",
        progress: 0,
        document: null,
        errorMessage: null,
      });
    }

    setInvalidMessages(nextInvalid);
    if (nextValid.length > 0) {
      setBatchFinished(false);
      setQueue((prev) => {
        const cleanPrev = prev.filter((item) => item.status === "pending");
        return [...cleanPrev, ...nextValid];
      });
    }
  };

  const handleRemoveItem = (localId: string) => {
    if (isUploading) return;
    setQueue((prev) => prev.filter((item) => item.asset.localId !== localId));
  };

  const handleStartUpload = async () => {
    if (!selectedSubjectId || queue.length === 0 || isUploading) return;

    const assetsToUpload = queue
      .filter((item) => item.status === "pending" || item.status === "failed" || item.status === "cancelled")
      .map((item) => item.asset);

    if (assetsToUpload.length === 0) return;

    setIsUploading(true);
    setBatchFinished(false);
    setInvalidMessages([]);

    const { promise, controller } = runSequentialPdfUploadQueue(
      selectedSubjectId,
      assetsToUpload,
      (localId, patch) => {
        setQueue((prev) =>
          prev.map((item) =>
            item.asset.localId === localId ? { ...item, ...patch } : item
          )
        );
      }
    );

    uploadControllerRef.current = controller;
    const finalResults = await promise;
    uploadControllerRef.current = null;
    setIsUploading(false);
    setBatchFinished(true);

    void queryClient.invalidateQueries({ queryKey: documentKeys.bySubject(selectedSubjectId) });

    // Nếu tải đúng 1 tệp và đã đưa vào hàng đợi xử lý thành công -> mở thẳng màn tiến độ (S06)
    const queuedItems = finalResults.filter((item) => item.status === "queued" && item.document);
    const failedCount = finalResults.filter((item) => item.status === "failed").length;
    const cancelledCount = finalResults.filter((item) => item.status === "cancelled").length;
    if (queuedItems.length > 0) {
      void trackEvent("pdf_upload_completed", {
        total_files: assetsToUpload.length,
        queued_count: queuedItems.length,
        failed_count: failedCount,
        cancelled_count: cancelledCount,
      });
    } else if (failedCount > 0) {
      void trackEvent("pdf_upload_failed", {
        total_files: assetsToUpload.length,
        failed_count: failedCount,
      });
    }
    if (assetsToUpload.length === 1 && queuedItems.length === 1 && queuedItems[0].document) {
      router.replace(`/documents/${queuedItems[0].document.id}/status` as Href);
    }
  };

  const handleCancelUpload = async () => {
    await uploadControllerRef.current?.cancelCurrentAndRemaining();
  };

  const pendingOrRetryCount = queue.filter(
    (item) => item.status === "pending" || item.status === "failed" || item.status === "cancelled"
  ).length;
  const queuedSuccessCount = queue.filter((item) => item.status === "queued").length;

  const getStatusText = (item: UploadQueueItemState) => {
    switch (item.status) {
      case "pending":
        return "Sẵn sàng tải lên";
      case "uploading":
        return `Đang tải lên kho lưu trữ (${item.progress}%)...`;
      case "processing":
        return "Đang kích hoạt phân tích & OCR...";
      case "queued":
        return "Đã đưa vào hàng đợi xử lý";
      case "cancelled":
        return "Đã hủy";
      case "failed":
        return "Tải lên thất bại";
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <KeyboardAwareScrollView contentContainerStyle={styles.scrollContent}>
        <ResponsiveContainer variant="form">
          <Pressable
            accessibilityRole="button"
            disabled={isUploading}
            onPress={() =>
              safeGoBack(
                router,
                (selectedSubjectId ? `/subjects/${selectedSubjectId}` : "/(tabs)/subjects") as Href
              )
            }
            style={styles.backButton}
          >
            <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
            <Text style={[styles.backLabel, { color: colors.primaryDark }]}>Quay lại</Text>
          </Pressable>

          <Text style={[styles.overline, { color: colors.primaryDark }]}>TẢI TÀI LIỆU PDF</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Thêm slide bài giảng</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Chọn 1 hoặc nhiều tệp PDF (tối đa 25 MB, {maxPdfPages} trang/tệp). Hệ thống sẽ tải trực tiếp lên
            kho lưu trữ và xử lý nền tuần tự.
          </Text>

          {!initialSubjectId && subjects.length > 0 ? (
            <View style={styles.subjectPickerBox}>
              <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
                Chọn môn học đích
              </Text>
              <View style={styles.subjectChips}>
                {subjects.map((subj) => {
                  const active = subj.id === selectedSubjectId;
                  return (
                    <Pressable
                      key={subj.id}
                      disabled={isUploading}
                      onPress={() => setSelectedSubjectId(subj.id)}
                      style={[
                        styles.subjectChip,
                        {
                          backgroundColor: active ? colors.primarySoft : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.subjectChipText,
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

          {!subjectsQuery.isLoading && !selectedSubjectId && subjects.length === 0 ? (
            <View style={styles.callout}>
              <InfoCallout
                tone="error"
                title="Chưa có thư mục môn học nào"
                body="Bạn cần tạo ít nhất một thư mục chứa môn học trước khi tải slide PDF lên."
                style={styles.callout}
              />
              <DuoQuizButton
                label="Tạo thư mục môn học ngay"
                variant="primary"
                leftIcon={<Plus size={18} strokeWidth={2.2} color={colors.onPrimary} />}
                onPress={() => router.push("/subjects/create" as Href)}
              />
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            disabled={isUploading || !selectedSubjectId}
            onPress={() => {
              void handlePickFiles();
            }}
            style={[
              styles.pickerCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.primary,
                opacity: isUploading || !selectedSubjectId ? 0.6 : 1,
              },
            ]}
          >
            <View style={[styles.pickerIconWrap, { backgroundColor: colors.primarySoft }]}>
              <Upload size={26} strokeWidth={2} color={colors.primaryDark} />
            </View>
            <Text style={[styles.pickerTitle, { color: colors.textPrimary }]}>
              Chạm để chọn tệp PDF từ thiết bị
            </Text>
            <Text style={[styles.pickerHint, { color: colors.textSecondary }]}>
              Chỉ hỗ trợ định dạng .pdf • Tối đa 25 MB/tệp • Có thể chọn nhiều tệp cùng lúc
            </Text>
          </Pressable>

          {invalidMessages.length > 0 ? (
            <InfoCallout
              tone="error"
              title="Một số tệp không hợp lệ đã bị bỏ qua"
              body={invalidMessages.join("\n")}
              style={styles.callout}
            />
          ) : null}

          {batchFinished && queue.length > 1 ? (
            <InfoCallout
              tone={queuedSuccessCount > 0 ? "success" : "error"}
              title={`Hoàn tất hàng đợi tải lên (${queuedSuccessCount}/${queue.length} tệp)`}
              body={
                queuedSuccessCount > 0
                  ? "Các tệp hợp lệ đã được đưa vào hàng đợi Docling OCR. Chạm vào từng tệp để theo dõi tiến độ hoặc quay về danh sách môn học."
                  : "Chưa có tệp nào tải lên thành công. Hãy kiểm tra lỗi từng tệp và thử lại."
              }
              style={styles.callout}
            />
          ) : null}

          {queue.length > 0 ? (
            <View style={styles.queueList}>
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                DANH SÁCH TỆP ĐÃ CHỌN ({queue.length})
              </Text>
              {queue.map((item) => {
                const isFailed = item.status === "failed";
                const isQueued = item.status === "queued";
                const progressColor = isFailed
                  ? colors.error
                  : isQueued
                    ? colors.success
                    : colors.primary;

                return (
                  <View
                    key={item.asset.localId}
                    style={[
                      styles.queueCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: isFailed
                          ? colors.error
                          : isQueued
                            ? colors.success
                            : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.queueTopRow}>
                      {isQueued ? (
                        <CheckCircle2 size={20} strokeWidth={2} color={colors.success} />
                      ) : isFailed ? (
                        <AlertTriangle size={20} strokeWidth={2} color={colors.error} />
                      ) : (
                        <FileText size={20} strokeWidth={2} color={colors.primaryDark} />
                      )}

                      <Pressable
                        disabled={!isQueued || !item.document}
                        onPress={() => {
                          if (item.document) {
                            router.push(`/documents/${item.document.id}/status` as Href);
                          }
                        }}
                        style={styles.queueBody}
                      >
                        <Text
                          style={[styles.queueFileName, { color: colors.textPrimary }]}
                          numberOfLines={2}
                        >
                          {item.asset.name}
                        </Text>
                        <Text style={[styles.queueMeta, { color: colors.textSecondary }]}>
                          {formatFileSize(item.asset.size)}
                        </Text>
                      </Pressable>

                      {!isUploading && !isQueued ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Xóa ${item.asset.name} khỏi hàng đợi`}
                          onPress={() => handleRemoveItem(item.asset.localId)}
                          style={styles.removeBtn}
                        >
                          <X size={18} strokeWidth={2} color={colors.textMuted} />
                        </Pressable>
                      ) : null}
                    </View>

                    {item.status !== "pending" ? (
                      <View
                        style={[styles.progressTrack, { backgroundColor: colors.primarySoft }]}
                      >
                        <View
                          style={[
                            styles.progressFill,
                            {
                              width: `${Math.max(4, Math.min(100, item.progress))}%`,
                              backgroundColor: progressColor,
                            },
                          ]}
                        />
                      </View>
                    ) : null}

                    <View style={styles.statusRow}>
                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: isFailed
                              ? colors.error
                              : isQueued
                                ? colors.success
                                : colors.textSecondary,
                          },
                        ]}
                      >
                        {item.errorMessage || getStatusText(item)}
                      </Text>
                      {isQueued && item.document ? (
                        <Pressable
                          onPress={() =>
                            router.push(`/documents/${item.document!.id}/status` as Href)
                          }
                        >
                          <Text style={[styles.statusText, { color: colors.primaryDark }]}>
                            Xem tiến độ →
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}

          <View style={styles.actions}>
            {isUploading ? (
              <DuoQuizButton
                label="Hủy tải lên"
                variant="danger"
                onPress={() => {
                  void handleCancelUpload();
                }}
              />
            ) : (
              <>
                {pendingOrRetryCount > 0 ? (
                  <DuoQuizButton
                    label={`Tải lên ${pendingOrRetryCount} tệp PDF`}
                    variant="primary"
                    disabled={!selectedSubjectId}
                    onPress={() => {
                      void handleStartUpload();
                    }}
                  />
                ) : null}
                {batchFinished && queuedSuccessCount > 0 && selectedSubjectId ? (
                  <DuoQuizButton
                    label="Xem danh sách tài liệu của môn"
                    variant={pendingOrRetryCount > 0 ? "secondary" : "primary"}
                    onPress={() => router.replace(`/subjects/${selectedSubjectId}` as Href)}
                  />
                ) : null}
              </>
            )}
          </View>
        </ResponsiveContainer>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
