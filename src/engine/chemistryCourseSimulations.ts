// Pure, deterministic simulation engine for Odyssey's 48-Lesson Chemistry Course.
// Connects three synchronized views across every lab:
// 1. Macroscopic (Observable)  2. Submicroscopic (Particles)  3. Symbolic (Formulas & Measurements)

// ── 1. Matter, Phases, Density & Separation ──────────────────────────────
export type PhaseState = 'solid' | 'liquid' | 'gas';

export interface PhaseEvaluation {
  phase: PhaseState;
  particleSpeedScore: number; // 1..10
  spacingLabel: string;
  macroscopicSummary: string;
  symbolNotation: string;
}

export function evaluateWaterPhase(tempC: number): PhaseEvaluation {
  if (tempC < 0) {
    return {
      phase: 'solid',
      particleSpeedScore: Math.max(1, Math.round(2 + (tempC + 40) * 0.03)),
      spacingLabel: 'Locked crystalline lattice vibrating in place',
      macroscopicSummary: 'Rigid solid ice with fixed shape and volume.',
      symbolNotation: 'H₂O(s)',
    };
  }
  if (tempC < 100) {
    return {
      phase: 'liquid',
      particleSpeedScore: Math.round(3 + (tempC / 100) * 4),
      spacingLabel: 'Close together, sliding freely past neighbors',
      macroscopicSummary: 'Flowing liquid water taking container shape at fixed volume.',
      symbolNotation: 'H₂O(l)',
    };
  }
  return {
    phase: 'gas',
    particleSpeedScore: Math.min(10, Math.round(8 + (tempC - 100) * 0.04)),
    spacingLabel: 'Far apart, rapid straight-line motion with frequent collisions',
    macroscopicSummary: 'Invisible water vapor expanding to fill the entire vessel.',
    symbolNotation: 'H₂O(g)',
  };
}

export type SeparationTool = 'magnet' | 'water-dissolve' | 'filter' | 'evaporate';

export interface MixtureComponentState {
  ironInMix: boolean;
  sandInMix: boolean;
  saltSolidInMix: boolean;
  saltDissolved: boolean;
  waterPresent: boolean;
  ironCollected: boolean;
  sandCollected: boolean;
  saltCollected: boolean;
}

export const INITIAL_MIXTURE_STATE: MixtureComponentState = {
  ironInMix: true,
  sandInMix: true,
  saltSolidInMix: true,
  saltDissolved: false,
  waterPresent: false,
  ironCollected: false,
  sandCollected: false,
  saltCollected: false,
};

export interface SeparationStepResult {
  nextState: MixtureComponentState;
  effective: boolean;
  observation: string;
  particleExplanation: string;
  symbolicNote: string;
  allSeparated: boolean;
}

export function applySeparationTool(
  state: MixtureComponentState,
  tool: SeparationTool
): SeparationStepResult {
  const next = { ...state };
  let effective = false;
  let observation = '';
  let particleExplanation = '';
  let symbolicNote = '';

  if (tool === 'magnet') {
    if (next.ironInMix && !next.waterPresent) {
      next.ironInMix = false;
      next.ironCollected = true;
      effective = true;
      observation = 'Iron filings leap cleanly onto the magnet bar, leaving sand and salt behind.';
      particleExplanation = 'Ferromagnetic Fe atoms align with the magnetic field; SiO₂ and NaCl particles do not.';
      symbolicNote = 'Fe(s) separated physically · mass conserved';
    } else if (next.ironInMix && next.waterPresent) {
      next.ironInMix = false;
      next.ironCollected = true;
      effective = true;
      observation = 'Magnet pulls wet iron filings out of the slurry, though dry separation would have been cleaner.';
      particleExplanation = 'Magnetic attraction acts through water on Fe(s) domains while dissolved Na⁺/Cl⁻ remain in solution.';
      symbolicNote = 'Fe(s) extracted from aqueous slurry';
    } else {
      observation = 'Nothing sticks to the magnet—iron has already been removed.';
      particleExplanation = 'Remaining SiO₂ and NaCl particles are non-magnetic.';
      symbolicNote = 'No change in mixture composition';
    }
  } else if (tool === 'water-dissolve') {
    if (!next.waterPresent && next.saltSolidInMix) {
      next.waterPresent = true;
      next.saltSolidInMix = false;
      next.saltDissolved = true;
      effective = true;
      observation = 'Stirring in distilled water makes the white salt vanish into a clear liquid while sand settles at the bottom.';
      particleExplanation = 'Polar H₂O molecules pull Na⁺ and Cl⁻ ions apart into solution, but cannot break the strong covalent network of SiO₂ sand.';
      symbolicNote = 'NaCl(s) → Na⁺(aq) + Cl⁻(aq) · SiO₂(s) insoluble';
    } else {
      observation = 'Water is already present (or no solid salt remains to dissolve).';
      particleExplanation = 'Adding extra water only dilutes existing aqueous ions.';
      symbolicNote = 'Volume ↑, dissolved moles unchanged';
    }
  } else if (tool === 'filter') {
    if (next.waterPresent && next.sandInMix) {
      next.sandInMix = false;
      next.sandCollected = true;
      effective = true;
      observation = 'Wet sand is trapped on the filter paper while clear saltwater drips smoothly into the flask below.';
      particleExplanation = 'Large SiO₂ grains cannot pass through paper pores, whereas tiny hydrated Na⁺, Cl⁻, and H₂O particles pass right through.';
      symbolicNote = 'Residue: SiO₂(s) · Filtrate: NaCl(aq)';
    } else if (!next.waterPresent) {
      observation = 'Dry sand and salt grains both sit on top of the filter paper—neither passes through!';
      particleExplanation = 'Without dissolving salt first, both NaCl and SiO₂ crystals are larger than filter pores.';
      symbolicNote = 'Ineffective: dissolve soluble component first';
    } else {
      observation = 'Clear liquid passes straight through; no insoluble sand remains to trap.';
      particleExplanation = 'Only dissolved ions and H₂O molecules remain, all far smaller than paper pores.';
      symbolicNote = 'No solid residue collected';
    }
  } else if (tool === 'evaporate') {
    if (next.waterPresent && next.saltDissolved && !next.sandInMix && !next.ironInMix) {
      next.waterPresent = false;
      next.saltDissolved = false;
      next.saltCollected = true;
      effective = true;
      observation = 'Gentle heating drives off steam, leaving pure white cubic salt crystals coating the evaporating dish.';
      particleExplanation = 'Fast H₂O molecules escape as gas; Na⁺ and Cl⁻ ions have much stronger attractions and lock back into a crystal lattice.';
      symbolicNote = 'H₂O(l) → H₂O(g) · Na⁺(aq) + Cl⁻(aq) → NaCl(s)';
    } else if (next.waterPresent && (next.sandInMix || next.ironInMix)) {
      observation = 'Evaporating now would bake the salt back onto the sand/iron! Filter insoluble solids first.';
      particleExplanation = 'Removing water before filtration leaves all non-volatile solids mixed together again.';
      symbolicNote = 'Sequence error: filter before evaporating';
    } else {
      observation = 'There is no saltwater solution ready to evaporate yet.';
      particleExplanation = 'Dissolve salt and filter out insoluble solids before heating.';
      symbolicNote = 'No aqueous filtrate present';
    }
  }

  const allSeparated = next.ironCollected && next.sandCollected && next.saltCollected;
  return {
    nextState: next,
    effective,
    observation,
    particleExplanation,
    symbolicNote,
    allSeparated,
  };
}

