import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing.page,
    gap: spacing.sm,
  },
  overline: {
    ...typography.overline,
  },
  headline: {
    ...typography.display,
    fontSize: 26,
  },
  subtitle: {
    ...typography.bodyMedium,
    fontSize: 14,
    marginBottom: spacing.sm,
  },
});

