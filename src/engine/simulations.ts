// Pure, deterministic STEM & Big History calculation engines.
// Decoupled from React components so all math, physics, chemistry, biology,
// logic, and cosmic scale functions are fast and unit-testable.

// 1. MATHEMATICS: Secant, Tangent, Derivative & Area
export type CurveType = 'quadratic' | 'cubic' | 'sine';

export function evaluateCurve(curve: CurveType, x: number): number {
  switch (curve) {
    case 'quadratic':
      return 0.5 * x * x;
    case 'cubic':
      return 0.15 * x * x * x - 0.6 * x + 1.5;
    case 'sine':
      return 2 * Math.sin(x) + 2.5;
  }
}

export function computeDerivative(curve: CurveType, x: number): number {
  switch (curve) {
    case 'quadratic':
      return x;
    case 'cubic':
      return 0.45 * x * x - 0.6;
    case 'sine':
      return 2 * Math.cos(x);
  }
}

export function computeSecantSlope(curve: CurveType, x: number, h: number): number {
  if (Math.abs(h) < 1e-6) {
    return computeDerivative(curve, x);
  }
  return (evaluateCurve(curve, x + h) - evaluateCurve(curve, x)) / h;
}

// 2. COMPUTER SCIENCE: Binary Search Trace
export interface BinarySearchStep {
  stepNumber: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  comparison: 'found' | 'go-right' | 'go-left' | 'not-found';
  eliminatedCount: number;
  remainingCount: number;
  note: string;
}

export function generateBinarySearchTrace(
  sortedArray: number[],
  target: number
): { steps: BinarySearchStep[]; foundIndex: number; linearComparisons: number } {
  const steps: BinarySearchStep[] = [];
  let low = 0;
  let high = sortedArray.length - 1;
  let foundIndex = -1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const midValue = sortedArray[mid];
    const remainingBefore = high - low + 1;

    if (midValue === target) {
      foundIndex = mid;
      steps.push({
        stepNumber: steps.length + 1,
        low,
        high,
        mid,
        midValue,
        comparison: 'found',
        eliminatedCount: remainingBefore - 1,
        remainingCount: 1,
        note: `Middle value ${midValue} equals target ${target}. Found at index ${mid}.`,
      });
      break;
    } else if (midValue < target) {
      const eliminated = mid - low + 1;
      steps.push({
        stepNumber: steps.length + 1,
        low,
        high,
        mid,
        midValue,
        comparison: 'go-right',
        eliminatedCount: eliminated,
        remainingCount: high - mid,
        note: `${midValue} < ${target}: discard index ${low} through ${mid} (${eliminated} items).`,
      });
      low = mid + 1;
    } else {
      const eliminated = high - mid + 1;
      steps.push({
        stepNumber: steps.length + 1,
        low,
        high,
        mid,
        midValue,
        comparison: 'go-left',
        eliminatedCount: eliminated,
        remainingCount: mid - low,
        note: `${midValue} > ${target}: discard index ${mid} through ${high} (${eliminated} items).`,
      });
      high = mid - 1;
    }
  }

  if (foundIndex === -1) {
    steps.push({
      stepNumber: steps.length + 1,
      low,
      high,
      mid: -1,
      midValue: NaN,
      comparison: 'not-found',
      eliminatedCount: 0,
      remainingCount: 0,
      note: `Search window is empty. Target ${target} is not in the sorted array.`,
    });
  }

  const linearIndex = sortedArray.indexOf(target);
  const linearComparisons = linearIndex >= 0 ? linearIndex + 1 : sortedArray.length;

  return { steps, foundIndex, linearComparisons };
}

export function maxBinarySearchSteps(n: number): number {
  if (n <= 0) return 0;
  return Math.floor(Math.log2(n)) + 1;
}

// 3. COMPUTER ENGINEERING: Logic Gates & Half-Adder
export type Bit = 0 | 1;

export function evaluateGate(gate: 'AND' | 'OR' | 'XOR', a: Bit, b: Bit): Bit {
  switch (gate) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0;
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0;
    case 'XOR':
      return a !== b ? 1 : 0;
  }
}

export interface HalfAdderResult {
  a: Bit;
  b: Bit;
  sum: Bit;
  carry: Bit;
  decimalTotal: number;
  binaryString: string;
}

