import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Folder, Home, ListChecks, SlidersHorizontal } from "@/components/ui/Icons/LucideIcons";
import { useKeyboardState } from "@/lib/keyboard";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./DuoQuizBottomNav.styles";

export interface DuoQuizTabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  navigateToTab: (routeKey: string) => void;
  insets?: { bottom: number };
}

const TAB_META: Record<
  string,
  { label: string; Icon: typeof Home }
> = {
  "home/index": { label: "Trang chủ", Icon: Home },
  "subjects/index": { label: "Môn học", Icon: Folder },
  "review/index": { label: "Làm quiz", Icon: ListChecks },
  "profile/index": { label: "Cài đặt", Icon: SlidersHorizontal },
};

export function DuoQuizBottomNav({ state, navigateToTab, insets }: DuoQuizTabBarProps) {
  const { colors } = useAppTheme();
  const { bottomNavMaxWidth } = useResponsive();
  const safeInsets = useSafeAreaInsets();
  const keyboard = useKeyboardState();
  const bottomInset = insets?.bottom ?? safeInsets.bottom;

  if (Platform.OS !== "web" && keyboard.isVisible) {
    return null;
  }

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: Math.max(bottomInset, 10),
        },
      ]}
    >
      <View style={[styles.row, { maxWidth: bottomNavMaxWidth }]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = TAB_META[route.name] ?? { label: route.name, Icon: Home };
          const IconComponent = meta.Icon;
          const iconColor = isFocused ? colors.primaryDark : colors.textPrimary;
          const labelColor = isFocused ? colors.primaryDark : colors.textMuted;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={() => {
                if (!isFocused) {
                  navigateToTab(route.key);
                }
              }}
              style={styles.tabItem}
            >
              <View
                style={[
                  styles.iconPill,
                  isFocused ? { backgroundColor: colors.primarySoft } : null,
                ]}
              >
                <IconComponent size={22} strokeWidth={2} color={iconColor} />
              </View>
              <Text
                numberOfLines={1}
                style={[styles.label, { color: labelColor }]}
                maxFontSizeMultiplier={1.15}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
