/**
 * Pure Phase 3 Abbeyford Village & Soaring Valley Eagle Math — Zero DOM/WebGL Dependencies.
 *
 * Millimeter-calibrated directly to the verified Phase 3 manifests:
 *   • `public/assets/models/courtyard/AbbeyfordVillageInn.meta.json`
 *   • `public/assets/models/courtyard/CotswoldVillageCluster.meta.json`
 *   • `public/assets/models/courtyard/AbbeyfordVillageProps.meta.json`
 *   • `public/assets/models/wildlife/ValleyEagle.meta.json`
 *
 * Provides:
 *   1. Exact Cotswold Ridge pad grading (`applyAbbeyfordVillageTerrainY`) so every village
 *      building, porch landing, market cross, and cart rests cleanly without floating or soil bleed.
 *   2. Walkable "The Sun & Owl" Inn interior contract: inward `+95°` oak door swing reservation,
 *      zero-dead-zone threshold, 0.78 m SunStaff wall clearance, 6 furniture obstacles, and exact
 *      braided wool hearth rug surface lookup.
 *   3. Village Green props & cluster colliders (open 4.84 m Lychgate arch + 2 piers, Market Cross,
 *      Weavers' House, Garden Cottage, Smithy Barn, Dry-Stone Garden Walls, Fingerpost, Lantern,
 *      Flower Trough, Timber Cart, and Village Benches).
 *   4. 509 m world-spanning Soaring Golden Eagle centripetal Catmull-Rom circuit & animation
 *      clip state machine (`SoarGlide`, `WingBeat`, `BankLeft`, `BankRight`, `DiveSwoop`, `PerchIdle`).
 */

