import { StyleSheet } from "react-native";

export const WHEEL_ITEM_HEIGHT = 44;
export const WHEEL_VISIBLE_ROWS = 5;
export const WHEEL_VIEWPORT_HEIGHT = WHEEL_ITEM_HEIGHT * WHEEL_VISIBLE_ROWS;
export const WHEEL_PADDING_VERTICAL = WHEEL_ITEM_HEIGHT * 2;

export const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    paddingVertical: 6,
  },
  headersRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  headerCol: {
    flex: 1,
    alignItems: "center",
  },
  headerSpacer: {
    width: 24,
  },
  headerLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  wheelsStage: {
    position: "relative",
    height: WHEEL_VIEWPORT_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  selectionBand: {
    position: "absolute",
    left: 4,
    right: 4,
    top: WHEEL_PADDING_VERTICAL,
    height: WHEEL_ITEM_HEIGHT,
    borderRadius: 12,
    borderWidth: 1.25,
  },
  columnWrap: {
    flex: 1,
    height: WHEEL_VIEWPORT_HEIGHT,
    overflow: "hidden",
  },
  scrollContent: {
    paddingVertical: WHEEL_PADDING_VERTICAL,
  },
  wheelItem: {
    height: WHEEL_ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  wheelItemText: {
    textAlign: "center",
    includeFontPadding: false,
  },
  colonWrap: {
    width: 24,
    height: WHEEL_ITEM_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  colonText: {
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 30,
  },
});

