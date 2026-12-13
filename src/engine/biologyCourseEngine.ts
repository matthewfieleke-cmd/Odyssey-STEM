export type CarbonSourceOptionId = 'soil' | 'water' | 'air-co2' | 'sunlight';

export interface WoodenSpoonZoomLevel {
  id: 'spoon' | 'growth-ring' | 'cellulose-wall';
  scaleLabel: string;
  title: string;
  caption: string;
  observation: string;
  matterFact: string;
}

export const WOODEN_SPOON_ZOOM_LEVELS: WoodenSpoonZoomLevel[] = [
  {
    id: 'spoon',
    scaleLabel: '1× · Macroscopic (25 cm)',
    title: 'Carved Sugar Maple Spoon',
    caption: 'A lightweight, tough kitchen utensil weighing ~42 g of dry wood.',
    observation:
      'About half of the spoon’s dry mass (~21 g) is pure elemental carbon locked inside solid plant walls.',
    matterFact: 'Every carbon atom inside this spoon had to enter the living tree from somewhere outside it.',
  },
  {
    id: 'growth-ring',
    scaleLabel: '40× · Tissue Cross-Section (2 mm)',
    title: 'Annual Growth Rings & Xylem Vessels',
    caption: 'Alternating wide springwood pores and dense latewood fibers laid down year after year.',
    observation:
      'Each concentric ring consists of thousands of hollow cylindrical cell walls stacked into water-conducting tubes and structural fibers.',
    matterFact: 'Wood is mostly dead, reinforced secondary cell walls left behind after vascular cells mature.',
  },
  {
    id: 'cellulose-wall',
    scaleLabel: '100,000× · Molecular Wall (50 nm)',
    title: 'Cellulose Microfibrils: (C₆H₁₀O₅)ₙ',
    caption: 'Long, rigid chains of linked 6-carbon glucose rings bundled like steel rebar in lignin.',
    observation:
      'Each glucose ring contains 6 carbon (C) atoms bonded to hydrogen (H) and oxygen (O). Carbon forms the backbone of every strand.',
    matterFact: 'To build 1 kg of dry wood cellulose, a maple tree must capture ~1.6 kg of CO₂ gas from the air.',
  },
];

export interface MassBalanceTrialRow {
  replicate: string;
  saplingDryMassGainG: number;
  soilDryMassChangeG: number;
  waterAddedKg: number;
}

/**
 * Simulated modern controlled pot-trial data modeled on Jan Baptist van Helmont (1648)
 * and modern dry-mass greenhouse replicates (e.g., Hershey 1991, American Biology Teacher).
 */
export const SAPLING_MASS_BALANCE_TRIALS: MassBalanceTrialRow[] = [
  { replicate: 'Pot 1 (Maple A)', saplingDryMassGainG: 468, soilDryMassChangeG: -1.6, waterAddedKg: 84 },
  { replicate: 'Pot 2 (Maple B)', saplingDryMassGainG: 512, soilDryMassChangeG: -2.1, waterAddedKg: 91 },
  { replicate: 'Pot 3 (Maple C)', saplingDryMassGainG: 445, soilDryMassChangeG: -1.4, waterAddedKg: 79 },
  { replicate: 'Pot 4 (Maple D)', saplingDryMassGainG: 496, soilDryMassChangeG: -1.9, waterAddedKg: 88 },
];

export interface MassBalanceFilterEvaluation {
  isComplete: boolean;
  feedback: string;
}

export function evaluateMassBalanceFilter(
  narrowedOut: CarbonSourceOptionId[],
  leftOpen: CarbonSourceOptionId[]
): MassBalanceFilterEvaluation {
  const ruledOutSoil = narrowedOut.includes('soil') && !leftOpen.includes('soil');
  const keptAirAndWater = leftOpen.includes('air-co2') && leftOpen.includes('water');

  if (!ruledOutSoil) {
    return {
      isComplete: false,
      feedback:
        'Look closely at the dry-mass numbers: each maple sapling gained ~445–512 g of dry mass while the dry soil lost only ~1.4–2.1 g (less than 0.5% of the gain!). That decisively narrows down bulk soil as the main carbon source.',
    };
  }
  if (!keptAirAndWater) {
    return {
      isComplete: false,
      feedback:
        'Good job narrowing out soil as the main mass source! Remember: a mass balance on soil alone CANNOT distinguish water (H₂O) from air (CO₂)—in fact, van Helmont in 1648 concluded water built the tree because he did not yet measure gases! Leave BOTH water and air (CO₂) open until we test them directly.',
    };
  }
  return {
    isComplete: true,
    feedback:
      'Sharp scientific reasoning! Soil lost <2 g of dissolved minerals while the tree gained ~480 g of dry matter—ruling out soil as the bulk carbon source, while leaving BOTH water and air (and even light, until tested chemically) open for a decisive isotope test.',
  };
}

