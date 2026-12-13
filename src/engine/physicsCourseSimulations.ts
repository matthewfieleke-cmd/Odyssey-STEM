// Pure deterministic simulation engines for the 48-lesson Odyssey Physics self-paced course.
// Zero UI/DOM dependencies — fully unit-tested via node:test.

export const GRAVITY_MS2 = 9.8; // Standard Earth surface gravity (m/s^2)
export const FRESH_WATER_DENSITY = 1000; // kg/m^3
export const SEAWATER_DENSITY = 1025; // kg/m^3

// ---------------------------------------------------------------------------
// 1. Measurement, Reference Frames & 1D Kinematics (Module 1)
// ---------------------------------------------------------------------------

export interface KinematicsPoint {
  t: number;
  x: number;
  v: number;
  a: number;
}

export function evaluateKinematics1D(
  x0: number,
  v0: number,
  accel: number,
  t: number
): KinematicsPoint {
  const safeT = Math.max(0, t);
  const v = v0 + accel * safeT;
  const x = x0 + v0 * safeT + 0.5 * accel * safeT * safeT;
  return {
    t: Number(safeT.toFixed(3)),
    x: Number(x.toFixed(3)),
    v: Number(v.toFixed(3)),
    a: Number(accel.toFixed(3)),
  };
}

export function evaluateFreeFall(
  heightM: number,
  t: number,
  airDragEnabled: boolean,
  massKg = 1.0
): { yM: number; vDownMs: number; accelDownMs2: number; landed: boolean } {
  const safeT = Math.max(0, t);
  if (!airDragEnabled) {
    const rawDrop = 0.5 * GRAVITY_MS2 * safeT * safeT;
    const landed = rawDrop >= heightM;
    const tLand = Math.sqrt((2 * Math.max(0, heightM)) / GRAVITY_MS2);
    const effT = landed ? tLand : safeT;
    return {
      yM: Number(Math.max(0, heightM - 0.5 * GRAVITY_MS2 * effT * effT).toFixed(2)),
      vDownMs: Number((GRAVITY_MS2 * effT).toFixed(2)),
      accelDownMs2: landed ? 0 : GRAVITY_MS2,
      landed,
    };
  }
  // Simple linear/quadratic-like drag integrated in 10ms steps so light objects approach terminal velocity cleanly
  const dt = 0.01;
  const dragCoeff = 0.28; // kg/m
  let y = heightM;
  let v = 0;
  let a = GRAVITY_MS2;
  const steps = Math.round(safeT / dt);
  for (let i = 0; i < steps; i++) {
    a = GRAVITY_MS2 - (dragCoeff * v * v) / Math.max(0.05, massKg);
    v = Math.max(0, v + a * dt);
    y -= v * dt;
    if (y <= 0) {
      return { yM: 0, vDownMs: Number(v.toFixed(2)), accelDownMs2: 0, landed: true };
    }
  }
  return {
    yM: Number(y.toFixed(2)),
    vDownMs: Number(v.toFixed(2)),
    accelDownMs2: Number(a.toFixed(2)),
    landed: false,
  };
}

export function evaluateRelativeVelocity(
  objectSpeedGroundMs: number,
  observerFrameSpeedGroundMs: number
): { vRelativeMs: number; directionLabel: string } {
  const vRel = Number((objectSpeedGroundMs - observerFrameSpeedGroundMs).toFixed(2));
  const directionLabel =
    Math.abs(vRel) < 0.01
      ? 'At rest in observer frame'
      : vRel > 0
        ? 'Moving right in observer frame'
        : 'Moving left in observer frame';
  return { vRelativeMs: vRel, directionLabel };
}

// ---------------------------------------------------------------------------
// 2. Model Lesson P2.4: Moving Right While Accelerating Left (2 kg Cart)
// ---------------------------------------------------------------------------

export interface ReversingCartParams {
  massKg: number; // default 2 kg
  v0Ms: number; // default +3 m/s (right)
  leftForceN: number; // default 2 N pointing left (so F_applied = -2 N)
  releaseTimeS?: number | null; // null = force stays on; number = force turns off at releaseTimeS
  frictionCoeffMu?: number; // 0 = frictionless assumption; > 0 breaks assumption
}

