// Pure, deterministic Electrical Engineering circuit & signal simulation engine
// Powers all 48 virtual electronics workbench lessons (E1.1 – E6.8),
// including Model Lesson E2.6 (Loaded Voltage Divider) and Capstone E6.8 (Odyssey Lake Readout).

// ── 1. Electrical Quantities, Reference Nodes & Meter Placement ──────────

export interface BasicCircuitReadout {
  voltageV: number;
  resistanceOhm: number;
  currentMa: number;
  powerMw: number;
  energyJoulesIn10s: number;
  chargeCoulombsIn10s: number;
}

export function evaluateBasicOhmPower(
  voltageV: number,
  resistanceOhm: number
): BasicCircuitReadout {
  const safeR = Math.max(1, resistanceOhm);
  const currentA = voltageV / safeR;
  const powerW = voltageV * currentA;
  return {
    voltageV: round2(voltageV),
    resistanceOhm: round1(safeR),
    currentMa: round2(currentA * 1000),
    powerMw: round2(powerW * 1000),
    energyJoulesIn10s: round3(powerW * 10),
    chargeCoulombsIn10s: round3(currentA * 10),
  };
}

export type ReferenceNodeId = 'node-0' | 'node-1' | 'node-2';

export interface ReferenceNodeResult {
  groundNode: ReferenceNodeId;
  nodeVoltages: Record<ReferenceNodeId, number>;
  vAcrossR1: number;
  vAcrossR2: number;
  currentMa: number;
}

/** 9 V source across series R1 = 1 kΩ and R2 = 2 kΩ -> drops are always 3 V and 6 V regardless of ground choice */
export function evaluateReferenceNodeShift(groundNode: ReferenceNodeId): ReferenceNodeResult {
  // True potentials relative to node-0: node-0 = 0 V, node-1 = 6 V (between R1 & R2), node-2 = 9 V (top of source)
  const base: Record<ReferenceNodeId, number> = {
    'node-0': 0,
    'node-1': 6,
    'node-2': 9,
  };
  const offset = base[groundNode];
  return {
    groundNode,
    nodeVoltages: {
      'node-0': round2(base['node-0'] - offset),
      'node-1': round2(base['node-1'] - offset),
      'node-2': round2(base['node-2'] - offset),
    },
    vAcrossR1: 3.0, // node-2 minus node-1 = always +3.0 V
    vAcrossR2: 6.0, // node-1 minus node-0 = always +6.0 V
    currentMa: 3.0, // 9 V / 3 kΩ = 3.0 mA
  };
}

export type MeterPlacementMode =
  | 'voltmeter-parallel'
  | 'voltmeter-series'
  | 'ammeter-series'
  | 'ammeter-parallel';

export interface MeterPlacementResult {
  mode: MeterPlacementMode;
  meterResistanceOhm: number;
  measuredReading: string;
  actualLoadCurrentMa: number;
  actualLoadVoltageV: number;
  isSafeAndValid: boolean;
  fuseBlown: boolean;
  diagnosticMessage: string;
}

/** 6 V source driving a 1 kΩ load resistor with practical DMM impedances (10 MΩ voltmeter, 0.5 Ω ammeter) */
export function evaluateMeterPlacement(mode: MeterPlacementMode): MeterPlacementResult {
  const Vs = 6.0;
  const Rload = 1000;
  const Rvolt = 10_000_000;
  const Ramm = 0.5;

  if (mode === 'voltmeter-parallel') {
    const rPar = (Rload * Rvolt) / (Rload + Rvolt);
    const iTotal = Vs / rPar;
    const vLoad = Vs;
    return {
      mode,
      meterResistanceOhm: Rvolt,
      measuredReading: `${vLoad.toFixed(2)} V`,
      actualLoadCurrentMa: round2((vLoad / Rload) * 1000),
      actualLoadVoltageV: round2(vLoad),
      isSafeAndValid: true,
      fuseBlown: false,
      diagnosticMessage: `Valid! High input resistance (10 MΩ) draws only ${round3((iTotal - vLoad / Rload) * 1e6)} µA, so the circuit is undisturbed.`,
    };
  }
  if (mode === 'voltmeter-series') {
    const iSeries = Vs / (Rload + Rvolt);
    const vLoad = iSeries * Rload;
    const vMeter = iSeries * Rvolt;
    return {
      mode,
      meterResistanceOhm: Rvolt,
      measuredReading: `${vMeter.toFixed(2)} V (circuit starved!)`,
      actualLoadCurrentMa: round4(iSeries * 1000),
      actualLoadVoltageV: round4(vLoad),
      isSafeAndValid: false,
      fuseBlown: false,
      diagnosticMessage:
        'A voltmeter in series inserts 10 MΩ into the path, choking load current down to 0.6 µA! Voltmeters must connect in PARALLEL across two points.',
    };
  }
  if (mode === 'ammeter-series') {
    const iSeries = Vs / (Rload + Ramm);
    const vLoad = iSeries * Rload;
    return {
      mode,
      meterResistanceOhm: Ramm,
      measuredReading: `${(iSeries * 1000).toFixed(2)} mA`,
      actualLoadCurrentMa: round2(iSeries * 1000),
      actualLoadVoltageV: round3(vLoad),
      isSafeAndValid: true,
      fuseBlown: false,
      diagnosticMessage:
        'Valid! Low shunt resistance (0.5 Ω) in series lets almost all 6.00 mA flow through the meter with only a 3 mV burden drop.',
    };
  }
  // ammeter-parallel: shorts the 6 V rail!
  const iShort = Vs / Ramm; // 12 A -> blows 400 mA DMM fuse!
  return {
    mode,
    meterResistanceOhm: Ramm,
    measuredReading: `FUSE BLOWN (${iShort.toFixed(1)} A surge!)`,
    actualLoadCurrentMa: 0,
    actualLoadVoltageV: 0,
    isSafeAndValid: false,
    fuseBlown: true,
    diagnosticMessage:
      'Danger! An ammeter has near-zero resistance (0.5 Ω). Connecting it in parallel shorts the 6 V supply, surging 12 A and blowing the meter fuse. Break the loop and wire ammeters in SERIES.',
  };
}