export interface IsotopeComparisonReading {
  group: 'control-ordinary-air' | 'enriched-13co2-air';
  label: string;
  airInput: string;
  waterInput: string;
  lightInput: string;
  leafSugar13CPct: number[];
  newWoodCellulose13CPct: number[];
}

/**
 * Simulated isotope-tracing dataset modeled on Calvin–Benson & ¹³CO₂ pulse-chase forestry studies
 * (natural abundance ¹³C ≈ 1.1%; ¹³CO₂-enriched chamber ≈ 25% atom-% ¹³C).
 */
export const ISOTOPE_TREE_DATA: IsotopeComparisonReading[] = [
  {
    group: 'control-ordinary-air',
    label: 'Control Saplings (Ordinary Air)',
    airInput: 'Ordinary air (~0.04% CO₂; natural ~1.1% ¹³C)',
    waterInput: 'Ordinary tap water (H₂O)',
    lightInput: 'Full-spectrum daylight LEDs',
    leafSugar13CPct: [1.09, 1.11, 1.10, 1.12],
    newWoodCellulose13CPct: [1.08, 1.10, 1.11, 1.09],
  },
  {
    group: 'enriched-13co2-air',
    label: 'Experimental Saplings (¹³CO₂-Enriched Air)',
    airInput: 'Air with traceable ¹³CO₂ (~25% atom-% ¹³C)',
    waterInput: 'Same ordinary tap water (H₂O)',
    lightInput: 'Same full-spectrum daylight LEDs',
    leafSugar13CPct: [18.4, 21.2, 19.7, 20.5],
    newWoodCellulose13CPct: [14.2, 16.8, 15.1, 15.9],
  },
];

export const SUNLIGHT_CARBON_SOCRATIC_CHALLENGE =
  'Which input supplied the atoms you just traced? What did the light supply?';

export interface WoodenSpoonSourceEvaluation {
  isCorrect: boolean;
  socraticChallenge?: string;
  feedback: string;
}

export function evaluateWoodenSpoonCarbonSource(
  choice: CarbonSourceOptionId
): WoodenSpoonSourceEvaluation {
  if (choice === 'sunlight') {
    return {
      isCorrect: false,
      socraticChallenge: SUNLIGHT_CARBON_SOCRATIC_CHALLENGE,
      feedback:
        'Sunlight consists of massless photons—it carries ENERGY that drives chemical bonds in chloroplasts, NOT carbon atoms! The ¹³C label entered the tree exclusively through airborne ¹³CO₂ gas, moved into leaf sugars, and polymerized into new wood cellulose.',
    };
  }
  if (choice === 'soil') {
    return {
      isCorrect: false,
      feedback:
        'Soil supplies essential mineral ions (nitrogen, potassium, phosphorus, magnesium) and holds water, accounting for <1% of dry wood mass. The heavy ¹³C atoms in new wood came from airborne CO₂, not dirt.',
    };
  }
  if (choice === 'water') {
    return {
      isCorrect: false,
      feedback:
        'Water (H₂O) supplies hydrogen atoms and electrons for photosynthesis (and releases O₂ gas), but water contains ZERO carbon atoms! Both control and experimental trees received identical water—yet only the ¹³CO₂-air trees built ¹³C-labeled sugars and wood.',
    };
  }
  return {
    isCorrect: true,
    feedback:
      'Verified by the isotope trace! Carbon atoms enter leaves as airborne CO₂ gas, are fixed into leaf sugars (sucrose/glucose) using sunlight’s energy, and travel through phloem to build solid cellulose walls in new wood rings.',
  };
}

export type DecomposerStepId =
  | 'fungal-enzymes'
  | 'absorb-sugars'
  | 'fungal-respiration'
  | 'sunlight-evaporates-wood'
  | 'soil-absorbs-intact-wood';

