import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  exitButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  exitLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  counterText: {
    fontSize: 14,
    fontWeight: "700",
  },
  timerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  timerText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  progressTrack: {
    height: 4,
    width: "100%",
  },
  progressFill: {
    height: "100%",
  },
  bodyContainer: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  questionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
    marginBottom: 14,
  },
  questionMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  questionBadge: {
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  modeTag: {
    fontSize: 12,
    fontWeight: "600",
  },
  flagToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    borderWidth: 1.25,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  flagToggleText: {
    fontSize: 12,
    fontWeight: "700",
  },
  questionTextStyle: {
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 25,
  },
  optionsList: {
    gap: 10,
    marginBottom: 14,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  optionLetterBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  optionLetter: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  optionBody: {
    flex: 1,
    justifyContent: "center",
    paddingTop: 3,
  },
  optionTextStyle: {
    fontSize: 14.5,
    lineHeight: 21,
  },
  feedbackCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 8,
    marginBottom: 14,
  },
  feedbackHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  feedbackHint: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  footerBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  footerButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  footerBtnFlex: {
    flex: 1,
  },
  centerLoader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 10,
  },
  metaText: {
    fontSize: 14,
    textAlign: "center",
  },
  callout: {
    marginBottom: 14,
  },
  sheetRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  sheetFlex: {
    flex: 1,
  },
});
