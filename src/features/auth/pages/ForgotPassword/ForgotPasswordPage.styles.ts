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
  callout: {
    marginBottom: spacing.md,
  },
  otpCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.ms,
  },
  otpHeader: {
    ...typography.label,
    letterSpacing: 0.6,
  },
  otpHint: {
    ...typography.caption,
    fontSize: 13,
  },
  resendRow: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resendText: {
    ...typography.label,
    fontSize: 14,
  },
  actions: {
    gap: spacing.sm + 2,
    marginTop: spacing.xs,
  },
});
