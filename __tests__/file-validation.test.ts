import {
  clampQuizQuestionCount,
  formatFileSize,
  formatSkipReason,
  hasPdfMagicHeader,
  MAX_PDF_SIZE_BYTES,
  validatePdfFile,
} from "@/lib/file-validation";
import { parseReminderTime } from "@/features/notifications/notifications.service";

describe("file-validation & F14 rules", () => {
  it("accepts valid PDF under 25 MB", () => {
    const result = validatePdfFile({
      name: "lecture-01.pdf",
      mimeType: "application/pdf",
      size: 1024 * 1024,
    });
    expect(result.valid).toBe(true);
  });

  it("rejects PPTX files in MVP (F10 excluded)", () => {
    const result = validatePdfFile({
      name: "slides.pptx",
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      size: 1024 * 1024,
    });
    expect(result.valid).toBe(false);
  });

  it("rejects PDF larger than 25 MB", () => {
    const result = validatePdfFile({
      name: "huge.pdf",
      mimeType: "application/pdf",
      size: MAX_PDF_SIZE_BYTES + 1,
    });
    expect(result.valid).toBe(false);
  });

  it("clamps quiz question count to 1..25 (F14)", () => {
    expect(clampQuizQuestionCount(0)).toBe(1);
    expect(clampQuizQuestionCount(10)).toBe(10);
    expect(clampQuizQuestionCount(99)).toBe(25);
    expect(clampQuizQuestionCount(Number.NaN)).toBe(10);
  });

  it("parses reminder time and falls back to 20:00", () => {
    expect(parseReminderTime("21:30")).toEqual({ hour: 21, minute: 30 });
    expect(parseReminderTime("invalid")).toEqual({ hour: 20, minute: 0 });
  });

  it("rejects empty 0-byte PDF and validates %PDF- magic header", () => {
    expect(validatePdfFile({ name: "empty.pdf", mimeType: "application/pdf", size: 0 }).valid).toBe(
      false
    );
    expect(hasPdfMagicHeader(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe(true);
    expect(hasPdfMagicHeader(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]))).toBe(false);
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.00 MB");
    expect(formatSkipReason("LOW_TEXT_CONTENT")).toContain("ít nội dung chữ");
    expect(formatSkipReason("DIAGRAM_ONLY")).toContain("sơ đồ");
  });
});

