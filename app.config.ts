import type { ExpoConfig } from "expo/config";

const APP_VERSION = "0.1.0";
// Chỉ tăng RUNTIME_VERSION khi thêm/nâng cấp thư viện Native, quyền Android, Icon hoặc Splash Screen.
// Giữ nguyên khi chỉ sửa UI/logic JS/TS để OTA Updates tự động cập nhật vào APK đã cài.
// 1.1.0: Bổ sung native Firebase Analytics & Firebase Crashlytics (@react-native-firebase/*).
const RUNTIME_VERSION = "1.1.0";
const DEFAULT_EAS_PROJECT_ID = "ed8fb272-e53a-458c-8ed3-0f7e7714bfed";
const easProjectId =
  process.env.EAS_PROJECT_ID?.trim() ||
  process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim() ||
  DEFAULT_EAS_PROJECT_ID;
const updatesChannel = process.env.EXPO_UPDATES_CHANNEL?.trim() || "main";

// Chỉ kích hoạt plugin native Firebase khi biến môi trường GOOGLE_SERVICES_JSON_PATH được truyền
// (tự động gán ./google-services.json trong GitHub Actions build-android-apk.yml).
// Nhờ đó expo start cục bộ và workflow OTA Update không bị lỗi khi không có tệp google-services.json.
const googleServicesPath = process.env.GOOGLE_SERVICES_JSON_PATH?.trim() || "";
const hasGoogleServicesFile = googleServicesPath.length > 0;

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
    // Kích hoạt plugin native Firebase (Analytics & Crashlytics) khi có tệp google-services.json
    // (được giải mã tự động từ secret GOOGLE_SERVICES_JSON_BASE64 khi build APK trên GitHub Actions).
    // Khi chạy cục bộ/OTA không có tệp này, app.config.ts vẫn nạp bình thường và runtime fallback an toàn.
    ...(hasGoogleServicesFile
      ? ["@react-native-firebase/app", "@react-native-firebase/crashlytics"]
      : []),
    // Chỉ bật plugin Google Sign-In cho iOS khi có EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME.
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
    ...(hasGoogleServicesFile ? { googleServicesFile: googleServicesPath } : {}),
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

