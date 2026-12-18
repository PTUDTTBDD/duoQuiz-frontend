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
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    flex: 1,
  },
  timerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  timerText: {
    fontSize: 12,
    fontWeight: "700",
  },
  scrollContent: {
    paddingTop: 14,
    paddingBottom: 24,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendSwatch: {
    width: 11,
    height: 11,
    borderRadius: 3.5,
    borderWidth: 1.5,
  },
  legendFlagSwatch: {
    width: 11,
    height: 11,
    borderRadius: 3.5,
    borderWidth: 1,
    overflow: "hidden",
    position: "relative",
  },
  legendLabel: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  gridCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 8,
    marginBottom: 14,
  },
  gridHint: {
    fontSize: 12,
    marginBottom: 4,
  },
  gridRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },
  cell: {
    flex: 1,
    height: 52,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    gap: 1,
  },
  cellSpacer: {
    flex: 1,
    height: 52,
  },
  cellNumber: {
    fontSize: 14.5,
    fontWeight: "800",
  },
  cellChoice: {
    fontSize: 11,
    fontWeight: "700",
  },
  flagCornerTriangle: {
    position: "absolute",
    top: 0,
    right: 0,
  },
  warningCallout: {
    marginBottom: 6,
  },
  footerBar: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  footerFlex: {
    flex: 1,
  },
});

