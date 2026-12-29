/**
 * Pure deterministic 3D spatial layout, Tears of the Kingdom-grade 360° + floor-to-sky-dome
 * spherical camera kinematics, brisk jog & sprint traversal, Central Floor Sigil card-conjuring
 * state machine, distant ~1/10th-screen glimmer perspective math, freestanding two-sided Gothic
 * Return Portal doorway crossing & obstacle deflection, Luna/Xbox dual-stick movement, and
 * single-stage continuous 3D volumetric Odysseus <-> Odie transformation & card-flight timelines
 * for Odyssey's 8 Subject Chambers.
 *
 * Kept 100% DOM- and WebGL-free so every calculation is unit-tested via `node:test`.
 */

import {
  CAMERA_MAX_PITCH_RAD,
  CAMERA_MIN_PITCH_RAD,
  TOTK_JOG_MPS,
  TOTK_SPRINT_MPS,
  clampHall,
  computeDesktopCursorPitchTarget,
  computeDesktopCursorTurnRate,
  computeTotkSphericalCamera,
  dampAngle,
  dampHall,
  lerpHall,
  shortestAngleDelta,
  smoothstepHall01,
  type ExplorerMotionAdapter,
} from './greatHallMath';
import {
  OBSERVATORY_VAULT_CENTER_Z_M,
  OBSERVATORY_VAULT_PIER_RADIUS_M,
  getObservatoryVaultRibAnglesDeg,
} from './subjectChamberGraphicsMath';

/** Spawn position inside the Subject Chamber (`+7.6m`, facing `0` rad = `-Z` across the vast room). */
export const CHAMBER_SPAWN_X = 0;
export const CHAMBER_SPAWN_Z = 7.6;

/**
 * Freestanding two-sided 3D Gothic Return Portal (`+13.2m`), safely behind the third-person
 * entrance camera (`camZ <= +11.95m` behind `CHAMBER_SPAWN_Z = +7.6m`) while leaving `10.3m`
 * of walkable 3D biome behind the portal (`z = +13.2m .. +23.5m`) when walking around either stone jamb!
 */
export const CHAMBER_RETURN_ARCH_X = 0;
export const CHAMBER_RETURN_ARCH_Z = 13.2;
export const CHAMBER_RETURN_DOORWAY_HALF_WIDTH_M = 1.24;
export const CHAMBER_PORTAL_JAMB_OFFSET_X_M = 2.05;
export const CHAMBER_PORTAL_JAMB_COLLISION_RADIUS_M = 1.08;
export const CHAMBER_CARD_PLINTH_COLLISION_RADIUS_M = 1.12;

/** Central Floor Sigil (`(0m, 0m)`) centered dead-on inside the concentric brass floor rings where Odysseus waves his sun-staff to conjure the 3D Subtopic cards. */
export const CHAMBER_SIGIL_X = 0;
export const CHAMBER_SIGIL_Z = 0;
export const CHAMBER_SIGIL_TRIGGER_RADIUS_M = 2.55;
export const CHAMBER_CONJURE_DURATION_SEC = 1.25;

/** Single-stage in-world 3D volumetric transfiguration durations (seconds). */
export const IN_WORLD_3D_DIVE_DURATION_SEC = 2.95;
export const IN_WORLD_3D_RETURN_DURATION_SEC = 2.85;

/**
 * Grand elevated curved 3D observatory arc of Subtopic monoliths (`~19.2m` ahead of spawn):
 *   • Arc center `(0, 3.52m, -0.8m)` with `arcRadiusM = 10.8m` puts the center monolith at `z = -11.6m`
 *     (`19.2m` from spawn, `23.45m` from entrance camera -> distant glimmer occupies `~10.1%` = `1/10th` of screen!)
 *     and elevates each grand `1.96m x 2.54m` monolith to `y = 2.25m .. 4.91m` (`center y = 3.52m .. 3.64m`),
 *     floating cleanly above Odysseus's `1.98m` hat tip & Sun-Staff crown and tilted `+11.5°` downward toward
 *     Odysseus so he gazes upward naturally to read each card up close!
 */
export const CHAMBER_CARD_ARC_CENTER_X = 0;
export const CHAMBER_CARD_ARC_CENTER_Y = 3.52;
export const CHAMBER_CARD_ARC_CENTER_Z = -0.8;
export const CHAMBER_CARD_ARC_RADIUS_M = 10.8;

/**
 * Circular navigable 3D observatory terrace radius (`34.8m` -> `69.6m` diameter walkable stone floor
 * cleanly inside the `36.02m` circular stone balustrade parapet curb & bollards).
 */
export const CHAMBER_WALKABLE_RADIUS_M = 34.8;

/**
 * Canonical 360° Perimeter Hero Monument placement constants shared 1-to-1 between 3D rendering
 * (`subjectChamberGraphics.ts`) and walkable obstacle collision math (`resolveChamberObstacleCollisions`).
 * 4 curated focal monuments centered strictly inside the 4 ordinal cathedral arch bays
 * (`-135°, -45°, +45°, +135°` — dead-center between the 8 vault piers at `±22.5°, ±67.5°, ±112.5°, ±157.5°`),
 * keeping the North main vista (`0°`), South Return Portal (`180°`), and East/West horizon overlooks (`±90°`)
 * wide open so every monument commands maximum presence with zero repetitive clutter!
 */
export const CHAMBER_MONUMENT_ANGLES_DEG = [
  -135, -45, 45, 135,
] as const;
export const CHAMBER_MONUMENT_INNER_RING_M = 28.4;
export const CHAMBER_MONUMENT_OUTER_STEP_M = 0.0;
export const CHAMBER_MONUMENT_UNIFORM_SCALE = 1.18;
export const CHAMBER_ODYSSEUS_ROBE_CLEARANCE_M = 0.86;

/** Shared 1-to-1 with 3D Observatory Vault rendering (`subjectChamberGraphicsMath.ts`) so colliders never drift. */
export const CHAMBER_VAULT_CENTER_Z = OBSERVATORY_VAULT_CENTER_Z_M;
export const CHAMBER_VAULT_PIER_RING_RADIUS_M = OBSERVATORY_VAULT_PIER_RADIUS_M;
export const CHAMBER_VAULT_PIER_ANGLES_DEG = getObservatoryVaultRibAnglesDeg();
export const CHAMBER_VAULT_PIER_COLLISION_RADIUS_M = 2.62;

export interface ChamberCircularObstacle {
  worldX: number;
  worldZ: number;
  scale: number;
  /** Physical stone/metal footprint radius in world meters (excluding Odysseus's body clearance). */
  footprintRadiusM: number;
  /** Minimum allowed center-to-center distance from Odysseus (`footprintRadiusM + robe clearance`). */
  collisionRadiusM: number;
}

export function getMonumentLocalFootprintRadiusM(subjectId?: string): number {
  switch (subjectId) {
    case 'biology':
      // Wide sculpted limestone waterfall & DNA conservatory basin (`basinRimGeo` outer radius = 2.74m)
      return 2.76;
    case 'bighistory':
      // Stepped 4.9m x 4.9m ziggurat plinth diagonal corner radius (`hypot(2.45, 2.45) = 3.465m`)
      return 3.48;
    default:
      // Molded octagonal observatory plinth (`moldedPlinthGeo` outer radius = 2.38m) + flanking terminals
      return 2.42;
  }
}

export function getSubjectPerimeterMonumentObstacles(
  subjectId?: string
): ChamberCircularObstacle[] {
  const localFootprint = getMonumentLocalFootprintRadiusM(subjectId);
  const obstacles: ChamberCircularObstacle[] = [];
  for (let i = 0; i < CHAMBER_MONUMENT_ANGLES_DEG.length; i++) {
    const rad = (CHAMBER_MONUMENT_ANGLES_DEG[i] * Math.PI) / 180;
    const dist = CHAMBER_MONUMENT_INNER_RING_M + (i % 2) * CHAMBER_MONUMENT_OUTER_STEP_M;
    const scale = CHAMBER_MONUMENT_UNIFORM_SCALE;
    const footprintRadiusM = localFootprint * scale;
    obstacles.push({
      worldX: Math.sin(rad) * dist,
      worldZ: -Math.cos(rad) * dist,
      scale,
      footprintRadiusM,
      collisionRadiusM: footprintRadiusM + CHAMBER_ODYSSEUS_ROBE_CLEARANCE_M,
    });
  }
  return obstacles;
}

export function getSubjectVaultPierObstacles(): ChamberCircularObstacle[] {
  const obstacles: ChamberCircularObstacle[] = [];
  for (let i = 0; i < CHAMBER_VAULT_PIER_ANGLES_DEG.length; i++) {
    const rad = (CHAMBER_VAULT_PIER_ANGLES_DEG[i] * Math.PI) / 180;
    obstacles.push({
      worldX: Math.sin(rad) * CHAMBER_VAULT_PIER_RING_RADIUS_M,
      worldZ: CHAMBER_VAULT_CENTER_Z - Math.cos(rad) * CHAMBER_VAULT_PIER_RING_RADIUS_M,
      scale: 1,
      footprintRadiusM: 1.62,
      collisionRadiusM: CHAMBER_VAULT_PIER_COLLISION_RADIUS_M,
    });
  }
  return obstacles;
}

/** Close-range distance threshold (meters) within which hovering a conjured card pauses cursor room-turning so drag spins! */
export const CHAMBER_CARD_SPIN_INTERACT_DIST_M = 10.5;

