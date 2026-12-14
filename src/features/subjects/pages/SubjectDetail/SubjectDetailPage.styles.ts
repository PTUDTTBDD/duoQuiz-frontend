import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  stickyHeader: {
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    zIndex: 2,
  },
  listFlex: {
    flex: 1,
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 32,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 8,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  headerCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    marginBottom: 16,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  colorBar: {
    width: 4,
    height: 30,
    borderRadius: 999,
  },
  overline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
  },
  description: {
    fontSize: 14,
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
  metricItemCentered: {
    alignItems: "center",
  },
  metricDivider: {
    width: 1,
    height: 28,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 22,
    textAlign: "center",
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    textAlign: "center",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 4,
  },
  actionFlex: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.9,
    marginBottom: 10,
  },
  docCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  docTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  docMainPress: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
  },
  docIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  docBody: {
    flex: 1,
    gap: 4,
  },
  docTitle: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  docMeta: {
    fontSize: 12,
    lineHeight: 17,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  moreBtn: {
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  errorStrip: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 10,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyBox: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  centerLoader: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 10,
  },
  sheetRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  sheetFlex: {
    flex: 1,
  },
  sheetError: {
    marginBottom: 12,
  },
  quizzesSection: {
    marginTop: 18,
  },
  quizCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  quizBody: {
    flex: 1,
    gap: 3,
  },
  quizAchievementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  quizAchievementText: {
    fontSize: 12,
    fontWeight: "600",
    flexShrink: 1,
  },
});
