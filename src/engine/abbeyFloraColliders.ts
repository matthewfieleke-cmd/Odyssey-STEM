/**
 * Single-Source-of-Truth Outer Countryside Trees, Cottage/Village Flower Borders,
 * and Hydrangea/Fern Shrub Placements & Collision Solvers (Zero DOM/Three.js Dependencies).
 *
 * Shared 1-to-1 between:
 *   • `greatHallCourtyardTreesRuntime.ts` (3D `OakTree.glb` & `CypressTree.glb` instancing)
 *   • `greatHallCourtyardSculpturesRuntime.ts` (3D `EnglishFlowers.glb` & `AbbeyShrubs.glb` instancing)
 *   • `abbeyValleyMath.ts` (`clampToAbbeyValleyWalkable` collision deflection across Valley, Brook Cottage & Abbeyford Village)
 *
 * Keeping placement coordinates and collision radii in one pure zero-Three.js module guarantees
 * visual-to-collider parity so Odysseus can NEVER walk through any flower bed, rose bush,
 * delphinium, lavender clump, hydrangea, fern, or countryside tree trunk.
 */

import {
  ABBEYFORD_VILLAGE_CLUSTER,
  villageInnLocalToWorld,
} from './abbeyfordVillageMath';
import {
  ORCHARD_HARVEST_PROP_PLACEMENTS,
  ORCHARD_TREE_COORDS,
} from './orchardActivityMath';

// ── 1. Outer Countryside Oak & Cypress Trees ──────────────────────────────────────────────────

export interface OuterCountrysideTreeSpec {
  readonly kind: 'oak' | 'cypress';
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly seed: number;
}

/**
 * Curated semi-open English Cotswold near-countryside oak groves & slender cypresses
 * outside all four abbey walls (flanking the winding South lane without blocking the open
 * valley sightline, and framing Abbeyford Village & Brook Cottage).
 */