export type ChamberConjureState = 'glimmer' | 'conjuring' | 'conjured';

export interface ChamberCardWorldNode {
  index: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  /** Inward gallery facing yaw (radians, facing back toward the arc center / viewer). */
  facingYawRad: number;
  /** Subtle resting gallery cant angles (degrees) for `quatFromGalleryCantDeg`. */
  cantRotXDeg: number;
  cantRotYDeg: number;
  cantRollZDeg: number;
}

export interface SubjectChamberNavigationState {
  wizardX: number;
  wizardZ: number;
  /** Target world position driven by scroll-wheel / keyboard / gamepad strides. */
  targetWizardX: number;
  targetWizardZ: number;
  /** Unbounded 360-degree camera orbit yaw in radians (`0` = `-Z`, `+PI/2` = `-X` left, `PI` = `+Z` return arch). */
  headingYaw: number;
  targetHeadingYaw: number;
  /** Odysseus's 3D body facing yaw in radians (decoupled from camera orbit when standing still!). */
  wizardBodyYaw: number;
  /** Smoothed lateral turn banking angle (radians) for responsive 3D character lean. */
  turnLeanRad: number;
  /** Subtle independent head yaw/pitch offsets (radians) when orbiting around idle Odysseus. */
  headLookYawOffsetRad: number;
  headLookPitchOffsetRad: number;
  /** Full floor-to-sky-dome vertical gaze pitch in radians [-1.01 .. +1.26]. */
  gazePitch: number;
  targetGazePitch: number;
  /** True while desktop cursor Y drives vertical pitch; cleared if drag/key/stick pitch overrides. */
  pitchDrivenByCursor: boolean;
  /** Smoothed walking speed (m/s) across brisk jog (4.4 m/s) and sprint (7.2 m/s). */
  walkSpeedMps: number;
  sprintHeld: boolean;
  sprintBoostTimerSec: number;
  lastForwardScrollAgeSec: number;
  sprintBlend01: number;
  /** Cumulative stride phase (radians) locked to distance walked; emits footstep every PI radians. */
  stridePhaseRad: number;
  lastFootstepIndex: number;
  nextFootstepSide: 'left' | 'right';
  /** Normalized desktop cursor position (`null` when cursor leaves or on touch/gamepad). */
  cursorSteerX: number | null;
  cursorSteerY: number | null;
  /** True while hovering or dragging a close conjured 3D card — pauses horizontal cursor room-turning! */
  cardInteractionLocked: boolean;
  /** Card conjuring lifecycle (`'glimmer'` -> `'conjuring'` on Central Sigil -> `'conjured'`). */
  conjureState: ChamberConjureState;
  conjureProgress01: number;
  /** Emits true on the exact step where Odysseus first activates the Central Floor Sigil. */
  justTriggeredConjure: boolean;
  /** Emits true ONLY when Odysseus walks directly through the Return Portal doorway opening. */
  shouldExitToHall: boolean;
  /** Elapsed time in seconds. */
  timeSec: number;
  /** Optional dev-only measured-pace velocity state (unused during normal gameplay). */
  measuredPaceSpeedMps?: number;
  measuredInputSpeedCapMps?: number;
  /** Optional dev-only Explorer v3 continuous stick steering state (unused during normal gameplay). */
  explorerStickActive?: boolean;
  explorerStickIntent01?: number;
  explorerStickDirX?: number;
  explorerStickDirZ?: number;
  explorerStickAgeSec?: number;
  /** Live desktop scroll-wheel travel sign (+1 forward, -1 backward, 0 inactive) for mid-walk steering & crisp stop. */
  desktopWheelSteerSign?: -1 | 0 | 1;
  desktopWheelAgeSec?: number;
}

export interface SubjectChamberCameraPose {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  fovDeg: number;
}

export interface SubjectChamberStepResult {
  camera: SubjectChamberCameraPose;
  footstepSide: 'left' | 'right' | null;
  strideAmplitude01: number;
  sprintBlend01: number;
  /** Sun-staff conjuring wave elevation [0..1] when Odysseus steps onto the Central Floor Sigil. */
  staffRaise01: number;
  /** Distance from Odysseus to the Central Floor Sigil (meters). */
  distanceToSigilM: number;
  /** Distance from Odysseus to the center of the Subtopic card arc (meters). */
  distanceToCardShrineM: number;
  /** Normalized room depth progress [0 = entrance, 1 = up at the 3D card arc]. */
  roomProgress01: number;
  justTriggeredConjure: boolean;
  shouldExitToHall: boolean;
}

/**
 * Computes the grand curved 3D arc of elevated Subtopic monolith cards (`~19.2m` from spawn),
 * with spacious `> 3.4m` center-to-center spacing for `1.96m x 2.54m` monoliths and a subtle `+11.5°`
 * downward overhang tilt (`cantRotXDeg = +11.5`) toward Odysseus standing below!
 */
export function buildChamberCardArcLayout(count: number): ChamberCardWorldNode[] {
  const n = Math.max(1, count);
  const maxHalfSpanRad = clampHall(0.28 + (n - 1) * 0.126, 0.28, 1.16);
  const nodes: ChamberCardWorldNode[] = [];

  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1; // -1 .. +1 left-to-right
    const angleRad = u * maxHalfSpanRad;
    const worldX = CHAMBER_CARD_ARC_CENTER_X + Math.sin(angleRad) * CHAMBER_CARD_ARC_RADIUS_M;
    const worldZ = CHAMBER_CARD_ARC_CENTER_Z - Math.cos(angleRad) * CHAMBER_CARD_ARC_RADIUS_M;
    const archLift = (1 - u * u) * 0.12;
    const worldY = CHAMBER_CARD_ARC_CENTER_Y + archLift;

    nodes.push({
      index: i,
      worldX,
      worldY,
      worldZ,
      facingYawRad: -angleRad,
      cantRotXDeg: 11.5,
      cantRotYDeg: -u * 7.5,
      cantRollZDeg: u * 0.8,
    });
  }

  return nodes;
}

/**
 * Computes the fraction of the horizontal viewport width occupied by the distant card glimmer
 * shrine (`widthM = 3.8m`) from a given camera distance and horizontal aspect ratio.
 */
export function computeGlimmerScreenWidthFraction(
  cameraDistToShrineM: number,
  fovDeg = 53,
  aspect = 16 / 10,
  shrineSpanM = 3.8
): number {
  const dist = Math.max(1, cameraDistToShrineM);
  const vHalfSpan = dist * Math.tan((fovDeg * 0.5 * Math.PI) / 180);
  const hFullSpan = 2 * vHalfSpan * Math.max(0.5, aspect);
  return shrineSpanM / hFullSpan;
}

/**
 * Computes each card's perspective scale from camera distance for accessibility proxy hitboxes.
 */
export function computeChamberCardPerspectiveScale(
  cameraDistM: number,
  isCompactViewport = false
): number {
  const refDist = isCompactViewport ? 5.45 : 5.95;
  const raw = refDist / Math.max(2.3, cameraDistM);
  return clampHall(raw, 0.16, 1.45);
}

/**
 * Computes Odysseus's natural upward head gaze and subtle camera pitch assist when standing or walking
 * up close (`<= 7.5m`) in front of an elevated, downward-tilted 3D Subtopic monolith card.
 */
export function computeCloseCardUpwardGaze(
  wizardX: number,
  wizardZ: number,
  viewYawRad: number,
  conjureState: ChamberConjureState,
  cardNodes?: readonly ChamberCardWorldNode[]
): { headUpPitchRad: number; cameraUpAssistRad: number } {
  if (conjureState !== 'conjured' || !cardNodes || cardNodes.length === 0) {
    return { headUpPitchRad: 0, cameraUpAssistRad: 0 };
  }

  const fwdX = -Math.sin(viewYawRad);
  const fwdZ = -Math.cos(viewYawRad);
  let bestScore = 0;
  let bestElevRad = 0;

  for (let i = 0; i < cardNodes.length; i++) {
    const c = cardNodes[i];
    const dx = c.worldX - wizardX;
    const dz = c.worldZ - wizardZ;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.8 || dist > 7.8) continue;

    const alignDot = (dx * fwdX + dz * fwdZ) / dist;
    if (alignDot <= 0.22) continue;

    // Proximity ramps smoothly from 0 at 7.6m to 1.0 at <= 3.6m
    const prox01 = smoothstepHall01(clampHall((7.6 - dist) / 4.0, 0, 1));
    const align01 = smoothstepHall01(clampHall((alignDot - 0.22) / 0.58, 0, 1));
    const weight = prox01 * align01;
    if (weight > bestScore) {
      bestScore = weight;
      bestElevRad = Math.atan2(Math.max(0, c.worldY - 1.62), Math.max(1.6, dist));
    }
  }

  if (bestScore <= 1e-4) {
    return { headUpPitchRad: 0, cameraUpAssistRad: 0 };
  }

  return {
    headUpPitchRad: clampHall(bestElevRad * 0.58 * bestScore, 0, 0.34),
    cameraUpAssistRad: clampHall(bestElevRad * 0.38 * bestScore, 0, 0.21),
  };
}

/**
 * Creates initial Subject Chamber navigation state at the room entrance (`z = +7.6m`).
 * Pass `initiallyConjured = true` when returning from a Subtopic's Lessons room so cards are already present!
 */