export interface DecomposerEvaluation {
  isComplete: boolean;
  feedback: string;
}

export function evaluateDecomposerReturn(selectedIds: DecomposerStepId[]): DecomposerEvaluation {
  const hasDistractor =
    selectedIds.includes('sunlight-evaporates-wood') ||
    selectedIds.includes('soil-absorbs-intact-wood');
  const hasEnzymes = selectedIds.includes('fungal-enzymes');
  const hasAbsorb = selectedIds.includes('absorb-sugars');
  const hasRespiration = selectedIds.includes('fungal-respiration');

  if (hasDistractor) {
    return {
      isComplete: false,
      feedback:
        'Check your mechanism: sunlight does not evaporate solid cellulose into CO₂ gas, and soil cannot digest intact wood without living organisms. Remove the unsupported step and trace the living decomposer pathway instead.',
    };
  }

  if (!hasEnzymes || !hasAbsorb || !hasRespiration) {
    return {
      isComplete: false,
      feedback:
        'Almost there—build the full 3-step carbon-return chain: (1) wood-decay fungi secrete extracellular enzymes to cleave cellulose/lignin into sugars, (2) hyphae absorb those sugars, and (3) fungal cellular respiration oxidizes them and exhales CO₂ back to the air.',
    };
  }

  return {
    isComplete: true,
    feedback:
      'Carbon cycle closed! In respirometry trials, fallen branches colonized by white-rot fungi (like Trametes versicolor) lose ~38–46% dry mass while releasing traceable ¹³CO₂ into the air—whereas sterilized branches with zero decomposers release virtually none.',
  };
}

export interface ReplicateSummary {
  mean: number;
  min: number;
  max: number;
  sd: number;
}

export function summarizeReplicates(values: number[]): ReplicateSummary {
  if (values.length === 0) {
    return { mean: 0, min: 0, max: 0, sd: 0 };
  }
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / values.length;
  return {
    mean: Math.round(mean * 100) / 100,
    min: Math.min(...values),
    max: Math.max(...values),
    sd: Math.round(Math.sqrt(variance) * 100) / 100,
  };
}

export interface EvolutionGenerationPoint {
  generation: number;
  meanTrait: number;
  traitSd: number;
  /** 5 binned phenotype counts for histogram display */
  bins: number[];
}

/**
 * Deterministic quantitative-genetics simulation (Breeder's Equation Δz̄ = h²·S plus finite-population drift)
 * showing variation within a population and multi-generation trait shifts.
 */
export function simulateEvolutionGenerations(params: {
  initialMean: number;
  initialSd: number;
  heritability: number; // 0 to 1
  selectionStrength: number; // -1.5 to +1.5 shift in SD units per generation
  populationSize: number; // 20 to 1000
  generations: number;
}): EvolutionGenerationPoint[] {
  const { initialMean, initialSd, heritability, selectionStrength, populationSize, generations } =
    params;

  const points: EvolutionGenerationPoint[] = [];
  let currentMean = initialMean;
  let currentSd = Math.max(0.25, initialSd);

  // Deterministic pseudo-random drift seeded solely by populationSize & generation
  const driftNoise = (gen: number) => {
    const raw = Math.sin((gen + 1) * 12.9898 + populationSize * 0.37) * 43758.5453;
    const unit = (raw - Math.floor(raw)) * 2 - 1; // [-1, 1]
    // Drift scales with 1/sqrt(N)
    return unit * (currentSd / Math.sqrt(Math.max(10, populationSize))) * 1.4;
  };

  for (let g = 0; g <= generations; g++) {
    // Construct 5 phenotype histogram bins centered around initialMean ± 2.5*initialSd
    const binCenters = [-2, -1, 0, 1, 2].map((k) => initialMean + k * initialSd);
    const weights = binCenters.map((c) => {
      const z = (c - currentMean) / Math.max(0.2, currentSd);
      return Math.exp(-0.5 * z * z);
    });
    const wSum = weights.reduce((a, b) => a + b, 0) || 1;
    const bins = weights.map((w) => Math.round((w / wSum) * populationSize));

    points.push({
      generation: g,
      meanTrait: Math.round(currentMean * 100) / 100,
      traitSd: Math.round(currentSd * 100) / 100,
      bins,
    });

    // Breeder's equation Δz̄ = h² · S, damped slightly as trait approaches genetic boundary
    const selectionDifferential = selectionStrength * currentSd * 0.45;
    const deterministicShift = heritability * selectionDifferential;
    const drift = driftNoise(g);

    currentMean = currentMean + deterministicShift + drift;
    // Slight variance erosion under strong selection, balanced by mutation/recombination floor
    currentSd = Math.max(initialSd * 0.55, currentSd * (1 - Math.abs(selectionStrength) * 0.025));
  }

  return points;
}

