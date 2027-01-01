import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import {
  ABBEYFORD_DRY_STONE_WALLS,
  ABBEYFORD_VILLAGE_CLUSTER,
  ABBEYFORD_VILLAGE_INN,
  ABBEYFORD_VILLAGE_PROPS,
  VALLEY_EAGLE_CIRCUIT_LENGTH_M,
  VALLEY_EAGLE_PERCHES,
  VALLEY_EAGLE_SPEC,
  clampInsideVillageInnIfApplicable,
  computeSafeVillageInnDoorStandPos,
  computeVillageInnArmchairSitPose,
  createValleyEagleState,
  deflectOutdoorFromAbbeyfordVillage,
  evaluateVillageInnDoorProximity,
  isInsideAbbeyfordVillageOccupiedFootprint,
  isInsideVillageInnDoorSweepArc,
  isInsideVillageInnRug,
  isNearVillageInnReadingArmchair,
  isOnAbbeyfordVillageGravelPlaza,
  localToWorldY,
  sampleValleyEagleCircuitPoint,
  stepValleyEagleState,
  villageInnLocalToWorld,
  worldToLocalY,
  worldToVillageInnLocal,
  type ValleyEagleClipName,
} from './abbeyfordVillageMath';
import {
  ABBEY_VALLEY_BENCHES,
  ABBEY_VALLEY_MAX_Z,
  applyAbbeyValleyCameraGuard,
  clampToAbbeyValleyWalkable,
  classifyAbbeyValleyRegion,
  computeValleyBenchSitPose,
  findNearestValleyBench,
  getOuterCountrysideY,
  getOuterMeadowBrookZ,
  getSouthLaneCenterX,
  sampleAbbeyValleySurface,
  sampleCotswoldBrookWaterY,
} from './abbeyValleyMath';
import {
  isPointOnAbbeyValleyMeadowLawn,
  scatterAbbeyValleyMeadowLawnPatches,
} from './courtyardLawnContactMath';
import { createGreatHallCourtyardStageAssembly } from './greatHallCourtyardGeometry';
import {
  createGreatHallNavigationState,
  engageGreatHallCameraFocus,
  stepGreatHallState,
} from './greatHallMath';
import { updateCameraFocusTargetKinematics } from './cameraPovMath';
import { bindChairRelaxClips } from './odysseusExplorerV4';

function assertAllMeshTrianglesUpward(mesh: THREE.Mesh, label: string): void {
  const geo = mesh.geometry;
  const pos = geo.getAttribute('position');
  assert.ok(pos && pos.count >= 3, `${label} must have >= 3 vertices`);
  const idx = geo.getIndex();
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  assert.ok(triCount >= 2, `${label} must have >= 2 triangles`);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < triCount; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    n.crossVectors(ab, ac);
    assert.ok(
      n.y > 0,
      `${label} triangle #${i} must wind upward (+Y) so front-face culling never renders it invisible (got ny=${n.y.toFixed(6)})`
    );
  }
}

test('Phase 3 Abbeyford Village & ValleyEagle GLB assets and manifests exist with verified SHA-256 checksums', () => {
  const repoRoot = process.cwd();
  const expectedAssets: readonly { relPath: string; sha256Prefix: string }[] = [
    { relPath: 'public/assets/models/courtyard/AbbeyfordVillageInn.glb', sha256Prefix: '987078e9' },
    { relPath: 'public/assets/models/courtyard/CotswoldVillageCluster.glb', sha256Prefix: 'cc25b497' },
    { relPath: 'public/assets/models/courtyard/AbbeyfordVillageProps.glb', sha256Prefix: '9a64f7f6' },
    { relPath: 'public/assets/models/wildlife/ValleyEagle.glb', sha256Prefix: 'ce1a5bc9' },
  ];

  for (const item of expectedAssets) {
    const fullPath = path.join(repoRoot, item.relPath);
    assert.ok(fs.existsSync(fullPath), `Missing Phase 3 GLB: ${item.relPath}`);
    const bytes = fs.readFileSync(fullPath);
    const digest = crypto.createHash('sha256').update(bytes).digest('hex');
    assert.ok(
      digest.startsWith(item.sha256Prefix),
      `${item.relPath} SHA-256 mismatch: expected prefix ${item.sha256Prefix}, got ${digest.slice(0, 12)}`
    );

    const metaPath = fullPath.replace(/\.glb$/i, '.meta.json');
    assert.ok(fs.existsSync(metaPath), `Missing Phase 3 manifest: ${metaPath}`);
    const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as Record<string, unknown>;
    assert.ok(parsed && typeof parsed === 'object');
  }

  // Spot-check key manifest contracts
  const innMeta = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'public/assets/models/courtyard/AbbeyfordVillageInn.meta.json'), 'utf8')
  ) as { door?: { node?: string; openAngleRad?: number }; hearthFireAnchor?: number[] };
  assert.equal(innMeta.door?.node, ABBEYFORD_VILLAGE_INN.door.nodeName);
  assert.ok(Math.abs((innMeta.door?.openAngleRad ?? 0) - ABBEYFORD_VILLAGE_INN.door.openAngleRad) < 1e-4);
  assert.deepEqual(innMeta.hearthFireAnchor, [...ABBEYFORD_VILLAGE_INN.hearthFireAnchorLocal]);

  const eagleMeta = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'public/assets/models/wildlife/ValleyEagle.meta.json'), 'utf8')
  ) as { clips?: Array<{ name?: string }>; suggestedCircuit?: { knots?: number[][] } };
  const clipNames = new Set((eagleMeta.clips ?? []).map((a) => a.name));
  for (const required of ['SoarGlide', 'WingBeat', 'BankLeft', 'BankRight', 'DiveSwoop', 'PerchIdle']) {
    assert.ok(clipNames.has(required), `ValleyEagle.meta.json missing clip ${required}`);
  }
  assert.equal(eagleMeta.suggestedCircuit?.knots?.length, 18);
});

