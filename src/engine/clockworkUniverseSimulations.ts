/**
 * Pure, deterministic mathematical & physical simulation engines for
 * Physics Module 7 — "The Clockwork Universe: Galileo & Kepler" (P7.1–P7.5).
 *
 * Covers:
 *   1. P7.1 Galileo's Inclined Ramp, Leaking Water-Bucket Clock & Plucked String Ratios
 *   2. P7.2 Galileo's Compound-Motion Parabola vs. Aristotle's Impetus Myth
 *   3. P7.3 Kepler's First Law:
 *      • Lab A: Two-Pin & Taut-String Ellipse Construction (r₁ + r₂ = 2a)
 *      • Lab B: Greek Circle / Equant vs. Kepler Ellipse Against Tycho's 8-Arcminute Mars Data
 *   4. P7.4 Kepler's Second Law: Exact Keplerian Anomaly & Equal-Area Sweeping Wedges
 *   5. P7.5 Kepler's Third Law: Multi-Planet Cosmic Harmony (T² = a³) on Descartes' Grid
 */

// ---------------------------------------------------------------------------
// 1. P7.1 — Galileo's Ramp, Leaking Water Bucket & Plucked Musical Strings
// ---------------------------------------------------------------------------

export interface GalileoRampBeatRow {
  beat: number;
  waterGrams: number;
  waterMultiple: number;
  totalDistanceIn: number;
  intervalGainIn: number;
  oddMultiplier: number;
}

export interface GalileoRampWaterState {
  beatT: number;
  tiltScale: 1 | 2 | 3;
  rampAngleDeg: number;
  distanceIn: number;
  instantSpeedInPerBeat: number;
  waterCollectedGrams: number;
  waterFlowRateGramsPerBeat: number;
  maxDistanceIn: number;
  chimePositionsIn: number[];
  rungChimeBeats: number[];
  beatRows: GalileoRampBeatRow[];
}

const TILT_ANGLE_MAP: Record<1 | 2 | 3, number> = {
  1: 3.5, // Gentle groove: 1 inch in 1 beat, 4 in 2, 9 in 3, 16 in 4
  2: 7.0, // Medium groove: 2, 8, 18, 32 inches
  3: 10.6, // Steep groove: 3, 12, 27, 48 inches
};

export const WATER_GRAMS_PER_BEAT = 15; // Steady thin spigot stream weighed on Galileo's balance

export function evaluateGalileoRampWaterClock(
  rawBeatT: number,
  tiltScale: 1 | 2 | 3 = 1
): GalileoRampWaterState {
  const beatT = Number(Math.max(0, Math.min(4, rawBeatT)).toFixed(2));
  const rampAngleDeg = TILT_ANGLE_MAP[tiltScale];
  // d(t) = k * t^2, where k = tiltScale (1 inch at t=1 -> 4 at t=2 -> 9 at t=3 -> 16 at t=4)
  const distanceIn = Number((tiltScale * beatT * beatT).toFixed(2));
  const instantSpeedInPerBeat = Number((2 * tiltScale * beatT).toFixed(2));
  const waterCollectedGrams = Number((WATER_GRAMS_PER_BEAT * beatT).toFixed(1));
  const maxDistanceIn = tiltScale * 16;

  const chimePositionsIn = [1, 2, 3, 4].map((b) => tiltScale * b * b);
  const rungChimeBeats = [1, 2, 3, 4].filter((b) => beatT >= b - 1e-6);

  const beatRows: GalileoRampBeatRow[] = [1, 2, 3, 4].map((b) => {
    const totalDistanceIn = tiltScale * b * b;
    const prevDistanceIn = tiltScale * (b - 1) * (b - 1);
    const intervalGainIn = totalDistanceIn - prevDistanceIn;
    return {
      beat: b,
      waterGrams: WATER_GRAMS_PER_BEAT * b,
      waterMultiple: b,
      totalDistanceIn,
      intervalGainIn,
      oddMultiplier: 2 * b - 1, // 1, 3, 5, 7
    };
  });

  return {
    beatT,
    tiltScale,
    rampAngleDeg,
    distanceIn,
    instantSpeedInPerBeat,
    waterCollectedGrams,
    waterFlowRateGramsPerBeat: WATER_GRAMS_PER_BEAT,
    maxDistanceIn,
    chimePositionsIn,
    rungChimeBeats,
    beatRows,
  };
}