export function createSubjectChamberNavigationState(options?: {
  initiallyConjured?: boolean;
}): SubjectChamberNavigationState {
  const conjured = Boolean(options?.initiallyConjured);
  const startZ = conjured ? -4.2 : CHAMBER_SPAWN_Z;
  return {
    wizardX: CHAMBER_SPAWN_X,
    wizardZ: startZ,
    targetWizardX: CHAMBER_SPAWN_X,
    targetWizardZ: startZ,
    headingYaw: 0,
    targetHeadingYaw: 0,
    wizardBodyYaw: 0,
    turnLeanRad: 0,
    headLookYawOffsetRad: 0,
    headLookPitchOffsetRad: 0,
    gazePitch: 0.025,
    targetGazePitch: 0.025,
    pitchDrivenByCursor: false,
    walkSpeedMps: 0,
    sprintHeld: false,
    sprintBoostTimerSec: 0,
    lastForwardScrollAgeSec: 99,
    sprintBlend01: 0,
    stridePhaseRad: 0.74 * Math.PI,
    lastFootstepIndex: 0,
    nextFootstepSide: 'left',
    cursorSteerX: null,
    cursorSteerY: null,
    cardInteractionLocked: false,
    conjureState: conjured ? 'conjured' : 'glimmer',
    conjureProgress01: conjured ? 1 : 0,
    justTriggeredConjure: false,
    shouldExitToHall: false,
    timeSec: 0,
  };
}

function clampToChamberArena(x: number, z: number): { x: number; z: number } {
  const r = Math.hypot(x, z);
  if (r <= CHAMBER_WALKABLE_RADIUS_M) {
    return { x, z };
  }
  const s = CHAMBER_WALKABLE_RADIUS_M / r;
  return { x: x * s, z: z * s };
}

/**
 * Smoothly deflects `(x, z)` out of all solid 3D obstacles across 2 relaxation passes:
 *   1. Freestanding Gothic Return Portal stone jamb columns at `(±2.05, +13.2)` (`r = 0.94m`),
 *      leaving the central `2.22m` doorway opening completely clear for walk-through exit.
 *   2. Conjured 3D Subtopic card sculpted stone lecterns (`r = 1.12m`).
 *   3. All 10 subject-specific Perimeter Hero Monuments (`r ~ 3.92m..4.80m` depending on subject & scale),
 *      preventing Odysseus's robe or staff from ever clipping into Biology's stone basins or Big History's ziggurats.
 *   4. All 8 perimeter Observatory Vault Buttress Piers (`r = 2.48m`) and the `32.4m` circular stone balustrade terrace.
 */
export function resolveChamberObstacleCollisions(
  xIn: number,
  zIn: number,
  conjuredCardNodes?: readonly ChamberCardWorldNode[],
  subjectId?: string
): { x: number; z: number } {
  let x = xIn;
  let z = zIn;

  const monumentObstacles = getSubjectPerimeterMonumentObstacles(subjectId);
  const pierObstacles = getSubjectVaultPierObstacles();

  const pushOutOfCircle = (cx: number, cz: number, minR: number) => {
    const dx = x - cx;
    const dz = z - cz;
    const d = Math.hypot(dx, dz);
    if (d < minR) {
      if (d > 1e-5) {
        const s = minR / d;
        x = cx + dx * s;
        z = cz + dz * s;
      } else {
        // Push radially inward toward room center `(0, 0)` if landed dead-center on an obstacle
        const toCenterLen = Math.hypot(cx, cz);
        if (toCenterLen > 1e-4) {
          x = cx - (cx / toCenterLen) * minR;
          z = cz - (cz / toCenterLen) * minR;
        } else {
          x = cx + minR;
        }
      }
    }
  };

  const pushOutOfVaultPier = (cx: number, cz: number, minR: number) => {
    const dx = x - cx;
    const dz = z - cz;
    const d = Math.hypot(dx, dz);
    if (d >= minR) return;

    // First try direct radial separation if it stays inside the circular terrace balustrade
    if (d > 1e-5) {
      const candX = cx + (dx / d) * minR;
      const candZ = cz + (dz / d) * minR;
      if (Math.hypot(candX, candZ) <= CHAMBER_WALKABLE_RADIUS_M - 0.005) {
        x = candX;
        z = candZ;
        return;
      }
    }

    // Exact circle-circle intersection between the pier exclusion circle and the walkable terrace circle
    // so BOTH `hypot(x, z) <= CHAMBER_WALKABLE_RADIUS_M` AND `dist(pier) >= minR` hold strictly!
    const distFromOrigin = Math.hypot(cx, cz);
    if (distFromOrigin > 1e-4) {
      const inX = -cx / distFromOrigin;
      const inZ = -cz / distFromOrigin;
      const tanX = -inZ;
      const tanZ = inX;
      const rWalk = CHAMBER_WALKABLE_RADIUS_M - 0.01;
      const rPier = minR + 0.005;
      const a = (rPier * rPier + distFromOrigin * distFromOrigin - rWalk * rWalk) / (2 * distFromOrigin);
      if (a >= rPier || a <= -rPier || d <= 1e-5) {
        x = cx + inX * rPier;
        z = cz + inZ * rPier;
      } else {
        const h = Math.sqrt(Math.max(0, rPier * rPier - a * a));
        const sideSign = dx * tanX + dz * tanZ >= 0 ? 1 : -1;
        x = cx + inX * a + tanX * sideSign * h;
        z = cz + inZ * a + tanZ * sideSign * h;
      }
    } else {
      pushOutOfCircle(cx, cz, minR);
    }
  };

  for (let pass = 0; pass < 4; pass++) {
    const clampedOuter = clampToChamberArena(x, z);
    x = clampedOuter.x;
    z = clampedOuter.z;

    for (let i = 0; i < pierObstacles.length; i++) {
      const p = pierObstacles[i];
      pushOutOfVaultPier(p.worldX, p.worldZ, p.collisionRadiusM);
    }

    for (let i = 0; i < monumentObstacles.length; i++) {
      const m = monumentObstacles[i];
      const dx = x - m.worldX;
      const dz = z - m.worldZ;
      const d = Math.hypot(dx, dz);
      if (d < m.collisionRadiusM) {
        if (d > 1e-5) {
          const candX = m.worldX + (dx / d) * m.collisionRadiusM;
          const candZ = m.worldZ + (dz / d) * m.collisionRadiusM;
          let candBlockedByOuter = Math.hypot(candX, candZ) > CHAMBER_WALKABLE_RADIUS_M - 0.02;
          if (!candBlockedByOuter) {
            for (let j = 0; j < pierObstacles.length; j++) {
              const p = pierObstacles[j];
              if (Math.hypot(candX - p.worldX, candZ - p.worldZ) < p.collisionRadiusM - 0.02) {
                candBlockedByOuter = true;
                break;
              }
            }
          }
          if (candBlockedByOuter) {
            // Deflect tangentially inward around the monument rather than wedging against an outer pier/balustrade
            const mLen = Math.hypot(m.worldX, m.worldZ) || 1;
            const inX = -m.worldX / mLen;
            const inZ = -m.worldZ / mLen;
            const tanX = -inZ;
            const tanZ = inX;
            const sideSign = dx * tanX + dz * tanZ >= 0 ? 1 : -1;
            const escX = inX * 0.62 + tanX * sideSign * 0.7846;
            const escZ = inZ * 0.62 + tanZ * sideSign * 0.7846;
            x = m.worldX + escX * m.collisionRadiusM;
            z = m.worldZ + escZ * m.collisionRadiusM;
          } else {
            x = candX;
            z = candZ;
          }
        } else {
          pushOutOfCircle(m.worldX, m.worldZ, m.collisionRadiusM);
        }
      }
    }

    if (conjuredCardNodes && conjuredCardNodes.length > 0) {
      for (let i = 0; i < conjuredCardNodes.length; i++) {
        const n = conjuredCardNodes[i];
        pushOutOfCircle(n.worldX, n.worldZ, CHAMBER_CARD_PLINTH_COLLISION_RADIUS_M);
      }
    }

    pushOutOfCircle(
      CHAMBER_RETURN_ARCH_X - CHAMBER_PORTAL_JAMB_OFFSET_X_M,
      CHAMBER_RETURN_ARCH_Z,
      CHAMBER_PORTAL_JAMB_COLLISION_RADIUS_M
    );
    pushOutOfCircle(
      CHAMBER_RETURN_ARCH_X + CHAMBER_PORTAL_JAMB_OFFSET_X_M,
      CHAMBER_RETURN_ARCH_Z,
      CHAMBER_PORTAL_JAMB_COLLISION_RADIUS_M
    );
  }

  // Final safety pass: clamp outer terrace first, then ensure zero vault pier penetration
  const finalOuter = clampToChamberArena(x, z);
  x = finalOuter.x;
  z = finalOuter.z;
  for (let i = 0; i < pierObstacles.length; i++) {
    const p = pierObstacles[i];
    pushOutOfVaultPier(p.worldX, p.worldZ, p.collisionRadiusM);
  }
  return { x, z };
}

/**
 * Exact 2D doorway-plane intersection check for the freestanding two-sided Gothic Return Portal (`z = +9.5m`).
 * Returns `true` ONLY when Odysseus's step segment `(prevX, prevZ) -> (nextX, nextZ)` crosses the portal plane
 * within the clear doorway opening (`|x - CHAMBER_RETURN_ARCH_X| <= 1.24m`), from either front or rear.
 * Walking around the outside of the portal jambs (`|x| > 2.8m`) into `z = +10..+23.5m` NEVER triggers exit!
 */