export const OUTER_COUNTRYSIDE_TREES: readonly OuterCountrysideTreeSpec[] = [
  // South Cotswold valley lane flanks & meadow brook groves (`z = 45..104m`, open sightline along lane & Brook Cottage!)
  { kind: 'oak', x: -10.5, z: 43.2, scale: 1.12, seed: 211 },
  { kind: 'oak', x: 14.5, z: 51.0, scale: 1.18, seed: 223 },
  { kind: 'oak', x: -6.2, z: 65.5, scale: 1.24, seed: 233 },
  { kind: 'oak', x: -29.8, z: 63.2, scale: 1.18, seed: 227 },
  { kind: 'oak', x: 25.5, z: 68.0, scale: 1.22, seed: 229 },
  { kind: 'oak', x: 18.5, z: 76.5, scale: 1.26, seed: 239 },
  { kind: 'oak', x: -18.0, z: 84.5, scale: 1.28, seed: 347 },
  { kind: 'oak', x: -42.0, z: 74.0, scale: 1.32, seed: 349 },
  { kind: 'oak', x: -56.0, z: 58.0, scale: 1.26, seed: 353 },
  { kind: 'oak', x: 44.0, z: 54.0, scale: 1.24, seed: 359 },
  { kind: 'oak', x: 54.0, z: 76.0, scale: 1.30, seed: 367 },
  { kind: 'oak', x: -34.0, z: 96.0, scale: 1.34, seed: 373 },
  { kind: 'oak', x: 32.0, z: 98.0, scale: 1.32, seed: 379 },
  { kind: 'oak', x: -68.0, z: 86.0, scale: 1.38, seed: 383 },
  { kind: 'oak', x: 70.0, z: 88.0, scale: 1.36, seed: 389 },
  { kind: 'cypress', x: -7.8, z: 43.4, scale: 1.00, seed: 241 },
  { kind: 'cypress', x: 10.6, z: 46.8, scale: 1.04, seed: 251 },
  { kind: 'cypress', x: -29.0, z: 50.5, scale: 1.08, seed: 397 },
  { kind: 'cypress', x: 31.0, z: 52.0, scale: 1.10, seed: 401 },
  // West rolling abbey meadows & layered woodland copses (`x = -29..-88m`)
  { kind: 'oak', x: -30.5, z: 26.5, scale: 1.10, seed: 257 },
  { kind: 'oak', x: -35.0, z: 6.5, scale: 1.16, seed: 263 },
  { kind: 'oak', x: -32.0, z: -15.5, scale: 1.08, seed: 269 },
  { kind: 'oak', x: -37.5, z: -38.0, scale: 1.18, seed: 271 },
  { kind: 'oak', x: -52.0, z: 34.0, scale: 1.24, seed: 409 },
  { kind: 'oak', x: -58.0, z: 12.0, scale: 1.28, seed: 419 },
  { kind: 'oak', x: -54.0, z: -10.0, scale: 1.22, seed: 421 },
  { kind: 'oak', x: -62.0, z: -34.0, scale: 1.30, seed: 431 },
  { kind: 'oak', x: -78.0, z: 22.0, scale: 1.36, seed: 433 },
  { kind: 'oak', x: -82.0, z: -22.0, scale: 1.34, seed: 439 },
  { kind: 'cypress', x: -28.0, z: -4.5, scale: 1.04, seed: 277 },
  { kind: 'cypress', x: -46.0, z: 20.0, scale: 1.12, seed: 443 },
  { kind: 'cypress', x: -48.0, z: -26.0, scale: 1.08, seed: 449 },
  // East distant woodland backdrop (`x >= 64m`); near East Abbey meadow is the Cotswold Apple Orchard
  { kind: 'oak', x: 66.0, z: -38.0, scale: 1.30, seed: 467 },
  { kind: 'oak', x: 78.0, z: 20.0, scale: 1.36, seed: 479 },
  { kind: 'oak', x: 82.0, z: -24.0, scale: 1.34, seed: 487 },
  // North Apse distant orchard groves & rolling wooded downs (`distFrom(4,62) <= 122m` — 56+ m inside hillRidges[0]!)
  { kind: 'oak', x: -20.5, z: -56.5, scale: 1.14, seed: 313 },
  { kind: 'oak', x: 6.5, z: -58.0, scale: 1.20, seed: 317 },
  { kind: 'oak', x: 24.5, z: -57.0, scale: 1.12, seed: 331 },
  { kind: 'oak', x: -42.0, z: -48.0, scale: 1.24, seed: 503 },
  { kind: 'oak', x: 46.0, z: -50.0, scale: 1.26, seed: 509 },
  { kind: 'oak', x: -16.0, z: -58.0, scale: 1.24, seed: 521 },
  { kind: 'oak', x: 20.0, z: -58.0, scale: 1.26, seed: 523 },
  { kind: 'cypress', x: -7.5, z: -55.0, scale: 0.98, seed: 337 },
  { kind: 'cypress', x: 14.0, z: -55.0, scale: 1.04, seed: 541 },
  // Phase 3 Abbeyford Village framing Cotswold oak groves (`z = 114..180m`, strictly clear of Inn, cottages, barn, lychgate & green!)
  { kind: 'oak', x: -5.5, z: 116.0, scale: 1.22, seed: 547 },
  { kind: 'oak', x: 22.5, z: 117.5, scale: 1.24, seed: 557 },
  { kind: 'oak', x: -16.8, z: 132.5, scale: 1.20, seed: 563 },
  { kind: 'oak', x: -18.5, z: 147.0, scale: 1.26, seed: 569 },
  { kind: 'oak', x: -15.5, z: 162.5, scale: 1.22, seed: 571 },
  { kind: 'oak', x: -2.0, z: 174.5, scale: 1.28, seed: 577 },
  { kind: 'oak', x: 14.5, z: 176.0, scale: 1.30, seed: 587 },
  { kind: 'oak', x: 34.5, z: 172.0, scale: 1.26, seed: 593 },
  { kind: 'oak', x: 37.5, z: 152.0, scale: 1.24, seed: 599 },
  { kind: 'oak', x: 35.5, z: 134.5, scale: 1.22, seed: 601 },
  { kind: 'oak', x: 26.5, z: 125.0, scale: 1.15, seed: 607 },
  { kind: 'oak', x: -4.2, z: 126.5, scale: 1.14, seed: 613 },
  { kind: 'cypress', x: -12.5, z: 138.0, scale: 1.06, seed: 617 },
  { kind: 'cypress', x: 31.8, z: 140.5, scale: 1.08, seed: 619 },
  // Distant rolling hillside oak & cypress woodland copses (ALL kept strictly <= 122 m from `(4, 62)` — 56+ m in front of `hillRidges[0]`!)
  { kind: 'oak', x: -94.0, z: 48.0, scale: 1.44, seed: 631 },
  { kind: 'oak', x: -102.0, z: 72.0, scale: 1.48, seed: 641 },
  { kind: 'oak', x: -86.0, z: 108.0, scale: 1.44, seed: 643 },
  { kind: 'oak', x: -64.0, z: 132.0, scale: 1.42, seed: 647 },
  { kind: 'oak', x: -50.0, z: 156.0, scale: 1.44, seed: 653 },
  { kind: 'oak', x: -74.0, z: 146.0, scale: 1.48, seed: 659 },
  { kind: 'oak', x: 86.0, z: 48.0, scale: 1.44, seed: 661 },
  { kind: 'oak', x: 96.0, z: 76.0, scale: 1.48, seed: 673 },
  { kind: 'oak', x: 84.0, z: 112.0, scale: 1.46, seed: 677 },
  { kind: 'oak', x: 68.0, z: 142.0, scale: 1.42, seed: 683 },
  { kind: 'oak', x: 54.0, z: 164.0, scale: 1.44, seed: 691 },
  { kind: 'oak', x: 76.0, z: 150.0, scale: 1.48, seed: 701 },
  { kind: 'oak', x: -22.0, z: 180.0, scale: 1.46, seed: 709 },
  { kind: 'oak', x: 16.0, z: 182.0, scale: 1.48, seed: 719 },
  { kind: 'oak', x: 42.0, z: 176.0, scale: 1.44, seed: 727 },
  { kind: 'oak', x: -96.0, z: -4.0, scale: 1.46, seed: 733 },
  { kind: 'oak', x: -68.0, z: -32.0, scale: 1.44, seed: 739 },
  { kind: 'oak', x: 92.0, z: -6.0, scale: 1.46, seed: 743 },
  { kind: 'oak', x: 70.0, z: -30.0, scale: 1.46, seed: 751 },
  { kind: 'oak', x: -32.0, z: -52.0, scale: 1.42, seed: 757 },
  { kind: 'oak', x: 36.0, z: -54.0, scale: 1.44, seed: 761 },
  { kind: 'cypress', x: -72.0, z: 120.0, scale: 1.22, seed: 769 },
  { kind: 'cypress', x: 74.0, z: 126.0, scale: 1.24, seed: 773 },
  { kind: 'cypress', x: -54.0, z: 166.0, scale: 1.24, seed: 787 },
  { kind: 'cypress', x: 56.0, z: 166.0, scale: 1.22, seed: 797 },
] as const;

