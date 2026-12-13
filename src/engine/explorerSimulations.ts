// Pure, deterministic simulation engines for the 8th-Grade Explorer mission toys.
// Decoupled from React UI so every calculation is directly unit-tested with node:test.

// 1. Math: Paper Folding Exponential Growth (0 to 42 folds)
export interface PaperFoldMilestone {
  label: string;
  heightMeters: number;
  shortHeight: string;
}

export const PAPER_FOLD_MILESTONES: PaperFoldMilestone[] = [
  { label: 'Single Sheet', heightMeters: 0.0001, shortHeight: '0.1 mm' },
  { label: 'Textbooks Stack', heightMeters: 0.1, shortHeight: '10 cm' },
  { label: 'Classroom Door', heightMeters: 2, shortHeight: '2 m' },
  { label: 'Two-Story House', heightMeters: 10, shortHeight: '10 m' },
  { label: 'Eiffel Tower', heightMeters: 330, shortHeight: '330 m' },
  { label: 'Mount Everest', heightMeters: 8849, shortHeight: '8.8 km' },
  { label: 'Space Station (ISS)', heightMeters: 408_000, shortHeight: '408 km' },
  { label: 'The Moon!', heightMeters: 384_400_000, shortHeight: '384,400 km' },
];

export interface PaperFoldResult {
  folds: number;
  layers: number;
  thicknessMeters: number;
  linearThicknessMm: number;
  formattedThickness: string;
  milestone: PaperFoldMilestone;
  reachedMoon: boolean;
  moonFraction: number;
  logProgress: number; // 0..1 for visual bar
}

export function formatDistanceMeters(meters: number): string {
  if (meters < 0.01) {
    return `${(meters * 1000).toFixed(1)} mm`;
  }
  if (meters < 1) {
    return `${(meters * 100).toFixed(1)} cm`;
  }
  if (meters < 1000) {
    return `${meters.toFixed(meters < 10 ? 2 : 0)} m`;
  }
  const km = meters / 1000;
  if (km < 1000) {
    return `${km.toFixed(km < 10 ? 1 : 0)} km`;
  }
  return `${Math.round(km).toLocaleString('en-US')} km`;
}

export function computePaperFoldState(
  rawFolds: number,
  paperThicknessMm = 0.1
): PaperFoldResult {
  const folds = Math.max(0, Math.min(42, Math.round(rawFolds)));
  const layers = Math.pow(2, folds);
  const thicknessMeters = (paperThicknessMm / 1000) * layers;
  const linearThicknessMm = paperThicknessMm * (folds + 1);
  const moonMeters = 384_400_000;
  const moonFraction = thicknessMeters / moonMeters;

  let milestone = PAPER_FOLD_MILESTONES[0];
  for (const m of PAPER_FOLD_MILESTONES) {
    if (thicknessMeters >= m.heightMeters * 0.9) {
      milestone = m;
    }
  }

  const minLog = Math.log10(0.0001);
  const maxLog = Math.log10(moonMeters * 1.2);
  const logProgress = Math.max(
    0,
    Math.min(1, (Math.log10(Math.max(0.0001, thicknessMeters)) - minLog) / (maxLog - minLog))
  );

  return {
    folds,
    layers,
    thicknessMeters,
    linearThicknessMm,
    formattedThickness: formatDistanceMeters(thicknessMeters),
    milestone,
    reachedMoon: thicknessMeters >= moonMeters,
    moonFraction,
    logProgress,
  };
}

// 2. Computer Science: Caesar Cipher Shift Wheel (0-25)
export function caesarShiftText(text: string, shift: number): string {
  const normalized = ((Math.round(shift) % 26) + 26) % 26;
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      result += String.fromCharCode(((code - 65 + normalized) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      result += String.fromCharCode(((code - 97 + normalized) % 26) + 97);
    } else {
      result += text[i];
    }
  }
  return result;
}

export function caesarDecodeText(ciphertext: string, keyShift: number): string {
  return caesarShiftText(ciphertext, -keyShift);
}

