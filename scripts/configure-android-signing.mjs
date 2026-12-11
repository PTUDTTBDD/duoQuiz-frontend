import fs from "node:fs";
import path from "node:path";

const gradlePath = path.resolve(process.cwd(), "android", "app", "build.gradle");
if (!fs.existsSync(gradlePath)) {
  throw new Error(`Không tìm thấy ${gradlePath}. Hãy chạy 'npx expo prebuild --platform android' trước.`);
}

let content = fs.readFileSync(gradlePath, "utf8");

const releaseSigningBlock = `        release {
            if (System.getenv("ANDROID_KEYSTORE_FILE") != null) {
                storeFile file(System.getenv("ANDROID_KEYSTORE_FILE"))
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }`;

if (!content.includes("ANDROID_KEYSTORE_FILE")) {
  const signingConfigsAnchor = /signingConfigs\s*\{\s*debug\s*\{[\s\S]*?\}\s*\}/m;
  if (!signingConfigsAnchor.test(content)) {
    throw new Error("Không tìm thấy khối signingConfigs.debug trong android/app/build.gradle");
  }
  content = content.replace(signingConfigsAnchor, (match) => {
    const lastBraceIndex = match.lastIndexOf("}");
    return `${match.slice(0, lastBraceIndex)}\n${releaseSigningBlock}\n    }`;
  });
}

// Point release buildType to signingConfigs.release instead of signingConfigs.debug
content = content.replace(
  /(release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/m,
  "$1signingConfig signingConfigs.release"
);

fs.writeFileSync(gradlePath, content, "utf8");
console.log("Đã cấu hình signingConfigs.release cho android/app/build.gradle thành công.");