test('South Ridge terrain pad grading aligns every village building & prop and depresses The Sun & Owl floor strictly below flagstones', () => {
  const padChecks: readonly { label: string; x: number; z: number; expectedY: number; tol: number }[] = [
    { label: 'Lychgate', x: ABBEYFORD_VILLAGE_CLUSTER.lychgate.x, z: ABBEYFORD_VILLAGE_CLUSTER.lychgate.z, expectedY: 3.17, tol: 0.08 },
    { label: 'Market Cross', x: ABBEYFORD_VILLAGE_PROPS.marketCross.x, z: ABBEYFORD_VILLAGE_PROPS.marketCross.z, expectedY: 4.16, tol: 0.08 },
    { label: 'Weavers House', x: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.x, z: ABBEYFORD_VILLAGE_CLUSTER.cottageEast.z, expectedY: 4.0, tol: 0.08 },
    { label: 'South Cottage', x: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.x, z: ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.z, expectedY: 4.18, tol: 0.08 },
    { label: 'Stone Barn', x: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.x, z: ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.z, expectedY: 4.19, tol: 0.08 },
    { label: 'Timber Cart', x: ABBEYFORD_VILLAGE_PROPS.timberCart.x, z: ABBEYFORD_VILLAGE_PROPS.timberCart.z, expectedY: 4.195, tol: 0.06 },
    { label: 'Village Bench', x: ABBEYFORD_VILLAGE_PROPS.benches[0].x, z: ABBEYFORD_VILLAGE_PROPS.benches[0].z, expectedY: 4.14, tol: 0.08 },
    { label: 'Flower Trough', x: ABBEYFORD_VILLAGE_PROPS.flowerTrough.x, z: ABBEYFORD_VILLAGE_PROPS.flowerTrough.z, expectedY: 4.12, tol: 0.08 },
  ];

  for (const pad of padChecks) {
    const gy = getOuterCountrysideY(pad.x, pad.z);
    assert.ok(
      Math.abs(gy - pad.expectedY) <= pad.tol,
      `${pad.label} terrain Y (${gy.toFixed(3)}) should match manifest Y (${pad.expectedY.toFixed(3)}) within ${pad.tol}m`
    );
  }

  // Inn front gravel landing just outside porch skirt (`lz = 6.45`) sits flush at 4.05 m,
  // while terrain directly beneath `InnFlagstones` (`lz = 5.2`) is depressed strictly below 4.05 m to eliminate door Z-fighting!
  const porchApproachWorld = villageInnLocalToWorld(0, 6.45);
  const porchApproachY = getOuterCountrysideY(porchApproachWorld.x, porchApproachWorld.z);
  assert.ok(
    Math.abs(porchApproachY - ABBEYFORD_VILLAGE_INN.baseY) <= 0.04,
    `The Sun & Owl outer porch approach terrain Y (${porchApproachY.toFixed(3)}) must be flush with baseY (${ABBEYFORD_VILLAGE_INN.baseY})`
  );
  const underPorchWorld = villageInnLocalToWorld(0, 5.2);
  const underPorchY = getOuterCountrysideY(underPorchWorld.x, underPorchWorld.z);
  assert.ok(
    underPorchY <= ABBEYFORD_VILLAGE_INN.baseY - 0.12,
    `Terrain directly beneath The Sun & Owl porch flagstones (${underPorchY.toFixed(3)}) must sit cleanly below ${ABBEYFORD_VILLAGE_INN.baseY} to avoid Z-fighting`
  );

  // Every interior floor sample inside [-6..6] x [-3.5..3.5] sits strictly below 3.92 m (zero soil bleed!)
  for (let lx = -5.8; lx <= 5.8; lx += 1.45) {
    for (let lz = -3.4; lz <= 3.4; lz += 1.1) {
      const wp = villageInnLocalToWorld(lx, lz);
      const gy = getOuterCountrysideY(wp.x, wp.z);
      assert.ok(
        gy <= ABBEYFORD_VILLAGE_INN.baseY - 0.13,
        `Inn interior terrain at local (${lx.toFixed(1)}, ${lz.toFixed(1)}) must stay <= 3.92 m to prevent soil bleed (got ${gy.toFixed(3)})`
      );
    }
  }
});