export type BioCapstoneOrganismId =
  | 'sugar-maple'
  | 'common-bean'
  | 'american-robin'
  | 'bracket-fungus';

export type BioScaleKey = 'cellular' | 'organismal' | 'ecological';

export interface BioCapstoneObservationOption {
  id: string;
  scale: BioScaleKey;
  observation: string;
  evidenceBasis: string;
  isValid: boolean;
  misconceptionNote?: string;
}

export interface BioCapstoneQuestionStarter {
  id: string;
  question: string;
  controlComparison: string;
  measurementPlan: string;
  distinguishingOutcome: string;
  isRealistic: boolean;
}

export interface BioCapstoneOrganismSpec {
  id: BioCapstoneOrganismId;
  name: string;
  scientificName: string;
  visualKind: 'wooden-spoon-photo' | 'bean-dark-photo' | 'robins-lawn-photo' | 'bracket-fungus-photo';
  fieldLocation: string;
  summary: string;
  observations: BioCapstoneObservationOption[];
  questionStarters: BioCapstoneQuestionStarter[];
}

export const CAPSTONE_ORGANISMS: BioCapstoneOrganismSpec[] = [
  {
    id: 'sugar-maple',
    name: 'Sugar Maple Tree',
    scientificName: 'Acer saccharum',
    visualKind: 'wooden-spoon-photo',
    fieldLocation: 'Neighborhood park edge & wooden kitchenware',
    summary:
      'Follow one familiar tree from cellulose walls and chloroplasts up to annual rings engulfing a fence and fungal mycorrhizae beneath the soil.',
    observations: [
      {
        id: 'maple-cell',
        scale: 'cellular',
        observation:
          'Leaf mesophyll cells pack dozens of chloroplasts that use light energy to fix airborne CO₂ into sucrose, while vascular cambium cells lay down thick cellulose walls.',
        evidenceBasis: '400× leaf micrograph + ¹³CO₂ pulse-chase tracing into cellulose.',
        isValid: true,
      },
      {
        id: 'maple-org',
        scale: 'organismal',
        observation:
          'Transpiration from leaf stomata pulls continuous water columns up dead xylem tubes, while outward cambium growth adds new wood rings around obstacles like metal fences.',
        evidenceBasis: 'Cohesion-tension xylem measurements + cross-section growth ring anatomy.',
        isValid: true,
      },
      {
        id: 'maple-eco',
        scale: 'ecological',
        observation:
          'Roots trade photosynthetic sugars to mycorrhizal fungi for soil phosphorus, and fallen autumn leaves & dead branches return carbon to the air via decomposer respiration.',
        evidenceBasis: 'Isotope-labeled root-fungal exchange + litterbag decomposition trials.',
        isValid: true,
      },
      {
        id: 'maple-bad',
        scale: 'organismal',
        observation:
          'Maple trees lift their solid wooden mass directly out of dirt by eating soil particles through root mouths.',
        evidenceBasis: 'Contradicted by potted-sapling dry-mass balances (<1% soil loss) and ¹³CO₂ tracing.',
        isValid: false,
        misconceptionNote:
          'Roots absorb water and trace mineral ions, NOT bulk carbon—remember the van Helmont sapling balance and ¹³CO₂ experiment!',
      },
    ],
    questionStarters: [
      {
        id: 'maple-q1',
        question:
          'Do shaded lower maple leaves open more stomata per mm² or grow wider, thinner blades than sun-exposed crown leaves on the same tree?',
        controlComparison: 'Compare 20 sun-side outer leaves vs. 20 shaded inner leaves collected from the exact same maple tree (controlling genetics).',
        measurementPlan: 'Measure leaf area, dry mass per area (LMA), and clear-nail-polish stomatal impressions under 400× light microscopy.',
        distinguishingOutcome: 'Consistent morphological differences within one genotype confirm developmental light plasticity rather than genetic divergence.',
        isRealistic: true,
      },
      {
        id: 'maple-q2',
        question: 'Can a sugar maple think about which winter will be colder?',
        controlComparison: 'No measurable biological mechanism or falsifiable prediction.',
        measurementPlan: 'None—anthropomorphic claim without testable physiological variables.',
        distinguishingOutcome: 'Not a realistic testable biological investigation.',
        isRealistic: false,
      },
    ],
  },
  {
    id: 'common-bean',
    name: 'Common Bean Plant',
    scientificName: 'Phaseolus vulgaris',
    visualKind: 'bean-dark-photo',
    fieldLocation: 'Kitchen windowsill, garden bed, or dark cupboard',
    summary:
      'Trace a single dry bean from stored cotyledon starch and auxin-driven bending to symbiotic root nodules fixing atmospheric nitrogen.',
    observations: [
      {
        id: 'bean-cell',
        scale: 'cellular',
        observation:
          'Cotyledon cells break down stored starch into glucose and run mitochondrial cellular respiration (consuming O₂, releasing CO₂ + ATP) before any green chloroplasts activate.',
        evidenceBasis: 'Dark-grown seedling dry-mass loss + CO₂ respirometry.',
        isValid: true,
      },
      {
        id: 'bean-org',
        scale: 'organismal',
        observation:
          'In darkness, the shoot elongates rapidly as a pale hook (etiolation) guided by gravity and auxin; once light strikes phytochrome photoreceptors, stem stretching slows and green leaves unfold.',
        evidenceBasis: 'Side-by-side dark vs. sunlit seedling trials + coleoptile hormone assays.',
        isValid: true,
      },
      {
        id: 'bean-eco',
        scale: 'ecological',
        observation:
          'Bean roots house Rhizobium bacteria inside root nodules, trading plant sugars for biologically usable ammonia fixed from airborne N₂ gas.',
        evidenceBasis: 'Nodule microscopy + ¹⁵N₂ nitrogen-fixation isotope assays.',
        isValid: true,
      },
      {
        id: 'bean-bad',
        scale: 'cellular',
        observation:
          'A bean sprouting in a pitch-black cabinet gains dry mass by converting darkness into plant starch.',
        evidenceBasis: 'Contradicted by dry-mass measurements: dark seedlings actually LOSE dry mass as they respire stored seed food.',
        isValid: false,
        misconceptionNote:
          'Dark seedlings grow taller by taking in water and stretching cells, while burning stored starch—their dry mass decreases until leaves reach light!',
      },
    ],
    questionStarters: [
      {
        id: 'bean-q1',
        question:
          'How many hours of blue vs. red LED light per day does it take to switch a dark-germinated bean seedling from pale stretching to green leaf expansion?',
        controlComparison: 'Split 24 identical seeds from one packet into 4 light treatments (Dark Control, Red only, Blue only, Full White) at equal temperature and moisture.',
        measurementPlan: 'Measure stem height, leaf area, and greenness index daily for 7 days across all 6 replicates per treatment.',
        distinguishingOutcome: 'If red and blue light trigger distinct stem-length vs. leaf-opening responses, multiple photoreceptors (phytochrome + cryptochrome) are involved.',
        isRealistic: true,
      },
      {
        id: 'bean-q2',
        question: 'Do beans grow faster if we wish them good luck every morning?',
        controlComparison: 'Not tied to a physical or biological mechanism.',
        measurementPlan: 'No controlled causal variable.',
        distinguishingOutcome: 'Not a realistic testable biological investigation.',
        isRealistic: false,
      },
    ],
  },
  {
    id: 'american-robin',
    name: 'American Robin',
    scientificName: 'Turdus migratorius',
    visualKind: 'robins-lawn-photo',
    fieldLocation: 'Damp morning park lawn & backyard trees',
    summary:
      'Connect bird muscle mitochondria and shared vertebrate wing bones to active thermoregulation and damp-lawn foraging ecology.',
    observations: [
      {
        id: 'robin-cell',
        scale: 'cellular',
        observation:
          'Flight muscle fibers are packed with mitochondria and myoglobin that oxidize sugars and fats via aerobic respiration to generate continuous ATP and metabolic heat.',
        evidenceBasis: 'Avian muscle histology + oxygen-consumption respirometry.',
        isValid: true,
      },
      {
        id: 'robin-org',
        scale: 'organismal',
        observation:
          'Wing bones share the homologous humerus–radius/ulna–hand plan of mammals and reptiles, while negative-feedback feather fluffing and shivering stabilize ~40 °C body temperature.',
        evidenceBasis: 'Comparative vertebrate skeletal anatomy + avian thermoregulation physiology.',
        isValid: true,
      },
      {
        id: 'robin-eco',
        scale: 'ecological',
        observation:
          'Robins cluster on damp lawn patches where earthworms rise near the surface after moisture, shifting to fruit-bearing shrubs in autumn and dispersing seeds across habitats.',
        evidenceBasis: 'Paired wet/dry lawn worm-sampling plots + seasonal diet surveys.',
        isValid: true,
      },
      {
        id: 'robin-bad',
        scale: 'ecological',
        observation:
          'Robins gather on one lawn patch solely because they enjoy standing close together regardless of food or moisture.',
        evidenceBasis: 'Untested assumption contradicted when dry control patches with zero worms attract few foraging robins.',
        isValid: false,
        misconceptionNote:
          'Remember B8.2: multiple hypotheses can explain bird clustering—you must test soil moisture, earthworm density, and predator sightlines rather than guessing social preference!',
      },
    ],
    questionStarters: [
      {
        id: 'robin-q1',
        question:
          'Do robins locate earthworms on damp lawns primarily by sight, by hearing soil vibrations, or both?',
        controlComparison: 'Compare robin strike rates on damp lawn patches with quiet visual-only cues vs. hidden buried acoustic/vibration cues (following Montgomerie & Weatherhead 1997).',
        measurementPlan: 'Count successful worm captures per 10-minute foraging bout across 12 individual birds in matched wet lawn plots.',
        distinguishingOutcome: 'If robins still strike accurately when visual surface casts are hidden but fail when soil vibrations are masked, auditory cues are essential.',
        isRealistic: true,
      },
      {
        id: 'robin-q2',
        question: 'Are robins happier in spring than in autumn?',
        controlComparison: 'Subjective mood cannot be directly measured in wild songbirds.',
        measurementPlan: 'No objective physiological or behavioral control.',
        distinguishingOutcome: 'Not a realistic testable biological investigation.',
        isRealistic: false,
      },
    ],
  },
  {
    id: 'bracket-fungus',
    name: 'Turkey-Tail Bracket Fungus',
    scientificName: 'Trametes versicolor',
    visualKind: 'bracket-fungus-photo',
    fieldLocation: 'Fallen hardwood logs & woodland trails',
    summary:
      'Reveal how hidden threadlike hyphae, extracellular lignin-digesting enzymes, and spore-releasing brackets recycle forests back into air and soil.',
    observations: [
      {
        id: 'fungus-cell',
        scale: 'cellular',
        observation:
          'Chitin-walled hyphal cells secrete extracellular peroxidases and cellulases outside their membranes to break tough lignin and cellulose polymers into absorbable glucose.',
        evidenceBasis: 'Fungal enzymology assays + chitin cell-wall biochemistry.',
        isValid: true,
      },
      {
        id: 'fungus-org',
        scale: 'organismal',
        observation:
          'The colorful fan-shaped bracket is only the reproductive spore-bearing structure; the vast feeding body is a branching white mycelial network tunneling through the damp log.',
        evidenceBasis: 'Macro-dissection of colonized hardwood + pore-surface basidiospore microscopy.',
        isValid: true,
      },
      {
        id: 'fungus-eco',
        scale: 'ecological',
        observation:
          'White-rot fungi are among the few organisms able to dismantle wood lignin, returning fixed tree carbon to the atmosphere as CO₂ and releasing trapped minerals for new seedlings.',
        evidenceBasis: 'Sterile vs. inoculated branch mass-loss & ¹³CO₂ flux experiments.',
        isValid: true,
      },
      {
        id: 'fungus-bad',
        scale: 'cellular',
        observation:
          'Bracket fungi are non-green plants that photosynthesize shade light inside dead logs.',
        evidenceBasis: 'Fungi lack chloroplasts and chlorophyll—genetically they are closer to animals than to plants!',
        isValid: false,
        misconceptionNote:
          'Fungi are heterotrophic absorbers, not plants: they have chitin cell walls, zero chloroplasts, and respire organic carbon just like animals.',
      },
    ],
    questionStarters: [
      {
        id: 'fungus-q1',
        question:
          'Does Trametes versicolor decay oak branches faster in shaded damp leaf litter than on sun-dried elevated logs?',
        controlComparison: 'Place 10 pre-weighed oak twigs of matched diameter in shaded moist forest floor vs. 10 matched twigs on dry sunlit racks, plus sterilized controls.',
        measurementPlan: 'Measure percent dry-mass loss and mycelial surface cover after 16 weeks across all replicates.',
        distinguishingOutcome: 'Significantly greater dry-mass loss in moist non-sterile twigs isolates moisture-dependent fungal decomposition.',
        isRealistic: true,
      },
      {
        id: 'fungus-q2',
        question: 'Do bracket fungi choose their striped colors to match nearby tree bark?',
        controlComparison: 'No selective vision or color-matching mechanism in wood-decay fungi.',
        measurementPlan: 'None—conflates growth-band pigment chemistry with visual camouflage.',
        distinguishingOutcome: 'Not a realistic testable biological investigation.',
        isRealistic: false,
      },
    ],
  },
];

