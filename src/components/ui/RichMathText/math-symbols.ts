export const SUPERSCRIPT_MAP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾",
  "a": "ᵃ", "b": "ᵇ", "c": "ᶜ", "d": "ᵈ", "e": "ᵉ", "f": "ᶠ", "g": "ᵍ", "h": "ʰ",
  "i": "ⁱ", "j": "ʲ", "k": "ᵏ", "l": "ˡ", "m": "ᵐ", "n": "ⁿ", "o": "ᵒ", "p": "ᵖ",
  "r": "ʳ", "s": "ˢ", "t": "ᵗ", "u": "ᵘ", "v": "ᵛ", "w": "ʷ", "x": "ˣ", "y": "ʸ", "z": "ᶻ",
};

export const SUBSCRIPT_MAP: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎",
  "a": "ₐ", "e": "ₑ", "h": "ₕ", "i": "ᵢ", "j": "ⱼ", "k": "ₖ", "l": "ₗ", "m": "ₘ",
  "n": "ₙ", "o": "ₒ", "p": "ₚ", "r": "ᵣ", "s": "ₛ", "t": "ₜ", "u": "ᵤ", "v": "ᵥ", "x": "ₓ",
};

const MATHCAL_MAP: Record<string, string> = {
  A: "𝒜", B: "ℬ", C: "𝒞", D: "𝒟", E: "ℰ", F: "ℱ", G: "𝒢", H: "ℋ", I: "ℐ",
  J: "𝒥", K: "𝒦", L: "ℒ", M: "ℳ", N: "𝒩", O: "𝒪", P: "𝒫", Q: "𝒬", R: "ℛ",
  S: "𝒮", T: "𝒯", U: "𝒰", V: "𝒱", W: "𝒲", X: "𝒳", Y: "𝒴", Z: "𝒵",
};

const MATHBB_MAP: Record<string, string> = {
  A: "𝔸", B: "𝔹", C: "ℂ", D: "𝔻", E: "𝔼", F: "𝔽", G: "𝔾", H: "ℍ", I: "𝕀",
  J: "𝕁", K: "𝕂", L: "𝕃", M: "𝕄", N: "ℕ", O: "𝕆", P: "ℙ", Q: "ℚ", R: "ℝ",
  S: "𝕊", T: "𝕋", U: "𝕌", V: "𝕍", W: "𝕎", X: "𝕏", Y: "𝕐", Z: "ℤ",
};

const MATHFRAK_MAP: Record<string, string> = {
  A: "𝔄", B: "𝔅", C: "ℭ", D: "𝔇", E: "𝔈", F: "𝔉", G: "𝔊", H: "ℌ", I: "ℑ",
  J: "𝔍", K: "𝔎", L: "𝔏", M: "𝔐", N: "𝔑", O: "𝔒", P: "𝔓", Q: "𝔔", R: "ℜ",
  S: "𝔖", T: "𝔗", U: "𝔘", V: "𝔙", W: "𝔚", X: "𝔛", Y: "𝔜", Z: "ℨ",
};

