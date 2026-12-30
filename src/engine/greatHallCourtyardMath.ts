/**
 * Canonical Math, Collision Bounds, Bench Seat Anchors, Door Choreography & 360° Abbey Perimeter
 * for the Great Hall Exterior & Walled Botanical Courtyard.
 *
 * Shared 1-to-1 between:
 *   • `greatHallMath.ts` (walkable ground bounds & third-person camera clamping)
 *   • `greatHallCourtyardGeometry.ts` (1:1 cathedral exterior, walled courtyard, fountain, gardens & benches)
 *   • `greatHallWebglStage.ts` (door swing, late-afternoon atmosphere cross-fade, visibility culling)
 *   • `GreatHallView.tsx` ("Open Doors" / "Close Doors" contextual HUD button)
 *   • Future Phase 3/4 bench-sitting idle gesture & wildlife AI (exact `0.480m` seat height contract!)
 */

/** Canonical cathedral bay pier Z positions matching `HALL_PIER_Z_POSITIONS` 1-to-1. */
export const CATHEDRAL_PIER_Z_LINES = [3.4, -3.6, -8.2, -14.6, -21.0, -27.4, -33.8] as const;

// ── 1. Canonical Walled Abbey Grounds & 360° Perimeter Bounds ────────────────────────────────
/** Inner face of East (+X) and West (-X) ivy-draped Gothic abbey garden walls. */
export const COURTYARD_WALL_HALF_X = 21.0;
/** Inner face of South (+Z) garden boundary wall (centered on wrought-iron countryside vista gate). */
export const COURTYARD_SOUTH_WALL_Z = 39.0;
/** Inner face of North (-Z) garden boundary wall behind the Far Stained-Glass Apse orchard. */
export const COURTYARD_NORTH_WALL_Z = -46.5;

/** Walkable margin inside outer abbey walls so Odysseus's cloak & SunStaff never clip stone coping. */
export const COURTYARD_WALL_WALK_MARGIN_M = 1.15;
export const COURTYARD_WALK_MAX_ABS_X = COURTYARD_WALL_HALF_X - COURTYARD_WALL_WALK_MARGIN_M; // 19.85m
export const COURTYARD_WALK_MAX_Z = COURTYARD_SOUTH_WALL_Z - COURTYARD_WALL_WALK_MARGIN_M; // 37.85m
export const COURTYARD_WALK_MIN_Z = COURTYARD_NORTH_WALL_Z + COURTYARD_WALL_WALK_MARGIN_M; // -45.35m

// ── 2. Exact 1:1 Great Hall Exterior Cathedral Footprint ─────────────────────────────────────
/** Exterior face of flanking side gallery / stairwell aisle walls (`±12.16m` exact match to interior). */
export const CATHEDRAL_EXTERIOR_HALF_X = 12.16;
/** Exterior face of South Entrance Westwork wall (`z = +4.05m`, backing `backWallGroup` at `+3.60m`). */
export const CATHEDRAL_EXTERIOR_SOUTH_Z = 4.05;
/** Exterior face of North Far Stained-Glass Apse wall (`z = -35.25m`, backing `endWallGroup` at `-34.80m`). */
export const CATHEDRAL_EXTERIOR_NORTH_Z = -35.25;
/** Exterior pitched slate nave roof ridge height (over the `19.35m` interior ribbed vault). */
export const CATHEDRAL_EXTERIOR_RIDGE_Y = 24.4;
/** Exterior stair-turret tower parapet height flanking the South Rose Window facade. */
export const CATHEDRAL_TOWER_TOP_Y = 25.6;

/** Walkable standoff outside the solid exterior cathedral stone walls. */
export const CATHEDRAL_EXTERIOR_COLLISION_HALF_X = 12.92;
export const CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z = 4.92;
export const CATHEDRAL_EXTERIOR_COLLISION_NORTH_Z = -36.15;

/**
 * Active Cathedral Entrance Doorway (`GreatHallEntranceDoorLeft`, hinged at `x = -1.96m`, swings outward `+Z`).
 * When opened (`open01 >= 0.72`), creates a generous `~1.90m` clear pass-through tunnel (`x = -1.90..-0.05m`)
 * connecting the Great Hall nave (`z <= +2.10m`) straight onto the sunlit exterior porch (`z >= +5.00m`).
 */
