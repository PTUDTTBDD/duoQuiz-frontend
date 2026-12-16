import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  dockBar: {
    borderTopWidth: 1,
    paddingVertical: 10,
  },
  dockBarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  dockBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  dockBarTitle: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  countPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  miniStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  miniStatText: {
    fontSize: 12,
    fontWeight: "700",
  },
  dockBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dockActionLabel: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  overlayHost: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "flex-end",
    zIndex: 20,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  backdropPressable: {
    flex: 1,
  },
  drawerSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 14,
    shadowColor: "#10172B",
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  handleWrap: {
    alignItems: "center",
    paddingBottom: 8,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
  },
  drawerHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  drawerTitleButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minWidth: 0,
    paddingVertical: 2,
  },
  drawerTitle: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  drawerHeaderActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  quickSubmitBtn: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  quickSubmitText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  collapseIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
  legendLabel: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  gridScroll: {
    width: "100%",
  },
  gridContainer: {
    gap: 8,
    paddingBottom: 2,
  },
  gridRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },
  cell: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  cellSpacer: {
    flex: 1,
    height: 40,
  },
  cellText: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  activeDot: {
    position: "absolute",
    bottom: 4,
    width: 5,
    height: 5,
    borderRadius: 999,
  },
});
