/**
 * Interdisciplinary Connections Graph, Academic Bridge Resolver & 3D Constellation Camera Engine.
 *
 * Unifies all 8 Odyssey Disciplines, 60 Subtopics, and 424 Lessons into an academically rigorous,
 * navigable 3D network built from:
 *   1. All cross-discipline `CrossConnection` entries across `ALL_LESSONS`, deterministically
 *      resolved to concrete target lessons and subtopics.
 *   2. Curated high-rigor bridges across underrepresented discipline pairs so every field
 *      participates richly in authentic mathematical, physical, chemical, biological,
 *      computational, engineering, and historical synthesis.
 *   3. Six Academic Inquiry Lenses for purposeful exploration.
 *   4. Smooth 3D trackball/orbit camera projection and multi-strand curved Bezier geometry.
 */

import { SUBJECTS, getSubjectById } from '../data/subjects';
import { ALL_LESSONS, getLessonById } from '../data/lessons';
import {
  SUBJECT_SUBTOPICS,
  findSubtopicForLesson,
  type SubtopicMeta,
} from '../data/subjectCatalog';
import type { Lesson, SubjectId, UserProgress } from '../types/curriculum';
import { SUBJECT_ROOM_THEMES } from './subjectRoomThemes';
import { clamp, damp, type Vec3 } from './spatialRoomMath';

export type ConnectionLensId =
  | 'all'
  | 'change-feedback'
  | 'waves-information'
  | 'energy-matter-life'
  | 'historical-breakthroughs'
  | 'engineering-systems';

export interface ConnectionLensMeta {
  id: ConnectionLensId;
  label: string;
  shortLabel: string;
  description: string;
}

export const CONNECTION_LENSES: readonly ConnectionLensMeta[] = [
  {
    id: 'all',
    label: 'All Connections',
    shortLabel: 'All',
    description:
      'Every shared principle linking mathematics, natural sciences, computing, engineering, and deep history.',
  },
  {
    id: 'change-feedback',
    label: 'Change, Calculus & Feedback',
    shortLabel: 'Change & Feedback',
    description:
      'Derivatives, integrals, exponential decay, RC time constants, and homeostatic or climate feedback loops.',
  },
  {
    id: 'waves-information',
    label: 'Waves, Signals & Code',
    shortLabel: 'Waves & Code',
    description:
      'Sinusoids, spectra, Nyquist sampling, Boolean algebra, algorithms, and genetic information encoding.',
  },
  {
    id: 'energy-matter-life',
    label: 'Energy, Matter & Life',
    shortLabel: 'Energy & Life',
    description:
      'Conservation laws, Carnot limits, chemical bonding, stellar nucleosynthesis, ATP metabolism, and ecosystems.',
  },
  {
    id: 'historical-breakthroughs',
    label: 'Historical Breakthroughs',
    shortLabel: 'Historical',
    description:
      'Landmark experiments and proofs—from Eratosthenes, Galileo, Kepler, and Newton to Carnot, Pasteur, Snow, and Meitner.',
  },
  {
    id: 'engineering-systems',
    label: 'Hardware & Field Systems',
    shortLabel: 'Field Systems',
    description:
      'Transistors, CPU pipelines, sensors, calibration, buoyancy, and multi-discipline Field Station capstones.',
  },
] as const;

export interface ConceptBridgeEdge {
  id: string;
  pairKey: string;
  sourceSubjectId: SubjectId;
  sourceSubtopicId: string;
  sourceLessonId: string;
  targetSubjectId: SubjectId;
  targetSubtopicId: string;
  targetLessonId: string;
  bridgeTitle: string;
  sharedPrinciple: string;
  explanation: string;
  lenses: ConnectionLensId[];
  isCuratedHighlight?: boolean;
}

export interface DisciplineClusterNode {
  subjectId: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  secondaryHex: string;
  nebulaRgba: string;
  position: Vec3;
  subtopicIds: string[];
  lessonCount: number;
  crossBridgeCount: number;
}

export interface SubtopicStarNode {
  id: string;
  subjectId: SubjectId;
  number: number;
  shortLabel: string;
  cleanTitle: string;
  fullTitle: string;
  summary: string;
  accentHex: string;
  position: Vec3;
  localOffset: Vec3;
  lessonIds: string[];
  representativeLessonId: string;
  crossBridgeCount: number;
  connectedSubjectIds: SubjectId[];
}

export interface DisciplineBundleEdge {
  id: string;
  subjectA: SubjectId;
  subjectB: SubjectId;
  bridgeIds: string[];
  bridgeCount: number;
  /** Number of visible glowing filaments rendered in the 3D bundle [2..6]. */
  strandCount: number;
  /** Normalized conceptual coupling strength [0..1]. */
  strength: number;
  /** Gently varied pulse cadence in Hz [0.22..0.62]. */
  pulseFrequencyHz: number;
  /** Primary showcase bridge shown first when clicking this bundle. */
  featuredBridgeId: string;
  lenses: ConnectionLensId[];
}

export interface SubtopicBridgeBundle {
  id: string;
  subtopicA: string;
  subjectA: SubjectId;
  subtopicB: string;
  subjectB: SubjectId;
  bridgeIds: string[];
  featuredBridgeId: string;
  lenses: ConnectionLensId[];
}

export interface InterdisciplinaryGraph {
  clusters: DisciplineClusterNode[];
  clusterById: Record<SubjectId, DisciplineClusterNode>;
  subtopics: SubtopicStarNode[];
  subtopicById: Record<string, SubtopicStarNode>;
  bridges: ConceptBridgeEdge[];
  bridgeById: Record<string, ConceptBridgeEdge>;
  disciplineBundles: DisciplineBundleEdge[];
  subtopicBundles: SubtopicBridgeBundle[];
}

export type NodeMasteryState = 'completed' | 'in-progress' | 'connected-ready' | 'unexplored';

export interface GraphProgressOverlay {
  completedLessons: Set<string>;
  inProgressLessons: Set<string>;
  subtopicState: Record<
    string,
    {
      completedCount: number;
      totalCount: number;
      state: NodeMasteryState;
      /** Number of completed cross-discipline cousin lessons linked to this subtopic. */
      litCrossBridges: number;
    }
  >;
  clusterState: Record<
    SubjectId,
    {
      completedCount: number;
      totalCount: number;
      completionRatio: number;
      litCrossBridges: number;
    }
  >;
  /** Bridges where at least one endpoint lesson or subtopic has completed work. */
  illuminatedBridgeIds: Set<string>;
}

/**
 * Curated academic bridges ensuring every pair of disciplines shares rich, concrete,
 * quantitative conceptual links across Odyssey's real interactive lessons.
 */
interface RawCuratedBridge {
  sourceLessonId: string;
  targetLessonId: string;
  bridgeTitle: string;
  sharedPrinciple: string;
  explanation: string;
  lenses: ConnectionLensId[];
}

