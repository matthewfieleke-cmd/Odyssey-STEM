/**
 * Pure, deterministic-steppable avian curiosity, icon-ring geometry & natural
 * perched behavior director for Odie.
 *
 * Keeps Odie organically alive on every in-app sage-ring perch:
 *   • Analytical +24° tilted oval ring geometry matching the Odyssey app icon
 *   • Free-ranging perches anywhere along both upper & lower arcs, facing either way
 *   • Continuous chest breathing, crisp curious head glances & organic single/double blinks
 *   • Weighted anti-repeat repertoire of natural avian actions:
 *       - `flutter`: lively 2–3 beat in-place wing ruffle & feather settle
 *       - `turn`: nimble micro-hop pivot switching facing direction
 *       - `hop`: buoyant spring arc to any fresh upper/lower arc spot & facing
 *       - `hoverResettle`: small buoyant lift just above the ring tile with soft wingbeats,
 *         upright aerodynamic flare & smooth wing-fold touchdown back onto the ring
 *   • Screen-aware cadence: lively on Home & grids, calmer inside active lessons
 */

export type PerchRingSpot = 'upper' | 'lower';

export type PerchedActionKind = 'flutter' | 'turn' | 'hop' | 'hoverResettle';

export type OdiePerchVisualState =
  | 'idle'
  | 'flutter'
  | 'turning'
  | 'hopping'
  | 'hovering'
  | 'airborne';

export interface PerchAnchorNormalized {
  /** Normalized horizontal position inside the badge [0..1] (0.5 = center). */
  nx: number;
  /** Normalized vertical position inside the badge [0..1] (0.5 = center). */
  ny: number;
  /** Default body facing direction when resting at this spot (+1 = right, -1 = left). */
  defaultFacing: 1 | -1;
}

export interface PerchOriginSnapshot {
  spot: PerchRingSpot;
  nx: number;
  ny: number;
  facing: 1 | -1;
}

/**
 * Live 60fps telemetry from spinning 3D monolith cards so Odie actively watches,
 * tilts his head in rhythm, hops curiously, startles on momentum clashes, and
 * celebrates high-speed overdrive spins right from his top-right ring perch.
 */
export interface OdieSpinObservation {
  active: boolean;
  /** Normalized horizontal screen coordinate of the active spinning card [0..1]. */
  cardNx: number;
  /** Normalized vertical screen coordinate of the active spinning card [0..1]. */
  cardNy: number;
  /** Current angular speed (rad/s) of the observed card. */
  angularSpeed: number;
  /** Cumulative spin phase (radians) driving rhythmic head-cocking & bobbing. */
  spinPhaseRad: number;
  /** Normalized high-speed overdrive intensity [0..1]. */
  overdrive: number;
  /** Monotonic event counters: */
  grabNonce: number;
  clashNonce: number;
  overdriveNonce: number;
  settleNonce: number;
}

/**
 * Exact normalized geometry of the tilted calligraphic sage-green O-ring
 * matching Odyssey's app icon (in [0..1] badge coordinates).
 */
export const ICON_RING_GEOMETRY = {
  cx: 0.505,
  cy: 0.505,
  rx: 0.248,
  ry: 0.331,
  rotationDeg: 24,
  rotationRad: (24 * Math.PI) / 180,
} as const;

/**
 * Evaluates an exact foot-grip coordinate anywhere along the tilted icon ring's
 * upper crest arc or lower inner cradle arc.
 *
 * @param spot 'upper' (top crest rim) or 'lower' (bottom inner cradle)
 * @param arcU Normalized position along the arc in [-1..1] (0 = centered crest/cradle)
 */
export function sampleRingArcPoint(
  spot: PerchRingSpot,
  arcU = 0
): { nx: number; ny: number } {
  const u = Math.max(-1, Math.min(1, arcU));
  const { cx, cy, rx, ry, rotationRad } = ICON_RING_GEOMETRY;
  const cosR = Math.cos(rotationRad);
  const sinR = Math.sin(rotationRad);

  // Offset base angle by -0.14 rad so u = 0 sits near the true visual crest/cradle
  // of the +24 deg tilted oval, spanning cleanly across ±0.48 rad (~±28 deg)
  const baseTheta = spot === 'upper' ? -Math.PI * 0.5 - 0.14 : Math.PI * 0.5 - 0.14;
  // For lower arc, invert u so u = -1 is left and u = +1 is right on screen
  const signedU = spot === 'upper' ? u : -u;
  const theta = baseTheta + signedU * 0.48;

  const lx = rx * Math.cos(theta);
  const ly = ry * Math.sin(theta);
  const nx = cx + lx * cosR - ly * sinR;
  const nyCenter = cy + lx * sinR + ly * cosR;

  // Lift toes subtly to sit cleanly atop the ring stroke (upper outer rim / lower inner cradle)
  const rimOffset = spot === 'upper' ? -0.022 : -0.024;
  return {
    nx,
    ny: nyCenter + rimOffset,
  };
}

const UPPER_CENTER = sampleRingArcPoint('upper', 0);
const LOWER_CENTER = sampleRingArcPoint('lower', 0);

/**
 * Default centered anchors for upper and lower ring arcs (used for fallback handoff & landing).
 */
export const PERCH_RING_ANCHORS: Record<PerchRingSpot, PerchAnchorNormalized> = {
  upper: { nx: UPPER_CENTER.nx, ny: UPPER_CENTER.ny, defaultFacing: 1 },
  lower: { nx: LOWER_CENTER.nx, ny: LOWER_CENTER.ny, defaultFacing: -1 },
};

