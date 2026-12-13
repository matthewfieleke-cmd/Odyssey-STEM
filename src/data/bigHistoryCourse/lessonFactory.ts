import type {
  CrossConnection,
  HowWeKnowPanel,
  Lesson,
  LessonStep,
  QuizOption,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';
import {
  BIG_HISTORY_PRACTICE_BY_ID,
  toBigHistoryMathInput,
  type BigHistoryPracticeSpec,
} from './bigHistoryPractice';

export interface BigHistoryLessonSpec {
  id: string;
  unitId: string;
  courseCode: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Honors';
  standardsTag: string;
  centralQuestion: string;
  interactionSummary: string;
  observableOutcome: string;
  prerequisiteIds: string[];
  prerequisites: string[];
  learningObjectives: string[];
  badgeLabel?: string;
  /** Step 1: Build & Discover */
  investigateTitle: string;
  investigatePrompt: string;
  investigateWidget: WidgetConfig;
  investigateCallout: string;
  /** Step 2: Why It Works */
  explainTitle: string;
  explainPrompt: string;
  formulaEquation: string;
  formulaCaption: string;
  workedExample: WorkedExample;
  professorNoteTitle: string;
  professorNoteFormula: string;
  professorNoteBody: string;
  professorNoteValidity: string;
  /** Optional Step 3 override: Your Turn (Calculator + Units) */
  practice?: BigHistoryPracticeSpec;
  /** Step 4: Apply It */
  quizTitle: string;
  quizPrompt: string;
  quizQuestion: string;
  quizOptions: QuizOption[];
  /** Scholarly Scrutiny Panel */
  howWeKnow: HowWeKnowPanel;
  connections: CrossConnection[];
}

export function buildBigHistoryLesson(spec: BigHistoryLessonSpec): Lesson {
  const practiceSpec = spec.practice ?? BIG_HISTORY_PRACTICE_BY_ID[spec.id];

  const steps: LessonStep[] = [
    {
      id: `${spec.id}-s1`,
      phase: 'Build & Discover',
      title: spec.investigateTitle,
      prompt: spec.investigatePrompt,
      insightCallout: spec.investigateCallout,
      widget: spec.investigateWidget,
    },
    {
      id: `${spec.id}-s2`,
      phase: 'Why It Works',
      title: spec.explainTitle,
      prompt: spec.explainPrompt,
      formulaReveal: {
        equation: spec.formulaEquation,
        caption: spec.formulaCaption,
      },
      workedExample: spec.workedExample,
      professorNote: {
        title: spec.professorNoteTitle,
        formula: spec.professorNoteFormula,
        body: spec.professorNoteBody,
        dimensionalOrEngineeringNote: spec.professorNoteValidity,
      },
      howWeKnow: spec.howWeKnow,
    },
  ];

  if (practiceSpec) {
    steps.push({
      id: `${spec.id}-s3-calc`,
      phase: 'Your Turn',
      title: practiceSpec.title,
      prompt: practiceSpec.prompt,
      mathInput: toBigHistoryMathInput(practiceSpec),
    });
  }

  steps.push({
    id: `${spec.id}-s3`,
    phase: 'Apply It',
    title: spec.quizTitle,
    prompt: spec.quizPrompt,
    quiz: {
      prompt: spec.quizQuestion,
      allowRetry: true,
      options: spec.quizOptions,
    },
  });

  return {
    id: spec.id,
    subjectId: 'bighistory',
    unitId: spec.unitId,
    track: 'course',
    courseCode: spec.courseCode,
    badgeLabel: spec.badgeLabel,
    centralQuestion: spec.centralQuestion,
    interactionSummary: spec.interactionSummary,
    observableOutcome: spec.observableOutcome,
    prerequisiteIds: spec.prerequisiteIds,
    title: spec.title,
    subtitle: spec.subtitle,
    durationMinutes: spec.durationMinutes,
    difficulty: spec.difficulty,
    learningObjectives: spec.learningObjectives,
    prerequisites: spec.prerequisites,
    standardsTag: spec.standardsTag,
    steps,
    connections: spec.connections,
    howWeKnow: spec.howWeKnow,
  };
}
