import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    borderBottomWidth: 1,
    paddingVertical: 10,
    zIndex: 2,
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    paddingVertical: 4,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  overline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  sectionHint: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  docRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  docInfo: {
    flex: 1,
    gap: 2,
  },
  docName: {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 19,
  },
  docMeta: {
    fontSize: 12,
    lineHeight: 17,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperCenter: {
    flex: 1,
    alignItems: "center",
  },
  stepperValue: {
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 30,
  },
  stepperUnit: {
    fontSize: 12,
  },
  modeGrid: {
    gap: 10,
  },
  modeCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 13,
    gap: 4,
  },
  modeTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  modeTitle: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  modeDesc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  timerToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 4,
    borderTopWidth: 1,
  },
  timerToggleText: {
    flex: 1,
    gap: 2,
  },
  chatBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  chatInput: {
    minHeight: 74,
    maxHeight: 140,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: "top",
  },
  chatFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  charCounter: {
    fontSize: 11.5,
  },
  clearPromptText: {
    fontSize: 12,
    fontWeight: "600",
  },
  intentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  intentTag: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  intentTagText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  chatMessagesList: {
    gap: 8,
  },
  userBubble: {
    alignSelf: "flex-end",
    maxWidth: "88%",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  userBubbleText: {
    fontSize: 13,
    lineHeight: 18,
  },
  assistantBubble: {
    alignSelf: "flex-start",
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  assistantLabel: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  assistantText: {
    fontSize: 13,
    lineHeight: 19,
  },
  suggestionChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  suggestionChipText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  callout: {
    marginBottom: 14,
  },
  loaderBox: {
    paddingVertical: 20,
    alignItems: "center",
    gap: 8,
  },
  prerequisiteCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 12,
    marginBottom: 14,
    alignItems: "center",
  },
  prerequisiteIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  prerequisiteTitle: {
    fontSize: 17,
    fontWeight: "700",
    lineHeight: 23,
    textAlign: "center",
  },
  prerequisiteBody: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
  },
  prerequisiteStepsList: {
    width: "100%",
    gap: 8,
    marginTop: 4,
  },
  prerequisiteStepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  prerequisiteStepBadge: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  prerequisiteStepNum: {
    fontSize: 12,
    fontWeight: "700",
  },
  prerequisiteStepBody: {
    flex: 1,
    gap: 2,
  },
  prerequisiteStepTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    lineHeight: 18,
  },
  prerequisiteStepDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  prerequisiteActions: {
    width: "100%",
    gap: 10,
    marginTop: 4,
  },
});
