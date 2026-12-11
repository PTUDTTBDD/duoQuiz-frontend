import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: spacing.lg,
  },
  overline: {
    ...typography.overline,
    marginBottom: spacing.md,
  },
  heroCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.page,
    marginBottom: spacing.md,
    gap: spacing.ms,
  },
  illustrationBox: {
    borderRadius: radii.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  cardHeading: {
    ...typography.title,
    fontSize: 18,
  },
  tagline: {
    ...typography.h2,
    fontSize: 20,
  },
  description: {
    ...typography.bodyMedium,
    lineHeight: 22,
  },
  exampleCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.page,
    marginBottom: spacing.lg,
    gap: spacing.xs + 2,
  },
  exampleLabel: {
    ...typography.title,
    fontSize: 16,
  },
  exampleMetric: {
    ...typography.h1,
    fontSize: 22,
  },
  exampleNote: {
    ...typography.bodyMedium,
    fontSize: 14,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  actions: {
    gap: spacing.sm,
  },
});

