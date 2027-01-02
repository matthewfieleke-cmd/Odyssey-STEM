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
  /** Single centered limestone chimney pot flue top directly above the parlor fireplace (`[0, 10.69, -3.27]`). */
  primaryFlueTopLocal: [0, 10.69, -3.27] as const,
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
  /** Exact 7 interior furniture AABBs from Revision 2 `AbbeyfordVillageInn.meta.json` (incl. `ReadingArmchair` + `ReadingFootstool`). */
  furnitureObstaclesLocal: [
    { minX: -1.4755, maxX: 1.4755, minZ: -3.9795, maxZ: -2.6215 }, // 0: CarvedHearth
    { minX: -6.4925, maxX: -4.755, minZ: -1.912, maxZ: 1.912 },    // 1: TeaCounterAndDresser
    { minX: 5.202, maxX: 6.21, minZ: -1.268, maxZ: 1.268 },        // 2: OakTrestleTable
    { minX: 3.227, maxX: 4.479, minZ: 2.8209, maxZ: 3.771 },       // 3: ReadingArmchair (tufted wingback)
    { minX: 3.5125, maxX: 4.1935, minZ: 1.9981, maxZ: 2.3379 },    // 4: ReadingFootstool (matching ottoman)
    { minX: -4.631, maxX: -2.389, minZ: -3.9825, maxZ: -3.4175 },  // 5: WesternBookcase
    { minX: 2.389, maxX: 4.631, minZ: -3.9825, maxZ: -3.4175 },    // 6: EasternBookcase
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
  /** Exact Revision 2 ReadingArmchair + ReadingFootstool sit pose & event timing (`Odysseus-ChairRelax.events.json`). */
  readingArmchairSit: {
    benchId: 'village-inn-reading-armchair' as const,
    actorLocalX: 3.853,
    actorLocalZ: 2.627,
    chairCenterLocalX: 3.853,
    chairCenterLocalZ: 3.116,
    footstoolCenterLocalX: 3.853,
    footstoolCenterLocalZ: 2.168,
    /** Unobstructed west-side entry waypoint into the slot between `ReadingArmchair` and `ReadingFootstool`. */
    sideApproachLocalX: 2.72,
    sideApproachLocalZ: 2.627,
    /** Native actor `-Z` heading inside the Inn frame (`actorYawRad = 0` -> world `rotationYRad = 1.69`). */
    facingYawRad: 1.69,
    triggerRadiusM: 2.85,
    sitDownDurationSec: 3.2,
    cushionSettleEventSec: 1.1333333333333333,
    relaxLoopDurationSec: 8.0,
    sighEventSec: 2.2333333333333334,
    standUpDurationSec: 2.4,
  },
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

/** Exact world sit mark & heading for `Odysseus-ChairRelax.glb` in The Sun & Owl's wingback `ReadingArmchair`. */
export function computeVillageInnArmchairSitPose(): {
  readonly sitX: number;
  readonly sitY: number;
  readonly sitZ: number;
  readonly facingYawRad: number;
} {
  const s = ABBEYFORD_VILLAGE_INN.readingArmchairSit;
  const wp = villageInnLocalToWorld(s.actorLocalX, s.actorLocalZ);
  return {
    sitX: wp.x,
    sitY: ABBEYFORD_VILLAGE_INN.baseY,
    sitZ: wp.z,
    facingYawRad: s.facingYawRad,
  };
}

/** True when Odysseus stands peacefully inside The Sun & Owl near the wingback `ReadingArmchair` & `ReadingFootstool` nook. */
export function isNearVillageInnReadingArmchair(
  x: number,
  z: number,
  maxDistM = ABBEYFORD_VILLAGE_INN.readingArmchairSit.triggerRadiusM
): boolean {
  const il = worldToVillageInnLocal(x, z);
  const b = ABBEYFORD_VILLAGE_INN.interiorBounds;
  if (il.lx < b.minX || il.lx > b.maxX || il.lz < b.minZ || il.lz > b.maxZ) return false;
  const s = ABBEYFORD_VILLAGE_INN.readingArmchairSit;
  if (il.lz > 3.15) return false;
  return Math.hypot(il.lx - s.actorLocalX, il.lz - s.actorLocalZ) <= maxDistM;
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
  const side: 'outside' | 'inside' = lz < ABBEYFORD_VILLAGE_INN.doorway.wallInnerZ ? 'inside' : 'outside';
  // Inside the Inn, require Odysseus to be near the front entrance (not across the room by the east ReadingArmchair!)
  const near =
    side === 'inside'
      ? distM <= 3.15 && Math.abs(lx) <= 2.35 && lz >= 1.25
      : distM <= ABBEYFORD_VILLAGE_INN.doorway.interactRadiusM;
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
  { x: 21.74, z: 128.48, rotY: -0.22 },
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
  //    • Outer gravel approach (`lz >= 6.08`) sits flush at `4.05 m` to meet `InnFlagstones` with zero step!
  //    • Interior footprint (`[-6.46..6.46] × [-3.96..3.96]`) AND the entire front stone porch landing
  //      (`[-2.02..2.02] × [3.72..5.90]`) are depressed cleanly `-0.18..-0.20 m` beneath `InnFlagstones`
  //      so outdoor terrain triangles can NEVER Z-fight or flicker in front of the Inn door!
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
  const innPorchCutD = distToBox2D(innLocal.lx, innLocal.lz, -2.02, 2.02, 3.65, 5.86);
  if (innPorchCutD < 0.42) {
    const porchCutW = 1 - smoothstepN01(innPorchCutD / 0.42);
    y = Math.min(y, lerpN(y, ABBEYFORD_VILLAGE_INN.baseY - 0.18, porchCutW));
  }

  return y;
}

function sdBox2D(x: number, z: number, minX: number, maxX: number, minZ: number, maxZ: number): number {
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const hx = (maxX - minX) * 0.5;
  const hz = (maxZ - minZ) * 0.5;
  const dx = Math.abs(x - cx) - hx;
  const dz = Math.abs(z - cz) - hz;
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0);
}

