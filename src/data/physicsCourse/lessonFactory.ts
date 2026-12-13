import type {
  CrossConnection,
  HowWeKnowPanel,
  Lesson,
  LessonStep,
  MathInputQuestion,
  ProfessorNote,
  QuizOption,
  QuizQuestion,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export type PhysicsMathInputSpec =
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

function toMathInputQuestion(input?: PhysicsMathInputSpec): MathInputQuestion | undefined {
  if (!input) return undefined;
  if ('acceptedAnswers' in input && 'successFeedback' in input) {
    return {
      ...input,
      placeholder: undefined,
    };
  }
  return {
    prompt: input.prompt,
    acceptedAnswers: input.acceptedAnswers ?? [String(input.correctAnswer)],
    tolerance: input.tolerance,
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

export interface PhysicsCourseSpec {
  id: string;
  courseCode: string; // e.g., "P1.1"
  unitId: string; // e.g., "phys-m1"
  track?: 'course' | 'flagship' | 'explorer';
  title: string;
  subtitle: string;
  badgeLabel?: string;
  durationMinutes?: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Honors';
  standardsTag: string;
  prerequisiteIds: string[];
  prerequisites: string[];
  centralQuestion: string;
  interactionSummary: string;
  observableOutcome: string;
  buildDiscover: {
    title: string;
    prompt: string;
    widget: WidgetConfig;
    insightCallout?: string;
  };
  extraDiscover?: {
    idSuffix?: string;
    title: string;
    prompt: string;
    widget: WidgetConfig;
    insightCallout?: string;
  };
  whyItWorks: {
    title: string;
    prompt: string;
    equation: string;
    equationCaption: string;
    workedExample: WorkedExample;
    goDeeper: ProfessorNote;
  };
  yourTurn: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    mathInput?: PhysicsMathInputSpec;
    quiz?: QuizQuestion;
    quizPrompt?: string;
    options?: QuizOption[];
  };
  applyIt: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    mathInput?: PhysicsMathInputSpec;
    quiz?: QuizQuestion;
    quizPrompt?: string;
    options?: QuizOption[];
    goDeeper?: ProfessorNote;
  };
  connections?: CrossConnection[];
  howWeKnow?: HowWeKnowPanel;
}

function resolveQuiz(block: {
  quiz?: QuizQuestion;
  quizPrompt?: string;
  options?: QuizOption[];
}): QuizQuestion | undefined {
  if (block.quiz) return block.quiz;
  if (block.quizPrompt && block.options) {
    return {
      prompt: block.quizPrompt,
      options: block.options,
      allowRetry: true,
    };
  }
  return undefined;
}

export function buildPhysicsCourseLesson(spec: PhysicsCourseSpec): Lesson {
  const steps: LessonStep[] = [
    {
      id: `${spec.id}-s1`,
      phase: 'Build & Discover',
      title: spec.buildDiscover.title,
      prompt: spec.buildDiscover.prompt,
      widget: spec.buildDiscover.widget,
      insightCallout: spec.buildDiscover.insightCallout,
    },
    ...(spec.extraDiscover
      ? [
          {
            id: `${spec.id}-${spec.extraDiscover.idSuffix ?? 's1b'}`,
            phase: 'Interactive Exploration' as const,
            title: spec.extraDiscover.title,
            prompt: spec.extraDiscover.prompt,
            widget: spec.extraDiscover.widget,
            insightCallout: spec.extraDiscover.insightCallout,
          },
        ]
      : []),
    {
      id: `${spec.id}-s2`,
      phase: 'Why It Works',
      title: spec.whyItWorks.title,
      prompt: spec.whyItWorks.prompt,
      formulaReveal: {
        equation: spec.whyItWorks.equation,
        caption: spec.whyItWorks.equationCaption,
      },
      workedExample: spec.whyItWorks.workedExample,
      professorNote: spec.whyItWorks.goDeeper,
    },
    {
      id: `${spec.id}-s3`,
      phase: 'Your Turn',
      title: spec.yourTurn.title,
      prompt: spec.yourTurn.prompt,
      widget: spec.yourTurn.widget,
      mathInput: toMathInputQuestion(spec.yourTurn.mathInput),
      quiz: resolveQuiz(spec.yourTurn),
    },
    {
      id: `${spec.id}-s4`,
      phase: 'Apply It',
      title: spec.applyIt.title,
      prompt: spec.applyIt.prompt,
      widget: spec.applyIt.widget,
      mathInput: toMathInputQuestion(spec.applyIt.mathInput),
      quiz: resolveQuiz(spec.applyIt),
      professorNote: spec.applyIt.goDeeper,
    },
  ];

  return {
    id: spec.id,
    subjectId: 'physics',
    unitId: spec.unitId,
    track: spec.track ?? 'course',
    badgeLabel: spec.badgeLabel ?? spec.courseCode,
    courseCode: spec.courseCode,
    centralQuestion: spec.centralQuestion,
    interactionSummary: spec.interactionSummary,
    observableOutcome: spec.observableOutcome,
    prerequisiteIds: spec.prerequisiteIds,
    title: spec.title,
    subtitle: spec.subtitle,
    durationMinutes: spec.durationMinutes ?? 6,
    difficulty: spec.difficulty,
    learningObjectives: [
      spec.observableOutcome,
      `Answer: ${spec.centralQuestion}`,
    ],
    prerequisites: spec.prerequisites,
    standardsTag: spec.standardsTag,
    steps,
    connections: spec.connections ?? [
      {
        targetSubjectId: 'math',
        targetConcept: 'Derivatives, Slopes & Accumulated Area',
        bridgeTitle: 'Physical Laws Are Written in Slopes and Areas',
        explanation:
          'Velocity is the slope of position, acceleration is the slope of velocity, and displacement or work is the area accumulated underneath a curve.',
        targetLessonId: 'math-derivative',
      },
    ],
    howWeKnow: spec.howWeKnow,
  };
}
