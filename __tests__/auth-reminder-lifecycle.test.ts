const mockCancelAllStudyReminders = jest.fn().mockResolvedValue(undefined);
const mockSyncStudyReminderForUser = jest
  .fn()
  .mockResolvedValue({ status: "scheduled", nextFireAt: null });

jest.mock("@/features/notifications/notifications.service", () => ({
  cancelAllStudyReminders: (...args: unknown[]) => mockCancelAllStudyReminders(...args),
  syncStudyReminderForUser: (...args: unknown[]) => mockSyncStudyReminderForUser(...args),
}));

jest.mock("@/lib/secure-storage", () => ({
  clearAuthTokens: jest.fn().mockResolvedValue(undefined),
  getAccessToken: jest.fn().mockResolvedValue(null),
  getAuthProvider: jest.fn().mockResolvedValue(null),
  getLastUserId: jest.fn().mockResolvedValue(null),
  getOnboardingSeenForUser: jest.fn().mockResolvedValue(true),
  getRefreshToken: jest.fn().mockResolvedValue(null),
  saveAuthProvider: jest.fn().mockResolvedValue(undefined),
  saveAuthTokens: jest.fn().mockResolvedValue(undefined),
  saveLastUserId: jest.fn().mockResolvedValue(undefined),
  setOnboardingSeenForUser: jest.fn().mockResolvedValue(undefined),
}));

import { useAuthStore } from "@/features/auth/store/auth.store";

describe("auth & reminder notification lifecycle guard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("syncs study reminders on login and cancels all reminders immediately on logout or session expiry", async () => {
    const sampleUser = {
      id: "user-active-1",
      email: "user@example.com",
      fullName: "Chí Công",
      avatarUrl: null,
      reminderEnabled: true,
      reminderTime: "20:00",
    };

    await useAuthStore.getState().setSession({
      accessToken: "acc-1",
      refreshToken: "ref-1",
      user: sampleUser,
    });

    expect(mockSyncStudyReminderForUser).toHaveBeenCalledWith({ user: sampleUser });

    await useAuthStore.getState().clearSession();
    expect(mockCancelAllStudyReminders).toHaveBeenCalledTimes(1);

    useAuthStore.getState().markSessionExpired();
    expect(mockCancelAllStudyReminders).toHaveBeenCalledTimes(2);
  });
});