/** Default action durations (ms). */
export const RING_HOP_DURATION_MS = 560;
export const WING_FLUTTER_DURATION_MS = 640;
export const PERCH_TURN_DURATION_MS = 380;
export const HOVER_RESETTLE_DURATION_MS = 1280;

/** Natural action interval bounds for lively (Home/Grids) vs quiet (Lessons) screens. */
export const MIN_LIVELY_ACTION_MS = 2_800;
export const MAX_LIVELY_ACTION_MS = 6_600;
export const MIN_QUIET_ACTION_MS = 14_000;
export const MAX_QUIET_ACTION_MS = 28_000;

/** Backwards-compatible aliases kept for external consumers. */
export const MIN_HOP_INTERVAL_MS = MIN_LIVELY_ACTION_MS;
export const MAX_HOP_INTERVAL_MS = MAX_LIVELY_ACTION_MS;

export interface ActivePerchAction {
  kind: PerchedActionKind;
  fromSpot: PerchRingSpot;
  toSpot: PerchRingSpot;
  fromArcU: number;
  toArcU: number;
  fromFacing: 1 | -1;
  toFacing: 1 | -1;
  elapsedMs: number;
  durationMs: number;
  /** Peak lift height (normalized badge units) for hoverResettle or hop variety. */
  liftHeight: number;
  /** Lateral drift sign/amount for hoverResettle or hop arc variety. */
  driftX: number;
  /** Intensity scalar (softer inside lessons). */
  intensity: number;
}

export interface CuriosityBehaviorState {
  spot: PerchRingSpot;
  /** Current normalized position along the active arc [-1..1]. */
  arcU: number;
  /** Current resting body facing direction (+1 = right, -1 = left). */
  facing: 1 | -1;
  /** Active perched behavior animation, or null while calmly observing. */
  action: ActivePerchAction | null;
  /** Most recent completed action kind (used to avoid repetitive loops). */
  lastActionKind: PerchedActionKind | null;
  /** Countdown (ms) until the next autonomous natural perched action. */
  nextActionMs: number;
  /** Accumulated time for smooth breathing oscillator. */
  breathTimeSec: number;

  // Crisp bird-like head saccade interpolation
  headYaw: number;
  headPitch: number;
  headRoll: number;
  headFromYaw: number;
  headFromPitch: number;
  headFromRoll: number;
  headTargetYaw: number;
  headTargetPitch: number;
  headTargetRoll: number;
  headMoveElapsedMs: number;
  headMoveDurationMs: number;
  nextHeadGlanceMs: number;

  // Natural eye blinks
  blinkElapsedMs: number;
  blinkDurationMs: number;
  isBlinking: boolean;
  pendingDoubleBlink: boolean;
  nextBlinkMs: number;

  // Subtle wing-shoulder feather settle / attentive hover perk
  shrugElapsedMs: number;
  shrugDurationMs: number;
  shrugAmp: number;
  nextShrugMs: number;

  // Live 3D card-spin observation tracking
  lastSpinGrabNonce: number;
  lastSpinClashNonce: number;
  lastSpinOverdriveNonce: number;
  lastSpinSettleNonce: number;
  sustainedSpinElapsedMs: number;
}

export interface SampledPerchRigPose {
  /** Current foot-grip position in normalized badge coordinates [0..1]. */
  anchorNx: number;
  anchorNy: number;
  /** Current resting/landing arc spot for handoff reporting. */
  spot: PerchRingSpot;
  /** Current facing direction (+1 = right, -1 = left). */
  facing: 1 | -1;
  /** Semantic perched visual state for DOM attributes & verification. */
  visualState: OdiePerchVisualState;
  /** True while executing any active perched movement (hop, hover, flutter, turn). */
  isHopping: boolean;
  /** Dynamic altitude lift [0..1] for shadow offset & spread. */
  airAltitude: number;
  /** Body 3D orientation (radians). */
  yaw: number;
  pitch: number;
  roll: number;
  /** Wing fold [0 = full wingspan, 1 = sleek folded profile]. */
  wingFold: number;
  /** Wingbeat angle (radians) used during flutters, hops & hover-resettles. */
  flapAngle: number;
  midAngle: number;
  tipAngle: number;
  /** Tail fan spread [0..1]. */
  tailSpread: number;
  /** Leg extension [0 = tucked, 1 = standing tall on ring, 0.72 = crouched]. */
  legExtension: number;
  /** Head articulation relative to body (radians). */
  headYaw: number;
  headPitch: number;
  headRoll: number;
  /** Eye closure [0 = open, 1 = closed]. */
  blink: number;
  /** Gentle chest breathing offset [-1..1]. */
  breathe: number;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) * 0.5;
}

function randRange(min: number, max: number, rng: () => number): number {
  return min + (max - min) * rng();
}

function facingToYaw(facing: 1 | -1): number {
  return facing > 0 ? 1.32 : -1.32;
}

function nextActionInterval(quiet: boolean, rng: () => number): number {
  return quiet
    ? randRange(MIN_QUIET_ACTION_MS, MAX_QUIET_ACTION_MS, rng)
    : randRange(MIN_LIVELY_ACTION_MS, MAX_LIVELY_ACTION_MS, rng);
}

/**
 * Picks a natural inquisitive head angle relative to the resting body orientation.
 */
