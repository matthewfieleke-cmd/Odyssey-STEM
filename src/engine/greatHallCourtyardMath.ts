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

/** Walkable margin inside outer abbey walls so Odysseus's cloak & SunStaff cleanly clear wall buttresses and perimeter rose/hydrangea borders. */
export const COURTYARD_WALL_WALK_MARGIN_M = 1.96;
export const COURTYARD_WALK_MAX_ABS_X = COURTYARD_WALL_HALF_X - COURTYARD_WALL_WALK_MARGIN_M; // 19.04m
export const COURTYARD_WALK_MAX_Z = COURTYARD_SOUTH_WALL_Z - COURTYARD_WALL_WALK_MARGIN_M; // 37.04m
export const COURTYARD_WALK_MIN_Z = COURTYARD_NORTH_WALL_Z + COURTYARD_WALL_WALK_MARGIN_M; // -44.54m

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
export const CATHEDRAL_EXTERIOR_COLLISION_HALF_X = 13.02;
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
  /** Walkable collision radius (`3.78m` clears octagonal outer step corners `3.65m` & flat faces `3.37m` with wide >2.1m plaza walks). */
  collisionRadiusM: 3.78,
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
  // North-West & North-East parterres (`|x| = 7.60..15.60` leaves a generous 15.2m central plaza & zero bench pinch!)
  { id: 'nw-parterre', minX: -15.6, maxX: -7.6, minZ: 9.2, maxZ: 15.8, hedgeHeightM: 0.62, palette: 'lavender-rose' },
  { id: 'ne-parterre', minX: 7.6, maxX: 15.6, minZ: 9.2, maxZ: 15.8, hedgeHeightM: 0.62, palette: 'apricot-sage' },
  // South-West & South-East parterres (framing the Fountain plaza toward the South wrought-iron vista gate)
  { id: 'sw-parterre', minX: -15.6, maxX: -7.6, minZ: 24.2, maxZ: 31.8, hedgeHeightM: 0.62, palette: 'ivory-foxglove' },
  { id: 'se-parterre', minX: 7.6, maxX: 15.6, minZ: 24.2, maxZ: 31.8, hedgeHeightM: 0.62, palette: 'golden-rosemary' },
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
    collisionRadiusM: 1.24,
  };
}

export const COURTYARD_BENCHES: readonly CourtyardBenchSpec[] = [
  // 1 & 2. Pair flanking the main processional walkway angled gently toward the Fountain & Great Hall
  //        (`>= 2.30m` clear to Fountain AND `>= 1.15m` clear behind to NW/NE Parterre beds!)
  makeBenchSpec('fountain-nw', 'North-West Fountain Bench', -5.00, 15.35, -Math.PI * 0.72),
  makeBenchSpec('fountain-ne', 'North-East Fountain Bench', 5.00, 15.35, Math.PI * 0.72),
  // 3 & 4. Pair along the Fountain east/west cross-axis (`>= 2.11m` clear to Fountain AND `>= 2.20m` clear to parterres!)
  makeBenchSpec('fountain-west', 'West Fountain Bench', -6.45, 20.0, -Math.PI * 0.5),
  makeBenchSpec('fountain-east', 'East Fountain Bench', 6.45, 20.0, Math.PI * 0.5),
  // 5. Preserve the cathedral view from the east terrace while keeping the south gate approach clear.
  makeBenchSpec('south-vista', 'Cathedral Vista Bench', 9.60, 35.55, 0.0),
  // 6. Quiet North Orchard Bench tucked cleanly into a dedicated North stone alcove overlooking the Tri-Lancet Apse!
  makeBenchSpec('north-apse', 'North Apse Orchard Bench', 0.0, -43.45, Math.PI),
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
  // (`trunkCollisionRadiusM = 1.88m` clears the 1.32m stone kerb & flared root buttress + Odysseus's cloak/SunStaff!)
  { id: 'oak-sw', x: -17.6, z: 34.8, kind: 'oak', heightM: 9.2, crownRadiusM: 4.3, trunkCollisionRadiusM: 1.88, seed: 11 },
  { id: 'oak-se', x: 17.6, z: 34.8, kind: 'oak', heightM: 9.6, crownRadiusM: 4.5, trunkCollisionRadiusM: 1.88, seed: 23 },
  { id: 'oak-nw', x: -18.2, z: 8.0, kind: 'oak', heightM: 8.6, crownRadiusM: 3.9, trunkCollisionRadiusM: 1.86, seed: 37 },
  { id: 'oak-ne', x: 18.2, z: 8.0, kind: 'oak', heightM: 8.8, crownRadiusM: 4.0, trunkCollisionRadiusM: 1.86, seed: 43 },
  // Slender Tuscan Cypress pairs accenting the South Vista Gate & East/West Cloister entries
  { id: 'cyp-gate-w', x: -5.4, z: 36.8, kind: 'cypress', heightM: 8.4, crownRadiusM: 1.25, trunkCollisionRadiusM: 1.38, seed: 59 },
  { id: 'cyp-gate-e', x: 5.4, z: 36.8, kind: 'cypress', heightM: 8.6, crownRadiusM: 1.25, trunkCollisionRadiusM: 1.38, seed: 67 },
  { id: 'cyp-mid-w', x: -18.8, z: 20.0, kind: 'cypress', heightM: 7.8, crownRadiusM: 1.15, trunkCollisionRadiusM: 1.35, seed: 73 },
  { id: 'cyp-mid-e', x: 18.8, z: 20.0, kind: 'cypress', heightM: 7.9, crownRadiusM: 1.15, trunkCollisionRadiusM: 1.35, seed: 79 },
  // Flanking North Apse Orchard trees framing the glowing Tri-Lancet Stained-Glass Apse from behind
  { id: 'oak-apse-w', x: -14.8, z: -40.2, kind: 'oak', heightM: 8.8, crownRadiusM: 4.1, trunkCollisionRadiusM: 1.86, seed: 89 },
  { id: 'oak-apse-e', x: 14.8, z: -40.2, kind: 'oak', heightM: 8.9, crownRadiusM: 4.2, trunkCollisionRadiusM: 1.86, seed: 97 },
  { id: 'cyp-flank-w', x: -19.2, z: -18.0, kind: 'cypress', heightM: 8.0, crownRadiusM: 1.18, trunkCollisionRadiusM: 1.35, seed: 103 },
  { id: 'cyp-flank-e', x: 19.2, z: -18.0, kind: 'cypress', heightM: 8.1, crownRadiusM: 1.18, trunkCollisionRadiusM: 1.35, seed: 109 },
] as const;

