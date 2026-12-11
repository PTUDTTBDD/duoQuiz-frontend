import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { useAppTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function NotFoundRoute() {
  const router = useRouter();
  const { colors } = useAppTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas, justifyContent: "center" }}>
      <ResponsiveContainer variant="form">
        <View style={{ gap: spacing.ms }}>
          <Text style={[typography.overline, { color: colors.primaryDark }]}>DUOQUIZ</Text>
          <Text style={[typography.h1, { color: colors.textPrimary }]}>Không tìm thấy trang</Text>
          <Text style={[typography.bodyMedium, { color: colors.textSecondary }]}>
            Đường dẫn bạn vừa mở không tồn tại hoặc đã thay đổi.
          </Text>
          <DuoQuizButton
            label="Quay về trang bắt đầu"
            variant="primary"
            onPress={() => router.replace("/")}
          />
        </View>
      </ResponsiveContainer>
    </SafeAreaView>
  );
}

