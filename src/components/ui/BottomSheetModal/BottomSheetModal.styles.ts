import { StyleSheet } from "react-native";
import { radii, spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  dismissOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  keyboardWrap: {
    width: "100%",
    alignItems: "center",
  },
  sheet: {
    width: "100%",
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.page,
    paddingTop: spacing.ms,
    paddingBottom: spacing.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  sheetTablet: {
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    borderBottomWidth: 1,
    marginBottom: spacing.lg,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: radii.pill,
    alignSelf: "center",
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    fontSize: 22,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodyMedium,
    fontSize: 14,
    marginBottom: spacing.md,
  },
});
