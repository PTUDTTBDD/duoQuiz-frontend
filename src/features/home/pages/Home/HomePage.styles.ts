import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  overline: {
    ...typography.overline,
  },
  title: {
    ...typography.display,
    fontSize: 26,
  },
  statusCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.ms,
  },
  statusHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  statusTitle: {
    ...typography.overline,
    fontSize: 11.5,
  },
  masteredPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  masteredPillText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  statusBreakdownText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  statusFootNote: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  boxesRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 8,
  },
  boxCell: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  boxValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  boxName: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  boxInterval: {
    fontSize: 10.5,
    fontWeight: "500",
  },
  reminderBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  reminderIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  reminderBody: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  reminderTitle: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  reminderSubtitle: {
    fontSize: 12,
    lineHeight: 17,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.ms,
  },
  sectionTitle: {
    ...typography.h2,
    fontSize: 18,
  },
  seeAll: {
    ...typography.label,
    fontSize: 14,
  },
  grid: {
    gap: spacing.ms,
  },
  gridTablet: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  gridItemTablet: {
    width: "48.5%",
  },
});
