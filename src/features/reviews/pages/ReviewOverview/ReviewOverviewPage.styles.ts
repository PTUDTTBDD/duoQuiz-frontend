import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  stickyHeader: {
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    zIndex: 2,
  },
  listFlex: {
    flex: 1,
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 32,
  },
  overline: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  ctaCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    marginBottom: 18,
  },
  ctaTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  ctaDesc: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  prerequisiteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  prerequisiteIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  prerequisiteTitleWrap: {
    flex: 1,
    gap: 2,
  },
  prerequisiteBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  stepsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  stepChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stepChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.9,
  },
  quizCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  quizBody: {
    flex: 1,
    gap: 3,
  },
  quizTitle: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  quizMeta: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  achievementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  achievementText: {
    fontSize: 12,
    fontWeight: "600",
    flexShrink: 1,
  },
  emptyBox: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
  },
  loaderBox: {
    paddingVertical: 32,
    alignItems: "center",
    gap: 8,
  },
});
