/**
 * Pure, deterministic simulation engines for Odyssey's 44-lesson Computer Engineering course
 * (Modules 1–4 + Model Lesson CE3.5: "Where did the 4 go?").
 *
 * Every engine is decoupled from React so it can be unit-tested cleanly via node:test.
 */

export type Bit = 0 | 1;

// ============================================================================
// 1. Electricity, Signals & Transistor Switch (Module 1)
// ============================================================================

export interface ClosedLoopReading {
  voltageV: number;
  resistanceOhm: number;
  switchClosed: boolean;
  switchGapVoltageV: number;
  loadVoltageV: number;
  currentMa: number;
  lampLit: boolean;
}

export function evaluateClosedLoopCircuit(
  voltageV: number,
  resistanceOhm: number,
  switchClosed: boolean
): ClosedLoopReading {
  const safeR = Math.max(1, resistanceOhm);
  const clampedV = Number(Math.max(0, voltageV).toFixed(2));
  if (!switchClosed) {
    return {
      voltageV: clampedV,
      resistanceOhm: safeR,
      switchClosed: false,
      switchGapVoltageV: clampedV,
      loadVoltageV: 0,
      currentMa: 0,
      lampLit: false,
    };
  }
  const currentMa = Number(((clampedV / safeR) * 1000).toFixed(2));
  return {
    voltageV: clampedV,
    resistanceOhm: safeR,
    switchClosed: true,
    switchGapVoltageV: 0,
    loadVoltageV: clampedV,
    currentMa,
    lampLit: currentMa >= 2,
  };
}

export interface OhmsMeterReading {
  voltageV: number;
  resistanceOhm: number;
  currentMa: number;
  powerMw: number;
}

export function evaluateOhmsCircuit(voltageV: number, resistanceOhm: number): OhmsMeterReading {
  const safeR = Math.max(1, resistanceOhm);
  const currentA = voltageV / safeR;
  const currentMa = Number((currentA * 1000).toFixed(2));
  const powerMw = Number((voltageV * currentA * 1000).toFixed(2));
  return { voltageV, resistanceOhm: safeR, currentMa, powerMw };
}

export interface DividerReading {
  vSupply: number;
  rTop: number;
  rBottom: number;
  vOut: number;
  currentMa: number;
}

export function evaluateVoltageDivider(
  vSupply: number,
  rTop: number,
  rBottom: number
): DividerReading {
  const safeTop = Math.max(1, rTop);
  const safeBottom = Math.max(1, rBottom);
  const totalR = safeTop + safeBottom;
  const vOut = Number(((vSupply * safeBottom) / totalR).toFixed(3));
  const currentMa = Number(((vSupply / totalR) * 1000).toFixed(2));
  return { vSupply, rTop: safeTop, rBottom: safeBottom, vOut, currentMa };
}

export type LogicVoltageState = 'LOW (0)' | 'FORBIDDEN (Indeterminate)' | 'HIGH (1)';

export interface DigitalThresholdResult {
  measuredVoltageV: number;
  state: LogicVoltageState;
  bit: Bit | null;
  marginNote: string;
}

/**
 * Standard 5V TTL/CMOS-style educational thresholds:
 * LOW <= 0.8V, HIGH >= 2.4V, between 0.8V and 2.4V is the forbidden noise zone.
 */
export function classifyDigitalVoltage(voltageV: number): DigitalThresholdResult {
  const clamped = Number(Math.max(0, Math.min(5, voltageV)).toFixed(2));
  if (clamped <= 0.8) {
    return {
      measuredVoltageV: clamped,
      state: 'LOW (0)',
      bit: 0,
      marginNote: `Safely below 0.8 V LOW ceiling (${(0.8 - clamped).toFixed(2)} V noise margin).`,
    };
  }
  if (clamped >= 2.4) {
    return {
      measuredVoltageV: clamped,
      state: 'HIGH (1)',
      bit: 1,
      marginNote: `Safely above 2.4 V HIGH floor (${(clamped - 2.4).toFixed(2)} V noise margin).`,
    };
  }
  return {
    measuredVoltageV: clamped,
    state: 'FORBIDDEN (Indeterminate)',
    bit: null,
    marginNote:
      'Inside 0.8 V–2.4 V indeterminate band! Real logic gates cannot guarantee a 0 or 1 here.',
  };
}

export interface MosfetSwitchResult {
  topology: 'single-nmos' | 'inverter' | 'nand-series' | 'nor-parallel';
  gateAV: number;
  gateBV: number;
  switchAClosed: boolean;
  switchBClosed: boolean;
  pullDownConducting: boolean;
  vOutV: number;
  outputBit: Bit;
  currentMa: number;
  diagnosticNote: string;
}

