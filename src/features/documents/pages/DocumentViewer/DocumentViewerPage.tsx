import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Image as ExpoImage } from "expo-image";
import { useRouter, type Href } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Rect } from "react-native-svg";
import { ApiClientError } from "@/api/client";
import { DuoQuizButton } from "@/components/ui/DuoQuizButton/DuoQuizButton";
import { ArrowLeft, Maximize2, ZoomIn } from "@/components/ui/Icons/LucideIcons";
import { InfoCallout } from "@/components/ui/InfoCallout/InfoCallout";
import {
  getDocumentPage,
  type DocumentPageSummary,
} from "@/features/documents/api/documents.api";
import { QuestionEvidenceDockPanel } from "@/features/documents/components/QuestionEvidenceDockPanel/QuestionEvidenceDockPanel";
import {
  documentKeys,
  useDocumentDetailQuery,
  useDocumentPageQuery,
} from "@/features/documents/hooks/useDocuments";
import {
  formatEvidenceBannerTitle,
  resolveQuestionEvidenceSummary,
} from "@/features/documents/utils/question-evidence";
import { useAttemptQuery } from "@/features/quizzes/hooks/useQuizzes";
import { trackEvent } from "@/features/monitoring/firebase-monitoring.service";
import {
  clampPanOffset,
  clampZoom,
  computeBboxAutoZoomTransform,
  computeFittedPageSize,
  DOUBLE_TAP_ZOOM,
  MAX_VIEWER_ZOOM,
  MIN_VIEWER_ZOOM,
  resolveSwipeDirection,
  type NormalizedBBox,
} from "@/features/documents/utils/viewer-gestures";
import { formatSkipReason } from "@/lib/file-validation";
import { safeGoBack } from "@/lib/navigation";
import { useAppTheme } from "@/theme/ThemeProvider";
import {
  PAGE_CHIP_GAP,
  PAGE_CHIP_WIDTH,
  styles,
  VIEWER_PAGE_PADDING,
} from "./DocumentViewerPage.styles";

interface DocumentViewerPageProps {
  documentId: string;
  initialPage: number;
  highlightBbox?: NormalizedBBox | null;
  sourceLabel?: string;
  attemptId?: string;
  questionId?: string;
  questionNumber?: number;
}

const SWIPE_COMMIT_DURATION_MS = 220;

