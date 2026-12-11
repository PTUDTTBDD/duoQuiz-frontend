import { apiRequest } from "@/api/client";
import type { components } from "@/api/generated/schema";

export type PublicUser = components["schemas"]["PublicUser"];
export type AuthTokensResponse = components["schemas"]["AuthTokensResponse"];
export type ForgotPasswordResponse = components["schemas"]["ForgotPasswordResponse"];
export type ResetTokenResponse = components["schemas"]["ResetTokenResponse"];

export interface RegisterWithEmailPayload {
  email: string;
  password: string;
  fullName?: string;
}

export interface LoginWithEmailPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  fullName?: string | null;
  reminderEnabled?: boolean;
  reminderTime?: string;
}

export function registerWithEmail(payload: RegisterWithEmailPayload): Promise<AuthTokensResponse> {
  return apiRequest<AuthTokensResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function loginWithEmail(payload: LoginWithEmailPayload): Promise<AuthTokensResponse> {
  return apiRequest<AuthTokensResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function loginWithGoogle(idToken: string): Promise<AuthTokensResponse> {
  return apiRequest<AuthTokensResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken }),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function refreshSessionTokens(refreshToken: string): Promise<AuthTokensResponse> {
  return apiRequest<AuthTokensResponse>("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function logoutSession(refreshToken: string): Promise<void> {
  return apiRequest<void>("/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function requestPasswordReset(email: string): Promise<ForgotPasswordResponse> {
  return apiRequest<ForgotPasswordResponse>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function verifyPasswordResetOtp(email: string, code: string): Promise<ResetTokenResponse> {
  return apiRequest<ResetTokenResponse>("/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, code }),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function resetPasswordWithToken(resetToken: string, newPassword: string): Promise<void> {
  return apiRequest<void>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ resetToken, newPassword }),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export function getCurrentUser(): Promise<{ user: PublicUser }> {
  return apiRequest<{ user: PublicUser }>("/users/me");
}

export function updateCurrentUser(payload: UpdateProfilePayload): Promise<{ user: PublicUser }> {
  return apiRequest<{ user: PublicUser }>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