export interface DensityMysterySample {
  id: string;
  label: string;
  massG: number;
  volumeCm3: number;
  densityGCm3: number;
  identity: string;
  sinksInWater: boolean;
}

export const DENSITY_SAMPLES: DensityMysterySample[] = [
  { id: 'aluminum', label: 'Silver Bar A', massG: 54.0, volumeCm3: 20.0, densityGCm3: 2.7, identity: 'Aluminum (Al)', sinksInWater: true },
  { id: 'copper', label: 'Reddish Cylinder B', massG: 89.6, volumeCm3: 10.0, densityGCm3: 8.96, identity: 'Copper (Cu)', sinksInWater: true },
  { id: 'oak', label: 'Polished Block C', massG: 15.0, volumeCm3: 20.0, densityGCm3: 0.75, identity: 'Dry Oak Wood', sinksInWater: false },
  { id: 'ice', label: 'Clear Cube D', massG: 18.4, volumeCm3: 20.0, densityGCm3: 0.92, identity: 'Water Ice (H₂O)', sinksInWater: false },
];

export function computeDensity(massG: number, volumeCm3: number): number {
  if (volumeCm3 <= 0) return 0;
  return Math.round((massG / volumeCm3) * 100) / 100;
}

// ── 2. Atoms, Isotopes, Ions & Periodic Table ────────────────────────────
export interface ElementInfo {
  z: number;
  symbol: string;
  name: string;
  typicalNeutrons: number;
  group: number;
  valenceElectrons: number;
  commonIonCharge: number;
  family: string;
}

