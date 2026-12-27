import type {
  GroundZeroDiagramId,
  HowWeKnowPanel,
  Lesson,
  SubjectId,
  SubjectMeta,
} from '../types/curriculum';
import { GLOSSARY, type GlossaryEntry, parseGlossaryTokens } from './glossaryParser';
import { normalizeMathTypography } from '../data/scholarlyEnrichment';
import {
  buildStepNarrativeGuides,
  getLessonNarrative,
  type LessonNarrativeEntry,
  type LessonStepNarrativeGuide,
} from '../data/lessonStorytelling';
import { findSubtopicForLesson } from '../data/subjectCatalog';

export interface LessonConceptPillar {
  indexLabel: string;
  heading?: string;
  description: string;
}

export interface LessonIntroductionData {
  /** Vivid, human scene/story title */
  storyTitle: string;
  /** Engaging real-world, historical, or everyday story hook */
  storyHook: string;
  /** Appropriate context: why this concept matters & how it fits into real life and curriculum */
  contextWhyItMatters: string;
  /** Crystal-clear, jargon-free explanation of the concept's ground-floor basics */
  basicsPlainLanguage: string;
  /** Supportive walkthrough bridge bringing the learner along into the interactive steps */
  howWeExploreBridge: string;
  /** Subtopic / module title situating this lesson inside its surrounding chapter */
  subtopicTitle?: string;
  /** Two substantive, clear foundational paragraphs ([storyHook, basicsPlainLanguage]) */
  paragraphs: [string, string];
  /** Three named foundational principles the learner will build and test in this lesson */
  importantConcepts: LessonConceptPillar[];
  /** Clear explanations of the key terms actually used in this lesson */
  keyTerms: GlossaryEntry[];
  /** Step-by-step coaching bridges connecting interactive labs & checks back to the story and principles */
  stepGuides: LessonStepNarrativeGuide[];
  /** Optional Ground Zero diagram when folded from a Flagship/Explorer lesson */
  groundZeroDiagram?: {
    diagramId: GroundZeroDiagramId;
    caption: string;
  };
  /** Concise prerequisite context */
  prerequisiteSummary?: string;
}

export interface LessonSummaryConcept {
  heading?: string;
  explanation: string;
}

export interface LessonCuriositySpark {
  /** Editorial kicker describing the frontier or edge case */
  kicker: string;
  /** Engaging open question or surprising thought experiment to carry forward */
  question: string;
  /** Plain-English explanation of why this frontier is fascinating */
  explorationNote: string;
  /** Concrete everyday or cross-scale lens for noticing this principle in the world */
  realWorldLens: string;
}

export interface LessonSummaryData {
  /** Crisp single-sentence anchor summarizing the core insight */
  centralResolution: string;
  /** Closes the opening story loop from the introduction */
  storyResolution: string;
  /** Two warm, readable plain-English paragraphs explaining the underlying principle in words */
  bigIdeaParagraphs: [string, string];
  /** 3–4 clean, readable underlying principles (zero robotic boilerplate labels) */
  detailedConcepts: LessonSummaryConcept[];
  /** Core relationship paired with a clear plain-English verbal explanation */
  coreFormulation?: {
    equation: string;
    caption: string;
    inPlainWords: string;
  };
  /** PhD-level formalization + explicit Assumptions & Regime of Validity */
  formalFormulation?: {
    title: string;
    formula?: string;
    body: string;
    regimeOfValidity?: string;
  };
  /** Worked example practical synthesis */
  workedTakeaway?: {
    title: string;
    takeaway: string;
  };
  /** Curated key terms reference */
  keyTerms: GlossaryEntry[];
  /** Evidence, limits & primary sources when present */
  howWeKnow?: HowWeKnowPanel;
  /** Tailored curiosity-sparking open question & real-world lens */
  curiositySpark: LessonCuriositySpark;
}

export interface LessonBriefing {
  introduction: LessonIntroductionData;
  summary: LessonSummaryData;
}

