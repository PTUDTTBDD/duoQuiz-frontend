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
  topBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  brandText: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  logo: {
    width: 82,
    height: 60,
  },
  heroCallout: {
    marginBottom: spacing.lg,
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
  forgotRow: {
    alignItems: "flex-start",
    marginBottom: spacing.md,
  },
  linkText: {
    ...typography.label,
    fontSize: 14,
  },
  orOverline: {
    ...typography.overline,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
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
});