export function evaluateHalfAdder(a: Bit, b: Bit): HalfAdderResult {
  const sum = evaluateGate('XOR', a, b);
  const carry = evaluateGate('AND', a, b);
  return {
    a,
    b,
    sum,
    carry,
    decimalTotal: a + b,
    binaryString: `${carry}${sum}`,
  };
}

export function getHalfAdderTruthTable(): HalfAdderResult[] {
  const inputs: [Bit, Bit][] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];
  return inputs.map(([a, b]) => evaluateHalfAdder(a, b));
}

// 4. ELECTRICAL ENGINEERING: Ohm's Law, Voltage Divider & Electron Drift
export interface CircuitMetrics {
  voltageV: number;
  r1Ohm: number;
  r2Ohm: number;
  totalResistanceOhm: number;
  currentAmp: number;
  currentMilliAmp: number;
  vOutV: number;
  powerWatt: number;
  driftVelocityMmPerSec: number; // Physically realistic copper wire drift velocity
  fieldSpeedFractionOfC: number; // ~0.7c signal propagation speed
}

export function evaluateCircuit(
  voltageV: number,
  r1Ohm: number,
  r2Ohm = 0
): CircuitMetrics {
  const safeR1 = Math.max(1, r1Ohm);
  const safeR2 = Math.max(0, r2Ohm);
  const totalResistanceOhm = safeR1 + safeR2;
  const currentAmp = voltageV / totalResistanceOhm;
  const currentMilliAmp = currentAmp * 1000;
  const vOutV = safeR2 > 0 ? voltageV * (safeR2 / totalResistanceOhm) : voltageV;
  const powerWatt = voltageV * currentAmp;

  // Drift velocity v_d = I / (n * q * A) for 18 AWG copper wire:
  // n = 8.49e28 electrons/m^3, q = 1.602e-19 C, A = 0.823e-6 m^2
  const nqa = 8.49e28 * 1.602e-19 * 0.823e-6;
  const driftVelocityMmPerSec = (currentAmp / nqa) * 1000;

  return {
    voltageV,
    r1Ohm: safeR1,
    r2Ohm: safeR2,
    totalResistanceOhm,
    currentAmp,
    currentMilliAmp,
    vOutV,
    powerWatt,
    driftVelocityMmPerSec,
    fieldSpeedFractionOfC: 0.72,
  };
}

// 5. PHYSICS: Newton's Cannonball Orbital Mechanics
export const EARTH_MU = 398600.4418; // km^3 / s^2
export const EARTH_RADIUS_KM = 6371;

export function circularOrbitSpeed(altitudeKm: number): number {
  const r = EARTH_RADIUS_KM + altitudeKm;
  return Math.sqrt(EARTH_MU / r);
}

export function escapeSpeed(altitudeKm: number): number {
  const r = EARTH_RADIUS_KM + altitudeKm;
  return Math.sqrt((2 * EARTH_MU) / r);
}

export type OrbitRegime = 'suborbital' | 'circular' | 'elliptical' | 'escape';

export function classifyOrbitVelocity(velocityKmS: number, altitudeKm: number): OrbitRegime {
  const vCirc = circularOrbitSpeed(altitudeKm);
  const vEsc = escapeSpeed(altitudeKm);
  if (velocityKmS < vCirc * 0.96) return 'suborbital';
  if (velocityKmS <= vCirc * 1.04) return 'circular';
  if (velocityKmS < vEsc) return 'elliptical';
  return 'escape';
}

export interface OrbitPoint {
  x: number; // Earth radii
  y: number; // Earth radii
}

