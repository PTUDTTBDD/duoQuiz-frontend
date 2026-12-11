import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { CourseCard } from "@/components/ui/CourseCard/CourseCard";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { ReviewSummaryCard } from "@/components/ui/ReviewSummaryCard/ReviewSummaryCard";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useSubjectsQuery } from "@/features/subjects/hooks/useSubjects";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./HomePage.styles";

export function HomePage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();
  const user = useAuthStore((state) => state.user);
  const { data: subjects = [] } = useSubjectsQuery();

  const recentSubjects = subjects.slice(0, 4);
  const firstName = user?.fullName?.trim().split(/\s+/).slice(-1)[0] ?? null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="content" contentStyle={{ gap: 20 }}>
          <View style={styles.header}>
            <Text style={[styles.overline, { color: colors.primaryDark }]}>DUOQUIZ</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {firstName ? `Chào ${firstName}` : "Sẵn sàng ôn tập"}
            </Text>
          </View>

          <ReviewSummaryCard
            variant="done"
            userName={firstName}
            onActionPress={() => router.push("/(tabs)/subjects")}
          />

          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Môn học của bạn
              </Text>
              <Pressable hitSlop={8} onPress={() => router.push("/(tabs)/subjects")}>
                <Text style={[styles.seeAll, { color: colors.primaryDark }]}>Xem tất cả</Text>
              </Pressable>
            </View>

            {recentSubjects.length === 0 ? (
              <InfoCallout
                title="Bắt đầu với môn học đầu tiên"
                body="Vào tab Môn học để tạo môn, sau đó tải slide PDF lên để DuoQuiz tự sinh câu hỏi."
              />
            ) : (
              <View style={[styles.grid, isTablet ? styles.gridTablet : null]}>
                {recentSubjects.map((subject) => (
                  <View key={subject.id} style={isTablet ? styles.gridItemTablet : undefined}>
                    <CourseCard
                      title={subject.name}
                      subtitle={subject.description || "Chưa có mô tả"}
                      statusLabel="Mở môn học"
                      accentColor={subject.color}
                      onPress={() => router.push(`/subjects/${subject.id}`)}
                    />
                  </View>
                ))}
              </View>
            )}
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
