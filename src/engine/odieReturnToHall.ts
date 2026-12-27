/**
 * Pure deterministic cadence, video handoff, and 3D choreography math for
 * returning to the Great Hall when tapping Odie on the top-right O-ring perch
 * (from either the 3D Room of Lessons or within a 2D Lesson).
 *
 * Confirmed 5-trip return cycle:
 *   • 1st return trip, then every 5th (`1, 6, 11, 16, ...`):
 *     Plays `Odysseus-Return-to-Play.MP4` (the 20.5s wing-transfiguration gag) and
 *     cross-dissolves mid-stride at ~18.35s into live 3D Odysseus walking forward
 *     down the center aisle so the player takes control while he is walking.
 *   • Other 4 return trips (`2, 3, 4, 5`, `7, 8, 9, 10`, ...):
 *     Runs the fast (~1.58s) real-time 3D Great Hall Return at the center-aisle entrance:
 *     3D Odie swoops right-to-left into `(0, 1.34, HALL_START_Z)`, swirls through the
 *     golden-turquoise volumetric vortex into 3D Odysseus facing `-Z`, and immediately
 *     steps forward into a live walk down the Hall as player controls unlock.
 *
 * Kept 100% DOM-rendering and WebGL free so every rule and curve is unit-tested via `node:test`.
 */

import {
  HALL_START_Z,
  clampHall,
  lerpHall,
  smoothstepHall01,
  type GreatHallCameraPose,
} from './greatHallMath';

export type OdieGreatHallReturnMode = 'wing-gag-video' | 'live-3d-vortex';

export const ODIE_RETURN_CYCLE_LENGTH = 5;
export const ODIE_RETURN_TRIP_STORAGE_KEY = 'odyssey_odie_return_trip_count';
export const ODIE_SESSION_ENTERED_STORAGE_KEY = 'odyssey_session_entered_world';
export const ODIE_PENDING_RETURN_STORAGE_KEY = 'odyssey_pending_hall_return';
export const PENDING_HALL_RETURN_MAX_AGE_MS = 15_000;

export const RETURN_VIDEO_PREFRAME_BACKDROP =
  'radial-gradient(circle at 46% 44%, #FFFAEC 0%, #F8E1AC 46%, #E8C076 80%, #D6A65E 100%)';
export const RETURN_VIDEO_CINEMA_BACKDROP =
  'radial-gradient(circle at 50% 50%, #1F1811 0%, #090705 78%)';

/**
 * Resolves the full-bleed overlay background behind `Odysseus-Return-to-Play.MP4`.
 *
 * Uses the warm golden-cream arrival veil before frame 0 paints (zero black flash),
 * then switches to an opaque warm obsidian cinema matte (matching the 55s intro film)
 * so portrait mobile letterboxes NEVER expose the live 3D Great Hall above/below the video.
 * During `dissolving`, the entire overlay fades `opacity: 1 -> 0` smoothly into the live 3D Hall.
 */
export function resolveReturnVideoBackdropStyle(
  stage: 'playing' | 'dissolving' | 'done',
  firstFrameReady: boolean
): string {
  if (stage === 'playing' && !firstFrameReady) {
    return RETURN_VIDEO_PREFRAME_BACKDROP;
  }
  return RETURN_VIDEO_CINEMA_BACKDROP;
}

/** Duration of `Odysseus-Return-to-Play.MP4` (`20.542s` at 24fps). */
export const RETURN_VIDEO_TOTAL_DURATION_SEC = 20.542;

/**
 * Timestamp (`18.35s`) in `Odysseus-Return-to-Play.MP4` where Odysseus finishes his 180°
 * turn to face `-Z` down the center aisle and begins walking forward.
 */
export const RETURN_VIDEO_WALK_START_SEC = 18.35;

/**
 * Timestamp (`18.65s`) where the return film begins its smooth opacity cross-dissolve
 * over the already-walking 3D Odysseus underneath so gameplay control resumes mid-stride.
 */
export const RETURN_VIDEO_DISSOLVE_START_SEC = 18.65;

/** Duration (ms) of the smooth video-to-3D mid-stride cross-dissolve. */
export const RETURN_VIDEO_DISSOLVE_DURATION_MS = 1250;

/** Forward center-aisle auto-walk starting pace (model m/s) for unhurried first steps out of return. */
export const RETURN_AUTO_WALK_START_PACE_MPS = 0.48;

/** Forward center-aisle auto-walk steady cruise pace (model m/s) until the player takes over. */
export const RETURN_AUTO_WALK_CRUISE_PACE_MPS = 0.84;