export function simulateNewtonCannonball(
  velocityKmS: number,
  altitudeKm: number,
  maxSteps = 420
): { points: OrbitPoint[]; regime: OrbitRegime; crashed: boolean; apogeeKm: number } {
  const regime = classifyOrbitVelocity(velocityKmS, altitudeKm);
  const r0 = EARTH_RADIUS_KM + altitudeKm;
  let x = 0;
  let y = r0;
  let vx = velocityKmS;
  let vy = 0;

  const dt = 28; // seconds per RK4 step
  const points: OrbitPoint[] = [{ x: x / EARTH_RADIUS_KM, y: y / EARTH_RADIUS_KM }];
  let crashed = false;
  let maxR = r0;

  const accel = (px: number, py: number) => {
    const r2 = px * px + py * py;
    const r = Math.sqrt(r2);
    const factor = -EARTH_MU / (r2 * r);
    return { ax: factor * px, ay: factor * py };
  };

  for (let i = 0; i < maxSteps; i++) {
    // RK4 integration for energy-conserving orbits
    const k1a = accel(x, y);
    const k1vx = k1a.ax;
    const k1vy = k1a.ay;
    const k1x = vx;
    const k1y = vy;

    const k2a = accel(x + 0.5 * dt * k1x, y + 0.5 * dt * k1y);
    const k2vx = k2a.ax;
    const k2vy = k2a.ay;
    const k2x = vx + 0.5 * dt * k1vx;
    const k2y = vy + 0.5 * dt * k1vy;

    const k3a = accel(x + 0.5 * dt * k2x, y + 0.5 * dt * k2y);
    const k3vx = k3a.ax;
    const k3vy = k3a.ay;
    const k3x = vx + 0.5 * dt * k2vx;
    const k3y = vy + 0.5 * dt * k2vy;

    const k4a = accel(x + dt * k3x, y + dt * k3y);
    const k4vx = k4a.ax;
    const k4vy = k4a.ay;
    const k4x = vx + dt * k3vx;
    const k4y = vy + dt * k3vy;

    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    vx += (dt / 6) * (k1vx + 2 * k2vx + 2 * k3vx + k4vx);
    vy += (dt / 6) * (k1vy + 2 * k2vy + 2 * k3vy + k4vy);

    const r = Math.hypot(x, y);
    if (r > maxR) maxR = r;

    if (r <= EARTH_RADIUS_KM) {
      crashed = true;
      const scale = EARTH_RADIUS_KM / r;
      points.push({ x: (x * scale) / EARTH_RADIUS_KM, y: (y * scale) / EARTH_RADIUS_KM });
      break;
    }

    points.push({ x: x / EARTH_RADIUS_KM, y: y / EARTH_RADIUS_KM });

    if (r > EARTH_RADIUS_KM * 4.2) {
      break;
    }
  }

  return {
    points,
    regime,
    crashed,
    apogeeKm: Math.max(0, Math.round(maxR - EARTH_RADIUS_KM)),
  };
}

// 6. CHEMISTRY: Electronegativity & Chemical Bonding
export interface ElementInfo {
  symbol: string;
  name: string;
  atomicNumber: number;
  electronegativity: number; // Pauling scale
  valenceElectrons: number;
  shells: number[];
  category: 'nonmetal' | 'alkali' | 'halogen' | 'metalloid';
}

export const CHEM_ELEMENTS: Record<string, ElementInfo> = {
  H: { symbol: 'H', name: 'Hydrogen', atomicNumber: 1, electronegativity: 2.2, valenceElectrons: 1, shells: [1], category: 'nonmetal' },
  Li: { symbol: 'Li', name: 'Lithium', atomicNumber: 3, electronegativity: 0.98, valenceElectrons: 1, shells: [2, 1], category: 'alkali' },
  C: { symbol: 'C', name: 'Carbon', atomicNumber: 6, electronegativity: 2.55, valenceElectrons: 4, shells: [2, 4], category: 'nonmetal' },
  N: { symbol: 'N', name: 'Nitrogen', atomicNumber: 7, electronegativity: 3.04, valenceElectrons: 5, shells: [2, 5], category: 'nonmetal' },
  O: { symbol: 'O', name: 'Oxygen', atomicNumber: 8, electronegativity: 3.44, valenceElectrons: 6, shells: [2, 6], category: 'nonmetal' },
  F: { symbol: 'F', name: 'Fluorine', atomicNumber: 9, electronegativity: 3.98, valenceElectrons: 7, shells: [2, 7], category: 'halogen' },
  Na: { symbol: 'Na', name: 'Sodium', atomicNumber: 11, electronegativity: 0.93, valenceElectrons: 1, shells: [2, 8, 1], category: 'alkali' },
  Cl: { symbol: 'Cl', name: 'Chlorine', atomicNumber: 17, electronegativity: 3.16, valenceElectrons: 7, shells: [2, 8, 7], category: 'halogen' },
};

export type BondCategory = 'Nonpolar Covalent' | 'Polar Covalent' | 'Ionic';

