import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  container: {
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.ms + 2,
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    fontSize: 16,
  },
  body: {
    ...typography.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
  },
});