/** Ramp duration (seconds) easing from slow first steps into the steady stroll down the Great Hall. */
export const RETURN_AUTO_WALK_RAMP_SEC = 3.0;

/** Forward center-aisle fallback distance (meters) when legacy non-v4 rigs engage return walk. */
export const RETURN_MOMENTUM_WALK_DISTANCE_M = 2.85;

/** Duration (seconds) of the fast 4-in-5 live 3D Odie swoop -> vortex -> walking Odysseus sequence. */
export const LIVE_3D_HALL_RETURN_DURATION_SEC = 1.58;

/** Forward center-aisle fallback distance (meters) for legacy non-v4 rigs after 4-in-5 live 3D return. */
export const LIVE_3D_RETURN_WALK_DISTANCE_M = 2.65;

/**
 * Computes Odysseus's slow, unhurried auto-walk pace (model m/s) after either the 1-in-5 wing-gag
 * film cross-dissolve or the 4-in-5 live 3D vortex materialization:
 *   • Begins gently at `0.48` model m/s for the first couple of steps
 *   • Ramps smoothly via quintic easing over `3.0s` to a calm `0.84` model m/s stroll
 *   • Holds steady until the player takes over or Odysseus reaches the far end of the Great Hall
 */
export function sampleReturnAutoWalkPaceMps(elapsedSec: number): number {
  if (!Number.isFinite(elapsedSec) || elapsedSec <= 0) {
    return RETURN_AUTO_WALK_START_PACE_MPS;
  }
  const u = smootherstep01(elapsedSec / RETURN_AUTO_WALK_RAMP_SEC);
  return lerpHall(RETURN_AUTO_WALK_START_PACE_MPS, RETURN_AUTO_WALK_CRUISE_PACE_MPS, u);
}

let memoryFallbackTripCount = 0;
let memoryFallbackEnteredSession = false;

function getDefaultSessionStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Returns true if the player has already passed the "Begin Odyssey" title curtain in this
 * browser tab/session (persisted in `sessionStorage` so mobile tab reloads or SW updates
 * never bounce the player back to "Begin Odyssey" mid-session).
 */
export function hasEnteredWorldInSession(
  storage: Pick<Storage, 'getItem'> | null = getDefaultSessionStorage()
): boolean {
  if (storage) {
    try {
      if (storage.getItem(ODIE_SESSION_ENTERED_STORAGE_KEY) === '1') {
        memoryFallbackEnteredSession = true;
        return true;
      }
      return false;
    } catch {
      return memoryFallbackEnteredSession;
    }
  }
  return memoryFallbackEnteredSession;
}

/**
 * Records that the player has entered the Odyssey world during this browser tab/session.
 */
export function markEnteredWorldInSession(
  storage: Pick<Storage, 'setItem'> | null = getDefaultSessionStorage()
): void {
  memoryFallbackEnteredSession = true;
  if (!storage) return;
  try {
    storage.setItem(ODIE_SESSION_ENTERED_STORAGE_KEY, '1');
  } catch {
    // Private-browsing storage quota fallback handled by memoryFallbackEnteredSession
  }
}

/**
 * Records an in-flight Odie-to-Great-Hall return in `sessionStorage` before committing `#/`.
 * If a mobile browser (e.g. iOS WebKit Jetsam) reloads the tab right at `#/` during the
 * transition, `consumePendingHallReturn()` recovers cleanly into the 3D Great Hall return
 * instead of resetting to the "Begin Odyssey" curtain.
 */
export function savePendingHallReturn(
  mode: OdieGreatHallReturnMode,
  nowMs: number = Date.now(),
  storage: Pick<Storage, 'setItem'> | null = getDefaultSessionStorage()
): void {
  markEnteredWorldInSession(storage);
  if (!storage) return;
  try {
    storage.setItem(
      ODIE_PENDING_RETURN_STORAGE_KEY,
      JSON.stringify({ mode, ts: nowMs })
    );
  } catch {
    // Ignore private-browsing storage restrictions
  }
}

/**
 * Clears any pending Odie-to-Great-Hall return marker once arrival finishes or navigation leaves.
 */
