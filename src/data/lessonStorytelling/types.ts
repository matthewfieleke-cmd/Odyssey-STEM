export interface FoundationalPrincipleItem {
  /** Short, natural human title (never ending with a dangling preposition, never duplicating start of explanation) */
  title: string;
  /** Clear, plain-language explanation of the governing principle and why it works */
  explanation: string;
}

export interface LessonNarrativeEntry {
  /** Vivid, human scene/story title */
  storyTitle: string;
  /** Engaging real-world, historical, or everyday story hook */
  storyHook: string;
  /** Appropriate context: why this matters & how it fits into everyday life and surrounding ideas */
  contextWhyItMatters: string;
  /** Starting from the basics: crystal-clear, jargon-free explanation of the concept from scratch */
  basicsPlainLanguage: string;
  /** Three clear, named foundational principles that govern this concept */
  foundationalPrinciples: [
    FoundationalPrincipleItem,
    FoundationalPrincipleItem,
    FoundationalPrincipleItem,
  ];
  /** Closes the opening story loop at the end of the lesson */
  storyResolution: string;
}

export type LessonNarrativeRegistry = Record<string, LessonNarrativeEntry>;
