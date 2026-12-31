export type SubjectId =
  | 'math'
  | 'cs'
  | 'ce'
  | 'ee'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'bighistory';

export type GroundZeroDiagramId =
  | SubjectId
  | 'exp-paper-fold'
  | 'exp-caesar-cipher'
  | 'exp-vault-lock'
  | 'exp-led-resistor'
  | 'exp-mars-lander'
  | 'exp-ice-floats'
  | 'exp-ice-age-creature'
  | 'exp-cosmic-calendar';

export type StepPhase =
  | 'Ground Zero'
  | 'Curiosity Hook'
  | 'Predict First'
  | 'Interactive Exploration'
  | 'Formalize & Connect'
  | 'Mastery Challenge'
  | 'The Intuition Trap'
  | 'Playable Mission Toy'
  | 'The "Aha!" Reveal'
  | 'Mini-Boss Challenge'
  | 'Try First'
  | 'Build & Discover'
  | 'Why It Works'
  | 'Your Turn'
  | 'Apply It'
  | 'Investigate First'
  | 'Inspect First'
  | 'Request Evidence'
  | 'Evidence & Scale'
  | 'Capstone Workbench'
  | 'Final Reflection';

export interface GroundZeroData {
  realWorldAnchor: string;
  basicPrinciple: string;
  diagramId: GroundZeroDiagramId;
  diagramCaption: string;
}

export type WidgetType =
  | 'coordinate-graph'
  | 'algorithm-trace'
  | 'logic-gate'
  | 'circuit-sandbox'
  | 'physics-sim'
  | 'chemistry-lab'
  | 'bio-system'
  | 'cosmic-timeline'
  | 'paper-fold'
  | 'caesar-cipher'
  | 'vault-lock'
  | 'led-resistor'
  | 'mars-lander'
  | 'ice-lattice'
  | 'creature-evo'
  | 'cosmic-calendar'
  | 'math-number-line'
  | 'math-fraction-strip'
  | 'math-place-value'
  | 'math-ratio-tape'
  | 'math-balance-scale'
  | 'math-linear-lab'
  | 'math-geometry-lab'
  | 'math-data-lab'
  | 'math-spinner-lab'
  | 'math-function-explorer'
  | 'math-trig-unit-circle'
  | 'math-calculus-lab'
  | 'math-matrix-vector-lab'
  | 'cs-robot-grid'
  | 'cs-code-stepper'
  | 'cs-binary-logic'
  | 'cs-data-structure'
  | 'cs-graph-tree'
  | 'cs-bighistory-search'
  | 'cs-algorithm-lab'
  | 'cs-request-trace'
  | 'cs-field-station'
  | 'ce-signal-bench'
  | 'ce-bits-gate-lab'
  | 'ce-compute-probe'
  | 'ce-adder-overflow'
  | 'ce-memory-clock'
  | 'ce-cpu-stepper'
  | 'ce-field-station-hw'
  | 'ce-architecture-lab'
  | 'bh-stone-step-lab'
  | 'bh-zoom-timeline'
  | 'bh-evidence-lab'
  | 'bh-notice-specimen'
  | 'bh-object-capstone'
  | 'bio-wooden-spoon-lab'
  | 'bio-specimen-lab'
  | 'bio-trial-experiment'
  | 'bio-evolution-lab'
  | 'bio-field-notebook-capstone'
  | 'physics-galileo-lab'
  | 'physics-kepler-lab'
  | 'math-zeno-newton-lab'
  | 'math-leibniz-ftc-lab'
  | 'math-eratosthenes-lab'
  | 'physics-historical-lab'
  | 'bio-historical-lab';

export interface CoordinateGraphConfig {
  type: 'coordinate-graph';
  curve: 'quadratic' | 'cubic' | 'sine';
  initialX: number;
  initialH: number;
  showSecant: boolean;
  showTangent: boolean;
  showArea?: boolean;
  promptHint?: string;
  targetX?: number;
  targetHMax?: number;
}

export interface AlgorithmTraceConfig {
  type: 'algorithm-trace';
  array: number[];
  target: number;
  compareLinear?: boolean;
  allowTargetChange?: boolean;
  promptHint?: string;
}

export interface LogicGateConfig {
  type: 'logic-gate';
  mode: 'single-gates' | 'half-adder';
  initialA: 0 | 1;
  initialB: 0 | 1;
  highlightGate?: 'AND' | 'OR' | 'XOR';
  showTruthTable: boolean;
  promptHint?: string;
}

export interface CircuitSandboxConfig {
  type: 'circuit-sandbox';
  mode: 'ohms-law' | 'voltage-divider';
  initialVoltage: number;
  initialR1: number;
  initialR2?: number;
  showDriftComparison?: boolean;
  promptHint?: string;
}

export interface PhysicsSimConfig {
  type: 'physics-sim';
  initialVelocity: number; // km/s
  altitudeKm: number;
  showVectors: boolean;
  promptHint?: string;
}

export interface ChemistryLabConfig {
  type: 'chemistry-lab';
  initialLeftSymbol: string;
  initialRightSymbol: string;
  allowSelection: boolean;
  promptHint?: string;
}

export interface BioSystemConfig {
  type: 'bio-system';
  initialDna: string; // 9 or 12 bases
  allowMutation: boolean;
  highlightMutantIndex?: number;
  promptHint?: string;
}

