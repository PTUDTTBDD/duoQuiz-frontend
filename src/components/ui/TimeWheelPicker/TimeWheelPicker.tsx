import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";
import {
  styles,
  WHEEL_ITEM_HEIGHT,
} from "./TimeWheelPicker.styles";

export interface TimeWheelPickerProps {
  hour: number;
  minute: number;
  disabled?: boolean;
  onChange: (nextHour: number, nextMinute: number) => void;
}

const LOOP_COPIES = 3;

export function normalizeCyclicValue(value: number, count: number): number {
  if (count <= 0) return 0;
  return ((Math.trunc(value) % count) + count) % count;
}

export function getMiddleLoopIndex(value: number, count: number): number {
  return count + normalizeCyclicValue(value, count);
}

export function resolveWheelSelection(
  offsetY: number,
  count: number,
  itemHeight: number = WHEEL_ITEM_HEIGHT,
): { loopIndex: number; value: number } {
  const maxIndex = count * LOOP_COPIES - 1;
  const rawIndex = Math.round(offsetY / itemHeight);
  const clampedIndex = Math.max(0, Math.min(maxIndex, rawIndex));
  return {
    loopIndex: clampedIndex,
    value: normalizeCyclicValue(clampedIndex, count),
  };
}

export function getWheelVisualTier(distance: number): {
  fontSize: number;
  fontWeight: "800" | "600" | "500";
  opacity: number;
} {
  const abs = Math.abs(distance);
  if (abs === 0) {
    return { fontSize: 28, fontWeight: "800", opacity: 1 };
  }
  if (abs === 1) {
    return { fontSize: 22, fontWeight: "600", opacity: 0.58 };
  }
  return { fontSize: 17, fontWeight: "500", opacity: 0.28 };
}

interface WheelColumnProps {
  count: number;
  value: number;
  disabled?: boolean;
  accessibilityPrefix: string;
  onSelectValue: (nextValue: number) => void;
}

