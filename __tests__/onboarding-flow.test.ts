const mockStoreMap = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStoreMap.set(key, value);
  }),
  getItemAsync: jest.fn(async (key: string) => mockStoreMap.get(key) ?? null),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStoreMap.delete(key);
  }),
}));

const mockGetCurrentUser = jest.fn();
jest.mock("@/features/auth/api/auth.api", () => ({
  getCurrentUser: (...args: unknown[]) => mockGetCurrentUser(...args),
}));

import { useAuthStore } from "@/features/auth/store/auth.store";
import type { AuthTokensResponse } from "@/features/auth/api/auth.api";

function makeSession(userId: string, email: string): AuthTokensResponse {
  return {
    accessToken: `access-${userId}`,
    refreshToken: `refresh-${userId}`,
    user: {
      id: userId,
      email,
      fullName: `User ${userId}`,
      avatarUrl: null,
      reminderEnabled: true,
      reminderTime: "20:00",
    },
  };
}

describe("per-user onboarding flow in auth.store", () => {
  beforeEach(() => {
    mockStoreMap.clear();
    jest.clearAllMocks();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      authProvider: null,
      hasSeenOnboarding: false,
      sessionExpired: false,
      isHydrated: false,
    });
  });

  it("shows onboarding on first login for user A, skips on repeat login for user A, and still shows for new user B", async () => {
    const sessionA = makeSession("user-a", "a@example.com");
    const sessionB = makeSession("user-b", "b@example.com");

    // 1. User A logs in for the first time -> must see onboarding
    const firstA = await useAuthStore.getState().setSession(sessionA, "email");
    expect(firstA.hasSeenOnboarding).toBe(false);
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(false);

    // 2. User A finishes onboarding
    await useAuthStore.getState().markOnboardingSeen();
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(true);

    // 3. User A logs out and logs back in -> skips onboarding
    await useAuthStore.getState().clearSession();
    const secondA = await useAuthStore.getState().setSession(sessionA, "email");
    expect(secondA.hasSeenOnboarding).toBe(true);
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(true);

    // 4. User A logs out, User B registers/logs in for the first time on the SAME device -> must see onboarding
    await useAuthStore.getState().clearSession();
    const firstB = await useAuthStore.getState().setSession(sessionB, "google");
    expect(firstB.hasSeenOnboarding).toBe(false);
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(false);
  });

  it("keeps onboarding pending across app restart if user closed app before finishing onboarding", async () => {
    const sessionC = makeSession("user-c", "c@example.com");
    await useAuthStore.getState().setSession(sessionC, "email");

    // Simulate app restart before markOnboardingSeen()
    mockGetCurrentUser.mockResolvedValue({ user: sessionC.user });
    await useAuthStore.getState().bootstrapSession();

    expect(useAuthStore.getState().accessToken).toBe("access-user-c");
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(false);

    // After finishing onboarding and restarting again, hasSeenOnboarding becomes true
    await useAuthStore.getState().markOnboardingSeen();
    await useAuthStore.getState().bootstrapSession();
    expect(useAuthStore.getState().hasSeenOnboarding).toBe(true);
  });
});