export interface ReversingCartState {
  t: number;
  x: number;
  v: number;
  a: number;
  appliedForceN: number;
  frictionForceN: number;
  netForceN: number;
  velocitySlopeMs2: number; // dv/dt at time t
  turningTimeS: number | null; // time when v crosses 0 (3.0s for default 2kg, +3m/s, -2N)
  isMovingRight: boolean;
  isAtZeroVelocity: boolean;
  isForceActive: boolean;
}

export function evaluateReversingCart(
  params: ReversingCartParams,
  t: number
): ReversingCartState {
  const mass = Math.max(0.1, params.massKg);
  const v0 = params.v0Ms;
  const fLeftMag = Math.max(0, params.leftForceN);
  const releaseTime = params.releaseTimeS ?? null;
  const mu = Math.max(0, params.frictionCoeffMu ?? 0);
  const safeT = Math.max(0, t);

  // Analytical path when frictionless (exact closed-form for crisp pause at t = 3.0 s)
  if (mu === 0) {
    const aOn = -fLeftMag / mass;
    const turningTimeS =
      fLeftMag > 0 && v0 > 0 && (releaseTime === null || releaseTime >= v0 / (fLeftMag / mass))
        ? Number((v0 / (fLeftMag / mass)).toFixed(3))
        : null;

    if (releaseTime === null || safeT <= releaseTime) {
      const v = v0 + aOn * safeT;
      const x = v0 * safeT + 0.5 * aOn * safeT * safeT;
      const isForceActive = fLeftMag > 0 && (releaseTime === null || safeT < releaseTime);
      const activeForce = isForceActive ? -fLeftMag : 0;
      const activeAccel = activeForce / mass;
      return {
        t: Number(safeT.toFixed(3)),
        x: Number(x.toFixed(3)),
        v: Number(v.toFixed(3)),
        a: Number(activeAccel.toFixed(3)),
        appliedForceN: Number(activeForce.toFixed(2)),
        frictionForceN: 0,
        netForceN: Number(activeForce.toFixed(2)),
        velocitySlopeMs2: Number(activeAccel.toFixed(3)),
        turningTimeS,
        isMovingRight: v > 0.001,
        isAtZeroVelocity: Math.abs(v) <= 0.001,
        isForceActive,
      };
    }

    // Force was released at releaseTime -> constant velocity thereafter!
    const vRel = v0 + aOn * releaseTime;
    const xRel = v0 * releaseTime + 0.5 * aOn * releaseTime * releaseTime;
    const dtAfter = safeT - releaseTime;
    const x = xRel + vRel * dtAfter;
    return {
      t: Number(safeT.toFixed(3)),
      x: Number(x.toFixed(3)),
      v: Number(vRel.toFixed(3)),
      a: 0,
      appliedForceN: 0,
      frictionForceN: 0,
      netForceN: 0,
      velocitySlopeMs2: 0,
      turningTimeS,
      isMovingRight: vRel > 0.001,
      isAtZeroVelocity: Math.abs(vRel) <= 0.001,
      isForceActive: false,
    };
  }

  // Numerical integration (dt = 0.005 s) when friction assumption is switched ON
  const dt = 0.005;
  const fFrictionMax = mu * mass * GRAVITY_MS2;
  let x = 0;
  let v = v0;
  let turningTimeS: number | null = null;
  const steps = Math.round(safeT / dt);
  let lastApplied = 0;
  let lastFriction = 0;
  let lastNet = 0;
  let lastAccel = 0;

  for (let i = 0; i <= steps; i++) {
    const curT = i * dt;
    const forceOn = fLeftMag > 0 && (releaseTime === null || curT < releaseTime);
    const fApp = forceOn ? -fLeftMag : 0;
    let fFric = 0;
    if (Math.abs(v) > 0.005) {
      fFric = v > 0 ? -fFrictionMax : fFrictionMax;
    } else {
      // Static friction opposes applied force up to fFrictionMax
      if (Math.abs(fApp) <= fFrictionMax) {
        fFric = -fApp;
        v = 0;
      } else {
        fFric = fApp < 0 ? fFrictionMax : -fFrictionMax;
      }
    }
    const fNet = fApp + fFric;
    const a = fNet / mass;
    lastApplied = fApp;
    lastFriction = fFric;
    lastNet = fNet;
    lastAccel = a;

    if (i < steps) {
      const nextV = v + a * dt;
      if (turningTimeS === null && v > 0 && nextV <= 0) {
        turningTimeS = Number((curT + dt).toFixed(2));
      }
      x += v * dt + 0.5 * a * dt * dt;
      v = nextV;
    }
  }

  return {
    t: Number(safeT.toFixed(3)),
    x: Number(x.toFixed(3)),
    v: Number(v.toFixed(3)),
    a: Number(lastAccel.toFixed(3)),
    appliedForceN: Number(lastApplied.toFixed(2)),
    frictionForceN: Number(lastFriction.toFixed(2)),
    netForceN: Number(lastNet.toFixed(2)),
    velocitySlopeMs2: Number(lastAccel.toFixed(3)),
    turningTimeS,
    isMovingRight: v > 0.005,
    isAtZeroVelocity: Math.abs(v) <= 0.005,
    isForceActive: fLeftMag > 0 && (releaseTime === null || safeT < releaseTime),
  };
}