// ── 2. DC Circuits, KCL/KVL, Thevenin & Fault Diagnosis ──────────────────

export interface DcNetworkResult {
  topology: 'series' | 'parallel';
  rEqOhm: number;
  iTotalMa: number;
  i1Ma: number;
  i2Ma: number;
  v1V: number;
  v2V: number;
  pTotalMw: number;
  kvlResidualV: number;
  kclResidualMa: number;
}

export function evaluateDcNetwork(
  topology: 'series' | 'parallel',
  vs: number,
  r1Ohm: number,
  r2Ohm: number
): DcNetworkResult {
  const safeR1 = Math.max(10, r1Ohm);
  const safeR2 = Math.max(10, r2Ohm);
  if (topology === 'series') {
    const rEq = safeR1 + safeR2;
    const iTotal = vs / rEq;
    const v1 = iTotal * safeR1;
    const v2 = iTotal * safeR2;
    return {
      topology,
      rEqOhm: round1(rEq),
      iTotalMa: round2(iTotal * 1000),
      i1Ma: round2(iTotal * 1000),
      i2Ma: round2(iTotal * 1000),
      v1V: round3(v1),
      v2V: round3(v2),
      pTotalMw: round2(vs * iTotal * 1000),
      kvlResidualV: round4(vs - v1 - v2),
      kclResidualMa: 0,
    };
  }
  const rEq = (safeR1 * safeR2) / (safeR1 + safeR2);
  const i1 = vs / safeR1;
  const i2 = vs / safeR2;
  const iTotal = i1 + i2;
  return {
    topology,
    rEqOhm: round1(rEq),
    iTotalMa: round2(iTotal * 1000),
    i1Ma: round2(i1 * 1000),
    i2Ma: round2(i2 * 1000),
    v1V: round3(vs),
    v2V: round3(vs),
    pTotalMw: round2(vs * iTotal * 1000),
    kvlResidualV: 0,
    kclResidualMa: round4((iTotal - i1 - i2) * 1000),
  };
}

export interface TheveninLoadResult {
  vThV: number;
  rThOhm: number;
  rLoadOhm: number;
  vLoadV: number;
  iLoadMa: number;
  pLoadMw: number;
  efficiencyPct: number;
}

export function evaluateTheveninLoad(
  vThV: number,
  rThOhm: number,
  rLoadOhm: number
): TheveninLoadResult {
  const safeRth = Math.max(1, rThOhm);
  const safeRl = Math.max(1, rLoadOhm);
  const iLoad = vThV / (safeRth + safeRl);
  const vLoad = iLoad * safeRl;
  const pLoad = vLoad * iLoad;
  const pTotal = vThV * iLoad;
  return {
    vThV: round2(vThV),
    rThOhm: round1(safeRth),
    rLoadOhm: round1(safeRl),
    vLoadV: round3(vLoad),
    iLoadMa: round2(iLoad * 1000),
    pLoadMw: round2(pLoad * 1000),
    efficiencyPct: round1(pTotal > 0 ? (pLoad / pTotal) * 100 : 0),
  };
}

export type FaultScenarioId = 'open-r2' | 'short-r2' | 'high-rsource';

export interface FaultProbeReadings {
  faultId: FaultScenarioId;
  vSupplyNodeV: number;
  vMidNodeV: number;
  iSupplyMa: number;
  expectedHealthyMidV: number;
  expectedHealthyIMa: number;
  hintNextMeasurement: string;
  correctDiagnosis: string;
}