export function clearPendingHallReturn(
  storage: Pick<Storage, 'removeItem'> | null = getDefaultSessionStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(ODIE_PENDING_RETURN_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Checks whether a fresh mount at `#/` occurred right after an interrupted Odie return
 * (e.g. iOS memory reload during return transition). Always clears the marker and recovers
 * with `'live-3d-vortex'` (lightweight 3D return rather than re-launching the 16 MB MP4).
 */
export function consumePendingHallReturn(
  nowMs: number = Date.now(),
  storage: Pick<Storage, 'getItem' | 'removeItem'> | null = getDefaultSessionStorage()
): OdieGreatHallReturnMode | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(ODIE_PENDING_RETURN_STORAGE_KEY);
    if (!raw) return null;
    storage.removeItem(ODIE_PENDING_RETURN_STORAGE_KEY);
    const parsed = JSON.parse(raw) as { mode?: unknown; ts?: unknown };
    const ts = typeof parsed?.ts === 'number' ? parsed.ts : NaN;
    if (!Number.isFinite(ts)) return null;
    const ageMs = nowMs - ts;
    if (ageMs < 0 || ageMs > PENDING_HALL_RETURN_MAX_AGE_MS) return null;
    if (parsed.mode === 'wing-gag-video' || parsed.mode === 'live-3d-vortex') {
      return 'live-3d-vortex';
    }
    return null;
  } catch {
    clearPendingHallReturn(storage);
    return null;
  }
}

/**
 * Quintic C2-continuous easing (`0 -> 1` with zero velocity and acceleration at endpoints).
 */
function smootherstep01(rawT: number): number {
  const x = clampHall(rawT, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Returns true on the 1st return trip and every 5th trip thereafter (`1, 6, 11, 16, ...`).
 */
export function isWingGagReturnTrip(tripNumber: number): boolean {
  if (!Number.isFinite(tripNumber)) return false;
  const n = Math.floor(tripNumber);
  if (n < 1) return false;
  return (n - 1) % ODIE_RETURN_CYCLE_LENGTH === 0;
}

/**
 * Pure state transition from `prevCompletedTrips` (`0` before the player's first return)
 * to `{ nextCount, mode }`.
 */
export function resolveNextOdieReturnMode(prevCompletedTrips: number): {
  nextCount: number;
  mode: OdieGreatHallReturnMode;
} {
  const safePrev =
    Number.isFinite(prevCompletedTrips) && prevCompletedTrips >= 0
      ? Math.floor(prevCompletedTrips)
      : 0;
  const nextCount = safePrev + 1;
  return {
    nextCount,
    mode: isWingGagReturnTrip(nextCount) ? 'wing-gag-video' : 'live-3d-vortex',
  };
}

/**
 * Reads the persisted Odie-ring return trip count from `localStorage` (falling back to
 * in-memory session state when private browsing restricts storage).
 */
export function loadOdieReturnTripCount(): number {
  if (typeof window === 'undefined') return memoryFallbackTripCount;
  try {
    const raw = window.localStorage.getItem(ODIE_RETURN_TRIP_STORAGE_KEY);
    if (raw === null) return memoryFallbackTripCount;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 0) {
      memoryFallbackTripCount = parsed;
      return parsed;
    }
    return memoryFallbackTripCount;
  } catch {
    return memoryFallbackTripCount;
  }
}

/**
 * Saves the updated Odie-ring return trip count to `localStorage` and memory fallback.
 */
export function saveOdieReturnTripCount(count: number): void {
  const safe = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
  memoryFallbackTripCount = safe;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ODIE_RETURN_TRIP_STORAGE_KEY, String(safe));
  } catch {
    // Private-browsing storage quota fallback handled by memoryFallbackTripCount
  }
}

/**
 * Atomically increments the return trip counter and returns the resolved trip number and mode.
 */
export function consumeNextOdieReturnTrip(): {
  tripNumber: number;
  mode: OdieGreatHallReturnMode;
} {
  const prev = loadOdieReturnTripCount();
  const { nextCount, mode } = resolveNextOdieReturnMode(prev);
  saveOdieReturnTripCount(nextCount);
  return { tripNumber: nextCount, mode };
}

export interface ReturnVideoHandoffEvaluation {
  /** True once 3D Odysseus underneath should start walking forward down the center aisle. */
  shouldStart3DWalk: boolean;
  /** True once the MP4 overlay should start its smooth opacity cross-dissolve (`pointer-events: none`). */
  shouldStartDissolve: boolean;
  /** True if currentTime has reached the end of the clip. */
  shouldComplete: boolean;
}

/**
 * Evaluates playback timestamps of `Odysseus-Return-to-Play.MP4` to coordinate
 * starting 3D Odysseus's forward walk (`18.35s`) slightly ahead of the visual cross-dissolve (`18.65s`)
 * so he is already mid-stride when the live 3D Great Hall appears.
 */
