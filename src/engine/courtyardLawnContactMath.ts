/**
 * Pure, zero-DOM-coupled math for the Abbey Courtyard `AbbeyLawnGrass.glb` three-tier
 * opaque instanced lawn and real-time `GrassContact` ground deformation field.
 *
 * Physics parity with `GrassContact.mjs` (metres, seconds, +Y up):
 *   • Elliptical pad falloff: full pressure through 72% radius, smoothstep to 0 at 128%.
 *   • Outward ellipse gradient softened at center (`0.10 / min(rx, rz)`) so blades part
 *     cleanly outward from paws, haunches, and boots with zero center flip.
 *   • Asymmetric exponential response: `tau_press = 0.023 s` (~0.07 s to 95%) when
 *     stepping/pressing down, `tau_recover = 0.18 s` (~0.54 s to 95%) when springing back.
 *   • Exact-zero `RGBA8` packing (`127 / 255` = `0.000000` bend) so hardware linear
 *     filtering works universally across Desktop, iOS Safari, Android, and Fire TV with
 *     zero float-texture extensions and zero resting drift.
 */

import {
  ABBEY_VALLEY_BRIDGE,
  ABBEY_VALLEY_FORK,
  getOuterCountrysideY,
  getOuterMeadowBrookZ,
  getSouthLaneCenterX,
  isInsideBrookCottageFootprint,
  isNearCottageFootpath,
  worldToAbbeyBridgeLocal,
} from './abbeyValleyMath';
import {
  ABBEYFORD_VILLAGE_WALK_BOUNDS,
  isInsideAbbeyfordVillageOccupiedFootprint,
  isOnAbbeyfordVillageGravelPlaza,
} from './abbeyfordVillageMath';
import type { GraphicsQualityTier } from './fireTvProfile';
import {
  CATHEDRAL_PIER_Z_LINES,
  COURTYARD_FOUNTAIN,
  COURTYARD_NORTH_WALL_Z,
  COURTYARD_SOUTH_WALL_Z,
  COURTYARD_TREES,
  COURTYARD_WALL_HALF_X,
} from './greatHallCourtyardMath';
import type {
  PeacockAgentState,
  RabbitAgentState,
  SongbirdAgentState,
  SquirrelAgentState,
} from './greatHallWildlifeMath';

/** World Y elevation of the 4 interior Abbey courtyard lawn ground slabs (metres). */
export const COURTYARD_LAWN_SLAB_Y = -0.018;

/**
 * World Y elevation of `AbbeyLawnGrass.glb` patch instances (metres).
 * Authored roots sit at `localY = -0.003 m`, placing world roots at `-0.019 m` (1 mm cleanly
 * seated inside the `-0.018 m` topsoil slab) while unpressed tips rise to `+0.032 m` around
 * rabbit paws and pressed tips tuck down to `-0.010 m` (strictly below `y = 0` paws/belly!).
 */
export const COURTYARD_LAWN_PATCH_Y = -0.016;

/** Seamless world-space repeat period (metres) of `abbey_lawn_{albedo,normal,orm}`. */
export const ABBEY_LAWN_GROUND_REPEAT_M = 1.2;

/** Maximum encoded horizontal contact bend component magnitude in `G`/`B` channels. */
export const LAWN_CONTACT_MAX_DIR = 1.25;

/** Asymmetric press/recovery time constants matching `GrassContact.mjs` (seconds). */
export const LAWN_CONTACT_TAU_PRESS_SEC = 0.023;
export const LAWN_CONTACT_TAU_RECOVER_SEC = 0.18;

export interface AbbeyLawnPatchTierSpec {
  readonly meshName: 'LawnPatchHero' | 'LawnPatchMid' | 'LawnPatchFar';
  /** Hex-lattice candidate spacing in metres. */
  readonly spacingM: number;
  /** Smooth blade-retraction band `[fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd]` in metres. */
  readonly band: readonly [number, number, number, number];
  /** Clear setback from walkways, walls, buttresses & tree pits so outer blades never clip stone. */
  readonly edgeMarginM: number;
  /** Deterministic PRNG seed per tier so Hero/Mid/Far lattices never lockstep. */
  readonly seed: number;
  /** Hard per-frame visible instance ceiling safeguarding worst-case GPU budgets. */
  readonly maxVisibleInstances: number;
}

export interface AbbeyLawnQualityConfig {
  /** Whether 3D `AbbeyLawnGrass.glb` blade batches mount on this tier (`false` on Lite). */
  readonly enable3DBlades: boolean;
  /** Max texture resolution (px) for `abbey_lawn_albedo.jpg`. */
  readonly groundAlbedoCap: number;
  /** Max texture resolution (px) for `abbey_lawn_normal.png` and `abbey_lawn_orm.jpg` (`0` skips them). */
  readonly groundDetailCap: number;
  /** Sliding world-snapped contact field grid resolution (`0` disables live contact deformation). */
  readonly contactGridSize: number;
  /** Physical width/depth (metres) covered by the sliding contact field window around camera focus. */
  readonly contactSpanM: number;
  readonly tiers: readonly AbbeyLawnPatchTierSpec[];
}

