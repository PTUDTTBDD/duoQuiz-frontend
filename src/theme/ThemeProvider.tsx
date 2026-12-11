import { useEffect, type PropsWithChildren } from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import { create } from "zustand";
import { getThemeMode, saveThemeMode, type ThemeMode } from "@/lib/secure-storage";
import { darkColors, lightColors, type AppColors } from "./colors";

interface ThemeStoreState {
  mode: ThemeMode;
  previewDark: boolean;
  isLoaded: boolean;
  loadTheme: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  setPreviewDark: (preview: boolean) => void;
}

export const useThemeStore = create<ThemeStoreState>((set) => ({
  mode: "light",
  previewDark: false,
  isLoaded: false,

  loadTheme: async () => {
    const mode = await getThemeMode();
    set({ mode, isLoaded: true });
  },

  setThemeMode: async (mode) => {
    set({ mode, previewDark: false });
    await saveThemeMode(mode);
  },

  setPreviewDark: (previewDark) => set({ previewDark }),
}));

export interface AppTheme {
  mode: ThemeMode;
  resolvedScheme: "light" | "dark";
  isDark: boolean;
  colors: AppColors;
}

export function useAppTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const mode = useThemeStore((state) => state.mode);
  const previewDark = useThemeStore((state) => state.previewDark);

  const resolvedScheme: "light" | "dark" = previewDark
    ? "dark"
    : mode === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : mode;

  return {
    mode,
    resolvedScheme,
    isDark: resolvedScheme === "dark",
    colors: resolvedScheme === "dark" ? darkColors : lightColors,
  };
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const loadTheme = useThemeStore((state) => state.loadTheme);
  const { isDark } = useAppTheme();

  useEffect(() => {
    void loadTheme();
  }, [loadTheme]);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      {children}
    </>
  );
}

