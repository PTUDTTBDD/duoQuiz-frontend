import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "DuoQuiz",
  slug: "duoquiz",
  version: "0.1.0",
  scheme: process.env.EXPO_PUBLIC_APP_SCHEME ?? "duoquiz",
  orientation: "default",
  userInterfaceStyle: "automatic",
  icon: "./assets/images/icon.png",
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

