import { StyleSheet } from "react-native";
import { radii, spacing, touchTargets } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: touchTargets.minTap,
    alignSelf: "flex-start",
    marginBottom: spacing.xs,
  },
  backLabel: {
    ...typography.label,
    fontSize: 14,
  },
  overline: {
    ...typography.overline,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.display,
    fontSize: 26,
  },
  subtitle: {
    ...typography.bodyMedium,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  menuList: {
    gap: spacing.ms,
    marginBottom: spacing.lg,
  },
  menuCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.ms,
  },
  menuCardPressed: {
    opacity: 0.86,
  },
  menuIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  menuBody: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    ...typography.title,
    fontSize: 16,
  },
  menuSub: {
    ...typography.caption,
    fontSize: 13,
  },
  sectionCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.ms,
  },
  badge: {
    paddingHorizontal: spacing.ms,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    alignSelf: "flex-start",
  },
  badgeText: {
    ...typography.caption,
    fontWeight: "700",
  },
  radioCard: {
    borderRadius: radii.lg,
    borderWidth: 1.5,
    padding: spacing.md,
    marginBottom: spacing.ms,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.ms,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
  },
  presetRow: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
    marginTop: spacing.xs,
  },
  presetChip: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1.25,
    alignItems: "center",
    justifyContent: "center",
  },
  presetText: {
    ...typography.label,
    fontSize: 14,
  },
  clockInfoBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  clockInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  clockInfoText: {
    fontSize: 12.5,
    lineHeight: 18,
    flex: 1,
  },
  osStatusRow: {
    borderTopWidth: 1,
    paddingTop: 6,
    marginTop: 4,
    alignItems: "flex-start",
  },
  androidTipBox: {
    marginTop: 4,
  },
  actions: {
    gap: spacing.sm + 2,
    marginTop: spacing.sm,
  },
  sheetRow: {
    flexDirection: "row",
    gap: spacing.ms,
    marginTop: spacing.md,
  },
  sheetFlex: {
    flex: 1,
  },
  feedbackBox: {
    marginBottom: spacing.md,
  },
});
