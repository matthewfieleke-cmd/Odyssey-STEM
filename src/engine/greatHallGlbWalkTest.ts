/**
 * Pure, DOM-free locomotion math, fallback state machine, `walkCycleMeters` metadata resolution,
 * and asset contract validation for the development-only Great Hall local GLB test (`#/dev/hall-glb-test`).
 *
 * Supported model profiles (used as fallbacks when `userData.walkCycleMeters` is unavailable):
 *   - `Odysseus-Long-Stride.glb`:  1.40 m per cycle (2 steps, 0.70 m/step), 1.40 s Walk clip
 *   - `Odysseus-Walk-Preview.glb`: 0.96 m per cycle (2 steps, 0.48 m/step), 1.20 s Walk clip
 *   - Other models without `userData.walkCycleMeters`: keeps legacy 0.80 m/s fallback
 *
 * Distance-matched Walk playback formula (with `mixer.timeScale = 1` and `dt > 0`):
 *   `distanceInModelMeters = horizontalFloorDistanceInWorldMeters / effectiveUniformScale`
 *   `walkAction.timeScale = (distanceInModelMeters / dt) * walkClip.duration / walkCycleMeters`
 */

import type {
  AnimationDiagnostic,
  RawBoundsSummary,
  RightHandSocketDiagnostic,
  SkinDiagnostic,
  SkinnedMeshDiagnostic,
} from './glbPreviewUtils';
import {
  ODYSSEUS_EXPLORER_V3_ALL_CLIPS,
  ODYSSEUS_EXPLORER_V3_EXPECTED_JOINT_COUNT,
  ODYSSEUS_EXPLORER_V3_EXPECTED_SKINNED_MESH_COUNT,
  ODYSSEUS_EXPLORER_V3_FILENAME,
  ODYSSEUS_EXPLORER_V3_GESTURES,
  ODYSSEUS_EXPLORER_V3_MORPH_NAMES,
  ODYSSEUS_EXPLORER_V3_REVISION,
} from './odysseusExplorerV3';
import {
  ODYSSEUS_EXPLORER_V4_ALL_CLIPS,
  ODYSSEUS_EXPLORER_V4_EXPECTED_JOINT_COUNT,
  ODYSSEUS_EXPLORER_V4_EXPECTED_SKINNED_MESH_COUNT,
  ODYSSEUS_EXPLORER_V4_FILENAME,
  ODYSSEUS_EXPLORER_V4_GESTURES,
  ODYSSEUS_EXPLORER_V4_MORPH_NAMES,
  ODYSSEUS_EXPLORER_V4_REVISION,
  ODYSSEUS_EXPLORER_V4_SKIN_NAME,
  ODYSSEUS_EXPLORER_V5_ALL_CLIPS,
  ODYSSEUS_EXPLORER_V5_EXPECTED_BODY_JOINT_COUNT,
  ODYSSEUS_EXPLORER_V5_FILENAME,
  ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME,
  ODYSSEUS_EXPLORER_V5_REVIEW_ACTIONS,
  ODYSSEUS_EXPLORER_V5_REVISION,
  type ReviewAction,
} from './odysseusExplorerV4';

export const HALL_EXPLORER_V5_FILENAME = ODYSSEUS_EXPLORER_V5_FILENAME;
export const HALL_EXPLORER_V4_FILENAME = ODYSSEUS_EXPLORER_V4_FILENAME;
export const HALL_EXPLORER_V3_FILENAME = ODYSSEUS_EXPLORER_V3_FILENAME;
export const HALL_LONG_STRIDE_FILENAME = 'Odysseus-Long-Stride.glb';
export const HALL_WALK_PREVIEW_FILENAME = 'Odysseus-Walk-Preview.glb';

export const HALL_WALK_EXPECTED_HEIGHT_M = 1.903;
export const HALL_WALK_EXPECTED_JOINT_COUNT = 37;
export const HALL_WALK_EXPECTED_SKINNED_MESH_COUNT = 1;
export const HALL_WALK_REQUIRED_CLIPS = ['Idle', 'Walk'] as const;
export const HALL_IDLE_EXPECTED_DURATION_SEC = 4.8;

export interface KnownWalkModelProfile {
  fileName: string;
  walkCycleMeters: number;
  expectedWalkDurationSec: number;
  defaultMeasuredPace: boolean;
}

export const HALL_FIRE_TV_LITE_FILENAME = 'Odysseus-FireTV-Lite.glb';

export const KNOWN_HALL_WALK_PROFILES: Readonly<Record<string, KnownWalkModelProfile>> = {
  'odysseus-firetv-lite.glb': {
    fileName: HALL_FIRE_TV_LITE_FILENAME,
    walkCycleMeters: 1.4,
    expectedWalkDurationSec: 1.4,
    defaultMeasuredPace: false,
  },
  'odysseus-explorer-v5-rev4.glb': {
    fileName: HALL_EXPLORER_V5_FILENAME,
    walkCycleMeters: 1.4,
    expectedWalkDurationSec: 1.4,
    defaultMeasuredPace: false,
  },
  'odysseus-explorer-v5-rev3.glb': {
    fileName: 'Odysseus-Explorer-v5-rev3.glb',
    walkCycleMeters: 1.4,
    expectedWalkDurationSec: 1.4,
    defaultMeasuredPace: false,
  },
  'odysseus-explorer-v4.glb': {
    fileName: HALL_EXPLORER_V4_FILENAME,
    walkCycleMeters: 1.4,
    expectedWalkDurationSec: 1.4,
    defaultMeasuredPace: false,
  },
  'odysseus-explorer-v3.glb': {
    fileName: HALL_EXPLORER_V3_FILENAME,
    walkCycleMeters: 1.4,
    expectedWalkDurationSec: 1.4,
    defaultMeasuredPace: false,
  },
  'odysseus-long-stride.glb': {
    fileName: HALL_LONG_STRIDE_FILENAME,
    walkCycleMeters: 1.4,
    expectedWalkDurationSec: 1.4,
    defaultMeasuredPace: true,
  },
  'odysseus-walk-preview.glb': {
    fileName: HALL_WALK_PREVIEW_FILENAME,
    walkCycleMeters: 0.96,
    expectedWalkDurationSec: 1.2,
    defaultMeasuredPace: false,
  },
};

