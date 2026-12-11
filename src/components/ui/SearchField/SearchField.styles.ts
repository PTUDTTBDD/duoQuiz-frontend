import { StyleSheet } from "react-native";
import { radii, spacing, touchTargets } from "@/theme/spacing";

export const styles = StyleSheet.create({
  container: {
    minHeight: touchTargets.buttonHeight,
    borderRadius: radii.md,
    borderWidth: 1,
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
  clearButton: {
    minWidth: 32,
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
  },
});

