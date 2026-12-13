import type {
  CrossConnection,
  Lesson,
  LessonStep,
  MathInputQuestion,
  ProfessorNote,
  QuizQuestion,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export type CeMathInputSpec =
  | MathInputQuestion
  | {
      prompt: string;
      correctAnswer: number | string;
      tolerance?: number;
      unit?: string;
      hint: string;
      explanation: string;
      placeholder?: string;
    };

function toMathInputQuestion(input?: CeMathInputSpec): MathInputQuestion | undefined {
  if (!input) return undefined;
  if ('acceptedAnswers' in input) return input;
  return {
    prompt: input.prompt,
    acceptedAnswers: [String(input.correctAnswer)],
    tolerance: input.tolerance,
    unitSuffix: input.unit,
    placeholder: input.placeholder,
    hint: input.hint,
    successFeedback: input.explanation,
    fallbackFeedback: `Not quite yet — ${input.hint}`,
  };
}

export interface CeCourseLessonSpec {
  id: string;
  courseCode: string;
  unitId: string;
  title: string;
  centralQuestion: string;
  observableOutcome: string;
  interactionSummary: string;
  prerequisiteIds: string[];
  prerequisites: string[];
  durationMinutes?: number;
  difficulty?: 'Foundational' | 'Intermediate' | 'Honors';
  standardsTag: string;
  badgeLabel?: string;
  buildDiscover: {
    title: string;
    prompt: string;
    widget: WidgetConfig;
    insightCallout?: string;
    professorNote?: ProfessorNote;
  };
  whyItWorks: {
    title: string;
    prompt: string;
    formulaReveal: { equation: string; caption: string };
    workedExample: WorkedExample;
    goDeeper: ProfessorNote;
  };
  yourTurn: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    mathInput?: CeMathInputSpec;
    quiz?: QuizQuestion;
  };
  applyIt: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    mathInput?: CeMathInputSpec;
    quiz?: QuizQuestion;
    goDeeper?: ProfessorNote;
  };
  connections: CrossConnection[];
}

export function buildCeCourseLesson(spec: CeCourseLessonSpec): Lesson {
  const steps: LessonStep[] = [
    {
      id: `${spec.id}-s1`,
      phase: 'Build & Discover',
      title: spec.buildDiscover.title,
      prompt: spec.buildDiscover.prompt,
      widget: spec.buildDiscover.widget,
      insightCallout: spec.buildDiscover.insightCallout,
      professorNote: spec.buildDiscover.professorNote,
    },
    {
      id: `${spec.id}-s2`,
      phase: 'Why It Works',
      title: spec.whyItWorks.title,
      prompt: spec.whyItWorks.prompt,
      formulaReveal: spec.whyItWorks.formulaReveal,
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
      quiz: spec.yourTurn.quiz,
    },
    {
      id: `${spec.id}-s4`,
      phase: 'Apply It',
      title: spec.applyIt.title,
      prompt: spec.applyIt.prompt,
      widget: spec.applyIt.widget,
      mathInput: toMathInputQuestion(spec.applyIt.mathInput),
      quiz: spec.applyIt.quiz,
      professorNote: spec.applyIt.goDeeper,
    },
  ];

  return {
    id: spec.id,
    subjectId: 'ce',
    unitId: spec.unitId,
    track: 'course',
    badgeLabel: spec.badgeLabel ?? spec.courseCode,
    courseCode: spec.courseCode,
    centralQuestion: spec.centralQuestion,
    interactionSummary: spec.interactionSummary,
    observableOutcome: spec.observableOutcome,
    prerequisiteIds: spec.prerequisiteIds,
    title: spec.title,
    subtitle: spec.centralQuestion,
    durationMinutes: spec.durationMinutes ?? 6,
    difficulty: spec.difficulty ?? 'Foundational',
    standardsTag: spec.standardsTag,
    prerequisites: spec.prerequisites,
    learningObjectives: [
      spec.observableOutcome,
      `Answer: ${spec.centralQuestion}`,
    ],
    steps,
    connections: spec.connections,
  };
}