export function evaluateMosfetCircuit(
  topology: 'single-nmos' | 'inverter' | 'nand-series' | 'nor-parallel',
  gateAV: number,
  gateBV = 0,
  vSupply = 5,
  rPullUp = 1000,
  vThreshold = 2.0,
  cmosPullUp = false
): MosfetSwitchResult {
  const switchAClosed = gateAV >= vThreshold;
  const switchBClosed = gateBV >= vThreshold;

  let pullDownConducting = false;
  if (topology === 'single-nmos' || topology === 'inverter') {
    pullDownConducting = switchAClosed;
  } else if (topology === 'nand-series') {
    pullDownConducting = switchAClosed && switchBClosed;
  } else if (topology === 'nor-parallel') {
    pullDownConducting = switchAClosed || switchBClosed;
  }

  const vOutV = pullDownConducting ? (cmosPullUp ? 0.0 : 0.1) : vSupply;
  const outputBit: Bit = pullDownConducting ? 0 : 1;
  const currentMa = cmosPullUp
    ? 0
    : pullDownConducting
      ? Number((((vSupply - 0.1) / rPullUp) * 1000).toFixed(2))
      : 0;

  let diagnosticNote = '';
  if (cmosPullUp) {
    diagnosticNote = pullDownConducting
      ? `PMOS pull-up is OPEN while NMOS pull-down is CLOSED → output sits cleanly at 0.0 V (Bit 0) with 0.00 mA steady DC waste!`
      : `PMOS pull-up is CLOSED to ${vSupply.toFixed(1)} V while NMOS pull-down is OPEN → output holds ${vSupply.toFixed(1)} V (Bit 1) with 0.00 mA steady DC waste!`;
  } else if (topology === 'single-nmos' || topology === 'inverter') {
    diagnosticNote = switchAClosed
      ? `Gate A (${gateAV.toFixed(1)} V ≥ ${vThreshold} V) closes the NMOS channel → output pulled to GND (0.1 V, logic 0).`
      : `Gate A (${gateAV.toFixed(1)} V < ${vThreshold} V) keeps NMOS open → pull-up resistor holds output at ${vSupply} V (logic 1).`;
  } else if (topology === 'nand-series') {
    diagnosticNote = pullDownConducting
      ? 'Both series NMOS transistors are closed → continuous path to GND pulls output LOW (0).'
      : 'At least one series NMOS switch is open → no path to GND, so pull-up holds output HIGH (1).';
  } else {
    diagnosticNote = pullDownConducting
      ? 'At least one parallel NMOS transistor is closed → output drains to GND (0).'
      : 'Both parallel NMOS switches are open → pull-up holds output HIGH (1).';
  }

  return {
    topology,
    gateAV,
    gateBV,
    switchAClosed,
    switchBClosed,
    pullDownConducting,
    vOutV,
    outputBit,
    currentMa,
    diagnosticNote,
  };
}

// ============================================================================
// 2. Bits, Representations & Mystery Gate Detective (Module 2)
// ============================================================================

export interface BitRepresentation {
  bitWidth: 4 | 8;
  bits: Bit[];
  binaryString: string;
  hexString: string;
  unsignedValue: number;
  signedTwosComp: number;
  unsignedMax: number;
}

export function analyzeBitPattern(bits: Bit[]): BitRepresentation {
  const bitWidth: 4 | 8 = bits.length <= 4 ? 4 : 8;
  const normalized: Bit[] = Array.from({ length: bitWidth }, (_, i) => bits[i] ?? 0);
  const unsignedValue = normalized.reduce<number>((acc, b) => acc * 2 + b, 0);
  const unsignedMax = Math.pow(2, bitWidth) - 1;
  const signBit = normalized[0];
  const signedTwosComp =
    signBit === 1 ? unsignedValue - Math.pow(2, bitWidth) : unsignedValue;
  const binaryString = normalized.join('');
  const hexDigits = bitWidth === 4 ? 1 : 2;
  const hexString = `0x${unsignedValue.toString(16).toUpperCase().padStart(hexDigits, '0')}`;

  return {
    bitWidth,
    bits: normalized,
    binaryString,
    hexString,
    unsignedValue,
    signedTwosComp,
    unsignedMax,
  };
}

export function intToBitArray(value: number, width: number): Bit[] {
  const mask = (1 << width) - 1;
  const v = ((Math.floor(value) % (mask + 1)) + (mask + 1)) % (mask + 1);
  const out: Bit[] = [];
  for (let i = width - 1; i >= 0; i--) {
    out.push(((v >> i) & 1) as Bit);
  }
  return out;
}

export type GateKind = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR';
export const ALL_MYSTERY_GATES: GateKind[] = ['AND', 'OR', 'XOR', 'NAND', 'NOR'];

export function evaluateGate(gate: GateKind, a: Bit, b: Bit): Bit {
  switch (gate) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0;
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0;
    case 'XOR':
      return a !== b ? 1 : 0;
    case 'NAND':
      return a === 1 && b === 1 ? 0 : 1;
    case 'NOR':
      return a === 0 && b === 0 ? 1 : 0;
  }
}

export interface GateProbeObservation {
  a: Bit;
  b: Bit;
  output: Bit;
}

/**
 * Given observed (A, B) -> Y probes on a black-box gate, returns which gate types remain
 * consistent and suggests a distinguishing input pair if more than one gate still matches.
 */
export function filterConsistentGates(observations: GateProbeObservation[]): {
  remaining: GateKind[];
  nextDistinguishingInput: { a: Bit; b: Bit; reason: string } | null;
} {
  const remaining = ALL_MYSTERY_GATES.filter((g) =>
    observations.every((obs) => evaluateGate(g, obs.a, obs.b) === obs.output)
  );

  if (remaining.length <= 1) {
    return { remaining, nextDistinguishingInput: null };
  }

  const allInputs: [Bit, Bit][] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];

  for (const [a, b] of allInputs) {
    const outputs = new Set(remaining.map((g) => evaluateGate(g, a, b)));
    if (outputs.size > 1) {
      return {
        remaining,
        nextDistinguishingInput: {
          a,
          b,
          reason: `Try probing A=${a}, B=${b}: ${remaining
            .map((g) => `${g} gives ${evaluateGate(g, a, b)}`)
            .join(', ')}.`,
        },
      };
    }
  }

  return { remaining, nextDistinguishingInput: null };
}