/** 6 V source (nominal Rs=10 Ω) + R1=1 kΩ + R2=1 kΩ divider fault bench */
export function evaluateCircuitFault(faultId: FaultScenarioId): FaultProbeReadings {
  if (faultId === 'open-r2') {
    return {
      faultId,
      vSupplyNodeV: 6.0,
      vMidNodeV: 6.0,
      iSupplyMa: 0.0,
      expectedHealthyMidV: 3.0,
      expectedHealthyIMa: 3.0,
      hintNextMeasurement:
        'Supply rail is healthy at 6.00 V, yet midpoint is pulled all the way to 6.00 V. Measure supply current to see if ANY current flows through R1.',
      correctDiagnosis:
        'R2 is an OPEN circuit (broken leg/disconnected ground): zero current flows through R1, so there is 0 V drop across R1 and V_mid rises to 6.00 V.',
    };
  }
  if (faultId === 'short-r2') {
    return {
      faultId,
      vSupplyNodeV: 5.94,
      vMidNodeV: 0.0,
      iSupplyMa: 5.94,
      expectedHealthyMidV: 3.0,
      expectedHealthyIMa: 3.0,
      hintNextMeasurement:
        'Midpoint is stuck at 0.00 V while supply rail is ~5.94 V. Measure supply current: if it doubled to ~6 mA, R1 is still intact and R2 is shorted!',
      correctDiagnosis:
        'R2 is SHORTED directly to ground: the full 6 V drops across R1 alone, doubling supply current to ~6 mA and pinning V_mid to 0.00 V.',
    };
  }
  // high-rsource (weak battery with Rs = 2 kΩ internal resistance)
  return {
    faultId,
    vSupplyNodeV: 3.0,
    vMidNodeV: 1.5,
    iSupplyMa: 1.5,
    expectedHealthyMidV: 3.0,
    expectedHealthyIMa: 3.0,
    hintNextMeasurement:
      'Midpoint is half of normal (1.50 V instead of 3.00 V), which could look like R1 doubled. Measure the supply terminal V_s under load to separate source sag from resistor error!',
    correctDiagnosis:
      'High source internal resistance (Rs = 2 kΩ weak battery): V_mid is still exactly half of V_supply (1.50 V / 3.00 V), proving the divider ratio is healthy while the source rail sagged under load.',
  };
}

// ── 3. MODEL LESSON E2.6: Why Did My 3 V Output Fall to 2 V? ─────────────

export interface DividerLoadState {
  vsV: number;
  rTopOhm: number;
  rBotOhm: number;
  loadConnected: boolean;
  rLoadOhm: number;
  rBottomParallelOhm: number;
  rTotalOhm: number;
  vOutV: number;
  iTopMa: number;
  iBotMa: number;
  iLoadMa: number;
  pSupplyMw: number;
  pLoadMw: number;
  percentDropFrom3V: number;
  meetsFivePercentSpec: boolean;
  theveninV: number;
  theveninROhm: number;
}

/**
 * Exact solver for Model Lesson E2.6:
 * Ideal 6 V source, equal divider resistors R_top = R_bot = rDivOhm (default 1000 Ω),
 * optional 1 kΩ load from midpoint to ground.
 * - Unloaded (1 kΩ / 1 kΩ): V_out = 3.00 V, I_top = 3.00 mA, I_bot = 3.00 mA, I_load = 0.00 mA
 * - Loaded (1 kΩ / 1 kΩ || 1 kΩ): R_par = 500 Ω -> V_out = 6 * (500 / 1500) = 2.00 V,
 *   I_top = 4.00 mA, I_bot = 2.00 mA, I_load = 2.00 mA!
 * - Within 5% of 3.00 V requires V_out >= 2.85 V -> R_div <= 105.26 Ω (e.g., 100 Ω -> 2.857 V, 31.43 mA; 50 Ω -> 2.927 V, 61.46 mA).
 */
export function evaluateLoadedVoltageDivider(
  rDivOhm: number,
  loadConnected: boolean,
  rLoadOhm = 1000,
  vsV = 6.0
): DividerLoadState {
  const safeRdiv = Math.max(10, rDivOhm);
  const safeRload = Math.max(10, rLoadOhm);
  const rBottomParallel = loadConnected
    ? (safeRdiv * safeRload) / (safeRdiv + safeRload)
    : safeRdiv;
  const rTotal = safeRdiv + rBottomParallel;
  const iTopA = vsV / rTotal;
  const vOut = iTopA * rBottomParallel;
  const iBotA = vOut / safeRdiv;
  const iLoadA = loadConnected ? vOut / safeRload : 0;
  const targetV = vsV / 2;
  const percentDrop = ((targetV - vOut) / targetV) * 100;

  return {
    vsV: round2(vsV),
    rTopOhm: round1(safeRdiv),
    rBotOhm: round1(safeRdiv),
    loadConnected,
    rLoadOhm: round1(safeRload),
    rBottomParallelOhm: round2(rBottomParallel),
    rTotalOhm: round2(rTotal),
    vOutV: round3(vOut),
    iTopMa: round2(iTopA * 1000),
    iBotMa: round2(iBotA * 1000),
    iLoadMa: round2(iLoadA * 1000),
    pSupplyMw: round2(vsV * iTopA * 1000),
    pLoadMw: round2(vOut * iLoadA * 1000),
    percentDropFrom3V: round2(Math.max(0, percentDrop)),
    meetsFivePercentSpec: loadConnected && vOut >= targetV * 0.95 && vOut <= targetV * 1.05,
    theveninV: round2(targetV),
    theveninROhm: round2(safeRdiv / 2),
  };
}

export const E26_DESIGN_OPTIONS = [
  { rDivOhm: 1000, label: '1 kΩ / 1 kΩ (original)' },
  { rDivOhm: 470, label: '470 Ω / 470 Ω' },
  { rDivOhm: 220, label: '220 Ω / 220 Ω' },
  { rDivOhm: 100, label: '100 Ω / 100 Ω' },
  { rDivOhm: 50, label: '50 Ω / 50 Ω' },
] as const;

// ── 4. Circuits That Change Over Time (RC, RL, Stored Energy) ────────────

export interface TransientPoint {
  tMs: number;
  vOutV: number;
  iMa: number;
  energyMicroJ: number;
}

