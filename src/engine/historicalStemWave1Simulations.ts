/**
 * Pure, deterministic simulation evaluators and Predict-First checkpoint options
 * for Odyssey's Wave 1 Historical STEM Storytelling Expansion:
 *   1. Eratosthenes Measures the Earth (~240 BCE) — Spherical Arc Proportion (Δθ / 360° = s / C)
 *   2. Sadi Carnot & the Ideal Heat Engine (1824) — Thermal Efficiency Ceiling (η_max = 1 − T_C / T_H)
 *   3. John Harrison & the Marine Chronometer (1714–1760s) — Rotational Longitude (Δλ = 15°/hr · Δt)
 *   4. Lise Meitner & Nuclear Fission (1938) — Liquid-Drop Scission & Mass Defect (E = Δm · c²)
 */

export interface HistoricalPredictionChoice {
  id: string;
  label: string;
  isSupported: boolean;
  feedback: string;
}

// ============================================================================
// 1. ERATOSTHENES MEASURES THE EARTH (~240 BCE)
// ============================================================================

export type EratosthenesSunModel = 'curved-parallel' | 'flat-nearby-sun';

export interface EratosthenesSimulationState {
  arcDistanceKm: number;
  shadowAngleDeg: number;
  sunModel: EratosthenesSunModel;
  circleFraction: number; // Δθ / 360
  circleMultiplier: number; // 360 / Δθ
  estimatedCircumferenceKm: number;
  estimatedRadiusKm: number;
  modernMeridionalKm: number;
  percentErrorVsModern: number;
  obeliskHeightM: number;
  obeliskShadowLengthM: number;
  /** Third-city tie-breaker 1,600 km north of Syene (Rhodes meridian test) */
  thirdCityDistanceKm: number;
  curvedThirdCityAngleDeg: number;
  flatSunAltitudeKm: number;
  flatThirdCityAngleDeg: number;
}

export const ERATOSTHENES_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'alternate-z',
    label: 'Equal to Earth’s central angle Δθ between Syene and Alexandria (alternate interior Z-angles across parallel sunbeams)',
    isSupported: true,
    feedback:
      'Exact! Because the distant Sun sends essentially parallel rays, the vertical obelisk ray extending to Earth’s center is a transversal—making Alexandria’s 7.2° shadow equal Earth’s hidden central angle!',
  },
  {
    id: 'half-angle',
    label: 'Half of Earth’s central angle because the obelisk stands on the outside surface rather than the center',
    isSupported: false,
    feedback:
      'Inscribed circle angles cut half an arc, whereas an upright obelisk points radially straight out from Earth’s center—forming exact 1-to-1 alternate interior Z-angles with parallel sunbeams!',
  },
  {
    id: 'needs-sun-dist',
    label: 'Impossible to use without first knowing the 150-million-kilometer distance to the Sun',
    isSupported: false,
    feedback:
      'That was Eratosthenes’s genius: once the Sun is far enough away for its rays at Syene and Alexandria to be virtually parallel (< 0.003° spread), the Sun’s exact distance cancels out completely!',
  },
];

