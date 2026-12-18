import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontFamily: "BeVietnamPro-SemiBold",
    fontSize: 11,
    lineHeight: 15,
  },
  card: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    flex: 1,
  },
  cardTitle: {
    fontFamily: "BeVietnamPro-SemiBold",
    fontSize: 12.5,
    lineHeight: 17,
    flex: 1,
  },
  cardBody: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  staleNote: {
    fontFamily: "BeVietnamPro-Regular",
    fontSize: 11.5,
    lineHeight: 16,
    fontStyle: "italic",
  },
  sectionLabel: {
    fontFamily: "BeVietnamPro-SemiBold",
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginTop: 2,
  },
  sourcesList: {
    gap: 5,
  },
  pdfSourceText: {
    fontFamily: "BeVietnamPro-Regular",
    fontSize: 12,
    lineHeight: 17,
  },
  webLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 2,
  },
  webLinkText: {
    fontFamily: "BeVietnamPro-Medium",
    fontSize: 12,
    lineHeight: 17,
    textDecorationLine: "underline",
    flex: 1,
  },
});