// ============================================================================
// 3. Circuits That Compute + Model Lesson CE3.5 ("Where did the 4 go?")
// ============================================================================

export interface Mux2To1Trace {
  d0: Bit;
  d1: Bit;
  sel: Bit;
  notSel: Bit;
  topAnd: Bit;
  bottomAnd: Bit;
  out: Bit;
}

export function evaluateMux2To1(d0: Bit, d1: Bit, sel: Bit): Mux2To1Trace {
  const notSel: Bit = sel === 0 ? 1 : 0;
  const topAnd: Bit = d0 === 1 && notSel === 1 ? 1 : 0;
  const bottomAnd: Bit = d1 === 1 && sel === 1 ? 1 : 0;
  const out: Bit = topAnd === 1 || bottomAnd === 1 ? 1 : 0;
  return { d0, d1, sel, notSel, topAnd, bottomAnd, out };
}

export function evaluateDecoder2To4(a1: Bit, a0: Bit): [Bit, Bit, Bit, Bit] {
  const idx = a1 * 2 + a0;
  return [
    idx === 0 ? 1 : 0,
    idx === 1 ? 1 : 0,
    idx === 2 ? 1 : 0,
    idx === 3 ? 1 : 0,
  ];
}

export interface FullAdderTrace {
  a: Bit;
  b: Bit;
  cin: Bit;
  xorAB: Bit;
  andAB: Bit;
  andCinXor: Bit;
  sum: Bit;
  cout: Bit;
}

export function evaluateFullAdder(a: Bit, b: Bit, cin: Bit): FullAdderTrace {
  const xorAB: Bit = a !== b ? 1 : 0;
  const andAB: Bit = a === 1 && b === 1 ? 1 : 0;
  const sum: Bit = xorAB !== cin ? 1 : 0;
  const andCinXor: Bit = xorAB === 1 && cin === 1 ? 1 : 0;
  const cout: Bit = andAB === 1 || andCinXor === 1 ? 1 : 0;
  return { a, b, cin, xorAB, andAB, andCinXor, sum, cout };
}

export interface TwoBitAdderTrace {
  a: number; // 0..3
  b: number; // 0..3
  aBits: [Bit, Bit]; // [A1, A0]
  bBits: [Bit, Bit]; // [B1, B0]
  bit0: FullAdderTrace;
  bit1: FullAdderTrace;
  sum2Bits: string; // e.g. "00"
  full3Bits: string; // e.g. "100"
  visibleSumDecimal: number; // 0..3
  trueDecimalSum: number; // 0..6
  overflowed2Bits: boolean;
}

/**
 * Model Lesson CE3.5 ("Where did the 4 go?") core engine:
 * Evaluates a 2-bit unsigned ripple-carry adder (Bit 0 -> C1 -> Bit 1 -> Cout).
 * For 11 (3) + 01 (1): sum2Bits = "00", cout = 1, full3Bits = "100", trueDecimalSum = 4!
 */
export function evaluateTwoBitAdder(a: number, b: number): TwoBitAdderTrace {
  const safeA = Math.max(0, Math.min(3, Math.floor(a)));
  const safeB = Math.max(0, Math.min(3, Math.floor(b)));
  const a1 = ((safeA >> 1) & 1) as Bit;
  const a0 = (safeA & 1) as Bit;
  const b1 = ((safeB >> 1) & 1) as Bit;
  const b0 = (safeB & 1) as Bit;

  const bit0 = evaluateFullAdder(a0, b0, 0);
  const bit1 = evaluateFullAdder(a1, b1, bit0.cout);

  const sum2Bits = `${bit1.sum}${bit0.sum}`;
  const full3Bits = `${bit1.cout}${bit1.sum}${bit0.sum}`;
  const visibleSumDecimal = bit1.sum * 2 + bit0.sum;
  const trueDecimalSum = bit1.cout * 4 + visibleSumDecimal;

  return {
    a: safeA,
    b: safeB,
    aBits: [a1, a0],
    bBits: [b1, b0],
    bit0,
    bit1,
    sum2Bits,
    full3Bits,
    visibleSumDecimal,
    trueDecimalSum,
    overflowed2Bits: bit1.cout === 1,
  };
}

export interface CounterStepResult {
  bitWidth: number;
  previousValue: number;
  nextValue: number;
  bits: Bit[];
  binaryString: string;
  maxRepresentable: number;
  rolledOver: boolean;
  canReachTarget: boolean;
}

export function stepBinaryCounter(
  currentValue: number,
  bitWidth: number,
  targetMax = 20
): CounterStepResult {
  const safeWidth = Math.max(2, Math.min(8, Math.floor(bitWidth)));
  const modulus = Math.pow(2, safeWidth);
  const maxRepresentable = modulus - 1;
  const prev = ((Math.floor(currentValue) % modulus) + modulus) % modulus;
  const rawNext = prev + 1;
  const rolledOver = rawNext >= modulus;
  const nextValue = rawNext % modulus;
  const bits = intToBitArray(nextValue, safeWidth);

  return {
    bitWidth: safeWidth,
    previousValue: prev,
    nextValue,
    bits,
    binaryString: bits.join(''),
    maxRepresentable,
    rolledOver,
    canReachTarget: maxRepresentable >= targetMax,
  };
}

export type AluOp = 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'SLT';

export interface Alu4BitResult {
  op: AluOp;
  a: number; // 0..15
  b: number; // 0..15
  aBits: string;
  bBits: string;
  result: number; // 0..15
  resultBits: string;
  signedA: number;
  signedB: number;
  signedResult: number;
  carryOut: Bit;
  zeroFlag: Bit;
  negativeFlag: Bit;
  signedOverflow: Bit;
  wireSummary: string;
}

