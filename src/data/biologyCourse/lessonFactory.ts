import type {
  CrossConnection,
  HowWeKnowPanel,
  Lesson,
  LessonStep,
  MathInputQuestion,
  QuizOption,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export type BiologyMathInputSpec =
  | MathInputQuestion
  | {
      prompt: string;
      correctAnswer: number | string;
      acceptedAnswers?: string[];
      tolerance?: number;
      unit?: string;
      hint: string;
      explanation: string;
      misconceptions?: {
        value: string;
        feedback: string;
      }[];
    };

export function toBiologyMathInput(input: BiologyMathInputSpec): MathInputQuestion {
  if ('acceptedAnswers' in input && 'successFeedback' in input) {
    return {
      ...input,
      placeholder: undefined,
    };
  }
  return {
    prompt: input.prompt,
    placeholder: undefined,
    acceptedAnswers: input.acceptedAnswers ?? [String(input.correctAnswer)],
    tolerance: input.tolerance ?? 0.05,
    unitSuffix: input.unit,
    hint: input.hint,
    misconceptions: input.misconceptions?.map((m) => ({
      match: m.value,
      feedback: m.feedback,
    })),
    successFeedback: input.explanation,
    fallbackFeedback: `Not quite yet — ${input.hint}`,
  };
}

export interface BiologyLessonSpec {
  id: string;
  unitId: string;
  track?: 'course' | 'flagship' | 'explorer';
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
  /** Step 3: Your Turn (Blank Numeric Input + Built-In MathKeypad) */
  practiceTitle: string;
  practicePrompt: string;
  mathInput: BiologyMathInputSpec;
  /** Step 4: Apply It (4-Option Diagnostic Quiz) */
  quizTitle: string;
  quizPrompt: string;
  quizQuestion: string;
  quizOptions: QuizOption[];
  /** Scholarly Scrutiny & Analogy Limits */
  howWeKnow: HowWeKnowPanel;
  connections: CrossConnection[];
}

export function buildBiologyLesson(spec: BiologyLessonSpec): Lesson {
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
    {
      id: `${spec.id}-s3`,
      phase: 'Your Turn',
      title: spec.practiceTitle,
      prompt: spec.practicePrompt,
      mathInput: toBiologyMathInput(spec.mathInput),
    },
    {
      id: `${spec.id}-s4`,
      phase: 'Apply It',
      title: spec.quizTitle,
      prompt: spec.quizPrompt,
      quiz: {
        prompt: spec.quizQuestion,
        allowRetry: true,
        options: spec.quizOptions,
      },
    },
  ];

  return {
    id: spec.id,
    subjectId: 'biology',
    unitId: spec.unitId,
    track: spec.track ?? 'course',
    courseCode: spec.courseCode,
    badgeLabel: spec.badgeLabel ?? spec.courseCode,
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
