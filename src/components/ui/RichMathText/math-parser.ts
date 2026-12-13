export type RichBlock =
  | { type: "code"; language?: string; content: string }
  | { type: "math_block"; raw: string; formatted: string; fraction?: { num: string; den: string } }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "paragraph"; segments: InlineSegment[] };

export type InlineSegment =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "inline_code"; value: string }
  | { type: "inline_math"; raw: string; formatted: string };

const SUPERSCRIPT_MAP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", "n": "ⁿ", "i": "ⁱ", "x": "ˣ", "y": "ʸ",
};

const SUBSCRIPT_MAP: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎",
  "a": "ₐ", "e": "ₑ", "h": "ₕ", "i": "ᵢ", "j": "ⱼ", "k": "ₖ", "l": "ₗ", "m": "ₘ",
  "n": "ₙ", "o": "ₒ", "p": "ₚ", "r": "ᵣ", "s": "ₛ", "t": "ₜ", "u": "ᵤ", "v": "ᵥ", "x": "ₓ",
};

const LATEX_SYMBOLS: Array<[RegExp, string]> = [
  [/\\mathbb\{R\}/g, "ℝ"],
  [/\\mathbb\{Z\}/g, "ℤ"],
  [/\\mathbb\{N\}/g, "ℕ"],
  [/\\mathbb\{Q\}/g, "ℚ"],
  [/\\mathbb\{C\}/g, "ℂ"],
  [/\\infty\b/g, "∞"],
  [/\\leq?\b/g, "≤"],
  [/\\geq?\b/g, "≥"],
  [/\\neq?\b/g, "≠"],
  [/\\approx\b/g, "≈"],
  [/\\equiv\b/g, "≡"],
  [/\\pm\b/g, "±"],
  [/\\mp\b/g, "∓"],
  [/\\times\b/g, "×"],
  [/\\cdot\b/g, "·"],
  [/\\div\b/g, "÷"],
  [/\\Leftrightarrow\b/g, "⇔"],
  [/\\Rightarrow\b/g, "⇒"],
  [/\\Leftarrow\b/g, "⇐"],
  [/\\leftrightarrow\b/g, "↔"],
  [/\\rightarrow\b|\\to\b/g, "→"],
  [/\\leftarrow\b/g, "←"],
  [/\\searrow\b/g, "↘"],
  [/\\nearrow\b/g, "↗"],
  [/\\notin\b/g, "∉"],
  [/\\in\b/g, "∈"],
  [/\\subseteq\b/g, "⊆"],
  [/\\subset\b/g, "⊂"],
  [/\\cup\b/g, "∪"],
  [/\\cap\b/g, "∩"],
  [/\\emptyset\b|\\varnothing\b/g, "∅"],
  [/\\setminus\b/g, "\\"],
  [/\\forall\b/g, "∀"],
  [/\\exists\b/g, "∃"],
  [/\\partial\b/g, "∂"],
  [/\\int\b/g, "∫"],
  [/\\sum\b/g, "∑"],
  [/\\prod\b/g, "∏"],
  [/\\alpha\b/g, "α"],
  [/\\beta\b/g, "β"],
  [/\\gamma\b/g, "γ"],
  [/\\delta\b/g, "δ"],
  [/\\Delta\b/g, "Δ"],
  [/\\epsilon\b|\\varepsilon\b/g, "ε"],
  [/\\theta\b/g, "θ"],
  [/\\lambda\b/g, "λ"],
  [/\\mu\b/g, "μ"],
  [/\\pi\b/g, "π"],
  [/\\sigma\b/g, "σ"],
  [/\\Sigma\b/g, "Σ"],
  [/\\phi\b|\\varphi\b/g, "φ"],
  [/\\omega\b/g, "ω"],
  [/\\Omega\b/g, "Ω"],
  [/\\cdots\b|\\ldots\b|\\dots\b/g, "…"],
  [/\\left\b|\\right\b/g, ""],
  [/\\\{/g, "{"],
  [/\\\}/g, "}"],
  [/\\,|\\;|\\:|\\!/g, " "],
  [/\\quad\b|\\qquad\b/g, "  "],
  [/\\(lim|sin|cos|tan|cot|log|ln|max|min|det|gcd)\b/g, "$1"],
];