// 3. Computer Engineering: Secret Vault Lock (AND, OR, NOT hardware)
export interface VaultLockState {
  a: 0 | 1; // Keycard A
  b: 0 | 1; // Fingerprint B
  c: 0 | 1; // Laser Tripwire C (must be OFF = 0)
  andOut: 0 | 1; // A AND B
  notOut: 0 | 1; // NOT C
  orOut: 0 | 1; // A OR B
  vaultOpen: boolean; // (A AND B) AND (NOT C)
  alarmTriggered: boolean; // (A OR B) AND C
  status: 'unlocked' | 'alarm' | 'locked';
}

export function evaluateVaultCircuit(
  a: 0 | 1,
  b: 0 | 1,
  c: 0 | 1
): VaultLockState {
  const andOut: 0 | 1 = a === 1 && b === 1 ? 1 : 0;
  const notOut: 0 | 1 = c === 0 ? 1 : 0;
  const orOut: 0 | 1 = a === 1 || b === 1 ? 1 : 0;
  const vaultOpen = andOut === 1 && notOut === 1;
  const alarmTriggered = orOut === 1 && c === 1;
  const status: VaultLockState['status'] = vaultOpen
    ? 'unlocked'
    : alarmTriggered
      ? 'alarm'
      : 'locked';

  return {
    a,
    b,
    c,
    andOut,
    notOut,
    orOut,
    vaultOpen,
    alarmTriggered,
    status,
  };
}

// 4. Electrical Engineering: Don't Blow the LED! (Current limiting + series/parallel)
export type LedCircuitMode = 'single' | 'series' | 'parallel';
export type LedHealthStatus = 'dim' | 'safe' | 'blown';

export interface LedCircuitState {
  effectiveResistanceOhms: number;
  currentMa: number;
  ledPowerMw: number;
  status: LedHealthStatus;
  brightness: number; // 0..1
  summary: string;
}

export function computeLedCircuit(
  supplyVoltage: number,
  ledForwardVoltage: number,
  resistorOhms: number,
  mode: LedCircuitMode = 'single'
): LedCircuitState {
  const safeR = Math.max(10, resistorOhms);
  const effectiveResistanceOhms =
    mode === 'series' ? safeR * 2 : mode === 'parallel' ? safeR / 2 : safeR;
  const voltageDrop = Math.max(0, supplyVoltage - ledForwardVoltage);
  const currentMa = (voltageDrop / effectiveResistanceOhms) * 1000;
  const ledPowerMw = ledForwardVoltage * currentMa;

  let status: LedHealthStatus;
  let summary: string;
  if (currentMa < 6) {
    status = 'dim';
    summary = 'Too dim — high resistance holds back too much current.';
  } else if (currentMa <= 25) {
    status = 'safe';
    summary = 'Sweet spot! Safe, bright glow inside the 6–25 mA LED zone.';
  } else {
    status = 'blown';
    summary = 'POP! Over 25 mA overheated the LED—add more resistance!';
  }

  const brightness =
    status === 'blown' ? 0 : Math.max(0.08, Math.min(1, currentMa / 20));

  return {
    effectiveResistanceOhms,
    currentMa,
    ledPowerMw,
    status,
    brightness,
    summary,
  };
}

// 5. Physics: Land the Mars Lander (Gravity, Thrust, Net Force, Velocity)
export interface MarsTrajectoryPoint {
  t: number;
  altitudeM: number;
  velocityMs: number; // negative = falling downward
  burning: boolean;
}

export interface MarsLanderResult {
  thrustN: number;
  burnAltitudeM: number;
  netForceDuringBurnN: number;
  outcome: 'soft-landing' | 'crash' | 'floated-away';
  touchdownSpeedMs: number;
  flightTimeS: number;
  points: MarsTrajectoryPoint[];
  summary: string;
}

