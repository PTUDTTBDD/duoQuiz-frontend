# DuoQuiz Frontend (`duoQuiz-frontend`)

Ứng dụng di động **DuoQuiz** giúp sinh viên tải slide bài giảng PDF, tự động tạo câu hỏi trắc nghiệm bám nguồn có đối chiếu trang gốc, và ôn tập ngắt quãng theo hộp **Leitner (1–3–7–14 ngày)** kết hợp nhắc ôn hằng ngày.

## Hệ sinh thái 3 kho mã nguồn (`PTUDTTBDD`)

| Kho mã nguồn                                                        | Vai trò                                                                                 |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [`duoQuiz-frontend`](https://github.com/PTUDTTBDD/duoQuiz-frontend) | Ứng dụng di động (React Native + Expo + TypeScript + Expo Router)                       |
| [`duoQuiz-backend`](https://github.com/PTUDTTBDD/duoQuiz-backend)   | REST API, Prisma ORM, BullMQ Worker, tích hợp LLM & kiểm chứng câu hỏi                  |
| [`duoQuiz-infra`](https://github.com/PTUDTTBDD/duoQuiz-infra)       | Docker Compose, Docling OCR Sidecar (Python), OpenAPI Contract & hướng dẫn deploy Cloud |

---

## Thông tin phát hành & cài đặt APK (Mục 3.6)

| Hạng mục                         | Thông tin                                                                                                                                                                                      |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tên ứng dụng / Package**       | `DuoQuiz` (`com.ptudttbdd.duoquiz`)                                                                                                                                                            |
| **Phiên bản ứng dụng**           | `0.1.0` (`runtimeVersion: 1.0.0`, kênh OTA: `main`)                                                                                                                                            |
| **Tương thích Android**          | Hỗ trợ và đã kiểm chứng cài đặt trên **Android 13 (API Level 33+)**                                                                                                                            |
| **Liên kết tải tệp APK**         | [GitHub Releases – `duoQuiz-frontend`](https://github.com/PTUDTTBDD/duoQuiz-frontend/releases) _(tệp phát hành duy nhất dạng `DuoQuiz-v<version>.apk`)_                                        |
| **Backend Cloud đang hoạt động** | `https://duoquiz-api-hcmut.duckdns.org/api/v1` ([Kiểm tra `/health`](https://duoquiz-api-hcmut.duckdns.org/api/v1/health) · [Swagger Docs](https://duoquiz-api-hcmut.duckdns.org/api/v1/docs)) |

### Hướng dẫn cài đặt APK & kiểm thử độc lập (không cần môi trường local)

1. Tải tệp `.apk` mới nhất từ mục **Releases** của kho mã nguồn này trên điện thoại Android (Android 13 / API 33 trở lên).
2. Mở tệp `.apk` và cho phép **Cài đặt ứng dụng không rõ nguồn gốc** (nếu hệ thống yêu cầu).
3. Mở ứng dụng **DuoQuiz** (ứng dụng kết nối trực tiếp tới hệ thống Backend + PostgreSQL + Docling + Cloudflare R2 trên Cloud):
   - **Đăng ký tài khoản mới:** Chọn **Đăng ký**, nhập họ tên, email và mật khẩu để bắt đầu sử dụng ngay.
   - **Đăng nhập Google:** Chọn **Tiếp tục với Google** để đăng nhập một chạm bằng tài khoản Google.
   - **Kiểm tra cập nhật OTA:** Vào **Cài đặt → Kiểm tra cập nhật (OTA)** để nhận bản cập nhật JS mới nhất trên kênh `main` mà không cần cài lại APK.
4. **Quyền thiết bị:** Ứng dụng chỉ xin quyền **Thông báo (`POST_NOTIFICATIONS`)** khi bạn bật tính năng **Nhắc ôn tập** (Android 13+); nếu từ chối quyền, toàn bộ các chức năng học và làm quiz vẫn hoạt động bình thường.

---

## Tính năng chính

- **Xác thực & Tài khoản:** Đăng ký / đăng nhập Email + Mật khẩu, đăng nhập Google OAuth, quên mật khẩu qua mã OTP email, tự động gia hạn Access/Refresh Token.
- **Quản lý môn học & Tài liệu PDF:** Tạo thư mục môn học, tải lên 1 hoặc nhiều tệp PDF (tối đa 25 MB, 250 trang/tệp) trực tiếp lên Cloudflare R2, theo dõi tiến độ OCR theo thời gian thực.
- **Tạo & Làm bài Quiz bám nguồn slide:** Cấu hình số câu (1–25), độ khó, ô chat yêu cầu tùy chỉnh, 2 chế độ làm bài (_Hiển thị đáp án ngay_ và _Review sau khi nộp_ kèm bấm giờ), bảng điều hướng câu hỏi, hỗ trợ hiển thị công thức toán học LaTeX 2D (font Computer Modern / Latin Modern Math).
- **Đối chiếu bằng chứng slide & Báo lỗi câu hỏi:** Mở thẳng trang slide gốc có khung vàng nổi bật đoạn nguồn, zoom/vuốt trang mượt mà, bảng đối chiếu câu hỏi & đáp án thu gọn linh hoạt, báo lỗi câu hỏi có hệ thống AI kiểm chứng tự động.
- **Ôn tập ngắt quãng Leitner & Nhắc ôn cục bộ:** Phân phối câu trả lời sai vào 4 hộp Leitner (1–3–7–14 ngày), hỗ trợ ôn sớm, đặt giờ nhắc hằng ngày theo đồng hồ thiết bị kèm xác nhận lịch trực tiếp từ hệ điều hành.
- **Giao diện thích ứng:** Hỗ trợ chế độ Sáng / Tối / Theo hệ thống và bố cục responsive cho cả điện thoại lẫn máy tính bảng.

---

## Công nghệ sử dụng

- **Core:** React Native `0.88`, Expo SDK `58`, TypeScript `~6.0`, Expo Router `~58`
- **State & Data:** TanStack React Query `v5`, Zustand `v5`, React Hook Form + Zod
- **UI & Đồ họa:** React Native Paper, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-svg`, `expo-image`, `expo-font`
- **Tính năng di động:** `expo-secure-store`, `expo-document-picker`, `expo-file-system`, `expo-notifications`, `expo-updates`, `@react-native-google-signin/google-signin`
- **Kiểm thử & Chất lượng:** Jest + `jest-expo` + `@testing-library/react-native`, ESLint 9, TypeScript strict check

---

## Cấu trúc thư mục

```text
duoQuiz-frontend/
├── app/                         # Expo Router routes (chỉ chứa _layout.tsx & wrapper mỏng)
│   ├── (auth)/                  # sign-in, sign-up, forgot-password, session-expired
│   ├── (tabs)/                  # home, subjects, review (Làm quiz), profile (Cài đặt)
│   ├── documents/               # chi tiết tài liệu, tiến độ OCR, trình xem slide nguồn
│   ├── quizzes/                 # cấu hình quiz, chi tiết, phiên làm bài, kết quả
│   ├── review/                  # phiên ôn tập Leitner & màn hình hoàn thành
│   └── subjects/ & upload/      # tạo/chi tiết môn học & hàng đợi tải PDF
├── src/
│   ├── api/                     # API client (refresh token, timeout) & schema.d.ts tự sinh
│   ├── components/ui/           # UI components dùng chung (Button, Switch, BottomSheet, TimeWheelPicker...)
│   ├── features/                # Kiến trúc theo tính năng (auth, documents, flags, home, notifications, onboarding, profile, quizzes, reviews, subjects)
│   ├── lib/                     # secure-storage, file-validation, navigation, ota-updates
│   └── theme/                   # colors (light/dark), fonts, spacing, responsive
├── scripts/                     # Script cấu hình ký & tối ưu bản build Release Android
├── __tests__/                   # Bộ kiểm thử đơn vị Jest (22 suites)
├── .github/workflows/           # CI (ci.yml), Build Release APK (build-android-apk.yml), OTA (ota-update.yml)
├── app.config.ts                # Cấu hình Expo, plugin native, runtimeVersion, kênh OTA
└── eas.json                     # Hồ sơ build EAS (development / preview / production)
```

> **Quy ước mã nguồn:**
>
> - Thư mục `app/` chỉ chứa route wrapper mỏng; toàn bộ logic và giao diện trang nằm ở `src/features/<feature>/pages/<PageName>/*Page.tsx` và `*Page.styles.ts`.
> - Không sửa tay `src/api/generated/schema.d.ts` — cập nhật bằng lệnh `pnpm api:sync` sau khi `duoQuiz-backend` xuất OpenAPI mới.

---

## Hướng dẫn cài đặt & chạy cục bộ (Development)

### 1. Yêu cầu môi trường

- **Node.js `22.x`** và **pnpm `10.33.0`** _(khuyến nghị bật qua `corepack enable`)_.
- **Android Studio / Android Emulator** (API 33+) hoặc điện thoại Android thật (bật USB Debugging / Expo Go).
- Backend đang chạy (có thể trỏ trực tiếp tới server Cloud hoặc chạy local theo `duoQuiz-infra`).

### 2. Cài đặt phụ thuộc & cấu hình biến môi trường

```bash
cp .env.example .env
pnpm install
```

Chỉnh sửa tệp `.env` theo bảng sau _(tuyệt đối không commit tệp `.env`)_:

| Biến môi trường                        | Bắt buộc | Mô tả                                                                                                                                                                 |
| -------------------------------------- | :------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_URL`                  |    Có    | URL gốc API backend có hậu tố `/api/v1`. Dùng `https://duoquiz-api-hcmut.duckdns.org/api/v1` cho Cloud hoặc `http://10.0.2.2:4000/api/v1` cho Android Emulator local. |
| `EXPO_PUBLIC_APP_SCHEME`               |    Có    | Deep-link scheme của ứng dụng (mặc định: `duoquiz`).                                                                                                                  |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`     | Tùy chọn | OAuth Web Client ID dùng chung với backend để bật Google Sign-In.                                                                                                     |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Tùy chọn | OAuth Android Client ID (khớp package `com.ptudttbdd.duoquiz` và SHA-1 keystore).                                                                                     |
| `EAS_PROJECT_ID`                       | Tùy chọn | Project ID trên Expo EAS cho dịch vụ OTA Updates (có giá trị mặc định trong `app.config.ts`).                                                                         |
| `EXPO_UPDATES_CHANNEL`                 | Tùy chọn | Kênh nhận cập nhật OTA (mặc định: `main`).                                                                                                                            |

### 3. Chạy ứng dụng

```bash
# Khởi chạy Metro bundler (quét QR bằng Expo Go hoặc nhấn a/i/w)
pnpm start

# Xóa cache Metro khi vừa đổi biến .env hoặc Babel config
pnpm start:clear

# Chạy trực tiếp trên Android Emulator / thiết bị kết nối ADB
pnpm android

# Chạy qua ngrok tunnel khi thiết bị khác mạng LAN
pnpm start:tunnel
```

### 4. Đồng bộ kiểu TypeScript từ Backend OpenAPI

Khi `duoQuiz-infra/contracts/openapi.json` thay đổi (sau khi chạy `pnpm openapi:export` ở backend):

```bash
pnpm api:sync
```

---

## Hướng dẫn Build APK Android & Phát hành OTA (Mục 3.6)

### Cách 1: Build & ký Release APK tự động bằng GitHub Actions _(Khuyên dùng)_

Kho mã nguồn tích hợp sẵn workflow [`.github/workflows/build-android-apk.yml`](.github/workflows/build-android-apk.yml) chạy trên `ubuntu-latest` (Node 22, pnpm 10.33, Java 17):

- Tự động kiểm tra `typecheck`, `lint`, `test` trước khi build.
- Chạy `expo prebuild --platform android --clean`, cấu hình ký Release Keystore, tối ưu hóa ProGuard/R8, biên dịch `./gradlew assembleRelease` và xác minh chữ ký bằng `apksigner` (chặn build nếu dùng nhầm debug keystore).
- Xuất tệp **`DuoQuiz-v<version>.apk`** lên GitHub Actions Artifacts và tự động tạo **GitHub Release**.

**Kích hoạt phát hành:**

- Đẩy tag phiên bản: `git tag v1.0.0 && git push origin v1.0.0`, **hoặc**
- Chạy thủ công tại tab **GitHub Actions → Build & Sign Android APK → Run workflow**.

**GitHub Secrets cần cấu hình trong Repository Settings:**
`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`, `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, `GOOGLE_SERVICES_JSON_BASE64` _(Firebase Analytics & Crashlytics)_, `EAS_PROJECT_ID` _(và `EXPO_TOKEN` cho OTA workflow)_.

### Cách 2: Build APK qua Expo EAS Build

```bash
# Đăng nhập tài khoản Expo
npx eas-cli login

# Build bản APK nội bộ (kênh OTA: main, tương thích Android 13+)
npx eas-cli build -p android --profile preview
```

### Cách 3: Build APK cục bộ bằng Android SDK & Gradle

Yêu cầu đã cài **JDK 17** và **Android SDK (API 33+)** với `ANDROID_HOME` hợp lệ:

```bash
pnpm install
# Đặt tệp google-services.json (tải từ Firebase Console) tại thư mục gốc trước khi prebuild:
GOOGLE_SERVICES_JSON_PATH=./google-services.json CI=1 npx expo prebuild --platform android --clean --no-install
cd android
./gradlew assembleRelease --no-daemon
# File đầu ra: android/app/build/outputs/apk/release/app-release.apk
```

### Đẩy bản cập nhật OTA (`EAS Update`)

Khi chỉ thay đổi mã JS/TS hoặc assets _(không sửa thư viện native, quyền Android hay `RUNTIME_VERSION`)_:

- **Tự động:** Push lên nhánh `main` sẽ kích hoạt [`.github/workflows/ota-update.yml`](.github/workflows/ota-update.yml).
- **Thủ công từ máy local:**
  ```bash
  npx eas-cli update --channel main --platform android --message "Mô tả ngắn bản cập nhật"
  ```
- **Lưu ý phiên bản:** Chỉ tăng `RUNTIME_VERSION` trong [`app.config.ts`](app.config.ts) khi thêm/nâng cấp gói native hoặc quyền trong AndroidManifest (lúc đó bắt buộc build lại APK mới).

---

## Kiểm thử & CI/CD

```bash
pnpm typecheck          # Kiểm tra kiểu TypeScript (tsc --noEmit)
pnpm lint               # Kiểm tra quy tắc mã nguồn ESLint (app, src, __tests__)
pnpm test               # Chạy toàn bộ bộ kiểm thử đơn vị Jest
pnpm test -- --coverage # Chạy test kèm báo cáo độ bao phủ mã nguồn
```

Mọi push và Pull Request vào `main` đều tự động chạy workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) để xác minh `typecheck`, `lint`, `test` và lưu artifact báo cáo `coverage/`.

---

## Bảo mật, Giám sát & Tài liệu dự án

- **Giám sát ứng dụng (Firebase Analytics & Crashlytics):** Tự động ghi nhận lượt xem màn hình, các sự kiện nghiệp vụ chính (đăng nhập, tạo môn học, tải PDF, tạo/hoàn thành quiz, mở slide nguồn, ôn tập Leitner, nhắc ôn, báo cáo câu hỏi) và sự cố kỹ thuật (API lỗi/chậm, React ErrorBoundary, Crashlytics non-fatal/fatal). Toàn bộ dữ liệu gửi đi đều được ẩn danh hóa theo mã người dùng nội bộ (không gửi email, họ tên, tên tệp PDF hay nội dung câu hỏi).
- Không commit `.env`, `google-services.json`, `GoogleService-Info.plist`, tệp keystore (`*.keystore`, `*.jks`) hay khóa bí mật vào Git.
- Tham khảo tệp `AI_ASSISTANCE.md` _(nếu có trong kho mã nguồn)_ để xem chi tiết khai báo sử dụng công cụ AI theo quy định của môn học.
