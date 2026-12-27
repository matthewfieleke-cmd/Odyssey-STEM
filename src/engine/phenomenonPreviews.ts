/**
 * Deterministic Live Phenomenon Preview Resolver for Odyssey's 3D Spatial Cards.
 *
 * Inspects every Lesson's real interactive WidgetConfig (across all 397 lessons)
 * and every SubtopicMeta across all 8 subjects, mapping each card to one of 16
 * richly parameterized luminous scientific visual archetypes so every floating
 * glass window looks like a genuine preview of that exact topic or lab.
 */

import type { Lesson, SubjectId } from '../types/curriculum';
import type { SubtopicMeta } from '../data/subjectCatalog';

export type PhenomenonArchetype =
  | 'orbit-gravity'
  | 'wave-optics'
  | 'force-motion'
  | 'fluid-thermal'
  | 'curve-tangent'
  | 'ratio-fraction'
  | 'geometry-matrix'
  | 'data-probability'
  | 'search-tree'
  | 'code-grid'
  | 'logic-gate'
  | 'cpu-memory'
  | 'circuit-rc'
  | 'ac-filter'
  | 'molecule-bond'
  | 'atom-periodic'
  | 'reaction-energy'
  | 'dna-helix'
  | 'cell-micrograph'
  | 'ecology-evolution'
  | 'cosmic-timeline'
  | 'earth-strata';

export interface PhenomenonPreviewSpec {
  archetype: PhenomenonArchetype;
  /** Short crisp formula / unit scale label rendered in top-right of preview window. */
  formulaTag: string;
  /** Primary luminous stroke accent color (matches subject palette on dark spatial glass). */
  primaryHex: string;
  /** Secondary structural line color. */
  secondaryHex: string;
  /** Focal highlight / pulsing beacon color (brushed gold or coral-amber). */
  highlightHex: string;
  /** Deterministic seed [0..1] derived from lesson/subtopic ID to vary waveform/node shapes. */
  seed: number;
  /** Optional quantitative parameter driving visual variation (e.g., frequency, eccentricity, count). */
  paramA: number;
  paramB: number;
}

const SUBJECT_PREVIEW_PALETTES: Record<
  SubjectId,
  { primary: string; secondary: string; highlight: string }
> = {
  math: { primary: '#38BDF8', secondary: '#818CF8', highlight: '#F3C979' },
  cs: { primary: '#2DD4BF', secondary: '#38BDF8', highlight: '#F3C979' },
  ce: { primary: '#818CF8', secondary: '#2DD4BF', highlight: '#F59E0B' },
  ee: { primary: '#F59E0B', secondary: '#2DD4BF', highlight: '#F07143' },
  physics: { primary: '#A78BFA', secondary: '#38BDF8', highlight: '#F3C979' },
  chemistry: { primary: '#34D399', secondary: '#2DD4BF', highlight: '#F3C979' },
  biology: { primary: '#FB7185', secondary: '#34D399', highlight: '#F3C979' },
  bighistory: { primary: '#FB923C', secondary: '#F3C979', highlight: '#38BDF8' },
};

