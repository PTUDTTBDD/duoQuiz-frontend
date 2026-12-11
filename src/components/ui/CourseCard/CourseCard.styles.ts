import { StyleSheet } from "react-native";
import { radii, spacing, touchTargets } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    overflow: "hidden",
  },
  mainPressArea: {
    flex: 1,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.ms + 2,
  },
  pressed: {
    opacity: 0.85,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 3,
  },
  title: {
    ...typography.title,
    fontSize: 16,
  },
  meta: {
    ...typography.caption,
    fontSize: 13,
  },
  status: {
    ...typography.label,
    fontSize: 13,
    marginTop: 2,
  },
  actionButton: {
    minWidth: touchTargets.minTap,
    minHeight: touchTargets.minTap,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.xs,
  },
});