function sminPoly2D(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/**
 * Single-source-of-truth smooth signed distance field (meters, `< 0` inside gravel) for the
 * unified Abbeyford Village Green Gravel Plaza (`Z ∈ [143.75..158.35]`).
 * Shared identically by the 3D `AbbeyfordVillagePlaza` mesh, `CotswoldPathEdging.glb` kerbs,
 * 3D meadow grass exclusion, flower/shrub placement guards, and gravel footstep audio!
 */
export function sampleAbbeyfordVillagePlazaSdf(wx: number, wz: number): number {
  // 1. Central Market Cross rounded square (`center (11.4, 149.4), r = 5.65 m`)
  let d = Math.hypot(wx - 11.4, wz - 149.4) - 5.65;
  // 2. North lane join apron (`X ∈ [7.01..11.51], Z ∈ [143.75..148.2]`)
  d = sminPoly2D(d, sdBox2D(wx, wz, 7.01, 11.51, 143.75, 148.2), 1.15);
  // 3. West spur meeting "The Sun & Owl" front porch landing (`X ∈ [2.25..11.4], Z ∈ [143.75..148.0]`)
  d = sminPoly2D(d, sdBox2D(wx, wz, 2.25, 11.4, 143.75, 148.0), 1.2);
  // 4. East doorway apron reaching Weavers' House front door (`Z = 144.0`), leaving a lush curved south window garden bed!
  d = sminPoly2D(d, sdBox2D(wx, wz, 11.5, 20.15, 143.75, 145.35), 0.95);
  // 5. South-East Smithy Barn & Timber Cart gravel apron (`X ∈ [13.1..20.25], Z ∈ [149.6..156.25]`)
  d = sminPoly2D(d, sdBox2D(wx, wz, 13.1, 20.25, 149.6, 156.25), 1.45);
  // 6. South lane approach flowing smoothly right up to Flowering-Vine Cottage floral-arch step (`X ∈ [7.48..11.04], Z ∈ [153.4..158.35]`)
  d = sminPoly2D(d, sdBox2D(wx, wz, 7.48, 11.04, 153.4, 158.35), 1.35);

  // Hard trim along North seam (`Z >= 143.75`, flush with SouthGravelLane!) & South cottage step (`Z <= 158.35`)
  d = Math.max(d, 143.75 - wz);
  d = Math.max(d, wz - 158.35);
  // Strictly trim out The Sun & Owl's rotated porch & stone shell (`il.lz < 6.08`)
  const il = worldToVillageInnLocal(wx, wz);
  if (Math.abs(il.lx) < 2.85) {
    d = Math.max(d, 6.08 - il.lz);
  }
  // Strictly keep gravel outside VillageCottageEast main stone facade (`X <= 20.25`)
  d = Math.max(d, wx - 20.25);
  // Keep a clean rounded garden nook around VillageFlowerTrough (`(17.53, 146.05)`) & Weavers' south window bed
  const troughCut = 1.25 - Math.hypot((wx - 18.6) * 0.68, (wz - 147.25) * 0.85);
  d = Math.max(d, troughCut);
  return d;
}

/** True when a plaza boundary point `(x, z)` lies across an open lane join, porch threshold, or building entrance (NO kerb!). */
export function isAbbeyfordPlazaOpenThreshold(x: number, z: number): boolean {
  // North SouthGravelLane join (`Z ≈ 143.75, X ∈ [6.85..11.68]`)
  if (z <= 144.08 && x >= 6.85 && x <= 11.68) return true;
  // The Sun & Owl rotated front porch threshold (`il.lz <= 6.50, |il.lx| <= 2.45`)
  const il = worldToVillageInnLocal(x, z);
  if (il.lz <= 6.52 && Math.abs(il.lx) <= 2.55) return true;
  // Weavers' House (`VillageCottageEast`) front entrance step (`X >= 19.75, Z ∈ [143.5..145.6]`)
  if (x >= 19.75 && z >= 143.4 && z <= 145.65) return true;
  // Smithy Barn yard east opening (`X >= 19.75, Z ∈ [149.4..156.5]`)
  if (x >= 19.75 && z >= 149.3 && z <= 156.6) return true;
  // Flowering-Vine Cottage (`VillageCottageSouth`) floral-arch front step (`Z >= 157.85, X ∈ [7.15..11.45]`)
  if (z >= 157.85 && x >= 7.15 && x <= 11.45) return true;
  // VillageFlowerTrough stone planter clearance so kerb ends neatly beside it without clipping!
  if (Math.hypot(x - ABBEYFORD_VILLAGE_PROPS.flowerTrough.x, z - ABBEYFORD_VILLAGE_PROPS.flowerTrough.z) <= 1.28) {
    return true;
  }
  return false;
}

let cachedPlazaKerbPolylines: ReadonlyArray<ReadonlyArray<readonly [number, number]>> | null = null;

/**
 * Extracts exact smooth iso-contour kerb polylines along `sampleAbbeyfordVillagePlazaSdf(x, z) = 0`,
 * breaking cleanly across every open lane join, porch threshold, and cottage doorway.
 */
export function getAbbeyfordVillagePlazaKerbPolylines(): ReadonlyArray<ReadonlyArray<readonly [number, number]>> {
  if (cachedPlazaKerbPolylines) return cachedPlazaKerbPolylines;

  const minX = 1.6;
  const maxX = 21.0;
  const minZ = 143.4;
  const maxZ = 158.7;
  const step = 0.25;
  const cols = Math.round((maxX - minX) / step);
  const rows = Math.round((maxZ - minZ) / step);
  const stride = cols + 1;
  const vals = new Float32Array((cols + 1) * (rows + 1));
  for (let r = 0; r <= rows; r++) {
    const z = minZ + r * step;
    for (let c = 0; c <= cols; c++) {
      vals[r * stride + c] = sampleAbbeyfordVillagePlazaSdf(minX + c * step, z);
    }
  }

  const interp = (a: number, b: number, va: number, vb: number): number => {
    const denom = vb - va;
    if (Math.abs(denom) < 1e-6) return (a + b) * 0.5;
    const t = clampN(-va / denom, 0, 1);
    return a + (b - a) * t;
  };

  type Seg = readonly [[number, number], [number, number]];
  const rawSegs: Seg[] = [];

  for (let r = 0; r < rows; r++) {
    const z0 = minZ + r * step;
    const z1 = z0 + step;
    for (let c = 0; c < cols; c++) {
      const x0 = minX + c * step;
      const x1 = x0 + step;
      const v00 = vals[r * stride + c];
      const v10 = vals[r * stride + c + 1];
      const v11 = vals[(r + 1) * stride + c + 1];
      const v01 = vals[(r + 1) * stride + c];
      const mask =
        (v00 < 0 ? 1 : 0) |
        (v10 < 0 ? 2 : 0) |
        (v11 < 0 ? 4 : 0) |
        (v01 < 0 ? 8 : 0);
      if (mask === 0 || mask === 15) continue;

      const top: [number, number] = [interp(x0, x1, v00, v10), z0];
      const right: [number, number] = [x1, interp(z0, z1, v10, v11)];
      const bottom: [number, number] = [interp(x0, x1, v01, v11), z1];
      const left: [number, number] = [x0, interp(z0, z1, v00, v01)];

      const pushIfKerb = (p0: [number, number], p1: [number, number]) => {
        const mx = (p0[0] + p1[0]) * 0.5;
        const mz = (p0[1] + p1[1]) * 0.5;
        if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 1e-4) return;
        if (
          isAbbeyfordPlazaOpenThreshold(p0[0], p0[1]) ||
          isAbbeyfordPlazaOpenThreshold(mx, mz) ||
          isAbbeyfordPlazaOpenThreshold(p1[0], p1[1])
        ) {
          return;
        }
        rawSegs.push([p0, p1]);
      };

      switch (mask) {
        case 1: case 14: pushIfKerb(left, top); break;
        case 2: case 13: pushIfKerb(top, right); break;
        case 3: case 12: pushIfKerb(left, right); break;
        case 4: case 11: pushIfKerb(right, bottom); break;
        case 5: {
          const vc = (v00 + v10 + v11 + v01) * 0.25;
          if (vc < 0) { pushIfKerb(left, bottom); pushIfKerb(top, right); }
          else { pushIfKerb(left, top); pushIfKerb(right, bottom); }
          break;
        }
        case 6: case 9: pushIfKerb(top, bottom); break;
        case 7: case 8: pushIfKerb(left, bottom); break;
        case 10: {
          const vc = (v00 + v10 + v11 + v01) * 0.25;
          if (vc < 0) { pushIfKerb(left, top); pushIfKerb(right, bottom); }
          else { pushIfKerb(left, bottom); pushIfKerb(top, right); }
          break;
        }
      }
    }
  }

  // Chain connected boundary segments into continuous polylines
  const used = new Uint8Array(rawSegs.length);
  const chains: Array<Array<[number, number]>> = [];
  const epsSq = 0.04 * 0.04;
  const close2 = (a: readonly [number, number], b: readonly [number, number]) => {
    const dx = a[0] - b[0];
    const dz = a[1] - b[1];
    return dx * dx + dz * dz <= epsSq;
  };

  for (let i = 0; i < rawSegs.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const chain: Array<[number, number]> = [rawSegs[i][0], rawSegs[i][1]];
    let extended = true;
    while (extended) {
      extended = false;
      for (let j = 0; j < rawSegs.length; j++) {
        if (used[j]) continue;
        const [a, b] = rawSegs[j];
        const tail = chain[chain.length - 1];
        const head = chain[0];
        if (close2(tail, a)) {
          chain.push(b);
          used[j] = 1;
          extended = true;
        } else if (close2(tail, b)) {
          chain.push(a);
          used[j] = 1;
          extended = true;
        } else if (close2(head, b)) {
          chain.unshift(a);
          used[j] = 1;
          extended = true;
        } else if (close2(head, a)) {
          chain.unshift(b);
          used[j] = 1;
          extended = true;
        }
      }
    }
    if (chain.length < 3) continue;
    // Two gentle Laplacian smoothing passes keeping exact start/end vertices anchored, then nudge +0.07 m outward along ∇sdf
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 1; k < chain.length - 1; k++) {
        chain[k] = [
          chain[k - 1][0] * 0.25 + chain[k][0] * 0.5 + chain[k + 1][0] * 0.25,
          chain[k - 1][1] * 0.25 + chain[k][1] * 0.5 + chain[k + 1][1] * 0.25,
        ];
      }
    }
    // Offset +0.06 m onto the grass rim so kerbstones frame the gravel edge crisply without cutting into gravel!
    // Split into contiguous sub-runs whenever a nudged point crosses an open doorway/lane threshold (never bridge across!).
    const epsG = 0.04;
    let subRun: Array<[number, number]> = [];
    const flushSubRun = () => {
      if (subRun.length >= 2) {
        let len = 0;
        for (let k = 1; k < subRun.length; k++) {
          len += Math.hypot(subRun[k][0] - subRun[k - 1][0], subRun[k][1] - subRun[k - 1][1]);
        }
        if (len >= 0.55) {
          chains.push(subRun);
        }
      }
      subRun = [];
    };
    for (let k = 0; k < chain.length; k++) {
      const [px, pz] = chain[k];
      const gx = sampleAbbeyfordVillagePlazaSdf(px + epsG, pz) - sampleAbbeyfordVillagePlazaSdf(px - epsG, pz);
      const gz = sampleAbbeyfordVillagePlazaSdf(px, pz + epsG) - sampleAbbeyfordVillagePlazaSdf(px, pz - epsG);
      const gLen = Math.hypot(gx, gz);
      const nx = gLen < 1e-5 ? px : px + (gx / gLen) * 0.06;
      const nz = gLen < 1e-5 ? pz : pz + (gz / gLen) * 0.06;
      if (isAbbeyfordPlazaOpenThreshold(nx, nz)) {
        flushSubRun();
      } else {
        subRun.push([nx, nz]);
      }
    }
    flushSubRun();
  }

  cachedPlazaKerbPolylines = chains;
  return chains;
}

