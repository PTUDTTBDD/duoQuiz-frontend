import { create } from "zustand";
import { ApiClientError, setSessionExpiredListener } from "@/api/client";
import {
  clearAuthTokens,
  getAccessToken,
  getAuthProvider,
  getLastUserId,
  getOnboardingSeenForUser,
  getRefreshToken,
  saveAuthProvider,
  saveAuthTokens,
  saveLastUserId,
  setOnboardingSeenForUser,
  type AuthProviderType,
} from "@/lib/secure-storage";
import { getCurrentUser, type AuthTokensResponse, type PublicUser } from "../api/auth.api";

interface AuthState {
  user: PublicUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  authProvider: AuthProviderType | null;
  hasSeenOnboarding: boolean;
  sessionExpired: boolean;
  isHydrated: boolean;
  setSession: (
    session: AuthTokensResponse,
    provider?: AuthProviderType
  ) => Promise<{ hasSeenOnboarding: boolean }>;
  setUser: (user: PublicUser | null) => void;
  markOnboardingSeen: () => Promise<void>;
  markSessionExpired: () => void;
  bootstrapSession: () => Promise<void>;
  clearSession: (options?: { markExpired?: boolean }) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  authProvider: null,
  hasSeenOnboarding: false,
  sessionExpired: false,
  isHydrated: false,

  setSession: async (session, provider = "email") => {
    const [, , , hasSeenOnboarding] = await Promise.all([
      saveAuthTokens(session.accessToken, session.refreshToken),
      saveAuthProvider(provider),
      saveLastUserId(session.user.id),
      getOnboardingSeenForUser(session.user.id),
    ]);
    set({
      user: session.user,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      authProvider: provider,
      hasSeenOnboarding,
      sessionExpired: false,
      isHydrated: true,
    });
    return { hasSeenOnboarding };
  },

  setUser: (user) => set({ user }),

  markOnboardingSeen: async () => {
    const userId = get().user?.id ?? (await getLastUserId());
    if (userId) {
      await setOnboardingSeenForUser(userId, true);
    }
    set({ hasSeenOnboarding: true });
  },

  markSessionExpired: () =>
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      authProvider: null,
      hasSeenOnboarding: false,
      sessionExpired: true,
      isHydrated: true,
    }),

  bootstrapSession: async () => {
    const [accessToken, refreshToken, authProvider, lastUserId] = await Promise.all([
      getAccessToken(),
      getRefreshToken(),
      getAuthProvider(),
      getLastUserId(),
    ]);

    if (!accessToken && !refreshToken) {
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        authProvider: null,
        hasSeenOnboarding: false,
        sessionExpired: false,
        isHydrated: true,
      });
      return;
    }

    try {
      const { user } = await getCurrentUser();
      const [freshAccess, freshRefresh, hasSeenOnboarding] = await Promise.all([
        getAccessToken(),
        getRefreshToken(),
        getOnboardingSeenForUser(user.id),
        saveLastUserId(user.id),
      ]);
      set({
        user,
        accessToken: freshAccess,
        refreshToken: freshRefresh,
        authProvider: authProvider ?? "email",
        hasSeenOnboarding,
        sessionExpired: false,
        isHydrated: true,
      });
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        await clearAuthTokens();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          authProvider: null,
          hasSeenOnboarding: false,
          sessionExpired: true,
          isHydrated: true,
        });
        return;
      }

      // Network offline: giữ phiên cục bộ và kiểm tra trạng thái onboarding theo userId lưu gần nhất
      const offlineSeen = lastUserId ? await getOnboardingSeenForUser(lastUserId) : true;
      set({
        user: null,
        accessToken,
        refreshToken,
        authProvider: authProvider ?? "email",
        hasSeenOnboarding: offlineSeen,
        sessionExpired: false,
        isHydrated: true,
      });
    }
  },

  clearSession: async (options) => {
    await clearAuthTokens();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      authProvider: null,
      hasSeenOnboarding: false,
      sessionExpired: Boolean(options?.markExpired),
      isHydrated: true,
    });
  },
}));

// Bind API client 401 refresh failure callback directly into auth store
setSessionExpiredListener(() => {
  useAuthStore.getState().markSessionExpired();
});
