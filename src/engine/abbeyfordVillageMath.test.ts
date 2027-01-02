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
  VALLEY_EAGLE_ROUTE_COUNT,
  VALLEY_EAGLE_SPEC,
  clampInsideVillageInnIfApplicable,
  computeSafeVillageInnDoorStandPos,
  computeVillageInnArmchairSitPose,
  createValleyEagleState,
  deflectOutdoorFromAbbeyfordVillage,
  evaluateVillageInnDoorProximity,
  getAbbeyfordVillagePlazaKerbPolylines,
  isInsideAbbeyfordVillageOccupiedFootprint,
  isInsideVillageInnDoorSweepArc,
  isInsideVillageInnRug,
  isNearVillageInnReadingArmchair,
  isOnAbbeyfordVillageGravelPlaza,
  localToWorldY,
  sampleAbbeyfordVillagePlazaSdf,
  sampleValleyEagleCircuitPoint,
  sampleValleyEagleRoutePoint,
  stepValleyEagleState,
  villageInnLocalToWorld,
  worldToLocalY,
  worldToVillageInnLocal,
  type ValleyEagleClipName,
} from './abbeyfordVillageMath';
import {
  ABBEY_VALLEY_BENCHES,
  ABBEY_VALLEY_MAX_Z,
  ABBEY_VALLEY_PASTURE_GATES,
  ABBEY_VALLEY_STEPPING_FORDS,
  COTTAGE_FOOTPATH_WAYPOINTS,
  applyAbbeyValleyCameraGuard,
  clampToAbbeyValleyWalkable,
  classifyAbbeyValleyRegion,
  computeValleyBenchSitPose,
  findNearestValleyBench,
  getOuterCountrysideY,
  getOuterMeadowBrookZ,
  getSouthLaneCenterX,
  isInsideStrawberryPatch,
  isSafeOuterFloraSpot,
  isSafeOuterRiparianFernSpot,
  sampleAbbeyBrookSteppingFord,
  sampleAbbeyValleySurface,
  sampleCotswoldBrookWaterY,
} from './abbeyValleyMath';
import {
  OUTER_COUNTRYSIDE_TREES,
  OUTER_FLOWER_SPOTS,
  OUTER_SHRUB_SPOTS,
  OUTER_WALKABLE_TREE_COLLIDERS,
} from './abbeyFloraColliders';
import {
  ORCHARD_HARVEST_PROP_PLACEMENTS,
  ORCHARD_TREE_COORDS,
} from './orchardActivityMath';
import {
  createChimneySmokePlume,
  stabilizeBrookCottageWindowSills,
  trimInnPorchSlateIntrusion,
} from './abbeyValleyRuntime';
import {
  isPointOnAbbeyValleyMeadowLawn,
  scatterAbbeyValleyMeadowLawnPatches,
} from './courtyardLawnContactMath';
import { createGreatHallCourtyardStageAssembly } from './greatHallCourtyardGeometry';
import { clampToGreatHallCourtyard } from './greatHallCourtyardMath';
import {
  applyGreatHallCameraPanDelta,
  applyGreatHallCameraZoomDelta,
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
    { relPath: 'public/assets/models/courtyard/AbbeyfordVillageInn.glb', sha256Prefix: '8c3eb21d' },
    { relPath: 'public/assets/models/courtyard/CotswoldVillageCluster.glb', sha256Prefix: 'cc93a618' },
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
    // East reading nook pieces (#2 OakTrestleTable, #3 ReadingArmchair, #4 ReadingFootstool) use tight
    // 0.30–0.34 m aisle clearances so the east window pocket never pinches Odysseus shut after standing up.
    const expectedPad = i === 2 || i === 3 || i === 4 ? 0.28 : 0.52;
    const stillInsideOb =
      out.lx > ob.minX - expectedPad &&
      out.lx < ob.maxX + expectedPad &&
      out.lz > ob.minZ - expectedPad &&
      out.lz < ob.maxZ + expectedPad;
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
    ['courtyard/CotswoldVillageCluster.glb', 'courtyard/CotswoldVillageCluster.meta.json'],
    ['courtyard/OrchardHarvestProps.glb', 'courtyard/OrchardHarvestProps.meta.json'],
    ['courtyard/OrchardWorkers.glb', 'courtyard/OrchardWorkers.meta.json'],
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

test('Valley polish regressions: live brook & smoke uTime, smooth SDF plaza kerbs, organic strawberry contour, solid ReadingArmchair, cottage sills, Inn slate, regal ChairRelax posture, and 3 Eagle routes', () => {
  // 1. Live CotswoldMeadowBrook uTime & ChimneySmoke uTime advance cleanly after UniformsUtils.merge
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
  courtyard.update(2.75, new THREE.Vector3(0, 3, 75), false);
  const brookMesh = courtyard.rootGroup.getObjectByName('CotswoldMeadowBrook') as THREE.Mesh | undefined;
  assert.ok(brookMesh, 'CotswoldMeadowBrook mesh must exist');
  const brookMat = brookMesh.material as THREE.ShaderMaterial;
  assert.ok(
    brookMat.uniforms?.uTime && brookMat.uniforms.uTime.value >= 2.7,
    `CotswoldMeadowBrook uTime must advance live (got ${brookMat.uniforms?.uTime?.value})`
  );
  courtyard.dispose();
  stubMat.dispose();

  const smoke = createChimneySmokePlume('TestChimneySmoke', [0, 8, 60], false);
  smoke.update(4.25);
  const smokeMat = smoke.mesh.material as THREE.ShaderMaterial;
  assert.ok(
    Math.abs((smokeMat.uniforms?.uTime?.value as number) - 4.25) < 1e-5,
    `ChimneySmoke uTime must advance live after UniformsUtils.merge (got ${smokeMat.uniforms?.uTime?.value})`
  );
  smoke.dispose();

  // 2. Smooth SDF AbbeyfordVillagePlaza kerbs clear VillageCottageSouth doorway, FlowerTrough, and Inn porch
  const kerbRuns = getAbbeyfordVillagePlazaKerbPolylines();
  assert.ok(kerbRuns.length >= 2, `Expected multiple SDF kerb runs (got ${kerbRuns.length})`);
  const trough = ABBEYFORD_VILLAGE_PROPS.flowerTrough;
  for (const run of kerbRuns) {
    for (const [kx, kz] of run) {
      assert.equal(
        kz >= 157.85 && kx >= 7.15 && kx <= 11.45,
        false,
        `Kerb vertex (${kx.toFixed(2)}, ${kz.toFixed(2)}) must never cross VillageCottageSouth floral doorway`
      );
      assert.ok(
        Math.hypot(kx - trough.x, kz - trough.z) >= 0.85,
        `Kerb vertex (${kx.toFixed(2)}, ${kz.toFixed(2)}) must clear VillageFlowerTrough`
      );
    }
  }
  // Verify isOnAbbeyfordVillageGravelPlaza matches SDF outside lane strip & catches the old gravel hydrangea spot
  assert.equal(isOnAbbeyfordVillageGravelPlaza(9.26, 150.0), sampleAbbeyfordVillagePlazaSdf(9.26, 150.0) <= 0);
  assert.equal(
    isOnAbbeyfordVillageGravelPlaza(19.6, 150.2),
    true,
    'Old offending village hydrangea spot (19.6, 150.2) lies on gravel plaza so flora guard excludes it'
  );

  // 3. Organic kidney Strawberry Patch contour drops stark rectangular grid corners
  assert.equal(isInsideStrawberryPatch(-3.85, 99.75), true, 'Strawberry Patch center must be inside');
  for (const [cx, cz] of [
    [-9.8, 91.2],
    [2.0, 91.2],
    [-9.8, 108.3],
    [2.0, 108.3],
  ] as const) {
    assert.equal(
      isInsideStrawberryPatch(cx, cz),
      false,
      `Rectangular corner (${cx}, ${cz}) must stay outside organic Strawberry Patch`
    );
  }

  // 4. ReadingArmchair remains solid even while ignoreReadingArmchair is true (preventing stepping into cushion)
  const insideSeatWorld = villageInnLocalToWorld(3.853, 3.22);
  const clampedSeat = clampInsideVillageInnIfApplicable(insideSeatWorld.x, insideSeatWorld.z, {
    innReady: true,
    innDoorOpen01: 1,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
    ignoreReadingArmchair: true,
  });
  assert.ok(clampedSeat, 'ReadingArmchair clamp must return valid Inn interior position');
  const clampedLocal = worldToVillageInnLocal(clampedSeat.x, clampedSeat.z);
  assert.ok(
    clampedLocal.lz <= ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal[3].minZ - 0.1 + 1e-3,
    `Odysseus must never enter ReadingArmchair cushion even when ignoreReadingArmchair=true (got lz=${clampedLocal.lz.toFixed(3)})`
  );

  // 5. Brook Cottage windowsill helper lifts ONLY window sills (leaves non-window hearth vertex untouched)
  const fakeCottage = new THREE.Group();
  const dressedGeo = new THREE.BufferGeometry();
  dressedGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0.0, 0.98645, -2.95, // back sill
        0.0, 1.02645, 2.95,  // front sill
        5.5, 1.15645, 0.0,   // side sill
        5.5, 4.42645, 0.0,   // attic sill
        0.0, 1.02645, 0.0,   // unrelated interior vertex (must NOT move!)
      ],
      3
    )
  );
  const dressedMesh = new THREE.Mesh(dressedGeo);
  dressedMesh.name = 'DressedStoneAndOak';
  const intGeo = new THREE.BufferGeometry();
  intGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0.0, 0.99295, -2.55, // back oak sill
        0.0, 1.03295, 2.55,  // front oak sill
        -5.05, 1.16295, 0.0, // side oak sill
        5.05, 4.43295, 0.0,  // attic oak sill
        -3.0, 1.03295, -1.3, // hearth mantle shelf (must NOT move!)
      ],
      3
    )
  );
  const intMesh = new THREE.Mesh(intGeo);
  intMesh.name = 'CottageInterior';
  fakeCottage.add(dressedMesh, intMesh);
  const sillRes = stabilizeBrookCottageWindowSills(fakeCottage);
  assert.equal(sillRes.exteriorSillVertsLifted, 4);
  assert.equal(sillRes.interiorSillVertsLifted, 4);
  assert.ok(Math.abs((dressedGeo.getAttribute('position') as THREE.BufferAttribute).getY(4) - 1.02645) < 1e-6);
  assert.ok(Math.abs((intGeo.getAttribute('position') as THREE.BufferAttribute).getY(4) - 1.03295) < 1e-6);
  dressedGeo.dispose();
  intGeo.dispose();

  // 6. Inn porch slate trim pushes back valley vertices out of interior rafters cleanly onto exterior valley
  const fakeInn = new THREE.Group();
  const slateGeo = new THREE.BufferGeometry();
  slateGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0.0, 5.758, 2.92,
        0.0, 5.577, 2.92,
        1.426, 4.261, 4.398,
        -1.426, 4.08, 4.398,
      ],
      3
    )
  );
  const slateMesh = new THREE.Mesh(slateGeo);
  slateMesh.name = 'InnStoneSlate';
  fakeInn.add(slateMesh);
  assert.equal(trimInnPorchSlateIntrusion(fakeInn), 4);
  const sp = slateGeo.getAttribute('position') as THREE.BufferAttribute;
  assert.ok(Math.abs(sp.getZ(0) - 3.04) < 1e-5 && Math.abs(sp.getZ(1) - 3.16) < 1e-5);
  assert.ok(Math.abs(sp.getZ(2) - 4.62) < 1e-5 && Math.abs(sp.getZ(3) - 4.68) < 1e-5);
  slateGeo.dispose();

  // 7. Regal ChairRelax posture refinement reduces frail stoop, lifts sigh chin droop, preserves seams & Mantle lock
  const deg = Math.PI / 180;
  const qFromDeg = (x: number, y: number, z: number): [number, number, number, number] => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x * deg, y * deg, z * deg, 'XYZ'));
    return [q.x, q.y, q.z, q.w];
  };
  const qTrack = (name: string, times: number[], degs: Array<[number, number, number]>) =>
    new THREE.QuaternionKeyframeTrack(
      name,
      times,
      degs.flatMap(([x, y, z]) => qFromDeg(x, y, z))
    );
  const sitDownOrig = new THREE.AnimationClip('ChairSitDown', 2.0, [
    qTrack('Spine.quaternion', [0, 1.0, 2.0], [[-1.3, 0.2, -0.3], [-11.8, -1.8, -1.9], [1.1, 0, 0.2]]),
    qTrack('Mantle_Spine.quaternion', [0, 1.0, 2.0], [[-1.3, 0.2, -0.3], [-50.6, -2.7, -2.3], [-76.5, 0, 0.4]]),
    qTrack('Head.quaternion', [0, 1.0, 2.0], [[-0.2, 0.8, 0.4], [7.0, 11.0, 5.6], [1.2, 0, 0.2]]),
  ]);
  const idleOrig = new THREE.AnimationClip('ChairSitRelaxIdle', 7.8, [
    qTrack('Spine.quaternion', [0, 2.5, 7.8], [[1.1, 0, 0.2], [-1.3, 0, 0.2], [1.1, 0, 0.2]]),
    qTrack('Mantle_Spine.quaternion', [0, 2.5, 7.8], [[-76.5, 0, 0.4], [-78.9, 0, 0.4], [-76.5, 0, 0.4]]),
    qTrack('Head.quaternion', [0, 2.5, 7.8], [[1.2, 0, 0.2], [-6.6, 2.8, 2.1], [1.2, 0, 0.2]]),
  ]);
  const standUpOrig = new THREE.AnimationClip('ChairStandUp', 1.5, [
    qTrack('Spine.quaternion', [0, 0.7, 1.5], [[1.1, 0, 0.2], [-13.5, -1.7, -1.9], [-1.3, 0.2, -0.3]]),
    qTrack('Mantle_Spine.quaternion', [0, 0.7, 1.5], [[-76.5, 0, 0.4], [-60.1, -2.6, -2.4], [-1.3, 0.2, -0.3]]),
    qTrack('Head.quaternion', [0, 0.7, 1.5], [[1.2, 0, 0.2], [9.5, 10.5, 5.2], [-0.2, 0.8, 0.4]]),
  ]);
  const refined = bindChairRelaxClips(
    { animations: [sitDownOrig, idleOrig, standUpOrig], userData: { chairMorphTracks: {} } },
    new THREE.Group()
  );
  const readEulerDeg = (clip: THREE.AnimationClip, trackName: string, keyIdx: number) => {
    const tr = clip.tracks.find((t) => t.name === trackName)!;
    const o = keyIdx * 4;
    const q = new THREE.Quaternion(tr.values[o], tr.values[o + 1], tr.values[o + 2], tr.values[o + 3]);
    const e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
    return { x: e.x / deg, y: e.y / deg, z: e.z / deg };
  };
  // Original clip must NOT be mutated
  assert.ok(Math.abs(readEulerDeg(standUpOrig, 'Spine.quaternion', 1).x - -13.5) < 0.1);
  // Stand-up mid stoop dramatically reduced (from -13.5° to better than -6°)
  const refinedStandMid = readEulerDeg(refined[2], 'Spine.quaternion', 1);
  assert.ok(
    refinedStandMid.x > -6.0,
    `Stand-up Spine forward stoop must be reduced for strong regal rise (got ${refinedStandMid.x.toFixed(2)}°)`
  );
  // Sigh Head pitch stays calm & lifted (no frail -6.6° chin droop!)
  const refinedSighHead = readEulerDeg(refined[1], 'Head.quaternion', 1);
  assert.ok(
    refinedSighHead.x > 0.0,
    `ChairSitRelaxIdle sigh Head pitch must remain calmly lifted (got ${refinedSighHead.x.toFixed(2)}°)`
  );
  // Exact seam continuity between ChairSitDown end, ChairSitRelaxIdle start/end, and ChairStandUp start!
  const seamSitEnd = readEulerDeg(refined[0], 'Spine.quaternion', 2);
  const seamIdleStart = readEulerDeg(refined[1], 'Spine.quaternion', 0);
  const seamIdleEnd = readEulerDeg(refined[1], 'Spine.quaternion', 2);
  const seamStandStart = readEulerDeg(refined[2], 'Spine.quaternion', 0);
  assert.ok(Math.abs(seamSitEnd.x - seamIdleStart.x) < 1e-3);
  assert.ok(Math.abs(seamIdleStart.x - seamIdleEnd.x) < 1e-3);
  assert.ok(Math.abs(seamIdleStart.x - seamStandStart.x) < 1e-3);
  // Mantle_Spine preserves exact -77.6° offset relative to Spine at seated rest
  const mantleSeated = readEulerDeg(refined[1], 'Mantle_Spine.quaternion', 0);
  assert.ok(Math.abs((mantleSeated.x - seamIdleStart.x) - (-76.5 - 1.1)) < 0.05);

  // 8. Golden Eagle rotates cleanly across all 3 scenic routes & showcases Orchard, Strawberry Patch & Sunflower Field
  assert.equal(VALLEY_EAGLE_ROUTE_COUNT, 3);
  for (let r = 0; r < VALLEY_EAGLE_ROUTE_COUNT; r++) {
    const a = sampleValleyEagleRoutePoint(r, 0);
    const b = sampleValleyEagleRoutePoint(r, 0.9999);
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) < 0.3, `Eagle route ${r} must close seamlessly`);
  }
  const eagle = createValleyEagleState(0.1, 10);
  const visitedRoutes = new Set<number>([eagle.routeIndex]);
  const visitedPerches = new Set<string>();
  let lowOrchardPass = false;
  let lowStrawberryPass = false;
  let lowSunflowerPass = false;
  for (let step = 0; step < 3000; step++) {
    stepValleyEagleState(eagle, 0.1);
    visitedRoutes.add(eagle.routeIndex);
    if (eagle.activePerchId) visitedPerches.add(eagle.activePerchId);
    if (eagle.x >= 28 && eagle.x <= 60 && eagle.z >= -34 && eagle.z <= 30 && eagle.y <= 18.5) {
      lowOrchardPass = true;
    }
    if (Math.hypot(eagle.x - -3.85, eagle.z - 99.75) <= 8 && eagle.y <= 16.5) {
      lowStrawberryPass = true;
    }
    if (Math.hypot(eagle.x - 26.5, eagle.z - 105.0) <= 10 && eagle.y <= 16.5) {
      lowSunflowerPass = true;
    }
  }
  assert.equal(visitedRoutes.size, 3, `Eagle must rotate across all 3 scenic routes (saw ${[...visitedRoutes]})`);
  assert.equal(visitedPerches.size, 2, 'Eagle must visit both opposite panoramic perches');
  assert.equal(lowOrchardPass, true, 'Eagle routes must deliver close low-altitude Apple Orchard passes');
  assert.equal(lowStrawberryPass, true, 'Eagle routes must deliver close low-altitude Strawberry Patch passes');
  assert.equal(lowSunflowerPass, true, 'Eagle routes must deliver close low-altitude Sunflower Field passes');
});