export const FIRST_18_ELEMENTS: ElementInfo[] = [
  { z: 1, symbol: 'H', name: 'Hydrogen', typicalNeutrons: 0, group: 1, valenceElectrons: 1, commonIonCharge: 1, family: 'Nonmetal' },
  { z: 2, symbol: 'He', name: 'Helium', typicalNeutrons: 2, group: 18, valenceElectrons: 2, commonIonCharge: 0, family: 'Noble Gas' },
  { z: 3, symbol: 'Li', name: 'Lithium', typicalNeutrons: 4, group: 1, valenceElectrons: 1, commonIonCharge: 1, family: 'Alkali Metal' },
  { z: 4, symbol: 'Be', name: 'Beryllium', typicalNeutrons: 5, group: 2, valenceElectrons: 2, commonIonCharge: 2, family: 'Alkaline Earth' },
  { z: 5, symbol: 'B', name: 'Boron', typicalNeutrons: 6, group: 13, valenceElectrons: 3, commonIonCharge: 3, family: 'Metalloid' },
  { z: 6, symbol: 'C', name: 'Carbon', typicalNeutrons: 6, group: 14, valenceElectrons: 4, commonIonCharge: 0, family: 'Nonmetal' },
  { z: 7, symbol: 'N', name: 'Nitrogen', typicalNeutrons: 7, group: 15, valenceElectrons: 5, commonIonCharge: -3, family: 'Nonmetal' },
  { z: 8, symbol: 'O', name: 'Oxygen', typicalNeutrons: 8, group: 16, valenceElectrons: 6, commonIonCharge: -2, family: 'Nonmetal' },
  { z: 9, symbol: 'F', name: 'Fluorine', typicalNeutrons: 10, group: 17, valenceElectrons: 7, commonIonCharge: -1, family: 'Halogen' },
  { z: 10, symbol: 'Ne', name: 'Neon', typicalNeutrons: 10, group: 18, valenceElectrons: 8, commonIonCharge: 0, family: 'Noble Gas' },
  { z: 11, symbol: 'Na', name: 'Sodium', typicalNeutrons: 12, group: 1, valenceElectrons: 1, commonIonCharge: 1, family: 'Alkali Metal' },
  { z: 12, symbol: 'Mg', name: 'Magnesium', typicalNeutrons: 12, group: 2, valenceElectrons: 2, commonIonCharge: 2, family: 'Alkaline Earth' },
  { z: 13, symbol: 'Al', name: 'Aluminum', typicalNeutrons: 14, group: 13, valenceElectrons: 3, commonIonCharge: 3, family: 'Metal' },
  { z: 14, symbol: 'Si', name: 'Silicon', typicalNeutrons: 14, group: 14, valenceElectrons: 4, commonIonCharge: 0, family: 'Metalloid' },
  { z: 15, symbol: 'P', name: 'Phosphorus', typicalNeutrons: 16, group: 15, valenceElectrons: 5, commonIonCharge: -3, family: 'Nonmetal' },
  { z: 16, symbol: 'S', name: 'Sulfur', typicalNeutrons: 16, group: 16, valenceElectrons: 6, commonIonCharge: -2, family: 'Nonmetal' },
  { z: 17, symbol: 'Cl', name: 'Chlorine', typicalNeutrons: 18, group: 17, valenceElectrons: 7, commonIonCharge: -1, family: 'Halogen' },
  { z: 18, symbol: 'Ar', name: 'Argon', typicalNeutrons: 22, group: 18, valenceElectrons: 8, commonIonCharge: 0, family: 'Noble Gas' },
];

export interface AtomEvaluation {
  element: ElementInfo;
  massNumber: number;
  netCharge: number;
  chargeLabel: string;
  speciesType: 'Neutral Atom' | 'Cation (+)' | 'Anion (-)';
  shells: number[];
  valenceCount: number;
  isotopeStatus: 'Common Stable Isotope' | 'Heavier Isotope' | 'Lighter Isotope';
  symbolNotation: string;
}

export function evaluateAtom(protons: number, neutrons: number, electrons: number): AtomEvaluation {
  const clampedZ = Math.max(1, Math.min(18, Math.round(protons)));
  const n = Math.max(0, Math.min(24, Math.round(neutrons)));
  const e = Math.max(0, Math.min(20, Math.round(electrons)));
  const element = FIRST_18_ELEMENTS[clampedZ - 1];
  const massNumber = clampedZ + n;
  const netCharge = clampedZ - e;

  const shells: number[] = [];
  let rem = e;
  for (const cap of [2, 8, 8, 2]) {
    if (rem <= 0) break;
    const take = Math.min(cap, rem);
    shells.push(take);
    rem -= take;
  }
  const valenceCount = shells.length > 0 ? shells[shells.length - 1] : 0;

  let chargeLabel = '0';
  if (netCharge > 0) chargeLabel = netCharge === 1 ? '+' : `${netCharge}+`;
  else if (netCharge < 0) chargeLabel = netCharge === -1 ? '−' : `${Math.abs(netCharge)}−`;

  const speciesType =
    netCharge === 0 ? 'Neutral Atom' : netCharge > 0 ? 'Cation (+)' : 'Anion (-)';

  const isotopeStatus =
    n === element.typicalNeutrons
      ? 'Common Stable Isotope'
      : n > element.typicalNeutrons
      ? 'Heavier Isotope'
      : 'Lighter Isotope';

  const symbolNotation =
    netCharge === 0
      ? `${massNumber}${element.symbol}`
      : `${massNumber}${element.symbol}${chargeLabel}`;

  return {
    element,
    massNumber,
    netCharge,
    chargeLabel,
    speciesType,
    shells,
    valenceCount,
    isotopeStatus,
    symbolNotation,
  };
}

// ── 3. Bonding, Molecular Polarity & Unknown Substance Mystery Lab ───────
export interface UnknownSubstanceProfile {
  id: 'sample-x' | 'sample-y' | 'sample-z' | 'sample-w';
  codeName: string;
  appearance: string;
  meltingPointC: number;
  solubilityInWater: 'Soluble' | 'Insoluble';
  solidConducts: boolean;
  aqueousConducts: boolean | null; // null if insoluble
  bondType: 'Ionic Lattice' | 'Polar Covalent Molecular' | 'Metallic Lattice' | 'Nonpolar Covalent Molecular';
  trueIdentity: string;
  formula: string;
  particleExplanation: string;
}