export interface RcTransientResult {
  tauMs: number;
  vFinalV: number;
  vAt1TauV: number;
  vAt3TauV: number;
  vAt5TauV: number;
  maxEnergyMicroJ: number;
  points: TransientPoint[];
}

export function evaluateRcStepResponse(
  vsV: number,
  rOhm: number,
  cMicroF: number,
  charging = true
): RcTransientResult {
  const safeR = Math.max(100, rOhm);
  const safeC_F = Math.max(0.1, cMicroF) * 1e-6;
  const tauSec = safeR * safeC_F;
  const tauMs = tauSec * 1000;
  const totalMs = tauMs * 5;
  const points: TransientPoint[] = [];

  for (let i = 0; i <= 50; i++) {
    const tMs = (totalMs * i) / 50;
    const tSec = tMs / 1000;
    const expTerm = Math.exp(-tSec / tauSec);
    const vCap = charging ? vsV * (1 - expTerm) : vsV * expTerm;
    const iA = charging ? (vsV / safeR) * expTerm : -(vsV / safeR) * expTerm;
    const eMicroJ = 0.5 * safeC_F * vCap * vCap * 1e6;
    points.push({
      tMs: round2(tMs),
      vOutV: round3(vCap),
      iMa: round2(iA * 1000),
      energyMicroJ: round2(eMicroJ),
    });
  }

  return {
    tauMs: round2(tauMs),
    vFinalV: charging ? round2(vsV) : 0,
    vAt1TauV: round3(charging ? vsV * (1 - Math.exp(-1)) : vsV * Math.exp(-1)),
    vAt3TauV: round3(charging ? vsV * (1 - Math.exp(-3)) : vsV * Math.exp(-3)),
    vAt5TauV: round3(charging ? vsV * (1 - Math.exp(-5)) : vsV * Math.exp(-5)),
    maxEnergyMicroJ: round2(0.5 * safeC_F * vsV * vsV * 1e6),
    points,
  };
}

export interface RlTransientResult {
  tauMs: number;
  iFinalMa: number;
  iAt1TauMa: number;
  maxEnergyMicroJ: number;
  flybackPeakVWithoutDiode: number;
  flybackPeakVWithDiode: number;
  points: TransientPoint[];
}

export function evaluateRlStepResponse(
  vsV: number,
  rOhm: number,
  lMilliH: number
): RlTransientResult {
  const safeR = Math.max(10, rOhm);
  const safeL_H = Math.max(1, lMilliH) * 1e-3;
  const tauSec = safeL_H / safeR;
  const tauMs = tauSec * 1000;
  const iFinalA = vsV / safeR;
  const totalMs = tauMs * 5;
  const points: TransientPoint[] = [];

  for (let i = 0; i <= 50; i++) {
    const tMs = (totalMs * i) / 50;
    const tSec = tMs / 1000;
    const expTerm = Math.exp(-tSec / tauSec);
    const iA = iFinalA * (1 - expTerm);
    const vL = vsV * expTerm;
    const eMicroJ = 0.5 * safeL_H * iA * iA * 1e6;
    points.push({
      tMs: round2(tMs),
      vOutV: round3(vL),
      iMa: round2(iA * 1000),
      energyMicroJ: round2(eMicroJ),
    });
  }

  return {
    tauMs: round2(tauMs),
    iFinalMa: round2(iFinalA * 1000),
    iAt1TauMa: round2(iFinalA * (1 - Math.exp(-1)) * 1000),
    maxEnergyMicroJ: round2(0.5 * safeL_H * iFinalA * iFinalA * 1e6),
    // Opening a switch into a 10 kΩ stray resistance produces V = I * R_stray spike!
    flybackPeakVWithoutDiode: round1(Math.min(400, iFinalA * 10_000)),
    flybackPeakVWithDiode: round2(vsV + 0.7),
    points,
  };
}

// ── 5. AC Signals, Impedance & Dual-Domain RC Filters ────────────────────

export interface AcFilterResponse {
  filterType: 'low-pass' | 'high-pass';
  rOhm: number;
  cMicroF: number;
  tauMs: number;
  cutoffHz: number;
  testFreqHz: number;
  xcOhm: number;
  zTotalOhm: number;
  gainRatio: number;
  gainDb: number;
  phaseDeg: number;
  vOutPeakV: number;
  vOutRmsV: number;
  stepRiseTime10to90Ms: number;
}

export function evaluateAcRcFilter(
  filterType: 'low-pass' | 'high-pass',
  rKOhm: number,
  cMicroF: number,
  testFreqHz: number,
  vInPeakV = 5.0
): AcFilterResponse {
  const rOhm = Math.max(100, rKOhm * 1000);
  const cF = Math.max(0.01, cMicroF) * 1e-6;
  const f = Math.max(0.1, testFreqHz);
  const tauSec = rOhm * cF;
  const cutoffHz = 1 / (2 * Math.PI * tauSec);
  const xcOhm = 1 / (2 * Math.PI * f * cF);
  const zTotal = Math.hypot(rOhm, xcOhm);
  const ratio = f / cutoffHz;

  const gainRatio =
    filterType === 'low-pass'
      ? 1 / Math.sqrt(1 + ratio * ratio)
      : ratio / Math.sqrt(1 + ratio * ratio);
  const gainDb = 20 * Math.log10(Math.max(1e-4, gainRatio));
  const phaseDeg =
    filterType === 'low-pass'
      ? (-Math.atan(ratio) * 180) / Math.PI
      : (Math.atan(1 / ratio) * 180) / Math.PI;
  const vOutPeak = vInPeakV * gainRatio;

  return {
    filterType,
    rOhm: round1(rOhm),
    cMicroF: round2(cMicroF),
    tauMs: round2(tauSec * 1000),
    cutoffHz: round2(cutoffHz),
    testFreqHz: round2(f),
    xcOhm: round1(xcOhm),
    zTotalOhm: round1(zTotal),
    gainRatio: round3(gainRatio),
    gainDb: round1(gainDb),
    phaseDeg: round1(phaseDeg),
    vOutPeakV: round3(vOutPeak),
    vOutRmsV: round3(vOutPeak / Math.SQRT2),
    stepRiseTime10to90Ms: round2(2.2 * tauSec * 1000),
  };
}

