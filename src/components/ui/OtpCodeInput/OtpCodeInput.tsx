import { useRef, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import { useKeyboardAwareScroll } from "@/components/ui/KeyboardAwareScrollView/KeyboardAwareScrollView";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./OtpCodeInput.styles";

interface OtpCodeInputProps {
  value: string;
  onChange: (nextCode: string) => void;
  length?: number;
  hasError?: boolean;
  disabled?: boolean;
}

type TextInputRef = ComponentRef<typeof TextInput>;

export function OtpCodeInput({
  value,
  onChange,
  length = 6,
  hasError = false,
  disabled = false,
}: OtpCodeInputProps) {
  const { colors } = useAppTheme();
  const { otpBoxSize } = useResponsive();
  const keyboardAwareScroll = useKeyboardAwareScroll();
  const rowRef = useRef<ComponentRef<typeof View> | null>(null);
  const refs = useRef<Array<TextInputRef | null>>([]);

  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const handleChangeAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = digits.map((d, i) => (i === index ? "" : d)).join("");
      onChange(next);
      return;
    }

    if (cleaned.length > 1) {
      const nextDigits = [...digits];
      for (let offset = 0; offset < cleaned.length && index + offset < length; offset++) {
        nextDigits[index + offset] = cleaned[offset];
      }
      onChange(nextDigits.join(""));
      const nextFocus = Math.min(length - 1, index + cleaned.length);
      refs.current[nextFocus]?.focus();
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleaned[0];
    onChange(nextDigits.join(""));
    if (index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === "Backspace" && !digits[index] && index > 0) {
      const nextDigits = [...digits];
      nextDigits[index - 1] = "";
      onChange(nextDigits.join(""));
      refs.current[index - 1]?.focus();
    }
  };

  return (
    <View ref={rowRef} collapsable={false} style={styles.row}>
      {digits.map((digit, index) => (
        <TextInput
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          value={digit}
          onFocus={() => keyboardAwareScroll?.notifyInputFocused(rowRef.current)}
          onChangeText={(text) => handleChangeAt(index, text)}
          onKeyPress={(event) => handleKeyPress(index, event.nativeEvent.key)}
          keyboardType="number-pad"
          maxLength={length}
          editable={!disabled}
          selectTextOnFocus
          accessibilityLabel={`Chữ số OTP thứ ${index + 1}`}
          style={[
            styles.box,
            {
              width: otpBoxSize,
              height: otpBoxSize + 6,
              borderColor: hasError
                ? colors.error
                : digit
                  ? colors.primary
                  : colors.border,
              backgroundColor: colors.surface,
              color: hasError ? colors.error : colors.primaryDark,
            },
          ]}
        />
      ))}
    </View>
  );
}