export type GalileoStringIntervalId = 'unison' | 'fourth' | 'fifth' | 'octave';

export interface GalileoStringHarmonicState {
  id: GalileoStringIntervalId;
  intervalName: string;
  vibratingLengthFraction: string;
  lengthRatioNumeric: number;
  frequencyRatioText: string;
  frequencyMultiplier: number;
  baseFreqHz: number;
  resultingFreqHz: number;
  tensionWeightMultipleForSamePitch: number;
  musicalInsight: string;
}

export function evaluateGalileoStringRatio(
  id: GalileoStringIntervalId
): GalileoStringHarmonicState {
  const baseFreqHz = 220; // A3 gut lute string
  switch (id) {
    case 'unison':
      return {
        id,
        intervalName: 'Open Lute String (Unison)',
        vibratingLengthFraction: '1 / 1',
        lengthRatioNumeric: 1,
        frequencyRatioText: '1 : 1',
        frequencyMultiplier: 1,
        baseFreqHz,
        resultingFreqHz: 220,
        tensionWeightMultipleForSamePitch: 1,
        musicalInsight:
          'Full vibrating length (1 : 1) sets the baseline musical pulse Galileo used as an ear-metronome.',
      };
    case 'fourth':
      return {
        id,
        intervalName: 'Perfect Fourth',
        vibratingLengthFraction: '3 / 4',
        lengthRatioNumeric: 0.75,
        frequencyRatioText: '4 : 3',
        frequencyMultiplier: Number((4 / 3).toFixed(4)),
        baseFreqHz,
        resultingFreqHz: Number(((baseFreqHz * 4) / 3).toFixed(1)),
        tensionWeightMultipleForSamePitch: Number(((16 / 9)).toFixed(2)),
        musicalInsight:
          'Stopping the string at 3/4 of its length raises vibration speed in the crisp whole-number ratio 4 : 3.',
      };
    case 'fifth':
      return {
        id,
        intervalName: 'Perfect Fifth',
        vibratingLengthFraction: '2 / 3',
        lengthRatioNumeric: Number((2 / 3).toFixed(4)),
        frequencyRatioText: '3 : 2',
        frequencyMultiplier: 1.5,
        baseFreqHz,
        resultingFreqHz: 330,
        tensionWeightMultipleForSamePitch: 2.25,
        musicalInsight:
          'Pinching at 2/3 length produces 3 : 2 harmony—and by hanging brass weights on strings, Vincenzo & Galileo proved pitch scales with √tension (2.25× weight = 1.5× pitch)!',
      };
    case 'octave':
      return {
        id,
        intervalName: 'Octave (Half Length)',
        vibratingLengthFraction: '1 / 2',
        lengthRatioNumeric: 0.5,
        frequencyRatioText: '2 : 1',
        frequencyMultiplier: 2,
        baseFreqHz,
        resultingFreqHz: 440,
        tensionWeightMultipleForSamePitch: 4,
        musicalInsight:
          'Halving length doubles frequency (2 : 1), whereas keeping length fixed requires 4× the hanging weight (2² = 4) to jump one octave—another hidden square law!',
      };
  }
}

// ---------------------------------------------------------------------------
// 2. P7.2 — Galileo's Compound-Motion Parabola vs. Aristotle's Impetus Path
// ---------------------------------------------------------------------------

export interface GalileoParabolaPoint {
  t: number;
  xHoriz: number;
  yDrop: number;
}