export function evaluateAlu4Bit(a: number, b: number, op: AluOp): Alu4BitResult {
  const ua = ((Math.floor(a) % 16) + 16) % 16;
  const ub = ((Math.floor(b) % 16) + 16) % 16;
  const signedA = ua >= 8 ? ua - 16 : ua;
  const signedB = ub >= 8 ? ub - 16 : ub;

  let result = 0;
  let carryOut: Bit = 0;
  let signedOverflow: Bit = 0;
  let wireSummary = '';

  if (op === 'ADD') {
    const raw = ua + ub;
    result = raw & 0xf;
    carryOut = raw > 15 ? 1 : 0;
    const rawSigned = signedA + signedB;
    signedOverflow = rawSigned < -8 || rawSigned > 7 ? 1 : 0;
    wireSummary = `Ripple-carry adder computed ${ua} + ${ub} = ${raw} (low 4 bits = ${result}, Cout = ${carryOut}).`;
  } else if (op === 'SUB') {
    // Two's complement: A + (~B) + 1
    const invB = (~ub) & 0xf;
    const raw = ua + invB + 1;
    result = raw & 0xf;
    carryOut = raw > 15 ? 1 : 0;
    const rawSigned = signedA - signedB;
    signedOverflow = rawSigned < -8 || rawSigned > 7 ? 1 : 0;
    wireSummary = `Inverted B to ~B=${intToBitArray(invB, 4).join('')} and injected Cin=1: ${ua} − ${ub} → 4-bit result ${intToBitArray(result, 4).join('')}.`;
  } else if (op === 'AND') {
    result = ua & ub;
    wireSummary = `Bitwise AND gate bank kept only bit positions that are 1 in both A and B.`;
  } else if (op === 'OR') {
    result = ua | ub;
    wireSummary = `Bitwise OR gate bank set bit positions where either A or B is 1.`;
  } else if (op === 'XOR') {
    result = ua ^ ub;
    wireSummary = `Bitwise XOR gate bank set bit positions where A and B differ.`;
  } else {
    result = signedA < signedB ? 1 : 0;
    wireSummary = `Compared signed ${signedA} < ${signedB} → output ${result}.`;
  }

  const signedResult = result >= 8 ? result - 16 : result;
  const zeroFlag: Bit = result === 0 ? 1 : 0;
  const negativeFlag: Bit = (result & 0x8) !== 0 ? 1 : 0;

  return {
    op,
    a: ua,
    b: ub,
    aBits: intToBitArray(ua, 4).join(''),
    bBits: intToBitArray(ub, 4).join(''),
    result,
    resultBits: intToBitArray(result, 4).join(''),
    signedA,
    signedB,
    signedResult,
    carryOut,
    zeroFlag,
    negativeFlag,
    signedOverflow,
    wireSummary,
  };
}

// ============================================================================
// 4. Circuits That Remember: D Flip-Flop, Register & 8x8 RAM (Module 4)
// ============================================================================

export interface DFlipFlopState {
  dInput: Bit;
  storedQ: Bit;
  clockCycle: number;
  history: { cycle: number; d: Bit; q: Bit; event: string }[];
}

export function createDFlipFlopState(initialD: Bit = 1, initialQ: Bit = 0): DFlipFlopState {
  return {
    dInput: initialD,
    storedQ: initialQ,
    clockCycle: 0,
    history: [{ cycle: 0, d: initialD, q: initialQ, event: 'Initial state (between clock edges)' }],
  };
}

export function setDFlipFlopInput(state: DFlipFlopState, nextD: Bit): DFlipFlopState {
  return {
    ...state,
    dInput: nextD,
    history: [
      ...state.history.slice(-7),
      {
        cycle: state.clockCycle,
        d: nextD,
        q: state.storedQ,
        event: `Changed D to ${nextD} between edges → Q stayed ${state.storedQ}`,
      },
    ],
  };
}

export function pulseDFlipFlopClock(state: DFlipFlopState): DFlipFlopState {
  const nextCycle = state.clockCycle + 1;
  const nextQ = state.dInput;
  return {
    dInput: state.dInput,
    storedQ: nextQ,
    clockCycle: nextCycle,
    history: [
      ...state.history.slice(-7),
      {
        cycle: nextCycle,
        d: state.dInput,
        q: nextQ,
        event: `Rising clock edge ↑ latched D=${state.dInput} into Q=${nextQ}`,
      },
    ],
  };
}

export interface Register4BitState {
  dataIn: number; // 0..15
  loadEnable: boolean;
  storedValue: number; // 0..15
  clockCycle: number;
  lastEvent: string;
}

export function pulseRegister4Bit(state: Register4BitState): Register4BitState {
  const nextCycle = state.clockCycle + 1;
  if (state.loadEnable) {
    return {
      ...state,
      storedValue: state.dataIn & 0xf,
      clockCycle: nextCycle,
      lastEvent: `Clock ↑ with Load=1 latched ${intToBitArray(state.dataIn & 0xf, 4).join('')} (${state.dataIn & 0xf}).`,
    };
  }
  return {
    ...state,
    clockCycle: nextCycle,
    lastEvent: `Clock ↑ with Load=0 ignored Data-In; register held ${intToBitArray(state.storedValue, 4).join('')} (${state.storedValue}).`,
  };
}

export interface Ram8x8State {
  cells: number[]; // 8 addresses, each 0..255
  address: number; // 0..7
  dataIn: number; // 0..255
  writeEnable: boolean;
  clockCycle: number;
  lastEvent: string;
}