test('South Gravel Lane walks smoothly through the 4.84 m Lychgate arch onto Abbeyford Village Green and deflects cleanly around all props & buildings', () => {
  const fullOpts = {
    villageInnReady: true,
    villageInnDoorOpen01: 0,
    villageInnDoorMoving: false,
    villageClusterMounted: true,
    villagePropsMounted: true,
    valleyPropsMounted: true,
  };

  let sawLychgate = false;
  let sawVillageGreen = false;
  let prevY: number | null = null;
  let maxStepDy = 0;

  for (let z = 110.0; z <= ABBEY_VALLEY_MAX_Z; z += 0.25) {
    const laneX = getSouthLaneCenterX(z);
    const res = clampToAbbeyValleyWalkable(laneX, z, fullOpts);
    assert.equal(res.returnedToCourtyard, false);
    assert.ok(
      Math.hypot(res.x - laneX, res.z - z) <= 0.55,
      `Lane at z=${z.toFixed(2)} must walk cleanly through Lychgate onto Village Green (got ${res.x.toFixed(2)}, ${res.z.toFixed(2)})`
    );
    const reg = classifyAbbeyValleyRegion(res.x, res.z);
    if (reg === 'village-lychgate') sawLychgate = true;
    if (reg === 'abbeyford-green') sawVillageGreen = true;
    if (prevY !== null) {
      maxStepDy = Math.max(maxStepDy, Math.abs(res.y - prevY));
    }
    prevY = res.y;
  }

  assert.equal(sawLychgate, true, 'Walking South Lane must traverse the Abbeyford Lychgate');
  assert.equal(sawVillageGreen, true, 'Walking through the Lychgate must enter Abbeyford Village Green');
  assert.ok(maxStepDy < 0.08, `Village approach slope must stay smooth (max dy=${maxStepDy.toFixed(4)}m per 0.25m)`);

  // Lychgate outer piers deflect while center lane passes freely
  for (const pierX of [-2.9, 2.9]) {
    const wp = localToWorldY(
      pierX,
      0,
      ABBEYFORD_VILLAGE_CLUSTER.lychgate.x,
      ABBEYFORD_VILLAGE_CLUSTER.lychgate.z,
      ABBEYFORD_VILLAGE_CLUSTER.lychgate.rotY
    );
    const out = deflectOutdoorFromAbbeyfordVillage(wp.x, wp.z, {
      innReady: true,
      innDoorOpen01: 0,
      innDoorMoving: false,
      clusterLoaded: true,
      propsLoaded: true,
    });
    const back = worldToLocalY(
      out.x,
      out.z,
      ABBEYFORD_VILLAGE_CLUSTER.lychgate.x,
      ABBEYFORD_VILLAGE_CLUSTER.lychgate.z,
      ABBEYFORD_VILLAGE_CLUSTER.lychgate.rotY
    );
    assert.ok(
      Math.abs(back.lx) <= 2.0 || Math.abs(back.lx) >= 3.8 || Math.abs(back.lz) >= 1.6,
      `Lychgate pier at lx=${pierX} must deflect walker cleanly (got lx=${back.lx.toFixed(2)}, lz=${back.lz.toFixed(2)})`
    );
  }

  // Market Cross, Fingerpost, Lantern Post, Flower Trough, Timber Cart, Cottages & Walls all deflect
  const mcOut = clampToAbbeyValleyWalkable(
    ABBEYFORD_VILLAGE_PROPS.marketCross.x + 0.2,
    ABBEYFORD_VILLAGE_PROPS.marketCross.z,
    fullOpts
  );
  assert.ok(
    Math.hypot(mcOut.x - ABBEYFORD_VILLAGE_PROPS.marketCross.x, mcOut.z - ABBEYFORD_VILLAGE_PROPS.marketCross.z) >=
      ABBEYFORD_VILLAGE_PROPS.marketCross.collisionRadiusM - 0.05,
    'Market Cross base must deflect walker outside collision radius'
  );

  const cartOut = clampToAbbeyValleyWalkable(
    ABBEYFORD_VILLAGE_PROPS.timberCart.x,
    ABBEYFORD_VILLAGE_PROPS.timberCart.z,
    fullOpts
  );
  const cartLocal = worldToLocalY(
    cartOut.x,
    cartOut.z,
    ABBEYFORD_VILLAGE_PROPS.timberCart.x,
    ABBEYFORD_VILLAGE_PROPS.timberCart.z,
    ABBEYFORD_VILLAGE_PROPS.timberCart.rotY
  );
  assert.ok(
    cartLocal.lx <= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.minX - 0.45 ||
      cartLocal.lx >= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.maxX + 0.45 ||
      cartLocal.lz <= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.minZ - 0.45 ||
      cartLocal.lz >= ABBEYFORD_VILLAGE_PROPS.timberCart.localAABB.maxZ + 0.45,
    'Timber Cart collider must keep Odysseus cleanly clear of wheels and shafts'
  );

  // Dry-stone wall segment deflects
  const wall0 = ABBEYFORD_DRY_STONE_WALLS[0];
  const wallOut = deflectOutdoorFromAbbeyfordVillage(wall0.x, wall0.z, {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
  });
  assert.ok(Math.hypot(wallOut.x - wall0.x, wallOut.z - wall0.z) >= 0.75, 'Dry-stone garden wall must deflect walker');
});

