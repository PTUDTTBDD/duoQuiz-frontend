import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
    width: "100%",
  },
  box: {
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    padding: 0,
  },
});