/** Legacy fallback speed used ONLY for unrecognized third-party models lacking `userData.walkCycleMeters`. */
export const HALL_LEGACY_OTHER_MODEL_SPEED_MPS = 0.8;

/** Target normal walking cap when the dev-only "Measured pace" toggle is ON (model meters / second). */
export const HALL_MEASURED_PACE_MODEL_MPS = 1.0;

/** Idle <-> Walk blend duration at starts and stops (seconds). */
export const HALL_IDLE_WALK_BLEND_SEC = 0.2;

/** Great Hall & Subject Chamber Three.js coordinate scale: 1 scene unit = 1 meter. */
export const HALL_WORLD_UNITS_PER_METER = 1.0;

/** Minimum/maximum allowed uniform scale for the dev test harness. */
export const HALL_WALK_MIN_UNIFORM_SCALE = 0.5;
export const HALL_WALK_MAX_UNIFORM_SCALE = 2.0;

/** Speed threshold (model m/s) distinguishing standing vs walking for Idle/Walk blending. */
export const HALL_WALK_MOTION_THRESHOLD_MPS = 0.03;

/** Sprint blend threshold for genuine sprint fallback. */
export const HALL_SPRINT_FALLBACK_BLEND_THRESHOLD = 0.15;

export type WalkCycleSource = 'userData' | 'filename-fallback' | 'legacy-fallback';

export interface WalkCycleUserDataCandidate {
  nodeName: string;
  walkCycleMeters: unknown;
}

export interface GestureRevisionUserDataCandidate {
  nodeName: string;
  gestureRevision: unknown;
}

export interface ExplorerV3RigInspection {
  gestureRevision: number | null;
  gestureRevisionNodeName: string | null;
  odysseusNodePresent: boolean;
  odysseusSkinPresent?: boolean;
  odysseusOuterTunicPresent?: boolean;
  bodySkinJointCount?: number;
  headNodePresent: boolean;
  sunStaffPresent: boolean;
  sunStaffParentName: string | null;
  sunCorePresent: boolean;
  sunCoreEmissive: boolean;
  morphTargetNames: string[];
  missingMorphTargetNames: string[];
  gestureClipsMissingFacialTracks: string[];
  interactionClipsMissingFacialTracks?: string[];
}

export interface ResolvedWalkCycleMetadata {
  /** Meters covered by ONE complete Walk cycle (2 steps) at unit model scale. */
  walkCycleMeters: number;
  /** Meters covered by a single step (`walkCycleMeters / 2`). */
  stepLengthMeters: number;
  /** Where `walkCycleMeters` came from. */
  source: WalkCycleSource;
  /** Name of the glTF node supplying `userData.walkCycleMeters`, if read from `userData`. */
  sourceNodeName: string | null;
  /** Expected Walk clip duration for known profiles (or null if arbitrary). */
  expectedWalkDurationSec: number | null;
  /** Whether the dev-only "Measured pace" toggle should default ON for this model. */
  defaultMeasuredPace: boolean;
}

export type HallGlbFallbackReason =
  | 'load-failure'
  | 'user-ab-original'
  | 'running-sprint'
  | 'portal-crossing'
  | 'unsupported-gesture';

export interface HallWalkGlbContractReport {
  /** True when the GLB passes validation for Explorer v5, Explorer v4, Explorer v3, or legacy Walk test. */
  compatible: boolean;
  /** True when the asset is recognized and validated as `Odysseus-Explorer-v5-rev3.glb` (`gestureRevision === 5`). */
  isExplorerV5: boolean;
  /** True when the asset is recognized and validated as `Odysseus-Explorer-v4.glb` (`gestureRevision === 4`). */
  isExplorerV4: boolean;
  /** True when the asset is recognized and validated as `Odysseus-Explorer-v3.glb` (`gestureRevision === 3`). */
  isExplorerV3: boolean;
  /** Detected `userData.gestureRevision` on the `Odysseus` node, if present. */
  gestureRevision: number | null;
  /** Stationary review actions discovered directly from the actual animation list. */
  availableReviewActions: ReviewAction[];
  /** Non-null when `compatible` is false, explaining why the stage rejected the file. */
  blockingError: string | null;
  expectedJointCount: number;
  actualJointCounts: number[];
  jointsMatchExpected: boolean;
  expectedSkinnedMeshCount: number;
  actualSkinnedMeshCount: number;
  skinnedMeshCountMatchesExpected: boolean;
  idleClip: AnimationDiagnostic | null;
  walkClip: AnimationDiagnostic | null;
  exploreClip: AnimationDiagnostic | null;
  idleDurationMatchesExpected: boolean;
  walkDurationMatchesExpected: boolean;
  walkCycle: ResolvedWalkCycleMetadata;
  rightHandSocketPresent: boolean;
  rightHandSocketParentName: string | null;
  rightHandSocketUnderRightHand: boolean;
  odysseusSkinPresent: boolean;
  odysseusOuterTunicPresent: boolean;
  sunStaffPresent: boolean;
  sunStaffParentName: string | null;
  sunCorePresent: boolean;
  morphCount: number;
  measuredHeightM: number;
  measuredSoleMinY: number;
  heightDeltaFromExpectedM: number;
  notes: string[];
}

export interface DistanceMatchedWalkInput {
  /** Actual horizontal floor distance traveled this tick (world coordinates, after collisions). */
  horizontalWorldDistance: number;
  /** Simulation tick delta in seconds. If <= 0, returns null so caller skips the tick. */
  dtSec: number;
  /** Effective uniform scale applied to the character in the same world coordinates. */
  effectiveUniformScale: number;
  /** Duration of the imported Walk AnimationClip in seconds. */
  walkClipDurationSec: number;
  /** Distance (in model meters) covered by one complete Walk cycle (2 steps). */
  walkCycleMeters: number;
  /** World units per meter conversion factor (1.0 in the Great Hall). */
  worldUnitsPerMeter?: number;
}

export interface DistanceMatchedWalkResult {
  distanceInModelMeters: number;
  speedInModelMps: number;
  speedInWorldMps: number;
  walkTimeScale: number;
  cyclesAdvanced: number;
  stepsAdvanced: number;
  stepsPerMinute: number;
}

