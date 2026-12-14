import { Platform } from "react-native";
import { useFonts } from "expo-font";

export const COMPUTER_MODERN_FONTS = {
  regular: "ComputerModern-Regular",
  bold: "ComputerModern-Bold",
  italic: "ComputerModern-Italic",
} as const;

const cmRegularAsset = require("../../assets/fonts/ComputerModern-Regular.ttf");
const cmBoldAsset = require("../../assets/fonts/ComputerModern-Bold.ttf");
const cmItalicAsset = require("../../assets/fonts/ComputerModern-Italic.ttf");

/**
 * Authentic LaTeX Computer Modern (CMU Serif) font stack for math expressions.
 * On native Android/iOS, always pair custom font families with normal fontWeight ("400")
 * so Android does not fall back to Roboto when rendering custom TTF fonts.
 */
export const MATH_FONT_FAMILY = Platform.select({
  web: `'${COMPUTER_MODERN_FONTS.regular}', 'CMU Serif', 'Latin Modern Roman', 'Cambria Math', 'STIX Two Math', Georgia, serif`,
  default: COMPUTER_MODERN_FONTS.regular,
});

export const MATH_FONT_FAMILY_BOLD = Platform.select({
  web: `'${COMPUTER_MODERN_FONTS.bold}', '${COMPUTER_MODERN_FONTS.regular}', 'CMU Serif', 'Cambria Math', Georgia, serif`,
  default: COMPUTER_MODERN_FONTS.bold,
});

export const MATH_FONT_FAMILY_ITALIC = Platform.select({
  web: `'${COMPUTER_MODERN_FONTS.italic}', '${COMPUTER_MODERN_FONTS.regular}', 'CMU Serif', 'Cambria Math', Georgia, serif`,
  default: COMPUTER_MODERN_FONTS.italic,
});

export function useAppFonts() {
  return useFonts({
    [COMPUTER_MODERN_FONTS.regular]: cmRegularAsset,
    [COMPUTER_MODERN_FONTS.bold]: cmBoldAsset,
    [COMPUTER_MODERN_FONTS.italic]: cmItalicAsset,
  });
}

