import { StyleSheet } from "react-native";
import { radii, spacing, touchTargets } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: spacing.ms,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs + 2,
  },
  inputRow: {
    minHeight: touchTargets.inputHeight,
    borderRadius: radii.md,
    borderWidth: 1.25,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    paddingVertical: spacing.ms,
  },
  toggleButton: {
    minWidth: 36,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  helperText: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
});