export interface HallGlbLocomotionInput {
  /** Actual horizontal floor distance traveled this tick (world units, after collisions). */
  horizontalWorldDistance: number;
  /** Simulation tick delta in seconds. When <= 0, tick is skipped cleanly. */
  dtSec: number;
  /** Previous frame's linear Idle->Walk blend progress in [0..1]. */
  prevWalkBlendProgress01: number;
  /** Effective uniform scale applied to the imported GLB character (default 1.0). */
  effectiveUniformScale: number;
  /** Actual duration of the imported Walk AnimationClip in seconds. */
  walkClipDurationSec: number;
  /** Meters covered per complete Walk cycle (2 steps) at unit model scale. */
  walkCycleMeters: number;
  /** World units per meter conversion factor (1.0 in Great Hall). */
  worldUnitsPerMeter?: number;
  /** True ONLY when the player intentionally engages sprint (e.g. Shift / gamepad sprint) while moving. */
  intentionalSprintActive: boolean;
  /** Continuous sprint blend from intentional sprint or auto-glide in [0..1]. */
  intentionalSprintBlend01: number;
  /** True during scripted fast archway auto-glide approach (5.4..7.2 m/s). */
  autoGlideActive: boolean;
  /** True during portal threshold crossing / room transition. */
  portalCrossingActive: boolean;
  /** True during any unsupported gesture or transformation (staff conjure, transfiguration, etc.). */
  unsupportedGestureActive: boolean;
  /** True when user toggled A/B comparison to show the original wizard. */
  userForcedOriginal: boolean;
  /** True when GLB has not loaded or failed validation. */
  loadFailed: boolean;
  /** True on loading resets / teleports to exclude artificial frame displacement. */
  skipDistanceThisTick?: boolean;
}

export interface HallGlbLocomotionOutput {
  /** True when `dtSec <= 0` and caller must skip advancing the mixer this tick. */
  skipTick: boolean;
  activeVisual: 'glb' | 'original';
  fallbackReason: HallGlbFallbackReason | null;
  walkBlendProgress01: number;
  idleWeight01: number;
  walkWeight01: number;
  walkTimeScale: number;
  distanceInModelMeters: number;
  actualGroundSpeedWorldMps: number;
  actualGroundSpeedModelMps: number;
  cyclesAdvanced: number;
  stepsPerMinute: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep01(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function parsePositiveFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0.05 && value < 25) {
    return value;
  }
  return null;
}

/**
 * Checks whether the development-only Great Hall GLB walk test is explicitly opted into via URL.
 * Strictly returns `false` outside development builds (`isDev === false`).
 */
export function isHallGlbTestEnabledInUrl(
  search: string,
  hash: string,
  isDev: boolean
): boolean {
  if (!isDev) return false;

  if (search) {
    const params = new URLSearchParams(search);
    if (params.get('hallGlbTest') === '1') {
      return true;
    }
  }

  const cleanedHash = hash.replace(/^#\/?/, '').trim();
  if (!cleanedHash) return false;

  const [pathPart, queryPart] = cleanedHash.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  if (parts[0] === 'dev' && parts[1] === 'hall-glb-test') {
    return true;
  }

  if (queryPart) {
    const hashParams = new URLSearchParams(queryPart);
    if (hashParams.get('hallGlbTest') === '1') {
      return true;
    }
  }

  return false;
}

export function clampUniformCharacterScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1.0;
  return clamp(scale, HALL_WALK_MIN_UNIFORM_SCALE, HALL_WALK_MAX_UNIFORM_SCALE);
}

/**
 * Searches pre-wrap/pre-clone scene `userData` candidates for `walkCycleMeters`,
 * prioritizing an `Odysseus` node first before falling back to any other node carrying it.
 */
export function extractWalkCycleMetersFromUserDataCandidates(
  candidates: readonly WalkCycleUserDataCandidate[]
): { walkCycleMeters: number; nodeName: string } | null {
  let exactOdysseus: { walkCycleMeters: number; nodeName: string } | null = null;
  let partialOdysseus: { walkCycleMeters: number; nodeName: string } | null = null;
  let firstAny: { walkCycleMeters: number; nodeName: string } | null = null;

  for (const c of candidates) {
    const parsed = parsePositiveFiniteNumber(c.walkCycleMeters);
    if (parsed === null) continue;
    const trimmedName = (c.nodeName || '').trim();
    const lower = trimmedName.toLowerCase();
    if (!exactOdysseus && lower === 'odysseus') {
      exactOdysseus = { walkCycleMeters: parsed, nodeName: trimmedName };
    } else if (!partialOdysseus && lower.includes('odysseus')) {
      partialOdysseus = { walkCycleMeters: parsed, nodeName: trimmedName };
    }
    if (!firstAny) {
      firstAny = { walkCycleMeters: parsed, nodeName: trimmedName || '(scene root)' };
    }
  }

  return exactOdysseus ?? partialOdysseus ?? firstAny;
}

/**
 * Searches pre-wrap/pre-clone scene `userData` candidates for `gestureRevision`,
 * prioritizing the `Odysseus` node.
 */
export function extractGestureRevisionFromUserDataCandidates(
  candidates: readonly GestureRevisionUserDataCandidate[]
): { gestureRevision: number; nodeName: string } | null {
  let exactOdysseus: { gestureRevision: number; nodeName: string } | null = null;
  let partialOdysseus: { gestureRevision: number; nodeName: string } | null = null;

  for (const c of candidates) {
    if (typeof c.gestureRevision !== 'number' || !Number.isFinite(c.gestureRevision)) continue;
    const trimmedName = (c.nodeName || '').trim();
    const lower = trimmedName.toLowerCase();
    if (!exactOdysseus && lower === 'odysseus') {
      exactOdysseus = { gestureRevision: c.gestureRevision, nodeName: trimmedName };
    } else if (!partialOdysseus && lower.includes('odysseus')) {
      partialOdysseus = { gestureRevision: c.gestureRevision, nodeName: trimmedName };
    }
  }

  return exactOdysseus ?? partialOdysseus;
}

/**
 * Resolves `walkCycleMeters` (1 complete cycle = 2 steps) from:
 *   1. Imported node `userData.walkCycleMeters` (captured before wrapping or cloning)
 *   2. Exact filename fallbacks (`Odysseus-Explorer-v5-rev3.glb` / `v4` / `v3` -> 1.40 m; `Odysseus-Long-Stride.glb` -> 1.40 m; `Odysseus-Walk-Preview.glb` -> 0.96 m)
 *   3. Legacy fallback for unknown models lacking metadata (`0.80 * walkClip.duration`, preserving existing behavior)
 */
