import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  topBarInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  topBarScore: {
    fontSize: 13.5,
    fontWeight: "700",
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
  summaryCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    gap: 12,
    marginBottom: 14,
  },
  overline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  scoreHeadlineRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 10,
  },
  scoreBig: {
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
  },
  scorePercent: {
    fontSize: 18,
    fontWeight: "700",
  },
  recordBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  recordBannerBody: {
    flex: 1,
    gap: 2,
  },
  recordBannerTitle: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  recordBannerDesc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  bestComparisonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  bestComparisonText: {
    fontSize: 12.5,
    fontWeight: "600",
    flexShrink: 1,
  },
  summarySubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  metricsStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 2,
  },
  metricItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  metricDivider: {
    width: 1,
    height: 28,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  filterChip: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 9,
    alignItems: "center",
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  reviewCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
    marginBottom: 12,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  reviewStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  reviewStatusText: {
    fontSize: 13,
    fontWeight: "700",
  },
  reviewNumber: {
    fontSize: 12,
    fontWeight: "700",
  },
  questionTextStyle: {
    fontSize: 15.5,
    fontWeight: "600",
    lineHeight: 23,
  },
  optionsStack: {
    gap: 7,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  optionLetter: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
  },
  optionContent: {
    flex: 1,
  },
  explanationBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  explanationLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  sourceBox: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 8,
  },
  sourceInfoText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  reviewActionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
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
    fontWeight: "600",
  },
  bottomActions: {
    gap: 10,
    marginTop: 6,
  },
  centerLoader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 10,
  },
  callout: {
    marginBottom: 14,
  },
});