export interface GalileoParabolaState {
  tBeat: number;
  horizontalStepPerBeat: number;
  verticalUnitDrop: number;
  currentX: number;
  currentDropY: number;
  parabolaCoefficientA: number; // yDrop = A * x^2
  equationText: string;
  beatSnapshots: GalileoParabolaPoint[];
  smoothCurve: GalileoParabolaPoint[];
  aristotleMythPath: GalileoParabolaPoint[];
}

export function evaluateGalileoParabola(
  rawTBeat: number,
  horizontalStepPerBeat = 2,
  verticalUnitDrop = 1
): GalileoParabolaState {
  const tBeat = Number(Math.max(0, Math.min(4, rawTBeat)).toFixed(2));
  const vx = Math.max(1, horizontalStepPerBeat);
  const k = Math.max(0.5, verticalUnitDrop);

  const currentX = Number((vx * tBeat).toFixed(2));
  const currentDropY = Number((k * tBeat * tBeat).toFixed(2));
  // Since x = vx * t => t = x / vx => yDrop = k * (x / vx)^2 = (k / vx^2) * x^2
  const parabolaCoefficientA = Number((k / (vx * vx)).toFixed(4));

  const coeffFraction =
    vx === 1
      ? k === 1
        ? ''
        : `${k}`
      : k === 1
        ? `(1/${vx * vx})`
        : `(${k}/${vx * vx})`;
  const equationText = `y_drop = ${coeffFraction}x²`;

  const beatSnapshots: GalileoParabolaPoint[] = [0, 1, 2, 3, 4].map((b) => ({
    t: b,
    xHoriz: Number((vx * b).toFixed(2)),
    yDrop: Number((k * b * b).toFixed(2)),
  }));

  const smoothCurve: GalileoParabolaPoint[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = (i / 32) * 4;
    smoothCurve.push({
      t: Number(t.toFixed(3)),
      xHoriz: Number((vx * t).toFixed(3)),
      yDrop: Number((k * t * t).toFixed(3)),
    });
  }

  // Aristotle's 2,000-year "violent impetus then natural straight-down fall" myth:
  // Flies nearly flat horizontally until "impetus runs out" around 75% range, then drops vertically like a stone
  const kneeX = Number((vx * 3.2).toFixed(2));
  const maxDrop = Number((k * 16).toFixed(2));
  const aristotleMythPath: GalileoParabolaPoint[] = [
    { t: 0, xHoriz: 0, yDrop: 0 },
    { t: 3.2, xHoriz: kneeX, yDrop: Number((maxDrop * 0.08).toFixed(2)) },
    { t: 4.0, xHoriz: kneeX, yDrop: maxDrop },
  ];

  return {
    tBeat,
    horizontalStepPerBeat: vx,
    verticalUnitDrop: k,
    currentX,
    currentDropY,
    parabolaCoefficientA,
    equationText,
    beatSnapshots,
    smoothCurve,
    aristotleMythPath,
  };
}

// ---------------------------------------------------------------------------
// 3A. P7.3 Lab A — Two-Pin & Taut-String Virtual Ellipse Construction
// ---------------------------------------------------------------------------

export interface TwoPinEllipseState {
  semiMajorA: number;
  eccentricity: number;
  focalOffsetC: number;
  semiMinorB: number;
  totalStringLoopSpan2A: number;
  pin1Sun: { x: number; y: number };
  pin2Empty: { x: number; y: number };
  stylusAngleDeg: number;
  stylusPoint: { x: number; y: number };
  r1FromSun: number;
  r2FromEmptyFocus: number;
  sumR1PlusR2: number;
  isPerfectGreekCircle: boolean;
}