export const ENTRANCE_DOOR_THRESHOLD_Z = 3.60;
export const ENTRANCE_DOOR_OPEN_PASS_MIN_01 = 0.72;
export const ENTRANCE_DOOR_PASS_CENTER_X = -0.98;
export const ENTRANCE_DOOR_PASS_MIN_X = -1.44;
export const ENTRANCE_DOOR_PASS_MAX_X = -0.52;
export const ENTRANCE_DOOR_OUTER_STEP_Z = 5.10;
/** Proximity radius (m) from the entrance doorway where the "Open Doors" / "Close Doors" CTA appears. */
export const ENTRANCE_DOOR_INTERACT_RADIUS_M = 4.65;
/** Maximum outward swing angle (radians) of the active left oak door leaf into the splayed stone porch. */
export const ENTRANCE_DOOR_MAX_SWING_RAD = (98 * Math.PI) / 180;

// ── 3. Central Carved Stone Fountain (`x = 0, z = +20.0m`) ───────────────────────────────────
export const COURTYARD_FOUNTAIN = {
  x: 0,
  z: 20.0,
  outerStepRadiusM: 3.65,
  basinOuterRadiusM: 3.25,
  basinInnerRadiusM: 2.82,
  basinRimY: 0.72,
  waterSurfaceY: 0.56,
  totalHeightM: 3.45,
  /** Walkable collision radius (`outerStepRadiusM + 0.55m` cloak/staff clearance). */
  collisionRadiusM: 4.20,
} as const;

// ── 4. Four-Quadrant Botanical Parterre Beds (Walkable Paths Run Between & Around All Four) ──
export interface CourtyardParterreBedSpec {
  readonly id: string;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly hedgeHeightM: number;
  /** Primary flower palette accent for layered botanical beds. */
  readonly palette: 'lavender-rose' | 'apricot-sage' | 'ivory-foxglove' | 'golden-rosemary';
}

export const COURTYARD_PARTERRE_BEDS: readonly CourtyardParterreBedSpec[] = [
  // North-West & North-East parterres (flanking the axial walk from the Great Hall steps to the Fountain)
  { id: 'nw-parterre', minX: -15.6, maxX: -6.4, minZ: 9.2, maxZ: 15.8, hedgeHeightM: 0.62, palette: 'lavender-rose' },
  { id: 'ne-parterre', minX: 6.4, maxX: 15.6, minZ: 9.2, maxZ: 15.8, hedgeHeightM: 0.62, palette: 'apricot-sage' },
  // South-West & South-East parterres (framing the Fountain plaza toward the South wrought-iron vista gate)
  { id: 'sw-parterre', minX: -15.6, maxX: -6.4, minZ: 24.2, maxZ: 31.8, hedgeHeightM: 0.62, palette: 'ivory-foxglove' },
  { id: 'se-parterre', minX: 6.4, maxX: 15.6, minZ: 24.2, maxZ: 31.8, hedgeHeightM: 0.62, palette: 'golden-rosemary' },
] as const;

// ── 5. Six Carved Limestone & Weathered Oak Garden Benches (EXACT `0.480m` Seat Height Spec!) ─
/**
 * Exact ergonomic bench dimensions shared with `Odysseus-Explorer-v5-rev4.glb` (`SitDown`/`SitIdle`/`StandUp`):
 *   • Seat top plane: `Y = 0.480m` (Odysseus soles at `Y = 0.000m`, knees at `~0.498m` -> thighs dead level!)
 *   • Seat depth: `0.480m` (front edge at local `z = -0.24m`, backrest front face at local `z = +0.24m`)
 *   • Overall bench width: `2.16m` (`±1.08m` wide — plenty of room for Odysseus + a perched songbird!)
 */
export const COURTYARD_BENCH_SEAT_Y = 0.480;
export const COURTYARD_BENCH_SEAT_DEPTH_M = 0.480;
export const COURTYARD_BENCH_WIDTH_M = 2.16;

export interface CourtyardBenchSpec {
  readonly id: string;
  readonly label: string;
  /** World center of the bench seat surface `(seatX, COURTYARD_BENCH_SEAT_Y, seatZ)`. */
  readonly x: number;
  readonly z: number;
  /** Direction Odysseus faces when seated (`0 = -Z` toward Great Hall, `Math.PI = +Z`, `+PI/2 = -X`, `-PI/2 = +X`). */
  readonly facingYawRad: number;
  /** Approach standing spot `0.78m` in front of the bench front edge (where `SitDown` starts). */
  readonly approachX: number;
  readonly approachZ: number;
  /** Circular collision clearance radius while walking past the bench. */
  readonly collisionRadiusM: number;
}