/**
 * Returns the raised limestone kerb crown height (`0 .. +0.044 m` above raw countryside terrain)
 * when `(x, z)` is stepping on or across any Abbeyford Village Green plaza kerbstone border,
 * so Odysseus's boots step cleanly ON TOP of the stone border instead of clipping/melting into it!
 */
export function sampleAbbeyfordPlazaKerbLiftY(x: number, z: number): number {
  if (z < 126.0 || z > 163.5 || x < -1.0 || x > 24.5) return 0;
  const polylines = getAbbeyfordVillagePlazaKerbPolylines();
  let minDistSq = 0.24 * 0.24; // early-out beyond 24 cm from kerb centerline
  for (let pi = 0; pi < polylines.length; pi++) {
    const pts = polylines[pi];
    for (let i = 0; i < pts.length - 1; i++) {
      const ax = pts[i][0];
      const az = pts[i][1];
      const bx = pts[i + 1][0];
      const bz = pts[i + 1][1];
      const abx = bx - ax;
      const abz = bz - az;
      const abLenSq = abx * abx + abz * abz;
      const t =
        abLenSq > 1e-6
          ? Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / abLenSq))
          : 0;
      const dx = x - (ax + abx * t);
      const dz = z - (az + abz * t);
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq) minDistSq = dSq;
    }
  }
  if (minDistSq >= 0.24 * 0.24) return 0;
  const dist = Math.sqrt(minDistSq);
  // Full stone crown (`+0.044 m`, matching `yLift = -0.030` + `0.070 m` kerb top + `4 mm` sole margin)
  // within `12 cm` of stone centerline, smoothly ramping down to `0` across `12..24 cm`!
  const t = Math.max(0, Math.min(1, (0.24 - dist) / 0.12));
  const smooth = t * t * (3 - 2 * t);
  return smooth * 0.044;
}

/**
 * Returns `true` when `(x, z)` lies on the sunlit gravel plaza of Abbeyford Village Green
 * (connecting the extended South Gravel Lane through the Lychgate around the Market Cross,
 * straight to *The Sun & Owl* porch landing, South Garden Cottage porch, and East Cottage/Barn).
 */
