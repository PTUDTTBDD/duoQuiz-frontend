import { Platform, StyleSheet } from "react-native";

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
  },
  bold: {
    fontWeight: "700",
  },
  inlineCode: {
    fontFamily: MONO_FONT,
    fontSize: 13.5,
  },
  inlineMath: {
    fontWeight: "600",
  },
  codeBlock: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  codeText: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    lineHeight: 19,
  },
  mathBlock: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  mathBlockText: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 24,
    textAlign: "center",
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
    borderRadius: 12,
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
    fontSize: 12.5,
    fontWeight: "700",
  },
  tableCellText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
});

