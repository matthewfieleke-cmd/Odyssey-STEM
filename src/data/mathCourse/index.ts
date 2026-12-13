import type { Lesson } from '../../types/curriculum';
import { M1_NUMBER_SENSE_LESSONS } from './m1NumberSense';
import { M2_ALGEBRA_LINEAR_LESSONS } from './m2AlgebraLinear';
import { M3_GEOMETRY_SPATIAL_LESSONS } from './m3GeometrySpatial';
import { M4_FUNCTIONS_QUADRATICS_LESSONS } from './m4FunctionsQuadratics';
import { M5_EXPONENTIALS_LOGS_LESSONS } from './m5ExponentialsLogs';
import { M6_TRIG_VECTORS_LESSONS } from './m6TrigVectors';
import { MC_BIRTH_OF_CALCULUS_LESSONS } from './m7BirthOfCalculus';
import { M7_CALCULUS_LESSONS } from './m7Calculus';
import { M8_PROB_STATS_MATRICES_LESSONS } from './m8ProbStatsMatrices';

export interface MathCourseModuleMeta {
  id: string;
  number: number;
  shortLabel: string;
  title: string;
  summary: string;
  keyMilestone: string;
  lessons: Lesson[];
}

export const MATH_COURSE_MODULES: MathCourseModuleMeta[] = [
  {
    id: 'math-m1',
    number: 1,
    shortLabel: 'Numbers & Ratios',
    title: 'Number Sense, Fractions & Proportional Reasoning',
    summary:
      'Base-10 place value, primes, fraction common units, fraction multiplication/division, ratios, percentages, signed integers, and scientific notation.',
    keyMilestone:
      'Reason effortlessly with whole numbers, fractions, percentages, negative numbers, and powers of 10 from structure rather than rote rules.',
    lessons: M1_NUMBER_SENSE_LESSONS,
  },
  {
    id: 'math-m2',
    number: 2,
    shortLabel: 'Algebra & Linear Systems',
    title: 'Algebraic Thinking, Linear Equations & Systems',
    summary:
      'Variables, area-model distributive law, balance-scale equations, multi-step literal equations, inequalities, slope as rate of change, lines, and 2×2 linear systems.',
    keyMilestone:
      'Translate real-world relationships fluently among algebraic equations, tables, and intersecting coordinate lines.',
    lessons: M2_ALGEBRA_LINEAR_LESSONS,
  },
  {
    id: 'math-m3',
    number: 3,
    shortLabel: 'Geometry & Space',
    title: 'Geometry, Similarity & Spatial Reasoning',
    summary:
      'Parallel-line angle invariants, dissection areas, circles and π, fixed-perimeter optimization, 3D volume/Cavalieri, similarity k²/k³ scaling, and the Pythagorean distance formula.',
    keyMilestone:
      'Prove geometric and spatial formulas visually from dissection, scaling laws, and right-triangle invariants.',
    lessons: M3_GEOMETRY_SPATIAL_LESSONS,
  },
  {
    id: 'math-m4',
    number: 4,
    shortLabel: 'Functions & Quadratics',
    title: 'Functions, Quadratics & Polynomials',
    summary:
      'Functions, domain/range, inverse reflections, vertex transformations, factoring, completing the square, discriminant & complex numbers, higher-degree polynomials, and rational asymptotes.',
    keyMilestone:
      'Predict the roots, turning points, symmetry, and asymptotes of nonlinear algebraic functions before plotting a single point.',
    lessons: M4_FUNCTIONS_QUADRATICS_LESSONS,
  },
  {
    id: 'math-m5',
    number: 5,
    shortLabel: 'Exponentials & Logs',
    title: 'Exponentials, Logarithms & Sequences',
    summary:
      '42-fold exponential doubling, continuous growth and Euler’s number e, half-life decay, logarithms as inverse exponents, log laws, scientific log scales (pH, dB), and infinite geometric series.',
    keyMilestone:
      'Master multiplicative growth, continuous base-e processes, logarithmic inversion, and convergent infinite sums.',
    lessons: M5_EXPONENTIALS_LOGS_LESSONS,
  },
  {
    id: 'math-m6',
    number: 6,
    shortLabel: 'Trig, Waves & Vectors',
    title: 'Trigonometry, Periodic Waves & Vectors',
    summary:
      'Right-triangle similarity ratios, radian arc-length measure, full four-quadrant unit circle, sinusoidal wave modeling, Pythagorean/addition identities, Law of Sines/Cosines, and 2D vectors & dot products.',
    keyMilestone:
      'Model circular rotation, periodic oscillations, non-right triangles, and multi-dimensional vector projections.',
    lessons: M6_TRIG_VECTORS_LESSONS,
  },
  {
    id: 'math-mc',
    number: 7,
    shortLabel: 'The Birth of Calculus',
    title: 'The Birth of Calculus: Zeno to Newton & Leibniz',
    summary:
      'Zeno’s halving room & Achilles limit, the Frozen Arrow 0/0 crisis, Newton’s 1666 plague-year fluxions & Apple-to-Moon 1/r² orbit, Leibniz’s dy/dx & Royal Society feud, and Archimedes’ polygons vs. the Slope–Area Machine.',
    keyMilestone:
      'Experience the 2,100-year scientific detective story that forced humanity to invent limits, derivatives, differential notation, and the Fundamental Theorem.',
    lessons: MC_BIRTH_OF_CALCULUS_LESSONS,
  },
  {
    id: 'math-m7',
    number: 8,
    shortLabel: 'Calculus: Rates & Area',
    title: 'Calculus: Limits, Derivatives & Integrals',
    summary:
      'Graphical and 0/0 limits, continuity and IVT, shrinking secants to derivatives, power/exponential/trig rules, product & chain rules, optimization & concavity, Riemann sums, and the Fundamental Theorem of Calculus.',
    keyMilestone:
      'Unite instantaneous rates of change with accumulated curved area via 1st-year university differential and integral calculus.',
    lessons: M7_CALCULUS_LESSONS,
  },
  {
    id: 'math-m8',
    number: 9,
    shortLabel: 'Prob, Stats & Matrices',
    title: 'Probability, Statistics & Linear Algebra Foundations',
    summary:
      'Skew and outlier robustness, standard deviation and sampling bias, combinatorics, conditional probability and Bayes’ Theorem, expected value, Normal Z-scores and CLT, 2×2 matrix transformations & determinants, and university capstone.',
    keyMilestone:
      'Reason rigorously under uncertainty, update beliefs with Bayes’ rule, transform 2D space with matrices, and synthesize STEM models.',
    lessons: M8_PROB_STATS_MATRICES_LESSONS,
  },
];

export const MATH_COURSE_LESSONS: Lesson[] = MATH_COURSE_MODULES.flatMap(
  (mod) => mod.lessons
);

export const MATH_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  MATH_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextMathCourseLesson(
  completedLessonIds: Record<string, { completed?: boolean } | undefined>
): Lesson {
  return (
    MATH_COURSE_LESSONS.find((lesson) => !completedLessonIds[lesson.id]?.completed) ??
    MATH_COURSE_LESSONS[0]
  );
}
