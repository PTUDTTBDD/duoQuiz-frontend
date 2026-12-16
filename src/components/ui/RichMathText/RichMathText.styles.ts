import { Platform, StyleSheet, type TextStyle } from "react-native";
import { MATH_FONT_FAMILY } from "@/theme/fonts";

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 23,
    includeFontPadding: false,
  },
  flowParagraph: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    rowGap: 4,
  },
  flowLineBreak: {
    width: "100%",
    height: 4,
  },
  bold: {
    fontWeight: "700",
  },
  inlineCode: {
    fontFamily: MONO_FONT,
    fontSize: 13.5,
  },
  inlineMath: {
    fontFamily: MATH_FONT_FAMILY,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "400",
    includeFontPadding: false,
  },
  mathPartText: {
    fontFamily: MATH_FONT_FAMILY,
    fontWeight: "400",
    includeFontPadding: false,
  },
  mathSup: {
    fontFamily: MATH_FONT_FAMILY,
    fontSize: 13,
    lineHeight: 15,
    fontWeight: "400",
    includeFontPadding: false,
    ...(Platform.OS === "web"
      ? ({ verticalAlign: "super" } as unknown as TextStyle)
      : {}),
  },
  mathSub: {
    fontFamily: MATH_FONT_FAMILY,
    fontSize: 13,
    lineHeight: 15,
    fontWeight: "400",
    includeFontPadding: false,
    ...(Platform.OS === "web"
      ? ({ verticalAlign: "sub" } as unknown as TextStyle)
      : {}),
  },
  codeBlock: {
    borderRadius: 8,
    borderWidth: 1.3,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  codeText: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    lineHeight: 19,
  },
  mathBlock: {
    borderRadius: 8,
    borderWidth: 1,
  },
  mathBlockScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  mathBlockText: {
    fontFamily: MATH_FONT_FAMILY,
    fontSize: 19,
    fontWeight: "400",
    lineHeight: 26,
    textAlign: "center",
    includeFontPadding: false,
  },
  fractionBox: {
    alignItems: "center",
    gap: 3,
  },
  fractionLine: {
    height: 1.5,
    minWidth: 44,
    alignSelf: "stretch",
  },
  tableScroll: {
    borderRadius: 8,
    borderWidth: 1,
    overflow: "hidden",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableCell: {
    minWidth: 68,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    justifyContent: "center",
  },
  tableHeaderText: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  tableCellText: {
    fontSize: 13.5,
    lineHeight: 18,
  },
});