export function didCrossPortalDoorway(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number
): boolean {
  const portalZ = CHAMBER_RETURN_ARCH_Z;
  const crossedFrontToRear = prevZ < portalZ && nextZ >= portalZ;
  const crossedRearToFront = prevZ > portalZ && nextZ <= portalZ;
  if (!crossedFrontToRear && !crossedRearToFront) {
    return false;
  }
  const dz = nextZ - prevZ;
  if (Math.abs(dz) < 1e-6) return false;
  const t = clampHall((portalZ - prevZ) / dz, 0, 1);
  const crossX = prevX + (nextX - prevX) * t;
  return Math.abs(crossX - CHAMBER_RETURN_ARCH_X) <= CHAMBER_RETURN_DOORWAY_HALF_WIDTH_M;
}

/**
 * Applies scroll-wheel or continuous directional thrust along the current 360° camera heading:
 *   • `thrustUnits > 0` (`WheelEvent.deltaY < 0`, rolling wheel forward / away) propels briskly forward.
 *   • `thrustUnits < 0` (`WheelEvent.deltaY > 0`, rolling wheel backward / toward user) moves toward camera.
 *   • Rapid consecutive forward rolls (`<= 250ms`) or `options.sprintHeld` engage Sprint Boost (`7.2 m/s`).
 */
export function applyChamberScrollThrust(
  state: SubjectChamberNavigationState,
  thrustUnits: number,
  options?: {
    sprintHeld?: boolean;
    isContinuousKey?: boolean;
    isTouchWheel?: boolean;
    isDesktopWheel?: boolean;
    /** Dev-only GLB test option: prevents ordinary scroll bursts from auto-triggering sprint boost. */
    disableScrollSprintBoost?: boolean;
  }
): void {
  if (!Number.isFinite(thrustUnits) || Math.abs(thrustUnits) < 1e-4) return;

  if (options?.sprintHeld !== undefined) {
    state.sprintHeld = options.sprintHeld;
  }

  state.measuredInputSpeedCapMps = undefined;
  state.explorerStickActive = false;
  state.explorerStickIntent01 = 0;

  const isDesktopWheel = Boolean(options?.isDesktopWheel && !options?.isTouchWheel);

  if (
    !options?.isContinuousKey &&
    !options?.isTouchWheel &&
    !isDesktopWheel &&
    !options?.disableScrollSprintBoost &&
    thrustUnits > 0.22
  ) {
    if (state.lastForwardScrollAgeSec <= 0.25) {
      state.sprintBoostTimerSec = 0.65;
    }
    state.lastForwardScrollAgeSec = 0;
  } else if ((options?.disableScrollSprintBoost || isDesktopWheel) && !state.sprintHeld) {
    state.sprintBoostTimerSec = 0;
  }

  const isSprinting =
    !options?.isTouchWheel &&
    (isDesktopWheel ? state.sprintHeld : state.sprintHeld || state.sprintBoostTimerSec > 0);
  const metersPerThrustUnit = isDesktopWheel
    ? isSprinting
      ? 1.55
      : 0.9
    : isSprinting
      ? 3.1
      : 2.35;
  const maxLeadMeters = options?.isTouchWheel
    ? 2.4
    : isDesktopWheel
      ? isSprinting
        ? 2.8
        : 1.32
      : isSprinting
        ? 9.2
        : 6.8;

  const forwardX = -Math.sin(state.headingYaw);
  const forwardZ = -Math.cos(state.headingYaw);
  const stepVecX = forwardX * thrustUnits * metersPerThrustUnit;
  const stepVecZ = forwardZ * thrustUnits * metersPerThrustUnit;

  const existingLeadX = state.targetWizardX - state.wizardX;
  const existingLeadZ = state.targetWizardZ - state.wizardZ;
  const isReversing = existingLeadX * stepVecX + existingLeadZ * stepVecZ < 0;
  const anchorX = isReversing ? state.wizardX : state.targetWizardX;
  const anchorZ = isReversing ? state.wizardZ : state.targetWizardZ;

  const rawTargetX = anchorX + stepVecX;
  const rawTargetZ = anchorZ + stepVecZ;

  const clamped = clampToChamberArena(rawTargetX, rawTargetZ);
  const leadDx = clamped.x - state.wizardX;
  const leadDz = clamped.z - state.wizardZ;
  const leadDist = Math.hypot(leadDx, leadDz);
  if (leadDist > maxLeadMeters) {
    const scale = maxLeadMeters / leadDist;
    state.targetWizardX = state.wizardX + leadDx * scale;
    state.targetWizardZ = state.wizardZ + leadDz * scale;
  } else {
    state.targetWizardX = clamped.x;
    state.targetWizardZ = clamped.z;
  }

  if (isDesktopWheel) {
    state.desktopWheelSteerSign = thrustUnits >= 0 ? 1 : -1;
    state.desktopWheelAgeSec = 0;
  } else {
    state.desktopWheelSteerSign = 0;
  }
}

/**
 * Applies smooth 360° camera-relative dual-stick movement (Amazon Luna & Xbox Left Stick)
 * inside a Subject Chamber (`moveRight in [-1..1]`, `moveForward in [-1..1]`).
 */
export function applyChamberStickMove(
  state: SubjectChamberNavigationState,
  moveRight: number,
  moveForward: number,
  dtSec: number,
  sprintHeld = false,
  maxWalkSpeedMps?: number
): void {
  const mag = Math.hypot(moveRight, moveForward);
  state.sprintHeld = sprintHeld;
  if (mag < 1e-3 || !Number.isFinite(dtSec) || dtSec <= 0) {
    state.explorerStickActive = false;
    state.explorerStickIntent01 = 0;
    return;
  }
  state.desktopWheelSteerSign = 0;

  const clampedMag = Math.min(1, mag);
  const nx = moveRight / mag;
  const ny = moveForward / mag;

  const fwdX = -Math.sin(state.headingYaw);
  const fwdZ = -Math.cos(state.headingYaw);
  const rightX = Math.cos(state.headingYaw);
  const rightZ = -Math.sin(state.headingYaw);

  const worldDirX = rightX * nx + fwdX * ny;
  const worldDirZ = rightZ * nx + fwdZ * ny;

  const hasMeasuredCap =
    !sprintHeld &&
    maxWalkSpeedMps !== undefined &&
    Number.isFinite(maxWalkSpeedMps) &&
    maxWalkSpeedMps > 0;
  state.measuredInputSpeedCapMps = hasMeasuredCap ? clampedMag * maxWalkSpeedMps : undefined;
  state.explorerStickActive = true;
  state.explorerStickIntent01 = clampedMag;
  state.explorerStickDirX = worldDirX;
  state.explorerStickDirZ = worldDirZ;
  state.explorerStickAgeSec = 0;

  const speed = (sprintHeld ? TOTK_SPRINT_MPS : hasMeasuredCap ? maxWalkSpeedMps : TOTK_JOG_MPS) * clampedMag;
  const leadMeters = Math.max(0.55, speed * Math.max(dtSec * 3.8, 0.22));

  const clamped = clampToChamberArena(
    state.wizardX + worldDirX * leadMeters,
    state.wizardZ + worldDirZ * leadMeters
  );
  state.targetWizardX = clamped.x;
  state.targetWizardZ = clamped.z;
}

/**
 * Applies explicit turn deltas (`dYawRad` is UNBOUNDED for full 360° orbit; `dPitchRad` spans -58°..+72°).
 */
export function applyChamberLookDelta(
  state: SubjectChamberNavigationState,
  dYawRad: number,
  dPitchRad: number
): void {
  state.targetHeadingYaw += dYawRad;
  if (Math.abs(dPitchRad) > 1e-6) {
    state.pitchDrivenByCursor = false;
    state.targetGazePitch = clampHall(
      state.targetGazePitch + dPitchRad,
      CAMERA_MIN_PITCH_RAD,
      CAMERA_MAX_PITCH_RAD
    );
  }
}

/**
 * Updates desktop cursor steering (`normX, normY in [-1..1]`, or `null` when cursor leaves).
 */
export function setChamberCursorSteer(
  state: SubjectChamberNavigationState,
  normX: number | null,
  normY: number | null
): void {
  state.cursorSteerX = normX === null ? null : clampHall(normX, -1, 1);
  state.cursorSteerY = normY === null ? null : clampHall(normY, -1, 1);
  if (normY !== null) {
    state.pitchDrivenByCursor = true;
  }
}

/**
 * Locks/pauses horizontal cursor room-turning whenever the learner hovers or drags a close 3D Subtopic card!
 */
export function setChamberCardInteractionLock(
  state: SubjectChamberNavigationState,
  locked: boolean
): void {
  state.cardInteractionLocked = locked;
  if (locked) {
    state.targetHeadingYaw = state.headingYaw;
  }
}

/**
 * Advances Odysseus's 360° Subject Chamber position, Tears of the Kingdom jog/sprint stride,
 * decoupled 360° + floor-to-sky-dome camera, Central Floor Sigil card conjuring, obstacle deflection,
 * and freestanding Return Portal doorway crossing.
 */
export interface V4ChamberTravelAdapter {
  stepFree: (
    dt: number,
    wizardX: number,
    wizardZ: number,
    headingYaw: number,
    yawDeltaRad: number
  ) => { nextX: number; nextZ: number; requestedWorldDist: number };
  onPostCollision?: (requestedWorldDist: number, realizedWorldDist: number) => void;
}

