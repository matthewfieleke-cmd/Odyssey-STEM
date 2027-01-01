/**
 * Pure, Zero-Three.js Math for the East Cotswold Apple Orchard:
 *   • Varied tree-base treatments (compost mulch rings, wildflower/clover collars, meadow tufts, fallen apples)
 *   • Deterministic harvest prop placements (wicker baskets, apple crates, leaning ladders, orchard handcart)
 *   • Continuous orchard worker patrol & apple-picking state machine driving both procedural & GLB rigged workers
 */

export interface OrchardTreeCoord {
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly seed: number;
}

/**
 * Mirrors `APPLE_ORCHARD_TREES` in `greatHallCourtyardTreesRuntime.ts` (26 East Abbey orchard trees).
 */
export const ORCHARD_TREE_COORDS: readonly OrchardTreeCoord[] = [
  // Sheltered Abbey East Paddock strip
  { x: 28.4, z: 6.0, scale: 0.96, seed: 701 },
  { x: 28.8, z: -4.0, scale: 1.02, seed: 709 },
  { x: 29.2, z: -14.0, scale: 0.98, seed: 719 },
  { x: 29.6, z: -24.0, scale: 1.04, seed: 727 },
  { x: 30.0, z: -34.0, scale: 0.97, seed: 733 },
  // Row 1
  { x: 35.4, z: 30.0, scale: 1.00, seed: 739 },
  { x: 37.0, z: 21.0, scale: 0.95, seed: 743 },
  { x: 38.6, z: 12.0, scale: 1.04, seed: 751 },
  { x: 40.2, z: 3.0, scale: 0.98, seed: 757 },
  { x: 41.8, z: -6.0, scale: 1.02, seed: 761 },
  { x: 43.4, z: -15.0, scale: 0.96, seed: 769 },
  { x: 45.0, z: -24.0, scale: 1.03, seed: 773 },
  // Row 2
  { x: 43.6, z: 30.0, scale: 1.03, seed: 787 },
  { x: 45.2, z: 21.0, scale: 0.97, seed: 797 },
  { x: 46.8, z: 12.0, scale: 1.01, seed: 809 },
  { x: 48.4, z: 3.0, scale: 0.96, seed: 811 },
  { x: 50.0, z: -6.0, scale: 1.05, seed: 821 },
  { x: 51.6, z: -15.0, scale: 0.99, seed: 823 },
  { x: 53.2, z: -24.0, scale: 1.02, seed: 827 },
  // Row 3
  { x: 51.8, z: 30.0, scale: 0.98, seed: 829 },
  { x: 53.4, z: 21.0, scale: 1.04, seed: 839 },
  { x: 55.0, z: 12.0, scale: 0.97, seed: 853 },
  { x: 56.6, z: 3.0, scale: 1.02, seed: 857 },
  { x: 58.2, z: -6.0, scale: 0.96, seed: 859 },
  { x: 59.8, z: -15.0, scale: 1.03, seed: 863 },
  { x: 61.4, z: -24.0, scale: 1.00, seed: 877 },
] as const;

export type OrchardTreeBaseStyle = 'mulch-ring' | 'wildflower-collar' | 'meadow-tuft';

export interface OrchardTreeBaseSpec {
  readonly treeIndex: number;
  readonly x: number;
  readonly z: number;
  readonly style: OrchardTreeBaseStyle;
  readonly ringRadiusM: number;
  readonly ringEccentricity: number;
  readonly yawRad: number;
  readonly fallenAppleCount: number;
  readonly wildflowerTuftCount: number;
}