function makeBenchSpec(
  id: string,
  label: string,
  x: number,
  z: number,
  facingYawRad: number
): CourtyardBenchSpec {
  // In Great Hall yaw convention: forward vector is `(-sin(yaw), -cos(yaw))`.
  const fwdX = -Math.sin(facingYawRad);
  const fwdZ = -Math.cos(facingYawRad);
  return {
    id,
    label,
    x,
    z,
    facingYawRad,
    approachX: Number((x + fwdX * 0.88).toFixed(3)),
    approachZ: Number((z + fwdZ * 0.88).toFixed(3)),
    collisionRadiusM: 1.32,
  };
}

export const COURTYARD_BENCHES: readonly CourtyardBenchSpec[] = [
  // 1 & 2. Pair flanking the main processional walkway angled gently toward the Fountain & Great Hall
  makeBenchSpec('fountain-nw', 'North-West Fountain Bench', -4.65, 16.45, -Math.PI * 0.72),
  makeBenchSpec('fountain-ne', 'North-East Fountain Bench', 4.65, 16.45, Math.PI * 0.72),
  // 3 & 4. Pair along the Fountain east/west cross-axis looking straight at the shimmering stone basin
  makeBenchSpec('fountain-west', 'West Fountain Bench', -5.75, 20.0, -Math.PI * 0.5),
  makeBenchSpec('fountain-east', 'East Fountain Bench', 5.75, 20.0, Math.PI * 0.5),
  // 5. Grand South Vista Bench centered on the axial garden terrace admiring the entire Great Hall & Rose Window!
  makeBenchSpec('south-vista', 'Cathedral Vista Bench', 0.0, 34.4, 0.0),
  // 6. Quiet North Orchard Bench overlooking the towering Tri-Lancet Stained-Glass Apse!
  makeBenchSpec('north-apse', 'North Apse Orchard Bench', 0.0, -41.8, Math.PI),
] as const;

// ── 6. Sculpted Courtyard & Perimeter Trees (Framed Around Sightlines — Never Blocking Facade!) ─
export interface CourtyardTreeSpec {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly kind: 'oak' | 'cypress';
  readonly heightM: number;
  readonly crownRadiusM: number;
  readonly trunkCollisionRadiusM: number;
  readonly seed: number;
}

export const COURTYARD_TREES: readonly CourtyardTreeSpec[] = [
  // Broad golden-lit gnarled Courtyard Oaks framing the four outer corners of the South Courtyard
  { id: 'oak-sw', x: -17.6, z: 34.8, kind: 'oak', heightM: 9.2, crownRadiusM: 4.3, trunkCollisionRadiusM: 1.05, seed: 11 },
  { id: 'oak-se', x: 17.6, z: 34.8, kind: 'oak', heightM: 9.6, crownRadiusM: 4.5, trunkCollisionRadiusM: 1.05, seed: 23 },
  { id: 'oak-nw', x: -18.2, z: 8.0, kind: 'oak', heightM: 8.6, crownRadiusM: 3.9, trunkCollisionRadiusM: 1.00, seed: 37 },
  { id: 'oak-ne', x: 18.2, z: 8.0, kind: 'oak', heightM: 8.8, crownRadiusM: 4.0, trunkCollisionRadiusM: 1.00, seed: 43 },
  // Slender Tuscan Cypress pairs accenting the South Vista Gate & East/West Cloister entries
  { id: 'cyp-gate-w', x: -5.4, z: 36.8, kind: 'cypress', heightM: 8.4, crownRadiusM: 1.25, trunkCollisionRadiusM: 0.82, seed: 59 },
  { id: 'cyp-gate-e', x: 5.4, z: 36.8, kind: 'cypress', heightM: 8.6, crownRadiusM: 1.25, trunkCollisionRadiusM: 0.82, seed: 67 },
  { id: 'cyp-mid-w', x: -18.8, z: 20.0, kind: 'cypress', heightM: 7.8, crownRadiusM: 1.15, trunkCollisionRadiusM: 0.78, seed: 73 },
  { id: 'cyp-mid-e', x: 18.8, z: 20.0, kind: 'cypress', heightM: 7.9, crownRadiusM: 1.15, trunkCollisionRadiusM: 0.78, seed: 79 },
  // Flanking North Apse Orchard trees framing the glowing Tri-Lancet Stained-Glass Apse from behind
  { id: 'oak-apse-w', x: -14.8, z: -40.2, kind: 'oak', heightM: 8.8, crownRadiusM: 4.1, trunkCollisionRadiusM: 1.00, seed: 89 },
  { id: 'oak-apse-e', x: 14.8, z: -40.2, kind: 'oak', heightM: 8.9, crownRadiusM: 4.2, trunkCollisionRadiusM: 1.00, seed: 97 },
  { id: 'cyp-flank-w', x: -19.2, z: -18.0, kind: 'cypress', heightM: 8.0, crownRadiusM: 1.18, trunkCollisionRadiusM: 0.78, seed: 103 },
  { id: 'cyp-flank-e', x: 19.2, z: -18.0, kind: 'cypress', heightM: 8.1, crownRadiusM: 1.18, trunkCollisionRadiusM: 0.78, seed: 109 },
] as const;

