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
  cardTablet: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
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
    marginBottom: spacing.md,
  },
  callout: {
    marginBottom: spacing.lg,
  },
  errorBox: {
    marginBottom: spacing.md,
  },
  actions: {
    gap: spacing.sm + 2,
  },
  googleGlyph: {
    fontSize: 17,
    fontWeight: "800",
  },
});