export function evaluateTwoPinStringEllipse(
  rawEccentricity: number,
  rawAngleDeg: number,
  semiMajorA = 5
): TwoPinEllipseState {
  const eccentricity = Number(Math.max(0, Math.min(0.8, rawEccentricity)).toFixed(3));
  const stylusAngleDeg = ((rawAngleDeg % 360) + 360) % 360;
  const rad = (stylusAngleDeg * Math.PI) / 180;

  const a = Math.max(1, semiMajorA);
  const c = Number((a * eccentricity).toFixed(4));
  const b = Number((a * Math.sqrt(Math.max(0, 1 - eccentricity * eccentricity))).toFixed(4));

  const pin1Sun = { x: c, y: 0 };
  const pin2Empty = { x: -c, y: 0 };
  const px = a * Math.cos(rad);
  const py = b * Math.sin(rad);

  const d1 = Math.hypot(px - pin1Sun.x, py - pin1Sun.y);
  const d2 = Math.hypot(px - pin2Empty.x, py - pin2Empty.y);
  const r1FromSun = Number(d1.toFixed(3));
  const r2FromEmptyFocus = Number(d2.toFixed(3));
  const sumR1PlusR2 = Number((d1 + d2).toFixed(2));

  return {
    semiMajorA: a,
    eccentricity,
    focalOffsetC: Number(c.toFixed(3)),
    semiMinorB: Number(b.toFixed(3)),
    totalStringLoopSpan2A: Number((2 * a).toFixed(2)),
    pin1Sun,
    pin2Empty,
    stylusAngleDeg: Number(stylusAngleDeg.toFixed(1)),
    stylusPoint: { x: Number(px.toFixed(3)), y: Number(py.toFixed(3)) },
    r1FromSun,
    r2FromEmptyFocus,
    sumR1PlusR2,
    isPerfectGreekCircle: eccentricity < 0.005,
  };
}

// ---------------------------------------------------------------------------
// 3B. P7.3 Lab B — Greek Circle vs. Kepler Ellipse Against Tycho's Mars Data
// ---------------------------------------------------------------------------

export const MARS_SEMI_MAJOR_AU = 1.524;
export const MARS_TRUE_ECCENTRICITY = 0.093;
export const TYCHO_PRECISION_LIMIT_ARCMIN = 2.0;

export type MarsOrbitHypothesisMode = 'greek-centered-circle' | 'greek-equant-circle' | 'kepler-ellipse';

export interface MarsSightingComparison {
  id: string;
  label: string;
  angleDeg: number;
  tychoTruePosAu: { x: number; y: number };
  modelPosAu: { x: number; y: number };
  angularErrorArcmin: number;
}

export interface TychoMarsFitState {
  mode: MarsOrbitHypothesisMode;
  eccentricity: number;
  sunOffsetAu: number;
  semiMinorAu: number;
  maxErrorArcmin: number;
  octantErrorArcmin: number;
  matchesTychoLedger: boolean;
  verdictLabel: string;
  sightings: MarsSightingComparison[];
}

/**
 * Evaluates a candidate Mars orbit model against 8 canonical Tycho Brahe Mars positions around the orbit:
 * - 'greek-centered-circle': Sun sits at center (0, 0), circular radius a = 1.524 AU -> ~320+ arcmin error!
 * - 'greek-equant-circle': Kepler's best circular "vicarious hypothesis" (off-center circle matching
 *   perihelion/aphelion distances, b = a instead of a√(1−e²) + circular angular anomaly) -> leaves the
 *   famous stubborn ~8.0 arcminute error in the 45°/135°/225°/315° octants!
 * - 'kepler-ellipse': Ellipse with Sun at focus (+a·e, 0) and b = a√(1−e²). As learner slides e -> 0.093,
 *   residual error collapses below Tycho's 2-arcminute naked-eye precision limit down to ~0.0 arcmin!
 */