// ── 7. Exterior Flying Buttress, South Tower Buttress & Porch Pier Colliders ─────────────────
export interface CourtyardCircleObstacle {
  readonly x: number;
  readonly z: number;
  readonly radiusM: number;
}

export interface CourtyardBoxObstacle {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export const CATHEDRAL_EXTERIOR_OBSTACLES: readonly CourtyardCircleObstacle[] = (() => {
  const out: CourtyardCircleObstacle[] = [];
  // Stepped exterior flying-buttress piers along BOTH East (+X) and West (-X) cathedral flanks
  // (expanded slightly so Odysseus's right-held SunStaff never touches stone piers!)
  for (const pz of CATHEDRAL_PIER_Z_LINES) {
    out.push({ x: -13.65, z: pz, radiusM: 1.48 });
    out.push({ x: 13.65, z: pz, radiusM: 1.48 });
  }
  // Twin South Entrance Porch outer stone columns framing the splayed Gothic entrance steps
  out.push({ x: -2.90, z: 5.05, radiusM: 1.12 });
  out.push({ x: 2.90, z: 5.05, radiusM: 1.12 });
  // Four South-facing Stairwell Tower corner buttresses (`bx = ±7.74, ±12.04`, projecting out to `z = +4.84m`)
  for (const sgn of [-1, 1] as const) {
    out.push({ x: sgn * 7.74, z: 4.62, radiusM: 1.16 });
    out.push({ x: sgn * 12.04, z: 4.62, radiusM: 1.18 });
  }
  // North Apse exterior buttress piers
  out.push({ x: -7.85, z: -35.75, radiusM: 1.32 });
  out.push({ x: 7.85, z: -35.75, radiusM: 1.32 });
  out.push({ x: -2.58, z: -35.65, radiusM: 1.08 });
  out.push({ x: 2.58, z: -35.65, radiusM: 1.08 });
  return out;
})();

/** Exact AABB stone buttress & porch cheek boxes with full cloak + SunStaff clearance (`+0.70m`). */
export const CATHEDRAL_EXTERIOR_BOX_OBSTACLES: readonly CourtyardBoxObstacle[] = (() => {
  const out: CourtyardBoxObstacle[] = [];
  // Four South-facing Tower corner buttresses (`bx = ±7.74, ±12.04`, masonry `z <= 4.84m` -> standoff `z <= 5.64m`)
  for (const sgn of [-1, 1] as const) {
    for (const bx of [7.74, 12.04]) {
      const cx = sgn * bx;
      out.push({ minX: cx - 1.16, maxX: cx + 1.16, minZ: 3.95, maxZ: 5.64 });
    }
    // Flanking South Entrance Porch stone buttress cheeks (`|x| = 2.48..3.36m, z = 4.00..5.45m`)
    const minX = sgn === 1 ? 1.92 : -4.08;
    const maxX = sgn === 1 ? 4.08 : -1.92;
    out.push({ minX, maxX, minZ: 3.95, maxZ: 6.08 });
    // All 14 East & West flying-buttress piers along canonical `CATHEDRAL_PIER_Z_LINES`
    // (masonry plinth `|x| = 12.16..14.32m, z = pz ± 0.74m` -> standoff `|x| <= 14.96m, z = pz ± 1.44m`)
    for (const pz of CATHEDRAL_PIER_Z_LINES) {
      const pMinX = sgn === 1 ? 12.10 : -14.96;
      const pMaxX = sgn === 1 ? 14.96 : -12.10;
      out.push({ minX: pMinX, maxX: pMaxX, minZ: pz - 1.44, maxZ: pz + 1.44 });
    }
  }
  return out;
})();

/**
 * Tight camera-lens AABB masonry boxes (`+0.36m` lens clearance) covering every projecting exterior
 * limestone pier, tower buttress, entrance porch cheek, and north apse buttress so third-person
 * orbiting along the cloister walks NEVER slips inside hollow front-face-culled masonry!
 */
export const CATHEDRAL_CAMERA_BOX_OBSTACLES: readonly CourtyardBoxObstacle[] = (() => {
  const out: CourtyardBoxObstacle[] = [];
  for (const sgn of [-1, 1] as const) {
    // 1. All 14 East & West flying-buttress piers (`|x| = 12.08..14.32m, z = pz ± 0.72m`)
    for (const pz of CATHEDRAL_PIER_Z_LINES) {
      const pMinX = sgn === 1 ? 12.0 : -14.68;
      const pMaxX = sgn === 1 ? 14.68 : -12.0;
      out.push({ minX: pMinX, maxX: pMaxX, minZ: pz - 1.06, maxZ: pz + 1.06 });
    }
    // 2. Four South Tower corner buttresses (`bx = ±7.74, ±12.04, z = 4.00..4.84m`)
    for (const bx of [7.74, 12.04]) {
      const cx = sgn * bx;
      out.push({ minX: cx - 0.88, maxX: cx + 0.88, minZ: 3.95, maxZ: 5.20 });
    }
    // 3. Two South Entrance Porch stone cheeks (`|x| = 2.58..3.34m, z = 4.00..5.45m`)
    const cheekMinX = sgn === 1 ? 2.22 : -3.70;
    const cheekMaxX = sgn === 1 ? 3.70 : -2.22;
    out.push({ minX: cheekMinX, maxX: cheekMaxX, minZ: 3.95, maxZ: 5.78 });
    // 4. Four North Apse exterior buttress piers (`|x| = 7.85, 2.58`)
    out.push({
      minX: sgn * 7.85 - 0.94,
      maxX: sgn * 7.85 + 0.94,
      minZ: -36.20,
      maxZ: -35.05,
    });
    out.push({
      minX: sgn * 2.58 - 0.74,
      maxX: sgn * 2.58 + 0.74,
      minZ: -36.08,
      maxZ: -35.05,
    });
  }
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
  doorOpen01: number,
  y = 0
): number {
  if (
    y > 18.2 ||
    Math.abs(x) > CATHEDRAL_EXTERIOR_HALF_X + 0.05 ||
    z < CATHEDRAL_EXTERIOR_NORTH_Z - 0.15
  ) {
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

/**
 * Finds the nearest courtyard bench within `maxDistM`.
 * When `requireFrontApproach` is `true`, only returns benches where Odysseus is standing cleanly in front
 * of (or gently beside) the seat (`localF >= -0.05m`) so auto-sitting NEVER pulls him backward through a backrest!
 */
export function findNearestCourtyardBench(
  x: number,
  z: number,
  maxDistM = 2.8,
  requireFrontApproach = false
): { bench: CourtyardBenchSpec; distanceM: number } | null {
  let best: CourtyardBenchSpec | null = null;
  let bestDist = maxDistM;
  for (let i = 0; i < COURTYARD_BENCHES.length; i++) {
    const b = COURTYARD_BENCHES[i];
    if (requireFrontApproach) {
      const fwdX = -Math.sin(b.facingYawRad);
      const fwdZ = -Math.cos(b.facingYawRad);
      const localF = (x - b.x) * fwdX + (z - b.z) * fwdZ;
      if (localF < -0.05) continue;
    }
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
  const dx = x - cx;
  const dz = z - cz;
  const d = Math.hypot(dx, dz);
  if (d >= radiusM) return { x, z };
  if (d > 1e-5) {
    // Pure radial projection preserves full tangential gliding around all 360° of the fountain,
    // trees, and buttresses (an axis-avoidance snap around |dz| < 0.06*d previously bounced
    // walkers backward across the West/East fountain equator at z ≈ 20.23m!).
    const s = radiusM / d;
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
  /** Authored GLB animation sample time (seconds) in `OpenDoorPush` (`0..3.40s`) or `OpenDoorPull` (`0..3.60s`). */
  readonly clipTimeSec: number;
  /** Exact planted world X/Z root position for Odysseus (zero artificial foot-sliding!). */
  readonly rootX: number;
  readonly rootZ: number;
  /** Body yaw facing the active door leaf (`Math.PI` inside Push, `0` outside Pull). */
  readonly yawRad: number;
  /** Smooth clip blend weight `[0..1]` (0.18s ease-in / 0.22s ease-out edges). */
  readonly blendWeight01: number;
  /** True once the clip reaches palm-on-brass-ring contact (fires warm oak door audio). */
  readonly pastRingGrasp: boolean;
  /** True once both Odysseus's clip and the oak door momentum settle have completed. */
  readonly done: boolean;
}

/** Brisk, natural playback wall-clock duration (~1.33× clip rate + 0.20s smooth door settle). */
export const OPEN_DOOR_PUSH_DURATION_SEC = 2.75;
export const OPEN_DOOR_PULL_DURATION_SEC = 2.90;

/**
 * Evaluates our C¹-Continuous Giant Cathedral Door Synchronization for `Odysseus-Explorer-v5-rev4.glb`:
 *   • **Planted Boots (ZERO Foot-Sliding):** `OpenDoorPush`/`OpenDoorPull` already carries Odysseus's authored
 *     `-0.22m` pelvis lean & weight shift, so his world root stays solidly planted on the flagstones!
 *   • **Stage 1 — Smooth Hand-Driven Inertia Break (`graspSec -> releaseSec`):**
 *     After smoothly shifting his `SunStaff` to his left hand (`0..1.05s`), his right palm grasps the brass
 *     sanctuary ring and accelerates the massive oak leaf smoothly from `0°/s` up to peak push speed right
 *     at release (`0° -> ~47°`).
 *   • **Stage 2 — Exact-Velocity-Matched Heavy Oak Momentum Glide (`releaseSec -> duration`):**
 *     Entry angular velocity matches Stage 1's exit velocity identically (`C¹ continuous`, ZERO lurch or
 *     sudden speedup after release!) and decelerates monotonically on heavy damped hinge friction to `98°`
 *     while Odysseus smoothly reclaims his `SunStaff` back into his right hand!
 */
export function evaluateGiantDoorChoreography(
  clip: 'OpenDoorPush' | 'OpenDoorPull',
  timeSec: number
): GiantDoorChoreographySample {
  const isPush = clip === 'OpenDoorPush';
  const duration = isPush ? OPEN_DOOR_PUSH_DURATION_SEC : OPEN_DOOR_PULL_DURATION_SEC;
  const authoredLen = isPush ? 3.40 : 3.60;
  const clipPlaybackWallDur = isPush ? 2.55 : 2.70;
  const t = clampNum(timeSec, 0, duration);

  const graspSec = isPush ? 1.05 : 1.02;
  const releaseSec = isPush ? 1.83 : 1.90;
  const stage1Open01 = isPush ? 0.48 : 0.48; // ~47° at release -> C¹ exponent k ≈ 1.63 monotonic deceleration!

  const t1Span = releaseSec - graspSec;
  const t2Span = duration - releaseSec;
  const vRelease = (1.5 * stage1Open01) / t1Span;
  const rem = 1 - stage1Open01;
  const decayExp = Math.max(1.25, (vRelease * t2Span) / rem);

  let doorOpen01 = 0;
  if (t <= graspSec) {
    doorOpen01 = 0;
  } else if (t <= releaseSec) {
    // Stage 1: monotonic smooth acceleration `1.5*u^2 - 0.5*u^3` from 0°/s to exact `vRelease`
    const u = clampNum((t - graspSec) / t1Span, 0, 1);
    doorOpen01 = stage1Open01 * (1.5 * u * u - 0.5 * u * u * u);
  } else {
    // Stage 2: exact C¹-matched damped hinge inertia glide decelerating monotonically to 0°/s at 98°
    const u = clampNum((t - releaseSec) / t2Span, 0, 1);
    doorOpen01 = stage1Open01 + rem * (1 - Math.pow(1 - u, decayExp));
  }

  // Keep Odysseus solidly planted (zero world-root ice sliding!) and clear of the 1.955m Right leaf sweep arc
  const rootX = isPush ? -0.10 : 0.14;
  const rootZ = isPush ? 2.78 : 4.46;
  const yawRad = isPush ? Math.PI : 0;

  const clipU = clampNum(t / clipPlaybackWallDur, 0, 1);
  const clipTimeSec = clipU * authoredLen;
  const fadeIn = smoothstep01(t / 0.18);
  const fadeOut = smoothstep01((clipPlaybackWallDur - t) / 0.22);
  const blendWeight01 = t <= clipPlaybackWallDur ? Math.min(fadeIn, fadeOut) : 0;

  return {
    leaf: isPush ? 'left' : 'right',
    doorOpen01,
    clipTimeSec,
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
 *   • Keeps Odysseus strictly inside the walled abbey grounds with full cloak + SunStaff pier clearance.
 *   • Deflects cleanly around the 1:1 Great Hall exterior footprint, South Tower corner buttresses,
 *     Entrance Porch cheeks, East/West flying buttresses, Fountain, 4 Parterres, 6 Benches, and 12 Trees!
 */
export function clampToGreatHallCourtyard(
  x: number,
  z: number,
  doorOpen01: number,
  activeLeaf: EntranceDoorLeafSide = 'left',
  ignoreBenchId: string | null = null,
  southGateOpen = false
): { x: number; z: number; enteredInteriorHall: boolean; enteredValley: boolean } {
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
    return { x: tunnelX, z, enteredInteriorHall, enteredValley: false };
  }

  // Allow standing cleanly on the splayed exterior entrance porch right in front of the oak doors (`|x| <= 1.80, z in [4.18..5.07]`)
  if (
    Math.abs(x) <= 1.80 &&
    z >= 4.18 &&
    z <= CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z + 0.15
  ) {
    return {
      x: clampNum(x, -1.76, 1.76),
      z: clampNum(z, 4.20, CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z + 0.15),
      enteredInteriorHall: false,
      enteredValley: false,
    };
  }

  // Phase 2 continuous exploration: when the South Wrought-Iron Vista Gate is unlocked & open,
  // allow walking smoothly straight through the clear span strictly inside the open wrought-iron wings
  // (tips sit at (±2.155, 42.062) -> ±1.72 m clears every spear finial with full cloak & SunStaff margin!).
  if (
    southGateOpen &&
    z >= COURTYARD_WALK_MAX_Z - 0.25 &&
    Math.abs(x) <= 2.35
  ) {
    let gx = clampNum(x, -1.72, 1.72);
    let gz = z;
    const openCos = Math.cos((75 * Math.PI) / 180);
    const openSin = Math.sin((75 * Math.PI) / 180);
    for (const side of [-1, 1] as const) {
      // Hinge at (±2.90, 39.28), leaf length 2.88 m swinging +75° outward (+Z)
      const hx = side * 2.9;
      const hz = 39.28;
      const ux = -side * openCos;
      const uz = openSin;
      const rx = -uz;
      const rz = ux;
      const dx = gx - hx;
      const dz = gz - hz;
      const u = dx * ux + dz * uz;
      const v = dx * rx + dz * rz;
      if (u > -0.28 && u < 3.18 && Math.abs(v) < 0.42) {
        const pushV = v >= 0 ? 0.42 - v : -0.42 - v;
        gx += rx * pushV;
        gz += rz * pushV;
      }
    }
    gx = clampNum(gx, -1.72, 1.72);
    const enteredValley = gz >= COURTYARD_SOUTH_WALL_Z - 0.1;
    return {
      x: gx,
      z: gz,
      enteredInteriorHall: false,
      enteredValley,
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

  // 2. Deflect around South Tower corner buttresses, Entrance Porch cheeks & all flank/apse buttress piers
  for (let i = 0; i < CATHEDRAL_EXTERIOR_BOX_OBSTACLES.length; i++) {
    const box = CATHEDRAL_EXTERIOR_BOX_OBSTACLES[i];
    const p = deflectFromRectOutside(cx, cz, box.minX, box.maxX, box.minZ, box.maxZ);
    cx = p.x;
    cz = p.z;
  }
  for (let i = 0; i < CATHEDRAL_EXTERIOR_OBSTACLES.length; i++) {
    const obs = CATHEDRAL_EXTERIOR_OBSTACLES[i];
    const p = deflectFromCircle(cx, cz, obs.x, obs.z, obs.radiusM);
    cx = p.x;
    cz = p.z;
  }

  // 3–5. Two-pass smooth deflection around the Central Fountain, 4 Parterre Flowerbeds, and 6 Garden Benches!
  //      Running 2 passes guarantees zero dead-end wedging between adjacent obstacles, and tight cloak/staff
  //      margins (`0.42m` parterre, `1.32m × 0.56m` bench OBB) leave >= 1.3m walkable corridors everywhere!
  for (let pass = 0; pass < 2; pass++) {
    // 3. Deflect around the Central Carved Stone Fountain (`x = 0, z = +20.0m, r = 4.05m`)
    const fnt = deflectFromCircle(
      cx,
      cz,
      COURTYARD_FOUNTAIN.x,
      COURTYARD_FOUNTAIN.z,
      COURTYARD_FOUNTAIN.collisionRadiusM
    );
    cx = fnt.x;
    cz = fnt.z;

    // 4. Deflect around the 4 trimmed Boxwood Parterre Flowerbeds (`+0.42m` clean robe & staff margin)
    for (let i = 0; i < COURTYARD_PARTERRE_BEDS.length; i++) {
      const bed = COURTYARD_PARTERRE_BEDS[i];
      const p = deflectFromRectOutside(
        cx,
        cz,
        bed.minX - 0.42,
        bed.maxX + 0.42,
        bed.minZ - 0.42,
        bed.maxZ + 0.42
      );
      cx = p.x;
      cz = p.z;
    }

    // 5. Deflect around all 6 Carved Limestone & Weathered Oak Garden Benches using an exact local-space OBB:
    //    Accurate cloak & SunStaff clearance (`halfW = 1.32m`, `halfD = 0.56m`), relaxing strictly on
    //    `ignoreBenchId` to `0.36m` while Odysseus walks away smoothly right after StandUp!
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
      const exitingThisBench = ignoreBenchId !== null && b.id === ignoreBenchId;
      const halfW = exitingThisBench ? 1.18 : 1.32;
      const halfD = exitingThisBench ? 0.36 : 0.56;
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
  }

  // 6. Deflect around all 12 Sculpted Oak & Cypress tree trunks
  for (let i = 0; i < COURTYARD_TREES.length; i++) {
    const t = COURTYARD_TREES[i];
    const p = deflectFromCircle(cx, cz, t.x, t.z, t.trunkCollisionRadiusM);
    cx = p.x;
    cz = p.z;
  }

  // Final abbey wall clamp + exact tree-vs-wall chord slide so walking into the narrow gap between
  // an outer Oak/Cypress and the Abbey boundary wall NEVER squeezes Odysseus back into the trunk!
  cx = clampNum(cx, -COURTYARD_WALK_MAX_ABS_X, COURTYARD_WALK_MAX_ABS_X);
  cz = clampNum(cz, COURTYARD_WALK_MIN_Z, COURTYARD_WALK_MAX_Z);
  for (let i = 0; i < COURTYARD_TREES.length; i++) {
    const t = COURTYARD_TREES[i];
    const dx = cx - t.x;
    const dz = cz - t.z;
    const d = Math.hypot(dx, dz);
    if (d < t.trunkCollisionRadiusM) {
      const r = t.trunkCollisionRadiusM + 0.01;
      if (Math.abs(cx) >= COURTYARD_WALK_MAX_ABS_X - 0.02 && Math.abs(dx) < r) {
        const dzNeed = Math.sqrt(Math.max(0, r * r - dx * dx));
        cz = clampNum(t.z + (dz >= 0 ? 1 : -1) * dzNeed, COURTYARD_WALK_MIN_Z, COURTYARD_WALK_MAX_Z);
      } else if (
        (cz >= COURTYARD_WALK_MAX_Z - 0.02 || cz <= COURTYARD_WALK_MIN_Z + 0.02) &&
        Math.abs(dz) < r
      ) {
        const dxNeed = Math.sqrt(Math.max(0, r * r - dz * dz));
        cx = clampNum(t.x + (dx >= 0 ? 1 : -1) * dxNeed, -COURTYARD_WALK_MAX_ABS_X, COURTYARD_WALK_MAX_ABS_X);
      } else {
        const p = deflectFromCircle(cx, cz, t.x, t.z, r);
        cx = clampNum(p.x, -COURTYARD_WALK_MAX_ABS_X, COURTYARD_WALK_MAX_ABS_X);
        cz = clampNum(p.z, COURTYARD_WALK_MIN_Z, COURTYARD_WALK_MAX_Z);
      }
    }
  }

  return { x: cx, z: cz, enteredInteriorHall: false, enteredValley: false };
}

/**
 * Computes clean third-person outdoor camera bounds:
 *   • Keeps the camera strictly inside the walled abbey grounds
 *   • Prevents the camera from clipping into the solid Great Hall exterior masonry walls,
 *     flying-buttress piers, tower corners, porch cheeks, or north apse buttresses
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
    for (let i = 0; i < CATHEDRAL_CAMERA_BOX_OBSTACLES.length; i++) {
      const box = CATHEDRAL_CAMERA_BOX_OBSTACLES[i];
      const p = deflectFromRectOutside(x, z, box.minX, box.maxX, box.minZ, box.maxZ);
      x = p.x;
      z = p.z;
    }
  }
  return { x, z };
}

/**
 * Fountain-only 3D camera guard (used both by `clampCourtyardCamera3D` and by the unified
 * spring-arm doorway/courtyard camera solver).
 */
export function applyCourtyardFountainCamera3DGuard(
  camX: number,
  camY: number,
  camZ: number
): { x: number; y: number; z: number } {
  let x = camX;
  let y = camY;
  let z = camZ;

  const dx = x - COURTYARD_FOUNTAIN.x;
  const dz = z - COURTYARD_FOUNTAIN.z;
  const dist = Math.hypot(dx, dz);

  // 1. Keep lens cleanly above the octagonal outer basin coping wall (`r in [2.45..3.58m]`)
  if (dist >= 2.42 && dist <= 3.60 && y < COURTYARD_FOUNTAIN.basinRimY + 0.30) {
    y = COURTYARD_FOUNTAIN.basinRimY + 0.30;
  }
  // 2. Keep lens cleanly outside the solid central pedestal, sculpted scalloped stone bowls,
  //    AND the falling outer water-arc curtain (`r = 1.62m`) so the camera NEVER ducks under
  //    the lower bowl or slices through a falling water stream, while leaving `r = 1.86..2.85m`
  //    wide open for close-up basin water orbiting!
  let minCoreR = 0;
  if (y < 1.98) {
    minCoreR = 1.86; // Pedestal + lower grand scalloped bowl (`1.28m`) + falling water-arc curtain (`1.62m`)
  } else if (y < 2.86) {
    minCoreR = 1.22; // Upper scalloped bowl (`0.72m`) + upper water streams (`0.96m`)
  } else if (y < 4.10) {
    minCoreR = 0.68; // Top finial urn, brass nozzle & vertical crown plume
  }
  if (minCoreR > 0 && dist < minCoreR) {
    const p = deflectFromCircle(x, z, COURTYARD_FOUNTAIN.x, COURTYARD_FOUNTAIN.z, minCoreR);
    x = p.x;
    z = p.z;
  }
  // 3. Keep lens cleanly above the water surface if leaning over the pool!
  if (dist < COURTYARD_FOUNTAIN.basinOuterRadiusM && y < COURTYARD_FOUNTAIN.waterSurfaceY + 0.36) {
    y = COURTYARD_FOUNTAIN.waterSurfaceY + 0.36;
  }

  return { x, y, z };
}

/**
 * Tree-trunk 3D camera guard keeping the third-person & wildlife chase camera lens cleanly
 * outside every hollow backface-culled Courtyard Oak & Cypress trunk so orbiting or chasing
 * a climbing squirrel NEVER slips inside the oak bark cylinder (`photo-6`)!
 */
export function applyCourtyardTreeTrunkCameraGuard(
  camX: number,
  camY: number,
  camZ: number
): { x: number; y: number; z: number } {
  let x = camX;
  const y = camY;
  let z = camZ;

  for (let i = 0; i < COURTYARD_TREES.length; i++) {
    const tree = COURTYARD_TREES[i];
    if (tree.kind === 'oak') {
      // Oak root buttress (`0.82m` at ground) tapers smoothly to `0.56m` at the `2.85m` crown fork;
      // add `0.26m` camera near-plane clearance so lens always stays outside bark!
      if (y < 3.45) {
        const tH = clampNum(y / 3.45, 0, 1);
        const minR = 1.06 - tH * 0.22; // 1.06m near roots -> 0.84m near fork
        const dx = x - tree.x;
        const dz = z - tree.z;
        const d = Math.hypot(dx, dz);
        if (d < minR) {
          const p = deflectFromCircle(x, z, tree.x, tree.z, minR);
          x = p.x;
          z = p.z;
        }
      }
    } else if (y < 6.8) {
      // Slender Tuscan cypress trunk/foliage core guard
      const minR = 0.72;
      const dx = x - tree.x;
      const dz = z - tree.z;
      const d = Math.hypot(dx, dz);
      if (d < minR) {
        const p = deflectFromCircle(x, z, tree.x, tree.z, minR);
        x = p.x;
        z = p.z;
      }
    }
  }
  return { x, y, z };
}

/**
 * Close-up-friendly 3D outdoor camera guard:
 *   • Allows orbiting right up next to and over the shimmering Stone Fountain basin & water jets,
 *   • Keeps the lens cleanly outside hollow oak/cypress trunks,
 *   • While strictly preventing the camera lens from ever penetrating the solid central stone pedestal,
 *     the lower/upper scalloped limestone bowls, or the octagonal stone rim coping!
 */
export function clampCourtyardCamera3D(
  camX: number,
  camY: number,
  camZ: number,
  doorOpen01: number,
  activeLeaf: EntranceDoorLeafSide = 'left'
): { x: number; y: number; z: number } {
  const xz = clampCourtyardCameraXZ(camX, camZ, doorOpen01, activeLeaf);
  const f = applyCourtyardFountainCamera3DGuard(xz.x, camY, xz.z);
  return applyCourtyardTreeTrunkCameraGuard(f.x, f.y, f.z);
}

/**
 * 2D Kay-Kajiya ray-segment vs AABB intersection along `P(t) = (px + t*dx, pz + t*dz)`, `t ∈ [0, 1]`.
 * Returns entry fraction `t ∈ (0, 1)` if the segment enters the box from outside, else `1.0`.
 */
export function raySegmentVsAabb2D(
  px: number,
  pz: number,
  dx: number,
  dz: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): number {
  // Ignore if origin itself starts inside box (prevents collapsing the arm to 0 on tangent starts)
  if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
    return 1.0;
  }
  let tMin = 0.0;
  let tMax = 1.0;

  if (Math.abs(dx) < 1e-8) {
    if (px < minX || px > maxX) return 1.0;
  } else {
    const invD = 1 / dx;
    let t1 = (minX - px) * invD;
    let t2 = (maxX - px) * invD;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return 1.0;
  }

  if (Math.abs(dz) < 1e-8) {
    if (pz < minZ || pz > maxZ) return 1.0;
  } else {
    const invD = 1 / dz;
    let t1 = (minZ - pz) * invD;
    let t2 = (maxZ - pz) * invD;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return 1.0;
  }

  return tMin > 1e-5 && tMin < 1.0 ? tMin : 1.0;
}

/**
 * 2D ray-segment intersection against an oriented rectangular slab (used for the swung-open
 * cathedral oak entrance door leaves so the camera arm NEVER clips into or behind an open door!).
 */
function raySegmentVsRotatedSlab2D(
  px: number,
  pz: number,
  dx: number,
  dz: number,
  hingeX: number,
  hingeZ: number,
  ux: number,
  uz: number,
  lengthM: number,
  halfThickM: number,
  startPadM = 0.14,
  endPadM = 0.18
): number {
  const vx = -uz;
  const vz = ux;
  const relX = px - hingeX;
  const relZ = pz - hingeZ;
  const oU = relX * ux + relZ * uz;
  const oV = relX * vx + relZ * vz;
  const dU = dx * ux + dz * uz;
  const dV = dx * vx + dz * vz;
  return raySegmentVsAabb2D(
    oU,
    oV,
    dU,
    dV,
    -startPadM,
    lengthM + endPadM,
    -halfThickM,
    halfThickM
  );
}

export interface GroundCameraSpringArmInput {
  pivotX: number;
  pivotY: number;
  pivotZ: number;
  rawCamX: number;
  rawCamY: number;
  rawCamZ: number;
  onCourtyard: boolean;
  maxInteriorAbsX: number;
  hallMinZ: number;
  doorOpen01: number;
  activeLeaf: EntranceDoorLeafSide;
  /** True when the two-leaf South Wrought-Iron Vista Gate is unlocked & open for Phase 2 exploration. */
  southGateOpen?: boolean;
  /** True when Odysseus is currently walking south of the open South Gate in the Abbey Valley. */
  inValley?: boolean;
}

/**
 * Unified AAA ground-level, doorway & South Gate spring-arm camera obstacle solver shared identically across
 * `floorLevel === 'main'`, `'courtyard'`, and `'valley'`:
 *   • Eliminates jarring POV teleports when walking through the cathedral oak door OR the open South Gate.
 *   • Ray-clips cleanly against solid stone doorway walls, closed oak door leaves, the swept rotated slab of
 *     the swung-open oak door leaf, flanking South Gate stone walls, and all 14 flying-buttress piers + porch cheeks!
 */
export function computeGreatHallGroundCameraSpringArmT(
  input: GroundCameraSpringArmInput
): {
  tHit: number;
  inDoorPortalCorridor: boolean;
  inSouthGateCorridor: boolean;
  outerBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
} {
  const {
    pivotX,
    pivotZ,
    rawCamX,
    rawCamZ,
    onCourtyard,
    maxInteriorAbsX,
    hallMinZ,
    doorOpen01,
    activeLeaf,
    southGateOpen = false,
    inValley = false,
  } = input;

  const dx = rawCamX - pivotX;
  const dz = rawCamZ - pivotZ;
  const doorPassable = doorOpen01 >= ENTRANCE_DOOR_OPEN_PASS_MIN_01;
  // Identical condition on BOTH sides of the threshold (`main` and `courtyard`) so crossing
  // `z = 2.85m` (out) or `z = 2.35m` (in) causes ZERO obstacle-set discontinuity!
  const inDoorPortalCorridor =
    doorPassable &&
    !inValley &&
    Math.abs(pivotX) <= 5.8 &&
    pivotZ >= -5.8 &&
    pivotZ <= 12.2;

  const inSouthGateCorridor =
    Boolean(southGateOpen) &&
    (inValley || (onCourtyard && pivotZ >= 31.0 && Math.abs(pivotX) <= 6.2));

  const courtyardMinX = -(COURTYARD_WALL_HALF_X - 0.65);
  const courtyardMaxX = COURTYARD_WALL_HALF_X - 0.65;
  const courtyardMinZ = COURTYARD_NORTH_WALL_Z + 0.65;
  const courtyardMaxZ = COURTYARD_SOUTH_WALL_Z - 0.65;

  const valleyMinX = -34.0;
  const valleyMaxX = 38.0;
  const valleyMaxZ = 178.3;

  const outerBounds = inDoorPortalCorridor
    ? {
        minX: courtyardMinX,
        maxX: courtyardMaxX,
        minZ: hallMinZ,
        maxZ: courtyardMaxZ,
      }
    : inSouthGateCorridor
      ? {
          minX: inValley ? valleyMinX : courtyardMinX,
          maxX: inValley ? valleyMaxX : courtyardMaxX,
          minZ: courtyardMinZ,
          maxZ: valleyMaxZ,
        }
      : onCourtyard
        ? {
            minX: courtyardMinX,
            maxX: courtyardMaxX,
            minZ: courtyardMinZ,
            maxZ: courtyardMaxZ,
          }
        : {
            minX: -maxInteriorAbsX,
            maxX: maxInteriorAbsX,
            minZ: hallMinZ,
            maxZ: 2.35,
          };

  let tHit = 1.0;

  // 1. Clip ray cleanly against outer enclosing bounds (abbey perimeter walls, valley bounds, or closed nave walls)
  if (dx > 1e-6 && rawCamX > outerBounds.maxX) {
    tHit = Math.min(tHit, Math.max(0, (outerBounds.maxX - pivotX) / dx));
  } else if (dx < -1e-6 && rawCamX < outerBounds.minX) {
    tHit = Math.min(tHit, Math.max(0, (outerBounds.minX - pivotX) / dx));
  }
  if (dz > 1e-6 && rawCamZ > outerBounds.maxZ) {
    tHit = Math.min(tHit, Math.max(0, (outerBounds.maxZ - pivotZ) / dz));
  } else if (dz < -1e-6 && rawCamZ < outerBounds.minZ) {
    tHit = Math.min(tHit, Math.max(0, (outerBounds.minZ - pivotZ) / dz));
  }

  if (inDoorPortalCorridor) {
    // 2A. Open Doorway Portal Corridor: continuous interior <-> exterior camera pass-through!
    // Solid interior nave side walls (`z <= 3.12m`): prevents camera inside the hall from leaving `|x| <= maxInteriorAbsX`
    tHit = Math.min(
      tHit,
      raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, -12.6, -maxInteriorAbsX, hallMinZ - 2.0, 3.12),
      raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, maxInteriorAbsX, 12.6, hallMinZ - 2.0, 3.12)
    );

    // Solid South Entrance Wall split cleanly around the active open oak door leaf aperture!
    const openMinX = activeLeaf === 'left' ? -1.72 : 0.24;
    const openMaxX = activeLeaf === 'left' ? -0.24 : 1.72;
    tHit = Math.min(
      tHit,
      raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, -12.6, openMinX, 2.98, 4.44),
      raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, openMaxX, 12.6, 2.98, 4.44)
    );

    // Exact rotated slab for the swung-open active oak door leaf (prevents camera jamming inside wood!)
    const swingRad = clampNum(doorOpen01, 0, 1) * ENTRANCE_DOOR_MAX_SWING_RAD;
    if (activeLeaf === 'left') {
      // Hinged at (-1.96, 3.43), swings outward +Z via -Y rotation -> dir = (cos(theta), sin(theta))
      tHit = Math.min(
        tHit,
        raySegmentVsRotatedSlab2D(
          pivotX,
          pivotZ,
          dx,
          dz,
          -1.96,
          3.43,
          Math.cos(swingRad),
          Math.sin(swingRad),
          1.96,
          0.28
        )
      );
    } else {
      // Right leaf hinged at (+1.96, 3.43), swings outward +Z via +Y rotation -> dir = (-cos(theta), sin(theta))
      tHit = Math.min(
        tHit,
        raySegmentVsRotatedSlab2D(
          pivotX,
          pivotZ,
          dx,
          dz,
          1.96,
          3.43,
          -Math.cos(swingRad),
          Math.sin(swingRad),
          1.96,
          0.28
        )
      );
      // Left leaf parts slightly ajar (~22°) when Right leaf is pulled open from outside
      const ajarRad = Math.min(swingRad * 1.18, (22 * Math.PI) / 180);
      tHit = Math.min(
        tHit,
        raySegmentVsRotatedSlab2D(
          pivotX,
          pivotZ,
          dx,
          dz,
          -1.96,
          3.43,
          Math.cos(ajarRad),
          Math.sin(ajarRad),
          1.96,
          0.24
        )
      );
    }

    // All exterior porch cheeks, South Tower corner buttresses & flank piers
    for (let i = 0; i < CATHEDRAL_CAMERA_BOX_OBSTACLES.length; i++) {
      const box = CATHEDRAL_CAMERA_BOX_OBSTACLES[i];
      tHit = Math.min(
        tHit,
        raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, box.minX, box.maxX, box.minZ, box.maxZ)
      );
    }
  } else if (onCourtyard) {
    // 2B. Full Courtyard, Open South Gate & Abbey Valley:
    //     Keep cathedral body + flying buttresses solid, AND when in the South Gate / Valley corridor,
    //     ray-clip cleanly against the South abbey stone boundary wall flanking the open 5.1m gate aperture!
    if (pivotZ < 30.0) {
      tHit = Math.min(
        tHit,
        raySegmentVsAabb2D(
          pivotX,
          pivotZ,
          dx,
          dz,
          -(CATHEDRAL_EXTERIOR_HALF_X + 0.44),
          CATHEDRAL_EXTERIOR_HALF_X + 0.44,
          CATHEDRAL_EXTERIOR_NORTH_Z - 0.44,
          CATHEDRAL_EXTERIOR_SOUTH_Z + 0.44
        )
      );
      for (let i = 0; i < CATHEDRAL_CAMERA_BOX_OBSTACLES.length; i++) {
        const box = CATHEDRAL_CAMERA_BOX_OBSTACLES[i];
        tHit = Math.min(
          tHit,
          raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, box.minX, box.maxX, box.minZ, box.maxZ)
        );
      }
    }
    if (inSouthGateCorridor) {
      // Flanking South Abbey Wall slabs outside the clear open gate piers (`|x| > 2.55m`, `z ∈ [38.2..40.3]`)
      tHit = Math.min(
        tHit,
        raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, -22.8, -2.55, 38.2, 40.3),
        raySegmentVsAabb2D(pivotX, pivotZ, dx, dz, 2.55, 22.8, 38.2, 40.3)
      );
    }
  }

  return {
    tHit: clampNum(tHit, 0.05, 1.0),
    inDoorPortalCorridor,
    inSouthGateCorridor,
    outerBounds,
  };
}