export const LATEX_SYMBOLS: Array<[RegExp, string]> = [
  // Relational algebra, database & binary operators
  [/\\bowtie(?![a-zA-Z])|\\Join(?![a-zA-Z])/g, "⋈"],
  [/\\ltimes(?![a-zA-Z])/g, "⋉"],
  [/\\rtimes(?![a-zA-Z])/g, "⋊"],
  [/\\triangleleft(?![a-zA-Z])/g, "◁"],
  [/\\triangleright(?![a-zA-Z])/g, "▷"],
  [/\\oplus(?![a-zA-Z])/g, "⊕"],
  [/\\ominus(?![a-zA-Z])/g, "⊖"],
  [/\\otimes(?![a-zA-Z])/g, "⊗"],
  [/\\odot(?![a-zA-Z])/g, "⊙"],
  [/\\circ(?![a-zA-Z])/g, "∘"],
  [/\\bullet(?![a-zA-Z])/g, "•"],
  [/\\star(?![a-zA-Z])/g, "⋆"],
  [/\\ast(?![a-zA-Z])/g, "∗"],

  // Comparisons & arithmetic
  [/\\infty(?![a-zA-Z])/g, "∞"],
  [/\\leqslant(?![a-zA-Z])|\\leq?(?![a-zA-Z])/g, "≤"],
  [/\\geqslant(?![a-zA-Z])|\\geq?(?![a-zA-Z])/g, "≥"],
  [/\\neq?(?![a-zA-Z])/g, "≠"],
  [/\\approx(?![a-zA-Z])/g, "≈"],
  [/\\equiv(?![a-zA-Z])/g, "≡"],
  [/\\cong(?![a-zA-Z])/g, "≅"],
  [/\\simeq(?![a-zA-Z])/g, "≃"],
  [/\\sim(?![a-zA-Z])/g, "∼"],
  [/\\propto(?![a-zA-Z])/g, "∝"],
  [/\\ll(?![a-zA-Z])/g, "≪"],
  [/\\gg(?![a-zA-Z])/g, "≫"],
  [/\\preceq(?![a-zA-Z])/g, "≼"],
  [/\\succeq(?![a-zA-Z])/g, "≽"],
  [/\\prec(?![a-zA-Z])/g, "≺"],
  [/\\succ(?![a-zA-Z])/g, "≻"],
  [/\\pm(?![a-zA-Z])/g, "±"],
  [/\\mp(?![a-zA-Z])/g, "∓"],
  [/\\times(?![a-zA-Z])/g, "×"],
  [/\\cdot(?![a-zA-Z])/g, "·"],
  [/\\div(?![a-zA-Z])/g, "÷"],

  // Logic & quantifiers
  [/\\land(?![a-zA-Z])|\\wedge(?![a-zA-Z])/g, "∧"],
  [/\\lor(?![a-zA-Z])|\\vee(?![a-zA-Z])/g, "∨"],
  [/\\lnot(?![a-zA-Z])|\\neg(?![a-zA-Z])/g, "¬"],
  [/\\top(?![a-zA-Z])/g, "⊤"],
  [/\\bot(?![a-zA-Z])/g, "⊥"],
  [/\\vdash(?![a-zA-Z])/g, "⊢"],
  [/\\models(?![a-zA-Z])/g, "⊨"],
  [/\\therefore(?![a-zA-Z])/g, "∴"],
  [/\\because(?![a-zA-Z])/g, "∵"],
  [/\\forall(?![a-zA-Z])/g, "∀"],
  [/\\nexists(?![a-zA-Z])/g, "∄"],
  [/\\exists(?![a-zA-Z])/g, "∃"],

  // Arrows
  [/\\iff(?![a-zA-Z])|\\Longleftrightarrow(?![a-zA-Z])|\\Leftrightarrow(?![a-zA-Z])/g, "⇔"],
  [/\\implies(?![a-zA-Z])|\\Longrightarrow(?![a-zA-Z])|\\Rightarrow(?![a-zA-Z])/g, "⇒"],
  [/\\Longleftarrow(?![a-zA-Z])|\\Leftarrow(?![a-zA-Z])/g, "⇐"],
  [/\\longleftrightarrow(?![a-zA-Z])|\\leftrightarrow(?![a-zA-Z])/g, "↔"],
  [/\\longrightarrow(?![a-zA-Z])|\\rightarrow(?![a-zA-Z])|\\to(?![a-zA-Z])/g, "→"],
  [/\\longleftarrow(?![a-zA-Z])|\\leftarrow(?![a-zA-Z])|\\gets(?![a-zA-Z])/g, "←"],
  [/\\mapsto(?![a-zA-Z])/g, "↦"],
  [/\\updownarrow(?![a-zA-Z])/g, "↕"],
  [/\\uparrow(?![a-zA-Z])/g, "↑"],
  [/\\downarrow(?![a-zA-Z])/g, "↓"],
  [/\\searrow(?![a-zA-Z])/g, "↘"],
  [/\\nearrow(?![a-zA-Z])/g, "↗"],
  [/\\swarrow(?![a-zA-Z])/g, "↙"],
  [/\\nwarrow(?![a-zA-Z])/g, "↖"],

  // Set theory
  [/\\notin(?![a-zA-Z])/g, "∉"],
  [/\\in(?![a-zA-Z])/g, "∈"],
  [/\\ni(?![a-zA-Z])/g, "∋"],
  [/\\nsubseteq(?![a-zA-Z])/g, "⊈"],
  [/\\subseteq(?![a-zA-Z])/g, "⊆"],
  [/\\subset(?![a-zA-Z])/g, "⊂"],
  [/\\supseteq(?![a-zA-Z])/g, "⊇"],
  [/\\supset(?![a-zA-Z])/g, "⊃"],
  [/\\bigcup(?![a-zA-Z])/g, "⋃"],
  [/\\bigcap(?![a-zA-Z])/g, "⋂"],
  [/\\cup(?![a-zA-Z])/g, "∪"],
  [/\\cap(?![a-zA-Z])/g, "∩"],
  [/\\emptyset(?![a-zA-Z])|\\varnothing(?![a-zA-Z])/g, "∅"],
  [/\\setminus(?![a-zA-Z])/g, "∖"],

  // Calculus & big operators
  [/\\partial(?![a-zA-Z])/g, "∂"],
  [/\\nabla(?![a-zA-Z])/g, "∇"],
  [/\\iiint(?![a-zA-Z])/g, "∭"],
  [/\\iint(?![a-zA-Z])/g, "∬"],
  [/\\oint(?![a-zA-Z])/g, "∮"],
  [/\\int(?![a-zA-Z])/g, "∫"],
  [/\\sum(?![a-zA-Z])/g, "∑"],
  [/\\prod(?![a-zA-Z])/g, "∏"],
  [/\\coprod(?![a-zA-Z])/g, "∐"],

  // Greek letters (lowercase + uppercase + variants)
  [/\\alpha(?![a-zA-Z])/g, "α"],
  [/\\beta(?![a-zA-Z])/g, "β"],
  [/\\gamma(?![a-zA-Z])/g, "γ"],
  [/\\Gamma(?![a-zA-Z])/g, "Γ"],
  [/\\delta(?![a-zA-Z])/g, "δ"],
  [/\\Delta(?![a-zA-Z])/g, "Δ"],
  [/\\varepsilon(?![a-zA-Z])|\\epsilon(?![a-zA-Z])/g, "ε"],
  [/\\zeta(?![a-zA-Z])/g, "ζ"],
  [/\\eta(?![a-zA-Z])/g, "η"],
  [/\\vartheta(?![a-zA-Z])|\\theta(?![a-zA-Z])/g, "θ"],
  [/\\Theta(?![a-zA-Z])/g, "Θ"],
  [/\\iota(?![a-zA-Z])/g, "ι"],
  [/\\varkappa(?![a-zA-Z])|\\kappa(?![a-zA-Z])/g, "κ"],
  [/\\lambda(?![a-zA-Z])/g, "λ"],
  [/\\Lambda(?![a-zA-Z])/g, "Λ"],
  [/\\mu(?![a-zA-Z])/g, "μ"],
  [/\\nu(?![a-zA-Z])/g, "ν"],
  [/\\xi(?![a-zA-Z])/g, "ξ"],
  [/\\Xi(?![a-zA-Z])/g, "Ξ"],
  [/\\omicron(?![a-zA-Z])/g, "ο"],
  [/\\varpi(?![a-zA-Z])|\\pi(?![a-zA-Z])/g, "π"],
  [/\\Pi(?![a-zA-Z])/g, "Π"],
  [/\\varrho(?![a-zA-Z])|\\rho(?![a-zA-Z])/g, "ρ"],
  [/\\varsigma(?![a-zA-Z])|\\sigma(?![a-zA-Z])/g, "σ"],
  [/\\Sigma(?![a-zA-Z])/g, "Σ"],
  [/\\tau(?![a-zA-Z])/g, "τ"],
  [/\\upsilon(?![a-zA-Z])/g, "υ"],
  [/\\Upsilon(?![a-zA-Z])/g, "Υ"],
  [/\\varphi(?![a-zA-Z])|\\phi(?![a-zA-Z])/g, "φ"],
  [/\\Phi(?![a-zA-Z])/g, "Φ"],
  [/\\chi(?![a-zA-Z])/g, "χ"],
  [/\\psi(?![a-zA-Z])/g, "ψ"],
  [/\\Psi(?![a-zA-Z])/g, "Ψ"],
  [/\\omega(?![a-zA-Z])/g, "ω"],
  [/\\Omega(?![a-zA-Z])/g, "Ω"],

  // Geometry, delimiters & special symbols
  [/\\langle(?![a-zA-Z])/g, "⟨"],
  [/\\rangle(?![a-zA-Z])/g, "⟩"],
  [/\\lfloor(?![a-zA-Z])/g, "⌊"],
  [/\\rfloor(?![a-zA-Z])/g, "⌋"],
  [/\\lceil(?![a-zA-Z])/g, "⌈"],
  [/\\rceil(?![a-zA-Z])/g, "⌉"],
  [/\\Vert(?![a-zA-Z])|\\\|/g, "‖"],
  [/\\vert(?![a-zA-Z])/g, "|"],
  [/\\mid(?![a-zA-Z])/g, "∣"],
  [/\\perp(?![a-zA-Z])/g, "⊥"],
  [/\\parallel(?![a-zA-Z])/g, "∥"],
  [/\\angle(?![a-zA-Z])/g, "∠"],
  [/\\triangle(?![a-zA-Z])/g, "△"],
  [/\\degree(?![a-zA-Z])/g, "°"],
  [/\\prime(?![a-zA-Z])/g, "′"],
  [/\\ell(?![a-zA-Z])/g, "ℓ"],
  [/\\hbar(?![a-zA-Z])/g, "ℏ"],
  [/\\Re(?![a-zA-Z])/g, "ℜ"],
  [/\\Im(?![a-zA-Z])/g, "ℑ"],
  [/\\aleph(?![a-zA-Z])/g, "ℵ"],
  [/\\cdots(?![a-zA-Z])|\\ldots(?![a-zA-Z])|\\dots(?![a-zA-Z])/g, "…"],
  [/\\vdots(?![a-zA-Z])/g, "⋮"],
  [/\\ddots(?![a-zA-Z])/g, "⋱"],

  // Sizing / layout directives & escaped punctuation
  [/\\(?:left|right|big|Big|bigg|Bigg|displaystyle|textstyle|scriptstyle|limits|nolimits)(?![a-zA-Z])/g, ""],
  [/\\\{/g, "{"],
  [/\\\}/g, "}"],
  [/\\%/g, "%"],
  [/\\_/g, "_"],
  [/\\&/g, "&"],
  [/\\#/g, "#"],
  [/\\\$/g, "$"],
  [/\\quad(?![a-zA-Z])|\\qquad(?![a-zA-Z])/g, "  "],
  [/\\,|\\;|\\:|\\!|\\ /g, " "],
  [/\\(lim|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|sinh|cosh|tanh|log|ln|exp|max|min|sup|inf|arg|deg|det|dim|gcd|lcm|mod|Pr)(?![a-zA-Z])/g, "$1"],
];

export function readBracedGroup(text: string, startIdx: number): { content: string; endIdx: number } | null {
  if (text[startIdx] !== "{") return null;
  let depth = 0;
  for (let i = startIdx; i < text.length; i += 1) {
    if (text[i] === "\\" && i + 1 < text.length) {
      i += 1;
      continue;
    }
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

export function canMapUnicodeSuper(raw: string): boolean {
  const chars = [...raw];
  return chars.length > 0 && chars.every((c) => c in SUPERSCRIPT_MAP || c === " ");
}

export function canMapUnicodeSub(raw: string): boolean {
  const chars = [...raw];
  return chars.length > 0 && chars.every((c) => c in SUBSCRIPT_MAP || c === " ");
}

export function tryMapUnicodeSuper(raw: string): string | null {
  const trimmed = raw.trim();
  if (!canMapUnicodeSuper(trimmed)) return null;
  return [...trimmed].map((c) => SUPERSCRIPT_MAP[c] ?? c).join("");
}

export function tryMapUnicodeSub(raw: string): string | null {
  const trimmed = raw.trim();
  if (!canMapUnicodeSub(trimmed)) return null;
  return [...trimmed].map((c) => SUBSCRIPT_MAP[c] ?? c).join("");
}

export function toSuper(raw: string): string {
  return tryMapUnicodeSuper(raw) ?? `^(${raw})`;
}

export function toSub(raw: string): string {
  return tryMapUnicodeSub(raw) ?? `_(${raw})`;
}

export function replaceKnownSymbols(text: string): string {
  let out = text;
  for (const [pattern, replacement] of LATEX_SYMBOLS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

function mapFontLetters(text: string, map: Record<string, string>): string {
  return [...text].map((ch) => map[ch] ?? ch).join("");
}

function replaceSingleArgCommand(
  input: string,
  commandRegex: RegExp,
  transform: (inner: string) => string,
): string {
  let out = input;
  let guard = 0;
  while (guard < 40) {
    guard += 1;
    commandRegex.lastIndex = 0;
    const match = commandRegex.exec(out);
    if (!match) break;
    const idx = match.index;
    let cursor = idx + match[0].length;
    while (cursor < out.length && out[cursor] === " ") cursor += 1;
    const group = readBracedGroup(out, cursor);
    if (!group) break;
    const replaced = transform(group.content);
    out = `${out.slice(0, idx)}${replaced}${out.slice(group.endIdx)}`;
  }
  return out;
}

function replaceLatexFractions(input: string): string {
  let out = input;
  let guard = 0;
  const fracRe = /\\(?:d|t|c)?frac(?![a-zA-Z])/;
  while (guard < 25) {
    guard += 1;
    const match = fracRe.exec(out);
    if (!match) break;
    const idx = match.index;
    let cursor = idx + match[0].length;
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

function replaceLatexBinom(input: string): string {
  let out = input;
  let guard = 0;
  const binomRe = /\\(?:d|t)?binom(?![a-zA-Z])/;
  while (guard < 15) {
    guard += 1;
    const match = binomRe.exec(out);
    if (!match) break;
    const idx = match.index;
    let cursor = idx + match[0].length;
    while (cursor < out.length && out[cursor] === " ") cursor += 1;
    const nGroup = readBracedGroup(out, cursor);
    if (!nGroup) break;
    let kCursor = nGroup.endIdx;
    while (kCursor < out.length && out[kCursor] === " ") kCursor += 1;
    const kGroup = readBracedGroup(out, kCursor);
    if (!kGroup) break;

    const n = formatLatexToUnicode(nGroup.content);
    const k = formatLatexToUnicode(kGroup.content);
    out = `${out.slice(0, idx)}C(${n}, ${k})${out.slice(kGroup.endIdx)}`;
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
    while (cursor < out.length && out[cursor] === " ") cursor += 1;
    let degree = "";
    if (out[cursor] === "[") {
      const closeBracket = out.indexOf("]", cursor + 1);
      if (closeBracket > cursor) {
        degree = toSuper(out.slice(cursor + 1, closeBracket).trim());
        cursor = closeBracket + 1;
        while (cursor < out.length && out[cursor] === " ") cursor += 1;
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

function applyCombiningAccent(text: string, mark: string): string {
  const formatted = formatLatexToUnicode(text);
  return `${formatted}${mark}`;
}

export function preprocessLatexCore(rawLatex: string): string {
  let text = rawLatex.trim();

  text = replaceSingleArgCommand(text, /\\(?:mathcal|mathscr)(?![a-zA-Z])/g, (inner) =>
    mapFontLetters(formatLatexToUnicode(inner), MATHCAL_MAP),
  );
  text = replaceSingleArgCommand(text, /\\mathbb(?![a-zA-Z])/g, (inner) =>
    mapFontLetters(formatLatexToUnicode(inner), MATHBB_MAP),
  );
  text = replaceSingleArgCommand(text, /\\mathfrak(?![a-zA-Z])/g, (inner) =>
    mapFontLetters(formatLatexToUnicode(inner), MATHFRAK_MAP),
  );
  text = replaceSingleArgCommand(
    text,
    /\\(?:text|textrm|textsf|texttt|textbf|textit|mathrm|mathbf|mathit|mathsf|mathtt|operatorname|bm|boldsymbol|underline)(?![a-zA-Z])/g,
    (inner) => formatLatexToUnicode(inner),
  );

  text = replaceSingleArgCommand(text, /\\(?:overline|bar)(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0304"),
  );
  text = replaceSingleArgCommand(text, /\\hat(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0302"),
  );
  text = replaceSingleArgCommand(text, /\\tilde(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0303"),
  );
  text = replaceSingleArgCommand(text, /\\vec(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u20D7"),
  );
  text = replaceSingleArgCommand(text, /\\dot(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0307"),
  );
  text = replaceSingleArgCommand(text, /\\ddot(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0308"),
  );

  text = replaceLatexFractions(text);
  text = replaceLatexBinom(text);
  text = replaceLatexSqrt(text);

  text = text.replace(/\^\s*\{\s*\\circ\s*\}|\^\\circ(?![a-zA-Z])/g, "°");
  text = replaceKnownSymbols(text);

  return text;
}

export function formatLatexToUnicode(rawLatex: string): string {
  let text = preprocessLatexCore(rawLatex);

  let guard = 0;
  while (guard < 30 && /[\^_]\{/.test(text)) {
    guard += 1;
    const match = /([\^_])\{/.exec(text);
    if (!match) break;
    const idx = match.index;
    const op = match[1];
    const group = readBracedGroup(text, idx + 1);
    if (!group) break;
    const inner = formatLatexToUnicode(group.content);
    const replaced = op === "^" ? toSuper(inner) : toSub(inner);
    text = `${text.slice(0, idx)}${replaced}${text.slice(group.endIdx)}`;
  }

  text = text.replace(/\^([0-9a-zA-Z+-])/g, (_m, ch: string) => toSuper(ch));
  text = text.replace(/_([0-9a-zA-Z+-])/g, (_m, ch: string) => toSub(ch));

  return text.replace(/\s{2,}/g, " ").trim();
}