export function simulateMarsDescent(
  thrustN: number,
  burnAltitudeM: number
): MarsLanderResult {
  const massKg = 1000;
  const marsG = 3.72; // m/s^2
  const gravityForceN = massKg * marsG; // 3720 N downward
  const dt = 0.2;

  let t = 0;
  let altitude = 300; // meters (right after parachute separation)
  let velocity = -15; // m/s falling downward
  const points: MarsTrajectoryPoint[] = [{ t, altitudeM: altitude, velocityMs: velocity, burning: false }];

  let outcome: MarsLanderResult['outcome'] = 'crash';
  let touchdownSpeedMs = Math.abs(velocity);

  for (let step = 0; step < 300; step++) {
    const burning = altitude <= burnAltitudeM;
    // Real NASA Mars landers hold a steady 2 m/s gentle descent if already slowed near ground (< 40m)
    const gentleTerminalHold =
      burning && altitude <= 40 && velocity >= -2.5 && velocity <= 0.5 && thrustN <= 8200;
    const upwardForce = gentleTerminalHold ? gravityForceN : burning ? thrustN : 0;
    const netAccel = (upwardForce - gravityForceN) / massKg;

    velocity = gentleTerminalHold ? -2.0 : velocity + netAccel * dt;
    altitude += velocity * dt;
    t += dt;

    if (altitude <= 0) {
      touchdownSpeedMs = Math.abs(velocity);
      points.push({ t, altitudeM: 0, velocityMs: velocity, burning });
      outcome = touchdownSpeedMs <= 5.5 ? 'soft-landing' : 'crash';
      break;
    }

    if (step % 2 === 0) {
      points.push({ t, altitudeM: altitude, velocityMs: velocity, burning });
    }

    // If thrust is too strong and reverses the lander high above the surface
    if (velocity > 8 && altitude > Math.min(340, burnAltitudeM + 40)) {
      touchdownSpeedMs = Math.abs(velocity);
      outcome = 'floated-away';
      break;
    }
  }

  const netForceDuringBurnN = thrustN - gravityForceN;
  const summary =
    outcome === 'soft-landing'
      ? `Touchdown at ${touchdownSpeedMs.toFixed(1)} m/s! Upward thrust canceled gravity just in time.`
      : outcome === 'floated-away'
        ? `Too much upward net force (+${Math.round(netForceDuringBurnN)} N) pushed the lander back into the sky!`
        : `Hit Mars at ${touchdownSpeedMs.toFixed(1)} m/s—start the retro-burn higher or increase thrust above 3,720 N.`;

  return {
    thrustN,
    burnAltitudeM,
    netForceDuringBurnN,
    outcome,
    touchdownSpeedMs,
    flightTimeS: Number(t.toFixed(1)),
    points,
    summary,
  };
}

// 6. Chemistry: Why Ice Floats (Temperature -> Lattice Expansion -> Density)
export interface WaterIceState {
  tempC: number;
  phase: 'liquid-warm' | 'liquid-dense' | 'solid-ice';
  densityGCm3: number;
  relativeVolume: number; // 1.000 at 4°C, ~1.091 for ice
  crystalOrder: number; // 0 (free liquid) .. 1 (locked hexagonal crystal)
  floats: boolean;
  summary: string;
}

export function computeWaterIceState(rawTempC: number): WaterIceState {
  const tempC = Math.max(-10, Math.min(20, Math.round(rawTempC)));

  if (tempC <= 0) {
    // Ice crystal locked into open hexagonal rings
    const densityGCm3 = Number((0.917 + Math.max(0, tempC + 10) * 0.0001).toFixed(3));
    return {
      tempC,
      phase: 'solid-ice',
      densityGCm3,
      relativeVolume: Number((1 / densityGCm3).toFixed(3)),
      crystalOrder: 1,
      floats: true,
      summary:
        'Hydrogen bonds lock water into open hexagons with empty pockets—volume expands ~9% so ice floats!',
    };
  }

  // Liquid water peaks in density right at 4°C (1.000 g/cm³)
  const distFrom4 = Math.abs(tempC - 4);
  const densityGCm3 = Number((1.0 - distFrom4 * distFrom4 * 0.000008).toFixed(4));
  const crystalOrder = tempC <= 4 ? (4 - tempC) * 0.12 : 0;

  return {
    tempC,
    phase: tempC <= 6 ? 'liquid-dense' : 'liquid-warm',
    densityGCm3,
    relativeVolume: Number((1 / densityGCm3).toFixed(3)),
    crystalOrder,
    floats: false,
    summary:
      tempC <= 6
        ? 'Peak density (~1.000 g/cm³ at 4°C)! Cold liquid water packs tightly and sinks to the lake bottom where fish stay warm.'
        : 'Warm liquid molecules slide and tumble right past each other with no open crystal gaps.',
  };
}

