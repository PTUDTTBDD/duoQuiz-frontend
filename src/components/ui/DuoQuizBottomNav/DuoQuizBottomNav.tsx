import { Platform, Pressable, Text, View } from "react-native";
import { useRouter, type Href } from "expo-router";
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
  allowPressActiveTab?: boolean;
}

const TAB_META: Record<
  string,
  { label: string; Icon: typeof Home; href: Href }
> = {
  "home/index": { label: "Trang chủ", Icon: Home, href: "/(tabs)/home" as Href },
  "subjects/index": { label: "Môn học", Icon: Folder, href: "/(tabs)/subjects" as Href },
  "review/index": { label: "Làm quiz", Icon: ListChecks, href: "/(tabs)/review" as Href },
  "profile/index": { label: "Cài đặt", Icon: SlidersHorizontal, href: "/(tabs)/profile" as Href },
};

const STANDALONE_ROUTES = [
  { key: "home", name: "home/index" },
  { key: "subjects", name: "subjects/index" },
  { key: "review", name: "review/index" },
  { key: "profile", name: "profile/index" },
] as const;

export type MainTabKey = (typeof STANDALONE_ROUTES)[number]["key"];

export function DuoQuizBottomNav({
  state,
  navigateToTab,
  insets,
  allowPressActiveTab = false,
}: DuoQuizTabBarProps) {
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
                if (!isFocused || allowPressActiveTab) {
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

/**
 * Thanh Bottom Navigation dùng lại cho các màn hình con nằm ngoài `(tabs)` (như Chi tiết môn học),
 * giữ giao diện đồng bộ 100% và cho phép chuyển nhanh giữa 4 tab chính hoặc quay về danh sách gốc.
 */
export function StandaloneBottomNav({ activeTab }: { activeTab: MainTabKey }) {
  const router = useRouter();
  const activeIndex = STANDALONE_ROUTES.findIndex((item) => item.key === activeTab);

  return (
    <DuoQuizBottomNav
      state={{
        index: activeIndex >= 0 ? activeIndex : 0,
        routes: STANDALONE_ROUTES.map((item) => ({ key: item.key, name: item.name })),
      }}
      allowPressActiveTab
      navigateToTab={(routeKey) => {
        const matched = STANDALONE_ROUTES.find((item) => item.key === routeKey);
        if (!matched) return;
        const target = TAB_META[matched.name]?.href;
        if (target) {
          router.replace(target);
        }
      }}
    />
  );
}