test('The Sun & Owl Inn inward +95 deg door, swept-arc reservation, zero-dead-zone threshold, rug footsteps, furniture obstacles, and ceiling camera guard all hold', () => {
  // 1. Closed door blocks entry and deflects cleanly outside
  const insideCenter = villageInnLocalToWorld(0, 0);
  const closedRes = clampToAbbeyValleyWalkable(insideCenter.x, insideCenter.z, {
    villageInnReady: false,
    villageInnDoorOpen01: 0,
    villageInnDoorMoving: false,
  });
  assert.equal(closedRes.insideInn, false);
  assert.equal(evaluateVillageInnDoorProximity(insideCenter.x, insideCenter.z, false).near, false);

  // 2. Proximity on front porch triggers near=true, side='outside'
  const porchWait = villageInnLocalToWorld(0, 5.19);
  const proxOut = evaluateVillageInnDoorProximity(porchWait.x, porchWait.z, true);
  assert.equal(proxOut.near, true);
  assert.equal(proxOut.side, 'outside');

  // 3. Inward sweep arc reservation & safe stand-pos
  const inSweep = villageInnLocalToWorld(0, 2.8);
  assert.equal(isInsideVillageInnDoorSweepArc(inSweep.x, inSweep.z), true);
  const safeFromInside = computeSafeVillageInnDoorStandPos(inSweep.x, inSweep.z);
  assert.equal(safeFromInside.needsStepBack, true);
  assert.equal(isInsideVillageInnDoorSweepArc(safeFromInside.x, safeFromInside.z), false);

  const alreadySafe = computeSafeVillageInnDoorStandPos(porchWait.x, porchWait.z);
  assert.equal(alreadySafe.needsStepBack, false);

  // While door is moving, swept rectangle deflects Odysseus cleanly out of the inward leaf path!
  const movingRes = clampInsideVillageInnIfApplicable(inSweep.x, inSweep.z, {
    innReady: true,
    innDoorOpen01: 0.5,
    innDoorMoving: true,
    clusterLoaded: true,
    propsLoaded: true,
  });
  assert.ok(movingRes !== null);
  assert.equal(isInsideVillageInnDoorSweepArc(movingRes.x, movingRes.z), false);

  // 4. Open door allows seamless two-way walk straight across threshold with ZERO dead-zone!
  const openOpts = {
    villageInnReady: true,
    villageInnDoorOpen01: 1,
    villageInnDoorMoving: false,
    villageClusterMounted: true,
    villagePropsMounted: true,
  };
  for (let lz = 5.4; lz >= 0.0; lz -= 0.25) {
    const wp = villageInnLocalToWorld(0.08, lz);
    const res = clampToAbbeyValleyWalkable(wp.x, wp.z, openOpts);
    const back = worldToVillageInnLocal(res.x, res.z);
    assert.ok(
      Math.abs(back.lz - lz) <= 0.12,
      `Open Inn doorway must have zero dead-zone on entry/exit at lz=${lz.toFixed(2)} (clamped to ${back.lz.toFixed(2)})`
    );
  }

  // 5. Braided wool hearth rug detection & region classification
  const rugCenter = villageInnLocalToWorld(
    ABBEYFORD_VILLAGE_INN.rug.centerLocalX,
    ABBEYFORD_VILLAGE_INN.rug.centerLocalZ
  );
  assert.equal(isInsideVillageInnRug(rugCenter.x, rugCenter.z), true);
  const rugSample = sampleAbbeyValleySurface(rugCenter.x, rugCenter.z, openOpts);
  assert.equal(rugSample.surface, 'inn-rug');
  assert.equal(rugSample.insideInn, true);
  assert.equal(classifyAbbeyValleyRegion(rugCenter.x, rugCenter.z, openOpts), 'village-inn-interior');

  // Corner off-rug returns 'inn-floor'
  const offRug = villageInnLocalToWorld(-3.4, 2.2);
  assert.equal(isInsideVillageInnRug(offRug.x, offRug.z), false);
  const floorSample = sampleAbbeyValleySurface(offRug.x, offRug.z, openOpts);
  assert.equal(floorSample.surface, 'inn-floor');

  // 6. SunStaff 0.78 m wall margin & all 6 interior furniture obstacles keep Odysseus clear
  const hardWallAttempt = villageInnLocalToWorld(10.0, -8.0);
  const clampedWall = clampInsideVillageInnIfApplicable(hardWallAttempt.x, hardWallAttempt.z, {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
  });
  const nearWall = villageInnLocalToWorld(6.35, 0.0);
  const wallRes = clampInsideVillageInnIfApplicable(nearWall.x, nearWall.z, {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
  });
  assert.equal(clampedWall, null);
  assert.ok(wallRes !== null);
  const wallLocal = worldToVillageInnLocal(wallRes.x, wallRes.z);
  assert.ok(
    wallLocal.lx <= ABBEYFORD_VILLAGE_INN.interiorBounds.maxX - ABBEYFORD_VILLAGE_INN.interiorWallMarginM + 0.02,
    `Inn wall must preserve >= ${ABBEYFORD_VILLAGE_INN.interiorWallMarginM}m SunStaff margin (got ${(ABBEYFORD_VILLAGE_INN.interiorBounds.maxX - wallLocal.lx).toFixed(2)}m)`
  );

  for (let i = 0; i < ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal.length; i++) {
    const ob = ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[i];
    const wp = villageInnLocalToWorld((ob.minX + ob.maxX) * 0.5, (ob.minZ + ob.maxZ) * 0.5);
    const res = clampInsideVillageInnIfApplicable(wp.x, wp.z, {
      innReady: true,
      innDoorOpen01: 1,
      innDoorMoving: false,
      clusterLoaded: true,
      propsLoaded: true,
    });
    assert.ok(res !== null);
    const out = worldToVillageInnLocal(res.x, res.z);
    const stillInsideOb =
      out.lx > ob.minX - 0.52 && out.lx < ob.maxX + 0.52 && out.lz > ob.minZ - 0.52 && out.lz < ob.maxZ + 0.52;
    assert.equal(stillInsideOb, false, `Inn furniture obstacle #${i} must deflect Odysseus outside its padded AABB`);
  }

  // 7. Interior camera guard keeps camera inside stone walls & strictly below 3.19 m timber ceiling beams!
  const guardedCam = applyAbbeyValleyCameraGuard(
    rugCenter.x + 9.0,
    ABBEYFORD_VILLAGE_INN.baseY + 5.5,
    rugCenter.z - 8.0,
    rugCenter.x,
    rugCenter.z,
    openOpts
  );
  assert.ok(
    guardedCam.y <= ABBEYFORD_VILLAGE_INN.baseY + 3.06,
    `Inn camera Y (${guardedCam.y.toFixed(2)}) must stay below 3.19 m ceiling beams`
  );
  const camLocal = worldToVillageInnLocal(guardedCam.x, guardedCam.z);
  assert.ok(
    camLocal.lx >= ABBEYFORD_VILLAGE_INN.interiorBounds.minX + 0.24 &&
      camLocal.lx <= ABBEYFORD_VILLAGE_INN.interiorBounds.maxX - 0.24 &&
      camLocal.lz >= ABBEYFORD_VILLAGE_INN.interiorBounds.minZ + 0.24 &&
      camLocal.lz <= ABBEYFORD_VILLAGE_INN.interiorBounds.maxZ - 0.24,
    'Inn camera guard must keep camera cleanly inside the stone walls'
  );
});

