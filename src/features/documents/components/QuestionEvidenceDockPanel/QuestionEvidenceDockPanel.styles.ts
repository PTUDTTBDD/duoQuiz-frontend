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
  dockTitle: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  dockBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dockActionText: {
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
    zIndex: 1,
  },
  backdropPressable: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  drawerSheet: {
    zIndex: 2,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 14,
    shadowColor: "#10172B",
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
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
  drawerHeaderLeft: {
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
  collapseBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  collapseBtnText: {
    fontSize: 12,
    fontWeight: "600",
  },
  bodyScroll: {
    width: "100%",
  },
  bodyContent: {
    gap: 10,
    paddingBottom: 4,
  },
  questionBox: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  questionText: {
    fontSize: 14.5,
    fontWeight: "600",
    lineHeight: 21,
  },
  optionCard: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  optionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  optionTag: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  optionContentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  letterPill: {
    minWidth: 24,
    height: 24,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    marginTop: 1,
  },
  letterText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  optionTextWrap: {
    flex: 1,
    justifyContent: "center",
  },
  optionText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  unansweredNote: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  unansweredNoteText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
});

