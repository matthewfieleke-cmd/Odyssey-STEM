import type {
  GroundZeroDiagramId,
  Lesson,
  LessonProgressRecord,
  LessonStep,
  WorkedExampleStep,
} from '../types/curriculum';
import type { GlossaryEntry } from './glossaryParser';
import type {
  LessonBriefing,
  LessonConceptPillar,
  LessonSummaryConcept,
} from './lessonBriefing';

export type LessonSlide =
  | {
      kind: 'intro-overview';
      phase: 'intro';
      id: string;
      label: string;
      paragraph: string;
    }
  | {
      kind: 'intro-diagram';
      phase: 'intro';
      id: string;
      label: string;
      diagramId: GroundZeroDiagramId;
      caption: string;
    }
  | {
      kind: 'intro-foundations';
      phase: 'intro';
      id: string;
      label: string;
      paragraph: string;
      concepts: LessonConceptPillar[];
    }
  | {
      kind: 'intro-concepts';
      phase: 'intro';
      id: string;
      label: string;
      concepts: LessonConceptPillar[];
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'intro-terms';
      phase: 'intro';
      id: string;
      label: string;
      terms: GlossaryEntry[];
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'step-explore';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'step-context';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'step-insight';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'step-worked';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
      workedSteps: WorkedExampleStep[];
      startOrdinal: number;
      showProblem: boolean;
      showTakeaway: boolean;
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'step-check';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
      showStepPrompt: boolean;
    }
  | {
      kind: 'step-concept';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'summary-big-idea';
      phase: 'summary';
      id: string;
      label: string;
      paragraphs: string[];
      showCompletionHeader: boolean;
      includeFormulation: boolean;
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'summary-principles';
      phase: 'summary';
      id: string;
      label: string;
      concepts: LessonSummaryConcept[];
      startOrdinal: number;
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'summary-symbols';
      phase: 'summary';
      id: string;
      label: string;
    }
  | {
      kind: 'summary-curiosity';
      phase: 'summary';
      id: string;
      label: string;
    };

function chunkArray<T>(items: readonly T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function hasInsightExtras(step: LessonStep): boolean {
  return Boolean(step.formulaReveal || step.insightCallout || step.bigHistoryBadge);
}

/**
 * Splits any Odyssey lesson into rich, well-balanced, zero-scroll slides:
 *   [Intro slides] -> [Step slides (Explore / Worked / Insight / Check)] -> [Summary slides]
 *
 * Slides are packed cleanly by text budget so phones (390x844+) and desktops fill the
 * reading frame with comfortable, large typography and zero sparse orphan slides.
 */
export function buildLessonSlides(
  lesson: Lesson,
  briefing: LessonBriefing
): LessonSlide[] {
  const slides: LessonSlide[] = [];
  const { introduction, summary } = briefing;

  // 1. SINGLE OPENING SLIDE: Vivid Story Hook + Plain-Words Concept Explanation + Central Question
  slides.push({
    kind: 'intro-overview',
    phase: 'intro',
    id: `${lesson.id}__intro-overview`,
    label: 'Story & Idea',
    paragraph: introduction.paragraphs[0] ?? lesson.subtitle,
  });

  // 2. INTERACTIVE STEP SLIDES (Explore -> Core Relationship / Why It Works -> Worked Example -> Check)
  const hasLeadingGroundZero = Boolean(lesson.steps[0]?.groundZero);
  const startStepIndex = hasLeadingGroundZero ? 1 : 0;

  for (let i = startStepIndex; i < lesson.steps.length; i++) {
    const step = lesson.steps[i];
    const hasWidget = Boolean(step.widget);
    const hasCheck = Boolean(step.quiz || step.mathInput);
    const hasWorked = Boolean(step.workedExample);
    const hasExtras = hasInsightExtras(step);

    if (hasWidget) {
      slides.push({
        kind: 'step-explore',
        phase: 'step',
        id: `${step.id}__explore`,
        stepIndex: i,
        stepId: step.id,
        label: step.phase,
      });
    }

    if (hasExtras && (hasWidget || hasCheck || hasWorked)) {
      slides.push({
        kind: 'step-insight',
        phase: 'step',
        id: `${step.id}__insight`,
        stepIndex: i,
        stepId: step.id,
        label: step.formulaReveal ? 'Core Relationship' : 'Why It Works',
      });
    }

    if (hasWorked && step.workedExample) {
      const workedChunks = chunkArray(step.workedExample.steps, 2);
      workedChunks.forEach((chunk, idx) => {
        slides.push({
          kind: 'step-worked',
          phase: 'step',
          id: `${step.id}__worked-${idx}`,
          stepIndex: i,
          stepId: step.id,
          label: 'Worked Example',
          workedSteps: chunk,
          startOrdinal: idx * 2 + 1,
          showProblem: idx === 0,
          showTakeaway: idx === workedChunks.length - 1,
          pageIndex: idx,
          pageCount: workedChunks.length,
        });
      });
    }

    if (hasCheck) {
      slides.push({
        kind: 'step-check',
        phase: 'step',
        id: `${step.id}__check`,
        stepIndex: i,
        stepId: step.id,
        label: 'Check',
        showStepPrompt:
          (!hasWidget && !hasWorked && !hasExtras) || Boolean(step.mathInput),
      });
    }

    if (!hasWidget && !hasWorked && !hasCheck) {
      slides.push({
        kind: 'step-concept',
        phase: 'step',
        id: `${step.id}__concept`,
        stepIndex: i,
        stepId: step.id,
        label: step.phase,
      });
    }
  }

  // 3. SINGLE CRISP TAKEAWAY SUMMARY SLIDE: Story Resolution + Core Relationship + Curiosity Spark + Next Lesson
  slides.push({
    kind: 'summary-big-idea',
    phase: 'summary',
    id: `${lesson.id}__summary-big-0`,
    label: 'Takeaway',
    paragraphs: [summary.bigIdeaParagraphs[0]],
    showCompletionHeader: true,
    includeFormulation: Boolean(summary.coreFormulation || summary.formalFormulation),
    pageIndex: 0,
    pageCount: 1,
  });

  return slides;
}

export function getInitialSlideIndex(
  slides: LessonSlide[],
  saved?: LessonProgressRecord
): number {
  if (!saved || saved.completed) return 0;
  const savedStep = saved.currentStepIndex ?? saved.highestStepIndex ?? 0;
  if (savedStep <= 0) return 0;

  const firstForStep = slides.findIndex(
    (s) => s.phase === 'step' && s.stepIndex === savedStep
  );
  if (firstForStep !== -1) return firstForStep;

  const firstSummary = slides.findIndex((s) => s.phase === 'summary');
  return firstSummary > 0 ? firstSummary - 1 : 0;
}

export function getStepIndexForSlide(
  slide: LessonSlide,
  totalLessonSteps: number
): number {
  if (slide.phase === 'intro') return 0;
  if (slide.phase === 'step') return slide.stepIndex;
  return Math.max(0, totalLessonSteps - 1);
}
