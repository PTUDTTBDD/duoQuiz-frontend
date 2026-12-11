import { create } from "zustand";
import { ApiClientError, setSessionExpiredListener } from "@/api/client";
import {
  clearAuthTokens,
  getAccessToken,
  getAuthProvider,
  getOnboardingSeen,
  getRefreshToken,
  saveAuthProvider,
  saveAuthTokens,
  setOnboardingSeen,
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
  setSession: (session: AuthTokensResponse, provider?: AuthProviderType) => Promise<void>;
  setUser: (user: PublicUser | null) => void;
  markOnboardingSeen: () => Promise<void>;
  markSessionExpired: () => void;
  bootstrapSession: () => Promise<void>;
  clearSession: (options?: { markExpired?: boolean }) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  authProvider: null,
  hasSeenOnboarding: false,
  sessionExpired: false,
  isHydrated: false,

  setSession: async (session, provider = "email") => {
    await Promise.all([
      saveAuthTokens(session.accessToken, session.refreshToken),
      saveAuthProvider(provider),
    ]);
    set({
      user: session.user,
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      authProvider: provider,
      sessionExpired: false,
      isHydrated: true,
    });
  },

  setUser: (user) => set({ user }),

  markOnboardingSeen: async () => {
    await setOnboardingSeen(true);
    set({ hasSeenOnboarding: true });
  },

  markSessionExpired: () =>
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      authProvider: null,
      sessionExpired: true,
      isHydrated: true,
    }),

  bootstrapSession: async () => {
    const [accessToken, refreshToken, authProvider, hasSeenOnboarding] = await Promise.all([
      getAccessToken(),
      getRefreshToken(),
      getAuthProvider(),
      getOnboardingSeen(),
    ]);

    if (!accessToken && !refreshToken) {
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        authProvider: null,
        hasSeenOnboarding,
        sessionExpired: false,
        isHydrated: true,
      });
      return;
    }

    try {
      const { user } = await getCurrentUser();
      const [freshAccess, freshRefresh] = await Promise.all([
        getAccessToken(),
        getRefreshToken(),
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
          hasSeenOnboarding,
          sessionExpired: true,
          isHydrated: true,
        });
        return;
      }

      // Network offline: keep local tokens so user isn't forced out unnecessarily
      set({
        user: null,
        accessToken,
        refreshToken,
        authProvider: authProvider ?? "email",
        hasSeenOnboarding,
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
      sessionExpired: Boolean(options?.markExpired),
      isHydrated: true,
    });
  },
}));

// Bind API client 401 refresh failure callback directly into auth store
setSessionExpiredListener(() => {
  useAuthStore.getState().markSessionExpired();
});
