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
    fontSize: 23,
    fontWeight: "700",
    lineHeight: 29,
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
    padding: 16,
    gap: 12,
    marginBottom: 14,
  },
  previewBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  previewLabel: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  previewText: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  reasonOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  reasonTextWrap: {
    flex: 1,
    gap: 2,
  },
  reasonTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  reasonDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  noteInput: {
    minHeight: 88,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: "top",
  },
  charCount: {
    fontSize: 11.5,
    textAlign: "right",
  },
  callout: {
    marginBottom: 14,
  },
  successBox: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 10,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  successBody: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
});
