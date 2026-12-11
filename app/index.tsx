import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect, type Href } from "expo-router";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useAppTheme } from "@/theme/ThemeProvider";

export default function EntryRoute() {
  const { colors } = useAppTheme();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const hasSeenOnboarding = useAuthStore((state) => state.hasSeenOnboarding);
  const accessToken = useAuthStore((state) => state.accessToken);
  const sessionExpired = useAuthStore((state) => state.sessionExpired);
  const bootstrapSession = useAuthStore((state) => state.bootstrapSession);

  useEffect(() => {
    if (!isHydrated) {
      void bootstrapSession();
    }
  }, [bootstrapSession, isHydrated]);

  if (!isHydrated) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.canvas,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (sessionExpired) {
    return <Redirect href={"/(auth)/session-expired" as Href} />;
  }

  if (accessToken) {
    if (!hasSeenOnboarding) {
      return <Redirect href={"/onboarding" as Href} />;
    }
    return <Redirect href="/(tabs)/home" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
