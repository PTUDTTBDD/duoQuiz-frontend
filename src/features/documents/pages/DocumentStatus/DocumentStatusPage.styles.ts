import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 36,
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
  overline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 28,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: "700",
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  liveStageText: {
    fontSize: 13,
    lineHeight: 18,
  },
  stepsList: {
    gap: 10,
    marginTop: 2,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  stepText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  metricsStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 16,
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
    fontSize: 20,
    fontWeight: "700",
    lineHeight: 24,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
  skippedRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  skippedPageText: {
    fontSize: 13,
    fontWeight: "600",
  },
  skippedReason: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "right",
  },
  callout: {
    marginBottom: 16,
  },
  actions: {
    gap: 10,
  },
  centerLoader: {
    paddingVertical: 48,
    alignItems: "center",
    gap: 10,
  },
});
