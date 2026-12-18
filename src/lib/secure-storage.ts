import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "duoquiz.access_token";
const REFRESH_TOKEN_KEY = "duoquiz.refresh_token";
const AUTH_PROVIDER_KEY = "duoquiz.auth_provider";
const LAST_USER_ID_KEY = "duoquiz.last_user_id";
const THEME_MODE_KEY = "duoquiz.theme_mode";
const ONBOARDING_SEEN_USER_PREFIX = "duoquiz.onboarding_seen.";
const ATTEMPT_FLAGS_PREFIX = "duoquiz.attempt_flags.";
const REMINDER_TODAY_OVERRIDE_KEY = "duoquiz.reminder_today_override";

export interface StoredReminderTodayOverride {
  userId: string;
  dateKey: string;
  time: string;
}

export type AuthProviderType = "email" | "google";
export type ThemeMode = "light" | "dark" | "system";

const memoryFallback = new Map<string, string>();

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(key, value);
        return;
      }
    } catch {
      // Fallback to in-memory map if web storage is unavailable
    }
    memoryFallback.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    try {
      if (typeof localStorage !== "undefined") {
        return localStorage.getItem(key);
      }
    } catch {
      // Fallback to in-memory map
    }
    return memoryFallback.get(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === "web") {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(key);
        return;
      }
    } catch {
      // Fallback
    }
    memoryFallback.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function saveAuthTokens(accessToken: string, refreshToken: string): Promise<void> {
  await Promise.all([
    setItem(ACCESS_TOKEN_KEY, accessToken),
    setItem(REFRESH_TOKEN_KEY, refreshToken),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return getItem(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return getItem(REFRESH_TOKEN_KEY);
}

export async function saveAuthProvider(provider: AuthProviderType): Promise<void> {
  await setItem(AUTH_PROVIDER_KEY, provider);
}

export async function getAuthProvider(): Promise<AuthProviderType | null> {
  const val = await getItem(AUTH_PROVIDER_KEY);
  return val === "email" || val === "google" ? val : null;
}

export async function saveLastUserId(userId: string): Promise<void> {
  await setItem(LAST_USER_ID_KEY, userId);
}

export async function getLastUserId(): Promise<string | null> {
  return getItem(LAST_USER_ID_KEY);
}

export async function clearAuthTokens(): Promise<void> {
  await Promise.all([
    deleteItem(ACCESS_TOKEN_KEY),
    deleteItem(REFRESH_TOKEN_KEY),
    deleteItem(AUTH_PROVIDER_KEY),
    deleteItem(LAST_USER_ID_KEY),
  ]);
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await setItem(THEME_MODE_KEY, mode);
}

export async function getThemeMode(): Promise<ThemeMode> {
  const val = await getItem(THEME_MODE_KEY);
  return val === "light" || val === "dark" || val === "system" ? val : "light";
}

function buildUserOnboardingKey(userId: string): string {
  const safeId = userId.trim().replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${ONBOARDING_SEEN_USER_PREFIX}${safeId}`;
}

export async function setOnboardingSeenForUser(userId: string, seen: boolean): Promise<void> {
  if (!userId.trim()) return;
  await setItem(buildUserOnboardingKey(userId), seen ? "1" : "0");
}

export async function getOnboardingSeenForUser(userId: string): Promise<boolean> {
  if (!userId.trim()) return false;
  return (await getItem(buildUserOnboardingKey(userId))) === "1";
}

function buildAttemptFlagsKey(attemptId: string): string {
  const safeId = attemptId.trim().replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${ATTEMPT_FLAGS_PREFIX}${safeId}`;
}

export async function getAttemptFlaggedQuestionIds(attemptId: string): Promise<string[]> {
  if (!attemptId.trim()) return [];
  try {
    const raw = await getItem(buildAttemptFlagsKey(attemptId));
    if (!raw) return [];
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function saveAttemptFlaggedQuestionIds(
  attemptId: string,
  questionIds: readonly string[],
): Promise<void> {
  if (!attemptId.trim()) return;
  const key = buildAttemptFlagsKey(attemptId);
  const cleaned = Array.from(new Set(questionIds.map((id) => id.trim()).filter(Boolean)));
  if (cleaned.length === 0) {
    await deleteItem(key).catch(() => undefined);
    return;
  }
  await setItem(key, cleaned.join(",")).catch(() => undefined);
}

export async function clearAttemptFlaggedQuestionIds(attemptId: string): Promise<void> {
  if (!attemptId.trim()) return;
  await deleteItem(buildAttemptFlagsKey(attemptId)).catch(() => undefined);
}

export async function saveReminderTodayOverride(
  override: StoredReminderTodayOverride,
): Promise<void> {
  await setItem(REMINDER_TODAY_OVERRIDE_KEY, JSON.stringify(override)).catch(() => undefined);
}

export async function getReminderTodayOverride(): Promise<StoredReminderTodayOverride | null> {
  try {
    const raw = await getItem(REMINDER_TODAY_OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredReminderTodayOverride>;
    if (
      typeof parsed.userId === "string" &&
      typeof parsed.dateKey === "string" &&
      typeof parsed.time === "string"
    ) {
      return {
        userId: parsed.userId,
        dateKey: parsed.dateKey,
        time: parsed.time,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearReminderTodayOverride(): Promise<void> {
  await deleteItem(REMINDER_TODAY_OVERRIDE_KEY).catch(() => undefined);
}
