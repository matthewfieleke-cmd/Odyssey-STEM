import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ORCHARD_HARVEST_PROP_PLACEMENTS,
  ORCHARD_TREE_BASE_SPECS,
  ORCHARD_TREE_COORDS,
  ORCHARD_WORKER_CLIP_DURATIONS_SEC,
  ORCHARD_WORKER_MANIFEST_WALK_SPEED_MPS,
  ORCHARD_WORKER_ROUTES,
  sampleOrchardWorkerState,
} from './orchardActivityMath';
import { ORCHARD_HERO_ASSETS_INSTALLED } from './orchardActivityRuntime';
import { OUTER_WILDFLOWER_SPOTS } from './abbeyFloraColliders';
import {
  ABBEYFORD_VILLAGE_INN,
  getAbbeyfordVillagePlazaKerbPolylines,
  sampleAbbeyfordPlazaKerbLiftY,
  villageInnLocalToWorld,
  worldToVillageInnLocal,
} from './abbeyfordVillageMath';
import {
  ABBEY_VALLEY_BENCHES,
  applyAbbeyValleyCameraGuard,
  clampToAbbeyValleyWalkable,
  computeValleyBenchSitPose,
  getOuterCountrysideY,
  isSafeOuterFloraSpot,
  sampleAbbeyValleySurface,
} from './abbeyValleyMath';

function readGlbJson(relPath: string): {
  nodes?: Array<{ name?: string; children?: number[] }>;
  meshes?: Array<{ name?: string }>;
  animations?: Array<{ name?: string }>;
} {
  const buf = fs.readFileSync(path.resolve(process.cwd(), relPath));
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
}

function segmentDistance2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq)) : 0;
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

test('East Apple Orchard has varied tree-base styles, harvest props, and continuous worker harvest cycles', () => {
  assert.equal(ORCHARD_TREE_BASE_SPECS.length, ORCHARD_TREE_COORDS.length);
  const styles = new Set(ORCHARD_TREE_BASE_SPECS.map((s) => s.style));
  assert.ok(styles.has('mulch-ring'), 'Orchard must include mulched earth rings');
  assert.ok(styles.has('wildflower-collar'), 'Orchard must include wildflower/clover collars');
  assert.ok(styles.has('meadow-tuft'), 'Orchard must include lush meadow tuft rings');

  const propKinds = new Set(ORCHARD_HARVEST_PROP_PLACEMENTS.map((p) => p.kind));
  assert.ok(propKinds.has('WickerBasketFull'));
  assert.ok(propKinds.has('WoodenAppleCrate'));
  assert.ok(propKinds.has('OrchardLadder'));
  assert.ok(propKinds.has('OrchardHandcart'));

  // Every ladder leans toward local -Z; verify every ladder points squarely into its adjacent apple tree
  const ladders = ORCHARD_HARVEST_PROP_PLACEMENTS.filter((p) => p.kind === 'OrchardLadder');
  assert.equal(ladders.length, 4);
  for (const ladder of ladders) {
    let nearest = ORCHARD_TREE_COORDS[0];
    let bestD = Infinity;
    for (const tree of ORCHARD_TREE_COORDS) {
      const d = Math.hypot(tree.x - ladder.x, tree.z - ladder.z);
      if (d < bestD) {
        bestD = d;
        nearest = tree;
      }
    }
    const dx = nearest.x - ladder.x;
    const dz = nearest.z - ladder.z;
    const dotTowardTree = (-Math.sin(ladder.yawRad) * dx - Math.cos(ladder.yawRad) * dz) / Math.hypot(dx, dz);
    assert.ok(
      dotTowardTree > 0.98,
      `OrchardLadder at (${ladder.x}, ${ladder.z}) must lean toward nearest apple tree (got dot=${dotTowardTree.toFixed(3)})`
    );
  }

  // Every worker route must exercise walk + picking/filling actions, match clip cycle multiples, and clear trunks/props
  assert.ok(ORCHARD_WORKER_ROUTES.length >= 5);
  for (const route of ORCHARD_WORKER_ROUTES) {
    assert.ok(ORCHARD_WORKER_MANIFEST_WALK_SPEED_MPS[route.variant] > 0.5);
    const seenActions = new Set<string>();
    for (let t = 0; t < 60; t += 0.5) {
      const st = sampleOrchardWorkerState(route, t);
      assert.ok(Number.isFinite(st.x) && Number.isFinite(st.z) && Number.isFinite(st.yawRad));
      seenActions.add(st.action);
    }
    assert.ok(seenActions.has('walk'), `Worker ${route.id} must walk between orchard trees`);
    assert.ok(seenActions.has('reach-pick'), `Worker ${route.id} must reach up to pick apples`);

    for (let i = 0; i < route.stops.length; i++) {
      const a = route.stops[i];
      const b = route.stops[(i + 1) % route.stops.length];
      const clipDur = ORCHARD_WORKER_CLIP_DURATIONS_SEC[a.action];
      const cycles = a.dwellSec / clipDur;
      assert.ok(
        Math.abs(cycles - Math.round(cycles)) < 1e-4,
        `Worker ${route.id} stop #${i} (${a.action}) dwellSec=${a.dwellSec} must be a whole multiple of clip duration ${clipDur}s`
      );
      for (const tree of ORCHARD_TREE_COORDS) {
        const dStop = Math.hypot(tree.x - a.x, tree.z - a.z);
        const dSeg = segmentDistance2D(tree.x, tree.z, a.x, a.z, b.x, b.z);
        assert.ok(dStop >= 1.2, `Worker ${route.id} stop #${i} too close to tree trunk (${dStop.toFixed(2)}m)`);
        assert.ok(dSeg >= 0.9, `Worker ${route.id} walk leg #${i} clips tree trunk (${dSeg.toFixed(2)}m)`);
      }
      for (const prop of ORCHARD_HARVEST_PROP_PLACEMENTS) {
        if (prop.kind === 'FallenApplesCluster') continue;
        const dStop = Math.hypot(prop.x - a.x, prop.z - a.z);
        const dSeg = segmentDistance2D(prop.x, prop.z, a.x, a.z, b.x, b.z);
        assert.ok(
          dStop >= 0.85,
          `Worker ${route.id} stop #${i} overlaps ${prop.kind} (${dStop.toFixed(2)}m)`
        );
        assert.ok(
          dSeg >= 0.72,
          `Worker ${route.id} walk leg #${i} clips ${prop.kind} (${dSeg.toFixed(2)}m)`
        );
      }
    }
  }
});