function pickCuriousHeadTarget(
  spot: PerchRingSpot,
  quiet: boolean,
  rng: () => number
): { yaw: number; pitch: number; roll: number } {
  const rollScale = quiet ? 0.55 : 1.05;
  const r = rng();
  if (r < 0.28) {
    // Glance curiously outward / left
    return {
      yaw: randRange(-0.56, -0.22, rng),
      pitch: randRange(-0.15, 0.08, rng),
      roll: randRange(-0.20, 0.20, rng) * rollScale,
    };
  }
  if (r < 0.58) {
    // Glance curiously right / toward wordmark
    return {
      yaw: randRange(0.22, 0.60, rng),
      pitch: randRange(-0.16, 0.06, rng),
      roll: randRange(-0.22, 0.22, rng) * rollScale,
    };
  }
  if (r < 0.82) {
    // Curious inspection downward toward subject cards (or upward when perched in lower cradle)
    return {
      yaw: randRange(-0.36, 0.36, rng),
      pitch: spot === 'upper' ? randRange(0.08, 0.25, rng) : randRange(-0.22, -0.05, rng),
      roll: (rng() < 0.5 ? -1 : 1) * randRange(0.14, 0.28, rng) * rollScale,
    };
  }
  // Calm centered poise looking gently forward
  return {
    yaw: randRange(-0.1, 0.12, rng),
    pitch: randRange(-0.08, 0.04, rng),
    roll: randRange(-0.06, 0.06, rng) * rollScale,
  };
}

/**
 * Picks a natural fresh destination along either the same arc (sidestep) or
 * the opposite arc (cross-ring), choosing left or right facing organically.
 */
function pickNaturalRingDestination(
  state: CuriosityBehaviorState,
  preferOppositeArc: boolean,
  rng: () => number
): { spot: PerchRingSpot; arcU: number; facing: 1 | -1 } {
  const switchArc = preferOppositeArc ? rng() < 0.72 : rng() < 0.56;
  const toSpot: PerchRingSpot = switchArc
    ? state.spot === 'upper'
      ? 'lower'
      : 'upper'
    : state.spot;

  let toArcU = randRange(-0.88, 0.88, rng);
  // Ensure same-arc sidestep hops move a clearly visible distance along the curve
  if (toSpot === state.spot && Math.abs(toArcU - state.arcU) < 0.55) {
    toArcU = state.arcU >= 0 ? randRange(-0.88, -0.25, rng) : randRange(0.25, 0.88, rng);
  }

  // Choose facing naturally: mix of travel-aligned and independent curious facing
  const fromPt = sampleRingArcPoint(state.spot, state.arcU);
  const toPt = sampleRingArcPoint(toSpot, toArcU);
  const dx = toPt.nx - fromPt.nx;
  const travelFacing: 1 | -1 = dx >= 0 ? 1 : -1;
  const toFacing: 1 | -1 =
    rng() < 0.55 ? travelFacing : rng() < 0.5 ? 1 : -1;

  return { spot: toSpot, arcU: toArcU, facing: toFacing };
}

export function createCuriosityState(
  initialSpot: PerchRingSpot = 'upper',
  quiet = false,
  rng: () => number = Math.random
): CuriosityBehaviorState {
  // Start near the classic upper-crest profile facing right toward "Odyssey"
  const initialArcU = initialSpot === 'upper' ? 0 : 0;
  const initialFacing: 1 | -1 = initialSpot === 'upper' ? 1 : -1;
  // Short initial lively countdown so Odie feels spirited & alive shortly after open
  const firstActionMs = quiet
    ? randRange(MIN_QUIET_ACTION_MS, MAX_QUIET_ACTION_MS, rng)
    : randRange(1_900, 3_800, rng);

  return {
    spot: initialSpot,
    arcU: initialArcU,
    facing: initialFacing,
    action: null,
    lastActionKind: null,
    nextActionMs: firstActionMs,
    breathTimeSec: rng() * Math.PI * 2,

    headYaw: 0.06,
    headPitch: -0.04,
    headRoll: 0.04,
    headFromYaw: 0.06,
    headFromPitch: -0.04,
    headFromRoll: 0.04,
    headTargetYaw: 0.06,
    headTargetPitch: -0.04,
    headTargetRoll: 0.04,
    headMoveElapsedMs: 160,
    headMoveDurationMs: 160,
    nextHeadGlanceMs: randRange(quiet ? 1600 : 750, quiet ? 3400 : 1900, rng),

    blinkElapsedMs: 0,
    blinkDurationMs: 135,
    isBlinking: false,
    pendingDoubleBlink: false,
    nextBlinkMs: randRange(1600, 4000, rng),

    shrugElapsedMs: 0,
    shrugDurationMs: 0,
    shrugAmp: 0,
    nextShrugMs: randRange(4500, 10500, rng),

    lastSpinGrabNonce: 0,
    lastSpinClashNonce: 0,
    lastSpinOverdriveNonce: 0,
    lastSpinSettleNonce: 0,
    sustainedSpinElapsedMs: 0,
  };
}

/**
 * Triggers an immediate attentive head-cock & cheerful mini-flutter/perk (e.g. on hover).
 */
export function triggerCuriousPerk(
  state: CuriosityBehaviorState,
  rng: () => number = Math.random
): void {
  state.headFromYaw = state.headYaw;
  state.headFromPitch = state.headPitch;
  state.headFromRoll = state.headRoll;
  state.headTargetYaw = randRange(-0.26, 0.34, rng);
  state.headTargetPitch = randRange(-0.2, -0.08, rng);
  state.headTargetRoll = (rng() < 0.5 ? -1 : 1) * randRange(0.18, 0.28, rng);
  state.headMoveElapsedMs = 0;
  state.headMoveDurationMs = 130;
  state.nextHeadGlanceMs = randRange(1000, 2000, rng);

  state.shrugElapsedMs = 0;
  state.shrugDurationMs = 380;
  state.shrugAmp = 0.20;
}

