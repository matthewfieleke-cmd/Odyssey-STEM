import type { Lesson } from '../../types/curriculum';
import { CE_MODULE_1_LESSONS } from './ce1SignalsTransistors';
import { CE_MODULE_2_LESSONS } from './ce2BinaryLogicMinimizing';
import { CE_MODULE_3_LESSONS } from './ce3AddersMuxAlu';
import { CE_MODULE_4_LESSONS } from './ce4SequentialTimingFsm';
import { CE_MODULE_5_LESSONS } from './ce5MemoryBusesIsa';
import { CE_MODULE_6_LESSONS } from './ce6SingleCycleCpu';
import { CE_MODULE_7_LESSONS } from './ce7PipeliningCachesVm';
import { CE_MODULE_8_LESSONS } from './ce8EmbeddedCapstone';

export interface CeCourseModuleMeta {
  id: string;
  number: number;
  shortLabel: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export const CE_COURSE_MODULES: CeCourseModuleMeta[] = [
  {
    id: 'ce-m1',
    number: 1,
    shortLabel: 'CE1 Signals',
    title: 'Signals, Thresholds & CMOS Transistors',
    summary:
      'Trace closed return loops, Ohm’s Law thermal budgets, sensor dividers, noise margins, MOSFET inverters, and near-zero-idle complementary CMOS networks.',
    lessons: CE_MODULE_1_LESSONS,
  },
  {
    id: 'ce-m2',
    number: 2,
    shortLabel: 'CE2 Logic',
    title: 'Binary, Boolean Algebra & Gate Minimization',
    summary:
      'Master unsigned hex nibbles, signed two’s complement, vault interlocks, XOR parity, universal NAND synthesis, Sum-of-Products, and Karnaugh Maps.',
    lessons: CE_MODULE_2_LESSONS,
  },
  {
    id: 'ce-m3',
    number: 3,
    shortLabel: 'CE3 ALU',
    title: 'Adders, Multiplexers & ALU Design',
    summary:
      'Wire Half-Adders, ripple-carry Full-Adders, overflow sizing, unified two’s complement subtractors, MUXes, one-hot decoders, and a complete status-flagged ALU.',
    lessons: CE_MODULE_3_LESSONS,
  },
  {
    id: 'ce-m4',
    number: 4,
    shortLabel: 'CE4 Sequential',
    title: 'Flip-Flops, Timing Paths & State Machines',
    summary:
      'Add bistable feedback and clocks to build D flip-flops, Load-Enable registers, static timing F_max, synchronizers, frequency dividers, and Moore/Mealy FSMs.',
    lessons: CE_MODULE_4_LESSONS,
  },
  {
    id: 'ce-m5',
    number: 5,
    shortLabel: 'CE5 Memory & ISA',
    title: 'Memory Arrays, Buses & Instruction Sets',
    summary:
      'Organize 2ᴬ×W RAM, compare 6T SRAM vs. 1T1C DRAM vs. Flash, arbitrate buses and register files, and design stored-program ISAs, addressing modes, and stacks.',
    lessons: CE_MODULE_5_LESSONS,
  },
  {
    id: 'ce-m6',
    number: 6,
    shortLabel: 'CE6 CPU Core',
    title: 'Building & Programming a Single-Cycle CPU',
    summary:
      'Connect PC, IR, Register File, ALU, and RAM; micro-step Fetch–Decode–Execute; synthesize the Control Unit; run branches/loops; and compile code to hex.',
    lessons: CE_MODULE_6_LESSONS,
  },
  {
    id: 'ce-m7',
    number: 7,
    shortLabel: 'CE7 Architecture',
    title: 'Pipelining, Caches, Virtual Memory & Parallelism',
    summary:
      'Apply the Iron Law, build a 5-stage forwarded pipeline with branch prediction, simulate Tag·Index·Offset caches and TLB virtual memory, and test Amdahl’s Law.',
    lessons: CE_MODULE_7_LESSONS,
  },
  {
    id: 'ce-m8',
    number: 8,
    shortLabel: 'CE8 Embedded',
    title: 'Embedded I/O, Power Wall & Hardware Capstone',
    summary:
      'Interface MMIO buses, Nyquist ADCs, PWM timers, ring buffers, and hardware interrupts; half-split PCB faults; analyze DVFS/AI accelerators; and ship the Field Station.',
    lessons: CE_MODULE_8_LESSONS,
  },
];

export const CE_COURSE_LESSONS: Lesson[] = CE_COURSE_MODULES.flatMap((m) => m.lessons);

export const CE_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  CE_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextCeCourseLesson(currentLessonId: string): Lesson | undefined {
  const idx = CE_COURSE_LESSONS.findIndex((l) => l.id === currentLessonId);
  if (idx === -1 || idx + 1 >= CE_COURSE_LESSONS.length) return undefined;
  return CE_COURSE_LESSONS[idx + 1];
}