const CURATED_INTERDISCIPLINARY_BRIDGES: readonly RawCuratedBridge[] = [
  {
    sourceLessonId: 'bio-c-6-3',
    targetLessonId: 'ee-c-3-2',
    bridgeTitle: 'Cell Membrane RC Time Constants & Action Potentials',
    sharedPrinciple: 'τ = R_m · C_m capacitive charging across a thin dielectric barrier',
    explanation:
      'A neuron’s phospholipid bilayer acts as a thin capacitor while voltage-gated ion channels act as variable resistors; myelination lowers membrane capacitance so voltage steps propagate down axons far faster.',
    lenses: ['change-feedback', 'waves-information', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'bio-c-6-1',
    targetLessonId: 'ee-c-5-5',
    bridgeTitle: 'Negative Feedback Stabilization in Physiology & Op-Amps',
    sharedPrinciple: 'Error = Setpoint − Output drives corrective restoring action',
    explanation:
      'Whether stabilizing core body temperature against cold air or holding an operational amplifier’s voltage gain rock-steady against thermal drift, subtracting measured output from a target reference prevents runaway oscillation.',
    lenses: ['change-feedback', 'engineering-systems'],
  },
  {
    sourceLessonId: 'bio-code-of-life',
    targetLessonId: 'cs-m2-1',
    bridgeTitle: 'Base-4 Genetic Codons & Digital Symbol Encoding',
    sharedPrinciple: 'Fixed-width discrete words (4³ = 64 codons vs. 2ⁿ bit patterns) with redundancy',
    explanation:
      'Just as computer systems pack characters into fixed-width binary bytes, ribosomes read mRNA in non-overlapping 3-letter quaternary words whose third-base redundancy cushions point mutations against catastrophic protein errors.',
    lenses: ['waves-information', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'bio-c-7-1',
    targetLessonId: 'cs-m6-1',
    bridgeTitle: 'Phylogenetic Trees & Hierarchical Tree Data Structures',
    sharedPrinciple: 'Rooted branching trees encode shared ancestry via lowest common ancestors',
    explanation:
      'Evolutionary descent with modification and computer science tree hierarchies obey identical structural rules: closeness between two leaves is determined by the depth of their most recent common ancestor node, never left-to-right drawing order.',
    lenses: ['waves-information', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'bio-c-8-6b',
    targetLessonId: 'math-m8-4',
    bridgeTitle: 'John Snow’s Cholera Map & Conditional Evidence Updating',
    sharedPrinciple: 'Discriminating evidence updates competing causal hypotheses quantitatively',
    explanation:
      'John Snow refuted miasma theory in 1854 by comparing cholera attack rates across intermingled London water-supply households—an empirical natural experiment powered by conditional probability and relative risk.',
    lenses: ['historical-breakthroughs', 'change-feedback'],
  },
  {
    sourceLessonId: 'bio-c-4-2b',
    targetLessonId: 'math-m8-1',
    bridgeTitle: 'Percivall Pott’s Soot Cohort & Risk Distributions',
    sharedPrinciple: 'Comparing exposed vs. baseline incidence rates isolates environmental causes',
    explanation:
      'Pott’s 1775 identification of coal-tar soot as an occupational carcinogen relied on recognizing an extreme outlier rate distribution in young chimney sweeps compared with the general population.',
    lenses: ['historical-breakthroughs', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'phys-c-4-9',
    targetLessonId: 'bio-c-2-1',
    bridgeTitle: 'Carnot’s Heat-Engine Limit vs. Isothermal ATP Coupling',
    sharedPrinciple: 'η_max = 1 − T_C / T_H explains why living cells cannot run as heat engines',
    explanation:
      'At constant body temperature (T_C ≈ T_H), a thermal engine would have near-zero Carnot efficiency; cells thrive instead by coupling chemical free energy directly into rechargeable ATP molecules without waiting for large temperature drops.',
    lenses: ['energy-matter-life', 'historical-breakthroughs'],
  },
  {
    sourceLessonId: 'bio-c-8-3b',
    targetLessonId: 'phys-c-4-5',
    bridgeTitle: 'Humboldt’s Chimborazo Zones & Adiabatic Atmospheric Cooling',
    sharedPrinciple: '6.5 °C/km lapse rate links gas expansion directly to biome boundaries',
    explanation:
      'Alexander von Humboldt’s 1802 cross-section of Mount Chimborazo revealed that climbing 4,000 meters reproduces the ecological transition from equator to tundra because expanding air cools predictably with altitude.',
    lenses: ['historical-breakthroughs', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'chem-c-6-7',
    targetLessonId: 'ee-c-1-5',
    bridgeTitle: 'Redox Half-Reactions & Electrochemical Battery Runtime',
    sharedPrinciple: 'Electron transfer potential ΔE° supplies closed-loop electrical watt-hours',
    explanation:
      'Every milliamphour delivered to an electrical load comes from Avogadro-scale oxidation and reduction reactions separated by an ion-conducting electrolyte so electrons must travel through the external wire.',
    lenses: ['energy-matter-life', 'engineering-systems'],
  },
  {
    sourceLessonId: 'chem-c-2-5',
    targetLessonId: 'ce-m1-7',
    bridgeTitle: 'Group-14 Valence Shells, Doping & Complementary CMOS Logic',
    sharedPrinciple: '4-valence crystal lattices + trace donor/acceptor atoms create voltage-gated switches',
    explanation:
      'Silicon’s four outer valence electrons lock into an insulating covalent lattice until trace Group-13 or Group-15 atoms introduce mobile holes and electrons—enabling complementary PMOS/NMOS logic gates with near-zero static power.',
    lenses: ['energy-matter-life', 'engineering-systems', 'waves-information'],
  },
  {
    sourceLessonId: 'chem-c-4-3',
    targetLessonId: 'cs-m1-3',
    bridgeTitle: 'Atom-Conservation Matrix Invariants & Loop State Verification',
    sharedPrinciple: 'Exact input-output conservation invariants detect hidden state bugs',
    explanation:
      'Balancing stoichiometric coefficients preserves exact per-element atom counts across reaction arrows, mirroring how loop invariants verify that state transformations never silently lose or duplicate records.',
    lenses: ['waves-information', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'chem-c-6-8',
    targetLessonId: 'ee-c-6-8',
    bridgeTitle: 'Aqueous Ion Conductivity Calibration & Mixed-Signal Lake Buoy',
    sharedPrinciple: 'Translating molar ion concentration into conditioned, anti-aliased ADC counts',
    explanation:
      'Odyssey’s Chemistry and Electrical Engineering capstones meet in the same lake: dissolved salt ions set water’s electrical conductance, while an op-amp front end, RC anti-alias filter, and ADC turn that conductance into trustworthy telemetry.',
    lenses: ['engineering-systems', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'ee-c-6-8',
    targetLessonId: 'ce-c-6-7',
    bridgeTitle: 'Analog Sensor Conditioning Meets Clocked Embedded Firmware',
    sharedPrinciple: 'Nyquist-sampled ADC words cross into memory-mapped registers and ring buffers',
    explanation:
      'Where the analog sensor front end finishes filtering and quantizing lake signals, the embedded CPU core takes over—servicing timer interrupts, storing samples in circular SRAM buffers, and managing milliwatt sleep budgets.',
    lenses: ['engineering-systems', 'waves-information'],
  },
  {
    sourceLessonId: 'ce-c-6-7',
    targetLessonId: 'cs-c-5-9',
    bridgeTitle: 'Hardware Ring Buffers to Fault-Tolerant Telemetry Pipelines',
    sharedPrinciple: 'End-to-end environmental sensing from silicon interrupts to validated software analytics',
    explanation:
      'Raw quantized sensor frames captured by embedded hardware still contain dropouts and boundary spikes; the software Field Station validates schemas, rejects corrupted readings, and indexes time-series queries cleanly.',
    lenses: ['engineering-systems', 'waves-information'],
  },
  {
    sourceLessonId: 'phys-c-6-8',
    targetLessonId: 'ee-c-6-8',
    bridgeTitle: 'Archimedes Hull Freeboard & Solar Buoy Power Budgeting',
    sharedPrinciple: 'F_B = ρ_water V_sub g physically supports battery mass and sensor payloads',
    explanation:
      'Adding larger battery packs extends an autonomous buoy’s cloudy-week runtime in Electrical Engineering, but every extra kilogram increases hull draft and eats into storm-wave freeboard margin in Physics.',
    lenses: ['engineering-systems', 'energy-matter-life'],
  },
  {
    sourceLessonId: 'math-m5-3',
    targetLessonId: 'bh-c-3-1',
    bridgeTitle: 'Exponential Half-Life Equations & 4.54-Billion-Year Zircon Clocks',
    sharedPrinciple: 'N(t) = N₀ · (½)^(t / t₁/₂) turns radioactive isotopes into deep-time chronometers',
    explanation:
      'Because nuclear decay probability per unit time is constant regardless of heat or pressure, measuring parent uranium against daughter lead inside ancient zircon crystals solves directly for Earth’s formation age.',
    lenses: ['change-feedback', 'historical-breakthroughs'],
  },
  {
    sourceLessonId: 'phys-c-6-7b',
    targetLessonId: 'bh-c-2-2',
    bridgeTitle: 'Nuclear Binding Curve Peak at Iron-56: Stellar Fusion vs. Fission',
    sharedPrinciple: 'E = Δm·c² releases energy climbing up to ⁵⁶Fe by fusion and splitting down toward it by fission',
    explanation:
      'Iron-56 sits near the tightest nuclear binding energy per nucleon: massive stars release energy fusing lighter nuclei up to iron, whereas Lise Meitner showed heavy Uranium-235 releases 200 MeV by splitting back toward the middle.',
    lenses: ['energy-matter-life', 'historical-breakthroughs'],
  },
  {
    sourceLessonId: 'phys-c-7-5',
    targetLessonId: 'math-mc-4',
    bridgeTitle: 'Kepler’s Harmonic Law (T² = a³) & Newton’s Inverse-Square Calculus',
    sharedPrinciple: 'A 1/r² central gravitational acceleration mathematically forces T² ∝ a³ elliptical orbits',
    explanation:
      'Kepler uncovered T² = a³ empirically from Tycho Brahe’s decades of Mars observations; sixty years later, Newton proved with calculus that an inverse-square force law is the exact geometric engine behind all three planetary laws.',
    lenses: ['historical-breakthroughs', 'change-feedback'],
  },
  {
    sourceLessonId: 'math-m3-3b',
    targetLessonId: 'phys-c-5-2b',
    bridgeTitle: 'Measuring Earth: Eratosthenes’ Noon Shadows to Harrison’s Sea Longitude',
    sharedPrinciple: 'Spherical geometry converts angular sun offset (7.2° and 15°/hr) into planetary coordinates',
    explanation:
      'Eratosthenes used a 7.2° solstice shadow difference to measure Earth’s 40,000 km circumference along a meridian, while John Harrison’s temperature-compensated marine chronometer conquered east-west longitude via Earth’s 15°/hour rotation.',
    lenses: ['historical-breakthroughs', 'waves-information'],
  },
  {
    sourceLessonId: 'bh-c-7-1',
    targetLessonId: 'cs-m4-6',
    bridgeTitle: 'Uruk’s Clay Accounting Tablets & Structured Key-Value Records',
    sharedPrinciple: 'Externalizing human memory into indexed symbolic schemas unlocks civilization-scale coordination',
    explanation:
      'Five thousand years before digital hash tables and databases, Mesopotamian scribes invented proto-cuneiform tags pairing commodity symbols, quantities, and officials so cities could audit grain across seasons without relying on fragile recall.',
    lenses: ['historical-breakthroughs', 'waves-information'],
  },
  {
    sourceLessonId: 'bh-c-8-2',
    targetLessonId: 'bio-c-2-2',
    bridgeTitle: 'Wooden-Spoon Carbon Isotopes (δ¹³C) & Mauna Loa Atmospheric Records',
    sharedPrinciple: 'Photosynthetic preference for lighter ¹²CO₂ leaves a measurable isotopic fingerprint across epochs',
    explanation:
      'Because RuBisCO enzymes preferentially fix lighter carbon-12 into living wood and ancient coal seams, burning fossil carbon measurably lowers the atmosphere’s ¹³C/¹²C ratio alongside rising Mauna Loa CO₂ curves.',
    lenses: ['energy-matter-life', 'change-feedback'],
  },
  {
    sourceLessonId: 'cs-binary-search',
    targetLessonId: 'ce-m8-5',
    bridgeTitle: 'Logarithmic Bisection: Binary Search in Arrays & Hardware Fault Probing',
    sharedPrinciple: 'Halving an ordered pipeline cuts N possibilities down to ⌈log₂ N⌉ tests',
    explanation:
      'Probing the midpoint of an 8-stage embedded signal chain isolates a broken hardware stage in just 3 oscilloscope checks—the exact O(log n) invariant that lets binary search locate one record among a billion in 30 comparisons.',
    lenses: ['waves-information', 'engineering-systems'],
  },
  {
    sourceLessonId: 'phys-c-5-4',
    targetLessonId: 'ee-c-6-4',
    bridgeTitle: 'Acoustic & Electromagnetic Wave Frequencies Meet Nyquist Sampling',
    sharedPrinciple: 'f_sample > 2 · f_max prevents high-frequency oscillations from masquerading as slow aliases',
    explanation:
      'Continuous physical waves carry energy at frequencies set by source oscillation; digitizing those waves faithfully requires anti-alias filtering and sampling strictly above twice the highest physical frequency present.',
    lenses: ['waves-information', 'engineering-systems'],
  },
  {
    sourceLessonId: 'bio-c-1-1b',
    targetLessonId: 'chem-c-1-8',
    bridgeTitle: 'Pasteur’s Swan-Neck Controls & Closed-System Mass Conservation',
    sharedPrinciple: 'Controlling boundary exchange separates internal transformation from external contamination',
    explanation:
      'Lavoisier sealed reaction vessels to prove mass never vanishes into thin air, and Louis Pasteur curved open flask necks to trap airborne dust while admitting oxygen—proving microbes enter from outside rather than arising spontaneously.',
    lenses: ['historical-breakthroughs', 'energy-matter-life'],
  },
];

/**
 * Natural conceptual ring order around the 3D constellation sky so strongly coupled
 * neighbors sit beside one another while cross-galaxy bridges arc cleanly across the core.
 */
const CLUSTER_GALACTIC_ORDER: readonly SubjectId[] = [
  'math',
  'physics',
  'ee',
  'ce',
  'cs',
  'biology',
  'chemistry',
  'bighistory',
];

const CLUSTER_Z_OFFSETS: Record<SubjectId, number> = {
  math: 76,
  physics: -66,
  ee: 58,
  ce: -72,
  cs: 68,
  biology: -62,
  chemistry: 72,
  bighistory: -68,
};

const CLUSTER_Y_OFFSETS: Record<SubjectId, number> = {
  math: -222,
  physics: -222,
  ee: -78,
  ce: 128,
  cs: 226,
  biology: 226,
  chemistry: 128,
  bighistory: -78,
};

const CLUSTER_X_OFFSETS: Record<SubjectId, number> = {
  math: -220,
  physics: 220,
  ee: 525,
  ce: 505,
  cs: 215,
  biology: -215,
  chemistry: -505,
  bighistory: -525,
};

function makePairKey(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

function cleanSubtopicTitle(title: string): string {
  return title.replace(/^(Module|Unit|CE)\s*\d+\s*[:·-]\s*/i, '').trim();
}

function tokenizeForMatch(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'from', 'into', 'how', 'why'].includes(w));
}

/**
 * Classifies a bridge into 1..3 Academic Inquiry Lenses from its text and endpoints.
 */
export function classifyBridgeLenses(
  bridgeTitle: string,
  sharedPrinciple: string,
  explanation: string,
  sourceLessonId: string,
  targetLessonId: string
): ConnectionLensId[] {
  const hay = `${bridgeTitle} ${sharedPrinciple} ${explanation} ${sourceLessonId} ${targetLessonId}`.toLowerCase();
  const matched = new Set<ConnectionLensId>();

  if (
    /galileo|kepler|newton|leibniz|zeno|eratosthenes|archimedes|carnot|harrison|meitner|pasteur|pott|humboldt|snow|uruk|uluburun|lavoisier|tycho|1666|1775|1802|1824|1854|1859|1938|math-mc|phys-c-7/.test(
      hay
    )
  ) {
    matched.add('historical-breakthroughs');
  }

  if (
    /derivative|slope|integral|accumul|calculus|rate|decay|half-life|exponential|feedback|transient|time constant|rc |rl |equilibrium|carrying capacity|damping|limit/.test(
      hay
    )
  ) {
    matched.add('change-feedback');
  }

  if (
    /wave|frequency|sinusoid|phase|filter|nyquist|sample|boolean|binary|bit|cipher|codon|dna|spectrum|spectra|photon|doppler|tree|graph|search|algorithm|entropy|signal/.test(
      hay
    )
  ) {
    matched.add('waves-information');
  }

  if (
    /energy|joule|watt|power|carnot|heat|thermal|enthalpy|bond|atom|ion|redox|atp|carbon|isotope|fusion|fission|star|photosynth|osmosis|cell|ecosystem|trophic|mass/.test(
      hay
    )
  ) {
    matched.add('energy-matter-life');
  }

  if (
    /capstone|field station|lake|buoy|cmos|mosfet|transistor|alu|pipeline|cache|cpu|adc|pwm|interrupt|op-amp|divider|thevenin|calibration|freeboard|hull|pcb/.test(
      hay
    )
  ) {
    matched.add('engineering-systems');
  }

  if (matched.size === 0) {
    matched.add('waves-information');
  }

  return Array.from(matched);
}

let cachedGraph: InterdisciplinaryGraph | null = null;

/**
 * Builds (and memoizes) the complete 8-discipline, 60-subtopic, 330+ bridge 3D graph.
 */
export function getInterdisciplinaryGraph(): InterdisciplinaryGraph {
  if (cachedGraph) return cachedGraph;

  // Map every lesson inside SUBJECT_SUBTOPICS to its canonical subtopic
  const lessonToSubtopic = new Map<string, { subjectId: SubjectId; subtopic: SubtopicMeta }>();
  for (const subjectId of CLUSTER_GALACTIC_ORDER) {
    for (const sub of SUBJECT_SUBTOPICS[subjectId]) {
      for (const lesson of sub.lessons) {
        lessonToSubtopic.set(lesson.id, { subjectId, subtopic: sub });
      }
    }
  }

  // Fallback resolver when a CrossConnection lacks an explicit targetLessonId
  const resolveBestTargetLesson = (
    targetSubjectId: SubjectId,
    targetConcept: string,
    bridgeTitle: string
  ): { lesson: Lesson; subtopic: SubtopicMeta } => {
    const subs = SUBJECT_SUBTOPICS[targetSubjectId];
    const tokens = tokenizeForMatch(`${targetConcept} ${bridgeTitle}`);
    let bestLesson = subs[0].lessons[0];
    let bestSub = subs[0];
    let bestScore = -1;

    for (const sub of subs) {
      const subText = `${sub.title} ${sub.summary}`.toLowerCase();
      for (const cand of sub.lessons) {
        const candText = `${cand.title} ${cand.subtitle} ${cand.centralQuestion ?? ''}`.toLowerCase();
        let score = 0;
        for (const tok of tokens) {
          if (candText.includes(tok)) score += 3;
          else if (subText.includes(tok)) score += 1;
        }
        if (score > bestScore) {
          bestScore = score;
          bestLesson = cand;
          bestSub = sub;
        }
      }
    }
    return { lesson: bestLesson, subtopic: bestSub };
  };

  // 1. Compute 3D Cluster Centers
  const clusterPosById = {} as Record<SubjectId, Vec3>;
  CLUSTER_GALACTIC_ORDER.forEach((subjectId) => {
    clusterPosById[subjectId] = {
      x: CLUSTER_X_OFFSETS[subjectId],
      y: CLUSTER_Y_OFFSETS[subjectId],
      z: CLUSTER_Z_OFFSETS[subjectId],
    };
  });

  // 2. Harvest & Deduplicate Cross-Discipline Bridges
  const bridges: ConceptBridgeEdge[] = [];
  const bridgeById: Record<string, ConceptBridgeEdge> = {};
  const seenLessonPairs = new Set<string>();

  const registerBridge = (
    srcLessonId: string,
    tgtLessonId: string,
    bridgeTitle: string,
    sharedPrinciple: string,
    explanation: string,
    explicitLenses?: ConnectionLensId[],
    isCuratedHighlight = false
  ) => {
    const srcLoc = lessonToSubtopic.get(srcLessonId) ?? findSubtopicForLesson(srcLessonId);
    const tgtLoc = lessonToSubtopic.get(tgtLessonId) ?? findSubtopicForLesson(tgtLessonId);
    if (!srcLoc || !tgtLoc) return;
    if (srcLoc.subjectId === tgtLoc.subjectId) return; // Interdisciplinary web highlights cross-discipline bridges

    const lessonPairKey = makePairKey(srcLessonId, tgtLessonId);
    if (seenLessonPairs.has(lessonPairKey)) return;
    seenLessonPairs.add(lessonPairKey);

    const id = `bridge-${bridges.length + 1}`;
    const pairKey = makePairKey(srcLoc.subjectId, tgtLoc.subjectId);
    const lenses =
      explicitLenses && explicitLenses.length > 0
        ? explicitLenses
        : classifyBridgeLenses(
            bridgeTitle,
            sharedPrinciple,
            explanation,
            srcLessonId,
            tgtLessonId
          );

    const edge: ConceptBridgeEdge = {
      id,
      pairKey,
      sourceSubjectId: srcLoc.subjectId,
      sourceSubtopicId: srcLoc.subtopic.id,
      sourceLessonId: srcLessonId,
      targetSubjectId: tgtLoc.subjectId,
      targetSubtopicId: tgtLoc.subtopic.id,
      targetLessonId: tgtLessonId,
      bridgeTitle: bridgeTitle.trim(),
      sharedPrinciple: sharedPrinciple.trim(),
      explanation: explanation.trim(),
      lenses,
      isCuratedHighlight,
    };

    bridges.push(edge);
    bridgeById[id] = edge;
  };

  // Register high-rigor curated bridges first so their tailored explanations take precedence
  for (const curated of CURATED_INTERDISCIPLINARY_BRIDGES) {
    registerBridge(
      curated.sourceLessonId,
      curated.targetLessonId,
      curated.bridgeTitle,
      curated.sharedPrinciple,
      curated.explanation,
      curated.lenses,
      true
    );
  }

  // Harvest all cross-discipline CrossConnections from ALL_LESSONS
  for (const lesson of ALL_LESSONS) {
    const srcLoc = lessonToSubtopic.get(lesson.id);
    if (!srcLoc) continue;

    for (const conn of lesson.connections ?? []) {
      if (conn.targetSubjectId === lesson.subjectId) continue;

      let targetLessonId = conn.targetLessonId;
      let resolvedTargetLesson: Lesson | undefined = targetLessonId
        ? getLessonById(targetLessonId)
        : undefined;
      if (!targetLessonId || !lessonToSubtopic.has(targetLessonId) || !resolvedTargetLesson) {
        const resolved = resolveBestTargetLesson(
          conn.targetSubjectId,
          conn.targetConcept,
          conn.bridgeTitle
        );
        targetLessonId = resolved.lesson.id;
        resolvedTargetLesson = resolved.lesson;
      }

      const rawConcept = (conn.targetConcept ?? '')
        .replace(/^Explore\s+[^:]+:\s*/i, '')
        .trim();
      const rawTitle = (conn.bridgeTitle ?? '')
        .replace(/^Explore\s+[^:]+:\s*/i, '')
        .trim();
      const rawExplanation = (conn.explanation ?? '').trim();

      // Ensure sharedPrinciple reads as a clear conceptual link rather than an isolated fragment
      const synthesizedPrinciple =
        rawConcept.length > 0 &&
        rawConcept.toLowerCase() !== rawTitle.toLowerCase()
          ? `${rawConcept} — shared mechanism across ${getSubjectById(lesson.subjectId)?.shortName ?? lesson.subjectId} and ${getSubjectById(conn.targetSubjectId)?.shortName ?? conn.targetSubjectId}`
          : lesson.steps[0]?.groundZero?.basicPrinciple?.trim() || rawTitle;

      const synthesizedExplanation =
        rawExplanation.length >= 24
          ? rawExplanation
          : `${lesson.title} and ${resolvedTargetLesson.title} operate through the same underlying principle (${rawTitle || rawConcept}), linking ${getSubjectById(lesson.subjectId)?.name ?? lesson.subjectId} directly with ${getSubjectById(conn.targetSubjectId)?.name ?? conn.targetSubjectId}.`;

      registerBridge(
        lesson.id,
        targetLessonId,
        rawTitle || rawConcept || `${lesson.title} ⇄ ${resolvedTargetLesson.title}`,
        synthesizedPrinciple,
        synthesizedExplanation
      );
    }
  }

  // 3. Build 60 Subtopic Star Nodes arranged organically around each Discipline Cluster center
  const subtopics: SubtopicStarNode[] = [];
  const subtopicById: Record<string, SubtopicStarNode> = {};

  for (const subjectId of CLUSTER_GALACTIC_ORDER) {
    const clusterCenter = clusterPosById[subjectId];
    const theme = SUBJECT_ROOM_THEMES[subjectId];
    const subs = SUBJECT_SUBTOPICS[subjectId];
    const count = subs.length;

    // Outward radial bias from galaxy origin so subtopics fan gracefully outward like star clusters
    const centerHorizLen = Math.hypot(clusterCenter.x, clusterCenter.y) || 1;
    const outX = clusterCenter.x / centerHorizLen;
    const outY = clusterCenter.y / centerHorizLen;

    subs.forEach((sub, idx) => {
      // Golden-angle + wider elliptical orbit keeps subtopic stars spacious around their discipline nebula
      const angle = (idx / Math.max(1, count)) * Math.PI * 2 + (subjectId.charCodeAt(0) % 7) * 0.35;
      const radius = 122 + (idx % 2) * 32 + (idx % 3) * 12;
      const zWave = Math.sin(angle * 1.5 + idx * 1.1) * 52;

      const localOffset: Vec3 = {
        x: Math.cos(angle) * (radius * 1.12) + outX * 18,
        y: Math.sin(angle) * (radius * 0.86) + outY * 14,
        z: zWave,
      };

      const subBridges = bridges.filter(
        (b) => b.sourceSubtopicId === sub.id || b.targetSubtopicId === sub.id
      );
      const connectedSubjs = new Set<SubjectId>();
      for (const b of subBridges) {
        const other = b.sourceSubtopicId === sub.id ? b.targetSubjectId : b.sourceSubjectId;
        connectedSubjs.add(other);
      }

      // Pick representative lesson (prefer one participating in a curated or cross-discipline bridge)
      const bridgedLesson = sub.lessons.find((l) =>
        subBridges.some((b) => b.sourceLessonId === l.id || b.targetLessonId === l.id)
      );

      const starNode: SubtopicStarNode = {
        id: sub.id,
        subjectId,
        number: sub.number,
        shortLabel: sub.shortLabel,
        cleanTitle: cleanSubtopicTitle(sub.title),
        fullTitle: sub.title,
        summary: sub.summary,
        accentHex: theme.accentHex,
        position: {
          x: clusterCenter.x + localOffset.x,
          y: clusterCenter.y + localOffset.y,
          z: clusterCenter.z + localOffset.z,
        },
        localOffset,
        lessonIds: sub.lessons.map((l) => l.id),
        representativeLessonId: bridgedLesson?.id ?? sub.lessons[0]?.id ?? '',
        crossBridgeCount: subBridges.length,
        connectedSubjectIds: Array.from(connectedSubjs),
      };

      subtopics.push(starNode);
      subtopicById[sub.id] = starNode;
    });
  }

  // 4. Build 8 Discipline Cluster Nodes
  const clusters: DisciplineClusterNode[] = [];
  const clusterById = {} as Record<SubjectId, DisciplineClusterNode>;

  for (const subjectId of CLUSTER_GALACTIC_ORDER) {
    const meta = getSubjectById(subjectId) ?? SUBJECTS[0];
    const theme = SUBJECT_ROOM_THEMES[subjectId];
    const subs = SUBJECT_SUBTOPICS[subjectId];
    const lessonCount = subs.reduce((acc, s) => acc + s.lessons.length, 0);
    const crossBridgeCount = bridges.filter(
      (b) => b.sourceSubjectId === subjectId || b.targetSubjectId === subjectId
    ).length;

    const cluster: DisciplineClusterNode = {
      subjectId,
      name: meta.name,
      shortName: meta.shortName,
      tagline: meta.tagline,
      accentHex: theme.accentHex,
      secondaryHex: theme.secondaryHex,
      nebulaRgba: theme.nebulaPrimary,
      position: clusterPosById[subjectId],
      subtopicIds: subs.map((s) => s.id),
      lessonCount,
      crossBridgeCount,
    };

    clusters.push(cluster);
    clusterById[subjectId] = cluster;
  }

  // 5. Aggregate Discipline-to-Discipline Multi-Strand Filament Bundles
  const bundleMap = new Map<string, ConceptBridgeEdge[]>();
  for (const b of bridges) {
    const list = bundleMap.get(b.pairKey) ?? [];
    list.push(b);
    bundleMap.set(b.pairKey, list);
  }

  const maxBundleCount = Math.max(
    1,
    ...Array.from(bundleMap.values()).map((arr) => arr.length)
  );

  const disciplineBundles: DisciplineBundleEdge[] = [];
  for (const [pairKey, list] of bundleMap.entries()) {
    const [a, b] = pairKey.split('::') as [SubjectId, SubjectId];
    const count = list.length;
    const strength = clamp(Math.log2(count + 1) / Math.log2(maxBundleCount + 1), 0.18, 1);
    const strandCount = clamp(Math.round(2 + strength * 4), 2, 6);
    const pulseFrequencyHz = Number((0.22 + strength * 0.36).toFixed(3));
    const featured = list.find((e) => e.isCuratedHighlight) ?? list[0];

    const lensSet = new Set<ConnectionLensId>();
    for (const edge of list) {
      for (const l of edge.lenses) lensSet.add(l);
    }

    disciplineBundles.push({
      id: `bundle-${a}-${b}`,
      subjectA: a,
      subjectB: b,
      bridgeIds: list.map((e) => e.id),
      bridgeCount: count,
      strandCount,
      strength,
      pulseFrequencyHz,
      featuredBridgeId: featured.id,
      lenses: Array.from(lensSet),
    });
  }
  disciplineBundles.sort((x, y) => y.bridgeCount - x.bridgeCount);

  // 6. Aggregate Subtopic-to-Subtopic Cross-Discipline Filaments
  const subBundleMap = new Map<string, ConceptBridgeEdge[]>();
  for (const b of bridges) {
    const key = makePairKey(b.sourceSubtopicId, b.targetSubtopicId);
    const list = subBundleMap.get(key) ?? [];
    list.push(b);
    subBundleMap.set(key, list);
  }

  const subtopicBundles: SubtopicBridgeBundle[] = [];
  for (const [key, list] of subBundleMap.entries()) {
    const [subA, subB] = key.split('::');
    const nodeA = subtopicById[subA];
    const nodeB = subtopicById[subB];
    if (!nodeA || !nodeB) continue;
    const featured = list.find((e) => e.isCuratedHighlight) ?? list[0];
    const lensSet = new Set<ConnectionLensId>();
    for (const edge of list) {
      for (const l of edge.lenses) lensSet.add(l);
    }
    subtopicBundles.push({
      id: `subbundle-${subA}-${subB}`,
      subtopicA: subA,
      subjectA: nodeA.subjectId,
      subtopicB: subB,
      subjectB: nodeB.subjectId,
      bridgeIds: list.map((e) => e.id),
      featuredBridgeId: featured.id,
      lenses: Array.from(lensSet),
    });
  }

  cachedGraph = {
    clusters,
    clusterById,
    subtopics,
    subtopicById,
    bridges,
    bridgeById,
    disciplineBundles,
    subtopicBundles,
  };
  return cachedGraph;
}

/**
 * Filters bridges matching an Academic Inquiry Lens.
 */
export function filterBridgesByLens(
  graph: InterdisciplinaryGraph,
  lens: ConnectionLensId
): ConceptBridgeEdge[] {
  if (lens === 'all') return graph.bridges;
  return graph.bridges.filter((b) => b.lenses.includes(lens));
}

/**
 * Computes live learner mastery & cross-disciplinary illumination states:
 * completing a lesson in one discipline lights up the bridges leading to its cousin
 * topics in other disciplines as `connected-ready`.
 */
export function computeGraphProgressOverlay(
  graph: InterdisciplinaryGraph,
  progress: UserProgress
): GraphProgressOverlay {
  const completedLessons = new Set<string>();
  const inProgressLessons = new Set<string>();

  for (const [lessonId, rec] of Object.entries(progress.lessons ?? {})) {
    if (rec?.completed) {
      completedLessons.add(lessonId);
    } else if ((rec?.highestStepIndex ?? 0) > 0) {
      inProgressLessons.add(lessonId);
    }
  }

  const completedSubtopics = new Set<string>();
  const activeSubtopics = new Set<string>();
  const subtopicCounts: Record<string, { completedCount: number; totalCount: number }> = {};

  for (const sub of graph.subtopics) {
    let done = 0;
    let started = 0;
    for (const lid of sub.lessonIds) {
      if (completedLessons.has(lid)) done += 1;
      else if (inProgressLessons.has(lid)) started += 1;
    }
    subtopicCounts[sub.id] = { completedCount: done, totalCount: sub.lessonIds.length };
    if (done > 0) activeSubtopics.add(sub.id);
    if (sub.lessonIds.length > 0 && done === sub.lessonIds.length) {
      completedSubtopics.add(sub.id);
    } else if (started > 0) {
      activeSubtopics.add(sub.id);
    }
  }

  const illuminatedBridgeIds = new Set<string>();
  const subtopicLitCross: Record<string, number> = {};
  for (const sub of graph.subtopics) subtopicLitCross[sub.id] = 0;

  for (const bridge of graph.bridges) {
    const srcLit =
      completedLessons.has(bridge.sourceLessonId) ||
      (subtopicCounts[bridge.sourceSubtopicId]?.completedCount ?? 0) > 0;
    const tgtLit =
      completedLessons.has(bridge.targetLessonId) ||
      (subtopicCounts[bridge.targetSubtopicId]?.completedCount ?? 0) > 0;

    if (srcLit || tgtLit) {
      illuminatedBridgeIds.add(bridge.id);
      if (srcLit) {
        subtopicLitCross[bridge.targetSubtopicId] =
          (subtopicLitCross[bridge.targetSubtopicId] ?? 0) + 1;
      }
      if (tgtLit) {
        subtopicLitCross[bridge.sourceSubtopicId] =
          (subtopicLitCross[bridge.sourceSubtopicId] ?? 0) + 1;
      }
    }
  }

  const subtopicState: GraphProgressOverlay['subtopicState'] = {};
  for (const sub of graph.subtopics) {
    const counts = subtopicCounts[sub.id];
    const litCross = subtopicLitCross[sub.id] ?? 0;
    let state: NodeMasteryState = 'unexplored';
    if (completedSubtopics.has(sub.id)) {
      state = 'completed';
    } else if (activeSubtopics.has(sub.id)) {
      state = 'in-progress';
    } else if (litCross > 0) {
      state = 'connected-ready';
    }
    subtopicState[sub.id] = {
      completedCount: counts.completedCount,
      totalCount: counts.totalCount,
      state,
      litCrossBridges: litCross,
    };
  }

  const clusterState = {} as GraphProgressOverlay['clusterState'];
  for (const cluster of graph.clusters) {
    let done = 0;
    let total = 0;
    let litCross = 0;
    for (const subId of cluster.subtopicIds) {
      const st = subtopicState[subId];
      done += st.completedCount;
      total += st.totalCount;
      litCross += st.litCrossBridges;
    }
    clusterState[cluster.subjectId] = {
      completedCount: done,
      totalCount: total,
      completionRatio: total > 0 ? done / total : 0,
      litCrossBridges: litCross,
    };
  }

  return {
    completedLessons,
    inProgressLessons,
    subtopicState,
    clusterState,
    illuminatedBridgeIds,
  };
}

// ── Focused Floating 3D Cards Selection ──────────────────────────────────────

export interface FocusedFloatingCardSpec {
  lesson: Lesson;
  subjectId: SubjectId;
  subtopicId: string;
  role: 'primary' | 'counterpart' | 'cousin';
  bridge: ConceptBridgeEdge;
  /** Screen-space normalized slot [-1..1] around the focused constellation arc. */
  slotIndex: number;
  totalSlots: number;
}

/**
 * Given a focused `ConceptBridgeEdge` or `SubtopicStarNode`, builds a crisp,
 * non-overlapping constellation of 2..5 floating 3D Odyssey lesson cards spanning
 * multiple disciplines so learners can inspect, spin, or dive straight into any linked lesson.
 */
export function buildFocusedFloatingCards(
  graph: InterdisciplinaryGraph,
  options: {
    focusedBridgeId?: string | null;
    focusedSubtopicId?: string | null;
    activeLens: ConnectionLensId;
    maxCards?: number;
  }
): {
  activeBridge: ConceptBridgeEdge | null;
  relatedBridges: ConceptBridgeEdge[];
  cards: FocusedFloatingCardSpec[];
} {
  const maxCards = clamp(options.maxCards ?? 4, 2, 5);
  const lensBridges = filterBridgesByLens(graph, options.activeLens);
  const pool = lensBridges.length > 0 ? lensBridges : graph.bridges;

  let activeBridge: ConceptBridgeEdge | null = null;
  let relatedBridges: ConceptBridgeEdge[] = [];

  if (options.focusedBridgeId && graph.bridgeById[options.focusedBridgeId]) {
    activeBridge = graph.bridgeById[options.focusedBridgeId];
    relatedBridges = pool.filter(
      (b) =>
        b.id === activeBridge!.id ||
        b.sourceSubtopicId === activeBridge!.sourceSubtopicId ||
        b.targetSubtopicId === activeBridge!.sourceSubtopicId ||
        b.sourceSubtopicId === activeBridge!.targetSubtopicId ||
        b.targetSubtopicId === activeBridge!.targetSubtopicId
    );
  } else if (options.focusedSubtopicId && graph.subtopicById[options.focusedSubtopicId]) {
    const subId = options.focusedSubtopicId;
    relatedBridges = pool.filter(
      (b) => b.sourceSubtopicId === subId || b.targetSubtopicId === subId
    );
    if (relatedBridges.length === 0) {
      relatedBridges = graph.bridges.filter(
        (b) => b.sourceSubtopicId === subId || b.targetSubtopicId === subId
      );
    }
    // Prefer curated highlights first
    relatedBridges.sort(
      (a, b) => Number(Boolean(b.isCuratedHighlight)) - Number(Boolean(a.isCuratedHighlight))
    );
    activeBridge = relatedBridges[0] ?? null;
  }

  if (!activeBridge) {
    return { activeBridge: null, relatedBridges: [], cards: [] };
  }

  const seenLessons = new Set<string>();
  const rawCards: Omit<FocusedFloatingCardSpec, 'slotIndex' | 'totalSlots'>[] = [];

  const pushCard = (
    lessonId: string,
    role: 'primary' | 'counterpart' | 'cousin',
    bridge: ConceptBridgeEdge
  ) => {
    if (rawCards.length >= maxCards || seenLessons.has(lessonId)) return;
    const lesson = getLessonById(lessonId);
    const loc = findSubtopicForLesson(lessonId);
    if (!lesson || !loc) return;
    seenLessons.add(lessonId);
    rawCards.push({
      lesson,
      subjectId: loc.subjectId,
      subtopicId: loc.subtopic.id,
      role,
      bridge,
    });
  };

  // Orient primary vs counterpart so if a subtopic is focused, its lesson is primary
  const focusSub = options.focusedSubtopicId;
  const swapOrder =
    focusSub &&
    activeBridge.targetSubtopicId === focusSub &&
    activeBridge.sourceSubtopicId !== focusSub;

  const primaryLessonId = swapOrder
    ? activeBridge.targetLessonId
    : activeBridge.sourceLessonId;
  const counterpartLessonId = swapOrder
    ? activeBridge.sourceLessonId
    : activeBridge.targetLessonId;

  pushCard(primaryLessonId, 'primary', activeBridge);
  pushCard(counterpartLessonId, 'counterpart', activeBridge);

  // Add up to (maxCards - 2) distinct-discipline cousin lessons connected to this neighborhood
  const usedSubjects = new Set<SubjectId>(rawCards.map((c) => c.subjectId));
  for (const br of relatedBridges) {
    if (rawCards.length >= maxCards) break;
    if (br.id === activeBridge.id) continue;
    const candIds = [br.sourceLessonId, br.targetLessonId];
    for (const cid of candIds) {
      const loc = findSubtopicForLesson(cid);
      if (loc && !usedSubjects.has(loc.subjectId) && !seenLessons.has(cid)) {
        usedSubjects.add(loc.subjectId);
        pushCard(cid, 'cousin', br);
        break;
      }
    }
  }

  // Fill remaining slots from related bridges even if subject already represented
  for (const br of relatedBridges) {
    if (rawCards.length >= maxCards) break;
    pushCard(br.sourceLessonId, 'cousin', br);
    pushCard(br.targetLessonId, 'cousin', br);
  }

  const totalSlots = rawCards.length;
  const cards: FocusedFloatingCardSpec[] = rawCards.map((c, idx) => ({
    ...c,
    slotIndex: idx,
    totalSlots,
  }));

  return {
    activeBridge,
    relatedBridges: relatedBridges.slice(0, 8),
    cards,
  };
}

// ── 3D Trackball / Orbit Camera & Multi-Strand Bezier Projection Math ────────

export const MIN_WEB_CAMERA_DIST = 340;
export const MAX_WEB_CAMERA_DIST = 1560;
export const DEFAULT_WEB_CAMERA_DIST = 1020;

export interface WebCameraState {
  yaw: number;
  targetYaw: number;
  pitch: number;
  targetPitch: number;
  distance: number;
  targetDistance: number;
  target: Vec3;
  desiredTarget: Vec3;
  yawVelocity: number;
  pitchVelocity: number;
}

export interface ProjectedWebPoint {
  sx: number;
  sy: number;
  cz: number;
  scale: number;
  visible: boolean;
}

export function createWebCameraState(
  initialDistance = DEFAULT_WEB_CAMERA_DIST
): WebCameraState {
  return {
    yaw: 0.08,
    targetYaw: 0.08,
    pitch: 0.16,
    targetPitch: 0.16,
    distance: initialDistance,
    targetDistance: initialDistance,
    target: { x: 0, y: 0, z: 0 },
    desiredTarget: { x: 0, y: 0, z: 0 },
    yawVelocity: 0,
    pitchVelocity: 0,
  };
}

export function stepWebCamera(
  cam: WebCameraState,
  dtSec: number,
  isDragging = false
): void {
  const safeDt = clamp(dtSec, 0.001, 0.064);
  if (!isDragging) {
    cam.targetYaw += cam.yawVelocity * safeDt;
    cam.targetPitch = clamp(cam.targetPitch + cam.pitchVelocity * safeDt, -0.95, 0.95);
    cam.yawVelocity = damp(cam.yawVelocity, 0, 5.5, safeDt);
    cam.pitchVelocity = damp(cam.pitchVelocity, 0, 5.5, safeDt);
  }

  cam.targetPitch = clamp(cam.targetPitch, -0.95, 0.95);
  cam.targetDistance = clamp(
    cam.targetDistance,
    MIN_WEB_CAMERA_DIST,
    MAX_WEB_CAMERA_DIST
  );

  cam.yaw = damp(cam.yaw, cam.targetYaw, 9.5, safeDt);
  cam.pitch = damp(cam.pitch, cam.targetPitch, 9.5, safeDt);
  cam.distance = damp(cam.distance, cam.targetDistance, 8.5, safeDt);

  cam.target.x = damp(cam.target.x, cam.desiredTarget.x, 8.5, safeDt);
  cam.target.y = damp(cam.target.y, cam.desiredTarget.y, 8.5, safeDt);
  cam.target.z = damp(cam.target.z, cam.desiredTarget.z, 8.5, safeDt);
}

export function projectWebPoint(
  world: Vec3,
  cam: WebCameraState,
  viewportWidth: number,
  viewportHeight: number
): ProjectedWebPoint {
  // Translate relative to camera focus target
  const dx = world.x - cam.target.x;
  const dy = world.y - cam.target.y;
  const dz = world.z - cam.target.z;

  // Rotate by yaw around Y axis
  const cosY = Math.cos(cam.yaw);
  const sinY = Math.sin(cam.yaw);
  const x1 = dx * cosY - dz * sinY;
  const z1 = dx * sinY + dz * cosY;

  // Rotate by pitch around X axis
  const cosP = Math.cos(cam.pitch);
  const sinP = Math.sin(cam.pitch);
  const y2 = dy * cosP - z1 * sinP;
  const z2 = dy * sinP + z1 * cosP;

  // Camera sits at z = -cam.distance looking toward +z
  const cz = z2 + cam.distance;
  const focal = Math.min(viewportWidth, viewportHeight) * 0.94;
  if (cz < 48) {
    return { sx: viewportWidth * 0.5, sy: viewportHeight * 0.5, cz, scale: 0.01, visible: false };
  }

  const scale = focal / cz;
  return {
    sx: viewportWidth * 0.5 + x1 * scale,
    sy: viewportHeight * 0.5 + y2 * scale,
    cz,
    scale,
    visible: true,
  };
}

/**
 * Generates organically bowed 3D quadratic Bezier control points for multi-strand
 * neural/galactic filament bundles connecting two 3D endpoints.
 */
export function buildFilamentStrandControlPoint(
  a: Vec3,
  b: Vec3,
  strandIndex: number,
  strandCount: number,
  timeSec = 0,
  reducedMotion = false
): Vec3 {
  const midX = (a.x + b.x) * 0.5;
  const midY = (a.y + b.y) * 0.5;
  const midZ = (a.z + b.z) * 0.5;

  const chordX = b.x - a.x;
  const chordY = b.y - a.y;
  const chordZ = b.z - a.z;
  const chordLen = Math.hypot(chordX, chordY, chordZ) || 1;

  // Perpendicular lateral & depth basis vectors orthogonal to the chord
  let perpX = -chordY;
  let perpY = chordX;
  const perpLen = Math.hypot(perpX, perpY) || 1;
  perpX /= perpLen;
  perpY /= perpLen;

  const centeredIdx = strandCount <= 1 ? 0 : strandIndex - (strandCount - 1) * 0.5;
  const spread = clamp(chordLen * 0.055, 10, 32);
  const breathe = reducedMotion
    ? 0
    : Math.sin(timeSec * 1.15 + strandIndex * 1.7 + (a.x + b.y) * 0.01) * 4.5;

  // Gentle inward/outward galactic arch + per-strand organic separation
  const archBow = clamp(chordLen * 0.11, 14, 62);
  const sign = (Math.round(a.x + b.y) % 2 === 0 ? 1 : -1) * 0.55;

  return {
    x: midX + perpX * (centeredIdx * spread + archBow * sign + breathe),
    y: midY + perpY * (centeredIdx * spread + archBow * sign - breathe * 0.7),
    z: midZ + (centeredIdx % 2 === 0 ? 1 : -1) * Math.abs(centeredIdx) * 14 + archBow * 0.35,
  };
}

export function evalQuadraticBezier3D(p0: Vec3, p1: Vec3, p2: Vec3, t: number): Vec3 {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const ut2 = 2 * u * t;
  return {
    x: uu * p0.x + ut2 * p1.x + tt * p2.x,
    y: uu * p0.y + ut2 * p1.y + tt * p2.y,
    z: uu * p0.z + ut2 * p1.z + tt * p2.z,
  };
}

export interface ScreenLabelBox {
  id: string;
  x: number;
  y: number;
  halfW: number;
  halfH: number;
}

/**
 * Lightweight 2D bounding-box relaxation pass ensuring projected 3D star/cluster buttons
 * never overlap one another even when orbited to steep viewing angles.
 */
export function resolveScreenLabelCollisions(
  items: ScreenLabelBox[],
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  iterations = 3
): ScreenLabelBox[] {
  const out = items.map((item) => ({
    ...item,
    x: clamp(item.x, bounds.minX + item.halfW, Math.max(bounds.minX + item.halfW, bounds.maxX - item.halfW)),
    y: clamp(item.y, bounds.minY + item.halfH, Math.max(bounds.minY + item.halfH, bounds.maxY - item.halfH)),
  }));

  if (out.length <= 1) return out;

  for (let iter = 0; iter < iterations; iter++) {
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i];
        const b = out[j];
        const reqDx = a.halfW + b.halfW + 8;
        const reqDy = a.halfH + b.halfH + 6;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (absDx < reqDx && absDy < reqDy) {
          const penX = reqDx - absDx;
          const penY = reqDy - absDy;
          if (penY <= penX * 1.15) {
            const signY = dy === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dy);
            const pushY = penY * 0.52 * signY;
            a.y -= pushY;
            b.y += pushY;
          } else {
            const signX = dx === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dx);
            const pushX = penX * 0.52 * signX;
            a.x -= pushX;
            b.x += pushX;
          }
        }
      }
    }

    for (const item of out) {
      item.x = clamp(
        item.x,
        bounds.minX + item.halfW,
        Math.max(bounds.minX + item.halfW, bounds.maxX - item.halfW)
      );
      item.y = clamp(
        item.y,
        bounds.minY + item.halfH,
        Math.max(bounds.minY + item.halfH, bounds.maxY - item.halfH)
      );
    }
  }

  return out;
}
