import type { SubjectId } from '../types/curriculum';
import { parseNumericValue } from './mathEquivalence';

/**
 * Pure model for Odyssey's built-in on-screen calculator & unit keypad.
 *
 * - Provides a full 5×4 arithmetic calculator grid (`0–9`, `.`, `/`, `×`, `−`, `+`, `%`, `=`, `⌫`, `C`)
 *   so learners can work out multi-step arithmetic directly before submitting.
 * - Evaluates expressions live when the learner taps `=`, returning a clean formatted result
 *   and a subtle calculation trace.
 * - Generates 4 selectable unit buttons (1 required unit + 3 plausible domain distractors)
 *   for any unit-bearing question so units are never pre-populated as a free giveaway.
 */

export interface MathKeypadLayout {
  /** Optional lesson-specific symbolic tokens shown in a compact strip above the numpad. */
  extraSymbols: string[];
}

const CORE_GRID_KEYS = new Set([
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '/',
  '÷',
  '*',
  '×',
  '-',
  '−',
  '+',
  '.',
  '%',
  '=',
]);

const MULTI_CHAR_TOKENS = ['sqrt(', '10^', 'pi'] as const;

/**
 * Computes the deduplicated extra-symbol strip for a given `mathInput.keypad` specification.
 */
export function buildMathKeypadLayout(customKeypad?: readonly string[]): MathKeypadLayout {
  if (!customKeypad || customKeypad.length === 0) {
    return { extraSymbols: [] };
  }

  const seen = new Set<string>();
  const extraSymbols: string[] = [];
  for (const raw of customKeypad) {
    const token = raw.trim();
    if (!token || seen.has(token) || CORE_GRID_KEYS.has(token)) continue;
    seen.add(token);
    extraSymbols.push(token);
  }

  return { extraSymbols };
}

export type KeypadAction =
  | { type: 'insert'; token: string }
  | { type: 'backspace' }
  | { type: 'clear' }
  | { type: 'evaluate' }
  | { type: 'select-unit'; unit: string };

/**
 * Formats a finite calculation result without IEEE-754 floating-point noise
 * (e.g. 200 * 0.393 => "78.6", 0.1 + 0.2 => "0.3", -0 => "0").
 */
export function formatCalculatedNumber(value: number): string {
  if (!Number.isFinite(value)) return '';
  const cleaned = Math.abs(value) < 1e-12 ? 0 : value;
  if (Number.isInteger(cleaned) && Math.abs(cleaned) < 1e12) {
    return String(cleaned);
  }
  const rounded = Number(cleaned.toPrecision(10));
  if (Math.abs(rounded) >= 1e10 || (Math.abs(rounded) > 0 && Math.abs(rounded) < 1e-5)) {
    return rounded.toExponential(4).replace(/\.?0+e/, 'e');
  }
  return String(rounded);
}

export interface CalculatorEvalResult {
  didEvaluate: boolean;
  evaluated: string;
  trace: string | null;
}

/**
 * Evaluates a scratch arithmetic expression when the learner taps `=`.
 * Leaves algebraic expressions (containing variables like `x`) or incomplete
 * expressions (like `200×`) untouched so nothing breaks unexpectedly.
 */
export function evaluateCalculatorExpression(raw: string): CalculatorEvalResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { didEvaluate: false, evaluated: raw, trace: null };
  }

  // Only evaluate if there is an arithmetic operator, function, constant, or percent to compute
  const hasCalculableOp = /[+\-−*×/÷^%√]|pi|π/i.test(trimmed.slice(1)) || /√|pi|π/i.test(trimmed);
  if (!hasCalculableOp) {
    return { didEvaluate: false, evaluated: raw, trace: null };
  }

  const numeric = parseNumericValue(trimmed);
  if (numeric === null || !Number.isFinite(numeric)) {
    return { didEvaluate: false, evaluated: raw, trace: null };
  }

  const formatted = formatCalculatedNumber(numeric);
  if (!formatted) {
    return { didEvaluate: false, evaluated: raw, trace: null };
  }

  const prettyTrace = trimmed
    .replace(/\*/g, '×')
    .replace(/\s*([+−\-×/÷])\s*/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    didEvaluate: true,
    evaluated: formatted,
    trace: `${prettyTrace} =`,
  };
}

const BINARY_OP_CHARS = new Set(['+', '×', '*', '÷', '/']);

/**
 * Returns a live formatted preview string while typing an expression (before tapping `=`),
 * or `null` when the input is already a plain number, algebraic, or incomplete.
 */
