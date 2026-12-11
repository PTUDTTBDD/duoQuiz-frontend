export interface AppColors {
  primary: string;
  primaryDark: string;
  lilac: string;
  primarySoft: string;
  primaryTintSurface: string;
  accent: string;
  darkBase: string;
  background: string;
  canvas: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;
  info: string;
  infoSoft: string;
  highlightFill: string;
  highlightStroke: string;
  overlay: string;
  onPrimary: string;
}

export const lightColors: AppColors = {
  primary: "#675ED0",
  primaryDark: "#5147B4",
  lilac: "#9187E6",
  primarySoft: "#EEEAFE",
  primaryTintSurface: "#F5F3FF",
  accent: "#3187F6",
  darkBase: "#241E4C",
  background: "#F8FAFC",
  canvas: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  textPrimary: "#10172B",
  textSecondary: "#334155",
  textMuted: "#64748B",
  border: "#E2E8F0",
  success: "#18845D",
  successSoft: "#E8F7F1",
  warning: "#A7650F",
  warningSoft: "#FEF3C7",
  error: "#C9364D",
  errorSoft: "#FFF1F2",
  info: "#1959B8",
  infoSoft: "#EFF6FF",
  highlightFill: "rgba(250, 204, 21, 0.22)",
  highlightStroke: "#EAB308",
  overlay: "rgba(16, 23, 43, 0.48)",
  onPrimary: "#FFFFFF",
};

export const darkColors: AppColors = {
  primary: "#8A81EB",
  primaryDark: "#675ED0",
  lilac: "#A9A1F2",
  primarySoft: "#2E275F",
  primaryTintSurface: "#1E1A3D",
  accent: "#60A5FA",
  darkBase: "#241E4C",
  background: "#0F1222",
  canvas: "#0F1222",
  surface: "#18172E",
  surfaceElevated: "#211F3D",
  textPrimary: "#F8FAFC",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
  border: "#2E2D4D",
  success: "#34D399",
  successSoft: "#11352B",
  warning: "#FBBF24",
  warningSoft: "#3B2B11",
  error: "#FB7185",
  errorSoft: "#3B1520",
  info: "#60A5FA",
  infoSoft: "#14274A",
  highlightFill: "rgba(250, 204, 21, 0.24)",
  highlightStroke: "#FACC15",
  overlay: "rgba(4, 6, 15, 0.7)",
  onPrimary: "#FFFFFF",
};

// Default export alias preserving backwards compatibility with existing imports
export const colors = lightColors;