export function evaluateEratosthenesEarthShadow(
  arcDistanceKm: number,
  shadowAngleDeg: number,
  sunModel: EratosthenesSunModel = 'curved-parallel'
): EratosthenesSimulationState {
  const safeArcKm = Math.min(2500, Math.max(200, arcDistanceKm));
  const safeAngleDeg = Math.min(25, Math.max(2, shadowAngleDeg));
  const rad = (safeAngleDeg * Math.PI) / 180;

  const circleFraction = safeAngleDeg / 360;
  const circleMultiplier = 360 / safeAngleDeg;
  const estimatedCircumferenceKm = safeArcKm * circleMultiplier;
  const estimatedRadiusKm = estimatedCircumferenceKm / (2 * Math.PI);
  const modernMeridionalKm = 40008;
  const percentErrorVsModern =
    (Math.abs(estimatedCircumferenceKm - modernMeridionalKm) / modernMeridionalKm) * 100;

  const obeliskHeightM = 10;
  const obeliskShadowLengthM = obeliskHeightM * Math.tan(rad);

  // If someone assumes a flat Earth with Syene directly under a nearby local sun,
  // tan(θ) = s / H_sun => H_sun = s / tan(θ). Testing a 3rd city at 2× distance (1,600 km) breaks the tie:
  // Curved Earth doubles the angle linearly (2 * θ), whereas flat-Earth tan⁻¹(2 * tan θ) falls noticeably short!
  const flatSunAltitudeKm = safeArcKm / Math.tan(rad);
  const thirdCityDistanceKm = safeArcKm * 2;
  const curvedThirdCityAngleDeg = safeAngleDeg * 2;
  const flatThirdCityAngleDeg =
    (Math.atan(thirdCityDistanceKm / flatSunAltitudeKm) * 180) / Math.PI;

  return {
    arcDistanceKm: safeArcKm,
    shadowAngleDeg: safeAngleDeg,
    sunModel,
    circleFraction,
    circleMultiplier,
    estimatedCircumferenceKm,
    estimatedRadiusKm,
    modernMeridionalKm,
    percentErrorVsModern,
    obeliskHeightM,
    obeliskShadowLengthM,
    thirdCityDistanceKm,
    curvedThirdCityAngleDeg,
    flatSunAltitudeKm,
    flatThirdCityAngleDeg,
  };
}

// ============================================================================
// 2. SADI CARNOT & THE IDEAL HEAT ENGINE (1824)
// ============================================================================

export type CarnotEngineMode = 'ideal-carnot' | 'cornish-1824' | 'perpetual-claim';

export interface CarnotSimulationState {
  boilerTempK: number;
  condenserTempK: number;
  heatInputKj: number;
  engineMode: CarnotEngineMode;
  carnotMaxEfficiency: number; // 0..1
  actualEfficiency: number; // 0..1
  workOutputKj: number;
  wasteHeatKj: number;
  entropyChangeJK: number; // ΔS_universe = Q_C / T_C − Q_H / T_H (J/K)
  violatesSecondLaw: boolean;
}

export const CARNOT_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'frictionless-100',
    label: 'Eliminating all piston friction and pipe leaks lets an ideal steam engine convert 100% of boiler heat Q_H into mechanical work',
    isSupported: false,
    feedback:
      'Even with ZERO friction and perfect insulation, 100% heat-to-work conversion is physically impossible unless the cold condenser sits at absolute zero (T_C = 0 K)!',
  },
  {
    id: 'temp-drop-ceiling',
    label: 'Work requires heat to fall across a temperature drop (T_H → T_C), capping maximum efficiency at 1 − T_C / T_H even with zero friction',
    isSupported: true,
    feedback:
      'Bullseye! Just as a waterwheel cannot spin unless water exits to a lower tailrace, a cyclic heat engine MUST dump at least (T_C / T_H) · Q_H into a cold sink!',
  },
  {
    id: 'working-fluid',
    label: 'Replacing water steam with alcohol vapor or pressurized air breaks past the temperature efficiency ceiling',
    isSupported: false,
    feedback:
      'Carnot proved something astonishing in 1824: the maximum ceiling η_max = 1 − T_C / T_H is 100% independent of whether you use steam, air, or helium—only Kelvin temperatures T_H and T_C matter!',
  },
];