test('Village zoom/pan stay in Village, perched Eagle vistas match downward panoramas, Brook Cottage interior wall-plates stabilize, and gates/kerbs/walls/flowers/bushes/trees solidly deflect Odysseus', () => {
  // 1. Village zoom & free-pan at Z = 150 NEVER snap back north toward Brook Cottage (Z = 114)!
  const nav = createGreatHallNavigationState();
  nav.floorLevel = 'valley';
  nav.wizardX = 11.4;
  nav.wizardY = 4.15;
  nav.wizardZ = 150.0;
  nav.southGateOpen = true;
  applyGreatHallCameraZoomDelta(nav, 0.35);
  applyGreatHallCameraPanDelta(nav, 0.08, -0.05);
  let villageCam = { camX: 0, camY: 0, camZ: 0 };
  for (let i = 0; i < 20; i++) {
    villageCam = stepGreatHallState(nav, 0.05).camera;
  }
  assert.ok(
    villageCam.camZ >= 136.0 && villageCam.camZ <= 165.0,
    `Village zoom/pan cameraZ must stay in Abbeyford Village instead of shooting north (got ${villageCam.camZ.toFixed(2)})`
  );

  // 2. Perched Eagle downward vistas match both East Cathedral Belfry (-0.36, 3.15 m) & Flowering-Vine Cottage (-0.24, 2.90 m)
  const belfryPerch = VALLEY_EAGLE_PERCHES.find((p) => p.id === 'cathedral-east-belfry')!;
  const vinePerch = VALLEY_EAGLE_PERCHES.find((p) => p.id === 'village-vine-cottage')!;
  assert.ok(belfryPerch.perchCameraPitchRad <= -0.34, 'Belfry Eagle view must tilt steeply down across orchard & village');
  assert.ok(vinePerch.perchCameraPitchRad <= -0.22, 'Vine Cottage Eagle view must look cleanly over roof ridge toward valley');
  const eagleNav = createGreatHallNavigationState();
  eagleNav.floorLevel = 'valley';
  eagleNav.southGateOpen = true;
  engageGreatHallCameraFocus(eagleNav, {
    id: 'wildlife:eagle',
    category: 'wildlife',
    label: 'Golden Eagle',
    x: belfryPerch.supportX,
    y: belfryPerch.perchY,
    z: belfryPerch.supportZ,
    idealDistM: 2.85,
    minDistM: 1.45,
    maxDistM: 7.5,
    perchYawRad: belfryPerch.cameraYawRad,
    perchCameraPitchRad: belfryPerch.perchCameraPitchRad,
    perchCameraDistM: belfryPerch.perchCameraDistM,
  });
  assert.ok(Math.abs(eagleNav.targetGazePitch - belfryPerch.perchCameraPitchRad) < 1e-4);
  for (let i = 0; i < 40; i++) stepGreatHallState(eagleNav, 0.05);
  assert.ok(Math.abs(eagleNav.gazePitch - belfryPerch.perchCameraPitchRad) < 0.02);
  assert.ok(
    Math.abs((eagleNav.cameraPov?.targetFocusOrbitDist ?? 0) - belfryPerch.perchCameraDistM) < 1e-4,
    'Perched Eagle camera focus must apply explicit perchCameraDistM'
  );

  // 3. Brook Cottage interior oak eaves wall-plates & coplanar window headers embed cleanly out of lime plaster
  const fakeCottage = new THREE.Group();
  const intGeo = new THREE.BufferGeometry();
  intGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        2.0, 4.10, 2.528, // front eaves wall-plate back face (2 mm from plaster z=2.53!)
        -1.5, 4.10, -2.528, // rear eaves wall-plate back face
        5.055, 4.65, 0.4, // east gable beam back face
        -2.2, 2.80, -2.53, // coplanar rear interior oak window header lintel
      ],
      3
    )
  );
  const intMesh = new THREE.Mesh(intGeo);
  intMesh.name = 'CottageInterior';
  fakeCottage.add(intMesh);
  const trimRes = stabilizeBrookCottageWindowSills(fakeCottage);
  assert.equal(trimRes.interiorWallTrimStabilized, 4);
  const posAttr = intGeo.getAttribute('position') as THREE.BufferAttribute;
  assert.ok(posAttr.getZ(0) >= 2.545, 'Front wall-plate back face must embed cleanly into stone wall');
  assert.ok(posAttr.getZ(1) <= -2.545, 'Rear wall-plate back face must embed cleanly into stone wall');
  assert.ok(posAttr.getX(2) >= 5.07, 'East gable beam back face must embed cleanly into gable stone');
  assert.ok(posAttr.getY(3) <= 2.787, 'Coplanar interior oak window header must rebate cleanly beneath stone reveal');
  intGeo.dispose();

  // 4. Open South Wrought-Iron Gate wings solidly deflect Odysseus from both Courtyard & Valley sides while center passes cleanly
  const wingCourt = clampToGreatHallCourtyard(2.2, 40.5, 1, 'left', null, true);
  assert.ok(wingCourt.x <= 1.73, `Courtyard open gate passage must clear open iron wing (got x=${wingCourt.x.toFixed(3)})`);
  const wingValley = clampToAbbeyValleyWalkable(2.45, 41.0);
  const openCos = Math.cos((75 * Math.PI) / 180);
  const openSin = Math.sin((75 * Math.PI) / 180);
  const dxW = wingValley.x - 2.9;
  const dzW = wingValley.z - 39.28;
  const vWing = Math.abs(dxW * -openSin + dzW * -openCos);
  assert.ok(vWing >= 0.40 || wingValley.x <= 1.75, `Open South Gate iron leaf must deflect Odysseus (got (${wingValley.x.toFixed(2)}, ${wingValley.z.toFixed(2)}))`);
  const gateCenter = clampToAbbeyValleyWalkable(0.0, 40.4);
  assert.ok(Math.abs(gateCenter.x) < 1e-4 && Math.abs(gateCenter.z - 40.4) < 1e-4, 'South Gate center must stay freely walkable');

  // 5. Swinging 5-bar oak Pasture Gates (`fork-gate` & `cottage-gate`) deflect solidly along wooden bars while footpath stays clear!
  const cottageGate = ABBEY_VALLEY_PASTURE_GATES[1];
  const cgCos = Math.cos(cottageGate.rotationY);
  const cgSin = Math.sin(cottageGate.rotationY);
  // Midpoint of cottage-gate's open 3.12 m leaf at +90°: local (-1.56, -1.56)
  const leafMidWorldX = cottageGate.position[0] + -1.56 * cgCos + -1.56 * cgSin;
  const leafMidWorldZ = cottageGate.position[2] - -1.56 * cgSin + -1.56 * cgCos;
  const deflectedGate = clampToAbbeyValleyWalkable(leafMidWorldX, leafMidWorldZ, {
    valleyPropsMounted: true,
    pastureGateAnglesRad: [Math.PI * 0.5, Math.PI * 0.5],
  });
  assert.ok(
    Math.hypot(deflectedGate.x - leafMidWorldX, deflectedGate.z - leafMidWorldZ) >= 0.38,
    `Open PastureGateLeaf must solidly deflect Odysseus (moved only ${Math.hypot(deflectedGate.x - leafMidWorldX, deflectedGate.z - leafMidWorldZ).toFixed(3)} m)`
  );
  // Footpath center through both open gates remains 100% passable!
  for (let wi = 0; wi < COTTAGE_FOOTPATH_WAYPOINTS.length; wi++) {
    const [wx, wz] = COTTAGE_FOOTPATH_WAYPOINTS[wi];
    const p = clampToAbbeyValleyWalkable(wx, wz, {
      valleyPropsMounted: true,
      pastureGateAnglesRad: [Math.PI * 0.5, Math.PI * 0.5],
      cottageInteriorReady: true,
      cottageDoorOpen01: 1,
    });
    assert.ok(
      Math.hypot(p.x - wx, p.z - wz) < 0.75,
      `Cottage footpath waypoint #${wi} (${wx}, ${wz}) must stay unobstructed when gates & cottage door are open`
    );
  }
  // Cross-pasture dry-stone wall behind Brook Cottage (`[-21.4, 53.35] -> [-36.0, 57.0]`) solidly deflects Odysseus
  const wallPt = clampToAbbeyValleyWalkable(-26.0, 54.5, { valleyPropsMounted: true });
  assert.ok(
    Math.hypot(wallPt.x - -26.0, wallPt.z - 54.5) >= 0.65,
    'Cross-pasture dry-stone wall behind Brook Cottage must solidly deflect Odysseus'
  );

  // 6. Curbed South Gravel Lane keeps boots strictly inside kerbstones & off roadside nasturtiums (away from z=97..103 meadow gateway)
  const laneZ = 108.0;
  const laneCx = getSouthLaneCenterX(laneZ);
  const kerbBaseHalfW = 2.7 - Math.min(1, (laneZ - 39.1) / 74.0) * 0.48;
  const onEastKerb = clampToAbbeyValleyWalkable(laneCx + kerbBaseHalfW + 0.08, laneZ);
  assert.ok(
    onEastKerb.x - getSouthLaneCenterX(onEastKerb.z) <= kerbBaseHalfW - 0.30,
    `South Gravel Lane walker must stay cleanly inside raised east kerbstone (offset ${(onEastKerb.x - getSouthLaneCenterX(onEastKerb.z)).toFixed(3)} m)`
  );

  // 7. Shared outer flowers (Weavers' House roses/lavender/foxgloves), Village hydrangeas, Brook Cottage flowers & outer trees deflect cleanly
  const weaversRose = OUTER_FLOWER_SPOTS.find((f) => f.kind === 'rose' && f.x > 19.0 && f.z > 138.0 && f.z < 143.0)!;
  assert.ok(weaversRose && isSafeOuterFloraSpot(weaversRose.x, weaversRose.z, weaversRose.guardMargin));
  const deflectedRose = clampToAbbeyValleyWalkable(weaversRose.x, weaversRose.z, {
    villageInnReady: true,
    villageClusterMounted: true,
    villagePropsMounted: true,
  });
  assert.ok(
    Math.hypot(deflectedRose.x - weaversRose.x, deflectedRose.z - weaversRose.z) >= weaversRose.collideRadiusM - 1e-2,
    `Weavers' House rose bed must solidly deflect Odysseus`
  );

  const villageHydrangea = OUTER_SHRUB_SPOTS.find(
    (s) => s.kind === 'hydrangea' && s.z > 128 && isSafeOuterFloraSpot(s.x, s.z, 0.55)
  )!;
  assert.ok(villageHydrangea);
  const deflectedHyd = clampToAbbeyValleyWalkable(villageHydrangea.x, villageHydrangea.z, {
    villageInnReady: true,
    villageClusterMounted: true,
    villagePropsMounted: true,
  });
  assert.ok(
    Math.hypot(deflectedHyd.x - villageHydrangea.x, deflectedHyd.z - villageHydrangea.z) >= villageHydrangea.collideRadiusM - 1e-2,
    `Village hydrangea bush must solidly deflect Odysseus`
  );

  const cottageOak = OUTER_WALKABLE_TREE_COLLIDERS.find((t) => Math.abs(t.x - -29.8) < 0.2)!;
  assert.ok(cottageOak);
  const deflectedOak = clampToAbbeyValleyWalkable(cottageOak.x + 0.3, cottageOak.z, { valleyPropsMounted: true });
  assert.ok(
    Math.hypot(deflectedOak.x - cottageOak.x, deflectedOak.z - cottageOak.z) >= cottageOak.radiusM - 1e-2,
    'Walkable outer oak trunk near Brook Cottage must solidly deflect Odysseus'
  );

  // 8. All 4 valley/village bench sit marks remain completely clear of flora/shrub/tree colliders!
  for (const bench of ABBEY_VALLEY_BENCHES) {
    const pose = computeValleyBenchSitPose(bench, bench.x, bench.z);
    for (const f of OUTER_FLOWER_SPOTS) {
      if (!isSafeOuterFloraSpot(f.x, f.z, f.guardMargin)) continue;
      assert.ok(
        Math.hypot(pose.sitX - f.x, pose.sitZ - f.z) >= f.collideRadiusM,
        `Bench ${bench.id} sit mark must stay clear of flower at (${f.x}, ${f.z})`
      );
    }
    for (const s of OUTER_SHRUB_SPOTS) {
      const active =
        s.kind === 'hydrangea' ? isSafeOuterFloraSpot(s.x, s.z, 0.55) : isSafeOuterRiparianFernSpot(s.x, s.z);
      if (!active) continue;
      assert.ok(
        Math.hypot(pose.sitX - s.x, pose.sitZ - s.z) >= s.collideRadiusM,
        `Bench ${bench.id} sit mark must stay clear of shrub at (${s.x}, ${s.z})`
      );
    }
  }
});