function WheelColumn({
  count,
  value,
  disabled = false,
  accessibilityPrefix,
  onSelectValue,
}: WheelColumnProps) {
  const { colors } = useAppTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const normalizedValue = normalizeCyclicValue(value, count);
  const [focusedLoopIndex, setFocusedLoopIndex] = useState(() =>
    getMiddleLoopIndex(normalizedValue, count),
  );
  const focusedLoopIndexRef = useRef(focusedLoopIndex);
  focusedLoopIndexRef.current = focusedLoopIndex;
  const isUserScrollingRef = useRef(false);
  const hasInitializedLayoutRef = useRef(false);
  const webSnapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialOffsetY = useRef(getMiddleLoopIndex(normalizedValue, count) * WHEEL_ITEM_HEIGHT).current;

  const items = useMemo(() => {
    const list: number[] = [];
    for (let copy = 0; copy < LOOP_COPIES; copy += 1) {
      for (let v = 0; v < count; v += 1) {
        list.push(v);
      }
    }
    return list;
  }, [count]);

  // Đặt vị trí ban đầu vào bản sao giữa để vuốt lên/xuống đều có số nối vòng mượt mà
  useEffect(() => {
    const targetIdx = getMiddleLoopIndex(normalizedValue, count);
    const currentVal = normalizeCyclicValue(focusedLoopIndexRef.current, count);
    if (!isUserScrollingRef.current) {
      setFocusedLoopIndex(targetIdx);
      scrollRef.current?.scrollTo({
        y: targetIdx * WHEEL_ITEM_HEIGHT,
        animated: currentVal !== normalizedValue,
      });
    }
  }, [normalizedValue, count]);

  useEffect(() => {
    return () => {
      if (webSnapTimerRef.current) {
        clearTimeout(webSnapTimerRef.current);
      }
    };
  }, []);

  const commitOffset = useCallback(
    (offsetY: number) => {
      const { loopIndex, value: nextVal } = resolveWheelSelection(offsetY, count);
      const centeredIndex = getMiddleLoopIndex(nextVal, count);
      setFocusedLoopIndex(centeredIndex);
      isUserScrollingRef.current = false;

      // Căn lại vào đúng khấc trung tâm của bản sao giữa (vô hình, không giật)
      if (loopIndex !== centeredIndex || Math.abs(offsetY - loopIndex * WHEEL_ITEM_HEIGHT) > 0.5) {
        scrollRef.current?.scrollTo({
          y: centeredIndex * WHEEL_ITEM_HEIGHT,
          animated: false,
        });
      }

      if (nextVal !== normalizedValue) {
        onSelectValue(nextVal);
      }
    },
    [count, normalizedValue, onSelectValue],
  );

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y;
    const { loopIndex } = resolveWheelSelection(y, count);
    if (loopIndex !== focusedLoopIndex) {
      setFocusedLoopIndex(loopIndex);
    }

    // Trên trình duyệt Web không luôn bắn onMomentumScrollEnd -> debounce nhẹ để tự snap
    if (Platform.OS === "web") {
      isUserScrollingRef.current = true;
      if (webSnapTimerRef.current) {
        clearTimeout(webSnapTimerRef.current);
      }
      webSnapTimerRef.current = setTimeout(() => {
        commitOffset(y);
      }, 120);
    }
  };

  const handleScrollBeginDrag = () => {
    isUserScrollingRef.current = true;
  };

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    commitOffset(event.nativeEvent.contentOffset.y);
  };

  const handleScrollEndDrag = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const vy = Math.abs(event.nativeEvent.velocity?.y ?? 0);
    if (vy < 0.05) {
      commitOffset(event.nativeEvent.contentOffset.y);
    }
  };

  const handleTapItem = (loopIndex: number) => {
    if (disabled) return;
    const nextVal = normalizeCyclicValue(loopIndex, count);
    setFocusedLoopIndex(loopIndex);
    scrollRef.current?.scrollTo({
      y: loopIndex * WHEEL_ITEM_HEIGHT,
      animated: true,
    });
    if (nextVal !== normalizedValue) {
      onSelectValue(nextVal);
    }
  };

  const handleLayout = useCallback(() => {
    if (hasInitializedLayoutRef.current) return;
    hasInitializedLayoutRef.current = true;
    const targetIdx = getMiddleLoopIndex(normalizedValue, count);
    scrollRef.current?.scrollTo({
      y: targetIdx * WHEEL_ITEM_HEIGHT,
      animated: false,
    });
  }, [count, normalizedValue]);

  return (
    <View style={styles.columnWrap}>
      <ScrollView
        ref={scrollRef}
        scrollEnabled={!disabled}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        bounces={false}
        decelerationRate="fast"
        snapToInterval={WHEEL_ITEM_HEIGHT}
        snapToAlignment="start"
        scrollEventThrottle={16}
        contentOffset={{ x: 0, y: initialOffsetY }}
        contentContainerStyle={styles.scrollContent}
        onLayout={handleLayout}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        onMomentumScrollEnd={handleMomentumEnd}
      >
        {items.map((itemVal, idx) => {
          const distance = idx - focusedLoopIndex;
          const tier = getWheelVisualTier(distance);
          const isCenter = distance === 0;
          const label = String(itemVal).padStart(2, "0");

          return (
            <Pressable
              key={`${accessibilityPrefix}-${idx}`}
              accessibilityRole="button"
              accessibilityLabel={`${accessibilityPrefix} ${label}`}
              accessibilityState={{ selected: isCenter }}
              disabled={disabled}
              onPress={() => handleTapItem(idx)}
              style={styles.wheelItem}
            >
              <Text
                style={[
                  styles.wheelItemText,
                  {
                    fontSize: tier.fontSize,
                    fontWeight: tier.fontWeight,
                    opacity: tier.opacity,
                    color: isCenter
                      ? colors.primaryDark
                      : Math.abs(distance) === 1
                        ? colors.textSecondary
                        : colors.textMuted,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function TimeWheelPicker({
  hour,
  minute,
  disabled = false,
  onChange,
}: TimeWheelPickerProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.wrapper, { opacity: disabled ? 0.45 : 1 }]}>
      <View style={styles.headersRow}>
        <View style={styles.headerCol}>
          <Text style={[styles.headerLabel, { color: colors.textPrimary }]}>Giờ</Text>
        </View>
        <View style={styles.headerSpacer} />
        <View style={styles.headerCol}>
          <Text style={[styles.headerLabel, { color: colors.textPrimary }]}>Phút</Text>
        </View>
      </View>

      <View style={styles.wheelsStage}>
        <View
          pointerEvents="none"
          style={[
            styles.selectionBand,
            {
              backgroundColor: colors.primaryTintSurface,
              borderColor: colors.primarySoft,
            },
          ]}
        />

        <WheelColumn
          count={24}
          value={hour}
          disabled={disabled}
          accessibilityPrefix="Giờ"
          onSelectValue={(nextHour) => onChange(nextHour, minute)}
        />

        <View pointerEvents="none" style={styles.colonWrap}>
          <Text style={[styles.colonText, { color: colors.primaryDark }]}>:</Text>
        </View>

        <WheelColumn
          count={60}
          value={minute}
          disabled={disabled}
          accessibilityPrefix="Phút"
          onSelectValue={(nextMinute) => onChange(hour, nextMinute)}
        />
      </View>
    </View>
  );
}