export const UNKNOWN_SUBSTANCES: Record<UnknownSubstanceProfile['id'], UnknownSubstanceProfile> = {
  'sample-x': {
    id: 'sample-x',
    codeName: 'Unknown Sample X',
    appearance: 'White brittle cubic crystals',
    meltingPointC: 801,
    solubilityInWater: 'Soluble',
    solidConducts: false,
    aqueousConducts: true,
    bondType: 'Ionic Lattice',
    trueIdentity: 'Sodium Chloride (Table Salt)',
    formula: 'NaCl',
    particleExplanation: 'Locked Na⁺ and Cl⁻ ions cannot move in the solid, so solid X does not conduct—but dissolving frees the ions to carry current!',
  },
  'sample-y': {
    id: 'sample-y',
    codeName: 'Unknown Sample Y',
    appearance: 'White sweet-smelling crystals',
    meltingPointC: 186,
    solubilityInWater: 'Soluble',
    solidConducts: false,
    aqueousConducts: false,
    bondType: 'Polar Covalent Molecular',
    trueIdentity: 'Sucrose (Table Sugar)',
    formula: 'C₁₂H₂₂O₁₁',
    particleExplanation: 'Neutral C₁₂H₂₂O₁₁ molecules dissolve via hydrogen bonding with water, but release zero free ions—so aqueous conductivity stays near zero.',
  },
  'sample-z': {
    id: 'sample-z',
    codeName: 'Unknown Sample Z',
    appearance: 'Reddish-gold malleable wire',
    meltingPointC: 1085,
    solubilityInWater: 'Insoluble',
    solidConducts: true,
    aqueousConducts: null,
    bondType: 'Metallic Lattice',
    trueIdentity: 'Copper Metal',
    formula: 'Cu',
    particleExplanation: 'Positive Cu²⁺ cores sit in a mobile sea of delocalized electrons that conduct electricity immediately in the solid state and allow layers to slide without shattering.',
  },
  'sample-w': {
    id: 'sample-w',
    codeName: 'Unknown Sample W',
    appearance: 'Soft translucent waxy solid',
    meltingPointC: 54,
    solubilityInWater: 'Insoluble',
    solidConducts: false,
    aqueousConducts: null,
    bondType: 'Nonpolar Covalent Molecular',
    trueIdentity: 'Paraffin Wax',
    formula: 'C₂₅H₅₂',
    particleExplanation: 'Long nonpolar hydrocarbon chains attract weakly via dispersion forces—low melting point, repelled by polar water, and zero mobile charges.',
  },
};

export interface MoleculePolaritySpec {
  id: 'h2o' | 'co2' | 'ch4' | 'nh3';
  name: string;
  formula: string;
  shape: string;
  bondAngleDeg: number;
  polarBonds: boolean;
  overallPolar: boolean;
  boilingPointC: number;
  dominantImf: string;
  explanation: string;
}

export const MOLECULE_SHAPES: Record<MoleculePolaritySpec['id'], MoleculePolaritySpec> = {
  h2o: {
    id: 'h2o',
    name: 'Water',
    formula: 'H₂O',
    shape: 'Bent (2 lone pairs on O)',
    bondAngleDeg: 104.5,
    polarBonds: true,
    overallPolar: true,
    boilingPointC: 100,
    dominantImf: 'Hydrogen Bonding',
    explanation: 'Two lone pairs bend the O–H bonds so their dipoles reinforce instead of cancelling, giving water unusually strong hydrogen bonds.',
  },
  co2: {
    id: 'co2',
    name: 'Carbon Dioxide',
    formula: 'CO₂',
    shape: 'Linear (0 lone pairs on C)',
    bondAngleDeg: 180,
    polarBonds: true,
    overallPolar: false,
    boilingPointC: -78.5,
    dominantImf: 'London Dispersion Only',
    explanation: 'Even though each C=O bond is polar, the 180° linear geometry makes the two opposite pulls cancel out completely!',
  },
  nh3: {
    id: 'nh3',
    name: 'Ammonia',
    formula: 'NH₃',
    shape: 'Trigonal Pyramidal (1 lone pair on N)',
    bondAngleDeg: 107,
    polarBonds: true,
    overallPolar: true,
    boilingPointC: -33.3,
    dominantImf: 'Hydrogen Bonding',
    explanation: 'The lone pair pushes the three N–H bonds downward into a pyramid, producing a net molecular dipole.',
  },
  ch4: {
    id: 'ch4',
    name: 'Methane',
    formula: 'CH₄',
    shape: 'Tetrahedral (symmetric)',
    bondAngleDeg: 109.5,
    polarBonds: false,
    overallPolar: false,
    boilingPointC: -161.5,
    dominantImf: 'London Dispersion Only',
    explanation: 'Symmetric 109.5° C–H bonds leave no net dipole, so molecules barely cling together and methane is a gas at room temperature.',
  },
};

// ── 4. Conservation, Balancing Equations & Limiting Reactants ────────────
export type ReactionId = 'water-synthesis' | 'ammonia-synthesis' | 'methane-combustion';

export interface ReactionSpec {
  id: ReactionId;
  title: string;
  reactantA: { formula: string; atoms: Record<string, number>; molarMass: number };
  reactantB: { formula: string; atoms: Record<string, number>; molarMass: number };
  productC: { formula: string; atoms: Record<string, number>; molarMass: number };
  productD?: { formula: string; atoms: Record<string, number>; molarMass: number };
  balancedCoeffs: [number, number, number, number]; // [a, b, c, d] (d=0 if unused)
}