export interface BondAnalysis {
  left: ElementInfo;
  right: ElementInfo;
  deltaEN: number;
  bondType: BondCategory;
  electronCloudShift: number; // -1 (all left) to +1 (all right)
  ionicCharacterPercent: number; // Pauling empirical formula: 100 * (1 - exp(-0.25 * dEN^2))
  summary: string;
}

export function evaluateBond(leftSymbol: string, rightSymbol: string): BondAnalysis {
  const left = CHEM_ELEMENTS[leftSymbol] ?? CHEM_ELEMENTS.H;
  const right = CHEM_ELEMENTS[rightSymbol] ?? CHEM_ELEMENTS.Cl;
  const diff = right.electronegativity - left.electronegativity;
  const deltaEN = Number(Math.abs(diff).toFixed(2));

  let bondType: BondCategory;
  if (deltaEN < 0.4) {
    bondType = 'Nonpolar Covalent';
  } else if (deltaEN < 1.7) {
    bondType = 'Polar Covalent';
  } else {
    bondType = 'Ionic';
  }

  const ionicCharacterPercent = Math.round(100 * (1 - Math.exp(-0.25 * deltaEN * deltaEN)));
  const electronCloudShift = Math.max(-1, Math.min(1, diff / 2.2));

  let summary = '';
  if (bondType === 'Nonpolar Covalent') {
    summary = 'Both nuclei pull on the shared electron pair nearly equally, keeping charge symmetrical.';
  } else if (bondType === 'Polar Covalent') {
    const stronger = diff >= 0 ? right.name : left.name;
    summary = `${stronger} pulls the shared electron density closer, creating partial charges (δ− and δ+).`;
  } else {
    const stronger = diff >= 0 ? right.name : left.name;
    const weaker = diff >= 0 ? left.name : right.name;
    summary = `${stronger} strips a valence electron from ${weaker}, locking oppositely charged ions in electrostatic attraction.`;
  }

  return {
    left,
    right,
    deltaEN,
    bondType,
    electronCloudShift,
    ionicCharacterPercent,
    summary,
  };
}

// 7. BIOLOGY: DNA -> mRNA -> Protein Folding
export interface AminoAcidInfo {
  code: string;
  name: string;
  property: 'hydrophobic' | 'hydrophilic' | 'charged' | 'stop';
  colorHex: string;
}

