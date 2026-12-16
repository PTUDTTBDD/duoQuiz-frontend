import {
  formatLatexToUnicode,
  readBracedGroup,
  replaceKnownSymbols,
  tryMapUnicodeSub,
  tryMapUnicodeSuper,
} from "./math-symbols";

export type MathAccentKind =
  | "vec"
  | "lvec"
  | "lrvec"
  | "overline"
  | "underline"
  | "hat"
  | "tilde"
  | "arc"
  | "dot"
  | "ddot"
  | "boxed"
  | "cancel";

export type MatrixDelimiter = "none" | "paren" | "bracket" | "brace" | "pipe" | "double_pipe";

export type MathNode =
  | { type: "text"; value: string }
  | { type: "frac"; num: MathNode[]; den: MathNode[] }
  | { type: "sqrt"; degree?: MathNode[]; body: MathNode[] }
  | { type: "lim"; sub?: MathNode[] }
  | { type: "bigop"; symbol: string; sub?: MathNode[]; sup?: MathNode[] }
  | { type: "integral"; symbol: string; sub?: MathNode[]; sup?: MathNode[] }
  | { type: "binom"; top: MathNode[]; bottom: MathNode[] }
  | { type: "overline"; body: MathNode[] }
  | { type: "accent"; kind: MathAccentKind; body: MathNode[] }
  | { type: "stack"; base: MathNode[]; top?: MathNode[]; bottom?: MathNode[] }
  | { type: "script"; base: MathNode[]; sub?: MathNode[]; sup?: MathNode[] }
  | { type: "cases"; rows: Array<{ expr: MathNode[]; cond?: MathNode[] }> }
  | { type: "matrix"; delimiter: MatrixDelimiter; rows: MathNode[][][] };

const BIGOP_MAP: Record<string, string> = {
  sum: "∑",
  prod: "∏",
  coprod: "∐",
  bigcup: "⋃",
  bigcap: "⋂",
  bigoplus: "⨁",
  bigotimes: "⨂",
  bigsqcup: "⨆",
  bigvee: "⋁",
  bigwedge: "⋀",
};

const INTEGRAL_MAP: Record<string, string> = {
  int: "∫",
  iint: "∬",
  iiint: "∭",
  oint: "∮",
};

const ACCENT_CMD_MAP: Record<string, MathAccentKind> = {
  overrightarrow: "vec",
  vec: "vec",
  overleftarrow: "lvec",
  overleftrightarrow: "lrvec",
  bar: "overline",
  underline: "underline",
  widehat: "hat",
  hat: "hat",
  widetilde: "tilde",
  tilde: "tilde",
  wideparen: "arc",
  overarc: "arc",
  dot: "dot",
  ddot: "ddot",
  boxed: "boxed",
  cancel: "cancel",
};

const MATRIX_ENV_DELIMITER: Record<string, MatrixDelimiter> = {
  pmatrix: "paren",
  bmatrix: "bracket",
  Bmatrix: "brace",
  vmatrix: "pipe",
  Vmatrix: "double_pipe",
  matrix: "none",
  smallmatrix: "none",
  array: "none",
  aligned: "none",
  align: "none",
  "align*": "none",
  gather: "none",
  gathered: "none",
  eqnarray: "none",
  "eqnarray*": "none",
};

const NOT_COMPOUND_MAP: Record<string, string> = {
  "\\in": "∉",
  "=": "≠",
  "\\equiv": "≢",
  "\\subseteq": "⊈",
  "\\subset": "⊄",
  "\\supseteq": "⊉",
  "\\supset": "⊅",
  "\\parallel": "∦",
  "\\mid": "∤",
};

function skipSpaces(input: string, index: number): number {
  let i = index;
  while (i < input.length && input[i] === " ") i += 1;
  return i;
}

/**
 * Reads a single LaTeX argument: either `{...}` or a single command (e.g. `\infty`) or a single character.
 */
