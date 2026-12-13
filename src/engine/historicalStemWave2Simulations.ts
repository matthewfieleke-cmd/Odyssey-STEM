import type { HistoricalPredictionChoice } from './historicalStemWave1Simulations';

// ============================================================================
// 1. LOUIS PASTEUR & THE SWAN-NECK FLASK (1859–1861): Biogenesis & Controls
// ============================================================================

export type PasteurFlaskMode =
  | 'intact-swan-neck'
  | 'straight-open-neck'
  | 'sealed-no-air'
  | 'tilted-swan-neck';

export interface PasteurSwanNeckState {
  flaskMode: PasteurFlaskMode;
  elapsedDays: number;
  admitsFreshAir: boolean;
  admitsAirborneSpores: boolean;
  initialSeedCellsPerMl: number;
  microbeDensityPerMl: number;
  turbidityPercent: number;
  brothStatus: 'crystal-sterile' | 'turbid-bloom';
  controlVerdict:
    | 'decisive-biogenesis-control'
    | 'confounded-no-air'
    | 'positive-contamination-control';
}

export const PASTEUR_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'air-alone-spontaneous',
    label: 'Cloudy with microbes within 48 hours—fresh oxygen itself triggers spontaneous life in rich broth',
    isSupported: false,
    feedback:
      'That was Félix Pouchet’s spontaneous-generation claim! Yet when Pasteur admitted 100% free fresh air through the curved S-neck, zero microbes ever grew.',
  },
  {
    id: 'sterile-until-tilted',
    label: 'Crystal-clear indefinitely while upright—because air diffuses freely past the S-bend while heavy dust spores settle in the low curve',
    isSupported: true,
    feedback:
      'Exact match! Separating air flow (admitted) from dust spores (trapped by gravity in the low S-bend) proved N₀ = 0 yields zero cells forever—until tilting touches the trapped dust!',
  },
  {
    id: 'vacuum-blocks-air',
    label: 'Clear only because the narrow glass curve blocks oxygen molecules from ever reaching the broth',
    isSupported: false,
    feedback:
      'Gas molecules (O₂, N₂) are ~0.3 nm wide and diffuse freely through an open glass tube! Gravity only traps much heavier micrometer-scale dust and bacterial spores in the dip.',
  },
];

export function evaluatePasteurSwanNeck(
  flaskMode: PasteurFlaskMode,
  elapsedDays: number
): PasteurSwanNeckState {
  const safeDays = Math.max(0, Math.min(30, elapsedDays));

  const admitsFreshAir = flaskMode !== 'sealed-no-air';
  const admitsAirborneSpores =
    flaskMode === 'straight-open-neck' || flaskMode === 'tilted-swan-neck';

  const initialSeedCellsPerMl = admitsAirborneSpores ? 12 : 0;

  // Carrying capacity K = 1.0e8 cells/mL in nutrient yeast-sugar broth, doubling ~12 times/day at room temp
  const carryingCapacity = 1.0e8;
  let microbeDensityPerMl = 0;

  if (initialSeedCellsPerMl > 0) {
    if (safeDays === 0) {
      microbeDensityPerMl = initialSeedCellsPerMl;
    } else {
      const rPerDay = 12 * Math.LN2; // ~8.318 day^-1
      const expTerm = Math.exp(-rPerDay * safeDays);
      microbeDensityPerMl =
        carryingCapacity /
        (1 + ((carryingCapacity - initialSeedCellsPerMl) / initialSeedCellsPerMl) * expTerm);
    }
  }

  const turbidityPercent =
    microbeDensityPerMl <= 1e3
      ? 0
      : Math.min(100, Math.max(0, ((Math.log10(microbeDensityPerMl) - 3) / 5) * 100));

  const brothStatus = turbidityPercent >= 8 ? 'turbid-bloom' : 'crystal-sterile';

  const controlVerdict =
    flaskMode === 'intact-swan-neck'
      ? 'decisive-biogenesis-control'
      : flaskMode === 'sealed-no-air'
        ? 'confounded-no-air'
        : 'positive-contamination-control';

  return {
    flaskMode,
    elapsedDays: safeDays,
    admitsFreshAir,
    admitsAirborneSpores,
    initialSeedCellsPerMl,
    microbeDensityPerMl,
    turbidityPercent,
    brothStatus,
    controlVerdict,
  };
}

