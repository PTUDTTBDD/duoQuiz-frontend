import { has2DMathNodes, parseLatexToAst, type MathNode } from "./math-ast";
import {
  canMapUnicodeSub,
  canMapUnicodeSuper,
  formatLatexToUnicode,
  preprocessLatexCore,
  readBracedGroup,
  toSub,
  toSuper,
} from "./math-symbols";

export { formatLatexToUnicode } from "./math-symbols";
export { has2DMathNodes, parseLatexToAst, type MathNode } from "./math-ast";

export type RichBlock =
  | { type: "code"; language?: string; content: string }
  | {
      type: "math_block";
      raw: string;
      formatted: string;
      parts: MathInlinePart[];
      nodes: MathNode[];
      fraction?: { num: string; den: string };
    }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "paragraph"; segments: InlineSegment[]; has2DMath: boolean };

export type MathInlinePart =
  | { kind: "text"; value: string }
  | { kind: "sup"; value: string }
  | { kind: "sub"; value: string };

export type InlineSegment =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "inline_code"; value: string }
  | {
      type: "inline_math";
      raw: string;
      formatted: string;
      parts: MathInlinePart[];
      nodes: MathNode[];
      has2DStructure: boolean;
    };

export function extractTopLevelFraction(rawLatex: string): { num: string; den: string } | undefined {
  const trimmed = rawLatex.trim();
  const match = /^\\(?:d|t|c)?frac(?![a-zA-Z])/.exec(trimmed);
  if (!match) return undefined;
  let cursor = match[0].length;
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

export function parseLatexInlineParts(rawLatex: string): MathInlinePart[] {
  const core = preprocessLatexCore(rawLatex);
  const parts: MathInlinePart[] = [];

  const pushText = (value: string) => {
    if (!value) return;
    const prev = parts[parts.length - 1];
    if (prev && prev.kind === "text") {
      prev.value += value;
    } else {
      parts.push({ kind: "text", value });
    }
  };

  let i = 0;
  while (i < core.length) {
    const ch = core[i];
    if (ch === "^" || ch === "_") {
      const isSup = ch === "^";
      const nextIdx = i + 1;
      if (nextIdx < core.length) {
        if (core[nextIdx] === "{") {
          const group = readBracedGroup(core, nextIdx);
          if (group) {
            const innerFormatted = formatLatexToUnicode(group.content);
            if (isSup && canMapUnicodeSuper(innerFormatted)) {
              pushText(toSuper(innerFormatted));
            } else if (!isSup && canMapUnicodeSub(innerFormatted)) {
              pushText(toSub(innerFormatted));
            } else if (innerFormatted.length > 0) {
              parts.push({ kind: isSup ? "sup" : "sub", value: innerFormatted });
            }
            i = group.endIdx;
            continue;
          }
        } else if (/[0-9a-zA-Z+-]/.test(core[nextIdx])) {
          const single = core[nextIdx];
          if (isSup && canMapUnicodeSuper(single)) {
            pushText(toSuper(single));
          } else if (!isSup && canMapUnicodeSub(single)) {
            pushText(toSub(single));
          } else {
            parts.push({ kind: isSup ? "sup" : "sub", value: single });
          }
          i = nextIdx + 1;
          continue;
        }
      }
    }

    pushText(ch);
    i += 1;
  }

  return parts
    .map((p) =>
      p.kind === "text" ? { ...p, value: p.value.replace(/\s{2,}/g, " ") } : p,
    )
    .filter((p) => p.value.length > 0);
}

function buildInlineMathSegment(raw: string): InlineSegment {
  const nodes = parseLatexToAst(raw);
  return {
    type: "inline_math",
    raw,
    formatted: formatLatexToUnicode(raw),
    parts: parseLatexInlineParts(raw),
    nodes,
    has2DStructure: has2DMathNodes(nodes),
  };
}

// Supports up to 1 level of nested braces so bare expressions like `T_{\overrightarrow{AB}}` or `\frac{\sqrt{2}}{2}` match cleanly
const NESTED_BRACE = String.raw`\{(?:[^{}]|\{[^{}]*\})*\}`;

const BARE_LATEX_COMMAND_REGEX = new RegExp(
  [
    // Bare token with braced script containing a LaTeX command (e.g. T_{\overrightarrow{AB}})
    String.raw`[A-Za-z0-9](?:_${NESTED_BRACE}|\^${NESTED_BRACE}){1,2}`,
    // 2-argument commands: \frac{a}{b}, \dfrac{a}{b}, \binom{n}{k}, \overset{a}{b}, \underset{a}{b}, \stackrel{a}{b}, \textcolor{c}{x}
    String.raw`\\(?:(?:d|t|c)?(?:frac|binom)|overset|underset|stackrel|textcolor)\s*${NESTED_BRACE}\s*${NESTED_BRACE}`,
    // \sqrt[n]{x} or \sqrt{x}, \xrightarrow[sub]{sup}, \xleftarrow[sub]{sup}
    String.raw`\\(?:sqrt|xrightarrow|xleftarrow)(?:\[[^\]]*\])?\s*${NESTED_BRACE}`,
    // \lim_{...}, \sum_{...}^{...}, \prod_{...}^{...}, \int_{...}^{...}
    String.raw`\\(?:lim|sum|prod|coprod|bigcup|bigcap|bigoplus|bigotimes|bigsqcup|iiint|iint|oint|int)(?![a-zA-Z])(?:\s*(?:\\limits|\\nolimits))?(?:\s*(?:_${NESTED_BRACE}|\^${NESTED_BRACE}|_[a-zA-Z0-9]|\^[a-zA-Z0-9])){1,2}`,
    // 1-argument math/font/accent/vector commands
    String.raw`\\(?:overrightarrow|overleftarrow|overleftrightarrow|widehat|widetilde|wideparen|overarc|overline|underline|overbrace|underbrace|boxed|cancel|mathcal|mathscr|mathbb|mathfrak|mathbf|mathit|mathrm|mathsf|mathtt|operatorname|text|textrm|textbf|textit|mbox|pmod|bar|hat|tilde|vec|dot|ddot)\s*${NESTED_BRACE}(?:\s*(?:_${NESTED_BRACE}|\^${NESTED_BRACE}|_[a-zA-Z0-9]|\^[a-zA-Z0-9]))?`,
    // Negated compound operators
    String.raw`\\not\s*(?:\\in|\\equiv|\\subseteq|\\subset|\\supseteq|\\supset|\\parallel|\\mid|=)`,
    // Bare LaTeX set braces / sizing delimiters outside $...$ (e.g. \{ \sigma, \pi \}, \left(, \right.)
    String.raw`\\(?:left|right|middle)\s*(?:\\\{|\\\}|[()[\]|.])`,
    String.raw`\\\{|\\\}`,
    // Known Greek, relational algebra, logic, calculus, chemistry & set symbols (with optional attached _ / ^ script)
    String.raw`\\(?:alpha|beta|gamma|delta|epsilon|varepsilon|zeta|eta|theta|vartheta|iota|kappa|varkappa|lambda|mu|nu|xi|omicron|pi|varpi|rho|varrho|sigma|varsigma|tau|upsilon|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Upsilon|Phi|Psi|Omega|bowtie|Join|ltimes|rtimes|triangleleft|triangleright|infty|nleqslant|nleq|ngeqslant|ngeq|leqslant|leq?|geqslant|geq?|neq?|approx|equiv|cong|simeq|sim|asymp|doteq|triangleq|coloneqq|eqqcolon|propto|pm|mp|times|cdot|div|forall|nexists|exists|partial|nabla|iiint|iint|oint|int|sum|prod|coprod|bigcup|bigcap|bigoplus|bigotimes|bigsqcup|cup|cap|subsetneq|supsetneq|nsubseteq|nsupseteq|nsubset|nsupset|subseteq|subset|supseteq|supset|notin|in|ni|emptyset|varnothing|setminus|Longleftrightarrow|Leftrightarrow|nLeftrightarrow|iff|Longrightarrow|Rightarrow|nRightarrow|implies|Longleftarrow|Leftarrow|nLeftarrow|longleftrightarrow|leftrightarrow|rightleftharpoons|leftrightharpoons|hookrightarrow|hookleftarrow|twoheadrightarrow|twoheadleftarrow|longmapsto|mapsto|rightsquigarrow|leadsto|nrightarrow|nleftarrow|longrightarrow|rightarrow|to|longleftarrow|leftarrow|gets|Updownarrow|Uparrow|Downarrow|updownarrow|uparrow|downarrow|searrow|nearrow|swarrow|nwarrow|land|lor|wedge|vee|neg|lnot|top|bot|vdash|dashv|models|therefore|because|langle|rangle|lfloor|rfloor|lceil|rceil|lVert|rVert|Vert|lvert|rvert|vert|cdots|ldots|dots|vdots|ddots|circ|oplus|ominus|otimes|odot|nparallel|parallel|nmid|mid|perp|measuredangle|sphericalangle|angle|triangledown|triangle|blacksquare|square|lozenge|diamond|degree|prime|ell|hbar|Re|Im|aleph|bmod)(?![a-zA-Z])(?:_${NESTED_BRACE}|\^${NESTED_BRACE}|_[a-zA-Z0-9]|\^[a-zA-Z0-9])?`,
  ].join("|"),
  "g",
);

function pushTextWithBareLatexDetection(segments: InlineSegment[], plainText: string): void {
  if (!plainText) return;
  BARE_LATEX_COMMAND_REGEX.lastIndex = 0;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = BARE_LATEX_COMMAND_REGEX.exec(plainText)) !== null) {
    const matched = match[0];
    // Avoid falsely capturing plain non-LaTeX text like `a_b` unless it contains a backslash or explicit braced script
    if (!matched.includes("\\") && !matched.includes("{")) {
      continue;
    }
    if (match.index > lastIdx) {
      segments.push({ type: "text", value: plainText.slice(lastIdx, match.index) });
    }
    segments.push(buildInlineMathSegment(matched));
    lastIdx = match.index + matched.length;
  }

  if (lastIdx < plainText.length) {
    segments.push({ type: "text", value: plainText.slice(lastIdx) });
  }
}

