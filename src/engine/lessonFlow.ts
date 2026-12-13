import type { Lesson, LessonProgressRecord } from '../types/curriculum';

export type LessonStage =
  | {
      kind: 'intro';
      id: string;
      label: string;
      shortLabel: string;
      foldedGroundZeroStepIndex?: number;
    }
  | {
      kind: 'step';
      id: string;
      stepIndex: number;
      label: string;
      shortLabel: string;
    }
  | {
      kind: 'summary';
      id: string;
      label: string;
      shortLabel: string;
    };

/**
 * Builds the canonical Brilliant-style linear stage sequence for any Odyssey lesson:
 *   [Introduction] -> [Interactive Steps 1..N] -> [Detailed Lesson Summary]
 *
 * For Flagship & Explorer lessons whose Step 0 is already a `Ground Zero` framing card,
 * Step 0 is folded cleanly into the Introduction stage so learners never encounter two
 * back-to-back intro screens while preserving exact progress step indices.
 */
export function buildLessonStages(lesson: Lesson): LessonStage[] {
  const hasLeadingGroundZero = Boolean(lesson.steps[0]?.groundZero);
  const stages: LessonStage[] = [
    {
      kind: 'intro',
      id: `${lesson.id}__intro`,
      label: 'Introduction & Key Terms',
      shortLabel: 'Intro',
      foldedGroundZeroStepIndex: hasLeadingGroundZero ? 0 : undefined,
    },
  ];

  const startStepIndex = hasLeadingGroundZero ? 1 : 0;
  for (let i = startStepIndex; i < lesson.steps.length; i++) {
    const step = lesson.steps[i];
    stages.push({
      kind: 'step',
      id: step.id,
      stepIndex: i,
      label: `${step.phase}: ${step.title}`,
      shortLabel: step.phase,
    });
  }

  stages.push({
    kind: 'summary',
    id: `${lesson.id}__summary`,
    label: 'Lesson Summary & Concepts',
    shortLabel: 'Summary',
  });

  return stages;
}

/**
 * Maps a saved progress record onto the initial stage index when opening a lesson.
 * Completed or brand-new lessons always begin cleanly on the Introduction stage (index 0).
 */
export function getInitialStageIndex(
  stages: LessonStage[],
  saved?: LessonProgressRecord
): number {
  if (!saved || saved.completed) return 0;
  const savedStep = saved.currentStepIndex ?? saved.highestStepIndex ?? 0;
  if (savedStep <= 0) return 0;

  const exactIdx = stages.findIndex(
    (st) => st.kind === 'step' && st.stepIndex === savedStep
  );
  if (exactIdx !== -1) return exactIdx;

  // If saved step is at or beyond the last interactive step, open the last interactive step
  const lastStepStageIdx = Math.max(0, stages.length - 2);
  return Math.min(lastStepStageIdx, Math.max(0, savedStep));
}

/**
 * Returns the underlying `lesson.steps` index to persist for progress tracking
 * when a learner visits a given stage.
 */
export function getStepIndexForStage(stage: LessonStage, totalLessonSteps: number): number {
  if (stage.kind === 'intro') return 0;
  if (stage.kind === 'step') return stage.stepIndex;
  return Math.max(0, totalLessonSteps - 1);
}

/**
 * Determines whether a stage segment in the top progress track is clickable.
 */
export function isStageReachable(params: {
  targetStageIndex: number;
  activeStageIndex: number;
  highestUnlockedStageIndex: number;
  seminarMode: boolean;
  lessonCompleted: boolean;
}): boolean {
  const {
    targetStageIndex,
    activeStageIndex,
    highestUnlockedStageIndex,
    seminarMode,
    lessonCompleted,
  } = params;
  if (seminarMode || lessonCompleted) return true;
  return targetStageIndex <= Math.max(activeStageIndex, highestUnlockedStageIndex);
}

/**
 * Computes clean stage progress percentage [0..100] for the segmented progress bar.
 */
export function computeStageProgressPercent(
  activeStageIndex: number,
  totalStages: number,
  isCurrentStageComplete: boolean
): number {
  if (totalStages <= 1) return 100;
  if (activeStageIndex >= totalStages - 1) return 100;
  const completedWeight = activeStageIndex + (isCurrentStageComplete ? 0.85 : 0.35);
  return Math.max(5, Math.min(100, Math.round((completedWeight / totalStages) * 100)));
}
