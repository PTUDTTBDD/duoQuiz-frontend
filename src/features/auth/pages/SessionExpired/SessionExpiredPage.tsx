import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { GoogleSignInError, signInWithGoogle } from "@/features/auth/services/google-signin.service";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./SessionExpiredPage.styles";

export function SessionExpiredPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleReSignIn = async () => {
    await clearSession({ markExpired: false });
    router.replace("/(auth)/sign-in");
  };

  const handleGoogleReSignIn = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (result.status === "cancelled") {
        return;
      }
      const { hasSeenOnboarding } = await setSession(result.session, "google");
      router.replace((hasSeenOnboarding ? "/(tabs)/home" : "/onboarding") as Href);
    } catch (error) {
      if (error instanceof GoogleSignInError || error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Đăng nhập Google thất bại. Vui lòng thử lại.");
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer variant="form">
          <View
            style={
              isTablet
                ? [
                    styles.cardTablet,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]
                : undefined
            }
          >
            <Text style={[styles.overline, { color: colors.primaryDark }]}>PHIÊN ĐĂNG NHẬP</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Đăng nhập lại</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Phiên đăng nhập trước của bạn đã hết hạn hoặc bị thu hồi.
            </Text>

            <InfoCallout
              title="Phiên đã hết hạn"
              body="Đăng nhập lại để tiếp tục đồng bộ môn học, tài liệu đã tải và lịch ôn của bạn."
              style={styles.callout}
            />

            {errorMessage ? (
              <InfoCallout tone="error" body={errorMessage} style={styles.errorBox} />
            ) : null}

            <View style={styles.actions}>
              <DuoQuizButton
                label="Đăng nhập lại"
                variant="primary"
                disabled={isGoogleLoading}
                onPress={() => {
                  void handleReSignIn();
                }}
              />
              <DuoQuizButton
                label="Đăng nhập với Google"
                variant="secondary"
                loading={isGoogleLoading}
                leftIcon={
                  <Text style={[styles.googleGlyph, { color: colors.primaryDark }]}>G</Text>
                }
                onPress={() => {
                  void handleGoogleReSignIn();
                }}
              />
            </View>
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

