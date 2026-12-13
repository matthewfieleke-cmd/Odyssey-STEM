import type { Lesson, LessonStep, QuizOption, WorkedExample } from '../../types/curriculum';
import { MATH_SCHOLARLY_ENRICHMENT } from './mathEnrichment';
import { CS_SCHOLARLY_ENRICHMENT } from './csEnrichment';
import { CE_SCHOLARLY_ENRICHMENT } from './ceEnrichment';
import { EE_SCHOLARLY_ENRICHMENT } from './eeEnrichment';
import { PHYSICS_SCHOLARLY_ENRICHMENT } from './physicsEnrichment';
import { CHEMISTRY_SCHOLARLY_ENRICHMENT } from './chemistryEnrichment';
import type { ScholarlyEntry, ScholarlyRegistry } from './types';

export const ALL_SCHOLARLY_ENRICHMENTS: ScholarlyRegistry = {
  ...MATH_SCHOLARLY_ENRICHMENT,
  ...CS_SCHOLARLY_ENRICHMENT,
  ...CE_SCHOLARLY_ENRICHMENT,
  ...EE_SCHOLARLY_ENRICHMENT,
  ...PHYSICS_SCHOLARLY_ENRICHMENT,
  ...CHEMISTRY_SCHOLARLY_ENRICHMENT,
};

const SUPER_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '−': '⁻',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  k: 'ᵏ',
  i: 'ⁱ',
  x: 'ˣ',
  N: 'ᴺ',
  K: 'ᴷ',
  A: 'ᴬ',
  W: 'ᵂ',
};

function toSuperscriptIfClean(exp: string): string | null {
  let out = '';
  for (const ch of exp) {
    const mapped = SUPER_DIGITS[ch];
    if (!mapped) return null;
    out += mapped;
  }
  return out;
}

/**
 * Normalizes bare ASCII mathematical notation (`2^N`, `10^(k−1)`, `e^(−t/τ)`, `->`)
 * outside backtick inline code spans so every lesson reads with publication-grade typography.
 */