function readLatexArg(input: string, startIdx: number): { content: string; endIdx: number } | null {
  const i = skipSpaces(input, startIdx);
  if (i >= input.length) return null;

  if (input[i] === "{") {
    return readBracedGroup(input, i);
  }

  if (input[i] === "\\") {
    let j = i + 1;
    while (j < input.length && /[a-zA-Z]/.test(input[j])) j += 1;
    if (j === i + 1 && j < input.length) j += 1;
    return { content: input.slice(i, j), endIdx: j };
  }

  return { content: input[i], endIdx: i + 1 };
}

/**
 * Reads an optional bracket argument `[...]`.
 */
function readOptionalBracketArg(
  input: string,
  startIdx: number,
): { content: string; endIdx: number } | null {
  const i = skipSpaces(input, startIdx);
  if (input[i] !== "[") return null;
  let depth = 0;
  for (let j = i; j < input.length; j += 1) {
    if (input[j] === "[") depth += 1;
    else if (input[j] === "]") {
      depth -= 1;
      if (depth === 0) {
        return { content: input.slice(i + 1, j).trim(), endIdx: j + 1 };
      }
    }
  }
  return null;
}

/**
 * Reads optional `_` and `^` attachments in any order (`_a^b` or `^b_a`), skipping `\limits`/`\nolimits`.
 */
function readOptionalScripts(
  input: string,
  startIdx: number,
): { sub?: string; sup?: string; endIdx: number } {
  let i = startIdx;
  let sub: string | undefined;
  let sup: string | undefined;

  for (let pass = 0; pass < 3; pass += 1) {
    const nextIdx = skipSpaces(input, i);
    if (input.startsWith("\\limits", nextIdx)) {
      i = nextIdx + 7;
      continue;
    }
    if (input.startsWith("\\nolimits", nextIdx)) {
      i = nextIdx + 9;
      continue;
    }
    if (input[nextIdx] === "_" && sub === undefined) {
      const arg = readLatexArg(input, nextIdx + 1);
      if (!arg) break;
      sub = arg.content;
      i = arg.endIdx;
    } else if (input[nextIdx] === "^" && sup === undefined) {
      const arg = readLatexArg(input, nextIdx + 1);
      if (!arg) break;
      sup = arg.content;
      i = arg.endIdx;
    } else {
      break;
    }
  }

  return { sub, sup, endIdx: i };
}

/**
 * Splits a LaTeX environment body by top-level `\\` rows and `&` columns without breaking nested environments.
 */
function splitTopLevelDelimiter(input: string, delimiter: "\\\\" | "&"): string[] {
  const parts: string[] = [];
  let braceDepth = 0;
  let envDepth = 0;
  let start = 0;

  for (let i = 0; i < input.length; i += 1) {
    if (input.startsWith("\\begin{", i)) {
      envDepth += 1;
      i += 6;
      continue;
    }
    if (input.startsWith("\\end{", i)) {
      envDepth = Math.max(0, envDepth - 1);
      i += 4;
      continue;
    }
    if (input[i] === "\\" && i + 1 < input.length && input[i + 1] !== "\\") {
      i += 1;
      continue;
    }
    if (input[i] === "{") {
      braceDepth += 1;
      continue;
    }
    if (input[i] === "}") {
      braceDepth = Math.max(0, braceDepth - 1);
      continue;
    }

    if (braceDepth === 0 && envDepth === 0) {
      if (delimiter === "\\\\" && input[i] === "\\" && input[i + 1] === "\\") {
        parts.push(input.slice(start, i));
        i += 1;
        start = i + 1;
      } else if (delimiter === "&" && input[i] === "&") {
        parts.push(input.slice(start, i));
        start = i + 1;
      }
    }
  }

  parts.push(input.slice(start));
  return parts;
}