const CODON_TABLE: Record<string, AminoAcidInfo> = {
  AUG: { code: 'Met', name: 'Methionine (Start)', property: 'hydrophobic', colorHex: '#D97706' },
  UUU: { code: 'Phe', name: 'Phenylalanine', property: 'hydrophobic', colorHex: '#D97706' },
  UUC: { code: 'Phe', name: 'Phenylalanine', property: 'hydrophobic', colorHex: '#D97706' },
  UUA: { code: 'Leu', name: 'Leucine', property: 'hydrophobic', colorHex: '#D97706' },
  UUG: { code: 'Leu', name: 'Leucine', property: 'hydrophobic', colorHex: '#D97706' },
  GAA: { code: 'Glu', name: 'Glutamic Acid', property: 'charged', colorHex: '#2563EB' },
  GAG: { code: 'Glu', name: 'Glutamic Acid', property: 'charged', colorHex: '#2563EB' },
  GUA: { code: 'Val', name: 'Valine', property: 'hydrophobic', colorHex: '#D97706' },
  GUG: { code: 'Val', name: 'Valine', property: 'hydrophobic', colorHex: '#D97706' },
  GUU: { code: 'Val', name: 'Valine', property: 'hydrophobic', colorHex: '#D97706' },
  GUC: { code: 'Val', name: 'Valine', property: 'hydrophobic', colorHex: '#D97706' },
  AAA: { code: 'Lys', name: 'Lysine', property: 'charged', colorHex: '#2563EB' },
  AAG: { code: 'Lys', name: 'Lysine', property: 'charged', colorHex: '#2563EB' },
  AGU: { code: 'Ser', name: 'Serine', property: 'hydrophilic', colorHex: '#059669' },
  AGC: { code: 'Ser', name: 'Serine', property: 'hydrophilic', colorHex: '#059669' },
  UCU: { code: 'Ser', name: 'Serine', property: 'hydrophilic', colorHex: '#059669' },
  UCC: { code: 'Ser', name: 'Serine', property: 'hydrophilic', colorHex: '#059669' },
  UCA: { code: 'Ser', name: 'Serine', property: 'hydrophilic', colorHex: '#059669' },
  UCG: { code: 'Ser', name: 'Serine', property: 'hydrophilic', colorHex: '#059669' },
  CCU: { code: 'Pro', name: 'Proline', property: 'hydrophobic', colorHex: '#D97706' },
  CCC: { code: 'Pro', name: 'Proline', property: 'hydrophobic', colorHex: '#D97706' },
  CCA: { code: 'Pro', name: 'Proline', property: 'hydrophobic', colorHex: '#D97706' },
  CCG: { code: 'Pro', name: 'Proline', property: 'hydrophobic', colorHex: '#D97706' },
  ACU: { code: 'Thr', name: 'Threonine', property: 'hydrophilic', colorHex: '#059669' },
  ACC: { code: 'Thr', name: 'Threonine', property: 'hydrophilic', colorHex: '#059669' },
  ACA: { code: 'Thr', name: 'Threonine', property: 'hydrophilic', colorHex: '#059669' },
  ACG: { code: 'Thr', name: 'Threonine', property: 'hydrophilic', colorHex: '#059669' },
  GCU: { code: 'Ala', name: 'Alanine', property: 'hydrophobic', colorHex: '#D97706' },
  GCC: { code: 'Ala', name: 'Alanine', property: 'hydrophobic', colorHex: '#D97706' },
  GCA: { code: 'Ala', name: 'Alanine', property: 'hydrophobic', colorHex: '#D97706' },
  GCG: { code: 'Ala', name: 'Alanine', property: 'hydrophobic', colorHex: '#D97706' },
  GAU: { code: 'Asp', name: 'Aspartic Acid', property: 'charged', colorHex: '#2563EB' },
  GAC: { code: 'Asp', name: 'Aspartic Acid', property: 'charged', colorHex: '#2563EB' },
  GGU: { code: 'Gly', name: 'Glycine', property: 'hydrophilic', colorHex: '#059669' },
  GGC: { code: 'Gly', name: 'Glycine', property: 'hydrophilic', colorHex: '#059669' },
  GGA: { code: 'Gly', name: 'Glycine', property: 'hydrophilic', colorHex: '#059669' },
  GGG: { code: 'Gly', name: 'Glycine', property: 'hydrophilic', colorHex: '#059669' },
  CAU: { code: 'His', name: 'Histidine', property: 'charged', colorHex: '#2563EB' },
  CAC: { code: 'His', name: 'Histidine', property: 'charged', colorHex: '#2563EB' },
  CAA: { code: 'Gln', name: 'Glutamine', property: 'hydrophilic', colorHex: '#059669' },
  CAG: { code: 'Gln', name: 'Glutamine', property: 'hydrophilic', colorHex: '#059669' },
  CGU: { code: 'Arg', name: 'Arginine', property: 'charged', colorHex: '#2563EB' },
  CGC: { code: 'Arg', name: 'Arginine', property: 'charged', colorHex: '#2563EB' },
  CGA: { code: 'Arg', name: 'Arginine', property: 'charged', colorHex: '#2563EB' },
  CGG: { code: 'Arg', name: 'Arginine', property: 'charged', colorHex: '#2563EB' },
  AGA: { code: 'Arg', name: 'Arginine', property: 'charged', colorHex: '#2563EB' },
  AGG: { code: 'Arg', name: 'Arginine', property: 'charged', colorHex: '#2563EB' },
  UAA: { code: 'STOP', name: 'Stop Codon', property: 'stop', colorHex: '#E11D48' },
  UAG: { code: 'STOP', name: 'Stop Codon', property: 'stop', colorHex: '#E11D48' },
  UGA: { code: 'STOP', name: 'Stop Codon', property: 'stop', colorHex: '#E11D48' },
};

const FALLBACK_AA: AminoAcidInfo = {
  code: 'Xaa',
  name: 'Neutral Residue',
  property: 'hydrophilic',
  colorHex: '#059669',
};

export function transcribeDNATemplateToMRNA(dnaTemplate: string): string {
  // Template strand 3' -> 5' transcribed into mRNA 5' -> 3'
  const map: Record<string, string> = { A: 'U', T: 'A', C: 'G', G: 'C' };
  return dnaTemplate
    .toUpperCase()
    .split('')
    .map((base) => map[base] ?? 'U')
    .join('');
}