export function createRam8x8State(): Ram8x8State {
  return {
    cells: [18, 20, 22, 0, 0, 0, 0, 0],
    address: 3,
    dataIn: 42,
    writeEnable: true,
    clockCycle: 0,
    lastEvent: 'Select an address (0..7), toggle Write Enable, and pulse the clock.',
  };
}

export function pulseRamClock(state: Ram8x8State): Ram8x8State {
  const addr = Math.max(0, Math.min(7, state.address));
  const nextCycle = state.clockCycle + 1;
  if (!state.writeEnable) {
    return {
      ...state,
      clockCycle: nextCycle,
      lastEvent: `Read Mode (WE=0): Addr[${addr}] outputs ${state.cells[addr]} (0x${state.cells[addr].toString(16).toUpperCase().padStart(2, '0')}).`,
    };
  }
  const nextCells = [...state.cells];
  const val = ((Math.floor(state.dataIn) % 256) + 256) % 256;
  nextCells[addr] = val;
  return {
    ...state,
    cells: nextCells,
    clockCycle: nextCycle,
    lastEvent: `Write Mode (WE=1) on Clock ↑: Stored ${val} (0x${val.toString(16).toUpperCase().padStart(2, '0')}) into RAM[${addr}].`,
  };
}

// ============================================================================
// 5. University Computer Engineering: K-Maps, Timing, 5-Stage Pipeline, Cache & Amdahl
// ============================================================================

export interface KMapCell {
  a: Bit;
  bcGray: '00' | '01' | '11' | '10';
  minterm: number;
  value: Bit;
}

export interface KMap3VarResult {
  grid: KMapCell[][]; // 2 rows (A=0, A=1) x 4 cols (BC = 00, 01, 11, 10)
  activeMinterms: number[];
  canonicalSopLiterals: number;
  minimizedExpression: string;
  minimizedTerms: string[];
  minimizedLiterals: number;
  savedLiterals: number;
}

const GRAY_COLS: { bc: '00' | '01' | '11' | '10'; b: Bit; c: Bit; lowBits: number }[] = [
  { bc: '00', b: 0, c: 0, lowBits: 0 },
  { bc: '01', b: 0, c: 1, lowBits: 1 },
  { bc: '11', b: 1, c: 1, lowBits: 3 },
  { bc: '10', b: 1, c: 0, lowBits: 2 },
];

interface PrimeCandidate {
  label: string;
  literals: number;
  mask: number[]; // sorted minterms covered
}

const KMAP_CANDIDATES_3VAR: PrimeCandidate[] = [
  { label: '1', literals: 0, mask: [0, 1, 2, 3, 4, 5, 6, 7] },
  // 4-cell quads (1 literal)
  { label: "A'", literals: 1, mask: [0, 1, 2, 3] },
  { label: 'A', literals: 1, mask: [4, 5, 6, 7] },
  { label: "B'", literals: 1, mask: [0, 1, 4, 5] },
  { label: 'B', literals: 1, mask: [2, 3, 6, 7] },
  { label: "C'", literals: 1, mask: [0, 2, 4, 6] },
  { label: 'C', literals: 1, mask: [1, 3, 5, 7] },
  // 2-cell pairs (2 literals)
  { label: "A'·B'", literals: 2, mask: [0, 1] },
  { label: "A'·C", literals: 2, mask: [1, 3] },
  { label: "A'·B", literals: 2, mask: [2, 3] },
  { label: "A'·C'", literals: 2, mask: [0, 2] },
  { label: "A·B'", literals: 2, mask: [4, 5] },
  { label: 'A·C', literals: 2, mask: [5, 7] },
  { label: 'A·B', literals: 2, mask: [6, 7] },
  { label: "A·C'", literals: 2, mask: [4, 6] },
  { label: "B'·C'", literals: 2, mask: [0, 4] },
  { label: "B'·C", literals: 2, mask: [1, 5] },
  { label: 'B·C', literals: 2, mask: [3, 7] },
  { label: "B·C'", literals: 2, mask: [2, 6] },
  // 1-cell singletons (3 literals)
  { label: "A'·B'·C'", literals: 3, mask: [0] },
  { label: "A'·B'·C", literals: 3, mask: [1] },
  { label: "A'·B·C'", literals: 3, mask: [2] },
  { label: "A'·B·C", literals: 3, mask: [3] },
  { label: "A·B'·C'", literals: 3, mask: [4] },
  { label: "A·B'·C", literals: 3, mask: [5] },
  { label: "A·B·C'", literals: 3, mask: [6] },
  { label: 'A·B·C', literals: 3, mask: [7] },
];