export const REACTION_SPECS: Record<ReactionId, ReactionSpec> = {
  'water-synthesis': {
    id: 'water-synthesis',
    title: 'Hydrogen + Oxygen → Water',
    reactantA: { formula: 'H₂', atoms: { H: 2 }, molarMass: 2.02 },
    reactantB: { formula: 'O₂', atoms: { O: 2 }, molarMass: 32.0 },
    productC: { formula: 'H₂O', atoms: { H: 2, O: 1 }, molarMass: 18.02 },
    balancedCoeffs: [2, 1, 2, 0],
  },
  'ammonia-synthesis': {
    id: 'ammonia-synthesis',
    title: 'Nitrogen + Hydrogen → Ammonia',
    reactantA: { formula: 'N₂', atoms: { N: 2 }, molarMass: 28.01 },
    reactantB: { formula: 'H₂', atoms: { H: 2 }, molarMass: 2.02 },
    productC: { formula: 'NH₃', atoms: { N: 1, H: 3 }, molarMass: 17.03 },
    balancedCoeffs: [1, 3, 2, 0],
  },
  'methane-combustion': {
    id: 'methane-combustion',
    title: 'Methane + Oxygen → CO₂ + Water',
    reactantA: { formula: 'CH₄', atoms: { C: 1, H: 4 }, molarMass: 16.04 },
    reactantB: { formula: 'O₂', atoms: { O: 2 }, molarMass: 32.0 },
    productC: { formula: 'CO₂', atoms: { C: 1, O: 2 }, molarMass: 44.01 },
    productD: { formula: 'H₂O', atoms: { H: 2, O: 1 }, molarMass: 18.02 },
    balancedCoeffs: [1, 2, 1, 2],
  },
};

