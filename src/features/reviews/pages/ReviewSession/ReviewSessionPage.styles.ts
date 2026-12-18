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
  boxPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  boxPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  progressTrack: {
    height: 4,
    width: "100%",
  },
  progressFill: {
    height: "100%",
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 28,
  },
  earlyBanner: {
    marginBottom: 12,
  },
  questionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    marginBottom: 14,
  },
  questionMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  subjectTag: {
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 0.6,
    flex: 1,
  },
  metaTag: {
    fontSize: 12,
    fontWeight: "600",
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
    gap: 10,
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
    flex: 1,
  },
  boxTransitionPill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  boxTransitionText: {
    fontSize: 12,
    fontWeight: "700",
  },
  feedbackActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 4,
  },
  inlineActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inlineActionText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  footerBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  centerWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
  },
  emptyCard: {
    width: "100%",
    maxWidth: 440,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    gap: 12,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  emptyActions: {
    width: "100%",
    gap: 10,
    marginTop: 4,
  },
  callout: {
    marginBottom: 12,
    width: "100%",
  },
});