export function isOnAbbeyfordVillageGravelPlaza(x: number, z: number, marginM = 0): boolean {
  if (z < 130.0 - marginM || z > 159.5 + marginM || x < 1.5 - marginM || x > 22.0 + marginM) {
    return false;
  }
  // Lane widening south of the Lychgate (`Z = 130..143.75`, `X = 9.26 ± 2.45`)
  if (z >= 130.0 - marginM && z <= 143.85 + marginM && Math.abs(x - 9.26) <= 2.45 + marginM) {
    return true;
  }
  return sampleAbbeyfordVillagePlazaSdf(x, z) <= marginM;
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
  readonly ignoreReadingArmchair?: boolean;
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

  // Deflect smoothly around all 7 interior furniture obstacles (`+0.62 m` SunStaff/cloak margin!).
  // During normal free-walk (`!ignoreReadingArmchair`), treat `ReadingArmchair` (#3) and its matching
  // `ReadingFootstool` (#4) as ONE unified reading-nook collider (`[3.227..4.479] × [1.9981..3.771]`)
  // so their overlapping `+0.62 m` envelopes NEVER push Odysseus back-and-forth into each other.
  // For any wall-backed furniture face extending past the walkable wall margin, treat that face as a
  // solid backing (`±1e6`) so deflection ALWAYS pushes cleanly into the open parlor floor!
  const roomMinX = b.minX + wallM;
  const roomMaxX = b.maxX - wallM;
  const roomMinZ = b.minZ + wallM;
  const roomMaxZ = b.maxZ - wallM;
  const deflectFurnitureBox = (
    x0: number,
    z0: number,
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number
  ) =>
    deflectBox2D(
      x0,
      z0,
      minX <= roomMinX + 0.02 ? -1e6 : minX,
      maxX >= roomMaxX - 0.02 ? 1e6 : maxX,
      minZ <= roomMinZ + 0.02 ? -1e6 : minZ,
      maxZ >= roomMaxZ - 0.02 ? 1e6 : maxZ
    );

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal.length; i++) {
      const ob = ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[i];
      if (i === 2) {
        // East-wall OakTrestleTable: tight 0.34 m west / 0.32 m south margins leave a wide walkable corridor
        // between the table, the ReadingFootstool, and the east window pocket so Odysseus can NEVER be trapped!
        const p = deflectFurnitureBox(lx, lz, ob.minX - 0.34, ob.maxX + 0.34, ob.minZ - 0.42, ob.maxZ + 0.32);
        lx = p.x;
        lz = p.z;
        continue;
      }
      if (i === 3) {
        if (state.ignoreReadingArmchair) {
          const p = deflectFurnitureBox(lx, lz, ob.minX - 0.20, ob.maxX + 0.20, ob.minZ - 0.11, ob.maxZ + 0.20);
          lx = p.x;
          lz = p.z;
        } else {
          // ReadingArmchair: snug east margin keeps the east window aisle open while backing cleanly to the south wall.
          const p = deflectFurnitureBox(lx, lz, ob.minX - 0.44, ob.maxX + 0.32, ob.minZ - 0.44, ob.maxZ + 0.48);
          lx = p.x;
          lz = p.z;
        }
        continue;
      }
      if (i === 4) {
        if (state.ignoreReadingArmchair) {
          const p = deflectFurnitureBox(lx, lz, ob.minX - 0.16, ob.maxX + 0.16, ob.minZ - 0.16, ob.maxZ + 0.14);
          lx = p.x;
          lz = p.z;
        } else {
          // ReadingFootstool: backed seamlessly into the ReadingArmchair during free walk (no Z ping-pong slot)
          // while preserving a clean ~0.37 m corridor along `lx ∈ [4.49..4.86]` past OakTrestleTable!
          const p = deflectFurnitureBox(lx, lz, ob.minX - 0.44, ob.maxX + 0.30, ob.minZ - 0.54, roomMaxZ + 0.2);
          lx = p.x;
          lz = p.z;
        }
        continue;
      }
      const p = deflectFurnitureBox(lx, lz, ob.minX - 0.62, ob.maxX + 0.62, ob.minZ - 0.62, ob.maxZ + 0.62);
      lx = p.x;
      lz = p.z;
    }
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
  //    & Village Green Props (Market Cross, Fingerpost, Lantern Post, Flower Trough, Timber Cart):
  //    Run 2 deflection passes so adjacent props (e.g. Flower Trough beside Weavers' House) never wedge!
  for (let pass = 0; pass < 2; pass++) {
    if (cz >= 122.0) {
      const bm = 0.62;
      // East Weavers' House (exact localAABB X: [-5.845..5.845], Z: [-3.653..4.1935] incl. protruding window boxes!)
      {
        const c = ABBEYFORD_VILLAGE_CLUSTER.cottageEast;
        const l = worldToLocalY(cx, cz, c.x, c.z, c.rotY);
        const p = deflectBox2D(l.lx, l.lz, -(5.85 + bm), 5.85 + bm, -(3.66 + bm), 4.22 + bm);
        if (p.x !== l.lx || p.z !== l.lz) {
          const w = localToWorldY(p.x, p.z, c.x, c.z, c.rotY);
          cx = w.x;
          cz = w.z;
        }
      }
      // South Garden Cottage (exact localAABB X: [-5.052..5.052], Z: [-3.350..4.631] + front floral porch!)
      {
        const c = ABBEYFORD_VILLAGE_CLUSTER.cottageSouth;
        const l = worldToLocalY(cx, cz, c.x, c.z, c.rotY);
        let lx = l.lx;
        let lz = l.lz;
        const p1 = deflectBox2D(lx, lz, -(5.06 + bm), 5.06 + bm, -(3.36 + bm), 3.36 + bm);
        lx = p1.x;
        lz = p1.z;
        const p2 = deflectBox2D(
          lx,
          lz,
          -(c.porchHalfX + 0.50),
          c.porchHalfX + 0.50,
          c.halfZ - 0.1,
          c.porchMaxZ + 0.56
        );
        lx = p2.x;
        lz = p2.z;
        if (lx !== l.lx || lz !== l.lz) {
          const w = localToWorldY(lx, lz, c.x, c.z, c.rotY);
          cx = w.x;
          cz = w.z;
        }
      }
      // Stone Smithy Barn (covers full localAABB [-5.8705..5.8705] × [-3.6185..3.887] incl. stacked firewood!)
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
        Math.max(0.62, ABBEYFORD_VILLAGE_PROPS.lanternPost.collisionRadiusM)
      );
      cx = lp.x;
      cz = lp.z;

      {
        const ft = ABBEYFORD_VILLAGE_PROPS.flowerTrough;
        const l = worldToLocalY(cx, cz, ft.x, ft.z, ft.rotY);
        const p = deflectBox2D(l.lx, l.lz, -(ft.halfX + 0.54), ft.halfX + 0.54, -(ft.halfZ + 0.54), ft.halfZ + 0.54);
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
          tc.localAABB.minX - 0.54,
          tc.localAABB.maxX + 0.54,
          tc.localAABB.minZ - 0.54,
          tc.localAABB.maxZ + 0.54
        );
        if (p.x !== l.lx || p.z !== l.lz) {
          const w = localToWorldY(p.x, p.z, tc.x, tc.z, tc.rotY);
          cx = w.x;
          cz = w.z;
        }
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
  | 'PerchIdle'
  | 'Land'
  | 'TakeOff';

/** Exact authored height-above-perch-origin profile for `Land` (`1.85 s`, touchdown at `1.035 s`). */
const EAGLE_LAND_HEIGHT_PROFILE: readonly (readonly [number, number])[] = [
  [0, 1.4],
  [0.5, 0.65],
  [0.8, 0.22],
  [0.95, 0.045],
  [1.035, 0],
  [1.85, 0],
] as const;

/** Exact authored minimum lift profile for `TakeOff` (`1.55 s`, toe-off at `0.15 s`). */
const EAGLE_TAKEOFF_LIFT_PROFILE: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.15, 0],
  [0.25, 0.06],
  [0.4, 0.2],
  [0.62, 0.48],
  [0.88, 0.74],
  [1.55, 1.32],
] as const;

function sampleProfileCurve(profile: readonly (readonly [number, number])[], tSec: number): number {
  if (tSec <= profile[0][0]) return profile[0][1];
  for (let i = 0; i < profile.length - 1; i++) {
    const [t0, y0] = profile[i];
    const [t1, y1] = profile[i + 1];
    if (tSec <= t1) {
      const f = clampN((tSec - t0) / Math.max(1e-5, t1 - t0), 0, 1);
      const s = f * f * (3 - 2 * f);
      return lerpN(y0, y1, s);
    }
  }
  return profile[profile.length - 1][1];
}

/**
 * Route 0 — Grand Harvest & Cathedral Circuit (~514 m) spanning the Great Hall Cathedral,
 * East Apple Orchard, Stone Brook Bridge, golden Sunflower Field, Abbeyford Village Green,
 * organic Strawberry Patch, and Brook Cottage!
 */
export const VALLEY_EAGLE_CIRCUIT_KNOTS: readonly (readonly [number, number, number])[] = [
  [18, 37, -40],
  [39, 22, -10],
  [35, 19.5, 22],
  [13, 21.5, 56],
  [9, 19.8, 79],
  [25, 19.5, 105],
  [20, 23, 134],
  [13, 24.5, 152],
  [5, 25.5, 170],
  [-12, 26.5, 175],
  [-22, 25.5, 153],
  [-14, 22, 126],
  [-4.5, 19.0, 100],
  [-20, 20.5, 64],
  [-12, 27, 34],
  [-7, 38, -2],
  [-10, 41, -26],
  [-2, 40, -44],
] as const;