export function evaluateCarnotHeatEngine(
  boilerTempK: number,
  condenserTempK: number,
  heatInputKj: number = 1000,
  engineMode: CarnotEngineMode = 'ideal-carnot'
): CarnotSimulationState {
  const safeTh = Math.min(900, Math.max(360, boilerTempK));
  const safeTc = Math.min(safeTh - 30, Math.max(250, condenserTempK));
  const safeQh = Math.min(5000, Math.max(100, heatInputKj));

  const carnotMaxEfficiency = 1 - safeTc / safeTh;

  let actualEfficiency = carnotMaxEfficiency;
  if (engineMode === 'cornish-1824') {
    // High-pressure Cornish pumping engines (~1824) achieved ~42% of the ideal Carnot fraction
    actualEfficiency = carnotMaxEfficiency * 0.42;
  } else if (engineMode === 'perpetual-claim') {
    actualEfficiency = 1.0;
  }

  const workOutputKj = safeQh * actualEfficiency;
  const wasteHeatKj = safeQh - workOutputKj;
  // Entropy change in J/K: leaving hot reservoir (-Q_H / T_H) + entering cold sink (+Q_C / T_C)
  const entropyChangeJK = (wasteHeatKj * 1000) / safeTc - (safeQh * 1000) / safeTh;
  const violatesSecondLaw = entropyChangeJK < -1e-6;

  return {
    boilerTempK: safeTh,
    condenserTempK: safeTc,
    heatInputKj: safeQh,
    engineMode,
    carnotMaxEfficiency,
    actualEfficiency,
    workOutputKj,
    wasteHeatKj,
    entropyChangeJK,
    violatesSecondLaw,
  };
}

// ============================================================================
// 3. JOHN HARRISON & THE MARINE CHRONOMETER (1714–1760s)
// ============================================================================

export type ChronometerMechanism = 'harrison-h4' | 'gravity-pendulum';

export interface HarrisonSimulationState {
  rollAngleDeg: number;
  /** Greenwich Mean Time (hours, 0..24) shown on ship's chronometer at the exact instant of local solar noon (12:00 local) */
  localNoonGmtHours: number;
  mechanism: ChronometerMechanism;
  /** Time difference Δt = 12.0 − GMT_at_local_noon (negative = West of Greenwich, positive = East) */
  timeOffsetHours: number;
  trueLongitudeDeg: number; // negative = West, positive = East
  dailyClockDriftSec: number;
  voyageDays: number;
  totalVoyageDriftSec: number;
  longitudeErrorDeg: number;
  nauticalMileErrorAtTropicalLat: number;
  measuredLongitudeDeg: number;
  navigationVerdict: 'safe-harbor' | 'reef-warning' | 'shipwreck-danger';
}

export const HARRISON_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'west-75',
    label: '75° West longitude — local noon arrived 5 hours AFTER Greenwich noon, and 5 hr × 15°/hr = 75° West',
    isSupported: true,
    feedback:
      'Spot on! Because Earth spins eastward at 360° / 24 hr = 15°/hr, seeing local noon when Greenwich is already at 5:00 PM (17:00 GMT) places your ship 5 × 15° = 75° West!',
  },
  {
    id: 'east-75',
    label: '75° East longitude — a later Greenwich clock reading means your ship sailed East toward sunrise',
    isSupported: false,
    feedback:
      'Careful with Sun direction! Sailing East meets noon EARLIER than Greenwich (e.g., 07:00 GMT). Waiting until 17:00 GMT for overhead noon means you sailed 75° WEST into the Atlantic!',
  },
  {
    id: 'pendulum-ok',
    label: 'A heavy brass gravity pendulum keeps 15°/hr longitude accurately at sea because heavy bobs resist ocean waves',
    isSupported: false,
    feedback:
      'Making a pendulum heavier does not fix sea pitch—T = 2π√(L/g) cancels mass m and depends directly on effective gravity g, which surges and tilts violently on every wave!',
  },
];

