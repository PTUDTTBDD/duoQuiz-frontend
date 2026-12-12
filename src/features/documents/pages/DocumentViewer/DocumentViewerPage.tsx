import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { ArrowLeft, ChevronLeft, ChevronRight } from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { useDocumentPageQuery } from "@/features/documents/hooks/useDocuments";
import { formatSkipReason } from "@/lib/file-validation";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./DocumentViewerPage.styles";

interface DocumentViewerPageProps {
  documentId: string;
  initialPage: number;
}

export function DocumentViewerPage({ documentId, initialPage }: DocumentViewerPageProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [currentPage, setCurrentPage] = useState(initialPage > 0 ? initialPage : 1);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setCurrentPage(initialPage > 0 ? initialPage : 1);
  }, [initialPage]);

  const pageQuery = useDocumentPageQuery(documentId, currentPage);
  const page = pageQuery.data?.page;

  useEffect(() => {
    setImageError(false);
  }, [page?.imageUrl]);

  const aspectRatio =
    page && page.width > 0 && page.height > 0 ? page.width / page.height : 16 / 9;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
          <Text style={[styles.backText, { color: colors.primaryDark }]}>Quay lại</Text>
        </Pressable>
        <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
          Trang {currentPage}
        </Text>
        <View style={{ width: 68 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer variant="content">
          {page?.isSkipped ? (
            <InfoCallout
              title="Trang này đã bị bỏ qua khi sinh quiz"
              body={formatSkipReason(page.skipReason)}
              style={styles.callout}
            />
          ) : null}

          {pageQuery.isLoading ? (
            <View
              style={[
                styles.imageCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.backText, { color: colors.textSecondary, marginTop: 8 }]}>
                Đang tải ảnh trang WebP...
              </Text>
            </View>
          ) : pageQuery.error || !page ? (
            <>
              <InfoCallout
                tone="error"
                title="Không tải được ảnh trang"
                body={
                  pageQuery.error instanceof ApiClientError
                    ? pageQuery.error.message
                    : "Không thể lấy đường dẫn ảnh trang từ kho lưu trữ."
                }
                style={styles.callout}
              />
              <DuoQuizButton
                label="Thử tải lại"
                variant="primary"
                onPress={() => {
                  void pageQuery.refetch();
                }}
              />
            </>
          ) : (
            <>
              <View
                style={[
                  styles.imageCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Image
                  source={{ uri: page.imageUrl }}
                  resizeMode="contain"
                  onLoadStart={() => setImageLoading(true)}
                  onLoadEnd={() => setImageLoading(false)}
                  onError={() => {
                    setImageLoading(false);
                    setImageError(true);
                  }}
                  style={[styles.pageImage, { aspectRatio }]}
                />
                {imageLoading ? (
                  <View style={styles.overlayLoader}>
                    <ActivityIndicator size="large" color={colors.primary} />
                  </View>
                ) : null}
              </View>

              {imageError ? (
                <View style={{ marginTop: 14 }}>
                  <InfoCallout
                    tone="error"
                    title="Ảnh không hiển thị được"
                    body="Đường dẫn ảnh ngắn hạn có thể đã hết hạn hoặc bị chặn mạng. Bấm Làm mới để xin link ảnh mới."
                    style={styles.callout}
                  />
                  <DuoQuizButton
                    label="Làm mới đường dẫn ảnh"
                    variant="secondary"
                    onPress={() => {
                      setImageError(false);
                      void pageQuery.refetch();
                    }}
                  />
                </View>
              ) : null}
            </>
          )}
        </ResponsiveContainer>
      </ScrollView>

      <View
        style={[
          styles.footerBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          disabled={!page?.previousPageNumber}
          onPress={() => {
            if (page?.previousPageNumber) setCurrentPage(page.previousPageNumber);
          }}
          style={[
            styles.navBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: page?.previousPageNumber ? 1 : 0.4,
            },
          ]}
        >
          <ChevronLeft size={18} strokeWidth={2} color={colors.primaryDark} />
          <Text style={[styles.navBtnText, { color: colors.primaryDark }]}>Trang trước</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={!page?.nextPageNumber}
          onPress={() => {
            if (page?.nextPageNumber) setCurrentPage(page.nextPageNumber);
          }}
          style={[
            styles.navBtn,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primary,
              opacity: page?.nextPageNumber ? 1 : 0.4,
            },
          ]}
        >
          <Text style={[styles.navBtnText, { color: colors.primaryDark }]}>Trang sau</Text>
          <ChevronRight size={18} strokeWidth={2} color={colors.primaryDark} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