/**
 * Three distinct scenic Golden Eagle circuits that cycle smoothly after each panoramic perch
 * so riders enjoy dramatic, close-up aerial views of the Apple Orchard, Strawberry Patch, and
 * Sunflower Field from multiple directions and altitudes:
 *   • Route 0: Grand Harvest & Cathedral Circuit (high spires -> orchard -> sunflower -> village -> berry -> cottage)
 *   • Route 1: Orchard, Berry & Sunflower Low-Pass Ribbon (intimate 14.5–16.5 m valley sweep across all three crops)
 *   • Route 2: Twin-Spire Counter-Sweep (west cottage -> berry -> sunflower west-to-east -> stone bridge -> full orchard climb)
 */
export const VALLEY_EAGLE_ROUTE_KNOTS: readonly (readonly (readonly [number, number, number])[])[] = [
  VALLEY_EAGLE_CIRCUIT_KNOTS,
  // Route 1: Orchard, Berry & Sunflower Low-Pass Ribbon (~530 m)
  [
    [20, 34, -36],
    [45, 16.5, -16],
    [45, 15.5, 16],
    [22, 17.5, 48],
    [10, 16.0, 74],
    [-4, 14.5, 100],
    [10, 15.0, 114],
    [27, 15.0, 104],
    [25, 19.0, 136],
    [14, 21.5, 156],
    [-6, 23.0, 166],
    [-22, 22.0, 140],
    [-24, 19.5, 96],
    [-22, 18.5, 58],
    [-15, 26.0, 26],
    [-14, 34.0, -10],
    [-6, 36.0, -38],
  ],
  // Route 2: Twin-Spire Counter-Sweep (~540 m, opposite West->East meadow crossing + Northbound orchard climb)
  [
    [-4, 38, -42],
    [-14, 35, -10],
    [-16, 24, 28],
    [-21, 19, 62],
    [-4, 15.5, 100],
    [27, 16.0, 106],
    [23, 21.0, 144],
    [8, 22.5, 168],
    [-14, 24.5, 164],
    [-18, 22.5, 132],
    [8, 18.5, 78],
    [34, 17.5, 38],
    [47, 16.5, 6],
    [44, 18.5, -20],
    [26, 32.0, -38],
  ],
] as const;

export const VALLEY_EAGLE_SPEC = {
  wingspanM: 2.05,
  lengthM: 0.86,
  /** Exact talon contact offset for `PerchIdle` (`supportY + 0.20257956`). */
  perchFootOffsetY: 0.20257956,
  /** Conservative bounding-sphere radius during clip crossfades (`1.6 m`). */
  cullingRadiusM: 1.6,
  /** Graceful panoramic soaring airspeed (`9.2 m/s`, ~56 s per grand world lap). */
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

interface BakedEagleRouteTable {
  readonly pts: readonly SampledCircuitPoint[];
  readonly totalLen: number;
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

function bakeEagleRouteTable(knots: readonly (readonly [number, number, number])[]): BakedEagleRouteTable {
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
}

/** Pre-baked arc-length-parameterized closed circuit tables for all 3 scenic eagle routes (O(log N) lookup). */
const EAGLE_ROUTE_TABLES: readonly BakedEagleRouteTable[] = VALLEY_EAGLE_ROUTE_KNOTS.map(bakeEagleRouteTable);

export const VALLEY_EAGLE_ROUTE_COUNT = EAGLE_ROUTE_TABLES.length;
export const VALLEY_EAGLE_CIRCUIT_LENGTH_M = EAGLE_ROUTE_TABLES[0].totalLen;

function sampleBakedRoutePoint(table: BakedEagleRouteTable, uRaw: number): { x: number; y: number; z: number } {
  const u = ((uRaw % 1) + 1) % 1;
  const targetLen = u * table.totalLen;
  const pts = table.pts;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pts[mid].cumLen <= targetLen) lo = mid;
    else hi = mid - 1;
  }
  const a = pts[lo];
  const b = pts[(lo + 1) % pts.length];
  const segLen = lo + 1 < pts.length ? b.cumLen - a.cumLen : table.totalLen - a.cumLen;
  const frac = segLen > 1e-6 ? clampN((targetLen - a.cumLen) / segLen, 0, 1) : 0;
  return {
    x: lerpN(a.x, b.x, frac),
    y: lerpN(a.y, b.y, frac),
    z: lerpN(a.z, b.z, frac),
  };
}

/** Samples exact world position `(x, y, z)` at normalized arc-length `u ∈ [0..1)` along any scenic eagle route. */
export function sampleValleyEagleRoutePoint(
  routeIndex: number,
  uRaw: number
): { x: number; y: number; z: number } {
  const idx = ((Math.floor(routeIndex) % EAGLE_ROUTE_TABLES.length) + EAGLE_ROUTE_TABLES.length) % EAGLE_ROUTE_TABLES.length;
  return sampleBakedRoutePoint(EAGLE_ROUTE_TABLES[idx], uRaw);
}

/** Samples exact world position `(x, y, z)` at normalized arc-length `u ∈ [0..1)` along Route 0 (primary circuit). */
export function sampleValleyEagleCircuitPoint(uRaw: number): { x: number; y: number; z: number } {
  return sampleBakedRoutePoint(EAGLE_ROUTE_TABLES[0], uRaw);
}

export type ValleyEaglePerchId = 'cathedral-east-belfry' | 'village-vine-cottage';

export type ValleyEagleMode =
  | 'soar'
  | 'approach'
  | 'landing'
  | 'perched'
  | 'takeoff-launch'
  | 'takeoff';

export interface ValleyEaglePerchSpec {
  readonly id: ValleyEaglePerchId;
  readonly label: string;
  readonly supportX: number;
  readonly supportY: number;
  readonly supportZ: number;
  readonly perchY: number;
  readonly gazeDirX: number;
  readonly gazeDirZ: number;
  /** Scene root Three.js `rotation.y` (`+Z` forward -> `Math.atan2(gazeDirX, gazeDirZ)`). */
  readonly modelYawRad: number;
  /** Canonical camera forward yaw (`-Z` forward -> `Math.atan2(-gazeDirX, -gazeDirZ)`). */
  readonly cameraYawRad: number;
  readonly perchCameraPitchRad: number;
  readonly perchCameraDistM: number;
  readonly triggerU: number;
  readonly rejoinU: number;
  readonly perchDurationSec: number;
}

function makeEaglePerchSpec(cfg: {
  id: ValleyEaglePerchId;
  label: string;
  supportX: number;
  supportY: number;
  supportZ: number;
  gazeTargetX: number;
  gazeTargetZ: number;
  perchCameraPitchRad: number;
  perchCameraDistM: number;
  triggerU: number;
  rejoinU: number;
  perchDurationSec: number;
}): ValleyEaglePerchSpec {
  const dx = cfg.gazeTargetX - cfg.supportX;
  const dz = cfg.gazeTargetZ - cfg.supportZ;
  const inv = 1 / Math.max(1e-5, Math.hypot(dx, dz));
  const gazeDirX = dx * inv;
  const gazeDirZ = dz * inv;
  return {
    id: cfg.id,
    label: cfg.label,
    supportX: cfg.supportX,
    supportY: cfg.supportY,
    supportZ: cfg.supportZ,
    perchY: cfg.supportY + VALLEY_EAGLE_SPEC.perchFootOffsetY,
    gazeDirX,
    gazeDirZ,
    modelYawRad: Math.atan2(gazeDirX, gazeDirZ),
    cameraYawRad: Math.atan2(-gazeDirX, -gazeDirZ),
    perchCameraPitchRad: cfg.perchCameraPitchRad,
    perchCameraDistM: cfg.perchCameraDistM,
    triggerU: cfg.triggerU,
    rejoinU: cfg.rejoinU,
    perchDurationSec: cfg.perchDurationSec,
  };
}

