import { MATH_CS_CE_EXPLORE_GOALS } from './mathCsCeGoals';
import { EE_PHYS_CHEM_BIO_EXPLORE_GOALS } from './eePhysChemBioGoals';
import { BIG_HISTORY_EXPLORE_GOALS } from './bigHistoryGoals';

/**
 * Complete registry of bespoke, plain-language upfront Goals for every interactive
 * Build & Discover slide across all 8 subjects (412 interactive steps across 406 lessons).
 */
export const EXPLORE_GOALS: Record<string, string> = {
  ...MATH_CS_CE_EXPLORE_GOALS,
  ...EE_PHYS_CHEM_BIO_EXPLORE_GOALS,
  ...BIG_HISTORY_EXPLORE_GOALS,
};

export function getExploreGoal(stepId: string): string | undefined {
  return EXPLORE_GOALS[stepId];
}
