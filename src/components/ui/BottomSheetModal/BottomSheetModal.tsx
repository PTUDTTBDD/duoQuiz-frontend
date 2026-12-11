import type { PropsWithChildren } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useKeyboardState } from "@/lib/keyboard";
import { useAppTheme } from "@/theme/ThemeProvider";
import { useResponsive } from "@/theme/responsive";
import { styles } from "./BottomSheetModal.styles";

interface BottomSheetModalProps extends PropsWithChildren {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}

export function BottomSheetModal({
  visible,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetModalProps) {
  const { colors } = useAppTheme();
  const { isTablet, sheetMaxWidth } = useResponsive();
  const { height: windowHeight } = useWindowDimensions();
  const keyboard = useKeyboardState();

  const keyboardOffset = keyboard.isVisible ? keyboard.height : 0;
  const sheetMaxHeight = Math.max(240, windowHeight - keyboardOffset - 72);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={styles.dismissOverlay} onPress={onClose} />
        <View style={[styles.keyboardWrap, { marginBottom: keyboardOffset }]}>
          <View
            style={[
              styles.sheet,
              isTablet ? styles.sheetTablet : null,
              {
                maxWidth: sheetMaxWidth,
                maxHeight: sheetMaxHeight,
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            {title ? (
              <Text style={[styles.title, { color: colors.textPrimary }]} maxFontSizeMultiplier={1.25}>
                {title}
              </Text>
            ) : null}
            {subtitle ? (
              <Text style={[styles.subtitle, { color: colors.textSecondary }]} maxFontSizeMultiplier={1.25}>
                {subtitle}
              </Text>
            ) : null}
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

