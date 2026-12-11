import { StyleSheet } from "react-native";
import { radii, spacing, touchTargets } from "@/theme/spacing";

export const styles = StyleSheet.create({
  button: {
    minHeight: touchTargets.buttonHeight,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
    textAlign: "center",
  },
});

