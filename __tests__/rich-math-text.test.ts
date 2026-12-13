import {
  formatLatexToUnicode,
  parseRichMathBlocks,
} from "../src/components/ui/RichMathText/math-parser";

describe("RichMathText parser (LaTeX, code blocks & Markdown tables)", () => {
  it("formats common LaTeX fractions, superscripts, roots and symbols cleanly", () => {
    expect(formatLatexToUnicode("\\frac{x - 2}{x - 1}")).toBe("(x - 2)/(x - 1)");
    expect(formatLatexToUnicode("x^2 + 2x - 1 \\le 0")).toBe("x² + 2x - 1 ≤ 0");
    expect(formatLatexToUnicode("(-\\infty; -1) \\cup (1; +\\infty)")).toBe("(-∞; -1) ∪ (1; +∞)");
    expect(formatLatexToUnicode("\\sqrt{x^2 + 1}")).toBe("√(x² + 1)");
  });

  it("parses mixed paragraph, fenced code block, display math fraction and Markdown table", () => {
    const content = [
      "Câu 1. Xét hàm số $y = \\frac{x - 2}{x - 1}$ với $x \\in \\mathbb{R}$.",
      "",
      "$$\\frac{x^2 - 1}{x + 1}$$",
      "",
      "```antlr",
      "NUMBER: [0-9]+;",
      "```",
      "",
      "| $x$ | $-\\infty$ | $1$ |",
      "| --- | --- | --- |",
      "| $y'$ | + | 0 |",
    ].join("\n");

    const blocks = parseRichMathBlocks(content);
    expect(blocks.map((b) => b.type)).toEqual(["paragraph", "math_block", "code", "table"]);
    if (blocks[1].type === "math_block") {
      expect(blocks[1].fraction).toEqual({ num: "x² - 1", den: "x + 1" });
    }
    if (blocks[2].type === "code") {
      expect(blocks[2].content).toBe("NUMBER: [0-9]+;");
    }
    if (blocks[3].type === "table") {
      expect(blocks[3].headers).toEqual(["x", "-∞", "1"]);
      expect(blocks[3].rows[0]).toEqual(["y'", "+", "0"]);
    }
  });
});
