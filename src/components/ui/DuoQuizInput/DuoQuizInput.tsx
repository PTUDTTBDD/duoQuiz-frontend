import { useRef, useState, type ComponentRef, type RefObject } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { Eye, EyeOff } from "@/components/ui/Icons/LucideIcons";
import { useKeyboardAwareScroll } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { useAppTheme } from "@/theme/ThemeProvider";
import { styles } from "./DuoQuizInput.styles";

export type DuoQuizInputRef = ComponentRef<typeof TextInput>;

interface DuoQuizInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  inputRef?: RefObject<DuoQuizInputRef | null>;
  returnKeyType?: TextInputProps["returnKeyType"];
  onSubmitEditing?: TextInputProps["onSubmitEditing"];
  submitBehavior?: TextInputProps["submitBehavior"];
  placeholder?: string;
  error?: string;
  helperText?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  autoCorrect?: boolean;
  editable?: boolean;
  multiline?: boolean;
  maxLength?: number;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

export function DuoQuizInput({
  label,
  value,
  onChangeText,
  onFocus,
  onBlur,
  inputRef,
  returnKeyType,
  onSubmitEditing,
  submitBehavior,
  placeholder,
  error,
  helperText,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "none",
  autoCorrect = false,
  editable = true,
  multiline = false,
  maxLength,
  containerStyle,
  testID,
}: DuoQuizInputProps) {
  const { colors } = useAppTheme();
  const keyboardAwareScroll = useKeyboardAwareScroll();
  const wrapperRef = useRef<ComponentRef<typeof View> | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [hidden, setHidden] = useState(secureTextEntry);

  const borderColor = error
    ? colors.error
    : isFocused
      ? colors.primary
      : colors.border;

  return (
    <View ref={wrapperRef} collapsable={false} style={[styles.wrapper, containerStyle]}>
      <Text style={[styles.label, { color: colors.textPrimary }]} maxFontSizeMultiplier={1.25}>
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          {
            borderColor,
            backgroundColor: editable ? colors.surface : colors.background,
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => {
            setIsFocused(true);
            keyboardAwareScroll?.notifyInputFocused(wrapperRef.current);
            onFocus?.();
          }}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          submitBehavior={submitBehavior}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry ? hidden : false}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          editable={editable}
          multiline={multiline}
          maxLength={maxLength}
          style={[styles.input, { color: colors.textPrimary }]}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Hiện mật khẩu" : "Ẩn mật khẩu"}
            onPress={() => setHidden((prev) => !prev)}
            style={styles.toggleButton}
          >
            {hidden ? (
              <Eye size={20} strokeWidth={2} color={colors.textMuted} />
            ) : (
              <EyeOff size={20} strokeWidth={2} color={colors.textMuted} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[styles.helperText, { color: colors.error }]} accessibilityRole="alert">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: colors.textMuted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
}