test('Sun & Owl Revision 2: single centered chimney flue, ReadingFootstool collider, synced ChairRelax v2 durations/events, and v2 posture preservation', () => {
  const modelsRoot = path.resolve(process.cwd(), 'public/assets/models');
  const innMeta = JSON.parse(
    fs.readFileSync(path.join(modelsRoot, 'courtyard/AbbeyfordVillageInn.meta.json'), 'utf8')
  ) as {
    sha256: string;
    primaryFlueTop: [number, number, number];
    flueTops: [number, number, number][];
    furnitureObstacles: Array<{ name: string; min: number[]; max: number[] }>;
  };
  const chairEvents = JSON.parse(
    fs.readFileSync(path.join(modelsRoot, 'animations/Odysseus-ChairRelax.events.json'), 'utf8')
  ) as {
    chairRelaxRevision: number;
    innSha256: string;
    clips: Array<{ name: string; duration: number; events: Array<{ event: string; timeSec: number }> }>;
  };

  // 1. Single centered chimney flue aligned directly above the parlor fireplace [0, 0.62, -3.27]
  assert.equal(innMeta.flueTops.length, 1, 'The Sun & Owl must have exactly ONE chimney flue');
  assert.deepEqual(innMeta.primaryFlueTop, [...ABBEYFORD_VILLAGE_INN.primaryFlueTopLocal]);
  assert.equal(innMeta.primaryFlueTop[0], ABBEYFORD_VILLAGE_INN.hearthFireAnchorLocal[0]);
  assert.equal(innMeta.primaryFlueTop[2], ABBEYFORD_VILLAGE_INN.hearthFireAnchorLocal[2]);

  // 2. Paired Inn & ChairRelax Revision 2 manifests match SHA-256 and exact runtime clip timings
  assert.equal(chairEvents.chairRelaxRevision, 2);
  assert.equal(chairEvents.innSha256, innMeta.sha256, 'ChairRelax events innSha256 must match installed Inn GLB');
  const sitClip = chairEvents.clips.find((c) => c.name === 'ChairSitDown')!;
  const idleClip = chairEvents.clips.find((c) => c.name === 'ChairSitRelaxIdle')!;
  const standClip = chairEvents.clips.find((c) => c.name === 'ChairStandUp')!;
  assert.equal(ABBEYFORD_VILLAGE_INN.readingArmchairSit.sitDownDurationSec, sitClip.duration);
  assert.equal(ABBEYFORD_VILLAGE_INN.readingArmchairSit.relaxLoopDurationSec, idleClip.duration);
  assert.equal(ABBEYFORD_VILLAGE_INN.readingArmchairSit.standUpDurationSec, standClip.duration);
  const settleEv = sitClip.events.find((e) => e.event === 'cushionSettle')!;
  const sighEv = idleClip.events.find((e) => e.event === 'sigh')!;
  assert.ok(Math.abs(ABBEYFORD_VILLAGE_INN.readingArmchairSit.cushionSettleEventSec - settleEv.timeSec) < 1e-6);
  assert.ok(Math.abs(ABBEYFORD_VILLAGE_INN.readingArmchairSit.sighEventSec - sighEv.timeSec) < 1e-6);

  // 3. ReadingFootstool is solid during normal walking AND stays solid during ignoreReadingArmchair without displacing sit mark
  assert.equal(ABBEYFORD_VILLAGE_INN.furnitureObstaclesLocal.length, 7);
  assert.ok(innMeta.furnitureObstacles.some((f) => f.name === 'ReadingFootstool'));
  const footstoolCenterWorld = villageInnLocalToWorld(3.853, 2.168);
  const footstoolBlockedFree = clampInsideVillageInnIfApplicable(footstoolCenterWorld.x, footstoolCenterWorld.z, {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
    ignoreReadingArmchair: false,
  });
  const footstoolBlockedExit = clampInsideVillageInnIfApplicable(footstoolCenterWorld.x, footstoolCenterWorld.z, {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
    ignoreReadingArmchair: true,
  });
  assert.ok(footstoolBlockedFree && footstoolBlockedExit);
  assert.ok(
    Math.hypot(footstoolBlockedFree.x - footstoolCenterWorld.x, footstoolBlockedFree.z - footstoolCenterWorld.z) > 0.5,
    'Free walking must deflect cleanly around ReadingFootstool'
  );
  assert.ok(
    Math.hypot(footstoolBlockedExit.x - footstoolCenterWorld.x, footstoolBlockedExit.z - footstoolCenterWorld.z) > 0.25,
    'ReadingFootstool upholstery must stay solid even while stepping clear after stand-up'
  );

  // 4. bindChairRelaxClips preserves authored Revision 2 Spine/Head/Mantle quaternions verbatim (skips legacy v1 correction)
  const deg = Math.PI / 180;
  const qFromDeg = (x: number, y: number, z: number): [number, number, number, number] => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x * deg, y * deg, z * deg, 'XYZ'));
    return [q.x, q.y, q.z, q.w];
  };
  const v2Clip = new THREE.AnimationClip('ChairSitRelaxIdle', 8.0, [
    new THREE.QuaternionKeyframeTrack(
      'Head.quaternion',
      [0, 2.233, 8.0],
      [...qFromDeg(1.2, 0, 0), ...qFromDeg(-6.6, 2.8, 2.1), ...qFromDeg(1.2, 0, 0)]
    ),
  ]);
  const [boundV2] = bindChairRelaxClips(
    {
      animations: [v2Clip],
      userData: { chairRelaxRevision: 2, chairMorphTracks: {} },
    },
    new THREE.Group()
  );
  const origTrack = v2Clip.tracks[0];
  const boundTrack = boundV2.tracks[0];
  for (let i = 0; i < origTrack.values.length; i++) {
    assert.ok(
      Math.abs(boundTrack.values[i] - origTrack.values[i]) < 1e-6,
      `Revision 2 Head quaternion track index ${i} must remain completely unmodified`
    );
  }
});

