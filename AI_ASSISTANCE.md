# Khai báo sử dụng AI trong kho mã nguồn `duoQuiz-frontend`

> **Môn học:** CO3043 -- Phát triển Ứng dụng trên Thiết bị Di động (HK261)  
> **Nhóm thực hiện:** Nhóm 05 -- *Thanh tịnh gặp 5 yêu tinh* (Lớp L01)  
> **Kho mã nguồn:** [`PTUDTTBDD/duoQuiz-frontend`](https://github.com/PTUDTTBDD/duoQuiz-frontend)  
> **Căn cứ:** Mục 5.1--5.4 (*Sử dụng AI, quyền tác giả và đóng góp của sinh viên*), Đề Bài tập lớn 3.

---

## 1. Quy ước mức độ đóng góp của AI

| Mức | Mô tả |
| --- | --- |
| **L0** | **Thực hiện độc lập:** Sinh viên tự hoàn thành toàn bộ công việc không dùng AI. |
| **L1** | **Có AI hỗ trợ:** AI gợi ý, giải thích, rà soát hoặc hỗ trợ gỡ lỗi; sinh viên thực hiện phần việc chính. |
| **L2** | **AI tạo nội dung với đóng góp đáng kể của sinh viên:** AI tạo khung mã/test ban đầu; sinh viên thiết kế, phát triển phần logic còn lại, tích hợp thực tế và kiểm chứng. |
| **L3** | **Phần lớn công việc do AI tạo:** AI tạo phần lớn kết quả với chỉnh sửa hạn chế từ sinh viên. |

---

## 2. Bảng khai báo chi tiết theo mô-đun và hạng mục

*(Lưu ý: Bỏ qua các gợi ý tự động hoàn thành mã thông thường và chỉnh sửa định dạng nhỏ theo Mục 5.3. Thành viên phụ trách đối chiếu theo lịch sử commit/PR thực tế của kho mã nguồn; nhóm có thể rà soát và bổ sung tên thành viên phối hợp nếu cần trước khi nộp.)*

| Mô-đun / Tệp liên quan | Công cụ AI & Mức độ | Đóng góp của AI | Đóng góp của sinh viên | Thành viên phụ trách | Bằng chứng Commit / PR & Kiểm chứng |
| --- | --- | --- | --- | --- | --- |
| **Kiến trúc Expo Router, cấu hình `app.config.ts`, `eas.json` & khung điều hướng (`app/`)** | ChatGPT / Claude -- **L1** | Gợi ý cấu trúc Feature-based kết hợp Thin Route Wrappers và cấu hình Expo prebuild/EAS Update. | Tự quyết định kiến trúc, chuẩn hóa 20 màn hình thực tế theo thiết kế Figma BTL2, thiết lập ký Release APK và kênh OTA `main`. | Hồ Chí Công (`2310370`), Nguyễn Huy Phúc (`2312696`) | Nhánh `feat/m1-auth-subjects`, `pnpm typecheck`, `pnpm lint`, build APK `v1.1.0`. |
| **Xác thực, API Client & Quản lý phiên (`src/api/client.ts`, `src/features/auth/`, `src/lib/secure-storage.ts`)** | ChatGPT / Claude / Codex -- **L2** | Gợi ý khung single-flight JWT refresh, cấu trúc Zod form và wrapper `expo-secure-store`. | Tự tích hợp Google Sign-In native (SHA-1 keystore, OAuth Client ID), nối API backend thật, xử lý lỗi mạng/hết phiên và kiểm thử trên thiết bị thật Android. | Hồ Chí Công (`2310370`) | `__tests__/api-client-refresh.test.ts`, `__tests__/google-signin.test.ts`, `__tests__/auth-reminder-lifecycle.test.ts`. |
| **Môn học, Hàng đợi tải đa PDF & Trình xem slide `bbox` (`src/features/subjects/`, `src/features/documents/`, `DocumentViewerPage`)** | Claude / Codex -- **L2** | Gợi ý logic tính tỷ lệ zoom/pan trên Reanimated + Gesture Handler và khung panel đối chiếu bằng chứng (`QuestionEvidenceDockPanel`). | Tự thiết kế trải nghiệm theo Figma BTL2, hiệu chỉnh khớp tọa độ `bbox` chuẩn hóa `[0..1]` với ảnh WebP từ Docling, xử lý chạm ngoài để thu gọn và kiểm thử mượt trên Android thật. | Hồ Chí Công (`2310370`) | Nhánh `feat/m2-pdf-pipeline`, `feat/m3-quiz-dock-panels-and-latin-modern-math`, PR `#6`; `__tests__/bbox-zoom.test.ts`, `__tests__/viewer-gestures.test.ts`, `__tests__/pdf-upload-queue.test.ts`, `__tests__/question-evidence.test.ts`. |
| **Luồng Quiz 2 chế độ & Bộ dựng công thức toán LaTeX 2D (`src/features/quizzes/`, `src/components/ui/RichMathText/`)** | Claude / Codex -- **L2** | Hỗ trợ viết bộ phân tích cú pháp AST/parser LaTeX 2D ban đầu (`math-parser.ts`, `math-ast.ts`, `math-symbols.ts`) và gợi ý kiểm thử biên. | Tự nhúng font `ComputerModern` & `LatinModern-Math`, sửa lỗi giãn dòng/cắt ký hiệu trên Android, thiết kế bảng điều hướng câu hỏi và hộp thoại xem lại trước khi nộp bài. | Hồ Chí Công (`2310370`) | Commit `92bec80`, `8eb7f8f`, PR `#6`; `__tests__/rich-math-text.test.ts`, `__tests__/question-palette.test.ts`, `__tests__/quiz-prompt-parser.test.ts`, `__tests__/attempt-format.test.ts`. |
| **Ôn tập Leitner 4 hộp, Nhắc ôn cục bộ & Kiểm chứng báo lỗi (`src/features/reviews/`, `src/features/notifications/`, `src/features/flags/`)** | Claude / Codex -- **L2** | Hỗ trợ gỡ lỗi cơ chế inexact alarm trên Android 12+ và đề xuất mẫu hàng đợi tuần tự/backup slots; tạo khung `TimeWheelPicker`. | Tự phát hiện lỗi trễ/lặp thông báo trên máy thật, thiết kế và tinh chỉnh cơ chế `todayOverride` + foreground fallback (`+450ms`), kiểm thử đồng hồ thực và quyền `POST_NOTIFICATIONS` trên Android 13/14. | Hồ Chí Công (`2310370`) | Commit `a807862`, `2500ad1`, `50fcc4c`, `fa9e677`, `eb9c69a`, PR `#7`; `__tests__/notifications-service.test.ts`, `__tests__/reminder-schedule.test.ts`, `__tests__/reviews-api.test.ts`, `__tests__/flag-verification-api.test.ts`, `__tests__/time-wheel-picker.test.ts`. |
| **Giám sát Firebase Analytics & Crashlytics (`src/features/monitoring/`)** | Claude / Gemini -- **L2** | Tạo khung dịch vụ ghi nhận 16 sự kiện nghiệp vụ/kỹ thuật và `MonitoringErrorBoundary` kèm bộ lọc regex chặn PII. | Tự cấu hình Firebase Console (`google-services.json`), gắn sự kiện vào toàn bộ các luồng người dùng, nâng `runtimeVersion` lên `1.1.0`, build lại APK và xác minh sự kiện thực tế trên Firebase DebugView/Dashboard. | Hồ Chí Công (`2310370`) | Commit `62a7b31`; `__tests__/firebase-monitoring.test.ts`; video bằng chứng Dashboard trên Drive. |
| **CI/CD GitHub Actions, Tối ưu Release APK & Tài liệu (`README.md`, `.github/workflows/`, `scripts/`)** | ChatGPT / Gemini -- **L1** | Gợi ý cấu trúc workflow `ci.yml`, `build-android-apk.yml`, `ota-update.yml` và cấu hình tối ưu R8/ABI trong Gradle; hỗ trợ rà soát trình bày `README.md`. | Tự thiết lập toàn bộ GitHub Secrets (keystore, Firebase, OAuth, EAS), chạy thử pipeline xây dựng & ký Release APK (`apksigner`), xác minh cài đặt `DuoQuiz-v1.1.0.apk` trên thiết bị thật. | Hồ Chí Công (`2310370`) | Commit `e0bd92e`, tag `v1.1.0`, GitHub Actions & Releases xanh. |
| **Hệ thống thiết kế UI/UX & Kiểm thử người dùng thực tế** | Không dùng AI cho dữ liệu người dùng -- **L0** | Không có. | Toàn bộ phiên kiểm thử thiết bị thật và ghi nhận phản hồi người dùng ngoài nhóm đều do sinh viên trực tiếp thực hiện. | Cả nhóm 05 | Phiếu quan sát & video trên Google Drive. |

---

## 3. Quy trình kiểm chứng của sinh viên

Mọi đoạn mã có sự hỗ trợ từ AI đều trải qua quy trình kiểm chứng bắt buộc trước khi hợp nhất vào nhánh `main`:

1. **Đọc hiểu và chỉnh sửa trực tiếp:** Thành viên phụ trách rà soát toàn bộ logic sinh ra, loại bỏ mã thừa/giả định sai với Expo SDK 58 và React Native 0.88.
2. **Kiểm tra tĩnh tự động (Quality Gates):**
   - `pnpm typecheck` (`tsc --noEmit`) -- **PASS (0 lỗi)**.
   - `pnpm lint` (`eslint app src __tests__`) -- **PASS (0 lỗi)**.
3. **Kiểm thử đơn vị tự động kèm độ bao phủ:**
   - `pnpm test -- --coverage --watchAll=false` -- **23/23 Test Suites PASS, 95/95 Tests PASS** (độ bao phủ: `68.67%` Statements, `63.03%` Branches, `58.59%` Functions, `71.02%` Lines).
4. **Kiểm thử tích hợp trên thiết bị Android thật:** Cài đặt trực tiếp `DuoQuiz-v1.1.0.apk` trên thiết bị chạy Android 13/14, xác minh toàn bộ luồng Đăng nhập Google, tải PDF thật, dựng công thức toán LaTeX, mở nguồn `bbox`, nhận thông báo nhắc ôn đúng giờ và báo cáo sự kiện lên Firebase.

