import type { PropsWithChildren } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./ResponsiveContainer.styles";

export type ContainerVariant = "form" | "content" | "wide";

interface ResponsiveContainerProps extends PropsWithChildren {
  variant?: ContainerVariant;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

export function ResponsiveContainer({
  children,
  variant = "content",
  padded = true,
  style,
  contentStyle,
}: ResponsiveContainerProps) {
  const { horizontalPadding, formMaxWidth, contentMaxWidth, wideMaxWidth, isTablet } =
    useResponsive();

  const maxWidth =
    variant === "form"
      ? formMaxWidth
      : variant === "wide"
        ? wideMaxWidth
        : contentMaxWidth;

  return (
    <View
      style={[
        styles.outer,
        padded ? { paddingHorizontal: horizontalPadding } : null,
        style,
      ]}
    >
      <View
        style={[
          styles.inner,
          isTablet ? { maxWidth } : null,
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