export function sampleReversingCartCurve(
  params: ReversingCartParams,
  maxTimeS = 6,
  stepS = 0.25
): ReversingCartState[] {
  const points: ReversingCartState[] = [];
  const count = Math.round(maxTimeS / stepS);
  for (let i = 0; i <= count; i++) {
    points.push(evaluateReversingCart(params, i * stepS));
  }
  return points;
}

// ---------------------------------------------------------------------------
// 3. Forces, Friction, Circular Motion & Torque (Module 2)
// ---------------------------------------------------------------------------

export interface ForceBalanceResult {
  netForceN: number;
  accelMs2: number;
  frictionForceN: number;
  stateLabel: 'Static Hold' | 'Accelerating Right' | 'Accelerating Left' | 'Balanced (Constant Velocity)';
}

export function evaluateForceBalance(
  massKg: number,
  rightForceN: number,
  leftForceN: number,
  muStatic = 0,
  muKinetic = 0
): ForceBalanceResult {
  const m = Math.max(0.1, massKg);
  const rawNet = rightForceN - leftForceN;
  const maxStatic = muStatic * m * GRAVITY_MS2;
  const kineticMag = muKinetic * m * GRAVITY_MS2;

  if (muStatic > 0 && Math.abs(rawNet) <= maxStatic) {
    return {
      netForceN: 0,
      accelMs2: 0,
      frictionForceN: Number((-rawNet).toFixed(2)),
      stateLabel: 'Static Hold',
    };
  }

  let friction = 0;
  if (muKinetic > 0 && Math.abs(rawNet) > 0.001) {
    friction = rawNet > 0 ? -Math.min(kineticMag, Math.abs(rawNet)) : Math.min(kineticMag, Math.abs(rawNet));
  }
  const net = Number((rawNet + friction).toFixed(2));
  const accel = Number((net / m).toFixed(2));
  const stateLabel =
    Math.abs(net) < 0.01
      ? 'Balanced (Constant Velocity)'
      : net > 0
        ? 'Accelerating Right'
        : 'Accelerating Left';
  return {
    netForceN: net,
    accelMs2: accel,
    frictionForceN: Number(friction.toFixed(2)),
    stateLabel,
  };
}