export function evaluateKarnaughMap3Var(minterms: number[]): KMap3VarResult {
  const set = new Set(
    minterms.map((m) => Math.floor(m)).filter((m) => m >= 0 && m <= 7)
  );
  const activeMinterms = Array.from(set).sort((x, y) => x - y);

  const grid: KMapCell[][] = ([0, 1] as Bit[]).map((a) =>
    GRAY_COLS.map((col) => {
      const m = a * 4 + col.lowBits;
      return {
        a,
        bcGray: col.bc,
        minterm: m,
        value: set.has(m) ? 1 : 0,
      };
    })
  );

  if (activeMinterms.length === 0) {
    return {
      grid,
      activeMinterms: [],
      canonicalSopLiterals: 0,
      minimizedExpression: '0',
      minimizedTerms: ['0'],
      minimizedLiterals: 0,
      savedLiterals: 0,
    };
  }

  if (activeMinterms.length === 8) {
    return {
      grid,
      activeMinterms,
      canonicalSopLiterals: 24,
      minimizedExpression: '1',
      minimizedTerms: ['1'],
      minimizedLiterals: 0,
      savedLiterals: 24,
    };
  }

  const validImplicants = KMAP_CANDIDATES_3VAR.filter((cand) =>
    cand.mask.every((m) => set.has(m))
  );

  // Exact minimal literal cover search over valid implicants (bounded <= 27 candidates)
  let bestTerms: PrimeCandidate[] = validImplicants;
  let bestScore = Infinity;

  const targetMask = activeMinterms.reduce((acc, m) => acc | (1 << m), 0);
  const candBits = validImplicants.map((c) => ({
    cand: c,
    bits: c.mask.reduce((acc, m) => acc | (1 << m), 0),
  }));

  function search(idx: number, covered: number, chosen: PrimeCandidate[], litSum: number) {
    const score = litSum * 10 + chosen.length;
    if (score >= bestScore) return;
    if (covered === targetMask) {
      bestScore = score;
      bestTerms = [...chosen];
      return;
    }
    if (idx >= candBits.length) return;
    const item = candBits[idx];
    if ((covered | item.bits) !== covered) {
      chosen.push(item.cand);
      search(idx + 1, covered | item.bits, chosen, litSum + item.cand.literals);
      chosen.pop();
    }
    search(idx + 1, covered, chosen, litSum);
  }

  search(0, 0, [], 0);

  const minimizedTerms = bestTerms.map((t) => t.label);
  const minimizedLiterals = bestTerms.reduce((s, t) => s + t.literals, 0);
  const canonicalSopLiterals = activeMinterms.length * 3;

  return {
    grid,
    activeMinterms,
    canonicalSopLiterals,
    minimizedExpression: minimizedTerms.join(' + '),
    minimizedTerms,
    minimizedLiterals,
    savedLiterals: Math.max(0, canonicalSopLiterals - minimizedLiterals),
  };
}

export interface TimingPathParams {
  tClkQPs: number;
  tCombMaxPs: number;
  tCombMinPs: number;
  tSetupPs: number;
  tHoldPs: number;
}

export interface TimingPathResult {
  minClockPeriodPs: number;
  maxFreqGhz: number;
  holdSlackPs: number;
  holdViolated: boolean;
  summary: string;
}

export function evaluateCriticalPathTiming(p: TimingPathParams): TimingPathResult {
  const minClockPeriodPs = p.tClkQPs + p.tCombMaxPs + p.tSetupPs;
  const maxFreqGhz = Number((1000 / Math.max(1, minClockPeriodPs)).toFixed(2));
  const holdSlackPs = p.tClkQPs + p.tCombMinPs - p.tHoldPs;
  const holdViolated = holdSlackPs < 0;
  const summary = holdViolated
    ? `Hold-time violation! Fast path (${p.tClkQPs + p.tCombMinPs} ps) arrives before t_hold (${p.tHoldPs} ps) regardless of clock speed.`
    : `Safe timing: T_clk ≥ ${minClockPeriodPs} ps → f_max = ${maxFreqGhz} GHz (hold slack +${holdSlackPs} ps).`;

  return {
    minClockPeriodPs,
    maxFreqGhz,
    holdSlackPs,
    holdViolated,
    summary,
  };
}

export type PipelineProgramId = 'alu-hazard' | 'load-use' | 'branch-loop';

export interface PipelineInstructionRow {
  instrLabel: string;
  note: string;
  stagesByCycle: (string | null)[]; // e.g., ['IF', 'ID', 'STALL', 'EX', 'MEM', 'WB']
}

export interface PipelineSimulationResult {
  programId: PipelineProgramId;
  forwardingEnabled: boolean;
  instructionsCompleted: number;
  totalCycles: number;
  stallCycles: number;
  flushCycles: number;
  effectiveCpi: number;
  singleCycleEquivalentCycles: number; // Equivalent time normalized to stage period
  rows: PipelineInstructionRow[];
  diagnosticNote: string;
}