test('Abbeyford-Orchard hero GLB assets are enabled and satisfy node & actor-prefixed clip contracts', () => {
  assert.equal(ORCHARD_HERO_ASSETS_INSTALLED.harvestPropsGlb, true);
  assert.equal(ORCHARD_HERO_ASSETS_INSTALLED.workersGlb, true);

  // 1. Revised CotswoldVillageCluster.glb includes new barn firewood child mesh
  const cluster = readGlbJson('public/assets/models/courtyard/CotswoldVillageCluster.glb');
  const clusterMeshes = new Set((cluster.meshes ?? []).map((m) => m.name));
  assert.ok(
    clusterMeshes.has('VillageStoneBarn · Firewood'),
    'Revised CotswoldVillageCluster.glb must include VillageStoneBarn · Firewood mesh'
  );

  // 2. Revised StrawberryPatch.glb ships all 4 soil-free variants with zero legacy bed/mulch meshes
  const straw = readGlbJson('public/assets/models/courtyard/StrawberryPatch.glb');
  const strawNodes = new Set((straw.nodes ?? []).map((n) => n.name));
  for (const req of ['StrawberryClumpFullA', 'StrawberryClumpFullB', 'StrawberryClumpYoung', 'StrawberryRunnerEdge']) {
    assert.ok(strawNodes.has(req), `StrawberryPatch.glb missing required root ${req}`);
  }
  for (const m of straw.meshes ?? []) {
    const nm = (m.name ?? '').toLowerCase();
    assert.ok(!nm.includes('bed') && !nm.includes('mulch'), `StrawberryPatch.glb should be soil-free (found ${m.name})`);
  }

  // 3. OrchardHarvestProps.glb ships all 6 independent prop roots
  const props = readGlbJson('public/assets/models/courtyard/OrchardHarvestProps.glb');
  const propNodes = new Set((props.nodes ?? []).map((n) => n.name));
  for (const req of [
    'WickerBasketFull',
    'WickerBasketHalf',
    'WoodenAppleCrate',
    'OrchardLadder',
    'FallenApplesCluster',
    'OrchardHandcart',
  ]) {
    assert.ok(propNodes.has(req), `OrchardHarvestProps.glb missing required root ${req}`);
  }

  // 4. OrchardWorkers.glb ships both skinned actors and all 8 actor-prefixed clips
  const workers = readGlbJson('public/assets/models/courtyard/OrchardWorkers.glb');
  const workerNodes = new Set((workers.nodes ?? []).map((n) => n.name));
  const workerClips = new Set((workers.animations ?? []).map((a) => a.name));
  for (const actor of ['OrchardPickerWoman', 'OrchardPickerMan']) {
    assert.ok(workerNodes.has(actor), `OrchardWorkers.glb missing actor ${actor}`);
    for (const suffix of ['WalkCarryBasket', 'ReachPickApple', 'BendFillBasket', 'IdleInspectHarvest']) {
      const clipName = `${actor}_${suffix}`;
      assert.ok(workerClips.has(clipName), `OrchardWorkers.glb missing animation clip ${clipName}`);
    }
  }
});