// ============================================================================
// 2. PERCIVALL POTT & CHIMNEY SWEEPS' CANCER (1775): Carcinogenesis & Risk Ratio
// ============================================================================

export type PottGuildPolicy = 'london-1775-unwashed' | 'danish-daily-wash';

export interface PottSootCohortState {
  exposureYears: number;
  guildPolicy: PottGuildPolicy;
  controlIncidencePer1000: number;
  exposedIncidencePer1000: number;
  relativeRisk: number;
  somaticAdductScore: number;
  preventableFractionPct: number;
}

export const POTT_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'humoral-bile',
    label: 'An inherited imbalance of "black bile" humors—so washing coal soot off skin cannot change cancer rates',
    isSupported: false,
    feedback:
      '18th-century humoral medicine assumed tumors came purely from internal humors. Comparing unwashed London sweeps against Danish sweeps who bathed daily disproved humoral fatalism!',
  },
  {
    id: 'external-chemical-mutagen',
    label: 'Chronic coal-tar soot trapped in skin folds inflicts cumulative cellular damage—raising risk tens of times above unexposed trades, yet preventable by hygiene & protective laws',
    isSupported: true,
    feedback:
      'Spot on! Percivall Pott’s 1775 discovery proved an external environmental chemical (benzo[a]pyrene in coal soot) causes somatic cancer—launching occupational epidemiology and preventive hygiene!',
  },
  {
    id: 'instant- vanish',
    label: 'Risk drops back to 1.0× the instant a teenager quits chimney sweeping, because dividing skin cells erase past mutations',
    isSupported: false,
    feedback:
      'Pott specifically noted young men developed carcinoma years AFTER outgrowing narrow flues—because somatic DNA mutations in basal stem cells are copied forward by mitosis!',
  },
];

export function evaluatePottSootCohort(
  exposureYears: number,
  guildPolicy: PottGuildPolicy
): PottSootCohortState {
  const safeYears = Math.max(0, Math.min(15, exposureYears));
  // Baseline incidence of this rare squamous-cell carcinoma in unexposed 18th-c. tradesmen: ~0.5 per 1,000
  const controlIncidencePer1000 = 0.5;

  // Danish chimney-sweep guild mandated daily bathing & clean clothes, cutting retained coal-tar dose by ~88%
  const retentionFactor = guildPolicy === 'london-1775-unwashed' ? 1.0 : 0.12;

  // Cumulative mitotic stem-cell PAH DNA adduct index (quadratic-linear multi-hit accumulation)
  const somaticAdductScore = Number(
    (retentionFactor * (safeYears * 4.2 + 0.35 * safeYears * safeYears)).toFixed(1)
  );

  // At 10 years unwashed London exposure -> 0.5 + 1.0 * (10*1.35 + 0.16*100) = 30.0 per 1,000 (RR = 60×!)
  const addedIncidence =
    retentionFactor * (safeYears * 1.35 + 0.16 * safeYears * safeYears);
  const exposedIncidencePer1000 = Number(
    Math.min(120, controlIncidencePer1000 + addedIncidence).toFixed(2)
  );

  const relativeRisk = Number((exposedIncidencePer1000 / controlIncidencePer1000).toFixed(1));
  const preventableFractionPct =
    relativeRisk <= 1 ? 0 : Number((((relativeRisk - 1) / relativeRisk) * 100).toFixed(1));

  return {
    exposureYears: safeYears,
    guildPolicy,
    controlIncidencePer1000,
    exposedIncidencePer1000,
    relativeRisk,
    somaticAdductScore,
    preventableFractionPct,
  };
}

// ============================================================================
// 3. ALEXANDER VON HUMBOLDT ON MOUNT CHIMBORAZO (1802): Lapse Rate & Biomes
// ============================================================================

export type HumboldtClimateScenario = '1802-expedition' | 'modern-plus-2c';

export interface HumboldtChimborazoState {
  elevationM: number;
  climateScenario: HumboldtClimateScenario;
  lapseRateCPerKm: number;
  seaLevelTempC: number;
  airTempC: number;
  pressureHpa: number;
  snowlineAltitudeM: number;
  biomeZoneName: string;
  signatureTaxa: string;
  equivalentLatitudeDeg: number;
  equivalentPolewardKm: number;
}