export function simulate5StagePipeline(
  programId: PipelineProgramId,
  forwardingEnabled: boolean
): PipelineSimulationResult {
  if (programId === 'alu-hazard') {
    if (forwardingEnabled) {
      const rows: PipelineInstructionRow[] = [
        {
          instrLabel: '1. ADD R1, R2, R3',
          note: 'Computes new R1 at end of EX (cycle 3).',
          stagesByCycle: ['IF', 'ID', 'EX', 'MEM', 'WB', null, null],
        },
        {
          instrLabel: '2. SUB R4, R1, R5',
          note: 'FWD (EX→EX) bypasses R1 straight into cycle-4 EX — 0 stalls!',
          stagesByCycle: [null, 'IF', 'ID', 'EX*', 'MEM', 'WB', null],
        },
        {
          instrLabel: '3. OR  R6, R1, R7',
          note: 'FWD (MEM→EX) forwards R1 into cycle-5 EX — 0 stalls!',
          stagesByCycle: [null, null, 'IF', 'ID', 'EX*', 'MEM', 'WB'],
        },
      ];
      return {
        programId,
        forwardingEnabled: true,
        instructionsCompleted: 3,
        totalCycles: 7,
        stallCycles: 0,
        flushCycles: 0,
        effectiveCpi: Number((7 / 3).toFixed(2)),
        singleCycleEquivalentCycles: 15,
        rows,
        diagnosticNote:
          'Hardware EX→EX and MEM→EX forwarding muxes eliminated both RAW data stalls (7 cycles instead of 9)!',
      };
    }

    const rows: PipelineInstructionRow[] = [
      {
        instrLabel: '1. ADD R1, R2, R3',
        note: 'Writes R1 back to Register File in WB (cycle 5).',
        stagesByCycle: ['IF', 'ID', 'EX', 'MEM', 'WB', null, null, null, null],
      },
      {
        instrLabel: '2. SUB R4, R1, R5',
        note: 'RAW hazard on R1! Must insert 2 STALL bubbles waiting for WB.',
        stagesByCycle: [null, 'IF', 'ID', 'STALL', 'STALL', 'EX', 'MEM', 'WB', null],
      },
      {
        instrLabel: '3. OR  R6, R1, R7',
        note: 'Delayed behind stalled SUB in IF stage.',
        stagesByCycle: [null, null, 'IF', 'WAIT', 'WAIT', 'ID', 'EX', 'MEM', 'WB'],
      },
    ];
    return {
      programId,
      forwardingEnabled: false,
      instructionsCompleted: 3,
      totalCycles: 9,
      stallCycles: 2,
      flushCycles: 0,
      effectiveCpi: 3.0,
      singleCycleEquivalentCycles: 15,
      rows,
      diagnosticNote:
        'Without forwarding, SUB must stall 2 cycles until ADD writes R1 in WB (9 total cycles). Enable Forwarding to bypass!',
    };
  }

  if (programId === 'load-use') {
    if (forwardingEnabled) {
      const rows: PipelineInstructionRow[] = [
        {
          instrLabel: '1. LW  R1, 0(R2)',
          note: 'Data from cache only arrives at end of MEM (cycle 4)!',
          stagesByCycle: ['IF', 'ID', 'EX', 'MEM', 'WB', null, null, null],
        },
        {
          instrLabel: '2. ADD R3, R1, R4',
          note: 'Even with MEM→EX forwarding, 1 mandatory load-use STALL is unavoidable!',
          stagesByCycle: [null, 'IF', 'ID', 'STALL', 'EX*', 'MEM', 'WB', null],
        },
        {
          instrLabel: '3. SUB R5, R6, R7',
          note: 'Independent instruction: a smart compiler could reorder this into slot 2!',
          stagesByCycle: [null, null, 'IF', 'WAIT', 'ID', 'EX', 'MEM', 'WB'],
        },
      ];
      return {
        programId,
        forwardingEnabled: true,
        instructionsCompleted: 3,
        totalCycles: 8,
        stallCycles: 1,
        flushCycles: 0,
        effectiveCpi: Number((8 / 3).toFixed(2)),
        singleCycleEquivalentCycles: 15,
        rows,
        diagnosticNote:
          'Load-Use Hazard: RAM data does not exist at end of EX, so hardware needs 1 bubble + MEM→EX forwarding (unless compiler schedules SUB between LW and ADD!).',
      };
    }

    const rows: PipelineInstructionRow[] = [
      {
        instrLabel: '1. LW  R1, 0(R2)',
        note: 'Writes loaded R1 in WB (cycle 5).',
        stagesByCycle: ['IF', 'ID', 'EX', 'MEM', 'WB', null, null, null, null],
      },
      {
        instrLabel: '2. ADD R3, R1, R4',
        note: 'Without forwarding, waits 2 stall cycles for WB.',
        stagesByCycle: [null, 'IF', 'ID', 'STALL', 'STALL', 'EX', 'MEM', 'WB', null],
      },
      {
        instrLabel: '3. SUB R5, R6, R7',
        note: 'Held behind stalled ADD.',
        stagesByCycle: [null, null, 'IF', 'WAIT', 'WAIT', 'ID', 'EX', 'MEM', 'WB'],
      },
    ];
    return {
      programId,
      forwardingEnabled: false,
      instructionsCompleted: 3,
      totalCycles: 9,
      stallCycles: 2,
      flushCycles: 0,
      effectiveCpi: 3.0,
      singleCycleEquivalentCycles: 15,
      rows,
      diagnosticNote:
        'Without MEM→EX forwarding, LW → ADD suffers 2 stall cycles instead of 1.',
    };
  }

  // 'branch-loop': forwardingEnabled acts as Dynamic Branch Predictor ON vs Naive Predict-Not-Taken Flush
  if (forwardingEnabled) {
    const rows: PipelineInstructionRow[] = [
      {
        instrLabel: '1. SUBI R1, R1, 1',
        note: 'Decrements loop counter.',
        stagesByCycle: ['IF', 'ID', 'EX', 'MEM', 'WB', null, null],
      },
      {
        instrLabel: '2. BNE  R1, 0, LOOP',
        note: '2-bit predictor guesses TAKEN → fetches target immediately!',
        stagesByCycle: [null, 'IF', 'ID', 'EX', 'MEM', 'WB', null],
      },
      {
        instrLabel: '3. LOOP: ADD R0, R0, R1',
        note: 'Predicted target fetched on cycle 3 with 0 flush penalty!',
        stagesByCycle: [null, null, 'IF*', 'ID', 'EX', 'MEM', 'WB'],
      },
    ];
    return {
      programId,
      forwardingEnabled: true,
      instructionsCompleted: 3,
      totalCycles: 7,
      stallCycles: 0,
      flushCycles: 0,
      effectiveCpi: Number((7 / 3).toFixed(2)),
      singleCycleEquivalentCycles: 15,
      rows,
      diagnosticNote:
        '2-bit Branch Predictor guessed TAKEN correctly: target instruction entered IF on cycle 3 with zero flushed cycles!',
    };
  }

  const rows: PipelineInstructionRow[] = [
    {
      instrLabel: '1. SUBI R1, R1, 1',
      note: 'Decrements loop counter.',
      stagesByCycle: ['IF', 'ID', 'EX', 'MEM', 'WB', null, null, null, null],
    },
    {
      instrLabel: '2. BNE  R1, 0, LOOP',
      note: 'Branch outcome resolved at end of EX (cycle 4)!',
      stagesByCycle: [null, 'IF', 'ID', 'EX', 'MEM', 'WB', null, null, null],
    },
    {
      instrLabel: 'X. Fallthrough (FLUSHED)',
      note: 'Wrongly fetched PC+4 & PC+8 squashed into NOP bubbles (2-cycle flush penalty).',
      stagesByCycle: [null, null, 'IF', 'FLUSH', 'FLUSH', null, null, null, null],
    },
    {
      instrLabel: '3. LOOP: ADD R0, R0, R1',
      note: 'Correct loop target finally fetched on cycle 5.',
      stagesByCycle: [null, null, null, null, 'IF', 'ID', 'EX', 'MEM', 'WB'],
    },
  ];
  return {
    programId,
    forwardingEnabled: false,
    instructionsCompleted: 3,
    totalCycles: 9,
    stallCycles: 0,
    flushCycles: 2,
    effectiveCpi: 3.0,
    singleCycleEquivalentCycles: 15,
    rows,
    diagnosticNote:
      'Control Hazard: Branch resolves in EX, squashing 2 speculatively fetched fallthrough instructions! Enable Branch Prediction to eliminate the flush.',
  };
}

