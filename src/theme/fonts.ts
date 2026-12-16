import { Platform } from "react-native";
import { useFonts } from "expo-font";

export const COMPUTER_MODERN_FONTS = {
  math: "LatinModern-Math",
  regular: "ComputerModern-Regular",
  bold: "ComputerModern-Bold",
  italic: "ComputerModern-Italic",
} as const;

const lmMathAsset = require("../../assets/fonts/LatinModern-Math.otf");
const cmRegularAsset = require("../../assets/fonts/ComputerModern-Regular.ttf");
const cmBoldAsset = require("../../assets/fonts/ComputerModern-Bold.ttf");
const cmItalicAsset = require("../../assets/fonts/ComputerModern-Italic.ttf");

/**
 * Authentic LaTeX Computer Modern / Latin Modern Math (GUST OpenType Math) font stack.
 * LatinModern-Math.otf contains full Computer Modern glyphs for ALL math symbols
 * (∞, →, ⇒, ⇔, ≤, ≥, ≠, ×, ∈, ℝ, ∫, ∑, ∏, ⋈, Greek, digits, Latin), preventing
 * Android/iOS fallback to Roboto/San Francisco for symbols like `\infty`.
 */
export const MATH_FONT_FAMILY = Platform.select({
  web: `'${COMPUTER_MODERN_FONTS.math}', '${COMPUTER_MODERN_FONTS.regular}', 'Latin Modern Math', 'CMU Serif', 'Cambria Math', 'STIX Two Math', Georgia, serif`,
  default: COMPUTER_MODERN_FONTS.math,
});

export const MATH_FONT_FAMILY_BOLD = Platform.select({
  web: `'${COMPUTER_MODERN_FONTS.bold}', '${COMPUTER_MODERN_FONTS.math}', '${COMPUTER_MODERN_FONTS.regular}', 'CMU Serif', 'Cambria Math', Georgia, serif`,
  default: COMPUTER_MODERN_FONTS.bold,
});

export const MATH_FONT_FAMILY_ITALIC = Platform.select({
  web: `'${COMPUTER_MODERN_FONTS.italic}', '${COMPUTER_MODERN_FONTS.math}', '${COMPUTER_MODERN_FONTS.regular}', 'CMU Serif', 'Cambria Math', Georgia, serif`,
  default: COMPUTER_MODERN_FONTS.italic,
});

export function useAppFonts() {
  return useFonts({
    [COMPUTER_MODERN_FONTS.math]: lmMathAsset,
    [COMPUTER_MODERN_FONTS.regular]: cmRegularAsset,
    [COMPUTER_MODERN_FONTS.bold]: cmBoldAsset,
    [COMPUTER_MODERN_FONTS.italic]: cmItalicAsset,
  });
}
