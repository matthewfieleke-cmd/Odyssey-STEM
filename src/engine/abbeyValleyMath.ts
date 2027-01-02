/**
 * Pure Phase 2 Abbey Valley Math — Canonical Graded Countryside Terrain, Two-Way South Gate
 * Crossing, Walkable Cotswold Brook Bridge Deck & 6 m Approach Joins, Brook Waterline Blending,
 * 17-Waypoint Brook Cottage Footpath, Pasture Gate Pads/Colliders, Walkable Cottage Interior
 * Contract, and Valley Camera Spring-Arm.
 *
 * Calibrated millimeter-for-millimeter to the delivered Phase 2 asset manifests:
 *   • `public/assets/models/courtyard/CotswoldBrookCottage.meta.json`
 *   • `public/assets/models/courtyard/WalkableCotswoldBridge.meta.json`
 *   • `public/assets/models/courtyard/AbbeyValleyProps.meta.json`
 *
 * Kept 100% DOM- and WebGL-free so every elevation, bridge slope, footpath clearance, brook guard,
 * and two-way gate/cottage passage is deterministic and unit-tested via `node:test`.
 */

import {
  COURTYARD_NORTH_WALL_Z,
  COURTYARD_SOUTH_WALL_Z,
  COURTYARD_WALL_HALF_X,
} from './greatHallCourtyardMath';
import { SOUTH_GATE_SPEC } from './southGateKeyMath';
import {
  ABBEYFORD_VILLAGE_CLUSTER,
  ABBEYFORD_VILLAGE_INN,
  ABBEYFORD_VILLAGE_PROPS,
  ABBEYFORD_VILLAGE_WALK_BOUNDS,
  applyAbbeyfordVillageTerrainY,
  clampInsideVillageInnIfApplicable,
  deflectOutdoorFromAbbeyfordVillage,
  isInsideAbbeyfordVillageOccupiedFootprint,
  isInsideVillageInnRug,
  isOnAbbeyfordVillageGravelPlaza,
  sampleAbbeyfordPlazaKerbLiftY,
  villageInnLocalToWorld,
  worldToVillageInnLocal,
} from './abbeyfordVillageMath';
import { deflectFromOuterFloraAndTrees } from './abbeyFloraColliders';