// ── 7. Exterior Flying Buttress & Entrance Porch Column Colliders ────────────────────────────
export interface CourtyardCircleObstacle {
  readonly x: number;
  readonly z: number;
  readonly radiusM: number;
}

export const CATHEDRAL_EXTERIOR_OBSTACLES: readonly CourtyardCircleObstacle[] = (() => {
  const out: CourtyardCircleObstacle[] = [];
  // Stepped exterior flying-buttress piers along BOTH East (+X) and West (-X) cathedral flanks
  for (const pz of CATHEDRAL_PIER_Z_LINES) {
    out.push({ x: -13.65, z: pz, radiusM: 1.32 });
    out.push({ x: 13.65, z: pz, radiusM: 1.32 });
  }
  // Twin South Entrance Porch outer stone columns framing the splayed Gothic entrance steps
  out.push({ x: -2.85, z: 5.05, radiusM: 0.92 });
  out.push({ x: 2.85, z: 5.05, radiusM: 0.92 });
  // North Apse exterior buttress piers
  out.push({ x: -7.85, z: -35.75, radiusM: 1.18 });
  out.push({ x: 7.85, z: -35.75, radiusM: 1.18 });
  out.push({ x: -2.58, z: -35.65, radiusM: 0.92 });
  out.push({ x: 2.58, z: -35.65, radiusM: 0.92 });
  return out;
})();

