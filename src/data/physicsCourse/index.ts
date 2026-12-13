import type { Lesson } from '../../types/curriculum';
import { MODULE_1_MEASUREMENT_MOTION } from './module1MeasurementMotion';
import { MODULE_2_FORCES_INTERACTIONS } from './module2ForcesInteractions';
import { MODULE_3_ENERGY_MOMENTUM } from './module3EnergyMomentum';
import { MODULE_4_FLUIDS_THERMAL } from './module4FluidsThermal';
import { MODULE_5_OSCILLATIONS_WAVES_LIGHT } from './module5OscillationsWavesLight';
import { MODULE_6_EM_ATOMS_CAPSTONE } from './module6EmAtomsCapstone';
import { MODULE_7_CLOCKWORK_UNIVERSE } from './module7ClockworkUniverse';

export interface PhysicsCourseModule {
  id: string;
  number: number;
  title: string;
  shortLabel: string;
  summary: string;
  lessons: Lesson[];
}

export const PHYSICS_COURSE_MODULES: PhysicsCourseModule[] = [
  {
    id: 'phys-m1',
    number: 1,
    title: 'Measurement & Motion',
    shortLabel: 'M1 Motion',
    summary:
      'Master SI units, Fermi estimation, ± uncertainty, reference frames, distance vs. displacement, x(t)/v(t)/a(t) slopes and areas, and free fall with 2D projectiles.',
    lessons: MODULE_1_MEASUREMENT_MOTION,
  },
  {
    id: 'phys-m2',
    number: 2,
    title: 'Forces, Thrust & Orbits',
    shortLabel: 'M2 Forces',
    summary:
      'Explore inertia, free-body diagrams & F = ma, the reversing cart (Model Lesson P2.3), Newton’s Third Law, ramps, Mars Lander descent (P2.6), friction, and orbits (P2.8).',
    lessons: MODULE_2_FORCES_INTERACTIONS,
  },
  {
    id: 'phys-m3',
    number: 3,
    title: 'Energy, Momentum & Rotation',
    shortLabel: 'M3 Energy',
    summary:
      'Draw clean system boundaries, link mechanical work to ½mv² kinetic energy, conserve roller-coaster energy, size power, and master impulse, collisions, torque, and angular momentum.',
    lessons: MODULE_3_ENERGY_MOMENTUM,
  },
  {
    id: 'phys-m4',
    number: 4,
    title: 'Fluids & Thermal Physics',
    shortLabel: 'M4 Fluids',
    summary:
      'Investigate density, hydrostatic pressure P = P₀ + ρgh, Archimedes’ principle, naval hull freeboard, molecular temperature, heat transfer, calorimetry, and entropy.',
    lessons: MODULE_4_FLUIDS_THERMAL,
  },
  {
    id: 'phys-m5',
    number: 5,
    title: 'Oscillations, Waves & Light',
    shortLabel: 'M5 Waves',
    summary:
      'Connect Hooke’s Law springs and SHM clocks to traveling waves v = fλ, decibels and Doppler shifts, interference, mirror reflection, Snell’s Law fibers, and photons.',
    lessons: MODULE_5_OSCILLATIONS_WAVES_LIGHT,
  },
  {
    id: 'phys-m6',
    number: 6,
    title: 'Electricity, Magnetism, Atoms & Capstone',
    shortLabel: 'M6 E&M/Atoms',
    summary:
      'Build from Coulomb’s Law, electric fields, Ohm’s Law, and parallel circuits to motors, Faraday induction, quantum starlight spectra (P6.7), and the Floating Station Capstone (P6.8).',
    lessons: MODULE_6_EM_ATOMS_CAPSTONE,
  },
  {
    id: 'phys-m7',
    number: 7,
    title: 'The Clockwork Universe',
    shortLabel: 'M7 Clockwork',
    summary:
      'Relive the Scientific Revolution through hands-on storytelling—from Galileo’s ramps, leaking water bucket, plucked lute strings, and parabolic trajectories to Kepler’s three Mars detective laws.',
    lessons: MODULE_7_CLOCKWORK_UNIVERSE,
  },
];

export const PHYSICS_COURSE_LESSONS: Lesson[] = PHYSICS_COURSE_MODULES.flatMap(
  (mod) => mod.lessons
);

export const PHYSICS_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  PHYSICS_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextPhysicsCourseLesson(
  completedIds: Set<string>
): Lesson {
  return (
    PHYSICS_COURSE_LESSONS.find((lesson) => !completedIds.has(lesson.id)) ??
    PHYSICS_COURSE_LESSONS[0]
  );
}
