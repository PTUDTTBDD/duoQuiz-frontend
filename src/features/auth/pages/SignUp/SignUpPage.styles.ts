import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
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
  errorBox: {
    marginBottom: spacing.md,
  },
  hintBox: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  actions: {
    gap: spacing.sm + 2,
  },
  googleGlyph: {
    fontSize: 17,
    fontWeight: "800",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs + 2,
    marginTop: spacing.md,
  },
  footerText: {
    ...typography.label,
    fontSize: 14,
  },
  successStat: {
    ...typography.h1,
    fontSize: 20,
    marginVertical: spacing.xs,
  },
  successBox: {
    marginBottom: spacing.lg,
  },
});