export type CacheAccessOutcome = 'HIT' | 'COLD_MISS' | 'CONFLICT_MISS';

export interface CacheAccessStep {
  step: number;
  address: number;
  tag: number;
  index: number;
  offset: number;
  outcome: CacheAccessOutcome;
  evictedTag: number | null;
  note: string;
}

export interface CacheLineSnapshot {
  index: number;
  valid: boolean;
  tag: number | null;
  blockBaseAddr: number | null;
}

export interface DirectMappedCacheResult {
  numLines: number;
  blockSizeBytes: number;
  steps: CacheAccessStep[];
  finalLines: CacheLineSnapshot[];
  hits: number;
  misses: number;
  hitRatePct: number;
  amatCycles: number;
}

export function simulateDirectMappedCache(
  addresses: number[],
  numLines = 4,
  blockSizeBytes = 4,
  missPenaltyCycles = 20
): DirectMappedCacheResult {
  const lines: CacheLineSnapshot[] = Array.from({ length: numLines }, (_, i) => ({
    index: i,
    valid: false,
    tag: null,
    blockBaseAddr: null,
  }));

  const steps: CacheAccessStep[] = [];
  let hits = 0;
  let misses = 0;

  addresses.forEach((rawAddr, i) => {
    const addr = Math.max(0, Math.floor(rawAddr));
    const offset = addr % blockSizeBytes;
    const blockNum = Math.floor(addr / blockSizeBytes);
    const index = blockNum % numLines;
    const tag = Math.floor(blockNum / numLines);

    const line = lines[index];
    if (line.valid && line.tag === tag) {
      hits += 1;
      steps.push({
        step: i + 1,
        address: addr,
        tag,
        index,
        offset,
        outcome: 'HIT',
        evictedTag: null,
        note: `Addr ${addr} → Line ${index}, Tag ${tag} matched in L1 cache (1 cycle)!`,
      });
    } else if (!line.valid) {
      misses += 1;
      line.valid = true;
      line.tag = tag;
      line.blockBaseAddr = blockNum * blockSizeBytes;
      steps.push({
        step: i + 1,
        address: addr,
        tag,
        index,
        offset,
        outcome: 'COLD_MISS',
        evictedTag: null,
        note: `Cold Miss: Fetched ${blockSizeBytes}-byte block [${line.blockBaseAddr}..${line.blockBaseAddr + blockSizeBytes - 1}] into empty Line ${index}.`,
      });
    } else {
      misses += 1;
      const evicted = line.tag;
      line.tag = tag;
      line.blockBaseAddr = blockNum * blockSizeBytes;
      steps.push({
        step: i + 1,
        address: addr,
        tag,
        index,
        offset,
        outcome: 'CONFLICT_MISS',
        evictedTag: evicted,
        note: `Conflict Miss on Line ${index}: Tag ${tag} evicted Tag ${evicted}!`,
      });
    }
  });

  const total = Math.max(1, addresses.length);
  const hitRatePct = Number(((hits / total) * 100).toFixed(1));
  const missRate = misses / total;
  const amatCycles = Number((1 + missRate * missPenaltyCycles).toFixed(2));

  return {
    numLines,
    blockSizeBytes,
    steps,
    finalLines: lines,
    hits,
    misses,
    hitRatePct,
    amatCycles,
  };
}

export interface AmdahlResult {
  parallelFraction: number;
  serialFraction: number;
  cores: number;
  speedup: number;
  ceilingSpeedup: number;
}

export function evaluateAmdahlSpeedup(parallelFraction: number, cores: number): AmdahlResult {
  const p = Math.max(0, Math.min(0.99, parallelFraction));
  const s = Number((1 - p).toFixed(4));
  const n = Math.max(1, Math.floor(cores));
  const speedup = Number((1 / (s + p / n)).toFixed(2));
  const ceilingSpeedup = Number((1 / Math.max(0.01, s)).toFixed(2));
  return {
    parallelFraction: p,
    serialFraction: s,
    cores: n,
    speedup,
    ceilingSpeedup,
  };
}

