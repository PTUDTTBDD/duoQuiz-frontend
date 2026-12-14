import {
  formatLatexToUnicode,
  readBracedGroup,
  replaceKnownSymbols,
  tryMapUnicodeSub,
  tryMapUnicodeSuper,
} from "./math-symbols";

export type MathNode =
  | { type: "text"; value: string }
  | { type: "frac"; num: MathNode[]; den: MathNode[] }
  | { type: "sqrt"; degree?: MathNode[]; body: MathNode[] }
  | { type: "lim"; sub?: MathNode[] }
  | { type: "bigop"; symbol: string; sub?: MathNode[]; sup?: MathNode[] }
  | { type: "integral"; symbol: string; sub?: MathNode[]; sup?: MathNode[] }
  | { type: "binom"; top: MathNode[]; bottom: MathNode[] }
  | { type: "overline"; body: MathNode[] }
  | { type: "script"; base: MathNode[]; sub?: MathNode[]; sup?: MathNode[] }
  | { type: "cases"; rows: Array<{ expr: MathNode[]; cond?: MathNode[] }> };

const BIGOP_MAP: Record<string, string> = {
  sum: "∑",
  prod: "∏",
  coprod: "∐",
  bigcup: "⋃",
  bigcap: "⋂",
  bigoplus: "⨁",
  bigvee: "⋁",
  bigwedge: "⋀",
};

const INTEGRAL_MAP: Record<string, string> = {
  int: "∫",
  iint: "∬",
  iiint: "∭",
  oint: "∮",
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
    i = skipSpaces(input, i);
    if (input.startsWith("\\limits", i)) {
      i += 7;
      continue;
    }
    if (input.startsWith("\\nolimits", i)) {
      i += 9;
      continue;
    }
    if (input[i] === "_" && sub === undefined) {
      const arg = readLatexArg(input, i + 1);
      if (!arg) break;
      sub = arg.content;
      i = arg.endIdx;
    } else if (input[i] === "^" && sup === undefined) {
      const arg = readLatexArg(input, i + 1);
      if (!arg) break;
      sup = arg.content;
      i = arg.endIdx;
    } else {
      break;
    }
  }

  return { sub, sup, endIdx: i };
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
 * radical bars, binomials, overlines, piecewise cases, and rich superscripts/subscripts).
 */
export function parseLatexToAst(rawLatex: string): MathNode[] {
  const input = rawLatex.trim();
  if (!input) return [];

  const nodes: MathNode[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // 1. Handle \begin{cases}...\end{cases}
    if (input.startsWith("\\begin{cases}", i)) {
      const endTag = "\\end{cases}";
      const endIdx = input.indexOf(endTag, i + 13);
      if (endIdx !== -1) {
        const inner = input.slice(i + 13, endIdx).trim();
        const rawRows = inner
          .split(/\\\\|\n/)
          .map((r) => r.trim())
          .filter(Boolean);
        const rows = rawRows.map((row) => {
          const ampIdx = row.indexOf("&");
          if (ampIdx !== -1) {
            return {
              expr: parseLatexToAst(row.slice(0, ampIdx).trim()),
              cond: parseLatexToAst(row.slice(ampIdx + 1).trim()),
            };
          }
          return { expr: parseLatexToAst(row) };
        });
        nodes.push({ type: "cases", rows });
        i = endIdx + endTag.length;
        continue;
      }
    }

    // 2. Handle LaTeX commands starting with `\`
    if (ch === "\\") {
      // Escaped single-char commands (\{, \}, \%, \_, \&, \#, \$, \, , \; , \: , \! , \ )
      const nextCh = input[i + 1];
      if (nextCh && !/[a-zA-Z]/.test(nextCh)) {
        const twoChar = input.slice(i, i + 2);
        if (twoChar === "\\{" || twoChar === "\\}" || twoChar === "\\%" || twoChar === "\\_" || twoChar === "\\&" || twoChar === "\\#" || twoChar === "\\$") {
          pushTextNode(nodes, nextCh);
        } else if (twoChar === "\\|") {
          pushTextNode(nodes, "‖");
        } else if (twoChar === "\\," || twoChar === "\\;" || twoChar === "\\:" || twoChar === "\\!" || twoChar === "\\ ") {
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

      // 2a. Fractions: \frac, \dfrac, \tfrac, \cfrac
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

      // 2b. Binomial: \binom, \dbinom, \tbinom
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

      // 2c. Square/nth root: \sqrt[n]{body}
      if (cmd === "sqrt") {
        let cursor = skipSpaces(input, cmdEnd);
        let degree: MathNode[] | undefined;
        if (input[cursor] === "[") {
          const closeBracket = input.indexOf("]", cursor + 1);
          if (closeBracket !== -1) {
            degree = parseLatexToAst(input.slice(cursor + 1, closeBracket).trim());
            cursor = closeBracket + 1;
          }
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

      // 2d. Limit operator: \lim_{x \to a}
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

      // 2e. Big operators: \sum, \prod, \coprod, \bigcup, \bigcap, ...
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

      // 2f. Integrals: \int, \iint, \iiint, \oint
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

      // 2g. Overline / bar over multi-char expression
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

      // 2h. Font / text wrappers that transform 1 braced arg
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
        cmd === "mathrm" ||
        cmd === "mathbf" ||
        cmd === "mathit" ||
        cmd === "mathsf" ||
        cmd === "mathtt" ||
        cmd === "operatorname" ||
        cmd === "bm" ||
        cmd === "boldsymbol" ||
        cmd === "underline" ||
        cmd === "bar" ||
        cmd === "hat" ||
        cmd === "tilde" ||
        cmd === "vec" ||
        cmd === "dot" ||
        cmd === "ddot"
      ) {
        const arg = readLatexArg(input, cmdEnd);
        if (arg) {
          const fullToken = `\\${cmd}{${arg.content}}`;
          pushTextNode(nodes, formatLatexToUnicode(fullToken));
          i = arg.endIdx;
          continue;
        }
      }

      // 2i. Sizing & layout directives to strip cleanly
      if (
        cmd === "left" ||
        cmd === "right" ||
        cmd === "big" ||
        cmd === "Big" ||
        cmd === "bigg" ||
        cmd === "Bigg" ||
        cmd === "displaystyle" ||
        cmd === "textstyle" ||
        cmd === "scriptstyle" ||
        cmd === "limits" ||
        cmd === "nolimits"
      ) {
        i = cmdEnd;
        continue;
      }

      // 2j. Known symbols (Greek, arrows, comparisons, relational algebra, operators)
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
          // Detach last visible token/character (e.g. `σ`, `)`, `x`, `e`) as the script base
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