/**
 * Twin panoramic opposite Golden Eagle perches:
 *   1. High East four-pinnacled Cathedral Belfry Tower (`(9.89, 27.700, 1.535)`), gazing South
 *      over the South Courtyard, East Apple Orchard, Stone Brook Bridge, and Abbeyford Village.
 *   2. Opposite Abbeyford Flowering-Vine Cottage (`VillageCottageSouth` ridge `(9.26, 12.098, 163.0)`),
 *      gazing North across the Village Green & Valley straight back toward the Cathedral spires!
 */
export const VALLEY_EAGLE_PERCHES: readonly [ValleyEaglePerchSpec, ValleyEaglePerchSpec] = [
  makeEaglePerchSpec({
    id: 'cathedral-east-belfry',
    label: 'East Cathedral Belfry Spire',
    supportX: 9.89,
    supportY: 27.7,
    supportZ: 1.535,
    gazeTargetX: 9.26,
    gazeTargetZ: 163.0,
    perchCameraPitchRad: -0.36,
    perchCameraDistM: 3.15,
    triggerU: 0.05,
    rejoinU: 0.16,
    perchDurationSec: 12.5,
  }),
  makeEaglePerchSpec({
    id: 'village-vine-cottage',
    label: 'Abbeyford Flowering-Vine Cottage',
    supportX: 9.26,
    supportY: 12.098,
    supportZ: 163.0,
    gazeTargetX: 9.89,
    gazeTargetZ: 1.535,
    perchCameraPitchRad: -0.24,
    perchCameraDistM: 2.9,
    triggerU: 0.45,
    rejoinU: 0.56,
    perchDurationSec: 12.5,
  }),
] as const;

/** Pre-computed per-route `(triggerU, rejoinU)` windows for each perch so every route banks in & climbs out smoothly. */
const EAGLE_ROUTE_PERCH_ANCHORS: readonly (readonly [
  { readonly triggerU: number; readonly rejoinU: number },
  { readonly triggerU: number; readonly rejoinU: number },
])[] = EAGLE_ROUTE_TABLES.map((table) => {
  const computeAnchor = (perch: ValleyEaglePerchSpec) => {
    let bestU = perch.triggerU;
    let bestDistSq = Infinity;
    const samples = 240;
    for (let i = 0; i < samples; i++) {
      const u = i / samples;
      const p = sampleBakedRoutePoint(table, u);
      const dx = p.x - perch.supportX;
      const dz = p.z - perch.supportZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestU = u;
      }
    }
    return {
      triggerU: (bestU - 0.05 + 1) % 1,
      rejoinU: (bestU + 0.08) % 1,
    };
  };
  return [computeAnchor(VALLEY_EAGLE_PERCHES[0]), computeAnchor(VALLEY_EAGLE_PERCHES[1])] as const;
});

export interface ValleyEagleState {
  elapsedSec: number;
  circuitU: number;
  /** Active scenic route index (`0..VALLEY_EAGLE_ROUTE_COUNT - 1`), cycling cleanly on every perch takeoff. */
  routeIndex: number;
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
  /** High-level flight/perch state machine (`soar -> approach -> perched -> takeoff -> soar`). */
  mode: ValleyEagleMode;
  /** Active or targeted perch index into `VALLEY_EAGLE_PERCHES`. */
  targetPerchIdx: 0 | 1;
  /** Active perch id while perched (or null when airborne). */
  activePerchId: ValleyEaglePerchId | null;
  /** Remaining soaring cooldown (s) before triggering the next perch approach. */
  perchCountdownSec: number;
  /** Elapsed time (s) within the current `approach`, `perched`, or `takeoff` phase. */
  phaseTimerSec: number;
  /** Total duration (s) of the current `approach`, `perched`, or `takeoff` phase. */
  phaseDurationSec: number;
  /** Cubic Bezier control points for smooth flare-landing approach and climbing takeoff. */
  curveP0: [number, number, number];
  curveP1: [number, number, number];
  curveP2: [number, number, number];
  curveP3: [number, number, number];
}

function wrapAnglePi(a: number): number {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
}

function evalCubicBezier3(
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  p3: readonly [number, number, number],
  t: number
): [number, number, number] {
  const u = 1 - t;
  const u2 = u * u;
  const t2 = t * t;
  const w0 = u2 * u;
  const w1 = 3 * u2 * t;
  const w2 = 3 * u * t2;
  const w3 = t2 * t;
  return [
    w0 * p0[0] + w1 * p1[0] + w2 * p2[0] + w3 * p3[0],
    w0 * p0[1] + w1 * p1[1] + w2 * p2[1] + w3 * p3[1],
    w0 * p0[2] + w1 * p1[2] + w2 * p2[2] + w3 * p3[2],
  ];
}

function evalCubicBezierDeriv3(
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  p3: readonly [number, number, number],
  t: number
): [number, number, number] {
  const u = 1 - t;
  const a = 3 * u * u;
  const b = 6 * u * t;
  const c = 3 * t * t;
  return [
    a * (p1[0] - p0[0]) + b * (p2[0] - p1[0]) + c * (p3[0] - p2[0]),
    a * (p1[1] - p0[1]) + b * (p2[1] - p1[1]) + c * (p3[1] - p2[1]),
    a * (p1[2] - p0[2]) + b * (p2[2] - p1[2]) + c * (p3[2] - p2[2]),
  ];
}

function sampleRouteTangent(routeIndex: number, u: number): [number, number, number] {
  const du = 0.0025;
  const prev = sampleValleyEagleRoutePoint(routeIndex, u - du);
  const next = sampleValleyEagleRoutePoint(routeIndex, u + du);
  const tx = next.x - prev.x;
  const ty = next.y - prev.y;
  const tz = next.z - prev.z;
  const inv = 1 / Math.max(1e-5, Math.hypot(tx, ty, tz));
  return [tx * inv, ty * inv, tz * inv];
}

/**
 * Creates the initial Golden Eagle state starting cleanly over the sunlit Abbey South Courtyard
 * looking toward the Valley & Village!
 * `initialPerchCountdownSec` defaults to `65 s` (1 full panoramic soaring lap before first perch);
 * runtime callers may pass a shorter countdown (e.g. `16 s`) so players witness perches & route variety promptly.
 */