export interface RlcResonanceResult {
  f0Hz: number;
  qFactor: number;
  bandwidthHz: number;
  xlOhm: number;
  xcOhm: number;
  zMagOhm: number;
  bandpassGain: number;
}

export function evaluateRlcBandpass(
  rOhm: number,
  lMilliH: number,
  cMicroF: number,
  testFreqHz: number
): RlcResonanceResult {
  const R = Math.max(10, rOhm);
  const L = Math.max(0.5, lMilliH) * 1e-3;
  const C = Math.max(0.01, cMicroF) * 1e-6;
  const f = Math.max(1, testFreqHz);
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const w = 2 * Math.PI * f;
  const xl = w * L;
  const xc = 1 / (w * C);
  const zMag = Math.hypot(R, xl - xc);
  const qFactor = (1 / R) * Math.sqrt(L / C);
  return {
    f0Hz: round1(f0),
    qFactor: round2(qFactor),
    bandwidthHz: round1(f0 / Math.max(0.1, qFactor)),
    xlOhm: round1(xl),
    xcOhm: round1(xc),
    zMagOhm: round1(zMag),
    bandpassGain: round3(R / zMag),
  };
}

// ── 6. Semiconductor Devices, Op-Amps & Energy Conversion ────────────────

export interface DiodeCircuitResult {
  vSourceV: number;
  vForwardDropV: number;
  isConducting: boolean;
  currentMa: number;
  vResistorV: number;
  pDiodeMw: number;
}

export function evaluateDiodeSeriesCircuit(
  vSourceV: number,
  rOhm: number,
  vForwardDropV = 0.7
): DiodeCircuitResult {
  const safeR = Math.max(10, rOhm);
  if (vSourceV <= vForwardDropV) {
    return {
      vSourceV: round2(vSourceV),
      vForwardDropV,
      isConducting: false,
      currentMa: 0,
      vResistorV: 0,
      pDiodeMw: 0,
    };
  }
  const vRes = vSourceV - vForwardDropV;
  const iA = vRes / safeR;
  return {
    vSourceV: round2(vSourceV),
    vForwardDropV,
    isConducting: true,
    currentMa: round2(iA * 1000),
    vResistorV: round2(vRes),
    pDiodeMw: round2(vForwardDropV * iA * 1000),
  };
}

export interface OpAmpBufferComparison {
  unbufferedVoutV: number;
  unbufferedSupplyMa: number;
  bufferedVoutV: number;
  bufferedDividerMa: number;
  nonInvertingGain: number;
  nonInvertingVoutV: number;
  saturated: boolean;
}

/**
 * Compares E2.6's loaded 1 kΩ/1 kΩ divider against adding a unity-gain op-amp buffer
 * or non-inverting amplifier stage (powered by 0..6 V rails).
 */
export function evaluateOpAmpFeedback(
  vInV: number,
  rFeedbackKOhm: number,
  rGroundKOhm: number,
  vRailV = 6.0
): OpAmpBufferComparison {
  const unbuf = evaluateLoadedVoltageDivider(1000, true, 1000, vRailV);
  const gain = 1 + Math.max(0, rFeedbackKOhm) / Math.max(0.1, rGroundKOhm);
  const rawOut = vInV * gain;
  const saturated = rawOut > vRailV || rawOut < 0;
  const clampedOut = Math.max(0, Math.min(vRailV, rawOut));
  return {
    unbufferedVoutV: unbuf.vOutV,
    unbufferedSupplyMa: unbuf.iTopMa,
    bufferedVoutV: round3(vRailV / 2), // 3.000 V with zero divider sag!
    bufferedDividerMa: round2((vRailV / 2000) * 1000), // 3.00 mA only!
    nonInvertingGain: round2(gain),
    nonInvertingVoutV: round3(clampedOut),
    saturated,
  };
}

export interface TransformerResult {
  vPrimaryV: number;
  turnsRatioNpNs: number; // N_s / N_p
  vSecondaryV: number;
  rLoadOhm: number;
  iSecondaryA: number;
  iPrimaryA: number;
  powerW: number;
}

export function evaluateIdealTransformer(
  vPrimaryV: number,
  turnsRatioNsOverNp: number,
  rLoadOhm: number
): TransformerResult {
  const ratio = Math.max(0.05, turnsRatioNsOverNp);
  const safeLoad = Math.max(1, rLoadOhm);
  const vSec = vPrimaryV * ratio;
  const iSec = vSec / safeLoad;
  const iPri = iSec * ratio;
  return {
    vPrimaryV: round2(vPrimaryV),
    turnsRatioNpNs: round2(ratio),
    vSecondaryV: round2(vSec),
    rLoadOhm: round1(safeLoad),
    iSecondaryA: round3(iSec),
    iPrimaryA: round3(iPri),
    powerW: round2(vSec * iSec),
  };
}