export interface TranslationResult {
  mrna: string;
  codons: string[];
  aminoAcids: AminoAcidInfo[];
  hasPrematureStop: boolean;
  foldingState: 'Functional Globular Fold' | 'Misfolded / Sticky Patch' | 'Truncated Peptide';
}

export function translateMRNA(mrna: string): TranslationResult {
  const clean = mrna.toUpperCase().replace(/[^AUCG]/g, '');
  const codons: string[] = [];
  const aminoAcids: AminoAcidInfo[] = [];
  let hasPrematureStop = false;

  for (let i = 0; i + 2 < clean.length; i += 3) {
    const codon = clean.slice(i, i + 3);
    codons.push(codon);
    const aa = CODON_TABLE[codon] ?? FALLBACK_AA;
    aminoAcids.push(aa);
    if (aa.property === 'stop' && i + 3 < clean.length) {
      hasPrematureStop = true;
      break;
    }
  }

  let foldingState: TranslationResult['foldingState'] = 'Functional Globular Fold';
  const hydrophobicCount = aminoAcids.filter((a) => a.property === 'hydrophobic').length;
  const chargedCount = aminoAcids.filter((a) => a.property === 'charged').length;

  if (hasPrematureStop || aminoAcids.some((a) => a.property === 'stop' && aminoAcids.length < 3)) {
    foldingState = 'Truncated Peptide';
  } else if (hydrophobicCount >= 3 && chargedCount === 0) {
    foldingState = 'Misfolded / Sticky Patch';
  }

  return {
    mrna: clean,
    codons,
    aminoAcids,
    hasPrematureStop,
    foldingState,
  };
}

// 8. BIG HISTORY: Logarithmic 13.8-Billion-Year Cosmic Thresholds
export interface CosmicThreshold {
  id: number;
  name: string;
  yearsAgo: number;
  yearsAgoLabel: string;
  energyDensity: string; // erg s^-1 g^-1 (Chaisson free energy rate density)
  goldilocksConditions: string;
  newComplexity: string;
  elementsAvailable: string[];
  connectedSubjects: string[];
}

