import { useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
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
import { registerWithEmail } from "@/features/auth/api/auth.api";
import { GoogleSignInError, signInWithGoogle } from "@/features/auth/services/google-signin.service";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./SignUpPage.styles";

const signUpSchema = z
  .object({
    fullName: z.string().trim().min(1, "Vui lòng nhập tên hiển thị.").max(100, "Tên tối đa 100 ký tự."),
    email: z.string().trim().email("Email không đúng định dạng."),
    password: z.string().min(8, "Mật khẩu cần tối thiểu 8 ký tự.").max(128, "Mật khẩu quá dài."),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu xác nhận không khớp.",
  });

type SignUpFormValues = z.infer<typeof signUpSchema>;

export function SignUpPage() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();
  const setSession = useAuthStore((state) => state.setSession);
  const hasSeenOnboarding = useAuthStore((state) => state.hasSeenOnboarding);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const emailInputRef = useRef<DuoQuizInputRef | null>(null);
  const passwordInputRef = useRef<DuoQuizInputRef | null>(null);
  const confirmPasswordInputRef = useRef<DuoQuizInputRef | null>(null);

  const isBusy = isSubmitting || isGoogleLoading;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  });

  const handleRegister = handleSubmit(async (values) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const session = await registerWithEmail({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        fullName: values.fullName.trim(),
      });
      await setSession(session, "email");
      void trackEvent("auth_signup", { method: "email" });
      setRegisteredSuccess(true);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.");
      }
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleGoogleSignUp = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (result.status === "cancelled") {
        return;
      }
      const { hasSeenOnboarding: seen } = await setSession(result.session, "google");
      void trackEvent("auth_signup", { method: "google" });
      if (seen) {
        router.replace("/(tabs)/home");
      } else {
        setRegisteredSuccess(true);
      }
    } catch (error) {
      if (error instanceof GoogleSignInError || error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Đăng ký bằng Google thất bại. Vui lòng thử lại.");
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  if (registeredSuccess) {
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
              <Text style={[styles.overline, { color: colors.primaryDark }]}>TÀI KHOẢN MỚI</Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Bắt đầu thôi! 🎉</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Tài khoản DuoQuiz của bạn đã sẵn sàng.
              </Text>

              <InfoCallout title="Dữ liệu được lưu theo tài khoản" style={styles.successBox}>
                <Text style={[styles.successStat, { color: colors.textPrimary }]}>
                  0 môn học • 0 tài liệu
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20 }}>
                  Bước tiếp theo: tạo môn học đầu tiên, sau đó thêm PDF để tạo quiz.
                </Text>
              </InfoCallout>

              <DuoQuizButton
                label="Khám phá DuoQuiz"
                variant="primary"
                onPress={() =>
                  router.replace((hasSeenOnboarding ? "/(tabs)/home" : "/onboarding") as Href)
                }
              />
            </View>
          </ResponsiveContainer>
        </ScrollView>
      </SafeAreaView>
    );
  }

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
              <Text style={[styles.overline, { color: colors.primaryDark }]}>TẠO TÀI KHOẢN</Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Đăng ký DuoQuiz</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Tạo tài khoản để giữ lại môn học, tài liệu và tiến độ ôn tập.
              </Text>

              {errorMessage ? (
                <InfoCallout tone="error" body={errorMessage} style={styles.errorBox} />
              ) : null}

              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <DuoQuizInput
                    label="Tên hiển thị"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Nhập tên của bạn"
                    autoCapitalize="words"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => emailInputRef.current?.focus()}
                    editable={!isBusy}
                    error={errors.fullName?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <DuoQuizInput
                    label="Email"
                    inputRef={emailInputRef}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Nhập email"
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
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => confirmPasswordInputRef.current?.focus()}
                    editable={!isBusy}
                    error={errors.password?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <DuoQuizInput
                    label="Xác nhận mật khẩu"
                    inputRef={confirmPasswordInputRef}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Nhập lại mật khẩu"
                    secureTextEntry
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      if (!isBusy) {
                        void handleRegister();
                      }
                    }}
                    editable={!isBusy}
                    error={errors.confirmPassword?.message}
                  />
                )}
              />

              <InfoCallout
                body="Mật khẩu tối thiểu 8 ký tự, nên có chữ hoa, chữ thường và chữ số."
                style={styles.hintBox}
              />

              <View style={styles.actions}>
                <DuoQuizButton
                  label="Tạo tài khoản"
                  variant="primary"
                  loading={isSubmitting}
                  disabled={isBusy}
                  onPress={() => {
                    void handleRegister();
                  }}
                />

                <DuoQuizButton
                  label="Đăng ký bằng Google"
                  variant="secondary"
                  loading={isGoogleLoading}
                  disabled={isBusy}
                  leftIcon={
                    <Text style={[styles.googleGlyph, { color: colors.primaryDark }]}>G</Text>
                  }
                  onPress={() => {
                    void handleGoogleSignUp();
                  }}
                />
              </View>

              <View style={styles.footerRow}>
                <Text style={[styles.footerText, { color: colors.primaryDark }]}>
                  Đã có tài khoản?
                </Text>
                <Pressable
                  disabled={isBusy}
                  hitSlop={8}
                  onPress={() => router.replace("/(auth)/sign-in")}
                >
                  <Text style={[styles.footerText, { color: colors.primary }]}>Đăng nhập</Text>
                </Pressable>
              </View>
            </View>
          </ResponsiveContainer>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