export interface DcMotorResult {
  vSupplyV: number;
  rArmatureOhm: number;
  backEmfV: number;
  iArmatureA: number;
  electricalPowerInW: number;
  copperHeatLossW: number;
  mechanicalPowerOutW: number;
  efficiencyPct: number;
}

export function evaluateDcMotor(
  vSupplyV: number,
  rArmatureOhm: number,
  rpmFractionOfNoLoad: number // 0 = stalled, 0.9 = lightly loaded spinning fast
): DcMotorResult {
  const frac = Math.max(0, Math.min(0.98, rpmFractionOfNoLoad));
  const safeR = Math.max(0.5, rArmatureOhm);
  const backEmf = vSupplyV * frac;
  const iArm = (vSupplyV - backEmf) / safeR;
  const pIn = vSupplyV * iArm;
  const pHeat = iArm * iArm * safeR;
  const pMech = backEmf * iArm;
  return {
    vSupplyV: round2(vSupplyV),
    rArmatureOhm: round2(safeR),
    backEmfV: round2(backEmf),
    iArmatureA: round2(iArm),
    electricalPowerInW: round2(pIn),
    copperHeatLossW: round2(pHeat),
    mechanicalPowerOutW: round2(pMech),
    efficiencyPct: round1(pIn > 0 ? (pMech / pIn) * 100 : 0),
  };
}

// ── 7. Measurement Systems: Sampling, Aliasing & ADC Quantization ────────

export interface AdcQuantizationResult {
  bits: number;
  levels: number;
  vRefV: number;
  lsbStepMv: number;
  vInputV: number;
  adcCode: number;
  reconstructedV: number;
  quantizationErrorMv: number;
  snrDbIdeal: number;
}

export function evaluateAdcConversion(
  bits: number,
  vRefV: number,
  vInputV: number
): AdcQuantizationResult {
  const safeBits = Math.max(2, Math.min(16, Math.round(bits)));
  const levels = Math.pow(2, safeBits);
  const lsbV = vRefV / levels;
  const clampedV = Math.max(0, Math.min(vRefV - lsbV * 0.001, vInputV));
  const code = Math.min(levels - 1, Math.floor(clampedV / lsbV));
  const reconstructedV = (code + 0.5) * lsbV;
  return {
    bits: safeBits,
    levels,
    vRefV: round2(vRefV),
    lsbStepMv: round3(lsbV * 1000),
    vInputV: round4(vInputV),
    adcCode: code,
    reconstructedV: round4(reconstructedV),
    quantizationErrorMv: round3(Math.abs(vInputV - reconstructedV) * 1000),
    snrDbIdeal: round1(6.02 * safeBits + 1.76),
  };
}

export interface AliasingResult {
  signalFreqHz: number;
  sampleFreqHz: number;
  nyquistFreqHz: number;
  isAliased: boolean;
  apparentFreqHz: number;
}

export function evaluateSamplingAliasing(
  signalFreqHz: number,
  sampleFreqHz: number
): AliasingResult {
  const fs = Math.max(1, sampleFreqHz);
  const f = Math.max(0.1, signalFreqHz);
  const nyquist = fs / 2;
  const folded = Math.abs(((f + nyquist) % fs) - nyquist);
  return {
    signalFreqHz: round2(f),
    sampleFreqHz: round2(fs),
    nyquistFreqHz: round2(nyquist),
    isAliased: f > nyquist,
    apparentFreqHz: round2(folded),
  };
}

// ── 8. COURSE CAPSTONE E6.8: Odyssey Lake Station Readout System ───────────
// Documented simulated conductivity sensor module:
//   - Transfer function: V_sensor = 0.20 V + 0.25 V/(mS/cm) * conductivity_mS_cm
//   - Clean baseline water: 2.0 mS/cm -> 0.70 V
//   - Genuine runoff step at t = 5.0 s: 6.0 mS/cm -> 1.70 V (sustained)
//   - Brief EMI / boat-motor noise spike at t = 2.0 s: +1.50 V pulse lasting 0.15 s (raw peaks at 2.20 V!)
//   - Alarm threshold default: 1.25 V (4.20 mS/cm)
//   - Stated engineering requirements:
//       1) Reject the 0.15 s noise spike (0 false alarms before t = 5.0 s)
//       2) Detect the genuine step change within 1.50 s of t = 5.0 s (reported alarm by t <= 6.50 s)
//       3) Quantization resolution <= 0.05 mS/cm (ADC >= 8 bits on 3.3 V reference: 3.3 / 256 / 0.25 = 0.051 -> >= 9 or 10 bits!)
//          Wait: let's compute exact ADC step: at 3.3 V & 10 bits -> LSB = 3.22 mV -> 0.013 mS/cm! At 8 bits -> LSB = 12.9 mV -> 0.052 mS/cm (slightly over 0.05!). At 6 bits -> 0.206 mS/cm (fails!).
//       4) Average system power <= 15.0 mW (faster sampling increases MCU wake power!)

