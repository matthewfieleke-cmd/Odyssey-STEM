import type { Lesson } from '../../types/curriculum';
import { CHEM_MODULE_1_LESSONS } from './module1MatterMeasurement';
import { CHEM_MODULE_2_LESSONS } from './module2AtomsPeriodic';
import { CHEM_MODULE_3_LESSONS } from './module3BondingProperties';
import { CHEM_MODULE_4_LESSONS } from './module4QuantitiesReactions';
import { CHEM_MODULE_5_LESSONS } from './module5GasesSolutions';
import { CHEM_MODULE_6_LESSONS } from './module6ReactionsEquilibriumCapstone';

export interface ChemistryCourseModuleMeta {
  id: string;
  number: number;
  title: string;
  shortLabel: string;
  summary: string;
  lessons: Lesson[];
}

export const CHEMISTRY_COURSE_MODULES: ChemistryCourseModuleMeta[] = [
  {
    id: 'chem-m1',
    number: 1,
    title: 'Matter & Measurement',
    shortLabel: 'M1 Matter',
    summary:
      'Move across observable phenomena, particles, and chemical symbols while mastering phases, density fingerprints, physical vs chemical changes, separation strategies, and conservation of mass.',
    lessons: CHEM_MODULE_1_LESSONS,
  },
  {
    id: 'chem-m2',
    number: 2,
    title: 'Atoms & the Periodic Table',
    shortLabel: 'M2 Atoms',
    summary:
      'Build atoms from protons, neutrons, and electrons, account for isotopes and ion charges, and read valence shells and periodic trends to predict real ionic formulas.',
    lessons: CHEM_MODULE_2_LESSONS,
  },
  {
    id: 'chem-m3',
    number: 3,
    title: 'Bonding & Properties',
    shortLabel: 'M3 Bonding',
    summary:
      'Connect ionic, covalent, and metallic bonding, VSEPR molecular shape, polarity, and intermolecular attractions to boiling points, conductivity, and unknown-substance detective labs.',
    lessons: CHEM_MODULE_3_LESSONS,
  },
  {
    id: 'chem-m4',
    number: 4,
    title: 'Chemical Quantities & Reactions',
    shortLabel: 'M4 Reactions',
    summary:
      'Repair particle diagrams for atom and charge conservation, balance equations systematically, count invisible particles with moles and molar mass, and solve limiting-reactant stoichiometry.',
    lessons: CHEM_MODULE_4_LESSONS,
  },
  {
    id: 'chem-m5',
    number: 5,
    title: 'Gases & Solutions',
    shortLabel: 'M5 Solutions',
    summary:
      'Link molecular collisions to gas laws (PV = nRT), contrast ionic vs molecular dissolving, read solubility curves, and master molarity, dilution, electrolyte conductivity, and precipitation.',
    lessons: CHEM_MODULE_5_LESSONS,
  },
  {
    id: 'chem-m6',
    number: 6,
    title: 'Kinetics, Equilibrium, Acids/Bases, Redox & Capstone',
    shortLabel: 'M6 Kinetics/Eq',
    summary:
      'Investigate reaction energy, catalysts, dynamic crystal equilibrium (Model Lesson C6.4), Le Chatelier shifts, logarithmic pH, redox electron transfer, and the Odyssey Lake Station Capstone (C6.8).',
    lessons: CHEM_MODULE_6_LESSONS,
  },
];

export const CHEMISTRY_COURSE_LESSONS: Lesson[] = CHEMISTRY_COURSE_MODULES.flatMap(
  (m) => m.lessons
);

export const CHEMISTRY_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  CHEMISTRY_COURSE_LESSONS.map((l) => [l.id, l])
);

export function getNextChemistryCourseLesson(currentLessonId: string): Lesson | undefined {
  const idx = CHEMISTRY_COURSE_LESSONS.findIndex((l) => l.id === currentLessonId);
  if (idx < 0 || idx + 1 >= CHEMISTRY_COURSE_LESSONS.length) return undefined;
  return CHEMISTRY_COURSE_LESSONS[idx + 1];
}
