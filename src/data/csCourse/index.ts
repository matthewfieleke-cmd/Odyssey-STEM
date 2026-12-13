import type { Lesson, LessonProgressRecord } from '../../types/curriculum';
import { CS1_THINKING_LESSONS } from './cs1Thinking';
import { CS2_BITS_CRYPTO_LOGIC_LESSONS } from './cs2BitsCryptoLogic';
import { CS3_PYTHON_FOUNDATIONS_LESSONS } from './cs3PythonFoundations';
import { CS4_DATA_STRUCTURES_LESSONS } from './cs4DataStructures';
import { CS5_ALGORITHMS_COMPLEXITY_LESSONS } from './cs5AlgorithmsComplexity';
import { CS6_TREES_HEAPS_GRAPHS_LESSONS } from './cs6TreesHeapsGraphs';
import { CS7_PARADIGMS_THEORY_LESSONS } from './cs7ParadigmsTheory';
import { CS8_SYSTEMS_CAPSTONE_LESSONS } from './cs8SystemsCapstone';

export interface CsCourseModule {
  id: string;
  number: number;
  shortLabel: string;
  shortTitle: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export const CS_COURSE_MODULES: CsCourseModule[] = [
  {
    id: 'cs-m1',
    number: 1,
    shortLabel: 'Algorithmic Thinking',
    shortTitle: 'Algorithmic',
    title: 'Algorithmic Thinking & Exact Instructions',
    summary:
      'Command literal machines with unambiguous steps, trace state over time, react with conditionals, guarantee loop termination, and test invariants against counterexamples.',
    lessons: CS1_THINKING_LESSONS,
  },
  {
    id: 'cs-m2',
    number: 2,
    shortLabel: 'Bits, Crypto & Logic',
    shortTitle: 'Bits & Crypto',
    title: 'Bits, Encodings, Cryptography & Logic',
    summary:
      'Represent numbers, UTF-8 text, and RGB pixels in binary, crack Caesar ciphers, explore public-key cryptography, prove De Morgan’s laws, and catch floating-point traps.',
    lessons: CS2_BITS_CRYPTO_LOGIC_LESSONS,
  },
  {
    id: 'cs-m3',
    number: 3,
    shortLabel: 'Python Foundations',
    shortTitle: 'Python',
    title: 'Programming Foundations in Python',
    summary:
      'Master variables, types, short-circuit guards, for and while loops, pure functions, call-stack scope, and automated unit testing by stepping through live Python code.',
    lessons: CS3_PYTHON_FOUNDATIONS_LESSONS,
  },
  {
    id: 'cs-m4',
    number: 4,
    shortLabel: 'Data Structures',
    shortTitle: 'Structures',
    title: 'Linear & Hash Data Structures',
    summary:
      'Understand zero-indexed contiguous arrays, safe list filtering, aliasing and mutability, LIFO stacks, FIFO queues, and O(1) hash sets and dictionaries.',
    lessons: CS4_DATA_STRUCTURES_LESSONS,
  },
  {
    id: 'cs-m5',
    number: 5,
    shortLabel: 'Search, Sort & Big-O',
    shortTitle: 'Big-O & Sort',
    title: 'Searching, Sorting & Asymptotic Complexity',
    summary:
      'Compare O(n) scans against 5-reveal and billion-row binary search, trace recursive call stacks, contrast quadratic sorts with O(n log n) Merge Sort, and weigh time–space trade-offs.',
    lessons: CS5_ALGORITHMS_COMPLEXITY_LESSONS,
  },
  {
    id: 'cs-m6',
    number: 6,
    shortLabel: 'Trees, Heaps & Graphs',
    shortTitle: 'Trees & Graphs',
    title: 'Trees, Heaps & Graph Algorithms',
    summary:
      'Traverse folder and syntax trees, balance Binary Search Trees, schedule urgency with array-backed Binary Heaps, and route networks with BFS, DFS, and Dijkstra’s algorithm.',
    lessons: CS6_TREES_HEAPS_GRAPHS_LESSONS,
  },
  {
    id: 'cs-m7',
    number: 7,
    shortLabel: 'Paradigms & Theory',
    shortTitle: 'Theory & DP',
    title: 'Algorithm Paradigms & Theory of Computation',
    summary:
      'Know when greedy choices fail, tame exponential recursion with memoization and bottom-up Dynamic Programming, prune search trees, trace DFAs, and meet P vs. NP and Turing’s Halting Problem.',
    lessons: CS7_PARADIGMS_THEORY_LESSONS,
  },
  {
    id: 'cs-m8',
    number: 8,
    shortLabel: 'Systems & Capstone',
    shortTitle: 'Systems',
    title: 'Systems, Networks & Field Station Capstone',
    summary:
      'Debug by bisection, validate dirty boundary inputs, exploit 64-byte CPU cache lines, prevent concurrency race conditions, trace DNS/TCP/HTTP pipelines, and build the Odyssey Field Station Capstone.',
    lessons: CS8_SYSTEMS_CAPSTONE_LESSONS,
  },
];

export const CS_COURSE_LESSONS: Lesson[] = CS_COURSE_MODULES.flatMap((m) => m.lessons);

export const CS_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  CS_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextCsCourseLesson(
  completedMap: Record<string, LessonProgressRecord | undefined>
): Lesson {
  return (
    CS_COURSE_LESSONS.find((l) => !completedMap[l.id]?.completed) ??
    CS_COURSE_LESSONS[0]
  );
}