// 7. Biology: Ice Age Creature Survival Simulator
export interface CreatureGeneration {
  generation: number;
  tempC: number;
  snowCoverPct: number;
  population: number;
}

export interface CreatureEvoResult {
  fur: number; // 1..5
  size: number; // 1..5
  camo: number; // 1..5 (1 = dark brown, 5 = snow white)
  generations: CreatureGeneration[];
  finalPopulation: number;
  survived: boolean;
  primaryFeedback: string;
}

export function simulateIceAgeEvolution(
  rawFur: number,
  rawSize: number,
  rawCamo: number
): CreatureEvoResult {
  const fur = Math.max(1, Math.min(5, Math.round(rawFur)));
  const size = Math.max(1, Math.min(5, Math.round(rawSize)));
  const camo = Math.max(1, Math.min(5, Math.round(rawCamo)));

  const temps = [8, 1, -7, -14, -20, -25];
  const snowPcts = [15, 35, 60, 80, 92, 98];

  let pop = 100;
  const generations: CreatureGeneration[] = [];

  for (let g = 0; g < temps.length; g++) {
    generations.push({
      generation: g,
      tempC: temps[g],
      snowCoverPct: snowPcts[g],
      population: Math.round(pop),
    });

    const coldSeverity = Math.max(0, (5 - temps[g]) / 30); // 0..1
    const snowFactor = snowPcts[g] / 100;

    // Insulation score from fur + Bergmann's body-size heat retention
    const insulation = (fur / 5) * 0.65 + (size / 5) * 0.35;
    // Slight food penalty if gigantic (size 5) without good fur
    const foodPenalty = size === 5 ? 0.04 : 0;
    // Camouflage protection in snow
    const stealth = camo / 5;

    const coldSurvival = 1 - coldSeverity * Math.max(0, 0.88 - insulation);
    const predatorSurvival = 1 - snowFactor * Math.max(0, 0.55 - stealth * 0.52);

    const multiplier = Math.max(0.25, Math.min(1.12, coldSurvival * predatorSurvival * 1.15 - foodPenalty));
    pop = Math.max(0, Math.min(180, pop * multiplier));
  }

  const finalPopulation = Math.round(pop);
  const survived = finalPopulation >= 70;

  let primaryFeedback: string;
  if (survived) {
    primaryFeedback =
      'Thriving Ice Age herd! Thick fur, heat-saving body mass, and snowy camouflage won natural selection.';
  } else if (fur <= 2) {
    primaryFeedback =
      'Too thin a coat! Freezing temperatures (−25°C) drained body heat faster than the herd could recover.';
  } else if (camo <= 2) {
    primaryFeedback =
      'Spotted in the snow! Dark fur stood out against 98% white snowpack, letting Ice Age predators pick them off.';
  } else {
    primaryFeedback =
      'Small body size loses heat quickly in deep freezes—try boosting body size or fur thickness.';
  }

  return {
    fur,
    size,
    camo,
    generations,
    finalPopulation,
    survived,
    primaryFeedback,
  };
}

// 8. Big History: The Cosmic Calendar (Jan 1 – Dec 31)
export interface CosmicCalendarMilestone {
  dayOfYear: number;
  calendarLabel: string;
  realTimeAgo: string;
  title: string;
  detail: string;
  accent: string;
}

