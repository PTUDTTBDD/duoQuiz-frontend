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
  k: "𝕜",
};

const MATHFRAK_MAP: Record<string, string> = {
  A: "𝔄", B: "𝔅", C: "ℭ", D: "𝔇", E: "𝔈", F: "𝔉", G: "𝔊", H: "ℌ", I: "ℑ",
  J: "𝔍", K: "𝔎", L: "𝔏", M: "𝔐", N: "𝔑", O: "𝔒", P: "𝔓", Q: "𝔔", R: "ℜ",
  S: "𝔖", T: "𝔗", U: "𝔘", V: "𝔙", W: "𝔚", X: "𝔛", Y: "𝔜", Z: "ℨ",
};

export const LATEX_SYMBOLS: Array<[RegExp, string]> = [
  // Negated compound operators first (before matching base operator)
  [/\\not\s*\\in(?![a-zA-Z])/g, "∉"],
  [/\\not\s*=/g, "≠"],
  [/\\not\s*\\equiv(?![a-zA-Z])/g, "≢"],
  [/\\not\s*\\subseteq(?![a-zA-Z])/g, "⊈"],
  [/\\not\s*\\subset(?![a-zA-Z])/g, "⊄"],
  [/\\not\s*\\supseteq(?![a-zA-Z])/g, "⊉"],
  [/\\not\s*\\supset(?![a-zA-Z])/g, "⊅"],
  [/\\not\s*\\parallel(?![a-zA-Z])/g, "∦"],
  [/\\not\s*\\mid(?![a-zA-Z])/g, "∤"],

  // Relational algebra, database & binary operators
  [/\\bowtie(?![a-zA-Z])|\\Join(?![a-zA-Z])/g, "⋈"],
  [/\\ltimes(?![a-zA-Z])/g, "⋉"],
  [/\\rtimes(?![a-zA-Z])/g, "⋊"],
  [/\\triangleleft(?![a-zA-Z])/g, "◁"],
  [/\\triangleright(?![a-zA-Z])/g, "▷"],
  [/\\bigoplus(?![a-zA-Z])/g, "⨁"],
  [/\\bigotimes(?![a-zA-Z])/g, "⨂"],
  [/\\bigsqcup(?![a-zA-Z])/g, "⨆"],
  [/\\bigvee(?![a-zA-Z])/g, "⋁"],
  [/\\bigwedge(?![a-zA-Z])/g, "⋀"],
  [/\\oplus(?![a-zA-Z])/g, "⊕"],
  [/\\ominus(?![a-zA-Z])/g, "⊖"],
  [/\\otimes(?![a-zA-Z])/g, "⊗"],
  [/\\odot(?![a-zA-Z])/g, "⊙"],
  [/\\sqcup(?![a-zA-Z])/g, "⊔"],
  [/\\sqcap(?![a-zA-Z])/g, "⊓"],
  [/\\sqsubseteq(?![a-zA-Z])/g, "⊑"],
  [/\\sqsupseteq(?![a-zA-Z])/g, "⊒"],
  [/\\circ(?![a-zA-Z])/g, "∘"],
  [/\\bullet(?![a-zA-Z])/g, "•"],
  [/\\bigstar(?![a-zA-Z])/g, "★"],
  [/\\star(?![a-zA-Z])/g, "⋆"],
  [/\\ast(?![a-zA-Z])/g, "∗"],
  [/\\dagger(?![a-zA-Z])/g, "†"],
  [/\\ddagger(?![a-zA-Z])/g, "‡"],

  // Comparisons & arithmetic
  [/\\infty(?![a-zA-Z])/g, "∞"],
  [/\\nleq(?![a-zA-Z])|\\nleqslant(?![a-zA-Z])/g, "≰"],
  [/\\ngeq(?![a-zA-Z])|\\ngeqslant(?![a-zA-Z])/g, "≱"],
  [/\\leqslant(?![a-zA-Z])|\\leq?(?![a-zA-Z])/g, "≤"],
  [/\\geqslant(?![a-zA-Z])|\\geq?(?![a-zA-Z])/g, "≥"],
  [/\\neq?(?![a-zA-Z])/g, "≠"],
  [/\\approx(?![a-zA-Z])/g, "≈"],
  [/\\equiv(?![a-zA-Z])/g, "≡"],
  [/\\cong(?![a-zA-Z])/g, "≅"],
  [/\\simeq(?![a-zA-Z])/g, "≃"],
  [/\\sim(?![a-zA-Z])/g, "∼"],
  [/\\asymp(?![a-zA-Z])/g, "≍"],
  [/\\doteq(?![a-zA-Z])/g, "≐"],
  [/\\triangleq(?![a-zA-Z])/g, "≜"],
  [/\\coloneqq(?![a-zA-Z])/g, "≔"],
  [/\\eqqcolon(?![a-zA-Z])/g, "≕"],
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
  [/\\dashv(?![a-zA-Z])/g, "⊣"],
  [/\\models(?![a-zA-Z])/g, "⊨"],
  [/\\therefore(?![a-zA-Z])/g, "∴"],
  [/\\because(?![a-zA-Z])/g, "∵"],
  [/\\forall(?![a-zA-Z])/g, "∀"],
  [/\\nexists(?![a-zA-Z])/g, "∄"],
  [/\\exists(?![a-zA-Z])/g, "∃"],

  // Arrows (including Chemistry equilibrium, hooks, negated & harpoons)
  [/\\iff(?![a-zA-Z])|\\Longleftrightarrow(?![a-zA-Z])|\\Leftrightarrow(?![a-zA-Z])/g, "⇔"],
  [/\\nLeftrightarrow(?![a-zA-Z])/g, "⇎"],
  [/\\implies(?![a-zA-Z])|\\Longrightarrow(?![a-zA-Z])|\\Rightarrow(?![a-zA-Z])/g, "⇒"],
  [/\\nRightarrow(?![a-zA-Z])/g, "⇏"],
  [/\\Longleftarrow(?![a-zA-Z])|\\Leftarrow(?![a-zA-Z])/g, "⇐"],
  [/\\nLeftarrow(?![a-zA-Z])/g, "⇍"],
  [/\\longleftrightarrow(?![a-zA-Z])|\\leftrightarrow(?![a-zA-Z])/g, "↔"],
  [/\\rightleftharpoons(?![a-zA-Z])/g, "⇌"],
  [/\\leftrightharpoons(?![a-zA-Z])/g, "⇋"],
  [/\\rightharpoonup(?![a-zA-Z])/g, "⇀"],
  [/\\rightharpoondown(?![a-zA-Z])/g, "⇁"],
  [/\\leftharpoonup(?![a-zA-Z])/g, "↼"],
  [/\\leftharpoondown(?![a-zA-Z])/g, "↽"],
  [/\\hookrightarrow(?![a-zA-Z])/g, "↪"],
  [/\\hookleftarrow(?![a-zA-Z])/g, "↩"],
  [/\\twoheadrightarrow(?![a-zA-Z])/g, "↠"],
  [/\\twoheadleftarrow(?![a-zA-Z])/g, "↞"],
  [/\\longmapsto(?![a-zA-Z])/g, "⟼"],
  [/\\mapsto(?![a-zA-Z])/g, "↦"],
  [/\\rightsquigarrow(?![a-zA-Z])|\\leadsto(?![a-zA-Z])/g, "⇝"],
  [/\\nrightarrow(?![a-zA-Z])/g, "↛"],
  [/\\nleftarrow(?![a-zA-Z])/g, "↚"],
  [/\\longrightarrow(?![a-zA-Z])|\\rightarrow(?![a-zA-Z])|\\to(?![a-zA-Z])/g, "→"],
  [/\\longleftarrow(?![a-zA-Z])|\\leftarrow(?![a-zA-Z])|\\gets(?![a-zA-Z])/g, "←"],
  [/\\Updownarrow(?![a-zA-Z])/g, "⇕"],
  [/\\Uparrow(?![a-zA-Z])/g, "⇑"],
  [/\\Downarrow(?![a-zA-Z])/g, "⇓"],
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
  [/\\subsetneq(?![a-zA-Z])/g, "⊊"],
  [/\\supsetneq(?![a-zA-Z])/g, "⊋"],
  [/\\nsubseteq(?![a-zA-Z])/g, "⊈"],
  [/\\nsupseteq(?![a-zA-Z])/g, "⊉"],
  [/\\nsubset(?![a-zA-Z])/g, "⊄"],
  [/\\nsupset(?![a-zA-Z])/g, "⊅"],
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
  [/\\lVert(?![a-zA-Z])|\\rVert(?![a-zA-Z])|\\Vert(?![a-zA-Z])|\\\|/g, "‖"],
  [/\\lvert(?![a-zA-Z])|\\rvert(?![a-zA-Z])|\\vert(?![a-zA-Z])/g, "|"],
  [/\\nmid(?![a-zA-Z])/g, "∤"],
  [/\\mid(?![a-zA-Z])/g, "∣"],
  [/\\nparallel(?![a-zA-Z])/g, "∦"],
  [/\\perp(?![a-zA-Z])/g, "⊥"],
  [/\\parallel(?![a-zA-Z])/g, "∥"],
  [/\\measuredangle(?![a-zA-Z])/g, "∡"],
  [/\\sphericalangle(?![a-zA-Z])/g, "∢"],
  [/\\angle(?![a-zA-Z])/g, "∠"],
  [/\\triangledown(?![a-zA-Z])/g, "▽"],
  [/\\triangle(?![a-zA-Z])/g, "△"],
  [/\\blacksquare(?![a-zA-Z])/g, "■"],
  [/\\square(?![a-zA-Z])/g, "□"],
  [/\\lozenge(?![a-zA-Z])|\\diamond(?![a-zA-Z])/g, "◇"],
  [/\\frown(?![a-zA-Z])/g, "⌢"],
  [/\\smile(?![a-zA-Z])/g, "⌣"],
  [/\\checkmark(?![a-zA-Z])/g, "✓"],
  [/\\degree(?![a-zA-Z])/g, "°"],
  [/\\prime(?![a-zA-Z])/g, "′"],
  [/\\ell(?![a-zA-Z])/g, "ℓ"],
  [/\\hbar(?![a-zA-Z])/g, "ℏ"],
  [/\\imath(?![a-zA-Z])/g, "ı"],
  [/\\jmath(?![a-zA-Z])/g, "ȷ"],
  [/\\wp(?![a-zA-Z])/g, "℘"],
  [/\\Re(?![a-zA-Z])/g, "ℜ"],
  [/\\Im(?![a-zA-Z])/g, "ℑ"],
  [/\\aleph(?![a-zA-Z])/g, "ℵ"],
  [/\\backslash(?![a-zA-Z])/g, "\\"],
  [/\\colon(?![a-zA-Z])/g, ":"],
  [/\\dotsb(?![a-zA-Z])|\\dotsc(?![a-zA-Z])|\\dotsi(?![a-zA-Z])|\\dotsm(?![a-zA-Z])|\\dotso(?![a-zA-Z])|\\cdots(?![a-zA-Z])|\\ldots(?![a-zA-Z])|\\dots(?![a-zA-Z])/g, "…"],
  [/\\vdots(?![a-zA-Z])/g, "⋮"],
  [/\\ddots(?![a-zA-Z])/g, "⋱"],
  [/\\bmod(?![a-zA-Z])/g, " mod "],

  // Sizing / layout directives (strip invisible `\left.` / `\right.` delimiter too!)
  [/\\(?:left|right)\s*\./g, ""],
  [/\\(?:left|right|middle|bigl|bigr|bigm|Bigl|Bigr|Bigm|biggl|biggr|biggm|Biggl|Biggr|Biggm|big|Big|bigg|Bigg|displaystyle|textstyle|scriptstyle|scriptscriptstyle|limits|nolimits|rm|bf|it|sf|tt)(?![a-zA-Z])/g, ""],
  [/\\\{/g, "{"],
  [/\\\}/g, "}"],
  [/\\%/g, "%"],
  [/\\_/g, "_"],
  [/\\&/g, "&"],
  [/\\#/g, "#"],
  [/\\\$/g, "$"],
  [/\\quad(?![a-zA-Z])|\\qquad(?![a-zA-Z])/g, "  "],
  [/\\,|\\;|\\:|\\!|\\ /g, " "],
  [/\\(limsup|liminf|lim|arcsin|arccos|arctan|arsinh|arcosh|artanh|sinh|cosh|tanh|coth|sech|csch|sin|cos|tan|cot|sec|csc|log|ln|exp|max|min|sup|inf|arg|deg|det|dim|gcd|lcm|mod|Pr|ker|hom|rank|tr|diag|span|Var|Cov|sgn|sign|card|dom|ran)(?![a-zA-Z])/g, "$1"],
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

function replaceTwoArgCommand(
  input: string,
  commandRegex: RegExp,
  transform: (first: string, second: string) => string,
): string {
  let out = input;
  let guard = 0;
  while (guard < 25) {
    guard += 1;
    commandRegex.lastIndex = 0;
    const match = commandRegex.exec(out);
    if (!match) break;
    const idx = match.index;
    let cursor = idx + match[0].length;
    while (cursor < out.length && out[cursor] === " ") cursor += 1;
    const first = readBracedGroup(out, cursor);
    if (!first) break;
    let secondCursor = first.endIdx;
    while (secondCursor < out.length && out[secondCursor] === " ") secondCursor += 1;
    const second = readBracedGroup(out, secondCursor);
    if (!second) break;
    const replaced = transform(first.content, second.content);
    out = `${out.slice(0, idx)}${replaced}${out.slice(second.endIdx)}`;
  }
  return out;
}

function replaceLatexFractions(input: string): string {
  return replaceTwoArgCommand(input, /\\(?:d|t|c)?frac(?![a-zA-Z])/g, (numRaw, denRaw) => {
    const num = formatLatexToUnicode(numRaw);
    const den = formatLatexToUnicode(denRaw);
    const wrappedNum = /[\s+-]/.test(num) ? `(${num})` : num;
    const wrappedDen = /[\s+-]/.test(den) ? `(${den})` : den;
    return `${wrappedNum}/${wrappedDen}`;
  });
}

function replaceLatexBinom(input: string): string {
  return replaceTwoArgCommand(input, /\\(?:d|t)?binom(?![a-zA-Z])/g, (nRaw, kRaw) => {
    const n = formatLatexToUnicode(nRaw);
    const k = formatLatexToUnicode(kRaw);
    return `C(${n}, ${k})`;
  });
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

  // Strip color directives & spacing macros
  text = replaceTwoArgCommand(text, /\\textcolor(?![a-zA-Z])/g, (_color, body) =>
    formatLatexToUnicode(body),
  );
  text = replaceSingleArgCommand(
    text,
    /\\(?:color|hspace|vspace|phantom|hphantom|vphantom)(?![a-zA-Z])/g,
    () => "",
  );
  text = replaceSingleArgCommand(text, /\\pmod(?![a-zA-Z])/g, (inner) =>
    ` (mod ${formatLatexToUnicode(inner)})`,
  );

  // Overset / Underset / Stackrel fallback for Unicode string export
  text = replaceTwoArgCommand(text, /\\(?:overset|stackrel)(?![a-zA-Z])/g, (top, base) => {
    const cleanTop = top.trim();
    if (cleanTop === "\\frown") return `${formatLatexToUnicode(base)}\u0311`;
    return `${formatLatexToUnicode(base)}(${formatLatexToUnicode(top)})`;
  });
  text = replaceTwoArgCommand(text, /\\underset(?![a-zA-Z])/g, (_bot, base) =>
    formatLatexToUnicode(base),
  );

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
    /\\(?:text|textrm|textsf|texttt|textbf|textit|mbox|hbox|emph|ensuremath|mathrm|mathbf|mathit|mathsf|mathtt|operatorname|bm|boldsymbol|underline|boxed|cancel|overbrace|underbrace)(?![a-zA-Z])/g,
    (inner) => formatLatexToUnicode(inner),
  );

  text = replaceSingleArgCommand(text, /\\(?:overline|bar)(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0304"),
  );
  text = replaceSingleArgCommand(text, /\\(?:widehat|hat)(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0302"),
  );
  text = replaceSingleArgCommand(text, /\\(?:widetilde|tilde)(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0303"),
  );
  text = replaceSingleArgCommand(
    text,
    /\\(?:overrightarrow|overleftarrow|overleftrightarrow|vec)(?![a-zA-Z])/g,
    (inner) => applyCombiningAccent(inner, "\u20D7"),
  );
  text = replaceSingleArgCommand(text, /\\(?:wideparen|overarc)(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0311"),
  );
  text = replaceSingleArgCommand(text, /\\dot(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0307"),
  );
  text = replaceSingleArgCommand(text, /\\ddot(?![a-zA-Z])/g, (inner) =>
    applyCombiningAccent(inner, "\u0308"),
  );
  text = replaceSingleArgCommand(text, /\\xrightarrow(?![a-zA-Z])/g, (inner) =>
    ` →(${formatLatexToUnicode(inner)}) `,
  );
  text = replaceSingleArgCommand(text, /\\xleftarrow(?![a-zA-Z])/g, (inner) =>
    ` ←(${formatLatexToUnicode(inner)}) `,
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