test('Backed Village Benches sit cleanly on Abbeyford Green, enforce front-only sitting, and allow clean stand-up escape', () => {
  const villageBenches = ABBEY_VALLEY_BENCHES.filter((b) => b.id.startsWith('village-green-'));
  assert.equal(villageBenches.length, 2, 'Expected both Abbeyford Village Green benches');

  for (const bench of villageBenches) {
    assert.equal(bench.frontOnly, true, `${bench.id} is a backed bench and must enforce frontOnly sitting`);

    const fx = -Math.sin(bench.facingYawRad);
    const fz = -Math.cos(bench.facingYawRad);
    const approachX = bench.x + fx * 1.1;
    const approachZ = bench.z + fz * 1.1;

    const sitPose = computeValleyBenchSitPose(bench, approachX, approachZ);
    assert.ok(Math.abs(sitPose.facingYawRad - bench.facingYawRad) < 1e-6);

    const found = findNearestValleyBench(approachX, approachZ, 2.5);
    assert.equal(found?.bench.id, bench.id);

    // Standing behind a backed bench must NOT allow sitting through the backrest!
    const behind = findNearestValleyBench(bench.x - fx * 0.9, bench.z - fz * 0.9, 2.5);
    assert.equal(behind, null, `${bench.id} must not allow sitting from behind the oak backrest`);

    // Standing up with ignoreBenchId does not snag on the bench collider
    const escaped = clampToAbbeyValleyWalkable(sitPose.sitX, sitPose.sitZ, {
      villagePropsMounted: true,
      ignoreBenchId: bench.id,
    });
    assert.ok(Math.hypot(escaped.x - sitPose.sitX, escaped.z - sitPose.sitZ) <= 0.15);
  }
});

test('Abbeyford Village Green 3D gravel plaza winds upward (+Y), horizon hills clear village, and 3D meadow grass avoids plaza & buildings', () => {
  const stubMat = new THREE.MeshBasicMaterial();
  const courtyard = createGreatHallCourtyardStageAssembly(
    {
      pierStoneMat: stubMat,
      trimStoneMat: stubMat,
      flagstoneMat: stubMat,
      englishOakMat: stubMat,
      englishOakTrimMat: stubMat,
      forgedIronMat: stubMat,
      antiqueBrassMat: stubMat,
    },
    { lowPoly: false, isMobile: false, maxAnisotropy: 4 }
  );

  // Verify Village Plaza & extended South Gravel Lane meshes wind strictly upward (+Y)
  const plazaMesh = courtyard.rootGroup.getObjectByName('AbbeyfordVillagePlaza') as THREE.Mesh | undefined;
  assert.ok(plazaMesh && plazaMesh.isMesh, 'AbbeyfordVillagePlaza mesh must be built in courtyard assembly');
  assertAllMeshTrianglesUpward(plazaMesh, 'AbbeyfordVillagePlaza');

  const laneMesh = courtyard.rootGroup.getObjectByName('SouthGravelLane') as THREE.Mesh | undefined;
  assert.ok(laneMesh && laneMesh.isMesh, 'SouthGravelLane mesh must be present');
  assertAllMeshTrianglesUpward(laneMesh, 'SouthGravelLane');
  courtyard.dispose();
  stubMat.dispose();

  // Verify Village Green gravel plaza & occupied footprints strictly exclude 3D meadow grass while Village Green lawns grow lushly
  assert.equal(isOnAbbeyfordVillageGravelPlaza(11.98, 149.5), true);
  assert.equal(isPointOnAbbeyValleyMeadowLawn(11.98, 149.5), false, 'Market Cross gravel plaza must not sprout grass');

  const innCenter = villageInnLocalToWorld(0, 0);
  assert.equal(isInsideAbbeyfordVillageOccupiedFootprint(innCenter.x, innCenter.z), true);
  assert.equal(isPointOnAbbeyValleyMeadowLawn(innCenter.x, innCenter.z), false, 'The Sun & Owl interior must not sprout grass');

  assert.equal(
    isPointOnAbbeyValleyMeadowLawn(ABBEYFORD_VILLAGE_CLUSTER.cottageEast.x, ABBEYFORD_VILLAGE_CLUSTER.cottageEast.z),
    false,
    'Weavers House must not sprout grass'
  );

  // Open Village Green lawns grow lush 3D grass!
  const patches = scatterAbbeyValleyMeadowLawnPatches(0.95, 0.14, 1337);
  const villageGrassCount = patches.filter((p) => p.z >= 126 && p.z <= 172).length;
  assert.ok(
    villageGrassCount >= 250,
    `Abbeyford Village Green lawns must receive rich 3D meadow grass coverage (got ${villageGrassCount} blades)`
  );
  for (const p of patches) {
    if (p.z >= 128) {
      assert.equal(isOnAbbeyfordVillageGravelPlaza(p.x, p.z, 0.1), false);
      assert.equal(isInsideAbbeyfordVillageOccupiedFootprint(p.x, p.z, 0.1), false);
    }
  }
});