export const HUMBOLDT_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'random-catalog',
    label: 'Each mountain peak hosts unrelated random species—altitude only changes air pressure, not plant communities',
    isSupported: false,
    feedback:
      'Before 1802, static taxonomic catalogs listed plants in isolation. Humboldt’s thermometer and barometer on Chimborazo revealed lawful climate bands repeating across continents!',
  },
  {
    id: 'lapse-rate-latitude',
    label: 'Climbing 1,000 m cools air by ~6.5 °C—stacking tropical palms, temperate forests, alpine grasses, and arctic lichens like a vertical journey from equator to pole',
    isSupported: true,
    feedback:
      'Bravo! Humboldt’s Naturgemälde proved T(h) = T₀ − 6.5 °C/km turns vertical elevation into an accelerated poleward journey (~920 km latitude per 1 km climbed)!',
  },
  {
    id: 'warmer-closer-sun',
    label: 'Higher slopes grow warmer and lusher because 5,900 m puts leaves closer to the tropical Sun',
    isSupported: false,
    feedback:
      'At 5,917 m, thin air (498 hPa) holds far less thermal energy—plunging Chimborazo’s temperature from +27 °C at sea level down to −11.5 °C below permanent ice!',
  },
];

export function evaluateHumboldtChimborazo(
  elevationM: number,
  climateScenario: HumboldtClimateScenario = '1802-expedition'
): HumboldtChimborazoState {
  const safeElevM = Math.max(0, Math.min(6263, elevationM));
  const lapseRateCPerKm = 6.5;
  const seaLevelTempC = climateScenario === '1802-expedition' ? 27.0 : 29.0;

  const elevKm = safeElevM / 1000;
  const airTempC = Number((seaLevelTempC - lapseRateCPerKm * elevKm).toFixed(1));
  const pressureHpa = Math.round(1013 * Math.exp(-safeElevM / 8350));

  // In 1802 Humboldt recorded Chimborazo's snowline near ~4,790 m (where T ≈ -4.1 °C); +2 °C pushes zones ~308 m upslope!
  const upslopeShiftM = climateScenario === '1802-expedition' ? 0 : 308;
  const snowlineAltitudeM = 4790 + upslopeShiftM;

  let biomeZoneName = '';
  let signatureTaxa = '';
  if (safeElevM < 1000 + upslopeShiftM) {
    biomeZoneName = 'Tierra Caliente · Tropical Palms';
    signatureTaxa = 'Palms, Cacao, Heliconia & Tree Ferns';
  } else if (safeElevM < 2800 + upslopeShiftM) {
    biomeZoneName = 'Tierra Templada · Cinchona Cloud Forest';
    signatureTaxa = 'Quinine Bark (Cinchona), Orchids & Oaks';
  } else if (safeElevM < 4100 + upslopeShiftM) {
    biomeZoneName = 'Páramo · Andean Shrub & Tussock Grass';
    signatureTaxa = 'Espeletia, Polylepis & Chuquiraga';
  } else if (safeElevM < snowlineAltitudeM) {
    biomeZoneName = 'High Alpine · Crustose Rock Lichens';
    signatureTaxa = 'Saxifraga, Mosses & Umbilicaria Lichens';
  } else {
    biomeZoneName = 'Nival Zone · Glacier Ice & Bare Basalt';
    signatureTaxa = 'Permanent Snowfield (Zero Vascular Plants)';
  }

  // ~0.70 °C drop per 1° poleward latitude -> 6.5 °C/km ≈ 9.28° latitude (~1,030 km) or conservatively ~8.3° (~920 km) per km elevation
  const equivalentLatitudeDeg = Number(Math.min(85, elevKm * 8.3).toFixed(1));
  const equivalentPolewardKm = Math.round(elevKm * 920);

  return {
    elevationM: safeElevM,
    climateScenario,
    lapseRateCPerKm,
    seaLevelTempC,
    airTempC,
    pressureHpa,
    snowlineAltitudeM,
    biomeZoneName,
    signatureTaxa,
    equivalentLatitudeDeg,
    equivalentPolewardKm,
  };
}