export interface CosmicTimelineConfig {
  type: 'cosmic-timeline';
  initialThresholdIndex: number;
  highlightElements?: boolean;
  promptHint?: string;
}

export interface PaperFoldConfig {
  type: 'paper-fold';
  initialFolds: number;
  paperThicknessMm?: number;
  promptHint?: string;
}

export interface CaesarCipherConfig {
  type: 'caesar-cipher';
  ciphertext: string;
  targetShift: number;
  expectedPlaintext: string;
  promptHint?: string;
}

export interface VaultLockConfig {
  type: 'vault-lock';
  initialA: 0 | 1;
  initialB: 0 | 1;
  initialC: 0 | 1;
  promptHint?: string;
}

export interface LedResistorConfig {
  type: 'led-resistor';
  supplyVoltage: number;
  ledForwardVoltage: number;
  initialResistance: number;
  promptHint?: string;
}

export interface MarsLanderConfig {
  type: 'mars-lander';
  initialThrust: number;
  initialBurnAltitude: number;
  promptHint?: string;
}

export interface IceLatticeConfig {
  type: 'ice-lattice';
  initialTempC: number;
  promptHint?: string;
}

export interface CreatureEvoConfig {
  type: 'creature-evo';
  initialFur: number;
  initialSize: number;
  initialCamo: number;
  promptHint?: string;
}

export interface CosmicCalendarConfig {
  type: 'cosmic-calendar';
  initialDayOfYear: number;
  promptHint?: string;
}

export interface MathNumberLineConfig {
  type: 'math-number-line';
  mode: 'estimate' | 'jump' | 'round' | 'absolute' | 'earth-strip' | 'inequality';
  min: number;
  max: number;
  step: number;
  initialValue: number;
  secondaryValue?: number; // e.g., jump delta, target benchmark, or second marker
  targetValue?: number;
  tolerance?: number;
  unitLabel?: string;
  roundTo?: number;
  inequalityOp?: '>' | '>=' | '<' | '<=';
  markers?: { value: number; label: string }[];
  promptHint?: string;
}

export interface MathFractionStripConfig {
  type: 'math-fraction-strip';
  mode: 'add-unlike' | 'equivalence' | 'compare' | 'multiply' | 'divide';
  firstNum: number;
  firstDen: number;
  secondNum?: number;
  secondDen?: number;
  initialSubdivision: number;
  unitLabel?: string;
  referenceWhole?: number; // e.g. 1 meter gap
  allowNumeratorEdit?: boolean;
  promptHint?: string;
}

export interface MathPlaceValueConfig {
  type: 'math-place-value';
  mode: 'base10' | 'decimals' | 'factors' | 'operations' | 'exponents';
  initialNumber: number;
  secondaryNumber?: number;
  targetNumber?: number;
  promptHint?: string;
}

export interface MathRatioTapeConfig {
  type: 'math-ratio-tape';
  mode: 'ratio' | 'percent-grid' | 'percent-change' | 'unit-rate' | 'unit-convert';
  leftLabel: string;
  rightLabel: string;
  baseLeft: number;
  baseRight: number;
  initialScale: number;
  unitLeft?: string;
  unitRight?: string;
  promptHint?: string;
}

export interface MathBalanceScaleConfig {
  type: 'math-balance-scale';
  mode: 'equation' | 'distributive' | 'expression';
  a: number; // ax + b = c  OR  a(b + c)
  b: number;
  c: number;
  variableSymbol?: string;
  promptHint?: string;
}

export interface MathLinearLabConfig {
  type: 'math-linear-lab';
  mode:
    | 'slope-intercept'
    | 'pattern-table'
    | 'coordinates'
    | 'system-compare'
    | 'descartes-motion';
  initialM: number;
  initialB: number;
  compareM?: number;
  compareB?: number;
  xLabel?: string;
  yLabel?: string;
  initialMotionPreset?: 'still' | 'walk' | 'sprint' | 'ramp';
  promptHint?: string;
}

export interface MathGeometryLabConfig {
  type: 'math-geometry-lab';
  mode: 'fixed-perimeter' | 'angles' | 'pythagorean' | 'scale-area' | 'volume' | 'symmetry';
  perimeter?: number;
  initialWidth?: number;
  initialAngle?: number;
  initialA?: number;
  initialB?: number;
  initialScale?: number;
  initialHeight?: number;
  promptHint?: string;
}

export interface MathDataLabConfig {
  type: 'math-data-lab';
  mode: 'mean-median' | 'spread' | 'sample-size' | 'graph-read';
  initialValues: number[];
  movableIndex?: number;
  minValue: number;
  maxValue: number;
  unitLabel?: string;
  promptHint?: string;
}

export interface MathSpinnerLabConfig {
  type: 'math-spinner-lab';
  mode: 'spinner' | 'compound' | 'sample-space';
  initialWinSectors: number;
  initialTotalSectors: number;
  targetProbability?: number;
  promptHint?: string;
}

export interface MathFunctionExplorerConfig {
  type: 'math-function-explorer';
  mode:
    | 'quadratic'
    | 'polynomial'
    | 'exp-log'
    | 'rational'
    | 'function-transform';
  initialA?: number;
  initialH?: number;
  initialK?: number;
  initialBase?: number;
  initialAsymptoteX?: number;
  initialRoots?: [number, number, number];
  promptHint?: string;
}

