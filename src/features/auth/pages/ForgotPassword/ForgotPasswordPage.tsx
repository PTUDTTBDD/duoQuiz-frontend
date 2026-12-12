import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { DuoQuizInput, type DuoQuizInputRef } from "@/components/ui/DuoQuizInput/DuoQuizInput";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import { KeyboardAwareScrollView } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { OtpCodeInput } from "@/components/ui/OtpCodeInput/OtpCodeInput";
import { ResponsiveContainer } from "@/components/ui/ResponsiveContainer/ResponsiveContainer";
import {
  requestPasswordReset,
  resetPasswordWithToken,
  verifyPasswordResetOtp,
} from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useAppTheme } from "@/theme/ThemeProvider";
import { safeGoBack } from "@/lib/navigation";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./ForgotPasswordPage.styles";

type ResetStep = "email" | "otp" | "reset" | "success";

function maskEmail(raw: string): string {
  const [local, domain] = raw.split("@");
  if (!local || !domain) return raw;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function ForgotPasswordPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; from?: string }>();
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();
  const clearSession = useAuthStore((state) => state.clearSession);

  const initialEmail = typeof params.email === "string" ? params.email : "";
  const isFromSettings = params.from === "settings";

  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState(initialEmail);
  const [otpCode, setOtpCode] = useState("");
  const [otpInvalid, setOtpInvalid] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const confirmPasswordRef = useRef<DuoQuizInputRef | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSendOtp = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMessage("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    try {
      await requestPasswordReset(trimmed);
      setEmail(trimmed);
      setOtpCode("");
      setOtpInvalid(false);
      setResendCooldown(60);
      setStep("otp");
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Không thể gửi mã OTP. Vui lòng kiểm tra kết nối mạng.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otpCode)) {
      setOtpInvalid(true);
      setErrorMessage("Vui lòng nhập đủ 6 chữ số OTP.");
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    try {
      const result = await verifyPasswordResetOtp(email, otpCode);
      setResetToken(result.resetToken);
      setOtpInvalid(false);
      setStep("reset");
    } catch (error) {
      setOtpInvalid(true);
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Mã đã hết hạn hoặc không khớp.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (newPassword.length < 8) {
      setErrorMessage("Mật khẩu mới cần tối thiểu 8 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Mật khẩu xác nhận không khớp.");
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);
    try {
      await resetPasswordWithToken(resetToken, newPassword);
      if (isFromSettings) {
        await clearSession();
      }
      setStep("success");
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Không thể cập nhật mật khẩu. Vui lòng thử lại.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepContent = () => {
    if (step === "email") {
      return (
        <>
          <Text style={[styles.overline, { color: colors.primaryDark }]}>
            {isFromSettings ? "BẢO MẬT TÀI KHOẢN" : "KHÔI PHỤC TÀI KHOẢN"}
          </Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {isFromSettings ? "Đổi mật khẩu qua OTP" : "Quên mật khẩu?"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            DuoQuiz sẽ gửi mã OTP 6 chữ số qua email bạn dùng để đăng ký.
          </Text>

          <InfoCallout
            title="Đặt lại bằng email"
            body="Chỉ tài khoản đăng ký bằng email/mật khẩu mới đặt lại mật khẩu tại đây."
            style={styles.callout}
          />

          {errorMessage ? (
            <InfoCallout tone="error" body={errorMessage} style={styles.callout} />
          ) : null}

          <DuoQuizInput
            label="Email đăng ký"
            value={email}
            onChangeText={setEmail}
            placeholder="Nhập email của bạn"
            keyboardType="email-address"
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!isLoading) {
                void handleSendOtp();
              }
            }}
            editable={!isLoading && !isFromSettings}
          />

          <View style={styles.actions}>
            <DuoQuizButton
              label="Gửi mã OTP"
              variant="primary"
              loading={isLoading}
              onPress={() => {
                void handleSendOtp();
              }}
            />
            <DuoQuizButton
              label={isFromSettings ? "Quay lại cài đặt" : "Quay lại đăng nhập"}
              variant="ghost"
              disabled={isLoading}
              onPress={() =>
                safeGoBack(
                  router,
                  (isFromSettings ? "/(tabs)/settings" : "/(auth)/sign-in") as Href
                )
              }
            />
          </View>
        </>
      );
    }

    if (step === "otp") {
      const formattedCooldown = `00:${String(resendCooldown).padStart(2, "0")}`;
      return (
        <>
          <Text style={[styles.overline, { color: colors.primaryDark }]}>XÁC MINH EMAIL</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {otpInvalid ? "Mã không hợp lệ" : "Nhập mã OTP"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {otpInvalid
              ? "Vui lòng kiểm tra lại hoặc yêu cầu mã mới."
              : `Mã xác minh đã gửi tới ${maskEmail(email)}.`}
          </Text>

          {otpInvalid ? (
            <InfoCallout
              tone="error"
              title="Mã OTP không chính xác"
              body={errorMessage ?? "Mã đã hết hạn hoặc không khớp."}
              style={styles.callout}
            />
          ) : null}

          <View
            style={[
              styles.otpCard,
              {
                backgroundColor: colors.surface,
                borderColor: otpInvalid ? colors.error : colors.border,
              },
            ]}
          >
            <Text style={[styles.otpHeader, { color: colors.textPrimary }]}>MÃ XÁC MINH</Text>
            <OtpCodeInput
              value={otpCode}
              onChange={(code) => {
                setOtpCode(code);
                if (otpInvalid) {
                  setOtpInvalid(false);
                  setErrorMessage(null);
                }
              }}
              hasError={otpInvalid}
              disabled={isLoading}
            />
            <Text style={[styles.otpHint, { color: colors.textMuted }]}>
              Mã có 6 chữ số. Có hiệu lực trong 10 phút.
            </Text>
          </View>

          <View style={styles.actions}>
            <DuoQuizButton
              label={otpInvalid ? "Xác minh lại" : "Xác minh mã OTP"}
              variant="primary"
              loading={isLoading}
              onPress={() => {
                void handleVerifyOtp();
              }}
            />

            {otpInvalid ? (
              <DuoQuizButton
                label={
                  resendCooldown > 0
                    ? `Gửi mã OTP mới (${formattedCooldown})`
                    : "Gửi mã OTP mới"
                }
                variant="secondary"
                disabled={isLoading || resendCooldown > 0}
                onPress={() => {
                  void handleSendOtp();
                }}
              />
            ) : null}
          </View>

          <View style={styles.resendRow}>
            {resendCooldown > 0 ? (
              <Text style={[styles.resendText, { color: colors.primaryDark }]}>
                Gửi lại mã • {formattedCooldown}
              </Text>
            ) : (
              <Pressable
                disabled={isLoading}
                onPress={() => {
                  void handleSendOtp();
                }}
              >
                <Text style={[styles.resendText, { color: colors.primary }]}>
                  Gửi lại mã OTP
                </Text>
              </Pressable>
            )}

            <Pressable
              disabled={isLoading}
              onPress={() => {
                setStep("email");
                setErrorMessage(null);
              }}
            >
              <Text style={[styles.resendText, { color: colors.textMuted }]}>Đổi email</Text>
            </Pressable>
          </View>

          <InfoCallout body="Không chia sẻ mã OTP với bất kỳ ai." />
        </>
      );
    }

    if (step === "reset") {
      return (
        <>
          <Text style={[styles.overline, { color: colors.primaryDark }]}>ĐÃ XÁC MINH</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Đặt mật khẩu mới</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Chọn mật khẩu khác với mật khẩu trước đây.
          </Text>

          {errorMessage ? (
            <InfoCallout tone="error" body={errorMessage} style={styles.callout} />
          ) : null}

          <DuoQuizInput
            label="Mật khẩu mới"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Ít nhất 8 ký tự"
            secureTextEntry
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            editable={!isLoading}
          />

          <DuoQuizInput
            label="Xác nhận mật khẩu"
            inputRef={confirmPasswordRef}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Nhập lại mật khẩu mới"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!isLoading) {
                void handleResetPassword();
              }
            }}
            editable={!isLoading}
          />

          <InfoCallout
            body="Tối thiểu 8 ký tự. Mật khẩu sẽ được cập nhật khi bạn xác nhận."
            style={styles.callout}
          />

          <DuoQuizButton
            label="Lưu mật khẩu mới"
            variant="primary"
            loading={isLoading}
            onPress={() => {
              void handleResetPassword();
            }}
          />
        </>
      );
    }

    return (
      <>
        <Text style={[styles.overline, { color: colors.primaryDark }]}>THÀNH CÔNG</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Đã đổi mật khẩu ✓</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Bạn có thể đăng nhập với mật khẩu vừa tạo.
        </Text>

        <InfoCallout
          title="Tài khoản đã được bảo vệ"
          body="Phiên đăng nhập cũ đã được kết thúc để bảo vệ tài khoản của bạn."
          style={styles.callout}
        />

        <DuoQuizButton
          label="Quay lại đăng nhập"
          variant="primary"
          onPress={() => router.replace("/(auth)/sign-in")}
        />
      </>
    );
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
            {renderStepContent()}
          </View>
        </ResponsiveContainer>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
