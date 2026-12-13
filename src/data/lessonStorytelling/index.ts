import type { Lesson, LessonStep } from '../../types/curriculum';
import { normalizeMathTypography } from '../scholarlyEnrichment';
import type {
  FoundationalPrincipleItem,
  LessonNarrativeEntry,
  LessonNarrativeRegistry,
} from './types';
import { MATH_LESSON_STORIES } from './mathStories';
import { CS_LESSON_STORIES } from './csStories';
import { CE_LESSON_STORIES } from './ceStories';
import { EE_LESSON_STORIES } from './eeStories';
import { PHYSICS_LESSON_STORIES } from './physicsStories';
import { CHEMISTRY_LESSON_STORIES } from './chemistryStories';
import { BIOLOGY_LESSON_STORIES } from './biologyStories';
import { BIG_HISTORY_LESSON_STORIES } from './bigHistoryStories';

export type { FoundationalPrincipleItem, LessonNarrativeEntry, LessonNarrativeRegistry };

export interface LessonStepNarrativeGuide {
  stepId: string;
  eyebrow: string;
  coachBridge: string;
  principleAnchorTitle: string;
  principleAnchorBody: string;
}

export const ALL_LESSON_STORIES: LessonNarrativeRegistry = {
  ...MATH_LESSON_STORIES,
  ...CS_LESSON_STORIES,
  ...CE_LESSON_STORIES,
  ...EE_LESSON_STORIES,
  ...PHYSICS_LESSON_STORIES,
  ...CHEMISTRY_LESSON_STORIES,
  ...BIOLOGY_LESSON_STORIES,
  ...BIG_HISTORY_LESSON_STORIES,
};

export function hasLessonStoryEntry(lessonId: string): boolean {
  return Boolean(ALL_LESSON_STORIES[lessonId]);
}

function sanitizePrincipleTitle(title: string): string {
  let cleaned = normalizeMathTypography(title).trim().replace(/[:;,.–—-]+$/, '').trim();
  const danglingPattern = /\s+\b(?:a|an|the|to|of|in|on|for|with|by|from|into|through|and|or)$/i;
  while (danglingPattern.test(cleaned)) {
    cleaned = cleaned.replace(danglingPattern, '').trim();
  }
  return cleaned;
}

function normalizePrinciple(item: FoundationalPrincipleItem): FoundationalPrincipleItem {
  const title = sanitizePrincipleTitle(item.title);
  let explanation = normalizeMathTypography(item.explanation).trim();
  if (!/[.!?…]$/.test(explanation)) {
    explanation = `${explanation}.`;
  }
  if (explanation.toLowerCase().startsWith(title.toLowerCase())) {
    explanation = `In practice, ${explanation.charAt(0).toLowerCase()}${explanation.slice(1)}`;
  }
  return { title, explanation };
}

export function getLessonNarrative(lesson: Lesson): LessonNarrativeEntry {
  const raw = ALL_LESSON_STORIES[lesson.id];
  if (raw) {
    return {
      storyTitle: normalizeMathTypography(raw.storyTitle).trim(),
      storyHook: normalizeMathTypography(raw.storyHook).trim(),
      contextWhyItMatters: normalizeMathTypography(raw.contextWhyItMatters).trim(),
      basicsPlainLanguage: normalizeMathTypography(raw.basicsPlainLanguage).trim(),
      foundationalPrinciples: [
        normalizePrinciple(raw.foundationalPrinciples[0]),
        normalizePrinciple(raw.foundationalPrinciples[1]),
        normalizePrinciple(raw.foundationalPrinciples[2]),
      ],
      storyResolution: normalizeMathTypography(raw.storyResolution).trim(),
    };
  }

  const title = normalizeMathTypography(lesson.title);
  return {
    storyTitle: `Everyday Intuition Behind ${title}`,
    storyHook: normalizeMathTypography(
      `Before memorizing symbols for ${title}, picture where this idea shows up in real measurements, tools, and everyday decisions around you.`
    ),
    contextWhyItMatters: normalizeMathTypography(
      `Understanding ${title} gives you a reliable foundation for predicting behavior before plugging numbers into formulas.`
    ),
    basicsPlainLanguage: normalizeMathTypography(
      lesson.subtitle ||
        `At the ground floor, ${title} links one clear cause to a measurable effect you can test directly.`
    ),
    foundationalPrinciples: [
      normalizePrinciple({
        title: 'Core Mechanism',
        explanation: `Identify what changes and what stays conserved whenever ${title} operates.`,
      }),
      normalizePrinciple({
        title: 'Proportional Scaling',
        explanation:
          'Test doubling or zeroing one input first to build physical intuition before calculating.',
      }),
      normalizePrinciple({
        title: 'Boundary Sanity Check',
        explanation:
          'Check units and extreme cases so your answer always agrees with everyday reality.',
      }),
    ],
    storyResolution: normalizeMathTypography(
      `With the core mechanism of ${title} clear in plain words, both everyday examples and formal equations tell the exact same story.`
    ),
  };
}