function readBracedGroup(text: string, startIdx: number): { content: string; endIdx: number } | null {
  if (text[startIdx] !== "{") return null;
  let depth = 0;
  for (let i = startIdx; i < text.length; i += 1) {
    if (text[i] === "{") depth += 1;
    else if (text[i] === "}") {
      depth -= 1;
      if (depth === 0) {
        return { content: text.slice(startIdx + 1, i), endIdx: i + 1 };
      }
    }
  }
  return null;
}

function toSuper(raw: string): string {
  const chars = [...raw];
  if (chars.every((c) => c in SUPERSCRIPT_MAP || c === " ")) {
    return chars.map((c) => SUPERSCRIPT_MAP[c] ?? c).join("");
  }
  return `^(${raw})`;
}

function toSub(raw: string): string {
  const chars = [...raw];
  if (chars.every((c) => c in SUBSCRIPT_MAP || c === " ")) {
    return chars.map((c) => SUBSCRIPT_MAP[c] ?? c).join("");
  }
  return `_(${raw})`;
}

function replaceLatexFractions(input: string): string {
  let out = input;
  let guard = 0;
  while (out.includes("\\frac") && guard < 20) {
    guard += 1;
    const idx = out.indexOf("\\frac");
    let cursor = idx + 5;
    while (cursor < out.length && out[cursor] === " ") cursor += 1;
    const numGroup = readBracedGroup(out, cursor);
    if (!numGroup) break;
    let denCursor = numGroup.endIdx;
    while (denCursor < out.length && out[denCursor] === " ") denCursor += 1;
    const denGroup = readBracedGroup(out, denCursor);
    if (!denGroup) break;

    const num = formatLatexToUnicode(numGroup.content);
    const den = formatLatexToUnicode(denGroup.content);
    const wrappedNum = /[\s+-]/.test(num) ? `(${num})` : num;
    const wrappedDen = /[\s+-]/.test(den) ? `(${den})` : den;
    out = `${out.slice(0, idx)}${wrappedNum}/${wrappedDen}${out.slice(denGroup.endIdx)}`;
  }
  return out;
}

function replaceLatexSqrt(input: string): string {
  let out = input;
  let guard = 0;
  while (out.includes("\\sqrt") && guard < 20) {
    guard += 1;
    const idx = out.indexOf("\\sqrt");
    let cursor = idx + 5;
    let degree = "";
    if (out[cursor] === "[") {
      const closeBracket = out.indexOf("]", cursor + 1);
      if (closeBracket > cursor) {
        degree = toSuper(out.slice(cursor + 1, closeBracket).trim());
        cursor = closeBracket + 1;
      }
    }
    const group = readBracedGroup(out, cursor);
    if (!group) break;
    const inner = formatLatexToUnicode(group.content);
    const wrapped = inner.length > 1 ? `(${inner})` : inner;
    out = `${out.slice(0, idx)}${degree}√${wrapped}${out.slice(group.endIdx)}`;
  }
  return out;
}

export function extractTopLevelFraction(rawLatex: string): { num: string; den: string } | undefined {
  const trimmed = rawLatex.trim();
  if (!trimmed.startsWith("\\frac")) return undefined;
  let cursor = 5;
  while (cursor < trimmed.length && trimmed[cursor] === " ") cursor += 1;
  const numGroup = readBracedGroup(trimmed, cursor);
  if (!numGroup) return undefined;
  let denCursor = numGroup.endIdx;
  while (denCursor < trimmed.length && trimmed[denCursor] === " ") denCursor += 1;
  const denGroup = readBracedGroup(trimmed, denCursor);
  if (!denGroup || denGroup.endIdx !== trimmed.length) return undefined;
  return {
    num: formatLatexToUnicode(numGroup.content),
    den: formatLatexToUnicode(denGroup.content),
  };
}

