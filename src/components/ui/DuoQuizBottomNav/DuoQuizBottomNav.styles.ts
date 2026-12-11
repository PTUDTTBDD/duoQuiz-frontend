import { StyleSheet } from "react-native";
import { radii, spacing, touchTargets } from "@/theme/spacing";

export const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 1,
    alignItems: "center",
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  row: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tabItem: {
    flex: 1,
    minHeight: touchTargets.minTap,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 4,
  },
  iconPill: {
    width: 44,
    height: 36,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
});

