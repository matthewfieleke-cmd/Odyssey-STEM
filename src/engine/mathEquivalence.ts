import type { MathInputQuestion } from '../types/curriculum';

/**
 * Pure, safe recursive-descent mathematical expression evaluator & equivalence checker.
 * Accepts integers, decimals, fractions (3/4), mixed numbers (1 1/2), percentages (75%),
 * scientific notation (4.5e9, 4.5*10^9, 4.5×10^9), ratios (3:2), and linear/polynomial
 * expressions in one variable (x, n, t, etc.) without ever using eval() or Function().
 */

function normalizeMathString(raw: string): string {
  return raw
    .trim()
    .replace(/,/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/⁄/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\bpi\b/gi, 'π')
    .replace(/\s+/g, ' ');
}

function stripTrailingUnit(raw: string): string {
  // Strip common trailing units like m, km, cm, mm, s, hr, hrs, %, degrees, °, $, USD
  const trimmed = raw.trim().replace(/^\$\s*/, '');
  // Keep % because it scales by 1/100
  if (trimmed.endsWith('%')) return trimmed;
  return trimmed
    .replace(
      /\s*(?:meters?|metres?|km|cm|mm|m|miles?|mi|ft|in|seconds?|sec|minutes?|min|hours?|hrs?|h|kg|g|liters?|litres?|l|sq\s*m|m\^2|cm\^2|m\^3|cm\^3|degrees?|deg|°|units?|items?|parts?)\.?$/i,
      ''
    )
    .trim();
}

interface Token {
  type: 'num' | 'var' | 'op' | 'lparen' | 'rparen' | 'func';
  value: string;
}

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/\s+/g, '');
  if (!s.length) return null;

  while (i < s.length) {
    const ch = s[i];

    // Number (including decimal & scientific e notation)
    if (/[0-9.]/.test(ch)) {
      let start = i;
      let dotCount = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') dotCount++;
        i++;
      }
      if (dotCount > 1) return null;
      if (i < s.length && (s[i] === 'e' || s[i] === 'E')) {
        const expStart = i;
        i++;
        if (i < s.length && (s[i] === '+' || s[i] === '-')) i++;
        let digits = 0;
        while (i < s.length && /[0-9]/.test(s[i])) {
          digits++;
          i++;
        }
        if (digits === 0) {
          i = expStart;
        }
      }
      tokens.push({ type: 'num', value: s.slice(start, i) });
      continue;
    }

    // Percent suffix
    if (ch === '%') {
      tokens.push({ type: 'op', value: '%' });
      i++;
      continue;
    }

    // Transcendental & root functions
    if (ch === '√') {
      tokens.push({ type: 'func', value: 'sqrt' });
      i++;
      continue;
    }
    const lowerRest = s.slice(i).toLowerCase();
    const matchedFunc = ['sqrt', 'abs', 'sin', 'cos', 'tan', 'exp', 'log', 'ln'].find((fn) =>
      lowerRest.startsWith(fn) && !/[a-z]/i.test(lowerRest[fn.length] ?? '')
        ? true
        : lowerRest.startsWith(fn) && lowerRest[fn.length] === '('
    );
    if (matchedFunc) {
      tokens.push({ type: 'func', value: matchedFunc });
      i += matchedFunc.length;
      continue;
    }

    // Pi and Euler's constant e
    if (ch === 'π') {
      tokens.push({ type: 'num', value: String(Math.PI) });
      i++;
      continue;
    }
    if ((ch === 'e' || ch === 'E') && !/[a-zA-Z]/.test(s[i + 1] ?? '')) {
      tokens.push({ type: 'num', value: String(Math.E) });
      i++;
      continue;
    }

    // Single-letter variable (x, y, n, t, a, b, c, r, w, k, u, v)
    if (/[a-zA-Z]/.test(ch)) {
      tokens.push({ type: 'var', value: ch.toLowerCase() });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }
    if (['+', '-', '*', '/', '^'].includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    return null;
  }

  // Insert implicit multiplication: 2x -> 2*x, 2(x+1) -> 2*(x+1), (x+1)(x+2) -> (x+1)*(x+2), 2π -> 2*π
  const out: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    const prev = out[out.length - 1];
    if (prev) {
      const prevEndsAtom =
        prev.type === 'num' ||
        prev.type === 'var' ||
        prev.type === 'rparen' ||
        (prev.type === 'op' && prev.value === '%');
      const curStartsAtom =
        cur.type === 'var' ||
        cur.type === 'lparen' ||
        cur.type === 'func' ||
        (cur.type === 'num' && (prev.type === 'rparen' || prev.type === 'num' || prev.type === 'var'));
      if (prevEndsAtom && curStartsAtom) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(cur);
  }

  return out;
}

