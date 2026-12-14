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
    paddingBottom: 36,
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
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  overline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  statusInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
  },
  metaText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  promptQuoteBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  promptQuoteLabel: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  promptQuoteText: {
    fontSize: 13,
    lineHeight: 19,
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
    textAlign: "center",
  },
  generatingBox: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 10,
  },
  generatingTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  generatingBody: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  modeCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 13,
    gap: 4,
  },
  modeHeader: {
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
  timerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  timerInfo: {
    flex: 1,
    gap: 2,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  skippedDocBlock: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 4,
  },
  skippedDocName: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  skippedPageItem: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  actions: {
    gap: 10,
  },
  historyCard: {
    marginTop: 14,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    flexWrap: "wrap",
  },
  bestInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  bestInlineText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  historyList: {
    marginTop: 2,
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
  },
  historyRowLeft: {
    flex: 1,
    gap: 2,
  },
  historyDate: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  historyMode: {
    fontSize: 12,
  },
  historyRowRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  historyScore: {
    fontSize: 14,
    fontWeight: "700",
  },
  bestTagText: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  centerLoader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    padding: 24,
  },
  callout: {
    marginBottom: 14,
  },
});