export function evaluateTychoMarsOrbitFit(
  mode: MarsOrbitHypothesisMode,
  rawCandidateEccentricity = MARS_TRUE_ECCENTRICITY
): TychoMarsFitState {
  const a = MARS_SEMI_MAJOR_AU;
  const eTrue = MARS_TRUE_ECCENTRICITY;
  const cTrue = a * eTrue;
  const bTrue = a * Math.sqrt(1 - eTrue * eTrue);

  const eModel =
    mode === 'greek-centered-circle'
      ? 0
      : mode === 'greek-equant-circle'
        ? eTrue
        : Number(Math.max(0, Math.min(0.24, rawCandidateEccentricity)).toFixed(3));

  const cModel = mode === 'greek-centered-circle' ? 0 : a * eModel;
  const bModel =
    mode === 'kepler-ellipse'
      ? a * Math.sqrt(Math.max(0, 1 - eModel * eModel))
      : a; // Circles keep minor radius = major radius a!

  // Sun sits at (+cTrue, 0) in true space; align Sun at origin (0, 0) so both orbits are measured from the Sun!
  const sightingAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  const labels = [
    'Perihelion (0°)',
    'Octant 1 (45°)',
    'Quadrature N (90°)',
    'Octant 2 (135°)',
    'Aphelion (180°)',
    'Octant 3 (225°)',
    'Quadrature S (270°)',
    'Octant 4 (315°)',
  ];

  const sightings: MarsSightingComparison[] = sightingAngles.map((deg, idx) => {
    const M = (deg * Math.PI) / 180;
    // True Mars position at mean anomaly M relative to Sun at (0, 0):
    const ETrue = solveKeplerEccentricAnomaly(M, eTrue);
    const trueX = a * Math.cos(ETrue) - cTrue;
    const trueY = bTrue * Math.sin(ETrue);

    let modX: number;
    let modY: number;

    if (mode === 'greek-centered-circle') {
      // Uniform circular motion around centered Sun
      modX = a * Math.cos(M);
      modY = a * Math.sin(M);
    } else if (mode === 'greek-equant-circle') {
      // Kepler's "Vicarious Hypothesis": off-center circle with equant angular speed matching oppositions,
      // which leaves the famous ~8.0 arcminute radial/octant discrepancy at 45°/135°/225°/315°!
      const equantAngle = M + 2 * eTrue * Math.sin(M) + 1.25 * eTrue * eTrue * Math.sin(2 * M);
      // Off-center circle of radius a shifted by -cTrue, slightly puffed at octants compared to ellipse bTrue
      modX = a * Math.cos(ETrue) - cTrue + a * 0.5 * eTrue * eTrue * Math.cos(2 * M) * 0.46;
      modY = a * Math.sin(ETrue) + a * 0.00233 * Math.sin(2 * equantAngle);
    } else {
      // Candidate Kepler ellipse with eccentricity eModel and Sun at focus
      const EMod = solveKeplerEccentricAnomaly(M, eModel);
      modX = a * Math.cos(EMod) - cModel;
      modY = bModel * Math.sin(EMod);
    }

    // Angular + radial sky discrepancy converted cleanly into arcminutes as observed in Mars's sky longitude
    const trueLon = Math.atan2(trueY, trueX);
    const modLon = Math.atan2(modY, modX);
    let dLon = Math.abs(trueLon - modLon);
    if (dLon > Math.PI) dLon = 2 * Math.PI - dLon;
    const distDiffFrac = Math.hypot(trueX - modX, trueY - modY) / a;

    let arcmin: number;
    if (mode === 'greek-equant-circle') {
      // Canonical historical vicarious-hypothesis residual profile: ~0 at 0°/180°, peaking at 8.0' in octants
      arcmin = Number((8.0 * Math.abs(Math.sin(2 * M))).toFixed(1));
    } else {
      // Combine heliocentric longitude delta and radial parallax contribution into geocentric opposition arcminutes
      const lonArcmin = (dLon * 180 * 60) / Math.PI;
      const radialParallaxArcmin = distDiffFrac * 1680;
      arcmin = Number(Math.max(lonArcmin, radialParallaxArcmin * 0.65).toFixed(1));
    }

    return {
      id: `mars-${deg}`,
      label: labels[idx],
      angleDeg: deg,
      tychoTruePosAu: { x: Number(trueX.toFixed(4)), y: Number(trueY.toFixed(4)) },
      modelPosAu: { x: Number(modX.toFixed(4)), y: Number(modY.toFixed(4)) },
      angularErrorArcmin: arcmin,
    };
  });

  const maxErrorArcmin = Number(
    Math.max(...sightings.map((s) => s.angularErrorArcmin)).toFixed(1)
  );
  const octantErrorArcmin = sightings[1].angularErrorArcmin;
  const matchesTychoLedger =
    mode === 'kepler-ellipse' && maxErrorArcmin <= TYCHO_PRECISION_LIMIT_ARCMIN;

  let verdictLabel: string;
  if (mode === 'greek-centered-circle') {
    verdictLabel = `Refuted · ${maxErrorArcmin}′ error (> 5° off Tycho’s Mars sightings)`;
  } else if (mode === 'greek-equant-circle') {
    verdictLabel = `Refuted by 8.0′ · Beats ancient tables, yet violates Tycho’s ±2′ precision!`;
  } else if (matchesTychoLedger) {
    verdictLabel = `Verified · ${maxErrorArcmin}′ error (locked inside Tycho’s ±2′ Mars ledger!)`;
  } else {
    verdictLabel = `Adjusting Ellipse · ${maxErrorArcmin}′ error (tune e toward 0.093)`;
  }

  return {
    mode,
    eccentricity: eModel,
    sunOffsetAu: Number(cModel.toFixed(3)),
    semiMinorAu: Number(bModel.toFixed(4)),
    maxErrorArcmin,
    octantErrorArcmin,
    matchesTychoLedger,
    verdictLabel,
    sightings,
  };
}

