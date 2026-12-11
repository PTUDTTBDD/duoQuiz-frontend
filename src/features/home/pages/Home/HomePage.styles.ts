import { StyleSheet } from "react-native";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  overline: {
    ...typography.overline,
  },
  title: {
    ...typography.display,
    fontSize: 26,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.ms,
  },
  sectionTitle: {
    ...typography.h2,
    fontSize: 18,
  },
  seeAll: {
    ...typography.label,
    fontSize: 14,
  },
  grid: {
    gap: spacing.ms,
  },
  gridTablet: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  gridItemTablet: {
    width: "48.5%",
  },
});
