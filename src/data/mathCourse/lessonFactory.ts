import type {
  CrossConnection,
  HowWeKnowPanel,
  Lesson,
  LessonStep,
  MathInputQuestion,
  ProfessorNote,
  QuizQuestion,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export interface MathCourseLessonSpec {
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
  tryFirst?: {
    title: string;
    prompt: string;
    insightCallout?: string;
    widget?: WidgetConfig;
    quiz?: QuizQuestion;
    mathInput?: MathInputQuestion;
  };
  buildDiscover: {
    title: string;
    prompt: string;
    widget: WidgetConfig;
    insightCallout?: string;
    professorNote?: ProfessorNote;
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
    formulaReveal?: { equation: string; caption: string };
    workedExample: WorkedExample;
    goDeeper: ProfessorNote;
  };
  yourTurn: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    mathInput?: MathInputQuestion;
    quiz?: QuizQuestion;
  };
  applyIt: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    mathInput?: MathInputQuestion;
    quiz?: QuizQuestion;
    goDeeper?: ProfessorNote;
  };
  connections: CrossConnection[];
  howWeKnow?: HowWeKnowPanel;
}

export function buildMathCourseLesson(spec: MathCourseLessonSpec): Lesson {
  const steps: LessonStep[] = [];

  if (spec.tryFirst) {
    steps.push({
      id: `${spec.id}-s0`,
      phase: 'Try First',
      title: spec.tryFirst.title,
      prompt: spec.tryFirst.prompt,
      insightCallout: spec.tryFirst.insightCallout,
      widget: spec.tryFirst.widget,
      quiz: spec.tryFirst.quiz,
      mathInput: spec.tryFirst.mathInput,
    });
  }

  steps.push({
    id: `${spec.id}-s1`,
    phase: 'Build & Discover',
    title: spec.buildDiscover.title,
    prompt: spec.buildDiscover.prompt,
    widget: spec.buildDiscover.widget,
    insightCallout: spec.buildDiscover.insightCallout,
    professorNote: spec.buildDiscover.professorNote,
  });

  if (spec.extraDiscover) {
    steps.push({
      id: `${spec.id}-${spec.extraDiscover.idSuffix ?? 's1b'}`,
      phase: 'Interactive Exploration',
      title: spec.extraDiscover.title,
      prompt: spec.extraDiscover.prompt,
      widget: spec.extraDiscover.widget,
      insightCallout: spec.extraDiscover.insightCallout,
    });
  }

  steps.push(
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
      mathInput: spec.yourTurn.mathInput,
      quiz: spec.yourTurn.quiz,
    },
    {
      id: `${spec.id}-s4`,
      phase: 'Apply It',
      title: spec.applyIt.title,
      prompt: spec.applyIt.prompt,
      widget: spec.applyIt.widget,
      mathInput: spec.applyIt.mathInput,
      quiz: spec.applyIt.quiz,
      professorNote: spec.applyIt.goDeeper,
    }
  );

  return {
    id: spec.id,
    subjectId: 'math',
    unitId: spec.unitId,
    track: 'course',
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
    howWeKnow: spec.howWeKnow,
  };
}