export function getAbbeyLawnQualityConfig(tier: GraphicsQualityTier): AbbeyLawnQualityConfig {
  if (tier === 'lite') {
    return {
      enable3DBlades: false,
      groundAlbedoCap: 512,
      groundDetailCap: 0,
      contactGridSize: 0,
      contactSpanM: 0,
      tiers: [],
    };
  }
  if (tier === 'balanced') {
    return {
      enable3DBlades: true,
      groundAlbedoCap: 512,
      groundDetailCap: 512,
      contactGridSize: 128,
      contactSpanM: 4.48, // 3.5 cm/texel
      tiers: [
        {
          meshName: 'LawnPatchHero',
          spacingM: 0.30,
          band: [-2.0, -1.0, 1.75, 2.5],
          edgeMarginM: 0.24,
          seed: 1827,
          maxVisibleInstances: 110,
        },
        {
          meshName: 'LawnPatchMid',
          spacingM: 0.56,
          band: [1.75, 2.5, 8.5, 11.8],
          edgeMarginM: 0.40,
          seed: 2254,
          maxVisibleInstances: 260,
        },
        {
          meshName: 'LawnPatchFar',
          spacingM: 0.88,
          band: [8.5, 11.8, 17.5, 23.5],
          edgeMarginM: 0.55,
          seed: 2681,
          maxVisibleInstances: 280,
        },
      ],
    };
  }
  if (tier === 'high') {
    return {
      enable3DBlades: true,
      groundAlbedoCap: 1024,
      groundDetailCap: 512,
      contactGridSize: 192,
      contactSpanM: 5.76, // 3.0 cm/texel
      tiers: [
        {
          meshName: 'LawnPatchHero',
          spacingM: 0.25,
          band: [-2.0, -1.0, 2.25, 3.15],
          edgeMarginM: 0.24,
          seed: 1827,
          maxVisibleInstances: 190,
        },
        {
          meshName: 'LawnPatchMid',
          spacingM: 0.49,
          band: [2.25, 3.15, 10.8, 14.5],
          edgeMarginM: 0.40,
          seed: 2254,
          maxVisibleInstances: 440,
        },
        {
          meshName: 'LawnPatchFar',
          spacingM: 0.78,
          band: [10.8, 14.5, 21.5, 28.5],
          edgeMarginM: 0.55,
          seed: 2681,
          maxVisibleInstances: 420,
        },
      ],
    };
  }
  // Desktop Ultra — lush close-up meadow carpet at rabbit paw height & smooth horizon blend
  return {
    enable3DBlades: true,
    groundAlbedoCap: 1024,
    groundDetailCap: 1024,
    contactGridSize: 256,
    contactSpanM: 6.40, // 2.5 cm/texel
    tiers: [
      {
        meshName: 'LawnPatchHero',
        spacingM: 0.21,
        band: [-2.0, -1.0, 2.65, 3.65],
        edgeMarginM: 0.24,
        seed: 1827,
        maxVisibleInstances: 320,
      },
      {
        meshName: 'LawnPatchMid',
        spacingM: 0.44,
        band: [2.65, 3.65, 13.0, 17.0],
        edgeMarginM: 0.40,
        seed: 2254,
        maxVisibleInstances: 680,
      },
      {
        meshName: 'LawnPatchFar',
        spacingM: 0.72,
        band: [13.0, 17.0, 25.0, 33.0],
        edgeMarginM: 0.55,
        seed: 2681,
        maxVisibleInstances: 620,
      },
    ],
  };
}

/**
 * Exact interior Abbey Courtyard open lawn mask spanning all 4 sides of the Great Hall
 * (South flanking lawns, East/West cathedral flank bays, Outer East/West abbey wall strips,
 * South gate corner lawns, and North Apse perimeter orchard lawn).
 *
 * Strictly excludes the Great Hall footprint, flying buttresses, South entrance porch,
 * all Cotswold flagstone walkways, raised octagonal Fountain Plaza, North bench alcove,
 * all gravel parterre beds, stone tree pits, and everything outside the 4 abbey walls.
 */
export function isPointOnInteriorCourtyardLawn(
  x: number,
  z: number,
  edgeMarginM = 0
): boolean {
  const m = Math.max(0, edgeMarginM);
  // 1. Strictly inside the 4 abbey perimeter walls
  if (Math.abs(x) > COURTYARD_WALL_HALF_X - 0.14 - m) return false;
  if (z > COURTYARD_SOUTH_WALL_Z - 0.14 - m) return false;
  if (z < COURTYARD_NORTH_WALL_Z + 0.14 + m) return false;

  const ax = Math.abs(x);
  // 2. Skip inside Great Hall nave/aisles & flying buttress plinths
  if (ax < 12.36 + m && z > -35.55 - m && z < 4.45 + m) return false;
  if (ax < 14.48 + m && z > -35.4 - m && z < 5.55 + m) {
    for (let i = 0; i < CATHEDRAL_PIER_Z_LINES.length; i++) {
      if (Math.abs(z - CATHEDRAL_PIER_Z_LINES[i]) < 0.88 + m) return false;
    }
    if (ax < 12.36 + m) return false;
  }

  // 3. Skip South Entrance Porch & South Belfry Tower corner buttresses
  if (ax < 6.0 + m && z > 3.6 - m && z < 9.35 + m) return false;
  if (ax > 7.1 - m && ax < 13.0 + m && z > 3.4 - m && z < 5.65 + m) return false;

  // 4. Skip all Cotswold flagstone walkways, North Bench Stone Alcove & octagonal Fountain Plaza
  if (ax <= 3.42 + m && z >= 9.0 - m && z <= 39.4 + m) return false;
  if (z >= 17.55 - m && z <= 22.45 + m && ax <= 21.0 + m) return false;
  if (Math.hypot(x - COURTYARD_FOUNTAIN.x, z - COURTYARD_FOUNTAIN.z) <= 7.25 + m) return false;
  if (ax >= 14.58 - m && ax <= 18.42 + m && z >= -43.45 - m && z <= 36.45 + m) return false;
  if (ax <= 18.42 + m && z >= -43.45 - m && z <= -38.98 + m) return false;
  if (ax <= 1.88 + m && z >= -44.45 - m && z <= -43.0 + m) return false;
  if (ax <= 18.42 + m && z >= 32.58 - m && z <= 36.45 + m) return false;

  // 5. Skip gravel parterre quadrants & North Apse gravel
  if (ax >= 3.2 - m && ax <= 14.8 + m && z >= 9.2 - m && z <= 32.8 + m) return false;
  if (ax <= 14.8 + m && z >= -39.2 - m && z <= -35.3 + m) return false;

  // 6. Skip circular stone tree pits
  for (let i = 0; i < COURTYARD_TREES.length; i++) {
    const t = COURTYARD_TREES[i];
    const pitR = (t.kind === 'oak' ? 1.08 : 0.68) + 0.08 + m;
    if (Math.hypot(x - t.x, z - t.z) < pitR) return false;
  }

  return true;
}