test('Soaring Golden Eagle 509 m circuit spans Abbey -> Valley -> Village, drives natural flight clips, and uses unrestricted sky POV camera bounds', () => {
  assert.ok(
    VALLEY_EAGLE_CIRCUIT_LENGTH_M >= 480 && VALLEY_EAGLE_CIRCUIT_LENGTH_M <= 545,
    `Eagle circuit length should be ~509 m (got ${VALLEY_EAGLE_CIRCUIT_LENGTH_M.toFixed(1)} m)`
  );
  assert.equal(VALLEY_EAGLE_SPEC.wingspanM, 2.05);

  // Seamless closed loop check
  const pStart = sampleValleyEagleCircuitPoint(0);
  const pEnd = sampleValleyEagleCircuitPoint(0.9999);
  assert.ok(
    Math.hypot(pEnd.x - pStart.x, pEnd.y - pStart.y, pEnd.z - pStart.z) < 0.25,
    'Eagle flight loop must close seamlessly'
  );

  // Step through one complete 56-second lap and verify landmark overflights & clip variety
  const eagle = createValleyEagleState(0.0);
  const seenClips = new Set<ValleyEagleClipName>();
  let sawAbbeyNorth = false;
  let sawBrookCottage = false;
  let sawStoneBridge = false;
  let sawAbbeyfordVillage = false;

  for (let step = 0; step < 620; step++) {
    stepValleyEagleState(eagle, 0.1);
    seenClips.add(eagle.clip);
    assert.ok(Number.isFinite(eagle.x) && Number.isFinite(eagle.y) && Number.isFinite(eagle.z));
    assert.ok(Number.isFinite(eagle.modelYawRad) && Number.isFinite(eagle.cameraYawRad));
    assert.ok(eagle.y >= 18 && eagle.y <= 48, `Eagle altitude must soar cleanly at 18..48 m (got ${eagle.y.toFixed(2)})`);
    if (eagle.z < -25) sawAbbeyNorth = true;
    if (eagle.x < -15 && eagle.z >= 52 && eagle.z <= 80) sawBrookCottage = true;
    if (eagle.z >= 72 && eagle.z <= 88 && eagle.x >= 0 && eagle.x <= 18) sawStoneBridge = true;
    if (eagle.z >= 145) sawAbbeyfordVillage = true;
  }

  assert.equal(sawAbbeyNorth, true, 'Eagle circuit must fly over Great Hall Cathedral');
  assert.equal(sawBrookCottage, true, 'Eagle circuit must fly over Brook Cottage');
  assert.equal(sawStoneBridge, true, 'Eagle circuit must fly over Stone Brook Bridge');
  assert.equal(sawAbbeyfordVillage, true, 'Eagle circuit must fly over Abbeyford Village');
  assert.ok(seenClips.has('SoarGlide'), 'Eagle must perform SoarGlide');
  assert.ok(seenClips.has('WingBeat'), 'Eagle must perform WingBeat');
  assert.ok(seenClips.has('BankLeft') || seenClips.has('BankRight'), 'Eagle must perform banking turns');
  assert.ok(seenClips.has('DiveSwoop'), 'Eagle must perform DiveSwoop descending into the valley');

  // Verify Eagle POV camera follows freely over Abbeyford Village (Z = 165 m, Y = 27 m) without courtyard clamping!
  const nav = createGreatHallNavigationState();
  nav.floorLevel = 'valley';
  nav.southGateOpen = true;
  nav.wizardX = 9.26;
  nav.wizardZ = 138.0;
  nav.wizardY = 4.05;
  const target = {
    id: 'wildlife:eagle',
    label: 'Golden Eagle',
    category: 'wildlife' as const,
    x: 10.0,
    y: 27.0,
    z: 165.0,
    idealDistM: 2.85,
    minDistM: 1.45,
    maxDistM: 7.5,
    yawRad: 0.4,
    pitchRad: -0.05,
    isFlying: true,
    eyeOffsetY: 0.08,
    eyeForwardM: 0.34,
  };
  engageGreatHallCameraFocus(nav, target);
  let lastCam = { camX: 0, camY: 0, camZ: 0 };
  for (let i = 0; i < 40; i++) {
    if (nav.cameraPov) {
      updateCameraFocusTargetKinematics(nav.cameraPov, {
        x: target.x,
        y: target.y,
        z: target.z,
        yawRad: target.yawRad,
        pitchRad: target.pitchRad,
        isFlying: true,
        eyeOffsetY: target.eyeOffsetY,
        eyeForwardM: target.eyeForwardM,
      });
    }
    const res = stepGreatHallState(nav, 0.05);
    lastCam = res.camera;
  }
  assert.ok(
    lastCam.camZ > 140 && lastCam.camY > 20,
    `Eagle POV camera must soar unrestricted over Abbeyford Village (got pos ${lastCam.camX.toFixed(1)}, ${lastCam.camY.toFixed(1)}, ${lastCam.camZ.toFixed(1)})`
  );

  // Verify third-person walking camera follows Odysseus smoothly onto Abbeyford Village Green (Z = 148)
  // AND inside The Sun & Owl Inn (Z = 146) without stalling at the Phase 2 Z=116.5 spring-arm boundary!
  const walkNav = createGreatHallNavigationState();
  walkNav.floorLevel = 'valley';
  walkNav.southGateOpen = true;
  walkNav.wizardX = 9.26;
  walkNav.wizardZ = 148.0;
  walkNav.targetWizardX = 9.26;
  walkNav.targetWizardZ = 148.0;
  walkNav.wizardY = getOuterCountrysideY(9.26, 148.0);
  walkNav.gazeYaw = Math.PI;
  walkNav.targetGazeYaw = Math.PI;
  walkNav.valleyWalkOptions = {
    villageInnReady: true,
    villageInnDoorOpen01: 1,
    villageClusterMounted: true,
    villagePropsMounted: true,
  };
  let greenCam = { camX: 0, camY: 0, camZ: 0 };
  for (let i = 0; i < 25; i++) {
    greenCam = stepGreatHallState(walkNav, 0.05).camera;
  }
  assert.ok(
    greenCam.camZ >= 138.0 && greenCam.camZ <= 156.0,
    `Third-person camera must follow Odysseus onto Abbeyford Village Green instead of stalling at 116.5 (got camZ=${greenCam.camZ.toFixed(2)})`
  );
  assert.ok(
    Math.hypot(greenCam.camX - walkNav.wizardX, greenCam.camZ - walkNav.wizardZ) <= 9.5,
    `Third-person camera must stay within normal follow distance on Village Green (got dist=${Math.hypot(greenCam.camX - walkNav.wizardX, greenCam.camZ - walkNav.wizardZ).toFixed(2)}m)`
  );
});