export function createValleyEagleState(
  initialU = 0.1,
  initialPerchCountdownSec = 65
): ValleyEagleState {
  const lapSec = EAGLE_ROUTE_TABLES[0].totalLen / VALLEY_EAGLE_SPEC.speedMps;
  const normU = ((initialU % 1) + 1) % 1;
  // Choose whichever perch arrives next along the flight loop once the initial soaring countdown elapses
  const futureU = (normU + initialPerchCountdownSec / lapSec) % 1;
  const anchors = EAGLE_ROUTE_PERCH_ANCHORS[0];
  const d0 = (anchors[0].triggerU - futureU + 1) % 1;
  const d1 = (anchors[1].triggerU - futureU + 1) % 1;
  const firstPerchIdx: 0 | 1 = d0 <= d1 ? 0 : 1;

  const state: ValleyEagleState = {
    elapsedSec: normU * lapSec,
    circuitU: normU,
    routeIndex: 0,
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
    mode: 'soar',
    targetPerchIdx: firstPerchIdx,
    activePerchId: null,
    perchCountdownSec: Math.max(0, initialPerchCountdownSec),
    phaseTimerSec: 0,
    phaseDurationSec: 0,
    curveP0: [0, 34, 30],
    curveP1: [0, 34, 30],
    curveP2: [0, 34, 30],
    curveP3: [0, 34, 30],
  };
  stepValleyEagleState(state, 0);
  return state;
}

/**
 * Advances the Soaring Golden Eagle across its 3 rotating scenic world circuits (showcasing the
 * East Apple Orchard, Sunflower Field, Strawberry Patch, Brook Cottage, and Abbeyford Village)
 * AND its periodic panoramic perches on the East four-pinnacled Cathedral Belfry Spire (gazing
 * South toward the village) and the Abbeyford Flowering-Vine Cottage roof ridge (gazing North).
 * Per `ValleyEagle.meta.json`: `BankLeft`, `BankRight`, and `DiveSwoop` already include
 * authored body roll & pitch — callers MUST apply ONLY `rotation.set(0, modelYawRad, 0)`!
 */