/**
 * Triggers a lively spontaneous in-place wing flutter / feather ruffle.
 */
export function triggerWingFlutter(
  state: CuriosityBehaviorState,
  quiet = false,
  rng: () => number = Math.random
): void {
  if (state.action) return;
  state.action = {
    kind: 'flutter',
    fromSpot: state.spot,
    toSpot: state.spot,
    fromArcU: state.arcU,
    toArcU: state.arcU,
    fromFacing: state.facing,
    toFacing: state.facing,
    elapsedMs: 0,
    durationMs: Math.round(randRange(560, 720, rng)),
    liftHeight: 0,
    driftX: 0,
    intensity: quiet ? 0.62 : 1.0,
  };
  state.nextActionMs = nextActionInterval(quiet, rng);
}

/**
 * Triggers a nimble in-place micro-hop pivot switching Odie's facing direction.
 */
export function triggerPerchTurn(
  state: CuriosityBehaviorState,
  quiet = false,
  rng: () => number = Math.random
): void {
  if (state.action) return;
  const nextFacing: 1 | -1 = state.facing > 0 ? -1 : 1;
  state.action = {
    kind: 'turn',
    fromSpot: state.spot,
    toSpot: state.spot,
    fromArcU: state.arcU,
    toArcU: Math.max(-0.9, Math.min(0.9, state.arcU + randRange(-0.14, 0.14, rng))),
    fromFacing: state.facing,
    toFacing: nextFacing,
    elapsedMs: 0,
    durationMs: PERCH_TURN_DURATION_MS,
    liftHeight: 0.065,
    driftX: 0,
    intensity: quiet ? 0.72 : 1.0,
  };
  state.nextActionMs = nextActionInterval(quiet, rng);
}

/**
 * Triggers a buoyant spring-arc hop to a fresh natural spot on either the top or
 * bottom arc, facing either direction.
 */
export function triggerRingHop(
  state: CuriosityBehaviorState,
  quiet = false,
  rng: () => number = Math.random,
  overrideTarget?: { spot?: PerchRingSpot; arcU?: number; facing?: 1 | -1 }
): void {
  if (state.action) return;
  const picked = pickNaturalRingDestination(state, false, rng);
  const toSpot = overrideTarget?.spot ?? picked.spot;
  const toArcU = overrideTarget?.arcU ?? picked.arcU;
  const toFacing = overrideTarget?.facing ?? picked.facing;

  const sameArc = toSpot === state.spot;
  state.action = {
    kind: 'hop',
    fromSpot: state.spot,
    toSpot,
    fromArcU: state.arcU,
    toArcU,
    fromFacing: state.facing,
    toFacing,
    elapsedMs: 0,
    durationMs: sameArc
      ? Math.round(randRange(440, 520, rng))
      : RING_HOP_DURATION_MS,
    liftHeight: sameArc ? 0.12 : toSpot === 'upper' ? 0.19 : 0.13,
    driftX: toSpot === 'lower' ? 0.08 : -0.07,
    intensity: quiet ? 0.78 : 1.0,
  };
  state.nextActionMs = nextActionInterval(quiet, rng);
}

/**
 * Triggers a small buoyant hover-and-resettle mini-flight just above the ring tile:
 * springs gently up with 2–3 soft gull-wing beats, flares upright, and folds wings
 * smoothly back onto a chosen arc spot.
 */
export function triggerHoverResettle(
  state: CuriosityBehaviorState,
  quiet = false,
  rng: () => number = Math.random,
  overrideTarget?: { spot?: PerchRingSpot; arcU?: number; facing?: 1 | -1 }
): void {
  if (state.action) return;
  // Bias landing cleanly onto a fresh upper or lower arc spot
  const toSpot: PerchRingSpot =
    overrideTarget?.spot ?? (rng() < 0.72 ? 'upper' : 'lower');
  let toArcU = overrideTarget?.arcU ?? randRange(-0.82, 0.82, rng);
  if (toSpot === state.spot && Math.abs(toArcU - state.arcU) < 0.35) {
    toArcU = state.arcU >= 0 ? randRange(-0.78, -0.18, rng) : randRange(0.18, 0.78, rng);
  }
  const toFacing: 1 | -1 = overrideTarget?.facing ?? (rng() < 0.5 ? 1 : -1);

  state.action = {
    kind: 'hoverResettle',
    fromSpot: state.spot,
    toSpot,
    fromArcU: state.arcU,
    toArcU,
    fromFacing: state.facing,
    toFacing,
    elapsedMs: 0,
    durationMs: Math.round(randRange(1160, 1380, rng)),
    liftHeight: quiet ? 0.18 : randRange(0.28, 0.38, rng),
    driftX: (rng() < 0.5 ? -1 : 1) * randRange(0.08, 0.17, rng),
    intensity: quiet ? 0.72 : 1.0,
  };
  state.nextActionMs = nextActionInterval(quiet, rng);
}

/**
 * Selects the next spontaneous natural perched action using weighted probabilities
 * and an anti-repeat damper so Odie never feels scripted or repetitive.
 */
