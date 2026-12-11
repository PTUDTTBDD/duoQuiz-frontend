import fs from "node:fs";
import path from "node:path";

const gradlePath = path.resolve(process.cwd(), "android", "app", "build.gradle");
if (!fs.existsSync(gradlePath)) {
  throw new Error(`Không tìm thấy ${gradlePath}. Hãy chạy 'npx expo prebuild --platform android' trước.`);
}

let content = fs.readFileSync(gradlePath, "utf8");

function findBlockRange(source, blockName, searchFrom = 0) {
  const regex = new RegExp(`\\b${blockName}\\s*\\{`, "g");
  regex.lastIndex = searchFrom;
  const match = regex.exec(source);
  if (!match) {
    return null;
  }

  const openBraceIndex = match.index + match[0].length - 1;
  let depth = 0;
  for (let i = openBraceIndex; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        return {
          start: match.index,
          openBrace: openBraceIndex,
          end: i + 1
        };
      }
    }
  }
  return null;
}

const releaseSigningBlock = `        release {
            if (System.getenv("ANDROID_KEYSTORE_FILE") != null) {
                storeFile file(System.getenv("ANDROID_KEYSTORE_FILE"))
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }`;

if (!content.includes("ANDROID_KEYSTORE_FILE")) {
  const signingConfigsRange = findBlockRange(content, "signingConfigs");
  if (!signingConfigsRange) {
    throw new Error("Không tìm thấy khối signingConfigs trong android/app/build.gradle");
  }
  const insertAt = signingConfigsRange.end - 1;
  content = `${content.slice(0, insertAt)}\n${releaseSigningBlock}\n    ${content.slice(insertAt)}`;
}

// Chỉ thay đổi signingConfig bên trong buildTypes -> release, không chạm vào buildTypes -> debug
const buildTypesRange = findBlockRange(content, "buildTypes");
if (!buildTypesRange) {
  throw new Error("Không tìm thấy khối buildTypes trong android/app/build.gradle");
}

const buildTypesSlice = content.slice(buildTypesRange.openBrace, buildTypesRange.end);
const releaseInBuildTypes = findBlockRange(buildTypesSlice, "release");
if (!releaseInBuildTypes) {
  throw new Error("Không tìm thấy khối buildTypes.release trong android/app/build.gradle");
}

const releaseStart = buildTypesRange.openBrace + releaseInBuildTypes.start;
const releaseEnd = buildTypesRange.openBrace + releaseInBuildTypes.end;
const releaseBlock = content.slice(releaseStart, releaseEnd);

let updatedReleaseBlock;
if (/signingConfig\s+signingConfigs\.release\b/.test(releaseBlock)) {
  updatedReleaseBlock = releaseBlock;
} else if (/signingConfig\s+signingConfigs\.debug\b/.test(releaseBlock)) {
  updatedReleaseBlock = releaseBlock.replace(
    /signingConfig\s+signingConfigs\.debug\b/,
    "signingConfig signingConfigs.release"
  );
} else {
  const bracePos = releaseBlock.indexOf("{") + 1;
  updatedReleaseBlock = `${releaseBlock.slice(0, bracePos)}\n            signingConfig signingConfigs.release${releaseBlock.slice(bracePos)}`;
}

content = `${content.slice(0, releaseStart)}${updatedReleaseBlock}${content.slice(releaseEnd)}`;

if (!content.includes("signingConfig signingConfigs.release")) {
  throw new Error("Không thể gán signingConfig signingConfigs.release cho buildTypes.release");
}

fs.writeFileSync(gradlePath, content, "utf8");
console.log("Đã cấu hình signingConfigs.release cho android/app/build.gradle thành công.");