export function previewCalculatorResult(raw: string): string | null {
  const res = evaluateCalculatorExpression(raw);
  return res.didEvaluate ? res.evaluated : null;
}

/**
 * Applies a keypad action to the current answer string with real-calculator ergonomics:
 * - Smart operator replacement: tapping `+`, `×`, or `÷` right after another binary operator
 *   replaces it cleanly instead of producing broken strings like `12×+`.
 * - Single-decimal guard: prevents accidental double decimals inside the same number (`3.1.4`).
 * - Backspace deletes known multi-character math tokens (`sqrt(`, `10^`, `pi`) atomically.
 */
export function applyKeypadAction(currentValue: string, action: KeypadAction): string {
  if (action.type === 'clear') {
    return '';
  }

  if (action.type === 'insert') {
    const token = action.token;
    const lastChar = currentValue.slice(-1);

    // Prevent leading binary operator (+, ×, ÷) on an empty field
    if (currentValue.length === 0 && BINARY_OP_CHARS.has(token)) {
      return '';
    }

    // Replace trailing binary operator if user taps another binary operator (except unary minus)
    if (BINARY_OP_CHARS.has(token) && BINARY_OP_CHARS.has(lastChar)) {
      return `${currentValue.slice(0, -1)}${token}`;
    }

    // Replace trailing minus with binary operator if preceded by a digit or ')'
    if (
      BINARY_OP_CHARS.has(token) &&
      (lastChar === '-' || lastChar === '−') &&
      currentValue.length >= 2 &&
      /[0-9)%]$/.test(currentValue.slice(0, -1))
    ) {
      return `${currentValue.slice(0, -1)}${token}`;
    }

    // Prevent two decimal points inside the same numeric segment
    if (token === '.') {
      const currentNumberSegment = currentValue.split(/[+\-−*×/÷()%^]/).pop() ?? '';
      if (currentNumberSegment.includes('.')) {
        return currentValue;
      }
      if (currentNumberSegment.length === 0) {
        return `${currentValue}0.`;
      }
    }

    return `${currentValue}${token}`;
  }

  if (action.type === 'evaluate') {
    const res = evaluateCalculatorExpression(currentValue);
    return res.didEvaluate ? res.evaluated : currentValue;
  }

  if (action.type === 'select-unit') {
    return currentValue;
  }

  // Backspace
  if (currentValue.length === 0) {
    return '';
  }
  for (const multi of MULTI_CHAR_TOKENS) {
    if (currentValue.endsWith(multi)) {
      return currentValue.slice(0, -multi.length);
    }
  }
  return currentValue.slice(0, -1);
}

/**
 * Domain-authentic distractor unit table covering every unitSuffix used across the curriculum.
 * Each entry lists 3 plausible, clearly distinct distractor units from the same discipline.
 */
