import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, type StyleProp, type ViewStyle } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./DuoQuizButton.styles";

export type DuoQuizButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface DuoQuizButtonProps {
  label: string;
  onPress: () => void;
  variant?: DuoQuizButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function DuoQuizButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  leftIcon,
  style,
  testID,
}: DuoQuizButtonProps) {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;

  const backgroundColor = isDisabled
    ? variant === "ghost"
      ? "transparent"
      : colors.border
    : variant === "primary"
      ? colors.primary
      : variant === "secondary"
        ? colors.primarySoft
        : variant === "danger"
          ? colors.error
          : "transparent";

  const textColor = isDisabled
    ? colors.textMuted
    : variant === "primary" || variant === "danger"
      ? colors.onPrimary
      : colors.primaryDark;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor },
        pressed && !isDisabled ? styles.pressed : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.label, { color: textColor }]} maxFontSizeMultiplier={1.25}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

