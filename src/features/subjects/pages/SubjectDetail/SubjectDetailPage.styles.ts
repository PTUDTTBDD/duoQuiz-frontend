import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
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
    gap: 10,
    marginBottom: 16,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  colorBar: {
    width: 6,
    height: 28,
    borderRadius: 999,
  },
  overline: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 30,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  statPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statText: {
    fontSize: 12,
    fontWeight: "600",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  actionFlex: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  docCard: {
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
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
    width: 42,
    height: 42,
    borderRadius: 12,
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
    fontWeight: "700",
    lineHeight: 20,
  },
  docMeta: {
    fontSize: 12,
    lineHeight: 17,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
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
});
