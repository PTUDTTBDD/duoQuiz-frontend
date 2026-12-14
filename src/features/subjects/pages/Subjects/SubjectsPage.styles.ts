import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerBlock: {
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.ms,
    borderBottomWidth: 1,
    zIndex: 2,
  },
  title: {
    ...typography.display,
    fontSize: 28,
  },
  subtitle: {
    ...typography.bodyMedium,
    marginTop: -spacing.xs,
  },
  toolbarRow: {
    gap: spacing.ms,
  },
  toolbarRowTablet: {
    flexDirection: "row",
    alignItems: "center",
  },
  searchFlex: {
    flex: 1,
  },
  createBtnTablet: {
    minWidth: 168,
  },
  countLabel: {
    ...typography.overline,
    marginTop: spacing.xs,
  },
  listFlex: {
    flex: 1,
  },
  listContent: {
    paddingTop: spacing.ms,
    paddingBottom: spacing.xl,
  },
  columnWrapper: {
    gap: spacing.ms,
    marginBottom: spacing.ms,
  },
  singleItemWrap: {
    marginBottom: spacing.ms,
  },
  emptyCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  emptyIconBox: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    ...typography.title,
    textAlign: "center",
  },
  emptyBody: {
    ...typography.bodyMedium,
    fontSize: 14,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  footerHint: {
    ...typography.caption,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  sheetButtonsRow: {
    flexDirection: "row",
    gap: spacing.ms,
    marginTop: spacing.sm,
  },
  sheetBtnFlex: {
    flex: 1,
  },
  sheetError: {
    marginBottom: spacing.ms,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    borderWidth: 2.5,
  },
  actionSheetList: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  centerState: {
    paddingVertical: spacing.xxl,
    alignItems: "center",
    gap: spacing.sm,
  },
});