export interface OuterCircleCollider2D {
  readonly x: number;
  readonly z: number;
  readonly radiusM: number;
}

/**
 * Every outer oak, cypress, and East Apple Orchard trunk (plus harvest crates, baskets, ladders, and handcart)
 * within walkable range of Abbey Valley, Brook Cottage, Strawberry & Sunflower Meadows, East Apple Orchard,
 * and Abbeyford Village Green (`x ∈ [-34..68], z ∈ [-42..176]`), with full flared-root + cloak radius.
 */
export const OUTER_WALKABLE_TREE_COLLIDERS: readonly OuterCircleCollider2D[] = [
  ...OUTER_COUNTRYSIDE_TREES
    .filter((t) => t.x >= -34.0 && t.x <= 68.0 && t.z >= -42.0 && t.z <= 176.0)
    .map((t) => ({
      x: t.x,
      z: t.z,
      radiusM: Number((t.kind === 'oak' ? 0.72 * t.scale + 0.34 : 0.48 * t.scale + 0.30).toFixed(3)),
    })),
  ...ORCHARD_TREE_COORDS.map((t) => ({
    x: t.x,
    z: t.z,
    radiusM: Number((0.62 * t.scale + 0.32).toFixed(3)),
  })),
  ...ORCHARD_HARVEST_PROP_PLACEMENTS
    .filter((p) => p.kind !== 'FallenApplesCluster')
    .map((p) => ({
      x: p.x,
      z: p.z,
      radiusM:
        p.kind === 'OrchardHandcart'
          ? 1.18
          : p.kind === 'OrchardLadder'
            ? 0.74
            : p.kind === 'WoodenAppleCrate'
              ? 0.68
              : 0.58,
    })),
];

