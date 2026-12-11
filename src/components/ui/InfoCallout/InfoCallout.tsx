import type { PropsWithChildren } from "react";
import { Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./InfoCallout.styles";

export type InfoCalloutTone = "violet" | "error" | "success" | "neutral";

interface InfoCalloutProps extends PropsWithChildren {
  title?: string;
  body?: string;
  tone?: InfoCalloutTone;
  style?: StyleProp<ViewStyle>;
}

export function InfoCallout({
  title,
  body,
  tone = "violet",
  style,
  children,
}: InfoCalloutProps) {
  const { colors } = useAppTheme();

  const backgroundColor =
    tone === "error"
      ? colors.errorSoft
      : tone === "success"
        ? colors.successSoft
        : tone === "neutral"
          ? colors.surface
          : colors.primaryTintSurface;

  const borderColor =
    tone === "error"
      ? colors.error
      : tone === "success"
        ? colors.success
        : colors.border;

  const bodyColor =
    tone === "error"
      ? colors.error
      : tone === "violet" && !title
        ? colors.primaryDark
        : colors.textSecondary;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor, borderColor },
        style,
      ]}
    >
      {title ? (
        <Text style={[styles.title, { color: colors.textPrimary }]} maxFontSizeMultiplier={1.25}>
          {title}
        </Text>
      ) : null}
      {body ? (
        <Text style={[styles.body, { color: bodyColor }]} maxFontSizeMultiplier={1.25}>
          {body}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

