import { useEffect, useRef } from "react";
import { Alert, AppState, Platform, type AppStateStatus } from "react-native";
import Constants, { ExecutionEnvironment } from "expo-constants";
import type * as ExpoUpdatesModule from "expo-updates";

export interface OtaUpdateInfo {
  isEnabled: boolean;
  appVersion: string;
  runtimeVersion: string;
  channel: string;
  updateId: string | null;
  isEmbeddedLaunch: boolean;
}

export type OtaCheckResult =
  | { status: "unsupported"; message: string }
  | { status: "up-to-date"; message: string }
  | { status: "downloaded"; message: string }
  | { status: "error"; message: string };

const FOREGROUND_CHECK_COOLDOWN_MS = 5 * 60 * 1000;
let activeCheckPromise: Promise<OtaCheckResult> | null = null;

function isDevRuntime(): boolean {
  return typeof __DEV__ !== "undefined" && __DEV__;
}

function loadExpoUpdatesModule(): typeof ExpoUpdatesModule | null {
  if (Platform.OS === "web") {
    return null;
  }
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return null;
  }
  try {
    return require("expo-updates") as typeof ExpoUpdatesModule;
  } catch {
    return null;
  }
}

export function getOtaUpdateInfo(): OtaUpdateInfo {
  const mod = loadExpoUpdatesModule();
  const configVersion = Constants.expoConfig?.version ?? "0.1.0";
  const configRuntime =
    typeof Constants.expoConfig?.runtimeVersion === "string"
      ? Constants.expoConfig.runtimeVersion
      : "1.0.0";

  return {
    isEnabled: Boolean(!isDevRuntime() && mod?.isEnabled),
    appVersion: configVersion,
    runtimeVersion: mod?.runtimeVersion ?? configRuntime,
    channel: mod?.channel || "main",
    updateId: mod?.updateId ?? null,
    isEmbeddedLaunch: mod?.isEmbeddedLaunch ?? true,
  };
}

export async function checkAndFetchOtaUpdate(): Promise<OtaCheckResult> {
  if (activeCheckPromise) {
    return activeCheckPromise;
  }

  activeCheckPromise = (async (): Promise<OtaCheckResult> => {
    if (Platform.OS === "web" || isDevRuntime()) {
      return {
        status: "unsupported",
        message: "Tự động cập nhật OTA chỉ hoạt động trên bản APK/Release đã cài trên điện thoại.",
      };
    }

    const mod = loadExpoUpdatesModule();
    if (!mod || !mod.isEnabled) {
      return {
        status: "unsupported",
        message:
          "Bản cài đặt này chưa bật kênh cập nhật OTA (hoặc đang chạy qua Expo Go). Hãy cấu hình EAS_PROJECT_ID và build lại APK nền.",
      };
    }

    try {
      const check = await mod.checkForUpdateAsync();
      if (!check.isAvailable) {
        return {
          status: "up-to-date",
          message: "Ứng dụng đang ở phiên bản mới nhất.",
        };
      }

      const fetchResult = await mod.fetchUpdateAsync();
      if (fetchResult.isNew) {
        return {
          status: "downloaded",
          message: "Đã tải xong bản cập nhật mới. Khởi động lại ứng dụng để áp dụng ngay.",
        };
      }

      return {
        status: "up-to-date",
        message: "Ứng dụng đang ở phiên bản mới nhất.",
      };
    } catch {
      return {
        status: "error",
        message: "Không thể kiểm tra cập nhật lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.",
      };
    }
  })().finally(() => {
    activeCheckPromise = null;
  });

  return activeCheckPromise;
}

export async function reloadWithOtaUpdate(): Promise<boolean> {
  const mod = loadExpoUpdatesModule();
  if (!mod || !mod.isEnabled) {
    return false;
  }
  try {
    await mod.reloadAsync();
    return true;
  } catch {
    return false;
  }
}

export function promptReloadForOtaUpdate(): void {
  Alert.alert(
    "Đã có bản cập nhật mới",
    "DuoQuiz vừa tải xong bản cập nhật mới nhất. Bạn có muốn khởi động lại ứng dụng ngay để áp dụng không?",
    [
      { text: "Để sau", style: "cancel" },
      {
        text: "Cập nhật ngay",
        onPress: () => {
          void reloadWithOtaUpdate();
        },
      },
    ]
  );
}

/**
 * Tự động kiểm tra và tải ngầm bản OTA mới khi mở ứng dụng hoặc quay lại foreground.
 * An toàn tuyệt đối trên Web, Expo Go và môi trường dev (tự động bỏ qua).
 */
export function useAutoOtaUpdates(): void {
  const hasPromptedRef = useRef(false);
  const lastCheckAtRef = useRef(0);
  const appStateRef = useRef<AppStateStatus>(
    (AppState.currentState as AppStateStatus | null | undefined) ?? "active"
  );

  useEffect(() => {
    const info = getOtaUpdateInfo();
    if (!info.isEnabled) {
      return;
    }

    const runSilentCheck = async () => {
      const now = Date.now();
      if (now - lastCheckAtRef.current < FOREGROUND_CHECK_COOLDOWN_MS) {
        return;
      }
      lastCheckAtRef.current = now;

      const result = await checkAndFetchOtaUpdate();
      if (result.status === "downloaded" && !hasPromptedRef.current) {
        hasPromptedRef.current = true;
        promptReloadForOtaUpdate();
      }
    };

    const timer = setTimeout(() => {
      void runSilentCheck();
    }, 1500);

    const subscription = AppState.addEventListener("change", (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;
      if ((prevState === "background" || prevState === "inactive") && nextState === "active") {
        void runSilentCheck();
      }
    });

    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);
}