// ── 2. Curated Outer Flower Borders (Village Cottages, Inn, Village Green & Brook Cottage) ───

export type OuterFlowerKind = 'rose' | 'lavender' | 'foxglove';

export interface OuterFlowerSpotSpec {
  readonly x: number;
  readonly z: number;
  readonly kind: OuterFlowerKind;
  readonly scMin: number;
  readonly scMax: number;
  readonly yBoost: number;
  readonly guardMargin: number;
  readonly collideRadiusM: number;
}

/**
 * Single authoritative list of ALL outer sculpted 3D flower clusters (`EnglishFlowers.glb`) across
 * Abbeyford Village Green, Weavers' House, Flowering-Vine Cottage, The Sun & Owl Inn porch borders,
 * Brook Cottage garden, Stone Brook Bridge banks, and South Gate corners.
 */
export const OUTER_FLOWER_SPOTS: readonly OuterFlowerSpotSpec[] = (() => {
  const out: OuterFlowerSpotSpec[] = [];
  const cs = ABBEYFORD_VILLAGE_CLUSTER.cottageSouth;
  const ce = ABBEYFORD_VILLAGE_CLUSTER.cottageEast;

  const add = (
    x: number,
    z: number,
    kind: OuterFlowerKind,
    scMin: number,
    scMax: number,
    yBoost: number,
    guardMargin: number,
    collideRadiusM = 0.78
  ) => {
    out.push({ x, z, kind, scMin, scMax, yBoost, guardMargin, collideRadiusM });
  };

  // 1. Flowering-Vine Building (`VillageCottageSouth`): lush front ground garden borders on grass flanks
  for (const fx of [cs.x - 4.2, cs.x - 3.1, cs.x - 2.35, cs.x + 2.35, cs.x + 3.1, cs.x + 4.2]) {
    add(fx, cs.z - cs.halfZ - 0.82, 'rose', 0.92, 1.18, -0.01, 0.16, 0.82);
    add(fx + (fx < cs.x ? -0.15 : 0.15), cs.z - cs.halfZ - 1.38, 'lavender', 0.88, 1.14, -0.01, 0.16, 0.76);
  }
  add(cs.x - 4.75, cs.z - cs.halfZ - 0.72, 'foxglove', 0.96, 1.18, -0.01, 0.16, 0.82);
  add(cs.x + 4.75, cs.z - cs.halfZ - 0.72, 'foxglove', 0.96, 1.18, -0.01, 0.16, 0.82);

  // 2. Weavers' House (`VillageCottageEast`): lush front garden borders flanking doorway (stops walking inside roses/delphiniums!)
  for (const wzOff of [-4.6, -3.4, -2.3, 2.35, 3.4, 4.45]) {
    add(ce.x - 4.45, ce.z + wzOff, 'rose', 0.90, 1.16, -0.01, 0.14, 0.84);
    add(ce.x - 4.98, ce.z + wzOff, 'lavender', 0.86, 1.12, -0.01, 0.14, 0.76);
  }
  add(ce.x - 4.45, ce.z - 5.2, 'foxglove', 0.94, 1.18, -0.01, 0.14, 0.84);
  add(ce.x - 4.45, ce.z + 5.05, 'foxglove', 0.94, 1.18, -0.01, 0.14, 0.84);

  // 3. The Sun & Owl Inn front porch ground garden borders (strictly on grass flanks clear of gravel spur!)
  for (const lxOff of [-3.65, 3.65]) {
    const bed = villageInnLocalToWorld(lxOff, 5.45);
    add(bed.x, bed.z, 'rose', 0.88, 1.14, -0.01, 0.14, 0.82);
    const bedLav = villageInnLocalToWorld(lxOff, 6.0);
    add(bedLav.x, bedLav.z, 'lavender', 0.86, 1.12, -0.01, 0.14, 0.76);
  }
  const innFoxL = villageInnLocalToWorld(-5.35, 5.25);
  const innFoxR = villageInnLocalToWorld(5.35, 5.25);
  add(innFoxL.x, innFoxL.z, 'foxglove', 0.94, 1.18, -0.01, 0.14, 0.82);
  add(innFoxR.x, innFoxR.z, 'foxglove', 0.94, 1.18, -0.01, 0.14, 0.82);

  // 4. Abbeyford Village Green, Brook Cottage garden beds, Bridge banks & South Gate corners
  const scenicBorders: ReadonlyArray<readonly [number, number, OuterFlowerKind]> = [
    [4.6, 129.8, 'rose'],
    [3.8, 130.6, 'lavender'],
    [13.8, 129.8, 'rose'],
    [14.8, 130.4, 'lavender'],
    [4.6, 136.8, 'lavender'],
    [13.8, 135.4, 'rose'],
    [16.2, 132.4, 'foxglove'],
    [17.4, 133.2, 'rose'],
    [2.6, 133.8, 'rose'],
    [3.4, 134.8, 'lavender'],
    [4.4, 155.2, 'rose'],
    [3.4, 156.4, 'foxglove'],
    [15.4, 158.6, 'rose'],
    [16.6, 158.4, 'lavender'],
    [17.8, 157.8, 'foxglove'],
    // Brook Cottage sunny garden beds & Stone Well borders
    [-23.2, 67.6, 'rose'],
    [-24.8, 67.3, 'lavender'],
    [-26.8, 65.8, 'foxglove'],
    [-27.2, 63.6, 'rose'],
    [-17.4, 62.6, 'rose'],
    [-16.6, 69.2, 'lavender'],
    // Stone Brook Bridge wing-wall wildflower banks & South Gate corners
    [2.6, 74.2, 'lavender'],
    [12.8, 75.4, 'rose'],
    [13.6, 86.4, 'foxglove'],
    [3.2, 87.2, 'rose'],
    [-2.8, 43.8, 'lavender'],
    [4.2, 43.6, 'rose'],
  ];
  for (let i = 0; i < scenicBorders.length; i++) {
    const [fx, fz, kind] = scenicBorders[i];
    add(fx, fz, kind, 0.88, 1.16, -0.01, 0.35, 0.78);
  }

  return out;
})();