export function evaluateTorqueBeam(
  leftMassKg: number,
  leftDistM: number,
  rightMassKg: number,
  rightDistM: number
): { leftTorqueNm: number; rightTorqueNm: number; netTorqueNm: number; balanceStatus: 'Balanced' | 'Tips Left' | 'Tips Right' } {
  const leftTorque = Number((leftMassKg * GRAVITY_MS2 * leftDistM).toFixed(2));
  const rightTorque = Number((rightMassKg * GRAVITY_MS2 * rightDistM).toFixed(2));
  const net = Number((rightTorque - leftTorque).toFixed(2));
  const balanceStatus =
    Math.abs(net) < 0.5 ? 'Balanced' : net > 0 ? 'Tips Right' : 'Tips Left';
  return { leftTorqueNm: leftTorque, rightTorqueNm: rightTorque, netTorqueNm: net, balanceStatus };
}

// ---------------------------------------------------------------------------
// 4. Energy, Work, Power, Impulse & Collisions (Module 3)
// ---------------------------------------------------------------------------

export interface EnergyBreakdown {
  totalInitialJ: number;
  peJ: number;
  keJ: number;
  thermalJ: number;
  speedMs: number;
}

export function evaluateEnergyTrack(
  massKg: number,
  startHeightM: number,
  currentHeightM: number,
  frictionLossRatio = 0 // 0 = frictionless, 0.25 = 25% of dropped PE goes to thermal
): EnergyBreakdown {
  const m = Math.max(0.1, massKg);
  const h0 = Math.max(0, startHeightM);
  const h = Math.max(0, Math.min(h0, currentHeightM));
  const totalInitialJ = Number((m * GRAVITY_MS2 * h0).toFixed(2));
  const peJ = Number((m * GRAVITY_MS2 * h).toFixed(2));
  const droppedJ = Math.max(0, totalInitialJ - peJ);
  const thermalJ = Number((droppedJ * Math.max(0, Math.min(0.85, frictionLossRatio))).toFixed(2));
  const keJ = Number(Math.max(0, droppedJ - thermalJ).toFixed(2));
  const speedMs = Number(Math.sqrt((2 * keJ) / m).toFixed(2));
  return { totalInitialJ, peJ, keJ, thermalJ, speedMs };
}

export interface Collision1DResult {
  pBefore: number;
  pAfter: number;
  keBeforeJ: number;
  keAfterJ: number;
  keLostJ: number;
  v1After: number;
  v2After: number;
  impulseOn2Ns: number;
}

export function evaluateCollision1D(
  m1: number,
  v1: number,
  m2: number,
  v2: number,
  collisionType: 'elastic' | 'inelastic'
): Collision1DResult {
  const mass1 = Math.max(0.1, m1);
  const mass2 = Math.max(0.1, m2);
  const pBefore = Number((mass1 * v1 + mass2 * v2).toFixed(3));
  const keBeforeJ = Number((0.5 * mass1 * v1 * v1 + 0.5 * mass2 * v2 * v2).toFixed(3));

  let v1After: number;
  let v2After: number;

  if (collisionType === 'inelastic') {
    const vFinal = (mass1 * v1 + mass2 * v2) / (mass1 + mass2);
    v1After = vFinal;
    v2After = vFinal;
  } else {
    v1After = ((mass1 - mass2) * v1 + 2 * mass2 * v2) / (mass1 + mass2);
    v2After = ((mass2 - mass1) * v2 + 2 * mass1 * v1) / (mass1 + mass2);
  }

  const pAfter = Number((mass1 * v1After + mass2 * v2After).toFixed(3));
  const keAfterJ = Number((0.5 * mass1 * v1After * v1After + 0.5 * mass2 * v2After * v2After).toFixed(3));
  const keLostJ = Number(Math.max(0, keBeforeJ - keAfterJ).toFixed(3));
  const impulseOn2Ns = Number((mass2 * (v2After - v2)).toFixed(3));

  return {
    pBefore,
    pAfter,
    keBeforeJ,
    keAfterJ,
    keLostJ,
    v1After: Number(v1After.toFixed(2)),
    v2After: Number(v2After.toFixed(2)),
    impulseOn2Ns,
  };
}

// ---------------------------------------------------------------------------
// 5. Fluids, Buoyancy Capstone P6.8 & Thermal Physics (Module 4 + Capstone)
// ---------------------------------------------------------------------------