/** Clean prefixes such as "Model Lesson: " or "Unfamiliar Case: " from subtitle prose */
function stripEditorialLead(text: string): string {
  return text
    .replace(
      /^(?:Model Lesson|Course Capstone|Unfamiliar Case|Daily-Life Observation|Capstone|Lab|Workshop|Explorer Mission)\s*[:·—–-]\s*/i,
      ''
    )
    .trim();
}

/** Clean leading boilerplate prefixes from step titles or worked-example titles */
function stripStepActionPrefix(title: string): string {
  return title
    .replace(
      /^(?:Worked\s+Example|Worked\s+Synthesis|Investigate\s+First|Predict\s+First|Evidence\s*&\s*Scale|Your\s+Turn|Formalize\s*&\s*Test|Hands-On\s+Lab|Lab\s+\d+|Step\s+\d+|Answer)\s*[:·—–-]\s*/i,
      ''
    )
    .trim();
}

/** Detect step titles that are pure UI commands rather than conceptual headings */
function isCommandStepTitle(title: string): boolean {
  return /^(?:Predict\s+Before|Try\s+(?:It|First|This)|Test\s+Your|Check\s+Your|Answer$|Build\s+&\s+Discover|Explore\s+the\s+Controls|Run\s+the\s+)/i.test(
    title.trim()
  );
}

/** Detect syllabus-rubric imperative sentences ("Compute...", "Write...", "Explain using...") */
const RUBRIC_IMPERATIVE_REGEX =
  /^(?:Explain|Compute|Write|Calculate|Identify|Describe|Encode|Predict|Compare|Distinguish|Use|Trace|Interpret|Construct|Access|Confirm|Apply|Evaluate|Determine|Build|Measure|Solve|Analyze|Verify|Demonstrate|Model|Classify|Show|Sketch|Derive|State|Recognize|Select|Choose|Test|Convert|Map|Design|Diagnose|Balance|Estimate|Read|Find|List|Check|Practice|Inspect)\b/;

function isRubricImperative(text: string): boolean {
  return RUBRIC_IMPERATIVE_REGEX.test(text.trim());
}

/** Convert an imperative syllabus outcome into natural reader-centered prose when needed */
function humanizeOutcomeForReader(outcome: string): string {
  const clean = outcome.trim().replace(/[.!?]+$/, '');
  if (!clean) return '';
  if (!isRubricImperative(clean)) {
    return ensureTerminalPunctuation(clean);
  }
  const lowered = clean.charAt(0).toLowerCase() + clean.slice(1);
  return `With these foundations in place, you can ${lowered}.`;
}