export function evaluateHarrisonChronometer(
  rollAngleDeg: number,
  localNoonGmtHours: number,
  mechanism: ChronometerMechanism = 'harrison-h4',
  voyageDays: number = 81
): HarrisonSimulationState {
  const safeRoll = Math.min(25, Math.max(0, rollAngleDeg));
  const safeGmt = Math.min(22, Math.max(2, localNoonGmtHours));
  const safeDays = Math.min(120, Math.max(1, voyageDays));

  // True longitude relative to Greenwich (12:00 GMT = 0°):
  // If GMT = 17.0 (5:00 PM) at local 12:00 noon, timeOffset = 12 - 17 = -5 hr => -75° (75° W)
  const timeOffsetHours = 12 - safeGmt;
  const trueLongitudeDeg = timeOffsetHours * 15;

  // Daily drift model across sea state:
  // Huygens gravity pendulum T = 2π√(L / g_eff) suffers severe escapement + lateral/vertical g_eff errors as hull pitches
  // Harrison H4 counter-oscillating high-frequency (5 Hz) balance spring holds ~0.063 s/day (5.1 s over 81 days on 1761 HMS Deptford trial!)
  const dailyClockDriftSec =
    mechanism === 'harrison-h4'
      ? 0.06 + safeRoll * 0.0025
      : 4.5 + safeRoll * 2.8 + safeRoll * safeRoll * 0.14;

  const totalVoyageDriftSec = dailyClockDriftSec * safeDays;
  // Earth rotates 15° per 3,600 s = (1 / 240)° per second of clock error
  const longitudeErrorDeg = totalVoyageDriftSec / 240;
  // At Jamaica's latitude (~18° N), 1° of longitude = 60 nmi * cos(18°) ≈ 57.06 nautical miles
  const nauticalMileErrorAtTropicalLat = longitudeErrorDeg * 60 * Math.cos((18 * Math.PI) / 180);

  const measuredLongitudeDeg = trueLongitudeDeg - longitudeErrorDeg;

  let navigationVerdict: HarrisonSimulationState['navigationVerdict'] = 'safe-harbor';
  if (nauticalMileErrorAtTropicalLat > 30) {
    navigationVerdict = 'shipwreck-danger';
  } else if (nauticalMileErrorAtTropicalLat > 10) {
    navigationVerdict = 'reef-warning';
  }

  return {
    rollAngleDeg: safeRoll,
    localNoonGmtHours: safeGmt,
    mechanism,
    timeOffsetHours,
    trueLongitudeDeg,
    dailyClockDriftSec,
    voyageDays: safeDays,
    totalVoyageDriftSec,
    longitudeErrorDeg,
    nauticalMileErrorAtTropicalLat,
    measuredLongitudeDeg,
    navigationVerdict,
  };
}

// ============================================================================
// 4. LISE MEITNER & NUCLEAR FISSION (1938)
// ============================================================================

export type FissionNuclideId = 'U235-slow-n' | 'U238-slow-n' | 'Fe56';

export type FissionDeformationPhase =
  | 'uphill-surface-tension'
  | 'downhill-neck-thinning'
  | 'scission-snapped'
  | 'blocked-by-barrier';

export interface MeitnerFissionState {
  nuclide: FissionNuclideId;
  deformationAlpha: number; // 0 (sphere) .. 1.0 (scissioned fragments flying apart)
  atomicNumberZ: number;
  massNumberA: number;
  excitationMeV: number;
  fissionBarrierMeV: number;
  saddleAlpha: number;
  scissionAlpha: number;
  /** Relative nuclear surface-tension energy change (+ resists stretching) */
  surfaceEnergyDeltaMeV: number;
  /** Relative proton Coulomb repulsion change (− favors stretching) */
  coulombEnergyDeltaMeV: number;
  /** Net potential deformation energy change (surface + coulomb) prior to scission */
  netBarrierPotentialMeV: number;
  canFissionFromSlowNeutron: boolean;
  hasCrossedSaddle: boolean;
  hasScissioned: boolean;
  deformationPhase: FissionDeformationPhase;
  phaseBadgeLabel: string;
  dropForceSummary: string;
  liveStageCaption: string;
  massBeforeU: number;
  massAfterU: number;
  massDefectU: number;
  releasedEnergyMeV: number;
  productsLabel: string;
}

export const MEITNER_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'chip-helium',
    label: 'A gentle slow neutron can only chip off a tiny proton or helium alpha particle from the edge of Uranium-235',
    isSupported: false,
    feedback:
      'That is what every physicist—including Hahn and Fermi—assumed until December 1938! Nobody imagined a bloated 92-proton (Z = 92) nucleus was already teetering on the edge of snapping in half!',
  },
  {
    id: 'liquid-drop-coulomb',
    label: 'Stretching the 92-proton (Z = 92) liquid drop weakens short-range surface tension until electric proton repulsion thins and snaps the neck into two lighter nuclei, turning Δm into ~200 MeV',
    isSupported: true,
    feedback:
      'Brilliant! On their snowy walk in Kungälv, Sweden, Lise Meitner and Otto Frisch saw that 92 protons’ electric repulsion nearly cancels nuclear surface tension—crossing a 5.7 MeV peak so repulsion thins and snaps the neck (scission), releasing ~200 MeV!',
  },
  {
    id: 'destroy-protons',
    label: 'Fission destroys several protons completely so total proton count (Z) drops from 92 down to 80',
    isSupported: false,
    feedback:
      'Every single proton and neutron is conserved (56 Barium protons + 36 Krypton protons = 92 protons, and 141 + 92 + 3 = 236 nucleons)! The missing 0.215 u comes from tighter nuclear binding energy, not vanished protons!',
  },
];

