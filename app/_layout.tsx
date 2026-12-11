import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments, type Href } from "expo-router";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "@/api/query-client";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { ThemeProvider } from "@/theme/ThemeProvider";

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
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <PaperProvider>
            <SessionExpirationGuard />
            <Stack screenOptions={{ headerShown: false }} />
          </PaperProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