const UNIT_DISTRACTORS: Record<string, readonly [string, string, string]> = {
  // Electrical & Circuits
  V: ['mA', 'Ω', 'W'],
  mV: ['V', 'mA', 'Ω'],
  A: ['V', 'Ω', 'W'],
  mA: ['V', 'Ω', 'mW'],
  Ω: ['V', 'mA', 'W'],
  kΩ: ['Ω', 'V', 'mA'],
  W: ['V', 'J', 'Ω'],
  mW: ['mA', 'V', 'mJ'],
  kW: ['kJ', 'V', 'W'],
  Hz: ['s', 'ms', 'dB'],
  kHz: ['Hz', 'ms', 'MHz'],
  MHz: ['kHz', 'GHz', 'ns'],
  GHz: ['MHz', 'ns', 'ps'],
  C: ['A', 'V', 'J'],
  µC: ['mA', 'V', 'mJ'],
  dB: ['Hz', 'W', 'V'],
  'mS/cm': ['Ω', 'V', 'mA'],

  // Mechanics, Motion, Forces, Energy & Waves
  m: ['s', 'm/s', 'm²'],
  km: ['m', 'km/s', 'km²'],
  mm: ['cm', 'm', 'µm'],
  nm: ['mm', 'm', 'Hz'],
  in: ['ft', 'cm', 'm'],
  'm²': ['m', 'm³', 'km²'],
  'km²': ['km', 'm²', 'm³'],
  'm³': ['m²', 'm', 'L'],
  'cm³': ['g', 'g/cm³', 'm'],
  'sq units': ['units', 'cubic units', 'm'],
  'm/s': ['m/s²', 'm', 's'],
  'km/s': ['km', 'm/s', 's'],
  '×10³ km/s': ['km', 'm/s', 'nm'],
  'm/s²': ['m/s', 'N', 's'],
  N: ['J', 'kg', 'm/s²'],
  'N·s': ['N', 'J', 'm/s'],
  J: ['W', 'N', 'kJ'],
  mJ: ['mW', 'J', 'V'],
  kJ: ['J', 'W', 'kPa'],
  MJ: ['kJ', 'kW', 'N'],
  kPa: ['N', 'm²', 'kJ'],
  λ: ['Hz', 'm/s', 's'],

  // Time
  s: ['m', 'm/s', 'ms'],
  seconds: ['minutes', 'hours', 'ms'],
  ms: ['s', 'µs', 'Hz'],
  ns: ['ps', 'ms', 'MHz'],
  ps: ['ns', 'GHz', 'cycles'],
  h: ['s', 'min', 'W'],
  hours: ['minutes', 'seconds', 'days'],
  nights: ['days', 'hours', 'weeks'],

  // Mass, Volume & Chemistry
  g: ['kg', 'mL', 'mol'],
  kg: ['g', 'N', 'L'],
  mg: ['g', 'mL', 'mg/L'],
  'g/cm³': ['g', 'cm³', 'kg'],
  'g/m²': ['g', 'm²', 'kJ'],
  'g CO₂': ['mol', 'mL', 'kJ'],
  L: ['mL', 'g', 'mol'],
  mL: ['L', 'g', 'mol/L'],
  ML: ['L', 'm³', 'kg'],
  'mg/L': ['mg', 'L', 'g'],
  'mL/min': ['mL', 'min', 'L'],
  '°C': ['K', 'kJ', 'g'],
  '°': ['rad', 'm', '%'],
  deg: ['rad', 'm', '%'],
  mol: ['g', 'L', 'mol/L'],
  'mol/L': ['mol', 'g', 'mL'],
  'mol ions': ['mol', 'g', 'L'],
  'mol H₂O': ['g', 'L', 'kJ'],
  'mol NH₃': ['g', 'L', 'mol/L'],
  'kJ/mol': ['kJ', 'mol', '°C'],
  'M/s': ['mol/L', 's', 'mol'],
  u: ['g', 'mol', 'e⁻'],
  atoms: ['mol', 'g', 'bonds'],
  'O atoms': ['mol', 'g', 'O₂ molecules'],
  'O₂ molecules': ['O atoms', 'mol', 'g'],
  electrons: ['protons', 'mol', 'V'],
  'valence e⁻': ['protons', 'bonds', 'u'],
  'e⁻': ['mol', 'V', 'g'],
  neutrons: ['protons', 'electrons', 'u'],
  bonds: ['atoms', 'e⁻', 'mol'],
  'Cl⁻ ions': ['mol', 'g', 'atoms'],
  'Cu²⁺ ions': ['mol', 'g', 'e⁻'],
  'charge units': ['e⁻', 'V', 'u'],
  'charge²': ['charge units', 'V', 'nm'],
  'Pauling units': ['kJ/mol', 'e⁻', 'u'],

  // Ratios, Multipliers, Percent & Money
  '%': ['g', '×', 'ratio'],
  '×': ['%', 'm', 's'],
  '× smaller': ['%', 'nm', '× faster'],
  '× faster': ['%', 's', '× smaller'],
  $: ['%', '¢', '$k'],
  $k: ['$', '%', 'units'],
  cents: ['$', '%', 'seconds'],

  // Computing & Digital Hardware
  bits: ['bytes', 'cycles', 'Hz'],
  bytes: ['bits', 'cycles', 'MHz'],
  'bytes/s': ['bytes', 'bits', 'kHz'],
  transistors: ['gates', 'bits', 'cycles'],
  gates: ['transistors', 'bits', 'rows'],
  'flip-flops': ['gates', 'bits', 'cycles'],
  instructions: ['cycles', 'bytes', 'bits'],
  cycles: ['ns', 'instructions', 'GHz'],
  CPI: ['cycles', 'GHz', 'ns'],
  rows: ['bits', 'gates', 'bytes'],
  variable: ['bits', 'rows', 'gates'],
  wordlines: ['bits', 'bytes', 'cycles'],
  states: ['bits', 'cycles', 'gates'],
  traces: ['bits', 'ns', 'Ω'],
  accesses: ['cycles', 'bytes', 'sets'],
  sets: ['bytes', 'bits', 'cycles'],
  probes: ['V', 'Ω', 'ms'],

  // Biology & Ecology Counts / Rates
  'µm⁻¹': ['µm', 'µm²', '×'],
  '1/unit': ['units', '×', '%'],
  units: ['%', 'm', 'g'],
  contractions: ['s', 'mL', '%'],
  codons: ['bases', 'genes', 'chromosomes'],
  combinations: ['chromosomes', 'genes', '%'],
  genes: ['chromosomes', 'codons', 'cells'],
  chromosomes: ['genes', 'cells', 'codons'],
  plants: ['species', 'cells', '%'],
  cells: ['genes', 'µm', '×'],
  bacteria: ['mL', 'hours', '%'],
  zones: ['m', '%', 'species'],
  digits: ['bones', 'cm', '%'],
  pts: ['%', 'genes', 'species'],
  'kJ/min': ['kJ', 'min', 'g'],
  species: ['plants', 'm²', '%'],
  'fronds/day': ['fronds', 'days', '%'],
  claims: ['trials', '%', 'units'],

  // Big History, Cosmology, Geology & Earth Systems
  AU: ['yr', 'km', 'km/s'],
  yr: ['thousand yr', 'million yr', 'km'],
  'thousand yr': ['yr', 'million yr', 'billion yr'],
  'million yr': ['thousand yr', 'billion yr', 'yr'],
  'billion yr': ['million yr', 'thousand yr', 'yr'],
  kyr: ['yr', 'Myr', 'km'],
  Myr: ['kyr', 'Gyr', 'km'],
  Gyr: ['Myr', 'ly', 'K'],
  ly: ['Gyr', 'km', 'nm'],
  K: ['°C', 'nm', 'Gyr'],
  'M☉': ['kg', 'Gyr', '%'],
  'km/Myr': ['km', 'Myr', 'cm'],
  ppm: ['%', '°C', 'Gt'],
  Gt: ['Mt', 'kg', 'ppm'],
  Mt: ['Gt', 'kg', '%'],
  days: ['hours', 'yr', 'km'],
  generations: ['yr', 'kyr', '%'],
  people: ['km²', 'yr', '%'],
  tools: ['kg', 'g', '%'],
  oz: ['g', 'kg', '%'],
  billion: ['million', 'yr', '%'],
};

