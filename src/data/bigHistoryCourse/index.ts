import type { Lesson } from '../../types/curriculum';
import { BH_MODULE_1_LESSONS } from './module1CosmicLight';
import { BH_MODULE_2_LESSONS } from './module2StarsElements';
import { BH_MODULE_3_LESSONS } from './module3EarthStone';
import { BH_MODULE_4_LESSONS } from './module4LifeAtmospheres';
import { BH_MODULE_5_LESSONS } from './module5HumanOriginsMigration';
import { BH_MODULE_6_LESSONS } from './module6AgricultureRegions';
import { BH_MODULE_7_LESSONS } from './module7CitiesTradeNetworks';
import { BH_MODULE_8_LESSONS } from './module8EnergyEarthCapstone';

export interface BigHistoryCourseModule {
  id: string;
  number: number;
  title: string;
  summary: string;
  puzzleQuestion: string;
  estimatedHours: number;
  lessons: Lesson[];
}

export const BIGHISTORY_COURSE_MODULES: BigHistoryCourseModule[] = [
  {
    id: 'bh-u1',
    number: 1,
    title: 'Cosmic Light & Deep Time',
    summary: 'Zoom cleanly from 13.8 billion years down to a human lifetime and read starlight, redshift, and the 2.725 K microwave sky.',
    puzzleQuestion: 'How can light tell us what the universe was like before Earth existed?',
    estimatedHours: 1.2,
    lessons: BH_MODULE_1_LESSONS,
  },
  {
    id: 'bh-u2',
    number: 2,
    title: 'Stars & the Origins of Elements',
    summary: 'Trace how fusion inside stars, supernova explosions, and neutron-star mergers forged carbon, oxygen, iron, and gold.',
    puzzleQuestion: 'Why does Earth have iron and gold when the early universe was almost all hydrogen and helium?',
    estimatedHours: 1.2,
    lessons: BH_MODULE_2_LESSONS,
  },
  {
    id: 'bh-u3',
    number: 3,
    title: 'Earth, Stone & Provenance',
    summary: 'Clock a 4.54-billion-year planet, prove moving continents, and separate where a rock formed from how it reached an inland city step.',
    puzzleQuestion: 'Do the seashells in these city steps mean the city was once underwater?',
    estimatedHours: 1.0,
    lessons: BH_MODULE_3_LESSONS,
  },
  {
    id: 'bh-u4',
    number: 4,
    title: 'Life & Lost Atmospheres',
    summary: 'Read banded iron formations, endosymbiosis, the 2-cm K–Pg clay layer, and Antarctic coal to see how life and contingency remade Earth.',
    puzzleQuestion: 'How can rocks preserve evidence of an atmosphere nobody breathed and worlds long gone?',
    estimatedHours: 1.0,
    lessons: BH_MODULE_4_LESSONS,
  },
  {
    id: 'bh-u5',
    number: 5,
    title: 'Human Origins & Shared Knowledge',
    summary: 'Follow pan-African Homo sapiens origins, Ice-Age sea crossings, Lake Otero footprints, and why human knowledge lives in connected networks.',
    puzzleQuestion: 'How did one African species cross open oceans and accumulate knowledge across generations?',
    estimatedHours: 1.0,
    lessons: BH_MODULE_5_LESSONS,
  },
  {
    id: 'bh-u6',
    number: 6,
    title: 'Regional Origins of Agriculture',
    summary: 'Inspect microscopic rachis scars, ten independent regional cradles, real trade-offs of early farming, and the 11,000-year story in sourdough bread.',
    puzzleQuestion: 'Why did farming begin at different times and take such different forms around the world?',
    estimatedHours: 1.0,
    lessons: BH_MODULE_6_LESSONS,
  },
  {
    id: 'bh-u7',
    number: 7,
    title: 'Cities, Writing & Connected Worlds',
    summary: 'Decode Uruk accounting tablets, compare diverse city plans, dive onto the Uluburun shipwreck, and trace Potosí silver and the Columbian Exchange.',
    puzzleQuestion: 'How did dense cities organize strangers and what changed when separate hemispheres reconnected?',
    estimatedHours: 1.0,
    lessons: BH_MODULE_7_LESSONS,
  },
  {
    id: 'bh-u8',
    number: 8,
    title: 'Energy, Earth Systems & Capstone',
    summary: 'Connect buried Carboniferous coal, Mauna Loa CO₂, stratospheric fingerprints, synthetic nitrogen, and build your own 3-timescale everyday object history.',
    puzzleQuestion: 'How did fossil energy reshape Earth systems—and how can you trace your own morning across scales?',
    estimatedHours: 1.0,
    lessons: BH_MODULE_8_LESSONS,
  },
];

export const BIGHISTORY_COURSE_LESSONS: Lesson[] = BIGHISTORY_COURSE_MODULES.flatMap(
  (m) => m.lessons
);

export const BIGHISTORY_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  BIGHISTORY_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);