export function evaluateFluidPressure(
  depthM: number,
  fluidDensityKgM3 = FRESH_WATER_DENSITY,
  surfacePressureKPa = 101.3
): { gaugePressureKPa: number; totalPressureKPa: number; atmospheres: number } {
  const d = Math.max(0, depthM);
  const gaugePa = fluidDensityKgM3 * GRAVITY_MS2 * d;
  const gaugePressureKPa = Number((gaugePa / 1000).toFixed(2));
  const totalPressureKPa = Number((surfacePressureKPa + gaugePressureKPa).toFixed(2));
  const atmospheres = Number((totalPressureKPa / 101.3).toFixed(2));
  return { gaugePressureKPa, totalPressureKPa, atmospheres };
}

export interface HullBuoyancyInput {
  hullLengthM: number; // default 2.0 m
  hullWidthM: number; // learner varies 0.4..2.0 m
  hullHeightM: number; // default 0.80 m
  hullShellMassKg: number; // default 40 kg
  payloadMassKg: number; // learner varies 20..400 kg
  minFreeboardM: number; // default 0.25 m
  fluidDensityKgM3?: number; // default 1000 (fresh water)
}

export interface HullBuoyancyResult {
  totalMassKg: number;
  weightN: number;
  hullVolumeM3: number;
  footprintAreaM2: number;
  displacedVolumeM3: number; // Volume of water displaced (capped at hullVolumeM3 if sunk)
  buoyantForceN: number;
  draftM: number; // Submerged depth below waterline (capped at hullHeightM if sunk)
  freeboardM: number; // Height of deck above waterline (0 if sunk)
  floats: boolean;
  meetsDeckSpec: boolean;
  statusLabel: 'Safe Freeboard' | 'Floats Too Low' | 'Sunk (Overloaded)';
}

export function evaluateHullBuoyancy(input: HullBuoyancyInput): HullBuoyancyResult {
  const rho = input.fluidDensityKgM3 ?? FRESH_WATER_DENSITY;
  const L = Math.max(0.2, input.hullLengthM);
  const W = Math.max(0.2, input.hullWidthM);
  const H = Math.max(0.2, input.hullHeightM);
  const totalMassKg = Math.max(1, input.hullShellMassKg + input.payloadMassKg);
  const weightN = Number((totalMassKg * GRAVITY_MS2).toFixed(1));
  const footprintAreaM2 = Number((L * W).toFixed(3));
  const hullVolumeM3 = Number((L * W * H).toFixed(3));

  const neededVolumeM3 = totalMassKg / rho;
  const floats = neededVolumeM3 <= hullVolumeM3 + 1e-9;
  const displacedVolumeM3 = Number(Math.min(neededVolumeM3, hullVolumeM3).toFixed(4));
  const draftM = Number(Math.min(neededVolumeM3 / footprintAreaM2, H).toFixed(3));
  const freeboardM = Number(Math.max(0, H - draftM).toFixed(3));
  const buoyantForceN = Number((rho * displacedVolumeM3 * GRAVITY_MS2).toFixed(1));
  const meetsDeckSpec = floats && freeboardM >= input.minFreeboardM - 1e-6;

  const statusLabel: HullBuoyancyResult['statusLabel'] = !floats
    ? 'Sunk (Overloaded)'
    : meetsDeckSpec
      ? 'Safe Freeboard'
      : 'Floats Too Low';

  return {
    totalMassKg: Number(totalMassKg.toFixed(1)),
    weightN,
    hullVolumeM3,
    footprintAreaM2,
    displacedVolumeM3,
    buoyantForceN,
    draftM,
    freeboardM,
    floats,
    meetsDeckSpec,
    statusLabel,
  };
}

export interface DualHullComparison {
  hullA: HullBuoyancyResult;
  hullB: HullBuoyancyResult;
  sameTotalMass: boolean;
  bothFloat: boolean;
  differentDepths: boolean;
  sameDisplacedVolume: boolean;
  challengeSolved: boolean;
  explanation: string;
}

