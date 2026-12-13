import type { Lesson } from '../../types/curriculum';
import { EE_MODULE_1_LESSONS } from './module1QuantitiesMeters';
import { EE_MODULE_2_LESSONS } from './module2DcCircuitsLoading';
import { EE_MODULE_3_LESSONS } from './module3TimeCircuits';
import { EE_MODULE_4_LESSONS } from './module4AcSignalsFilters';
import { EE_MODULE_5_LESSONS } from './module5DevicesEnergy';
import { EE_MODULE_6_LESSONS } from './module6MeasurementCapstone';

export interface EeCourseModule {
  id: string;
  number: number;
  shortLabel: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export const EE_COURSE_MODULES: EeCourseModule[] = [
  {
    id: 'ee-m1',
    number: 1,
    shortLabel: 'M1 Foundations',
    title: 'Charge, Voltage, Ohm’s Law & Safe Probing',
    summary:
      'Start from closed battery loops, why birds perch safely on high-voltage lines, wire geometry, Ohm’s Law & drift speed, resistor wattage, Wh battery runtime, prefixes & ground references, and safe multimeter probing.',
    lessons: EE_MODULE_1_LESSONS,
  },
  {
    id: 'ee-m2',
    number: 2,
    shortLabel: 'M2 DC Networks',
    title: 'DC Networks, Nodal Analysis & Loading',
    summary:
      'Master series/parallel reductions, KCL, KVL, nodal analysis & superposition, unloaded vs. loaded voltage dividers (Model Lesson E2.6), Thévenin equivalents, and systematic DC fault diagnosis.',
    lessons: EE_MODULE_2_LESSONS,
  },
  {
    id: 'ee-m3',
    number: 3,
    shortLabel: 'M3 Transients',
    title: 'Capacitors, Inductors & Time Transients',
    summary:
      'Build intuition for electric and magnetic energy storage (½CV², ½LI²), RC and RL time constants, t = 0⁺ to ∞ switching continuity, inductive kickback flyback diodes, debouncing, and rail decoupling.',
    lessons: EE_MODULE_3_LESSONS,
  },
  {
    id: 'ee-m4',
    number: 4,
    shortLabel: 'M4 AC & Filters',
    title: 'AC Signals, Impedance & Frequency Filters',
    summary:
      'Read sinusoids, RMS wall power, phase shifts, and complex impedance—then test RC low-pass and high-pass filters across time steps and frequency sweeps, culminating in RLC radio resonance.',
    lessons: EE_MODULE_4_LESSONS,
  },
  {
    id: 'ee-m5',
    number: 5,
    shortLabel: 'M5 Electronics',
    title: 'Semiconductors, Op-Amps & Power Conversion',
    summary:
      'Design with silicon diodes, LED ballast circuits, bridge rectifiers, cool MOSFET switches, biased amplifiers, op-amp feedback buffers (solving E2.6 loading), grid transformers, and DC motor back-EMF.',
    lessons: EE_MODULE_5_LESSONS,
  },
  {
    id: 'ee-m6',
    number: 6,
    shortLabel: 'M6 Instrumentation',
    title: 'Mixed-Signal Systems & Lake Station Capstone',
    summary:
      'Engineer sensor transfer curves, op-amp front ends, decibel SNR & spike rejection, Nyquist anti-aliasing, 2^N ADC quantization, log₂(N) half-split debugging, and the Odyssey Lake Station Capstone (E6.8).',
    lessons: EE_MODULE_6_LESSONS,
  },
];

export const EE_COURSE_LESSONS: Lesson[] = EE_COURSE_MODULES.flatMap((m) => m.lessons);

export const EE_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  EE_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);