export interface MathTrigUnitCircleConfig {
  type: 'math-trig-unit-circle';
  mode: 'unit-circle' | 'wave-lab' | 'triangle-laws';
  initialAngleDeg?: number;
  initialAmplitude?: number;
  initialFrequency?: number;
  initialPhaseDeg?: number;
  initialSideA?: number;
  initialSideB?: number;
  promptHint?: string;
}

export interface MathCalculusLabConfig {
  type: 'math-calculus-lab';
  mode:
    | 'limit-continuity'
    | 'derivative-tangent'
    | 'optimization'
    | 'riemann-integral'
    | 'ftc-accumulator';
  curveFamily?: 'quadratic' | 'cubic' | 'sine' | 'exp' | 'removable-hole' | 'jump';
  initialX?: number;
  initialDelta?: number;
  initialRectangles?: number;
  initialMethod?: 'left' | 'midpoint' | 'right';
  lowerBound?: number;
  upperBound?: number;
  promptHint?: string;
}

export interface MathMatrixVectorLabConfig {
  type: 'math-matrix-vector-lab';
  mode: 'vector-2d' | 'matrix-transform' | 'linear-system' | 'bayes-grid';
  initialUx?: number;
  initialUy?: number;
  initialVx?: number;
  initialVy?: number;
  initialMatrix?: [number, number, number, number]; // [a, b, c, d]
  initialBaseRatePct?: number;
  initialSensitivityPct?: number;
  initialFalsePositivePct?: number;
  promptHint?: string;
}