export interface LawnPatchPlacement {
  readonly x: number;
  readonly z: number;
  readonly yawRad: number;
  /** Optional world Y elevation (defaults to flat courtyard `COURTYARD_LAWN_PATCH_Y`). */
  readonly y?: number;
  /** Optional unit terrain normal for sloped Abbey Valley hillsides (defaults to `(0, 1, 0)`). */
  readonly nx?: number;
  readonly ny?: number;
  readonly nz?: number;
}

/**
 * Walkable Abbey Valley & Abbeyford Village Green meadow mask south of the Abbey perimeter wall
 * (`z = 39.3..172.0m`, `x = -34..+33m`), cleanly excluding the South Gravel Lane, roadside dry-stone
 * walls, Brook Cottage footprint & porch apron, cottage gravel footpath, Stone Brook Bridge,
 * Cotswold Meadow Brook channel & pebble banks, well, fingerpost plinth, Abbeyford Village Green
 * gravel plaza, The Sun & Owl Inn, all village cottages/barn/lychgate/walls/cart/trough.
 */
export function isPointOnAbbeyValleyMeadowLawn(
  x: number,
  z: number,
  edgeMarginM = 0
): boolean {
  const m = Math.max(0, edgeMarginM);
  if (z < COURTYARD_SOUTH_WALL_Z + 0.72 + m || z > ABBEYFORD_VILLAGE_WALK_BOUNDS.maxZ + 2.2 - m) {
    return false;
  }
  const maxXHere = z >= 120.0 ? 33.2 : 24.0;
  if (x < -34.0 + m || x > maxXHere - m) return false;

  // 1. Exclude South Gravel Lane (`z <= 159.0`) & both flanking dry-stone roadside walls (`z <= 125.0`)
  const laneCx = getSouthLaneCenterX(z);
  const absFromLane = Math.abs(x - laneCx);
  if (z <= 159.0 && absFromLane < 2.48 + m) return false;
  if (z <= 125.0) {
    const wallOff = 3.65 + Math.sin(z * 0.08) * 0.24;
    const inWestWallGap =
      x < laneCx &&
      z > ABBEY_VALLEY_FORK.westLaneWallGapMinZ - 0.3 &&
      z < ABBEY_VALLEY_FORK.westLaneWallGapMaxZ + 0.3;
    if (!inWestWallGap && Math.abs(absFromLane - wallOff) < 0.34 + m) return false;
  }

  // 2. Exclude Cotswold Meadow Brook water channel & wet pebble banks
  const brookZ = getOuterMeadowBrookZ(x);
  if (Math.abs(z - brookZ) < 2.08 + m) return false;

  // 3. Exclude Walkable Stone Brook Bridge road deck & wing walls
  if (z > 69.0 && z < 93.0) {
    const bl = worldToAbbeyBridgeLocal(x, z);
    if (Math.abs(bl.lx) < ABBEY_VALLEY_BRIDGE.halfSpanX + 0.72 + m && Math.abs(bl.lz) < 3.35 + m) {
      return false;
    }
  }

  // 4. Exclude Cottage gravel footpath & Brook Cottage masonry footprint + front porch apron
  if (z > COURTYARD_SOUTH_WALL_Z + 2.5 && z < 76.0 && isNearCottageFootpath(x, z, 1.12 + m)) {
    return false;
  }
  if (z > 52.0 && z < 74.0 && isInsideBrookCottageFootprint(x, z, 0.28 + m)) return false;

  // 5. Exclude Cottage Stone Well & Fork Fingerpost plinth
  if (
    Math.hypot(x - ABBEY_VALLEY_FORK.cottageWellPos[0], z - ABBEY_VALLEY_FORK.cottageWellPos[1]) <
    0.96 + m
  ) {
    return false;
  }
  if (
    Math.hypot(x - ABBEY_VALLEY_FORK.fingerpostPos[0], z - ABBEY_VALLEY_FORK.fingerpostPos[1]) <
    0.58 + m
  ) {
    return false;
  }

  // 6. Exclude StrawberryPatch.glb mulched garden beds west of South Gravel Lane (`X ∈ [-9.6..2.6], Z ∈ [91.0..109.2]`)
  if (x >= -9.6 - m && x <= 2.6 + m && z >= 91.0 - m && z <= 109.2 + m) {
    return false;
  }

  // 7. Exclude Abbeyford Village Green gravel plaza, The Sun & Owl Inn, cottages, barn, lychgate, cart, trough & dry-stone walls
  if (z >= 123.0) {
    if (isOnAbbeyfordVillageGravelPlaza(x, z, 0.14 + m)) return false;
    if (isInsideAbbeyfordVillageOccupiedFootprint(x, z, 0.24 + m)) return false;
  }

  return true;
}

export interface AbbeyValleyLawnScatterStepper {
  readonly done: boolean;
  /** Generates up to `maxRows` lattice rows (or stops early when `budgetMs` elapses), appending into `out`. */
  stepRows: (out: LawnPatchPlacement[], maxRows?: number, budgetMs?: number) => number;
}

/**
 * Deterministic incremental row stepper for Abbey Valley & Abbeyford Village Green meadows so
 * the WebGL stage can slice 3D lawn construction into `< 3.5 ms` chunks without ever freezing a frame!
 */