export function normalizeMathTypography(text: string): string {
  if (!text) return text;
  // Preserve fenced code blocks ```...``` and inline code spans `...` untouched
  const parts = text.split(/(```[\s\S]*?```|`[^`]+`)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // inside fenced or inline code
      let s = part;
      // Normalize ASCII arrows ` -> ` to ` → `
      s = s.replace(/\s->\s/g, ' → ');
      // Normalize e^(...) to clean exp(...)
      s = s.replace(/\be\^\(([^)]+)\)/g, 'exp($1)');
      // Normalize 2^AddressBits -> 2ᴬ
      s = s.replace(/2\^AddressBits/g, '2ᴬ');
      // Normalize parenthesized simple exponents like 10^(k−1), 2^(N−1)
      s = s.replace(/([A-Za-z0-9])\^\(([^)]+)\)/g, (full, base: string, inner: string) => {
        const sup = toSuperscriptIfClean(inner);
        return sup ? `${base}${sup}` : full;
      });
      // Normalize single/multi-char exponents like 2^N, 10^k, 2^K, 2^A, 10^-6
      s = s.replace(/([A-Za-z0-9])\^([−\-+]?[A-Za-z0-9]+)/g, (full, base: string, exp: string) => {
        const sup = toSuperscriptIfClean(exp);
        return sup ? `${base}${sup}` : full;
      });
      return s;
    })
    .join('');
}

const FLAGSHIP_EXPLORER_CENTRAL_QUESTIONS: Record<string, string> = {
  'math-derivative':
    'How can a moving object have an exact speed at a single frozen instant when speed requires distance divided by time?',
  'cs-binary-search':
    'How can an algorithm locate one target inside a billion sorted entries in at most thirty comparisons?',
  'ce-half-adder':
    'How do two simple electrical switches add binary numbers without ever knowing what arithmetic is?',
  'ee-ohms-law':
    'Why does changing a single resistor reshape both the current flowing through a loop and the voltage dropped across every part?',
  'physics-orbit':
    'Why does a satellite stay in orbit around Earth without ever running out of fuel or falling straight into the ground?',
  'chem-bonding':
    'Why do two atoms sometimes share electrons smoothly and other times strip them away to build rigid salt crystals?',
  'bio-code-of-life':
    'How does a four-letter chemical ribbon inside every cell specify the thousands of three-dimensional proteins that keep you alive?',
  'bighistory-stars':
    'Where did the carbon in your cells, the oxygen in your lungs, and the iron in your blood come from if the early universe held almost only hydrogen and helium?',
  'exp-math-paper-fold':
    'Why does simply doubling thickness forty-two times reach all the way to the Moon when forty-two steps of addition barely cross a room?',
  'exp-cs-caesar-cipher':
    'How does shifting every letter by a fixed key scramble a message—and why can frequency patterns still break it open?',
  'exp-ce-vault-lock':
    'How can simple yes-or-no logic gates combine to enforce strict rules like requiring two keys at once?',
  'exp-ee-led-circuit':
    'Why does a tiny LED burn out instantly on a bare battery unless a resistor limits the current through the loop?',
  'exp-physics-mars-lander':
    'How do rocket engines balance upward thrust against Martian gravity so a lander touches down gently instead of crashing?',
  'exp-chem-ice-floats':
    'Why does solid water float on liquid water when almost every other substance sinks as a solid—and how does that keep aquatic life alive through winter?',
  'exp-bio-ice-age-creature':
    'How can tiny inherited differences between individuals transform an entire population over generations when a climate shifts?',
  'exp-bighistory-cosmic-calendar':
    'If the entire 13.8-billion-year history of the universe were compressed into one calendar year, when would Earth, dinosaurs, and humans appear?',
};

function stripWorkedExamplePrefix(title: string): string {
  return title.replace(/^Worked\s+Example\s*[:·—–-]\s*/i, '').trim();
}

function normalizeWorkedExample(we: WorkedExample): WorkedExample {
  return {
    title: normalizeMathTypography(stripWorkedExamplePrefix(we.title)),
    problem: normalizeMathTypography(we.problem),
    steps: we.steps.map((st) => ({
      expression: normalizeMathTypography(st.expression),
      explanation: normalizeMathTypography(st.explanation),
    })),
    takeaway: normalizeMathTypography(we.takeaway),
  };
}

function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Deterministically permutes quiz options using `lessonId::stepId` so that `isCorrect`
 * is balanced evenly across A/B/C/D across all subjects rather than defaulting to Option A.
 * Preserves original order if any option references positional wording ("All of the above", "Both A and B").
 */
export function balanceQuizOptions(options: QuizOption[], seedKey: string): QuizOption[] {
  if (options.length <= 1) return options;
  const hasPositionalRef = options.some((opt) =>
    /\b(?:all of the above|none of the above|both [a-d] and [a-d]|options? [a-d])\b/i.test(
      `${opt.label} ${opt.feedback}`
    )
  );
  if (hasPositionalRef) return options;

  const copy = [...options];
  let state = hashSeed(seedKey) || 1;
  const nextUint = () => {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };

  for (let i = copy.length - 1; i > 0; i--) {
    const j = nextUint() % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function normalizeStepText(step: LessonStep, lessonId = ''): LessonStep {
  return {
    ...step,
    title: normalizeMathTypography(step.title),
    prompt: normalizeMathTypography(step.prompt),
    groundZero: step.groundZero
      ? {
          ...step.groundZero,
          realWorldAnchor: normalizeMathTypography(step.groundZero.realWorldAnchor),
          basicPrinciple: normalizeMathTypography(step.groundZero.basicPrinciple),
          diagramCaption: normalizeMathTypography(step.groundZero.diagramCaption),
        }
      : undefined,
    insightCallout: step.insightCallout ? normalizeMathTypography(step.insightCallout) : undefined,
    formulaReveal: step.formulaReveal
      ? {
          equation: normalizeMathTypography(step.formulaReveal.equation),
          caption: normalizeMathTypography(step.formulaReveal.caption),
        }
      : undefined,
    workedExample: step.workedExample ? normalizeWorkedExample(step.workedExample) : undefined,
    quiz: step.quiz
      ? {
          ...step.quiz,
          prompt: normalizeMathTypography(step.quiz.prompt),
          options: balanceQuizOptions(
            step.quiz.options.map((opt) => ({
              ...opt,
              label: normalizeMathTypography(opt.label),
              sublabel: opt.sublabel ? normalizeMathTypography(opt.sublabel) : undefined,
              feedback: normalizeMathTypography(opt.feedback),
            })),
            `${lessonId}::${step.id}`
          ),
        }
      : undefined,
    mathInput: step.mathInput
      ? {
          ...step.mathInput,
          prompt: normalizeMathTypography(step.mathInput.prompt),
          hint: normalizeMathTypography(step.mathInput.hint),
          successFeedback: normalizeMathTypography(step.mathInput.successFeedback),
          fallbackFeedback: normalizeMathTypography(step.mathInput.fallbackFeedback),
        }
      : undefined,
    professorNote: step.professorNote
      ? {
          ...step.professorNote,
          title: normalizeMathTypography(step.professorNote.title),
          formula: step.professorNote.formula
            ? normalizeMathTypography(step.professorNote.formula)
            : undefined,
          body: normalizeMathTypography(step.professorNote.body),
          dimensionalOrEngineeringNote: step.professorNote.dimensionalOrEngineeringNote
            ? normalizeMathTypography(step.professorNote.dimensionalOrEngineeringNote)
            : undefined,
        }
      : undefined,
  };
}

function pickPrimaryTheoryStepIndex(steps: LessonStep[]): number {
  const idxWhy = steps.findIndex(
    (s) => s.phase === 'Why It Works' || s.phase === 'Formalize & Connect' || s.phase === 'The "Aha!" Reveal'
  );
  if (idxWhy !== -1) return idxWhy;
  const idxProf = steps.findIndex((s) => Boolean(s.professorNote));
  if (idxProf !== -1) return idxProf;
  return Math.max(0, steps.length - 2);
}

function applyEntryToLesson(lesson: Lesson, entry: ScholarlyEntry): Lesson {
  const targetIdx = pickPrimaryTheoryStepIndex(lesson.steps);
  const steps = lesson.steps.map((rawStep, idx) => {
    if (idx !== targetIdx) return normalizeStepText(rawStep, lesson.id);

    const existingFormula = rawStep.formulaReveal ?? entry.formulaReveal;
    const existingWorkedExample =
      rawStep.workedExample && rawStep.workedExample.steps.length >= 2
        ? rawStep.workedExample
        : entry.workedExample ?? rawStep.workedExample;
    const prevNote = rawStep.professorNote;

    // Preserve concise domain context from the original note when distinct, then layer PhD seminar depth.
    const prevBody = prevNote?.body?.trim() ?? '';
    const mergedBody =
      prevBody && !entry.seminarInsight.includes(prevBody.slice(0, 40)) && prevBody.length < 220
        ? `${entry.seminarInsight} ${prevBody}`
        : entry.seminarInsight;

    // Guarantee professorNote.formula never duplicates formulaReveal.equation
    const formalFormula =
      entry.formalEquation.trim() !== existingFormula?.equation?.trim()
        ? entry.formalEquation
        : undefined;

    const mergedValidity =
      prevNote?.dimensionalOrEngineeringNote &&
      prevNote.dimensionalOrEngineeringNote.trim().length > 25 &&
      !entry.validityNote.includes(prevNote.dimensionalOrEngineeringNote.slice(0, 30))
        ? `${entry.validityNote} ${prevNote.dimensionalOrEngineeringNote}`
        : entry.validityNote;

    return normalizeStepText(
      {
        ...rawStep,
        formulaReveal: existingFormula,
        workedExample: existingWorkedExample,
        professorNote: {
          title: entry.seminarTitle,
          formula: formalFormula,
          body: mergedBody,
          dimensionalOrEngineeringNote: mergedValidity,
        },
      },
      lesson.id
    );
  });

  return {
    ...lesson,
    title: normalizeMathTypography(lesson.title),
    subtitle: normalizeMathTypography(lesson.subtitle),
    steps,
  };
}

function normalizeLessonMetadata(lesson: Lesson): Lesson {
  return {
    ...lesson,
    title: normalizeMathTypography(lesson.title),
    subtitle: normalizeMathTypography(lesson.subtitle),
    centralQuestion: normalizeMathTypography(
      lesson.centralQuestion ?? FLAGSHIP_EXPLORER_CENTRAL_QUESTIONS[lesson.id] ?? ''
    ) || undefined,
    observableOutcome: lesson.observableOutcome
      ? normalizeMathTypography(lesson.observableOutcome)
      : undefined,
    interactionSummary: lesson.interactionSummary
      ? normalizeMathTypography(lesson.interactionSummary)
      : undefined,
    learningObjectives: lesson.learningObjectives.map(normalizeMathTypography),
    connections: lesson.connections.map((c) => ({
      ...c,
      targetConcept: normalizeMathTypography(c.targetConcept),
      bridgeTitle: normalizeMathTypography(c.bridgeTitle),
      explanation: normalizeMathTypography(c.explanation),
    })),
  };
}

/**
 * Enriches all Odyssey lessons with bespoke PhD-level formalizations, validity regimes,
 * missing worked examples / formula reveals, and clean mathematical typography.
 */
export function applyScholarlyEnrichment(lessons: Lesson[]): Lesson[] {
  return lessons.map((lesson) => {
    const entry = ALL_SCHOLARLY_ENRICHMENTS[lesson.id];
    const enriched = entry
      ? applyEntryToLesson(lesson, entry)
      : {
          ...lesson,
          steps: lesson.steps.map((s) => normalizeStepText(s, lesson.id)),
        };
    return normalizeLessonMetadata(enriched);
  });
}
