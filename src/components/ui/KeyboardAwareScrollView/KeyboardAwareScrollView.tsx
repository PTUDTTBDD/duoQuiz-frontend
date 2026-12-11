import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type PropsWithChildren,
} from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewProps,
} from "react-native";
import { computeKeyboardScrollDelta, useKeyboardState } from "@/lib/keyboard";

export interface MeasurableInputNode {
  measureInWindow?: (
    callback: (x: number, y: number, width: number, height: number) => void
  ) => void;
}

interface KeyboardAwareScrollContextValue {
  notifyInputFocused: (node: MeasurableInputNode | null, extraBuffer?: number) => void;
}

const KeyboardAwareScrollContext = createContext<KeyboardAwareScrollContextValue | null>(null);

export function useKeyboardAwareScroll(): KeyboardAwareScrollContextValue | null {
  return useContext(KeyboardAwareScrollContext);
}

interface KeyboardAwareScrollViewProps extends PropsWithChildren<ScrollViewProps> {
  /** Khoảng đệm thêm phía dưới ô đang focus để hiển thị rõ lỗi/nút bấm */
  extraScrollBuffer?: number;
  /** Khoảng đệm đáy bổ sung khi bàn phím mở để có đủ vùng cuộn */
  extraBottomSpace?: number;
}

export function KeyboardAwareScrollView({
  children,
  contentContainerStyle,
  extraScrollBuffer = 96,
  extraBottomSpace = 48,
  onScroll,
  keyboardShouldPersistTaps = "handled",
  keyboardDismissMode,
  showsVerticalScrollIndicator = false,
  ...rest
}: KeyboardAwareScrollViewProps) {
  const keyboard = useKeyboardState();
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const scrollOffsetYRef = useRef(0);
  const focusedNodeRef = useRef<MeasurableInputNode | null>(null);
  const focusedBufferRef = useRef(extraScrollBuffer);
  const keyboardRef = useRef(keyboard);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    keyboardRef.current = keyboard;
  }, [keyboard]);

  const scrollNodeIntoView = useCallback(
    (node: MeasurableInputNode | null, customBuffer?: number) => {
      if (Platform.OS === "web" || !node?.measureInWindow) {
        return;
      }
      const kb = keyboardRef.current;
      if (!kb.isVisible || kb.topY <= 0) {
        return;
      }

      const buffer = customBuffer ?? extraScrollBuffer;
      node.measureInWindow((_x, y, _width, height) => {
        const delta = computeKeyboardScrollDelta({
          inputY: y,
          inputHeight: height,
          keyboardTopY: kb.topY,
          extraBuffer: buffer,
        });
        if (delta > 0) {
          scrollViewRef.current?.scrollTo({
            y: Math.max(0, scrollOffsetYRef.current + delta),
            animated: true,
          });
        }
      });
    },
    [extraScrollBuffer]
  );

  const scheduleScrollIntoView = useCallback(
    (node: MeasurableInputNode | null, customBuffer?: number, delayMs = 60) => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = setTimeout(() => {
        scrollNodeIntoView(node, customBuffer);
      }, delayMs);
    },
    [scrollNodeIntoView]
  );

  useEffect(() => {
    if (keyboard.isVisible && focusedNodeRef.current) {
      scheduleScrollIntoView(focusedNodeRef.current, focusedBufferRef.current, 70);
    }
    if (!keyboard.isVisible) {
      focusedNodeRef.current = null;
    }
  }, [keyboard.isVisible, keyboard.height, scheduleScrollIntoView]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const notifyInputFocused = useCallback(
    (node: MeasurableInputNode | null, customBuffer?: number) => {
      focusedNodeRef.current = node;
      focusedBufferRef.current = customBuffer ?? extraScrollBuffer;
      if (keyboardRef.current.isVisible) {
        scheduleScrollIntoView(node, customBuffer, 50);
      }
    },
    [extraScrollBuffer, scheduleScrollIntoView]
  );

  const contextValue = useMemo<KeyboardAwareScrollContextValue>(
    () => ({ notifyInputFocused }),
    [notifyInputFocused]
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollOffsetYRef.current = event.nativeEvent.contentOffset.y;
      onScroll?.(event);
    },
    [onScroll]
  );

  const flattenedStyle = StyleSheet.flatten(contentContainerStyle);
  const basePaddingBottom =
    typeof flattenedStyle?.paddingBottom === "number" ? flattenedStyle.paddingBottom : 0;
  const dynamicPaddingBottom = keyboard.isVisible
    ? basePaddingBottom + keyboard.height + extraBottomSpace
    : basePaddingBottom;

  return (
    <KeyboardAwareScrollContext.Provider value={contextValue}>
      <ScrollView
        ref={scrollViewRef}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        keyboardDismissMode={
          keyboardDismissMode ?? (Platform.OS === "ios" ? "interactive" : "on-drag")
        }
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        contentContainerStyle={[contentContainerStyle, { paddingBottom: dynamicPaddingBottom }]}
        {...rest}
      >
        {children}
      </ScrollView>
    </KeyboardAwareScrollContext.Provider>
  );
}