/** Ensure a prose sentence ends cleanly with terminal punctuation */
function ensureTerminalPunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (/[.!?…]["”’')\]]*$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

/** Split prose into clean sentences without breaking decimal numbers or abbreviations */
function splitSentences(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  return cleaned
    .split(/(?<=[.!?])\s+(?=[A-Z0-9“"‘'(ΔΣΦλμρπ])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Lowercase alphanumeric stem for reliable sentence-level deduplication */
function normalizeFingerprint(text: string): string {
  return text
    .replace(/\{\{term:[^}|]+(?:\|([^}]+))?\}\}/g, '$1')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function overlapsSignificantly(a: string, b: string): boolean {
  const fa = normalizeFingerprint(a);
  const fb = normalizeFingerprint(b);
  if (!fa || !fb) return false;
  if (fa === fb) return true;
  if (fa.length >= 48 && fb.includes(fa)) return true;
  if (fb.length >= 48 && fa.includes(fb)) return true;

  const wordsA = new Set(fa.split(' ').filter((w) => w.length > 3));
  const wordsB = new Set(fb.split(' ').filter((w) => w.length > 3));
  if (wordsA.size === 0 || wordsB.size === 0) return false;
  let shared = 0;
  for (const w of wordsB) {
    if (wordsA.has(w)) shared++;
  }
  const union = wordsA.size + wordsB.size - shared;
  return union > 0 && shared / union > 0.62;
}

/** Strip inline glossary tokens to plain readable strings for matching/splitting */
function stripTermTokens(text: string): string {
  return text.replace(/\{\{term:([a-z0-9-]+)(?:\|([^}]+))?\}\}/g, (_, id: string, custom?: string) => {
    return custom ?? GLOSSARY[id]?.term ?? id;
  });
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countPhraseMatch(haystackLower: string, phrase: string): boolean {
  const clean = phrase.trim().toLowerCase();
  if (clean.length < 2) return false;
  if (/^[a-z0-9]+$/i.test(clean)) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRegex(clean)}(?![a-z0-9])`, 'i');
    return re.test(haystackLower);
  }
  return haystackLower.includes(clean);
}

const GENERIC_VALIDITY_LABELS = new Set([
  'validity check',
  'model assumption',
  'model assumptions',
  'model boundaries',
  'model boundary',
  'regime check',
  'exceptions & scope',
  'numerical caution',
  'physical reality',
  'engineering note',
  'engineering caveat',
  'engineering reality',
  'cosmological note',
  'evolutionary caveat',
  'hardware caveat',
  'security assumption',
  'efficiency note',
  'dimensional check',
  'units & dimensional check',
  'scope & limits',
  'scope note',
  'practical note',
  'practical caveat',
  'statistical caution',
  'biological caveat',
  'chemical caveat',
]);

function parseValidityNote(note?: string): { label?: string; body: string } {
  if (!note) return { body: '' };
  const clean = normalizeMathTypography(note.trim());
  const match = clean.match(/^([^:]{3,52}):\s+(.+)$/);
  if (!match) return { body: clean };
  const rawLabel = match[1].trim();
  const rest = match[2].trim();
  const isGenericMeta =
    GENERIC_VALIDITY_LABELS.has(rawLabel.toLowerCase()) ||
    /\b(?:check|note|caveat|caution|reality|assumption|assumptions|boundary|boundaries|scope|limit|limits|rule|tip|pitfall|trap|warning|reminder|precision|accuracy)$/i.test(
      rawLabel
    );
  if (isGenericMeta) {
    return { body: rest };
  }
  return { label: rawLabel, body: rest };
}

/** Default fallback term IDs per subject, ordered from most foundational outward */
const SUBJECT_CORE_FALLBACKS: Record<SubjectId, string[]> = {
  math: ['variable', 'function', 'ratio', 'linear-equation', 'slope', 'mean-median-spread'],
  cs: ['algorithm', 'program-state', 'control-flow', 'data-structure', 'big-o-complexity', 'function-abstraction'],
  ce: ['bit', 'binary', 'logic-gate', 'boolean-logic', 'transistor-switch', 'truth-table'],
  ee: ['voltage', 'current', 'resistance', 'ohms-law', 'electric-power', 'kirchhoff-laws'],
  physics: ['velocity', 'acceleration', 'net-force', 'work-energy', 'momentum-impulse', 'reference-frame'],
  chemistry: ['atom-subatomic', 'valence-electron', 'covalent-bond', 'mole-stoichiometry', 'matter-classification', 'chemical-equilibrium'],
  biology: ['cell-architecture', 'cell-membrane-osmosis', 'photosynthesis-respiration', 'dna', 'homeostasis-feedback', 'natural-selection'],
  bighistory: ['deep-time', 'radiometric-dating', 'stellar-nucleosynthesis', 'plate-tectonics', 'collective-learning', 'goldilocks-conditions'],
};

const SUBJECT_OBSERVATION_LENSES: Record<SubjectId, string> = {
  math: 'Next time you see a graph, a headline statistic, or a rate of change in the news, ask what quantity is actually varying and which hidden assumption keeps the relationship proportional.',
  cs: 'Next time an app loads instantly or stalls under heavy data, picture the data structure and step-by-step algorithm working beneath the screen.',
  ce: 'Every tap on your screen ultimately reduces to voltage switches flipping billions of times a second—notice how simple physical rules stack into reliable digital logic.',
  ee: 'Whenever a charger warms up, a dimmer fades smoothly, or a sensor measures the physical world, follow how voltage, current, and stored energy are being shaped.',
  physics: 'Watch everyday motion—a braking car, a boiling kettle, a beam of sunlight through glass—and ask which invisible forces or conserved quantities are quietly running the show.',
  chemistry: 'Look at ordinary materials around you—salt dissolving, metal rusting, ice floating, bread rising—and picture the invisible electrons and molecular attractions driving what you can see.',
  biology: 'Next time you walk past a tree, a patch of moss, or a flock of birds, ask how matter is cycling through that organism and how millions of years of selection shaped its structure.',
  bighistory: 'Look at an everyday object near you—a stone, a metal spoon, a slice of bread—and trace how cosmic, geological, biological, and human histories layered together to put it there.',
};

/**
 * Extracts and ranks the 3–6 most relevant, PhD-accurate glossary terms actually used
 * in a lesson.
 */
export function extractLessonKeyTerms(lesson: Lesson, maxTerms = 6): GlossaryEntry[] {
  const explicitIds = new Set<string>();
  const highPriorityParts: string[] = [
    lesson.title,
    lesson.subtitle,
    lesson.centralQuestion ?? '',
    lesson.observableOutcome ?? '',
  ];
  const mediumPriorityParts: string[] = [
    ...lesson.learningObjectives,
    ...(lesson.prerequisites ?? []),
  ];
  const bodyParts: string[] = [];

  const scanForTokens = (raw?: string) => {
    if (!raw) return;
    for (const seg of parseGlossaryTokens(raw)) {
      if (seg.type === 'term' && GLOSSARY[seg.id]) {
        explicitIds.add(seg.id);
      }
    }
  };

  scanForTokens(lesson.title);
  scanForTokens(lesson.subtitle);
  scanForTokens(lesson.centralQuestion);
  scanForTokens(lesson.observableOutcome);
  for (const obj of lesson.learningObjectives) scanForTokens(obj);

  const narrative = getLessonNarrative(lesson);
  scanForTokens(narrative.storyHook);
  scanForTokens(narrative.basicsPlainLanguage);
  scanForTokens(narrative.contextWhyItMatters);

  const scanHowWeKnow = (hwk?: Lesson['howWeKnow']) => {
    if (!hwk) return;
    scanForTokens(hwk.dataLabel);
    scanForTokens(hwk.whatItEstablishes);
    scanForTokens(hwk.datingMethod);
    scanForTokens(hwk.whatRemainsUncertain);
    scanForTokens(hwk.analogyLimit);
  };
  scanHowWeKnow(lesson.howWeKnow);

  for (const step of lesson.steps) {
    scanForTokens(step.title);
    scanForTokens(step.prompt);
    scanForTokens(step.insightCallout);
    scanForTokens(step.groundZero?.realWorldAnchor);
    scanForTokens(step.groundZero?.basicPrinciple);
    scanForTokens(step.formulaReveal?.caption);
    scanHowWeKnow(step.howWeKnow);

    highPriorityParts.push(step.title);
    if (step.formulaReveal) {
      mediumPriorityParts.push(step.formulaReveal.equation, step.formulaReveal.caption);
    }
    if (step.groundZero) {
      mediumPriorityParts.push(step.groundZero.realWorldAnchor, step.groundZero.basicPrinciple);
    }
    bodyParts.push(step.prompt, step.insightCallout ?? '');
    if (step.workedExample) {
      bodyParts.push(step.workedExample.title, step.workedExample.takeaway);
    }
    if (step.quiz) {
      bodyParts.push(step.quiz.prompt);
    }
  }

  const highText = stripTermTokens(highPriorityParts.join(' ')).toLowerCase();
  const mediumText = stripTermTokens(mediumPriorityParts.join(' ')).toLowerCase();
  const bodyText = stripTermTokens(bodyParts.join(' ')).toLowerCase();

  const scored: { entry: GlossaryEntry; score: number }[] = [];

  for (const entry of Object.values(GLOSSARY)) {
    const isExplicit = explicitIds.has(entry.id);
    // Never auto-inject glossary terms from unrelated subjects unless explicitly tagged via {{term:id}}
    if (!isExplicit && entry.subjectId !== lesson.subjectId) {
      continue;
    }

    let score = 0;

    if (isExplicit) {
      score += 120;
    }

    const termRoot = entry.term.replace(/\s*\([^)]*\)/g, '').trim();
    const candidates = new Set<string>([
      termRoot,
      ...(entry.aliases ?? []).filter((a) => a.includes(' ') || a.length >= 6),
    ]);

    let matchedHigh = 0;
    let matchedMedium = 0;
    let matchedBody = 0;

    for (const phrase of candidates) {
      if (countPhraseMatch(highText, phrase)) matchedHigh++;
      if (countPhraseMatch(mediumText, phrase)) matchedMedium++;
      if (countPhraseMatch(bodyText, phrase)) matchedBody++;
    }

    if (matchedHigh > 0) score += 42 + Math.min(20, (matchedHigh - 1) * 10);
    if (matchedMedium > 0) score += 26 + Math.min(12, (matchedMedium - 1) * 6);
    if (matchedBody > 0) score += 12 + Math.min(8, (matchedBody - 1) * 4);

    if (score > 0 && entry.subjectId === lesson.subjectId) {
      score += 24;
    }

    if (score >= 38) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term));

  const selected: GlossaryEntry[] = [];
  const seenIds = new Set<string>();

  for (const item of scored) {
    if (selected.length >= maxTerms) break;
    if (seenIds.has(item.entry.id)) continue;
    seenIds.add(item.entry.id);
    selected.push(item.entry);
  }

  // Only fall back to core subject terms if the lesson had almost no matched glossary terms of its own
  if (selected.length < 2 && explicitIds.size === 0) {
    const fallbacks = SUBJECT_CORE_FALLBACKS[lesson.subjectId] ?? [];
    for (const id of fallbacks) {
      if (selected.length >= 2) break;
      const entry = GLOSSARY[id];
      if (entry && !seenIds.has(id)) {
        seenIds.add(id);
        selected.push(entry);
      }
    }
  }

  return selected;
}

/** Build a warm, learner-centered walkthrough bridge explaining how we explore this lesson together */
function buildHowWeExploreBridge(
  lesson: Lesson,
  subtopicTitle?: string,
  subject?: SubjectMeta
): string {
  const chapterCtx = subtopicTitle
    ? `Part of ${subtopicTitle}${subject ? ` in ${subject.name}` : ''}. `
    : '';

  if (lesson.interactionSummary && lesson.interactionSummary.trim().length >= 25) {
    const cleanInter = lesson.interactionSummary.trim().replace(/[.!?]+$/, '');
    const lowered = cleanInter.charAt(0).toLowerCase() + cleanInter.slice(1);
    return normalizeMathTypography(
      `${chapterCtx}Rather than starting with abstract memorization, we will explore this hands-on: ${lowered}, see why the pattern holds, and test it on a real example.`
    );
  }

  const hasWidget = lesson.steps.some((s) => Boolean(s.widget));
  const hasWorked = lesson.steps.some((s) => Boolean(s.workedExample));
  if (hasWidget && hasWorked) {
    return normalizeMathTypography(
      `${chapterCtx}We will build intuition in three calm steps: experiment directly on the interactive workbench first, walk through a clear worked example, and then check your understanding.`
    );
  }
  return normalizeMathTypography(
    `${chapterCtx}We will start from everyday intuition, test how each foundational principle behaves under change, and connect the plain-language picture to exact reasoning.`
  );
}

/**
 * Builds an engaging, story-closed, plain-words Lesson Summary synthesizing
 * underlying principles, core equations with verbal translations, optional PhD-grade
 * formalization, and an open curiosity spark for every Odyssey lesson.
 */
function buildLessonSummary(
  lesson: Lesson,
  narrative: LessonNarrativeEntry,
  keyTerms: GlossaryEntry[],
  subtopicSummary?: string
): LessonSummaryData {
  const formulaStep = lesson.steps.find((s) => Boolean(s.formulaReveal));
  const profSteps = lesson.steps.filter((s) => Boolean(s.professorNote));
  const primaryProfNote = profSteps.sort(
    (a, b) => (b.professorNote?.body.length ?? 0) - (a.professorNote?.body.length ?? 0)
  )[0]?.professorNote;
  const workedStep = lesson.steps.find((s) => Boolean(s.workedExample));
  const howWeKnow =
    lesson.howWeKnow ?? lesson.steps.find((s) => Boolean(s.howWeKnow))?.howWeKnow;
  const gz = lesson.steps[0]?.groundZero;
  const insightSteps = lesson.steps.filter(
    (s) => Boolean(s.insightCallout && s.insightCallout.trim().length >= 35)
  );
  const cleanSubtitle = stripEditorialLead(lesson.subtitle);

  const pushUniqueTo = (bucket: string[], candidate?: string, against = '') => {
    if (!candidate) return false;
    const clean = ensureTerminalPunctuation(candidate);
    if (clean.length < 32) return false;
    if (isRubricImperative(clean)) return false;
    const existing = `${bucket.join(' ')} ${against}`.trim();
    if (existing && overlapsSignificantly(existing, clean)) return false;
    bucket.push(clean);
    return true;
  };

  // ---- 1. Plain-Words Narrative ("Closing the Story & The Big Idea") — zero PhD monoid leakage ----
  const p1Parts: string[] = [];
  pushUniqueTo(p1Parts, narrative.storyResolution);
  if (p1Parts.join(' ').length < 95 && gz?.basicPrinciple) {
    pushUniqueTo(p1Parts, gz.basicPrinciple);
  }
  if (p1Parts.join(' ').length < 95 && howWeKnow?.whatItEstablishes) {
    pushUniqueTo(p1Parts, howWeKnow.whatItEstablishes);
  }
  if (p1Parts.join(' ').length < 95) {
    const firstBasic = splitSentences(narrative.basicsPlainLanguage)[0];
    pushUniqueTo(p1Parts, firstBasic);
  }
  if (p1Parts.length === 0) {
    p1Parts.push(ensureTerminalPunctuation(narrative.storyResolution || cleanSubtitle || lesson.title));
  }
  const bigIdeaPara1 = normalizeMathTypography(p1Parts.join(' '));

  // Paragraph 2: Practical synthesis in plain everyday words
  const p2Parts: string[] = [];
  if (lesson.observableOutcome) {
    const humanized = humanizeOutcomeForReader(lesson.observableOutcome);
    pushUniqueTo(p2Parts, humanized, bigIdeaPara1);
  }
  if (p2Parts.join(' ').length < 130 && workedStep?.workedExample?.takeaway) {
    pushUniqueTo(p2Parts, workedStep.workedExample.takeaway, bigIdeaPara1);
  }
  if (p2Parts.join(' ').length < 120 && narrative.contextWhyItMatters) {
    pushUniqueTo(p2Parts, narrative.contextWhyItMatters, bigIdeaPara1);
  }
  if (p2Parts.join(' ').length < 110 && subtopicSummary) {
    pushUniqueTo(p2Parts, subtopicSummary, bigIdeaPara1);
  }
  if (p2Parts.length === 0) {
    p2Parts.push(
      normalizeMathTypography(
        ensureTerminalPunctuation(narrative.contextWhyItMatters)
      )
    );
  }
  const bigIdeaPara2 = normalizeMathTypography(p2Parts.join(' '));
  const bigIdeaAll = `${bigIdeaPara1} ${bigIdeaPara2}`;

  const centralResolution = normalizeMathTypography(
    ensureTerminalPunctuation(narrative.storyResolution)
  );

  // ---- 2. Underlying Principles You Now Understand ----
  const detailedConcepts: LessonSummaryConcept[] = [];
  const seenFingerprints: string[] = [];

  const pushConcept = (
    heading: string | undefined,
    explanation: string,
    allowBigIdeaOverlap = false
  ) => {
    const cleanExp = normalizeMathTypography(ensureTerminalPunctuation(explanation));
    if (cleanExp.length < 30) return;
    if (!allowBigIdeaOverlap && overlapsSignificantly(bigIdeaAll, cleanExp)) return;
    if (seenFingerprints.some((fp) => overlapsSignificantly(fp, cleanExp))) return;
    seenFingerprints.push(cleanExp);
    const cleanedHeading = heading ? normalizeMathTypography(stripStepActionPrefix(heading)) : undefined;
    const validHeading =
      cleanedHeading &&
      cleanedHeading.length >= 4 &&
      cleanedHeading.length <= 76 &&
      !isCommandStepTitle(cleanedHeading) &&
      !/^(?:Answer|Core Learning Goal\s*\d*)$/i.test(cleanedHeading) &&
      !cleanExp.toLowerCase().startsWith(cleanedHeading.toLowerCase())
        ? cleanedHeading
        : undefined;
    detailedConcepts.push({
      heading: validHeading,
      explanation: cleanExp,
    });
  };

  // Lead with our 3 crisp named Foundational Principles
  for (const fp of narrative.foundationalPrinciples) {
    if (detailedConcepts.length >= 3) break;
    pushConcept(fp.title, fp.explanation, true);
  }

  // Add a 4th applied takeaway from worked example or insight when non-redundant and compact
  if (workedStep?.workedExample && detailedConcepts.length < 4) {
    pushConcept(workedStep.workedExample.title, workedStep.workedExample.takeaway);
  } else if (insightSteps[0]?.insightCallout && detailedConcepts.length < 4) {
    pushConcept(insightSteps[0].title, insightSteps[0].insightCallout);
  }

  // ---- 3. Core Relationship in Plain Words + Symbols ----
  let coreFormulation: LessonSummaryData['coreFormulation'];
  if (formulaStep?.formulaReveal) {
    const rawCap = normalizeMathTypography(formulaStep.formulaReveal.caption.trim());
    let inPlainWords = ensureTerminalPunctuation(rawCap);
    if (rawCap.length < 65) {
      const enrichCandidate =
        workedStep?.workedExample?.takeaway &&
        !overlapsSignificantly(rawCap, workedStep.workedExample.takeaway)
          ? workedStep.workedExample.takeaway
          : narrative.storyResolution;
      if (enrichCandidate && !overlapsSignificantly(rawCap, enrichCandidate)) {
        inPlainWords = `${ensureTerminalPunctuation(rawCap)} ${ensureTerminalPunctuation(enrichCandidate)}`;
      }
    }
    coreFormulation = {
      equation: normalizeMathTypography(formulaStep.formulaReveal.equation),
      caption: rawCap,
      inPlainWords: normalizeMathTypography(inPlainWords),
    };
  }

  // ---- 4. Tailored Curiosity Spark ("Where Curiosity Leads Next") ----
  const parsedValidity = parseValidityNote(primaryProfNote?.dimensionalOrEngineeringNote);
  const firstConn = lesson.connections[0];

  let kicker = 'An Open Thread to Follow';
  let question = '';
  let explorationNote = '';

  if (howWeKnow?.whatRemainsUncertain && howWeKnow.whatRemainsUncertain.trim().length >= 30) {
    kicker = 'An Active Frontier in Research';
    question =
      lesson.subjectId === 'biology'
        ? 'What are biologists still working to uncover in this area?'
        : lesson.subjectId === 'bighistory'
          ? 'What are scientists and historians still investigating beyond this evidence?'
          : 'What open questions remain at the frontier of this topic?';
    explorationNote = normalizeMathTypography(ensureTerminalPunctuation(howWeKnow.whatRemainsUncertain));
  } else if (parsedValidity.body.length >= 35) {
    kicker = parsedValidity.label
      ? `Beyond the Classroom Model · ${parsedValidity.label}`
      : 'Beyond the Idealized Model';
    question = parsedValidity.label
      ? `What happens when real-world conditions bring ${parsedValidity.label} into play?`
      : `How do real-world conditions extend ${lesson.title.replace(/[:?]+$/, '')} beyond this core rule?`;
    explorationNote = normalizeMathTypography(ensureTerminalPunctuation(parsedValidity.body));
  } else if (firstConn) {
    kicker = `Cross-Scale Surprise · ${firstConn.targetConcept}`;
    question = `Why does this exact pattern reappear inside ${firstConn.targetConcept}?`;
    explorationNote = normalizeMathTypography(ensureTerminalPunctuation(firstConn.explanation));
  } else {
    question = 'What happens when you stretch one assumption of this system to extreme scales?';
    explorationNote =
      'Every scientific model shines inside a clear regime—testing where it bends is how researchers discover the next deeper law.';
  }

  let realWorldLens = '';
  if (gz?.realWorldAnchor && !overlapsSignificantly(bigIdeaAll, gz.realWorldAnchor)) {
    realWorldLens = normalizeMathTypography(ensureTerminalPunctuation(gz.realWorldAnchor));
  } else if (
    howWeKnow?.analogyLimit &&
    !overlapsSignificantly(explorationNote, howWeKnow.analogyLimit)
  ) {
    realWorldLens = normalizeMathTypography(ensureTerminalPunctuation(howWeKnow.analogyLimit));
  } else {
    realWorldLens = SUBJECT_OBSERVATION_LENSES[lesson.subjectId];
  }

  return {
    centralResolution,
    storyResolution: normalizeMathTypography(narrative.storyResolution),
    bigIdeaParagraphs: [bigIdeaPara1, bigIdeaPara2],
    detailedConcepts,
    coreFormulation,
    formalFormulation: primaryProfNote
      ? {
          title: normalizeMathTypography(primaryProfNote.title),
          formula: primaryProfNote.formula
            ? normalizeMathTypography(primaryProfNote.formula)
            : undefined,
          body: normalizeMathTypography(primaryProfNote.body),
          regimeOfValidity: primaryProfNote.dimensionalOrEngineeringNote
            ? normalizeMathTypography(primaryProfNote.dimensionalOrEngineeringNote)
            : undefined,
        }
      : undefined,
    workedTakeaway: workedStep?.workedExample
      ? {
          title: normalizeMathTypography(workedStep.workedExample.title),
          takeaway: normalizeMathTypography(workedStep.workedExample.takeaway),
        }
      : undefined,
    keyTerms,
    howWeKnow,
    curiositySpark: {
      kicker,
      question: normalizeMathTypography(question),
      explorationNote,
      realWorldLens,
    },
  };
}

/**
 * Produces the complete Story-Driven Introduction (engaging story hook, clear plain-language
 * basics, context, 3 named foundational principles, key terms, and guided step bridges)
 * plus Story-Closing Summary for every one of Odyssey's 397 lessons.
 */
export function buildLessonBriefing(
  lesson: Lesson,
  subject?: SubjectMeta
): LessonBriefing {
  const narrative = getLessonNarrative(lesson);
  const stepGuides = buildStepNarrativeGuides(lesson, narrative);
  const keyTerms = extractLessonKeyTerms(lesson, 6);
  const subtopicMatch = findSubtopicForLesson(lesson.id)?.subtopic;
  const unitMatch = subject?.units.find((u) => u.id === lesson.unitId);
  const subtopicTitle = subtopicMatch?.title ?? unitMatch?.title;
  const subtopicSummary = subtopicMatch?.summary ?? unitMatch?.summary;

  const storyHook = normalizeMathTypography(ensureTerminalPunctuation(narrative.storyHook));
  const basicsPlainLanguage = normalizeMathTypography(
    ensureTerminalPunctuation(narrative.basicsPlainLanguage)
  );
  const contextWhyItMatters = normalizeMathTypography(
    ensureTerminalPunctuation(narrative.contextWhyItMatters)
  );
  const howWeExploreBridge = buildHowWeExploreBridge(lesson, subtopicTitle, subject);

  const importantConcepts: LessonConceptPillar[] = narrative.foundationalPrinciples.map(
    (fp, idx) => ({
      indexLabel: String(idx + 1).padStart(2, '0'),
      heading: fp.title,
      description: fp.explanation,
    })
  );

  const gz = lesson.steps[0]?.groundZero;
  const prerequisiteSummary =
    lesson.prerequisites && lesson.prerequisites.length > 0
      ? lesson.prerequisites.join(' · ')
      : undefined;

  return {
    introduction: {
      storyTitle: narrative.storyTitle,
      storyHook,
      contextWhyItMatters,
      basicsPlainLanguage,
      howWeExploreBridge,
      subtopicTitle,
      paragraphs: [storyHook, basicsPlainLanguage],
      importantConcepts,
      keyTerms,
      stepGuides,
      groundZeroDiagram: gz
        ? {
            diagramId: gz.diagramId,
            caption: normalizeMathTypography(gz.diagramCaption),
          }
        : undefined,
      prerequisiteSummary,
    },
    summary: buildLessonSummary(lesson, narrative, keyTerms, subtopicSummary),
  };
}
