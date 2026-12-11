import { Pressable, TextInput, View, type StyleProp, type ViewStyle } from "react-native";
import { Search, X } from "@/components/ui/Icons/LucideIcons";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./SearchField.styles";

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}

export function SearchField({
  value,
  onChangeText,
  placeholder = "Tìm môn học",
  style,
}: SearchFieldProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <Search size={20} strokeWidth={2} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        style={[styles.input, { color: colors.textPrimary }]}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xóa tìm kiếm"
          onPress={() => onChangeText("")}
          style={styles.clearButton}
        >
          <X size={18} strokeWidth={2} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}
