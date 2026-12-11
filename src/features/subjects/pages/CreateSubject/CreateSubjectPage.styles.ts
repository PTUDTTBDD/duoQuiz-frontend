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
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodyMedium,
    marginBottom: spacing.md,
  },
  errorBox: {
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.ms,
    marginTop: spacing.sm,
  },
  btnFlex: {
    flex: 1,
  },
});