export function evaluateReturnVideoHandoff(
  currentTimeSec: number,
  durationSec?: number
): ReturnVideoHandoffEvaluation {
  const t = Number.isFinite(currentTimeSec) ? Math.max(0, currentTimeSec) : 0;
  const hasValidDuration =
    typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 4;
  const walkThreshold = hasValidDuration
    ? Math.min(RETURN_VIDEO_WALK_START_SEC, Math.max(0, durationSec - 2.15))
    : RETURN_VIDEO_WALK_START_SEC;
  const dissolveThreshold = hasValidDuration
    ? Math.min(RETURN_VIDEO_DISSOLVE_START_SEC, Math.max(walkThreshold + 0.15, durationSec - 1.85))
    : RETURN_VIDEO_DISSOLVE_START_SEC;
  const endThreshold = hasValidDuration
    ? Math.max(dissolveThreshold + 0.4, durationSec - 0.08)
    : RETURN_VIDEO_TOTAL_DURATION_SEC - 0.08;

  return {
    shouldStart3DWalk: t >= walkThreshold,
    shouldStartDissolve: t >= dissolveThreshold,
    shouldComplete: t >= endThreshold,
  };
}

export interface Vec3Point {
  x: number;
  y: number;
  z: number;
}

export interface Live3DGreatHallReturnSample {
  t01: number;
  /** Warm golden portal veil opacity (`1 -> 0` over the opening `0.00..0.18` of arrival). */
  portalVeilAlpha: number;
  /** 3D Odie world position swooping right-to-left into the center-aisle entrance `(0, 1.34, HALL_START_Z)`. */
  odiePos: Vec3Point;
  odieYawRad: number;
  odiePitchRad: number;
  odieBankRollRad: number;
  odieFlapPhaseRad: number;
  odieFlapAmp01: number;
  /** Atomic visibility/dissolve weight for 3D Odie (`1 = solid bird`, `0 = fully dissolved`). */
  odie01: number;
  /** Atomic shader spread for 3D Odysseus (`1 = fully dissolved`, `0 = 100% solid PBR wizard`). */
  wizardSpread01: number;
  /** Helical golden-turquoise volumetric vortex state centered at `(0, 0, HALL_START_Z)`. */
  vortexActive: boolean;
  vortexProgress01: number;
  vortexIntensity01: number;
  /** Fires at `t >= 0.84` so Odysseus steps straight out of the vortex into a forward walk down `-Z`. */
  shouldTriggerMomentumWalk: boolean;
  /** Smoothly damped Great Hall arrival camera settling cleanly to `endCamera` at `t = 1`. */
  camera: GreatHallCameraPose;
}

function evalCubicBezier3D(
  p0: Vec3Point,
  p1: Vec3Point,
  p2: Vec3Point,
  p3: Vec3Point,
  t: number
): { pos: Vec3Point; tangent: Vec3Point } {
  const u = 1 - t;
  const uu = u * u;
  const uuu = uu * u;
  const tt = t * t;
  const ttt = tt * t;

  const pos: Vec3Point = {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
    z: uuu * p0.z + 3 * uu * t * p1.z + 3 * u * tt * p2.z + ttt * p3.z,
  };

  const tangent: Vec3Point = {
    x: 3 * uu * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * tt * (p3.x - p2.x),
    y: 3 * uu * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * tt * (p3.y - p2.y),
    z: 3 * uu * (p1.z - p0.z) + 6 * u * t * (p2.z - p1.z) + 3 * tt * (p3.z - p2.z),
  };

  return { pos, tangent };
}

/**
 * Samples the 4-in-5 real-time 3D Great Hall Return sequence (`rawT01 in [0..1]` over `1.58s`):
 *   1. `0.00..0.68`: 3D Odie swoops from upper-right foreground `(+2.65, 2.42, -4.15)` in a banking
 *      right-to-left arc into the center-aisle entrance `(0, 1.34, -6.0)` turning toward `-Z`.
 *   2. `0.24..0.92`: Volumetric golden-turquoise helical vortex blooms around `(0, 0, -6.0)` while
 *      Odie dissolves (`odie01: 1 -> 0` across `0.38..0.72`) and 3D Odysseus reforms
 *      (`wizardSpread01: 1 -> 0` across `0.46..0.86`).
 *   3. `0.84..1.00`: `shouldTriggerMomentumWalk` engages so Odysseus is already striding forward
 *      down the center aisle as player controls unlock.
 */