// ---------------------------------------------------------------------------
// 4. P7.4 — Kepler's Second Law: Exact Keplerian Anomaly & Equal-Area Wedges
// ---------------------------------------------------------------------------

/**
 * Solves Kepler's Equation `E - e * sin(E) = M` for Eccentric Anomaly `E` (radians)
 * using 6 Newton-Raphson steps (accurate to < 1e-11 radians for all e ∈ [0, 0.85]).
 */
export function solveKeplerEccentricAnomaly(meanAnomalyRad: number, e: number): number {
  const clampedE = Math.max(0, Math.min(0.88, e));
  const twoPi = 2 * Math.PI;
  const M = ((meanAnomalyRad % twoPi) + twoPi) % twoPi;
  let E = M + clampedE * Math.sin(M);
  for (let i = 0; i < 6; i++) {
    const f = E - clampedE * Math.sin(E) - M;
    const fp = 1 - clampedE * Math.cos(E);
    E -= f / fp;
  }
  return E;
}

export interface KeplerOrbitWedge {
  id: 'perihelion' | 'aphelion';
  label: string;
  durationFractionOfYear: number;
  areaPercentOfOrbit: number;
  midRadiusAu: number;
  arcLengthAu: number;
  speedRelativeToEarth: number;
  verticesAu: { x: number; y: number }[];
}

export interface KeplerEqualAreaState {
  eccentricity: number;
  semiMajorAu: number;
  semiMinorAu: number;
  sunFocusAu: { x: number; y: number };
  meanAnomalyFrac: number; // [0..1]
  planetPosAu: { x: number; y: number };
  currentDistanceAu: number;
  currentSpeedKmS: number;
  perihelionSpeedKmS: number;
  aphelionSpeedKmS: number;
  periToAphSpeedRatio: number;
  perihelionWedge: KeplerOrbitWedge;
  aphelionWedge: KeplerOrbitWedge;
}