const SUBJECT_FALLBACK_UNITS: Record<SubjectId, readonly string[]> = {
  math: ['m', 's', '%', 'units'],
  cs: ['bits', 'bytes', 'ms', '%'],
  ce: ['bits', 'bytes', 'ns', 'V'],
  ee: ['V', 'mA', 'Ω', 'W'],
  physics: ['m', 's', 'm/s', 'N'],
  chemistry: ['g', 'mL', 'mol', 'kJ'],
  biology: ['mL', 'g', '×', '%'],
  bighistory: ['yr', 'km', '°C', '%'],
};

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Returns 4 deterministically shuffled unit choices (1 required unit + 3 plausible distractors)
 * for any question with a `unitSuffix`, or an empty array for dimensionless questions.
 */
export function buildUnitOptions(
  unitSuffix?: string,
  subjectId?: SubjectId,
  seedKey = ''
): string[] {
  const target = unitSuffix?.trim();
  if (!target) return [];

  const distractors: string[] = [];
  const mapped = UNIT_DISTRACTORS[target];
  if (mapped) {
    for (const d of mapped) {
      if (d !== target && !distractors.includes(d)) {
        distractors.push(d);
      }
    }
  }

  const fallbackPool = subjectId
    ? SUBJECT_FALLBACK_UNITS[subjectId]
    : ['m', 's', 'g', '%'];
  for (const cand of fallbackPool) {
    if (distractors.length >= 3) break;
    if (cand !== target && !distractors.includes(cand)) {
      distractors.push(cand);
    }
  }

  // Secondary global fallback just in case
  for (const cand of ['g', 'm', 's', 'V', '%']) {
    if (distractors.length >= 3) break;
    if (cand !== target && !distractors.includes(cand)) {
      distractors.push(cand);
    }
  }

  const options = [target, ...distractors.slice(0, 3)];

  // Deterministic Fisher-Yates shuffle based on seedKey + target so the correct unit
  // appears evenly across all 4 slots without shifting on re-renders.
  let state = stableHash(`${seedKey}|${target}`);
  for (let i = options.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = options[i];
    options[i] = options[j];
    options[j] = tmp;
  }

  return options;
}
