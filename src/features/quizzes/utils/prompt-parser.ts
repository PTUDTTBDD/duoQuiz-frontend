import type { QuizDifficulty } from "../api/quizzes.api";

export type DetectedPromptLanguage = "vi" | "en" | "source" | "en_q_vi_e" | "bilingual";

export interface ClientPromptPreview {
  detectedCount?: number;
  countOutOfRange?: boolean;
  detectedDifficulty?: QuizDifficulty;
  detectedLanguage?: DetectedPromptLanguage;
  detectedPageRange?: { start: number; end: number };
  badges: string[];
}

function stripAccents(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function previewChatPromptIntent(prompt: string): ClientPromptPreview {
  const trimmed = prompt.trim();
  if (!trimmed) return { badges: [] };

  const badges: string[] = [];
  let detectedCount: number | undefined;
  let countOutOfRange = false;

  const countMatch = trimmed.match(
    /(?:tạo|sinh|làm|cho|khoảng|đúng|gồm|lấy|ra|cần|muốn|tổng|create|generate|make)?\s*(\d{1,3})\s*(?:câu\s*hỏi|câu\s*trắc\s*nghiệm|câu|questions?|qs)\b/i
  );
  if (countMatch?.[1]) {
    const num = Number.parseInt(countMatch[1], 10);
    if (Number.isFinite(num)) {
      detectedCount = num;
      if (num < 1 || num > 25) {
        countOutOfRange = true;
        badges.push(`${num} câu (vượt giới hạn 1–25)`);
      } else {
        badges.push(`${num} câu`);
      }
    }
  }

  const lower = trimmed.toLowerCase();
  const norm = stripAccents(trimmed).toLowerCase();
  let detectedDifficulty: QuizDifficulty | undefined;
  if (/\b(?:hon hop|mix|mixed)\b/.test(norm)) {
    detectedDifficulty = "mixed";
    badges.push("Độ khó: Hỗn hợp");
  } else if (
    /(?:^|[^\p{L}])khó(?:$|[^\p{L}])/iu.test(lower) ||
    /\b(?:do kho kho|muc kho|cau kho|nang cao|van dung cao|hard)\b/.test(norm)
  ) {
    detectedDifficulty = "hard";
    badges.push("Độ khó: Khó");
  } else if (/\b(?:trung binh|vua phai|medium)\b/.test(norm)) {
    detectedDifficulty = "medium";
    badges.push("Độ khó: Trung bình");
  } else if (
    (/(?:^|[^\p{L}])dễ(?:$|[^\p{L}])/iu.test(lower) ||
      /\b(?:do kho de|muc de|cau de|co ban|nhap mon|easy)\b/.test(norm)) &&
    !/\bde\s+nham\b/.test(norm)
  ) {
    detectedDifficulty = "easy";
    badges.push("Độ khó: Dễ");
  }

  let detectedLanguage: DetectedPromptLanguage | undefined;
  const hasEnQuestions =
    /(?:cau\s*hoi|dap\s*an|questions?).{0,24}(?:tieng\s*anh|english)|(?:tieng\s*anh|english).{0,24}(?:cau\s*hoi|questions?)/.test(
      norm
    );
  const hasViExplanation =
    /(?:giai\s*thich|explanation).{0,24}(?:tieng\s*viet|vietnamese)|(?:tieng\s*viet|vietnamese).{0,24}(?:giai\s*thich|explanation)/.test(
      norm
    );
  if (hasEnQuestions && hasViExplanation) {
    detectedLanguage = "en_q_vi_e";
    badges.push("Ngôn ngữ: Câu hỏi Anh · Giải thích Việt");
  } else if (/\b(?:song\s*ngu|bilingual)\b/.test(norm)) {
    detectedLanguage = "bilingual";
    badges.push("Ngôn ngữ: Song ngữ");
  } else if (/\b(?:tieng\s*anh|english|anh\s*ngu)\b/.test(norm)) {
    detectedLanguage = "en";
    badges.push("Ngôn ngữ: Tiếng Anh");
  } else if (
    /(?:ngon\s*ngu\s*goc|ngon\s*ngu\s*(?:cua\s*)?(?:tai\s*lieu|slide|bai\s*giang|pdf)|giu\s*nguyen\s*ngon\s*ngu|original\s*language|source\s*language|same\s*language\s*as)/.test(
      norm
    )
  ) {
    detectedLanguage = "source";
    badges.push("Ngôn ngữ: Theo tài liệu gốc");
  } else if (/\b(?:tieng\s*viet|vietnamese)\b/.test(norm)) {
    detectedLanguage = "vi";
    badges.push("Ngôn ngữ: Tiếng Việt");
  }

  let detectedPageRange: { start: number; end: number } | undefined;
  const rangeMatch = norm.match(
    /(?:tu\s+)?(?:trang|page|pages|slide|slides|p\.?)\s*(\d{1,4})\s*(?:-|–|—|den|toi|to)\s*(?:trang|page|slide|p\.?)?\s*(\d{1,4})/
  );
  if (rangeMatch?.[1] && rangeMatch?.[2]) {
    const start = Number.parseInt(rangeMatch[1], 10);
    const end = Number.parseInt(rangeMatch[2], 10);
    if (Number.isFinite(start) && Number.isFinite(end)) {
      detectedPageRange = { start, end };
      badges.push(`Trang ${start}–${end}`);
    }
  } else {
    const firstMatch = norm.match(/\b(\d{1,4})\s*(?:trang|slide|page)\s*(?:dau|dau tien)\b/);
    if (firstMatch?.[1]) {
      const end = Number.parseInt(firstMatch[1], 10);
      if (Number.isFinite(end) && end >= 1) {
        detectedPageRange = { start: 1, end };
        badges.push(`Trang 1–${end}`);
      }
    }
  }

  return {
    detectedCount,
    countOutOfRange,
    detectedDifficulty,
    detectedLanguage,
    detectedPageRange,
    badges,
  };
}