export interface CsRobotGridConfig {
  type: 'cs-robot-grid';
  mode: 'program' | 'counterexample' | 'conditional' | 'loop';
  width: number;
  height: number;
  start: { x: number; y: number; dir: 'N' | 'E' | 'S' | 'W' };
  goal: { x: number; y: number };
  walls: { x: number; y: number }[];
  initialProgram: ('FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'IF_WALL_TURN_RIGHT' | 'REPEAT_2_FORWARD')[];
  allowWallToggle?: boolean;
  promptHint?: string;
}

export interface CsCodeStepperConfig {
  type: 'cs-code-stepper';
  mode: 'trace-predict' | 'python-editor';
  code: string;
  pauseBeforeStep?: number; // 0-indexed step in trace to pause & ask prediction
  predictQuestion?: string;
  predictOptions?: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  /** For python-editor mode: automated tests run against the learner's Python code */
  editorHint?: string;
  expectedOutputContains?: string[];
  functionTest?: {
    fnName: string;
    cases: { label: string; args: unknown[]; expected: unknown }[];
  };
  promptHint?: string;
}

export interface CsBinaryLogicConfig {
  type: 'cs-binary-logic';
  mode: 'bits' | 'ascii' | 'boolean';
  initialNumber?: number;
  targetNumber?: number;
  initialText?: string;
  booleanOp?: 'AND' | 'OR' | 'NOT_A' | 'A_AND_NOT_B' | 'XOR';
  promptHint?: string;
}

export interface CsDataStructureConfig {
  type: 'cs-data-structure';
  mode: 'list' | 'set' | 'dict' | 'stack-undo' | 'queue-requests';
  initialItems?: string[];
  promptHint?: string;
}

export interface CsGraphTreeConfig {
  type: 'cs-graph-tree';
  mode:
    | 'tree-folders'
    | 'bst-search'
    | 'min-heap'
    | 'graph-bfs'
    | 'graph-dfs'
    | 'dijkstra';
  startNode?: string;
  goalNode?: string;
  initialTarget?: number;
  promptHint?: string;
}

export interface CsBigHistorySearchConfig {
  type: 'cs-bighistory-search';
  initialPhase: 'discover' | 'code-sync' | 'shuffle-break';
  targetYear: number;
  promptHint?: string;
}

export interface CsAlgorithmLabConfig {
  type: 'cs-algorithm-lab';
  mode:
    | 'search-compare'
    | 'sort-compare'
    | 'complexity-scale'
    | 'space-tradeoff'
    | 'greedy-coins'
    | 'dp-memo'
    | 'fsm-trace';
  initialArray?: number[];
  initialN?: number;
  promptHint?: string;
}

export interface CsRequestTraceConfig {
  type: 'cs-request-trace';
  initialStation: string;
  initialStart: number;
  initialEnd: number;
  promptHint?: string;
}

export interface CsFieldStationConfig {
  type: 'cs-field-station';
  initialTab?: 'code-runner' | 'adversarial-tester';
  promptHint?: string;
}

export interface CeSignalBenchConfig {
  type: 'ce-signal-bench';
  mode: 'closed-loop' | 'ohms-meter' | 'divider-sensor' | 'digital-threshold' | 'mosfet-switch';
  initialVoltage?: number;
  initialR1?: number;
  initialR2?: number;
  initialGateV?: number;
  initialLoopClosed?: boolean;
  cmosPullUp?: boolean;
  allowTopologySwitch?: boolean;
  switchTopology?: 'single-nmos' | 'inverter' | 'nand-series' | 'nor-parallel';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeBitsGateLabConfig {
  type: 'ce-bits-gate-lab';
  mode: 'bit-width' | 'mystery-gate' | 'nand-builder';
  bitWidth?: 4 | 8;
  initialValue?: number;
  mysteryGate?: 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeComputeProbeConfig {
  type: 'ce-compute-probe';
  mode: 'mux-2to1' | 'decoder-2to4' | 'full-adder' | 'alu-4bit';
  initialA?: number;
  initialB?: number;
  initialSel?: number;
  initialOp?: 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'SLT';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeAdderOverflowConfig {
  type: 'ce-adder-overflow';
  initialTab?: 'two-bit-adder' | 'counter-design';
  initialA?: number; // 0..3
  initialB?: number; // 0..3
  targetMaxCount?: number; // default 20
  promptHint?: string;
}

export interface CeMemoryClockConfig {
  type: 'ce-memory-clock';
  mode: 'd-flipflop' | 'register-4bit' | 'counter-rollover' | 'ram-8x8';
  initialBits?: number;
  bitWidth?: 4 | 5;
  goalDescription?: string;
  promptHint?: string;
}

export interface CeCpuStepperConfig {
  type: 'ce-cpu-stepper';
  programId: 'single-add' | 'load-add-store' | 'branch-zero' | 'countdown-loop';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeFieldStationHwConfig {
  type: 'ce-field-station-hw';
  initialTab?: 'assemble-trace' | 'memory-tradeoff';
  initialThresholdC?: number;
  memorySlots?: number;
  promptHint?: string;
}

export interface CeArchitectureLabConfig {
  type: 'ce-architecture-lab';
  mode: 'kmap-3var' | 'timing-path' | 'pipeline-5stage' | 'cache-direct' | 'amdahl-law';
  initialMinterms?: number[];
  initialProgram?: 'alu-hazard' | 'load-use' | 'branch-loop';
  initialForwarding?: boolean;
  initialCachePreset?: 'spatial-array' | 'conflict-thrash' | 'temporal-loop';
  initialParallelFraction?: number;
  promptHint?: string;
}

export interface PhysicsMotionGraphConfig {
  type: 'physics-motion-graph';
  mode: 'units-uncertainty' | 'reference-frames' | 'motion-graphs' | 'free-fall';
  initialV0?: number;
  initialAccel?: number;
  initialFrameSpeed?: number;
  allowAirDragToggle?: boolean;
  promptHint?: string;
}

export interface PhysicsCartReversalConfig {
  type: 'physics-cart-reversal';
  initialTab?: 'reversal-lab' | 'early-release';
  massKg?: number;
  initialVelocityMs?: number;
  leftForceN?: number;
  defaultReleaseTimeS?: number;
  promptHint?: string;
}

export interface PhysicsForceLabConfig {
  type: 'physics-force-lab';
  mode: 'fbd-net-force' | 'third-law' | 'friction-block' | 'circular-torque';
  initialMassKg?: number;
  initialRightForceN?: number;
  initialLeftForceN?: number;
  initialFrictionMu?: number;
  promptHint?: string;
}

export interface PhysicsEnergyMomentumConfig {
  type: 'physics-energy-momentum';
  mode: 'energy-system' | 'work-power' | 'impulse-collision';
  initialHeightM?: number;
  initialMass1Kg?: number;
  initialVel1Ms?: number;
  initialMass2Kg?: number;
  initialVel2Ms?: number;
  promptHint?: string;
}

export interface PhysicsThermalFluidConfig {
  type: 'physics-thermal-fluid';
  mode: 'density-buoyancy' | 'fluid-pressure' | 'thermal-mixing' | 'phase-change';
  initialDensity?: number;
  initialDepthM?: number;
  initialTempC?: number;
  promptHint?: string;
}

export interface PhysicsWaveOpticsConfig {
  type: 'physics-wave-optics';
  mode: 'spring-shm' | 'traveling-sound' | 'interference' | 'reflection-refraction';
  initialFrequencyHz?: number;
  initialWavelengthM?: number;
  initialAngleDeg?: number;
  promptHint?: string;
}

export interface PhysicsEmAtomsConfig {
  type: 'physics-em-atoms';
  mode: 'coulomb-field' | 'circuits-sp' | 'magnetic-induction' | 'star-spectra';
  initialCharge?: number;
  initialVoltage?: number;
  mysteryStar?: 'vega-h' | 'sol-na' | 'helium-giant' | 'iron-core';
  promptHint?: string;
}

export interface PhysicsBuoyancyCapstoneConfig {
  type: 'physics-buoyancy-capstone';
  initialTab?: 'design-test' | 'dual-hull';
  hullLengthM?: number;
  hullHeightM?: number;
  hullShellMassKg?: number;
  minFreeboardM?: number;
  initialWidthM?: number;
  initialPayloadKg?: number;
  promptHint?: string;
}

export interface PhysicsGalileoLabConfig {
  type: 'physics-galileo-lab';
  mode: 'ramp-water-strings' | 'compound-parabola';
  initialTiltScale?: 1 | 2 | 3;
  initialBeat?: number;
  initialHorizontalStep?: number;
  promptHint?: string;
}

export interface PhysicsKeplerLabConfig {
  type: 'physics-kepler-lab';
  mode: 'ellipse-pins' | 'tycho-mars-fit' | 'equal-areas' | 'harmonic-third-law';
  initialEccentricity?: number;
  initialPinAngleDeg?: number;
  initialModelKind?: 'greek-circle' | 'greek-equant' | 'kepler-ellipse';
  initialPlanetId?: 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'custom';
  initialCustomAu?: number;
  promptHint?: string;
}

// ── Self-Paced Chemistry Course Widgets ──────────────────────────────────
export interface ChemMatterSeparationConfig {
  type: 'chem-matter-separation';
  mode: 'triplet-phases' | 'mixture-separation' | 'density-mystery';
  initialSubstance?: 'water' | 'iron-salt-sand' | 'copper-cube' | 'ethanol';
  initialTempC?: number;
  promptHint?: string;
}

export interface ChemAtomPeriodicConfig {
  type: 'chem-atom-periodic';
  mode: 'atom-builder' | 'isotope-ion' | 'valence-trends';
  initialProtons?: number;
  initialNeutrons?: number;
  initialElectrons?: number;
  targetElement?: string;
  promptHint?: string;
}

export interface ChemBondingMysteryConfig {
  type: 'chem-bonding-mystery';
  mode: 'bond-types' | 'vsepr-polarity' | 'unknown-substance-lab';
  initialPreset?: 'nacl' | 'h2o' | 'co2' | 'ch4' | 'nh3' | 'cu';
  mysterySampleId?: 'sample-x' | 'sample-y' | 'sample-z' | 'sample-w';
  promptHint?: string;
}

export interface ChemStoichBalanceConfig {
  type: 'chem-stoich-balance';
  mode: 'particle-repair' | 'equation-balancer' | 'limiting-reactant';
  reactionId?: 'water-synthesis' | 'ammonia-synthesis' | 'methane-combustion';
  initialLeftA?: number;
  initialLeftB?: number;
  promptHint?: string;
}

export interface ChemGasSolutionConfig {
  type: 'chem-gas-solution';
  mode: 'gas-pressure' | 'dissolving-solubility' | 'molarity-dilution';
  initialTempK?: number;
  initialVolumeL?: number;
  initialMoles?: number;
  soluteType?: 'nacl' | 'sucrose' | 'kno3';
  promptHint?: string;
}

export interface ChemKineticsPhRedoxConfig {
  type: 'chem-kinetics-ph-redox';
  mode: 'energy-catalyst' | 'acid-base-ph' | 'redox-transfer';
  initialReaction?: 'exo' | 'endo';
  initialPh?: number;
  promptHint?: string;
}

export interface ChemCrystalEquilibriumConfig {
  type: 'chem-crystal-equilibrium';
  initialTab?: 'dynamic-exchange' | 'add-water';
  promptHint?: string;
}

export interface ChemLakeCalibrationConfig {
  type: 'chem-lake-calibration';
  initialTab?: 'nacl-calibration' | 'different-salt';
  promptHint?: string;
}

export interface EeMeterProbeConfig {
  type: 'ee-meter-probe';
  mode: 'quantities-power' | 'reference-node' | 'meter-placement';
  initialVoltageV?: number;
  initialResistanceOhm?: number;
  promptHint?: string;
}

export interface EeDcCircuitConfig {
  type: 'ee-dc-circuit';
  mode: 'series-parallel' | 'kcl-kvl' | 'thevenin-source' | 'fault-diagnosis';
  initialVs?: number;
  initialR1?: number;
  initialR2?: number;
  faultType?: 'open-r2' | 'short-r2' | 'high-rsource';
  promptHint?: string;
}

export interface EeDividerLoadConfig {
  type: 'ee-divider-load';
  initialTab?: 'investigate-drop' | 'design-challenge';
  promptHint?: string;
}

export interface EeRcRlTransientConfig {
  type: 'ee-rc-rl-transient';
  mode: 'rc-step' | 'rl-step' | 'energy-kickback';
  initialR?: number;
  initialC_uF?: number;
  initialL_mH?: number;
  promptHint?: string;
}

export interface EeAcFilterConfig {
  type: 'ee-ac-filter';
  mode: 'sine-phase' | 'dual-domain-filter' | 'rlc-resonance';
  filterType?: 'low-pass' | 'high-pass';
  initialR_kOhm?: number;
  initialC_uF?: number;
  initialFreqHz?: number;
  promptHint?: string;
}

export interface EeDevicesEnergyConfig {
  type: 'ee-devices-energy';
  mode: 'diode-rectifier' | 'transistor-switch-amp' | 'opamp-feedback' | 'transformer-motor';
  initialVin?: number;
  promptHint?: string;
}

export interface EeMeasurementAdcConfig {
  type: 'ee-measurement-adc';
  mode: 'sensor-conditioning' | 'sampling-aliasing' | 'adc-quantization' | 'system-tradeoffs';
  initialBits?: number;
  initialSampleHz?: number;
  promptHint?: string;
}

export interface EeLakeReadoutCapstoneConfig {
  type: 'ee-lake-readout-capstone';
  initialTab?: 'workbench' | 'defense';
  promptHint?: string;
}

export type WidgetConfig =
  | CoordinateGraphConfig
  | AlgorithmTraceConfig
  | LogicGateConfig
  | CircuitSandboxConfig
  | PhysicsSimConfig
  | ChemistryLabConfig
  | BioSystemConfig
  | CosmicTimelineConfig
  | PaperFoldConfig
  | CaesarCipherConfig
  | VaultLockConfig
  | LedResistorConfig
  | MarsLanderConfig
  | IceLatticeConfig
  | CreatureEvoConfig
  | CosmicCalendarConfig
  | MathNumberLineConfig
  | MathFractionStripConfig
  | MathPlaceValueConfig
  | MathRatioTapeConfig
  | MathBalanceScaleConfig
  | MathLinearLabConfig
  | MathGeometryLabConfig
  | MathDataLabConfig
  | MathSpinnerLabConfig
  | MathFunctionExplorerConfig
  | MathTrigUnitCircleConfig
  | MathCalculusLabConfig
  | MathMatrixVectorLabConfig
  | CsRobotGridConfig
  | CsCodeStepperConfig
  | CsBinaryLogicConfig
  | CsDataStructureConfig
  | CsGraphTreeConfig
  | CsBigHistorySearchConfig
  | CsAlgorithmLabConfig
  | CsRequestTraceConfig
  | CsFieldStationConfig
  | CeSignalBenchConfig
  | CeBitsGateLabConfig
  | CeComputeProbeConfig
  | CeAdderOverflowConfig
  | CeMemoryClockConfig
  | CeCpuStepperConfig
  | CeFieldStationHwConfig
  | CeArchitectureLabConfig
  | PhysicsMotionGraphConfig
  | PhysicsCartReversalConfig
  | PhysicsForceLabConfig
  | PhysicsEnergyMomentumConfig
  | PhysicsThermalFluidConfig
  | PhysicsWaveOpticsConfig
  | PhysicsEmAtomsConfig
  | PhysicsBuoyancyCapstoneConfig
  | PhysicsGalileoLabConfig
  | PhysicsKeplerLabConfig
  | ChemMatterSeparationConfig
  | ChemAtomPeriodicConfig
  | ChemBondingMysteryConfig
  | ChemStoichBalanceConfig
  | ChemGasSolutionConfig
  | ChemKineticsPhRedoxConfig
  | ChemCrystalEquilibriumConfig
  | ChemLakeCalibrationConfig
  | EeMeterProbeConfig
  | EeDcCircuitConfig
  | EeDividerLoadConfig
  | EeRcRlTransientConfig
  | EeAcFilterConfig
  | EeDevicesEnergyConfig
  | EeMeasurementAdcConfig
  | EeLakeReadoutCapstoneConfig
  | BhStoneStepLabConfig
  | BhZoomTimelineConfig
  | BhEvidenceLabConfig
  | BhNoticeSpecimenConfig
  | BhObjectCapstoneConfig
  | BioWoodenSpoonLabConfig
  | BioSpecimenLabConfig
  | BioTrialExperimentConfig
  | BioEvolutionLabConfig
  | BioFieldNotebookCapstoneConfig
  | MathZenoNewtonLabConfig
  | MathLeibnizFtcLabConfig
  | MathEratosthenesLabConfig
  | PhysicsHistoricalLabConfig
  | BioHistoricalLabConfig;

export interface MathEratosthenesLabConfig {
  type: 'math-eratosthenes-lab';
  initialArcKm?: number;
  initialShadowDeg?: number;
  promptHint?: string;
}

export interface PhysicsHistoricalLabConfig {
  type: 'physics-historical-lab';
  mode: 'carnot-engine' | 'harrison-chronometer' | 'meitner-fission';
  initialThK?: number;
  initialTcK?: number;
  initialRollDeg?: number;
  initialLocalNoonGmtHours?: number;
  initialDeformation?: number;
  promptHint?: string;
}

export interface BioHistoricalLabConfig {
  type: 'bio-historical-lab';
  mode:
    | 'pasteur-swan-neck'
    | 'pott-soot-epidemiology'
    | 'humboldt-chimborazo'
    | 'snow-broad-street';
  initialDays?: number;
  initialExposureYears?: number;
  initialElevationM?: number;
  promptHint?: string;
}

export interface MathZenoNewtonLabConfig {
  type: 'math-zeno-newton-lab';
  mode:
    | 'zeno-room-halving'
    | 'zeno-achilles-race'
    | 'zeno-strobe-arrow'
    | 'zeno-curve-zoom'
    | 'newton-fluxion-ramp'
    | 'newton-apple-moon';
  initialSteps?: number;
  initialTimeSec?: number;
  initialDeltaT?: number;
  initialZoom?: 1 | 5 | 25 | 100;
  initialGravityPower?: 1 | 2 | 3;
  promptHint?: string;
}

export interface MathLeibnizFtcLabConfig {
  type: 'math-leibniz-ftc-lab';
  mode:
    | 'leibniz-triangle-sum'
    | 'leibniz-feud-gears'
    | 'archimedes-polygon-forge'
    | 'ftc-slope-area-machine';
  initialX?: number;
  initialDx?: number;
  initialLayers?: number;
  initialCurve?: 'galileo-ramp' | 'parabola' | 'wave';
  promptHint?: string;
}

export type EvidenceDataKind =
  | 'direct-measurement'
  | 'archival-record'
  | 'reconstruction'
  | 'scientific-reconstruction'
  | 'simulated-data'
  | 'simulated-model';

export interface BhHotspot {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  observation: string;
  historyHint: string;
}

export interface BhStoneStepLabConfig {
  type: 'bh-stone-step-lab';
  mode: 'inspect-and-propose' | 'request-and-reconstruct';
  promptHint?: string;
}

export type BhTimelineBandId =
  | 'cosmic'
  | 'planetary'
  | 'complex-life'
  | 'human-deep'
  | 'holocene-history'
  | 'human-lifetime';

export interface BhZoomTimelineConfig {
  type: 'bh-zoom-timeline';
  initialBand: BhTimelineBandId;
  challengeEventId?: string;
  highlightEventIds?: string[];
  promptHint?: string;
}

export interface BhEvidenceHypothesis {
  id: string;
  label: string;
  summary: string;
}

export interface BhEvidenceRecord {
  id: string;
  label: string;
  sourceType: EvidenceDataKind;
  summary: string;
  finding: string;
  discriminates: boolean;
  supportsHypothesisId?: string;
  refutesHypothesisId?: string;
  datingMethod?: string;
}

export type BhSpecimenVisualKind =
  | 'night-sky-photo'
  | 'redshift-spectrum'
  | 'cmb-blackbody'
  | 'stellar-spectrum'
  | 'zircon-isochron'
  | 'plate-stripes'
  | 'bif-photo'
  | 'kt-iridium'
  | 'migration-sea-level'
  | 'rachis-seeds'
  | 'sourdough-photo'
  | 'cuneiform-photo'
  | 'city-plans'
  | 'shipwreck-cargo'
  | 'keeling-ice-core'
  | 'climate-fingerprints';

export interface BhEvidenceLabConfig {
  type: 'bh-evidence-lab';
  specimenKind: BhSpecimenVisualKind;
  specimenLabel: string;
  dataKind: EvidenceDataKind;
  visualCaption: string;
  initialObservation: string;
  hypotheses: BhEvidenceHypothesis[];
  evidenceRecords: BhEvidenceRecord[];
  decisiveRecordId: string;
  hotspots?: BhHotspot[];
  promptHint?: string;
}

export interface BhNoticeClue {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  timescale: string;
  detail: string;
  evidenceToLookFor: string;
}

export interface BhNoticeSpecimenConfig {
  type: 'bh-notice-specimen';
  specimenKind:
    | 'night-sky-photo'
    | 'steel-spoon-gold-ring'
    | 'granite-vs-curbstone'
    | 'rusty-nail-and-leaf'
    | 'kitchen-knife-words'
    | 'sourdough-photo'
    | 'tomato-pepper-coin'
    | 'limestone-step-photo';
  objectTitle: string;
  dataKind: EvidenceDataKind;
  specimenCaption: string;
  atHomePrompt: string;
  clues: BhNoticeClue[];
  promptHint?: string;
}

export interface BhObjectCapstoneConfig {
  type: 'bh-object-capstone';
  defaultObjectId?: 'sourdough-bread' | 'limestone-step' | 'tap-water-mug' | 'smartphone-copper';
  promptHint?: string;
}

export type BioVisualKind =
  | 'wooden-spoon-photo'
  | 'tree-fence-photo'
  | 'bean-dark-photo'
  | 'bracket-fungus-photo'
  | 'plant-cell-micrograph'
  | 'robins-lawn-photo'
  | 'cell-comparison-svg'
  | 'membrane-osmosis-svg'
  | 'sa-volume-svg'
  | 'paramecium-svg'
  | 'endosymbiosis-svg'
  | 'enzyme-atp-svg'
  | 'leaf-stomata-svg'
  | 'xylem-phloem-svg'
  | 'gene-switch-svg'
  | 'punnett-variation-svg'
  | 'morphogen-tropism-svg'
  | 'feedback-loop-svg'
  | 'neuron-synapse-svg'
  | 'homologous-limbs-svg'
  | 'antibiotic-plate-svg'
  | 'trophic-cascade-svg';

export interface BioWoodenSpoonLabConfig {
  type: 'bio-wooden-spoon-lab';
  mode: 'zoom-and-mass' | 'isotope-trace' | 'decomposer-return';
  promptHint?: string;
}

export interface BioSpecimenHotspot {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  scaleNote: string;
  observation: string;
  biologicalRole: string;
}

export interface BioCompetingExplanation {
  id: string;
  label: string;
  summary: string;
  consistentWithInitialData: boolean;
}

export interface BioFollowUpObservation {
  id: string;
  label: string;
  whatItMeasures: string;
  observedOutcome: string;
  distinguishes: boolean;
  interpretation: string;
}

export interface BioSpecimenLabConfig {
  type: 'bio-specimen-lab';
  visualKind: BioVisualKind;
  specimenTitle: string;
  dataKind: EvidenceDataKind;
  scaleLabel: string;
  caption: string;
  hotspots: BioSpecimenHotspot[];
  /** Optional multi-explanation puzzle (including cases where >1 explanation fits initial data) */
  mysteryPrompt?: string;
  explanations?: BioCompetingExplanation[];
  followUpObservations?: BioFollowUpObservation[];
  /** Optional at-home observation guide (for Unit X.5 Daily-Life lessons) */
  dailyLifePrompt?: string;
  analogyLimit?: string;
  promptHint?: string;
}

export interface BioTrialTreatment {
  id: string;
  label: string;
  isControl?: boolean;
  setupSummary: string;
  /** Individual replicate readings showing authentic biological variation */
  replicates: number[];
  unit: string;
  modelPrediction: number;
  interpretation: string;
}

export interface BioTrialExperimentConfig {
  type: 'bio-trial-experiment';
  visualKind: BioVisualKind;
  experimentTitle: string;
  dataKind: EvidenceDataKind;
  dataSourceNote: string;
  question: string;
  predictionOptions: {
    id: string;
    label: string;
    isSupported: boolean;
    feedback: string;
  }[];
  metricLabel: string;
  unit: string;
  treatments: BioTrialTreatment[];
  revisionPrompt: string;
  analogyLimit?: string;
  promptHint?: string;
}

export interface BioEvolutionLabConfig {
  type: 'bio-evolution-lab';
  scenarioId: 'finch-beak' | 'moth-camouflage' | 'bacteria-antibiotic';
  title: string;
  traitName: string;
  traitUnit: string;
  initialHeritability: number;
  initialSelectionStrength: number;
  initialPopulationSize: number;
  fieldReferenceLabel: string;
  fieldReferenceSummary: string;
  promptHint?: string;
}

export interface BioFieldNotebookCapstoneConfig {
  type: 'bio-field-notebook-capstone';
  defaultOrganismId?: 'sugar-maple' | 'common-bean' | 'american-robin' | 'bracket-fungus';
  promptHint?: string;
}

export interface HowWeKnowSource {
  citation: string;
  institutionOrJournal: string;
  url: string;
}

export interface CompetingInterpretation {
  claim: string;
  supportLevel: 'Strong consensus' | 'Substantial evidence' | 'Active debate' | 'Minority / disputed';
  evidenceSummary: string;
}

export interface HowWeKnowPanel {
  dataKind: EvidenceDataKind;
  dataLabel: string;
  whatItEstablishes: string;
  datingMethod?: string;
  whatRemainsUncertain: string;
  analogyLimit?: string;
  competingInterpretations?: CompetingInterpretation[];
  sources: HowWeKnowSource[];
}

export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
  isCorrect: boolean;
  feedback: string; // Diagnostic feedback explaining the specific misconception or confirming insight
}

export interface QuizQuestion {
  prompt: string;
  options: QuizOption[];
  allowRetry: boolean;
}

export interface MathInputMisconception {
  /** Equivalent value or expression that indicates this specific mistake */
  match: string;
  feedback: string;
}

export interface MathInputQuestion {
  prompt: string;
  placeholder?: string;
  unitSuffix?: string;
  /** Primary canonical answer (used for display after solving & equivalence checking) */
  acceptedAnswers: string[];
  /** Whether algebraic equivalence (e.g. 2x+6 === 2(x+3)) should be tested */
  mode?: 'numeric' | 'algebraic' | 'ratio';
  tolerance?: number;
  /** Specific wrong-answer diagnostics */
  misconceptions?: MathInputMisconception[];
  /** Progressive hint the learner can reveal before or after trying */
  hint: string;
  /** Default encouraging observation when an unexpected wrong answer is entered */
  fallbackFeedback: string;
  /** Confirmation explanation shown when solved */
  successFeedback: string;
  /** Optional quick-tap symbol keys for mobile ease */
  keypad?: string[];
}

export interface WorkedExampleStep {
  expression: string;
  explanation: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: WorkedExampleStep[];
  takeaway: string;
}

export interface ProfessorNote {
  title: string;
  formula?: string;
  body: string;
  dimensionalOrEngineeringNote?: string;
}

export interface BigHistoryBadge {
  title: string;
  targetSubjectId: SubjectId;
  summary: string;
}

export interface LessonStep {
  id: string;
  phase: StepPhase;
  title: string;
  prompt: string;
  groundZero?: GroundZeroData;
  insightCallout?: string;
  bigHistoryBadge?: BigHistoryBadge;
  formulaReveal?: {
    equation: string;
    caption: string;
  };
  workedExample?: WorkedExample;
  widget?: WidgetConfig;
  quiz?: QuizQuestion;
  mathInput?: MathInputQuestion;
  professorNote?: ProfessorNote;
  howWeKnow?: HowWeKnowPanel;
}

export interface CrossConnection {
  targetSubjectId: SubjectId;
  targetConcept: string;
  bridgeTitle: string;
  explanation: string;
  targetLessonId?: string;
}

export interface Lesson {
  id: string;
  subjectId: SubjectId;
  unitId: string;
  track?: 'flagship' | 'explorer' | 'course';
  badgeLabel?: string;
  courseCode?: string; // e.g., "M2.6"
  centralQuestion?: string;
  interactionSummary?: string;
  observableOutcome?: string;
  prerequisiteIds?: string[]; // Lesson IDs inside the connected course graph
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Honors';
  learningObjectives: string[];
  prerequisites: string[];
  standardsTag: string;
  steps: LessonStep[];
  connections: CrossConnection[];
  howWeKnow?: HowWeKnowPanel;
}

export interface CurriculumUnit {
  id: string;
  number: number;
  title: string;
  summary: string;
  prerequisites: string[];
  learningObjectives: string[];
  flagshipLessonId?: string;
  explorerLessonId?: string;
  lessonCount: number;
  estimatedHours: number;
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  accentHex: string;
  accentDarkHex: string;
  tagline: string;
  description: string;
  flagshipLessonId: string;
  explorerLessonId: string;
  units: CurriculumUnit[];
}

export interface LessonProgressRecord {
  completed: boolean;
  completedAt?: string;
  highestStepIndex: number;
  currentStepIndex?: number;
  lastVisitedAt?: string;
  firstTryCorrect: number;
  totalQuestions: number;
}

export interface UserProgress {
  // Optional on legacy v1 objects. The initializer and parser always emit booleans.
  keyEarned?: boolean;
  keyPresentationPending?: boolean;
  southGateOpen?: boolean;
  version: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  lastLessonId?: string | null;
  lessons: Record<string, LessonProgressRecord>;
  xp: number;
}
