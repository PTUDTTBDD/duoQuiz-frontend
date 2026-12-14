import { previewChatPromptIntent } from "../src/features/quizzes/utils/prompt-parser";

describe("Client chat prompt intent preview", () => {
  it("detects valid question count, difficulty and page range", () => {
    const res = previewChatPromptIntent("Tạo 15 câu khó về TCP từ trang 20 đến 60");
    expect(res.detectedCount).toBe(15);
    expect(res.countOutOfRange).toBe(false);
    expect(res.detectedDifficulty).toBe("hard");
    expect(res.detectedPageRange).toEqual({ start: 20, end: 60 });
    expect(res.badges).toContain("15 câu");
    expect(res.badges).toContain("Độ khó: Khó");
    expect(res.badges).toContain("Trang 20–60");
  });

  it("flags out-of-range question counts (> 25)", () => {
    const res = previewChatPromptIntent("Tạo 40 câu ôn thi");
    expect(res.detectedCount).toBe(40);
    expect(res.countOutOfRange).toBe(true);
    expect(res.badges.some((b) => b.includes("vượt giới hạn 1–25"))).toBe(true);
  });

  it("detects language directives and does not confuse 'để' with 'dễ'", () => {
    const resEn = previewChatPromptIntent(
      "Hãy tạo các câu hỏi quiz bằng ngôn ngữ gốc của tài liệu (tiếng anh)"
    );
    expect(resEn.detectedLanguage).toBe("en");
    expect(resEn.badges).toContain("Ngôn ngữ: Tiếng Anh");
    expect(resEn.detectedDifficulty).toBeUndefined();

    const resSource = previewChatPromptIntent(
      "Tạo câu hỏi theo ngôn ngữ gốc của tài liệu để ôn thi cuối kỳ"
    );
    expect(resSource.detectedLanguage).toBe("source");
    expect(resSource.badges).toContain("Ngôn ngữ: Theo tài liệu gốc");
    expect(resSource.detectedDifficulty).toBeUndefined();
  });
});