test('Sun & Owl ReadingArmchair stand-up east-window walkout never snags and interior Door CTA stays near doorway', () => {
  const standPose = computeVillageInnArmchairSitPose();
  const innOpts = {
    innReady: true,
    innDoorOpen01: 0,
    innDoorMoving: false,
    clusterLoaded: true,
    propsLoaded: true,
    ignoreReadingArmchair: false,
  };

  // 1. Interior door CTA must NOT appear across the room beside the ReadingArmchair sit/stand spot
  const doorAtChair = evaluateVillageInnDoorProximity(standPose.sitX, standPose.sitZ, true);
  assert.equal(
    doorAtChair.near,
    false,
    'Open/Close Inn Door CTA must not trigger from the ReadingArmchair side of The Sun & Owl'
  );
  const nearDoorInside = villageInnLocalToWorld(0.1, 2.25);
  const doorAtThreshold = evaluateVillageInnDoorProximity(nearDoorInside.x, nearDoorInside.z, true);
  assert.equal(doorAtThreshold.near, true, 'Interior Door CTA must still trigger when standing right by the front door');
  assert.equal(doorAtThreshold.side, 'inside');

  // 2. Multi-step walk from east window pocket (lx=5.30, lz=2.35) through east aisle past Footstool & TrestleTable back to parlor center (0, 0)
  const waypoints: ReadonlyArray<readonly [number, number]> = [
    [5.3, 2.35],
    [4.68, 2.1],
    [4.68, 1.4],
    [3.4, 1.2],
    [1.8, 0.8],
    [0.0, 0.0],
  ];
  let cur = villageInnLocalToWorld(waypoints[0][0], waypoints[0][1]);
  for (let w = 1; w < waypoints.length; w++) {
    const tgt = villageInnLocalToWorld(waypoints[w][0], waypoints[w][1]);
    for (let s = 1; s <= 12; s++) {
      const nx = cur.x + (tgt.x - cur.x) * (1 / (13 - s));
      const nz = cur.z + (tgt.z - cur.z) * (1 / (13 - s));
      const clamped = clampInsideVillageInnIfApplicable(nx, nz, innOpts);
      assert.ok(clamped !== null, 'Walkout must stay inside The Sun & Owl');
      cur = clamped;
    }
  }
  const endLocal = worldToVillageInnLocal(cur.x, cur.z);
  assert.ok(
    Math.hypot(endLocal.lx, endLocal.lz) < 0.35,
    `Odysseus must walk unobstructed from east window back to parlor center (ended at lx=${endLocal.lx.toFixed(2)}, lz=${endLocal.lz.toFixed(2)})`
  );
});

