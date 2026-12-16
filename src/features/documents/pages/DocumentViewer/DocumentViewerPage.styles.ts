import { StyleSheet } from "react-native";

export const PAGE_CHIP_WIDTH = 44;
export const PAGE_CHIP_GAP = 8;
export const VIEWER_PAGE_PADDING = 12;

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    minWidth: 84,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
  },
  topCenter: {
    alignItems: "center",
    justifyContent: "center",
  },
  pageTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  topRight: {
    minWidth: 84,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
  },
  zoomBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  zoomBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  zoomBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  zoomBtnText: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 18,
  },
  skippedBannerWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  sourceBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  sourceBannerTextWrap: {
    flex: 1,
    gap: 2,
  },
  sourceBannerTitle: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  sourceBannerSub: {
    fontSize: 11.5,
  },
  sourceToggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sourceToggleText: {
    fontSize: 12,
    fontWeight: "600",
  },
  svgOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  viewerStageWrap: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  viewport: {
    flex: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  gestureStage: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  carouselTrack: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  pageSlot: {
    position: "absolute",
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    padding: VIEWER_PAGE_PADDING,
  },
  imageFrame: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  overlayLoader: {
    position: "absolute",
    inset: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  stateWrap: {
    width: "100%",
    maxWidth: 460,
    paddingHorizontal: 16,
    gap: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  stateCard: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  callout: {
    width: "100%",
    marginBottom: 4,
  },
  footerBar: {
    borderTopWidth: 1,
    paddingTop: 10,
  },
  footerHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  footerHint: {
    fontSize: 11,
    fontWeight: "500",
  },
  pageListContent: {
    paddingHorizontal: 16,
    gap: PAGE_CHIP_GAP,
    alignItems: "center",
  },
  pageChip: {
    width: PAGE_CHIP_WIDTH,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pageChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  skippedDot: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
