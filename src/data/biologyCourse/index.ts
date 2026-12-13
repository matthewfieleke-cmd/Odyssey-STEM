import type { Lesson } from '../../types/curriculum';
import { MODULE_1_CELLS_MEMBRANES } from './module1CellsMembranes';
import { MODULE_2_METABOLISM_CARBON } from './module2MetabolismCarbon';
import { MODULE_3_PLANT_PLUMBING_GROWTH } from './module3PlantPlumbingGrowth';
import { MODULE_4_DNA_INHERITANCE } from './module4DnaInheritance';
import { MODULE_5_GROWTH_DEVELOPMENT } from './module5GrowthDevelopment';
import { MODULE_6_PHYSIOLOGY_FEEDBACK } from './module6PhysiologyFeedback';
import { MODULE_7_EVOLUTION_ANCESTRY } from './module7EvolutionAncestry';
import { MODULE_8_ECOLOGY_CAPSTONE } from './module8EcologyCapstone';

export interface BiologyCourseModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  puzzleQuestion: string;
  summary: string;
  description: string;
  lessons: Lesson[];
}

export const BIOLOGY_COURSE_MODULES: BiologyCourseModule[] = [
  {
    id: 'bio-u1',
    number: 1,
    title: 'Cells & Membranes',
    subtitle: 'Boundaries, Osmosis & Endosymbiosis',
    puzzleQuestion: 'What do a bacterium, yeast, maple leaf, and robin share—and why doesn’t a pond cell burst?',
    summary:
      'Inspect cells across four kingdoms, test Pasteur’s swan-neck biogenesis controls, measure replicate osmosis trials, calculate surface-to-volume limits, watch active Paramecium pumps, read 400× leaf micrographs, and uncover endosymbiosis.',
    description:
      'Inspect cells across four kingdoms, test Pasteur’s swan-neck biogenesis controls, measure replicate osmosis trials, calculate surface-to-volume limits, watch active Paramecium pumps, read 400× leaf micrographs, and uncover endosymbiosis.',
    lessons: MODULE_1_CELLS_MEMBRANES,
  },
  {
    id: 'bio-u2',
    number: 2,
    title: 'Metabolism & Carbon',
    subtitle: 'Enzymes, Wood Carbon & Leaf Pigments',
    puzzleQuestion: 'Where did the carbon in a wooden spoon come from—and how can a seedling grow in total darkness?',
    summary:
      'Explore enzyme catalysis, trace wooden-spoon carbon from air CO₂ via ¹³C isotopes, solve the dark-sprouted bean mass paradox, investigate white Ghost Pipe, test fermentation, and decode autumn leaf colors.',
    description:
      'Explore enzyme catalysis, trace wooden-spoon carbon from air CO₂ via ¹³C isotopes, solve the dark-sprouted bean mass paradox, investigate white Ghost Pipe, test fermentation, and decode autumn leaf colors.',
    lessons: MODULE_2_METABOLISM_CARBON,
  },
  {
    id: 'bio-u3',
    number: 3,
    title: 'Plant Plumbing & Growth',
    subtitle: 'Stomata, Xylem, Cambium & Roots',
    puzzleQuestion: 'How does water climb a 30-meter maple without a heart—and how does a tree swallow a metal fence?',
    summary:
      'Balance leaf stomatal trade-offs, test xylem transpiration pull, read annual cambium rings, investigate night-breathing desert cacti, decode fence-swallowing trees, and inspect root-hair Casparian gates.',
    description:
      'Balance leaf stomatal trade-offs, test xylem transpiration pull, read annual cambium rings, investigate night-breathing desert cacti, decode fence-swallowing trees, and inspect root-hair Casparian gates.',
    lessons: MODULE_3_PLANT_PLUMBING_GROWTH,
  },
  {
    id: 'bio-u4',
    number: 4,
    title: 'DNA & Inheritance',
    subtitle: 'Codons, Division, Switches & Variation',
    puzzleQuestion: 'How do four DNA letters fold proteins—and why do genetically identical hydrangea clones bloom two colors?',
    summary:
      'Translate DNA codons into hemoglobin, contrast mitosis and meiosis, quantify Percivall Pott’s coal-soot carcinogenesis risk, inspect gene switches, connect Mendelian crosses to polygenic bell curves, and test clonal plasticity.',
    description:
      'Translate DNA codons into hemoglobin, contrast mitosis and meiosis, quantify Percivall Pott’s coal-soot carcinogenesis risk, inspect gene switches, connect Mendelian crosses to polygenic bell curves, and test clonal plasticity.',
    lessons: MODULE_4_DNA_INHERITANCE,
  },
  {
    id: 'bio-u5',
    number: 5,
    title: 'Growth & Development',
    subtitle: 'Morphogens, Auxin, Clocks & Apoptosis',
    puzzleQuestion: 'How does a plant bend toward light without eyes—and how were five fingers carved out of an embryonic paddle?',
    summary:
      'Map embryonic morphogen gradients, run Darwin’s auxin tip controls, count winter dormancy chill hours, test wind-sculpted oak clones, compare dark vs. sunlit beans, and sculpt digits via apoptosis.',
    description:
      'Map embryonic morphogen gradients, run Darwin’s auxin tip controls, count winter dormancy chill hours, test wind-sculpted oak clones, compare dark vs. sunlit beans, and sculpt digits via apoptosis.',
    lessons: MODULE_5_GROWTH_DEVELOPMENT,
  },
  {
    id: 'bio-u6',
    number: 6,
    title: 'Physiology & Feedback',
    subtitle: 'Homeostasis, Hormones, Nerves & O₂',
    puzzleQuestion: 'How does a robin stay 40 °C in winter snow—and how does blood unload 3× more O₂ in sprinting legs?',
    summary:
      'Trace negative feedback loops, inspect insulin/glucagon curves, compare fast axons with hormones, separate hummingbird torpor from hypothermia, test reflexes, and quantify the hemoglobin Bohr shift.',
    description:
      'Trace negative feedback loops, inspect insulin/glucagon curves, compare fast axons with hormones, separate hummingbird torpor from hypothermia, test reflexes, and quantify the hemoglobin Bohr shift.',
    lessons: MODULE_6_PHYSIOLOGY_FEEDBACK,
  },
  {
    id: 'bio-u7',
    number: 7,
    title: 'Evolution & Ancestry',
    subtitle: 'Selection, Homology & Genetic Drift',
    puzzleQuestion: 'Why do hands, bat wings, and whale flippers share bones—and how fast do finches and microbes evolve?',
    summary:
      'Guide an Ice Age herd through selection, compare tetrapod limb homology, simulate finch heritability and drift, track antibiotic resistance, test blind cavefish genetics, and reverse peppered moth camouflage.',
    description:
      'Guide an Ice Age herd through selection, compare tetrapod limb homology, simulate finch heritability and drift, track antibiotic resistance, test blind cavefish genetics, and reverse peppered moth camouflage.',
    lessons: MODULE_7_EVOLUTION_ANCESTRY,
  },
  {
    id: 'bio-u8',
    number: 8,
    title: 'Ecology & Field Notebook',
    subtitle: 'Decomposers, Cascades, K & Capstone',
    puzzleQuestion: 'Where do autumn leaves go, why does removing one sea star collapse a shore, and what sets carrying capacity?',
    summary:
      'Follow white-rot fungi cycling dead wood, solve park robin foraging clusters, trace 10% pyramids, climb Humboldt’s Mount Chimborazo climate zones, analyze Paine’s keystone sea stars, model S-curve carrying capacity K, map John Snow’s Broad Street cholera attack rates, and build your 3-Scale Field Notebook.',
    description:
      'Follow white-rot fungi cycling dead wood, solve park robin foraging clusters, trace 10% pyramids, climb Humboldt’s Mount Chimborazo climate zones, analyze Paine’s keystone sea stars, model S-curve carrying capacity K, map John Snow’s Broad Street cholera attack rates, and build your 3-Scale Field Notebook.',
    lessons: MODULE_8_ECOLOGY_CAPSTONE,
  },
];

export const BIOLOGY_COURSE_LESSONS: Lesson[] = BIOLOGY_COURSE_MODULES.flatMap(
  (module) => module.lessons
);

export const BIOLOGY_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  BIOLOGY_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);