export interface BalanceEvaluation {
  leftCounts: Record<string, number>;
  rightCounts: Record<string, number>;
  isBalanced: boolean;
  isLowestWholeRatio: boolean;
  unbalancedElements: string[];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function evaluateEquationBalance(
  reactionId: ReactionId,
  coeffs: [number, number, number, number]
): BalanceEvaluation {
  const spec = REACTION_SPECS[reactionId];
  const [a, b, c, d] = coeffs;
  const leftCounts: Record<string, number> = {};
  const rightCounts: Record<string, number> = {};

  const addAtoms = (target: Record<string, number>, atoms: Record<string, number>, mult: number) => {
    for (const [el, cnt] of Object.entries(atoms)) {
      target[el] = (target[el] ?? 0) + cnt * mult;
    }
  };

  addAtoms(leftCounts, spec.reactantA.atoms, a);
  addAtoms(leftCounts, spec.reactantB.atoms, b);
  addAtoms(rightCounts, spec.productC.atoms, c);
  if (spec.productD) addAtoms(rightCounts, spec.productD.atoms, d);

  const allElements = Array.from(new Set([...Object.keys(leftCounts), ...Object.keys(rightCounts)]));
  const unbalancedElements = allElements.filter(
    (el) => (leftCounts[el] ?? 0) !== (rightCounts[el] ?? 0)
  );
  const positiveCoeffs = spec.productD ? [a, b, c, d] : [a, b, c];
  const allPositive = positiveCoeffs.every((v) => v >= 1);
  const isBalanced = allPositive && unbalancedElements.length === 0;
  const commonDiv = positiveCoeffs.reduce((acc, v) => gcd(acc, v), positiveCoeffs[0] || 1);

  return {
    leftCounts,
    rightCounts,
    isBalanced,
    isLowestWholeRatio: isBalanced && commonDiv === 1,
    unbalancedElements,
  };
}

export interface LimitingReactantResult {
  reactionCycles: number;
  productCMolecules: number;
  productDMolecules: number;
  leftoverA: number;
  leftoverB: number;
  limitingReactant: 'A' | 'B' | 'Stoichiometric Match';
  limitingFormula: string;
}

export function evaluateLimitingReactant(
  reactionId: ReactionId,
  moleculesA: number,
  moleculesB: number
): LimitingReactantResult {
  const spec = REACTION_SPECS[reactionId];
  const [needA, needB, makeC, makeD] = spec.balancedCoeffs;
  const cyclesFromA = Math.floor(Math.max(0, moleculesA) / needA);
  const cyclesFromB = Math.floor(Math.max(0, moleculesB) / needB);
  const reactionCycles = Math.min(cyclesFromA, cyclesFromB);
  const leftoverA = Math.max(0, moleculesA) - reactionCycles * needA;
  const leftoverB = Math.max(0, moleculesB) - reactionCycles * needB;

  let limitingReactant: 'A' | 'B' | 'Stoichiometric Match' = 'Stoichiometric Match';
  let limitingFormula = 'Neither (Exact Match)';
  if (cyclesFromA < cyclesFromB) {
    limitingReactant = 'A';
    limitingFormula = spec.reactantA.formula;
  } else if (cyclesFromB < cyclesFromA) {
    limitingReactant = 'B';
    limitingFormula = spec.reactantB.formula;
  }

  return {
    reactionCycles,
    productCMolecules: reactionCycles * makeC,
    productDMolecules: reactionCycles * makeD,
    leftoverA,
    leftoverB,
    limitingReactant,
    limitingFormula,
  };
}

// ── 5. Gases, Solubility, Concentration & Dilution ───────────────────────
export const R_GAS_L_ATM = 0.08206;

export interface GasStateResult {
  pressureAtm: number;
  avgSpeedRelative: number;
  collisionRateScore: number;
}

export function evaluateIdealGas(moles: number, tempK: number, volumeL: number): GasStateResult {
  const safeV = Math.max(0.5, volumeL);
  const safeT = Math.max(100, tempK);
  const safeN = Math.max(0.1, moles);
  const pressureAtm = Math.round(((safeN * R_GAS_L_ATM * safeT) / safeV) * 100) / 100;
  const avgSpeedRelative = Math.round(Math.sqrt(safeT / 300) * 100) / 100;
  const collisionRateScore = Math.min(100, Math.round((pressureAtm / 12) * 100));
  return { pressureAtm, avgSpeedRelative, collisionRateScore };
}

export interface MolarityDilutionResult {
  initialMolarity: number;
  finalMolarity: number;
  totalVolumeL: number;
  molesConserved: number;
  dilutionFactor: number;
}

export function evaluateDilution(
  molesSolute: number,
  initialVolumeL: number,
  addedWaterL: number
): MolarityDilutionResult {
  const v1 = Math.max(0.1, initialVolumeL);
  const v2 = v1 + Math.max(0, addedWaterL);
  const m1 = Math.round((molesSolute / v1) * 1000) / 1000;
  const m2 = Math.round((molesSolute / v2) * 1000) / 1000;
  return {
    initialMolarity: m1,
    finalMolarity: m2,
    totalVolumeL: Math.round(v2 * 100) / 100,
    molesConserved: Math.round(molesSolute * 1000) / 1000,
    dilutionFactor: Math.round((v2 / v1) * 100) / 100,
  };
}

// ── 6. Kinetics, pH & Redox ──────────────────────────────────────────────
export interface EnergyReactionResult {
  deltaHKJ: number;
  eaKJ: number;
  isExothermic: boolean;
  relativeRateMultiplier: number;
  thermalObservation: string;
}

export function evaluateReactionEnergy(
  kind: 'exo' | 'endo',
  hasCatalyst: boolean,
  tempC: number
): EnergyReactionResult {
  const deltaHKJ = kind === 'exo' ? -85 : 65;
  const baseEa = kind === 'exo' ? 90 : 120;
  const eaKJ = hasCatalyst ? Math.round(baseEa * 0.55) : baseEa;
  // Simple pedagogical Arrhenius-inspired relative rate factor
  const tempFactor = Math.pow(1.06, tempC - 25);
  const catalystFactor = hasCatalyst ? 4.5 : 1.0;
  const relativeRateMultiplier = Math.round(tempFactor * catalystFactor * 10) / 10;

  const thermalObservation =
    kind === 'exo'
      ? 'Surrounding solution warms up because product bonds release more energy than reactant bonds absorbed.'
      : 'Surrounding solution cools down because breaking reactant bonds absorbs more energy than product bonds release.';

  return {
    deltaHKJ,
    eaKJ,
    isExothermic: kind === 'exo',
    relativeRateMultiplier,
    thermalObservation,
  };
}

export interface PhEvaluation {
  pH: number;
  pOH: number;
  h3oExponent: number; // 10^-pH
  classification: 'Strong Acid' | 'Weak Acid' | 'Neutral' | 'Weak Base' | 'Strong Base';
  indicatorColorName: string;
  indicatorHex: string;
  h3oCountVisual: number;
  ohCountVisual: number;
}

export function evaluatePhScale(pHInput: number): PhEvaluation {
  const pH = Math.max(0, Math.min(14, Math.round(pHInput * 10) / 10));
  const pOH = Math.round((14 - pH) * 10) / 10;

  let classification: PhEvaluation['classification'] = 'Neutral';
  let indicatorColorName = 'Emerald Green';
  let indicatorHex = '#10B981';

  if (pH <= 3) {
    classification = 'Strong Acid';
    indicatorColorName = 'Crimson Red';
    indicatorHex = '#EF4444';
  } else if (pH < 6.5) {
    classification = 'Weak Acid';
    indicatorColorName = 'Amber Orange';
    indicatorHex = '#F59E0B';
  } else if (pH <= 7.5) {
    classification = 'Neutral';
    indicatorColorName = 'Emerald Green';
    indicatorHex = '#10B981';
  } else if (pH < 11) {
    classification = 'Weak Base';
    indicatorColorName = 'Cobalt Blue';
    indicatorHex = '#3B82F6';
  } else {
    classification = 'Strong Base';
    indicatorColorName = 'Deep Violet';
    indicatorHex = '#7C3AED';
  }

  const h3oCountVisual = Math.max(1, Math.min(14, Math.round(14 - pH + 1)));
  const ohCountVisual = Math.max(1, Math.min(14, Math.round(pH + 1)));

  return {
    pH,
    pOH,
    h3oExponent: -pH,
    classification,
    indicatorColorName,
    indicatorHex,
    h3oCountVisual,
    ohCountVisual,
  };
}

// ── 7. MODEL LESSON C6.4: Dynamic Crystal Equilibrium & Add-Water Lab ────
export const NACL_SATURATION_MOL_L = 6.15; // at 25 °C

export interface CrystalExchangeInterval {
  intervalNumber: number;
  dissolvedCount: number;
  crystallizedCount: number;
  netChange: number;
  trackedLeftCrystal: number;
  trackedJoinedCrystal: number;
  concentrationMolL: number;
}

// Deterministic balanced exchange sequence around 6 ions/s with realistic micro-fluctuations
// whose running sum stays near zero so crystal mass stays visually constant while ions continuously trade places.
const EQUILIBRIUM_DISSOLVE_SEQ = [6, 5, 7, 6, 5, 7, 6, 6, 5, 7, 6, 6];
const EQUILIBRIUM_CRYSTAL_SEQ = [6, 6, 6, 6, 6, 6, 6, 5, 6, 7, 6, 6];

export function evaluateDynamicCrystalIntervals(count: number): {
  intervals: CrystalExchangeInterval[];
  avgDissolvingRate: number;
  avgCrystallizingRate: number;
  cumulativeDissolved: number;
  cumulativeCrystallized: number;
  crystalMassPercent: number;
} {
  const safeCount = Math.max(1, Math.min(12, Math.round(count)));
  const intervals: CrystalExchangeInterval[] = [];
  let sumD = 0;
  let sumC = 0;

  for (let i = 0; i < safeCount; i++) {
    const d = EQUILIBRIUM_DISSOLVE_SEQ[i % EQUILIBRIUM_DISSOLVE_SEQ.length];
    const c = EQUILIBRIUM_CRYSTAL_SEQ[i % EQUILIBRIUM_CRYSTAL_SEQ.length];
    sumD += d;
    sumC += c;
    const net = d - c;
    intervals.push({
      intervalNumber: i + 1,
      dissolvedCount: d,
      crystallizedCount: c,
      netChange: net,
      trackedLeftCrystal: i % 2 === 0 ? 2 : 1,
      trackedJoinedCrystal: i % 2 === 0 ? 1 : 2,
      concentrationMolL: NACL_SATURATION_MOL_L,
    });
  }

  return {
    intervals,
    avgDissolvingRate: Math.round((sumD / safeCount) * 10) / 10,
    avgCrystallizingRate: Math.round((sumC / safeCount) * 10) / 10,
    cumulativeDissolved: sumD,
    cumulativeCrystallized: sumC,
    // Macroscopic crystal mass stays ~100% (microscopic +/- 1 ion out of 10^22 ions)
    crystalMassPercent: 100,
  };
}

export type CrystalDilutionStageId = 'initial' | 'just-diluted' | 'net-dissolving' | 'new-equilibrium';

export interface CrystalDilutionStage {
  id: CrystalDilutionStageId;
  stepIndex: number;
  label: string;
  volumeL: number;
  concentrationMolL: number;
  crystalMassPercent: number;
  dissolvingRate: number; // ions/interval
  crystallizingRate: number; // ions/interval
  macroObservation: string;
  particleExplanation: string;
  symbolicSummary: string;
}

export const CRYSTAL_DILUTION_STAGES: CrystalDilutionStage[] = [
  {
    id: 'initial',
    stepIndex: 0,
    label: '0 · Saturated Start (25 °C)',
    volumeL: 0.10,
    concentrationMolL: 6.15,
    crystalMassPercent: 100,
    dissolvingRate: 6,
    crystallizingRate: 6,
    macroObservation: '100 mL saturated NaCl(aq) sits over a visible solid salt crystal. Crystal size looks steady.',
    particleExplanation: 'Dissolving rate (6/s) equals crystallizing rate (6/s). Tracked ions continuously swap places.',
    symbolicSummary: '[NaCl] = 6.15 mol/L · Rate(diss) = Rate(cryst)',
  },
  {
    id: 'just-diluted',
    stepIndex: 1,
    label: '1 · Right After Adding 50 mL Water',
    volumeL: 0.15,
    concentrationMolL: 4.10,
    crystalMassPercent: 100,
    dissolvingRate: 6,
    crystallizingRate: 4,
    macroObservation: 'Total volume jumps from 100 mL to 150 mL. Concentration drops immediately before the crystal visibly changes.',
    particleExplanation: 'Dissolved Na⁺ and Cl⁻ ions spread through 50% more water, so fewer ions collide with the crystal surface per second (crystallizing drops from 6/s to 4/s).',
    symbolicSummary: 'M = 0.615 mol / 0.15 L = 4.10 mol/L · Rate(diss) > Rate(cryst)',
  },
  {
    id: 'net-dissolving',
    stepIndex: 2,
    label: '2 · Net Dissolving in Progress',
    volumeL: 0.15,
    concentrationMolL: 5.25,
    crystalMassPercent: 84,
    dissolvingRate: 6,
    crystallizingRate: 5,
    macroObservation: 'The solid crystal visibly shrinks while dissolved concentration climbs back upward.',
    particleExplanation: 'Because dissolving rate (6/s) exceeds crystallizing rate (5/s), more ions leave the lattice than return—raising solution concentration and speeding up collisions again.',
    symbolicSummary: 'NaCl(s) → Na⁺(aq) + Cl⁻(aq) net forward · [NaCl] rising',
  },
  {
    id: 'new-equilibrium',
    stepIndex: 3,
    label: '3 · New Equilibrium (Excess Solid Left)',
    volumeL: 0.15,
    concentrationMolL: 6.15,
    crystalMassPercent: 71,
    dissolvingRate: 6,
    crystallizingRate: 6,
    macroObservation: 'A smaller crystal remains at the bottom (71% of original mass), and concentration locks back at 6.15 mol/L!',
    particleExplanation: 'Once ion concentration reaches 6.15 mol/L again, surface return collisions match the dissolving rate (6/s = 6/s). Dynamic exchange resumes.',
    symbolicSummary: '[NaCl] final = 6.15 mol/L (unchanged at 25 °C) · Rate(diss) = Rate(cryst)',
  },
];

export interface DilutionPredictionSet {
  immediateConc: 'drops' | 'stays-same' | 'rises';
  crystalSize: 'shrinks-partially' | 'stays-same' | 'grows';
  finalConc: 'returns-to-6.15' | 'stays-lower' | 'ends-higher';
}

export interface DilutionPredictionCheck {
  immediateCorrect: boolean;
  crystalCorrect: boolean;
  finalCorrect: boolean;
  score: number;
  allCorrect: boolean;
}

export function evaluateDilutionPredictions(pred: DilutionPredictionSet): DilutionPredictionCheck {
  const immediateCorrect = pred.immediateConc === 'drops';
  const crystalCorrect = pred.crystalSize === 'shrinks-partially';
  const finalCorrect = pred.finalConc === 'returns-to-6.15';
  const score = Number(immediateCorrect) + Number(crystalCorrect) + Number(finalCorrect);
  return {
    immediateCorrect,
    crystalCorrect,
    finalCorrect,
    score,
    allCorrect: score === 3,
  };
}

// ── 8. COURSE CAPSTONE C6.8: Odyssey Lake Station Conductivity Calibration ──
// Realistic dilute-solution conductivity slopes at 25 °C (mS/cm per mol/L)
export const NACL_MOLAR_CONDUCTIVITY = 108; // 1 Na⁺ + 1 Cl⁻ -> ~108 mS/cm per M
export const CACL2_MOLAR_CONDUCTIVITY = 236; // 1 Ca²⁺ (charge 2+) + 2 Cl⁻ -> ~236 mS/cm per M

export const LAKE_UNKNOWN_NACL_MOL_L = 0.065; // reads 7.02 mS/cm
export const LAKE_UNKNOWN_CONDUCTIVITY = 7.02; // 0.065 * 108 = 7.02 mS/cm

// Sample B: different salt (CaCl₂) engineered to match 7.02 mS/cm at a much lower molarity!
export const SAMPLE_B_CACL2_MOL_L = 0.02975; // 0.02975 * 236 = 7.02 mS/cm (~0.030 mol/L)

export interface CalibrationPoint {
  molarityMolL: number;
  conductivityMsCm: number;
}

export function measureSaltConductivity(
  salt: 'NaCl' | 'CaCl2',
  molarityMolL: number
): number {
  const safeM = Math.max(0, molarityMolL);
  const slope = salt === 'NaCl' ? NACL_MOLAR_CONDUCTIVITY : CACL2_MOLAR_CONDUCTIVITY;
  return Math.round(safeM * slope * 100) / 100;
}

export interface CalibrationFit {
  slopeMsPerM: number;
  interceptMs: number;
  estimatedUnknownMolarity: number;
  isValidCalibration: boolean;
}

export function fitLinearCalibration(points: CalibrationPoint[]): CalibrationFit {
  if (points.length < 2) {
    return {
      slopeMsPerM: 0,
      interceptMs: 0,
      estimatedUnknownMolarity: 0,
      isValidCalibration: false,
    };
  }
  const n = points.length;
  const sumX = points.reduce((s, p) => s + p.molarityMolL, 0);
  const sumY = points.reduce((s, p) => s + p.conductivityMsCm, 0);
  const sumXY = points.reduce((s, p) => s + p.molarityMolL * p.conductivityMsCm, 0);
  const sumXX = points.reduce((s, p) => s + p.molarityMolL * p.molarityMolL, 0);
  const denom = n * sumXX - sumX * sumX;
  if (Math.abs(denom) < 1e-9) {
    return {
      slopeMsPerM: 0,
      interceptMs: 0,
      estimatedUnknownMolarity: 0,
      isValidCalibration: false,
    };
  }
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const estM = slope > 0 ? (LAKE_UNKNOWN_CONDUCTIVITY - intercept) / slope : 0;

  return {
    slopeMsPerM: Math.round(slope * 10) / 10,
    interceptMs: Math.round(intercept * 100) / 100,
    estimatedUnknownMolarity: Math.round(estM * 1000) / 1000,
    isValidCalibration: slope > 50,
  };
}

export function checkLakeCalibrationEstimate(userEstimateMolL: number): {
  withinTolerance: boolean;
  percentError: number;
  trueMolarity: number;
} {
  const diff = Math.abs(userEstimateMolL - LAKE_UNKNOWN_NACL_MOL_L);
  const percentError = Math.round((diff / LAKE_UNKNOWN_NACL_MOL_L) * 1000) / 10;
  return {
    withinTolerance: diff <= 0.005,
    percentError,
    trueMolarity: LAKE_UNKNOWN_NACL_MOL_L,
  };
}

export interface DifferentSaltComparison {
  naclMolarity: number;
  cacl2Molarity: number;
  naclConductivity: number;
  cacl2Conductivity: number;
  naclIonsPerFormula: number;
  cacl2IonsPerFormula: number;
  conductivityMatches: boolean;
  molarityRatio: number;
}

export function evaluateDifferentSaltComparison(): DifferentSaltComparison {
  const naclConductivity = measureSaltConductivity('NaCl', LAKE_UNKNOWN_NACL_MOL_L);
  const cacl2Conductivity = measureSaltConductivity('CaCl2', SAMPLE_B_CACL2_MOL_L);
  return {
    naclMolarity: LAKE_UNKNOWN_NACL_MOL_L,
    cacl2Molarity: Math.round(SAMPLE_B_CACL2_MOL_L * 1000) / 1000,
    naclConductivity,
    cacl2Conductivity,
    naclIonsPerFormula: 2,
    cacl2IonsPerFormula: 3,
    conductivityMatches: Math.abs(naclConductivity - cacl2Conductivity) <= 0.05,
    molarityRatio: Math.round((LAKE_UNKNOWN_NACL_MOL_L / SAMPLE_B_CACL2_MOL_L) * 100) / 100,
  };
}