function clampV(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerpV(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstepV01(t: number): number {
  const c = clampV(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function distToBox2D(
  x: number,
  z: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): number {
  const dx = Math.max(0, minX - x, x - maxX);
  const dz = Math.max(0, minZ - z, z - maxZ);
  return Math.hypot(dx, dz);
}

// ── 1. Shared Canonical Cotswold Countryside Terrain, South Lane & Meadow Brook ──────────────

/**
 * Centerline X coordinate (meters) of the winding Cotswold country lane leading South
 * straight out from the wrought-iron vista gate (`z = 39.0m`) into the rolling valley hills.
 */
export function getSouthLaneCenterX(z: number): number {
  const dz = Math.max(0, z - COURTYARD_SOUTH_WALL_Z);
  const t = Math.min(1, dz / 74.0);
  return Math.sin(t * 2.55) * 6.2 + t * t * 5.8;
}

/**
 * Centerline Z coordinate (meters) of the sunlit winding English Cotswold meadow brook
 * meandering gently across the South valley (`z ≈ 68..82m`) right beneath the country lane bridge!
 */
export function getOuterMeadowBrookZ(x: number): number {
  return 73.5 + Math.sin(x * 0.055 + 0.45) * 6.8 + Math.cos(x * 0.024 - 0.8) * 3.4;
}

/**
 * Unmodified baseline rolling English Cotswold countryside elevation (meters) outside the walled
 * abbey perimeter (`|x| > 22.4m` or `z > 40.6m` or `z < -48.0m`), pinned to commit `0d786d3`.
 */
export function getRawOuterCountrysideY(x: number, z: number): number {
  const dx = Math.max(0, Math.abs(x) - (COURTYARD_WALL_HALF_X + 1.4));
  const dz =
    z > COURTYARD_SOUTH_WALL_Z + 1.6
      ? z - (COURTYARD_SOUTH_WALL_Z + 1.6)
      : z < COURTYARD_NORTH_WALL_Z - 1.5
        ? COURTYARD_NORTH_WALL_Z - 1.5 - z
        : 0;
  const distOut = Math.hypot(dx, dz);
  if (distOut <= 1e-4) return -0.018;

  const blend = Math.min(1, distOut / 18.0);
  const s = blend * blend * (3 - 2 * blend);
  const hills =
    Math.sin(x * 0.044 + 0.55) * 1.45 +
    Math.cos(z * 0.048 - 0.72) * 1.25 +
    Math.sin((x - z) * 0.028 + 1.1) * 1.15 +
    Math.min(1, distOut / 58.0) * 2.4;

  // Gently hollow the winding South country lane so dry-stone pasture banks frame it organically
  let laneDip = 0;
  if (z > COURTYARD_SOUTH_WALL_Z + 1.2) {
    const laneDist = Math.abs(x - getSouthLaneCenterX(z));
    const laneMask = Math.exp(-(laneDist * laneDist) / 22.0);
    laneDip = -0.28 * laneMask * s;
  }

  // Gently carve the shallow grassy banks of the sunlit Cotswold meadow brook (`z ≈ 63..84m`)
  let brookDip = 0;
  if (z > 54.0 && z < 96.0) {
    const brookDist = Math.abs(z - getOuterMeadowBrookZ(x));
    const brookMask = Math.exp(-(brookDist * brookDist) / 10.5);
    brookDip = -0.58 * brookMask * s;
  }

  return -0.018 + (hills * s + laneDip + brookDip);
}

// ── 2. Canonical Bridge Crossing, Cottage Site, Pasture Gates & Valley Landmarks ─────────────

export interface BridgeDeckSample {
  readonly x: number;
  readonly y: number;
}

export interface BridgeHalfWidthSample {
  readonly x: number;
  readonly z: number;
}

export interface ValleyBoxCollider2D {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface ValleyCircleCollider2D {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly radiusM: number;
}

export interface AbbeyValleyPastureGateSpec {
  readonly id: 'fork-gate' | 'cottage-gate';
  readonly position: readonly [number, number, number];
  readonly rotationY: number;
  readonly featherM: number;
}

/** Deterministic crossing point where `SouthGravelLane` meets `CotswoldMeadowBrook`. */
const SOLVED_BRIDGE = (() => {
  let crossZ = 75.5;
  for (let it = 0; it < 8; it++) {
    crossZ = getOuterMeadowBrookZ(getSouthLaneCenterX(crossZ));
  }
  const crossX = getSouthLaneCenterX(crossZ);
  const lcxN = getSouthLaneCenterX(crossZ + 0.5);
  const laneYaw = Math.atan2(lcxN - crossX, 0.5);
  const groundY = getRawOuterCountrysideY(crossX, crossZ);
  return {
    x: Number(crossX.toFixed(4)),
    z: Number(crossZ.toFixed(4)),
    groundY: Number(groundY.toFixed(4)),
    laneYawRad: Number(laneYaw.toFixed(6)),
    rotYRad: Number((laneYaw - Math.PI * 0.5).toFixed(8)),
    sinLane: Math.sin(laneYaw),
    cosLane: Math.cos(laneYaw),
  };
})();

/**
 * Single source of truth for the Phase 2 Walkable Cotswold Stone Brook Bridge (`11.00 m` span,
 * `4.40 m` clear roadway width flaring to `5.20 m` at wing walls, max slope `13.46° <= 14°`).
 * Exact match to `WalkableCotswoldBridge.meta.json`.
 */
export const ABBEY_VALLEY_BRIDGE = {
  centerX: SOLVED_BRIDGE.x,
  centerZ: SOLVED_BRIDGE.z,
  baseY: SOLVED_BRIDGE.groundY,
  laneYawRad: SOLVED_BRIDGE.laneYawRad,
  /** Three.js Y rotation aligning local `+X` south along the lane (`-1.45909633 rad`). */
  rotationYRad: SOLVED_BRIDGE.rotYRad,
  halfSpanX: 5.5,
  /** Smooth 6.0 m north & south approach join (`|lx| ∈ [5.5 .. 11.5]`), matching `WalkableCotswoldBridge.meta.json`. */
  approachBlendM: 6.0,
  /** Inner clear half-width between stone parapets across main arch span (`4.40 m` clear). */
  innerHalfWidthZ: 2.2,
  /** Inner clear half-width at flared stone wing-wall ends (`5.20 m` clear at `|x| = 5.50`). */
  wingInnerHalfWidthZ: 2.6,
  /** Where the wing-wall parapet flare begins (`|x| = 3.50 m`). */
  flareStartAbsX: 3.5,
  /** North approach deck height above `baseY` (`x = -5.50 m` -> world Y `+0.191 m`). */
  northThresholdLocalY: 0.42,
  /** Center arch crown height above `baseY` (`x = 0.00 m` -> world Y `+1.071 m`). */
  crownLocalY: 1.3,
  /** South approach deck height above `baseY` (`x = +5.50 m` -> world Y `+0.351 m`). */
  southThresholdLocalY: 0.58,
  /** Design waterline under the stone arch barrel (`baseY + 0.34 = +0.111 m`, `0.66 m` crown headroom). */
  worldWaterY: 0.111,
  /** Longitudinal half-extent along the brook where water stays strictly level at `worldWaterY`. */
  brookLevelThroughAbsZ: 3.25,
  /** Longitudinal half-extent along the brook where water finishes restoring to natural stream grade. */
  brookRestoreByAbsZ: 7.25,
  /** Minimum bed depth beneath `worldWaterY` inside the arch waterway (`0.20 m`). */
  brookMinBedDepthM: 0.2,
  /** Parapet top height above local deck surface. */
  parapetHeightM: 0.96,
  /** Minimum cloak + SunStaff horizontal clearance inside parapet wall faces (`0.54 m` safe). */
  actorParapetMarginM: 0.54,
} as const;

/** Transforms world `(x, z)` into bridge local `(lx, lz)` (`+lx` south along lane, `+lz` west across road). */
export function worldToAbbeyBridgeLocal(x: number, z: number): { lx: number; lz: number } {
  const dx = x - ABBEY_VALLEY_BRIDGE.centerX;
  const dz = z - ABBEY_VALLEY_BRIDGE.centerZ;
  const c = Math.cos(ABBEY_VALLEY_BRIDGE.rotationYRad);
  const s = Math.sin(ABBEY_VALLEY_BRIDGE.rotationYRad);
  return {
    lx: dx * c - dz * s,
    lz: dx * s + dz * c,
  };
}

/** Transforms bridge local `(lx, lz)` back to world `(x, z)`. */
export function abbeyBridgeLocalToWorld(lx: number, lz: number): { x: number; z: number } {
  const c = Math.cos(ABBEY_VALLEY_BRIDGE.rotationYRad);
  const s = Math.sin(ABBEY_VALLEY_BRIDGE.rotationYRad);
  return {
    x: ABBEY_VALLEY_BRIDGE.centerX + lx * c + lz * s,
    z: ABBEY_VALLEY_BRIDGE.centerZ - lx * s + lz * c,
  };
}

/**
 * Clear half-width between inner parapet faces at bridge local `lx` (including curved wing-wall flare).
 * Interpolates exact `WalkableCotswoldBridge.meta.json` `innerHalfWidthZ` samples when provided,
 * otherwise evaluates its matching analytic cubic flare (`3.50..5.50 m`).
 */
export function getAbbeyBridgeInnerHalfWidthZ(
  lx: number,
  halfWidthSamples?: readonly BridgeHalfWidthSample[] | null
): number {
  const clampedX = clampV(lx, -ABBEY_VALLEY_BRIDGE.halfSpanX, ABBEY_VALLEY_BRIDGE.halfSpanX);
  if (halfWidthSamples && halfWidthSamples.length >= 2) {
    if (clampedX <= halfWidthSamples[0].x) return halfWidthSamples[0].z;
    const last = halfWidthSamples[halfWidthSamples.length - 1];
    if (clampedX >= last.x) return last.z;
    for (let i = 0; i < halfWidthSamples.length - 1; i++) {
      const a = halfWidthSamples[i];
      const b = halfWidthSamples[i + 1];
      if (clampedX >= a.x && clampedX <= b.x) {
        const span = Math.max(1e-6, b.x - a.x);
        return lerpV(a.z, b.z, (clampedX - a.x) / span);
      }
    }
  }
  const flareT = smoothstepV01(
    (Math.abs(clampedX) - ABBEY_VALLEY_BRIDGE.flareStartAbsX) /
      (ABBEY_VALLEY_BRIDGE.halfSpanX - ABBEY_VALLEY_BRIDGE.flareStartAbsX)
  );
  return lerpV(ABBEY_VALLEY_BRIDGE.innerHalfWidthZ, ABBEY_VALLEY_BRIDGE.wingInnerHalfWidthZ, flareT);
}

/**
 * Samples the walkable bridge deck height (local Y above `ABBEY_VALLEY_BRIDGE.baseY`) at `lx ∈ [-5.5, +5.5]`.
 * Uses exact piecewise linear interpolation over loaded `WalkableCotswoldBridge.meta.json` `deckSamples`
 * when available, otherwise evaluates the exact matching design curve (`1.30 - (x<0?0.88:0.72)*t²(3-2t)`).
 */
export function sampleAbbeyBridgeDeckLocalY(
  lx: number,
  deckSamples?: readonly BridgeDeckSample[] | null
): number {
  const clampedX = clampV(lx, -ABBEY_VALLEY_BRIDGE.halfSpanX, ABBEY_VALLEY_BRIDGE.halfSpanX);
  if (deckSamples && deckSamples.length >= 2) {
    if (clampedX <= deckSamples[0].x) return deckSamples[0].y;
    const last = deckSamples[deckSamples.length - 1];
    if (clampedX >= last.x) return last.y;
    for (let i = 0; i < deckSamples.length - 1; i++) {
      const a = deckSamples[i];
      const b = deckSamples[i + 1];
      if (clampedX >= a.x && clampedX <= b.x) {
        const span = Math.max(1e-6, b.x - a.x);
        return lerpV(a.y, b.y, (clampedX - a.x) / span);
      }
    }
  }
  const t = Math.abs(clampedX) / ABBEY_VALLEY_BRIDGE.halfSpanX;
  const s = t * t * (3 - 2 * t);
  const drop = clampedX < 0 ? 0.88 : 0.72;
  return ABBEY_VALLEY_BRIDGE.crownLocalY - drop * s;
}

/**
 * Blends the procedural `CotswoldMeadowBrook` waterline smoothly to `worldWaterY = 0.111 m`
 * across the entire stone bridge arch barrel (`|bridgeLocalZ| <= 3.25 m`, restoring cleanly by `8.25 m`).
 */
export function sampleBridgeBrookWaterY(
  wx: number,
  wz: number,
  sourceWorldWaterY: number
): number {
  const bl = worldToAbbeyBridgeLocal(wx, wz);
  const w =
    1 -
    smoothstepV01(
      (Math.abs(bl.lz) - ABBEY_VALLEY_BRIDGE.brookLevelThroughAbsZ) /
        (ABBEY_VALLEY_BRIDGE.brookRestoreByAbsZ - ABBEY_VALLEY_BRIDGE.brookLevelThroughAbsZ)
    );
  return sourceWorldWaterY + (ABBEY_VALLEY_BRIDGE.worldWaterY - sourceWorldWaterY) * w;
}

/** Vertical offset relative to raw uncarved brook centerline where the animated stream surface sits (`16-28 cm` below grassy banks!). */
export const BROOK_WATER_SURFACE_OFFSET_Y = -0.03;

/** Single authoritative world waterline Y for `CotswoldMeadowBrook` and all waterline riparian rocks/plants. */
export function sampleCotswoldBrookWaterY(wx: number): number {
  const bz = getOuterMeadowBrookZ(wx);
  return sampleBridgeBrookWaterY(wx, bz, getRawOuterCountrysideY(wx, bz) + BROOK_WATER_SURFACE_OFFSET_Y);
}

/** Canonical Phase 2 Cotswold Brook Cottage site & walkable interior contract (`(-20.5, -1.500, 62.0)`). */
const COTTAGE_BASE_Y = -1.5;
const COTTAGE_ROT_Y = 0.34;
const COTTAGE_COS = Math.cos(COTTAGE_ROT_Y);
const COTTAGE_SIN = Math.sin(COTTAGE_ROT_Y);

export const ABBEY_VALLEY_COTTAGE = {
  centerX: -20.5,
  baseY: COTTAGE_BASE_Y,
  centerZ: 62.0,
  rotationYRad: COTTAGE_ROT_Y,
  /** Exterior masonry half-extents (matching `CotswoldBrookCottage.meta.json` `exteriorAABB`). */
  exteriorHalfX: 5.74,
  exteriorHalfZ: 3.63,
  /** Exterior solid walk standoff (`+0.64 m` cloak & SunStaff clearance). */
  exteriorCollisionMarginM: 0.64,
  /** Exact interior walkable floor bounds from `CotswoldBrookCottage.meta.json`. */
  defaultInteriorBounds: {
    minX: -5.06,
    maxX: 5.06,
    minZ: -2.53,
    maxZ: 2.53,
  } as ValleyBoxCollider2D,
  /** Exact front doorway aperture & full-open passage corridor from `CotswoldBrookCottage.meta.json`. */
  defaultDoorway: {
    minX: -0.818,
    maxX: 0.818,
    /** Safe straight corridor X with `CottageDoorLeaf` open at `-100°` (including rear brace). */
    passMinX: -0.69588,
    passMaxX: 0.818,
    /** Half-width around corridor center after avatar clearance margin. */
    passHalfX: 0.56,
    zPlane: 3.448,
    outerSillZ: 3.59,
    minY: 0,
    maxY: 2.69,
    interactRadiusM: 3.95,
  },
  /** Exact door swing angles from `CotswoldBrookCottage.meta.json` (`0° -> -100°` outward toward `+Z`). */
  defaultDoorClosedRad: 0,
  defaultDoorOpenRad: (-100 * Math.PI) / 180,
  /** Outer sill landing (`(-19.303, -1.500, 65.384)`) & front porch approach (`(-18.626, -1.500, 67.298)`). */
  landingLocal: { x: 0, z: 3.59 },
  porchApproachLocal: { x: 0, z: 5.15 },
} as const;

/**
 * Exact physical swing-arc & clearance envelope for `CottageDoorLeaf` (`1.636 m` oak door hinged at
 * cottage local `(-0.845, 3.55)`, swinging outward `+Z` by `-100°` to `(-1.13, 5.16)`).
 */
export const ABBEY_VALLEY_COTTAGE_DOOR_SWEEP = {
  hingeLocalX: -0.845,
  hingeLocalZ: 3.55,
  leafRadiusM: 1.66,
  /** Leaf radius (`1.66 m`) + Odysseus cloak & SunStaff clearance (`0.56 m`). */
  safeClearRadiusM: 2.22,
  /** Safe porch apron stand spot (`dist = 2.48 m` from hinge, `2.25 m` from doorway center) outside EVERY swing angle! */
  safeOutsideLocal: { lx: 0.48, lz: 5.65 } as const,
  /** Safe interior flagstone stand spot back from the threshold when closing/opening from inside. */
  safeInsideLocal: { lx: 0.0, lz: 2.25 } as const,
  /** Solid resting open door panel box at `-100°` (leaves doorway corridor `lx >= -0.32` 100% clear!). */
  openLeafColliderLocal: {
    minX: -1.52,
    maxX: -0.64,
    minZ: 3.35,
    maxZ: 5.55,
  } as ValleyBoxCollider2D,
} as const;

export function worldToAbbeyCottageLocal(x: number, z: number): { lx: number; lz: number } {
  const dx = x - ABBEY_VALLEY_COTTAGE.centerX;
  const dz = z - ABBEY_VALLEY_COTTAGE.centerZ;
  return {
    lx: dx * COTTAGE_COS - dz * COTTAGE_SIN,
    lz: dx * COTTAGE_SIN + dz * COTTAGE_COS,
  };
}

export function abbeyCottageLocalToWorld(lx: number, lz: number): { x: number; z: number } {
  return {
    x: ABBEY_VALLEY_COTTAGE.centerX + lx * COTTAGE_COS + lz * COTTAGE_SIN,
    z: ABBEY_VALLEY_COTTAGE.centerZ - lx * COTTAGE_SIN + lz * COTTAGE_COS,
  };
}

/**
 * Returns `true` when world `(x, z)` lies inside Brook Cottage's outward `-100°` oak door sweep sector
 * (or right inside the doorway jamb), so Odysseus must step clear BEFORE the heavy oak leaf swings!
 */
export function isInsideCottageDoorSweepArc(x: number, z: number, extraMarginM = 0): boolean {
  const cl = worldToAbbeyCottageLocal(x, z);
  const margin = Math.max(0, extraMarginM);
  if (cl.lz >= 3.10) {
    const distFromHinge = Math.hypot(
      cl.lx - ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.hingeLocalX,
      cl.lz - ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.hingeLocalZ
    );
    return distFromHinge < ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.safeClearRadiusM + margin;
  }
  return cl.lz >= 2.38 - margin && Math.abs(cl.lx) <= 1.15 + margin;
}

/**
 * Computes a natural, unobstructed standing spot & facing yaw just outside Brook Cottage's `-100°`
 * outward oak door sweep (on the sunny gravel porch apron when outside, or cleanly on the flagstones
 * back from the jamb when inside).
 */
export function computeSafeCottageDoorStandPos(
  x: number,
  z: number
): { readonly x: number; readonly z: number; readonly yawRad: number; readonly side: 'outside' | 'inside' } {
  const cl = worldToAbbeyCottageLocal(x, z);
  const side: 'outside' | 'inside' =
    cl.lz < ABBEY_VALLEY_COTTAGE.defaultDoorway.zPlane ? 'inside' : 'outside';
  const targetLocal =
    side === 'inside'
      ? ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.safeInsideLocal
      : ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.safeOutsideLocal;
  const standWorld = abbeyCottageLocalToWorld(targetLocal.lx, targetLocal.lz);
  const doorWorld = abbeyCottageLocalToWorld(0, ABBEY_VALLEY_COTTAGE.defaultDoorway.zPlane);
  // Canonical actor forward is (-sin(yaw), -cos(yaw))
  const yawRad = Math.atan2(-(doorWorld.x - standWorld.x), -(doorWorld.z - standWorld.z));
  return { x: standWorld.x, z: standWorld.z, yawRad, side };
}

/**
 * Exact recommended placements for both 3.20 m openable 5-bar oak pasture gates from
 * `integration/CottageSite.json`.
 */
export const ABBEY_VALLEY_PASTURE_GATES: readonly AbbeyValleyPastureGateSpec[] = [
  {
    id: 'fork-gate',
    position: [-1.86, 0.146459, 47.72],
    rotationY: 1.7765926535897931,
    featherM: 1.85,
  },
  {
    id: 'cottage-gate',
    position: [-16.2, -1.44125, 55.8],
    rotationY: 0.34,
    featherM: 7.7,
  },
] as const;

/**
 * Exact cottage site terrain cut (from `integration/cottage.mjs`):
 * keeps soil 55 mm below Brook Cottage flagstones (`-1.555 m`) while joining the porch apron
 * seamlessly at `-1.500 m` grade (`(-19.303, -1.500, 65.384)`).
 */
export function applyCottageSiteTerrainY(wx: number, wz: number, rawY: number): number {
  const { lx: x, lz: z } = worldToAbbeyCottageLocal(wx, wz);
  const pad = distToBox2D(x, z, -5.54, 5.54, -3.07, 3.08);
  const porch = distToBox2D(x, z, -1.53, 1.53, 2.96, 3.59);
  const apron = distToBox2D(x, z, -1.23, 1.23, 3.59, 5.67);
  const clearance = Math.min(pad, porch, apron);
  const inside = Math.max(0, 3.59 - z);
  const grade =
    ABBEY_VALLEY_COTTAGE.baseY - 0.055 * smoothstepV01(Math.max(apron / 0.53, inside / 0.23));
  const blend = smoothstepV01(clearance / (rawY > grade ? 5.3 : 1.3));
  return grade * (1 - blend) + rawY * blend;
}

/**
 * Exact level pad around each swinging 5-bar oak pasture gate (from `integration/props.mjs`),
 * ensuring the hinged gate sweeps cleanly across level gravel without clipping or hovering.
 */
export function applyPastureGatePadY(
  gate: AbbeyValleyPastureGateSpec,
  wx: number,
  wz: number,
  currentY: number
): number {
  const [ox, oy, oz] = gate.position;
  const c = Math.cos(gate.rotationY);
  const s = Math.sin(gate.rotationY);
  const x = (wx - ox) * c - (wz - oz) * s;
  const z = (wx - ox) * s + (wz - oz) * c;
  const d = Math.hypot(Math.max(-1.96 - x, 0, x - 1.86), Math.max(-3.3 - z, 0, z - 0.18));
  if (d < 0.001) return oy;
  const u = Math.min(1, d / Math.max(0.1, gate.featherM));
  const grade = oy + u * u * (3 - 2 * u) * (currentY - oy);
  return currentY >= oy ? grade : oy + (currentY - oy) * Math.min(1, d / 0.9);
}

/**
 * Exact bridge site terrain cut & 6 m approach join:
 *   • Inside the arched brook waterway (`|lx| <= 4.35, |lz| <= 3.8`): keeps the channel bed at least
 *     `0.20 m` beneath `worldWaterY = 0.111 m` so the sunlit brook flows cleanly through the vault.
 *   • Beneath the bridge deck ends (`|lx| <= 5.5`): ensures soil sits strictly beneath the stone deck
 *     (eliminating the raw `+19 cm` south-end hump!).
 *   • Across the 6.0 m north & south approaches (`|lx| ∈ [5.5 .. 11.5]`): smoothly joins natural
 *     countryside elevation to the exact bridge portal deck heights (`+0.191 m` north, `+0.351 m` south).
 */
export function applyBridgeSiteTerrainY(wx: number, wz: number, currentY: number): number {
  const bl = worldToAbbeyBridgeLocal(wx, wz);
  const absLx = Math.abs(bl.lx);
  const absLz = Math.abs(bl.lz);
  const outerX = ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM; // 11.5m
  if (absLx > outerX + 1.2 || absLz > 5.8) return currentY;

  // 1. Inside the bridge span (`|lx| <= 5.5`): cut waterway bed & keep soil >= 60mm below deck/parapets
  if (absLx <= ABBEY_VALLEY_BRIDGE.halfSpanX) {
    const deckWorldY = ABBEY_VALLEY_BRIDGE.baseY + sampleAbbeyBridgeDeckLocalY(bl.lx);
    const latWeight = 1 - smoothstepV01((absLz - 2.9) / 2.2);
    if (absLx <= 4.15) {
      // Deep arched waterway channel under the stone vault (`worldY <= 0.111 - 0.26 = -0.149 m`)
      const vaultWeight = 1 - smoothstepV01((absLx - 2.8) / 1.35);
      const bedCeiling = ABBEY_VALLEY_BRIDGE.worldWaterY - 0.26;
      const cutTarget = Math.min(currentY, Math.min(deckWorldY - 0.14, bedCeiling));
      return lerpV(currentY, cutTarget, latWeight * vaultWeight);
    }
    const endTarget = Math.min(currentY, deckWorldY - 0.06);
    return lerpV(currentY, endTarget, latWeight);
  }

  // 2. Smooth 6.0 m north & south approach ramp (`|lx| ∈ [5.5 .. 11.5]`): C0-continuous across |lx|=5.5, 0mm road lip!
  const alongT = smoothstepV01(
    (absLx - ABBEY_VALLEY_BRIDGE.halfSpanX) / ABBEY_VALLEY_BRIDGE.approachBlendM
  );
  const latWeight = 1 - smoothstepV01((absLz - 3.0) / 2.25);
  const portalWorldY =
    ABBEY_VALLEY_BRIDGE.baseY +
    (bl.lx < 0 ? ABBEY_VALLEY_BRIDGE.northThresholdLocalY : ABBEY_VALLEY_BRIDGE.southThresholdLocalY);
  // Keep sub-grade cleanly below the crowned gravel approach deck across the entire 6 m blend
  // so coarse hillside mesh triangles south of the bridge never poke through SouthGravelLane!
  const targetRoadTerrainY = lerpV(Math.min(currentY, portalWorldY - 0.08), currentY - 0.035, alongT);
  return lerpV(currentY, targetRoadTerrainY, latWeight);
}

let cachedMeadowBrookBenchPadY: number | null = null;
let cachedCottageGardenBenchPadY: number | null = null;

/**
 * Grades crisp flat resting pads beneath both valley brookside benches so:
 *   • `valley-brook-east` (`(4.35, 72.4)`) sits 100% level at the gravel verge elevation right in
 *     front of the bench — eliminating the 7.1 cm slope drop that melted Odysseus's boots into the path!
 *   • `valley-cottage-garden` (`(-14.3, 68.35)`) sits cleanly level on the sunny cottage lawn.
 */
function applyValleyBenchPadsY(wx: number, wz: number, currentY: number): number {
  let y = currentY;
  // 1. Meadow Brook Bench by the stone bridge (`(4.35, 72.4)`, front feet at `(4.74, 72.33)`)
  const dMeadow = Math.hypot(wx - 4.35, wz - 72.4);
  if (dMeadow < 2.35) {
    if (cachedMeadowBrookBenchPadY === null) {
      const fx = 4.78;
      const fz = 72.32;
      const base = applyBridgeSiteTerrainY(fx, fz, getRawOuterCountrysideY(fx, fz));
      cachedMeadowBrookBenchPadY = base + 0.022;
    }
    const w = 1 - smoothstepV01((dMeadow - 1.15) / 1.2);
    y = lerpV(y, cachedMeadowBrookBenchPadY, w);
  }
  // 2. Brook Cottage Garden Bench (`(-14.3, 68.35)`)
  const dGarden = Math.hypot(wx - -14.3, wz - 68.35);
  if (dGarden < 2.35) {
    if (cachedCottageGardenBenchPadY === null) {
      cachedCottageGardenBenchPadY = getRawOuterCountrysideY(-14.3, 68.35);
    }
    const w = 1 - smoothstepV01((dGarden - 1.15) / 1.2);
    y = lerpV(y, cachedCottageGardenBenchPadY, w);
  }
  return y;
}

/**
 * Carves a crisp sunken Cotswold stream channel (`-0.58 m` center trough fading to `0` at `2.65 m`)
 * so `CotswoldMeadowBrook` flows genuinely down INSIDE grassy banks while preserving `SOLVED_BRIDGE`,
 * meadow benches, and Brook Cottage pad elevations untouched!
 */
function applyBrookChannelCarveY(wx: number, wz: number, currentY: number): number {
  if (wz < 56.0 || wz > 92.0) return currentY;
  const brookDist = Math.abs(wz - getOuterMeadowBrookZ(wx));
  if (brookDist >= 2.65) return currentY;
  const bankT = 1 - smoothstepV01((brookDist - 1.15) / 1.5);
  return currentY - 0.58 * bankT;
}

/**
 * Canonical graded rolling English Cotswold countryside elevation (meters) outside the walled
 * abbey perimeter — shared identically by the rendered countryside terrain mesh, `SouthGravelLane`,
 * `CottageFootpath`, foliage heights, props, Odysseus's feet, and camera floor guard!
 */
export function getOuterCountrysideY(x: number, z: number): number {
  let y = getRawOuterCountrysideY(x, z);
  if (z > COURTYARD_SOUTH_WALL_Z + 1.6) {
    y = applyBrookChannelCarveY(x, z, y);
    y = applyCottageSiteTerrainY(x, z, y);
    y = applyPastureGatePadY(ABBEY_VALLEY_PASTURE_GATES[0], x, z, y);
    y = applyPastureGatePadY(ABBEY_VALLEY_PASTURE_GATES[1], x, z, y);
    y = applyBridgeSiteTerrainY(x, z, y);
    y = applyValleyBenchPadsY(x, z, y);
    y = applyAbbeyfordVillageTerrainY(x, z, y);
  }
  return y;
}

/**
 * Returns `true` if `(x, z)` lies inside Brook Cottage's interior flagstones, stone skirt,
 * or front porch sill apron — used to guarantee ZERO grass tufts, shrubs, or weeds ever grow indoors!
 */
export function isInsideBrookCottageFootprint(x: number, z: number, marginM = 0.55): boolean {
  const { lx, lz } = worldToAbbeyCottageLocal(x, z);
  const inMain =
    Math.abs(lx) <= ABBEY_VALLEY_COTTAGE.exteriorHalfX + marginM &&
    Math.abs(lz) <= 3.12 + marginM;
  const inPorch =
    Math.abs(lx) <= 1.65 + marginM && lz >= 2.8 && lz <= ABBEY_VALLEY_COTTAGE.defaultDoorway.outerSillZ + marginM;
  return inMain || inPorch;
}

/**
 * Natural undulating Cotswold meadow-garden contour for the Strawberry Patch west of South Gravel Lane
 * (centered around `(-3.8, 99.6)`, soft rounded kidney silhouette — ZERO stark rectangular edges!).
 */
export function isInsideStrawberryPatch(x: number, z: number, marginM = 0): boolean {
  const cx = -3.85;
  const cz = 99.75;
  const dx = x - cx;
  const dz = z - cz;
  if (Math.abs(dx) > 8.5 + marginM || Math.abs(dz) > 10.5 + marginM) return false;
  const ang = Math.atan2(dz, dx);
  // Soft multi-lobe organic contour radius (irregular rounded garden meadow clearing!)
  const rx = 5.45 + Math.sin(ang * 2.0 + 0.6) * 0.68 + Math.cos(ang * 3.0 - 0.9) * 0.42 + marginM;
  const rz = 7.75 + Math.cos(ang * 2.0 - 0.4) * 0.85 + Math.sin(ang * 3.0 + 1.1) * 0.52 + marginM;
  const nx = dx / Math.max(0.5, rx);
  const nz = dz / Math.max(0.5, rz);
  return nx * nx + nz * nz <= 1.0;
}

/**
 * Shared footpath opening, dry-stone wall split, and verified landmark prop coordinates
 * aligned cleanly with `integration/CottageSite.json` & `AbbeyValleyProps.meta.json`.
 */
export const ABBEY_VALLEY_FORK = {
  westLaneWallGapMinZ: 43.6,
  westLaneWallGapMaxZ: 51.0,
  /** SW cross-pasture dry-stone wall stops well east of the footpath crossing at `(-17.4, 52.0)`. */
  pastureWallSplitEastEnd: [-13.2, 51.66] as const,
  /** SW cross-pasture dry-stone wall resumes west of the footpath crossing at `(-17.4, 52.0)`. */
  pastureWallSplitWestStart: [-21.4, 53.35] as const,
  pastureGateCenter: [-16.2, 55.8] as const,
  pastureGateYawRad: 0.34,
  /** Carved oak 3-blade fingerpost tucked cleanly onto the grassy fork corner well clear of the gravel lane & gate posts! */
  fingerpostPos: [-2.35, 44.65] as const,
  /** Horizontal deflection radius clearing all 3 protruding oak sign blades (`1.012 m` reach + cloak/hat clearance). */
  fingerpostColliderRadiusM: 1.42,
  /** Shingled Cotswold stone well on the sunny SE cottage garden lawn (clear of wall, footpath & brook!). */
  cottageWellPos: [-15.55, 64.55] as const,
  cottageWellRadiusM: 1.42,
} as const;

/**
 * Exact oval geometry of the braided wool rug inside `CotswoldBrookCottage.glb` (cottage local meters),
 * used to silence stone footstep clicks/echo and play warm muffled wool rug steps!
 */
export const BROOK_COTTAGE_RUG = {
  centerLocalX: -0.09,
  centerLocalZ: -0.22,
  radiusX: 1.92,
  radiusZ: 1.49,
} as const;

/** Returns `true` when world `(x, z)` lies on top of Brook Cottage's braided oval wool rug. */
export function isInsideBrookCottageRug(x: number, z: number): boolean {
  const cl = worldToAbbeyCottageLocal(x, z);
  const nx = (cl.lx - BROOK_COTTAGE_RUG.centerLocalX) / BROOK_COTTAGE_RUG.radiusX;
  const nz = (cl.lz - BROOK_COTTAGE_RUG.centerLocalZ) / BROOK_COTTAGE_RUG.radiusZ;
  return nx * nx + nz * nz <= 1.0;
}

/**
 * Exact 17-waypoint Cotswold gravel footpath from `SouthGravelLane` (`Z = 47`) through `fork-gate`,
 * across the opened pasture wall, through `cottage-gate`, gracefully around the sunny east gable end
 * of Brook Cottage, and directly onto the front oak door sill (`(-19.303, -1.500, 65.384)`).
 * Sourced directly from `integration/CottageSite.json` (smooth porch approach bend, max grade `<= 13.5°`).
 */
export const COTTAGE_FOOTPATH_WAYPOINTS: readonly (readonly [number, number])[] = [
  [1.76, 47.0],
  [-1.86, 47.72],
  [-5.67, 48.08],
  [-10.84, 48.36],
  [-14.72, 49.36],
  [-17.4, 51.99],
  [-16.78, 54.23],
  [-16.2, 55.8],
  [-14.89, 57.16],
  [-13.16, 59.14],
  [-11.95, 61.27],
  [-12.12, 63.7],
  [-13.55, 65.43],
  [-15.9, 66.85],
  [-17.75, 67.65],
  [-18.68, 67.15],
  [-19.3, 65.38],
] as const;

/** Walkable South Lane extent (`Z = 156.0 m` straight through Abbeyford Lychgate onto the Village Green). */
export const ABBEY_VALLEY_MAX_Z = 156.0;
/** Minimum horizontal clearance from `CotswoldMeadowBrook` centerline when NOT on the stone bridge or stepping-stone fords. */
export const ABBEY_VALLEY_BROOK_SAFE_HALF_Z = 2.35;

export interface BrookSteppingStoneSpec {
  readonly x: number;
  readonly z: number;
  readonly yawRad: number;
  readonly scaleXZ: number;
}

export interface AbbeyValleySteppingFordSpec {
  readonly id: 'west-cottage-ford' | 'east-orchard-ford';
  readonly centerX: number;
  readonly centerZ: number;
  readonly halfWidthX: number;
  readonly halfSpanZ: number;
  readonly stones: readonly BrookSteppingStoneSpec[];
}

/**
 * Single-source-of-truth walkable flat Cotswold limestone stepping-stone fords across `CotswoldMeadowBrook`:
 *   • `west-cottage-ford` (`x = -8.8`): links Brook Cottage Meadow directly south to the West Strawberry Meadow
 *   • `east-orchard-ford` (`x = 17.6`): links Sunflower Meadow directly north to the East Pasture & East Apple Orchard!
 * Shared 1-to-1 between 3D `BrookHeroSteppingStones` instancing, `sampleAbbeyValleySurface`, and `clampToAbbeyValleyWalkable`.
 */
export const ABBEY_VALLEY_STEPPING_FORDS: readonly AbbeyValleySteppingFordSpec[] = (
  [
    { id: 'west-cottage-ford' as const, centerX: -8.8 },
    { id: 'east-orchard-ford' as const, centerX: 17.6 },
  ] as const
).map((cfg, fIdx) => {
  const centerZ = getOuterMeadowBrookZ(cfg.centerX);
  const stones: BrookSteppingStoneSpec[] = [];
  // 7 broad flat limestone stepping slabs spanning bank-to-bank (`dz ∈ [-2.28 .. +2.28]`, ~0.76 m stride!)
  for (let k = -3; k <= 3; k++) {
    const jitter = Math.sin(k * 2.13 + fIdx * 4.7) * 0.14;
    const sx = Number((cfg.centerX + jitter).toFixed(3));
    const sz = Number((centerZ + k * 0.76).toFixed(3));
    const yawRad = Number((((k * 1.17 + fIdx * 2.4) % (Math.PI * 2)) + Math.PI * 2).toFixed(3));
    const scaleXZ = Number((1.16 + Math.cos(k * 1.7 + fIdx) * 0.08).toFixed(3));
    stones.push({ x: sx, z: sz, yawRad, scaleXZ });
  }
  return {
    id: cfg.id,
    centerX: cfg.centerX,
    centerZ: Number(centerZ.toFixed(3)),
    halfWidthX: 0.94,
    halfSpanZ: 2.75,
    stones,
  };
});

/**
 * Samples dry-footed flat stepping-stone elevation when `(x, z)` lies on either Cotswold Brook stepping ford.
 */
export function sampleAbbeyBrookSteppingFord(
  x: number,
  z: number
): { readonly onFord: boolean; readonly y: number; readonly fordId: AbbeyValleySteppingFordSpec['id'] | null } {
  for (let i = 0; i < ABBEY_VALLEY_STEPPING_FORDS.length; i++) {
    const f = ABBEY_VALLEY_STEPPING_FORDS[i];
    const absDx = Math.abs(x - f.centerX);
    const absDz = Math.abs(z - f.centerZ);
    if (absDx <= f.halfWidthX && absDz <= f.halfSpanZ) {
      const waterY = sampleCotswoldBrookWaterY(x);
      const stoneTopY = waterY + 0.11;
      const bankY = getOuterCountrysideY(x, z);
      // Smoothly blend stone surface into grassy bank edge across `|dz| ∈ [2.05 .. 2.75]` (zero vertical pop!)
      const edgeT = smoothstepV01((absDz - 2.05) / Math.max(0.1, f.halfSpanZ - 2.05));
      const y = lerpV(stoneTopY, Math.max(bankY, stoneTopY - 0.02), edgeT);
      return { onFord: true, y, fordId: f.id };
    }
  }
  return { onFord: false, y: 0, fordId: null };
}

export interface AbbeyValleyBenchSpec {
  readonly id:
    | 'valley-brook-east'
    | 'valley-cottage-garden'
    | 'village-green-west'
    | 'village-green-north';
  readonly label: string;
  readonly x: number;
  readonly z: number;
  readonly facingYawRad: number;
  /** Physical oak seat half-length (`2.16 m / 2 = 1.08 m`). */
  readonly halfLengthM: number;
  /** Physical oak seat half-depth (`0.24 m` backless / `0.31 m` backed village bench). */
  readonly halfDepthM: number;
  /** True for backed Abbeyford Village benches & wall-backed Meadow Brook Bench (only approach from open front!). */
  readonly frontOnly?: boolean;
}

/**
 * Four scenic valley & Abbeyford Village resting benches (exact `0.480 m` seat height contract!):
 *   • `valley-brook-east`: nestled cleanly parallel to the west dry-stone lane wall facing the stone bridge
 *   • `valley-cottage-garden`: nestled cleanly on the sunny brookside lawn off the gravel path, open both sides
 *   • `village-green-west`: canonical Abbeyford Green bench overlooking the Market Cross & The Sun & Owl Inn
 *   • `village-green-north`: paired Abbeyford Green bench facing SW across the Market Cross & Inn porch
 */
export const ABBEY_VALLEY_BENCHES: readonly AbbeyValleyBenchSpec[] = [
  {
    id: 'valley-brook-east',
    label: 'Meadow Brook Bench',
    x: 4.35,
    z: 72.4,
    facingYawRad: -Math.PI * 0.44,
    halfLengthM: 1.08,
    halfDepthM: 0.24,
    frontOnly: true,
  },
  {
    id: 'valley-cottage-garden',
    label: 'Brook Cottage Garden Bench',
    x: -14.3,
    z: 68.35,
    facingYawRad: Math.PI * 0.92,
    halfLengthM: 1.08,
    halfDepthM: 0.24,
    frontOnly: false,
  },
  {
    id: ABBEYFORD_VILLAGE_PROPS.benches[0].id,
    label: ABBEYFORD_VILLAGE_PROPS.benches[0].label,
    x: ABBEYFORD_VILLAGE_PROPS.benches[0].x,
    z: ABBEYFORD_VILLAGE_PROPS.benches[0].z,
    facingYawRad: ABBEYFORD_VILLAGE_PROPS.benches[0].facingYawRad,
    halfLengthM: ABBEYFORD_VILLAGE_PROPS.benches[0].halfLengthM,
    halfDepthM: ABBEYFORD_VILLAGE_PROPS.benches[0].halfDepthM,
    frontOnly: true,
  },
  {
    id: ABBEYFORD_VILLAGE_PROPS.benches[1].id,
    label: ABBEYFORD_VILLAGE_PROPS.benches[1].label,
    x: ABBEYFORD_VILLAGE_PROPS.benches[1].x,
    z: ABBEYFORD_VILLAGE_PROPS.benches[1].z,
    facingYawRad: ABBEYFORD_VILLAGE_PROPS.benches[1].facingYawRad,
    halfLengthM: ABBEYFORD_VILLAGE_PROPS.benches[1].halfLengthM,
    halfDepthM: ABBEYFORD_VILLAGE_PROPS.benches[1].halfDepthM,
    frontOnly: true,
  },
] as const;

/**
 * Finds the nearest walkable Abbey Valley / Abbeyford Village bench within `maxDistM` of `(x, z)`
 * for automatic `SitDown` / `SitIdle`. Backed benches & wall-backed benches strictly require open front approach!
 */
export function findNearestValleyBench(
  x: number,
  z: number,
  maxDistM = 2.45
): { readonly bench: AbbeyValleyBenchSpec; readonly distanceM: number } | null {
  let best: AbbeyValleyBenchSpec | null = null;
  let bestDist = maxDistM;
  for (let i = 0; i < ABBEY_VALLEY_BENCHES.length; i++) {
    const b = ABBEY_VALLEY_BENCHES[i];
    const fx = -Math.sin(b.facingYawRad);
    const fz = -Math.cos(b.facingYawRad);
    const rx = Math.cos(b.facingYawRad);
    const rz = -Math.sin(b.facingYawRad);
    const dx = x - b.x;
    const dz = z - b.z;
    const localU = dx * rx + dz * rz;
    const localV = dx * fx + dz * fz;
    if (b.frontOnly && localV < -0.05) continue;
    if (Math.abs(localU) > b.halfLengthM + 1.15) continue;
    const dist = Math.hypot(dx, dz);
    if (dist <= bestDist) {
      bestDist = dist;
      best = b;
    }
  }
  return best ? { bench: best, distanceM: bestDist } : null;
}

/**
 * Computes exact seated world pose for Odysseus on a valley or village bench (`0.480 m` seat height),
 * using the open front side for backed / wall-backed benches so he NEVER clips a backrest or stone wall!
 */
export function computeValleyBenchSitPose(
  bench: AbbeyValleyBenchSpec,
  actorX: number,
  actorZ: number
): { readonly sitX: number; readonly sitY: number; readonly sitZ: number; readonly facingYawRad: number } {
  const fx = -Math.sin(bench.facingYawRad);
  const fz = -Math.cos(bench.facingYawRad);
  const localV = (actorX - bench.x) * fx + (actorZ - bench.z) * fz;
  const sideSign = bench.frontOnly ? 1 : localV >= 0 ? 1 : -1;
  const facingYawRad = sideSign > 0 ? bench.facingYawRad : bench.facingYawRad + Math.PI;
  // Root stands 0.400 m in front of bench center (matching CourtyardBenchSpec) so SitDown's -0.38 m hip drop lands squarely on the timber plank!
  const sitX = bench.x + sideSign * fx * 0.4;
  const sitZ = bench.z + sideSign * fz * 0.4;
  const sitY = getOuterCountrysideY(bench.x, bench.z);
  return { sitX, sitY, sitZ, facingYawRad };
}

// ── 3. Dynamic Phase 2 Runtime Configuration & Distance Helpers ──────────────────────────────

export interface AbbeyValleyWalkOptions {
  /** True once `CotswoldBrookCottage.glb` is mounted so interior floor & doorway become walkable. */
  readonly cottageInteriorReady?: boolean;
  /** `[0..1]` opening progress of `CottageDoorLeaf` (`>= 0.92` allows walking cleanly inside/outside). */
  readonly cottageDoorOpen01?: number;
  /** True while `CottageDoorLeaf` is actively swinging so Odysseus is kept safely outside the outward door sweep arc! */
  readonly cottageDoorMoving?: boolean;
  /** Optional custom interior bounds parsed from `CotswoldBrookCottage.meta.json`. */
  readonly cottageInteriorBounds?: ValleyBoxCollider2D | null;
  /** Optional interior furniture obstacles parsed from `CotswoldBrookCottage.meta.json`. */
  readonly cottageFurnitureObstacles?: readonly ValleyBoxCollider2D[] | null;
  /** Optional exact doorway full-open corridor X bounds `[minX, maxX]` from `CotswoldBrookCottage.meta.json`. */
  readonly cottageDoorPassRangeX?: readonly [number, number] | null;
  /** Optional exact sampled bridge deck curve from `WalkableCotswoldBridge.meta.json`. */
  readonly bridgeDeckSamples?: readonly BridgeDeckSample[] | null;
  /** Optional exact piecewise bridge inner parapet half-width table from `WalkableCotswoldBridge.meta.json`. */
  readonly bridgeInnerHalfWidthSamples?: readonly BridgeHalfWidthSample[] | null;
  /** True once `AbbeyValleyProps.glb` well/benches/gates are mounted so Odysseus deflects around them. */
  readonly valleyPropsMounted?: boolean;
  /** Current swing angles (rad) of `[fork-gate, cottage-gate]` 5-bar oak `PastureGateLeaf` panels. */
  readonly pastureGateAnglesRad?: readonly number[];
  /** Phase 3: true once `AbbeyfordVillageInn.glb` ("The Sun & Owl") is mounted. */
  readonly villageInnReady?: boolean;
  /** Phase 3: `[0..1]` inward opening progress of `VillageInnDoorLeaf` (`>= 0.90` allows walking inside/outside). */
  readonly villageInnDoorOpen01?: number;
  /** Phase 3: true while `VillageInnDoorLeaf` is swinging inward so Odysseus stays clear of its sweep arc. */
  readonly villageInnDoorMoving?: boolean;
  /** Phase 3: true once `CotswoldVillageCluster.glb` cottages/barn/lychgate/walls are mounted. */
  readonly villageClusterMounted?: boolean;
  /** Phase 3: true once `AbbeyfordVillageProps.glb` market cross/fingerpost/benches/cart/trough are mounted. */
  readonly villagePropsMounted?: boolean;
  /** Optional bench ID temporarily ignored right as Odysseus stands up & steps clear of a valley/village bench. */
  readonly ignoreBenchId?: string | null;
}

export type AbbeyValleySurfaceKind =
  | 'flagstone'
  | 'gravel'
  | 'grass'
  | 'bridge'
  | 'cottage-floor'
  | 'cottage-rug'
  | 'inn-floor'
  | 'inn-rug';

export interface AbbeyValleySurfaceSample {
  readonly y: number;
  readonly surface: AbbeyValleySurfaceKind;
  readonly onBridge: boolean;
  readonly insideCottage: boolean;
  readonly insideInn: boolean;
}

/** Shortest 2D distance & closest point from `(x, z)` onto a polyline. */
export function closestPointOnPolyline2D(
  x: number,
  z: number,
  pts: readonly (readonly [number, number])[]
): { x: number; z: number; dist: number; segIndex: number } {
  let bestX = pts[0][0];
  let bestZ = pts[0][1];
  let bestDistSq = Infinity;
  let bestSeg = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i];
    const [bx, bz] = pts[i + 1];
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    const t = lenSq > 1e-8 ? clampV(((x - ax) * abx + (z - az) * abz) / lenSq, 0, 1) : 0;
    const px = ax + abx * t;
    const pz = az + abz * t;
    const dSq = (x - px) * (x - px) + (z - pz) * (z - pz);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = px;
      bestZ = pz;
      bestSeg = i;
    }
  }
  return { x: bestX, z: bestZ, dist: Math.sqrt(bestDistSq), segIndex: bestSeg };
}

/** Returns true if `(x, z)` lies within `marginM` of the cottage branch footpath (for clearing walls/shrubs). */
export function isNearCottageFootpath(x: number, z: number, marginM = 2.65): boolean {
  return closestPointOnPolyline2D(x, z, COTTAGE_FOOTPATH_WAYPOINTS).dist <= marginM;
}

/**
 * Shared boundary safety validator guaranteeing ZERO outer shrubs, hydrangeas, or flowers
 * spawn inside Brook Cottage, on `CottageFootpath`, on `SouthGravelLane`, in `CotswoldMeadowBrook`,
 * on `AbbeyfordVillagePlaza`, or inside any Abbeyford Village building/prop/bench footprint —
 * consumed 1-to-1 by BOTH 3D instancing AND outdoor flora collision deflection!
 */
export function isSafeOuterFloraSpot(wx: number, wz: number, marginM = 0.45): boolean {
  if (isInsideBrookCottageFootprint(wx, wz, marginM + 0.35)) return false;
  if (isNearCottageFootpath(wx, wz, 1.38 + marginM * 0.45)) return false;
  if (Math.abs(wz - getOuterMeadowBrookZ(wx)) < 2.65 + marginM * 0.4) return false;
  if (wz >= 40.0 && wz < 144.2 && Math.abs(wx - getSouthLaneCenterX(wz)) < 2.85 + marginM * 0.45) {
    return false;
  }
  if (
    Math.hypot(wx - ABBEY_VALLEY_FORK.cottageWellPos[0], wz - ABBEY_VALLEY_FORK.cottageWellPos[1]) <
    1.35 + marginM
  ) {
    return false;
  }
  if (Math.hypot(wx - -14.3, wz - 68.35) < 1.35 + marginM) return false; // Brook Cottage Garden Bench
  if (Math.hypot(wx - 4.35, wz - 72.4) < 1.35 + marginM) return false; // Meadow Brook Bench
  if (wz >= 123.5) {
    if (isOnAbbeyfordVillageGravelPlaza(wx, wz, marginM)) return false;
    if (isInsideAbbeyfordVillageOccupiedFootprint(wx, wz, marginM + 0.15)) return false;
    for (let i = 0; i < ABBEYFORD_VILLAGE_PROPS.benches.length; i++) {
      const b = ABBEYFORD_VILLAGE_PROPS.benches[i];
      if (Math.hypot(wx - b.x, wz - b.z) < 1.45 + marginM) return false;
    }
  }
  return true;
}

/** Shared validator for riparian woodland ferns lining Cotswold Meadow Brook banks. */
export function isSafeOuterRiparianFernSpot(wx: number, wz: number): boolean {
  if (isInsideBrookCottageFootprint(wx, wz, 0.85) || isNearCottageFootpath(wx, wz, 1.55)) return false;
  if (
    wz >= 123.5 &&
    (isOnAbbeyfordVillageGravelPlaza(wx, wz, 0.45) ||
      isInsideAbbeyfordVillageOccupiedFootprint(wx, wz, 0.55))
  ) {
    return false;
  }
  return true;
}

/**
 * Unified Phase 2 + Phase 3 walkable ground elevation & surface classifier shared identically by:
 *   • Odysseus's feet (`wizardY`)
 *   • Third-person camera floor clearance guard
 *   • Footstep acoustics & Valley/Village HUD region labels
 *   • Procedural road/footpath/plaza geometry generation
 */
export function sampleAbbeyValleySurface(
  x: number,
  z: number,
  opts?: AbbeyValleyWalkOptions
): AbbeyValleySurfaceSample {
  // 1. Inside courtyard flagstones (`z <= 39.20` AND inside walled abbey perimeter `|x| <= 23.2`) -> strictly flat `0.000`
  if (z <= COURTYARD_SOUTH_WALL_Z + 0.2 && Math.abs(x) <= COURTYARD_WALL_HALF_X + 0.8) {
    return { y: 0, surface: 'flagstone', onBridge: false, insideCottage: false, insideInn: false };
  }

  // 2. Walkable Brook Cottage Interior (when hero cottage GLB is loaded)
  if (opts?.cottageInteriorReady) {
    const cl = worldToAbbeyCottageLocal(x, z);
    const inInner =
      Math.abs(cl.lx) <= ABBEY_VALLEY_COTTAGE.defaultInteriorBounds.maxX + 0.35 &&
      Math.abs(cl.lz) <= ABBEY_VALLEY_COTTAGE.defaultInteriorBounds.maxZ + 0.45;
    const inDoorThreshold =
      Math.abs(cl.lx) <= ABBEY_VALLEY_COTTAGE.defaultDoorway.maxX + 0.2 &&
      cl.lz >= ABBEY_VALLEY_COTTAGE.defaultInteriorBounds.maxZ + 0.35 &&
      cl.lz <= ABBEY_VALLEY_COTTAGE.defaultDoorway.outerSillZ + 0.75;
    if (inInner) {
      return {
        y: ABBEY_VALLEY_COTTAGE.baseY,
        surface: isInsideBrookCottageRug(x, z) ? 'cottage-rug' : 'cottage-floor',
        onBridge: false,
        insideCottage: true,
        insideInn: false,
      };
    }
    if (inDoorThreshold) {
      const groundY = getOuterCountrysideY(x, z) + 0.03;
      const t = smoothstepV01(
        (cl.lz - ABBEY_VALLEY_COTTAGE.defaultDoorway.outerSillZ) / 0.75
      );
      return {
        y: lerpV(ABBEY_VALLEY_COTTAGE.baseY, groundY, t),
        surface: t < 0.45 ? 'cottage-floor' : 'gravel',
        onBridge: false,
        insideCottage: false,
        insideInn: false,
      };
    }
  }

  // 2B. Walkable "The Sun & Owl" Village Inn Interior & Front Porch (`AbbeyfordVillageInn.glb`)
  if (opts?.villageInnReady && z >= 134.0 && z <= 158.0 && x >= -12.0 && x <= 7.0) {
    const il = worldToVillageInnLocal(x, z);
    const ib = ABBEYFORD_VILLAGE_INN.interiorBounds;
    const inInnRoom =
      il.lx >= ib.minX - 0.35 &&
      il.lx <= ib.maxX + 0.35 &&
      il.lz >= ib.minZ - 0.35 &&
      il.lz <= ib.maxZ + 0.48;
    const onInnPorch =
      Math.abs(il.lx) <= ABBEYFORD_VILLAGE_INN.porchHalfX + 0.25 &&
      il.lz >= ib.maxZ + 0.48 &&
      il.lz <= ABBEYFORD_VILLAGE_INN.porchOuterZ + 0.65;
    if (inInnRoom) {
      return {
        y: ABBEYFORD_VILLAGE_INN.baseY,
        surface: isInsideVillageInnRug(x, z) ? 'inn-rug' : 'inn-floor',
        onBridge: false,
        insideCottage: false,
        insideInn: true,
      };
    }
    if (onInnPorch) {
      const groundY = getOuterCountrysideY(x, z) + 0.028;
      const t = smoothstepV01((il.lz - ABBEYFORD_VILLAGE_INN.porchOuterZ) / 0.65);
      return {
        y: lerpV(ABBEYFORD_VILLAGE_INN.baseY, groundY, t),
        surface: t < 0.55 ? 'inn-floor' : 'gravel',
        onBridge: false,
        insideCottage: false,
        insideInn: false,
      };
    }
  }

  // 3. Walkable Cotswold Stone Brook Bridge (`|lx| <= 5.50`, smooth 6.0m approach ramps)
  const bl = worldToAbbeyBridgeLocal(x, z);
  const absLx = Math.abs(bl.lx);
  const bridgeOuterX = ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM;
  const bridgeHalfW = getAbbeyBridgeInnerHalfWidthZ(bl.lx, opts?.bridgeInnerHalfWidthSamples) + 0.55;
  if (absLx <= bridgeOuterX && Math.abs(bl.lz) <= bridgeHalfW) {
    const deckWorldY =
      ABBEY_VALLEY_BRIDGE.baseY +
      sampleAbbeyBridgeDeckLocalY(bl.lx, opts?.bridgeDeckSamples);
    if (absLx <= ABBEY_VALLEY_BRIDGE.halfSpanX) {
      return {
        y: deckWorldY,
        surface: 'bridge',
        onBridge: true,
        insideCottage: false,
        insideInn: false,
      };
    }
    // Smooth 6.0 m approach join from natural gravel road cleanly onto bridge threshold (`0 mm` lip!)
    const rampT =
      1 -
      smoothstepV01(
        (absLx - ABBEY_VALLEY_BRIDGE.halfSpanX) / ABBEY_VALLEY_BRIDGE.approachBlendM
      );
    const roadBaseY = getOuterCountrysideY(x, z) + 0.048;
    return {
      y: lerpV(roadBaseY, deckWorldY, rampT),
      surface: 'gravel',
      onBridge: false,
      insideCottage: false,
      insideInn: false,
    };
  }

  // 3B. Walkable Flat Cotswold Limestone Stepping-Stone Fords (`west-cottage-ford` & `east-orchard-ford`)
  const fordSample = sampleAbbeyBrookSteppingFord(x, z);
  if (fordSample.onFord) {
    return {
      y: fordSample.y,
      surface: 'flagstone',
      onBridge: false,
      insideCottage: false,
      insideInn: false,
    };
  }

  // 4. South Gate Threshold Flagstone -> Gravel Lane / Village Green Plaza / Meadow Grass
  const rawGroundY = getOuterCountrysideY(x, z);
  const laneDist = Math.abs(x - getSouthLaneCenterX(z));
  const onLane = z > COURTYARD_SOUTH_WALL_Z + 0.2 && z <= ABBEY_VALLEY_MAX_Z + 3.0 && laneDist <= 2.95;
  const onVillagePlaza = !onLane && isOnAbbeyfordVillageGravelPlaza(x, z, 0.25);
  const onFootpath = !onLane && !onVillagePlaza && isNearCottageFootpath(x, z, 1.95);
  const roadCrown = onLane
    ? lerpV(0.056, 0.018, clampV(laneDist / 2.65, 0, 1))
    : onVillagePlaza
      ? 0.032
      : onFootpath
        ? 0.036
        : 0.0;

  let y = rawGroundY + roadCrown;

  // Step-up elevation over Cotswold limestone kerbstones (Village Green plaza borders + South Gravel Lane kerbs)
  // so Odysseus's boots rest cleanly on top of the stone crown instead of sinking/melting into stone!
  let kerbLift = sampleAbbeyfordPlazaKerbLiftY(x, z);
  if (z >= 40.2 && z <= 143.65 && !(z >= 126.1 && z <= 129.2)) {
    const absBlx = Math.abs(worldToAbbeyBridgeLocal(x, z).lx);
    if (absBlx > ABBEY_VALLEY_BRIDGE.halfSpanX + 0.35) {
      const baseHalfW = z >= 122.0 ? 2.25 : 2.7 - Math.min(1, (z - 39.1) / 74.0) * 0.48;
      const kerbOffset = baseHalfW + 0.09;
      const sideSign = x >= getSouthLaneCenterX(z) ? 1 : -1;
      const inWestBreak =
        sideSign === -1 &&
        ((z >= 44.1 && z <= 51.4) || (z >= 70.6 && z <= 74.2) || (z >= 97.0 && z <= 103.0));
      const inEastBreak =
        sideSign === 1 && ((z >= 44.8 && z <= 49.8) || (z >= 97.0 && z <= 103.0));
      if (!inWestBreak && !inEastBreak) {
        const distToLaneKerb = Math.abs(laneDist - kerbOffset);
        if (distToLaneKerb < 0.24) {
          const kt = Math.max(0, Math.min(1, (0.24 - distToLaneKerb) / 0.12));
          const laneKerbLift = kt * kt * (3 - 2 * kt) * 0.048;
          if (laneKerbLift > kerbLift) kerbLift = laneKerbLift;
        }
      }
    }
  }
  if (kerbLift > 0) {
    y = Math.max(y, rawGroundY + kerbLift);
  }

  if (z > COURTYARD_SOUTH_WALL_Z && z < COURTYARD_SOUTH_WALL_Z + 2.2 && Math.abs(x) <= 3.4) {
    const thresholdBlend = smoothstepV01((z - (COURTYARD_SOUTH_WALL_Z + 0.2)) / 2.0);
    y = lerpV(0.005, y, thresholdBlend);
  }

  return {
    y,
    surface: kerbLift >= 0.02 ? 'flagstone' : onLane || onVillagePlaza || onFootpath ? 'gravel' : 'grass',
    onBridge: false,
    insideCottage: false,
    insideInn: false,
  };
}

// ── 4. Two-Way South Gate & Continuous Abbey Valley Walkable Clamping ────────────────────────

function deflectBoxOutside2D(
  x: number,
  z: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): { x: number; z: number } {
  if (x <= minX || x >= maxX || z <= minZ || z >= maxZ) return { x, z };
  const dl = x - minX;
  const dr = maxX - x;
  const dn = z - minZ;
  const ds = maxZ - z;
  const m = Math.min(dl, dr, dn, ds);
  if (m === dl) return { x: minX, z };
  if (m === dr) return { x: maxX, z };
  if (m === dn) return { x, z: minZ };
  return { x, z: maxZ };
}

function deflectCircleOutside2D(
  x: number,
  z: number,
  cx: number,
  cz: number,
  r: number
): { x: number; z: number } {
  const dx = x - cx;
  const dz = z - cz;
  const d = Math.hypot(dx, dz);
  if (d >= r) return { x, z };
  if (d < 1e-5) return { x: cx + r, z: cz };
  const s = r / d;
  return { x: cx + dx * s, z: cz + dz * s };
}

function deflectOrientedBoxOutside2D(
  x: number,
  z: number,
  cx: number,
  cz: number,
  facingYawRad: number,
  halfRightM: number,
  halfFrontM: number
): { x: number; z: number } {
  const fx = -Math.sin(facingYawRad);
  const fz = -Math.cos(facingYawRad);
  const rx = Math.cos(facingYawRad);
  const rz = -Math.sin(facingYawRad);
  const dx = x - cx;
  const dz = z - cz;
  const u = dx * rx + dz * rz;
  const v = dx * fx + dz * fz;
  const d = deflectBoxOutside2D(u, v, -halfRightM, halfRightM, -halfFrontM, halfFrontM);
  if (d.x === u && d.z === v) return { x, z };
  return {
    x: cx + d.x * rx + d.z * fx,
    z: cz + d.x * rz + d.z * fz,
  };
}

/**
 * Deflects `(x, z)` smoothly outside a rotated 2D line-segment slab starting at `(x0, z0)`
 * along unit direction `(ux, uz)` with physical length `lengthM`, transverse half-thickness
 * `halfThickM`, and end-cap padding `endPadM` (used for wrought-iron gates, swinging 5-bar oak
 * pasture gates, and angled dry-stone walls).
 */
function deflectRotatedSegmentOutside2D(
  x: number,
  z: number,
  x0: number,
  z0: number,
  ux: number,
  uz: number,
  lengthM: number,
  halfThickM: number,
  endPadM = 0.28
): { x: number; z: number } {
  const rx = -uz;
  const rz = ux;
  const dx = x - x0;
  const dz = z - z0;
  const u = dx * ux + dz * uz;
  const v = dx * rx + dz * rz;
  const d = deflectBoxOutside2D(u, v, -endPadM, lengthM + endPadM, -halfThickM, halfThickM);
  if (d.x === u && d.z === v) return { x, z };
  return {
    x: x0 + d.x * ux + d.z * rx,
    z: z0 + d.x * uz + d.z * rz,
  };
}

const SOUTH_GATE_OPEN_COS = Math.cos((75 * Math.PI) / 180);
const SOUTH_GATE_OPEN_SIN = Math.sin((75 * Math.PI) / 180);
const PASTURE_WALL_COLLIDER_SEGMENTS: ReadonlyArray<
  readonly [number, number, number, number]
> = [
  // SW cross-pasture dry-stone wall east of cottage footpath crossing
  [-3.7, 50.0, ABBEY_VALLEY_FORK.pastureWallSplitEastEnd[0], ABBEY_VALLEY_FORK.pastureWallSplitEastEnd[1]],
  // SW cross-pasture dry-stone wall west of cottage footpath crossing (frames NW corner of Brook Cottage meadow!)
  [ABBEY_VALLEY_FORK.pastureWallSplitWestStart[0], ABBEY_VALLEY_FORK.pastureWallSplitWestStart[1], -36.0, 57.0],
  // SE cross-pasture dry-stone wall west of East Orchard gateway (`X ∈ [9.8 .. 20.4]`)
  [9.8, 54.0, 20.4, 55.9],
  // SE cross-pasture dry-stone wall east of East Orchard gateway (`X ∈ [24.8 .. 66.0]`, leaves 4.4 m meadow gateway!)
  [24.8, 56.8, 44.0, 62.0],
  [44.0, 62.0, 66.0, 66.0],
] as const;

export interface AbbeyValleyClampResult {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly returnedToCourtyard: boolean;
  readonly surface: AbbeyValleySurfaceKind;
  readonly onBridge: boolean;
  readonly insideCottage: boolean;
  readonly insideInn: boolean;
}

/**
 * Clamps Odysseus smoothly across the connected Phase 2 Abbey Valley & Phase 3 Abbeyford Village:
 *   • Two-way passage strictly between the open South Wrought-Iron Vista Gate wings (`|x| <= 1.72, z ∈ [36.5 .. 43.2]`)
 *   • Winding South Gravel Lane (`z ∈ [39.2 .. 156.0]`) strictly inside curbed verges through Abbeyford Lychgate onto the Green
 *   • Walkable Cotswold Stone Brook Bridge (`(8.089, 81.60)`, open ends, solid side parapets, zero brook wading!)
 *   • Opened west lane fork & 17-waypoint cottage footpath through both solid swinging oak pasture gates
 *   • Sunlit Brook Cottage meadow yard & walkable Brook Cottage interior
 *   • Abbeyford Village Green (`x ∈ [-12.6..30.8], z ∈ [127.6..169.8]`) & walkable "The Sun & Owl" Inn interior
 *   • Full solid deflection around all buildings, gates, walls, benches, flowers, shrubs, and countryside tree trunks!
 */
export function clampToAbbeyValleyWalkable(
  rawX: number,
  rawZ: number,
  opts?: AbbeyValleyWalkOptions
): AbbeyValleyClampResult {
  // 1. Stepping back north through the open South Gate returns smoothly to the flat Abbey Courtyard!
  if (rawZ <= COURTYARD_SOUTH_WALL_Z - 0.5 && Math.abs(rawX) <= 2.45) {
    const cx = clampV(rawX, -1.72, 1.72);
    return {
      x: cx,
      y: 0,
      z: rawZ,
      returnedToCourtyard: true,
      surface: 'flagstone',
      onBridge: false,
      insideCottage: false,
      insideInn: false,
    };
  }

  // 2. Walkable Brook Cottage Interior (when hero cottage GLB is loaded; wait for full door swing >= 0.92 & settled before crossing!)
  const doorMoving = Boolean(opts?.cottageInteriorReady) && Boolean(opts?.cottageDoorMoving);
  const doorPassable =
    Boolean(opts?.cottageInteriorReady) && !doorMoving && (opts?.cottageDoorOpen01 ?? 0) >= 0.92;
  const cLocalRaw = worldToAbbeyCottageLocal(rawX, rawZ);
  const innerBounds = opts?.cottageInteriorBounds ?? ABBEY_VALLEY_COTTAGE.defaultInteriorBounds;
  // 0.72 m interior wall standoff keeps Odysseus's outstretched right arm & SunStaff strictly clear of plaster walls & window sills!
  const wallMargin = 0.72;
  const passMinX = (opts?.cottageDoorPassRangeX?.[0] ?? ABBEY_VALLEY_COTTAGE.defaultDoorway.passMinX) + 0.36;
  const passMaxX = (opts?.cottageDoorPassRangeX?.[1] ?? ABBEY_VALLEY_COTTAGE.defaultDoorway.passMaxX) - 0.36;
  const doorSafeMinX = Math.min(passMinX, passMaxX);
  const doorSafeMaxX = Math.max(passMinX, passMaxX);

  const inCottageRoomOrDoor =
    Boolean(opts?.cottageInteriorReady) &&
    ((cLocalRaw.lx >= innerBounds.minX - 0.08 &&
      cLocalRaw.lx <= innerBounds.maxX + 0.08 &&
      cLocalRaw.lz >= innerBounds.minZ - 0.08 &&
      cLocalRaw.lz <= innerBounds.maxZ + 0.08) ||
      (doorPassable &&
        cLocalRaw.lx >= doorSafeMinX - 0.38 &&
        cLocalRaw.lx <= doorSafeMaxX + 0.38 &&
        cLocalRaw.lz >= innerBounds.maxZ - 0.95 &&
        cLocalRaw.lz <= ABBEY_VALLEY_COTTAGE.exteriorHalfZ + ABBEY_VALLEY_COTTAGE.exteriorCollisionMarginM + 0.16));

  if (inCottageRoomOrDoor) {
    let lx = cLocalRaw.lx;
    let lz = cLocalRaw.lz;
    // Engage the open doorway exit corridor well inside `innerBounds.maxZ - wallMargin` (1.81 m -> trigger at 1.60 m!)
    // so there is ZERO dead zone when walking straight out the open Brook Cottage door!
    const doorEntryTriggerZ = innerBounds.maxZ - (wallMargin + 0.22);
    const inDoorBand =
      doorPassable &&
      lx >= doorSafeMinX - 0.34 &&
      lx <= doorSafeMaxX + 0.34 &&
      lz >= doorEntryTriggerZ;
    if (inDoorBand) {
      // Smoothly funnel from room opening width into exact doorway jamb clearance as Odysseus crosses the threshold
      const funnelT = smoothstepV01((lz - doorEntryTriggerZ) / 0.55);
      const minXHere = lerpV(doorSafeMinX - 0.26, doorSafeMinX, funnelT);
      const maxXHere = lerpV(doorSafeMaxX + 0.26, doorSafeMaxX, funnelT);
      lx = clampV(lx, minXHere, maxXHere);
      lz = Math.max(innerBounds.minZ + wallMargin, lz);
    } else {
      lx = clampV(lx, innerBounds.minX + wallMargin, innerBounds.maxX - wallMargin);
      lz = clampV(lz, innerBounds.minZ + wallMargin, innerBounds.maxZ - wallMargin);
    }
    const furn = opts?.cottageFurnitureObstacles;
    if (furn) {
      for (let i = 0; i < furn.length; i++) {
        const b = furn[i];
        const p = deflectBoxOutside2D(lx, lz, b.minX - 0.52, b.maxX + 0.52, b.minZ - 0.52, b.maxZ + 0.52);
        lx = p.x;
        lz = p.z;
      }
      if (!inDoorBand) {
        lx = clampV(lx, innerBounds.minX + wallMargin, innerBounds.maxX - wallMargin);
        lz = clampV(lz, innerBounds.minZ + wallMargin, innerBounds.maxZ - wallMargin);
      } else {
        lx = clampV(lx, doorSafeMinX - 0.26, doorSafeMaxX + 0.26);
      }
    }
    const wPos = abbeyCottageLocalToWorld(lx, lz);
    const surf = sampleAbbeyValleySurface(wPos.x, wPos.z, opts);
    return {
      x: wPos.x,
      y: surf.y,
      z: wPos.z,
      returnedToCourtyard: false,
      surface: surf.surface,
      onBridge: false,
      insideCottage: surf.insideCottage,
      insideInn: false,
    };
  }

  // 2B. Walkable "The Sun & Owl" Village Inn Interior (`AbbeyfordVillageInn.glb`, inward `+95°` door!)
  const villageWalkState = {
    innReady: Boolean(opts?.villageInnReady),
    innDoorOpen01: opts?.villageInnDoorOpen01 ?? 0,
    innDoorMoving: Boolean(opts?.villageInnDoorMoving),
    clusterLoaded: Boolean(opts?.villageClusterMounted),
    propsLoaded: Boolean(opts?.villagePropsMounted),
    ignoreReadingArmchair:
      opts?.ignoreBenchId === ABBEYFORD_VILLAGE_INN.readingArmchairSit.benchId,
  };
  const innClamped = clampInsideVillageInnIfApplicable(rawX, rawZ, villageWalkState);
  if (innClamped) {
    return {
      x: innClamped.x,
      y: innClamped.y,
      z: innClamped.z,
      returnedToCourtyard: false,
      surface: innClamped.surface,
      onBridge: false,
      insideCottage: false,
      insideInn: innClamped.insideInn,
    };
  }

  // 3. Union of outdoor walkable valley corridors (nearest-point projection prevents ANY T-junction snag!)
  const candidates: Array<{ x: number; z: number; inside: boolean }> = [];

  // 3A. South Gate passage corridor (`|x| <= 1.72, z ∈ [38.2 .. 43.2]`, strictly inside open iron gate tips ±2.155 m!)
  {
    const gx = clampV(rawX, -1.72, 1.72);
    const gz = clampV(rawZ, 38.2, 43.2);
    candidates.push({ x: gx, z: gz, inside: gx === rawX && gz === rawZ });
  }

  // 3B. Winding South Gravel Lane + Walkable Stone Brook Bridge (`z ∈ [41.2 .. ABBEY_VALLEY_MAX_Z]`)
  {
    const bl = worldToAbbeyBridgeLocal(rawX, rawZ);
    const nearBridgeSpan = Math.abs(bl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.6;
    if (nearBridgeSpan) {
      const clampedLx = clampV(
        bl.lx,
        -(ABBEY_VALLEY_BRIDGE.halfSpanX + 0.6),
        ABBEY_VALLEY_BRIDGE.halfSpanX + 0.6
      );
      const maxLz =
        getAbbeyBridgeInnerHalfWidthZ(clampedLx, opts?.bridgeInnerHalfWidthSamples) -
        ABBEY_VALLEY_BRIDGE.actorParapetMarginM;
      const clampedLz = clampV(bl.lz, -maxLz, maxLz);
      const wp = abbeyBridgeLocalToWorld(clampedLx, clampedLz);
      candidates.push({
        x: wp.x,
        z: wp.z,
        inside: clampedLx === bl.lx && clampedLz === bl.lz,
      });
    } else {
      const lz = clampV(rawZ, 41.2, ABBEY_VALLEY_MAX_Z);
      const lcx = getSouthLaneCenterX(lz);
      const lcxN = getSouthLaneCenterX(lz + 0.5);
      const invLane = 1 / Math.hypot(lcxN - lcx, 0.5);
      // Right normal `(laneNx, laneNz)` perpendicular to lane tangent, matching dry-stone lane walls & kerbstones
      const laneNx = 0.5 * invLane;
      const laneNz = -(lcxN - lcx) * invLane;
      const wallOff = 3.65 + Math.sin(lz * 0.08) * 0.24;
      const wallSafeHalfW = lz <= 126.0 ? Math.min(2.62, wallOff - 1.08) : 3.2;
      // Match raised South Gravel Lane Cotswold kerbstones (`baseHalfW + 0.09 m`) so Odysseus's boots
      // stay cleanly on gravel (`baseHalfW - 0.34 m`) and NEVER straddle kerbstones or roadside nasturtiums,
      // while leaving open west-side apertures at Cottage Footpath fork (`43.6..51.8`) & Meadow Brook Bench (`69.8..74.8`)!
      const kerbBaseHalfW = lz >= 122.0 ? 2.25 : 2.7 - Math.min(1, Math.max(0, (lz - 39.1) / 74.0)) * 0.48;
      const curbedRun = lz >= 41.2 && lz <= 126.2;
      const westOpenAperture =
        (lz >= 43.6 && lz <= 51.8) || (lz >= 69.8 && lz <= 74.8) || (lz >= 97.0 && lz <= 103.0);
      const eastOpenAperture = (lz >= 44.8 && lz <= 49.8) || (lz >= 97.0 && lz <= 103.0);
      const eastSafeHalfW =
        curbedRun && !eastOpenAperture ? Math.min(wallSafeHalfW, kerbBaseHalfW - 0.34) : wallSafeHalfW;
      const westSafeHalfW =
        curbedRun && !westOpenAperture ? Math.min(wallSafeHalfW, kerbBaseHalfW - 0.34) : wallSafeHalfW;
      const perpOff = (rawX - lcx) * laneNx;
      const clampedPerp = clampV(perpOff, -westSafeHalfW, eastSafeHalfW);
      const push = clampedPerp - perpOff;
      let lx = rawX + laneNx * push;
      let safeZ = clampV(lz + laneNz * push, 41.2, ABBEY_VALLEY_MAX_Z);
      // Do not allow the non-bridge lane candidate to step straight into the brook!
      const brookZ = getOuterMeadowBrookZ(lx);
      if (Math.abs(safeZ - brookZ) < ABBEY_VALLEY_BROOK_SAFE_HALF_Z) {
        safeZ =
          rawZ <= brookZ
            ? brookZ - ABBEY_VALLEY_BROOK_SAFE_HALF_Z
            : brookZ + ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
        lx = clampV(lx, getSouthLaneCenterX(safeZ) - westSafeHalfW, getSouthLaneCenterX(safeZ) + eastSafeHalfW);
      }
      candidates.push({
        x: lx,
        z: safeZ,
        inside: Math.abs(lx - rawX) < 1e-4 && Math.abs(safeZ - rawZ) < 1e-4,
      });
    }
  }

  // 3C. 17-Waypoint Cottage Branch Footpath (`Z = 47` -> `fork-gate` -> `cottage-gate` -> cottage porch)
  {
    const cp = closestPointOnPolyline2D(rawX, rawZ, COTTAGE_FOOTPATH_WAYPOINTS);
    const pathHalfW = 2.05;
    if (cp.dist <= pathHalfW) {
      candidates.push({ x: rawX, z: rawZ, inside: true });
    } else {
      const s = pathHalfW / Math.max(1e-6, cp.dist);
      candidates.push({
        x: cp.x + (rawX - cp.x) * s,
        z: cp.z + (rawZ - cp.z) * s,
        inside: false,
      });
    }
  }

  // 3D. Sunlit Brook Cottage Meadow Yard (`x ∈ [-28.8 .. -6.8], z ∈ [54.2 .. brookBank]` — connects to West Stepping Stones!)
  {
    const yx = clampV(rawX, -28.8, -6.8);
    const brookMaxZ = getOuterMeadowBrookZ(yx) - ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
    const yz = clampV(rawZ, 54.2, Math.min(73.5, brookMaxZ));
    candidates.push({ x: yx, z: yz, inside: yx === rawX && yz === rawZ });
  }

  // 3E. Phase 3 Abbeyford Village Green (`x ∈ [-12.6 .. +30.8], z ∈ [127.6 .. 169.8]`)
  {
    const vx = clampV(rawX, ABBEYFORD_VILLAGE_WALK_BOUNDS.minX, ABBEYFORD_VILLAGE_WALK_BOUNDS.maxX);
    const vz = clampV(rawZ, ABBEYFORD_VILLAGE_WALK_BOUNDS.minZ, ABBEYFORD_VILLAGE_WALK_BOUNDS.maxZ);
    candidates.push({ x: vx, z: vz, inside: vx === rawX && vz === rawZ });
  }

  // 3F. Walkable Flat Cotswold Limestone Stepping-Stone Fords across `CotswoldMeadowBrook` (`x = -8.8` & `x = 17.6`)
  for (let fi = 0; fi < ABBEY_VALLEY_STEPPING_FORDS.length; fi++) {
    const f = ABBEY_VALLEY_STEPPING_FORDS[fi];
    const fx = clampV(rawX, f.centerX - f.halfWidthX, f.centerX + f.halfWidthX);
    const fz = clampV(rawZ, f.centerZ - (f.halfSpanZ + 0.35), f.centerZ + (f.halfSpanZ + 0.35));
    candidates.push({ x: fx, z: fz, inside: fx === rawX && fz === rawZ });
  }

  // 3G. West Strawberry Patch Meadow (`x ∈ [-16.8 .. laneWest], z ∈ [brookSouthBank .. 128.5]`)
  // Connects seamlessly to West Stepping Stones (`x = -8.8`), South Gravel Lane Strawberry Gateway (`z ∈ [97..103]`), and Village Green!
  {
    const sz = clampV(rawZ, 78.0, 128.5);
    const laneCenter0 = getSouthLaneCenterX(sz);
    const inWestGateway0 = sz >= 97.4 && sz <= 102.6;
    const maxWestMeadowX0 = inWestGateway0 ? laneCenter0 - 0.4 : laneCenter0 - 4.35;
    let sx = clampV(rawX, -16.8, maxWestMeadowX0);
    const minSouthZ = getOuterMeadowBrookZ(sx) + ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
    const clampedSZ = clampV(rawZ, minSouthZ, 128.5);
    const laneCenterFinal = getSouthLaneCenterX(clampedSZ);
    const inWestGatewayFinal = clampedSZ >= 97.4 && clampedSZ <= 102.6;
    sx = clampV(sx, -16.8, inWestGatewayFinal ? laneCenterFinal - 0.4 : laneCenterFinal - 4.35);
    candidates.push({ x: sx, z: clampedSZ, inside: sx === rawX && clampedSZ === rawZ });
  }

  // 3H. East Sunflower Meadow (`x ∈ [laneEast .. 39.5], z ∈ [brookSouthBank .. 128.5]`)
  // Connects seamlessly to East Stepping Stones (`x = 17.6`), South Gravel Lane East Gateway (`z ∈ [97..103]`), and Village Green!
  {
    const ez = clampV(rawZ, 80.0, 128.5);
    const laneCenter0 = getSouthLaneCenterX(ez);
    const inEastGateway0 = ez >= 97.4 && ez <= 102.6;
    const minEastMeadowX0 = inEastGateway0 ? laneCenter0 + 0.4 : laneCenter0 + 4.35;
    let ex = clampV(rawX, minEastMeadowX0, 39.5);
    const minSouthZ = getOuterMeadowBrookZ(ex) + ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
    const clampedEZ = clampV(rawZ, minSouthZ, 128.5);
    const laneCenterFinal = getSouthLaneCenterX(clampedEZ);
    const inEastGatewayFinal = clampedEZ >= 97.4 && clampedEZ <= 102.6;
    ex = clampV(ex, inEastGatewayFinal ? laneCenterFinal + 0.4 : laneCenterFinal + 4.35, 39.5);
    candidates.push({ x: ex, z: clampedEZ, inside: ex === rawX && clampedEZ === rawZ });
  }

  // 3I. East Brook Pasture (`x ∈ [laneEast .. 62.5], z ∈ [32.0 .. brookNorthBank]`)
  // Links East Stepping Stones (`x = 17.6`) & South Gate East Lane Gateway (`z ∈ [44.8..49.8]`) to the East Apple Orchard!
  {
    const pz = clampV(rawZ, 32.0, 82.0);
    const laneCenter0 = getSouthLaneCenterX(pz);
    const inOrchardLaneGate0 = pz >= 45.2 && pz <= 49.4;
    const minPastureX0 =
      pz <= 41.2 ? 25.4 : inOrchardLaneGate0 ? laneCenter0 + 0.4 : laneCenter0 + 4.35;
    let px = clampV(rawX, minPastureX0, 62.5);
    const maxNorthZ = getOuterMeadowBrookZ(px) - ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
    const clampedPZ = clampV(rawZ, 32.0, maxNorthZ);
    const laneCenterFinal = getSouthLaneCenterX(clampedPZ);
    const inOrchardLaneGateFinal = clampedPZ >= 45.2 && clampedPZ <= 49.4;
    const minPastureXFinal =
      clampedPZ <= 41.2 ? 25.4 : inOrchardLaneGateFinal ? laneCenterFinal + 0.4 : laneCenterFinal + 4.35;
    px = clampV(px, minPastureXFinal, 62.5);
    candidates.push({ x: px, z: clampedPZ, inside: px === rawX && clampedPZ === rawZ });
  }

  // 3J. East Cotswold Apple Orchard (`x ∈ [25.6 .. 64.5], z ∈ [-38.0 .. 36.0]`, strictly outside East Abbey Cloister wall!)
  {
    const ox = clampV(rawX, 25.6, 64.5);
    const oz = clampV(rawZ, -38.0, 36.0);
    candidates.push({ x: ox, z: oz, inside: ox === rawX && oz === rawZ });
  }

  let cx = rawX;
  let cz = rawZ;
  const anyInside = candidates.some((c) => c.inside);
  if (!anyInside) {
    let bestD = Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const d = Math.hypot(c.x - rawX, c.z - rawZ);
      if (d < bestD) {
        bestD = d;
        cx = c.x;
        cz = c.z;
      }
    }
  }

  const deflectHardStructures = () => {
    // 4. Solid exterior deflection around CotswoldBrookCottage / proxy barn (preserving doorway entry when ready & open!)
    if (cz >= 50.0 && cz <= 74.0 && cx <= -8.0) {
      const cl = worldToAbbeyCottageLocal(cx, cz);
      const m = ABBEY_VALLEY_COTTAGE.exteriorCollisionMarginM;
      const inOpenDoorway =
        doorPassable &&
        cl.lx >= doorSafeMinX &&
        cl.lx <= doorSafeMaxX &&
        cl.lz >= ABBEY_VALLEY_COTTAGE.defaultInteriorBounds.maxZ - 0.15;
      let lx = cl.lx;
      let lz = cl.lz;
      if (!inOpenDoorway) {
        const p = deflectBoxOutside2D(
          lx,
          lz,
          -(ABBEY_VALLEY_COTTAGE.exteriorHalfX + m),
          ABBEY_VALLEY_COTTAGE.exteriorHalfX + m,
          -(ABBEY_VALLEY_COTTAGE.exteriorHalfZ + m),
          ABBEY_VALLEY_COTTAGE.exteriorHalfZ + m
        );
        lx = p.x;
        lz = p.z;
      }
      // 4B. Dynamic outward oak door protection: deflect cleanly outside the entire `-100°` swing disk while moving,
      //     and deflect cleanly around the resting open oak panel once swung wide!
      if (doorMoving && lz >= 3.10) {
        const sweepP = deflectCircleOutside2D(
          lx,
          lz,
          ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.hingeLocalX,
          ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.hingeLocalZ,
          ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.safeClearRadiusM
        );
        lx = sweepP.x;
        lz = Math.max(ABBEY_VALLEY_COTTAGE.exteriorHalfZ + m, sweepP.z);
      } else if (doorPassable) {
        const leafBox = ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.openLeafColliderLocal;
        const leafP = deflectBoxOutside2D(lx, lz, leafBox.minX, leafBox.maxX, leafBox.minZ, leafBox.maxZ);
        lx = leafP.x;
        lz = leafP.z;
      }
      if (lx !== cl.lx || lz !== cl.lz) {
        const wp = abbeyCottageLocalToWorld(lx, lz);
        cx = wp.x;
        cz = wp.z;
      }
    }

    // 4C. Swung-open South Wrought-Iron Gate Leaves (`(±2.90, 39.28) -> (±2.155, 42.062)`, 100% solid!)
    if (cz <= 44.2) {
      for (const side of [-1, 1] as const) {
        const gp = deflectRotatedSegmentOutside2D(
          cx,
          cz,
          side * 2.9,
          39.28,
          -side * SOUTH_GATE_OPEN_COS,
          SOUTH_GATE_OPEN_SIN,
          2.88,
          0.42,
          0.3
        );
        cx = gp.x;
        cz = gp.z;
      }
    }

    // 4D. Cross-Pasture Dry-Stone Walls flanking Brook Cottage & East Apple Orchard (`0.76 m` solid standoff!)
    if (cz >= 47.0 && cz <= 68.5) {
      for (let wi = 0; wi < PASTURE_WALL_COLLIDER_SEGMENTS.length; wi++) {
        const [x0, z0, x1, z1] = PASTURE_WALL_COLLIDER_SEGMENTS[wi];
        const segLen = Math.hypot(x1 - x0, z1 - z0);
        if (segLen < 1e-4) continue;
        const wp = deflectRotatedSegmentOutside2D(
          cx,
          cz,
          x0,
          z0,
          (x1 - x0) / segLen,
          (z1 - z0) / segLen,
          segLen,
          0.76,
          0.34
        );
        cx = wp.x;
        cz = wp.z;
      }
    }

    // 4E. Scalloped Tilled-Soil Strawberry Garden Bed Perimeter Collider (Odysseus walks right up to the
    //     dark soil edge to admire the berries without stepping into the tilled bed or trampling plants!)
    if (cz >= 88.0 && cz <= 112.0 && cx >= -13.0 && cx <= 5.0 && isInsideStrawberryPatch(cx, cz, 0.36)) {
      const scx = -3.85;
      const scz = 99.75;
      const dx = cx - scx;
      const dz = cz - scz;
      const ang = Math.atan2(dz, dx);
      const rx = 5.45 + Math.sin(ang * 2.0 + 0.6) * 0.68 + Math.cos(ang * 3.0 - 0.9) * 0.42 + 0.38;
      const rz = 7.75 + Math.cos(ang * 2.0 - 0.4) * 0.85 + Math.sin(ang * 3.0 + 1.1) * 0.52 + 0.38;
      cx = scx + Math.cos(ang) * rx;
      cz = scz + Math.sin(ang) * rz;
    }

    // 5. Deflect cleanly around mounted Phase 2 trail props (stone well, fingerpost blades, oak posts & live-angle 5-bar pasture gates!)
    if (opts?.valleyPropsMounted) {
      const wellP = deflectCircleOutside2D(
        cx,
        cz,
        ABBEY_VALLEY_FORK.cottageWellPos[0],
        ABBEY_VALLEY_FORK.cottageWellPos[1],
        ABBEY_VALLEY_FORK.cottageWellRadiusM
      );
      cx = wellP.x;
      cz = wellP.z;

      const signP = deflectCircleOutside2D(
        cx,
        cz,
        ABBEY_VALLEY_FORK.fingerpostPos[0],
        ABBEY_VALLEY_FORK.fingerpostPos[1],
        ABBEY_VALLEY_FORK.fingerpostColliderRadiusM
      );
      cx = signP.x;
      cz = signP.z;

      // Keep clear of BOTH oak gate posts at local X = ±1.70 m AND the solid 3.12 m swinging 5-bar wooden gate leaf!
      for (let gi = 0; gi < ABBEY_VALLEY_PASTURE_GATES.length; gi++) {
        const g = ABBEY_VALLEY_PASTURE_GATES[gi];
        const gc = Math.cos(g.rotationY);
        const gs = Math.sin(g.rotationY);
        for (const side of [-1, 1] as const) {
          const px = g.position[0] + side * 1.7 * gc;
          const pz = g.position[2] - side * 1.7 * gs;
          const pp = deflectCircleOutside2D(cx, cz, px, pz, 0.46);
          cx = pp.x;
          cz = pp.z;
        }
        // Transform actor into gate-local XZ, deflect outside rotated `PastureGateLeaf` (`hinge (-1.56, 0)`, length `3.12 m`)
        const dxG = cx - g.position[0];
        const dzG = cz - g.position[2];
        const lxG = dxG * gc - dzG * gs;
        const lzG = dxG * gs + dzG * gc;
        const angle = opts.pastureGateAnglesRad?.[gi] ?? Math.PI * 0.5;
        const leafP = deflectRotatedSegmentOutside2D(
          lxG,
          lzG,
          -1.56,
          0,
          Math.cos(angle),
          -Math.sin(angle),
          3.12,
          0.42,
          0.3
        );
        if (leafP.x !== lxG || leafP.z !== lzG) {
          cx = g.position[0] + leafP.x * gc + leafP.z * gs;
          cz = g.position[2] - leafP.x * gs + leafP.z * gc;
        }
      }
    }

    // 5B. Deflect cleanly around mounted Phase 2 brookside benches & Phase 3 Abbeyford Village benches (full OBB!)
    if (opts?.valleyPropsMounted || opts?.villagePropsMounted) {
      for (let i = 0; i < ABBEY_VALLEY_BENCHES.length; i++) {
        const b = ABBEY_VALLEY_BENCHES[i];
        const isVillageBench = b.id === 'village-green-west' || b.id === 'village-green-north';
        if (isVillageBench && !opts?.villagePropsMounted && !opts?.valleyPropsMounted) continue;
        if (!isVillageBench && !opts?.valleyPropsMounted) continue;
        if (opts.ignoreBenchId === b.id) continue;
        const bp = deflectOrientedBoxOutside2D(
          cx,
          cz,
          b.x,
          b.z,
          b.facingYawRad,
          b.halfLengthM + 0.48,
          b.halfDepthM + 0.46
        );
        cx = bp.x;
        cz = bp.z;
      }
    }

    // 5C. Deflect cleanly around Phase 3 Abbeyford Village buildings, open Lychgate piers, Market Cross & village props!
    if (cz >= 122.0) {
      const vp = deflectOutdoorFromAbbeyfordVillage(cx, cz, villageWalkState);
      cx = vp.x;
      cz = vp.z;
    }
  };

  // Pass 1: Hard structures (buildings, gates, walls, benches, village props) push Odysseus cleanly outward first
  deflectHardStructures();

  // 5D. Deflect cleanly around ALL outer flower beds (roses, lavender, foxgloves/delphiniums), hydrangea bushes,
  //     woodland ferns, and walkable outer oak/cypress tree trunks across Valley, Brook Cottage & Abbeyford Village!
  {
    const fp = deflectFromOuterFloraAndTrees(
      cx,
      cz,
      isSafeOuterFloraSpot,
      isSafeOuterRiparianFernSpot
    );
    cx = fp.x;
    cz = fp.z;
  }

  // Pass 2: Re-verify hard structures so a flower bed tucked beside a cottage wall or bench never nudges inside masonry!
  deflectHardStructures();

  // 6. Final hard brook safety guard: never wade into brook water off the stone bridge or stepping-stone fords!
  const finalBl = worldToAbbeyBridgeLocal(cx, cz);
  const safelyOnBridge =
    Math.abs(finalBl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.5 &&
    Math.abs(finalBl.lz) <=
      getAbbeyBridgeInnerHalfWidthZ(finalBl.lx, opts?.bridgeInnerHalfWidthSamples) -
        ABBEY_VALLEY_BRIDGE.actorParapetMarginM +
        0.12;
  const safelyOnSteppingFord = sampleAbbeyBrookSteppingFord(cx, cz).onFord;
  if (!safelyOnBridge && !safelyOnSteppingFord) {
    const brookZ = getOuterMeadowBrookZ(cx);
    if (Math.abs(cz - brookZ) < ABBEY_VALLEY_BROOK_SAFE_HALF_Z) {
      cz =
        rawZ <= brookZ
          ? brookZ - ABBEY_VALLEY_BROOK_SAFE_HALF_Z
          : brookZ + ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
    }
  }

  const surf = sampleAbbeyValleySurface(cx, cz, opts);
  return {
    x: cx,
    y: surf.y,
    z: cz,
    returnedToCourtyard: false,
    surface: surf.surface,
    onBridge: surf.onBridge,
    insideCottage: surf.insideCottage,
    insideInn: surf.insideInn,
  };
}

/**
 * Evaluates proximity to the Brook Cottage front door (used once `CotswoldBrookCottage.glb` loads
 * to offer the interactive "Open Cottage Door" / "Close Cottage Door" button).
 */
export function evaluateCottageDoorProximity(
  x: number,
  z: number,
  cottageInteriorReady: boolean
): { readonly near: boolean; readonly side: 'outside' | 'inside'; readonly distM: number } {
  if (!cottageInteriorReady) return { near: false, side: 'outside', distM: 99 };
  const cl = worldToAbbeyCottageLocal(x, z);
  const distM = Math.hypot(cl.lx, cl.lz - ABBEY_VALLEY_COTTAGE.defaultDoorway.zPlane);
  const near = distM <= ABBEY_VALLEY_COTTAGE.defaultDoorway.interactRadiusM;
  const side: 'outside' | 'inside' =
    cl.lz < ABBEY_VALLEY_COTTAGE.defaultDoorway.zPlane ? 'inside' : 'outside';
  return { near, side, distM };
}

/**
 * Determines which scenic Phase 2 / Phase 3 valley & village sub-region Odysseus is exploring for HUD copy.
 */
export function classifyAbbeyValleyRegion(
  x: number,
  z: number,
  opts?: AbbeyValleyWalkOptions
):
  | 'south-gate-lane'
  | 'cottage-path'
  | 'brook-cottage-yard'
  | 'brook-cottage-interior'
  | 'stone-bridge'
  | 'brook-stepping-stones'
  | 'strawberry-patch'
  | 'sunflower-meadow'
  | 'apple-orchard'
  | 'south-meadow'
  | 'village-lychgate'
  | 'abbeyford-green'
  | 'village-inn-interior' {
  const surf = sampleAbbeyValleySurface(x, z, opts);
  if (surf.insideInn) return 'village-inn-interior';
  if (surf.insideCottage) return 'brook-cottage-interior';
  if (surf.onBridge) return 'stone-bridge';
  if (sampleAbbeyBrookSteppingFord(x, z).onFord) return 'brook-stepping-stones';
  if (x >= 24.5 && z <= 42.0) return 'apple-orchard';
  if (z >= 132.5) return 'abbeyford-green';
  if (z >= 123.5 && x >= 3.0 && x <= 15.8) return 'village-lychgate';
  if (x <= 4.5 && z >= 86.0 && z <= 125.0) return 'strawberry-patch';
  if (x >= 13.5 && z >= 84.0 && z <= 127.0) return 'sunflower-meadow';
  if (z > ABBEY_VALLEY_BRIDGE.centerZ + ABBEY_VALLEY_BRIDGE.halfSpanX) return 'south-meadow';
  if (x <= -10.0 && z >= 53.5) return 'brook-cottage-yard';
  if (x <= -2.0 && z >= 45.5 && z <= 60.0) return 'cottage-path';
  return 'south-gate-lane';
}

interface OutdoorBuildingCameraBox {
  readonly cx: number;
  readonly cz: number;
  readonly rotY: number;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly roofTopY: number;
}

const OUTDOOR_VALLEY_BUILDING_CAMERA_BOXES: readonly OutdoorBuildingCameraBox[] = [
  // VillageCottageEast (Weavers' House)
  {
    cx: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.x,
    cz: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.rotY,
    minX: -ABBEYFORD_VILLAGE_CLUSTER.cottageEast.halfX,
    maxX: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.halfX,
    minZ: -ABBEYFORD_VILLAGE_CLUSTER.cottageEast.halfZ,
    maxZ: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.halfZ,
    roofTopY: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.y + 10.2,
  },
  // VillageCottageSouth (Flowering-Vine Garden Cottage main block + front porch)
  {
    cx: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.x,
    cz: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.rotY,
    minX: -ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.halfX,
    maxX: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.halfX,
    minZ: -ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.halfZ,
    maxZ: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.halfZ,
    roofTopY: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.y + 8.8,
  },
  {
    cx: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.x,
    cz: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.rotY,
    minX: -ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.porchHalfX,
    maxX: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.porchHalfX,
    minZ: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.halfZ - 0.2,
    maxZ: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.porchMaxZ,
    roofTopY: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.y + 6.0,
  },
  // VillageStoneBarn (Tithe Barn & Smithy)
  {
    cx: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.x,
    cz: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.rotY,
    minX: -ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.halfX,
    maxX: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.halfX,
    minZ: -ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.halfZ,
    maxZ: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.halfZ,
    roofTopY: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.y + 9.6,
  },
  // AbbeyfordVillageInn ("The Sun & Owl" full exterior stone shell when camera is outside — keeps open front porch free!)
  {
    cx: ABBEYFORD_VILLAGE_INN.centerX,
    cz: ABBEYFORD_VILLAGE_INN.centerZ,
    rotY: ABBEYFORD_VILLAGE_INN.rotationYRad,
    minX: -ABBEYFORD_VILLAGE_INN.exteriorHalfX,
    maxX: ABBEYFORD_VILLAGE_INN.exteriorHalfX,
    minZ: -ABBEYFORD_VILLAGE_INN.exteriorHalfZ,
    maxZ: ABBEYFORD_VILLAGE_INN.exteriorHalfZ,
    roofTopY: ABBEYFORD_VILLAGE_INN.baseY + 10.6,
  },
  // Abbeyford Lychgate west & east masonry piers (keeps outdoor village orbit out of stone gate piers)
  ...ABBEYFORD_VILLAGE_CLUSTER.lychgate.pierBoxesLocal.map((pier) => ({
    cx: ABBEYFORD_VILLAGE_CLUSTER.lychgate.x,
    cz: ABBEYFORD_VILLAGE_CLUSTER.lychgate.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.lychgate.rotY,
    minX: pier.minX,
    maxX: pier.maxX,
    minZ: pier.minZ,
    maxZ: pier.maxZ,
    roofTopY: ABBEYFORD_VILLAGE_CLUSTER.lychgate.y + 4.8,
  })),
  // CotswoldBrookCottage closed stone shell when camera is outside (keeps open front porch free!)
  {
    cx: ABBEY_VALLEY_COTTAGE.centerX,
    cz: ABBEY_VALLEY_COTTAGE.centerZ,
    rotY: ABBEY_VALLEY_COTTAGE.rotationYRad,
    minX: -ABBEY_VALLEY_COTTAGE.exteriorHalfX,
    maxX: ABBEY_VALLEY_COTTAGE.exteriorHalfX,
    minZ: -3.18,
    maxZ: 3.12,
    roofTopY: ABBEY_VALLEY_COTTAGE.baseY + 7.2,
  },
] as const;

function worldToBoxLocalXZ(wx: number, wz: number, b: OutdoorBuildingCameraBox): { lx: number; lz: number } {
  const dx = wx - b.cx;
  const dz = wz - b.cz;
  const c = Math.cos(b.rotY);
  const s = Math.sin(b.rotY);
  return { lx: dx * c - dz * s, lz: dx * s + dz * c };
}

function boxLocalToWorldXZ(lx: number, lz: number, b: OutdoorBuildingCameraBox): { x: number; z: number } {
  const c = Math.cos(b.rotY);
  const s = Math.sin(b.rotY);
  return { x: b.cx + lx * c + lz * s, z: b.cz - lx * s + lz * c };
}

/** 2D slab ray-vs-AABB hit test returning earliest entry `t ∈ [0..1]` or `null` when clear. */
function intersectRayBox2D(
  ox: number,
  oz: number,
  dx: number,
  dz: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): number | null {
  let tMin = 0;
  let tMax = 1;
  if (Math.abs(dx) < 1e-6) {
    if (ox < minX || ox > maxX) return null;
  } else {
    let t1 = (minX - ox) / dx;
    let t2 = (maxX - ox) / dx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  if (Math.abs(dz) < 1e-6) {
    if (oz < minZ || oz > maxZ) return null;
  } else {
    let t1 = (minZ - oz) / dz;
    let t2 = (maxZ - oz) / dz;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  return tMin;
}

/**
 * Ensures the third-person camera stays smoothly above undulating valley & village terrain, bridge ramps,
 * outside solid Abbeyford Village / Brook Cottage stone shells when outdoors (so single-sided limestone
 * walls NEVER vanish behind the camera!), and strictly inside Brook Cottage or "The Sun & Owl" Inn when indoors!
 */
export function applyAbbeyValleyCameraGuard(
  camX: number,
  camY: number,
  camZ: number,
  pivotX: number,
  pivotZ: number,
  opts?: AbbeyValleyWalkOptions
): { x: number; y: number; z: number } {
  let x = clampV(camX, -34.0, 72.0);
  let z = clampV(camZ, COURTYARD_NORTH_WALL_Z + 0.65, ABBEYFORD_VILLAGE_WALK_BOUNDS.maxZ + 8.5);
  let y = camY;

  // Keep camera strictly inside interior ceiling & walls when Odysseus is inside Brook Cottage,
  // and pull the spring-arm smoothly in front of any tall interior obstacle (hearth, bookshelf)!
  if (opts?.cottageInteriorReady) {
    const pLocal = worldToAbbeyCottageLocal(pivotX, pivotZ);
    const b = opts.cottageInteriorBounds ?? ABBEY_VALLEY_COTTAGE.defaultInteriorBounds;
    const pivotInside =
      pLocal.lx >= b.minX - 0.15 &&
      pLocal.lx <= b.maxX + 0.15 &&
      pLocal.lz >= b.minZ - 0.15 &&
      pLocal.lz <= b.maxZ + 0.15;
    if (pivotInside) {
      const cLocal = worldToAbbeyCottageLocal(x, z);
      let clx = clampV(cLocal.lx, b.minX + 0.24, b.maxX - 0.24);
      let clz = clampV(cLocal.lz, b.minZ + 0.24, b.maxZ - 0.24);
      const obstacles = opts.cottageFurnitureObstacles ?? [];
      const inPad = 0.16;
      let bestT = 1.0;
      for (let i = 0; i < obstacles.length; i++) {
        const ob = obstacles[i];
        const minX = ob.minX - inPad;
        const maxX = ob.maxX + inPad;
        const minZ = ob.minZ - inPad;
        const maxZ = ob.maxZ + inPad;
        if (pLocal.lx >= minX && pLocal.lx <= maxX && pLocal.lz >= minZ && pLocal.lz <= maxZ) continue;
        const hitT = intersectRayBox2D(pLocal.lx, pLocal.lz, clx - pLocal.lx, clz - pLocal.lz, minX, maxX, minZ, maxZ);
        if (hitT !== null && hitT < bestT) bestT = hitT;
      }
      if (bestT < 1.0) {
        const safeT = Math.max(0.20, bestT - 0.04);
        clx = pLocal.lx + (clx - pLocal.lx) * safeT;
        clz = pLocal.lz + (clz - pLocal.lz) * safeT;
      }
      const w = abbeyCottageLocalToWorld(clx, clz);
      x = w.x;
      z = w.z;
      // Tested eaves clearance over walking area is 3.774 m -> cap camera at baseY + 3.40 m cleanly under trusses!
      y = clampV(y, ABBEY_VALLEY_COTTAGE.baseY + 0.45, ABBEY_VALLEY_COTTAGE.baseY + 3.4);
      return { x, y, z };
    }
  }

  // Keep camera strictly inside "The Sun & Owl" timber-beamed room (`minBeamClearance = 3.19 m`) when Odysseus is inside,
  // AND pull the camera cleanly in front of the open inward oak entrance door (`VillageInnDoorLeaf`), hearth, dresser,
  // and bookcases so Odysseus is NEVER viewed through the open door or any interior barrier!
  if (opts?.villageInnReady) {
    const pLocal = worldToVillageInnLocal(pivotX, pivotZ);
    const ib = ABBEYFORD_VILLAGE_INN.interiorBounds;
    const pivotInsideInn =
      pLocal.lx >= ib.minX - 0.15 &&
      pLocal.lx <= ib.maxX + 0.15 &&
      pLocal.lz >= ib.minZ - 0.15 &&
      pLocal.lz <= ib.maxZ + 0.15;
    if (pivotInsideInn) {
      const cLocal = worldToVillageInnLocal(x, z);
      let clx = clampV(cLocal.lx, ib.minX + 0.26, ib.maxX - 0.26);
      let clz = clampV(cLocal.lz, ib.minZ + 0.26, ib.maxZ - 0.26);

      // Tall interior occluders (indices 0=CarvedHearth, 1=TeaCounterAndDresser, 5=WesternBookcase, 6=EasternBookcase)
      const tallObs = [
        ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[0],
        ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[1],
        ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[5],
        ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[6],
      ];
      // Include the live inward-swung oak entrance door leaf whenever open/opening!
      const doorOpen01 = opts.villageInnDoorOpen01 ?? 0;
      if (doorOpen01 > 0.12) {
        tallObs.push(ABBEYFORD_VILLAGE_INN.door.openLeafColliderLocal);
      }

      const inPad = 0.20;
      let bestT = 1.0;
      for (let i = 0; i < tallObs.length; i++) {
        const ob = tallObs[i];
        const minX = ob.minX - inPad;
        const maxX = ob.maxX + inPad;
        const minZ = ob.minZ - inPad;
        const maxZ = ob.maxZ + inPad;
        if (pLocal.lx >= minX && pLocal.lx <= maxX && pLocal.lz >= minZ && pLocal.lz <= maxZ) continue;
        const hitT = intersectRayBox2D(
          pLocal.lx,
          pLocal.lz,
          clx - pLocal.lx,
          clz - pLocal.lz,
          minX,
          maxX,
          minZ,
          maxZ
        );
        if (hitT !== null && hitT < bestT) bestT = hitT;
      }
      if (bestT < 1.0) {
        const safeT = Math.max(0.22, bestT - 0.05);
        clx = pLocal.lx + (clx - pLocal.lx) * safeT;
        clz = pLocal.lz + (clz - pLocal.lz) * safeT;
      }
      // Secondary point pushout so lens never rests inside the open oak door leaf or dresser
      for (let i = 0; i < tallObs.length; i++) {
        const ob = tallObs[i];
        const def = deflectBoxOutside2D(
          clx,
          clz,
          ob.minX - inPad,
          ob.maxX + inPad,
          ob.minZ - inPad,
          ob.maxZ + inPad
        );
        clx = def.x;
        clz = def.z;
      }
      clx = clampV(clx, ib.minX + 0.26, ib.maxX - 0.26);
      clz = clampV(clz, ib.minZ + 0.26, ib.maxZ - 0.26);

      const w = villageInnLocalToWorld(clx, clz);
      x = w.x;
      z = w.z;
      y = clampV(y, ABBEYFORD_VILLAGE_INN.baseY + 0.45, ABBEYFORD_VILLAGE_INN.baseY + 3.05);
      return { x, y, z };
    }
  }

  // Outdoor Building Spring-Arm + OBB Camera Guard: pull the camera smoothly forward whenever an orbit
  // arm would swing inside a closed village cottage, barn, Inn exterior, or Brook Cottage masonry wall!
  if (z > 52.0) {
    const pad = 0.42;
    let bestT = 1.0;
    for (let i = 0; i < OUTDOOR_VALLEY_BUILDING_CAMERA_BOXES.length; i++) {
      const box = OUTDOOR_VALLEY_BUILDING_CAMERA_BOXES[i];
      if (y >= box.roofTopY) continue;
      if (Math.abs(x - box.cx) > 14 && Math.abs(pivotX - box.cx) > 14) continue;
      if (Math.abs(z - box.cz) > 14 && Math.abs(pivotZ - box.cz) > 14) continue;
      const pL = worldToBoxLocalXZ(pivotX, pivotZ, box);
      const cL = worldToBoxLocalXZ(x, z, box);
      const minX = box.minX - pad;
      const maxX = box.maxX + pad;
      const minZ = box.minZ - pad;
      const maxZ = box.maxZ + pad;
      // Only fire spring-arm when the pivot itself is outside this building shell
      const pivotOutside = pL.lx < minX || pL.lx > maxX || pL.lz < minZ || pL.lz > maxZ;
      if (pivotOutside) {
        const hitT = intersectRayBox2D(
          pL.lx,
          pL.lz,
          cL.lx - pL.lx,
          cL.lz - pL.lz,
          minX,
          maxX,
          minZ,
          maxZ
        );
        if (hitT !== null && hitT < bestT) {
          bestT = hitT;
        }
      }
    }
    if (bestT < 1.0) {
      const safeT = Math.max(0.14, bestT - 0.03);
      x = pivotX + (x - pivotX) * safeT;
      z = pivotZ + (z - pivotZ) * safeT;
    }
    // Secondary point-containment pushout (handles free pan or near-tangent corners cleanly)
    for (let i = 0; i < OUTDOOR_VALLEY_BUILDING_CAMERA_BOXES.length; i++) {
      const box = OUTDOOR_VALLEY_BUILDING_CAMERA_BOXES[i];
      if (y >= box.roofTopY) continue;
      const cL = worldToBoxLocalXZ(x, z, box);
      const def = deflectBoxOutside2D(
        cL.lx,
        cL.lz,
        box.minX - pad,
        box.maxX + pad,
        box.minZ - pad,
        box.maxZ + pad
      );
      if (def.x !== cL.lx || def.z !== cL.lz) {
        const w = boxLocalToWorldXZ(def.x, def.z, box);
        x = w.x;
        z = w.z;
      }
    }
  }

  // Keep outdoor valley, orchard & village camera clear above local ground/bridge elevation (+0.42 m minimum lens clearance)
  if (z > COURTYARD_SOUTH_WALL_Z + 0.1 || Math.abs(x) > COURTYARD_WALL_HALF_X + 0.8) {
    const groundSurf = sampleAbbeyValleySurface(x, z, opts);
    y = Math.max(y, groundSurf.y + 0.42);
  } else {
    y = Math.max(y, 0.32);
  }
  return { x, y, z };
}

/**
 * Pure check whether `(x, z)` is within the open South Gate pass-through aperture (`|x| <= 1.75 m`,
 * clearing both swung-open wrought-iron wing tips at `±2.155 m` with full cloak & SunStaff margin).
 */
export function isWithinSouthGatePassageX(x: number): boolean {
  return Math.abs(x) <= SOUTH_GATE_SPEC.openingPlinthSpanM * 0.5 - 1.27; // |x| <= 1.75m (clears open wing tips ±2.155m)
}