function clampN(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerpN(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstepN01(t: number): number {
  const c = clampN(t, 0, 1);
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

function deflectBox2D(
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

function deflectCircle2D(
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

export interface VillageBox2D {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface VillageTransformXZ {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotY: number;
}

/** Transforms world `(wx, wz)` into local `(lx, lz)` of a node rotated by `rotY` about `+Y`. */
export function worldToLocalY(
  wx: number,
  wz: number,
  originX: number,
  originZ: number,
  rotY: number
): { lx: number; lz: number } {
  const dx = wx - originX;
  const dz = wz - originZ;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  // Three.js RotationY(rotY): worldX = ox + lx*c + lz*s, worldZ = oz - lx*s + lz*c
  return {
    lx: dx * c - dz * s,
    lz: dx * s + dz * c,
  };
}

/** Transforms local `(lx, lz)` of a node rotated by `rotY` about `+Y` into world `(x, z)`. */
export function localToWorldY(
  lx: number,
  lz: number,
  originX: number,
  originZ: number,
  rotY: number
): { x: number; z: number } {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return {
    x: originX + lx * c + lz * s,
    z: originZ - lx * s + lz * c,
  };
}

// ── 1. Canonical Phase 3 Abbeyford Village Manifest Constants ────────────────────────────────

/**
 * Hero Walkable Cotswold Tea Room & Bookshop ("The Sun & Owl") on the west side of Abbeyford Green.
 * Exact match to `public/assets/models/courtyard/AbbeyfordVillageInn.meta.json`.
 */
export const ABBEYFORD_VILLAGE_INN = {
  centerX: -3.0,
  baseY: 4.05,
  centerZ: 146.0,
  rotationYRad: 1.69,
  skirtDepthM: 0.75,
  wallThicknessM: 0.48,
  /** Main stone wall outer half-extents (`footprintXZ: [-6.94..6.94] × [-4.44..4.44]`). */
  exteriorHalfX: 6.94,
  exteriorHalfZ: 4.44,
  /** Porch landing outer Z in inn-local coords (`+6.05 m`, world `(3.007, 4.05, 145.281)`). */
  porchOuterZ: 6.05,
  porchHalfX: 2.1,
  exteriorCollisionMarginM: 0.62,
  /** Room inner wall plane (`polygonXZ: [-6.46..6.46] × [-3.96..3.96]`). */
  interiorBounds: {
    minX: -6.46,
    maxX: 6.46,
    minZ: -3.96,
    maxZ: 3.96,
  } as VillageBox2D,
  /** Interior wall & SunStaff clearance margin (`0.78 m`, matching manifest `staffMargin: 0.80 m`). */
  interiorWallMarginM: 0.78,
  /** Clear timber ceiling beam height (`3.19 m` min clearance -> safe camera ceiling `+3.05 m`). */
  minBeamClearanceM: 3.19,
  doorway: {
    minX: -1.17,
    maxX: 1.17,
    zPlane: 4.44,
    wallInnerZ: 3.96,
    wallOuterZ: 4.44,
    /** Open corridor X bounds (`fullOpenCorridorX: [-0.99, 1.17]`, `2.245 m` clear!). */
    fullOpenMinX: -0.99,
    fullOpenMaxX: 1.17,
    interactRadiusM: 4.35,
  },
  door: {
    nodeName: 'VillageInnDoorLeaf',
    hingeLocalX: -1.165,
    hingeLocalZ: 3.868,
    closedAngleRad: 0,
    /** Inward `+95°` swing into the clear interior foyer pocket (NEVER sweeps outward through Odysseus!). */
    openAngleRad: 1.6580627893946132,
    /** Safe exterior wait stance (`[0, 0, 5.19]` local) while the inward door opens. */
    outsideWaitLocal: [0, 5.19] as const,
    /** Safe interior stand stance (`[0, 0, 1.05]` local) clear of the inward sweep (`z >= 1.49`) when closing. */
    insideSafeLocal: [0, 1.05] as const,
    /** Swept arc reservation rectangle while door is moving (`[-1.58..1.19] × [1.49..4.07]`). */
    sweptReservationLocal: {
      minX: -1.58,
      maxX: 1.19,
      minZ: 1.49,
      maxZ: 4.07,
    } as VillageBox2D,
    /** Resting open oak leaf collision box (`[-1.49..-1.07] × [1.55..3.90]`, expanded slightly for robe). */
    openLeafColliderLocal: {
      minX: -1.62,
      maxX: -0.92,
      minZ: 1.38,
      maxZ: 3.95,
    } as VillageBox2D,
  },
  /** Exact braided oval wool hearth rug inside The Sun & Owl (`center [-0.1, -0.48], radii [2.91, 1.97]`). */
  rug: {
    centerLocalX: -0.1,
    centerLocalZ: -0.48,
    radiusX: 2.91,
    radiusZ: 1.97,
  },
  /** Live animated hearth fire anchor in inn-local coords (`[0, 0.62, -3.27]`, ZERO static flame meshes!). */
  hearthFireAnchorLocal: [0, 0.62, -3.27] as const,
  /** Warm interior & porch lantern light anchors in inn-local coords. */
  lanternLightAnchorsLocal: [
    [-0.98, 2.648, -3.109],
    [0.98, 2.648, -3.109],
    [-5.361, 1.32, -1.509],
    [-5.361, 1.32, 1.509],
    [5.65, 1.109, -1.005],
    [5.65, 1.109, 1.005],
    [-2.22, 2.575, 4.951],
    [2.22, 2.575, 4.951],
  ] as readonly (readonly [number, number, number])[],
  /** Exact 6 interior furniture AABBs from `AbbeyfordVillageInn.meta.json`. */
  furnitureObstaclesLocal: [
    { minX: -1.4755, maxX: 1.4755, minZ: -3.9795, maxZ: -2.6215 }, // CarvedHearth
    { minX: -6.4925, maxX: -4.755, minZ: -1.912, maxZ: 1.912 },    // TeaCounterAndDresser
    { minX: 5.202, maxX: 6.21, minZ: -1.268, maxZ: 1.268 },        // OakTrestleTable
    { minX: 3.298, maxX: 4.408, minZ: 2.7985, maxZ: 3.734 },       // ReadingArmchair
    { minX: -4.631, maxX: -2.389, minZ: -3.9825, maxZ: -3.4175 },  // WesternBookcase
    { minX: 2.389, maxX: 4.631, minZ: -3.9825, maxZ: -3.4175 },    // EasternBookcase
  ] as readonly VillageBox2D[],
  /** Timber porch posts flanking the front landing (`[-1.95..-1.35]` and `[1.35..1.95]`, `z ∈ [5.34..5.95]`). */
  porchPostsLocal: [
    { minX: -1.946, maxX: -1.354, minZ: 5.344, maxZ: 5.954 },
    { minX: 1.354, maxX: 1.946, minZ: 5.344, maxZ: 5.954 },
  ] as readonly VillageBox2D[],
  /** Exterior masonry buttresses & blooming window boxes projecting past main walls. */
  exteriorKeepOutLocal: [
    { minX: -3.75, maxX: 3.75, minZ: -4.995, maxZ: -4.44 }, // ButtressBank
    { minX: 2.64, maxX: 5.81, minZ: 4.44, maxZ: 5.25 },     // NorthWindowBox
    { minX: -5.81, maxX: -2.64, minZ: 4.44, maxZ: 5.25 },   // SouthWindowBox
  ] as readonly VillageBox2D[],
} as const;

export function worldToVillageInnLocal(x: number, z: number): { lx: number; lz: number } {
  return worldToLocalY(
    x,
    z,
    ABBEYFORD_VILLAGE_INN.centerX,
    ABBEYFORD_VILLAGE_INN.centerZ,
    ABBEYFORD_VILLAGE_INN.rotationYRad
  );
}

export function villageInnLocalToWorld(lx: number, lz: number): { x: number; z: number } {
  return localToWorldY(
    lx,
    lz,
    ABBEYFORD_VILLAGE_INN.centerX,
    ABBEYFORD_VILLAGE_INN.centerZ,
    ABBEYFORD_VILLAGE_INN.rotationYRad
  );
}

/** Exact closed-form test against The Sun & Owl's braided oval wool hearth rug (drives wool footsteps!). */
export function isInsideVillageInnRug(x: number, z: number): boolean {
  const { lx, lz } = worldToVillageInnLocal(x, z);
  const nx = (lx - ABBEYFORD_VILLAGE_INN.rug.centerLocalX) / ABBEYFORD_VILLAGE_INN.rug.radiusX;
  const nz = (lz - ABBEYFORD_VILLAGE_INN.rug.centerLocalZ) / ABBEYFORD_VILLAGE_INN.rug.radiusZ;
  return nx * nx + nz * nz <= 1.0;
}

/** Returns true if `(x, z)` lies inside the inward door sweep rectangle (`[-1.58..1.19] × [1.49..4.07]`). */
export function isInsideVillageInnDoorSweepArc(x: number, z: number, extraMarginM = 0): boolean {
  const { lx, lz } = worldToVillageInnLocal(x, z);
  const r = ABBEYFORD_VILLAGE_INN.door.sweptReservationLocal;
  return (
    lx >= r.minX - extraMarginM &&
    lx <= r.maxX + extraMarginM &&
    lz >= r.minZ - extraMarginM &&
    lz <= r.maxZ + extraMarginM
  );
}

/** Computes a safe standing spot clear of The Sun & Owl's inward oak door swing when toggling from inside or outside. */
export function computeSafeVillageInnDoorStandPos(
  x: number,
  z: number
): { readonly x: number; readonly z: number; readonly needsStepBack: boolean } {
  const { lx, lz } = worldToVillageInnLocal(x, z);
  const r = ABBEYFORD_VILLAGE_INN.door.sweptReservationLocal;
  if (lx < r.minX - 0.18 || lx > r.maxX + 0.18 || lz < r.minZ - 0.18 || lz > r.maxZ + 0.25) {
    return { x, z, needsStepBack: false };
  }
  const safeLocal =
    lz >= ABBEYFORD_VILLAGE_INN.doorway.wallInnerZ - 0.15
      ? ABBEYFORD_VILLAGE_INN.door.outsideWaitLocal
      : ABBEYFORD_VILLAGE_INN.door.insideSafeLocal;
  const wp = villageInnLocalToWorld(safeLocal[0], safeLocal[1]);
  return { x: wp.x, z: wp.z, needsStepBack: true };
}

/** Evaluates proximity to The Sun & Owl entrance door for the contextual "Open Inn Door" CTA. */
export function evaluateVillageInnDoorProximity(
  x: number,
  z: number,
  innReady: boolean
): { readonly near: boolean; readonly side: 'outside' | 'inside'; readonly distM: number } {
  if (!innReady) return { near: false, side: 'outside', distM: 99 };
  const { lx, lz } = worldToVillageInnLocal(x, z);
  const distM = Math.hypot(lx, lz - ABBEYFORD_VILLAGE_INN.doorway.zPlane);
  const near = distM <= ABBEYFORD_VILLAGE_INN.doorway.interactRadiusM;
  const side: 'outside' | 'inside' = lz < ABBEYFORD_VILLAGE_INN.doorway.wallInnerZ ? 'inside' : 'outside';
  return { near, side, distM };
}

/**
 * Exact Phase 3 Village Cluster placements (`CotswoldVillageCluster.meta.json`):
 *   • `VillageCottageEast` (Weavers' House)
 *   • `VillageCottageSouth` (Garden Cottage framing the South end of the Village Green)
 *   • `VillageStoneBarn` (Tithe Barn & Smithy with weathervane)
 *   • `VillageLychgate` (Open 4.84 m × 3.41 m Cotswold oak arch straddling SouthGravelLane at Z = 127.65)
 */
export const ABBEYFORD_VILLAGE_CLUSTER = {
  cottageEast: {
    nodeName: 'VillageCottageEast',
    x: 24.0,
    y: 4.0,
    z: 144.0,
    rotY: -Math.PI * 0.5,
    halfX: 5.68,
    halfZ: 3.95,
  },
  cottageSouth: {
    nodeName: 'VillageCottageSouth',
    x: 9.26,
    y: 4.18,
    z: 163.0,
    rotY: Math.PI,
    halfX: 4.92,
    halfZ: 3.12,
    porchHalfX: 1.84,
    porchMaxZ: 4.63,
  },
  stoneBarn: {
    nodeName: 'VillageStoneBarn',
    x: 24.0,
    y: 4.19,
    z: 161.0,
    rotY: -2.5,
    halfX: 5.87,
    halfZ: 3.9,
  },
  lychgate: {
    nodeName: 'VillageLychgate',
    x: 9.26,
    y: 3.17,
    z: 127.65,
    rotY: Math.PI,
    padHalfX: 3.4,
    padHalfZ: 1.25,
    /** Open clear span `4.84 m` wide (`lx ∈ [-2.42..+2.42]`); collide strictly with the two outer stone piers! */
    pierBoxesLocal: [
      { minX: -3.4, maxX: -2.42, minZ: -1.21, maxZ: 1.21 },
      { minX: 2.42, maxX: 3.4, minZ: -1.21, maxZ: 1.21 },
    ] as readonly VillageBox2D[],
  },
} as const;

/**
 * Curated Cotswold dry-stone garden wall segments (`VillageDryStoneWallSegment`, 6.0 m along local X)
 * framing the edges of Abbeyford Village Green without ever encroaching on the lane, green, or doorways!
 */
export interface VillageDryStoneWallPlacement {
  readonly x: number;
  readonly z: number;
  readonly rotY: number;
  /** Optional explicit ground Y; if omitted, sampled cleanly from `getOuterCountrysideY(x, z)`. */
  readonly y?: number;
}

export const ABBEYFORD_DRY_STONE_WALLS: readonly VillageDryStoneWallPlacement[] = [
  // Canonical South-West village boundary behind the Inn & west of South Cottage (matches manifest!)
  { x: -7.0, z: 165.0, rotY: 0, y: 4.2 },
  { x: -1.0, z: 165.0, rotY: 0, y: 4.2 },
  // Flanking north entrance stone garden walls sweeping gracefully left & right from the Lychgate piers
  { x: 2.8, z: 127.65, rotY: 0.08 },
  { x: 15.72, z: 127.65, rotY: -0.08 },
  { x: 21.55, z: 128.45, rotY: -0.22 },
  // East garden edging between Weavers' House and Stone Barn
  { x: 26.8, z: 153.2, rotY: Math.PI * 0.5 },
] as const;

/**
 * Exact Phase 3 Village Props (`AbbeyfordVillageProps.meta.json`):
 *   • `VillageMarketCross` (octagonal stepped Cotswold market cross, center of Village Green)
 *   • `VillageTimberBench` (canonical bench + 1 scenic paired bench on the east green, exact `0.480 m` seat!)
 *   • `VillageFingerpost` (`lowestBladeY = 2.34 m`, clears hat + SunStaff!)
 *   • `VillageLanternPost` (`height 3.15 m`, warm amber lantern at `lightAnchor = [0, 2.624, 0]`)
 *   • `VillageFlowerTrough` (`1.85 × 0.72 m` blooming stone planter)
 *   • `VillageTimberCart` (`wheelContactY = 0` — pad graded flat to `4.195 m`!)
 */
export const ABBEYFORD_VILLAGE_PROPS = {
  marketCross: {
    nodeName: 'VillageMarketCross',
    x: 11.98,
    y: 4.16,
    z: 149.5,
    rotY: Math.PI,
    collisionRadiusM: 2.25, // 1.73 m octagonal base + 0.52 m cloak/SunStaff margin
  },
  fingerpost: {
    nodeName: 'VillageFingerpost',
    x: 12.54,
    y: 3.65,
    z: 135.76,
    rotY: 0,
    lowestBladeY: 2.34,
    /** Narrow post-only collider (`0.58 m`) because lowest oak blade is `2.34 m` above ground (clears Odysseus + staff!). */
    collisionRadiusM: 0.58,
  },
  lanternPost: {
    nodeName: 'VillageLanternPost',
    x: 6.31,
    y: 3.65,
    z: 136.35,
    rotY: 0,
    lightAnchorLocal: [0, 2.624, 0] as const,
    collisionRadiusM: 0.56,
  },
  flowerTrough: {
    nodeName: 'VillageFlowerTrough',
    x: 17.53,
    y: 4.12,
    z: 146.05,
    rotY: -1.57,
    halfX: 0.925,
    halfZ: 0.36,
  },
  timberCart: {
    nodeName: 'VillageTimberCart',
    x: 19.4,
    y: 4.195,
    z: 152.85,
    rotY: -2.33,
    localAABB: { minX: -0.963, maxX: 0.963, minZ: -0.948, maxZ: 2.317 } as VillageBox2D,
  },
  /** Primary & paired village benches (frontAxis = +Z -> Three.js Odysseus facingYaw = rotY + PI). */
  benches: [
    {
      id: 'village-green-west' as const,
      label: 'Abbeyford Green Bench',
      x: 5.65,
      y: 4.14,
      z: 151.9,
      /** Manifest `rotationY = 1.92` (`+Z` front points toward Market Cross at (+0.94, -0.34)) -> Odysseus facingYaw = `1.92 + PI`! */
      modelRotY: 1.92,
      facingYawRad: 1.92 + Math.PI,
      halfLengthM: 1.08,
      halfDepthM: 0.31,
      hasBackrest: true,
    },
    {
      id: 'village-green-north' as const,
      label: 'Weavers’ Green Bench',
      x: 15.2,
      y: 4.02,
      z: 141.6,
      /** Faces South-West toward Market Cross & The Sun & Owl Inn (`+Z` front -> rotY = -0.68 -> facingYaw = -0.68 + PI). */
      modelRotY: -0.68,
      facingYawRad: -0.68 + Math.PI,
      halfLengthM: 1.08,
      halfDepthM: 0.31,
      hasBackrest: true,
    },
  ],
} as const;

/** Walkable outer bounding box of Abbeyford Village Green (union'd with South Lane inside `clampToAbbeyValleyWalkable`). */
export const ABBEYFORD_VILLAGE_WALK_BOUNDS = {
  minX: -12.6,
  maxX: 30.8,
  minZ: 127.6,
  maxZ: 169.8,
} as const;

// ── 2. Cotswold Ridge Terrain Pad Grading & Village Gravel Plaza Geometry ────────────────────

interface OrientedPadSpec {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotY: number;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly featherM: number;
}

const VILLAGE_BUILDING_PADS: readonly OrientedPadSpec[] = [
  // 1. Lychgate arch pad (`Z = 127.65, Y = 3.17`)
  {
    x: ABBEYFORD_VILLAGE_CLUSTER.lychgate.x,
    y: ABBEYFORD_VILLAGE_CLUSTER.lychgate.y,
    z: ABBEYFORD_VILLAGE_CLUSTER.lychgate.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.lychgate.rotY,
    minX: -3.5,
    maxX: 3.5,
    minZ: -1.4,
    maxZ: 1.4,
    featherM: 4.5,
  },
  // 2. Market Cross plaza centerpiece (`(11.98, 4.16, 149.5)`)
  {
    x: ABBEYFORD_VILLAGE_PROPS.marketCross.x,
    y: ABBEYFORD_VILLAGE_PROPS.marketCross.y,
    z: ABBEYFORD_VILLAGE_PROPS.marketCross.z,
    rotY: 0,
    minX: -2.4,
    maxX: 2.4,
    minZ: -2.4,
    maxZ: 2.4,
    featherM: 6.5,
  },
  // 3. Weavers' House (`(24, 4.00, 144)`)
  {
    x: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.x,
    y: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.y,
    z: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.rotY,
    minX: -6.0,
    maxX: 6.0,
    minZ: -3.8,
    maxZ: 4.5,
    featherM: 5.0,
  },
  // 4. South Garden Cottage (`(9.26, 4.18, 163)`)
  {
    x: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.x,
    y: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.y,
    z: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.rotY,
    minX: -5.3,
    maxX: 5.3,
    minZ: -3.4,
    maxZ: 5.1,
    featherM: 5.0,
  },
  // 5. Stone Smithy Barn (`(24, 4.19, 161)`)
  {
    x: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.x,
    y: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.y,
    z: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.z,
    rotY: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.rotY,
    minX: -6.1,
    maxX: 6.1,
    minZ: -4.0,
    maxZ: 4.3,
    featherM: 5.0,
  },
  // 6. Timber Market Cart wheel & support pad (`(19.4, 4.195, 152.85)`) — guarantees wheels sit strictly flush!
  {
    x: ABBEYFORD_VILLAGE_PROPS.timberCart.x,
    y: ABBEYFORD_VILLAGE_PROPS.timberCart.y,
    z: ABBEYFORD_VILLAGE_PROPS.timberCart.z,
    rotY: ABBEYFORD_VILLAGE_PROPS.timberCart.rotY,
    minX: -1.15,
    maxX: 1.15,
    minZ: -1.1,
    maxZ: 2.5,
    featherM: 3.0,
  },
  // 7. Primary Village Timber Bench (`(5.65, 4.14, 151.9)`)
  {
    x: ABBEYFORD_VILLAGE_PROPS.benches[0].x,
    y: ABBEYFORD_VILLAGE_PROPS.benches[0].y,
    z: ABBEYFORD_VILLAGE_PROPS.benches[0].z,
    rotY: ABBEYFORD_VILLAGE_PROPS.benches[0].modelRotY,
    minX: -1.4,
    maxX: 1.4,
    minZ: -0.65,
    maxZ: 0.95,
    featherM: 3.2,
  },
  // 8. Flower Trough (`(17.53, 4.12, 146.05)`)
  {
    x: ABBEYFORD_VILLAGE_PROPS.flowerTrough.x,
    y: ABBEYFORD_VILLAGE_PROPS.flowerTrough.y,
    z: ABBEYFORD_VILLAGE_PROPS.flowerTrough.z,
    rotY: ABBEYFORD_VILLAGE_PROPS.flowerTrough.rotY,
    minX: -1.1,
    maxX: 1.1,
    minZ: -0.55,
    maxZ: 0.55,
    featherM: 2.8,
  },
] as const;

/**
 * Smoothly grades the sunny South Ridge plateau (`Z >= 120 m`) for Abbeyford Village:
 *   • Flattens every cottage, barn, lychgate, market cross, cart, and bench pad cleanly with zero seams.
 *   • Grades *The Sun & Owl* porch landing flush to `4.05 m` while dipping terrain cleanly to `3.86 m`
 *     under the interior flagstones so soil NEVER bleeds through the indoor floor!
 */
export function applyAbbeyfordVillageTerrainY(wx: number, wz: number, currentY: number): number {
  if (wz < 119.5 || wz > 184.0 || wx < -24.0 || wx > 44.0) return currentY;

  let y = currentY;

  // 1. Gently harmonize the broad Village Green plaza saucer (`X ∈ [2..19], Z ∈ [134..158]`) to `4.10 m`
  const greenD = distToBox2D(wx, wz, 3.2, 18.2, 138.0, 155.5);
  if (greenD < 8.5) {
    const w = (1 - smoothstepN01(greenD / 8.5)) * 0.68;
    y = lerpN(y, 4.11, w);
  }

  // 2. Grade each Village Cluster & Prop pad cleanly to its exact manifest elevation
  for (let i = 0; i < VILLAGE_BUILDING_PADS.length; i++) {
    const pad = VILLAGE_BUILDING_PADS[i];
    const { lx, lz } = worldToLocalY(wx, wz, pad.x, pad.z, pad.rotY);
    const d = distToBox2D(lx, lz, pad.minX, pad.maxX, pad.minZ, pad.maxZ);
    if (d < pad.featherM) {
      const w = 1 - smoothstepN01(d / pad.featherM);
      y = lerpN(y, pad.y, w);
    }
  }

  // 3. Grade "The Sun & Owl" Inn pad (`(-3, 4.05, 146)`, `rotY = 1.69`):
  //    • Exterior perimeter & porch landing flush at `4.05 m` (matches outer gravel apron seamlessly!)
  //    • Interior footprint (`[-6.46..6.46] × [-3.96..3.96]`) depressed gently `-0.20 m` to `3.85 m`
  //      so zero outdoor grass/soil triangles can ever poke through the interior stone flagstones!
  const innLocal = worldToVillageInnLocal(wx, wz);
  const innOuterD = distToBox2D(innLocal.lx, innLocal.lz, -7.2, 7.2, -5.0, 6.4);
  if (innOuterD < 5.5) {
    const outerW = 1 - smoothstepN01(innOuterD / 5.5);
    y = lerpN(y, ABBEYFORD_VILLAGE_INN.baseY, outerW);
  }
  const innFloorD = distToBox2D(innLocal.lx, innLocal.lz, -6.25, 6.25, -3.75, 3.72);
  if (innFloorD < 0.72) {
    const cutW = 1 - smoothstepN01(innFloorD / 0.72);
    y = lerpN(y, ABBEYFORD_VILLAGE_INN.baseY - 0.20, cutW);
  }

  return y;
}

/**
 * Returns `true` when `(x, z)` lies on the sunlit gravel plaza of Abbeyford Village Green
 * (connecting the extended South Gravel Lane through the Lychgate around the Market Cross,
 * straight to *The Sun & Owl* porch landing, South Garden Cottage porch, and East Cottage/Barn).
 */
export function isOnAbbeyfordVillageGravelPlaza(x: number, z: number, marginM = 0): boolean {
  if (z < 130.0 - marginM || z > 161.5 + marginM || x < 1.5 - marginM || x > 22.5 + marginM) {
    return false;
  }
  // 1. Central octagonal Market Cross gravel square (`(11.98, 149.5)`, radius 5.3 m)
  if (Math.hypot(x - 11.4, z - 149.2) <= 5.45 + marginM) return true;
  // 2. Lane widening south of the Lychgate (`Z = 130..158.6`, `X = 9.26 ± 2.45`)
  if (z >= 130.0 - marginM && z <= 158.8 + marginM && Math.abs(x - 9.26) <= 2.45 + marginM) return true;
  // 3. West spur from Village Green directly onto "The Sun & Owl" porch landing (`(3.01, 145.28)`)
  if (x >= 2.2 - marginM && x <= 11.2 + marginM && z >= 143.0 - marginM && z <= 148.2 + marginM) return true;
  // 4. East spur to Weavers' House door & Timber Cart / Barn apron
  if (x >= 11.5 - marginM && x <= 20.6 + marginM && z >= 142.8 - marginM && z <= 146.4 + marginM) return true;
  if (x >= 14.0 - marginM && x <= 20.8 + marginM && z >= 149.2 - marginM && z <= 156.2 + marginM) return true;
  return false;
}

/**
 * Returns `true` if `(x, z)` lies inside ANY Abbeyford Village building, lychgate pier, market cross,
 * dry-stone wall, cart, flower trough, or bench footprint — keeping 3D meadow grass strictly outside!
 */
export function isInsideAbbeyfordVillageOccupiedFootprint(
  x: number,
  z: number,
  marginM = 0.45
): boolean {
  if (z < 124.0 - marginM || z > 172.0 + marginM || x < -14.0 - marginM || x > 34.0 + marginM) {
    return false;
  }
  // 1. The Sun & Owl Inn (main stone block + front timber porch)
  const inn = worldToVillageInnLocal(x, z);
  if (
    Math.abs(inn.lx) <= ABBEYFORD_VILLAGE_INN.exteriorHalfX + 0.35 + marginM &&
    inn.lz >= -5.05 - marginM &&
    inn.lz <= ABBEYFORD_VILLAGE_INN.exteriorHalfZ + 0.85 + marginM
  ) {
    return true;
  }
  if (
    Math.abs(inn.lx) <= ABBEYFORD_VILLAGE_INN.porchHalfX + 0.25 + marginM &&
    inn.lz >= 4.0 &&
    inn.lz <= ABBEYFORD_VILLAGE_INN.porchOuterZ + 0.45 + marginM
  ) {
    return true;
  }

  // 2. Village Cottages & Stone Barn
  const ce = worldToLocalY(
    x,
    z,
    ABBEYFORD_VILLAGE_CLUSTER.cottageEast.x,
    ABBEYFORD_VILLAGE_CLUSTER.cottageEast.z,
    ABBEYFORD_VILLAGE_CLUSTER.cottageEast.rotY
  );
  if (
    Math.abs(ce.lx) <= ABBEYFORD_VILLAGE_CLUSTER.cottageEast.halfX + marginM &&
    Math.abs(ce.lz) <= ABBEYFORD_VILLAGE_CLUSTER.cottageEast.halfZ + marginM
  ) {
    return true;
  }

  const cs = worldToLocalY(
    x,
    z,
    ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.x,
    ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.z,
    ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.rotY
  );
  if (
    (Math.abs(cs.lx) <= ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.halfX + marginM &&
      Math.abs(cs.lz) <= ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.halfZ + marginM) ||
    (Math.abs(cs.lx) <= ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.porchHalfX + marginM &&
      cs.lz >= 2.8 &&
      cs.lz <= ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.porchMaxZ + marginM)
  ) {
    return true;
  }

  const sb = worldToLocalY(
    x,
    z,
    ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.x,
    ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.z,
    ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.rotY
  );
  if (
    Math.abs(sb.lx) <= ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.halfX + marginM &&
    Math.abs(sb.lz) <= ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.halfZ + marginM
  ) {
    return true;
  }

  // 3. Lychgate piers (keep gravel clear underneath too via lane check!)
  const lg = worldToLocalY(
    x,
    z,
    ABBEYFORD_VILLAGE_CLUSTER.lychgate.x,
    ABBEYFORD_VILLAGE_CLUSTER.lychgate.z,
    ABBEYFORD_VILLAGE_CLUSTER.lychgate.rotY
  );
  if (Math.abs(lg.lx) <= 3.5 + marginM && Math.abs(lg.lz) <= 1.35 + marginM) {
    return true;
  }

  // 4. Market Cross, Fingerpost, Lantern, Flower Trough, Timber Cart, Benches
  if (
    Math.hypot(x - ABBEYFORD_VILLAGE_PROPS.marketCross.x, z - ABBEYFORD_VILLAGE_PROPS.marketCross.z) <=
    1.85 + marginM
  ) {
    return true;
  }
  if (
    Math.hypot(x - ABBEYFORD_VILLAGE_PROPS.fingerpost.x, z - ABBEYFORD_VILLAGE_PROPS.fingerpost.z) <=
    0.48 + marginM
  ) {
    return true;
  }
  if (
    Math.hypot(x - ABBEYFORD_VILLAGE_PROPS.lanternPost.x, z - ABBEYFORD_VILLAGE_PROPS.lanternPost.z) <=
    0.48 + marginM
  ) {
    return true;
  }
  const ft = worldToLocalY(
    x,
    z,
    ABBEYFORD_VILLAGE_PROPS.flowerTrough.x,
    ABBEYFORD_VILLAGE_PROPS.flowerTrough.z,
    ABBEYFORD_VILLAGE_PROPS.flowerTrough.rotY
  );
  if (
    Math.abs(ft.lx) <= ABBEYFORD_VILLAGE_PROPS.flowerTrough.halfX + marginM &&
    Math.abs(ft.lz) <= ABBEYFORD_VILLAGE_PROPS.flowerTrough.halfZ + marginM
  ) {
    return true;
  }
  const tc = worldToLocalY(
    x,
    z,
    ABBEYFORD_VILLAGE_PROPS.timberCart.x,
    ABBEYFORD_VILLAGE_PROPS.timberCart.z,
    ABBEYFORD_VILLAGE_PROPS.timberCart.rotY
  );
  if (
    tc.lx >= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.minX - marginM &&
    tc.lx <= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.maxX + marginM &&
    tc.lz >= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.minZ - marginM &&
    tc.lz <= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.maxZ + marginM
  ) {
    return true;
  }

  for (let i = 0; i < ABBEYFORD_DRY_STONE_WALLS.length; i++) {
    const w = ABBEYFORD_DRY_STONE_WALLS[i];
    const wl = worldToLocalY(x, z, w.x, w.z, w.rotY);
    if (Math.abs(wl.lx) <= 3.05 + marginM && Math.abs(wl.lz) <= 0.42 + marginM) {
      return true;
    }
  }

  return false;
}

// ── 3. Walkable "The Sun & Owl" Inn & Village Green Collision Solvers ────────────────────────

export interface VillageInnWalkState {
  readonly innReady: boolean;
  readonly innDoorOpen01: number;
  readonly innDoorMoving: boolean;
  readonly clusterLoaded: boolean;
  readonly propsLoaded: boolean;
}

/**
 * Resolves walking inside "The Sun & Owl" Inn and across its inward-swinging doorway threshold.
 * Returns `null` if `(rawX, rawZ)` is cleanly outside the Inn room/doorway so outdoor clamping runs normally.
 */
export function clampInsideVillageInnIfApplicable(
  rawX: number,
  rawZ: number,
  state: VillageInnWalkState
): { readonly x: number; readonly y: number; readonly z: number; readonly surface: 'inn-floor' | 'inn-rug'; readonly insideInn: boolean } | null {
  if (!state.innReady) return null;
  const innLocal = worldToVillageInnLocal(rawX, rawZ);
  const b = ABBEYFORD_VILLAGE_INN.interiorBounds;
  const wallM = ABBEYFORD_VILLAGE_INN.interiorWallMarginM;
  const doorPassable = !state.innDoorMoving && state.innDoorOpen01 >= 0.90;
  // Passable clear corridor inside open door (`fullOpenCorridorX = [-0.99, 1.17]`, inset by 0.36 m for robe/staff)
  const passMinX = ABBEYFORD_VILLAGE_INN.doorway.fullOpenMinX + 0.36; // -0.63
  const passMaxX = ABBEYFORD_VILLAGE_INN.doorway.fullOpenMaxX - 0.36; // +0.81

  const inRoom =
    innLocal.lx >= b.minX - 0.08 &&
    innLocal.lx <= b.maxX + 0.08 &&
    innLocal.lz >= b.minZ - 0.08 &&
    innLocal.lz <= b.maxZ + 0.08;
  const inDoorTunnel =
    doorPassable &&
    innLocal.lx >= passMinX - 0.36 &&
    innLocal.lx <= passMaxX + 0.36 &&
    innLocal.lz >= b.maxZ - 0.95 &&
    innLocal.lz <= ABBEYFORD_VILLAGE_INN.exteriorHalfZ + ABBEYFORD_VILLAGE_INN.exteriorCollisionMarginM + 0.16;

  if (!inRoom && !inDoorTunnel) return null;

  let lx = innLocal.lx;
  let lz = innLocal.lz;
  // Engage exit doorway funnel cleanly inside `b.maxZ - wallM` (`3.18 m -> trigger at 2.94 m`) for ZERO exit dead-zone!
  const exitTriggerZ = b.maxZ - (wallM + 0.24);
  const inDoorBand =
    doorPassable &&
    lx >= passMinX - 0.34 &&
    lx <= passMaxX + 0.34 &&
    lz >= exitTriggerZ;

  if (inDoorBand) {
    const funnelT = smoothstepN01((lz - exitTriggerZ) / 0.55);
    const minXHere = lerpN(passMinX - 0.24, passMinX, funnelT);
    const maxXHere = lerpN(passMaxX + 0.24, passMaxX, funnelT);
    lx = clampN(lx, minXHere, maxXHere);
    lz = Math.max(b.minZ + wallM, lz);
  } else {
    lx = clampN(lx, b.minX + wallM, b.maxX - wallM);
    lz = clampN(lz, b.minZ + wallM, b.maxZ - wallM);
  }

  // While the inward door is moving, reserve the full inward swept rectangle so Odysseus never clips the swinging leaf!
  if (state.innDoorMoving) {
    const sw = ABBEYFORD_VILLAGE_INN.door.sweptReservationLocal;
    const sp = deflectBox2D(lx, lz, sw.minX - 0.25, sw.maxX + 0.25, sw.minZ - 0.35, sw.maxZ + 0.25);
    lx = sp.x;
    lz = sp.z;
  } else if (doorPassable) {
    // Once fully open, release swept rectangle & collide ONLY with the resting open oak leaf!
    const leaf = ABBEYFORD_VILLAGE_INN.door.openLeafColliderLocal;
    const lp = deflectBox2D(lx, lz, leaf.minX, leaf.maxX, leaf.minZ, leaf.maxZ);
    lx = lp.x;
    lz = lp.z;
  }

  // Deflect smoothly around all 6 interior furniture obstacles (`+0.62 m` SunStaff/cloak margin!)
  for (let i = 0; i < ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal.length; i++) {
    const ob = ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[i];
    const p = deflectBox2D(lx, lz, ob.minX - 0.62, ob.maxX + 0.62, ob.minZ - 0.62, ob.maxZ + 0.62);
    lx = p.x;
    lz = p.z;
  }

  if (!inDoorBand) {
    lx = clampN(lx, b.minX + wallM, b.maxX - wallM);
    lz = clampN(lz, b.minZ + wallM, b.maxZ - wallM);
  } else {
    lx = clampN(lx, passMinX - 0.24, passMaxX + 0.24);
  }

  const wp = villageInnLocalToWorld(lx, lz);
  const stillInside = lz <= b.maxZ + 0.35;
  return {
    x: wp.x,
    y: ABBEYFORD_VILLAGE_INN.baseY,
    z: wp.z,
    surface: isInsideVillageInnRug(wp.x, wp.z) ? 'inn-rug' : 'inn-floor',
    insideInn: stillInside,
  };
}

/**
 * Deflects outdoor walker `(cx, cz)` cleanly around all Abbeyford Village exterior buildings,
 * Lychgate piers (leaving the 4.84 m central lane completely unobstructed!), Market Cross,
 * Fingerpost, Lantern Post, Flower Trough, Timber Cart, and Dry-Stone Garden Walls.
 */
export function deflectOutdoorFromAbbeyfordVillage(
  rawX: number,
  rawZ: number,
  state: VillageInnWalkState
): { x: number; z: number } {
  if (rawZ < 122.0) return { x: rawX, z: rawZ };

  let cx = rawX;
  let cz = rawZ;

  // 1. Exterior of "The Sun & Owl" Inn (preserving open inward doorway entry!)
  if (state.innReady) {
    const il = worldToVillageInnLocal(cx, cz);
    const doorPassable = !state.innDoorMoving && state.innDoorOpen01 >= 0.90;
    const passMinX = ABBEYFORD_VILLAGE_INN.doorway.fullOpenMinX + 0.36;
    const passMaxX = ABBEYFORD_VILLAGE_INN.doorway.fullOpenMaxX - 0.36;
    const inOpenDoorway =
      doorPassable &&
      il.lx >= passMinX &&
      il.lx <= passMaxX &&
      il.lz >= ABBEYFORD_VILLAGE_INN.interiorBounds.maxZ - 0.15;

    let lx = il.lx;
    let lz = il.lz;
    const m = ABBEYFORD_VILLAGE_INN.exteriorCollisionMarginM;
    if (!inOpenDoorway) {
      const p = deflectBox2D(
        lx,
        lz,
        -(ABBEYFORD_VILLAGE_INN.exteriorHalfX + m),
        ABBEYFORD_VILLAGE_INN.exteriorHalfX + m,
        -(ABBEYFORD_VILLAGE_INN.exteriorHalfZ + m),
        ABBEYFORD_VILLAGE_INN.exteriorHalfZ + m
      );
      lx = p.x;
      lz = p.z;
    }
    // Timber porch posts & exterior masonry buttresses / blooming window boxes
    for (let i = 0; i < ABBEYFORD_VILLAGE_INN.porchPostsLocal.length; i++) {
      const post = ABBEYFORD_VILLAGE_INN.porchPostsLocal[i];
      const pp = deflectBox2D(lx, lz, post.minX - 0.42, post.maxX + 0.42, post.minZ - 0.42, post.maxZ + 0.42);
      lx = pp.x;
      lz = pp.z;
    }
    for (let i = 0; i < ABBEYFORD_VILLAGE_INN.exteriorKeepOutLocal.length; i++) {
      const ko = ABBEYFORD_VILLAGE_INN.exteriorKeepOutLocal[i];
      const kp = deflectBox2D(lx, lz, ko.minX - 0.46, ko.maxX + 0.46, ko.minZ - 0.46, ko.maxZ + 0.46);
      lx = kp.x;
      lz = kp.z;
    }
    if (lx !== il.lx || lz !== il.lz) {
      const wp = villageInnLocalToWorld(lx, lz);
      cx = wp.x;
      cz = wp.z;
    }
  }

  // 2. Village Cluster (East Weavers' Cottage, South Garden Cottage, Stone Barn, Lychgate Piers, Dry-Stone Walls)
  if (state.clusterLoaded) {
    const bm = 0.62;
    // East Weavers' House
    {
      const c = ABBEYFORD_VILLAGE_CLUSTER.cottageEast;
      const l = worldToLocalY(cx, cz, c.x, c.z, c.rotY);
      const p = deflectBox2D(l.lx, l.lz, -(c.halfX + bm), c.halfX + bm, -(c.halfZ + bm), c.halfZ + bm);
      if (p.x !== l.lx || p.z !== l.lz) {
        const w = localToWorldY(p.x, p.z, c.x, c.z, c.rotY);
        cx = w.x;
        cz = w.z;
      }
    }
    // South Garden Cottage (main block + front garden porch)
    {
      const c = ABBEYFORD_VILLAGE_CLUSTER.cottageSouth;
      const l = worldToLocalY(cx, cz, c.x, c.z, c.rotY);
      let lx = l.lx;
      let lz = l.lz;
      const p1 = deflectBox2D(lx, lz, -(c.halfX + bm), c.halfX + bm, -(c.halfZ + bm), c.halfZ + bm);
      lx = p1.x;
      lz = p1.z;
      const p2 = deflectBox2D(
        lx,
        lz,
        -(c.porchHalfX + 0.48),
        c.porchHalfX + 0.48,
        c.halfZ - 0.1,
        c.porchMaxZ + 0.52
      );
      lx = p2.x;
      lz = p2.z;
      if (lx !== l.lx || lz !== l.lz) {
        const w = localToWorldY(lx, lz, c.x, c.z, c.rotY);
        cx = w.x;
        cz = w.z;
      }
    }
    // Stone Smithy Barn
    {
      const c = ABBEYFORD_VILLAGE_CLUSTER.stoneBarn;
      const l = worldToLocalY(cx, cz, c.x, c.z, c.rotY);
      const p = deflectBox2D(l.lx, l.lz, -(c.halfX + bm), c.halfX + bm, -(c.halfZ + bm), c.halfZ + bm);
      if (p.x !== l.lx || p.z !== l.lz) {
        const w = localToWorldY(p.x, p.z, c.x, c.z, c.rotY);
        cx = w.x;
        cz = w.z;
      }
    }
    // Lychgate: collide STRICTLY with the two outer stone piers, keeping the full 4.84 m lane arch unobstructed!
    {
      const lg = ABBEYFORD_VILLAGE_CLUSTER.lychgate;
      const l = worldToLocalY(cx, cz, lg.x, lg.z, lg.rotY);
      let lx = l.lx;
      let lz = l.lz;
      for (let i = 0; i < lg.pierBoxesLocal.length; i++) {
        const pier = lg.pierBoxesLocal[i];
        const pp = deflectBox2D(lx, lz, pier.minX - 0.45, pier.maxX + 0.45, pier.minZ - 0.45, pier.maxZ + 0.45);
        lx = pp.x;
        lz = pp.z;
      }
      if (lx !== l.lx || lz !== l.lz) {
        const w = localToWorldY(lx, lz, lg.x, lg.z, lg.rotY);
        cx = w.x;
        cz = w.z;
      }
    }
    // Modular Dry-Stone Garden Walls (`6.0 m × 0.68 m`)
    for (let i = 0; i < ABBEYFORD_DRY_STONE_WALLS.length; i++) {
      const wall = ABBEYFORD_DRY_STONE_WALLS[i];
      const l = worldToLocalY(cx, cz, wall.x, wall.z, wall.rotY);
      const p = deflectBox2D(l.lx, l.lz, -3.45, 3.45, -0.82, 0.82);
      if (p.x !== l.lx || p.z !== l.lz) {
        const w = localToWorldY(p.x, p.z, wall.x, wall.z, wall.rotY);
        cx = w.x;
        cz = w.z;
      }
    }
  }

  // 3. Village Green Props (Market Cross, Fingerpost trunk, Lantern Post, Flower Trough, Timber Cart)
  //    (Note: Village Benches are deflected via `ABBEY_VALLEY_BENCHES` with `ignoreBenchId` stand-up support!)
  if (state.propsLoaded) {
    const mc = deflectCircle2D(
      cx,
      cz,
      ABBEYFORD_VILLAGE_PROPS.marketCross.x,
      ABBEYFORD_VILLAGE_PROPS.marketCross.z,
      ABBEYFORD_VILLAGE_PROPS.marketCross.collisionRadiusM
    );
    cx = mc.x;
    cz = mc.z;

    const fp = deflectCircle2D(
      cx,
      cz,
      ABBEYFORD_VILLAGE_PROPS.fingerpost.x,
      ABBEYFORD_VILLAGE_PROPS.fingerpost.z,
      ABBEYFORD_VILLAGE_PROPS.fingerpost.collisionRadiusM
    );
    cx = fp.x;
    cz = fp.z;

    const lp = deflectCircle2D(
      cx,
      cz,
      ABBEYFORD_VILLAGE_PROPS.lanternPost.x,
      ABBEYFORD_VILLAGE_PROPS.lanternPost.z,
      ABBEYFORD_VILLAGE_PROPS.lanternPost.collisionRadiusM
    );
    cx = lp.x;
    cz = lp.z;

    {
      const ft = ABBEYFORD_VILLAGE_PROPS.flowerTrough;
      const l = worldToLocalY(cx, cz, ft.x, ft.z, ft.rotY);
      const p = deflectBox2D(l.lx, l.lz, -(ft.halfX + 0.48), ft.halfX + 0.48, -(ft.halfZ + 0.48), ft.halfZ + 0.48);
      if (p.x !== l.lx || p.z !== l.lz) {
        const w = localToWorldY(p.x, p.z, ft.x, ft.z, ft.rotY);
        cx = w.x;
        cz = w.z;
      }
    }
    {
      const tc = ABBEYFORD_VILLAGE_PROPS.timberCart;
      const l = worldToLocalY(cx, cz, tc.x, tc.z, tc.rotY);
      const p = deflectBox2D(
        l.lx,
        l.lz,
        tc.localAABB.minX - 0.5,
        tc.localAABB.maxX + 0.5,
        tc.localAABB.minZ - 0.5,
        tc.localAABB.maxZ + 0.5
      );
      if (p.x !== l.lx || p.z !== l.lz) {
        const w = localToWorldY(p.x, p.z, tc.x, tc.z, tc.rotY);
        cx = w.x;
        cz = w.z;
      }
    }
  }

  return { x: cx, z: cz };
}

// ── 4. Soaring Golden Eagle (`ValleyEagle.glb`) Panoramic World Flight Circuit ───────────────

export type ValleyEagleClipName =
  | 'SoarGlide'
  | 'WingBeat'
  | 'BankLeft'
  | 'BankRight'
  | 'DiveSwoop'
  | 'PerchIdle';

/**
 * Exact 18 world-space centripetal Catmull-Rom flight knots from `ValleyEagle.meta.json`
 * spanning ~509 m over the Great Hall Cathedral, South Courtyard, Stone Brook Bridge,
 * Abbeyford Village Green & The Sun & Owl Inn, and Brook Cottage!
 */
export const VALLEY_EAGLE_CIRCUIT_KNOTS: readonly (readonly [number, number, number])[] = [
  [18, 39, -41],
  [33, 37, -7],
  [21, 34, 30],
  [9, 27, 59],
  [7.99, 25, 78.9],
  [12, 27, 105],
  [22, 27, 130],
  [13, 26, 151],
  [6, 27, 171],
  [-13, 27.5, 179],
  [-25, 29, 157],
  [-20, 28, 127],
  [-14, 24, 95],
  [-20.5, 22, 62],
  [-11, 29, 36],
  [-7, 40, -1],
  [-10, 42, -25],
  [-3, 42, -45],
] as const;

export const VALLEY_EAGLE_SPEC = {
  wingspanM: 2.05,
  lengthM: 0.86,
  /** Exact talon contact offset for `PerchIdle` (`supportY + 0.20257956`). */
  perchFootOffsetY: 0.20257956,
  /** Conservative bounding-sphere radius during clip crossfades (`1.6 m`). */
  cullingRadiusM: 1.6,
  /** Graceful panoramic soaring airspeed (`9.2 m/s`, ~55 s per grand world lap). */
  speedMps: 9.2,
  /** Local body follow anchor (`[0, 0.055, 0.015]`). */
  cameraFollowAnchor: [0, 0.055, 0.015] as const,
} as const;

interface SampledCircuitPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly cumLen: number;
}

/** Evaluates a single centripetal Catmull-Rom segment (alpha = 0.5) at local `u ∈ [0..1]`. */
function evalCentripetalCR3(
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  p3: readonly [number, number, number],
  u: number
): [number, number, number] {
  const distPow = (a: readonly [number, number, number], b: readonly [number, number, number]) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    return Math.pow(Math.max(1e-4, d), 0.5);
  };
  const t0 = 0;
  const t1 = t0 + distPow(p0, p1);
  const t2 = t1 + distPow(p1, p2);
  const t3 = t2 + distPow(p2, p3);
  const t = t1 + (t2 - t1) * u;

  const lerp3 = (
    a: readonly [number, number, number],
    b: readonly [number, number, number],
    w: number
  ): [number, number, number] => [
    a[0] + (b[0] - a[0]) * w,
    a[1] + (b[1] - a[1]) * w,
    a[2] + (b[2] - a[2]) * w,
  ];

  const A1 = lerp3(p0, p1, (t - t0) / (t1 - t0));
  const A2 = lerp3(p1, p2, (t - t1) / (t2 - t1));
  const A3 = lerp3(p2, p3, (t - t2) / (t3 - t2));
  const B1 = lerp3(A1, A2, (t - t0) / (t2 - t0));
  const B2 = lerp3(A2, A3, (t - t1) / (t3 - t1));
  return lerp3(B1, B2, (t - t1) / (t2 - t1));
}

/** Pre-baked arc-length-parameterized closed 509 m eagle circuit table (1,080 samples, O(log N) lookup). */
const EAGLE_CIRCUIT_TABLE: { readonly pts: readonly SampledCircuitPoint[]; readonly totalLen: number } = (() => {
  const knots = VALLEY_EAGLE_CIRCUIT_KNOTS;
  const n = knots.length;
  const subPerSeg = 60;
  const pts: SampledCircuitPoint[] = [];
  let cumLen = 0;
  let prev: [number, number, number] | null = null;
  for (let seg = 0; seg < n; seg++) {
    const p0 = knots[(seg - 1 + n) % n];
    const p1 = knots[seg];
    const p2 = knots[(seg + 1) % n];
    const p3 = knots[(seg + 2) % n];
    for (let k = 0; k < subPerSeg; k++) {
      const p = evalCentripetalCR3(p0, p1, p2, p3, k / subPerSeg);
      if (prev) {
        cumLen += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
      }
      pts.push({ x: p[0], y: p[1], z: p[2], cumLen });
      prev = p;
    }
  }
  // Close loop seamlessly back to pts[0]
  if (prev && pts.length > 0) {
    cumLen += Math.hypot(pts[0].x - prev[0], pts[0].y - prev[1], pts[0].z - prev[2]);
  }
  return { pts, totalLen: cumLen };
})();

export const VALLEY_EAGLE_CIRCUIT_LENGTH_M = EAGLE_CIRCUIT_TABLE.totalLen;

/** Samples exact world position `(x, y, z)` at normalized arc-length `u ∈ [0..1)` along the eagle circuit. */
export function sampleValleyEagleCircuitPoint(uRaw: number): { x: number; y: number; z: number } {
  const u = ((uRaw % 1) + 1) % 1;
  const targetLen = u * EAGLE_CIRCUIT_TABLE.totalLen;
  const pts = EAGLE_CIRCUIT_TABLE.pts;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pts[mid].cumLen <= targetLen) lo = mid;
    else hi = mid - 1;
  }
  const a = pts[lo];
  const b = pts[(lo + 1) % pts.length];
  const segLen =
    lo + 1 < pts.length ? b.cumLen - a.cumLen : EAGLE_CIRCUIT_TABLE.totalLen - a.cumLen;
  const frac = segLen > 1e-6 ? clampN((targetLen - a.cumLen) / segLen, 0, 1) : 0;
  return {
    x: lerpN(a.x, b.x, frac),
    y: lerpN(a.y, b.y, frac),
    z: lerpN(a.z, b.z, frac),
  };
}

export interface ValleyEagleState {
  elapsedSec: number;
  circuitU: number;
  x: number;
  y: number;
  z: number;
  /** Scene root Three.js `rotation.y` (`+Z` forward -> `Math.atan2(dirX, dirZ)`). */
  modelYawRad: number;
  /** Camera / Great Hall canonical forward yaw (`-Z` forward -> `Math.atan2(-dirX, -dirZ)`). */
  cameraYawRad: number;
  /** Gentle climb/dive pitch angle of travel tangent (radians, for camera alignment ONLY — never double-pitched on root!). */
  pitchRad: number;
  /** Instantaneous horizontal turn rate (`rad/s`, positive = turning left, negative = turning right). */
  turnRateRadPerSec: number;
  /** Vertical velocity (`m/s`). */
  verticalVelMps: number;
  /** Active skeletal clip (`BankLeft`/`BankRight`/`DiveSwoop` include baked roll/pitch!). */
  clip: ValleyEagleClipName;
  /** Cooldown timer preventing rapid clip chatter on shallow curves. */
  clipHoldSec: number;
}

function wrapAnglePi(a: number): number {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
}

/** Creates the initial Golden Eagle state starting cleanly over the sunlit Abbey South Courtyard looking toward the Valley & Village! */
export function createValleyEagleState(initialU = 0.10): ValleyEagleState {
  const lapSec = VALLEY_EAGLE_CIRCUIT_LENGTH_M / VALLEY_EAGLE_SPEC.speedMps;
  const state: ValleyEagleState = {
    elapsedSec: initialU * lapSec,
    circuitU: initialU,
    x: 0,
    y: 34,
    z: 30,
    modelYawRad: 0,
    cameraYawRad: Math.PI,
    pitchRad: 0,
    turnRateRadPerSec: 0,
    verticalVelMps: 0,
    clip: 'SoarGlide',
    clipHoldSec: 0,
  };
  stepValleyEagleState(state, 0);
  return state;
}

/**
 * Advances the Soaring Golden Eagle along its 509 m world circuit and selects the natural
 * skeletal flight clip (`SoarGlide`, `WingBeat`, `BankLeft`, `BankRight`, `DiveSwoop`).
 * Per `ValleyEagle.meta.json`: `BankLeft`, `BankRight`, and `DiveSwoop` already include
 * authored body roll & pitch — callers MUST apply ONLY `rotation.set(0, modelYawRad, 0)`!
 */
export function stepValleyEagleState(state: ValleyEagleState, dtSec: number): void {
  const dt = clampN(dtSec, 0, 0.25);
  const lapSec = VALLEY_EAGLE_CIRCUIT_LENGTH_M / VALLEY_EAGLE_SPEC.speedMps;
  state.elapsedSec += dt;
  const u = (((state.elapsedSec / lapSec) % 1) + 1) % 1;
  state.circuitU = u;

  const du = 0.0025; // ~1.27 m look-ahead chord for silky curvature & vertical velocity
  const cur = sampleValleyEagleCircuitPoint(u);
  const next = sampleValleyEagleCircuitPoint(u + du);
  const prev = sampleValleyEagleCircuitPoint(u - du);

  const tx = next.x - prev.x;
  const ty = next.y - prev.y;
  const tz = next.z - prev.z;
  const tLen = Math.max(1e-5, Math.hypot(tx, ty, tz));
  const dirX = tx / tLen;
  const dirY = ty / tLen;
  const dirZ = tz / tLen;

  // Forward heading: model forward is `+Z` (`atan2(dirX, dirZ)`), Great Hall camera forward is `-Z` (`atan2(-dirX, -dirZ)`)
  const modelYaw = Math.atan2(dirX, dirZ);
  const camYaw = Math.atan2(-dirX, -dirZ);
  const horiz = Math.max(1e-5, Math.hypot(dirX, dirZ));
  const pitch = clampN(Math.atan2(dirY, horiz), -0.35, 0.35);

  // Measure horizontal turn rate across `[u - du, u + du]` (`dtSpan ≈ 2 * du * lapSec`)
  const yawPrev = Math.atan2(cur.x - prev.x, cur.z - prev.z);
  const yawNext = Math.atan2(next.x - cur.x, next.z - cur.z);
  const dYaw = wrapAnglePi(yawNext - yawPrev);
  const dtSpan = Math.max(0.05, du * lapSec);
  const turnRate = dYaw / dtSpan;
  const vertVel = dirY * VALLEY_EAGLE_SPEC.speedMps;

  state.x = cur.x;
  state.y = cur.y;
  state.z = cur.z;
  state.modelYawRad = modelYaw;
  state.cameraYawRad = camYaw;
  state.pitchRad = pitch;
  state.turnRateRadPerSec = turnRate;
  state.verticalVelMps = vertVel;

  // Smooth clip selection with minimum 1.6 s hysteresis so wing transitions feel regal & unhurried
  state.clipHoldSec = Math.max(0, state.clipHoldSec - dt);
  if (state.clipHoldSec <= 0 || dt === 0) {
    let desired: ValleyEagleClipName = 'SoarGlide';
    if (vertVel < -0.68) {
      desired = 'DiveSwoop';
    } else if (vertVel > 0.42) {
      desired = 'WingBeat';
    } else if (turnRate > 0.145) {
      desired = 'BankLeft';
    } else if (turnRate < -0.145) {
      desired = 'BankRight';
    } else {
      // Majestic periodic slow wingbeats (2.8 s every 13.5 s of soaring) to sustain thermal lift naturally
      const beatCycle = state.elapsedSec % 13.5;
      desired = beatCycle < 2.8 ? 'WingBeat' : 'SoarGlide';
    }
    if (desired !== state.clip) {
      state.clip = desired;
      state.clipHoldSec = 1.6;
    }
  }
}