export function formatLatexToUnicode(rawLatex: string): string {
  let text = rawLatex.trim();
  text = text.replace(/\\text\{([^}]*)\}/g, "$1");
  text = text.replace(/\\mathrm\{([^}]*)\}/g, "$1");
  text = replaceLatexFractions(text);
  text = replaceLatexSqrt(text);

  for (const [pattern, replacement] of LATEX_SYMBOLS) {
    text = text.replace(pattern, replacement);
  }

  // Handle braced superscripts and subscripts: x^{2n}, a_{i+1}
  text = text.replace(/\^\{([^{}]+)\}/g, (_m, inner: string) => toSuper(inner.trim()));
  text = text.replace(/_\{([^{}]+)\}/g, (_m, inner: string) => toSub(inner.trim()));
  // Handle single-char superscripts and subscripts: x^2, y_0
  text = text.replace(/\^([0-9a-zA-Z+-])/g, (_m, ch: string) => toSuper(ch));
  text = text.replace(/_([0-9a-zA-Z+-])/g, (_m, ch: string) => toSub(ch));

  return text.replace(/\s{2,}/g, " ").trim();
}

export function parseInlineSegments(line: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  const tokenRegex = /(\$(?!\$)[^$\n]+\$|`[^`\n]+`|\*\*[^*\n]+\*\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ type: "text", value: line.slice(lastIdx, match.index) });
    }
    const token = match[0];
    if (token.startsWith("$") && token.endsWith("$")) {
      const raw = token.slice(1, -1);
      segments.push({ type: "inline_math", raw, formatted: formatLatexToUnicode(raw) });
    } else if (token.startsWith("`") && token.endsWith("`")) {
      segments.push({ type: "inline_code", value: token.slice(1, -1) });
    } else if (token.startsWith("**") && token.endsWith("**")) {
      segments.push({ type: "bold", value: token.slice(2, -2) });
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < line.length) {
    segments.push({ type: "text", value: line.slice(lastIdx) });
  }

  return segments.length > 0 ? segments : [{ type: "text", value: line }];
}

function parseMarkdownTable(lines: string[]): { headers: string[]; rows: string[][] } | null {
  if (lines.length < 2) return null;
  const splitRow = (row: string) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => formatLatexToUnicode(cell.trim().replace(/^\$|\$$/g, "")));

  const isSeparator = /^\|?[\s:|-]+\|?$/.test(lines[1].trim()) && lines[1].includes("-");
  if (!isSeparator) return null;

  const headers = splitRow(lines[0]);
  const rows = lines.slice(2).map(splitRow);
  return { headers, rows };
}

export function parseRichMathBlocks(input: string): RichBlock[] {
  const normalized = input.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const blocks: RichBlock[] = [];
  const blockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```|\$\$([\s\S]*?)\$\$/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  const pushPlainText = (chunk: string) => {
    const trimmed = chunk.trim();
    if (!trimmed) return;
    const paragraphs = trimmed.split(/\n{2,}/);
    for (const para of paragraphs) {
      const lines = para
        .split("\n")
        .map((l) => l.trimEnd())
        .filter((l) => l.trim().length > 0);
      if (lines.length === 0) continue;

      if (lines.length >= 2 && lines[0].includes("|") && lines[1].includes("|")) {
        const parsedTable = parseMarkdownTable(lines);
        if (parsedTable) {
          blocks.push({ type: "table", ...parsedTable });
          continue;
        }
      }

      blocks.push({ type: "paragraph", segments: parseInlineSegments(lines.join("\n")) });
    }
  };

  while ((match = blockRegex.exec(normalized)) !== null) {
    if (match.index > lastIdx) {
      pushPlainText(normalized.slice(lastIdx, match.index));
    }

    if (match[0].startsWith("```")) {
      blocks.push({
        type: "code",
        language: match[1] || undefined,
        content: (match[2] ?? "").replace(/\n$/, ""),
      });
    } else {
      const raw = (match[3] ?? "").trim();
      blocks.push({
        type: "math_block",
        raw,
        formatted: formatLatexToUnicode(raw),
        fraction: extractTopLevelFraction(raw),
      });
    }

    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < normalized.length) {
    pushPlainText(normalized.slice(lastIdx));
  }

  return blocks;
}