export function sampleLive3DGreatHallReturnTimeline(
  rawT01: number,
  endCamera: GreatHallCameraPose,
  spawnZ = HALL_START_Z
): Live3DGreatHallReturnSample {
  const t = clampHall(rawT01, 0, 1);

  const portalVeilAlpha = 1 - smootherstep01(clampHall(t / 0.18, 0, 1));

  // Right-to-left curved 3D swoop into the center-aisle spawn matching the film's opening direction
  const p0: Vec3Point = { x: 2.65, y: 2.42, z: spawnZ + 1.85 };
  const p1: Vec3Point = { x: 1.38, y: 1.94, z: spawnZ + 0.86 };
  const p2: Vec3Point = { x: -0.44, y: 1.46, z: spawnZ + 0.22 };
  const p3: Vec3Point = { x: 0.0, y: 1.34, z: spawnZ };

  const swoopU = smootherstep01(clampHall(t / 0.68, 0, 1));
  const { pos: odiePos, tangent } = evalCubicBezier3D(p0, p1, p2, p3, swoopU);

  const horizSpeed = Math.hypot(tangent.x, tangent.z);
  const rawYaw = horizSpeed > 1e-4 ? Math.atan2(-tangent.x, -tangent.z) : 0;
  const turnToNaveBlend = smoothstepHall01(clampHall((t - 0.50) / 0.24, 0, 1));
  const odieYawRad = lerpHall(rawYaw, 0, turnToNaveBlend);

  const climbPitch =
    horizSpeed > 1e-4 ? clampHall(Math.atan2(tangent.y, horizSpeed), -0.44, 0.32) : -0.1;
  const flareUp = smoothstepHall01(clampHall((t - 0.38) / 0.26, 0, 1)) * 0.22;
  const odiePitchRad = climbPitch * (1 - turnToNaveBlend * 0.65) + flareUp;

  const bankEnv =
    smoothstepHall01(clampHall(t / 0.14, 0, 1)) *
    (1 - smoothstepHall01(clampHall((t - 0.44) / 0.26, 0, 1)));
  const odieBankRollRad = 0.44 * bankEnv;

  const odieFlapPhaseRad = t * Math.PI * 11.5;
  const odieFlapAmp01 = clampHall(
    0.88 - 0.32 * smoothstepHall01(clampHall((t - 0.45) / 0.3, 0, 1)),
    0.35,
    1
  );

  // Atomic cross-dissolve inside the golden-turquoise helical vortex
  const odie01 =
    t <= 0.38
      ? 1
      : t >= 0.72
        ? 0
        : 1 - smoothstepHall01((t - 0.38) / (0.72 - 0.38));

  const wizardSpread01 =
    t <= 0.46
      ? 1
      : t >= 0.86
        ? 0
        : 1 - smoothstepHall01((t - 0.46) / (0.86 - 0.46));

  const vortexActive = t >= 0.24 && t <= 0.92;
  const vortexProgress01 = vortexActive ? clampHall((t - 0.24) / (0.92 - 0.24), 0, 1) : 0;
  const vortexRise = smoothstepHall01(clampHall((t - 0.24) / 0.2, 0, 1));
  const vortexFall = 1 - smoothstepHall01(clampHall((t - 0.68) / 0.24, 0, 1));
  const vortexIntensity01 = vortexActive ? vortexRise * vortexFall : 0;

  const shouldTriggerMomentumWalk = t >= 0.84;

  // Gentle arrival camera settle framing Odie's right-to-left swoop and locking smoothly to endCamera
  const camSettle = smootherstep01(clampHall(t / 0.94, 0, 1));
  const camera: GreatHallCameraPose = {
    camX: lerpHall(endCamera.camX + 0.36, endCamera.camX, camSettle),
    camY: lerpHall(endCamera.camY + 0.22, endCamera.camY, camSettle),
    camZ: lerpHall(endCamera.camZ + 0.82, endCamera.camZ, camSettle),
    lookX: lerpHall(endCamera.lookX + 0.28, endCamera.lookX, camSettle),
    lookY: lerpHall(endCamera.lookY + 0.14, endCamera.lookY, camSettle),
    lookZ: endCamera.lookZ,
    fovDeg: endCamera.fovDeg,
  };

  return {
    t01: t,
    portalVeilAlpha,
    odiePos,
    odieYawRad,
    odiePitchRad,
    odieBankRollRad,
    odieFlapPhaseRad,
    odieFlapAmp01,
    odie01,
    wizardSpread01,
    vortexActive,
    vortexProgress01,
    vortexIntensity01,
    shouldTriggerMomentumWalk,
    camera,
  };
}