export function stepSubjectChamberState(
  state: SubjectChamberNavigationState,
  dtSec: number,
  options?: {
    isPortraitMobile?: boolean;
    reducedMotion?: boolean;
    cardNodes?: readonly ChamberCardWorldNode[];
    subjectId?: string;
    /** Dev-only GLB test option: caps normal walking speed (in world m/s) BEFORE applying displacement. */
    measuredPaceMaxSpeedMps?: number;
    /** Dev-only Explorer v3 speed adapter (calls `desiredSpeed` + `approachSpeed` before displacement). */
    explorerMotion?: ExplorerMotionAdapter;
    /** Dev-only Explorer v4 travel adapter (`createTravel()`). */
    v4TravelMotion?: V4ChamberTravelAdapter;
  }
): SubjectChamberStepResult {
  const dt = clampHall(dtSec, 0, 0.16);
  const isPortrait = Boolean(options?.isPortraitMobile);
  const reducedMotion = Boolean(options?.reducedMotion);
  const explorerMotion = options?.explorerMotion;
  state.timeSec += dt;
  state.justTriggeredConjure = false;
  state.lastForwardScrollAgeSec = Math.min(99, state.lastForwardScrollAgeSec + dt);
  state.sprintBoostTimerSec = Math.max(0, state.sprintBoostTimerSec - dt);
  if (state.explorerStickActive) {
    state.explorerStickAgeSec = (state.explorerStickAgeSec ?? 0) + dt;
    if (state.explorerStickAgeSec > 0.09) {
      state.explorerStickActive = false;
      state.explorerStickIntent01 = 0;
      state.targetWizardX = state.wizardX;
      state.targetWizardZ = state.wizardZ;
    }
  }

  const prevX = state.wizardX;
  const prevZ = state.wizardZ;
  const prevBodyYaw = state.wizardBodyYaw;

  // 1. Full 360° desktop cursor turning & floor-to-sky-dome vertical look (horizontal turning pauses when hovering a close card!)
  if (!state.cardInteractionLocked && state.cursorSteerX !== null) {
    const turnRate = computeDesktopCursorTurnRate(state.cursorSteerX, 0.1, 2.35);
    if (Math.abs(turnRate) > 1e-4) {
      state.targetHeadingYaw += turnRate * dt;
    }
  }
  if (!state.cardInteractionLocked && state.pitchDrivenByCursor && state.cursorSteerY !== null) {
    const desiredPitch = computeDesktopCursorPitchTarget(state.cursorSteerY, 0.025);
    state.targetGazePitch = dampHall(state.targetGazePitch, desiredPitch, 3.6, dt);
  }

  const prevHeadingYaw = state.headingYaw;
  state.targetGazePitch = clampHall(
    state.targetGazePitch,
    CAMERA_MIN_PITCH_RAD,
    CAMERA_MAX_PITCH_RAD
  );
  state.headingYaw = dampHall(state.headingYaw, state.targetHeadingYaw, 10.5, dt);
  state.gazePitch = dampHall(state.gazePitch, state.targetGazePitch, 8.8, dt);
  const headingYawDelta = shortestAngleDelta(prevHeadingYaw, state.headingYaw);

  // 2. 2D traversal across the 47m-diameter arena
  const sprintActive = state.sprintHeld || state.sprintBoostTimerSec > 0;
  let remDx = state.targetWizardX - state.wizardX;
  let remDz = state.targetWizardZ - state.wizardZ;
  let remDist = Math.hypot(remDx, remDz);

  const v4TravelMotion = options?.v4TravelMotion;
  const useV4Travel = Boolean(v4TravelMotion);
  let v4RequestedWorldDist = 0;

  if (!useV4Travel && state.desktopWheelSteerSign) {
    if (remDist <= 0.002) {
      state.desktopWheelSteerSign = 0;
    } else {
      state.desktopWheelAgeSec = (state.desktopWheelAgeSec ?? 0) + dt;
      // Re-project remaining desktop scroll travel along live headingYaw so turning mid-walk steers smoothly!
      let liveDist = remDist;
      if (state.desktopWheelAgeSec > 0.14) {
        liveDist *= Math.exp(-5.5 * dt);
      }
      const sign = state.desktopWheelSteerSign;
      const projClamped = clampToChamberArena(
        state.wizardX - Math.sin(state.headingYaw) * sign * liveDist,
        state.wizardZ - Math.cos(state.headingYaw) * sign * liveDist
      );
      state.targetWizardX = projClamped.x;
      state.targetWizardZ = projClamped.z;
      remDx = state.targetWizardX - state.wizardX;
      remDz = state.targetWizardZ - state.wizardZ;
      remDist = Math.hypot(remDx, remDz);
    }
  }

  if (useV4Travel) {
    state.sprintBlend01 = 0;
  } else {
    state.sprintBlend01 = dampHall(
      state.sprintBlend01,
      sprintActive && (remDist > 0.15 || Boolean(state.explorerStickActive)) ? 1 : 0,
      9.0,
      dt
    );
  }

  const useExplorerMotion = !useV4Travel && Boolean(explorerMotion) && !state.sprintHeld;
  const measuredCapRaw = options?.measuredPaceMaxSpeedMps;
  const useMeasuredPace =
    !useV4Travel &&
    !useExplorerMotion &&
    measuredCapRaw !== undefined &&
    Number.isFinite(measuredCapRaw) &&
    measuredCapRaw > 0 &&
    !sprintActive &&
    state.sprintBlend01 <= 0.05;

  if (useV4Travel && v4TravelMotion) {
    const v4Step = v4TravelMotion.stepFree(
      dt,
      state.wizardX,
      state.wizardZ,
      state.headingYaw,
      headingYawDelta
    );
    state.wizardX = v4Step.nextX;
    state.wizardZ = v4Step.nextZ;
    state.targetWizardX = state.wizardX;
    state.targetWizardZ = state.wizardZ;
    v4RequestedWorldDist = v4Step.requestedWorldDist;
  } else if (useExplorerMotion && explorerMotion) {
    if (state.explorerStickActive && (state.explorerStickIntent01 ?? 0) > 1e-3) {
      const intent01 = state.explorerStickIntent01 ?? 1;
      const { stepWorldM } = explorerMotion.computeStep(dt, intent01, Infinity);
      const dirX = state.explorerStickDirX ?? -Math.sin(state.headingYaw);
      const dirZ = state.explorerStickDirZ ?? -Math.cos(state.headingYaw);
      state.wizardX += dirX * stepWorldM;
      state.wizardZ += dirZ * stepWorldM;
      state.targetWizardX = state.wizardX;
      state.targetWizardZ = state.wizardZ;
    } else if (remDist < 0.0015) {
      explorerMotion.computeStep(dt, 0, 0);
      state.wizardX = state.targetWizardX;
      state.wizardZ = state.targetWizardZ;
    } else {
      const { stepWorldM } = explorerMotion.computeStep(dt, 1.0, remDist);
      if (remDist > 1e-6 && stepWorldM > 0) {
        state.wizardX += (remDx / remDist) * stepWorldM;
        state.wizardZ += (remDz / remDist) * stepWorldM;
      }
    }
  } else if (useMeasuredPace) {
    const capMps =
      state.measuredInputSpeedCapMps !== undefined &&
      Number.isFinite(state.measuredInputSpeedCapMps) &&
      state.measuredInputSpeedCapMps > 0
        ? Math.min(measuredCapRaw, state.measuredInputSpeedCapMps)
        : measuredCapRaw;
    const maxAccel = 2.4 * measuredCapRaw;
    const maxBrake = 2.6 * measuredCapRaw;

    if (remDist < 0.0015) {
      state.wizardX = state.targetWizardX;
      state.wizardZ = state.targetWizardZ;
      state.measuredPaceSpeedMps = 0;
      state.measuredInputSpeedCapMps = undefined;
    } else {
      const prevSpeed = Math.max(0, state.measuredPaceSpeedMps ?? state.walkSpeedMps);
      const brakingEnvelope = Math.sqrt(2 * maxBrake * remDist);
      const softFinishSpeed = remDist * 5.0;
      const desiredSpeed = Math.min(capMps, brakingEnvelope, softFinishSpeed);
      let nextSpeed: number;
      if (desiredSpeed >= prevSpeed) {
        nextSpeed = Math.min(desiredSpeed, prevSpeed + maxAccel * dt);
      } else {
        nextSpeed = Math.max(desiredSpeed, prevSpeed - maxBrake * dt);
        nextSpeed = Math.min(nextSpeed, brakingEnvelope);
      }
      nextSpeed = clampHall(nextSpeed, 0, capMps);
      const stepLen = Math.min(remDist, nextSpeed * dt);
      if (remDist > 1e-6 && stepLen > 0) {
        state.wizardX += (remDx / remDist) * stepLen;
        state.wizardZ += (remDz / remDist) * stepLen;
      }
      state.measuredPaceSpeedMps = dt > 1e-6 ? stepLen / dt : 0;
    }
  } else {
    const maxSpeedMps = lerpHall(TOTK_JOG_MPS, TOTK_SPRINT_MPS, state.sprintBlend01);

    if (remDist < 0.002) {
      state.wizardX = state.targetWizardX;
      state.wizardZ = state.targetWizardZ;
      state.desktopWheelSteerSign = 0;
    } else {
      const arrivalLambda = state.desktopWheelSteerSign ? 10.5 : 7.4;
      const dampedX = dampHall(state.wizardX, state.targetWizardX, arrivalLambda, dt);
      const dampedZ = dampHall(state.wizardZ, state.targetWizardZ, arrivalLambda, dt);
      const stepDx = dampedX - state.wizardX;
      const stepDz = dampedZ - state.wizardZ;
      const stepLen = Math.hypot(stepDx, stepDz);
      const maxStep = maxSpeedMps * dt;
      if (stepLen > maxStep && stepLen > 1e-6) {
        const s = maxStep / stepLen;
        state.wizardX += stepDx * s;
        state.wizardZ += stepDz * s;
      } else {
        state.wizardX = dampedX;
        state.wizardZ = dampedZ;
      }
    }
  }

  // Sculpted stone card lecterns are physically standing on the floor even in 'glimmer' state!
  const activeCardObstacles = options?.cardNodes;
  const resolvedPos = resolveChamberObstacleCollisions(
    state.wizardX,
    state.wizardZ,
    activeCardObstacles,
    options?.subjectId
  );
  state.wizardX = resolvedPos.x;
  state.wizardZ = resolvedPos.z;
  if (useV4Travel || (useExplorerMotion && state.explorerStickActive)) {
    state.targetWizardX = state.wizardX;
    state.targetWizardZ = state.wizardZ;
  }

  // 3. Decoupled idle camera orbit vs shortest-arc travel facing + distance-locked stone footsteps
  const moveDx = state.wizardX - prevX;
  const moveDz = state.wizardZ - prevZ;
  const movedDist = Math.hypot(moveDx, moveDz);
  if (useV4Travel && v4TravelMotion) {
    v4TravelMotion.onPostCollision?.(v4RequestedWorldDist, movedDist);
  } else if (useExplorerMotion && explorerMotion) {
    explorerMotion.onPostCollision?.(movedDist, dt);
  }
  const instSpeed = dt > 1e-4 ? movedDist / dt : 0;
  state.walkSpeedMps = dampHall(state.walkSpeedMps, instSpeed, 11.5, dt);
  if (options?.measuredPaceMaxSpeedMps !== undefined && options.measuredPaceMaxSpeedMps > 0) {
    state.measuredPaceSpeedMps = instSpeed;
  } else {
    state.measuredPaceSpeedMps = state.walkSpeedMps;
  }

  // Compute natural upward gaze when Odysseus approaches an elevated Subtopic monolith up close!
  const closeCardGaze = computeCloseCardUpwardGaze(
    state.wizardX,
    state.wizardZ,
    state.headingYaw,
    state.conjureState,
    options?.cardNodes
  );

  // Gently tilt camera gaze upward as Odysseus walks close to an elevated card (while preserving full manual look freedom!)
  if (
    !state.pitchDrivenByCursor &&
    closeCardGaze.cameraUpAssistRad > 0.01 &&
    movedDist > 1e-4 &&
    state.targetGazePitch > -0.12 &&
    state.targetGazePitch < closeCardGaze.cameraUpAssistRad
  ) {
    state.targetGazePitch = dampHall(
      state.targetGazePitch,
      closeCardGaze.cameraUpAssistRad,
      4.5,
      dt
    );
  }

  if (movedDist > 2e-4) {
    const travelYaw = Math.atan2(-moveDx, -moveDz);
    state.wizardBodyYaw = dampAngle(state.wizardBodyYaw, travelYaw, 13.5, dt);
    state.headLookYawOffsetRad = dampHall(state.headLookYawOffsetRad, 0, 10, dt);
    state.headLookPitchOffsetRad = dampHall(
      state.headLookPitchOffsetRad,
      closeCardGaze.headUpPitchRad * 0.72,
      8.5,
      dt
    );
  } else {
    const relGazeYaw = shortestAngleDelta(state.wizardBodyYaw, state.headingYaw);
    const targetHeadYaw = Math.abs(relGazeYaw) < 2.2 ? clampHall(relGazeYaw * 0.35, -0.45, 0.45) : 0;
    const targetHeadPitch = clampHall(
      Math.max(state.gazePitch * 0.32, closeCardGaze.headUpPitchRad),
      -0.25,
      0.38
    );
    state.headLookYawOffsetRad = dampHall(state.headLookYawOffsetRad, targetHeadYaw, 6.5, dt);
    state.headLookPitchOffsetRad = dampHall(state.headLookPitchOffsetRad, targetHeadPitch, 6.5, dt);
  }

  const bodyYawVel = dt > 1e-4 ? shortestAngleDelta(prevBodyYaw, state.wizardBodyYaw) / dt : 0;
  const targetLean = clampHall(-bodyYawVel * 0.045 * clampHall(state.walkSpeedMps / 3.0, 0, 1), -0.22, 0.22);
  state.turnLeanRad = dampHall(state.turnLeanRad, targetLean, 10, dt);

  let footstepSide: 'left' | 'right' | null = null;
  if (movedDist > 1e-4) {
    const stepMeters = lerpHall(1.18, 1.48, state.sprintBlend01);
    state.stridePhaseRad += (movedDist / stepMeters) * Math.PI;
    const stepIdx = Math.floor(state.stridePhaseRad / Math.PI);
    if (stepIdx > state.lastFootstepIndex) {
      state.lastFootstepIndex = stepIdx;
      footstepSide = state.nextFootstepSide;
      state.nextFootstepSide = state.nextFootstepSide === 'left' ? 'right' : 'left';
    }
  } else if (state.walkSpeedMps < 0.04) {
    state.stridePhaseRad = Math.max(
      state.stridePhaseRad,
      (state.lastFootstepIndex + 0.74) * Math.PI
    );
  }

  // 4. Central Floor Sigil Card-Conjuring Trigger (`(0, +1.4m)`)
  const distanceToSigilM = Math.hypot(
    state.wizardX - CHAMBER_SIGIL_X,
    state.wizardZ - CHAMBER_SIGIL_Z
  );
  if (
    state.conjureState === 'glimmer' &&
    (distanceToSigilM <= CHAMBER_SIGIL_TRIGGER_RADIUS_M ||
      (state.wizardZ <= CHAMBER_SIGIL_Z + 0.35 && Math.abs(state.wizardX) <= 5.5))
  ) {
    state.conjureState = 'conjuring';
    state.conjureProgress01 = 0;
    state.justTriggeredConjure = true;
  }

  if (state.conjureState === 'conjuring') {
    const dur = reducedMotion ? 0.35 : CHAMBER_CONJURE_DURATION_SEC;
    state.conjureProgress01 = clampHall(state.conjureProgress01 + dt / dur, 0, 1);
    if (state.conjureProgress01 >= 1) {
      state.conjureState = 'conjured';
      state.conjureProgress01 = 1;
    }
  }

  const staffRaise01 =
    state.conjureState === 'conjuring'
      ? Math.sin(smoothstepHall01(state.conjureProgress01) * Math.PI)
      : 0;

  // 5. Freestanding Return Gothic Portal Doorway Crossing (`z = +9.5m, |x| <= 1.24m`)
  if (!state.shouldExitToHall && didCrossPortalDoorway(prevX, prevZ, state.wizardX, state.wizardZ)) {
    state.shouldExitToHall = true;
  }

  const strideAmplitude01 = reducedMotion
    ? 0
    : clampHall(state.walkSpeedMps / (TOTK_JOG_MPS * 0.72), 0, 1);

  // 6. Tears of the Kingdom floor-safe spherical camera (unbounded 360° yaw + -58°..+72° sky-dome pitch)
  const baseFollowDist = isPortrait ? 4.35 : 4.25;
  const baseCamHeight = isPortrait ? 1.72 : 1.62;
  const walkCamBob = reducedMotion
    ? 0
    : Math.abs(Math.sin(state.stridePhaseRad)) * (0.022 + state.sprintBlend01 * 0.014) * strideAmplitude01;

  const sphericalCam = computeTotkSphericalCamera({
    anchorX: state.wizardX,
    anchorZ: state.wizardZ,
    yawRad: state.headingYaw,
    pitchRad: state.gazePitch,
    baseFollowDist,
    baseCamHeight,
    walkCamBob,
    clampCamXZ: (cx, cz) => {
      const r = Math.hypot(cx, cz);
      if (r <= 35.8) return { x: cx, z: cz };
      const s = 35.8 / r;
      return { x: cx * s, z: cz * s };
    },
  });

  const baseFov = isPortrait ? 68 : 53;
  const fovDeg =
    baseFov + clampHall(state.walkSpeedMps * 0.55, 0, 3.2) + state.sprintBlend01 * 3.8;

  const distanceToCardShrineM = Math.hypot(
    state.wizardX - CHAMBER_CARD_ARC_CENTER_X,
    state.wizardZ - (CHAMBER_CARD_ARC_CENTER_Z - CHAMBER_CARD_ARC_RADIUS_M)
  );

  const roomProgress01 = clampHall(
    (CHAMBER_SPAWN_Z - state.wizardZ) / (CHAMBER_SPAWN_Z - (-6.8)),
    0,
    1
  );

  return {
    camera: { ...sphericalCam, fovDeg },
    footstepSide,
    strideAmplitude01,
    sprintBlend01: state.sprintBlend01,
    staffRaise01,
    distanceToSigilM,
    distanceToCardShrineM,
    roomProgress01,
    justTriggeredConjure: state.justTriggeredConjure,
    shouldExitToHall: state.shouldExitToHall,
  };
}