export const LAKE_SENSOR_OFFSET_V = 0.20;
export const LAKE_SENSOR_SLOPE_V_PER_MS = 0.25;
export const LAKE_BASELINE_CONDUCTIVITY_MS = 2.0; // 0.70 V
export const LAKE_STEP_CONDUCTIVITY_MS = 6.0; // 1.70 V
export const LAKE_BASELINE_V = 0.70;
export const LAKE_STEP_V = 1.70;
export const LAKE_SPIKE_START_S = 1.90;
export const LAKE_SPIKE_DURATION_S = 0.15;
export const LAKE_SPIKE_AMPLITUDE_V = 1.50; // raw jumps to 2.20 V!
export const LAKE_STEP_START_S = 5.0;
export const LAKE_DETECTION_DEADLINE_S = 1.50; // must detect by t <= 6.50 s!
export const LAKE_MAX_QUANT_ERROR_MS = 0.05; // mS/cm
export const LAKE_MAX_POWER_MW = 15.0; // mW solar budget

export interface LakeReadoutDesignConfig {
  filterRKOhm: number; // e.g., 10 kΩ
  filterCUf: number; // e.g., 47 µF -> tau = 0.47 s
  samplePeriodS: number; // e.g., 0.20 s (5 Hz)
  adcBits: 6 | 8 | 10 | 12;
  alarmThresholdV: number; // e.g., 1.25 V (4.2 mS/cm)
  confirmSamples: number; // consecutive samples above threshold (1..3)
  injectSpike: boolean;
  injectStep: boolean;
}

export interface LakeTraceSample {
  tS: number;
  rawV: number;
  filteredV: number;
  reportedV: number;
  reportedMsCm: number;
  alarmActive: boolean;
  isSampleInstant: boolean;
}

export interface LakeReadoutEvaluation {
  tauS: number;
  cutoffHz: number;
  spikeFilteredPeakV: number;
  falseAlarmTriggered: boolean;
  falseAlarmTimeS: number | null;
  stepDetected: boolean;
  stepDetectionTimeS: number | null;
  detectionLatencyS: number | null;
  quantizationStepMsCm: number;
  estimatedPowerMw: number;
  passesSpikeRejection: boolean;
  passesDetectionDeadline: boolean;
  passesAccuracySpec: boolean;
  passesPowerBudget: boolean;
  allRequirementsMet: boolean;
  diagnosticHint: string;
  samples: LakeTraceSample[];
}

