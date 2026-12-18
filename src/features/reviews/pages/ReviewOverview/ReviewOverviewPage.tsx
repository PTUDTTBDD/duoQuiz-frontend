import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import {
  ChevronRight,
  Folder,
  ListChecks,
  Plus,
  Sparkles,
  Trophy,
} from "@/components/ui/Icons/LucideIcons";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import type { QuizSummary } from "@/features/quizzes/api/quizzes.api";
import { useQuizzesListQuery } from "@/features/quizzes/hooks/useQuizzes";
import { formatQuizAchievementSummary } from "@/features/quizzes/utils/attempt-format";
import { useSubjectsQuery } from "@/features/subjects/hooks/useSubjects";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./ReviewOverviewPage.styles";

const PREREQUISITE_STEPS = [
  "Tạo thư mục môn học",
  "Tải tài liệu PDF",
  "Tạo bộ quiz",
] as const;

export function ReviewOverviewPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const quizzesQuery = useQuizzesListQuery();
  const subjectsQuery = useSubjectsQuery();
  const quizzes = quizzesQuery.data ?? [];
  const subjects = subjectsQuery.data ?? [];
  const hasNoSubjects =
    !subjectsQuery.isLoading && !subjectsQuery.isError && subjects.length === 0;

  const renderQuizCard = ({ item }: { item: QuizSummary }) => {
    const isReady = item.status === "READY";
    const isFailed = item.status === "FAILED_LLM";
    const hasBest = (item.attemptStats?.completedCount ?? 0) > 0;

    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/quizzes/${item.id}` as Href)}
        style={[
          styles.quizCard,
          {
            backgroundColor: colors.surface,
            borderColor: isFailed ? colors.error : colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: colors.primaryTintSurface, borderColor: colors.border },
          ]}
        >
          <ListChecks
            size={19}
            strokeWidth={2}
            color={isFailed ? colors.error : colors.primaryDark}
          />
        </View>
        <View style={styles.quizBody}>
          <Text style={[styles.quizTitle, { color: colors.textPrimary }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.quizMeta, { color: colors.textMuted }]} numberOfLines={1}>
            {item.questionCount} câu ·{" "}
            {isReady ? "Sẵn sàng làm bài" : isFailed ? "Tạo thất bại" : "Đang tạo câu hỏi..."}
          </Text>
          {isReady ? (
            <View style={styles.achievementRow}>
              {hasBest ? (
                <Trophy size={13} strokeWidth={2.2} color={colors.primaryDark} />
              ) : null}
              <Text
                style={[
                  styles.achievementText,
                  {
                    color:
                      hasBest || item.attemptStats?.inProgressAttemptId
                        ? colors.primaryDark
                        : colors.textMuted,
                  },
                ]}
                numberOfLines={1}
              >
                {formatQuizAchievementSummary(item.attemptStats)}
              </Text>
            </View>
          ) : null}
        </View>
        <ChevronRight size={18} strokeWidth={2} color={colors.textMuted} />
      </Pressable>
    );
  };

  const stickyHeader = (
    <View
      style={[
        styles.stickyHeader,
        { backgroundColor: colors.canvas, borderBottomColor: colors.border },
      ]}
    >
      <Text style={[styles.overline, { color: colors.primaryDark }]}>LÀM QUIZ & ÔN TẬP</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Phòng luyện trắc nghiệm</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Tạo bộ quiz mới từ slide PDF theo yêu cầu của bạn hoặc mở lại các bộ quiz đã tạo.
      </Text>

      {hasNoSubjects ? (
        <View
          style={[
            styles.ctaCard,
            { backgroundColor: colors.surface, borderColor: colors.primary },
          ]}
        >
          <View style={styles.prerequisiteHeader}>
            <View
              style={[
                styles.prerequisiteIconWrap,
                { backgroundColor: colors.primarySoft, borderColor: colors.border },
              ]}
            >
              <Folder size={20} strokeWidth={2} color={colors.primaryDark} />
            </View>
            <View style={styles.prerequisiteTitleWrap}>
              <Text style={[styles.ctaTitle, { color: colors.textPrimary }]}>
                Cần tạo thư mục môn học trước
              </Text>
              <Text style={[styles.prerequisiteBadgeText, { color: colors.primaryDark }]}>
                Bước bắt buộc trước khi tạo quiz
              </Text>
            </View>
          </View>

          <Text style={[styles.ctaDesc, { color: colors.textSecondary }]}>
            Bạn chưa tạo thư mục cho môn học nào. Hãy tạo ít nhất một thư mục chứa môn học và tải
            tài liệu PDF vào đó trước khi tạo bộ quiz.
          </Text>

          <View style={styles.stepsRow}>
            {PREREQUISITE_STEPS.map((stepLabel, index) => {
              const isCurrentStep = index === 0;
              return (
                <View
                  key={stepLabel}
                  style={[
                    styles.stepChip,
                    {
                      backgroundColor: isCurrentStep
                        ? colors.primaryTintSurface
                        : colors.canvas,
                      borderColor: isCurrentStep ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.stepChipText,
                      { color: isCurrentStep ? colors.primaryDark : colors.textMuted },
                    ]}
                    numberOfLines={1}
                  >
                    {index + 1}. {stepLabel}
                  </Text>
                </View>
              );
            })}
          </View>

          <DuoQuizButton
            label="Tạo thư mục môn học ngay"
            variant="primary"
            leftIcon={<Plus size={18} strokeWidth={2.2} color={colors.onPrimary} />}
            onPress={() => router.push("/subjects/create" as Href)}
          />
        </View>
      ) : (
        <View
          style={[
            styles.ctaCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.ctaTitle, { color: colors.textPrimary }]}>
            Tạo bộ quiz bám nguồn slide
          </Text>
          <Text style={[styles.ctaDesc, { color: colors.textSecondary }]}>
            Chọn tài liệu PDF, số câu 1–25, chế độ làm bài và nhập yêu cầu trong ô chat để AI sinh
            câu hỏi đúng trọng tâm ôn thi.
          </Text>
          <DuoQuizButton
            label={subjectsQuery.isLoading ? "Đang kiểm tra môn học..." : "Tạo bộ quiz mới"}
            variant="primary"
            loading={subjectsQuery.isLoading}
            disabled={subjectsQuery.isLoading}
            leftIcon={<Sparkles size={18} strokeWidth={2} color={colors.onPrimary} />}
            onPress={() => router.push("/quizzes/configure" as Href)}
          />
        </View>
      )}

      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
        BỘ QUIZ GẦN ĐÂY ({quizzes.length})
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor: colors.canvas }]}
    >
      <ResponsiveContainer variant="content" style={{ flex: 1 }} contentStyle={{ flex: 1 }}>
        {stickyHeader}
        {quizzesQuery.isLoading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.quizMeta, { color: colors.textSecondary }]}>
              Đang tải danh sách bộ quiz...
            </Text>
          </View>
        ) : (
          <FlatList
            style={styles.listFlex}
            data={quizzes}
            keyExtractor={(item) => item.id}
            renderItem={renderQuizCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={quizzesQuery.isRefetching || subjectsQuery.isRefetching}
                onRefresh={() => {
                  void Promise.all([quizzesQuery.refetch(), subjectsQuery.refetch()]);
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
                {hasNoSubjects ? (
                  <>
                    <Folder size={30} strokeWidth={1.8} color={colors.primary} />
                    <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                      Chưa có thư mục môn học và bộ quiz
                    </Text>
                    <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                      Sau khi tạo thư mục môn học ở trên và tải lên tài liệu PDF, bạn có thể tạo bộ
                      quiz đầu tiên tại đây.
                    </Text>
                  </>
                ) : (
                  <>
                    <ListChecks size={30} strokeWidth={1.8} color={colors.primary} />
                    <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                      Chưa có bộ quiz nào
                    </Text>
                    <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                      Hãy bấm “Tạo bộ quiz mới” ở trên hoặc vào một môn học có tài liệu PDF sẵn sàng
                      để bắt đầu phiên ôn 5 phút đầu tiên.
                    </Text>
                  </>
                )}
              </View>
            }
          />
        )}
      </ResponsiveContainer>
    </SafeAreaView>
  );
}