// ============================================================================
// 4. JOHN SNOW & THE 1854 BROAD STREET PUMP: Spatial Epidemiology & Attack Rate
// ============================================================================

export type SnowInvestigationMode = 'soho-pump-map' | 'grand-waterworks';

export interface JohnSnowCholeraState {
  mode: SnowInvestigationMode;
  pumpHandleRemoved: boolean;
  /** Near-pump Soho attack rate per 1,000 residents (<120 m walk to Broad St Pump) */
  nearPumpAttackPer1000: number;
  /** Outer Soho attack rate per 1,000 residents (closer to uncontaminated Rupert/Warwick pumps) */
  farPumpAttackPer1000: number;
  /** Broad Street Brewery workers right next to the pump (drank malt liquor + private deep well) */
  breweryDeaths: number;
  breweryWorkers: number;
  /** Grand Experiment: Southwark & Vauxhall Co. (sewage-polluted Battersea Thames intake) */
  southwarkHouses: number;
  southwarkDeaths: number;
  southwarkRatePer10k: number;
  /** Grand Experiment: Lambeth Waterworks Co. (clean upstream Thames Ditton intake) */
  lambethHouses: number;
  lambethDeaths: number;
  lambethRatePer10k: number;
  waterworksRelativeRisk: number;
  projectedNewDailyCases: number;
}

export const SNOW_PREDICTIONS: HistoricalPredictionChoice[] = [
  {
    id: 'airborne-miasma',
    label: 'Airborne "miasma" rising from Soho street vapors—so everyone breathing Broad Street air falls ill equally, including the brewery next door',
    isSupported: false,
    feedback:
      'Miasma theory collapsed on two anomalies Snow knocked on doors to verify: 70 Broad Street Brewery workers breathing the exact same Soho air suffered ZERO cholera deaths, while a widow miles away in clean Hampstead died after drinking bottled Broad Street pump water!',
  },
  {
    id: 'waterborne-pump-and-pipes',
    label: 'Fecal-contaminated drinking water—clustering deaths within walking distance of the Broad Street pump and multiplying risk ~8.4× in Southwark & Vauxhall water houses on mixed streets',
    isSupported: true,
    feedback:
      'Bullseye! Mapping deaths by walking time to the Broad Street pump—and comparing two water companies serving mixed houses on the exact same streets (315 vs. 37 deaths per 10,000 houses)—proved cholera is waterborne 30 years before Koch isolated Vibrio cholerae!',
  },
  {
    id: 'altitude-soil-only',
    label: 'Elevation alone—low streets always suffer 8× higher cholera regardless of which company’s pipe enters the house',
    isSupported: false,
    feedback:
      'Snow’s Grand Experiment defeated the elevation confounder: rich and poor neighbors living side-by-side at the EXACT same street elevation had an 8.4× difference in death rate depending solely on which company’s underground pipe supplied their tap!',
  },
];

export function evaluateJohnSnowCholera(
  mode: SnowInvestigationMode,
  pumpHandleRemoved: boolean
): JohnSnowCholeraState {
  // Authentic 1854 Snow Table IX figures (first 7 weeks of 1854 London epidemic)
  const southwarkHouses = 40046;
  const southwarkDeaths = 1263;
  const southwarkRatePer10k = Number(((southwarkDeaths / southwarkHouses) * 10000).toFixed(1)); // 315.4 per 10,000

  const lambethHouses = 26107;
  const lambethDeaths = 98;
  const lambethRatePer10k = Number(((lambethDeaths / lambethHouses) * 10000).toFixed(1)); // 37.5 per 10,000

  const waterworksRelativeRisk = Number((southwarkRatePer10k / lambethRatePer10k).toFixed(1)); // 8.4×

  const nearPumpAttackPer1000 = 54.0;
  const farPumpAttackPer1000 = 4.5;

  const projectedNewDailyCases = pumpHandleRemoved ? 2 : 84;

  return {
    mode,
    pumpHandleRemoved,
    nearPumpAttackPer1000,
    farPumpAttackPer1000,
    breweryDeaths: 0,
    breweryWorkers: 70,
    southwarkHouses,
    southwarkDeaths,
    southwarkRatePer10k,
    lambethHouses,
    lambethDeaths,
    lambethRatePer10k,
    waterworksRelativeRisk,
    projectedNewDailyCases,
  };
}