// ============================================================================
// SINGLE-STAGE CONTINUOUS IN-WORLD 3D VOLUMETRIC ODYSSEUS <-> ODIE TIMELINES
// (Matching 0:01-0:04 of Odyssey-Intro-55s.mp4 with STRICT ZERO POP-BACK)
// ============================================================================

export interface InWorld3DTransfigurationSample {
  t01: number;
  /** Strictly false once Odysseus dissolves into Odie (`t01 >= 0.47`) — ZERO pop-back guarantee! */
  wizardVisible: boolean;
  wizardDissolve01: number;
  wizardSpread01: number;
  wizardStaffRaise01: number;
  vortexActive: boolean;
  vortexProgress01: number;
  vortexIntensity01: number;
  odieVisible: boolean;
  odieDissolve01: number;
  odiePos: { x: number; y: number; z: number };
  odieYawRad: number;
  odiePitchRad: number;
  odieBankRollRad: number;
  odieFlapPhaseRad: number;
  odieFlapAmp01: number;
  camera: SubjectChamberCameraPose;
  /** Warm golden-cyan portal veil cross-dissolve [0..1] over the final instants into/from SubtopicLessonsView. */
  portalVeilAlpha: number;
}

function evalPortalAlignedBezierFlight(
  p0: { x: number; y: number; z: number },
  p1: { x: number; y: number; z: number },
  p2: { x: number; y: number; z: number },
  p3: { x: number; y: number; z: number },
  u01: number
): {
  pos: { x: number; y: number; z: number };
  tangent: { x: number; y: number; z: number };
} {
  const u = clampHall(u01, 0, 1);
  // Smooth ease-in / steady-arrival parameterization so Odie glides cleanly through the card portal without stalling
  const s = u * u * (2.2 - 1.2 * u);
  const inv = 1 - s;
  const b0 = inv * inv * inv;
  const b1 = 3 * inv * inv * s;
  const b2 = 3 * inv * s * s;
  const b3 = s * s * s;

  const x = b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x;
  const y = b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y;
  const z = b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z;

  // Exact analytical cubic Bezier derivative dB/ds (always non-zero & aligned with P3 - P2 at s = 1!)
  const d0 = 3 * inv * inv;
  const d1 = 6 * inv * s;
  const d2 = 3 * s * s;
  const tx = d0 * (p1.x - p0.x) + d1 * (p2.x - p1.x) + d2 * (p3.x - p2.x);
  const ty = d0 * (p1.y - p0.y) + d1 * (p2.y - p1.y) + d2 * (p3.y - p2.y);
  const tz = d0 * (p1.z - p0.z) + d1 * (p2.z - p1.z) + d2 * (p3.z - p2.z);

  return {
    pos: { x, y, z },
    tangent: { x: tx, y: ty, z: tz },
  };
}