export function resolveWalkCycleMetadata(params: {
  fileName: string | null | undefined;
  userDataWalkCycleMeters?: number | null;
  userDataNodeName?: string | null;
  walkClipDurationSec: number;
  isExplorerV3?: boolean;
  isExplorerV4?: boolean;
  isExplorerV5?: boolean;
}): ResolvedWalkCycleMetadata {
  const isExplorer = Boolean(params.isExplorerV3 || params.isExplorerV4 || params.isExplorerV5);
  const normalizedName = (params.fileName ?? '').trim().toLowerCase();
  const knownProfile = KNOWN_HALL_WALK_PROFILES[normalizedName] ?? null;
  const safeWalkDuration =
    Number.isFinite(params.walkClipDurationSec) && params.walkClipDurationSec > 1e-4
      ? params.walkClipDurationSec
      : knownProfile?.expectedWalkDurationSec ?? 1.2;

  const fromUserData = parsePositiveFiniteNumber(params.userDataWalkCycleMeters);
  if (fromUserData !== null) {
    const defaultMeasuredPace = isExplorer
      ? false
      : knownProfile !== null
        ? knownProfile.defaultMeasuredPace
        : fromUserData >= 1.25;
    return {
      walkCycleMeters: fromUserData,
      stepLengthMeters: fromUserData * 0.5,
      source: 'userData',
      sourceNodeName: params.userDataNodeName?.trim() || null,
      expectedWalkDurationSec: isExplorer
        ? 1.4
        : knownProfile?.expectedWalkDurationSec ?? null,
      defaultMeasuredPace,
    };
  }

  if (isExplorer) {
    return {
      walkCycleMeters: 1.4,
      stepLengthMeters: 0.7,
      source: 'filename-fallback',
      sourceNodeName: null,
      expectedWalkDurationSec: 1.4,
      defaultMeasuredPace: false,
    };
  }

  if (knownProfile) {
    return {
      walkCycleMeters: knownProfile.walkCycleMeters,
      stepLengthMeters: knownProfile.walkCycleMeters * 0.5,
      source: 'filename-fallback',
      sourceNodeName: null,
      expectedWalkDurationSec: knownProfile.expectedWalkDurationSec,
      defaultMeasuredPace: knownProfile.defaultMeasuredPace,
    };
  }

  const legacyCycleMeters = safeWalkDuration * HALL_LEGACY_OTHER_MODEL_SPEED_MPS;
  return {
    walkCycleMeters: legacyCycleMeters,
    stepLengthMeters: legacyCycleMeters * 0.5,
    source: 'legacy-fallback',
    sourceNodeName: null,
    expectedWalkDurationSec: null,
    defaultMeasuredPace: false,
  };
}

/**
 * Computes the exact distance-matched Walk clip playback rate:
 *   `walkAction.timeScale = (distanceInModelMeters / dt) * walkClip.duration / walkCycleMeters`
 *
 * Returns `null` when `dtSec <= 0` so callers cleanly skip the tick without dividing by zero.
 * Converts horizontal world floor distance to model meters using `effectiveUniformScale`
 * exactly once, in the same coordinates as distance and scale.
 */
export function computeDistanceMatchedWalkTimeScale(
  input: DistanceMatchedWalkInput
): DistanceMatchedWalkResult | null {
  if (!Number.isFinite(input.dtSec) || input.dtSec <= 0) {
    return null;
  }

  const safeScale = clampUniformCharacterScale(input.effectiveUniformScale);
  const safeUnitsPerMeter =
    Number.isFinite(input.worldUnitsPerMeter) && (input.worldUnitsPerMeter ?? 0) > 1e-4
      ? (input.worldUnitsPerMeter as number)
      : HALL_WORLD_UNITS_PER_METER;
  const safeDuration =
    Number.isFinite(input.walkClipDurationSec) && input.walkClipDurationSec > 1e-4
      ? input.walkClipDurationSec
      : 1.2;
  const safeCycleMeters =
    Number.isFinite(input.walkCycleMeters) && input.walkCycleMeters > 1e-4
      ? input.walkCycleMeters
      : 0.96;

  const safeWorldDist =
    Number.isFinite(input.horizontalWorldDistance) && input.horizontalWorldDistance > 0
      ? input.horizontalWorldDistance
      : 0;

  const worldMeters = safeWorldDist / safeUnitsPerMeter;
  const distanceInModelMeters = worldMeters / safeScale;

  if (distanceInModelMeters <= 1e-7) {
    return {
      distanceInModelMeters: 0,
      speedInModelMps: 0,
      speedInWorldMps: 0,
      walkTimeScale: 0,
      cyclesAdvanced: 0,
      stepsAdvanced: 0,
      stepsPerMinute: 0,
    };
  }

  const speedInModelMps = distanceInModelMeters / input.dtSec;
  const speedInWorldMps = worldMeters / input.dtSec;
  const walkTimeScale = speedInModelMps * (safeDuration / safeCycleMeters);
  const cyclesAdvanced = (walkTimeScale * input.dtSec) / safeDuration;
  const stepsAdvanced = cyclesAdvanced * 2;
  const stepsPerMinute = (speedInModelMps / safeCycleMeters) * 2 * 60;

  return {
    distanceInModelMeters,
    speedInModelMps,
    speedInWorldMps,
    walkTimeScale,
    cyclesAdvanced,
    stepsAdvanced,
    stepsPerMinute,
  };
}

/**
 * Evaluates whether a parsed GLB satisfies:
 *   - `Odysseus-Explorer-v5-rev3.glb` (`Odysseus.userData.gestureRevision === 5`):
 *     61 original body joints on `OdysseusSkin` (7 original facial morphs), `OdysseusOuterTunic`
 *     (`Mantle_*` tailoring skin + fabric morphs), `SunStaff`, `SunCore`, `RightHandSocket`,
 *     `Head`, and exact 11 clips (`Idle`, `Walk`, `Explore`, `IdleBeard`, `IdleHat`,
 *     `IdleStaff`, `IdleBack`, `StaffConjure`, `TransfigureSpread`, `JumpingJacks`,
 *     `StaffMartialArts`). Capabilities come strictly from the actual animation list.
 *   - `Odysseus-Explorer-v4.glb` (`gestureRevision === 4`): 61 joints, 1 skinned body, 9 clips.
 *   - `Odysseus-Explorer-v3.glb` (`gestureRevision === 3`): 61 joints, 7 clips.
 *   - Legacy walk-test GLBs: `Idle` + `Walk` clips, 37 skin joints, 1 skinned mesh, `RightHandSocket`.
 */