export function evaluateDualHullChallenge(
  inputA: HullBuoyancyInput,
  inputB: HullBuoyancyInput
): DualHullComparison {
  const hullA = evaluateHullBuoyancy(inputA);
  const hullB = evaluateHullBuoyancy(inputB);
  const sameTotalMass = Math.abs(hullA.totalMassKg - hullB.totalMassKg) < 0.5;
  const bothFloat = hullA.floats && hullB.floats;
  const differentDepths = Math.abs(hullA.draftM - hullB.draftM) >= 0.04;
  const sameDisplacedVolume = Math.abs(hullA.displacedVolumeM3 - hullB.displacedVolumeM3) < 0.002;
  const challengeSolved = sameTotalMass && bothFloat && differentDepths && sameDisplacedVolume;

  let explanation: string;
  if (!bothFloat) {
    explanation = 'One hull sank! Widen the sunk hull or lower its payload so both hulls float cleanly.';
  } else if (!sameTotalMass) {
    explanation = `Match their total masses first: Hull A is ${hullA.totalMassKg} kg while Hull B is ${hullB.totalMassKg} kg.`;
  } else if (!differentDepths) {
    explanation = 'Both hulls have equal mass, but they float at nearly the same depth. Make one hull wider than the other!';
  } else {
    explanation = `Verified! Both ${hullA.totalMassKg} kg hulls require the exact same upward buoyant force (${hullA.weightN} N), so both displace ${hullA.displacedVolumeM3.toFixed(3)} m³ (${Math.round(hullA.displacedVolumeM3 * 1000)} L) of fresh water. The wider hull spreads that exact same volume across a larger base area (L×W), so it sits shallower (${Math.min(hullA.draftM, hullB.draftM).toFixed(2)} m vs ${Math.max(hullA.draftM, hullB.draftM).toFixed(2)} m)!`;
  }

  return {
    hullA,
    hullB,
    sameTotalMass,
    bothFloat,
    differentDepths,
    sameDisplacedVolume,
    challengeSolved,
    explanation,
  };
}

export function evaluateThermalMixing(
  massHotKg: number,
  tempHotC: number,
  massColdKg: number,
  tempColdC: number,
  cHotJPerKgC = 4186,
  cColdJPerKgC = 4186
): { equilibriumTempC: number; heatTransferredKJ: number } {
  const num = massHotKg * cHotJPerKgC * tempHotC + massColdKg * cColdJPerKgC * tempColdC;
  const den = Math.max(1, massHotKg * cHotJPerKgC + massColdKg * cColdJPerKgC);
  const tEq = num / den;
  const qJ = Math.abs(massHotKg * cHotJPerKgC * (tempHotC - tEq));
  return {
    equilibriumTempC: Number(tEq.toFixed(1)),
    heatTransferredKJ: Number((qJ / 1000).toFixed(1)),
  };
}

export function evaluateHeatingCurve(heatAddedKJ: number): {
  tempC: number;
  phase: 'Solid Ice' | 'Melting (Ice + Water)' | 'Liquid Water' | 'Boiling (Water + Steam)' | 'Steam';
} {
  // 1 kg of water starting at -20 °C:
  // Ice (-20 -> 0): 42 kJ | Melting plateau: 334 kJ (42..376) | Liquid (0 -> 100): 419 kJ (376..795) | Boiling plateau: 2260 kJ (795..3055)
  const q = Math.max(0, heatAddedKJ);
  if (q < 42) {
    return { tempC: Number((-20 + (q / 42) * 20).toFixed(1)), phase: 'Solid Ice' };
  }
  if (q <= 376) {
    return { tempC: 0, phase: 'Melting (Ice + Water)' };
  }
  if (q < 795) {
    return { tempC: Number((((q - 376) / 419) * 100).toFixed(1)), phase: 'Liquid Water' };
  }
  if (q <= 3055) {
    return { tempC: 100, phase: 'Boiling (Water + Steam)' };
  }
  return { tempC: Number((100 + ((q - 3055) / 200) * 100).toFixed(1)), phase: 'Steam' };
}

// ---------------------------------------------------------------------------
// 6. Oscillations, Waves, Sound & Optics (Module 5)
// ---------------------------------------------------------------------------