test('Walkable flat Cotswold stepping-stone fords carry Odysseus dry-footed across both West and East brook crossings', () => {
  assert.equal(ABBEY_VALLEY_STEPPING_FORDS.length, 2, 'Expected both West Cottage and East Orchard stepping-stone fords');
  for (const ford of ABBEY_VALLEY_STEPPING_FORDS) {
    assert.equal(ford.stones.length, 7, `${ford.id} should span bank-to-bank with 7 broad flat stepping slabs`);
    for (let dz = -2.2; dz <= 2.2; dz += 0.35) {
      const x = ford.centerX;
      const z = ford.centerZ + dz;
      const fordSample = sampleAbbeyBrookSteppingFord(x, z);
      assert.equal(fordSample.onFord, true, `${ford.id} must register onFord at dz=${dz.toFixed(2)}`);

      const surf = sampleAbbeyValleySurface(x, z);
      const waterY = sampleCotswoldBrookWaterY(x);
      assert.equal(surf.surface, 'flagstone', `${ford.id} must report solid stone footsteps`);
      assert.ok(
        surf.y > waterY + 0.05,
        `${ford.id} top surface (${surf.y.toFixed(3)}) must stay dry above brook waterline (${waterY.toFixed(3)})`
      );

      const walked = clampToAbbeyValleyWalkable(x, z, { villageClusterMounted: true, villagePropsMounted: true });
      assert.ok(
        Math.hypot(walked.x - x, walked.z - z) < 0.25,
        `${ford.id} must remain walkable across mid-stream without brook repulsion at dz=${dz.toFixed(2)}`
      );
      assert.equal(classifyAbbeyValleyRegion(x, z), 'brook-stepping-stones');
    }
  }
});