export function evaluateHallWalkGlbContract(
  bounds: RawBoundsSummary,
  skins: SkinDiagnostic[],
  skinnedMeshes: SkinnedMeshDiagnostic[],
  animations: AnimationDiagnostic[],
  rightHandSocket: RightHandSocketDiagnostic,
  options?: {
    fileName?: string | null;
    userDataWalkCycleMeters?: number | null;
    userDataNodeName?: string | null;
    explorerV3?: ExplorerV3RigInspection | null;
  }
): HallWalkGlbContractReport {
  const rigInfo = options?.explorerV3 ?? null;
  const gestureRevision = rigInfo?.gestureRevision ?? null;
  const isExplorerV5 = gestureRevision === ODYSSEUS_EXPLORER_V5_REVISION;
  const isExplorerV4 = isExplorerV5 || gestureRevision === ODYSSEUS_EXPLORER_V4_REVISION;
  const isExplorerV3 = gestureRevision === ODYSSEUS_EXPLORER_V3_REVISION;
  const isExplorerAny = isExplorerV5 || isExplorerV4 || isExplorerV3;

  const isFireTvLite =
    (options?.fileName ?? '').trim().toLowerCase() ===
    HALL_FIRE_TV_LITE_FILENAME.toLowerCase();

  const expectedJointCount = isExplorerV5
    ? ODYSSEUS_EXPLORER_V5_EXPECTED_BODY_JOINT_COUNT
    : isExplorerV4
      ? ODYSSEUS_EXPLORER_V4_EXPECTED_JOINT_COUNT
      : isExplorerV3
        ? ODYSSEUS_EXPLORER_V3_EXPECTED_JOINT_COUNT
        : HALL_WALK_EXPECTED_JOINT_COUNT;
  const expectedSkinnedMeshCount =
    isExplorerV5 || (isExplorerV4 && isFireTvLite)
      ? 2
      : isExplorerV4
        ? ODYSSEUS_EXPLORER_V4_EXPECTED_SKINNED_MESH_COUNT
        : isExplorerV3
          ? ODYSSEUS_EXPLORER_V3_EXPECTED_SKINNED_MESH_COUNT
          : HALL_WALK_EXPECTED_SKINNED_MESH_COUNT;

  const actualJointCounts = skins.map((s) => s.jointCount);
  const bodySkinJointCount =
    rigInfo?.bodySkinJointCount ??
    skins.find((s) => s.meshNames.includes(ODYSSEUS_EXPLORER_V4_SKIN_NAME))?.jointCount ??
    skinnedMeshes.find((sm) => sm.name === ODYSSEUS_EXPLORER_V4_SKIN_NAME)?.jointCount ??
    actualJointCounts[0] ??
    0;
  const jointsMatchExpected =
    isExplorerV5 || (isExplorerV4 && isFireTvLite)
      ? bodySkinJointCount === expectedJointCount
      : actualJointCounts.length > 0 && actualJointCounts.every((c) => c === expectedJointCount);

  const actualSkinnedMeshCount = skinnedMeshes.length;
  const skinnedMeshCountMatchesExpected = actualSkinnedMeshCount === expectedSkinnedMeshCount;

  const idleClip = animations.find((a) => a.name === 'Idle') ?? null;
  const walkClip = animations.find((a) => a.name === 'Walk') ?? null;
  const exploreClip = animations.find((a) => a.name === 'Explore') ?? null;

  const clipNameSet = new Set(animations.map((a) => a.name));
  const availableReviewActions: ReviewAction[] = isExplorerV5
    ? ODYSSEUS_EXPLORER_V5_REVIEW_ACTIONS.filter((act) => clipNameSet.has(act))
    : [];

  const walkCycle = resolveWalkCycleMetadata({
    fileName: options?.fileName,
    userDataWalkCycleMeters: options?.userDataWalkCycleMeters,
    userDataNodeName: options?.userDataNodeName,
    walkClipDurationSec: walkClip?.durationSec ?? 0,
    isExplorerV3,
    isExplorerV4,
    isExplorerV5,
  });

  const idleDurationMatchesExpected =
    idleClip !== null &&
    (isExplorerV5 || isExplorerV4
      ? Math.abs(idleClip.durationSec - 4.35) <= 0.45
      : isExplorerV3
        ? idleClip.durationSec > 0.2
        : Math.abs(idleClip.durationSec - HALL_IDLE_EXPECTED_DURATION_SEC) <= 0.25);
  const walkDurationMatchesExpected =
    walkClip !== null &&
    (walkCycle.expectedWalkDurationSec === null
      ? walkClip.durationSec > 0.1
      : Math.abs(walkClip.durationSec - walkCycle.expectedWalkDurationSec) <= 0.15);

  const rightHandSocketParentName = rightHandSocket.parentName;
  const rightHandSocketUnderRightHand =
    rightHandSocket.present && rightHandSocketParentName === 'RightHand';

  const odysseusSkinPresent =
    rigInfo?.odysseusSkinPresent ??
    skinnedMeshes.some((sm) => sm.name === ODYSSEUS_EXPLORER_V4_SKIN_NAME);
  const odysseusOuterTunicPresent =
    rigInfo?.odysseusOuterTunicPresent ??
    skinnedMeshes.some((sm) => sm.name === ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME);
  const sunStaffPresent = Boolean(rigInfo?.sunStaffPresent);
  const sunStaffParentName = rigInfo?.sunStaffParentName ?? null;
  const sunCorePresent = Boolean(rigInfo?.sunCorePresent);
  const morphCount = rigInfo?.morphTargetNames.length ?? 0;

  const measuredHeightM = bounds.isEmpty ? 0 : bounds.size.y;
  const measuredSoleMinY = bounds.isEmpty ? 0 : bounds.min.y;
  const heightDeltaFromExpectedM = measuredHeightM - HALL_WALK_EXPECTED_HEIGHT_M;

  const notes: string[] = [];
  let blockingError: string | null = null;

  if (bounds.isEmpty || measuredHeightM <= 1e-4) {
    blockingError = 'Loaded GLB has no renderable mesh bounds.';
  } else if (isExplorerV5) {
    const isExplicitLegacyRev3 = (options?.fileName ?? '').trim().toLowerCase().includes('v5-rev3');
    const expectedV5Clips: readonly string[] = isExplicitLegacyRev3
      ? ODYSSEUS_EXPLORER_V5_ALL_CLIPS.slice(0, 11)
      : ODYSSEUS_EXPLORER_V5_ALL_CLIPS;
    const v5Label = isExplicitLegacyRev3 ? 'v5-rev3' : 'v5-rev4';
    const missingClips = expectedV5Clips.filter((name) => !clipNameSet.has(name));
    const unexpectedClips = animations
      .map((a) => a.name)
      .filter((name) => !expectedV5Clips.includes(name));
    const missingFacialTracks = [
      ...(rigInfo?.gestureClipsMissingFacialTracks ?? []),
      ...(rigInfo?.interactionClipsMissingFacialTracks ?? []),
    ];
    if (missingClips.length > 0) {
      blockingError = `Explorer ${v5Label} missing required clip(s): ${missingClips.join(', ')}.`;
    } else if (animations.length !== expectedV5Clips.length || unexpectedClips.length > 0) {
      blockingError = `Explorer ${v5Label} expected exact ${expectedV5Clips.length} clips (found ${animations.length}${
        unexpectedClips.length > 0 ? `; unexpected: ${unexpectedClips.join(', ')}` : ''
      }).`;
    } else if (missingFacialTracks.length > 0) {
      blockingError = `Explorer ${v5Label} missing facial morph tracks in: ${missingFacialTracks.join(', ')}.`;
    } else if (!jointsMatchExpected) {
      blockingError = `Explorer ${v5Label} expected ${ODYSSEUS_EXPLORER_V5_EXPECTED_BODY_JOINT_COUNT} original body joints on ${ODYSSEUS_EXPLORER_V4_SKIN_NAME} (found: ${bodySkinJointCount}).`;
    } else if (
      !rigInfo?.odysseusNodePresent ||
      !odysseusSkinPresent ||
      !odysseusOuterTunicPresent ||
      !rigInfo?.headNodePresent ||
      !rigInfo?.sunStaffPresent ||
      !rigInfo?.sunStaffParentName ||
      !rigInfo?.sunCorePresent ||
      !rightHandSocket.present
    ) {
      const missingParts: string[] = [];
      if (!rigInfo?.odysseusNodePresent) missingParts.push('Odysseus');
      if (!odysseusSkinPresent) missingParts.push(ODYSSEUS_EXPLORER_V4_SKIN_NAME);
      if (!odysseusOuterTunicPresent) missingParts.push(ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME);
      if (!rigInfo?.headNodePresent) missingParts.push('Head');
      if (!rigInfo?.sunStaffPresent || !rigInfo?.sunStaffParentName) missingParts.push('SunStaff');
      if (!rigInfo?.sunCorePresent) missingParts.push('SunCore');
      if (!rightHandSocket.present) missingParts.push('RightHandSocket');
      blockingError = `Incomplete Explorer ${v5Label} rig (missing: ${missingParts.join(', ')}).`;
    } else if (
      rigInfo.morphTargetNames.length !== ODYSSEUS_EXPLORER_V4_MORPH_NAMES.length ||
      rigInfo.missingMorphTargetNames.length > 0
    ) {
      blockingError = `Explorer ${v5Label} facial morph mismatch on ${ODYSSEUS_EXPLORER_V4_SKIN_NAME} (found ${rigInfo.morphTargetNames.length}/${ODYSSEUS_EXPLORER_V4_MORPH_NAMES.length}${
        rigInfo.missingMorphTargetNames.length > 0
          ? `; missing: ${rigInfo.missingMorphTargetNames.join(', ')}`
          : ''
      }).`;
    }

    if (rigInfo?.sunCorePresent && !rigInfo.sunCoreEmissive) {
      notes.push('SunCore mesh has no emissive material.');
    }
    const jjClip = animations.find((a) => a.name === 'JumpingJacks');
    if (jjClip && Math.abs(jjClip.durationSec - 7.2) > 0.15) {
      notes.push(`JumpingJacks duration is ${jjClip.durationSec.toFixed(2)}s (expected ~7.20s).`);
    }
    const smaClip = animations.find((a) => a.name === 'StaffMartialArts');
    if (smaClip && Math.abs(smaClip.durationSec - 11.9) > 0.25) {
      notes.push(`StaffMartialArts duration is ${smaClip.durationSec.toFixed(2)}s (expected ~11.90s).`);
    }
  } else if (isExplorerV4) {
    const missingClips = ODYSSEUS_EXPLORER_V4_ALL_CLIPS.filter((name) => !clipNameSet.has(name));
    const missingFacialTracks = [
      ...(rigInfo?.gestureClipsMissingFacialTracks ?? []),
      ...(rigInfo?.interactionClipsMissingFacialTracks ?? []),
    ];
    if (missingClips.length > 0) {
      blockingError = `Explorer v4 missing required clip(s): ${missingClips.join(', ')}.`;
    } else if (missingFacialTracks.length > 0) {
      blockingError = `Explorer v4 missing facial morph tracks in: ${missingFacialTracks.join(', ')}.`;
    } else if (!jointsMatchExpected) {
      blockingError = `Explorer v4 expected ${ODYSSEUS_EXPLORER_V4_EXPECTED_JOINT_COUNT} skin joints (found: ${actualJointCounts.join(', ') || 'none'}).`;
    } else if (
      !rigInfo?.odysseusNodePresent ||
      !odysseusSkinPresent ||
      !rigInfo?.headNodePresent ||
      !rigInfo?.sunStaffPresent ||
      !rigInfo?.sunStaffParentName ||
      !rigInfo?.sunCorePresent ||
      !rightHandSocket.present
    ) {
      const missingParts: string[] = [];
      if (!rigInfo?.odysseusNodePresent) missingParts.push('Odysseus');
      if (!odysseusSkinPresent) missingParts.push(ODYSSEUS_EXPLORER_V4_SKIN_NAME);
      if (!rigInfo?.headNodePresent) missingParts.push('Head');
      if (!rigInfo?.sunStaffPresent || !rigInfo?.sunStaffParentName) missingParts.push('SunStaff');
      if (!rigInfo?.sunCorePresent) missingParts.push('SunCore');
      if (!rightHandSocket.present) missingParts.push('RightHandSocket');
      blockingError = `Incomplete Explorer v4 rig (missing: ${missingParts.join(', ')}).`;
    } else if (
      rigInfo.morphTargetNames.length !== ODYSSEUS_EXPLORER_V4_MORPH_NAMES.length ||
      rigInfo.missingMorphTargetNames.length > 0
    ) {
      blockingError = `Explorer v4 facial morph mismatch (found ${rigInfo.morphTargetNames.length}/${ODYSSEUS_EXPLORER_V4_MORPH_NAMES.length}${
        rigInfo.missingMorphTargetNames.length > 0
          ? `; missing: ${rigInfo.missingMorphTargetNames.join(', ')}`
          : ''
      }).`;
    }

    if (rigInfo?.sunCorePresent && !rigInfo.sunCoreEmissive) {
      notes.push('SunCore mesh has no emissive material.');
    }
    if (exploreClip && Math.abs(exploreClip.durationSec - 0.9) > 0.15) {
      notes.push(`Explore duration is ${exploreClip.durationSec.toFixed(2)}s (expected ~0.90s).`);
    }
    for (const gName of ODYSSEUS_EXPLORER_V4_GESTURES) {
      const gClip = animations.find((a) => a.name === gName);
      if (gClip && gClip.durationSec <= 0.2) {
        notes.push(`${gName} duration is unusually short (${gClip.durationSec.toFixed(2)}s).`);
      }
    }
  } else if (isExplorerV3) {
    const missingClips = ODYSSEUS_EXPLORER_V3_ALL_CLIPS.filter((name) => !clipNameSet.has(name));
    if (missingClips.length > 0) {
      blockingError = `Explorer v3 missing required clip(s): ${missingClips.join(', ')}. Reverted to original wizard.`;
    } else if (rigInfo && rigInfo.gestureClipsMissingFacialTracks.length > 0) {
      blockingError = `Explorer v3 missing facial morph tracks in: ${rigInfo.gestureClipsMissingFacialTracks.join(', ')}. Reverted to original wizard.`;
    } else if (
      !rigInfo?.odysseusNodePresent ||
      !rigInfo?.headNodePresent ||
      !rigInfo?.sunStaffPresent ||
      !rigInfo?.sunStaffParentName ||
      !rightHandSocket.present
    ) {
      const missingParts: string[] = [];
      if (!rigInfo?.odysseusNodePresent) missingParts.push('Odysseus');
      if (!rigInfo?.headNodePresent) missingParts.push('Head');
      if (!rigInfo?.sunStaffPresent || !rigInfo?.sunStaffParentName) missingParts.push('SunStaff');
      if (!rightHandSocket.present) missingParts.push('RightHandSocket');
      blockingError = `Incomplete Explorer v3 rig (missing: ${missingParts.join(', ')}). Reverted to original wizard.`;
    } else if (
      rigInfo.morphTargetNames.length !== ODYSSEUS_EXPLORER_V3_MORPH_NAMES.length ||
      rigInfo.missingMorphTargetNames.length > 0
    ) {
      blockingError = `Explorer v3 facial morph mismatch (found ${rigInfo.morphTargetNames.length}/${ODYSSEUS_EXPLORER_V3_MORPH_NAMES.length}${
        rigInfo.missingMorphTargetNames.length > 0
          ? `; missing: ${rigInfo.missingMorphTargetNames.join(', ')}`
          : ''
      }). Reverted to original wizard.`;
    }

    if (!rigInfo?.sunCorePresent) {
      notes.push('SunCore node not found.');
    } else if (!rigInfo.sunCoreEmissive) {
      notes.push('SunCore mesh has no emissive material.');
    }
    if (exploreClip && Math.abs(exploreClip.durationSec - 1.04) > 0.15) {
      notes.push(`Explore duration is ${exploreClip.durationSec.toFixed(2)}s (expected ~1.04s).`);
    }
    for (const gName of ODYSSEUS_EXPLORER_V3_GESTURES) {
      const gClip = animations.find((a) => a.name === gName);
      if (gClip && gClip.durationSec <= 0.2) {
        notes.push(`${gName} duration is unusually short (${gClip.durationSec.toFixed(2)}s).`);
      }
    }
  } else if (!idleClip || !walkClip) {
    const missing: string[] = [];
    if (!idleClip) missing.push('Idle');
    if (!walkClip) missing.push('Walk');
    const foundNames = animations.map((a) => a.name).join(', ') || 'none';
    blockingError = `Missing required clip(s): ${missing.join(', ')} (found: ${foundNames}). Great Hall walk test requires exact clips "Idle" and "Walk"; reverted to original wizard.`;
  }

  if (actualSkinnedMeshCount === 0) {
    notes.push(`No SkinnedMesh found (expected ${expectedSkinnedMeshCount} skinned mesh).`);
  } else if (!skinnedMeshCountMatchesExpected) {
    notes.push(
      `Found ${actualSkinnedMeshCount} skinned meshes (expected ${expectedSkinnedMeshCount}).`
    );
  }

  if (actualJointCounts.length === 0) {
    notes.push(`No skin skeleton found (expected ${expectedJointCount} joints).`);
  } else if (!jointsMatchExpected) {
    notes.push(
      `Skin joint count is ${actualJointCounts.join(', ')} (expected ${expectedJointCount}).`
    );
  }

  if (!rightHandSocket.present) {
    notes.push('RightHandSocket node not found (provisional; staff is not attached).');
  } else if (!rightHandSocketUnderRightHand) {
    notes.push(
      `RightHandSocket parent is "${rightHandSocketParentName ?? 'root'}" (expected "RightHand").`
    );
  }

  if (!isExplorerAny && idleClip && !idleDurationMatchesExpected) {
    notes.push(
      `Idle duration is ${idleClip.durationSec.toFixed(2)}s (expected ~${HALL_IDLE_EXPECTED_DURATION_SEC.toFixed(1)}s).`
    );
  }
  if (walkClip && walkCycle.expectedWalkDurationSec !== null && !walkDurationMatchesExpected) {
    notes.push(
      `Walk duration is ${walkClip.durationSec.toFixed(2)}s (expected ~${walkCycle.expectedWalkDurationSec.toFixed(2)}s).`
    );
  }
  if (!bounds.isEmpty && Math.abs(measuredSoleMinY) > 0.03) {
    notes.push(`Bind-pose soles min.y is ${measuredSoleMinY.toFixed(3)} m (expected ~0.000 m).`);
  }

  return {
    compatible: blockingError === null,
    isExplorerV5,
    isExplorerV4,
    isExplorerV3,
    gestureRevision,
    availableReviewActions,
    blockingError,
    expectedJointCount,
    actualJointCounts,
    jointsMatchExpected,
    expectedSkinnedMeshCount,
    actualSkinnedMeshCount,
    skinnedMeshCountMatchesExpected,
    idleClip,
    walkClip,
    exploreClip,
    idleDurationMatchesExpected,
    walkDurationMatchesExpected,
    walkCycle,
    rightHandSocketPresent: rightHandSocket.present,
    rightHandSocketParentName,
    rightHandSocketUnderRightHand,
    odysseusSkinPresent,
    odysseusOuterTunicPresent,
    sunStaffPresent,
    sunStaffParentName,
    sunCorePresent,
    morphCount,
    measuredHeightM,
    measuredSoleMinY,
    heightDeltaFromExpectedM,
    notes,
  };
}