export function stepValleyEagleState(state: ValleyEagleState, dtSec: number): void {
  const dt = clampN(dtSec, 0, 0.25);
  const activeRouteIdx =
    ((Math.floor(state.routeIndex) % EAGLE_ROUTE_TABLES.length) + EAGLE_ROUTE_TABLES.length) %
    EAGLE_ROUTE_TABLES.length;
  const activeTable = EAGLE_ROUTE_TABLES[activeRouteIdx];
  const lapSec = activeTable.totalLen / VALLEY_EAGLE_SPEC.speedMps;

  // ── 1. Glide Approach onto Pre-Landing Flare Point (`+1.40 m` above & `-1.6 m` behind perch) ─
  if (state.mode === 'approach') {
    const perch = VALLEY_EAGLE_PERCHES[state.targetPerchIdx];
    state.phaseTimerSec += dt;
    const rawT = clampN(state.phaseTimerSec / Math.max(0.1, state.phaseDurationSec), 0, 1);
    const s = 1 - Math.pow(1 - rawT, 1.38);
    const pos = evalCubicBezier3(state.curveP0, state.curveP1, state.curveP2, state.curveP3, s);
    const tan = evalCubicBezierDeriv3(state.curveP0, state.curveP1, state.curveP2, state.curveP3, Math.min(0.985, s));
    const tanLen = Math.max(1e-4, Math.hypot(tan[0], tan[1], tan[2]));
    const dirX = tan[0] / tanLen;
    const dirY = tan[1] / tanLen;
    const dirZ = tan[2] / tanLen;
    const horiz = Math.max(1e-4, Math.hypot(dirX, dirZ));
    const travelModelYaw = Math.atan2(dirX, dirZ);
    const yawAlignT = clampN((rawT - 0.65) / 0.35, 0, 1);
    const blendedModelYaw =
      travelModelYaw + wrapAnglePi(perch.modelYawRad - travelModelYaw) * (yawAlignT * yawAlignT * (3 - 2 * yawAlignT));

    state.x = pos[0];
    state.y = pos[1];
    state.z = pos[2];
    state.modelYawRad = blendedModelYaw;
    state.cameraYawRad = wrapAnglePi(blendedModelYaw + Math.PI);
    state.pitchRad = clampN(Math.atan2(dirY, horiz) * (1 - yawAlignT), -0.35, 0.35);
    state.turnRateRadPerSec = 0;
    state.verticalVelMps = dirY * (VALLEY_EAGLE_SPEC.speedMps * (1 - rawT * 0.45));
    state.activePerchId = null;
    // Match `Land` clip entry pose (`SoarGlide`) cleanly during the final approach glide!
    state.clip = rawT < 0.55 ? 'DiveSwoop' : 'SoarGlide';

    if (rawT >= 1) {
      state.mode = 'landing';
      state.activePerchId = null;
      state.phaseTimerSec = 0;
      state.phaseDurationSec = 1.85;
      state.clip = 'Land';
      state.clipHoldSec = 0;
    }
    return;
  }

  // ── 1B. Authored `Land` One-Shot (`1.85 s`, talons touch down at `1.035 s` per manifest!) ───
  if (state.mode === 'landing') {
    const perch = VALLEY_EAGLE_PERCHES[state.targetPerchIdx];
    state.phaseTimerSec += dt;
    const tSec = clampN(state.phaseTimerSec, 0, 1.85);
    const liftY = sampleProfileCurve(EAGLE_LAND_HEIGHT_PROFILE, tSec);
    // Smooth horizontal glide from `-1.6 m` behind the perch to exact `(supportX, supportZ)` at touchdown (`1.035 s`)
    const horizT = clampN(tSec / 1.035, 0, 1);
    const horizEase = 1 - Math.pow(1 - horizT, 2.1);
    const backDist = 1.6 * (1 - horizEase);

    state.x = perch.supportX - perch.gazeDirX * backDist;
    state.y = perch.perchY + liftY;
    state.z = perch.supportZ - perch.gazeDirZ * backDist;
    state.modelYawRad = perch.modelYawRad;
    state.cameraYawRad = perch.cameraYawRad;
    state.pitchRad = 0;
    state.turnRateRadPerSec = 0;
    state.verticalVelMps = tSec < 1.035 ? -1.3 : 0;
    state.activePerchId = tSec >= 1.035 ? perch.id : null;
    state.clip = 'Land';

    if (state.phaseTimerSec >= state.phaseDurationSec) {
      state.mode = 'perched';
      state.activePerchId = perch.id;
      state.phaseTimerSec = 0;
      state.phaseDurationSec = perch.perchDurationSec;
      state.x = perch.supportX;
      state.y = perch.perchY;
      state.z = perch.supportZ;
      state.modelYawRad = perch.modelYawRad;
      state.cameraYawRad = perch.cameraYawRad;
      state.pitchRad = 0;
      state.verticalVelMps = 0;
      state.clip = 'PerchIdle';
      state.clipHoldSec = 0.5;
    }
    return;
  }

  // ── 2. Perched Lookout (`PerchIdle`) Gazing Across the Valley ───────────────────────────────
  if (state.mode === 'perched') {
    const perch = VALLEY_EAGLE_PERCHES[state.targetPerchIdx];
    state.phaseTimerSec += dt;
    state.x = perch.supportX;
    state.y = perch.perchY;
    state.z = perch.supportZ;
    // Gentle regal lookout sway of body heading while camera vista remains locked straight across valley
    state.modelYawRad = perch.modelYawRad + Math.sin(state.phaseTimerSec * 0.42) * 0.045;
    state.cameraYawRad = perch.cameraYawRad;
    state.pitchRad = 0;
    state.turnRateRadPerSec = 0;
    state.verticalVelMps = 0;
    state.activePerchId = perch.id;
    state.clip = 'PerchIdle';

    if (state.phaseTimerSec >= state.phaseDurationSec) {
      state.mode = 'takeoff-launch';
      state.activePerchId = null;
      state.phaseTimerSec = 0;
      state.phaseDurationSec = 1.55;
      state.clip = 'TakeOff';
      state.clipHoldSec = 0;
    }
    return;
  }

  // ── 2B. Authored `TakeOff` One-Shot (`1.55 s`, toe-off at `0.15 s` -> `SoarGlide` exit!) ────
  if (state.mode === 'takeoff-launch') {
    const perch = VALLEY_EAGLE_PERCHES[state.targetPerchIdx];
    state.phaseTimerSec += dt;
    const tSec = clampN(state.phaseTimerSec, 0, 1.55);
    const liftY = sampleProfileCurve(EAGLE_TAKEOFF_LIFT_PROFILE, tSec);
    // Talons stay planted until `toeOffS = 0.15 s`, then launch forward along gaze direction
    const fwdT = clampN((tSec - 0.15) / 1.4, 0, 1);
    const fwdDist = 3.2 * fwdT * fwdT;

    state.x = perch.supportX + perch.gazeDirX * fwdDist;
    state.y = perch.perchY + liftY;
    state.z = perch.supportZ + perch.gazeDirZ * fwdDist;
    state.modelYawRad = perch.modelYawRad;
    state.cameraYawRad = perch.cameraYawRad;
    state.pitchRad = fwdT * 0.18;
    state.turnRateRadPerSec = 0;
    state.verticalVelMps = tSec > 0.15 ? 0.95 : 0;
    state.activePerchId = null;
    state.clip = 'TakeOff';

    if (state.phaseTimerSec >= state.phaseDurationSec) {
      // Rotate smoothly onto the NEXT scenic route (`0 -> 1 -> 2 -> 0`) via our Bezier climb-out arc!
      const nextRouteIdx = (activeRouteIdx + 1) % EAGLE_ROUTE_TABLES.length;
      state.routeIndex = nextRouteIdx;
      const rejoinU = EAGLE_ROUTE_PERCH_ANCHORS[nextRouteIdx][state.targetPerchIdx].rejoinU;
      const rejoinPt = sampleValleyEagleRoutePoint(nextRouteIdx, rejoinU);
      const rejoinTan = sampleRouteTangent(nextRouteIdx, rejoinU);
      state.mode = 'takeoff';
      state.activePerchId = null;
      state.phaseTimerSec = 0;
      state.phaseDurationSec = 3.8;
      state.curveP0 = [state.x, state.y, state.z];
      state.curveP1 = [
        state.x + perch.gazeDirX * 8.5,
        state.y + 3.4,
        state.z + perch.gazeDirZ * 8.5,
      ];
      state.curveP2 = [
        rejoinPt.x - rejoinTan[0] * 10.5,
        rejoinPt.y - rejoinTan[1] * 10.5,
        rejoinPt.z - rejoinTan[2] * 10.5,
      ];
      state.curveP3 = [rejoinPt.x, rejoinPt.y, rejoinPt.z];
      state.clip = 'SoarGlide';
      state.clipHoldSec = 0.6;
    }
    return;
  }

  // ── 3. Climbing Takeoff Rejoining the Active Scenic Valley Route ────────────────────────────
  if (state.mode === 'takeoff') {
    state.phaseTimerSec += dt;
    const rawT = clampN(state.phaseTimerSec / Math.max(0.1, state.phaseDurationSec), 0, 1);
    const s = Math.pow(rawT, 1.15);
    const pos = evalCubicBezier3(state.curveP0, state.curveP1, state.curveP2, state.curveP3, s);
    const tan = evalCubicBezierDeriv3(state.curveP0, state.curveP1, state.curveP2, state.curveP3, Math.max(0.02, s));
    const tanLen = Math.max(1e-4, Math.hypot(tan[0], tan[1], tan[2]));
    const dirX = tan[0] / tanLen;
    const dirY = tan[1] / tanLen;
    const dirZ = tan[2] / tanLen;
    const horiz = Math.max(1e-4, Math.hypot(dirX, dirZ));

    state.x = pos[0];
    state.y = pos[1];
    state.z = pos[2];
    state.modelYawRad = Math.atan2(dirX, dirZ);
    state.cameraYawRad = Math.atan2(-dirX, -dirZ);
    state.pitchRad = clampN(Math.atan2(dirY, horiz), -0.35, 0.35);
    state.turnRateRadPerSec = 0;
    state.verticalVelMps = dirY * VALLEY_EAGLE_SPEC.speedMps;
    state.activePerchId = null;
    state.clip = rawT < 0.62 ? 'WingBeat' : 'SoarGlide';

    if (rawT >= 1) {
      const rejoinU = EAGLE_ROUTE_PERCH_ANCHORS[activeRouteIdx][state.targetPerchIdx].rejoinU;
      state.mode = 'soar';
      state.circuitU = rejoinU;
      state.elapsedSec = rejoinU * lapSec;
      state.targetPerchIdx = state.targetPerchIdx === 0 ? 1 : 0;
      // Soar generously across the valley (~22 s) so viewers enjoy the Orchard, Sunflower Field & Strawberry Patch
      state.perchCountdownSec = 22;
      state.phaseTimerSec = 0;
      state.phaseDurationSec = 0;
      state.clipHoldSec = 0.8;
    }
    return;
  }

  // ── 4. Panoramic Valley Circuit Soaring (Active Scenic Route) ───────────────────────────────
  const prevU = state.circuitU;
  state.elapsedSec += dt;
  state.perchCountdownSec = Math.max(0, state.perchCountdownSec - dt);
  const u = (((state.elapsedSec / lapSec) % 1) + 1) % 1;
  state.circuitU = u;
  state.activePerchId = null;

  const du = 0.0025; // ~1.3 m look-ahead chord for silky curvature & vertical velocity
  const cur = sampleBakedRoutePoint(activeTable, u);
  const next = sampleBakedRoutePoint(activeTable, u + du);
  const prev = sampleBakedRoutePoint(activeTable, u - du);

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

  // Trigger smooth approach onto the next panoramic perch once soaring cooldown expires & passing its trigger window
  if (dt > 0 && state.perchCountdownSec <= 0) {
    const perch = VALLEY_EAGLE_PERCHES[state.targetPerchIdx];
    const triggerU = EAGLE_ROUTE_PERCH_ANCHORS[activeRouteIdx][state.targetPerchIdx].triggerU;
    const distPast = (u - triggerU + 1) % 1;
    const prevDistPast = (prevU - triggerU + 1) % 1;
    const crossedTrigger = distPast < 0.035 && (prevDistPast > 0.5 || prevDistPast <= distPast);
    if (crossedTrigger) {
      const landEntryX = perch.supportX - perch.gazeDirX * 1.6;
      const landEntryY = perch.perchY + 1.4;
      const landEntryZ = perch.supportZ - perch.gazeDirZ * 1.6;
      state.mode = 'approach';
      state.phaseTimerSec = 0;
      state.phaseDurationSec = 3.8;
      state.curveP0 = [cur.x, cur.y, cur.z];
      state.curveP1 = [cur.x + dirX * 9.0, cur.y + dirY * 9.0, cur.z + dirZ * 9.0];
      state.curveP2 = [
        landEntryX - perch.gazeDirX * 6.0,
        landEntryY + 2.2,
        landEntryZ - perch.gazeDirZ * 6.0,
      ];
      state.curveP3 = [landEntryX, landEntryY, landEntryZ];
      state.clip = 'DiveSwoop';
      state.clipHoldSec = 0.8;
    }
  }
}
