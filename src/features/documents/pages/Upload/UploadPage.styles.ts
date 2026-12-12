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
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 32,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 16,
  },
  subjectPickerBox: {
    marginBottom: 16,
    gap: 8,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  subjectChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  subjectChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  subjectChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  pickerCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: "dashed",
    padding: 22,
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  pickerIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  pickerTitle: {
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  pickerHint: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  callout: {
    marginBottom: 14,
  },
  queueList: {
    gap: 10,
    marginBottom: 18,
  },
  queueCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  queueTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  queueBody: {
    flex: 1,
    gap: 3,
  },
  queueFileName: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
  },
  queueMeta: {
    fontSize: 12,
    lineHeight: 17,
  },
  removeBtn: {
    padding: 4,
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  actions: {
    gap: 10,
  },
});