test('West Strawberry Meadow gateway is walkable while scalloped tilled-soil bed remains a solid perimeter collider', () => {
  const opts = { villageClusterMounted: true, villagePropsMounted: true };
  // Step west out of South Gravel Lane through the z=100 dry-stone gateway into West Strawberry Meadow
  for (let x = getSouthLaneCenterX(100.0); x >= -14.0; x -= 1.0) {
    const z = 100.0;
    if (isInsideStrawberryPatch(x, z, 0.5)) continue;
    const clamped = clampToAbbeyValleyWalkable(x, z, opts);
    assert.ok(
      Math.hypot(clamped.x - x, clamped.z - z) < 0.6,
      `Strawberry Patch gateway & meadow rim at (${x.toFixed(1)}, ${z}) must be walkable (got ${clamped.x.toFixed(2)}, ${clamped.z.toFixed(2)})`
    );
  }
  // Attempting to step inside the tilled strawberry soil bed deflects cleanly outside the scalloped edge
  const bedRes = clampToAbbeyValleyWalkable(-3.85, 99.75, opts);
  assert.equal(
    isInsideStrawberryPatch(bedRes.x, bedRes.z, 0.3),
    false,
    `Odysseus must be deflected cleanly outside the scalloped strawberry soil bed (got ${bedRes.x.toFixed(2)}, ${bedRes.z.toFixed(2)})`
  );
  assert.equal(classifyAbbeyValleyRegion(-12.0, 100.0), 'strawberry-patch');
});