test('All 9 newly delivered Abbey & Valley GLBs verify SHA-256 checksums, village outdoor camera guard blocks building clipping, and Cotswold brook flows below grassy banks', () => {
  const modelsRoot = path.resolve(process.cwd(), 'public/assets/models');
  const deliveredNewAssets: ReadonlyArray<readonly [string, string]> = [
    ['trees/AppleTree.glb', 'trees/AppleTree.meta.json'],
    ['courtyard/BrookRiparianPack.glb', 'courtyard/BrookRiparianPack.meta.json'],
    ['courtyard/CathedralWestworkTrim.glb', 'courtyard/CathedralWestworkTrim.meta.json'],
    ['courtyard/ClimbingFloweringVine.glb', 'courtyard/ClimbingFloweringVine.meta.json'],
    ['courtyard/CotswoldPathEdging.glb', 'courtyard/CotswoldPathEdging.meta.json'],
    ['courtyard/StrawberryPatch.glb', 'courtyard/StrawberryPatch.meta.json'],
    ['courtyard/SunflowerField.glb', 'courtyard/SunflowerField.meta.json'],
    ['courtyard/VillageFlowerBoxFlora.glb', 'courtyard/VillageFlowerBoxFlora.meta.json'],
    ['animations/Odysseus-ChairRelax.glb', 'animations/Odysseus-ChairRelax.events.json'],
  ];

  for (const [glbRel, metaRel] of deliveredNewAssets) {
    const glbPath = path.join(modelsRoot, glbRel);
    const metaPath = path.join(modelsRoot, metaRel);
    assert.ok(fs.existsSync(glbPath), `Missing delivered GLB ${glbRel}`);
    assert.ok(fs.existsSync(metaPath), `Missing delivered manifest ${metaRel}`);
    const glbBytes = fs.readFileSync(glbPath);
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as { sha256: string; bytes?: number };
    const actualSha = crypto.createHash('sha256').update(glbBytes).digest('hex');
    assert.equal(actualSha, meta.sha256, `${glbRel} SHA-256 mismatch vs ${metaRel}`);
    if (typeof meta.bytes === 'number') {
      assert.equal(glbBytes.byteLength, meta.bytes, `${glbRel} byte length mismatch vs ${metaRel}`);
    }
  }

  // Outdoor village camera guard pushes camera cleanly outside closed village cottages, barn, and Inn exterior
  const outdoorOpts = {
    villageInnReady: true,
    villageInnDoorOpen01: 0,
    villageClusterMounted: true,
    villagePropsMounted: true,
  };
  const cs = ABBEYFORD_VILLAGE_CLUSTER.cottageSouth;
  const guardedSouth = applyAbbeyValleyCameraGuard(
    cs.x,
    cs.y + 2.4,
    cs.z,
    cs.x,
    cs.z - 6.5,
    outdoorOpts
  );
  const localSouth = worldToLocalY(guardedSouth.x, guardedSouth.z, cs.x, cs.z, cs.rotY);
  assert.ok(
    Math.abs(localSouth.lx) > cs.halfX - 0.1 || Math.abs(localSouth.lz) > cs.halfZ - 0.1,
    'Outdoor camera guard must never allow camera inside VillageCottageSouth walls'
  );

  // Cotswold Meadow Brook flows strictly below grassy meadow banks across the valley outside the stone bridge arch
  for (const bx of [-28, -22, -16, -10, -4, 14, 20, 26, 32]) {
    const bz = getOuterMeadowBrookZ(bx);
    const waterY = sampleCotswoldBrookWaterY(bx);
    const bedY = getOuterCountrysideY(bx, bz);
    const bankMinY = Math.min(getOuterCountrysideY(bx, bz - 2.45), getOuterCountrysideY(bx, bz + 2.45));
    assert.ok(
      waterY > bedY + 0.35,
      `Brook at x=${bx} must have deep water channel over pebble bed (depth=${(waterY - bedY).toFixed(2)}m)`
    );
    assert.ok(
      bankMinY >= waterY + 0.15,
      `Brook water at x=${bx} (${waterY.toFixed(2)}m) must flow below grassy banks (${bankMinY.toFixed(2)}m)`
    );
  }

  // Eagle dual perches (East Cathedral Belfry Spire + Flowering-Vine Building) are configured with exact heights
  assert.equal(VALLEY_EAGLE_PERCHES.length, 2);
  assert.ok(VALLEY_EAGLE_PERCHES.some((p) => p.id === 'cathedral-east-belfry' && p.supportY > 25));
  assert.ok(VALLEY_EAGLE_PERCHES.some((p) => p.id === 'village-vine-cottage' && p.supportZ > 155));
});