/**
 * Computes single-wizard visibility (GLB vs original fallback), ~0.2 s smooth `Idle`/`Walk`
 * blend weights summing to 1.0 (reaching full `Walk` weight during steady walking), and
 * exact distance-matched `Walk.timeScale` for one simulation tick.
 */
export function computeHallGlbLocomotionState(
  input: HallGlbLocomotionInput
): HallGlbLocomotionOutput {
  const prevProgress = clamp(
    Number.isFinite(input.prevWalkBlendProgress01) ? input.prevWalkBlendProgress01 : 0,
    0,
    1
  );

  let fallbackReason: HallGlbFallbackReason | null = null;
  if (input.loadFailed) {
    fallbackReason = 'load-failure';
  } else if (input.userForcedOriginal) {
    fallbackReason = 'user-ab-original';
  } else if (input.unsupportedGestureActive) {
    fallbackReason = 'unsupported-gesture';
  } else if (input.portalCrossingActive) {
    fallbackReason = 'portal-crossing';
  } else if (
    input.intentionalSprintActive ||
    input.autoGlideActive ||
    input.intentionalSprintBlend01 > HALL_SPRINT_FALLBACK_BLEND_THRESHOLD
  ) {
    fallbackReason = 'running-sprint';
  }

  // Zero (or non-finite/negative) dt: skip advancing animation this tick cleanly
  if (!Number.isFinite(input.dtSec) || input.dtSec <= 0) {
    const walkWeight01 = smoothstep01(prevProgress);
    return {
      skipTick: true,
      activeVisual: fallbackReason === null ? 'glb' : 'original',
      fallbackReason,
      walkBlendProgress01: prevProgress,
      idleWeight01: 1 - walkWeight01,
      walkWeight01,
      walkTimeScale: 0,
      distanceInModelMeters: 0,
      actualGroundSpeedWorldMps: 0,
      actualGroundSpeedModelMps: 0,
      cyclesAdvanced: 0,
      stepsPerMinute: 0,
    };
  }

  const safeScale = clampUniformCharacterScale(input.effectiveUniformScale);
  const safeUnitsPerMeter =
    Number.isFinite(input.worldUnitsPerMeter) && (input.worldUnitsPerMeter ?? 0) > 1e-4
      ? (input.worldUnitsPerMeter as number)
      : HALL_WORLD_UNITS_PER_METER;

  // Exclude teleportation spikes and loading/reset ticks from walk distance
  const maxPlausibleWorldDist = Math.max(3.0, 14.0 * input.dtSec * safeScale * safeUnitsPerMeter);
  const rawDist =
    input.skipDistanceThisTick ||
    !Number.isFinite(input.horizontalWorldDistance) ||
    input.horizontalWorldDistance <= 0 ||
    input.horizontalWorldDistance > maxPlausibleWorldDist
      ? 0
      : input.horizontalWorldDistance;

  const matched = computeDistanceMatchedWalkTimeScale({
    horizontalWorldDistance: rawDist,
    dtSec: input.dtSec,
    effectiveUniformScale: safeScale,
    walkClipDurationSec: input.walkClipDurationSec,
    walkCycleMeters: input.walkCycleMeters,
    worldUnitsPerMeter: safeUnitsPerMeter,
  })!;

  // Blend Idle <-> Walk over ~0.20 s at starts and stops, reaching full Walk weight (1.0) at steady walk
  const targetBlendProgress = matched.speedInModelMps >= HALL_WALK_MOTION_THRESHOLD_MPS ? 1 : 0;
  const maxBlendDelta = input.dtSec / HALL_IDLE_WALK_BLEND_SEC;
  let nextProgress: number;
  if (targetBlendProgress > prevProgress) {
    nextProgress = Math.min(targetBlendProgress, prevProgress + maxBlendDelta);
  } else {
    nextProgress = Math.max(targetBlendProgress, prevProgress - maxBlendDelta);
  }
  nextProgress = clamp(nextProgress, 0, 1);
  if (nextProgress < 1e-6) nextProgress = 0;
  else if (nextProgress > 1 - 1e-6) nextProgress = 1;

  const walkWeight01 = smoothstep01(nextProgress);
  const idleWeight01 = 1 - walkWeight01;

  return {
    skipTick: false,
    activeVisual: fallbackReason === null ? 'glb' : 'original',
    fallbackReason,
    walkBlendProgress01: nextProgress,
    idleWeight01,
    walkWeight01,
    walkTimeScale: matched.walkTimeScale,
    distanceInModelMeters: matched.distanceInModelMeters,
    actualGroundSpeedWorldMps: matched.speedInWorldMps,
    actualGroundSpeedModelMps: matched.speedInModelMps,
    cyclesAdvanced: matched.cyclesAdvanced,
    stepsPerMinute: matched.stepsPerMinute,
  };
}

export function formatFallbackReasonLabel(reason: HallGlbFallbackReason | null): string {
  switch (reason) {
    case null:
      return 'GLB Active';
    case 'user-ab-original':
      return 'Original (A/B Toggle)';
    case 'running-sprint':
      return 'Original (Fallback: Running / Sprint)';
    case 'portal-crossing':
      return 'Original (Fallback: Portal Crossing)';
    case 'unsupported-gesture':
      return 'Original (Fallback: Unsupported Gesture)';
    case 'load-failure':
      return 'Original (Fallback: Load Failure)';
  }
}