export function evaluateLakeStationReadout(
  cfg: LakeReadoutDesignConfig
): LakeReadoutEvaluation {
  const rOhm = Math.max(100, cfg.filterRKOhm * 1000);
  const cF = Math.max(0.1, cfg.filterCUf) * 1e-6;
  const tauS = rOhm * cF;
  const cutoffHz = 1 / (2 * Math.PI * tauS);
  const dt = 0.02; // 20 ms fine physics step (total 9.0 s -> 450 points)
  const totalS = 9.0;
  const vRef = 3.3;
  const adcLevels = Math.pow(2, cfg.adcBits);
  const lsbV = vRef / adcLevels;
  const quantStepMs = lsbV / LAKE_SENSOR_SLOPE_V_PER_MS;

  // Power model: 4.5 mW base sensor+regulator + MCU sampling wake energy proportional to sample rate (1 / samplePeriodS)
  const sampleHz = 1 / Math.max(0.04, cfg.samplePeriodS);
  const estimatedPowerMw = round2(4.5 + sampleHz * 0.85 + (cfg.adcBits - 6) * 0.2);

  let filteredV = LAKE_BASELINE_V;
  let lastReportedV = LAKE_BASELINE_V;
  let consecutiveAbove = 0;
  let alarmActive = false;
  let falseAlarmTriggered = false;
  let falseAlarmTimeS: number | null = null;
  let stepDetected = false;
  let stepDetectionTimeS: number | null = null;
  let spikeFilteredPeakV = LAKE_BASELINE_V;
  let nextSampleT = 0;

  const samples: LakeTraceSample[] = [];
  const totalSteps = Math.round(totalS / dt);

  for (let i = 0; i <= totalSteps; i++) {
    const t = round3(i * dt);
    const inSpike =
      cfg.injectSpike &&
      t >= LAKE_SPIKE_START_S &&
      t < LAKE_SPIKE_START_S + LAKE_SPIKE_DURATION_S;
    const inStep = cfg.injectStep && t >= LAKE_STEP_START_S;

    // Tiny deterministic baseline ripple (±0.015 V) to look realistic yet 100% deterministic
    const microNoise = 0.012 * Math.sin(2 * Math.PI * 3.7 * t);
    const rawV =
      (inStep ? LAKE_STEP_V : LAKE_BASELINE_V) +
      (inSpike ? LAKE_SPIKE_AMPLITUDE_V : 0) +
      microNoise;

    // Exact 1st-order RC discrete update: alpha = 1 - exp(-dt / tau)
    const alpha = tauS <= 1e-4 ? 1 : 1 - Math.exp(-dt / tauS);
    filteredV = filteredV + alpha * (rawV - filteredV);

    if (t >= LAKE_SPIKE_START_S && t < LAKE_STEP_START_S) {
      if (filteredV > spikeFilteredPeakV) spikeFilteredPeakV = filteredV;
    }

    let isSampleInstant = false;
    if (t + 1e-6 >= nextSampleT) {
      isSampleInstant = true;
      nextSampleT = round3(nextSampleT + Math.max(0.04, cfg.samplePeriodS));
      const adc = evaluateAdcConversion(cfg.adcBits, vRef, filteredV);
      lastReportedV = adc.reconstructedV;

      if (lastReportedV >= cfg.alarmThresholdV) {
        consecutiveAbove += 1;
      } else {
        consecutiveAbove = 0;
      }

      if (consecutiveAbove >= Math.max(1, cfg.confirmSamples)) {
        alarmActive = true;
        if (t < LAKE_STEP_START_S && !falseAlarmTriggered) {
          falseAlarmTriggered = true;
          falseAlarmTimeS = t;
        }
        if (cfg.injectStep && t >= LAKE_STEP_START_S && !stepDetected) {
          stepDetected = true;
          stepDetectionTimeS = t;
        }
      } else {
        alarmActive = false;
      }
    }

    const reportedMsCm = Math.max(
      0,
      (lastReportedV - LAKE_SENSOR_OFFSET_V) / LAKE_SENSOR_SLOPE_V_PER_MS
    );

    // Downsample stored trace to every 40 ms (225 points) or sample instants for fast SVG rendering
    if (i % 2 === 0 || isSampleInstant) {
      samples.push({
        tS: t,
        rawV: round3(rawV),
        filteredV: round3(filteredV),
        reportedV: round3(lastReportedV),
        reportedMsCm: round2(reportedMsCm),
        alarmActive,
        isSampleInstant,
      });
    }
  }

  const detectionLatencyS =
    stepDetectionTimeS !== null ? round2(stepDetectionTimeS - LAKE_STEP_START_S) : null;

  const passesSpikeRejection = !cfg.injectSpike || !falseAlarmTriggered;
  const passesDetectionDeadline =
    !cfg.injectStep ||
    (stepDetected && detectionLatencyS !== null && detectionLatencyS <= LAKE_DETECTION_DEADLINE_S);
  const passesAccuracySpec = quantStepMs <= LAKE_MAX_QUANT_ERROR_MS;
  const passesPowerBudget = estimatedPowerMw <= LAKE_MAX_POWER_MW;
  const allRequirementsMet =
    cfg.injectSpike &&
    cfg.injectStep &&
    passesSpikeRejection &&
    passesDetectionDeadline &&
    passesAccuracySpec &&
    passesPowerBudget;

  let diagnosticHint =
    'All four Odyssey Lake Station specifications met! Your RC filter attenuates the 0.15 s spike below threshold while detecting the genuine 6.0 mS/cm runoff step well inside the 1.50 s deadline.';
  if (!cfg.injectSpike || !cfg.injectStep) {
    diagnosticHint =
      'Enable BOTH the brief noise spike and the genuine step change to verify your readout against the full station qualification test.';
  } else if (!passesSpikeRejection) {
    diagnosticHint = `False alarm at t = ${falseAlarmTimeS?.toFixed(2)} s! Measure the filtered peak (${spikeFilteredPeakV.toFixed(2)} V vs ${cfg.alarmThresholdV.toFixed(2)} V threshold): increase τ = RC (more R or C) or add a 2-sample confirmation so the 0.15 s spike decays before triggering.`;
  } else if (!passesDetectionDeadline) {
    diagnosticHint =
      detectionLatencyS === null
        ? `Step never crossed the ${cfg.alarmThresholdV.toFixed(2)} V alarm threshold before t = 9.0 s! Lower τ = RC or lower the threshold toward 1.20–1.30 V.`
        : `Detection took ${detectionLatencyS.toFixed(2)} s (deadline is ≤ ${LAKE_DETECTION_DEADLINE_S.toFixed(2)} s). Your RC time constant τ = ${tauS.toFixed(2)} s or confirmation delay is too sluggish—reduce R, C, or sample period.`;
  } else if (!passesAccuracySpec) {
    diagnosticHint = `ADC quantization step is ${quantStepMs.toFixed(3)} mS/cm (exceeds 0.050 mS/cm spec). Upgrade to a 10-bit or 12-bit ADC so small conductivity shifts aren’t lost between digital codes.`;
  } else if (!passesPowerBudget) {
    diagnosticHint = `Station power is ${estimatedPowerMw.toFixed(1)} mW (budget ≤ ${LAKE_MAX_POWER_MW.toFixed(1)} mW). Slow the sampling period (e.g., 0.15–0.25 s) so the microcontroller sleeps longer between readings!`;
  }

  return {
    tauS: round3(tauS),
    cutoffHz: round2(cutoffHz),
    spikeFilteredPeakV: round3(spikeFilteredPeakV),
    falseAlarmTriggered,
    falseAlarmTimeS,
    stepDetected,
    stepDetectionTimeS,
    detectionLatencyS,
    quantizationStepMsCm: round3(quantStepMs),
    estimatedPowerMw,
    passesSpikeRejection,
    passesDetectionDeadline,
    passesAccuracySpec,
    passesPowerBudget,
    allRequirementsMet,
    diagnosticHint,
    samples,
  };
}

// ── Numeric rounding helpers ─────────────────────────────────────────────
function round1(v: number): number {
  return Math.round(v * 10) / 10;
}
function round2(v: number): number {
  return Math.round(v * 100) / 100;
}
function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}
function round4(v: number): number {
  return Math.round(v * 10000) / 10000;
}