export function createAbbeyValleyMeadowLawnScatterStepper(
  spacingM: number,
  edgeMarginM: number,
  seed: number
): AbbeyValleyLawnScatterStepper {
  if (!(spacingM > 0 && Number.isFinite(spacingM))) {
    return { done: true, stepRows: () => 0 };
  }
  const stepM = spacingM * 1.06;
  let s = (seed ^ 0x5f3759df) >>> 0;
  const nextRand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const x0 = -33.6;
  const x1 = 33.0;
  const z0 = COURTYARD_SOUTH_WALL_Z + 0.8;
  const z1 = ABBEYFORD_VILLAGE_WALK_BOUNDS.maxZ + 1.8;
  const dz = stepM * 0.8660254;
  const eps = 0.25;
  let row = 0;
  let z = z0;
  let isDone = false;

  return {
    get done() {
      return isDone;
    },
    stepRows: (out: LawnPatchPlacement[], maxRows = Infinity, budgetMs = Infinity): number => {
      if (isDone) return 0;
      const startMs =
        budgetMs < Infinity && typeof performance !== 'undefined' ? performance.now() : 0;
      let added = 0;
      let rowsProcessed = 0;
      while (z < z1 && rowsProcessed < maxRows) {
        const xOffset = (row & 1) * stepM * 0.5;
        for (let x = x0 + xOffset; x < x1; x += stepM) {
          const px = x + stepM * (nextRand() - 0.5) * 0.42;
          const pz = z + stepM * (nextRand() - 0.5) * 0.42;
          const yawRad = nextRand() * Math.PI * 2;
          if (!isPointOnAbbeyValleyMeadowLawn(px, pz, edgeMarginM)) continue;
          const cy = getOuterCountrysideY(px, pz);
          const dhdx = (getOuterCountrysideY(px + eps, pz) - getOuterCountrysideY(px - eps, pz)) / (2 * eps);
          const dhdz = (getOuterCountrysideY(px, pz + eps) - getOuterCountrysideY(px, pz - eps)) / (2 * eps);
          const invLen = 1 / Math.hypot(-dhdx, 1, -dhdz);
          out.push({
            x: px,
            z: pz,
            yawRad,
            y: cy - 0.004,
            nx: -dhdx * invLen,
            ny: invLen,
            nz: -dhdz * invLen,
          });
          added++;
        }
        z += dz;
        row++;
        rowsProcessed++;
        if (
          budgetMs < Infinity &&
          typeof performance !== 'undefined' &&
          performance.now() - startMs >= budgetMs
        ) {
          break;
        }
      }
      if (z >= z1) {
        isDone = true;
      }
      return added;
    },
  };
}

/**
 * Deterministic jittered hexagonal lattice scatter over the walkable Abbey Valley & Abbeyford
 * Village Green meadows (`[-34..+33] × [39.3..172.0]`), seated cleanly on `getOuterCountrysideY`
 * with terrain-normal tilt so 3D `AbbeyLawnGrass.glb` blades hug rolling Cotswold slopes seamlessly!
 */
export function scatterAbbeyValleyMeadowLawnPatches(
  spacingM: number,
  edgeMarginM: number,
  seed: number
): LawnPatchPlacement[] {
  const out: LawnPatchPlacement[] = [];
  const stepper = createAbbeyValleyMeadowLawnScatterStepper(spacingM, edgeMarginM, seed);
  stepper.stepRows(out, Infinity, Infinity);
  return out;
}

/**
 * Deterministic jittered hexagonal lattice scatter over the entire walled courtyard lawn
 * (`[-21..+21] × [-46.5..+39]`), keeping only placements inside `isPointOnInteriorCourtyardLawn`.
 */
export function scatterInteriorCourtyardLawnPatches(
  spacingM: number,
  edgeMarginM: number,
  seed: number
): LawnPatchPlacement[] {
  if (!(spacingM > 0 && Number.isFinite(spacingM))) return [];
  let s = seed >>> 0;
  const nextRand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const x0 = -(COURTYARD_WALL_HALF_X - 0.14);
  const x1 = COURTYARD_WALL_HALF_X - 0.14;
  const z0 = COURTYARD_NORTH_WALL_Z + 0.14;
  const z1 = COURTYARD_SOUTH_WALL_Z - 0.14;
  const dz = spacingM * 0.8660254;
  const out: LawnPatchPlacement[] = [];
  let row = 0;
  for (let z = z0; z < z1; z += dz, row++) {
    const xOffset = (row & 1) * spacingM * 0.5;
    for (let x = x0 + xOffset; x < x1; x += spacingM) {
      const px = x + spacingM * (nextRand() - 0.5) * 0.38;
      const pz = z + spacingM * (nextRand() - 0.5) * 0.38;
      const yawRad = nextRand() * Math.PI * 2;
      if (isPointOnInteriorCourtyardLawn(px, pz, edgeMarginM)) {
        out.push({ x: px, z: pz, yawRad });
      }
    }
  }
  return out;
}

/** Grounded elliptical contact footprint pressing grass blades & casting soft belly/foot AO. */
export interface LawnContactPad {
  /** World X center (metres). */
  x: number;
  /** World Z center (metres). */
  z: number;
  /** Local X half-axis length (metres). */
  rx: number;
  /** Local Z half-axis length (metres). */
  rz: number;
  /** Ellipse orientation in radians (`yaw` rotating `+X` toward `+Z`, matching `GrassContact.mjs`). */
  yaw: number;
  /** Compression strength (`0..1`). */
  strength: number;
  /** Soft root/belly ambient occlusion darkening (`0..1`). */
  shadow: number;
}

export interface LawnContactActorsSnapshot {
  readonly rabbits?: readonly RabbitAgentState[];
  readonly squirrels?: readonly SquirrelAgentState[];
  readonly peacock?: PeacockAgentState | null;
  readonly songbirds?: readonly SongbirdAgentState[];
  readonly odysseus?: {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly yawRad: number;
    readonly isMoving: boolean;
    readonly isSeated: boolean;
    readonly walkPhaseSec: number;
  } | null;
}

/**
 * Transforms an actor-local `(lx, lz)` offset (Three.js right-handed `rotation.y = yawRad`,
 * `-Z` canonical forward) into world `(wx, wz)`.
 */
function localToWorldXZ(
  originX: number,
  originZ: number,
  yawRad: number,
  lx: number,
  lz: number
): [number, number] {
  const c = Math.cos(yawRad);
  const s = Math.sin(yawRad);
  return [originX + lx * c + lz * s, originZ - lx * s + lz * c];
}

/**
 * Derives grounded contact ellipses for every wildlife actor and Odysseus on the courtyard lawn.
 * Exact Rabbit paw coordinates match `public/assets/models/wildlife/Rabbit.glb` rest bone chain:
 *   `Rb_ForepawL/R = (±0.040, -0.131)`, `Rb_HindpawL/R = (±0.059, +0.047)`.
 */
