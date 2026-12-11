import type { ExpoConfig } from "expo/config";

const APP_VERSION = "0.1.0";
// Chỉ tăng RUNTIME_VERSION khi thêm/nâng cấp thư viện Native, quyền Android, Icon hoặc Splash Screen.
// Giữ nguyên khi chỉ sửa UI/logic JS/TS để OTA Updates tự động cập nhật vào APK đã cài.
const RUNTIME_VERSION = "1.0.0";
const DEFAULT_EAS_PROJECT_ID = "ed8fb272-e53a-458c-8ed3-0f7e7714bfed";
const easProjectId =
  process.env.EAS_PROJECT_ID?.trim() ||
  process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim() ||
  DEFAULT_EAS_PROJECT_ID;
const updatesChannel = process.env.EXPO_UPDATES_CHANNEL?.trim() || "main";

const config: ExpoConfig = {
  name: "DuoQuiz",
  slug: "duoquiz",
  owner: "chicong1406",
  version: APP_VERSION,
  runtimeVersion: RUNTIME_VERSION,
  scheme: process.env.EXPO_PUBLIC_APP_SCHEME ?? "duoquiz",
  orientation: "default",
  userInterfaceStyle: "automatic",
  icon: "./assets/images/icon.png",
  updates: easProjectId
    ? {
        enabled: true,
        url: `https://u.expo.dev/${easProjectId}`,
        checkAutomatically: "ON_LOAD",
        fallbackToCacheTimeout: 0,
        requestHeaders: {
          "expo-channel-name": updatesChannel,
        },
      }
    : {
        enabled: false,
        checkAutomatically: "NEVER",
        fallbackToCacheTimeout: 0,
      },
  ...(easProjectId
    ? {
        extra: {
          eas: {
            projectId: easProjectId,
          },
        },
      }
    : {}),
  plugins: [
    "expo-router",
    "expo-secure-store",
    // Trên Android không dùng Firebase, @react-native-google-signin/google-signin tự autolink mà không cần google-services.json.
    // Chỉ bật plugin withoutFirebase khi có EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME cho iOS.
    ...(process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME
      ? [
          [
            "@react-native-google-signin/google-signin",
            {
              iosUrlScheme: process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME
            }
          ] as [string, { iosUrlScheme: string }]
        ]
      : []),
    [
      "expo-notifications",
      {
        color: "#2563EB"
      }
    ]
  ],
  android: {
    package: "com.ptudttbdd.duoquiz",
    adaptiveIcon: {
      foregroundImage: "./assets/images/adaptive-icon.png",
      backgroundColor: "#FFFFFF"
    }
  },
  ios: {
    bundleIdentifier: "com.ptudttbdd.duoquiz",
    supportsTablet: true
  },
  experiments: {
    typedRoutes: true
  }
};

export default config;

