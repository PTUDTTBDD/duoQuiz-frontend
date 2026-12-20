import { useRef, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizInput, type DuoQuizInputRef } from "@/components/ui/DuoQuizInput/DuoQuizInput";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { KeyboardAwareScrollView } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import { loginWithEmail } from "@/features/auth/api/auth.api";
import { GoogleSignInError, signInWithGoogle } from "@/features/auth/services/google-signin.service";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./SignInPage.styles";

const duoQuizLogo = require("../../../../../assets/images/logo_duoquiz.jpg");

const signInSchema = z.object({
  email: z.string().trim().email("Email không đúng định dạng."),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

type SignInFormValues = z.infer<typeof signInSchema>;

export function SignInPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isTablet, isCompact } = useResponsive();
  const setSession = useAuthStore((state) => state.setSession);

  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const passwordInputRef = useRef<DuoQuizInputRef | null>(null);

  const isBusy = isEmailLoading || isGoogleLoading;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleEmailSignIn = handleSubmit(async (values) => {
    setErrorMessage(null);
    setIsEmailLoading(true);
    try {
      const session = await loginWithEmail({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      const { hasSeenOnboarding } = await setSession(session, "email");
      void trackEvent("auth_login", { method: "email" });
      router.replace((hasSeenOnboarding ? "/(tabs)/home" : "/onboarding") as Href);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.");
      }
    } finally {
      setIsEmailLoading(false);
    }
  });

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (result.status === "cancelled") {
        return;
      }
      const { hasSeenOnboarding } = await setSession(result.session, "google");
      void trackEvent("auth_login", { method: "google" });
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
      <KeyboardAwareScrollView
        style={styles.keyboardView}
        contentContainerStyle={styles.scrollContent}
      >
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
              <View style={styles.topBrandRow}>
                <Text style={[styles.brandText, { color: colors.primaryDark }]}>DUOQUIZ</Text>
                <Image
                  source={duoQuizLogo}
                  style={[styles.logo, isCompact ? { width: 70, height: 52 } : null]}
                  resizeMode="contain"
                />
              </View>

              <InfoCallout
                title="Học ít hơn. Nhớ lâu hơn. ✨"
                body="Tài liệu, câu hỏi và lịch ôn của bạn sẽ được lưu theo tài khoản cá nhân."
                style={styles.heroCallout}
              />

              <Text style={[styles.overline, { color: colors.primaryDark }]}>
                CHÀO MỪNG TRỞ LẠI
              </Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Đăng nhập</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Tiếp tục học từ lần trước.
              </Text>

              {errorMessage ? (
                <InfoCallout tone="error" body={errorMessage} style={styles.errorBox} />
              ) : null}

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <DuoQuizInput
                    label="Email"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Nhập email đã đăng ký"
                    keyboardType="email-address"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => passwordInputRef.current?.focus()}
                    editable={!isBusy}
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <DuoQuizInput
                    label="Mật khẩu"
                    inputRef={passwordInputRef}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Nhập mật khẩu"
                    secureTextEntry
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      if (!isBusy) {
                        void handleEmailSignIn();
                      }
                    }}
                    editable={!isBusy}
                    error={errors.password?.message}
                  />
                )}
              />

              <View style={styles.forgotRow}>
                <Pressable
                  disabled={isBusy}
                  hitSlop={8}
                  onPress={() => router.push("/(auth)/forgot-password")}
                >
                  <Text style={[styles.linkText, { color: colors.primaryDark }]}>
                    Quên mật khẩu?
                  </Text>
                </Pressable>
              </View>

              <DuoQuizButton
                label="Đăng nhập"
                variant="primary"
                loading={isEmailLoading}
                disabled={isBusy}
                onPress={() => {
                  void handleEmailSignIn();
                }}
              />

              <Text style={[styles.orOverline, { color: colors.textMuted }]}>
                HOẶC TIẾP TỤC VỚI
              </Text>

              <DuoQuizButton
                label="Tiếp tục với Google"
                variant="secondary"
                loading={isGoogleLoading}
                disabled={isBusy}
                leftIcon={
                  <Text style={[styles.googleGlyph, { color: colors.primaryDark }]}>G</Text>
                }
                onPress={() => {
                  void handleGoogleSignIn();
                }}
              />

              <View style={styles.footerRow}>
                <Text style={[styles.footerText, { color: colors.primaryDark }]}>
                  Chưa có tài khoản?
                </Text>
                <Pressable
                  disabled={isBusy}
                  hitSlop={8}
                  onPress={() => router.push("/(auth)/sign-up")}
                >
                  <Text style={[styles.footerText, { color: colors.primary }]}>Đăng ký ngay</Text>
                </Pressable>
              </View>
            </View>
          </ResponsiveContainer>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