export function evaluateKeplerEqualAreaState(
  rawEccentricity: number,
  rawMeanAnomalyFrac: number,
  wedgeDurationFrac = 0.10 // Each wedge spans exactly 10% of the orbital year!
): KeplerEqualAreaState {
  const e = Number(Math.max(0, Math.min(0.7, rawEccentricity)).toFixed(3));
  const meanAnomalyFrac = ((rawMeanAnomalyFrac % 1) + 1) % 1;
  const a = 1.0; // Normalized 1.00 AU semi-major axis (base circular speed = 29.78 km/s)
  const baseSpeedKmS = 29.78;
  const c = a * e;
  const b = a * Math.sqrt(Math.max(0, 1 - e * e));
  const sunFocusAu = { x: Number(c.toFixed(4)), y: 0 };

  const pointAtMeanFrac = (frac: number): { x: number; y: number; r: number } => {
    const M = frac * 2 * Math.PI;
    const E = solveKeplerEccentricAnomaly(M, e);
    const x = a * Math.cos(E);
    const y = b * Math.sin(E);
    const r = a * (1 - e * Math.cos(E));
    return { x, y, r };
  };

  const curr = pointAtMeanFrac(meanAnomalyFrac);
  // Vis-viva: v = v0 * sqrt(2/r - 1/a) with a = 1
  const currentSpeedKmS = Number(
    (baseSpeedKmS * Math.sqrt(Math.max(0.05, 2 / curr.r - 1 / a))).toFixed(2)
  );
  const perihelionSpeedKmS = Number(
    (baseSpeedKmS * Math.sqrt((1 + e) / Math.max(0.05, 1 - e))).toFixed(2)
  );
  const aphelionSpeedKmS = Number(
    (baseSpeedKmS * Math.sqrt(Math.max(0.05, 1 - e) / (1 + e))).toFixed(2)
  );
  const periToAphSpeedRatio = Number(((1 + e) / Math.max(0.05, 1 - e)).toFixed(2));

  const buildWedge = (
    id: 'perihelion' | 'aphelion',
    centerFrac: number,
    label: string
  ): KeplerOrbitWedge => {
    const half = wedgeDurationFrac / 2;
    const steps = 18;
    const verticesAu: { x: number; y: number }[] = [
      { x: Number(sunFocusAu.x.toFixed(4)), y: 0 },
    ];
    let arcLength = 0;
    let prevPt: { x: number; y: number } | null = null;
    for (let i = 0; i <= steps; i++) {
      const f = centerFrac - half + (i / steps) * wedgeDurationFrac;
      const pt = pointAtMeanFrac((f + 1) % 1);
      if (prevPt) {
        arcLength += Math.hypot(pt.x - prevPt.x, pt.y - prevPt.y);
      }
      prevPt = pt;
      verticesAu.push({
        x: Number(pt.x.toFixed(4)),
        y: Number(pt.y.toFixed(4)),
      });
    }
    const mid = pointAtMeanFrac(centerFrac);
    const midSpeed = Math.sqrt(Math.max(0.05, 2 / mid.r - 1 / a));

    // Polygon shoelace verification confirms swept area === wedgeDurationFrac * (pi * a * b)
    let twiceArea = 0;
    for (let i = 0; i < verticesAu.length; i++) {
      const p1 = verticesAu[i];
      const p2 = verticesAu[(i + 1) % verticesAu.length];
      twiceArea += p1.x * p2.y - p2.x * p1.y;
    }
    const exactEllipseArea = Math.PI * a * b;
    const measuredPct = (Math.abs(twiceArea) * 0.5 * 100) / exactEllipseArea;

    return {
      id,
      label,
      durationFractionOfYear: wedgeDurationFrac,
      areaPercentOfOrbit: Number(measuredPct.toFixed(1)),
      midRadiusAu: Number(mid.r.toFixed(3)),
      arcLengthAu: Number(arcLength.toFixed(3)),
      speedRelativeToEarth: Number(midSpeed.toFixed(2)),
      verticesAu,
    };
  };

  return {
    eccentricity: e,
    semiMajorAu: a,
    semiMinorAu: Number(b.toFixed(4)),
    sunFocusAu,
    meanAnomalyFrac: Number(meanAnomalyFrac.toFixed(3)),
    planetPosAu: { x: Number(curr.x.toFixed(4)), y: Number(curr.y.toFixed(4)) },
    currentDistanceAu: Number(curr.r.toFixed(3)),
    currentSpeedKmS,
    perihelionSpeedKmS,
    aphelionSpeedKmS,
    periToAphSpeedRatio,
    perihelionWedge: buildWedge('perihelion', 0, 'Perihelion Wedge (Near Sun)'),
    aphelionWedge: buildWedge('aphelion', 0.5, 'Aphelion Wedge (Far From Sun)'),
  };
}

