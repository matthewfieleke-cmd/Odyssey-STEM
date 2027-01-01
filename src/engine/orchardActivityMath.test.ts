import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ORCHARD_HARVEST_PROP_PLACEMENTS,
  ORCHARD_TREE_BASE_SPECS,
  ORCHARD_TREE_COORDS,
  ORCHARD_WORKER_ROUTES,
  sampleOrchardWorkerState,
} from './orchardActivityMath';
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

  // Every worker route must exercise walk + picking/filling actions across its cycle
  assert.ok(ORCHARD_WORKER_ROUTES.length >= 5);
  for (const route of ORCHARD_WORKER_ROUTES) {
    const seenActions = new Set<string>();
    for (let t = 0; t < 45; t += 0.5) {
      const st = sampleOrchardWorkerState(route, t);
      assert.ok(Number.isFinite(st.x) && Number.isFinite(st.z) && Number.isFinite(st.yawRad));
      seenActions.add(st.action);
    }
    assert.ok(seenActions.has('walk'), `Worker ${route.id} must walk between orchard trees`);
    assert.ok(seenActions.has('reach-pick'), `Worker ${route.id} must reach up to pick apples`);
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