/**
 * Forward Single-Stage In-World 3D Transformation & Flight:
 *   Odysseus spreads cloak & sun-staff -> twin 3D golden-turquoise helical ribbons ignite ->
 *   GLSL noise-edge dissolve into 3D Odie at full wingspan -> 3D Odie climbs and banks onto the
 *   card's perpendicular portal normal, gliding dead-center into the elevated `targetCard`
 *   (with 3D Odysseus strictly invisible from `t01 >= 0.47` onward: ZERO pop-back!).
 */
export function sampleInWorld3DDiveTimeline(
  rawT01: number,
  origin: {
    wizardX: number;
    wizardZ: number;
    wizardBodyYaw: number;
    startCamera: SubjectChamberCameraPose;
  },
  targetCard: ChamberCardWorldNode
): InWorld3DTransfigurationSample {
  const t = clampHall(rawT01, 0, 1);

  // 1. Odysseus invocation & GLSL dissolve (strictly hidden for 100% of [0.47 .. 1.00]!)
  const wizardSpread01 = smoothstepHall01(clampHall(t / 0.28, 0, 1));
  const wizardStaffRaise01 = smoothstepHall01(clampHall(t / 0.22, 0, 1));
  const wizardDissolve01 =
    t >= 0.47 ? 1 : smoothstepHall01(clampHall((t - 0.16) / 0.31, 0, 1));
  const wizardVisible = t < 0.47;

  // 2. Twin 3D volumetric golden-turquoise helical ribbons & feather vortex
  const vortexActive = t >= 0.01 && t <= 0.82;
  const vortexProgress01 = clampHall((t - 0.01) / 0.75, 0, 1);
  const vortexIntensity01 =
    smoothstepHall01(clampHall((t - 0.01) / 0.15, 0, 1)) *
    (1 - smoothstepHall01(clampHall((t - 0.56) / 0.25, 0, 1)));

  // 3. 3D Odie materializes inside the vortex at Odysseus's chest/shoulder height, then ascends cleanly into targetCard!
  const odieVisible = t >= 0.23;
  const odieDissolve01 =
    t < 0.23 ? 1 : 1 - smoothstepHall01(clampHall((t - 0.23) / 0.25, 0, 1));

  const vortexCrest = {
    x: origin.wizardX,
    y: 1.54,
    z: origin.wizardZ,
  };
  const cardDest = {
    x: targetCard.worldX,
    y: targetCard.worldY,
    z: targetCard.worldZ,
  };

  const dx = cardDest.x - vortexCrest.x;
  const dz = cardDest.z - vortexCrest.z;
  const chord = Math.max(0.6, Math.hypot(dx, dz));
  const lateralSign = cardDest.x >= vortexCrest.x ? -1 : 1;
  const perpX = (-dz / chord) * lateralSign;
  const perpZ = (dx / chord) * lateralSign;

  // Compute the card's 3D outward normal facing Odysseus (including its `+11.5°` downward overhang tilt!)
  let cardNormHorizX = Math.sin(targetCard.facingYawRad);
  let cardNormHorizZ = Math.cos(targetCard.facingYawRad);
  let tiltSign = 1;
  if ((vortexCrest.x - cardDest.x) * cardNormHorizX + (vortexCrest.z - cardDest.z) * cardNormHorizZ < 0) {
    cardNormHorizX = -cardNormHorizX;
    cardNormHorizZ = -cardNormHorizZ;
    tiltSign = -1;
  }
  const cantTiltRad = (targetCard.cantRotXDeg * Math.PI) / 180;
  const cosTilt = Math.cos(cantTiltRad);
  const cardNormX = cardNormHorizX * cosTilt;
  const cardNormY = -Math.sin(cantTiltRad) * tiltSign;
  const cardNormZ = cardNormHorizZ * cosTilt;

  const launchDist = clampHall(chord * 0.34, 0.85, 2.8);
  const lateralSweep = Math.min(1.5, chord * 0.14);
  const leadNormalDist = clampHall(chord * 0.48, 1.45, 3.15);

  const p1 = {
    x: vortexCrest.x + (dx / chord) * launchDist + perpX * lateralSweep,
    y: lerpHall(vortexCrest.y, cardDest.y, 0.58) + 0.28,
    z: vortexCrest.z + (dz / chord) * launchDist + perpZ * lateralSweep,
  };
  // P2 sits directly out along the card's tilted 3D perpendicular face normal so Odie ascends cleanly into the tilted face!
  const p2 = {
    x: cardDest.x + cardNormX * leadNormalDist,
    y: cardDest.y + cardNormY * leadNormalDist,
    z: cardDest.z + cardNormZ * leadNormalDist,
  };

  const flightU = clampHall((t - 0.42) / 0.58, 0, 1);
  const arc = evalPortalAlignedBezierFlight(vortexCrest, p1, p2, cardDest, flightU);

  const horizLen = Math.hypot(arc.tangent.x, arc.tangent.z);
  const flightYaw =
    horizLen > 1e-5 ? Math.atan2(-arc.tangent.x, -arc.tangent.z) : origin.wizardBodyYaw;
  const odieYawRad =
    flightU <= 0.02
      ? dampAngle(origin.wizardBodyYaw, flightYaw, 18, t)
      : flightYaw;
  const odiePitchRad =
    horizLen > 1e-5 ? clampHall(Math.atan2(arc.tangent.y, horizLen), -0.52, 0.68) : 0.18;
  const odieBankRollRad =
    lateralSign * 0.38 * Math.sin(smoothstepHall01(flightU) * Math.PI) * (1 - flightU * 0.45);

  const odieFlapPhaseRad = t * Math.PI * 11.5;
  const odieFlapAmp01 = 1 - 0.38 * smoothstepHall01(clampHall((flightU - 0.62) / 0.38, 0, 1));

  // 4. Continuous cinematic 3D chase camera aligning along the card face normal behind Odie as he dives in!
  const camBlend = smoothstepHall01(clampHall((t - 0.14) / 0.86, 0, 1));
  const uSmooth = smoothstepHall01(flightU);
  const chaseBackDist = lerpHall(3.55, 1.55, uSmooth);
  const rawChaseDirX = lerpHall(Math.sin(odieYawRad), cardNormX, uSmooth * 0.72);
  const rawChaseDirZ = lerpHall(Math.cos(odieYawRad), cardNormZ, uSmooth * 0.72);
  const chaseDirLen = Math.max(1e-4, Math.hypot(rawChaseDirX, rawChaseDirZ));
  const chaseSin = rawChaseDirX / chaseDirLen;
  const chaseCos = rawChaseDirZ / chaseDirLen;

  const idealChaseCamX = arc.pos.x + chaseSin * chaseBackDist;
  const idealChaseCamY = Math.max(0.75, arc.pos.y + lerpHall(0.42, 0.14, uSmooth));
  const idealChaseCamZ = arc.pos.z + chaseCos * chaseBackDist;

  const camX = lerpHall(origin.startCamera.camX, idealChaseCamX, camBlend);
  const camY = lerpHall(origin.startCamera.camY, idealChaseCamY, camBlend);
  const camZ = lerpHall(origin.startCamera.camZ, idealChaseCamZ, camBlend);

  const lookTargetX = lerpHall(arc.pos.x, cardDest.x, uSmooth * 0.68);
  const lookTargetY = lerpHall(arc.pos.y + 0.08, cardDest.y + 0.04, uSmooth * 0.68);
  const lookTargetZ = lerpHall(arc.pos.z, cardDest.z, uSmooth * 0.68);

  const lookBlend = smoothstepHall01(clampHall(t / 0.42, 0, 1));
  const lookX = lerpHall(origin.startCamera.lookX, lookTargetX, lookBlend);
  const lookY = lerpHall(origin.startCamera.lookY, lookTargetY, lookBlend);
  const lookZ = lerpHall(origin.startCamera.lookZ, lookTargetZ, lookBlend);
  const fovDeg =
    origin.startCamera.fovDeg + 7.0 * smoothstepHall01(clampHall((t - 0.45) / 0.55, 0, 1));

  const portalVeilAlpha = smoothstepHall01(clampHall((t - 0.78) / 0.22, 0, 1));

  return {
    t01: t,
    wizardVisible,
    wizardDissolve01,
    wizardSpread01,
    wizardStaffRaise01,
    vortexActive,
    vortexProgress01,
    vortexIntensity01,
    odieVisible,
    odieDissolve01,
    odiePos: arc.pos,
    odieYawRad,
    odiePitchRad,
    odieBankRollRad,
    odieFlapPhaseRad,
    odieFlapAmp01,
    camera: { camX, camY, camZ, lookX, lookY, lookZ, fovDeg },
    portalVeilAlpha,
  };
}