function evaluateTokens(tokens: Token[], varValue: number): number | null {
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }
  function consume(): Token {
    return tokens[pos++];
  }

  function parseAddSub(): number | null {
    let left = parseMulDiv();
    if (left === null) return null;
    while (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value;
      const right = parseMulDiv();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv(): number | null {
    let left = parseUnary();
    if (left === null) return null;
    while (peek()?.type === 'op' && (peek()!.value === '*' || peek()!.value === '/')) {
      const op = consume().value;
      const right = parseUnary();
      if (right === null) return null;
      if (op === '/') {
        if (Math.abs(right) < 1e-12) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary(): number | null {
    if (peek()?.type === 'op' && peek()!.value === '+') {
      consume();
      return parseUnary();
    }
    if (peek()?.type === 'op' && peek()!.value === '-') {
      consume();
      const val = parseUnary();
      return val === null ? null : -val;
    }
    return parsePower();
  }

  function parsePower(): number | null {
    const base = parsePostfix();
    if (base === null) return null;
    if (peek()?.type === 'op' && peek()!.value === '^') {
      consume();
      const exp = parseUnary();
      if (exp === null) return null;
      return Math.pow(base, exp);
    }
    return base;
  }

  function parsePostfix(): number | null {
    let val = parsePrimary();
    if (val === null) return null;
    while (peek()?.type === 'op' && peek()!.value === '%') {
      consume();
      val = val / 100;
    }
    return val;
  }

  function parsePrimary(): number | null {
    const tok = peek();
    if (!tok) return null;

    if (tok.type === 'num') {
      consume();
      const n = Number(tok.value);
      return Number.isFinite(n) ? n : null;
    }

    if (tok.type === 'var') {
      consume();
      return varValue;
    }

    if (tok.type === 'func') {
      const fn = consume().value;
      let arg: number | null;
      if (peek()?.type === 'lparen') {
        consume();
        arg = parseAddSub();
        if (peek()?.type !== 'rparen') return null;
        consume();
      } else {
        arg = parseUnary();
      }
      if (arg === null) return null;
      if (fn === 'sqrt') return arg < 0 ? null : Math.sqrt(arg);
      if (fn === 'abs') return Math.abs(arg);
      if (fn === 'ln') return arg <= 0 ? null : Math.log(arg);
      if (fn === 'log') return arg <= 0 ? null : Math.log10(arg);
      if (fn === 'exp') return Math.exp(arg);
      if (fn === 'sin') return Math.sin(arg);
      if (fn === 'cos') return Math.cos(arg);
      if (fn === 'tan') return Math.tan(arg);
      return null;
    }

    if (tok.type === 'lparen') {
      consume();
      const val = parseAddSub();
      if (peek()?.type !== 'rparen') return null;
      consume();
      return val;
    }

    return null;
  }

  const result = parseAddSub();
  if (result === null || pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }
  return result;
}

/** Handles mixed numbers like "1 1/2" or "-2 3/4" cleanly before tokenization */
function preprocessMixedNumbers(expr: string): string {
  return expr.replace(
    /(^|[\s(+-])(\d+)\s+(\d+)\s*\/\s*(\d+)/g,
    (_m, prefix: string, whole: string, num: string, den: string) =>
      `${prefix}(${whole}+${num}/${den})`
  );
}

/** Handles single-variable equality like "x = 4" by extracting RHS if LHS is a single variable */
function stripSimpleAssignment(expr: string): string {
  const m = expr.match(/^[a-zA-Z]\s*=\s*(.+)$/);
  return m ? m[1].trim() : expr;
}

export function parseNumericValue(raw: string): number | null {
  const cleaned = stripSimpleAssignment(stripTrailingUnit(normalizeMathString(raw)));
  if (!cleaned) return null;
  const withMixed = preprocessMixedNumbers(cleaned);
  const tokens = tokenize(withMixed);
  if (!tokens) return null;
  // Must not contain variables for pure numeric evaluation
  if (tokens.some((t) => t.type === 'var')) return null;
  return evaluateTokens(tokens, 0);
}

export function parseRatioValue(raw: string): number | null {
  const cleaned = normalizeMathString(raw).replace(/\s+to\s+/gi, ':');
  if (cleaned.includes(':')) {
    const parts = cleaned.split(':').map((p) => parseNumericValue(p));
    if (parts.length === 2 && parts[0] !== null && parts[1] !== null && Math.abs(parts[1]) > 1e-12) {
      return parts[0] / parts[1];
    }
    return null;
  }
  return parseNumericValue(cleaned);
}

export function areAlgebraicallyEquivalent(rawA: string, rawB: string, tol = 1e-4): boolean {
  const aClean = preprocessMixedNumbers(stripTrailingUnit(normalizeMathString(rawA)));
  const bClean = preprocessMixedNumbers(stripTrailingUnit(normalizeMathString(rawB)));
  const tokA = tokenize(aClean);
  const tokB = tokenize(bClean);
  if (!tokA || !tokB) return false;

  // Test across 5 non-trivial sample inputs to verify identity
  const probes = [-3.5, -1, 0.5, 2.25, 7];
  for (const x of probes) {
    const va = evaluateTokens(tokA, x);
    const vb = evaluateTokens(tokB, x);
    if (va === null || vb === null) return false;
    if (Math.abs(va - vb) > tol * Math.max(1, Math.abs(vb))) {
      return false;
    }
  }
  return true;
}

export function isEquivalentAnswer(
  userRaw: string,
  expectedRaw: string,
  mode: 'numeric' | 'algebraic' | 'ratio' = 'numeric',
  tolerance = 1e-3
): boolean {
  const normUser = normalizeMathString(userRaw).toLowerCase();
  const normExp = normalizeMathString(expectedRaw).toLowerCase();
  if (!normUser) return false;
  if (normUser === normExp) return true;

  if (mode === 'algebraic') {
    return areAlgebraicallyEquivalent(userRaw, expectedRaw, tolerance);
  }

  if (mode === 'ratio') {
    const uVal = parseRatioValue(userRaw);
    const eVal = parseRatioValue(expectedRaw);
    if (uVal === null || eVal === null) return false;
    return Math.abs(uVal - eVal) <= tolerance * Math.max(1, Math.abs(eVal));
  }

  // Numeric mode: also handles exact fractional/decimal/percent/scientific equivalence
  const uVal = parseNumericValue(userRaw);
  const eVal = parseNumericValue(expectedRaw);
  if (uVal === null || eVal === null) return false;
  return Math.abs(uVal - eVal) <= tolerance * Math.max(1, Math.abs(eVal));
}

export interface MathInputEvaluation {
  isCorrect: boolean;
  feedback: string;
  matchedMisconception?: boolean;
  unitIssue?: 'missing' | 'wrong';
}

export interface MathInputEvalOptions {
  selectedUnit?: string | null;
  requireUnit?: boolean;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeUnitToken(u: string): string {
  return u
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/μ/g, 'µ')
    .replace(/degrees?|deg/i, '°')
    .replace(/seconds?|secs?/i, 's')
    .replace(/meters?|metres?/i, 'm')
    .replace(/grams?/i, 'g')
    .replace(/liters?|litres?/i, 'l')
    .replace(/ohms?/i, 'Ω')
    .replace(/volts?/i, 'v');
}

function unitsMatch(provided: string, expected: string): boolean {
  const a = provided.trim();
  const b = expected.trim();
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.toLowerCase() === b.toLowerCase()) return true;
  if (a.replace(/μ/g, 'µ') === b.replace(/μ/g, 'µ')) return true;
  // Exact normalized match only when single-word/symbol equivalents match cleanly (avoid confusing m vs m/s or mg vs g)
  return normalizeUnitToken(a) === normalizeUnitToken(b);
}

/**
 * Extracts a typed leading `$` or trailing unit from raw keyboard input when the learner
 * typed the unit directly instead of tapping a unit button on the keypad.
 */
function extractTypedUnit(
  raw: string,
  expectedUnit?: string
): { numericPart: string; typedUnit: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { numericPart: '', typedUnit: null };

  // Leading currency symbol like "$8"
  if (trimmed.startsWith('$') && expectedUnit === '$') {
    return { numericPart: trimmed.slice(1).trim(), typedUnit: '$' };
  }

  // Exact trailing match against expectedUnit (e.g. "78.6 g", "15%", "25 m/s", "27×")
  if (expectedUnit) {
    const exp = expectedUnit.trim();
    const re = new RegExp(`^(.*?)\\s*(${escapeRegExp(exp)})$`, 'i');
    const m = trimmed.match(re);
    if (m && m[1].trim().length > 0) {
      return { numericPart: m[1].trim(), typedUnit: m[2].trim() };
    }
  }

  return { numericPart: trimmed, typedUnit: null };
}

export function evaluateMathInput(
  userRaw: string,
  question: MathInputQuestion,
  options?: MathInputEvalOptions
): MathInputEvaluation {
  const trimmed = userRaw.trim();
  if (!trimmed) {
    return {
      isCorrect: false,
      feedback: 'Enter a number, fraction, or expression first, then check your reasoning.',
    };
  }

  const mode = question.mode ?? 'numeric';
  const tol = question.tolerance ?? 1e-3;
  const expectedUnit = question.unitSuffix?.trim() || undefined;
  const requireUnit = Boolean(options?.requireUnit && expectedUnit);

  // Determine the effective unit (keypad button takes priority; fallback to typed unit)
  const { numericPart, typedUnit } = extractTypedUnit(trimmed, expectedUnit);
  const effectiveUnit =
    options?.selectedUnit?.trim() || typedUnit || null;

  // When evaluating the numeric portion for a %-unit question, avoid double-dividing by 100
  // if the learner typed "15%" and acceptedAnswers has "15"
  const candidateStrings = [trimmed];
  if (numericPart && numericPart !== trimmed) {
    candidateStrings.push(numericPart);
  }

  let numericCorrect = false;
  for (const candidate of candidateStrings) {
    for (const accepted of question.acceptedAnswers) {
      if (isEquivalentAnswer(candidate, accepted, mode, tol)) {
        numericCorrect = true;
        break;
      }
      // Special safeguard: if expectedUnit is '%' and accepted is e.g. '15' while user wrote '15%'
      if (
        expectedUnit === '%' &&
        accepted.endsWith('%') &&
        isEquivalentAnswer(candidate, accepted.slice(0, -1), mode, tol)
      ) {
        numericCorrect = true;
        break;
      }
    }
    if (numericCorrect) break;
  }

  let matchedMisconceptionFeedback: string | null = null;
  if (!numericCorrect && question.misconceptions) {
    for (const candidate of candidateStrings) {
      for (const m of question.misconceptions) {
        if (isEquivalentAnswer(candidate, m.match, mode, tol)) {
          matchedMisconceptionFeedback = m.feedback;
          break;
        }
      }
      if (matchedMisconceptionFeedback) break;
    }
  }

  // Enforce unit selection when requested by the interactive unit keypad
  if (requireUnit && expectedUnit) {
    if (!effectiveUnit) {
      if (numericCorrect) {
        return {
          isCorrect: false,
          unitIssue: 'missing',
          feedback:
            'Your number is right — now tap the matching unit on the keypad to complete your answer.',
        };
      }
      if (matchedMisconceptionFeedback) {
        return {
          isCorrect: false,
          matchedMisconception: true,
          unitIssue: 'missing',
          feedback: `${matchedMisconceptionFeedback} Also remember to select a unit on the keypad.`,
        };
      }
      return {
        isCorrect: false,
        unitIssue: 'missing',
        feedback: `${question.fallbackFeedback} Remember to tap a unit on the keypad too.`,
      };
    }

    if (!unitsMatch(effectiveUnit, expectedUnit)) {
      if (numericCorrect) {
        return {
          isCorrect: false,
          unitIssue: 'wrong',
          feedback: `Your number is right, but check the unit — "${effectiveUnit}" doesn’t measure what this question asks for.`,
        };
      }
      return {
        isCorrect: false,
        unitIssue: 'wrong',
        feedback: `Check both your calculation and your unit — "${effectiveUnit}" doesn’t match the quantity asked here.`,
      };
    }
  }

  if (numericCorrect) {
    return {
      isCorrect: true,
      feedback: question.successFeedback,
    };
  }

  if (matchedMisconceptionFeedback) {
    return {
      isCorrect: false,
      feedback: matchedMisconceptionFeedback,
      matchedMisconception: true,
    };
  }

  return {
    isCorrect: false,
    feedback: question.fallbackFeedback,
  };
}