test('Outer upright wildflowers solidly deflect Odysseus while keeping all valley & village bench sit marks clear', () => {
  const uprightVillageWild = OUTER_WILDFLOWER_SPOTS.find(
    (w) => w.collideRadiusM > 0 && w.z > 130 && isSafeOuterFloraSpot(w.x, w.z, w.guardMargin)
  );
  assert.ok(uprightVillageWild, 'Expected at least one active upright Abbeyford village wildflower clump');
  const deflected = clampToAbbeyValleyWalkable(uprightVillageWild.x, uprightVillageWild.z, {
    villageInnReady: true,
    villageClusterMounted: true,
    villagePropsMounted: true,
  });
  const dist = Math.hypot(deflected.x - uprightVillageWild.x, deflected.z - uprightVillageWild.z);
  assert.ok(
    dist >= uprightVillageWild.collideRadiusM - 1e-2,
    `Odysseus must deflect cleanly outside wildflower clump (dist=${dist.toFixed(3)}, radius=${uprightVillageWild.collideRadiusM})`
  );

  for (const bench of ABBEY_VALLEY_BENCHES) {
    const pose = computeValleyBenchSitPose(bench, bench.x, bench.z);
    for (const w of OUTER_WILDFLOWER_SPOTS) {
      if (w.collideRadiusM <= 0 || !isSafeOuterFloraSpot(w.x, w.z, w.guardMargin)) continue;
      const d = Math.hypot(pose.sitX - w.x, pose.sitZ - w.z);
      assert.ok(
        d >= w.collideRadiusM,
        `Bench ${bench.id} sit pose must stay clear of wildflower at (${w.x.toFixed(2)}, ${w.z.toFixed(2)})`
      );
    }
  }
});

test('Limestone kerbstone crown lifts boots cleanly above stone top so feet never clip or melt into kerbs', () => {
  const polylines = getAbbeyfordVillagePlazaKerbPolylines();
  assert.ok(polylines.length > 0, 'Expected Abbeyford Village plaza kerb polylines');
  const midPt = polylines[0][Math.floor(polylines[0].length / 2)];
  const lift = sampleAbbeyfordPlazaKerbLiftY(midPt[0], midPt[1]);
  assert.ok(lift >= 0.04, `Expected full kerb crown lift >= 0.04 m on plaza kerbstone, got ${lift.toFixed(4)}`);

  const surf = sampleAbbeyValleySurface(midPt[0], midPt[1]);
  const rawY = getOuterCountrysideY(midPt[0], midPt[1]);
  assert.ok(
    surf.y >= rawY + 0.04,
    `Surface elevation on village kerbstone must stay above top of limestone block (surfY=${surf.y.toFixed(4)}, rawY=${rawY.toFixed(4)})`
  );
});

test('Universal camera guard never views Odysseus through The Sun & Owl open oak entrance door or outer walls', () => {
  const sit = ABBEYFORD_VILLAGE_INN.readingArmchairSit;
  const pivot = villageInnLocalToWorld(sit.actorLocalX, sit.actorLocalZ);
  // Attempt to place camera directly behind the open inward oak entrance door leaf (`lx = -2.6, lz = 2.9`)
  const behindOpenDoor = villageInnLocalToWorld(-2.6, 2.9);
  const guarded = applyAbbeyValleyCameraGuard(
    behindOpenDoor.x,
    ABBEYFORD_VILLAGE_INN.baseY + 1.85,
    behindOpenDoor.z,
    pivot.x,
    pivot.z,
    {
      villageInnReady: true,
      villageInnDoorOpen01: 1.0,
    }
  );
  const guardedLocal = worldToVillageInnLocal(guarded.x, guarded.z);
  assert.ok(
    guardedLocal.lx > ABBEYFORD_VILLAGE_INN.door.openLeafColliderLocal.maxX,
    `Camera viewing ReadingArmchair must pull in front of open oak entrance door (got local lx=${guardedLocal.lx.toFixed(3)}, door maxX=${ABBEYFORD_VILLAGE_INN.door.openLeafColliderLocal.maxX})`
  );

  // Exterior camera guard must keep orbit outside the full ±6.94m stone shell of The Sun & Owl
  const outsidePivot = villageInnLocalToWorld(0, 8.2);
  const insideWallCam = villageInnLocalToWorld(6.1, 1.5);
  const extGuarded = applyAbbeyValleyCameraGuard(
    insideWallCam.x,
    ABBEYFORD_VILLAGE_INN.baseY + 2.2,
    insideWallCam.z,
    outsidePivot.x,
    outsidePivot.z,
    { villageInnReady: true }
  );
  const extLocal = worldToVillageInnLocal(extGuarded.x, extGuarded.z);
  const outsideShell =
    Math.abs(extLocal.lx) >= ABBEYFORD_VILLAGE_INN.exteriorHalfX + 0.35 ||
    Math.abs(extLocal.lz) >= ABBEYFORD_VILLAGE_INN.exteriorHalfZ + 0.35;
  assert.ok(
    outsideShell,
    `Exterior camera must stay outside full Sun & Owl stone shell (got local [${extLocal.lx.toFixed(2)}, ${extLocal.lz.toFixed(2)}])`
  );
});
