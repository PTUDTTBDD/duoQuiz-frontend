import { useEffect, useRef } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments, type Href } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "@/api/query-client";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useAutoOtaUpdates } from "@/lib/ota-updates";
import { useAppFonts } from "@/theme/fonts";
import { ThemeProvider } from "@/theme/ThemeProvider";

function OtaUpdatesWatcher() {
  useAutoOtaUpdates();
  return null;
}

function AuthBootstrapWatcher() {
  const router = useRouter();
  const segments = useSegments();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const sessionExpired = useAuthStore((state) => state.sessionExpired);
  const bootstrapSession = useAuthStore((state) => state.bootstrapSession);
  const startedRef = useRef(false);

  useEffect(() => {
    if (isHydrated || startedRef.current) return;
    startedRef.current = true;
    void bootstrapSession();
  }, [bootstrapSession, isHydrated]);

  useEffect(() => {
    if (!isHydrated || sessionExpired) return;
    const rootSegment = segments[0];
    const isPublicRoute =
      !rootSegment || rootSegment === "(auth)" || rootSegment === "onboarding";
    if (!isPublicRoute && !accessToken && !refreshToken) {
      router.replace("/(auth)/sign-in" as Href);
    }
  }, [accessToken, isHydrated, refreshToken, router, segments, sessionExpired]);

  return null;
}

function SessionExpirationGuard() {
  const router = useRouter();
  const segments = useSegments();
  const sessionExpired = useAuthStore((state) => state.sessionExpired);

  useEffect(() => {
    if (!sessionExpired) return;
    const isAlreadyInAuth = segments[0] === "(auth)";
    if (!isAlreadyInAuth) {
      router.replace("/(auth)/session-expired" as Href);
    }
  }, [router, segments, sessionExpired]);

  return null;
}

export default function RootLayout() {
  // Non-blocking preload of Computer Modern (CMU Serif) font for LaTeX math rendering
  useAppFonts();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <PaperProvider>
              <OtaUpdatesWatcher />
              <AuthBootstrapWatcher />
              <SessionExpirationGuard />
              <Stack screenOptions={{ headerShown: false }} />
            </PaperProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