export function buildCourtyardLawnContactPads(
  actors: LawnContactActorsSnapshot,
  out: LawnContactPad[] = []
): LawnContactPad[] {
  out.length = 0;

  // 1. Rabbits — exact paw & resting belly/haunch contact pads
  if (actors.rabbits) {
    for (let i = 0; i < actors.rabbits.length; i++) {
      const rb = actors.rabbits[i];
      if (rb.y > 0.08) continue;
      const sc = rb.scale > 0 ? rb.scale : 1.0;
      // Convert Three.js `rotation.y` (`+X` toward `-Z`) to `GrassContact` yaw (`+X` toward `+Z`)
      const ellipseYaw = -rb.yawRad;

      if (rb.state === 'loaf-rest') {
        // Cozy tucked belly/haunch nest flattening the grass cleanly beneath the resting rabbit
        const [bx, bz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, 0, -0.015 * sc);
        out.push({
          x: bx,
          z: bz,
          rx: 0.095 * sc,
          rz: 0.145 * sc,
          yaw: ellipseYaw,
          strength: 0.92,
          shadow: 0.82,
        });
        continue;
      }

      if (rb.state === 'stand-alert') {
        // Forepaws lifted off the grass; weight shifts cleanly onto both hind paws
        for (const side of [-1, 1] as const) {
          const [hx, hz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, side * 0.059 * sc, 0.047 * sc);
          out.push({
            x: hx,
            z: hz,
            rx: 0.028 * sc,
            rz: 0.050 * sc,
            yaw: ellipseYaw,
            strength: 1.0,
            shadow: 0.55,
          });
        }
        continue;
      }

      if (rb.state === 'hop' || rb.state === 'bound-run') {
        // Rhythmic gait cycle: hind & forepaws press strongly during stance, lift during airborne arc
        const freq = rb.state === 'bound-run' ? 2.6 : 1.85;
        const phase = (rb.clipTimeSec * freq) % 1;
        // Forepaws touch down around `phase ∈ [0.0..0.42]`, hind paws drive off `phase ∈ [0.30..0.72]`
        const foreGround = phase < 0.48 ? Math.sin((phase / 0.48) * Math.PI) : 0;
        const hindGround =
          phase >= 0.28 && phase < 0.80 ? Math.sin(((phase - 0.28) / 0.52) * Math.PI) : 0;
        if (hindGround > 0.12) {
          for (const side of [-1, 1] as const) {
            const [hx, hz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, side * 0.059 * sc, 0.047 * sc);
            out.push({
              x: hx,
              z: hz,
              rx: 0.028 * sc,
              rz: 0.050 * sc,
              yaw: ellipseYaw,
              strength: Math.min(1, 0.55 + 0.55 * hindGround),
              shadow: 0.42 * hindGround,
            });
          }
        }
        if (foreGround > 0.12) {
          for (const side of [-1, 1] as const) {
            const [fx, fz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, side * 0.040 * sc, -0.131 * sc);
            out.push({
              x: fx,
              z: fz,
              rx: 0.022 * sc,
              rz: 0.028 * sc,
              yaw: ellipseYaw,
              strength: Math.min(1, 0.48 + 0.52 * foreGround),
              shadow: 0.34 * foreGround,
            });
          }
        }
        // Soft moving body ambient shade directly beneath rabbit torso
        const [tx, tz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, 0, -0.02 * sc);
        out.push({
          x: tx,
          z: tz,
          rx: 0.075 * sc,
          rz: 0.115 * sc,
          yaw: ellipseYaw,
          strength: 0.18,
          shadow: 0.45,
        });
        continue;
      }

      // Resting/grazing/nibbling/grooming/idle: all 4 paws grounded + cozy haunch cushion
      for (const side of [-1, 1] as const) {
        const [hx, hz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, side * 0.059 * sc, 0.047 * sc);
        out.push({
          x: hx,
          z: hz,
          rx: 0.028 * sc,
          rz: 0.048 * sc,
          yaw: ellipseYaw,
          strength: 1.0,
          shadow: 0.52,
        });
        const [fx, fz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, side * 0.040 * sc, -0.131 * sc);
        out.push({
          x: fx,
          z: fz,
          rx: 0.022 * sc,
          rz: 0.026 * sc,
          yaw: ellipseYaw,
          strength: 0.88,
          shadow: 0.44,
        });
      }
      const [bx, bz] = localToWorldXZ(rb.x, rb.z, rb.yawRad, 0, 0.005 * sc);
      out.push({
        x: bx,
        z: bz,
        rx: 0.075 * sc,
        rz: 0.095 * sc,
        yaw: ellipseYaw,
        strength: 0.62,
        shadow: 0.68,
      });
    }
  }

  // 2. Grounded Squirrels (strictly skip squirrels climbing trunks or perched in oak canopies!)
  if (actors.squirrels) {
    for (let i = 0; i < actors.squirrels.length; i++) {
      const sq = actors.squirrels[i];
      if (sq.y > 0.08) continue;
      const sc = sq.scale > 0 ? sq.scale : 1.5;
      const ellipseYaw = -sq.yawRad;
      const [cx, cz] = localToWorldXZ(sq.x, sq.z, sq.yawRad, 0, 0.01 * sc);
      out.push({
        x: cx,
        z: cz,
        rx: 0.046 * sc,
        rz: 0.074 * sc,
        yaw: ellipseYaw,
        strength: 0.78,
        shadow: 0.48,
      });
    }
  }

  // 3. Indian Peacock (grounded outside Great Hall — twin feet + sweeping train brush)
  if (actors.peacock && actors.peacock.y <= 0.08 && actors.peacock.z > 3.9) {
    const pk = actors.peacock;
    const ellipseYaw = -pk.yawRad;
    for (const side of [-1, 1] as const) {
      const [fx, fz] = localToWorldXZ(pk.x, pk.z, pk.yawRad, side * 0.075, -0.02);
      out.push({
        x: fx,
        z: fz,
        rx: 0.055,
        rz: 0.075,
        yaw: ellipseYaw,
        strength: 0.92,
        shadow: 0.56,
      });
    }
    if (pk.state !== 'fan-idle' && pk.state !== 'fan-open') {
      // Lowered emerald train softly brushes the blades behind the peacock (`+Z` local is behind!)
      const [tx, tz] = localToWorldXZ(pk.x, pk.z, pk.yawRad, 0, 0.48);
      out.push({
        x: tx,
        z: tz,
        rx: 0.14,
        rz: 0.34,
        yaw: ellipseYaw,
        strength: 0.36,
        shadow: 0.38,
      });
    }
  }

  // 4. Grounded Robins (worm hunting / lawn foraging)
  if (actors.songbirds) {
    for (let i = 0; i < actors.songbirds.length; i++) {
      const b = actors.songbirds[i];
      if (b.y > 0.06 || b.isInsideCathedral) continue;
      out.push({
        x: b.x,
        z: b.z,
        rx: 0.036,
        rz: 0.042,
        yaw: -b.yawRad,
        strength: 0.65,
        shadow: 0.35,
      });
    }
  }

  // 5. Odysseus boots when walking or standing on the courtyard, valley, or village lawn
  if (actors.odysseus && !actors.odysseus.isSeated && actors.odysseus.z > 3.9) {
    const od = actors.odysseus;
    const localGroundY = od.z > COURTYARD_SOUTH_WALL_Z ? getOuterCountrysideY(od.x, od.z) : 0;
    if (Math.abs(od.y - localGroundY) < 0.28) {
      const ellipseYaw = -od.yawRad;
      const stride = od.isMoving ? Math.sin(od.walkPhaseSec * 6.4) : 0;
      const leftZ = stride * 0.22;
      const rightZ = -stride * 0.22;
      const leftWeight = od.isMoving ? 0.55 + 0.45 * Math.max(0, -Math.cos(od.walkPhaseSec * 6.4)) : 1.0;
      const rightWeight = od.isMoving ? 0.55 + 0.45 * Math.max(0, Math.cos(od.walkPhaseSec * 6.4)) : 1.0;
      const [lx, lz] = localToWorldXZ(od.x, od.z, od.yawRad, -0.13, leftZ);
      const [rx, rz] = localToWorldXZ(od.x, od.z, od.yawRad, 0.13, rightZ);
      out.push({
        x: lx,
        z: lz,
        rx: 0.09,
        rz: 0.16,
        yaw: ellipseYaw,
        strength: leftWeight,
        shadow: 0.62,
      });
      out.push({
        x: rx,
        z: rz,
        rx: 0.09,
        rz: 0.16,
        yaw: ellipseYaw,
        strength: rightWeight,
        shadow: 0.62,
      });
    }
  }

  return out;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/**
 * Exact-zero RGBA8 packing helper:
 *   `0.0` encodes to byte `127`, `±LAWN_CONTACT_MAX_DIR` encodes to `254` / `0`.
 *   GLSL decode: `(sample.gb * (255.0 / 127.0) - 1.0) * LAWN_CONTACT_MAX_DIR` -> exact `0.0` at rest!
 */
export function encodeContactDirByte(dirComponent: number): number {
  const norm = Math.max(-1, Math.min(1, dirComponent / LAWN_CONTACT_MAX_DIR));
  return Math.round(127 + norm * 127);
}

export function decodeContactDirByte(byteVal: number): number {
  return ((byteVal / 255) * (255 / 127) - 1) * LAWN_CONTACT_MAX_DIR;
}

/**
 * World-snapped sliding local contact grid running the exact `GrassContact.mjs` asymmetric
 * exponential integrator (`tau_press = 0.023 s`, `tau_recover = 0.18 s`) over a sparse active
 * set so per-frame CPU work stays `< 0.15 ms` while keeping razor-sharp 2.5 cm pawprint trails!
 */
export class CourtyardLawnContactField {
  readonly size: number;
  readonly spanM: number;
  readonly texelSizeM: number;
  readonly rgba: Uint8Array;

  private readonly pressure: Float32Array;
  private readonly dx: Float32Array;
  private readonly dz: Float32Array;
  private readonly shadow: Float32Array;
  private readonly tmpPressure: Float32Array;
  private readonly tmpDx: Float32Array;
  private readonly tmpDz: Float32Array;
  private readonly tmpShadow: Float32Array;

  // Per-frame pad accumulation scratch buffers (zero allocations per frame)
  private readonly peakBuf: Float32Array;
  private readonly weightBuf: Float32Array;
  private readonly sumXBuf: Float32Array;
  private readonly sumZBuf: Float32Array;
  private readonly shadowTargetBuf: Float32Array;
  private readonly touchedMark: Uint32Array;
  private readonly activeMark: Uint8Array;
  private activeCells: Int32Array;
  private activeCount = 0;
  private nextActiveCells: Int32Array;
  private touchedCells: Int32Array;
  private touchedCount = 0;
  private frameStamp = 1;

  private originCellX = 0;
  private originCellZ = 0;
  private initialized = false;
  private dirty = true;

  constructor(size: number, spanM: number) {
    this.size = Math.max(8, Math.floor(size));
    this.spanM = Math.max(1, spanM);
    this.texelSizeM = this.spanM / this.size;
    const total = this.size * this.size;
    this.rgba = new Uint8Array(total * 4);
    this.pressure = new Float32Array(total);
    this.dx = new Float32Array(total);
    this.dz = new Float32Array(total);
    this.shadow = new Float32Array(total);
    this.tmpPressure = new Float32Array(total);
    this.tmpDx = new Float32Array(total);
    this.tmpDz = new Float32Array(total);
    this.tmpShadow = new Float32Array(total);

    this.peakBuf = new Float32Array(total);
    this.weightBuf = new Float32Array(total);
    this.sumXBuf = new Float32Array(total);
    this.sumZBuf = new Float32Array(total);
    this.shadowTargetBuf = new Float32Array(total);
    this.touchedMark = new Uint32Array(total);
    this.activeMark = new Uint8Array(total);
    this.activeCells = new Int32Array(total);
    this.nextActiveCells = new Int32Array(total);
    this.touchedCells = new Int32Array(total);

    this.resetToRest();
  }

  /** World X of the window's minimum-U edge (`minX`). */
  get minX(): number {
    return this.originCellX * this.texelSizeM;
  }

  /** World Z of the window's minimum-V edge (`minZ`). */
  get minZ(): number {
    return this.originCellZ * this.texelSizeM;
  }

  /** Returns `true` if `rgba` changed since the previous `clearDirty()` call. */
  get isDirty(): boolean {
    return this.dirty;
  }

  clearDirty(): void {
    this.dirty = false;
  }

  /** Number of currently non-zero active/recovering cells (useful for diagnostics & tests). */
  get activeCellCount(): number {
    return this.activeCount;
  }

  resetToRest(): void {
    this.pressure.fill(0);
    this.dx.fill(0);
    this.dz.fill(0);
    this.shadow.fill(0);
    this.activeMark.fill(0);
    this.activeCount = 0;
    const rgba = this.rgba;
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 0;
      rgba[i + 1] = 127;
      rgba[i + 2] = 127;
      rgba[i + 3] = 0;
    }
    this.dirty = true;
  }

  /**
   * Recenters the window around `(focusX, focusZ)` snapped to exact integer texel steps,
   * shifting persistent float state with ZERO resampling blur!
   */
  recenter(focusX: number, focusZ: number): void {
    const targetOriginX = Math.round(focusX / this.texelSizeM - this.size * 0.5);
    const targetOriginZ = Math.round(focusZ / this.texelSizeM - this.size * 0.5);
    if (!this.initialized) {
      this.originCellX = targetOriginX;
      this.originCellZ = targetOriginZ;
      this.initialized = true;
      this.dirty = true;
      return;
    }
    const shiftX = targetOriginX - this.originCellX;
    const shiftZ = targetOriginZ - this.originCellZ;
    if (shiftX === 0 && shiftZ === 0) return;

    this.originCellX = targetOriginX;
    this.originCellZ = targetOriginZ;

    if (this.activeCount === 0) {
      return;
    }

    const N = this.size;
    if (Math.abs(shiftX) >= N || Math.abs(shiftZ) >= N) {
      this.resetToRest();
      return;
    }

    // Shift only active cells via scratch buffers (O(activeCount) — zero full-grid clear needed!)
    const nextActive = this.nextActiveCells;
    let nextCount = 0;
    for (let k = 0; k < this.activeCount; k++) {
      const oldIdx = this.activeCells[k];
      const ox = oldIdx % N;
      const oz = (oldIdx - ox) / N;
      const nx = ox - shiftX;
      const nz = oz - shiftZ;

      const p = this.pressure[oldIdx];
      const vx = this.dx[oldIdx];
      const vz = this.dz[oldIdx];
      const sh = this.shadow[oldIdx];

      this.pressure[oldIdx] = 0;
      this.dx[oldIdx] = 0;
      this.dz[oldIdx] = 0;
      this.shadow[oldIdx] = 0;
      this.activeMark[oldIdx] = 0;
      const o4 = oldIdx * 4;
      this.rgba[o4] = 0;
      this.rgba[o4 + 1] = 127;
      this.rgba[o4 + 2] = 127;
      this.rgba[o4 + 3] = 0;

      if (nx >= 0 && nx < N && nz >= 0 && nz < N) {
        const newIdx = nz * N + nx;
        this.tmpPressure[newIdx] = p;
        this.tmpDx[newIdx] = vx;
        this.tmpDz[newIdx] = vz;
        this.tmpShadow[newIdx] = sh;
        nextActive[nextCount++] = newIdx;
      }
    }

    for (let k = 0; k < nextCount; k++) {
      const idx = nextActive[k];
      const p = this.tmpPressure[idx];
      const vx = this.tmpDx[idx];
      const vz = this.tmpDz[idx];
      const sh = this.tmpShadow[idx];
      this.pressure[idx] = p;
      this.dx[idx] = vx;
      this.dz[idx] = vz;
      this.shadow[idx] = sh;
      this.activeMark[idx] = 1;
      const o4 = idx * 4;
      this.rgba[o4] = Math.round(clamp01(p) * 255);
      this.rgba[o4 + 1] = encodeContactDirByte(vx);
      this.rgba[o4 + 2] = encodeContactDirByte(vz);
      this.rgba[o4 + 3] = Math.round(clamp01(sh) * 255);
    }

    const swap = this.activeCells;
    this.activeCells = nextActive;
    this.nextActiveCells = swap;
    this.activeCount = nextCount;
    this.dirty = true;
  }

  /**
   * Steps all active & pad-overlapped cells by `dtSec` using `GrassContact.mjs`'s exact
   * ellipse falloff, outward gradient, and asymmetric exponential blend.
   */
  step(
    focusX: number,
    focusZ: number,
    pads: readonly LawnContactPad[],
    dtSec: number
  ): void {
    this.recenter(focusX, focusZ);
    if (!(dtSec > 0)) return;
    const dt = Math.min(0.1, dtSec);
    const N = this.size;
    const h = this.texelSizeM;
    const minX = this.minX;
    const minZ = this.minZ;

    this.frameStamp++;
    if (this.frameStamp >= 0x7fffffff) {
      this.touchedMark.fill(0);
      this.frameStamp = 1;
    }
    const stamp = this.frameStamp;
    this.touchedCount = 0;

    // 1. Rasterize only each pad's tight 128% outer-falloff AABB
    for (let pi = 0; pi < pads.length; pi++) {
      const pad = pads[pi];
      if (!(pad.rx > 0 && pad.rz > 0 && (pad.strength > 0 || pad.shadow > 0))) continue;
      const c = Math.cos(pad.yaw);
      const s = Math.sin(pad.yaw);
      const maxExtentX = (Math.abs(c) * pad.rx + Math.abs(s) * pad.rz) * 1.28;
      const maxExtentZ = (Math.abs(s) * pad.rx + Math.abs(c) * pad.rz) * 1.28;

      const ix0 = Math.max(0, Math.floor((pad.x - maxExtentX - minX) / h));
      const ix1 = Math.min(N - 1, Math.ceil((pad.x + maxExtentX - minX) / h));
      const iz0 = Math.max(0, Math.floor((pad.z - maxExtentZ - minZ) / h));
      const iz1 = Math.min(N - 1, Math.ceil((pad.z + maxExtentZ - minZ) / h));
      if (ix0 > ix1 || iz0 > iz1) continue;

      const invRx = 1 / pad.rx;
      const invRz = 1 / pad.rz;
      const softCenter = 0.10 / Math.min(pad.rx, pad.rz);
      const softCenterSq = softCenter * softCenter;
      const padStrength = clamp01(pad.strength);
      const padShadow = clamp01(pad.shadow);

      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = minZ + (iz + 0.5) * h;
        const pz = wz - pad.z;
        const rowOff = iz * N;
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = minX + (ix + 0.5) * h;
          const px = wx - pad.x;
          const u = (c * px + s * pz) * invRx;
          const v = (-s * px + c * pz) * invRz;
          const r = Math.hypot(u, v);
          if (r >= 1.28) continue;

          const a = clamp01((1.28 - r) / 0.56);
          const falloff = a * a * (3 - 2 * a);
          const p = padStrength * falloff;
          const sh = padShadow * falloff;
          if (p <= 0 && sh <= 0) continue;

          const idx = rowOff + ix;
          if (this.touchedMark[idx] !== stamp) {
            this.touchedMark[idx] = stamp;
            this.touchedCells[this.touchedCount++] = idx;
            this.peakBuf[idx] = 0;
            this.weightBuf[idx] = 0;
            this.sumXBuf[idx] = 0;
            this.sumZBuf[idx] = 0;
            this.shadowTargetBuf[idx] = 0;
          }

          if (p > 0) {
            const gx = u * invRx;
            const gz = v * invRz;
            const gain = p / Math.sqrt(gx * gx + gz * gz + softCenterSq);
            this.sumXBuf[idx] += (c * gx - s * gz) * gain;
            this.sumZBuf[idx] += (s * gx + c * gz) * gain;
            this.weightBuf[idx] += p;
            if (p > this.peakBuf[idx]) this.peakBuf[idx] = p;
          }
          if (sh > this.shadowTargetBuf[idx]) {
            this.shadowTargetBuf[idx] = sh;
          }
        }
      }
    }

    // 2. Include existing active/recovering cells so every trail springs smoothly back to zero
    for (let k = 0; k < this.activeCount; k++) {
      const idx = this.activeCells[k];
      if (this.touchedMark[idx] !== stamp) {
        this.touchedMark[idx] = stamp;
        this.touchedCells[this.touchedCount++] = idx;
        this.peakBuf[idx] = 0;
        this.weightBuf[idx] = 0;
        this.sumXBuf[idx] = 0;
        this.sumZBuf[idx] = 0;
        this.shadowTargetBuf[idx] = 0;
      }
    }

    if (this.touchedCount === 0) return;

    const blendPress = -Math.expm1(-dt / LAWN_CONTACT_TAU_PRESS_SEC);
    const blendRecover = -Math.expm1(-dt / LAWN_CONTACT_TAU_RECOVER_SEC);

    const nextActive = this.nextActiveCells;
    let nextCount = 0;
    const rgba = this.rgba;
    let anyChanged = false;

    for (let k = 0; k < this.touchedCount; k++) {
      const idx = this.touchedCells[k];
      const peak = this.peakBuf[idx];
      const weight = this.weightBuf[idx];
      const targetShadow = this.shadowTargetBuf[idx];

      const curP = this.pressure[idx];
      const blend = peak >= curP ? blendPress : blendRecover;
      const dirScale = weight > 0 ? peak / weight : 0;
      const targetDx = this.sumXBuf[idx] * dirScale;
      const targetDz = this.sumZBuf[idx] * dirScale;

      let nextP = curP + (peak - curP) * blend;
      let nextDx = this.dx[idx] + (targetDx - this.dx[idx]) * blend;
      let nextDz = this.dz[idx] + (targetDz - this.dz[idx]) * blend;

      const curSh = this.shadow[idx];
      const shBlend = targetShadow >= curSh ? blendPress : blendRecover;
      let nextSh = curSh + (targetShadow - curSh) * shBlend;

      if (
        nextP < 0.0015 &&
        Math.abs(nextDx) < 0.002 &&
        Math.abs(nextDz) < 0.002 &&
        nextSh < 0.0015
      ) {
        nextP = 0;
        nextDx = 0;
        nextDz = 0;
        nextSh = 0;
        this.activeMark[idx] = 0;
      } else {
        this.activeMark[idx] = 1;
        nextActive[nextCount++] = idx;
      }

      this.pressure[idx] = nextP;
      this.dx[idx] = nextDx;
      this.dz[idx] = nextDz;
      this.shadow[idx] = nextSh;

      const rByte = Math.round(clamp01(nextP) * 255);
      const gByte = encodeContactDirByte(nextDx);
      const bByte = encodeContactDirByte(nextDz);
      const aByte = Math.round(clamp01(nextSh) * 255);
      const o4 = idx * 4;
      if (
        rgba[o4] !== rByte ||
        rgba[o4 + 1] !== gByte ||
        rgba[o4 + 2] !== bByte ||
        rgba[o4 + 3] !== aByte
      ) {
        rgba[o4] = rByte;
        rgba[o4 + 1] = gByte;
        rgba[o4 + 2] = bByte;
        rgba[o4 + 3] = aByte;
        anyChanged = true;
      }
    }

    const swap = this.activeCells;
    this.activeCells = nextActive;
    this.nextActiveCells = swap;
    this.activeCount = nextCount;
    if (anyChanged) this.dirty = true;
  }

  /** Point-sample helper in world `(x, z)` metres (for unit testing & inspection). */
  sampleWorld(wx: number, wz: number): { pressure: number; dx: number; dz: number; shadow: number } {
    const ix = Math.floor((wx - this.minX) / this.texelSizeM);
    const iz = Math.floor((wz - this.minZ) / this.texelSizeM);
    if (ix < 0 || ix >= this.size || iz < 0 || iz >= this.size) {
      return { pressure: 0, dx: 0, dz: 0, shadow: 0 };
    }
    const idx = iz * this.size + ix;
    return {
      pressure: this.pressure[idx],
      dx: this.dx[idx],
      dz: this.dz[idx],
      shadow: this.shadow[idx],
    };
  }
}
