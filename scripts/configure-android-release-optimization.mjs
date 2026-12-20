import fs from "node:fs";
import path from "node:path";

const androidDir = path.resolve(process.cwd(), "android");
const gradlePropsPath = path.join(androidDir, "gradle.properties");
const appBuildGradlePath = path.join(androidDir, "app", "build.gradle");
const proguardPath = path.join(androidDir, "app", "proguard-rules.pro");

if (!fs.existsSync(gradlePropsPath) || !fs.existsSync(appBuildGradlePath)) {
  throw new Error(
    "Không tìm thấy thư mục android/ hợp lệ. Hãy chạy 'npx expo prebuild --platform android' trước."
  );
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function upsertGradleProperty(content, key, value) {
  const activeRegex = new RegExp(`^\\s*${escapeRegExp(key)}\\s*=.*$`, "m");
  if (activeRegex.test(content)) {
    return content.replace(activeRegex, `${key}=${value}`);
  }

  const commentedRegex = new RegExp(`^\\s*#\\s*${escapeRegExp(key)}\\s*=.*$`, "m");
  if (commentedRegex.test(content)) {
    return content.replace(commentedRegex, `${key}=${value}`);
  }

  const suffix = content.endsWith("\n") ? "" : "\n";
  return `${content}${suffix}${key}=${value}\n`;
}

// 1. Tối ưu android/gradle.properties (Mức 1: bỏ x86/x86_64, bật R8 minify + shrinkResources, nén .so)
let gradleProps = fs.readFileSync(gradlePropsPath, "utf8");
const targetProperties = {
  reactNativeArchitectures: "arm64-v8a,armeabi-v7a",
  "android.enableMinifyInReleaseBuilds": "true",
  "android.enableShrinkResourcesInReleaseBuilds": "true",
  "expo.useLegacyPackaging": "true",
};

for (const [key, value] of Object.entries(targetProperties)) {
  gradleProps = upsertGradleProperty(gradleProps, key, value);
}
fs.writeFileSync(gradlePropsPath, gradleProps, "utf8");

// 2. Đảm bảo android/app/build.gradle bật nén jniLibs (.so) nếu template chưa có sẵn
let buildGradle = fs.readFileSync(appBuildGradlePath, "utf8");
if (!buildGradle.includes("useLegacyPackaging")) {
  const androidBlockRegex = /\bandroid\s*\{/m;
  if (!androidBlockRegex.test(buildGradle)) {
    throw new Error("Không tìm thấy khối android { ... } trong android/app/build.gradle");
  }
  buildGradle = buildGradle.replace(
    androidBlockRegex,
    `android {\n    packagingOptions {\n        jniLibs {\n            useLegacyPackaging true\n        }\n    }`
  );
  fs.writeFileSync(appBuildGradlePath, buildGradle, "utf8");
}

// 3. Bổ sung ProGuard/R8 keep rules an toàn cho Google Sign-In, Firebase và Expo Modules
const KEEP_MARKER = "# DuoQuiz Release R8 Keep Rules";
const keepRules = `
${KEEP_MARKER}
-keepattributes SourceFile,LineNumberTable
-keep public class * extends java.lang.Exception
-keep class com.reactnativegooglesignin.** { *; }
-keep class com.google.android.gms.auth.** { *; }
-keep class com.google.android.gms.common.** { *; }
-keep class io.invertase.firebase.** { *; }
-keep class com.google.firebase.** { *; }
-keep class expo.modules.** { *; }
`;

const currentProguard = fs.existsSync(proguardPath) ? fs.readFileSync(proguardPath, "utf8") : "";
if (!currentProguard.includes(KEEP_MARKER)) {
  const prefix = currentProguard.endsWith("\n") || currentProguard.length === 0 ? "" : "\n";
  fs.writeFileSync(proguardPath, `${currentProguard}${prefix}${keepRules}`, "utf8");
}

console.log("Đã áp dụng tối ưu dung lượng APK Mức 1 thành công:");
console.log("- reactNativeArchitectures=arm64-v8a,armeabi-v7a (bỏ x86/x86_64)");
console.log("- android.enableMinifyInReleaseBuilds=true (R8)");
console.log("- android.enableShrinkResourcesInReleaseBuilds=true (R8)");
console.log("- expo.useLegacyPackaging=true (nén thư viện .so trong APK)");
console.log("- Đã bổ sung ProGuard keep rules cho Google Sign-In, Firebase và Expo Modules.");