export const COSMIC_CALENDAR_MILESTONES: CosmicCalendarMilestone[] = [
  {
    dayOfYear: 1,
    calendarLabel: 'Jan 1 · 12:00 AM',
    realTimeAgo: '13.8 billion years ago',
    title: 'The Big Bang',
    detail: 'Space, time, and primordial Hydrogen & Helium burst into existence.',
    accent: '#C2410C',
  },
  {
    dayOfYear: 131,
    calendarLabel: 'May 11',
    realTimeAgo: '8.8 billion years ago',
    title: 'Milky Way Galaxy Forms',
    detail: 'Billions of stars swirl together into our home spiral galaxy.',
    accent: '#7C3AED',
  },
  {
    dayOfYear: 245,
    calendarLabel: 'Sep 2',
    realTimeAgo: '4.5 billion years ago',
    title: 'Sun & Earth Are Born',
    detail: 'Two-thirds of the entire Cosmic Year pass before Earth even exists!',
    accent: '#2563EB',
  },
  {
    dayOfYear: 264,
    calendarLabel: 'Sep 21',
    realTimeAgo: '3.8 billion years ago',
    title: 'First Microscopic Life',
    detail: 'Simple single-celled microbes appear in Earth’s early oceans.',
    accent: '#059669',
  },
  {
    dayOfYear: 351,
    calendarLabel: 'Dec 17',
    realTimeAgo: '540 million years ago',
    title: 'Cambrian Explosion',
    detail: 'Complex ocean animals with eyes, shells, and spines evolve rapidly.',
    accent: '#0D9488',
  },
  {
    dayOfYear: 359,
    calendarLabel: 'Dec 25',
    realTimeAgo: '230 million years ago',
    title: 'Age of Dinosaurs Begins',
    detail: 'Dinosaurs roam Earth for 5 Cosmic Days—until an asteroid hits on Dec 30.',
    accent: '#D97706',
  },
  {
    dayOfYear: 365,
    calendarLabel: 'Dec 31 · 11:52 PM',
    realTimeAgo: '300,000 years ago → Today',
    title: 'All of Human History!',
    detail: 'Homo sapiens appear at 11:52 PM; pyramids, science, and the internet happen in the final 14 seconds!',
    accent: '#E11D48',
  },
];

const MONTH_DAYS = [
  { name: 'Jan', days: 31 },
  { name: 'Feb', days: 28 },
  { name: 'Mar', days: 31 },
  { name: 'Apr', days: 30 },
  { name: 'May', days: 31 },
  { name: 'Jun', days: 30 },
  { name: 'Jul', days: 31 },
  { name: 'Aug', days: 31 },
  { name: 'Sep', days: 30 },
  { name: 'Oct', days: 31 },
  { name: 'Nov', days: 30 },
  { name: 'Dec', days: 31 },
];

export interface CosmicCalendarReadout {
  dayOfYear: number;
  monthDay: string;
  yearsAgoBillions: number;
  yearsAgoFormatted: string;
  activeMilestone: CosmicCalendarMilestone;
  percentOfCosmicHistory: number;
}

export function dayOfYearToMonthDay(rawDay: number): string {
  let remaining = Math.max(1, Math.min(365, Math.round(rawDay)));
  for (const m of MONTH_DAYS) {
    if (remaining <= m.days) {
      return `${m.name} ${remaining}`;
    }
    remaining -= m.days;
  }
  return 'Dec 31';
}

export function computeCosmicCalendarState(rawDay: number): CosmicCalendarReadout {
  const dayOfYear = Math.max(1, Math.min(365, Math.round(rawDay)));
  const fractionElapsed = (dayOfYear - 1) / 364;
  const yearsAgoBillions = Math.max(0, 13.8 * (1 - fractionElapsed));

  let yearsAgoFormatted: string;
  if (dayOfYear === 365) {
    yearsAgoFormatted = 'Last 37.8M yrs → Present';
  } else if (yearsAgoBillions >= 1) {
    yearsAgoFormatted = `${yearsAgoBillions.toFixed(1)} billion yrs ago`;
  } else {
    yearsAgoFormatted = `${Math.round(yearsAgoBillions * 1000)} million yrs ago`;
  }

  let activeMilestone = COSMIC_CALENDAR_MILESTONES[0];
  let bestDist = Infinity;
  for (const m of COSMIC_CALENDAR_MILESTONES) {
    const dist = Math.abs(m.dayOfYear - dayOfYear);
    if (dist <= bestDist) {
      bestDist = dist;
      activeMilestone = m;
    }
  }

  return {
    dayOfYear,
    monthDay: dayOfYearToMonthDay(dayOfYear),
    yearsAgoBillions,
    yearsAgoFormatted,
    activeMilestone,
    percentOfCosmicHistory: Math.round(fractionElapsed * 100),
  };
}
