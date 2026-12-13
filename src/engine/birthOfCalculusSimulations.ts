/**
 * Pure, deterministic mathematical & historical physics simulation evaluators
 * for Odyssey's "The Birth of Calculus" 3D curriculum room (MC.1 – MC.5, 10 labs):
 *
 *   MC.1 — Zeno's Halving Room & Achilles:
 *          • Lab 1A: Room-Crossing Halving Clock & Finite Limit Wall
 *          • Lab 1B: Achilles vs. Tortoise Camera Microscope
 *   MC.2 — Zeno's Frozen Arrow & the 0/0 Motion Crisis:
 *          • Lab 2A: Zeno's Strobe-Shutter Arrow Bench
 *          • Lab 2B: Curve-Flattening Zoom Microscope
 *   MC.3 — Newton's 1666 Plague Year:
 *          • Lab 3A: Newton's Fluxion Ramp Speedometer (Galileo y = t², moment o → 0)
 *          • Lab 3B: Woolsthorpe Apple-to-Moon 1/r² Drop & Kepler Ellipse Prover
 *   MC.4 — Leibniz's Masterpiece & the Royal Society Feud:
 *          • Lab 4A: Leibniz's Characteristic Triangle (dy/dx) & Ribbon Sum (∫ y dx)
 *          • Lab 4B: Priority Feud Timeline & Linked-Gear Chain Rule Translator
 *   MC.5 — The 2,000-Year Climax:
 *          • Lab 5A: Archimedes' Exhaustion Polygon Forge vs. 2-Line Antiderivative
 *          • Lab 5B: Synchronized Slope–Area Inverse Machine (FTC Parts 1 & 2)
 */