function hashStringToUnit(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function mapWidgetTypeToArchetype(
  widgetType: string,
  subjectId: SubjectId
): { archetype: PhenomenonArchetype; tag: string } {
  switch (widgetType) {
    // Mathematics
    case 'coordinate-graph':
    case 'math-linear-lab':
      return { archetype: 'curve-tangent', tag: 'f(x) · dy/dx' };
    case 'math-number-line':
    case 'math-fraction-strip':
    case 'math-place-value':
    case 'math-ratio-tape':
    case 'math-balance-scale':
    case 'paper-fold':
      return { archetype: 'ratio-fraction', tag: 'a : b · Σ' };
    case 'math-geometry-lab':
      return { archetype: 'geometry-matrix', tag: 'Δ · θ · V' };
    case 'math-data-lab':
    case 'math-spinner-lab':
      return { archetype: 'data-probability', tag: 'P(A) · σ' };
    case 'math-zeno-newton-lab':
      return { archetype: 'curve-tangent', tag: 'lim · ẏ = 2t' };
    case 'math-leibniz-ftc-lab':
      return { archetype: 'curve-tangent', tag: 'dy/dx · ∫f dx' };
    case 'math-eratosthenes-lab':
      return { archetype: 'geometry-matrix', tag: '7.2° · 40,000 km' };

    // Computer Science
    case 'algorithm-trace':
    case 'cs-graph-tree':
    case 'cs-bighistory-search':
    case 'cs-algorithm-lab':
      return { archetype: 'search-tree', tag: 'O(log n)' };
    case 'cs-robot-grid':
    case 'cs-code-stepper':
    case 'cs-binary-logic':
    case 'cs-data-structure':
    case 'cs-request-trace':
    case 'cs-field-station':
    case 'caesar-cipher':
      return { archetype: 'code-grid', tag: '01 · LOOP' };

    // Computer Engineering
    case 'logic-gate':
    case 'vault-lock':
    case 'ce-bits-gate-lab':
    case 'ce-adder-overflow':
      return { archetype: 'logic-gate', tag: 'XOR · AND' };
    case 'ce-signal-bench':
    case 'ce-compute-probe':
    case 'ce-memory-clock':
    case 'ce-cpu-stepper':
    case 'ce-field-station-hw':
    case 'ce-architecture-lab':
      return { archetype: 'cpu-memory', tag: 'CLK · ALU' };

    // Electrical Engineering
    case 'circuit-sandbox':
    case 'led-resistor':
    case 'ee-meter-probe':
    case 'ee-dc-circuit':
    case 'ee-divider-load':
    case 'ee-rc-rl-transient':
      return { archetype: 'circuit-rc', tag: 'V = IR · τ' };
    case 'ee-ac-filter':
    case 'ee-devices-energy':
    case 'ee-measurement-adc':
    case 'ee-lake-readout-capstone':
      return { archetype: 'ac-filter', tag: 'f_c · dB' };

    // Physics
    case 'physics-sim':
    case 'mars-lander':
    case 'physics-kepler-lab':
      return { archetype: 'orbit-gravity', tag: 'T² = a³ · e' };
    case 'physics-galileo-lab':
      return { archetype: 'curve-tangent', tag: 'd ∝ t² · y=ax²' };
    case 'physics-wave-optics':
    case 'physics-em-atoms':
      return { archetype: 'wave-optics', tag: 'λ · ν · c' };
    case 'physics-motion-graph':
    case 'physics-cart-reversal':
    case 'physics-force-lab':
    case 'physics-energy-momentum':
      return { archetype: 'force-motion', tag: 'F = ma · Δp' };
    case 'physics-thermal-fluid':
    case 'physics-buoyancy-capstone':
      return { archetype: 'fluid-thermal', tag: 'ρgV · ΔT' };
    case 'physics-historical-lab':
      return { archetype: 'fluid-thermal', tag: 'η · Δλ · Δmc²' };

    // Chemistry
    case 'chemistry-lab':
    case 'ice-lattice':
    case 'chem-bonding-mystery':
      return { archetype: 'molecule-bond', tag: 'VSEPR · ΔEN' };
    case 'chem-atom-periodic':
      return { archetype: 'atom-periodic', tag: 'Z · e⁻' };
    case 'chem-matter-separation':
    case 'chem-stoich-balance':
    case 'chem-gas-solution':
    case 'chem-kinetics-ph-redox':
    case 'chem-crystal-equilibrium':
    case 'chem-lake-calibration':
      return { archetype: 'reaction-energy', tag: 'ΔH · K_eq' };

    // Biology
    case 'bio-system':
      return { archetype: 'dna-helix', tag: 'DNA · 3′→5′' };
    case 'bio-specimen-lab':
    case 'bio-wooden-spoon-lab':
      return { archetype: 'cell-micrograph', tag: '400× · μm' };
    case 'bio-trial-experiment':
    case 'bio-evolution-lab':
    case 'bio-field-notebook-capstone':
    case 'creature-evo':
      return { archetype: 'ecology-evolution', tag: 'R = h²S' };
    case 'bio-historical-lab':
      return { archetype: 'cell-micrograph', tag: 'RR · ΔT/Δh' };

    // Big History
    case 'cosmic-timeline':
    case 'cosmic-calendar':
    case 'bh-zoom-timeline':
      return { archetype: 'cosmic-timeline', tag: '13.8B yr' };
    case 'bh-stone-step-lab':
    case 'bh-evidence-lab':
    case 'bh-notice-specimen':
    case 'bh-object-capstone':
      return { archetype: 'earth-strata', tag: 'Δt · Myr' };

    default:
      return fallbackForSubject(subjectId);
  }
}

function fallbackForSubject(subjectId: SubjectId): {
  archetype: PhenomenonArchetype;
  tag: string;
} {
  switch (subjectId) {
    case 'math':
      return { archetype: 'curve-tangent', tag: 'f(x)' };
    case 'cs':
      return { archetype: 'search-tree', tag: 'O(log n)' };
    case 'ce':
      return { archetype: 'logic-gate', tag: 'CLK · 0/1' };
    case 'ee':
      return { archetype: 'circuit-rc', tag: 'V · τ=RC' };
    case 'physics':
      return { archetype: 'orbit-gravity', tag: 'F · E · λ' };
    case 'chemistry':
      return { archetype: 'molecule-bond', tag: '10⁻¹⁰ m' };
    case 'biology':
      return { archetype: 'dna-helix', tag: 'DNA · CELL' };
    case 'bighistory':
      return { archetype: 'cosmic-timeline', tag: '13.8B yr' };
  }
}

function refineArchetypeByKeywords(
  text: string,
  subjectId: SubjectId,
  current: { archetype: PhenomenonArchetype; tag: string }
): { archetype: PhenomenonArchetype; tag: string } {
  const lower = text.toLowerCase();

  // Physics & Big History celestial / wave / fluid / force keywords
  if (subjectId === 'physics' || subjectId === 'bighistory') {
    if (/\b(orbit|orbital|gravity|gravitation|planet|cannonball|lander|escape|moon|kepler)\b/.test(lower)) {
      return { archetype: 'orbit-gravity', tag: 'v = √GM/r' };
    }
    if (/\b(wave|waves|light|optics|snell|spectr\w*|starlight|refract\w*|sound|harmonic|interfer\w*)\b/.test(lower)) {
      return { archetype: 'wave-optics', tag: 'λ · ν · c' };
    }
    if (/\b(buoyan\w*|fluid|fluids|pressure|thermal|heat|entropy|phase|hull|float|archimedes)\b/.test(lower)) {
      return { archetype: 'fluid-thermal', tag: 'ρgV · ΔT' };
    }
    if (/\b(energy|momentum|work|collision|orbit|gravity|kepler|planetary|conservation)\b/.test(lower)) {
      return { archetype: 'orbit-gravity', tag: 'ΔE · p = mv' };
    }
    if (/\b(force|forces|newton|friction|torque|interaction\w*|cart)\b/.test(lower)) {
      return { archetype: 'force-motion', tag: 'F = ma' };
    }
    if (/\b(measurement|motion|velocity|speed|acceleration|kinematic\w*|graph|slope|displacement|free fall|frame)\b/.test(lower)) {
      return { archetype: 'curve-tangent', tag: 'x(t) · v(t)' };
    }
  }

  // Biology keywords
  if (subjectId === 'biology') {
    if (/\b(dna|rna|codon|gene|genes|genetic\w*|inherit\w*|heredit\w*|chromosom\w*|helix|mutat\w*)\b/.test(lower)) {
      return { archetype: 'dna-helix', tag: 'DNA · 3′→5′' };
    }
    if (/\b(cell|cells|membrane|osmosis|micrograph|stomata|xylem|phloem|leaf|plant|organelle|mitochondr\w*)\b/.test(lower)) {
      return { archetype: 'cell-micrograph', tag: '400× · μm' };
    }
    if (/\b(evolv\w*|evolution|finch|moth|fossil|ecolog\w*|trophic|predator|select\w*|ecosystem|species)\b/.test(lower)) {
      return { archetype: 'ecology-evolution', tag: 'R = h²S' };
    }
  }

  // Chemistry keywords
  if (subjectId === 'chemistry') {
    if (/\b(atom|atoms|proton|neutron|electron|isotope|periodic|valence|orbital)\b/.test(lower)) {
      return { archetype: 'atom-periodic', tag: 'Z · e⁻' };
    }
    if (/\b(bond|bonding|molecule|molecular|vsepr|polar|crystal|ice|lattice)\b/.test(lower)) {
      return { archetype: 'molecule-bond', tag: 'VSEPR · Å' };
    }
    if (/\b(reaction|stoich\w*|equilibrium|acid|base|ph|redox|kinetics|gas|solution|enthalpy|mixture)\b/.test(lower)) {
      return { archetype: 'reaction-energy', tag: 'ΔH · K_eq' };
    }
  }

  // Computer Engineering & Electrical Engineering keywords
  if (subjectId === 'ce') {
    if (/\b(cpu|register|memory|flip-flop|clock|pipeline|datapath|alu|cache)\b/.test(lower)) {
      return { archetype: 'cpu-memory', tag: 'CLK · ALU' };
    }
    if (/\b(gate|gates|boolean|adder|xor|nand|binary|bits?|vault)\b/.test(lower)) {
      return { archetype: 'logic-gate', tag: '0 / 1 · XOR' };
    }
  }

  if (subjectId === 'ee') {
    if (/\b(filter|sine|ac|resonance|op-amp|adc|frequency|phase|bode|signal|spectrum)\b/.test(lower)) {
      return { archetype: 'ac-filter', tag: 'f_c · Hz' };
    }
    if (/\b(circuit|ohm|voltage|resistor|divider|capacitor|inductor|diode|current|power)\b/.test(lower)) {
      return { archetype: 'circuit-rc', tag: 'V = IR · τ' };
    }
  }

  // Computer Science keywords
  if (subjectId === 'cs') {
    if (/\b(tree|trees|graph|graphs|search|sort|sorting|dijkstra|huffman|bfs|dfs|logarithm\w*|binary search)\b/.test(lower)) {
      return { archetype: 'search-tree', tag: 'O(log n)' };
    }
    if (/\b(loop|loops|grid|robot|cipher|packet|http|array|stack|queue|code|variable)\b/.test(lower)) {
      return { archetype: 'code-grid', tag: '01 · LOOP' };
    }
  }

  // Mathematics keywords
  if (subjectId === 'math') {
    if (/\b(matrix|matrices|vector|vectors|geometry|angle|triangle|pythag\w*|area|volume|symmetr\w*|polygon)\b/.test(lower)) {
      return { archetype: 'geometry-matrix', tag: 'Δ · θ · A' };
    }
    if (/\b(probab\w*|bayes|stat\w*|mean|median|distribut\w*|spread|sample|spinner|chance)\b/.test(lower)) {
      return { archetype: 'data-probability', tag: 'P(A) · μ' };
    }
    if (/\b(ratio|fraction|proportion|number line|place value|percent|balance)\b/.test(lower)) {
      return { archetype: 'ratio-fraction', tag: 'a : b · Σ' };
    }
    if (/\b(deriv\w*|slope|tangent|integral|curve|linear|function|graph|rate|calculus)\b/.test(lower)) {
      return { archetype: 'curve-tangent', tag: 'f(x) · dy/dx' };
    }
  }

  // Big History deep-time & geology keywords
  if (subjectId === 'bighistory') {
    if (/\b(rock|stone|plate|strata|clay|zircon|fossil|earth|city|farm|tablet|geolog\w*)\b/.test(lower)) {
      return { archetype: 'earth-strata', tag: '4.54B yr' };
    }
    if (/\b(cosmic|big bang|star|stars|supernova|calendar|redshift|microwave|deep time|universe|galaxy)\b/.test(lower)) {
      return { archetype: 'cosmic-timeline', tag: '13.8B yr' };
    }
  }

  return current;
}

/**
 * Resolves a rich, deterministic live phenomenon preview spec for ANY of Odyssey's 397 lessons.
 */
export function resolveLessonPhenomenonPreview(lesson: Lesson): PhenomenonPreviewSpec {
  const palette = SUBJECT_PREVIEW_PALETTES[lesson.subjectId];
  const widgetStep = lesson.steps.find((s) => Boolean(s.widget));
  const base = widgetStep?.widget
    ? mapWidgetTypeToArchetype(widgetStep.widget.type, lesson.subjectId)
    : fallbackForSubject(lesson.subjectId);

  const refined = refineArchetypeByKeywords(
    `${lesson.title} ${lesson.subtitle} ${lesson.centralQuestion ?? ''}`,
    lesson.subjectId,
    base
  );

  const seed = hashStringToUnit(lesson.id);
  const seedB = hashStringToUnit(`${lesson.id}:b`);

  return {
    archetype: refined.archetype,
    formulaTag: refined.tag,
    primaryHex: palette.primary,
    secondaryHex: palette.secondary,
    highlightHex: palette.highlight,
    seed,
    paramA: 0.25 + seed * 0.75,
    paramB: 0.2 + seedB * 0.8,
  };
}

/**
 * Resolves a rich, deterministic live phenomenon preview spec for any Subtopic card.
 */
export function resolveSubtopicPhenomenonPreview(
  subtopic: SubtopicMeta
): PhenomenonPreviewSpec {
  const palette = SUBJECT_PREVIEW_PALETTES[subtopic.subjectId];
  // Inspect first lesson's real widget if available, then refine by subtopic title/summary
  const leadLesson = subtopic.lessons[0];
  const leadWidget = leadLesson?.steps.find((s) => Boolean(s.widget))?.widget;
  const base = leadWidget
    ? mapWidgetTypeToArchetype(leadWidget.type, subtopic.subjectId)
    : fallbackForSubject(subtopic.subjectId);

  const refined = refineArchetypeByKeywords(
    `${subtopic.title} ${subtopic.summary}`,
    subtopic.subjectId,
    base
  );

  const seed = hashStringToUnit(subtopic.id);
  const seedB = hashStringToUnit(`${subtopic.id}:sub`);

  return {
    archetype: refined.archetype,
    formulaTag: refined.tag,
    primaryHex: palette.primary,
    secondaryHex: palette.secondary,
    highlightHex: palette.highlight,
    seed,
    paramA: 0.3 + seed * 0.7,
    paramB: 0.25 + seedB * 0.75,
  };
}