export function evaluateSpringOscillator(
  springK: number,
  massKg: number,
  amplitudeM: number,
  t: number
): { periodS: number; freqHz: number; xM: number; restoringForceN: number } {
  const k = Math.max(1, springK);
  const m = Math.max(0.1, massKg);
  const omega = Math.sqrt(k / m);
  const periodS = Number(((2 * Math.PI) / omega).toFixed(2));
  const freqHz = Number((1 / periodS).toFixed(2));
  const xM = Number((amplitudeM * Math.cos(omega * t)).toFixed(3));
  const restoringForceN = Number((-k * xM).toFixed(2));
  return { periodS, freqHz, xM, restoringForceN };
}

export function evaluateWaveSuperposition(
  amp1: number,
  amp2: number,
  phaseShiftDeg: number
): { resultantAmp: number; interferenceType: 'Constructive' | 'Destructive' | 'Partial' } {
  const rad = (phaseShiftDeg * Math.PI) / 180;
  const r = Math.sqrt(amp1 * amp1 + amp2 * amp2 + 2 * amp1 * amp2 * Math.cos(rad));
  const resultantAmp = Number(r.toFixed(2));
  const interferenceType =
    Math.abs(phaseShiftDeg % 360) <= 15 || Math.abs((phaseShiftDeg % 360) - 360) <= 15
      ? 'Constructive'
      : Math.abs((phaseShiftDeg % 360) - 180) <= 15
        ? 'Destructive'
        : 'Partial';
  return { resultantAmp, interferenceType };
}

export function evaluateSnellRefraction(
  incidentAngleDeg: number,
  n1: number,
  n2: number
): { reflectedAngleDeg: number; refractedAngleDeg: number | null; totalInternalReflection: boolean } {
  const theta1 = Math.max(0, Math.min(89, incidentAngleDeg));
  const sinTheta2 = (n1 / n2) * Math.sin((theta1 * Math.PI) / 180);
  if (sinTheta2 > 1) {
    return {
      reflectedAngleDeg: Number(theta1.toFixed(1)),
      refractedAngleDeg: null,
      totalInternalReflection: true,
    };
  }
  const theta2 = (Math.asin(sinTheta2) * 180) / Math.PI;
  return {
    reflectedAngleDeg: Number(theta1.toFixed(1)),
    refractedAngleDeg: Number(theta2.toFixed(1)),
    totalInternalReflection: false,
  };
}

// ---------------------------------------------------------------------------
// 7. Electricity, Magnetism, Induction & Starlight Spectra (Module 6)
// ---------------------------------------------------------------------------

export function evaluateCoulombForce(
  q1MicroC: number,
  q2MicroC: number,
  distanceM: number
): { forceN: number; interaction: 'Repulsive' | 'Attractive' | 'Zero' } {
  const r = Math.max(0.1, distanceM);
  const k = 8.99e9;
  const raw = (k * (q1MicroC * 1e-6) * (q2MicroC * 1e-6)) / (r * r);
  const forceN = Number(Math.abs(raw).toFixed(3));
  const interaction = raw === 0 ? 'Zero' : raw > 0 ? 'Repulsive' : 'Attractive';
  return { forceN, interaction };
}

export function evaluateSeriesParallelCircuit(
  voltageV: number,
  r1Ohm: number,
  r2Ohm: number,
  topology: 'series' | 'parallel'
): { rEqOhm: number; totalCurrentA: number; totalPowerW: number } {
  const r1 = Math.max(1, r1Ohm);
  const r2 = Math.max(1, r2Ohm);
  const rEq = topology === 'series' ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const totalCurrentA = voltageV / rEq;
  const totalPowerW = voltageV * totalCurrentA;
  return {
    rEqOhm: Number(rEq.toFixed(2)),
    totalCurrentA: Number(totalCurrentA.toFixed(3)),
    totalPowerW: Number(totalPowerW.toFixed(2)),
  };
}