function pushTextNode(nodes: MathNode[], value: string): void {
  if (!value) return;
  const prev = nodes[nodes.length - 1];
  if (prev && prev.type === "text") {
    prev.value += value;
  } else {
    nodes.push({ type: "text", value });
  }
}

function isSimpleTextOnly(nodes: MathNode[]): string | null {
  if (nodes.length === 0) return "";
  if (nodes.every((n) => n.type === "text")) {
    return nodes.map((n) => (n as { type: "text"; value: string }).value).join("");
  }
  return null;
}

export function has2DMathNodes(nodes: MathNode[]): boolean {
  for (const node of nodes) {
    if (node.type !== "text") return true;
  }
  return false;
}

/**
 * Parses a LaTeX expression into a structured 2D Math AST for true typeset rendering
 * (stacked fractions, limits under lim, upper/lower bounds on integrals/sums/products,
 * radical bars, binomials, vectors/wide accents, overlines/underlines, boxed, cancel,
 * overset/underset, extensible arrows, piecewise cases, matrices, and 2D scripts).
 */
export function parseLatexToAst(rawLatex: string): MathNode[] {
  const input = rawLatex.trim();
  if (!input) return [];

  const nodes: MathNode[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // 1. Handle \begin{env}...\end{env} (cases, dcases, matrices, array, aligned, gather)
    if (input.startsWith("\\begin{", i)) {
      const envGroup = readBracedGroup(input, i + 6);
      if (envGroup) {
        const envName = envGroup.content.trim();
        const endTag = `\\end{${envName}}`;
        const endIdx = input.indexOf(endTag, envGroup.endIdx);
        if (endIdx !== -1) {
          let inner = input.slice(envGroup.endIdx, endIdx).trim();

          // Strip column spec `{ccc}` for `\begin{array}{...}`
          if (envName === "array" && inner.startsWith("{")) {
            const colSpec = readBracedGroup(inner, 0);
            if (colSpec) {
              inner = inner.slice(colSpec.endIdx).trim();
            }
          }

          if (envName === "cases" || envName === "dcases" || envName === "rcases") {
            const rawRows = splitTopLevelDelimiter(inner, "\\\\")
              .flatMap((chunk) => chunk.split("\n"))
              .map((r) => r.trim())
              .filter(Boolean);
            const rows = rawRows.map((row) => {
              const cols = splitTopLevelDelimiter(row, "&");
              if (cols.length >= 2) {
                return {
                  expr: parseLatexToAst(cols[0].trim()),
                  cond: parseLatexToAst(cols.slice(1).join(" ").trim()),
                };
              }
              return { expr: parseLatexToAst(row) };
            });
            nodes.push({ type: "cases", rows });
            i = endIdx + endTag.length;
            continue;
          }

          if (envName in MATRIX_ENV_DELIMITER) {
            const rawRows = splitTopLevelDelimiter(inner, "\\\\")
              .map((r) => r.trim())
              .filter(Boolean);
            const matrixRows = rawRows.map((row) =>
              splitTopLevelDelimiter(row, "&").map((cell) => parseLatexToAst(cell.trim())),
            );
            nodes.push({
              type: "matrix",
              delimiter: MATRIX_ENV_DELIMITER[envName],
              rows: matrixRows,
            });
            i = endIdx + endTag.length;
            continue;
          }
        }
      }
    }

    // 2. Handle LaTeX commands starting with `\`
    if (ch === "\\") {
      // Escaped single-char commands (\{, \}, \%, \_, \&, \#, \$, \, , \; , \: , \! , \ )
      const nextCh = input[i + 1];
      if (nextCh && !/[a-zA-Z]/.test(nextCh)) {
        const twoChar = input.slice(i, i + 2);
        if (
          twoChar === "\\{" ||
          twoChar === "\\}" ||
          twoChar === "\\%" ||
          twoChar === "\\_" ||
          twoChar === "\\&" ||
          twoChar === "\\#" ||
          twoChar === "\\$"
        ) {
          pushTextNode(nodes, nextCh);
        } else if (twoChar === "\\|") {
          pushTextNode(nodes, "‖");
        } else if (
          twoChar === "\\," ||
          twoChar === "\\;" ||
          twoChar === "\\:" ||
          twoChar === "\\!" ||
          twoChar === "\\ "
        ) {
          pushTextNode(nodes, " ");
        } else if (twoChar === "\\\\") {
          pushTextNode(nodes, " ");
        } else {
          pushTextNode(nodes, nextCh);
        }
        i += 2;
        continue;
      }

      // Read control word `\command`
      let cmdEnd = i + 1;
      while (cmdEnd < input.length && /[a-zA-Z]/.test(input[cmdEnd])) cmdEnd += 1;
      const cmd = input.slice(i + 1, cmdEnd);

      // 2a. Compound negated operators: \not\in, \not=, \not\subset, ...
      if (cmd === "not") {
        const nextArg = readLatexArg(input, cmdEnd);
        if (nextArg && nextArg.content in NOT_COMPOUND_MAP) {
          pushTextNode(nodes, NOT_COMPOUND_MAP[nextArg.content]);
          i = nextArg.endIdx;
          continue;
        }
      }

      // 2b. Fractions: \frac, \dfrac, \tfrac, \cfrac
      if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac" || cmd === "cfrac") {
        const numArg = readLatexArg(input, cmdEnd);
        if (numArg) {
          const denArg = readLatexArg(input, numArg.endIdx);
          if (denArg) {
            nodes.push({
              type: "frac",
              num: parseLatexToAst(numArg.content),
              den: parseLatexToAst(denArg.content),
            });
            i = denArg.endIdx;
            continue;
          }
        }
      }

      // 2c. Binomial: \binom, \dbinom, \tbinom
      if (cmd === "binom" || cmd === "dbinom" || cmd === "tbinom") {
        const topArg = readLatexArg(input, cmdEnd);
        if (topArg) {
          const botArg = readLatexArg(input, topArg.endIdx);
          if (botArg) {
            nodes.push({
              type: "binom",
              top: parseLatexToAst(topArg.content),
              bottom: parseLatexToAst(botArg.content),
            });
            i = botArg.endIdx;
            continue;
          }
        }
      }

      // 2d. Square/nth root: \sqrt[n]{body}
      if (cmd === "sqrt") {
        let cursor = skipSpaces(input, cmdEnd);
        let degree: MathNode[] | undefined;
        const optDeg = readOptionalBracketArg(input, cursor);
        if (optDeg) {
          degree = parseLatexToAst(optDeg.content);
          cursor = optDeg.endIdx;
        }
        const bodyArg = readLatexArg(input, cursor);
        if (bodyArg) {
          nodes.push({
            type: "sqrt",
            degree,
            body: parseLatexToAst(bodyArg.content),
          });
          i = bodyArg.endIdx;
          continue;
        }
      }

      // 2e. Limit operator: \lim_{x \to a}
      if (cmd === "lim") {
        const scripts = readOptionalScripts(input, cmdEnd);
        if (scripts.sub !== undefined) {
          nodes.push({
            type: "lim",
            sub: parseLatexToAst(scripts.sub),
          });
          i = scripts.endIdx;
          continue;
        }
        pushTextNode(nodes, "lim");
        i = cmdEnd;
        continue;
      }

      // 2f. Big operators: \sum, \prod, \coprod, \bigcup, \bigcap, ...
      if (cmd in BIGOP_MAP) {
        const scripts = readOptionalScripts(input, cmdEnd);
        nodes.push({
          type: "bigop",
          symbol: BIGOP_MAP[cmd],
          sub: scripts.sub !== undefined ? parseLatexToAst(scripts.sub) : undefined,
          sup: scripts.sup !== undefined ? parseLatexToAst(scripts.sup) : undefined,
        });
        i = scripts.endIdx;
        continue;
      }

      // 2g. Integrals: \int, \iint, \iiint, \oint
      if (cmd in INTEGRAL_MAP) {
        const scripts = readOptionalScripts(input, cmdEnd);
        nodes.push({
          type: "integral",
          symbol: INTEGRAL_MAP[cmd],
          sub: scripts.sub !== undefined ? parseLatexToAst(scripts.sub) : undefined,
          sup: scripts.sup !== undefined ? parseLatexToAst(scripts.sup) : undefined,
        });
        i = scripts.endIdx;
        continue;
      }

      // 2h. Overline (kept as dedicated node for backwards compatibility)
      if (cmd === "overline") {
        const arg = readLatexArg(input, cmdEnd);
        if (arg) {
          nodes.push({
            type: "overline",
            body: parseLatexToAst(arg.content),
          });
          i = arg.endIdx;
          continue;
        }
      }

      // 2i. 2D Vectors, Wide Accents, Decorations (\overrightarrow, \vec, \widehat, \widetilde, \wideparen, \underline, \boxed, \cancel, \dot, \ddot...)
      if (cmd in ACCENT_CMD_MAP) {
        const arg = readLatexArg(input, cmdEnd);
        if (arg) {
          nodes.push({
            type: "accent",
            kind: ACCENT_CMD_MAP[cmd],
            body: parseLatexToAst(arg.content),
          });
          i = arg.endIdx;
          continue;
        }
      }

      // 2j. Overset / Underset / Stackrel (\overset{\frown}{AB} -> arc accent; generic -> 2D stack)
      if (cmd === "overset" || cmd === "stackrel") {
        const topArg = readLatexArg(input, cmdEnd);
        if (topArg) {
          const baseArg = readLatexArg(input, topArg.endIdx);
          if (baseArg) {
            if (topArg.content.trim() === "\\frown") {
              nodes.push({
                type: "accent",
                kind: "arc",
                body: parseLatexToAst(baseArg.content),
              });
            } else {
              nodes.push({
                type: "stack",
                top: parseLatexToAst(topArg.content),
                base: parseLatexToAst(baseArg.content),
              });
            }
            i = baseArg.endIdx;
            continue;
          }
        }
      }

      if (cmd === "underset") {
        const botArg = readLatexArg(input, cmdEnd);
        if (botArg) {
          const baseArg = readLatexArg(input, botArg.endIdx);
          if (baseArg) {
            nodes.push({
              type: "stack",
              bottom: parseLatexToAst(botArg.content),
              base: parseLatexToAst(baseArg.content),
            });
            i = baseArg.endIdx;
            continue;
          }
        }
      }

      // 2k. Overbrace / Underbrace with optional ^ / _ annotation
      if (cmd === "overbrace" || cmd === "underbrace") {
        const bodyArg = readLatexArg(input, cmdEnd);
        if (bodyArg) {
          const scripts = readOptionalScripts(input, bodyArg.endIdx);
          const isOver = cmd === "overbrace";
          const label = isOver ? scripts.sup : scripts.sub;
          nodes.push({
            type: "stack",
            base: parseLatexToAst(bodyArg.content),
            top: isOver && label ? parseLatexToAst(label) : undefined,
            bottom: !isOver && label ? parseLatexToAst(label) : undefined,
          });
          i = scripts.endIdx;
          continue;
        }
      }

      // 2l. Extensible arrows: \xrightarrow[sub]{sup}, \xleftarrow[sub]{sup}
      if (cmd === "xrightarrow" || cmd === "xleftarrow") {
        let cursor = skipSpaces(input, cmdEnd);
        const optSub = readOptionalBracketArg(input, cursor);
        if (optSub) cursor = optSub.endIdx;
        const supArg = readLatexArg(input, cursor);
        if (supArg) {
          nodes.push({
            type: "stack",
            base: [{ type: "text", value: cmd === "xrightarrow" ? "⟶" : "⟵" }],
            top: supArg.content.trim() ? parseLatexToAst(supArg.content) : undefined,
            bottom: optSub && optSub.content.trim() ? parseLatexToAst(optSub.content) : undefined,
          });
          i = supArg.endIdx;
          continue;
        }
      }

      // 2m. Color, spacing, phantom & pmod helpers
      if (cmd === "textcolor") {
        const colorArg = readLatexArg(input, cmdEnd);
        if (colorArg) {
          const bodyArg = readLatexArg(input, colorArg.endIdx);
          if (bodyArg) {
            const innerNodes = parseLatexToAst(bodyArg.content);
            for (const inner of innerNodes) {
              if (inner.type === "text") pushTextNode(nodes, inner.value);
              else nodes.push(inner);
            }
            i = bodyArg.endIdx;
            continue;
          }
        }
      }

      if (
        cmd === "color" ||
        cmd === "hspace" ||
        cmd === "vspace" ||
        cmd === "phantom" ||
        cmd === "hphantom" ||
        cmd === "vphantom"
      ) {
        const arg = readLatexArg(input, cmdEnd);
        if (arg) {
          i = arg.endIdx;
          continue;
        }
      }

      if (cmd === "pmod") {
        const arg = readLatexArg(input, cmdEnd);
        if (arg) {
          pushTextNode(nodes, " (mod ");
          const innerNodes = parseLatexToAst(arg.content);
          for (const inner of innerNodes) {
            if (inner.type === "text") pushTextNode(nodes, inner.value);
            else nodes.push(inner);
          }
          pushTextNode(nodes, ")");
          i = arg.endIdx;
          continue;
        }
      }

      // 2n. Font / text wrappers that transform 1 braced arg
      if (
        cmd === "mathcal" ||
        cmd === "mathscr" ||
        cmd === "mathbb" ||
        cmd === "mathfrak" ||
        cmd === "text" ||
        cmd === "textrm" ||
        cmd === "textsf" ||
        cmd === "texttt" ||
        cmd === "textbf" ||
        cmd === "textit" ||
        cmd === "mbox" ||
        cmd === "hbox" ||
        cmd === "emph" ||
        cmd === "ensuremath" ||
        cmd === "mathrm" ||
        cmd === "mathbf" ||
        cmd === "mathit" ||
        cmd === "mathsf" ||
        cmd === "mathtt" ||
        cmd === "operatorname" ||
        cmd === "bm" ||
        cmd === "boldsymbol"
      ) {
        const arg = readLatexArg(input, cmdEnd);
        if (arg) {
          if (
            cmd === "mathcal" ||
            cmd === "mathscr" ||
            cmd === "mathbb" ||
            cmd === "mathfrak"
          ) {
            const fullToken = `\\${cmd}{${arg.content}}`;
            pushTextNode(nodes, formatLatexToUnicode(fullToken));
          } else {
            const innerNodes = parseLatexToAst(arg.content);
            for (const inner of innerNodes) {
              if (inner.type === "text") pushTextNode(nodes, inner.value);
              else nodes.push(inner);
            }
          }
          i = arg.endIdx;
          continue;
        }
      }

      // 2o. Sizing & layout directives to strip cleanly (including invisible `\left.` / `\right.`)
      if (cmd === "left" || cmd === "right" || cmd === "middle") {
        const afterSpace = skipSpaces(input, cmdEnd);
        if (input[afterSpace] === ".") {
          i = afterSpace + 1;
          continue;
        }
        i = cmdEnd;
        continue;
      }

      if (
        cmd === "big" ||
        cmd === "Big" ||
        cmd === "bigg" ||
        cmd === "Bigg" ||
        cmd === "bigl" ||
        cmd === "bigr" ||
        cmd === "bigm" ||
        cmd === "Bigl" ||
        cmd === "Bigr" ||
        cmd === "Bigm" ||
        cmd === "biggl" ||
        cmd === "biggr" ||
        cmd === "biggm" ||
        cmd === "Biggl" ||
        cmd === "Biggr" ||
        cmd === "Biggm" ||
        cmd === "displaystyle" ||
        cmd === "textstyle" ||
        cmd === "scriptstyle" ||
        cmd === "scriptscriptstyle" ||
        cmd === "limits" ||
        cmd === "nolimits" ||
        cmd === "rm" ||
        cmd === "bf" ||
        cmd === "it" ||
        cmd === "sf" ||
        cmd === "tt"
      ) {
        i = cmdEnd;
        continue;
      }

      // 2p. Known symbols (Greek, arrows, comparisons, relational algebra, operators)
      const replaced = replaceKnownSymbols(`\\${cmd}`);
      pushTextNode(nodes, replaced);
      i = cmdEnd;
      continue;
    }

    // 3. Handle standalone braced group `{...}` (recursively parse content)
    if (ch === "{") {
      const group = readBracedGroup(input, i);
      if (group) {
        const innerNodes = parseLatexToAst(group.content);
        for (const inner of innerNodes) {
          if (inner.type === "text") pushTextNode(nodes, inner.value);
          else nodes.push(inner);
        }
        i = group.endIdx;
        continue;
      }
    }

    // 4. Handle superscripts & subscripts (`^` / `_`) attached to previous token
    if (ch === "^" || ch === "_") {
      const scripts = readOptionalScripts(input, i);
      const subNodes = scripts.sub !== undefined ? parseLatexToAst(scripts.sub) : undefined;
      const supNodes = scripts.sup !== undefined ? parseLatexToAst(scripts.sup) : undefined;

      // Special case: `^\circ` -> degree `°`
      if (!subNodes && supNodes && isSimpleTextOnly(supNodes)?.trim() === "∘") {
        pushTextNode(nodes, "°");
        i = scripts.endIdx;
        continue;
      }

      // Fast path: pure single sup or sub that maps cleanly to crisp Unicode (e.g. x^2 -> x², 2^k -> 2ᵏ, y_0 -> y₀)
      if (supNodes && !subNodes) {
        const plainSup = isSimpleTextOnly(supNodes);
        const mapped = plainSup !== null ? tryMapUnicodeSuper(plainSup) : null;
        if (mapped) {
          pushTextNode(nodes, mapped);
          i = scripts.endIdx;
          continue;
        }
      }
      if (subNodes && !supNodes) {
        const plainSub = isSimpleTextOnly(subNodes);
        const mapped = plainSub !== null ? tryMapUnicodeSub(plainSub) : null;
        if (mapped) {
          pushTextNode(nodes, mapped);
          i = scripts.endIdx;
          continue;
        }
      }

      // Otherwise attach as a true 2D script node onto the preceding character/node
      let baseNodes: MathNode[] = [];
      const prev = nodes[nodes.length - 1];
      if (prev) {
        if (prev.type === "text" && prev.value.length > 0) {
          const chars = [...prev.value];
          const lastChar = chars.pop()!;
          prev.value = chars.join("");
          if (prev.value.length === 0) nodes.pop();
          baseNodes = [{ type: "text", value: lastChar }];
        } else if (prev.type !== "text") {
          baseNodes = [nodes.pop()!];
        }
      }

      nodes.push({
        type: "script",
        base: baseNodes,
        sub: subNodes,
        sup: supNodes,
      });
      i = scripts.endIdx;
      continue;
    }

    // 5. Plain character
    pushTextNode(nodes, ch);
    i += 1;
  }

  return nodes
    .map((n) => (n.type === "text" ? { ...n, value: n.value.replace(/\s{2,}/g, " ") } : n))
    .filter((n) => !(n.type === "text" && n.value.length === 0));
}
