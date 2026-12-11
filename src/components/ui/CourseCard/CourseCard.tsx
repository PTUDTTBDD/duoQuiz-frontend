import { Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { BookOpen, MoreVertical } from "@/components/ui/Icons/LucideIcons";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./CourseCard.styles";

interface CourseCardProps {
  title: string;
  subtitle: string;
  statusLabel: string;
  accentColor?: string | null;
  onPress: () => void;
  onMorePress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function CourseCard({
  title,
  subtitle,
  statusLabel,
  accentColor,
  onPress,
  onMorePress,
  style,
}: CourseCardProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.mainPressArea, pressed ? styles.pressed : null]}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
          <BookOpen
            size={22}
            strokeWidth={2}
            color={accentColor || colors.textPrimary}
          />
        </View>

        <View style={styles.content}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.textPrimary }]}
            maxFontSizeMultiplier={1.25}
          >
            {title}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.meta, { color: colors.textMuted }]}
            maxFontSizeMultiplier={1.25}
          >
            {subtitle}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.status, { color: colors.primaryDark }]}
            maxFontSizeMultiplier={1.25}
          >
            {statusLabel}
          </Text>
        </View>
      </Pressable>

      {onMorePress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tùy chọn cho môn ${title}`}
          hitSlop={8}
          onPress={onMorePress}
          style={({ pressed }) => [styles.actionButton, pressed ? styles.pressed : null]}
        >
          <MoreVertical size={20} strokeWidth={2} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}