export function parseInlineSegments(line: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  // Use negative lookahead `(?!\\\))` inside `\(...\)` so nested parentheses like `\(f(x) = (x+1)^2\)` match intact!
  const tokenRegex = /(\$(?!\$)[^$\n]+\$|\\\((?:(?!\\\))[^\n])+\\\)|`[^`\n]+`|\*\*[^*\n]+\*\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIdx) {
      pushTextWithBareLatexDetection(segments, line.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith("$") && token.endsWith("$")) {
      segments.push(buildInlineMathSegment(token.slice(1, -1)));
    } else if (token.startsWith("\\(") && token.endsWith("\\)")) {
      segments.push(buildInlineMathSegment(token.slice(2, -2)));
    } else if (token.startsWith("`") && token.endsWith("`")) {
      segments.push({ type: "inline_code", value: token.slice(1, -1) });
    } else if (token.startsWith("**") && token.endsWith("**")) {
      segments.push({ type: "bold", value: token.slice(2, -2) });
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < line.length) {
    pushTextWithBareLatexDetection(segments, line.slice(lastIdx));
  }

  return segments.length > 0 ? segments : [{ type: "text", value: line }];
}

function formatTableCell(rawCell: string): string {
  const trimmed = rawCell.trim();
  const segments = parseInlineSegments(trimmed);
  return segments
    .map((seg) => {
      if (seg.type === "inline_math") return seg.formatted;
      return seg.value;
    })
    .join("");
}

function parseMarkdownTable(lines: string[]): { headers: string[]; rows: string[][] } | null {
  if (lines.length < 2) return null;
  const splitRow = (row: string) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map(formatTableCell);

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
  const blockRegex =
    /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```|\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]|(\\begin\{(?:cases|dcases|pmatrix|bmatrix|Bmatrix|vmatrix|Vmatrix|matrix|aligned|align\*?|gather|gathered)\}[\s\S]*?\\end\{(?:cases|dcases|pmatrix|bmatrix|Bmatrix|vmatrix|Vmatrix|matrix|aligned|align\*?|gather|gathered)\})/g;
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

      const segments = parseInlineSegments(lines.join("\n"));
      const has2DMath = segments.some((s) => s.type === "inline_math" && s.has2DStructure);
      blocks.push({ type: "paragraph", segments, has2DMath });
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
      const raw = (match[3] ?? match[4] ?? match[5] ?? "").trim();
      blocks.push({
        type: "math_block",
        raw,
        formatted: formatLatexToUnicode(raw),
        parts: parseLatexInlineParts(raw),
        nodes: parseLatexToAst(raw),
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