// ── 2b. Single-Source-of-Truth Outer Wildflower Clumps (`RabbitGardenFlora.glb` exterior scatter) ──

export type OuterWildflowerKind = 'clover' | 'dandelion' | 'chamomile' | 'calendula' | 'nasturtium';

export interface OuterWildflowerSpotSpec {
  readonly x: number;
  readonly z: number;
  readonly kind: OuterWildflowerKind;
  readonly yawRad: number;
  readonly scale: number;
  readonly guardMargin: number;
  /** `> 0` for upright blossom clusters (`chamomile`, `dandelion`, `calendula`, `nasturtium`); `0` for flat groundcover `clover`. */
  readonly collideRadiusM: number;
  readonly mobileKeep: boolean;
}

function wfRand(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getApproxSouthLaneCenterX(z: number): number {
  if (z <= 39.0) return 0;
  const dz = z - 39.0;
  return (
    Math.sin(dz * 0.055) * 4.2 +
    Math.sin(dz * 0.024 + 0.65) * 3.1 +
    Math.min(1, dz / 55) * 1.4
  );
}

// Bench centers to keep strictly clear of wildflower colliders so sitting & walking past benches never snag!
const WILDFLOWER_BENCH_EXCLUSIONS: ReadonlyArray<readonly [number, number]> = [
  [-21.25, 69.85], // Brook Cottage garden bench
  [5.4, 152.2],    // Abbeyford Green west bench (near Sun & Owl)
  [14.2, 134.8],   // Abbeyford Green north-east bench
];

/**
 * Shared 1-to-1 between `greatHallCourtyardSculpturesRuntime.ts` (`RabbitGardenFlora.glb` exterior scatter)
 * and `getActiveOuterFloraAndTreeColliders` so Odysseus NEVER walks through chamomile, dandelion,
 * calendula, or nasturtium wildflower clumps anywhere in Abbeyford Village, Brook Cottage, or the lane!
 */
export const OUTER_WILDFLOWER_SPOTS: readonly OuterWildflowerSpotSpec[] = (() => {
  const rand = wfRand(9317);
  const out: OuterWildflowerSpotSpec[] = [];
  const vergeKinds: readonly OuterWildflowerKind[] = ['clover', 'dandelion', 'chamomile', 'calendula', 'nasturtium'];
  const lawnKinds: readonly OuterWildflowerKind[] = ['clover', 'dandelion', 'chamomile'];

  const isClearOfBenchOrPorchPinch = (wx: number, wz: number): boolean => {
    for (let i = 0; i < WILDFLOWER_BENCH_EXCLUSIONS.length; i++) {
      if (Math.hypot(wx - WILDFLOWER_BENCH_EXCLUSIONS[i][0], wz - WILDFLOWER_BENCH_EXCLUSIONS[i][1]) < 1.95) {
        return false;
      }
    }
    // Keep the tight walkway strip right beside The Sun & Owl front porch and steps uncluttered
    const innFront = villageInnLocalToWorld(0, 6.2);
    if (Math.hypot(wx - innFront.x, wz - innFront.z) < 2.35) return false;
    return true;
  };

  const collideFor = (kind: OuterWildflowerKind, scale: number): number =>
    kind === 'clover' ? 0 : Number((0.46 * Math.max(0.85, Math.min(1.25, scale)) + 0.14).toFixed(3));

  // 1. Abbeyford Village Green sunlit turf wildflowers
  for (let i = 0; i < 96; i++) {
    const wx = -9.0 + rand() * 36.0;
    const wz = 128.8 + rand() * 36.5;
    const yawRad = rand() * Math.PI * 2;
    const scale = 0.85 + rand() * 0.42;
    if (!isClearOfBenchOrPorchPinch(wx, wz)) continue;
    const kind = lawnKinds[i % lawnKinds.length];
    out.push({
      x: wx,
      z: wz,
      kind,
      yawRad,
      scale,
      guardMargin: 0.56,
      collideRadiusM: collideFor(kind, scale),
      mobileKeep: i % 2 === 0,
    });
  }

  // 2. Roadside verges flanking SouthGravelLane
  let idx = 0;
  for (let wz = 42.0; wz <= 124.0; wz += 2.8) {
    if (wz >= 74.0 && wz <= 89.0) continue;
    const lcx = getApproxSouthLaneCenterX(wz);
    for (const side of [-1, 1] as const) {
      if (side === -1 && wz >= 43.8 && wz <= 51.8) continue;
      const wx = lcx + side * (2.88 + rand() * 0.48);
      const wzJit = wz + (rand() - 0.5) * 1.1;
      const kind = vergeKinds[Math.floor(rand() * vergeKinds.length)];
      const yawRad = rand() * Math.PI * 2;
      const scale = 0.78 + rand() * 0.42;
      out.push({
        x: wx,
        z: wzJit,
        kind,
        yawRad,
        scale,
        guardMargin: 0.30,
        collideRadiusM: collideFor(kind, scale),
        mobileKeep: idx % 2 === 0,
      });
      idx++;
    }
  }

  // 3. Brook Cottage sunny yard wildflowers
  for (let i = 0; i < 44; i++) {
    const wx = -29.5 + rand() * 18.0;
    const wz = 54.0 + rand() * 17.5;
    const yawRad = rand() * Math.PI * 2;
    const scale = 0.82 + rand() * 0.44;
    if (!isClearOfBenchOrPorchPinch(wx, wz)) continue;
    const kind = lawnKinds[i % lawnKinds.length];
    out.push({
      x: wx,
      z: wz,
      kind,
      yawRad,
      scale,
      guardMargin: 0.48,
      collideRadiusM: collideFor(kind, scale),
      mobileKeep: i % 2 === 0,
    });
  }

  return out;
})();

// ── 3. Curated Outer Hydrangea Bushes & Woodland Ferns ────────────────────────────────────────

export type OuterShrubKind = 'hydrangea' | 'fern';

export interface OuterShrubSpotSpec {
  readonly x: number;
  readonly z: number;
  readonly kind: OuterShrubKind;
  readonly collideRadiusM: number;
}

/**
 * Single authoritative list of ALL outer hydrangeas & riparian woodland ferns (`AbbeyShrubs.glb`)
 * across Abbeyford Village Green, Brook Cottage garden, and Cotswold Meadow Brook banks.
 */
export const OUTER_SHRUB_SPOTS: readonly OuterShrubSpotSpec[] = [
  // Flanking Abbeyford Lychgate & north dry-stone village walls
  { x: 3.8, z: 129.6, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 14.8, z: 129.6, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 19.0, z: 130.6, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 1.8, z: 131.6, kind: 'hydrangea', collideRadiusM: 0.94 },
  // Framing Flowering-Vine Cottage, Weavers' House south window garden bed, Smithy Barn, and The Sun & Owl
  { x: 2.6, z: 160.8, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 15.8, z: 160.6, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 18.8, z: 137.8, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 18.6, z: 147.8, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 25.6, z: 153.0, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: 2.0, z: 154.6, kind: 'hydrangea', collideRadiusM: 0.94 },
  // Brook Cottage garden shrubs
  { x: -27.8, z: 61.4, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: -14.6, z: 61.0, kind: 'hydrangea', collideRadiusM: 0.94 },
  { x: -11.6, z: 68.4, kind: 'fern', collideRadiusM: 0.64 },
  // Lush riparian woodland ferns lining Cotswold Meadow Brook banks & Stone Brook Bridge abutments
  { x: -18.0, z: 74.2, kind: 'fern', collideRadiusM: 0.64 },
  { x: -12.5, z: 74.8, kind: 'fern', collideRadiusM: 0.64 },
  { x: -6.5, z: 75.6, kind: 'fern', collideRadiusM: 0.64 },
  { x: -2.0, z: 76.2, kind: 'fern', collideRadiusM: 0.64 },
  { x: 1.8, z: 77.2, kind: 'fern', collideRadiusM: 0.64 },
  { x: 13.4, z: 78.6, kind: 'fern', collideRadiusM: 0.64 },
  { x: 18.5, z: 79.4, kind: 'fern', collideRadiusM: 0.64 },
  { x: 23.5, z: 80.2, kind: 'fern', collideRadiusM: 0.64 },
  { x: -15.0, z: 81.8, kind: 'fern', collideRadiusM: 0.64 },
  { x: -8.5, z: 82.6, kind: 'fern', collideRadiusM: 0.64 },
  { x: -1.5, z: 84.2, kind: 'fern', collideRadiusM: 0.64 },
  { x: 13.6, z: 85.4, kind: 'fern', collideRadiusM: 0.64 },
  { x: 19.2, z: 86.2, kind: 'fern', collideRadiusM: 0.64 },
] as const;

// ── 4. Cached Active Flora & Tree Deflection Solver ───────────────────────────────────────────

let cachedActiveFloraColliders: readonly OuterCircleCollider2D[] | null = null;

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

/**
 * Builds & caches the exact set of active outer flower/shrub/tree circle colliders matching every
 * rendered 3D instance (skipping any candidate spot filtered out by `isSafeFlora` / `isSafeRiparianFern`
 * so filtered spots never create invisible walls!).
 */
export function getActiveOuterFloraAndTreeColliders(
  isSafeFlora: (wx: number, wz: number, marginM: number) => boolean,
  isSafeRiparianFern: (wx: number, wz: number) => boolean
): readonly OuterCircleCollider2D[] {
  if (cachedActiveFloraColliders) return cachedActiveFloraColliders;
  const list: OuterCircleCollider2D[] = [];
  for (let i = 0; i < OUTER_WALKABLE_TREE_COLLIDERS.length; i++) {
    list.push(OUTER_WALKABLE_TREE_COLLIDERS[i]);
  }
  for (let i = 0; i < OUTER_FLOWER_SPOTS.length; i++) {
    const f = OUTER_FLOWER_SPOTS[i];
    if (!isSafeFlora(f.x, f.z, f.guardMargin)) continue;
    list.push({ x: f.x, z: f.z, radiusM: f.collideRadiusM });
  }
  for (let i = 0; i < OUTER_WILDFLOWER_SPOTS.length; i++) {
    const w = OUTER_WILDFLOWER_SPOTS[i];
    if (w.collideRadiusM <= 0) continue;
    if (!isSafeFlora(w.x, w.z, w.guardMargin)) continue;
    list.push({ x: w.x, z: w.z, radiusM: w.collideRadiusM });
  }
  for (let i = 0; i < OUTER_SHRUB_SPOTS.length; i++) {
    const s = OUTER_SHRUB_SPOTS[i];
    if (s.kind === 'hydrangea') {
      if (!isSafeFlora(s.x, s.z, 0.55)) continue;
    } else {
      if (!isSafeRiparianFern(s.x, s.z)) continue;
    }
    list.push({ x: s.x, z: s.z, radiusM: s.collideRadiusM });
  }
  cachedActiveFloraColliders = list;
  return list;
}

/**
 * Smoothly deflects `(x, z)` outside every active outer tree trunk, rose/lavender/foxglove flower bed,
 * hydrangea bush, and woodland fern across Abbey Valley, Brook Cottage, and Abbeyford Village Green.
 */
export function deflectFromOuterFloraAndTrees(
  rawX: number,
  rawZ: number,
  isSafeFlora: (wx: number, wz: number, marginM: number) => boolean,
  isSafeRiparianFern: (wx: number, wz: number) => boolean
): { x: number; z: number } {
  const colliders = getActiveOuterFloraAndTreeColliders(isSafeFlora, isSafeRiparianFern);
  let cx = rawX;
  let cz = rawZ;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (Math.abs(cx - c.x) >= c.radiusM || Math.abs(cz - c.z) >= c.radiusM) continue;
      const p = deflectCircle2D(cx, cz, c.x, c.z, c.radiusM);
      cx = p.x;
      cz = p.z;
    }
  }
  return { x: cx, z: cz };
}
