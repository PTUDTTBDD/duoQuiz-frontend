import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    padding: 10,
    gap: 6,
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 8,
  },
  captionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  captionText: {
    fontSize: 12,
    flex: 1,
  },
  zoomHint: {
    fontSize: 12,
    fontWeight: "600",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 680,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: "700",
    flex: 1,
  },
  closeButton: {
    padding: 6,
  },
  modalImage: {
    width: "100%",
    height: 360,
    borderRadius: 10,
  },
});

