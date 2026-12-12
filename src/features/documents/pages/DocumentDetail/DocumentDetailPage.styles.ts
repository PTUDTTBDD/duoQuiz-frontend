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
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    marginBottom: 16,
  },
  overline: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 28,
  },
  metaText: {
    fontSize: 13,
    lineHeight: 19,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 12,
    fontWeight: "700",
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
    minWidth: 94,
    flexGrow: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  pageTileTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  pageTileSub: {
    fontSize: 11,
    fontWeight: "600",
  },
  skippedRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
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