function pickPrincipleIndexForStep(
  stepIndex: number,
  totalSteps: number,
  step: LessonStep
): 0 | 1 | 2 {
  const label = `${step.phase} ${step.title}`.toLowerCase();
  if (stepIndex === 0 || /try|predict|curiosity|investigate|inspect|intuition|ground zero/.test(label)) {
    return 0;
  }
  if (
    stepIndex === totalSteps - 1 ||
    /your turn|apply|mastery|mini-boss|capstone|final/.test(label)
  ) {
    return 2;
  }
  return 1;
}

export function buildStepNarrativeGuides(
  lesson: Lesson,
  narrative: LessonNarrativeEntry
): LessonStepNarrativeGuide[] {
  const total = lesson.steps.length;
  return lesson.steps.map((step, idx) => {
    const pIdx = pickPrincipleIndexForStep(idx, total, step);
    const principle = narrative.foundationalPrinciples[pIdx];
    const phaseRaw = `${step.phase} ${step.title}`.toLowerCase();
    const hasWidget = Boolean(step.widget);
    const hasCheck = Boolean(step.quiz || step.mathInput);

    let eyebrow = `Step ${idx + 1} of ${total} · Guided Walkthrough`;
    let coachBridge = '';

    if (idx === 0 && hasWidget) {
      eyebrow = 'First Look · Hands-On Story Test';
      coachBridge = `Test the idea from "${narrative.storyTitle}" directly: nudge one control at a time and watch ${principle.title} in motion before touching equations.`;
    } else if (idx === 0) {
      eyebrow = 'First Look · Intuition Before Jargon';
      coachBridge = `Think back to "${narrative.storyTitle}" first—ground your prediction in ${principle.title}.`;
    } else if (/why it works|formalize|evidence|aha|request evidence/.test(phaseRaw)) {
      eyebrow = 'Why It Works · Connecting Story to Law';
      coachBridge = `Notice why that pattern never happens by accident: ${principle.title} explains the mechanism underneath what you just observed.`;
    } else if (/build|discover|explore|interactive|playable/.test(phaseRaw) || (hasWidget && idx < total - 1)) {
      eyebrow = 'Guided Lab · Watch Cause & Effect';
      coachBridge = `Sweep the controls toward opposite extremes and watch what stays consistent—you are seeing ${principle.title} live.`;
    } else if (idx === total - 1 || /your turn|apply|mastery|mini-boss/.test(phaseRaw) || hasCheck) {
      eyebrow = 'Bringing It Together · Principle Anchor';
      coachBridge = `Connect back to "${narrative.storyTitle}" via ${principle.title}: ${principle.explanation}`;
    } else {
      eyebrow = `Guided Lens · ${principle.title}`;
      coachBridge = principle.explanation;
    }

    return {
      stepId: step.id,
      eyebrow,
      coachBridge: normalizeMathTypography(coachBridge),
      principleAnchorTitle: principle.title,
      principleAnchorBody: principle.explanation,
    };
  });
}