export function DocumentViewerPage({
  documentId,
  initialPage,
  highlightBbox = null,
  sourceLabel,
  attemptId,
  questionId,
  questionNumber,
}: DocumentViewerPageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();

  const [currentPage, setCurrentPage] = useState(initialPage > 0 ? initialPage : 1);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [fallbackPageActive, setFallbackPageActive] = useState(false);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [viewport, setViewport] = useState({ width: 360, height: 520 });
  const [evidenceExpanded, setEvidenceExpanded] = useState(false);

  const pageListRef = useRef<FlatList<DocumentPageSummary> | null>(null);
  const autoZoomAppliedRef = useRef(false);

  useEffect(() => {
    setCurrentPage(initialPage > 0 ? initialPage : 1);
    setFallbackPageActive(false);
    setImageError(false);
    setEvidenceExpanded(false);
    autoZoomAppliedRef.current = false;
  }, [initialPage, highlightBbox, questionId]);

  const hasHighlightBbox = Boolean(highlightBbox);
  useEffect(() => {
    if (!questionId && !hasHighlightBbox) return;
    void trackEvent("source_slide_opened", {
      page_number: initialPage > 0 ? initialPage : 1,
      has_bbox: hasHighlightBbox,
      has_question_evidence: Boolean(questionId),
    });
  }, [documentId, hasHighlightBbox, initialPage, questionId]);

  const detailQuery = useDocumentDetailQuery(documentId);
  const attemptQuery = useAttemptQuery(attemptId);
  const detailPages = detailQuery.data?.pages;

  const evidenceSummary = useMemo(
    () =>
      resolveQuestionEvidenceSummary({
        review: attemptQuery.data?.review ?? [],
        questionId,
        questionNumber,
      }),
    [attemptQuery.data?.review, questionId, questionNumber]
  );

  const resolvedSourceTitle = useMemo(
    () =>
      formatEvidenceBannerTitle({
        sourceLabel,
        documentFilename: detailQuery.data?.document.originalFilename,
        questionNumber: evidenceSummary?.questionNumber ?? questionNumber,
        pageNumber: initialPage,
      }),
    [
      detailQuery.data?.document.originalFilename,
      evidenceSummary?.questionNumber,
      initialPage,
      questionNumber,
      sourceLabel,
    ]
  );

  const pageItems = useMemo<DocumentPageSummary[]>(() => {
    if (detailPages && detailPages.length > 0) {
      return detailPages;
    }
    return [
      {
        pageNumber: currentPage,
        isSkipped: false,
        skipReason: null,
      },
    ];
  }, [currentPage, detailPages]);

  const currentIndex = useMemo(
    () => pageItems.findIndex((item) => item.pageNumber === currentPage),
    [currentPage, pageItems]
  );

  const preSignedPage = currentIndex >= 0 ? pageItems[currentIndex] : null;
  const prevPageSummary = currentIndex > 0 ? pageItems[currentIndex - 1] : null;
  const nextPageSummary =
    currentIndex >= 0 && currentIndex < pageItems.length - 1 ? pageItems[currentIndex + 1] : null;

  // Chỉ gọi API lẻ GET /pages/:page khi chưa có pre-signed URL trong detailQuery hoặc khi cần làm mới URL hết hạn
  const needSinglePageQuery = fallbackPageActive || !preSignedPage?.imageUrl;
  const pageQuery = useDocumentPageQuery(documentId, currentPage, needSinglePageQuery);
  const singlePage = pageQuery.data?.page;

  // Fallback lấy URL cho trang liền kề nếu chưa có pre-signed URL trong detailQuery
  const prevSingleQuery = useDocumentPageQuery(
    documentId,
    prevPageSummary?.pageNumber ?? 0,
    Boolean(prevPageSummary && !prevPageSummary.imageUrl)
  );
  const nextSingleQuery = useDocumentPageQuery(
    documentId,
    nextPageSummary?.pageNumber ?? 0,
    Boolean(nextPageSummary && !nextPageSummary.imageUrl)
  );

  const activeImageUrl = fallbackPageActive
    ? singlePage?.imageUrl ?? null
    : preSignedPage?.imageUrl ?? singlePage?.imageUrl ?? null;
  const activeWidth = preSignedPage?.width ?? singlePage?.width ?? 0;
  const activeHeight = preSignedPage?.height ?? singlePage?.height ?? 0;
  const activeIsSkipped = preSignedPage?.isSkipped ?? singlePage?.isSkipped ?? false;
  const activeSkipReason = preSignedPage?.skipReason ?? singlePage?.skipReason ?? null;

  const prevImageUrl = prevPageSummary?.imageUrl ?? prevSingleQuery.data?.page.imageUrl ?? null;
  const prevWidth = prevPageSummary?.width ?? prevSingleQuery.data?.page.width ?? activeWidth;
  const prevHeight = prevPageSummary?.height ?? prevSingleQuery.data?.page.height ?? activeHeight;

  const nextImageUrl = nextPageSummary?.imageUrl ?? nextSingleQuery.data?.page.imageUrl ?? null;
  const nextWidth = nextPageSummary?.width ?? nextSingleQuery.data?.page.width ?? activeWidth;
  const nextHeight = nextPageSummary?.height ?? nextSingleQuery.data?.page.height ?? activeHeight;

  const prevPageNumber =
    prevPageSummary?.pageNumber ?? singlePage?.previousPageNumber ?? null;
  const nextPageNumber =
    nextPageSummary?.pageNumber ?? singlePage?.nextPageNumber ?? null;

  const totalPages = detailQuery.data?.document.pageCount ?? pageItems.length;

  // Shared values cho pinch-to-zoom, pan khi phóng to và carousel vuốt 3 trang liền kề
  const scale = useSharedValue(MIN_VIEWER_ZOOM);
  const savedScale = useSharedValue(MIN_VIEWER_ZOOM);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);
  const swipeOffsetX = useSharedValue(0);
  const panStartedZoomed = useSharedValue(0);
  const isTransitioning = useSharedValue(0);
  const pinchFocalX = useSharedValue(0);
  const pinchFocalY = useSharedValue(0);

  const slotWidth = Math.max(240, viewport.width);
  const innerWidth = Math.max(120, viewport.width - VIEWER_PAGE_PADDING * 2);
  const innerHeight = Math.max(180, viewport.height - VIEWER_PAGE_PADDING * 2);

  const slotWidthSV = useSharedValue(slotWidth);
  const viewportWidthSV = useSharedValue(innerWidth);
  const viewportHeightSV = useSharedValue(innerHeight);
  const contentWidthSV = useSharedValue(innerWidth);
  const contentHeightSV = useSharedValue(innerHeight);
  const hasPrevSV = useSharedValue(prevPageNumber !== null ? 1 : 0);
  const hasNextSV = useSharedValue(nextPageNumber !== null ? 1 : 0);

  const activeAspectRatio = activeWidth > 0 && activeHeight > 0 ? activeWidth / activeHeight : 0.72;
  const prevAspectRatio = prevWidth > 0 && prevHeight > 0 ? prevWidth / prevHeight : activeAspectRatio;
  const nextAspectRatio = nextWidth > 0 && nextHeight > 0 ? nextWidth / nextHeight : activeAspectRatio;

  const fittedSize = useMemo(
    () => computeFittedPageSize(innerWidth, innerHeight, activeAspectRatio),
    [activeAspectRatio, innerHeight, innerWidth]
  );
  const prevFittedSize = useMemo(
    () => computeFittedPageSize(innerWidth, innerHeight, prevAspectRatio),
    [innerHeight, innerWidth, prevAspectRatio]
  );
  const nextFittedSize = useMemo(
    () => computeFittedPageSize(innerWidth, innerHeight, nextAspectRatio),
    [innerHeight, innerWidth, nextAspectRatio]
  );

  useEffect(() => {
    slotWidthSV.value = slotWidth;
    viewportWidthSV.value = innerWidth;
    viewportHeightSV.value = innerHeight;
    contentWidthSV.value = fittedSize.width;
    contentHeightSV.value = fittedSize.height;
  }, [
    contentHeightSV,
    contentWidthSV,
    fittedSize.height,
    fittedSize.width,
    innerHeight,
    innerWidth,
    slotWidth,
    slotWidthSV,
    viewportHeightSV,
    viewportWidthSV,
  ]);

  useEffect(() => {
    hasPrevSV.value = prevPageNumber !== null ? 1 : 0;
    hasNextSV.value = nextPageNumber !== null ? 1 : 0;
  }, [hasNextSV, hasPrevSV, nextPageNumber, prevPageNumber]);

  // Đặt lại offset carousel đúng frame React đã đổi sang trang mới để chuyển cảnh không chớp nháy
  useLayoutEffect(() => {
    swipeOffsetX.value = 0;
    scale.value = MIN_VIEWER_ZOOM;
    savedScale.value = MIN_VIEWER_ZOOM;
    translateX.value = 0;
    translateY.value = 0;
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
    isTransitioning.value = 0;
  }, [
    currentPage,
    isTransitioning,
    savedScale,
    savedTranslateX,
    savedTranslateY,
    scale,
    swipeOffsetX,
    translateX,
    translateY,
  ]);

  const resetZoomAnimated = useCallback(() => {
    scale.value = withTiming(MIN_VIEWER_ZOOM, { duration: 180 });
    savedScale.value = MIN_VIEWER_ZOOM;
    translateX.value = withTiming(0, { duration: 180 });
    translateY.value = withTiming(0, { duration: 180 });
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
    swipeOffsetX.value = withTiming(0, { duration: 150 });
    setZoomPercent(100);
  }, [savedScale, savedTranslateX, savedTranslateY, scale, swipeOffsetX, translateX, translateY]);

  const showSourceBbox = Boolean(highlightBbox) && currentPage === initialPage;

  const zoomToBboxAnimated = useCallback(() => {
    if (!highlightBbox) return;
    const tf = computeBboxAutoZoomTransform(
      highlightBbox,
      fittedSize.width,
      fittedSize.height,
      innerWidth,
      innerHeight
    );
    scale.value = withTiming(tf.scale, { duration: 280 });
    savedScale.value = tf.scale;
    translateX.value = withTiming(tf.translateX, { duration: 280 });
    translateY.value = withTiming(tf.translateY, { duration: 280 });
    savedTranslateX.value = tf.translateX;
    savedTranslateY.value = tf.translateY;
    setZoomPercent(Math.round(tf.scale * 100));
  }, [
    fittedSize.height,
    fittedSize.width,
    highlightBbox,
    innerHeight,
    innerWidth,
    savedScale,
    savedTranslateX,
    savedTranslateY,
    scale,
    translateX,
    translateY,
  ]);

  useEffect(() => {
    if (
      !showSourceBbox ||
      !activeImageUrl ||
      imageLoading ||
      autoZoomAppliedRef.current ||
      viewport.width <= 0 ||
      viewport.height <= 0
    ) {
      return;
    }
    autoZoomAppliedRef.current = true;
    const timer = setTimeout(() => {
      zoomToBboxAnimated();
    }, 120);
    return () => clearTimeout(timer);
  }, [
    activeImageUrl,
    imageLoading,
    showSourceBbox,
    viewport.height,
    viewport.width,
    zoomToBboxAnimated,
  ]);

  const commitPageChange = useCallback(
    (targetPage: number) => {
      if (targetPage === currentPage || targetPage < 1) {
        isTransitioning.value = 0;
        return;
      }
      setZoomPercent(100);
      setFallbackPageActive(false);
      setImageError(false);
      setImageLoading(false);
      setCurrentPage(targetPage);
    },
    [currentPage, isTransitioning]
  );

  const animateToNeighborPage = useCallback(
    (direction: "next" | "prev") => {
      const target = direction === "next" ? nextPageNumber : prevPageNumber;
      if (target === null) {
        swipeOffsetX.value = withSpring(0, { damping: 22, stiffness: 280 });
        return;
      }
      isTransitioning.value = 1;
      const targetOffset = direction === "next" ? -slotWidth : slotWidth;
      swipeOffsetX.value = withTiming(
        targetOffset,
        { duration: SWIPE_COMMIT_DURATION_MS, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) {
            runOnJS(commitPageChange)(target);
          } else {
            isTransitioning.value = 0;
          }
        }
      );
    },
    [commitPageChange, isTransitioning, nextPageNumber, prevPageNumber, slotWidth, swipeOffsetX]
  );

  // Tự động cuộn thanh danh sách trang về giữa ô trang đang xem
  useEffect(() => {
    if (currentIndex < 0 || !pageListRef.current) return;
    const timer = setTimeout(() => {
      try {
        pageListRef.current?.scrollToIndex({
          index: currentIndex,
          viewPosition: 0.5,
          animated: true,
        });
      } catch {
        // Ignore if list layout is not ready yet
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  // Pre-fetch ảnh WebP của 2 trang trước và 2 trang sau vào memory-disk cache của expo-image
  useEffect(() => {
    if (currentIndex < 0 || pageItems.length === 0) return;
    const urlsToPrefetch: string[] = [];
    const fallbackPagesToPrefetch: number[] = [];

    for (const delta of [-2, -1, 1, 2]) {
      const idx = currentIndex + delta;
      if (idx < 0 || idx >= pageItems.length) continue;
      const neighbor = pageItems[idx];
      if (neighbor.imageUrl) {
        urlsToPrefetch.push(neighbor.imageUrl);
      } else if (Math.abs(delta) === 1) {
        fallbackPagesToPrefetch.push(neighbor.pageNumber);
      }
    }

    if (urlsToPrefetch.length > 0 && typeof ExpoImage.prefetch === "function") {
      void ExpoImage.prefetch(urlsToPrefetch, "memory-disk").catch(() => undefined);
    }
    for (const num of fallbackPagesToPrefetch) {
      void queryClient.prefetchQuery({
        queryKey: documentKeys.page(documentId, num),
        queryFn: () => getDocumentPage(documentId, num),
        staleTime: 10 * 60 * 1000,
      });
    }
  }, [currentIndex, documentId, pageItems, queryClient]);

  // Hỗ trợ phím Escape để thu gọn bảng trích dẫn và mũi tên trái/phải đổi trang trên Web
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && evidenceExpanded) {
        setEvidenceExpanded(false);
        return;
      }
      if (isTransitioning.value === 1) return;
      if (event.key === "ArrowRight" && nextPageNumber !== null) {
        animateToNeighborPage("next");
      } else if (event.key === "ArrowLeft" && prevPageNumber !== null) {
        animateToNeighborPage("prev");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [animateToNeighborPage, evidenceExpanded, isTransitioning, nextPageNumber, prevPageNumber]);

  const dismissEvidenceIfOpen = useCallback(() => {
    if (evidenceExpanded) {
      setEvidenceExpanded(false);
    }
  }, [evidenceExpanded]);

  useEffect(() => {
    setImageError(false);
  }, [activeImageUrl]);

  const handleAdjustZoomStep = (delta: number) => {
    const next = clampZoom(Number((savedScale.value + delta).toFixed(2)));
    scale.value = withTiming(next, { duration: 180 });
    savedScale.value = next;
    if (next <= MIN_VIEWER_ZOOM + 0.02) {
      translateX.value = withTiming(0, { duration: 180 });
      translateY.value = withTiming(0, { duration: 180 });
      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
    } else {
      const clampedX = clampPanOffset(
        savedTranslateX.value,
        contentWidthSV.value,
        viewportWidthSV.value,
        next
      );
      const clampedY = clampPanOffset(
        savedTranslateY.value,
        contentHeightSV.value,
        viewportHeightSV.value,
        next
      );
      translateX.value = withTiming(clampedX, { duration: 180 });
      translateY.value = withTiming(clampedY, { duration: 180 });
      savedTranslateX.value = clampedX;
      savedTranslateY.value = clampedY;
    }
    setZoomPercent(Math.round(next * 100));
  };

  // 1) Pinch-to-zoom 2 ngón (vuốt hai ngón ngược chiều để thu phóng trang hiện tại)
  const pinchGesture = usePinchGesture({
    onActivate: (event) => {
      "worklet";
      if (isTransitioning.value === 1) return;
      savedScale.value = scale.value;
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
      pinchFocalX.value = event.focalX - slotWidthSV.value / 2;
      pinchFocalY.value = event.focalY - viewportHeightSV.value / 2;
      swipeOffsetX.value = 0;
    },
    onUpdate: (event) => {
      "worklet";
      if (isTransitioning.value === 1) return;
      const nextScale = clampZoom(savedScale.value * event.scale);
      const scaleRatio = savedScale.value > 0 ? nextScale / savedScale.value : 1;
      const targetX = pinchFocalX.value * (1 - scaleRatio) + savedTranslateX.value * scaleRatio;
      const targetY = pinchFocalY.value * (1 - scaleRatio) + savedTranslateY.value * scaleRatio;

      scale.value = nextScale;
      translateX.value = clampPanOffset(
        targetX,
        contentWidthSV.value,
        viewportWidthSV.value,
        nextScale
      );
      translateY.value = clampPanOffset(
        targetY,
        contentHeightSV.value,
        viewportHeightSV.value,
        nextScale
      );
    },
    onDeactivate: () => {
      "worklet";
      if (isTransitioning.value === 1) return;
      if (scale.value < 1.05) {
        scale.value = withTiming(MIN_VIEWER_ZOOM, { duration: 180 });
        savedScale.value = MIN_VIEWER_ZOOM;
        translateX.value = withTiming(0, { duration: 180 });
        translateY.value = withTiming(0, { duration: 180 });
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
        runOnJS(setZoomPercent)(100);
      } else {
        const finalScale = clampZoom(scale.value);
        savedScale.value = finalScale;
        savedTranslateX.value = translateX.value;
        savedTranslateY.value = translateY.value;
        runOnJS(setZoomPercent)(Math.round(finalScale * 100));
      }
    },
  });

  // 2) Pan 1 ngón: kéo ảnh khi đang zoom > 1x; trượt carousel 3 trang liền kề khi ở 1x
  const panGesture = usePanGesture({
    minPointers: 1,
    maxPointers: 2,
    onBegin: () => {
      "worklet";
      if (isTransitioning.value === 1) return;
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
      panStartedZoomed.value = scale.value > 1.02 ? 1 : 0;
    },
    onUpdate: (event) => {
      "worklet";
      if (isTransitioning.value === 1) return;
      if (scale.value > 1.02) {
        swipeOffsetX.value = 0;
        translateX.value = clampPanOffset(
          savedTranslateX.value + event.translationX,
          contentWidthSV.value,
          viewportWidthSV.value,
          scale.value
        );
        translateY.value = clampPanOffset(
          savedTranslateY.value + event.translationY,
          contentHeightSV.value,
          viewportHeightSV.value,
          scale.value
        );
        return;
      }

      if (panStartedZoomed.value === 0) {
        const movingLeft = event.translationX < 0;
        const movingRight = event.translationX > 0;
        const blocked =
          (movingLeft && hasNextSV.value === 0) || (movingRight && hasPrevSV.value === 0);
        const clampedDrag = Math.max(-slotWidthSV.value, Math.min(slotWidthSV.value, event.translationX));
        swipeOffsetX.value = blocked ? clampedDrag * 0.25 : clampedDrag;
      }
    },
    onDeactivate: (event) => {
      "worklet";
      if (isTransitioning.value === 1) return;
      if (scale.value > 1.02) {
        savedTranslateX.value = translateX.value;
        savedTranslateY.value = translateY.value;
        return;
      }

      if (panStartedZoomed.value === 0) {
        const direction = resolveSwipeDirection(
          event.translationX,
          event.velocityX,
          hasPrevSV.value === 1,
          hasNextSV.value === 1
        );
        if (direction !== "none") {
          runOnJS(animateToNeighborPage)(direction);
          return;
        }
      }
      swipeOffsetX.value = withSpring(0, { damping: 22, stiffness: 280 });
    },
  });

  // 3) Chạm đúp để phóng to 2.2x hoặc thu gọn nhanh về 100%
  const doubleTapGesture = useTapGesture({
    numberOfTaps: 2,
    onActivate: (event) => {
      "worklet";
      if (isTransitioning.value === 1) return;
      if (scale.value > 1.05) {
        scale.value = withTiming(MIN_VIEWER_ZOOM, { duration: 180 });
        savedScale.value = MIN_VIEWER_ZOOM;
        translateX.value = withTiming(0, { duration: 180 });
        translateY.value = withTiming(0, { duration: 180 });
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
        runOnJS(setZoomPercent)(100);
      } else {
        const nextScale = DOUBLE_TAP_ZOOM;
        const offsetX = (slotWidthSV.value / 2 - event.x) * (nextScale - 1);
        const offsetY = (viewportHeightSV.value / 2 - event.y) * (nextScale - 1);
        const clampedX = clampPanOffset(
          offsetX,
          contentWidthSV.value,
          viewportWidthSV.value,
          nextScale
        );
        const clampedY = clampPanOffset(
          offsetY,
          contentHeightSV.value,
          viewportHeightSV.value,
          nextScale
        );
        scale.value = withTiming(nextScale, { duration: 200 });
        savedScale.value = nextScale;
        translateX.value = withTiming(clampedX, { duration: 200 });
        translateY.value = withTiming(clampedY, { duration: 200 });
        savedTranslateX.value = clampedX;
        savedTranslateY.value = clampedY;
        runOnJS(setZoomPercent)(Math.round(nextScale * 100));
      }
    },
  });

  const composedGesture = useSimultaneousGestures(pinchGesture, panGesture, doubleTapGesture);

  // Thanh trượt chứa đồng thời 3 slot (prev / current / next) dịch chuyển theo tay
  const carouselTrackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: swipeOffsetX.value }],
  }));

  // Trang hiện tại: giữ nguyên pinch/pan + hiệu ứng thu nhẹ tinh tế khi bị kéo rời khỏi trung tâm
  const currentPageAnimatedStyle = useAnimatedStyle(() => {
    const progress = Math.min(1, Math.abs(swipeOffsetX.value) / Math.max(1, slotWidthSV.value));
    const swipeDepthScale = scale.value > 1.02 ? 1 : interpolate(progress, [0, 1], [1, 0.95], Extrapolation.CLAMP);
    const swipeOpacity = scale.value > 1.02 ? 1 : interpolate(progress, [0, 1], [1, 0.88], Extrapolation.CLAMP);
    return {
      opacity: swipeOpacity,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value * swipeDepthScale },
      ],
    };
  });

  // Trang trước (nằm sẵn bên trái -slotWidth): nổi dần lên 1.0 khi vuốt sang phải
  const prevPageAnimatedStyle = useAnimatedStyle(() => {
    if (scale.value > 1.02) {
      return { opacity: 0, transform: [{ scale: 0.95 }] };
    }
    const progress = interpolate(
      swipeOffsetX.value,
      [0, Math.max(1, slotWidthSV.value)],
      [0, 1],
      Extrapolation.CLAMP
    );
    return {
      opacity: interpolate(progress, [0, 0.15, 1], [0.82, 0.92, 1], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(progress, [0, 1], [0.95, 1], Extrapolation.CLAMP) }],
    };
  });

  // Trang sau (nằm sẵn bên phải +slotWidth): nổi dần lên 1.0 khi vuốt sang trái
  const nextPageAnimatedStyle = useAnimatedStyle(() => {
    if (scale.value > 1.02) {
      return { opacity: 0, transform: [{ scale: 0.95 }] };
    }
    const progress = interpolate(
      -swipeOffsetX.value,
      [0, Math.max(1, slotWidthSV.value)],
      [0, 1],
      Extrapolation.CLAMP
    );
    return {
      opacity: interpolate(progress, [0, 0.15, 1], [0.82, 0.92, 1], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(progress, [0, 1], [0.95, 1], Extrapolation.CLAMP) }],
    };
  });

  const handleViewportLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setViewport((prev) =>
        Math.abs(prev.width - width) > 1 || Math.abs(prev.height - height) > 1
          ? { width, height }
          : prev
      );
    }
  };

  const isLoadingInitialUrl =
    !activeImageUrl && (detailQuery.isLoading || (needSinglePageQuery && pageQuery.isLoading));
  const queryError = needSinglePageQuery ? pageQuery.error : detailQuery.error;

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor: colors.canvas }]}
    >
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => safeGoBack(router, `/documents/${documentId}` as Href)}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} strokeWidth={2} color={colors.primaryDark} />
          <Text style={[styles.backText, { color: colors.primaryDark }]}>Quay lại</Text>
        </Pressable>

        <Pressable
          disabled={!evidenceExpanded}
          onPress={dismissEvidenceIfOpen}
          style={styles.topCenter}
        >
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
            {totalPages > 0 ? `Trang ${currentPage} / ${totalPages}` : `Trang ${currentPage}`}
          </Text>
        </Pressable>

        <View style={styles.topRight}>
          {zoomPercent > 100 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đặt lại kích thước trang về 100%"
              onPress={resetZoomAnimated}
              style={[
                styles.zoomBadge,
                { backgroundColor: colors.primarySoft, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.zoomBadgeText, { color: colors.primaryDark }]}>
                {zoomPercent}%
              </Text>
            </Pressable>
          ) : Platform.OS === "web" ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Thu nhỏ"
                disabled={zoomPercent <= 100}
                onPress={() => handleAdjustZoomStep(-0.5)}
                style={[
                  styles.zoomBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: zoomPercent <= 100 ? 0.4 : 1,
                  },
                ]}
              >
                <Text style={[styles.zoomBtnText, { color: colors.textPrimary }]}>−</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Phóng to"
                disabled={zoomPercent >= MAX_VIEWER_ZOOM * 100}
                onPress={() => handleAdjustZoomStep(0.5)}
                style={[
                  styles.zoomBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: zoomPercent >= MAX_VIEWER_ZOOM * 100 ? 0.4 : 1,
                  },
                ]}
              >
                <Text style={[styles.zoomBtnText, { color: colors.textPrimary }]}>+</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      </View>

      {sourceLabel || showSourceBbox ? (
        <View
          style={[
            styles.sourceBanner,
            { backgroundColor: colors.primaryTintSurface, borderBottomColor: colors.border },
          ]}
        >
          <Pressable
            disabled={!evidenceExpanded}
            onPress={dismissEvidenceIfOpen}
            style={styles.sourceBannerTextWrap}
          >
            <Text
              style={[styles.sourceBannerTitle, { color: colors.primaryDark }]}
              numberOfLines={1}
            >
              {resolvedSourceTitle}
            </Text>
            <Text style={[styles.sourceBannerSub, { color: colors.textMuted }]} numberOfLines={1}>
              {showSourceBbox
                ? "Đoạn liên quan đã được đóng khung màu vàng — có thể thu nhỏ hoặc vuốt xem trang kề."
                : highlightBbox
                  ? `Đang xem trang lân cận (nguồn gốc ở Trang ${initialPage}).`
                  : "Không có tọa độ đoạn cụ thể — đang hiển thị toàn trang nguồn."}
            </Text>
          </Pressable>
          {showSourceBbox ? (
            <Pressable
              accessibilityRole="button"
              onPress={zoomPercent > 110 ? resetZoomAnimated : zoomToBboxAnimated}
              style={[
                styles.sourceToggleBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {zoomPercent > 110 ? (
                <Maximize2 size={14} strokeWidth={2} color={colors.primaryDark} />
              ) : (
                <ZoomIn size={14} strokeWidth={2} color={colors.primaryDark} />
              )}
              <Text style={[styles.sourceToggleText, { color: colors.primaryDark }]}>
                {zoomPercent > 110 ? "Toàn trang" : "Phóng to nguồn"}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {activeIsSkipped ? (
        <View style={styles.skippedBannerWrap}>
          <InfoCallout
            title="Trang này đã bị bỏ qua khi sinh quiz"
            body={formatSkipReason(activeSkipReason)}
          />
        </View>
      ) : null}

      <View style={styles.viewerStageWrap}>
        <View style={styles.viewport} onLayout={handleViewportLayout}>
        {isLoadingInitialUrl ? (
          <View style={styles.stateWrap}>
            <View
              style={[
                styles.stateCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.backText, { color: colors.textSecondary }]}>
                Đang tải ảnh trang WebP...
              </Text>
            </View>
          </View>
        ) : queryError || !activeImageUrl ? (
          <View style={styles.stateWrap}>
            <InfoCallout
              tone="error"
              title="Không tải được ảnh trang"
              body={
                queryError instanceof ApiClientError
                  ? queryError.message
                  : "Không thể lấy đường dẫn ảnh trang từ kho lưu trữ."
              }
              style={styles.callout}
            />
            <DuoQuizButton
              label="Thử tải lại"
              variant="primary"
              onPress={() => {
                setFallbackPageActive(true);
                void pageQuery.refetch();
              }}
            />
          </View>
        ) : imageError ? (
          <View style={styles.stateWrap}>
            <InfoCallout
              tone="error"
              title="Ảnh không hiển thị được"
              body="Đường dẫn ảnh ngắn hạn có thể đã hết hạn hoặc bị chặn mạng. Bấm Làm mới để xin link ảnh mới."
              style={styles.callout}
            />
            <DuoQuizButton
              label="Làm mới đường dẫn ảnh"
              variant="secondary"
              onPress={() => {
                setImageError(false);
                setFallbackPageActive(true);
                void detailQuery.refetch();
                void pageQuery.refetch();
              }}
            />
          </View>
        ) : (
          <GestureDetector gesture={composedGesture}>
            <Animated.View style={styles.gestureStage}>
              <Animated.View style={[styles.carouselTrack, carouselTrackStyle]}>
                {/* Slot Trái: render sẵn trang trước để lộ ra mượt mà khi vuốt sang phải */}
                {prevPageNumber !== null ? (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.pageSlot,
                      {
                        width: slotWidth,
                        transform: [{ translateX: -slotWidth }],
                      },
                    ]}
                  >
                    <Animated.View
                      style={[
                        styles.imageFrame,
                        {
                          width: prevFittedSize.width,
                          height: prevFittedSize.height,
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                        prevPageAnimatedStyle,
                      ]}
                    >
                      {prevImageUrl ? (
                        <ExpoImage
                          source={{ uri: prevImageUrl }}
                          recyclingKey={`page-${prevPageNumber}`}
                          contentFit="contain"
                          cachePolicy="memory-disk"
                          priority="high"
                          transition={0}
                          style={{ width: prevFittedSize.width, height: prevFittedSize.height }}
                        />
                      ) : (
                        <ActivityIndicator size="small" color={colors.primary} />
                      )}
                    </Animated.View>
                  </View>
                ) : null}

                {/* Slot Giữa: trang đang hiển thị (hỗ trợ pinch-to-zoom, double-tap, pan) */}
                <View style={[styles.pageSlot, { width: slotWidth }]}>
                  <Animated.View
                    style={[
                      styles.imageFrame,
                      {
                        width: fittedSize.width,
                        height: fittedSize.height,
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                      currentPageAnimatedStyle,
                    ]}
                  >
                    <ExpoImage
                      source={{ uri: activeImageUrl }}
                      recyclingKey={`page-${currentPage}`}
                      contentFit="contain"
                      cachePolicy="memory-disk"
                      priority="high"
                      transition={0}
                      onLoadStart={() => setImageLoading(true)}
                      onLoadEnd={() => setImageLoading(false)}
                      onError={() => {
                        setImageLoading(false);
                        if (!fallbackPageActive) {
                          setFallbackPageActive(true);
                          return;
                        }
                        setImageError(true);
                      }}
                      style={{ width: fittedSize.width, height: fittedSize.height }}
                    />
                    {showSourceBbox && highlightBbox ? (
                      <Svg
                        pointerEvents="none"
                        width={fittedSize.width}
                        height={fittedSize.height}
                        style={styles.svgOverlay}
                      >
                        <Rect
                          x={Math.max(0, highlightBbox.x * fittedSize.width - 4)}
                          y={Math.max(0, highlightBbox.y * fittedSize.height - 4)}
                          width={Math.min(
                            fittedSize.width,
                            highlightBbox.width * fittedSize.width + 8
                          )}
                          height={Math.min(
                            fittedSize.height,
                            highlightBbox.height * fittedSize.height + 8
                          )}
                          rx={6}
                          ry={6}
                          fill={colors.highlightFill}
                          stroke={colors.highlightStroke}
                          strokeWidth={2.5}
                        />
                      </Svg>
                    ) : null}
                    {imageLoading ? (
                      <View style={styles.overlayLoader}>
                        <ActivityIndicator size="large" color={colors.primary} />
                      </View>
                    ) : null}
                  </Animated.View>
                </View>

                {/* Slot Phải: render sẵn trang sau để lộ ra mượt mà khi vuốt sang trái */}
                {nextPageNumber !== null ? (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.pageSlot,
                      {
                        width: slotWidth,
                        transform: [{ translateX: slotWidth }],
                      },
                    ]}
                  >
                    <Animated.View
                      style={[
                        styles.imageFrame,
                        {
                          width: nextFittedSize.width,
                          height: nextFittedSize.height,
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                        nextPageAnimatedStyle,
                      ]}
                    >
                      {nextImageUrl ? (
                        <ExpoImage
                          source={{ uri: nextImageUrl }}
                          recyclingKey={`page-${nextPageNumber}`}
                          contentFit="contain"
                          cachePolicy="memory-disk"
                          priority="high"
                          transition={0}
                          style={{ width: nextFittedSize.width, height: nextFittedSize.height }}
                        />
                      ) : (
                        <ActivityIndicator size="small" color={colors.primary} />
                      )}
                    </Animated.View>
                  </View>
                ) : null}
              </Animated.View>
            </Animated.View>
          </GestureDetector>
        )}
        </View>

        {evidenceSummary ? (
          <QuestionEvidenceDockPanel
            evidence={evidenceSummary}
            expanded={evidenceExpanded}
            onToggle={() => setEvidenceExpanded((prev) => !prev)}
            onClose={() => setEvidenceExpanded(false)}
          />
        ) : null}
      </View>

      <View
        style={[
          styles.footerBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}
      >
        <Pressable
          disabled={!evidenceExpanded}
          onPress={dismissEvidenceIfOpen}
          style={styles.footerHeaderRow}
        >
          <Text style={[styles.footerHint, { color: colors.textMuted }]}>
            Danh sách trang ({pageItems.length})
          </Text>
          <Text style={[styles.footerHint, { color: colors.textMuted }]}>
            Vuốt ngang để đổi trang
          </Text>
        </Pressable>

        <FlatList
          ref={pageListRef}
          horizontal
          data={pageItems}
          keyExtractor={(item) => String(item.pageNumber)}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pageListContent}
          getItemLayout={(_data, index) => ({
            length: PAGE_CHIP_WIDTH + PAGE_CHIP_GAP,
            offset: (PAGE_CHIP_WIDTH + PAGE_CHIP_GAP) * index,
            index,
          })}
          onScrollToIndexFailed={() => undefined}
          renderItem={({ item }) => {
            const isActive = item.pageNumber === currentPage;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Chuyển đến trang ${item.pageNumber}`}
                accessibilityState={isActive ? { selected: true } : {}}
                onPress={() => {
                  if (item.pageNumber === nextPageNumber) {
                    animateToNeighborPage("next");
                  } else if (item.pageNumber === prevPageNumber) {
                    animateToNeighborPage("prev");
                  } else {
                    commitPageChange(item.pageNumber);
                  }
                }}
                style={[
                  styles.pageChip,
                  {
                    backgroundColor: isActive
                      ? colors.primary
                      : item.isSkipped
                        ? colors.canvas
                        : colors.surface,
                    borderColor: isActive ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pageChipText,
                    {
                      color: isActive
                        ? colors.onPrimary
                        : item.isSkipped
                          ? colors.textMuted
                          : colors.textPrimary,
                    },
                  ]}
                >
                  {item.pageNumber}
                </Text>
                {item.isSkipped && !isActive ? (
                  <View style={[styles.skippedDot, { backgroundColor: colors.textMuted }]} />
                ) : null}
              </Pressable>
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}
