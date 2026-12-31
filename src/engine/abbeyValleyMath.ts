/**
 * Pure Phase 2 Abbey Valley Math — Continuous Terrain Height/Slope Sampler, Two-Way South Gate
 * Crossing, Walkable Cotswold Brook Bridge Deck, Cottage Footpath Fork, Brook/Parapet Guards,
 * Walkable Cottage Interior Contract, and Valley Camera Spring-Arm.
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
 * Exact rolling English Cotswold countryside ground elevation (meters) outside the walled abbey
 * perimeter (`|x| > 22.4m` or `z > 40.6m` or `z < -48.0m`), strictly flat (`-0.018m`) inside
 * and flush against all four abbey walls so zero terrain ever protrudes into the courtyard!
 */
export function getOuterCountrysideY(x: number, z: number): number {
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

// ── 2. Canonical Bridge Crossing, Cottage Site, Footpath Fork & Valley Landmarks ─────────────

export interface BridgeDeckSample {
  readonly x: number;
  readonly y: number;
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

/** Deterministic crossing point where `SouthGravelLane` meets `CotswoldMeadowBrook`. */
const SOLVED_BRIDGE = (() => {
  let crossZ = 75.5;
  for (let it = 0; it < 8; it++) {
    crossZ = getOuterMeadowBrookZ(getSouthLaneCenterX(crossZ));
  }
  const crossX = getSouthLaneCenterX(crossZ);
  const lcxN = getSouthLaneCenterX(crossZ + 0.5);
  const laneYaw = Math.atan2(lcxN - crossX, 0.5);
  const groundY = getOuterCountrysideY(crossX, crossZ);
  return {
    x: Number(crossX.toFixed(4)),
    z: Number(crossZ.toFixed(4)),
    groundY: Number(groundY.toFixed(4)),
    laneYawRad: Number(laneYaw.toFixed(6)),
    rotYRad: Number((laneYaw - Math.PI * 0.5).toFixed(6)),
    sinLane: Math.sin(laneYaw),
    cosLane: Math.cos(laneYaw),
  };
})();

/**
 * Single source of truth for the Phase 2 Walkable Cotswold Stone Brook Bridge (`11.00 m` span,
 * `4.40 m` clear roadway width flaring to `5.20 m` at wing walls, max slope <= 14°).
 */
export const ABBEY_VALLEY_BRIDGE = {
  centerX: SOLVED_BRIDGE.x,
  centerZ: SOLVED_BRIDGE.z,
  baseY: SOLVED_BRIDGE.groundY,
  laneYawRad: SOLVED_BRIDGE.laneYawRad,
  /** Three.js Y rotation aligning local `+X` south along the lane. */
  rotationYRad: SOLVED_BRIDGE.rotYRad,
  halfSpanX: 5.5,
  /** Smooth ramp blend margin north/south of the stone bridge ends so gravel meets deck with 0 step. */
  approachBlendM: 2.2,
  /** Inner clear half-width between stone parapets across main arch span (`4.40 m` clear). */
  innerHalfWidthZ: 2.2,
  /** Inner clear half-width at flared stone wing-wall ends (`5.20 m` clear at `|x| = 5.50`). */
  wingInnerHalfWidthZ: 2.6,
  /** North approach deck height above `baseY` (`x = -5.50 m`). */
  northThresholdLocalY: 0.42,
  /** Center arch crown height above `baseY` (`x = 0.00 m`, clears brook water at `+0.34 m` by `0.96 m`). */
  crownLocalY: 1.3,
  /** South approach deck height above `baseY` (`x = +5.50 m`). */
  southThresholdLocalY: 0.58,
  /** Parapet top height above local deck surface. */
  parapetHeightM: 0.96,
  /** Minimum cloak + SunStaff horizontal clearance inside parapet wall faces. */
  actorParapetMarginM: 0.48,
} as const;

/** Transforms world `(x, z)` into bridge local `(lx, lz)` (`+lx` south along lane, `lz` across roadway). */
export function worldToAbbeyBridgeLocal(x: number, z: number): { lx: number; lz: number } {
  const dx = x - ABBEY_VALLEY_BRIDGE.centerX;
  const dz = z - ABBEY_VALLEY_BRIDGE.centerZ;
  return {
    lx: dx * SOLVED_BRIDGE.sinLane + dz * SOLVED_BRIDGE.cosLane,
    lz: -dx * SOLVED_BRIDGE.cosLane + dz * SOLVED_BRIDGE.sinLane,
  };
}

/** Transforms bridge local `(lx, lz)` back to world `(x, z)`. */
export function abbeyBridgeLocalToWorld(lx: number, lz: number): { x: number; z: number } {
  return {
    x: ABBEY_VALLEY_BRIDGE.centerX + lx * SOLVED_BRIDGE.sinLane - lz * SOLVED_BRIDGE.cosLane,
    z: ABBEY_VALLEY_BRIDGE.centerZ + lx * SOLVED_BRIDGE.cosLane + lz * SOLVED_BRIDGE.sinLane,
  };
}

/** Clear half-width between inner parapet faces at bridge local `lx` (including curved wing-wall flare). */
export function getAbbeyBridgeInnerHalfWidthZ(lx: number): number {
  const flareT = smoothstepV01((Math.abs(lx) - 3.6) / (ABBEY_VALLEY_BRIDGE.halfSpanX - 3.6));
  return lerpV(ABBEY_VALLEY_BRIDGE.innerHalfWidthZ, ABBEY_VALLEY_BRIDGE.wingInnerHalfWidthZ, flareT);
}

/**
 * Samples the walkable bridge deck height (local Y above `ABBEY_VALLEY_BRIDGE.baseY`) at `lx ∈ [-5.5, +5.5]`.
 * Uses exact linear interpolation over loaded `WalkableCotswoldBridge.meta.json` `deckSamples` when available,
 * otherwise evaluates the matching smooth analytic humpback curve (`<= 14°` max slope!).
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
  // Smooth asymmetric cosine-bell arch matching `0.42m` (north), `1.30m` (crown), `0.58m` (south)
  const u = (clampedX + ABBEY_VALLEY_BRIDGE.halfSpanX) / (ABBEY_VALLEY_BRIDGE.halfSpanX * 2); // 0..1
  const baseline = lerpV(
    ABBEY_VALLEY_BRIDGE.northThresholdLocalY,
    ABBEY_VALLEY_BRIDGE.southThresholdLocalY,
    u
  );
  const archBump = 0.80 * Math.pow(Math.sin(Math.PI * u), 1.45);
  return baseline + archBump;
}

/** Canonical Phase 2 Cotswold Brook Cottage site & walkable interior contract (`(-20.5, -1.500, 62.0)`). */
const COTTAGE_BASE_Y = Number(getOuterCountrysideY(-20.5, 62.0).toFixed(4));
const COTTAGE_ROT_Y = 0.34;
const COTTAGE_COS = Math.cos(COTTAGE_ROT_Y);
const COTTAGE_SIN = Math.sin(COTTAGE_ROT_Y);

export const ABBEY_VALLEY_COTTAGE = {
  centerX: -20.5,
  baseY: COTTAGE_BASE_Y,
  centerZ: 62.0,
  rotationYRad: COTTAGE_ROT_Y,
  /** Exterior masonry half-extents (matching `CotswoldStoneBarn` `11.48 × 7.19 m` envelope). */
  exteriorHalfX: 5.75,
  exteriorHalfZ: 3.6,
  /** Exterior solid walk standoff (`+0.68 m` cloak & SunStaff clearance). */
  exteriorCollisionMarginM: 0.68,
  /** Default interior walkable floor half-extents once `CotswoldBrookCottage.glb` loads. */
  defaultInteriorBounds: {
    minX: -5.05,
    maxX: 5.05,
    minZ: -2.95,
    maxZ: 2.95,
  } as ValleyBoxCollider2D,
  /** Front doorway aperture centered on local `+Z` face (`>= 1.50 m` wide, `>= 2.65 m` tall). */
  defaultDoorway: {
    minX: -0.75,
    maxX: 0.75,
    passHalfX: 0.56,
    zPlane: 3.59,
    minY: 0,
    maxY: 2.65,
    interactRadiusM: 3.2,
  },
  /** Front porch approach landing in local space (`0.75 m` in front of doorway). */
  porchApproachLocal: { x: 0, z: 4.35 },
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
 * Shared footpath opening & dry-stone wall split coordinates (Phase 2 `COURTYARD.md` spec):
 *   • Branches right (west) off `SouthGravelLane` near `Z = 47.0 m`.
 *   • Opens `westLaneWall` cleanly across `Z ∈ [44.8, 50.8]`.
 *   • Opens the cross-pasture dry-stone wall `[-3.7, 50.0] -> [-18.0, 52.5]` across `x ∈ [-14.2, -8.2]`.
 *   • Passes cleanly through the openable oak pasture gate at `(-16.2, 55.8)` right to the cottage porch!
 */
export const ABBEY_VALLEY_FORK = {
  westLaneWallGapMinZ: 44.8,
  westLaneWallGapMaxZ: 50.8,
  pastureWallSplitEastEnd: [-8.2, 50.79] as const,
  pastureWallSplitWestStart: [-14.2, 51.84] as const,
  pastureGateCenter: [-16.2, 55.8] as const,
  pastureGateYawRad: 0.34,
  fingerpostPos: [-2.85, 45.65] as const,
  cottageWellPos: [-13.6, 66.4] as const,
  cottageWellRadiusM: 1.22,
} as const;

/** Winding gravel footpath centerline from the South lane fork (`Z = 47`) to Brook Cottage porch. */
export const COTTAGE_FOOTPATH_WAYPOINTS: readonly (readonly [number, number])[] = [
  [Number(getSouthLaneCenterX(47.0).toFixed(2)), 47.0],
  [-3.2, 48.2],
  [-11.0, 51.3],
  [-16.2, 55.8],
  [-13.4, 61.6],
  [-16.8, 65.8],
  [
    Number(
      abbeyCottageLocalToWorld(
        ABBEY_VALLEY_COTTAGE.porchApproachLocal.x,
        ABBEY_VALLEY_COTTAGE.porchApproachLocal.z
      ).x.toFixed(2)
    ),
    Number(
      abbeyCottageLocalToWorld(
        ABBEY_VALLEY_COTTAGE.porchApproachLocal.x,
        ABBEY_VALLEY_COTTAGE.porchApproachLocal.z
      ).z.toFixed(2)
    ),
  ],
] as const;

/** Walkable Phase 2 South Lane extent (`Z = 108.0 m` vista overlooking the Phase 3 valley horizon). */
export const ABBEY_VALLEY_MAX_Z = 108.0;
/** Minimum horizontal clearance from `CotswoldMeadowBrook` centerline when NOT on the stone bridge. */
export const ABBEY_VALLEY_BROOK_SAFE_HALF_Z = 2.35;

/** Two scenic brookside resting benches (exact `0.480 m` seat height contract when `AbbeyValleyProps.glb` mounts). */
export const ABBEY_VALLEY_BENCHES = [
  {
    id: 'valley-brook-east',
    label: 'Meadow Brook Bench',
    x: 4.35,
    z: 74.6,
    facingYawRad: Math.PI * 0.85,
  },
  {
    id: 'valley-cottage-garden',
    label: 'Brook Cottage Garden Bench',
    x: -14.8,
    z: 67.2,
    facingYawRad: Math.PI * 0.92,
  },
] as const;

// ── 3. Dynamic Phase 2 Runtime Configuration & Distance Helpers ──────────────────────────────

export interface AbbeyValleyWalkOptions {
  /** True once `CotswoldBrookCottage.glb` is mounted so interior floor & doorway become walkable. */
  readonly cottageInteriorReady?: boolean;
  /** `[0..1]` opening progress of `CottageDoorLeaf` (`>= 0.72` allows walking inside/outside). */
  readonly cottageDoorOpen01?: number;
  /** Optional custom interior bounds parsed from `CotswoldBrookCottage.meta.json`. */
  readonly cottageInteriorBounds?: ValleyBoxCollider2D | null;
  /** Optional interior furniture obstacles parsed from `CotswoldBrookCottage.meta.json`. */
  readonly cottageFurnitureObstacles?: readonly ValleyBoxCollider2D[] | null;
  /** Optional exact sampled bridge deck curve from `WalkableCotswoldBridge.meta.json`. */
  readonly bridgeDeckSamples?: readonly BridgeDeckSample[] | null;
  /** True once `AbbeyValleyProps.glb` well/benches are mounted so Odysseus deflects around them. */
  readonly valleyPropsMounted?: boolean;
}

export type AbbeyValleySurfaceKind = 'flagstone' | 'gravel' | 'grass' | 'bridge' | 'cottage-floor';

export interface AbbeyValleySurfaceSample {
  readonly y: number;
  readonly surface: AbbeyValleySurfaceKind;
  readonly onBridge: boolean;
  readonly insideCottage: boolean;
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
 * Unified Phase 2 walkable ground elevation & surface classifier shared identically by:
 *   • Odysseus's feet (`wizardY`)
 *   • Third-person camera floor clearance guard
 *   • Footstep acoustics & Valley HUD region labels
 *   • Procedural road/footpath geometry generation
 */
export function sampleAbbeyValleySurface(
  x: number,
  z: number,
  opts?: AbbeyValleyWalkOptions
): AbbeyValleySurfaceSample {
  // 1. Inside courtyard flagstones (`z <= 39.20`) -> strictly flat `0.000`
  if (z <= COURTYARD_SOUTH_WALL_Z + 0.2) {
    return { y: 0, surface: 'flagstone', onBridge: false, insideCottage: false };
  }

  // 2. Walkable Brook Cottage Interior (when hero cottage GLB is loaded)
  if (opts?.cottageInteriorReady) {
    const cl = worldToAbbeyCottageLocal(x, z);
    const inInner =
      Math.abs(cl.lx) <= ABBEY_VALLEY_COTTAGE.exteriorHalfX - 0.15 &&
      Math.abs(cl.lz) <= ABBEY_VALLEY_COTTAGE.exteriorHalfZ - 0.05;
    const inDoorThreshold =
      Math.abs(cl.lx) <= ABBEY_VALLEY_COTTAGE.defaultDoorway.maxX + 0.15 &&
      cl.lz >= ABBEY_VALLEY_COTTAGE.exteriorHalfZ - 0.25 &&
      cl.lz <= ABBEY_VALLEY_COTTAGE.exteriorHalfZ + 0.85;
    if (inInner) {
      return {
        y: ABBEY_VALLEY_COTTAGE.baseY,
        surface: 'cottage-floor',
        onBridge: false,
        insideCottage: true,
      };
    }
    if (inDoorThreshold) {
      const groundY = getOuterCountrysideY(x, z) + 0.035;
      const t = smoothstepV01(
        (cl.lz - (ABBEY_VALLEY_COTTAGE.exteriorHalfZ - 0.05)) / 0.85
      );
      return {
        y: lerpV(ABBEY_VALLEY_COTTAGE.baseY, groundY, t),
        surface: t < 0.5 ? 'cottage-floor' : 'gravel',
        onBridge: false,
        insideCottage: false,
      };
    }
  }

  // 3. Walkable Cotswold Stone Brook Bridge (`|lx| <= 5.50`, smooth 2.2m approach ramps)
  const bl = worldToAbbeyBridgeLocal(x, z);
  const absLx = Math.abs(bl.lx);
  const bridgeOuterX = ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM;
  const bridgeHalfW = getAbbeyBridgeInnerHalfWidthZ(bl.lx) + 0.55;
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
      };
    }
    // Smooth ramp blend from natural gravel road up onto bridge threshold (`<= 2.2 m`)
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
    };
  }

  // 4. South Gate Threshold Flagstone -> Gravel Blend (`z = 39.20 .. 41.20`)
  const rawGroundY = getOuterCountrysideY(x, z);
  const laneDist = Math.abs(x - getSouthLaneCenterX(z));
  const onLane = laneDist <= 2.95;
  const onFootpath = !onLane && isNearCottageFootpath(x, z, 1.95);
  const roadCrown = onLane
    ? lerpV(0.056, 0.018, clampV(laneDist / 2.65, 0, 1))
    : onFootpath
      ? 0.036
      : 0.0;

  let y = rawGroundY + roadCrown;
  if (z < COURTYARD_SOUTH_WALL_Z + 2.2 && Math.abs(x) <= 3.4) {
    const thresholdBlend = smoothstepV01((z - (COURTYARD_SOUTH_WALL_Z + 0.2)) / 2.0);
    y = lerpV(0.005, y, thresholdBlend);
  }

  return {
    y,
    surface: onLane || onFootpath ? 'gravel' : 'grass',
    onBridge: false,
    insideCottage: false,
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

export interface AbbeyValleyClampResult {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly returnedToCourtyard: boolean;
  readonly surface: AbbeyValleySurfaceKind;
  readonly onBridge: boolean;
  readonly insideCottage: boolean;
}

/**
 * Clamps Odysseus smoothly across the connected Phase 2 Abbey Valley:
 *   • Two-way passage through the open South Wrought-Iron Vista Gate (`|x| <= 2.05, z ∈ [36.5 .. 43.2]`)
 *   • Winding South Gravel Lane (`z ∈ [39.2 .. 108.0]`)
 *   • Walkable Cotswold Stone Brook Bridge (`(8.089, 81.60)`, open ends, solid side parapets, zero brook wading!)
 *   • Opened west lane fork & cottage footpath through the pasture gate (`(-16.2, 55.8)`)
 *   • Sunlit Brook Cottage meadow yard (`x ∈ [-28.5 .. -10.5], z ∈ [54.5 .. 68.0]`)
 *   • Walkable Brook Cottage interior once `CotswoldBrookCottage.glb` loads & door is open!
 */
export function clampToAbbeyValleyWalkable(
  rawX: number,
  rawZ: number,
  opts?: AbbeyValleyWalkOptions
): AbbeyValleyClampResult {
  // 1. Stepping back north through the open South Gate returns smoothly to the flat Abbey Courtyard!
  if (rawZ <= COURTYARD_SOUTH_WALL_Z - 0.5 && Math.abs(rawX) <= 2.45) {
    const cx = clampV(rawX, -2.05, 2.05);
    return {
      x: cx,
      y: 0,
      z: rawZ,
      returnedToCourtyard: true,
      surface: 'flagstone',
      onBridge: false,
      insideCottage: false,
    };
  }

  // 2. If inside the walkable cottage interior (hero GLB loaded & door open), clamp cleanly inside room/doorway!
  const doorPassable = Boolean(opts?.cottageInteriorReady) && (opts?.cottageDoorOpen01 ?? 0) >= 0.72;
  const cLocalRaw = worldToAbbeyCottageLocal(rawX, rawZ);
  const innerBounds = opts?.cottageInteriorBounds ?? ABBEY_VALLEY_COTTAGE.defaultInteriorBounds;
  const inCottageRoomOrDoor =
    Boolean(opts?.cottageInteriorReady) &&
    ((cLocalRaw.lx >= innerBounds.minX - 0.08 &&
      cLocalRaw.lx <= innerBounds.maxX + 0.08 &&
      cLocalRaw.lz >= innerBounds.minZ - 0.08 &&
      cLocalRaw.lz <= innerBounds.maxZ + 0.08) ||
      (doorPassable &&
        Math.abs(cLocalRaw.lx) <= ABBEY_VALLEY_COTTAGE.defaultDoorway.passHalfX + 0.32 &&
        cLocalRaw.lz >= innerBounds.maxZ - 0.25 &&
        cLocalRaw.lz <= ABBEY_VALLEY_COTTAGE.exteriorHalfZ + ABBEY_VALLEY_COTTAGE.exteriorCollisionMarginM + 0.15));

  if (inCottageRoomOrDoor) {
    let lx = cLocalRaw.lx;
    let lz = cLocalRaw.lz;
    const inDoorBand =
      doorPassable &&
      Math.abs(lx) <= ABBEY_VALLEY_COTTAGE.defaultDoorway.passHalfX + 0.22 &&
      lz >= innerBounds.maxZ - 0.15;
    if (inDoorBand) {
      lx = clampV(lx, -ABBEY_VALLEY_COTTAGE.defaultDoorway.passHalfX, ABBEY_VALLEY_COTTAGE.defaultDoorway.passHalfX);
      lz = Math.max(innerBounds.minZ, lz);
    } else {
      lx = clampV(lx, innerBounds.minX, innerBounds.maxX);
      lz = clampV(lz, innerBounds.minZ, innerBounds.maxZ);
    }
    const furn = opts?.cottageFurnitureObstacles;
    if (furn) {
      for (let i = 0; i < furn.length; i++) {
        const b = furn[i];
        const p = deflectBoxOutside2D(lx, lz, b.minX - 0.38, b.maxX + 0.38, b.minZ - 0.38, b.maxZ + 0.38);
        lx = p.x;
        lz = p.z;
      }
      lx = clampV(lx, innerBounds.minX, innerBounds.maxX);
      if (!inDoorBand) lz = clampV(lz, innerBounds.minZ, innerBounds.maxZ);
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
    };
  }

  // 3. Union of outdoor walkable valley corridors (nearest-point projection prevents ANY T-junction snag!)
  const candidates: Array<{ x: number; z: number; inside: boolean }> = [];

  // 3A. South Gate passage corridor (`|x| <= 2.05, z ∈ [38.2 .. 43.2]`)
  {
    const gx = clampV(rawX, -2.05, 2.05);
    const gz = clampV(rawZ, 38.2, 43.2);
    candidates.push({ x: gx, z: gz, inside: gx === rawX && gz === rawZ });
  }

  // 3B. Winding South Gravel Lane + Walkable Stone Brook Bridge (`z ∈ [41.2 .. ABBEY_VALLEY_MAX_Z]`)
  {
    const bl = worldToAbbeyBridgeLocal(rawX, rawZ);
    const nearBridgeSpan = Math.abs(bl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.6;
    if (nearBridgeSpan) {
      const clampedLx = clampV(bl.lx, -(ABBEY_VALLEY_BRIDGE.halfSpanX + 0.6), ABBEY_VALLEY_BRIDGE.halfSpanX + 0.6);
      const maxLz = getAbbeyBridgeInnerHalfWidthZ(clampedLx) - ABBEY_VALLEY_BRIDGE.actorParapetMarginM;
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
      const halfW = lz >= 103.5 ? 3.2 : 2.75;
      const lx = clampV(rawX, lcx - halfW, lcx + halfW);
      // Do not allow the non-bridge lane candidate to step straight into the brook!
      const brookZ = getOuterMeadowBrookZ(lx);
      let safeZ = lz;
      if (Math.abs(safeZ - brookZ) < ABBEY_VALLEY_BROOK_SAFE_HALF_Z) {
        safeZ = rawZ <= brookZ ? brookZ - ABBEY_VALLEY_BROOK_SAFE_HALF_Z : brookZ + ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
      }
      candidates.push({ x: lx, z: safeZ, inside: lx === rawX && safeZ === rawZ });
    }
  }

  // 3C. Cottage Branch Footpath (`Z = 47` fork -> opened pasture wall -> pasture gate -> cottage yard)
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

  // 3D. Sunlit Brook Cottage Meadow Yard (`x ∈ [-28.4 .. -10.4], z ∈ [54.6 .. brookBank]`)
  {
    const yx = clampV(rawX, -28.4, -10.4);
    const brookMaxZ = getOuterMeadowBrookZ(yx) - ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
    const yz = clampV(rawZ, 54.6, Math.min(68.2, brookMaxZ));
    candidates.push({ x: yx, z: yz, inside: yx === rawX && yz === rawZ });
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

  // 4. Solid exterior deflection around CotswoldBrookCottage / proxy barn (preserving doorway entry when ready & open!)
  {
    const cl = worldToAbbeyCottageLocal(cx, cz);
    const m = ABBEY_VALLEY_COTTAGE.exteriorCollisionMarginM;
    const inOpenDoorway =
      doorPassable &&
      Math.abs(cl.lx) <= ABBEY_VALLEY_COTTAGE.defaultDoorway.passHalfX &&
      cl.lz >= ABBEY_VALLEY_COTTAGE.exteriorHalfZ - 0.15;
    if (!inOpenDoorway) {
      const p = deflectBoxOutside2D(
        cl.lx,
        cl.lz,
        -(ABBEY_VALLEY_COTTAGE.exteriorHalfX + m),
        ABBEY_VALLEY_COTTAGE.exteriorHalfX + m,
        -(ABBEY_VALLEY_COTTAGE.exteriorHalfZ + m),
        ABBEY_VALLEY_COTTAGE.exteriorHalfZ + m
      );
      if (p.x !== cl.lx || p.z !== cl.lz) {
        const wp = abbeyCottageLocalToWorld(p.x, p.z);
        cx = wp.x;
        cz = wp.z;
      }
    }
  }

  // 5. Deflect around outdoor Phase 2 trail props (stone well, fingerpost, brookside benches) when mounted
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
      0.72
    );
    cx = signP.x;
    cz = signP.z;

    for (let i = 0; i < ABBEY_VALLEY_BENCHES.length; i++) {
      const b = ABBEY_VALLEY_BENCHES[i];
      const bp = deflectCircleOutside2D(cx, cz, b.x, b.z, 1.18);
      cx = bp.x;
      cz = bp.z;
    }
  }

  // 6. Final hard brook safety guard: never wade into brook water off the stone bridge!
  const finalBl = worldToAbbeyBridgeLocal(cx, cz);
  const safelyOnBridge =
    Math.abs(finalBl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.5 &&
    Math.abs(finalBl.lz) <=
      getAbbeyBridgeInnerHalfWidthZ(finalBl.lx) - ABBEY_VALLEY_BRIDGE.actorParapetMarginM + 0.12;
  if (!safelyOnBridge) {
    const brookZ = getOuterMeadowBrookZ(cx);
    if (Math.abs(cz - brookZ) < ABBEY_VALLEY_BROOK_SAFE_HALF_Z) {
      cz = rawZ <= brookZ ? brookZ - ABBEY_VALLEY_BROOK_SAFE_HALF_Z : brookZ + ABBEY_VALLEY_BROOK_SAFE_HALF_Z;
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
  const side: 'outside' | 'inside' = cl.lz < ABBEY_VALLEY_COTTAGE.defaultDoorway.zPlane ? 'inside' : 'outside';
  return { near, side, distM };
}

/**
 * Determines which scenic Phase 2 valley sub-region Odysseus is currently exploring for contextual HUD copy.
 */
export function classifyAbbeyValleyRegion(
  x: number,
  z: number,
  opts?: AbbeyValleyWalkOptions
): 'south-gate-lane' | 'cottage-path' | 'brook-cottage-yard' | 'brook-cottage-interior' | 'stone-bridge' | 'south-meadow' {
  const surf = sampleAbbeyValleySurface(x, z, opts);
  if (surf.insideCottage) return 'brook-cottage-interior';
  if (surf.onBridge) return 'stone-bridge';
  if (z > ABBEY_VALLEY_BRIDGE.centerZ + ABBEY_VALLEY_BRIDGE.halfSpanX) return 'south-meadow';
  if (x <= -10.0 && z >= 53.5) return 'brook-cottage-yard';
  if (x <= -2.0 && z >= 45.5 && z <= 60.0) return 'cottage-path';
  return 'south-gate-lane';
}

/**
 * Ensures the third-person camera stays smoothly above undulating valley terrain, bridge ramps,
 * and inside cottage interior bounds with zero underground clipping or wall penetration.
 */
export function applyAbbeyValleyCameraGuard(
  camX: number,
  camY: number,
  camZ: number,
  pivotX: number,
  pivotZ: number,
  opts?: AbbeyValleyWalkOptions
): { x: number; y: number; z: number } {
  let x = clampV(camX, -34.0, 22.0);
  let z = clampV(camZ, COURTYARD_NORTH_WALL_Z + 0.65, ABBEY_VALLEY_MAX_Z + 8.5);
  let y = camY;

  // Keep camera strictly inside interior ceiling & walls when Odysseus is inside Brook Cottage!
  if (opts?.cottageInteriorReady) {
    const pLocal = worldToAbbeyCottageLocal(pivotX, pivotZ);
    const pivotInside =
      Math.abs(pLocal.lx) <= ABBEY_VALLEY_COTTAGE.exteriorHalfX - 0.15 &&
      Math.abs(pLocal.lz) <= ABBEY_VALLEY_COTTAGE.exteriorHalfZ - 0.15;
    if (pivotInside) {
      const cLocal = worldToAbbeyCottageLocal(x, z);
      const b = opts.cottageInteriorBounds ?? ABBEY_VALLEY_COTTAGE.defaultInteriorBounds;
      const clx = clampV(cLocal.lx, b.minX + 0.2, b.maxX - 0.2);
      const clz = clampV(cLocal.lz, b.minZ + 0.2, b.maxZ - 0.2);
      const w = abbeyCottageLocalToWorld(clx, clz);
      x = w.x;
      z = w.z;
      y = clampV(y, ABBEY_VALLEY_COTTAGE.baseY + 0.45, ABBEY_VALLEY_COTTAGE.baseY + 3.45);
      return { x, y, z };
    }
  }

  // Keep outdoor valley camera clear above local ground/bridge elevation (+0.42 m minimum lens clearance)
  if (z > COURTYARD_SOUTH_WALL_Z + 0.1) {
    const groundSurf = sampleAbbeyValleySurface(x, z, opts);
    y = Math.max(y, groundSurf.y + 0.42);
  } else {
    y = Math.max(y, 0.32);
  }
  return { x, y, z };
}

/**
 * Pure check whether `(x, z)` is within the open South Gate pass-through aperture (`|x| <= 2.10 m`).
 */
export function isWithinSouthGatePassageX(x: number): boolean {
  return Math.abs(x) <= SOUTH_GATE_SPEC.openingPlinthSpanM * 0.5 - 0.92; // |x| <= 2.10m (clears open wing tips ±2.155m)
}