function dispatchNaturalAutonomousAction(
  state: CuriosityBehaviorState,
  quiet: boolean,
  rng: () => number
): void {
  const baseWeights: Record<PerchedActionKind, number> = quiet
    ? { flutter: 0.42, turn: 0.24, hop: 0.24, hoverResettle: 0.10 }
    : { hop: 0.36, flutter: 0.26, hoverResettle: 0.22, turn: 0.16 };

  const kinds: PerchedActionKind[] = ['hop', 'flutter', 'hoverResettle', 'turn'];
  let total = 0;
  const weights = kinds.map((k) => {
    const damp = state.lastActionKind === k ? 0.25 : 1.0;
    const w = baseWeights[k] * damp;
    total += w;
    return w;
  });

  let roll = rng() * total;
  let chosen: PerchedActionKind = 'hop';
  for (let i = 0; i < kinds.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      chosen = kinds[i];
      break;
    }
  }

  switch (chosen) {
    case 'flutter':
      triggerWingFlutter(state, quiet, rng);
      break;
    case 'turn':
      triggerPerchTurn(state, quiet, rng);
      break;
    case 'hoverResettle':
      triggerHoverResettle(state, quiet, rng);
      break;
    case 'hop':
    default:
      triggerRingHop(state, quiet, rng);
      break;
  }
}

/**
 * Advances Odie's perched curiosity & natural behavior director by `dtMs` milliseconds
 * and returns the sampled 3D rig pose for rendering.
 */
