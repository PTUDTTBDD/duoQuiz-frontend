import { Platform, TurboModuleRegistry } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import type * as GoogleSigninModuleType from "@react-native-google-signin/google-signin";
import { ApiClientError } from "@/api/client";
import { loginWithGoogle, type AuthTokensResponse } from "../api/auth.api";

export class GoogleSignInError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export type GoogleSignInFlowResult =
  | { status: "success"; session: AuthTokensResponse }
  | { status: "cancelled" };

let configuredWebClientId: string | null = null;

function isNativeGoogleSignInAvailable(): boolean {
  if (Platform.OS === "web") {
    return false;
  }
  // Expo Go (StoreClient) không tích hợp native module RNGoogleSignin
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return false;
  }
  // Dùng get() (không phải getEnforcing()) để không làm bung RedBox Invariant Violation
  const nativeMod = TurboModuleRegistry?.get?.("RNGoogleSignin");
  return nativeMod != null;
}

function loadGoogleSigninModule(): typeof GoogleSigninModuleType {
  if (Platform.OS === "web") {
    throw new GoogleSignInError(
      "GOOGLE_UNSUPPORTED_PLATFORM",
      "Đăng nhập Google chỉ hỗ trợ trên ứng dụng Android/iOS (bản APK hoặc Development Build)."
    );
  }

  if (!isNativeGoogleSignInAvailable()) {
    throw new GoogleSignInError(
      "GOOGLE_NATIVE_MODULE_UNAVAILABLE",
      "Đăng nhập Google không khả dụng trong Expo Go. Hãy đăng nhập bằng Email/Mật khẩu khi test trên Expo Go, hoặc cài tệp .apk build từ GitHub Actions để dùng Google Sign-In."
    );
  }

  try {
    const mod = require("@react-native-google-signin/google-signin") as typeof GoogleSigninModuleType;
    if (!mod?.GoogleSignin) {
      throw new Error("GoogleSignin native module unavailable");
    }
    return mod;
  } catch {
    throw new GoogleSignInError(
      "GOOGLE_NATIVE_MODULE_UNAVAILABLE",
      "Đăng nhập Google yêu cầu bản APK hoặc Development Build (không khả dụng khi chạy trong Expo Go)."
    );
  }
}

export function configureGoogleSignIn(): typeof GoogleSigninModuleType {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
  if (!webClientId) {
    throw new GoogleSignInError(
      "GOOGLE_NOT_CONFIGURED",
      "Thiếu EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID trong cấu hình ứng dụng."
    );
  }

  const mod = loadGoogleSigninModule();
  if (configuredWebClientId !== webClientId) {
    mod.GoogleSignin.configure({
      webClientId,
      scopes: ["profile", "email"],
    });
    configuredWebClientId = webClientId;
  }
  return mod;
}

async function clearCachedGoogleSession(
  googleSignin: typeof GoogleSigninModuleType.GoogleSignin
): Promise<void> {
  try {
    await googleSignin.signOut();
  } catch {
    // Bỏ qua nếu chưa có phiên Google nào đang lưu trên thiết bị.
  }
}

export async function signInWithGoogle(): Promise<GoogleSignInFlowResult> {
  const mod = configureGoogleSignIn();
  const { GoogleSignin, isCancelledResponse, isErrorWithCode, isSuccessResponse, statusCodes } = mod;
  let signedInOnDevice = false;

  try {
    if (Platform.OS === "android") {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    }

    // Xóa phiên Google đã cache trên thiết bị trước khi gọi signIn() để Android/iOS
    // luôn mở hộp thoại chọn tài khoản thay vì tự động chọn lại tài khoản cũ bị từ chối.
    await clearCachedGoogleSession(GoogleSignin);

    const response = await GoogleSignin.signIn();

    if (isCancelledResponse(response)) {
      return { status: "cancelled" };
    }

    if (!isSuccessResponse(response)) {
      throw new GoogleSignInError(
        "GOOGLE_SIGN_IN_FAILED",
        "Không thể hoàn tất đăng nhập Google. Vui lòng thử lại."
      );
    }

    signedInOnDevice = true;

    let idToken = response.data.idToken;
    if (!idToken) {
      const tokens = await GoogleSignin.getTokens();
      idToken = tokens.idToken;
    }

    if (!idToken) {
      throw new GoogleSignInError(
        "GOOGLE_ID_TOKEN_MISSING",
        "Không lấy được Google ID Token. Kiểm tra lại EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID."
      );
    }

    const session = await loginWithGoogle(idToken);
    return { status: "success", session };
  } catch (error) {
    // Nếu Google Play Services đã đăng nhập thành công nhưng bước xác thực với backend thất bại
    // (VD: 409 email đã đăng ký bằng mật khẩu, lỗi mạng...), phải signOut ngay để tránh kẹt tài khoản cũ.
    if (signedInOnDevice) {
      await clearCachedGoogleSession(GoogleSignin);
    }

    if (error instanceof GoogleSignInError || error instanceof ApiClientError) {
      throw error;
    }

    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        return { status: "cancelled" };
      }
      if (error.code === statusCodes.IN_PROGRESS) {
        throw new GoogleSignInError(
          "GOOGLE_IN_PROGRESS",
          "Đang xử lý đăng nhập Google. Vui lòng chờ trong giây lát."
        );
      }
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new GoogleSignInError(
          "PLAY_SERVICES_NOT_AVAILABLE",
          "Thiết bị chưa có hoặc cần cập nhật Google Play Services."
        );
      }
      if (String(error.code) === "10") {
        throw new GoogleSignInError(
          "GOOGLE_DEVELOPER_ERROR",
          "Lỗi cấu hình Google OAuth (mã 10). Kiểm tra lại SHA-1 keystore và Web Client ID trên Google Cloud Console."
        );
      }
    }

    throw new GoogleSignInError(
      "GOOGLE_SIGN_IN_FAILED",
      error instanceof Error && error.message
        ? error.message
        : "Đăng nhập Google thất bại. Vui lòng thử lại."
    );
  }
}

export async function signOutGoogleSafely(): Promise<void> {
  if (!isNativeGoogleSignInAvailable()) {
    return;
  }
  try {
    // Đảm bảo GoogleSignin.configure() đã khởi tạo _apiClient trên Android cả khi app vừa mở lại.
    const mod = configureGoogleSignIn();
    await clearCachedGoogleSession(mod.GoogleSignin);
  } catch {
    // Bỏ qua nếu chưa cấu hình hoặc người dùng chưa đăng nhập bằng Google.
  }
}

export function resetGoogleSignInStateForTests(): void {
  configuredWebClientId = null;
}