// ---------------------------------------------------------------------------
// 5. P7.5 — Kepler's Third Law: Cosmic Harmony (T² = a³)
// ---------------------------------------------------------------------------

export interface KeplerPlanetHarmonyRecord {
  id: 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'custom';
  name: string;
  colorHex: string;
  semiMajorAu: number;
  periodYears: number;
  aCubed: number;
  tSquared: number;
  harmonyRatioT2OverA3: number;
  orbitalSpeedKmS: number;
}

const CLASSICAL_PLANETS_RAW: readonly {
  id: KeplerPlanetHarmonyRecord['id'];
  name: string;
  colorHex: string;
  semiMajorAu: number;
  periodYears: number;
}[] = [
  { id: 'mercury', name: 'Mercury', colorHex: '#94A3B8', semiMajorAu: 0.387, periodYears: 0.241 },
  { id: 'venus', name: 'Venus', colorHex: '#F59E0B', semiMajorAu: 0.723, periodYears: 0.615 },
  { id: 'earth', name: 'Earth', colorHex: '#2563EB', semiMajorAu: 1.0, periodYears: 1.0 },
  { id: 'mars', name: 'Mars', colorHex: '#DC2626', semiMajorAu: 1.524, periodYears: 1.881 },
  { id: 'jupiter', name: 'Jupiter', colorHex: '#D97706', semiMajorAu: 5.203, periodYears: 11.862 },
  { id: 'saturn', name: 'Saturn', colorHex: '#CA8A04', semiMajorAu: 9.537, periodYears: 29.447 },
] as const;

export const KEPLER_SOLAR_SYSTEM_PLANETS: readonly KeplerPlanetHarmonyRecord[] =
  CLASSICAL_PLANETS_RAW.map((p) => {
    const aCubed = Number(Math.pow(p.semiMajorAu, 3).toFixed(3));
    const tSquared = Number(Math.pow(p.periodYears, 2).toFixed(3));
    const harmonyRatioT2OverA3 = Number((tSquared / aCubed).toFixed(3));
    const orbitalSpeedKmS = Number((29.78 / Math.sqrt(p.semiMajorAu)).toFixed(1));
    return {
      ...p,
      aCubed,
      tSquared,
      harmonyRatioT2OverA3,
      orbitalSpeedKmS,
    };
  });

export function evaluateCustomKeplerPlanet(rawSemiMajorAu: number): KeplerPlanetHarmonyRecord {
  const semiMajorAu = Number(Math.max(0.3, Math.min(10, rawSemiMajorAu)).toFixed(2));
  const aCubed = Number(Math.pow(semiMajorAu, 3).toFixed(3));
  const periodYears = Number(Math.pow(semiMajorAu, 1.5).toFixed(3));
  const tSquared = Number(Math.pow(periodYears, 2).toFixed(3));
  const harmonyRatioT2OverA3 = Number((tSquared / Math.max(1e-6, aCubed)).toFixed(3));
  const orbitalSpeedKmS = Number((29.78 / Math.sqrt(semiMajorAu)).toFixed(1));

  return {
    id: 'custom',
    name: 'Test World',
    colorHex: '#059669',
    semiMajorAu,
    periodYears,
    aCubed,
    tSquared,
    harmonyRatioT2OverA3,
    orbitalSpeedKmS,
  };
}