export interface FieldNotebookEvaluation {
  isComplete: boolean;
  coveredScales: BioScaleKey[];
  invalidSelectedCount: number;
  questionValid: boolean;
  feedback: string[];
}

export function evaluateFieldNotebookCapstone(
  organismId: BioCapstoneOrganismId,
  selectedObservationIds: string[],
  selectedStarterId: string | null,
  customQuestion?: string,
  customPlan?: string
): FieldNotebookEvaluation {
  const org = CAPSTONE_ORGANISMS.find((o) => o.id === organismId);
  if (!org) {
    return {
      isComplete: false,
      coveredScales: [],
      invalidSelectedCount: 0,
      questionValid: false,
      feedback: ['Unknown organism selected.'],
    };
  }

  const chosen = org.observations.filter((o) => selectedObservationIds.includes(o.id));
  const validChosen = chosen.filter((o) => o.isValid);
  const invalidChosen = chosen.filter((o) => !o.isValid);

  const coveredScales = Array.from(new Set(validChosen.map((o) => o.scale)));
  const feedback: string[] = [];

  if (invalidChosen.length > 0) {
    for (const bad of invalidChosen) {
      feedback.push(`Revise unsupported note: ${bad.misconceptionNote ?? bad.evidenceBasis}`);
    }
  }

  const requiredScales: BioScaleKey[] = ['cellular', 'organismal', 'ecological'];
  const missingScales = requiredScales.filter((s) => !coveredScales.includes(s));
  if (missingScales.length > 0) {
    feedback.push(
      `Connect all 3 biological scales—still missing: ${missingScales.join(', ')}.`
    );
  }

  let questionValid = false;
  if (selectedStarterId === 'custom') {
    const qClean = (customQuestion ?? '').trim();
    const pClean = (customPlan ?? '').trim();
    if (qClean.length >= 18 && pClean.length >= 24) {
      questionValid = true;
    } else {
      feedback.push(
        'Finish your custom field-notebook entry: write a specific unanswered question (at least 18 characters) AND a realistic investigation plan naming what you would compare or measure (at least 24 characters).'
      );
    }
  } else if (selectedStarterId) {
    const starter = org.questionStarters.find((q) => q.id === selectedStarterId);
    if (starter?.isRealistic) {
      questionValid = true;
    } else {
      feedback.push(
        'Choose or write a testable biological question with a realistic comparison and measurable outcome.'
      );
    }
  } else {
    feedback.push(
      'Finish your field notebook by selecting or writing one unanswered question of your own and how you would realistically investigate it.'
    );
  }

  const isComplete =
    invalidChosen.length === 0 && coveredScales.length === 3 && questionValid;

  if (isComplete) {
    feedback.push(
      `Field Notebook Verified for ${org.name} (${org.scientificName})! You linked cellular mechanisms, whole-organism structure/physiology, and ecological relationships—and framed a testable next investigation.`
    );
  }

  return {
    isComplete,
    coveredScales,
    invalidSelectedCount: invalidChosen.length,
    questionValid,
    feedback,
  };
}
