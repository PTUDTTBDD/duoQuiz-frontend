export const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024;
export const MAX_PDF_PAGES = 250;
export const DEFAULT_QUIZ_QUESTION_COUNT = 10;
export const MIN_QUIZ_QUESTION_COUNT = 1;
export const MAX_QUIZ_QUESTION_COUNT = 25;

export interface PdfValidationInput {
  name: string;
  mimeType?: string | null;
  size?: number | null;
}

export interface PdfValidationResult {
  valid: boolean;
  reason?: string;
}

export function validatePdfFile(file: PdfValidationInput): PdfValidationResult {
  const lowerName = file.name.trim().toLowerCase();
  const isPdfMime = !file.mimeType || file.mimeType === "application/pdf";
  const isPdfExt = lowerName.endsWith(".pdf");

  if (!isPdfExt || !isPdfMime) {
    return {
      valid: false,
      reason: "MVP hiện chỉ hỗ trợ tệp PDF (.pdf). Vui lòng xuất PPTX sang PDF trước khi tải lên.",
    };
  }

  if (typeof file.size === "number" && file.size <= 0) {
    return {
      valid: false,
      reason: "Tệp PDF trống (0 byte). Vui lòng chọn tệp khác.",
    };
  }

  if (typeof file.size === "number" && file.size > MAX_PDF_SIZE_BYTES) {
    return {
      valid: false,
      reason: "Tệp PDF vượt quá giới hạn tối đa 25 MB.",
    };
  }

  return { valid: true };
}

export function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  // %PDF- = [0x25, 0x50, 0x44, 0x46, 0x2d]
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) {
    return "Không rõ dung lượng";
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatSkipReason(reason: string | null | undefined): string {
  switch (reason) {
    case "BLANK_PAGE":
      return "Trang trống hoặc chỉ có số trang";
    case "TABLE_OF_CONTENTS":
      return "Trang mục lục / danh mục nội dung";
    case "THANK_YOU_OR_QA":
      return "Trang cảm ơn hoặc hỏi đáp (Q&A)";
    case "LOW_TEXT_CONTENT":
      return "Trang quá ít nội dung chữ";
    case "DIAGRAM_ONLY":
      return "Trang chỉ gồm hình ảnh hoặc sơ đồ";
    case "UNREADABLE_TEXT":
      return "Không nhận diện được chữ rõ ràng";
    default:
      return reason?.trim() ? reason : "Trang không có nội dung ôn tập";
  }
}

export function clampQuizQuestionCount(count: number): number {
  if (!Number.isFinite(count)) {
    return DEFAULT_QUIZ_QUESTION_COUNT;
  }
  return Math.min(Math.max(Math.trunc(count), MIN_QUIZ_QUESTION_COUNT), MAX_QUIZ_QUESTION_COUNT);
}

