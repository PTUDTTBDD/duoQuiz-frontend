import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  stickyHeader: {
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    zIndex: 2,
  },
  scrollFlex: {
    flex: 1,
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
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    marginBottom: 16,
  },
  headerMetaRow: {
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
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    fontSize: 21,
    fontWeight: "700",
    lineHeight: 28,
  },
  metaText: {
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
    lineHeight: 22,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
    textAlign: "center",
  },
  actionsRow: {
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  pagesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  pageTile: {
    minWidth: 96,
    flexGrow: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  pageTileTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  pageTileSub: {
    fontSize: 12,
    fontWeight: "500",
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
    textAlign: "right",
  },
  callout: {
    marginBottom: 14,
  },
  centerLoader: {
    paddingVertical: 48,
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
});
