import { useEffect, useState } from "react";
import { Dimensions, Keyboard, Platform, type KeyboardEvent } from "react-native";

export interface KeyboardState {
  isVisible: boolean;
  height: number;
  topY: number;
}

const INITIAL_KEYBOARD_STATE: KeyboardState = {
  isVisible: false,
  height: 0,
  topY: 0,
};

export interface KeyboardScrollDeltaParams {
  inputY: number;
  inputHeight: number;
  keyboardTopY: number;
  extraBuffer?: number;
}

/**
 * Tính khoảng cách cần cuộn thêm (px) để ô nhập liệu + khoảng đệm lỗi/nút bấm
 * nằm trọn phía trên mép trên của bàn phím ảo.
 */
export function computeKeyboardScrollDelta({
  inputY,
  inputHeight,
  keyboardTopY,
  extraBuffer = 96,
}: KeyboardScrollDeltaParams): number {
  if (keyboardTopY <= 0 || inputHeight <= 0) {
    return 0;
  }
  const desiredBottomY = inputY + inputHeight + extraBuffer;
  if (desiredBottomY <= keyboardTopY) {
    return 0;
  }
  return Math.ceil(desiredBottomY - keyboardTopY);
}

/**
 * Tính vị trí mép trên bàn phím (topY) nhất quán giữa Android Edge-to-Edge (targetSdk 36)
 * và các OEM Android/iOS khác nhau.
 */
export function resolveKeyboardMetrics(
  endCoordinates: { height: number; screenY: number },
  windowHeight: number
): KeyboardState {
  const height = Math.max(0, Math.round(endCoordinates.height));
  if (height === 0) {
    return INITIAL_KEYBOARD_STATE;
  }

  const rawScreenY = Math.round(endCoordinates.screenY);
  const topY =
    rawScreenY > 0 && rawScreenY < windowHeight
      ? rawScreenY
      : Math.max(0, Math.round(windowHeight - height));

  return {
    isVisible: true,
    height,
    topY,
  };
}

/**
 * Theo dõi trạng thái bật/tắt và chiều cao thực tế của bàn phím ảo trên Android/iOS.
 * Trên Web luôn trả về trạng thái đóng và không đăng ký listener.
 */
export function useKeyboardState(): KeyboardState {
  const [state, setState] = useState<KeyboardState>(INITIAL_KEYBOARD_STATE);

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    const handleShow = (event: KeyboardEvent) => {
      const windowHeight = Dimensions.get("window").height;
      const next = resolveKeyboardMetrics(event.endCoordinates, windowHeight);
      setState(next);
    };

    const handleHide = () => {
      setState(INITIAL_KEYBOARD_STATE);
    };

    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, handleShow);
    const hideSub = Keyboard.addListener(hideEvent, handleHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return state;
}