/**
 * Reverse In-World 3D Transformation (`0:01 -> 0:04` of the intro film):
 *   3D Odie emerges perpendicular out of the elevated `originCard` -> swoops down to Odysseus's
 *   floor spot -> twin 3D golden-turquoise helical ribbons wrap Odie -> reverse GLSL dissolve
 *   reforms 3D Odysseus's outstretched spruce-teal coat & sun-staff -> settles seamlessly into gameplay!
 */
export function sampleInWorld3DReturnTimeline(
  rawT01: number,
  originCard: ChamberCardWorldNode,
  settle: {
    wizardX: number;
    wizardZ: number;
    wizardBodyYaw: number;
    endCamera: SubjectChamberCameraPose;
  }
): InWorld3DTransfigurationSample {
  const t = clampHall(rawT01, 0, 1);

  const cardStart = {
    x: originCard.worldX,
    y: originCard.worldY,
    z: originCard.worldZ,
  };
  const vortexLanding = {
    x: settle.wizardX,
    y: 1.44,
    z: settle.wizardZ,
  };

  let cardNormHorizX = Math.sin(originCard.facingYawRad);
  let cardNormHorizZ = Math.cos(originCard.facingYawRad);
  let tiltSign = 1;
  if ((vortexLanding.x - cardStart.x) * cardNormHorizX + (vortexLanding.z - cardStart.z) * cardNormHorizZ < 0) {
    cardNormHorizX = -cardNormHorizX;
    cardNormHorizZ = -cardNormHorizZ;
    tiltSign = -1;
  }
  const cantTiltRad = (originCard.cantRotXDeg * Math.PI) / 180;
  const cosTilt = Math.cos(cantTiltRad);
  const cardNormX = cardNormHorizX * cosTilt;
  const cardNormY = -Math.sin(cantTiltRad) * tiltSign;
  const cardNormZ = cardNormHorizZ * cosTilt;

  const dx = vortexLanding.x - cardStart.x;
  const dz = vortexLanding.z - cardStart.z;
  const chord = Math.max(0.6, Math.hypot(dx, dz));
  const lateralSign = vortexLanding.x >= cardStart.x ? 1 : -1;
  const perpX = (-dz / chord) * lateralSign;
  const perpZ = (dx / chord) * lateralSign;
  const emergeDist = clampHall(chord * 0.48, 1.55, 2.95);

  const p1 = {
    x: cardStart.x + cardNormX * emergeDist,
    y: cardStart.y + cardNormY * emergeDist,
    z: cardStart.z + cardNormZ * emergeDist,
  };
  const p2 = {
    x: lerpHall(cardStart.x, vortexLanding.x, 0.64) + perpX * Math.min(1.85, chord * 0.22),
    y: lerpHall(cardStart.y, vortexLanding.y, 0.50) + 0.38,
    z: lerpHall(cardStart.z, vortexLanding.z, 0.64) + perpZ * Math.min(1.85, chord * 0.22),
  };

  // Extended 1.71s soaring swoop out of the subtopic card (matching the 1.71s forward dive flight)
  const swoopU = clampHall(t / 0.60, 0, 1);
  const arc = evalPortalAlignedBezierFlight(cardStart, p1, p2, vortexLanding, swoopU);

  const horizLen = Math.hypot(arc.tangent.x, arc.tangent.z);
  const odieYawRad =
    horizLen > 1e-5 ? Math.atan2(-arc.tangent.x, -arc.tangent.z) : settle.wizardBodyYaw;
  const odiePitchRad =
    horizLen > 1e-5 ? clampHall(Math.atan2(arc.tangent.y, horizLen), -0.64, 0.52) : -0.16;
  const odieBankRollRad =
    lateralSign * 0.38 * Math.sin(smoothstepHall01(swoopU) * Math.PI);

  // Odie stays crisp throughout the extended swoop (0..0.46), then dissolves inside the golden-teal vortex (0.46..0.78)
  const odieVisible = t < 0.79;
  const odieDissolve01 =
    t >= 0.79 ? 1 : smoothstepHall01(clampHall((t - 0.46) / 0.32, 0, 1));

  // Twin 3D volumetric ribbons coil around the landing spot (0.36 .. 0.92)
  const vortexActive = t >= 0.36 && t <= 0.92;
  const vortexProgress01 = clampHall((t - 0.36) / 0.54, 0, 1);
  const vortexIntensity01 =
    smoothstepHall01(clampHall((t - 0.36) / 0.14, 0, 1)) *
    (1 - smoothstepHall01(clampHall((t - 0.72) / 0.20, 0, 1)));

  // 3D Odysseus reforms from golden-turquoise light (0.46 .. 0.80) and lowers his cloak/staff (0.72 .. 1.00)
  const wizardVisible = t >= 0.46;
  const wizardDissolve01 =
    t < 0.46 ? 1 : 1 - smoothstepHall01(clampHall((t - 0.46) / 0.34, 0, 1));
  const settleArms = smoothstepHall01(clampHall((t - 0.72) / 0.28, 0, 1));
  const wizardSpread01 = 1 - settleArms;
  const wizardStaffRaise01 = 1 - settleArms;

  // Camera opens closer to the elevated card on a three-quarter hero angle so Odie fills the frame as he bursts out,
  // tracking his extended swoop closely before pulling smoothly back behind Odysseus as he reforms.
  const camSettle = smoothstepHall01(clampHall((t - 0.08) / 0.88, 0, 1));
  const startCamX = lerpHall(cardStart.x, settle.endCamera.camX, 0.44) - perpX * 1.15;
  const startCamY = lerpHall(cardStart.y, settle.endCamera.camY, 0.42) + 0.18;
  const startCamZ = lerpHall(cardStart.z, settle.endCamera.camZ, 0.44) - perpZ * 1.15;

  const camX = lerpHall(startCamX, settle.endCamera.camX, camSettle);
  const camY = lerpHall(startCamY, settle.endCamera.camY, camSettle);
  const camZ = lerpHall(startCamZ, settle.endCamera.camZ, camSettle);

  const lookBlend = smoothstepHall01(clampHall((t - 0.48) / 0.52, 0, 1));
  const lookX = lerpHall(arc.pos.x, settle.endCamera.lookX, lookBlend);
  const lookY = lerpHall(arc.pos.y, settle.endCamera.lookY, lookBlend);
  const lookZ = lerpHall(arc.pos.z, settle.endCamera.lookZ, lookBlend);
  const fovDeg = lerpHall(settle.endCamera.fovDeg + 4.0, settle.endCamera.fovDeg, camSettle);

  const portalVeilAlpha = 1 - smoothstepHall01(clampHall(t / 0.10, 0, 1));

  return {
    t01: t,
    wizardVisible,
    wizardDissolve01,
    wizardSpread01,
    wizardStaffRaise01,
    vortexActive,
    vortexProgress01,
    vortexIntensity01,
    odieVisible,
    odieDissolve01,
    odiePos: arc.pos,
    odieYawRad,
    odiePitchRad,
    odieBankRollRad,
    odieFlapPhaseRad: t * Math.PI * 13.5,
    odieFlapAmp01: 1 - smoothstepHall01(clampHall((t - 0.54) / 0.24, 0, 1)) * 0.45,
    camera: { camX, camY, camZ, lookX, lookY, lookZ, fovDeg },
    portalVeilAlpha,
  };
}
