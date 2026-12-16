import {
  formatLatexToUnicode,
  parseInlineSegments,
  parseLatexInlineParts,
  parseLatexToAst,
  parseRichMathBlocks,
} from "../src/components/ui/RichMathText/math-parser";

describe("RichMathText parser (LaTeX, code blocks & Markdown tables)", () => {
  it("formats common LaTeX fractions, superscripts, roots and symbols cleanly", () => {
    expect(formatLatexToUnicode("\\frac{x - 2}{x - 1}")).toBe("(x - 2)/(x - 1)");
    expect(formatLatexToUnicode("\\dfrac{a + b}{c}")).toBe("(a + b)/c");
    expect(formatLatexToUnicode("x^2 + 2x - 1 \\le 0")).toBe("x² + 2x - 1 ≤ 0");
    expect(formatLatexToUnicode("2^k")).toBe("2ᵏ");
    expect(formatLatexToUnicode("(-\\infty; -1) \\cup (1; +\\infty)")).toBe("(-∞; -1) ∪ (1; +∞)");
    expect(formatLatexToUnicode("\\sqrt{x^2 + 1}")).toBe("√(x² + 1)");
  });

  it("compiles full Greek alphabet, \\mathcal, relational algebra, logic symbols and complex subscripts", () => {
    expect(formatLatexToUnicode("\\rho")).toBe("ρ");
    expect(formatLatexToUnicode("\\mathcal{F}")).toBe("ℱ");
    expect(formatLatexToUnicode("R \\bowtie S")).toBe("R ⋈ S");
    expect(formatLatexToUnicode("p \\land q \\implies \\neg r")).toBe("p ∧ q ⇒ ¬ r");
    expect(formatLatexToUnicode("\\binom{n}{k}")).toBe("C(n, k)");

    const parts = parseLatexInlineParts("S = \\sigma_{<selection\\ condition>}(R)");
    expect(parts).toEqual([
      { kind: "text", value: "S = σ" },
      { kind: "sub", value: "<selection condition>" },
      { kind: "text", value: "(R)" },
    ]);
  });

  it("auto-compiles \\(...\\), \\[...\\] and bare LaTeX commands outside code spans", () => {
    const segsBare = parseInlineSegments("The symbol \\rho (rho) and \\mathcal{F} (script F).");
    expect(segsBare.filter((s) => s.type === "inline_math").map((s) => s.formatted)).toEqual([
      "ρ",
      "ℱ",
    ]);

    const segsBareSet = parseInlineSegments("\\{ \\sigma, \\pi, \\cup, -, \\times \\}");
    const renderedBareSet = segsBareSet
      .map((s) => (s.type === "inline_math" ? s.formatted : s.value))
      .join("");
    expect(renderedBareSet).toBe("{ σ, π, ∪, -, × }");

    const segsParen = parseInlineSegments("Value \\(\\pi \\cdot r^2\\) and code `\\rho`.");
    expect(segsParen.find((s) => s.type === "inline_math")).toMatchObject({
      type: "inline_math",
      formatted: "π · r²",
    });
    expect(segsParen.find((s) => s.type === "inline_code")).toMatchObject({
      type: "inline_code",
      value: "\\rho",
    });

    const blocksBracket = parseRichMathBlocks("\\[\\frac{n(n+1)}{2}\\]");
    expect(blocksBracket).toHaveLength(1);
    expect(blocksBracket[0].type).toBe("math_block");
    if (blocksBracket[0].type === "math_block") {
      expect(blocksBracket[0].fraction).toEqual({ num: "n(n+1)", den: "2" });
    }
  });

  it("builds true 2D AST nodes for fractions, limits, integrals, sums, products, roots and cases", () => {
    const fracAst = parseLatexToAst("f'(x) = \\frac{-ac + 6b}{(bx - c)^2}");
    expect(fracAst).toEqual([
      { type: "text", value: "f'(x) = " },
      {
        type: "frac",
        num: [{ type: "text", value: "-ac + 6b" }],
        den: [{ type: "text", value: "(bx - c)²" }],
      },
    ]);

    const limAst = parseLatexToAst("\\lim_{x \\to -\\infty} f(x) = -2");
    expect(limAst[0]).toEqual({
      type: "lim",
      sub: [{ type: "text", value: "x → -∞" }],
    });

    const intAst = parseLatexToAst("\\int_{0}^{1} x^2\\,dx");
    expect(intAst[0]).toEqual({
      type: "integral",
      symbol: "∫",
      sub: [{ type: "text", value: "0" }],
      sup: [{ type: "text", value: "1" }],
    });

    const sumAst = parseLatexToAst("\\sum_{i=1}^{n} i = \\prod_{k=1}^{n} k");
    expect(sumAst[0]).toEqual({
      type: "bigop",
      symbol: "∑",
      sub: [{ type: "text", value: "i=1" }],
      sup: [{ type: "text", value: "n" }],
    });
    expect(sumAst[2]).toEqual({
      type: "bigop",
      symbol: "∏",
      sub: [{ type: "text", value: "k=1" }],
      sup: [{ type: "text", value: "n" }],
    });

    const sqrtAst = parseLatexToAst("\\sqrt[3]{\\frac{x + 1}{x - 1}}");
    expect(sqrtAst[0].type).toBe("sqrt");
    if (sqrtAst[0].type === "sqrt") {
      expect(sqrtAst[0].degree).toEqual([{ type: "text", value: "3" }]);
      expect(sqrtAst[0].body[0].type).toBe("frac");
    }

    const casesAst = parseLatexToAst("f(x) = \\begin{cases} -2 - e^{x-1} & x < 1 \\\\ -2 + e^{1-x} & x > 1 \\end{cases}");
    expect(casesAst[1].type).toBe("cases");

    const paraBlocks = parseRichMathBlocks("Cho $f(x) = \\frac{ax - 6}{bx - c}$ với $x \\ne -2$.");
    expect(paraBlocks[0].type).toBe("paragraph");
    if (paraBlocks[0].type === "paragraph") {
      expect(paraBlocks[0].has2DMath).toBe(true);
    }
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

  it("compiles vectors (\\overrightarrow, T_{\\overrightarrow{AB}}), wide accents, matrices, chemistry arrows and nested \\(...\\)", () => {
    // 1. Standalone vector and vector nested inside subscript (exact user bug report)
    const vecAst = parseLatexToAst("\\overrightarrow{AB} = (1; -7)");
    expect(vecAst).toEqual([
      { type: "accent", kind: "vec", body: [{ type: "text", value: "AB" }] },
      { type: "text", value: " = (1; -7)" },
    ]);

    const transAst = parseLatexToAst("T_{\\overrightarrow{AB}}(M)");
    expect(transAst[0]).toEqual({
      type: "script",
      base: [{ type: "text", value: "T" }],
      sub: [{ type: "accent", kind: "vec", body: [{ type: "text", value: "AB" }] }],
      sup: undefined,
    });

    // Bare detection outside $...$ for both `\overrightarrow{AB}` and `T_{\overrightarrow{AB}}`
    const bareVecSegs = parseInlineSegments(
      "Cho hai vectơ \\overrightarrow{AB} và phép tịnh tiến T_{\\overrightarrow{AB}}.",
    );
    const mathSegs = bareVecSegs.filter((s) => s.type === "inline_math");
    expect(mathSegs).toHaveLength(2);
    expect(mathSegs[0].has2DStructure).toBe(true);
    expect(mathSegs[1].has2DStructure).toBe(true);

    // 2. Wide accents, geometry arc, boxed, cancel, dot/ddot, underline
    expect(parseLatexToAst("\\widehat{ABC}")[0]).toEqual({
      type: "accent",
      kind: "hat",
      body: [{ type: "text", value: "ABC" }],
    });
    expect(parseLatexToAst("\\overset{\\frown}{AB}")[0]).toEqual({
      type: "accent",
      kind: "arc",
      body: [{ type: "text", value: "AB" }],
    });
    expect(parseLatexToAst("\\boxed{y = -2}")[0]).toEqual({
      type: "accent",
      kind: "boxed",
      body: [{ type: "text", value: "y = -2" }],
    });
    expect(parseLatexToAst("\\ddot{x} + \\underline{v}")[0]).toEqual({
      type: "accent",
      kind: "ddot",
      body: [{ type: "text", value: "x" }],
    });

    // 3. Extensible arrows, overset/underset, chemistry equilibrium, negated ops, \left./\right., \pmod
    expect(parseLatexToAst("A \\xrightarrow[\\Delta]{t^\\circ} B")[1]).toEqual({
      type: "stack",
      base: [{ type: "text", value: "⟶" }],
      top: [{ type: "text", value: "t°" }],
      bottom: [{ type: "text", value: "Δ" }],
    });
    expect(parseLatexToAst("a \\not\\in B \\land x \\not= 0")).toEqual([
      { type: "text", value: "a ∉ B ∧ x ≠ 0" },
    ]);
    expect(parseLatexToAst("N_2 + 3H_2 \\rightleftharpoons 2NH_3")).toEqual([
      { type: "text", value: "N₂ + 3H₂ ⇌ 2NH₃" },
    ]);
    expect(parseLatexToAst("\\left\\{ x = 1 \\right.")).toEqual([
      { type: "text", value: "{ x = 1 " },
    ]);
    expect(parseLatexToAst("a \\equiv b \\pmod{n}")).toEqual([
      { type: "text", value: "a ≡ b (mod n)" },
    ]);

    // 4. Matrices
    const matAst = parseLatexToAst("\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}");
    expect(matAst[0]).toEqual({
      type: "matrix",
      delimiter: "paren",
      rows: [
        [[{ type: "text", value: "1" }], [{ type: "text", value: "2" }]],
        [[{ type: "text", value: "3" }], [{ type: "text", value: "4" }]],
      ],
    });

    // 5. Inline `\(...\)` containing nested parentheses like `f(x) = (x+1)^2`
    const nestedParenSegs = parseInlineSegments("Xét \\(f(x) = (x + 1)^2\\) với mọi x.");
    expect(nestedParenSegs.find((s) => s.type === "inline_math")).toMatchObject({
      type: "inline_math",
      raw: "f(x) = (x + 1)^2",
      formatted: "f(x) = (x + 1)²",
    });
  });
});
