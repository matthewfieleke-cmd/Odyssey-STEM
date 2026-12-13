import type { WorkedExample } from '../../types/curriculum';

export interface ScholarlyEntry {
  seminarTitle: string;
  formalEquation: string;
  seminarInsight: string;
  validityNote: string;
  formulaReveal?: {
    equation: string;
    caption: string;
  };
  workedExample?: WorkedExample;
}

export type ScholarlyRegistry = Record<string, ScholarlyEntry>;