export function evaluateMeitnerLiquidDropFission(
  nuclide: FissionNuclideId = 'U235-slow-n',
  deformationAlpha: number = 0
): MeitnerFissionState {
  const alpha = Math.min(1, Math.max(0, deformationAlpha));

  if (nuclide === 'U235-slow-n') {
    // ²³⁵U + n -> ²³⁶U* (Z = 92 protons, A = 236 nucleons): excitation 6.5 MeV > barrier peak 5.7 MeV!
    const saddleAlpha = 0.45;
    const scissionAlpha = 0.68;
    const u = alpha / saddleAlpha;
    const surfaceEnergyDeltaMeV = 17.1 * u * u;
    const coulombEnergyDeltaMeV = -11.4 * u * u * (0.5 + 0.5 * u);
    // Cubic potential energy curve V(α): climbs uphill to +5.7 MeV peak at α = 0.45,
    // then rolls DOWNHILL (0.45 -> 0.68) as 92-proton repulsion stretches & thins the neck before snapping at α = 0.68!
    const netBarrierPotentialMeV = 5.7 * (3 * u * u - 2 * u * u * u);

    const hasCrossedSaddle = alpha >= saddleAlpha;
    const hasScissioned = alpha >= scissionAlpha;
    const deformationPhase: FissionDeformationPhase = hasScissioned
      ? 'scission-snapped'
      : hasCrossedSaddle
        ? 'downhill-neck-thinning'
        : 'uphill-surface-tension';

    const phaseBadgeLabel = hasScissioned
      ? `3. Scission Snap! (α = ${alpha.toFixed(2)})`
      : hasCrossedSaddle
        ? `2. Downhill Neck-Thin (α = ${alpha.toFixed(2)})`
        : `1. Uphill Stretch (α = ${alpha.toFixed(2)})`;

    const dropForceSummary = hasScissioned
      ? '⚡ Neck Snaps (Scission): +200 MeV'
      : hasCrossedSaddle
        ? 'Past peak! 92p push thins neck!'
        : 'Surface tension resists stretch';

    const liveStageCaption = hasScissioned
      ? 'Stage 3 (Scission Snap): ¹⁴¹Ba (56p) + ⁹²Kr (36p) + 3n → 200 MeV!'
      : hasCrossedSaddle
        ? 'Stage 2 (Downhill): Over peak! 92p repulsion thins neck before snap'
        : 'Stage 1 (Uphill): Surface tension resists stretch to 5.7 MeV peak';

    const massBeforeU = 236.0526;
    const massAfterU = 235.8379;
    const massDefectU = Number((massBeforeU - massAfterU).toFixed(4)); // 0.2147 u
    const releasedEnergyMeV = Number((massDefectU * 931.494).toFixed(1)); // 200.0 MeV

    return {
      nuclide,
      deformationAlpha: alpha,
      atomicNumberZ: 92,
      massNumberA: 236,
      excitationMeV: 6.5,
      fissionBarrierMeV: 5.7,
      saddleAlpha,
      scissionAlpha,
      surfaceEnergyDeltaMeV,
      coulombEnergyDeltaMeV,
      netBarrierPotentialMeV,
      canFissionFromSlowNeutron: true,
      hasCrossedSaddle,
      hasScissioned,
      deformationPhase,
      phaseBadgeLabel,
      dropForceSummary,
      liveStageCaption,
      massBeforeU,
      massAfterU,
      massDefectU,
      releasedEnergyMeV,
      productsLabel: '¹⁴¹Ba (56 protons) + ⁹²Kr (36 protons) + 3 neutrons',
    };
  }

  if (nuclide === 'U238-slow-n') {
    // ²³⁸U + slow n -> ²³⁹U* (unpaired neutron gives only 4.8 MeV excitation < 6.2 MeV barrier peak!)
    const saddleAlpha = 0.52;
    const scissionAlpha = 0.78;
    const u = alpha / saddleAlpha;
    const surfaceEnergyDeltaMeV = 18.6 * u * u;
    const coulombEnergyDeltaMeV = -12.4 * u * u * (0.5 + 0.5 * u);
    const netBarrierPotentialMeV = 6.2 * (3 * u * u - 2 * u * u * u);
    // Classical turning point where 4.8 MeV slow-neutron kick runs out of energy (~α = 0.36)
    const exceedsSlowNeutronKick = alpha > 0.36;

    return {
      nuclide,
      deformationAlpha: alpha,
      atomicNumberZ: 92,
      massNumberA: 239,
      excitationMeV: 4.8,
      fissionBarrierMeV: 6.2,
      saddleAlpha,
      scissionAlpha,
      surfaceEnergyDeltaMeV,
      coulombEnergyDeltaMeV,
      netBarrierPotentialMeV,
      canFissionFromSlowNeutron: false,
      hasCrossedSaddle: alpha >= saddleAlpha,
      hasScissioned: false,
      deformationPhase: exceedsSlowNeutronKick ? 'blocked-by-barrier' : 'uphill-surface-tension',
      phaseBadgeLabel: exceedsSlowNeutronKick
        ? `Blocked by 6.2 MeV Hill (α = ${alpha.toFixed(2)})`
        : `Uphill Wobble (α = ${alpha.toFixed(2)})`,
      dropForceSummary: 'Snaps back! (4.8 < 6.2 MeV peak)',
      liveStageCaption: '²³⁸U + Slow n: 4.8 MeV kick stops below 6.2 MeV peak → snaps back!',
      massBeforeU: 239.0593,
      massAfterU: 239.0593,
      massDefectU: 0,
      releasedEnergyMeV: 0,
      productsLabel: '²³⁹U vibrates & snaps back (4.8 MeV < 6.2 MeV barrier peak!)',
    };
  }

  // Iron-56 Control (Z = 26 protons, A = 56 nucleons): peak of nuclear stability — surface tension dominates completely!
  const saddleAlpha = 0.95;
  const scissionAlpha = 1.1;
  const surfaceEnergyDeltaMeV = 54 * alpha * alpha;
  const coulombEnergyDeltaMeV = -12 * alpha * alpha;
  const netBarrierPotentialMeV = surfaceEnergyDeltaMeV + coulombEnergyDeltaMeV;
  const exceedsKick = netBarrierPotentialMeV > 6.0;

  return {
    nuclide: 'Fe56',
    deformationAlpha: alpha,
    atomicNumberZ: 26,
    massNumberA: 56,
    excitationMeV: 6.0,
    fissionBarrierMeV: 42.0,
    saddleAlpha,
    scissionAlpha,
    surfaceEnergyDeltaMeV,
    coulombEnergyDeltaMeV,
    netBarrierPotentialMeV,
    canFissionFromSlowNeutron: false,
    hasCrossedSaddle: false,
    hasScissioned: false,
    deformationPhase: exceedsKick ? 'blocked-by-barrier' : 'uphill-surface-tension',
    phaseBadgeLabel: `Steep 42 MeV Bowl (α = ${alpha.toFixed(2)})`,
    dropForceSummary: 'Only 26 protons: surface wins!',
    liveStageCaption: '⁵⁶Fe Control (26p): Peak stability—surface tension beats 26 protons!',
    massBeforeU: 55.9349,
    massAfterU: 55.9349,
    massDefectU: 0,
    releasedEnergyMeV: 0,
    productsLabel: '⁵⁶Fe Control sits at peak nuclear stability (splitting COSTS energy!)',
  };
}
