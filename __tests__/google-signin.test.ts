import { TurboModuleRegistry } from "react-native";
import { ApiClientError } from "@/api/client";

const mockConfigure = jest.fn();
const mockHasPlayServices = jest.fn();
const mockSignIn = jest.fn();
const mockGetTokens = jest.fn();
const mockSignOut = jest.fn();
const mockLoginWithGoogle = jest.fn();

jest.mock("@react-native-google-signin/google-signin", () => ({
  GoogleSignin: {
    configure: mockConfigure,
    hasPlayServices: mockHasPlayServices,
    signIn: mockSignIn,
    getTokens: mockGetTokens,
    signOut: mockSignOut,
  },
  statusCodes: {
    SIGN_IN_CANCELLED: "SIGN_IN_CANCELLED",
    IN_PROGRESS: "IN_PROGRESS",
    PLAY_SERVICES_NOT_AVAILABLE: "PLAY_SERVICES_NOT_AVAILABLE",
  },
  isCancelledResponse: (res: { type?: string }) => res?.type === "cancelled",
  isSuccessResponse: (res: { type?: string }) => res?.type === "success",
  isErrorWithCode: (err: unknown): err is { code: string } =>
    typeof err === "object" && err !== null && "code" in err,
}));

jest.mock("@/features/auth/api/auth.api", () => ({
  loginWithGoogle: (...args: unknown[]) => mockLoginWithGoogle(...args),
}));

import {
  GoogleSignInError,
  resetGoogleSignInStateForTests,
  signInWithGoogle,
  signOutGoogleSafely,
} from "@/features/auth/services/google-signin.service";

const fakeSession = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: {
    id: "user-1",
    email: "student@example.com",
    fullName: "Student",
    avatarUrl: null,
    reminderEnabled: true,
    reminderTime: "20:00",
  },
};

describe("google-signin.service", () => {
  const originalWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  let turboGetSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    resetGoogleSignInStateForTests();
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = "123456-test.apps.googleusercontent.com";
    mockHasPlayServices.mockResolvedValue(true);
    turboGetSpy = jest
      .spyOn(TurboModuleRegistry, "get")
      .mockReturnValue({} as never);
  });

  afterEach(() => {
    turboGetSpy.mockRestore();
  });

  afterAll(() => {
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = originalWebClientId;
  });

  it("throws GOOGLE_NATIVE_MODULE_UNAVAILABLE cleanly without crashing when RNGoogleSignin is absent (Expo Go)", async () => {
    turboGetSpy.mockReturnValue(null);
    await expect(signInWithGoogle()).rejects.toMatchObject({
      code: "GOOGLE_NATIVE_MODULE_UNAVAILABLE",
    });
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it("throws GOOGLE_NOT_CONFIGURED when EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is missing", async () => {
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = "";
    await expect(signInWithGoogle()).rejects.toMatchObject({
      code: "GOOGLE_NOT_CONFIGURED",
    });
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it("configures GoogleSignin with webClientId and exchanges idToken with backend", async () => {
    mockSignIn.mockResolvedValue({
      type: "success",
      data: { idToken: "valid-google-id-token" },
    });
    mockLoginWithGoogle.mockResolvedValue(fakeSession);

    const result = await signInWithGoogle();

    expect(mockConfigure).toHaveBeenCalledWith({
      webClientId: "123456-test.apps.googleusercontent.com",
      scopes: ["profile", "email"],
    });
    expect(mockLoginWithGoogle).toHaveBeenCalledWith("valid-google-id-token");
    expect(result).toEqual({ status: "success", session: fakeSession });
  });

  it("returns cancelled status without calling backend when user dismisses prompt", async () => {
    mockSignIn.mockResolvedValue({ type: "cancelled", data: null });

    const result = await signInWithGoogle();

    expect(result).toEqual({ status: "cancelled" });
    expect(mockLoginWithGoogle).not.toHaveBeenCalled();
  });

  it("maps DEVELOPER_ERROR (code 10) to a clear SHA-1/OAuth diagnostic message", async () => {
    mockSignIn.mockRejectedValue({ code: "10", message: "DEVELOPER_ERROR" });

    await expect(signInWithGoogle()).rejects.toThrow(GoogleSignInError);
    await expect(signInWithGoogle()).rejects.toMatchObject({
      code: "GOOGLE_DEVELOPER_ERROR",
    });
  });

  it("clears cached Google session before signIn and after backend 409 so account picker reopens on retry", async () => {
    mockSignOut.mockResolvedValue(null);
    mockSignIn.mockResolvedValue({
      type: "success",
      data: { idToken: "valid-google-id-token" },
    });
    mockLoginWithGoogle.mockRejectedValue(
      new ApiClientError(409, "EMAIL_PASSWORD_ACCOUNT_EXISTS", "Email đã đăng ký bằng mật khẩu.")
    );

    await expect(signInWithGoogle()).rejects.toMatchObject({
      status: 409,
      code: "EMAIL_PASSWORD_ACCOUNT_EXISTS",
    });

    // 1 lần signOut trước signIn (xóa cache cũ) + 1 lần signOut ngay sau khi backend từ chối 409
    expect(mockSignOut).toHaveBeenCalledTimes(2);
    expect(mockSignOut.mock.invocationCallOrder[0]).toBeLessThan(
      mockSignIn.mock.invocationCallOrder[0]
    );
    expect(mockSignOut.mock.invocationCallOrder[1]).toBeGreaterThan(
      mockLoginWithGoogle.mock.invocationCallOrder[0]
    );
  });

  it("still opens signIn cleanly even if pre-signIn signOut throws", async () => {
    mockSignOut.mockRejectedValueOnce(new Error("no active session"));
    mockSignIn.mockResolvedValue({
      type: "success",
      data: { idToken: "fresh-google-id-token" },
    });
    mockLoginWithGoogle.mockResolvedValue(fakeSession);

    const result = await signInWithGoogle();

    expect(result).toEqual({ status: "success", session: fakeSession });
    expect(mockSignIn).toHaveBeenCalledTimes(1);
  });

  it("configures GoogleSignin before calling signOut in signOutGoogleSafely after app restart", async () => {
    mockSignOut.mockResolvedValue(null);

    await signOutGoogleSafely();

    expect(mockConfigure).toHaveBeenCalledWith({
      webClientId: "123456-test.apps.googleusercontent.com",
      scopes: ["profile", "email"],
    });
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });
});