function clampNum(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

// ============================================================================
// LAB 1A — Zeno's Room-Crossing Halving Clock (Dichotomy Limit Explorer)
// ============================================================================

export type ZenoTimingMode = 'halving-time' | 'equal-pause';

export interface ZenoHalvingSlice {
  stepIndex: number;
  distanceFractionLabel: string;
  distanceSlice: number;
  cumulativeDistance: number;
  timeSliceSec: number;
  cumulativeTimeSec: number;
}

export interface ZenoRoomHalvingState {
  stepsN: number;
  timingMode: ZenoTimingMode;
  slices: ZenoHalvingSlice[];
  cumulativeDistanceRooms: number;
  remainingRoomGap: number;
  cumulativeTimeSec: number;
  distanceLimitRooms: number;
  timeLimitSec: number | null; // 2.0 s for halving-time, null (diverges to ∞) for equal-pause
  verdictText: string;
}

export function evaluateZenoRoomHalving(
  rawStepsN: number,
  timingMode: ZenoTimingMode
): ZenoRoomHalvingState {
  const stepsN = Math.round(clampNum(rawStepsN, 1, 12));
  const slices: ZenoHalvingSlice[] = [];
  let cumDist = 0;
  let cumTime = 0;

  for (let i = 1; i <= stepsN; i++) {
    const denom = Math.pow(2, i);
    const distSlice = 1 / denom;
    // Steady walking speed = 0.5 rooms/sec -> first half-room takes 1.0 s, next quarter takes 0.5 s, etc.
    const timeSlice =
      timingMode === 'halving-time' ? 1 / Math.pow(2, i - 1) : 1.0;
    cumDist += distSlice;
    cumTime += timeSlice;

    slices.push({
      stepIndex: i,
      distanceFractionLabel: `1/${denom}`,
      distanceSlice: distSlice,
      cumulativeDistance: cumDist,
      timeSliceSec: timeSlice,
      cumulativeTimeSec: cumTime,
    });
  }

  const remainingRoomGap = Math.pow(0.5, stepsN);
  const verdictText =
    timingMode === 'halving-time'
      ? `After ${stepsN} halving step${stepsN > 1 ? 's' : ''}, you cover ${(cumDist * 100).toFixed(2)}% of the room in ${cumTime.toFixed(3)} s—squeezing up against the exact finite limit of 2.000 seconds!`
      : `If every tiny step required a fixed 1.0 s pause, ${stepsN} steps already burn ${cumTime.toFixed(1)} s (1 + 1 + 1 + … → ∞). Steady motion shrinks the time slices alongside the distance slices!`;

  return {
    stepsN,
    timingMode,
    slices,
    cumulativeDistanceRooms: cumDist,
    remainingRoomGap,
    cumulativeTimeSec: cumTime,
    distanceLimitRooms: 1.0,
    timeLimitSec: timingMode === 'halving-time' ? 2.0 : null,
    verdictText,
  };
}

// ============================================================================
// LAB 1B — Achilles vs. the Tortoise Camera Microscope
// ============================================================================

export type AchillesClockMode = 'zeno-stages' | 'real-clock';

export interface ZenoAchillesRaceState {
  mode: AchillesClockMode;
  stageK: number;
  elapsedSec: number;
  achillesMeters: number;
  tortoiseMeters: number;
  gapMeters: number;
  hasOvertaken: boolean;
  limitTimeSec: number;
  limitPositionMeters: number;
  stageTimeSlices: { stage: number; durationSec: number; achillesEndM: number }[];
}

export function evaluateZenoAchillesRace(
  mode: AchillesClockMode,
  rawParam: number
): ZenoAchillesRaceState {
  // Achilles runs at 10 m/s from x = 0; Tortoise crawls at 2 m/s from x = 80 m head start.
  // Speed ratio r = 2 / 10 = 0.2 (1/5).
  // Exact limit overtake: 10 * t = 80 + 2 * t => 8 * t = 80 => t* = 10.000 s, x* = 100.000 m!
  const vA = 10;
  const vT = 2;
  const headStart = 80;
  const limitTimeSec = headStart / (vA - vT); // 10.0 s
  const limitPositionMeters = vA * limitTimeSec; // 100.0 m

  const stageTimeSlices: { stage: number; durationSec: number; achillesEndM: number }[] = [];
  let accT = 0;
  for (let s = 1; s <= 6; s++) {
    const dt = 8 * Math.pow(0.2, s - 1);
    accT += dt;
    stageTimeSlices.push({
      stage: s,
      durationSec: dt,
      achillesEndM: vA * accT,
    });
  }

  if (mode === 'zeno-stages') {
    const stageK = Math.round(clampNum(rawParam, 0, 6));
    // Sum of geometric catch-up times: 8 * (1 - 0.2^k) / (1 - 0.2) = 10 * (1 - 0.2^k)
    const elapsedSec = stageK === 0 ? 0 : limitTimeSec * (1 - Math.pow(0.2, stageK));
    const achillesMeters = vA * elapsedSec;
    const tortoiseMeters = headStart + vT * elapsedSec;
    return {
      mode,
      stageK,
      elapsedSec,
      achillesMeters,
      tortoiseMeters,
      gapMeters: Math.max(0, tortoiseMeters - achillesMeters),
      hasOvertaken: false,
      limitTimeSec,
      limitPositionMeters,
      stageTimeSlices,
    };
  }

  const elapsedSec = Number(clampNum(rawParam, 0, 12).toFixed(2));
  const achillesMeters = vA * elapsedSec;
  const tortoiseMeters = headStart + vT * elapsedSec;
  return {
    mode,
    stageK: elapsedSec >= limitTimeSec ? 6 : Math.max(0, Math.floor(elapsedSec / 2)),
    elapsedSec,
    achillesMeters,
    tortoiseMeters,
    gapMeters: tortoiseMeters - achillesMeters,
    hasOvertaken: elapsedSec > limitTimeSec + 1e-6,
    limitTimeSec,
    limitPositionMeters,
    stageTimeSlices,
  };
}

// ============================================================================
// LAB 2A — Zeno's Strobe-Shutter Arrow Bench
// ============================================================================

export interface ZenoStrobeArrowState {
  t0Sec: number;
  deltaTSec: number;
  isFrozenZero: boolean;
  xStartMeters: number;
  xEndMeters: number;
  deltaXMeters: number;
  averageSpeedMps: number | null;
  exactLimitSpeedMps: number;
  errorFromLimitMps: number | null;
  formulaSummary: string;
}

/** Flight curve x(t) = 3t² + 6t (meters), so exact instantaneous speed v(t) = 6t + 6 (m/s). */
export function arrowPositionMeters(tSec: number): number {
  return 3 * tSec * tSec + 6 * tSec;
}

export function arrowInstantSpeedMps(tSec: number): number {
  return 6 * tSec + 6;
}

export function evaluateZenoStrobeArrow(
  rawT0Sec: number,
  rawDeltaTSec: number,
  isFrozenZero: boolean
): ZenoStrobeArrowState {
  const t0Sec = Number(clampNum(rawT0Sec, 0.5, 3.5).toFixed(2));
  const exactLimitSpeedMps = arrowInstantSpeedMps(t0Sec);
  const xStartMeters = arrowPositionMeters(t0Sec);

  if (isFrozenZero || rawDeltaTSec <= 0) {
    return {
      t0Sec,
      deltaTSec: 0,
      isFrozenZero: true,
      xStartMeters,
      xEndMeters: xStartMeters,
      deltaXMeters: 0,
      averageSpeedMps: null,
      exactLimitSpeedMps,
      errorFromLimitMps: null,
      formulaSummary: 'Δx / Δt = 0.000 m / 0.000 s → Undefined (Zeno’s Frozen Instant Trap!)',
    };
  }

  const deltaTSec = Number(clampNum(rawDeltaTSec, 0.005, 1.0).toFixed(3));
  const xEndMeters = arrowPositionMeters(t0Sec + deltaTSec);
  const deltaXMeters = xEndMeters - xStartMeters;
  const averageSpeedMps = deltaXMeters / deltaTSec; // Exact algebra: 6*t0 + 6 + 3*deltaT
  const errorFromLimitMps = averageSpeedMps - exactLimitSpeedMps;

  return {
    t0Sec,
    deltaTSec,
    isFrozenZero: false,
    xStartMeters,
    xEndMeters,
    deltaXMeters,
    averageSpeedMps,
    exactLimitSpeedMps,
    errorFromLimitMps,
    formulaSummary: `Δx / Δt = ${deltaXMeters.toFixed(3)} m / ${deltaTSec.toFixed(3)} s = ${averageSpeedMps.toFixed(3)} m/s (Limit: ${exactLimitSpeedMps.toFixed(2)} m/s)`,
  };
}

// ============================================================================
// LAB 2B — Curve-Flattening Zoom Microscope (Local Linearity)
// ============================================================================

export type ZenoZoomLevel = 1 | 5 | 25 | 100;

export interface ZenoCurveZoomState {
  t0Sec: number;
  zoomFactor: ZenoZoomLevel;
  halfWindowSec: number;
  xCenterMeters: number;
  tangentSlopeMps: number;
  linearRiseMeters: number;
  quadraticSagMeters: number;
  curvatureDeviationPct: number;
  samples: { uNorm: number; curveNormY: number; tangentNormY: number }[];
}

export function evaluateZenoCurveZoom(
  rawT0Sec: number,
  zoomFactor: ZenoZoomLevel
): ZenoCurveZoomState {
  const t0Sec = Number(clampNum(rawT0Sec, 1.0, 3.0).toFixed(2));
  const halfWindowSec = 1.0 / zoomFactor;
  const xCenterMeters = arrowPositionMeters(t0Sec);
  const tangentSlopeMps = arrowInstantSpeedMps(t0Sec);
  const linearRiseMeters = tangentSlopeMps * halfWindowSec;
  const quadraticSagMeters = 3 * halfWindowSec * halfWindowSec;
  const curvatureDeviationPct = (quadraticSagMeters / linearRiseMeters) * 100;

  // Normalized local microscope coordinates u ∈ [-1, 1] so learner sees curve flatten onto tangent!
  const verticalHalfSpan = Math.max(0.001, linearRiseMeters * 1.35);
  const samples: { uNorm: number; curveNormY: number; tangentNormY: number }[] = [];
  for (let i = -10; i <= 10; i++) {
    const u = i / 10;
    const dt = u * halfWindowSec;
    const trueDx = tangentSlopeMps * dt + 3 * dt * dt;
    const tanDx = tangentSlopeMps * dt;
    samples.push({
      uNorm: u,
      curveNormY: trueDx / verticalHalfSpan,
      tangentNormY: tanDx / verticalHalfSpan,
    });
  }

  return {
    t0Sec,
    zoomFactor,
    halfWindowSec,
    xCenterMeters,
    tangentSlopeMps,
    linearRiseMeters,
    quadraticSagMeters,
    curvatureDeviationPct,
    samples,
  };
}

// ============================================================================
// LAB 3A — Newton's Fluxion Ramp Speedometer (Woolsthorpe 1665–1666)
// ============================================================================

export interface NewtonFluxionRampState {
  tSec: number;
  momentO: number;
  fluentY: number; // y = t²
  exactFluxionYDot: number; // ẏ = 2t
  newtonMomentRatio: number; // [(t + o)² − t²] / o = 2t + o
  vanishingRemainderO: number;
  secondFluxionAccel: number; // ÿ = 2
  expansionEquation: string;
}

export function evaluateNewtonFluxionRamp(
  rawTSec: number,
  rawMomentO: number
): NewtonFluxionRampState {
  const tSec = Number(clampNum(rawTSec, 0, 4).toFixed(2));
  const momentO = Number(clampNum(rawMomentO, 0.001, 1.0).toFixed(3));
  const fluentY = tSec * tSec;
  const exactFluxionYDot = 2 * tSec;
  const newtonMomentRatio = 2 * tSec + momentO;

  return {
    tSec,
    momentO,
    fluentY,
    exactFluxionYDot,
    newtonMomentRatio,
    vanishingRemainderO: momentO,
    secondFluxionAccel: 2,
    expansionEquation: `[(t + o)² − t²] / o = 2t + o = ${exactFluxionYDot.toFixed(2)} + ${momentO.toFixed(3)} = ${newtonMomentRatio.toFixed(3)}`,
  };
}

// ============================================================================
// LAB 3B — Woolsthorpe Apple-to-Moon 1/r² Drop & Kepler Ellipse Prover
// ============================================================================

export type GravityPowerLaw = 1 | 2 | 3;

export interface NewtonAppleMoonOrbitState {
  gravityPower: GravityPowerLaw;
  speedScale: number;
  appleDrop1SecMeters: number;
  dilutionFactorAt60Re: number;
  predictedMoonDrop1SecMm: number;
  observedMoonDrop1SecMm: number;
  matchesLunarObservation: boolean;
  orbitClassification: 'closed-kepler-ellipse' | 'precessing-rosette' | 'unstable-spiral-or-escape';
  orbitVerdict: string;
  orbitPoints: { x: number; y: number }[];
}

export function evaluateNewtonAppleMoonOrbit(
  gravityPower: GravityPowerLaw,
  rawSpeedScale: number
): NewtonAppleMoonOrbitState {
  const speedScale = Number(clampNum(rawSpeedScale, 0.72, 1.18).toFixed(2));
  const appleDrop1SecMeters = 4.9; // ½ g (1 s)² at Earth's surface (1 R_E)
  const lunarDistanceRe = 60;
  const dilutionFactorAt60Re = Math.pow(lunarDistanceRe, gravityPower);
  const predictedMoonDrop1SecMm = (appleDrop1SecMeters * 1000) / dilutionFactorAt60Re;
  const observedMoonDrop1SecMm = (4.9 * 1000) / 3600; // 1.3611 mm

  // Symplectic Velocity-Verlet orbit trace in normalized lunar units (r0 = 1, GM = 1)
  let x = 1.0;
  let y = 0.0;
  let vx = 0.0;
  let vy = speedScale;
  const dt = 0.035;
  const steps = 260;
  const orbitPoints: { x: number; y: number }[] = [{ x, y }];

  const accel = (px: number, py: number) => {
    const r = Math.max(0.18, Math.hypot(px, py));
    // Force magnitude F = 1 / r^gravityPower => acceleration components -px / r^(p + 1)
    const denom = Math.pow(r, gravityPower + 1);
    return { ax: -px / denom, ay: -py / denom };
  };

  let crashedOrEscaped = false;
  for (let i = 0; i < steps; i++) {
    const a0 = accel(x, y);
    const nextX = x + vx * dt + 0.5 * a0.ax * dt * dt;
    const nextY = y + vy * dt + 0.5 * a0.ay * dt * dt;
    const a1 = accel(nextX, nextY);
    vx += 0.5 * (a0.ax + a1.ax) * dt;
    vy += 0.5 * (a0.ay + a1.ay) * dt;
    x = nextX;
    y = nextY;

    const rNow = Math.hypot(x, y);
    if (rNow < 0.2 || rNow > 2.8) {
      crashedOrEscaped = true;
      orbitPoints.push({ x, y });
      break;
    }
    if (i % 2 === 0) {
      orbitPoints.push({ x, y });
    }
  }

  let orbitClassification: NewtonAppleMoonOrbitState['orbitClassification'];
  let orbitVerdict: string;
  if (gravityPower === 2 && !crashedOrEscaped) {
    orbitClassification = 'closed-kepler-ellipse';
    orbitVerdict =
      'Exact 1/r² Inverse-Square Law: Moon drops 1.36 mm/s (4.90 m ÷ 60²) and closes cleanly into a repeating Kepler ellipse!';
  } else if (gravityPower === 1 && !crashedOrEscaped) {
    orbitClassification = 'precessing-rosette';
    orbitVerdict =
      '1/r Gravity (too strong at 60 R_E → 81.7 mm/s drop): Orbit refuses to close into a Kepler ellipse, weaving a precessing rosette!';
  } else {
    orbitClassification = 'unstable-spiral-or-escape';
    orbitVerdict =
      '1/r³ Gravity (too weak at 60 R_E → 0.023 mm/s drop): Any slight nudge from a circle spirals inward or flies off into deep space!';
  }

  return {
    gravityPower,
    speedScale,
    appleDrop1SecMeters,
    dilutionFactorAt60Re,
    predictedMoonDrop1SecMm,
    observedMoonDrop1SecMm,
    matchesLunarObservation: gravityPower === 2,
    orbitClassification,
    orbitVerdict,
    orbitPoints,
  };
}

// ============================================================================
// LAB 4A — Leibniz's Characteristic Triangle (dy/dx) & Ribbon Sum (∫ y dx)
// ============================================================================

export type CalculusNotationStyle = 'leibniz' | 'newton';

export interface LeibnizTriangleSumState {
  x0: number;
  dx: number;
  notation: CalculusNotationStyle;
  y0: number;
  deltaYActual: number;
  dyTangent: number;
  exactSlope: number;
  secantSlope: number;
  riemannRibbonSum: number;
  exactIntegralZeroToThree: number;
  ribbons: { xLeft: number; width: number; height: number }[];
  slopeExpression: string;
  areaExpression: string;
}

/** Smooth rising curve y(x) = 0.25x³ + 0.5x + 0.5 on [0, 3]; exact ∫_0^3 y dx = 8.8125. */
export function leibnizCurveY(x: number): number {
  return 0.25 * x * x * x + 0.5 * x + 0.5;
}

export function leibnizCurveSlope(x: number): number {
  return 0.75 * x * x + 0.5;
}

export function evaluateLeibnizCharacteristicTriangle(
  rawX0: number,
  rawDx: number,
  notation: CalculusNotationStyle
): LeibnizTriangleSumState {
  const x0 = Number(clampNum(rawX0, 0.4, 2.4).toFixed(2));
  const dx = Number(clampNum(rawDx, 0.1, 0.75).toFixed(2));
  const y0 = leibnizCurveY(x0);
  const exactSlope = leibnizCurveSlope(x0);
  const deltaYActual = leibnizCurveY(x0 + dx) - y0;
  const dyTangent = exactSlope * dx;
  const secantSlope = deltaYActual / dx;

  // Build midpoint summation ribbons across [0, 3] using slice width dx
  const count = Math.max(4, Math.round(3 / dx));
  const stepW = 3 / count;
  const ribbons: { xLeft: number; width: number; height: number }[] = [];
  let riemannRibbonSum = 0;
  for (let i = 0; i < count; i++) {
    const xL = i * stepW;
    const h = leibnizCurveY(xL + stepW * 0.5);
    ribbons.push({ xLeft: xL, width: stepW, height: h });
    riemannRibbonSum += h * stepW;
  }

  const exactIntegralZeroToThree = 0.0625 * 81 + 0.25 * 9 + 0.5 * 3; // 8.8125

  const slopeExpression =
    notation === 'leibniz'
      ? `dy / dx = ${exactSlope.toFixed(3)}   (Δy / Δx = ${secantSlope.toFixed(3)})`
      : `ẏ / ẋ = ${exactSlope.toFixed(3)}   (fluxion ratio at fluent x = ${x0.toFixed(2)})`;

  const areaExpression =
    notation === 'leibniz'
      ? `∫₀³ y dx ≈ ∑ y·Δx = ${riemannRibbonSum.toFixed(3)}   (Exact Summa: ${exactIntegralZeroToThree.toFixed(4)})`
      : `Fluent of y on [0, 3] ≈ ${riemannRibbonSum.toFixed(3)}   (Exact: ${exactIntegralZeroToThree.toFixed(4)})`;

  return {
    x0,
    dx,
    notation,
    y0,
    deltaYActual,
    dyTangent,
    exactSlope,
    secantSlope,
    riemannRibbonSum,
    exactIntegralZeroToThree,
    ribbons,
    slopeExpression,
    areaExpression,
  };
}

// ============================================================================
// LAB 4B — Royal Society Priority Feud & Linked-Gear Chain Rule Translator
// ============================================================================

export type FeudEraId =
  | '1666-woolsthorpe'
  | '1675-paris'
  | '1684-print'
  | '1712-royalsociety';

export interface FeudMilestoneInfo {
  id: FeudEraId;
  yearLabel: string;
  headline: string;
  historicalDetail: string;
  notationImpact: string;
}

export const FEUD_MILESTONES: Record<FeudEraId, FeudMilestoneInfo> = {
  '1666-woolsthorpe': {
    id: '1666-woolsthorpe',
    yearLabel: '1666 · Woolsthorpe',
    headline: 'Newton Invents Fluxions—Then Locks His Notebooks Away',
    historicalDetail:
      'At age 23 during the plague closure, Newton works out tangents, areas, and inverse-square orbits in private manuscripts (De Analysi), fearing public controversy too much to publish.',
    notationImpact:
      'Dot notation ẏ works cleanly for time derivatives in mechanics, but hides which variable you are differentiating with respect to.',
  },
  '1675-paris': {
    id: '1675-paris',
    yearLabel: 'Nov 11, 1675 · Paris',
    headline: 'Leibniz Draws the First ∫ y dx Sign by Candlelight',
    historicalDetail:
      'Studying Pascal’s triangle of tiny chords in Paris, German diplomat Gottfried Leibniz writes "Utile erit scribi ∫ pro omnia"—replacing "all of" with an elongated S for Summa!',
    notationImpact:
      'Explicit dx and dy differentials turn the Chain Rule dy/dx = (dy/du)·(du/dx) and u-substitution into self-guiding algebra.',
  },
  '1684-print': {
    id: '1684-print',
    yearLabel: '1684 & 1687 · First Print',
    headline: 'Leibniz Publishes First; Newton Unveils Principia',
    historicalDetail:
      'Leibniz publishes the world’s first calculus paper (Nova Methodus, 1684). Three years later Newton publishes Principia (1687), recast largely in classical Greek geometry!',
    notationImpact:
      'On the Continent, the Bernoulli brothers and Euler adopt Leibniz’s dy/dx and ∫ immediately, solving Mechanics, Optics, and Vibrating Strings.',
  },
  '1712-royalsociety': {
    id: '1712-royalsociety',
    yearLabel: '1712 · Royal Society Verdict',
    headline: 'Newton Secretly Writes the Committee Report Against Leibniz',
    historicalDetail:
      'When Leibniz appeals to London’s Royal Society for a fair hearing, Society President Isaac Newton appoints the committee and secretly drafts Commercium Epistolicum himself!',
    notationImpact:
      'Poetic justice: loyal British mathematicians boycott dy/dx for a century and stall out, while Continental science surges ahead on Leibniz’s symbols.',
  },
};

export interface LeibnizFeudGearsState {
  milestone: FeudMilestoneInfo;
  duDx: number;
  dyDu: number;
  totalDyDx: number;
  inputTurnsPerSec: number;
  middleWheelRpmEquiv: number;
  outputLiftMetersPerSec: number;
  leibnizChainFormula: string;
  newtonChainFormula: string;
}

export function evaluateLeibnizFeudAndGears(
  eraId: FeudEraId,
  rawDuDx: number,
  rawDyDu: number
): LeibnizFeudGearsState {
  const duDx = Number(clampNum(rawDuDx, 0.5, 4.0).toFixed(1));
  const dyDu = Number(clampNum(rawDyDu, 0.5, 4.0).toFixed(1));
  const totalDyDx = Number((duDx * dyDu).toFixed(2));
  const inputTurnsPerSec = 2;
  const middleWheelRpmEquiv = Number((inputTurnsPerSec * duDx).toFixed(2));
  const outputLiftMetersPerSec = Number((inputTurnsPerSec * totalDyDx).toFixed(2));

  return {
    milestone: FEUD_MILESTONES[eraId],
    duDx,
    dyDu,
    totalDyDx,
    inputTurnsPerSec,
    middleWheelRpmEquiv,
    outputLiftMetersPerSec,
    leibnizChainFormula: `dy/dx = (dy/du) · (du/dx) = (${dyDu.toFixed(1)} m/turn) × (${duDx.toFixed(1)} turns/crank) = ${totalDyDx.toFixed(2)} m/crank`,
    newtonChainFormula: `ẏ = y′(u) · u̇ = (${dyDu.toFixed(1)}) · (${middleWheelRpmEquiv.toFixed(1)}) = ${outputLiftMetersPerSec.toFixed(2)} m/s`,
  };
}

// ============================================================================
// LAB 5A — Archimedes' Exhaustion Polygon Forge vs. 2-Line Antiderivative
// ============================================================================

export interface ArchimedesTriangleSpec {
  layer: number;
  points: [[number, number], [number, number], [number, number]];
  area: number;
}

export interface ArchimedesPolygonForgeState {
  layerDepthK: number;
  showAntiderivativeShortcut: boolean;
  triangleCount: number;
  triangles: ArchimedesTriangleSpec[];
  layerAreas: number[];
  exhaustionArea: number;
  exactParabolicArea: number;
  remainingGapArea: number;
  pctExhausted: number;
}

/** Parabolic arch y = 4 − x² on [−2, 2], exact area = 32/3 ≈ 10.6667. */
export function archimedesArchY(x: number): number {
  return 4 - x * x;
}

export function evaluateArchimedesPolygonForge(
  rawLayerDepthK: number,
  showAntiderivativeShortcut: boolean
): ArchimedesPolygonForgeState {
  const layerDepthK = Math.round(clampNum(rawLayerDepthK, 0, 4));
  const triangles: ArchimedesTriangleSpec[] = [];
  const layerAreas: number[] = [];

  // Layer 0 master triangle: (-2, 0), (0, 4), (2, 0) -> area = 8
  function subdivide(xL: number, xR: number, currentLayer: number) {
    const xM = 0.5 * (xL + xR);
    const pL: [number, number] = [xL, archimedesArchY(xL)];
    const pM: [number, number] = [xM, archimedesArchY(xM)];
    const pR: [number, number] = [xR, archimedesArchY(xR)];

    // Shoelace formula for exact triangle area
    const area =
      0.5 *
      Math.abs(
        pL[0] * (pM[1] - pR[1]) +
          pM[0] * (pR[1] - pL[1]) +
          pR[0] * (pL[1] - pM[1])
      );

    triangles.push({
      layer: currentLayer,
      points: [pL, pM, pR],
      area,
    });
    layerAreas[currentLayer] = (layerAreas[currentLayer] ?? 0) + area;

    if (currentLayer < layerDepthK) {
      subdivide(xL, xM, currentLayer + 1);
      subdivide(xM, xR, currentLayer + 1);
    }
  }

  subdivide(-2, 2, 0);

  const exactParabolicArea = 32 / 3; // 10.6666667
  const exhaustionArea = layerAreas.reduce((acc, v) => acc + v, 0);
  const remainingGapArea = Math.max(0, exactParabolicArea - exhaustionArea);
  const pctExhausted = (exhaustionArea / exactParabolicArea) * 100;

  return {
    layerDepthK,
    showAntiderivativeShortcut,
    triangleCount: triangles.length, // 2^(k+1) - 1 -> 1, 3, 7, 15, 31
    triangles,
    layerAreas,
    exhaustionArea,
    exactParabolicArea,
    remainingGapArea,
    pctExhausted,
  };
}

// ============================================================================
// LAB 5B — Synchronized Slope–Area Inverse Machine (Fundamental Theorem)
// ============================================================================

export type FtcMachineCurveId = 'galileo-ramp' | 'parabola' | 'wave';

export interface FtcSlopeAreaMachineState {
  curveId: FtcMachineCurveId;
  curveLabel: string;
  rateFormula: string;
  areaFormula: string;
  wallX: number;
  heightFx: number;
  accumulatedAreaAx: number;
  areaTangentSlopeApx: number;
  sliverDx: number;
  sliverAreaDa: number;
  maxRateY: number;
  maxAreaY: number;
  samples: { t: number; ft: number; at: number }[];
}

export function evaluateFtcSlopeAreaMachine(
  curveId: FtcMachineCurveId,
  rawWallX: number
): FtcSlopeAreaMachineState {
  const wallX = Number(clampNum(rawWallX, 0, 3).toFixed(2));
  const sliverDx = 0.12;

  let curveLabel: string;
  let rateFormula: string;
  let areaFormula: string;
  let evalF: (t: number) => number;
  let evalA: (t: number) => number;
  let maxRateY: number;
  let maxAreaY: number;

  switch (curveId) {
    case 'galileo-ramp':
      curveLabel = 'Galileo Speed Ramp';
      rateFormula = 'f(x) = 2x';
      areaFormula = 'A(x) = ∫₀ˣ 2t dt = x²';
      evalF = (t) => 2 * t;
      evalA = (t) => t * t;
      maxRateY = 6.5;
      maxAreaY = 9.5;
      break;
    case 'parabola':
      curveLabel = 'Quadratic Curve';
      rateFormula = 'f(x) = x²';
      areaFormula = 'A(x) = ∫₀ˣ t² dt = x³ / 3';
      evalF = (t) => t * t;
      evalA = (t) => (t * t * t) / 3;
      maxRateY = 9.5;
      maxAreaY = 9.5;
      break;
    case 'wave':
      curveLabel = 'Harmonic Wave';
      rateFormula = 'f(x) = sin(x) + 1.5';
      areaFormula = 'A(x) = (1 − cos x) + 1.5x';
      evalF = (t) => Math.sin(t) + 1.5;
      evalA = (t) => 1 - Math.cos(t) + 1.5 * t;
      maxRateY = 3.0;
      maxAreaY = 7.0;
      break;
  }

  const heightFx = evalF(wallX);
  const accumulatedAreaAx = evalA(wallX);
  const areaTangentSlopeApx = heightFx; // Exact FTC Part 1 identity: d/dx [∫_0^x f(t) dt] = f(x)!
  const sliverAreaDa = heightFx * sliverDx;

  const samples: { t: number; ft: number; at: number }[] = [];
  const sampleCount = 36;
  for (let i = 0; i <= sampleCount; i++) {
    const t = (3 * i) / sampleCount;
    samples.push({
      t,
      ft: evalF(t),
      at: evalA(t),
    });
  }

  return {
    curveId,
    curveLabel,
    rateFormula,
    areaFormula,
    wallX,
    heightFx,
    accumulatedAreaAx,
    areaTangentSlopeApx,
    sliverDx,
    sliverAreaDa,
    maxRateY,
    maxAreaY,
    samples,
  };
}