export function evaluateInductionVoltage(
  coilTurns: number,
  magnetSpeedMs: number,
  fieldStrengthT: number
): { inducedVoltageV: number; currentDirection: 'Zero (No Change)' | 'Clockwise (+)' | 'Counter-Clockwise (−)' } {
  // Faraday scaling: V = -N * dPhi/dt (educational normalized factor 0.02 m^2)
  const v = Number((coilTurns * fieldStrengthT * magnetSpeedMs * 0.02).toFixed(2));
  const currentDirection =
    Math.abs(v) < 0.01 ? 'Zero (No Change)' : v > 0 ? 'Clockwise (+)' : 'Counter-Clockwise (−)';
  return { inducedVoltageV: v, currentDirection };
}

export interface ElementSpectrum {
  id: 'H' | 'He' | 'Na' | 'Fe';
  name: string;
  linesNm: number[]; // Characteristic visible wavelengths (nm, 400..700)
  colorHint: string;
}

export const ELEMENT_SPECTRA: ElementSpectrum[] = [
  { id: 'H', name: 'Hydrogen (H)', linesNm: [410, 434, 486, 656], colorHint: 'Balmer red 656 nm + cyan 486 nm' },
  { id: 'He', name: 'Helium (He)', linesNm: [447, 502, 588, 668], colorHint: 'Bright yellow 588 nm + blue 447 nm' },
  { id: 'Na', name: 'Sodium (Na)', linesNm: [589, 590], colorHint: 'Iconic yellow D-doublet at 589 nm' },
  { id: 'Fe', name: 'Iron (Fe)', linesNm: [438, 496, 527, 533], colorHint: 'Dense green-blue forest around 496–533 nm' },
];

export interface MysteryStarSpec {
  id: 'vega-h' | 'sol-na' | 'helium-giant' | 'iron-core';
  starName: string;
  elementsPresent: ('H' | 'He' | 'Na' | 'Fe')[];
  darkLinesNm: number[];
  story: string;
}

export const MYSTERY_STARS: Record<MysteryStarSpec['id'], MysteryStarSpec> = {
  'vega-h': {
    id: 'vega-h',
    starName: 'Star Vega-Alpha (A-Type)',
    elementsPresent: ['H', 'He'],
    darkLinesNm: [410, 434, 447, 486, 502, 588, 656, 668],
    story: 'Strong Balmer lines at 486 nm & 656 nm plus Helium 588 nm reveal a hot Hydrogen–Helium atmosphere.',
  },
  'sol-na': {
    id: 'sol-na',
    starName: 'Star Sol-Twin (G-Type)',
    elementsPresent: ['H', 'Na', 'Fe'],
    darkLinesNm: [410, 434, 438, 486, 496, 527, 533, 589, 590, 656],
    story: 'Like our Sun, this second-generation star carries Hydrogen plus Sodium (589 nm) and Iron forged in older supernovae.',
  },
  'helium-giant': {
    id: 'helium-giant',
    starName: 'Blue Giant Rigel-Beta',
    elementsPresent: ['He'],
    darkLinesNm: [447, 502, 588, 668],
    story: 'Prominent Helium lines at 447, 502, 588, and 668 nm dominate this scorching blue star.',
  },
  'iron-core': {
    id: 'iron-core',
    starName: 'Metal-Rich Dwarf Kepler-X',
    elementsPresent: ['H', 'Fe'],
    darkLinesNm: [410, 434, 438, 486, 496, 527, 533, 656],
    story: 'Hydrogen lines paired with Iron absorption bands prove this star formed from supernova-enriched gas.',
  },
};

export function checkStarSpectrumMatch(
  starId: MysteryStarSpec['id'],
  selectedElements: ('H' | 'He' | 'Na' | 'Fe')[]
): { exactMatch: boolean; missing: string[]; extra: string[] } {
  const star = MYSTERY_STARS[starId];
  const expected = new Set(star.elementsPresent);
  const chosen = new Set(selectedElements);
  const missing = star.elementsPresent.filter((el) => !chosen.has(el));
  const extra = selectedElements.filter((el) => !expected.has(el));
  return { exactMatch: missing.length === 0 && extra.length === 0, missing, extra };
}