test('The Sun & Owl comfy ReadingArmchair idle computes exact world sit mark, bypasses collider on stand-up, and binds Explorer morph & Fire TV Lite tracks cleanly', () => {
  // 1. Exact world mark matches Odysseus-ChairRelax.events.json worldExample to sub-millimeter precision
  const sitPose = computeVillageInnArmchairSitPose();
  assert.ok(Math.abs(sitPose.sitX - -0.8498469) < 1e-4, `Expected sitX -0.8498, got ${sitPose.sitX}`);
  assert.equal(sitPose.sitY, ABBEYFORD_VILLAGE_INN.baseY);
  assert.ok(Math.abs(sitPose.sitZ - 141.8619353) < 1e-4, `Expected sitZ 141.8619, got ${sitPose.sitZ}`);
  assert.equal(sitPose.facingYawRad, ABBEYFORD_VILLAGE_INN.rotationYRad);

  // 2. Proximity detection fires strictly in front of ReadingArmchair inside the Inn
  const inFrontOfChair = villageInnLocalToWorld(3.5, 1.8);
  assert.equal(isNearVillageInnReadingArmchair(inFrontOfChair.x, inFrontOfChair.z), true);
  const acrossRoom = villageInnLocalToWorld(-3.5, -1.5);
  assert.equal(isNearVillageInnReadingArmchair(acrossRoom.x, acrossRoom.z), false);

  // 3. ignoreReadingArmchair lets Odysseus stand at [3.853, 2.627] cleanly without deflection
  const blocked = clampInsideVillageInnIfApplicable(sitPose.sitX, sitPose.sitZ, {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
    ignoreReadingArmchair: false,
  });
  const allowed = clampInsideVillageInnIfApplicable(sitPose.sitX, sitPose.sitZ, {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
    ignoreReadingArmchair: true,
  });
  assert.ok(blocked && allowed);
  assert.ok(
    Math.hypot(blocked.x - sitPose.sitX, blocked.z - sitPose.sitZ) > 0.25,
    'Normal walking must deflect around ReadingArmchair'
  );
  assert.ok(
    Math.hypot(allowed.x - sitPose.sitX, allowed.z - sitPose.sitZ) < 1e-3,
    'ignoreReadingArmchair must allow Odysseus to stand cleanly on the armchair sit mark'
  );

  // 4. bindChairRelaxClips binds Explorer morph tracks AND Fire TV Lite translation fit tracks cleanly
  const baseClip = new THREE.AnimationClip('ChairSitRelaxIdle', 7.8, [
    new THREE.VectorKeyframeTrack('Pelvis.position', [0, 7.8], [0, 1, 0, 0, 1, 0]),
  ]);
  const chairGltf = {
    animations: [baseClip],
    userData: {
      chairMorphTracks: {
        ChairSitRelaxIdle: [
          {
            node: 'OdysseusSkin',
            targetNames: ['Smile', 'Blink'],
            rows: [
              [0, 0, 0],
              [3.1, 0.85, 0.1],
            ],
          },
        ],
      },
      chairLiteTracks: {
        ChairSitRelaxIdle: [
          {
            trackName: 'Pelvis.position',
            rows: [
              [0, 0, 0.94, 0],
              [7.8, 0, 0.94, 0],
            ],
          },
        ],
      },
    },
  };

  // Desktop Explorer rig (with morph targets)
  const explorerScene = new THREE.Group();
  const explorerSkin = new THREE.Mesh(new THREE.BufferGeometry());
  explorerSkin.name = 'OdysseusSkin';
  explorerSkin.morphTargetDictionary = { Blink: 0, Smile: 1 };
  explorerSkin.morphTargetInfluences = [0, 0];
  explorerScene.add(explorerSkin);
  const [explorerBound] = bindChairRelaxClips(chairGltf, explorerScene);
  assert.ok(
    explorerBound.tracks.some((t) => t.name === 'OdysseusSkin.morphTargetInfluences'),
    'Explorer binding must append OdysseusSkin.morphTargetInfluences track'
  );

  // Fire TV Lite rig (pinned vertex counts 12708 & 8143, no morph targets)
  const liteScene = new THREE.Group();
  const liteSkinGeo = new THREE.BufferGeometry();
  liteSkinGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12708 * 3), 3));
  const liteSkin = new THREE.Mesh(liteSkinGeo);
  liteSkin.name = 'OdysseusSkin';
  const liteTunicGeo = new THREE.BufferGeometry();
  liteTunicGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(8143 * 3), 3));
  const liteTunic = new THREE.Mesh(liteTunicGeo);
  liteTunic.name = 'OdysseusOuterTunic';
  liteScene.add(liteSkin, liteTunic);
  const [liteBound] = bindChairRelaxClips(chairGltf, liteScene);
  assert.equal(
    liteBound.tracks.some((t) => t.name.endsWith('.morphTargetInfluences')),
    false,
    'Fire TV Lite binding must omit morph tracks'
  );
  const pelvisTrack = liteBound.tracks.find((t) => t.name === 'Pelvis.position');
  assert.ok(pelvisTrack && Math.abs(pelvisTrack.values[1] - 0.94) < 1e-5, 'Fire TV Lite binding must apply chairLiteTracks');
  liteSkinGeo.dispose();
  liteTunicGeo.dispose();
});