export const COSMIC_THRESHOLDS: CosmicThreshold[] = [
  {
    id: 1,
    name: 'Threshold 1: The Big Bang',
    yearsAgo: 13_800_000_000,
    yearsAgoLabel: '13.8 billion years ago',
    energyDensity: '~0.5 erg/s/g',
    goldilocksConditions: 'Rapid cosmic expansion and cooling from a hot, dense singularity.',
    newComplexity: 'Space, time, gravity, electromagnetism, and primordial Hydrogen (75%) & Helium (25%).',
    elementsAvailable: ['H', 'He', 'Li'],
    connectedSubjects: ['Physics', 'Mathematics'],
  },
  {
    id: 2,
    name: 'Threshold 2: Stars Light Up',
    yearsAgo: 13_600_000_000,
    yearsAgoLabel: '13.6 billion years ago',
    energyDensity: '~2 erg/s/g',
    goldilocksConditions: 'Tiny density ripples + gravity pulling hydrogen clouds above 10 million K.',
    newComplexity: 'Nuclear fusion ignites long-lived energy gradients across galaxies.',
    elementsAvailable: ['H', 'He'],
    connectedSubjects: ['Physics', 'Big History'],
  },
  {
    id: 3,
    name: 'Threshold 3: New Chemical Elements',
    yearsAgo: 13_200_000_000,
    yearsAgoLabel: '13.2 billion years ago',
    energyDensity: '~10² erg/s/g',
    goldilocksConditions: 'Aging massive stars exhausting hydrogen and collapsing into supernovae (billions of K).',
    newComplexity: 'Stellar nucleosynthesis forges Carbon, Oxygen, Silicon, Iron, Gold, and Uranium.',
    elementsAvailable: ['H', 'He', 'C', 'N', 'O', 'Si', 'Fe', 'Au', 'U'],
    connectedSubjects: ['Chemistry', 'Physics'],
  },
  {
    id: 4,
    name: 'Threshold 4: Earth & Solar System',
    yearsAgo: 4_560_000_000,
    yearsAgoLabel: '4.56 billion years ago',
    energyDensity: '~75 erg/s/g',
    goldilocksConditions: 'Chemically rich protoplanetary disk orbiting a stable yellow dwarf star.',
    newComplexity: 'Rocky planets with liquid water, tectonic cycles, and mineral diversity.',
    elementsAvailable: ['H', 'C', 'N', 'O', 'Si', 'Fe', 'Ca', 'P'],
    connectedSubjects: ['Chemistry', 'Physics'],
  },
  {
    id: 5,
    name: 'Threshold 5: Life on Earth',
    yearsAgo: 3_800_000_000,
    yearsAgoLabel: '3.8 billion years ago',
    energyDensity: '~10³ erg/s/g',
    goldilocksConditions: 'Liquid water, hydrothermal chemical gradients, and carbon-based organic monomers.',
    newComplexity: 'Self-replicating RNA/DNA, metabolism, and evolution by natural selection.',
    elementsAvailable: ['C', 'H', 'O', 'N', 'P', 'S'],
    connectedSubjects: ['Biology', 'Chemistry'],
  },
  {
    id: 6,
    name: 'Threshold 6: Collective Learning',
    yearsAgo: 250_000,
    yearsAgoLabel: '250,000 years ago',
    energyDensity: '~10⁵ erg/s/g',
    goldilocksConditions: 'Symbolic language + dense social networks enabling knowledge to accumulate across generations.',
    newComplexity: 'Human culture, science, mathematics, and accelerating technological innovation.',
    elementsAvailable: ['C', 'H', 'O', 'N', 'Fe', 'Si'],
    connectedSubjects: ['Big History', 'Computer Science'],
  },
  {
    id: 7,
    name: 'Threshold 7: Agriculture',
    yearsAgo: 11_000,
    yearsAgoLabel: '11,000 years ago',
    energyDensity: '~10⁵ erg/s/g',
    goldilocksConditions: 'Warm, stable Holocene climate + domesticated crops and surplus food storage.',
    newComplexity: 'Cities, writing systems, geometry, astronomy, and specialized craftsmanship.',
    elementsAvailable: ['C', 'H', 'O', 'N', 'Cu', 'Sn', 'Fe'],
    connectedSubjects: ['Big History', 'Mathematics'],
  },
  {
    id: 8,
    name: 'Threshold 8: Modern Silicon & Energy Revolution',
    yearsAgo: 250,
    yearsAgoLabel: '250 years ago – Present',
    energyDensity: '~10⁶ erg/s/g',
    goldilocksConditions: 'Global information exchange + fossil/renewable energy + semiconductor physics.',
    newComplexity: 'Electromagnetic grids, transistors, microprocessors, and a planetary knowledge web.',
    elementsAvailable: ['Si', 'Cu', 'Li', 'Au', 'Ga', 'C'],
    connectedSubjects: ['Electrical Engineering', 'Computer Engineering', 'Computer Science'],
  },
];

// Logarithmic mapping: slider t in [0, 1] maps from 13.8e9 years ago (t=0) to 10 years ago (t=1)
const LOG_MAX = Math.log10(13_800_000_000);
const LOG_MIN = Math.log10(10);

export function yearsAgoToLogProgress(yearsAgo: number): number {
  const clamped = Math.max(10, Math.min(13_800_000_000, yearsAgo));
  const t = (LOG_MAX - Math.log10(clamped)) / (LOG_MAX - LOG_MIN);
  return Math.max(0, Math.min(1, t));
}

export function logProgressToYearsAgo(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const exponent = LOG_MAX - clamped * (LOG_MAX - LOG_MIN);
  return Math.pow(10, exponent);
}

export function formatYearsAgo(yearsAgo: number): string {
  if (yearsAgo >= 1_000_000_000) {
    return `${(yearsAgo / 1_000_000_000).toFixed(2)} billion years ago`;
  }
  if (yearsAgo >= 1_000_000) {
    return `${(yearsAgo / 1_000_000).toFixed(1)} million years ago`;
  }
  if (yearsAgo >= 1_000) {
    return `${Math.round(yearsAgo / 100) * 100} years ago`;
  }
  return `${Math.max(1, Math.round(yearsAgo))} years ago`;
}

export function getNearestThresholdIndex(yearsAgo: number): number {
  const targetLog = Math.log10(Math.max(10, yearsAgo));
  let bestIdx = 0;
  let bestDist = Infinity;
  COSMIC_THRESHOLDS.forEach((th, idx) => {
    const dist = Math.abs(Math.log10(th.yearsAgo) - targetLog);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });
  return bestIdx;
}