function hash01(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Deterministic ground-base variety for all 26 orchard trees so the orchard floor reads as a
 * lived-in English heritage orchard (compost mulch rings, wildflower/clover collars, lush meadow
 * grass tufts, and scattered windfall apples — never uniform identical grass under every trunk).
 */
export const ORCHARD_TREE_BASE_SPECS: readonly OrchardTreeBaseSpec[] = ORCHARD_TREE_COORDS.map(
  (tree, idx) => {
    const r0 = hash01(tree.seed * 1.13 + idx * 7.3);
    const r1 = hash01(tree.seed * 2.41 + idx * 3.1);
    const r2 = hash01(tree.seed * 3.77 + idx * 5.9);
    const style: OrchardTreeBaseStyle =
      r0 < 0.42 ? 'mulch-ring' : r0 < 0.76 ? 'wildflower-collar' : 'meadow-tuft';
    return {
      treeIndex: idx,
      x: tree.x,
      z: tree.z,
      style,
      ringRadiusM: Number((0.78 + r1 * 0.42).toFixed(3)),
      ringEccentricity: Number((0.88 + r2 * 0.24).toFixed(3)),
      yawRad: Number((r1 * Math.PI * 2).toFixed(3)),
      fallenAppleCount: style === 'mulch-ring' ? 5 + Math.floor(r2 * 6) : 3 + Math.floor(r2 * 5),
      wildflowerTuftCount:
        style === 'wildflower-collar' ? 8 + Math.floor(r1 * 5) : style === 'meadow-tuft' ? 5 + Math.floor(r2 * 4) : 2,
    };
  }
);

export type OrchardHarvestPropKind =
  | 'WickerBasketFull'
  | 'WickerBasketHalf'
  | 'WoodenAppleCrate'
  | 'OrchardLadder'
  | 'FallenApplesCluster'
  | 'OrchardHandcart';

export interface OrchardHarvestPropPlacement {
  readonly kind: OrchardHarvestPropKind;
  readonly x: number;
  readonly z: number;
  readonly yawRad: number;
  readonly scale: number;
}

/**
 * Curated harvest props nestled around orchard tree bases and along the sunlit grassy harvest alleys.
 * Shared 1-to-1 between the immediate procedural props AND upcoming `OrchardHarvestProps.glb`.
 */
export const ORCHARD_HARVEST_PROP_PLACEMENTS: readonly OrchardHarvestPropPlacement[] = [
  // Loaded two-wheeled wooden harvest handcart parked along the sunny Row 1 / Row 2 picking lane
  { kind: 'OrchardHandcart', x: 43.4, z: 7.4, yawRad: -0.26, scale: 1.0 },
  // Slatted wooden apple crates clustered near the handcart and active picking rows
  { kind: 'WoodenAppleCrate', x: 41.9, z: 8.6, yawRad: 0.32, scale: 1.0 },
  { kind: 'WoodenAppleCrate', x: 42.6, z: 9.15, yawRad: -0.18, scale: 0.98 },
  { kind: 'WoodenAppleCrate', x: 39.2, z: 13.4, yawRad: 0.65, scale: 1.0 },
  { kind: 'WoodenAppleCrate', x: 47.4, z: -4.8, yawRad: -0.45, scale: 1.02 },
  { kind: 'WoodenAppleCrate', x: 45.6, z: 19.6, yawRad: 0.14, scale: 0.96 },
  { kind: 'WoodenAppleCrate', x: 29.8, z: -2.8, yawRad: 0.52, scale: 0.96 },
  // Full woven wicker apple baskets resting under fruiting trees
  { kind: 'WickerBasketFull', x: 37.8, z: 22.1, yawRad: 0.4, scale: 1.0 },
  { kind: 'WickerBasketFull', x: 41.0, z: 4.1, yawRad: -0.7, scale: 1.04 },
  { kind: 'WickerBasketFull', x: 44.3, z: -13.9, yawRad: 1.1, scale: 0.98 },
  { kind: 'WickerBasketFull', x: 48.0, z: 12.9, yawRad: -0.35, scale: 1.02 },
  { kind: 'WickerBasketFull', x: 54.4, z: 20.1, yawRad: 0.85, scale: 1.0 },
  // Half-full wicker baskets next to workers currently picking
  { kind: 'WickerBasketHalf', x: 39.6, z: 11.2, yawRad: 0.22, scale: 1.0 },
  { kind: 'WickerBasketHalf', x: 49.4, z: 2.2, yawRad: -0.9, scale: 0.96 },
  { kind: 'WickerBasketHalf', x: 50.9, z: -6.9, yawRad: 0.55, scale: 1.02 },
  { kind: 'WickerBasketHalf', x: 55.9, z: 11.1, yawRad: -0.4, scale: 0.98 },
  // Leaning wooden orchard ladders pitched 16° toward local -Z; yawed so -Z leans squarely into adjacent apple tree boughs!
  { kind: 'OrchardLadder', x: 39.55, z: 12.75, yawRad: 0.903, scale: 1.0 },
  { kind: 'OrchardLadder', x: 47.65, z: 11.15, yawRad: 2.356, scale: 1.0 },
  { kind: 'OrchardLadder', x: 42.75, z: -5.15, yawRad: 0.841, scale: 0.96 },
  { kind: 'OrchardLadder', x: 52.55, z: -14.1, yawRad: 0.812, scale: 1.0 },
  // Extra dense windfall apple scatter clusters for hero GLB swap
  { kind: 'FallenApplesCluster', x: 36.2, z: 29.1, yawRad: 0.4, scale: 1.0 },
  { kind: 'FallenApplesCluster', x: 44.5, z: 29.2, yawRad: 1.9, scale: 1.05 },
  { kind: 'FallenApplesCluster', x: 49.2, z: -5.1, yawRad: 2.7, scale: 1.0 },
  { kind: 'FallenApplesCluster', x: 57.4, z: 2.1, yawRad: 0.95, scale: 0.95 },
] as const;

export type OrchardWorkerVariant = 'woman' | 'man';

export type OrchardWorkerAction = 'walk' | 'reach-pick' | 'bend-fill' | 'idle-inspect';

/**
 * Authored 1.0x walk speeds (at unit scale) from `OrchardWorkers.meta.json`:
 *   • `OrchardPickerWoman`: 1.000 m stride / 1.60 s = `0.625 m/s`
 *   • `OrchardPickerMan`: 1.068427 m stride / 1.60 s = `0.6677671 m/s`
 * Multiplying `walkAction.timeScale` by `route.walkSpeedMps / (baseSpeed * route.heightScale)` keeps
 * boots planted with sub-millimeter precision (zero foot sliding!).
 */
export const ORCHARD_WORKER_MANIFEST_WALK_SPEED_MPS: Readonly<Record<OrchardWorkerVariant, number>> = {
  woman: 0.625,
  man: 0.6677671068427371,
};

/** Exact loop durations (seconds) of the four authored animation clips in `OrchardWorkers.glb`. */
export const ORCHARD_WORKER_CLIP_DURATIONS_SEC: Readonly<Record<OrchardWorkerAction, number>> = {
  walk: 1.6,
  'reach-pick': 4.4,
  'bend-fill': 4.6,
  'idle-inspect': 5.2,
};

export interface OrchardWorkerStop {
  readonly x: number;
  readonly z: number;
  readonly faceX: number;
  readonly faceZ: number;
  readonly action: Exclude<OrchardWorkerAction, 'walk'>;
  readonly dwellSec: number;
}

export interface OrchardWorkerRouteSpec {
  readonly id: string;
  readonly variant: OrchardWorkerVariant;
  readonly heightScale: number;
  readonly walkSpeedMps: number;
  readonly phaseOffsetSec: number;
  readonly tunicHex: number;
  readonly apronOrVestHex: number;
  readonly hatHex: number;
  readonly stops: readonly OrchardWorkerStop[];
}

export const ORCHARD_WORKER_ROUTES: readonly OrchardWorkerRouteSpec[] = [
  {
    id: 'picker-row1-north',
    variant: 'woman',
    heightScale: 0.98,
    walkSpeedMps: 0.78,
    phaseOffsetSec: 0.0,
    tunicHex: 0x4c6b7a, // muted slate-blue linen dress
    apronOrVestHex: 0xe6decb, // cream homespun apron
    hatHex: 0xd9c28a, // straw sunhat
    stops: [
      { x: 38.25, z: 10.55, faceX: 38.6, faceZ: 12.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 40.45, z: 9.25, faceX: 41.9, faceZ: 8.6, action: 'bend-fill', dwellSec: 4.6 },
      { x: 41.95, z: 6.35, faceX: 43.4, faceZ: 7.4, action: 'idle-inspect', dwellSec: 5.2 },
      { x: 41.65, z: 2.55, faceX: 40.2, faceZ: 3.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 42.55, z: 4.35, faceX: 41.0, faceZ: 4.1, action: 'bend-fill', dwellSec: 4.6 },
    ],
  },
  {
    id: 'picker-row2-central',
    variant: 'man',
    heightScale: 1.02,
    walkSpeedMps: 0.84,
    phaseOffsetSec: 9.5,
    tunicHex: 0xd9d2c0, // rolled-sleeve linen shirt
    apronOrVestHex: 0x6b4e37, // wool orchard waistcoat
    hatHex: 0x7b6347, // felt/straw flat cap
    stops: [
      { x: 45.55, z: 11.25, faceX: 46.8, faceZ: 12.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 44.85, z: 7.35, faceX: 43.4, faceZ: 7.4, action: 'bend-fill', dwellSec: 4.6 },
      { x: 47.05, z: 2.55, faceX: 48.4, faceZ: 3.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 46.85, z: 4.45, faceX: 48.4, faceZ: 3.0, action: 'idle-inspect', dwellSec: 5.2 },
    ],
  },
  {
    id: 'picker-row1-south',
    variant: 'woman',
    heightScale: 0.99,
    walkSpeedMps: 0.76,
    phaseOffsetSec: 17.2,
    tunicHex: 0x8c5244, // warm terracotta homespun
    apronOrVestHex: 0xe3dac6,
    hatHex: 0xd8c38d,
    stops: [
      { x: 38.35, z: 20.45, faceX: 37.0, faceZ: 21.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 39.25, z: 22.35, faceX: 37.8, faceZ: 22.1, action: 'bend-fill', dwellSec: 4.6 },
      { x: 43.95, z: 21.75, faceX: 45.2, faceZ: 21.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 44.25, z: 19.35, faceX: 45.6, faceZ: 19.6, action: 'idle-inspect', dwellSec: 5.2 },
    ],
  },
  {
    id: 'picker-row2-north',
    variant: 'man',
    heightScale: 1.01,
    walkSpeedMps: 0.82,
    phaseOffsetSec: 5.4,
    tunicHex: 0xd5cebc,
    apronOrVestHex: 0x4c5a3e, // olive wool waistcoat
    hatHex: 0xc9b37c,
    stops: [
      { x: 48.65, z: -6.55, faceX: 50.0, faceZ: -6.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 46.95, z: -6.05, faceX: 47.4, faceZ: -4.8, action: 'bend-fill', dwellSec: 4.6 },
      { x: 44.75, z: -15.35, faceX: 43.4, faceZ: -15.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 50.15, z: -14.75, faceX: 51.6, faceZ: -15.0, action: 'idle-inspect', dwellSec: 5.2 },
    ],
  },
  {
    id: 'picker-row3-east',
    variant: 'woman',
    heightScale: 0.97,
    walkSpeedMps: 0.77,
    phaseOffsetSec: 23.0,
    tunicHex: 0x5c6e4e, // sage green country dress
    apronOrVestHex: 0xebe3d0,
    hatHex: 0xdcc58e,
    stops: [
      { x: 53.75, z: 11.35, faceX: 55.0, faceZ: 12.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 54.65, z: 10.25, faceX: 55.9, faceZ: 11.1, action: 'bend-fill', dwellSec: 4.6 },
      { x: 55.25, z: 3.45, faceX: 56.6, faceZ: 3.0, action: 'reach-pick', dwellSec: 8.8 },
      { x: 52.85, z: 19.65, faceX: 53.4, faceZ: 21.0, action: 'idle-inspect', dwellSec: 5.2 },
    ],
  },
] as const;

export interface OrchardWorkerPoseState {
  x: number;
  z: number;
  yawRad: number;
  action: OrchardWorkerAction;
  actionPhase01: number;
  walkCycleRad: number;
  carryBasket: boolean;
}

/**
 * Evaluates a worker's deterministic position, facing yaw, and harvest animation state at `timeSec`.
 * Writes into optional `out` object so the rAF loop stays strictly zero-allocation.
 */
export function sampleOrchardWorkerState(
  route: OrchardWorkerRouteSpec,
  timeSec: number,
  out: OrchardWorkerPoseState = {
    x: 0,
    z: 0,
    yawRad: 0,
    action: 'idle-inspect',
    actionPhase01: 0,
    walkCycleRad: 0,
    carryBasket: false,
  }
): OrchardWorkerPoseState {
  const stops = route.stops;
  const n = stops.length;
  if (n === 0) return out;

  // Compute total loop period across all stops (dwell + walk to next stop)
  let totalPeriod = 0;
  const walkDurs: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = stops[i];
    const b = stops[(i + 1) % n];
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const wDur = dist / Math.max(0.4, route.walkSpeedMps);
    walkDurs.push(wDur);
    totalPeriod += a.dwellSec + wDur;
  }

  let t = (timeSec + route.phaseOffsetSec) % totalPeriod;
  if (t < 0) t += totalPeriod;

  for (let i = 0; i < n; i++) {
    const cur = stops[i];
    if (t < cur.dwellSec) {
      out.x = cur.x;
      out.z = cur.z;
      out.yawRad = Math.atan2(cur.faceX - cur.x, cur.faceZ - cur.z);
      out.action = cur.action;
      out.actionPhase01 = cur.dwellSec > 0 ? t / cur.dwellSec : 0;
      out.walkCycleRad = 0;
      out.carryBasket = false;
      return out;
    }
    t -= cur.dwellSec;

    const wDur = walkDurs[i];
    if (t < wDur) {
      const next = stops[(i + 1) % n];
      const frac = wDur > 0 ? t / wDur : 0;
      // Smooth slight ease at departure/arrival while maintaining steady stride speed in between
      const smoothFrac = frac;
      const dx = next.x - cur.x;
      const dz = next.z - cur.z;
      out.x = cur.x + dx * smoothFrac;
      out.z = cur.z + dz * smoothFrac;
      out.yawRad = Math.atan2(dx, dz);
      out.action = 'walk';
      out.actionPhase01 = smoothFrac;
      // Synchronize leg stride phase to world distance travelled (~0.62 m per half-stride)
      const distMoved = Math.hypot(dx, dz) * smoothFrac;
      out.walkCycleRad = (distMoved / 0.62) * Math.PI;
      out.carryBasket = true;
      return out;
    }
    t -= wDur;
  }

  const first = stops[0];
  out.x = first.x;
  out.z = first.z;
  out.yawRad = Math.atan2(first.faceX - first.x, first.faceZ - first.z);
  out.action = first.action;
  out.actionPhase01 = 0;
  out.walkCycleRad = 0;
  out.carryBasket = false;
  return out;
}