export function stepCuriosityState(
  state: CuriosityBehaviorState,
  dtMs: number,
  options: {
    quiet?: boolean;
    reducedMotion?: boolean;
    rng?: () => number;
    spinObservation?: OdieSpinObservation | null;
  } = {}
): SampledPerchRigPose {
  const quiet = Boolean(options.quiet);
  const reducedMotion = Boolean(options.reducedMotion);
  const rng = options.rng ?? Math.random;
  const obs = options.spinObservation ?? null;
  const safeDt = Math.max(0, Math.min(dtMs, 100));

  if (!reducedMotion) {
    state.breathTimeSec += safeDt / 1000;

    // 0. Live reactions to 3D monolith card grabs, spins, momentum clashes & overdrive!
    if (obs) {
      // A. Overdrive celebration (highest excitement: buoyant hover-resettle or exuberant flutter!)
      if (obs.overdriveNonce > state.lastSpinOverdriveNonce) {
        state.lastSpinOverdriveNonce = obs.overdriveNonce;
        // Interrupt minor turns/flutters so Odie celebrates the big spin immediately!
        if (!state.action || state.action.kind !== 'hoverResettle') {
          state.action = null;
          if (rng() < 0.68) {
            triggerHoverResettle(state, false, rng, { facing: -1 });
          } else {
            triggerWingFlutter(state, false, rng);
            if (state.action) {
              (state.action as ActivePerchAction).intensity = 1.16;
            }
          }
        }
      }

      // B. Heavy momentum-clash reaction (startled double-blink + feather ruffle + attentive hop!)
      if (obs.clashNonce > state.lastSpinClashNonce) {
        state.lastSpinClashNonce = obs.clashNonce;
        state.isBlinking = true;
        state.blinkElapsedMs = 0;
        state.blinkDurationMs = 110;
        state.pendingDoubleBlink = true;

        state.shrugElapsedMs = 0;
        state.shrugDurationMs = 430;
        state.shrugAmp = 0.28;

        state.headFromYaw = state.headYaw;
        state.headFromPitch = state.headPitch;
        state.headFromRoll = state.headRoll;
        state.headTargetYaw = -0.34;
        state.headTargetPitch = 0.16;
        state.headTargetRoll = (rng() < 0.5 ? -1 : 1) * 0.30;
        state.headMoveElapsedMs = 0;
        state.headMoveDurationMs = 95;

        if (!state.action && rng() < 0.55) {
          triggerRingHop(state, false, rng, { facing: -1 });
        }
      }

      // C. Card grab attention (turn toward the room constellation & cock head!)
      if (obs.grabNonce > state.lastSpinGrabNonce) {
        state.lastSpinGrabNonce = obs.grabNonce;
        if (!state.action && state.facing > 0) {
          // Turn leftward so Odie looks straight out into the 3D room cards!
          triggerPerchTurn(state, false, rng);
        } else {
          triggerCuriousPerk(state, rng);
        }
      }

      // D. Satisfied nod when a spun card settles cleanly upright
      if (obs.settleNonce > state.lastSpinSettleNonce) {
        state.lastSpinSettleNonce = obs.settleNonce;
        state.headFromYaw = state.headYaw;
        state.headFromPitch = state.headPitch;
        state.headFromRoll = state.headRoll;
        state.headTargetYaw = -0.16;
        state.headTargetPitch = 0.18;
        state.headTargetRoll = 0.08;
        state.headMoveElapsedMs = 0;
        state.headMoveDurationMs = 140;
        state.shrugElapsedMs = 0;
        state.shrugDurationMs = 280;
        state.shrugAmp = 0.14;
      }

      // E. Continuous live gaze tracking & spirited sustained-spin engagement
      if (obs.active) {
        const speedNorm = clamp01(obs.angularSpeed / 14);
        const phaseSin = Math.sin(obs.spinPhaseRad);
        const phaseCos = Math.cos(obs.spinPhaseRad);

        // Odie sits top-right; look down & across toward the active spinning card
        const cardBiasYaw = (obs.cardNx - 0.72) * 0.52;
        const cardBiasPitch = state.spot === 'upper' ? 0.12 + obs.cardNy * 0.16 : -0.08 + obs.cardNy * 0.12;
        const bobAmp = 0.05 + speedNorm * 0.11;

        const desiredYaw = Math.max(-0.62, Math.min(0.48, cardBiasYaw + phaseCos * bobAmp));
        const desiredPitch = Math.max(-0.28, Math.min(0.32, cardBiasPitch + phaseSin * bobAmp * 0.75));
        const desiredRoll = Math.max(-0.34, Math.min(0.34, phaseSin * (0.14 + speedNorm * 0.18)));

        const trackBlend = 1 - Math.exp(-(8.5 + speedNorm * 7.5) * (safeDt / 1000));
        state.headYaw = lerp(state.headYaw, desiredYaw, trackBlend);
        state.headPitch = lerp(state.headPitch, desiredPitch, trackBlend);
        state.headRoll = lerp(state.headRoll, desiredRoll, trackBlend);
        state.headMoveElapsedMs = state.headMoveDurationMs;
        state.nextHeadGlanceMs = 900;

        if (obs.angularSpeed > 3.8) {
          state.sustainedSpinElapsedMs += safeDt;
          if (!state.action && state.sustainedSpinElapsedMs >= 1350) {
            state.sustainedSpinElapsedMs = 0;
            if (obs.overdrive > 0.3 && rng() < 0.55) {
              triggerHoverResettle(state, false, rng, { facing: -1 });
            } else if (rng() < 0.52) {
              triggerRingHop(state, false, rng, { facing: -1 });
            } else {
              triggerWingFlutter(state, false, rng);
            }
          }
        } else {
          state.sustainedSpinElapsedMs = Math.max(0, state.sustainedSpinElapsedMs - safeDt * 0.5);
        }
      } else {
        state.sustainedSpinElapsedMs = 0;
      }
    }

    // 1. Natural perched action director (flutter, turn, arc hop, brief hover-resettle)
    if (state.action) {
      state.action.elapsedMs += safeDt;
      if (state.action.elapsedMs >= state.action.durationMs) {
        const finished = state.action;
        state.spot = finished.toSpot;
        state.arcU = finished.toArcU;
        state.facing = finished.toFacing;
        state.lastActionKind = finished.kind;
        state.action = null;

        // Immediately glance curiously right after settling!
        const look = pickCuriousHeadTarget(state.spot, quiet, rng);
        state.headFromYaw = state.headYaw;
        state.headFromPitch = state.headPitch;
        state.headFromRoll = state.headRoll;
        state.headTargetYaw = look.yaw;
        state.headTargetPitch = look.pitch;
        state.headTargetRoll = look.roll;
        state.headMoveElapsedMs = 0;
        state.headMoveDurationMs = 140;
        state.nextHeadGlanceMs = randRange(950, 2200, rng);
      }
    } else {
      state.nextActionMs -= safeDt;
      if (state.nextActionMs <= 0) {
        dispatchNaturalAutonomousAction(state, quiet, rng);
      }
    }

    // 2. Crisp avian head saccades
    if (state.headMoveElapsedMs < state.headMoveDurationMs) {
      state.headMoveElapsedMs = Math.min(
        state.headMoveDurationMs,
        state.headMoveElapsedMs + safeDt
      );
      const u = easeOutCubic(state.headMoveElapsedMs / state.headMoveDurationMs);
      state.headYaw = lerp(state.headFromYaw, state.headTargetYaw, u);
      state.headPitch = lerp(state.headFromPitch, state.headTargetPitch, u);
      state.headRoll = lerp(state.headFromRoll, state.headTargetRoll, u);
    } else if (!state.action) {
      state.nextHeadGlanceMs -= safeDt;
      if (state.nextHeadGlanceMs <= 0) {
        const next = pickCuriousHeadTarget(state.spot, quiet, rng);
        state.headFromYaw = state.headYaw;
        state.headFromPitch = state.headPitch;
        state.headFromRoll = state.headRoll;
        state.headTargetYaw = next.yaw;
        state.headTargetPitch = next.pitch;
        state.headTargetRoll = next.roll;
        state.headMoveElapsedMs = 0;
        state.headMoveDurationMs = randRange(110, 170, rng);
        state.nextHeadGlanceMs = randRange(
          quiet ? 2200 : 900,
          quiet ? 4800 : 2500,
          rng
        );
      }
    }

    // 3. Organic blinks (with occasional double-blink)
    if (state.isBlinking) {
      state.blinkElapsedMs += safeDt;
      if (state.blinkElapsedMs >= state.blinkDurationMs) {
        state.isBlinking = false;
        state.blinkElapsedMs = 0;
        if (state.pendingDoubleBlink) {
          state.pendingDoubleBlink = false;
          state.nextBlinkMs = 135;
        } else {
          state.nextBlinkMs = randRange(2100, 5000, rng);
        }
      }
    } else {
      state.nextBlinkMs -= safeDt;
      if (state.nextBlinkMs <= 0) {
        state.isBlinking = true;
        state.blinkElapsedMs = 0;
        state.blinkDurationMs = randRange(115, 150, rng);
        state.pendingDoubleBlink = rng() < 0.24;
      }
    }

    // 4. Subtle wing-shoulder feather settle between major actions
    if (state.shrugDurationMs > 0) {
      state.shrugElapsedMs += safeDt;
      if (state.shrugElapsedMs >= state.shrugDurationMs) {
        state.shrugDurationMs = 0;
        state.shrugElapsedMs = 0;
        state.shrugAmp = 0;
      }
    } else if (!state.action) {
      state.nextShrugMs -= safeDt;
      if (state.nextShrugMs <= 0) {
        state.shrugElapsedMs = 0;
        state.shrugDurationMs = 340;
        state.shrugAmp = quiet ? 0.05 : 0.10;
        state.nextShrugMs = randRange(quiet ? 8500 : 4800, quiet ? 16000 : 10500, rng);
      }
    }
  }

  // Sample continuous base resting pose at current (spot, arcU, facing)
  const breathe = reducedMotion
    ? 0
    : Math.sin(state.breathTimeSec * (quiet ? 1.85 : 2.35));

  const blink = state.isBlinking
    ? Math.sin(clamp01(state.blinkElapsedMs / state.blinkDurationMs) * Math.PI)
    : 0;

  const shrugWave =
    state.shrugDurationMs > 0
      ? Math.sin(clamp01(state.shrugElapsedMs / state.shrugDurationMs) * Math.PI) *
        state.shrugAmp
      : 0;

  const baseAnchor = sampleRingArcPoint(state.spot, state.arcU);
  let anchorNx = baseAnchor.nx;
  let anchorNy = baseAnchor.ny;
  let yaw = facingToYaw(state.facing);
  let pitch = -0.07 - breathe * 0.02;
  let roll = breathe * 0.014;
  let wingFold = clamp01(1 - shrugWave);
  let flapAngle = shrugWave * 0.72;
  let midAngle = shrugWave * 0.36;
  let tipAngle = shrugWave * 0.26;
  let tailSpread = 0.06 + Math.max(0, breathe) * 0.05;
  let legExtension = 1.0;
  let airAltitude = 0;
  let visualState: OdiePerchVisualState = 'idle';

  const act = state.action;
  if (act) {
    const u = clamp01(act.elapsedMs / act.durationMs);
    const fromPt = sampleRingArcPoint(act.fromSpot, act.fromArcU);
    const toPt = sampleRingArcPoint(act.toSpot, act.toArcU);
    const fromYaw = facingToYaw(act.fromFacing);
    const toYaw = facingToYaw(act.toFacing);

    if (act.kind === 'flutter') {
      // Lively 2–3 beat semi-open wing ruffle & feather settle right on the ring
      visualState = 'flutter';
      const env = Math.sin(u * Math.PI);
      const burst = Math.pow(env, 0.72) * act.intensity;
      const beats = Math.sin(u * Math.PI * 5.2);
      anchorNx = fromPt.nx;
      anchorNy = fromPt.ny - burst * 0.026 + Math.max(0, -beats) * 0.008 * burst;
      yaw = fromYaw + Math.sin(u * Math.PI * 2) * 0.08 * act.intensity;
      pitch = -0.07 - burst * 0.14;
      roll = Math.sin(u * Math.PI * 3.5) * 0.08 * burst;
      wingFold = clamp01(1 - burst * 0.68);
      flapAngle = (0.24 + beats * 0.54) * burst;
      midAngle = Math.sin(u * Math.PI * 5.2 - 0.5) * 0.36 * burst;
      tipAngle = Math.sin(u * Math.PI * 5.2 - 0.95) * 0.28 * burst;
      tailSpread = 0.08 + burst * 0.48;
      legExtension = 1 - burst * 0.14;
      airAltitude = burst * 0.2;
    } else if (act.kind === 'turn') {
      // Nimble little hop-pivot to face the opposite way
      visualState = 'turning';
      if (u < 0.18) {
        const c = Math.sin((u / 0.18) * Math.PI);
        anchorNx = fromPt.nx;
        anchorNy = fromPt.ny + c * 0.022;
        yaw = fromYaw;
        pitch = -0.07 + c * 0.12;
        legExtension = 1 - c * 0.24;
      } else if (u < 0.84) {
        const air = (u - 0.18) / 0.66;
        const lift = Math.sin(air * Math.PI);
        anchorNx = lerp(fromPt.nx, toPt.nx, easeInOutSine(air));
        anchorNy = lerp(fromPt.ny, toPt.ny, easeInOutSine(air)) - lift * act.liftHeight;
        yaw = lerp(fromYaw, toYaw, easeInOutSine(air));
        pitch = -0.07 - lift * 0.12;
        roll = (toYaw >= fromYaw ? 1 : -1) * lift * 0.12;
        wingFold = clamp01(1 - lift * 0.34 * act.intensity);
        flapAngle = Math.sin(air * Math.PI * 2.0) * 0.36 * lift;
        midAngle = flapAngle * 0.4;
        tipAngle = flapAngle * 0.3;
        tailSpread = 0.08 + lift * 0.28;
        legExtension = 1 - lift * 0.42;
        airAltitude = lift * 0.35;
      } else {
        const land = (u - 0.84) / 0.16;
        const cushion = Math.sin(land * Math.PI);
        anchorNx = toPt.nx;
        anchorNy = toPt.ny + cushion * 0.018;
        yaw = toYaw;
        pitch = -0.07 + cushion * 0.08;
        legExtension = 1 - cushion * 0.18;
      }
    } else if (act.kind === 'hop') {
      // Buoyant spring-arc hop anywhere along the same or opposite arc
      visualState = 'hopping';
      if (u < 0.15) {
        const c = Math.sin((u / 0.15) * Math.PI);
        anchorNx = fromPt.nx;
        anchorNy = fromPt.ny + c * 0.026;
        yaw = fromYaw;
        pitch = -0.07 + c * 0.16;
        legExtension = 1 - c * 0.30;
        wingFold = clamp01(1 - c * 0.14);
        flapAngle = c * 0.22;
      } else if (u < 0.82) {
        const air = (u - 0.15) / 0.67;
        const e = easeOutCubic(air);
        const arcLift = Math.sin(air * Math.PI);
        const goingDown = act.fromSpot === 'upper' && act.toSpot === 'lower';
        const sameArc = act.fromSpot === act.toSpot;
        anchorNx = lerp(fromPt.nx, toPt.nx, e) + (sameArc ? 0 : act.driftX) * arcLift;
        anchorNy = lerp(fromPt.ny, toPt.ny, e) - act.liftHeight * arcLift;
        yaw = lerp(fromYaw, toYaw, clamp01((air - 0.08) / 0.72));
        pitch = lerp(-0.05, -0.14, air) + (goingDown ? 0.14 : -0.16) * arcLift;
        roll = (toPt.nx >= fromPt.nx ? 0.14 : -0.14) * arcLift;
        wingFold = clamp01(1 - arcLift * (sameArc ? 0.42 : 0.56) * act.intensity);
        flapAngle = Math.sin(air * Math.PI * 2.4) * 0.56 * arcLift;
        midAngle = flapAngle * 0.44;
        tipAngle = flapAngle * 0.34;
        tailSpread = 0.10 + arcLift * 0.42;
        legExtension = 1 - arcLift * 0.58;
        airAltitude = arcLift * 0.65;
      } else {
        const land = (u - 0.82) / 0.18;
        const cushion = Math.sin(land * Math.PI);
        anchorNx = toPt.nx;
        anchorNy = toPt.ny + cushion * 0.024;
        yaw = toYaw;
        pitch = -0.07 + cushion * 0.10;
        legExtension = 1 - cushion * 0.22;
        wingFold = clamp01(1 - cushion * 0.08);
        tailSpread = 0.06 + cushion * 0.18;
      }
    } else {
      // `hoverResettle`: small buoyant lift just above the ring tile -> graceful wingbeats
      // -> upright aerodynamic braking flare -> smooth leg-extension & wing-fold touchdown!
      visualState = 'hovering';
      if (u < 0.10) {
        // Push-off crouch right on the ring
        const c = Math.sin((u / 0.10) * Math.PI);
        anchorNx = fromPt.nx;
        anchorNy = fromPt.ny + c * 0.026;
        yaw = fromYaw;
        pitch = -0.07 + c * 0.18;
        legExtension = 1 - c * 0.34;
        wingFold = clamp01(1 - smoothstep(0.04, 0.10, u) * 0.28);
        flapAngle = c * 0.28;
      } else if (u < 0.86) {
        const air = (u - 0.10) / 0.76;
        // Peak hover sits buoyantly just above the upper ring crest (safe inside header!)
        const apexY = Math.min(fromPt.ny, toPt.ny, UPPER_CENTER.ny) - act.liftHeight;
        const liftCurve = Math.sin(air * Math.PI);
        const smoothX = easeInOutSine(air);
        const baseY = lerp(fromPt.ny, toPt.ny, smoothX);
        // Blend cleanly toward apexY during middle of hover, easing softly onto toPt.ny
        anchorNx = lerp(fromPt.nx, toPt.nx, smoothX) + act.driftX * liftCurve;
        anchorNy = lerp(baseY, apexY, Math.pow(liftCurve, 0.82));

        // 2.8 graceful, unhurried gull-wing strokes with subtle cupped braking beat at end
        const wingPhase = air * Math.PI * 5.6;
        const openEnv = smoothstep(0.0, 0.16, air) * (1 - smoothstep(0.80, 1.0, air));
        const flarePeak = smoothstep(0.54, 0.76, air) * (1 - smoothstep(0.88, 1.0, air));

        wingFold = clamp01(1 - openEnv * (0.94 * act.intensity + 0.04));
        const amp = (0.58 * (1 - flarePeak * 0.35) + flarePeak * 0.28) * openEnv;
        flapAngle = Math.sin(wingPhase) * amp + 0.10 * openEnv;
        midAngle = Math.sin(wingPhase - 0.5) * amp * 0.48;
        tipAngle = Math.sin(wingPhase - 0.96) * amp * 0.38;

        // Smooth natural turn from launch facing toward landing facing while drifting
        const yawBlend = easeInOutSine(clamp01((air - 0.12) / 0.68));
        yaw = lerp(fromYaw, toYaw, yawBlend);
        // Upright braking flare (-pitch raises chest/head & fans swallowtail) right before touchdown
        pitch = -0.10 - liftCurve * 0.14 - flarePeak * 0.44;
        roll =
          Math.sin(air * Math.PI * 1.6) *
          0.18 *
          (act.driftX >= 0 ? 1 : -1) *
          (1 - flarePeak * 0.8);

        tailSpread = 0.16 + liftCurve * 0.32 + flarePeak * 0.48;
        // Tuck legs cleanly while hovering, extend coral legs ahead of touchdown
        const tuck = smoothstep(0.0, 0.18, air) * (1 - smoothstep(0.64, 0.88, air));
        legExtension = clamp01(1 - tuck * 0.88);
        airAltitude = liftCurve;
      } else {
        // Cushioned touchdown & final sleek wing-fold settle on destination arc
        const land = (u - 0.86) / 0.14;
        const cushion = Math.sin(land * Math.PI);
        anchorNx = toPt.nx;
        anchorNy = toPt.ny + cushion * 0.025;
        yaw = toYaw;
        pitch = -0.07 + cushion * 0.09;
        legExtension = 1 - cushion * 0.24;
        wingFold = clamp01(lerp(0.84, 1.0, easeOutCubic(land)));
        tailSpread = lerp(0.28, 0.06, easeOutCubic(land));
        airAltitude = (1 - land) * 0.12;
      }
    }
  }

  return {
    anchorNx,
    anchorNy,
    spot: act ? act.toSpot : state.spot,
    facing: act ? act.toFacing : state.facing,
    visualState,
    isHopping: Boolean(act),
    airAltitude,
    yaw,
    pitch,
    roll,
    wingFold,
    flapAngle,
    midAngle,
    tipAngle,
    tailSpread,
    legExtension,
    headYaw: state.headYaw,
    headPitch: state.headPitch,
    headRoll: state.headRoll,
    blink,
    breathe,
  };
}