test('East Apple Orchard & Sunflower Meadow routes are walkable, sample rolling grass, deflect orchard trunks/props/walls, and widen camera guard', () => {
  const opts = { villageClusterMounted: true, villagePropsMounted: true };

  // 1. SE cross-pasture dry-stone wall gateway at (x≈22.6, z≈56.3) opens cleanly between East Brook Pasture & East Apple Orchard
  const gateWalk = clampToAbbeyValleyWalkable(22.6, 56.3, opts);
  assert.ok(
    Math.hypot(gateWalk.x - 22.6, gateWalk.z - 56.3) < 0.25,
    `SE pasture wall gateway must allow clean passage into East Apple Orchard (got ${gateWalk.x.toFixed(2)}, ${gateWalk.z.toFixed(2)})`
  );
  // Solid wall section west of the gateway at (x=15.0, z=54.9) must deflect Odysseus off the stone wall
  const wallHit = clampToAbbeyValleyWalkable(15.0, 54.9, opts);
  assert.ok(
    Math.hypot(wallHit.x - 15.0, wallHit.z - 54.9) >= 0.65,
    'SE cross-pasture dry-stone wall must remain solid away from the gateway'
  );

  // 2. East Apple Orchard samples rolling countryside grass (NOT y=0 courtyard flagstone!) and classifies as apple-orchard
  const orchardSurf = sampleAbbeyValleySurface(44.0, 10.0);
  assert.equal(orchardSurf.surface, 'grass', 'East Apple Orchard must sample countryside grass, never courtyard flagstone');
  assert.ok(
    Math.abs(orchardSurf.y - getOuterCountrysideY(44.0, 10.0)) < 0.02,
    'East Apple Orchard ground elevation must match rolling Cotswold countryside terrain'
  );
  assert.equal(classifyAbbeyValleyRegion(44.0, 10.0), 'apple-orchard');
  assert.equal(classifyAbbeyValleyRegion(24.0, 104.0), 'sunflower-meadow');

  // 3. Every orchard tree trunk and major harvest prop has an active solid collider in OUTER_WALKABLE_TREE_COLLIDERS
  for (const tree of ORCHARD_TREE_COORDS) {
    const hasCollider = OUTER_WALKABLE_TREE_COLLIDERS.some((c) => Math.hypot(c.x - tree.x, c.z - tree.z) < 0.25);
    assert.equal(hasCollider, true, `Orchard tree at (${tree.x}, ${tree.z}) must have a solid trunk collider`);
  }
  const cart = ORCHARD_HARVEST_PROP_PLACEMENTS.find((p) => p.kind === 'OrchardHandcart');
  assert.ok(cart, 'Expected OrchardHandcart placement');
  const cartWalk = clampToAbbeyValleyWalkable(cart.x, cart.z, opts);
  assert.ok(
    Math.hypot(cartWalk.x - cart.x, cartWalk.z - cart.z) >= 0.9,
    'OrchardHandcart must deflect Odysseus cleanly outside its wooden frame'
  );

  // 4. Camera guard allows orbiting freely across the East Apple Orchard up to x=72
  const camOrchard = applyAbbeyValleyCameraGuard(66.0, orchardSurf.y + 4.5, 10.0, 56.0, 10.0, opts);
  assert.ok(camOrchard.x >= 65.5 && camOrchard.x <= 72.0, `Camera guard must allow East Orchard orbit (got x=${camOrchard.x.toFixed(2)})`);

  // 5. village-lychgate HUD label is scoped strictly to the Lychgate arch (not wide west/east meadows)
  assert.equal(classifyAbbeyValleyRegion(9.5, 128.0), 'village-lychgate');
  assert.notEqual(classifyAbbeyValleyRegion(-10.0, 128.0), 'village-lychgate');
  assert.notEqual(classifyAbbeyValleyRegion(28.0, 128.0), 'village-lychgate');
});

test('All distant outer countryside trees stay safely in front of the innermost hill ridge cylinder (r=178 m)', () => {
  for (const t of OUTER_COUNTRYSIDE_TREES) {
    const distFromHillCenter = Math.hypot(t.x - 4, t.z - 62);
    assert.ok(
      distFromHillCenter <= 124.0,
      `Outer countryside tree (${t.kind} at ${t.x}, ${t.z}) is ${distFromHillCenter.toFixed(1)}m from hill center (must be <= 124m for 54m+ hill-ridge clearance)`
    );
  }
});