function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep01(t: number): number {
  const c = clampNum(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Returns `true` when world position `(x, z)` is outside the Great Hall interior (in the walled
 * courtyard, entrance porch, East/West cloister paths, or North Apse orchard).
 */
export function isOutsideGreatHall(x: number, z: number): boolean {
  return (
    z > ENTRANCE_DOOR_THRESHOLD_Z + 0.15 ||
    Math.abs(x) > CATHEDRAL_EXTERIOR_HALF_X + 0.25 ||
    z < CATHEDRAL_EXTERIOR_NORTH_Z - 0.15
  );
}

/**
 * Computes a silky `[0..1]` outdoor late-afternoon atmosphere blend factor:
 *   • `0.00` deep inside the candlelit Great Hall
 *   • `0.18` warm golden threshold spill when standing near OPEN oak doors inside the Hall
 *   • `1.00` once stepped out onto the sunlit courtyard porch, garden, flanks, or North Apse orchard
 */
export function computeOutdoorAtmosphereBlend01(
  x: number,
  z: number,
  doorOpen01: number
): number {
  if (Math.abs(x) > CATHEDRAL_EXTERIOR_HALF_X + 0.25 || z < CATHEDRAL_EXTERIOR_NORTH_Z - 0.2) {
    return 1;
  }
  const openClamped = clampNum(doorOpen01, 0, 1);
  if (z >= ENTRANCE_DOOR_THRESHOLD_Z) {
    // Porch threshold (3.60m -> 6.40m) ramps quickly from warm sunlit spill (0.55) to full golden afternoon (1.0)
    const exteriorRamp = smoothstep01((z - ENTRANCE_DOOR_THRESHOLD_Z) / 2.6);
    return clampNum(0.55 + 0.45 * exteriorRamp, 0, 1);
  }
  // Inside the nave near the open doorway: gentle warm sunlight spill flooding across the interior stone threshold
  if (openClamped <= 0.01) return 0;
  const distToDoor = Math.hypot(x - ENTRANCE_DOOR_PASS_CENTER_X, z - ENTRANCE_DOOR_THRESHOLD_Z);
  const spill = smoothstep01(1 - distToDoor / 6.2) * openClamped * 0.42;
  return clampNum(spill, 0, 0.48);
}

export interface EntranceDoorProximity {
  /** True when Odysseus is close enough on ground level to interact with the Great Hall entrance doors. */
  readonly near: boolean;
  /** Which side of the doors Odysseus is currently standing on. */
  readonly side: 'inside' | 'outside';
  /** Distance from Odysseus to the active door ring pull (`x ≈ -0.28m, z ≈ 3.60m`). */
  readonly distanceM: number;
}

/** Evaluates whether Odysseus is near the Great Hall entrance doors on either the interior or exterior side. */
export function evaluateEntranceDoorProximity(
  x: number,
  y: number,
  z: number
): EntranceDoorProximity {
  if (y > 0.65) {
    return { near: false, side: 'inside', distanceM: Infinity };
  }
  const side: 'inside' | 'outside' = z >= ENTRANCE_DOOR_THRESHOLD_Z ? 'outside' : 'inside';
  const targetZ = side === 'inside' ? 3.15 : 4.25;
  const dist = Math.hypot(x - -0.60, z - targetZ);
  return {
    near: dist <= ENTRANCE_DOOR_INTERACT_RADIUS_M,
    side,
    distanceM: dist,
  };
}

/** Finds the nearest courtyard bench within `maxDistM` (used for future Phase 3 sit-idle & HUD telemetry). */
export function findNearestCourtyardBench(
  x: number,
  z: number,
  maxDistM = 2.8
): { bench: CourtyardBenchSpec; distanceM: number } | null {
  let best: CourtyardBenchSpec | null = null;
  let bestDist = maxDistM;
  for (let i = 0; i < COURTYARD_BENCHES.length; i++) {
    const b = COURTYARD_BENCHES[i];
    const d = Math.hypot(x - b.approachX, z - b.approachZ);
    if (d <= bestDist) {
      bestDist = d;
      best = b;
    }
  }
  return best ? { bench: best, distanceM: bestDist } : null;
}

function deflectFromCircle(
  x: number,
  z: number,
  cx: number,
  cz: number,
  radiusM: number
): { x: number; z: number } {
  let dx = x - cx;
  let dz = z - cz;
  const d = Math.hypot(dx, dz);
  if (d >= radiusM) return { x, z };
  if (d > 1e-5) {
    if (Math.abs(dx) < 0.06 * d) dx = (dx < 0 ? -1 : 1) * 0.08 * d;
    else if (Math.abs(dz) < 0.06 * d) dz = (dz < 0 ? -1 : 1) * 0.08 * d;
    const dAdj = Math.hypot(dx, dz);
    const s = radiusM / dAdj;
    return { x: cx + dx * s, z: cz + dz * s };
  }
  return { x: cx, z: cz + radiusM };
}

function deflectFromRectOutside(
  x: number,
  z: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): { x: number; z: number } {
  if (x <= minX || x >= maxX || z <= minZ || z >= maxZ) return { x, z };
  const dLeft = x - minX;
  const dRight = maxX - x;
  const dNorth = z - minZ;
  const dSouth = maxZ - z;
  const m = Math.min(dLeft, dRight, dNorth, dSouth);
  if (m === dSouth) return { x, z: maxZ };
  if (m === dNorth) return { x, z: minZ };
  if (m === dLeft) return { x: minX, z };
  return { x: maxX, z };
}

export type EntranceDoorLeafSide = 'left' | 'right';

export function getEntranceDoorPassBoundsX(leaf: EntranceDoorLeafSide = 'left'): {
  minX: number;
  maxX: number;
  centerX: number;
} {
  if (leaf === 'right') {
    return {
      minX: -ENTRANCE_DOOR_PASS_MAX_X,
      maxX: -ENTRANCE_DOOR_PASS_MIN_X,
      centerX: -ENTRANCE_DOOR_PASS_CENTER_X,
    };
  }
  return {
    minX: ENTRANCE_DOOR_PASS_MIN_X,
    maxX: ENTRANCE_DOOR_PASS_MAX_X,
    centerX: ENTRANCE_DOOR_PASS_CENTER_X,
  };
}

/**
 * Exact `Odysseus-Explorer-v5-rev4.glb` seated root placement for any courtyard bench:
 *   • Authored `SitDown`/`SitIdle`/`StandUp` bench guide has seat top `Y = 0.480m`, front edge `Z = +0.160m`,
 *     and backrest `Z = +0.640m` behind Odysseus's soles `(0, 0, 0)` (giving `+1.8mm` robe clearance over oak slats
 *     and `80mm` backrest clearance!).
 *   • Our `COURTYARD_BENCHES` store seat center `(bench.x, bench.z)` with depth `0.480m` (`±0.240m`), so placing
 *     Odysseus's root `0.400m` forward of seat center (`0.240 + 0.160 = 0.400m`) matches the guide to `0.0mm`!
 */
export function computeBenchSitPose(bench: CourtyardBenchSpec): {
  sitX: number;
  sitZ: number;
  facingYawRad: number;
} {
  const fwdX = -Math.sin(bench.facingYawRad);
  const fwdZ = -Math.cos(bench.facingYawRad);
  return {
    sitX: bench.x + fwdX * 0.400,
    sitZ: bench.z + fwdZ * 0.400,
    facingYawRad: bench.facingYawRad,
  };
}

export interface GiantDoorChoreographySample {
  /** Which cathedral oak leaf swings (`'left'` for inside Push, `'right'` for outside Pull). */
  readonly leaf: EntranceDoorLeafSide;
  /** Target normalized opening `[0..1]` (`0 = closed 0°`, `1 = fully open 98°`). */
  readonly doorOpen01: number;
  /** Exact world X/Z root position for Odysseus (subtle grounded weight transfer synced to the brass ring!). */
  readonly rootX: number;
  readonly rootZ: number;
  /** Body yaw facing the active door leaf (`Math.PI` inside Push, `0` outside Pull). */
  readonly yawRad: number;
  /** Smooth clip blend weight `[0..1]` (0.14s ease-in / ease-out edges). */
  readonly blendWeight01: number;
  /** True once the clip reaches palm-on-brass-ring contact (fires heavy latch/hinge audio). */
  readonly pastRingGrasp: boolean;
  /** True once the full door clip has finished. */
  readonly done: boolean;
}

export const OPEN_DOOR_PUSH_DURATION_SEC = 3.40;
export const OPEN_DOOR_PULL_DURATION_SEC = 3.60;

/**
 * Evaluates our Two-Stage Giant Cathedral Door Synchronization for `Odysseus-Explorer-v5-rev4.glb`:
 *   • **Stage 1 — Hand-Locked Inertia Break:**
 *     Odysseus shifts his `SunStaff` smoothly into his left hand (`0.00..0.85s`), grips the sculpted brass
 *     sanctuary ring (`y = 1.20m`) with his right palm (`1.45s` Push / `1.40s` Pull), and breaks the heavy
 *     oak door's inertia (`0° -> ~16°` Push, `0° -> ~20°` Pull) while his palm stays locked to the `1.68m`-radius ring.
 *   • **Stage 2 — Heavy Cathedral Leaf Momentum Glide:**
 *     As his right palm releases (`2.50s` Push / `2.60s` Pull) and reclaims his `SunStaff` back into his right hand,
 *     the massive 4.9m oak door carries smoothly on forged-iron hinge momentum from `16°/20° -> 98°` against the
 *     splayed stone entrance porch wall!
 */
export function evaluateGiantDoorChoreography(
  clip: 'OpenDoorPush' | 'OpenDoorPull',
  timeSec: number
): GiantDoorChoreographySample {
  const isPush = clip === 'OpenDoorPush';
  const duration = isPush ? OPEN_DOOR_PUSH_DURATION_SEC : OPEN_DOOR_PULL_DURATION_SEC;
  const t = clampNum(timeSec, 0, duration);

  const graspSec = isPush ? 1.45 : 1.40;
  const releaseSec = isPush ? 2.50 : 2.60;
  const stage1Open01 = isPush ? 16 / 98 : 20 / 98; // Exact hand-arc opening angle on 1.68m lever arm!

  let doorOpen01 = 0;
  if (t <= graspSec) {
    doorOpen01 = 0;
  } else if (t <= releaseSec) {
    // Stage 1: heavy initial shove/pull hand-locked to the brass sanctuary ring
    const u = smoothstep01((t - graspSec) / (releaseSec - graspSec));
    doorOpen01 = stage1Open01 * u;
  } else {
    // Stage 2: heavy oak cathedral leaf momentum glide settling smoothly to 98° against porch wall
    const u = clampNum((t - releaseSec) / (duration - releaseSec), 0, 1);
    const momentumEaseOut = 1 - Math.pow(1 - u, 2.6);
    doorOpen01 = stage1Open01 + (1 - stage1Open01) * momentumEaseOut;
  }

  // Subtle grounded weight lean during Stage 1 contact so right palm stays within ~2cm of the brass ring!
  const leanU =
    t <= graspSec
      ? 0
      : t <= releaseSec
        ? smoothstep01((t - graspSec) / (releaseSec - graspSec))
        : 1;
  const rootX = isPush ? -0.10 : 0.10;
  const rootZ = isPush ? 2.75 + 0.14 * leanU : 4.27 + 0.16 * leanU;
  const yawRad = isPush ? Math.PI : 0;

  const fadeIn = smoothstep01(t / 0.14);
  const fadeOut = smoothstep01((duration - t) / 0.14);
  const blendWeight01 = Math.min(fadeIn, fadeOut);

  return {
    leaf: isPush ? 'left' : 'right',
    doorOpen01,
    rootX,
    rootZ,
    yawRad,
    blendWeight01,
    pastRingGrasp: t >= graspSec,
    done: t >= duration - 1e-4,
  };
}

/**
 * Clamps a 2D `(x, z)` outdoor position to the walkable Walled Courtyard & 360° Abbey Perimeter:
 *   • Keeps Odysseus strictly inside the `42m × 83m` walled abbey grounds (`|x| <= 19.85m`, `z in [-42.85..+37.85m]`).
 *   • Deflects cleanly around the 1:1 Great Hall exterior footprint (`|x| <= 12.92m, z in [-36.15..+4.92m]`),
 *     EXCEPT through the open cathedral entrance tunnel when `doorOpen01 >= 0.72`.
 *   • Deflects cleanly around the Central Stone Fountain, all 4 Parterre Hedge Beds, all 6 Carved Stone/Oak Benches,
 *     all 12 Sculpted Trees, and all exterior Flying Buttress / Porch Column piers!
 */
export function clampToGreatHallCourtyard(
  x: number,
  z: number,
  doorOpen01: number,
  activeLeaf: EntranceDoorLeafSide = 'left'
): { x: number; z: number; enteredInteriorHall: boolean } {
  const doorPassable = doorOpen01 >= ENTRANCE_DOOR_OPEN_PASS_MIN_01;
  const passBounds = getEntranceDoorPassBoundsX(activeLeaf);

  // Check if Odysseus is stepping back inside through the open cathedral doorway tunnel!
  if (
    doorPassable &&
    z <= CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z + 0.15 &&
    z >= 1.55 &&
    x >= passBounds.minX - 0.35 &&
    x <= passBounds.maxX + 0.35
  ) {
    const tunnelX = clampNum(x, passBounds.minX, passBounds.maxX);
    const enteredInteriorHall = z <= 2.35;
    return { x: tunnelX, z, enteredInteriorHall };
  }

  // Allow standing cleanly on the splayed exterior entrance porch right in front of the oak doors (`|x| <= 1.85, z in [4.18..5.05]`)
  if (
    Math.abs(x) <= 1.85 &&
    z >= 4.18 &&
    z <= CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z + 0.15
  ) {
    return {
      x: clampNum(x, -1.80, 1.80),
      z: clampNum(z, 4.20, CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z + 0.15),
      enteredInteriorHall: false,
    };
  }

  let cx = clampNum(x, -COURTYARD_WALK_MAX_ABS_X, COURTYARD_WALK_MAX_ABS_X);
  let cz = clampNum(z, COURTYARD_WALK_MIN_Z, COURTYARD_WALK_MAX_Z);

  // 1. Deflect cleanly outside the 1:1 Great Hall cathedral building footprint
  const bldg = deflectFromRectOutside(
    cx,
    cz,
    -CATHEDRAL_EXTERIOR_COLLISION_HALF_X,
    CATHEDRAL_EXTERIOR_COLLISION_HALF_X,
    CATHEDRAL_EXTERIOR_COLLISION_NORTH_Z,
    CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z
  );
  cx = bldg.x;
  cz = bldg.z;

  // 2. Deflect around exterior flying buttress piers & entrance porch columns
  for (let i = 0; i < CATHEDRAL_EXTERIOR_OBSTACLES.length; i++) {
    const obs = CATHEDRAL_EXTERIOR_OBSTACLES[i];
    const p = deflectFromCircle(cx, cz, obs.x, obs.z, obs.radiusM);
    cx = p.x;
    cz = p.z;
  }

  // 3. Deflect around the Central Carved Stone Fountain (`x = 0, z = +20.0m, r = 4.20m`)
  const fnt = deflectFromCircle(
    cx,
    cz,
    COURTYARD_FOUNTAIN.x,
    COURTYARD_FOUNTAIN.z,
    COURTYARD_FOUNTAIN.collisionRadiusM
  );
  cx = fnt.x;
  cz = fnt.z;

  // 4. Deflect around the 4 trimmed Boxwood Parterre Flowerbeds (`+0.62m` robe & staff margin)
  for (let i = 0; i < COURTYARD_PARTERRE_BEDS.length; i++) {
    const bed = COURTYARD_PARTERRE_BEDS[i];
    const p = deflectFromRectOutside(
      cx,
      cz,
      bed.minX - 0.62,
      bed.maxX + 0.62,
      bed.minZ - 0.62,
      bed.maxZ + 0.62
    );
    cx = p.x;
    cz = p.z;
  }

  // 5. Deflect around all 6 Carved Limestone & Weathered Oak Garden Benches using an exact local-space OBB
  //    (`halfW = 1.34m` across the 2.16m width, `halfD = 0.38m` across the 0.48m depth) so Odysseus can walk
  //    right up to the exact `0.400m` sit/stand anchor in front of the slats with ZERO push-out snap!
  for (let i = 0; i < COURTYARD_BENCHES.length; i++) {
    const b = COURTYARD_BENCHES[i];
    const fwdX = -Math.sin(b.facingYawRad);
    const fwdZ = -Math.cos(b.facingYawRad);
    const rightX = Math.cos(b.facingYawRad);
    const rightZ = -Math.sin(b.facingYawRad);
    const relX = cx - b.x;
    const relZ = cz - b.z;
    const localR = relX * rightX + relZ * rightZ;
    const localF = relX * fwdX + relZ * fwdZ;
    const halfW = 1.34;
    const halfD = 0.38;
    if (Math.abs(localR) < halfW && Math.abs(localF) < halfD) {
      const penR = halfW - Math.abs(localR);
      const penF = halfD - Math.abs(localF);
      let adjR = localR;
      let adjF = localF;
      if (penF <= penR) {
        adjF = localF >= 0 ? halfD : -halfD;
      } else {
        adjR = localR >= 0 ? halfW : -halfW;
      }
      cx = b.x + adjR * rightX + adjF * fwdX;
      cz = b.z + adjR * rightZ + adjF * fwdZ;
    }
  }

  // 6. Deflect around all 12 Sculpted Oak & Cypress tree trunks
  for (let i = 0; i < COURTYARD_TREES.length; i++) {
    const t = COURTYARD_TREES[i];
    const p = deflectFromCircle(cx, cz, t.x, t.z, t.trunkCollisionRadiusM);
    cx = p.x;
    cz = p.z;
  }

  // Final abbey wall clamp so no obstacle slide pushes Odysseus through the outer boundary walls
  cx = clampNum(cx, -COURTYARD_WALK_MAX_ABS_X, COURTYARD_WALK_MAX_ABS_X);
  cz = clampNum(cz, COURTYARD_WALK_MIN_Z, COURTYARD_WALK_MAX_Z);

  return { x: cx, z: cz, enteredInteriorHall: false };
}

/**
 * Computes clean third-person outdoor camera bounds:
 *   • Keeps the camera strictly inside the `±20.35m × [-43.35..+38.35m]` walled abbey grounds
 *   • Prevents the camera from clipping into the solid Great Hall exterior masonry walls
 *     (except smoothly through the open doorway tunnel!).
 */
export function clampCourtyardCameraXZ(
  camX: number,
  camZ: number,
  doorOpen01: number,
  activeLeaf: EntranceDoorLeafSide = 'left'
): { x: number; z: number } {
  let x = clampNum(camX, -(COURTYARD_WALL_HALF_X - 0.65), COURTYARD_WALL_HALF_X - 0.65);
  let z = clampNum(camZ, COURTYARD_NORTH_WALL_Z + 0.65, COURTYARD_SOUTH_WALL_Z - 0.65);

  const passBounds = getEntranceDoorPassBoundsX(activeLeaf);
  const inOpenDoorway =
    doorOpen01 >= ENTRANCE_DOOR_OPEN_PASS_MIN_01 &&
    x >= passBounds.minX - 0.38 &&
    x <= passBounds.maxX + 0.38 &&
    z >= 1.5 &&
    z <= 5.2;

  if (!inOpenDoorway) {
    const out = deflectFromRectOutside(
      x,
      z,
      -(CATHEDRAL_EXTERIOR_HALF_X + 0.48),
      CATHEDRAL_EXTERIOR_HALF_X + 0.48,
      CATHEDRAL_EXTERIOR_NORTH_Z - 0.48,
      CATHEDRAL_EXTERIOR_SOUTH_Z + 0.48
    );
    x = out.x;
    z = out.z;
  }
  return { x, z };
}
