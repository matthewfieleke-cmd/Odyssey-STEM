import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import {
  ABBEY_VALLEY_BENCHES,
  ABBEY_VALLEY_BRIDGE,
  ABBEY_VALLEY_BROOK_SAFE_HALF_Z,
  ABBEY_VALLEY_COTTAGE,
  ABBEY_VALLEY_COTTAGE_DOOR_SWEEP,
  ABBEY_VALLEY_FORK,
  ABBEY_VALLEY_MAX_Z,
  ABBEY_VALLEY_PASTURE_GATES,
  BROOK_COTTAGE_RUG,
  COTTAGE_FOOTPATH_WAYPOINTS,
  abbeyBridgeLocalToWorld,
  abbeyCottageLocalToWorld,
  applyAbbeyValleyCameraGuard,
  clampToAbbeyValleyWalkable,
  classifyAbbeyValleyRegion,
  computeSafeCottageDoorStandPos,
  computeValleyBenchSitPose,
  evaluateCottageDoorProximity,
  findNearestValleyBench,
  getAbbeyBridgeInnerHalfWidthZ,
  getOuterCountrysideY,
  getOuterMeadowBrookZ,
  getSouthLaneCenterX,
  isInsideBrookCottageFootprint,
  isInsideBrookCottageRug,
  isInsideCottageDoorSweepArc,
  isNearCottageFootpath,
  isWithinSouthGatePassageX,
  sampleAbbeyBridgeDeckLocalY,
  sampleAbbeyBrookSteppingFord,
  sampleAbbeyValleySurface,
  sampleBridgeBrookWaterY,
  worldToAbbeyBridgeLocal,
  worldToAbbeyCottageLocal,
} from './abbeyValleyMath';
import {
  SOUTH_GATE_LEAF_SWING_DURATION_SEC,
  sampleHeavyIronGateSwing01,
} from './southGatePlaybackRuntime';
import {
  parseBridgeMetaJson,
  parseCottageMetaJson,
  parseValleyPropsMetaJson,
} from './abbeyValleyRuntime';
import { createGreatHallCourtyardStageAssembly } from './greatHallCourtyardGeometry';
import {
  COURTYARD_SOUTH_WALL_Z,
  COURTYARD_WALK_MAX_Z,
  clampToGreatHallCourtyard,
  computeGreatHallGroundCameraSpringArmT,
} from './greatHallCourtyardMath';
import {
  HALL_MIN_Z,
  clampToGreatHallWalkable,
  createGreatHallNavigationState,
  stepGreatHallState,
} from './greatHallMath';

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

test('Locked South Gate keeps COURTYARD_WALK_MAX_Z 100% solid while unlocked South Gate enables smooth two-way valley traversal', () => {
  // 1. Locked gate: courtyard boundary strictly enforces COURTYARD_WALK_MAX_Z = 37.04
  const lockedCourt = clampToGreatHallCourtyard(0, 42.0, 1, 'left', null, false);
  assert.equal(lockedCourt.z, COURTYARD_WALK_MAX_Z);
  assert.equal(lockedCourt.enteredValley, false);

  const lockedWalk = clampToGreatHallWalkable(0, 42.0, 'courtyard', 0, 1, 'left', null, false);
  assert.equal(lockedWalk.floorLevel, 'courtyard');
  assert.equal(lockedWalk.z, COURTYARD_WALK_MAX_Z);
  assert.equal(lockedWalk.y, 0);

  // 2. Open gate: approach corridor (36.79..38.90) walks freely past 37.04, and crossing gate plane (z >= 38.90) enters valley
  const approachGate = clampToGreatHallCourtyard(0.4, 38.6, 1, 'left', null, true);
  assert.equal(approachGate.z, 38.6);
  assert.equal(approachGate.enteredValley, false);

  const openCourt = clampToGreatHallCourtyard(0.4, 39.1, 1, 'left', null, true);
  assert.equal(openCourt.enteredValley, true);
  assert.equal(isWithinSouthGatePassageX(0.4), true);

  const stepIntoValley = clampToGreatHallWalkable(0.4, 39.6, 'courtyard', 0, 1, 'left', null, true);
  assert.equal(stepIntoValley.floorLevel, 'valley');
  assert.ok(stepIntoValley.z >= 39.0);
  assert.ok(Math.abs(stepIntoValley.y) < 0.15, `threshold elevation should stay near 0m (got ${stepIntoValley.y})`);

  // 3. Open gate: flanking South abbey boundary walls outside gate aperture stay strictly solid!
  const flankWall = clampToGreatHallCourtyard(6.0, 41.0, 1, 'left', null, true);
  assert.equal(flankWall.enteredValley, false);
  assert.equal(flankWall.z, COURTYARD_WALK_MAX_Z);

  // 4. Two-way return: stepping north back through open gate transitions valley -> courtyard cleanly
  const backToCourt = clampToGreatHallWalkable(0.2, 37.4, 'valley', 0, 1, 'left', null, true);
  assert.equal(backToCourt.floorLevel, 'courtyard');
  assert.equal(backToCourt.y, 0);
  assert.ok(backToCourt.z <= COURTYARD_SOUTH_WALL_Z);
});

test('South Gravel Lane and Stone Brook Bridge have continuous elevation, <= 14 deg bridge slope, brook clearance, and exact meta.json deckSamples interpolation', () => {
  const brookWaterWorldY = ABBEY_VALLEY_BRIDGE.baseY + 0.34;
  const crownWorldY = ABBEY_VALLEY_BRIDGE.baseY + sampleAbbeyBridgeDeckLocalY(0);
  assert.ok(
    crownWorldY - brookWaterWorldY >= 0.6,
    `Bridge crown (${crownWorldY.toFixed(3)}) must clear brook water (${brookWaterWorldY.toFixed(3)}) by >= 0.60m`
  );

  // Check analytic bridge deck slope stays <= 14 deg everywhere across [-5.5, +5.5]
  let maxBridgeSlopeDeg = 0;
  for (let lx = -ABBEY_VALLEY_BRIDGE.halfSpanX; lx < ABBEY_VALLEY_BRIDGE.halfSpanX - 0.05; lx += 0.1) {
    const y0 = sampleAbbeyBridgeDeckLocalY(lx);
    const y1 = sampleAbbeyBridgeDeckLocalY(lx + 0.1);
    const slopeDeg = (Math.atan2(Math.abs(y1 - y0), 0.1) * 180) / Math.PI;
    if (slopeDeg > maxBridgeSlopeDeg) maxBridgeSlopeDeg = slopeDeg;
  }
  assert.ok(
    maxBridgeSlopeDeg <= 14.0,
    `Analytic bridge deck max slope must stay <= 14.0 deg (got ${maxBridgeSlopeDeg.toFixed(2)} deg)`
  );

  // Walk entire South Lane from South Gate (Z = 39.5) across the bridge all the way to South Meadow Vista (Z = 108.0)
  let prevPos: { x: number; y: number; z: number } | null = null;
  let sawBridge = false;
  let sawSouthMeadow = false;
  let maxStepDy = 0;
  for (let z = 39.5; z <= ABBEY_VALLEY_MAX_Z; z += 0.25) {
    const laneX = getSouthLaneCenterX(z);
    const res = clampToAbbeyValleyWalkable(laneX, z);
    assert.equal(res.returnedToCourtyard, false);
    assert.ok(
      Math.hypot(res.x - laneX, res.z - z) <= 0.65,
      `Lane centerline at z=${z} must walk cleanly without snagging (clamped to ${res.x.toFixed(2)}, ${res.z.toFixed(2)})`
    );
    if (res.onBridge) sawBridge = true;
    if (classifyAbbeyValleyRegion(res.x, res.z) === 'south-meadow') sawSouthMeadow = true;
    if (prevPos) {
      const dy = Math.abs(res.y - prevPos.y);
      if (dy > maxStepDy) maxStepDy = dy;
    }
    prevPos = res;
  }
  assert.equal(sawBridge, true, 'Walking South Lane must cross the Stone Brook Bridge');
  assert.equal(sawSouthMeadow, true, 'Walking past the bridge must reach South Meadow Vista');
  assert.ok(
    maxStepDy < 0.08,
    `Elevation across South Lane & bridge ramps must be smooth with zero sudden steps (max dy=${maxStepDy.toFixed(4)}m per 0.25m)`
  );

  // Custom deckSamples from WalkableCotswoldBridge.meta.json override analytic curve accurately
  const customSamples = [
    { x: -5.5, y: 0.4 },
    { x: 0.0, y: 1.4 },
    { x: 5.5, y: 0.6 },
  ];
  assert.ok(Math.abs(sampleAbbeyBridgeDeckLocalY(-2.75, customSamples) - 0.9) < 1e-6);
  assert.ok(Math.abs(sampleAbbeyBridgeDeckLocalY(2.75, customSamples) - 1.0) < 1e-6);
});

test('Bridge parapets deflect lateral steps cleanly and hard brook guard prevents wading off-bridge', () => {
  // Trying to push sideways into either bridge crown parapet (lx=0, lz=±2.8, >1.1 m past inner parapet face)
  // must clamp strictly inside the inner parapet face without jumping out into the flanking valley meadows
  for (const lateralLz of [2.8, -2.8]) {
    const offSide = abbeyBridgeLocalToWorld(0, lateralLz);
    const clampedBridge = clampToAbbeyValleyWalkable(offSide.x, offSide.z);
    const localBack = worldToAbbeyBridgeLocal(clampedBridge.x, clampedBridge.z);
    const maxAllowedLz =
      getAbbeyBridgeInnerHalfWidthZ(localBack.lx) - ABBEY_VALLEY_BRIDGE.actorParapetMarginM;
    assert.ok(
      Math.abs(localBack.lz) <= maxAllowedLz + 0.02,
      `Bridge parapet (lz=${lateralLz}) must keep Odysseus <= ${maxAllowedLz.toFixed(2)}m from centerline (got ${localBack.lz.toFixed(2)}m)`
    );
    assert.equal(clampedBridge.onBridge, true);
  }

  // Trying to wade directly into brook off the bridge & off the stepping-stone fords must keep >= ABBEY_VALLEY_BROOK_SAFE_HALF_Z
  for (const testX of [-22.0, -16.0, -12.0, -4.0, 0.0, 14.0, 16.0]) {
    const brookZ = getOuterMeadowBrookZ(testX);
    const res = clampToAbbeyValleyWalkable(testX, brookZ);
    const resBrookZ = getOuterMeadowBrookZ(res.x);
    const onFord = sampleAbbeyBrookSteppingFord(res.x, res.z).onFord;
    if (!res.onBridge && !onFord) {
      assert.ok(
        Math.abs(res.z - resBrookZ) >= ABBEY_VALLEY_BROOK_SAFE_HALF_Z - 0.02,
        `Off-bridge position at x=${testX} must stay >= ${ABBEY_VALLEY_BROOK_SAFE_HALF_Z}m clear of brook (got ${Math.abs(res.z - resBrookZ).toFixed(2)}m)`
      );
    }
  }

  // Confirm the West stepping-stone ford at x=-8.0 intentionally lets Odysseus stand dry-footed on flagstone
  const fordBrookZ = getOuterMeadowBrookZ(-8.0);
  const fordRes = clampToAbbeyValleyWalkable(-8.0, fordBrookZ);
  assert.equal(sampleAbbeyBrookSteppingFord(fordRes.x, fordRes.z).onFord, true);
  assert.equal(fordRes.surface, 'flagstone');
});

test('Cottage footpath fork, 360-deg cottage exterior, closed/open oak door, interior floor, and trail prop colliders all behave cleanly', () => {
  // 1. Every walkable cottage footpath waypoint up to the front door approach is cleanly unobstructed
  for (let i = 0; i < COTTAGE_FOOTPATH_WAYPOINTS.length - 1; i++) {
    const [wx, wz] = COTTAGE_FOOTPATH_WAYPOINTS[i];
    assert.equal(isNearCottageFootpath(wx, wz, 0.1), true);
    const res = clampToAbbeyValleyWalkable(wx, wz);
    assert.ok(
      Math.hypot(res.x - wx, res.z - wz) <= 0.35,
      `Footpath waypoint #${i} (${wx}, ${wz}) must walk cleanly without obstruction`
    );
  }
  // And the final outer sill waypoint passes straight onto the cottage threshold once the oak door opens!
  const [sillWx, sillWz] = COTTAGE_FOOTPATH_WAYPOINTS[COTTAGE_FOOTPATH_WAYPOINTS.length - 1]!;
  const sillOpenRes = clampToAbbeyValleyWalkable(sillWx, sillWz, {
    cottageInteriorReady: true,
    cottageDoorOpen01: 1,
  });
  assert.ok(Math.hypot(sillOpenRes.x - sillWx, sillOpenRes.z - sillWz) <= 0.2);

  // 2. While cottage hero GLB is NOT loaded, cottage exterior stays 100% solid and door proximity stays false
  const cottageCenter = { x: ABBEY_VALLEY_COTTAGE.centerX, z: ABBEY_VALLEY_COTTAGE.centerZ };
  const blockedProxy = clampToAbbeyValleyWalkable(cottageCenter.x, cottageCenter.z, {
    cottageInteriorReady: false,
  });
  const blockedLocal = worldToAbbeyCottageLocal(blockedProxy.x, blockedProxy.z);
  assert.ok(
    Math.abs(blockedLocal.lx) >= ABBEY_VALLEY_COTTAGE.exteriorHalfX + 0.6 ||
      Math.abs(blockedLocal.lz) >= ABBEY_VALLEY_COTTAGE.exteriorHalfZ + 0.6,
    'Sealed cottage exterior must deflect Odysseus cleanly outside masonry footprint'
  );
  assert.equal(
    evaluateCottageDoorProximity(cottageCenter.x, cottageCenter.z + 4.3, false).near,
    false
  );

  // 3. When hero cottage GLB IS loaded but door is CLOSED, porch detects near=true while wall stays solid
  const porchWorld = abbeyCottageLocalToWorld(
    ABBEY_VALLEY_COTTAGE.porchApproachLocal.x,
    ABBEY_VALLEY_COTTAGE.porchApproachLocal.z
  );
  const proxOutside = evaluateCottageDoorProximity(porchWorld.x, porchWorld.z, true);
  assert.equal(proxOutside.near, true);
  assert.equal(proxOutside.side, 'outside');

  const pushClosedWall = abbeyCottageLocalToWorld(0, 3.35);
  const closedRes = clampToAbbeyValleyWalkable(pushClosedWall.x, pushClosedWall.z, {
    cottageInteriorReady: true,
    cottageDoorOpen01: 0,
  });
  assert.equal(closedRes.insideCottage, false, 'Closed cottage door must block entry');

  // 4. When hero cottage GLB IS loaded and door is OPEN, walking through doorway enters flat interior floor & respects furniture
  const openOpts = {
    cottageInteriorReady: true,
    cottageDoorOpen01: 1,
    cottageFurnitureObstacles: [{ minX: -1.0, maxX: 1.0, minZ: -1.0, maxZ: 1.0 }],
  };
  for (let lz = 4.35; lz >= 1.6; lz -= 0.35) {
    const stepWorld = abbeyCottageLocalToWorld(0, lz);
    const stepRes = clampToAbbeyValleyWalkable(stepWorld.x, stepWorld.z, openOpts);
    const backLocal = worldToAbbeyCottageLocal(stepRes.x, stepRes.z);
    assert.ok(
      Math.abs(backLocal.lz - lz) <= 0.15,
      `Open cottage doorway must pass smoothly at lz=${lz.toFixed(2)} (got ${backLocal.lz.toFixed(2)})`
    );
  }
  const interiorPoint = abbeyCottageLocalToWorld(2.2, 0.5);
  const insideRes = clampToAbbeyValleyWalkable(interiorPoint.x, interiorPoint.z, openOpts);
  assert.equal(insideRes.insideCottage, true);
  assert.equal(insideRes.surface, 'cottage-floor');
  assert.equal(insideRes.y, ABBEY_VALLEY_COTTAGE.baseY);
  assert.equal(classifyAbbeyValleyRegion(insideRes.x, insideRes.z, openOpts), 'brook-cottage-interior');

  // Furniture obstacle inside room deflects Odysseus cleanly
  const intoTable = abbeyCottageLocalToWorld(0.1, 0.1);
  const deflectedTable = clampToAbbeyValleyWalkable(intoTable.x, intoTable.z, openOpts);
  const deflectedTableLocal = worldToAbbeyCottageLocal(deflectedTable.x, deflectedTable.z);
  assert.ok(
    Math.abs(deflectedTableLocal.lx) >= 1.35 || Math.abs(deflectedTableLocal.lz) >= 1.35,
    'Interior furniture collider must deflect Odysseus outside obstacle margin'
  );

  // 5. Outdoor valley trail props deflect cleanly when mounted
  const wellHit = clampToAbbeyValleyWalkable(
    ABBEY_VALLEY_FORK.cottageWellPos[0],
    ABBEY_VALLEY_FORK.cottageWellPos[1],
    { valleyPropsMounted: true }
  );
  assert.ok(
    Math.hypot(
      wellHit.x - ABBEY_VALLEY_FORK.cottageWellPos[0],
      wellHit.z - ABBEY_VALLEY_FORK.cottageWellPos[1]
    ) >= ABBEY_VALLEY_FORK.cottageWellRadiusM - 0.02
  );
  const bench0 = ABBEY_VALLEY_BENCHES[0];
  const benchHit = clampToAbbeyValleyWalkable(bench0.x, bench0.z, { valleyPropsMounted: true });
  assert.ok(Math.hypot(benchHit.x - bench0.x, benchHit.z - bench0.z) >= bench0.halfDepthM + 0.44);
});

test('Camera spring-arm tracks smoothly across open South Gate and valley camera guard preserves negative cottage elevations & indoor ceiling clearance', () => {
  // 1. Open South Gate corridor allows camera seamlessly from courtyard (z=36) to valley (z=42) without wall snap
  const openCam = computeGreatHallGroundCameraSpringArmT({
    pivotX: 0,
    pivotY: 1.8,
    pivotZ: 36.2,
    rawCamX: 0,
    rawCamY: 2.0,
    rawCamZ: 42.0,
    onCourtyard: true,
    maxInteriorAbsX: 11.4,
    hallMinZ: HALL_MIN_Z,
    doorOpen01: 1,
    activeLeaf: 'left',
    southGateOpen: true,
    inValley: true,
  });
  assert.equal(openCam.inSouthGateCorridor, true);
  assert.equal(openCam.tHit, 1, 'Camera ray through open South Gate aperture must not hit an invisible wall');

  // 2. Flanking South boundary wall outside gate aperture STILL stops the camera solidly
  const flankCam = computeGreatHallGroundCameraSpringArmT({
    pivotX: 6.0,
    pivotY: 1.8,
    pivotZ: 36.0,
    rawCamX: 6.0,
    rawCamY: 2.0,
    rawCamZ: 43.0,
    onCourtyard: true,
    maxInteriorAbsX: 11.4,
    hallMinZ: HALL_MIN_Z,
    doorOpen01: 1,
    activeLeaf: 'left',
    southGateOpen: true,
    inValley: false,
  });
  assert.ok(flankCam.tHit < 0.85, `Flanking South abbey wall must keep camera blocked (got tHit=${flankCam.tHit})`);

  // 3. Negative Brook Cottage yard elevation (~-1.500m) is preserved natively by applyAbbeyValleyCameraGuard and stepGreatHallState
  const yardGroundY = getOuterCountrysideY(ABBEY_VALLEY_COTTAGE.centerX, ABBEY_VALLEY_COTTAGE.centerZ + 5.0);
  assert.ok(yardGroundY < -1.0, `Brook Cottage yard lies below courtyard grade (got ${yardGroundY.toFixed(3)}m)`);
  const guardedOutdoor = applyAbbeyValleyCameraGuard(
    ABBEY_VALLEY_COTTAGE.centerX,
    yardGroundY - 2.0,
    ABBEY_VALLEY_COTTAGE.centerZ + 5.0,
    ABBEY_VALLEY_COTTAGE.centerX,
    ABBEY_VALLEY_COTTAGE.centerZ + 4.4
  );
  const surfAtCam = sampleAbbeyValleySurface(guardedOutdoor.x, guardedOutdoor.z);
  assert.ok(
    guardedOutdoor.y >= surfAtCam.y + 0.41 && guardedOutdoor.y < 0.0,
    `Outdoor valley camera guard should sit just above negative valley terrain (${surfAtCam.y.toFixed(3)}m), got ${guardedOutdoor.y.toFixed(3)}m`
  );

  // 4. Inside Brook Cottage, camera clamps strictly within interior walls & ceiling
  const indoorsCam = applyAbbeyValleyCameraGuard(
    ABBEY_VALLEY_COTTAGE.centerX + 12.0,
    ABBEY_VALLEY_COTTAGE.baseY + 8.0,
    ABBEY_VALLEY_COTTAGE.centerZ + 12.0,
    ABBEY_VALLEY_COTTAGE.centerX,
    ABBEY_VALLEY_COTTAGE.centerZ,
    { cottageInteriorReady: true, cottageDoorOpen01: 1 }
  );
  const indoorsLocal = worldToAbbeyCottageLocal(indoorsCam.x, indoorsCam.z);
  assert.ok(
    Math.abs(indoorsLocal.lx) <= ABBEY_VALLEY_COTTAGE.defaultInteriorBounds.maxX &&
      Math.abs(indoorsLocal.lz) <= ABBEY_VALLEY_COTTAGE.defaultInteriorBounds.maxZ &&
      indoorsCam.y <= ABBEY_VALLEY_COTTAGE.baseY + 3.46,
    'Indoor Brook Cottage camera must stay strictly within room walls and ceiling'
  );

  // 5. Full stepGreatHallState on floorLevel='valley' at Brook Cottage yard keeps negative wizardY & low cameraY cleanly
  const state = createGreatHallNavigationState();
  state.floorLevel = 'valley';
  state.southGateOpen = true;
  state.entranceDoorOpen01 = 1;
  const porch = abbeyCottageLocalToWorld(0, 4.4);
  state.wizardX = porch.x;
  state.wizardZ = porch.z;
  state.wizardY = sampleAbbeyValleySurface(porch.x, porch.z).y;
  state.targetWizardX = porch.x;
  state.targetWizardZ = porch.z;
  let lastStep = stepGreatHallState(state, 1 / 60);
  for (let i = 0; i < 8; i++) {
    lastStep = stepGreatHallState(state, 1 / 60);
  }
  assert.equal(state.floorLevel, 'valley');
  assert.ok(
    state.wizardY < -0.8,
    `Odysseus at Brook Cottage yard should stand at negative valley grade (got ${state.wizardY.toFixed(3)}m)`
  );
  assert.ok(
    lastStep.camera.camY < 1.5 && lastStep.camera.camY > state.wizardY + 0.3,
    `Camera should follow negative valley grade smoothly (got ${lastStep.camera.camY.toFixed(3)}m)`
  );
});

test('Courtyard/Valley procedural stage keeps SouthGravelLane, BridgeSpan, CottageFootpath & Brook upward-wound and toggles BridgeSpan on hero bridge load', () => {
  const stubMat = new THREE.MeshBasicMaterial();
  const stage = createGreatHallCourtyardStageAssembly(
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
  const lane = stage.rootGroup.getObjectByName('SouthGravelLane') as THREE.Mesh | undefined;
  const bridgeSpan = stage.rootGroup.getObjectByName('SouthGravelLaneBridgeSpan') as THREE.Mesh | undefined;
  const footpath = stage.rootGroup.getObjectByName('CottageFootpath') as THREE.Mesh | undefined;
  const brook = stage.rootGroup.getObjectByName('CotswoldMeadowBrook') as THREE.Mesh | undefined;

  assert.ok(lane && lane.isMesh, 'SouthGravelLane mesh must exist');
  assert.ok(bridgeSpan && bridgeSpan.isMesh, 'SouthGravelLaneBridgeSpan mesh must exist');
  assert.ok(footpath && footpath.isMesh, 'CottageFootpath mesh must exist');
  assert.ok(brook && brook.isMesh, 'CotswoldMeadowBrook mesh must exist');

  assertAllMeshTrianglesUpward(lane, 'SouthGravelLane');
  assertAllMeshTrianglesUpward(bridgeSpan, 'SouthGravelLaneBridgeSpan');
  assertAllMeshTrianglesUpward(footpath, 'CottageFootpath');
  assertAllMeshTrianglesUpward(brook, 'CotswoldMeadowBrook');

  assert.equal(bridgeSpan.visible, true);
  stage.setHeroBridgeLoaded(true);
  assert.equal(bridgeSpan.visible, false, 'Hero bridge mount must hide overlapping procedural bridge road span');
  assert.equal(lane.visible, true);
  assert.equal(footpath.visible, true);
  stage.setHeroBridgeLoaded(false);
  assert.equal(bridgeSpan.visible, true, 'Hero bridge unload must restore procedural bridge road span');
  stage.dispose();
  stubMat.dispose();
});

test('Phase 2 .meta.json manifest parsers validate well-formed payloads and degrade gracefully on malformed inputs', () => {
  const validCottage = parseCottageMetaJson({
    interiorBounds: { minX: -4.8, maxX: 4.8, minZ: -2.7, maxZ: 2.7 },
    furnitureObstacles: [
      { minX: -1.2, maxX: 1.2, minZ: -0.6, maxZ: 0.6 },
      { minX: 3, maxX: 1, minZ: 0, maxZ: 2 }, // inverted -> ignored
    ],
    door: { closedAngleRad: 0.02, openAngleRad: 1.65 },
  });
  assert.deepEqual(validCottage.interiorBounds, { minX: -4.8, maxX: 4.8, minZ: -2.7, maxZ: 2.7 });
  assert.equal(validCottage.furnitureObstacles.length, 1);
  assert.equal(validCottage.doorClosedRad, 0.02);
  assert.equal(validCottage.doorOpenRad, 1.65);

  const fallbackCottage = parseCottageMetaJson(null);
  assert.deepEqual(fallbackCottage.interiorBounds, ABBEY_VALLEY_COTTAGE.defaultInteriorBounds);
  assert.equal(fallbackCottage.furnitureObstacles.length, 0);

  const validBridge = parseBridgeMetaJson({
    deckSamples: [
      { x: 5.5, y: 0.58 },
      { x: -5.5, y: 0.42 },
      { x: 0.0, y: 1.3 },
      { x: 'bad', y: 1.0 },
    ],
  });
  assert.deepEqual(validBridge.deckSamples, [
    { x: -5.5, y: 0.42 },
    { x: 0.0, y: 1.3 },
    { x: 5.5, y: 0.58 },
  ]);

  const validProps = parseValleyPropsMetaJson({ pastureGate: { openAngleRad: 1.52 } });
  assert.equal(validProps.pastureGateOpenRad, 1.52);

  const fallbackProps = parseValleyPropsMetaJson({ pastureGate: { openAngleRad: Number.NaN } });
  assert.ok(fallbackProps.pastureGateOpenRad > 1.4 && fallbackProps.pastureGateOpenRad < 1.6);
});

test('Delivered Phase 2 GLBs and .meta.json manifests verify SHA-256 integrity, exact deck/flare parity, -100 deg door swing, 6 cottage furniture obstacles, graded cottage/bridge cuts & dual pasture gates', () => {
  const dir = path.resolve(process.cwd(), 'public/assets/models/courtyard');
  const readJson = (name: string) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
  const sha256File = (name: string) =>
    crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, name))).digest('hex');

  // 1. All 3 GLBs match their manifest SHA-256 hashes cleanly
  const cottageRaw = readJson('CotswoldBrookCottage.meta.json');
  const bridgeRaw = readJson('WalkableCotswoldBridge.meta.json');
  const propsRaw = readJson('AbbeyValleyProps.meta.json');

  assert.equal(sha256File('CotswoldBrookCottage.glb'), cottageRaw.sha256);
  assert.equal(sha256File('WalkableCotswoldBridge.glb'), bridgeRaw.sha256);
  assert.equal(sha256File('AbbeyValleyProps.glb'), propsRaw.sha256);

  // 2. Delivered cottage manifest parses exact -100 deg outward door, interior bounds & all 6 furniture boxes
  const parsedCottage = parseCottageMetaJson(cottageRaw);
  assert.deepEqual(parsedCottage.interiorBounds, { minX: -5.06, maxX: 5.06, minZ: -2.53, maxZ: 2.53 });
  assert.equal(parsedCottage.furnitureObstacles.length, 6);
  assert.ok(Math.abs(parsedCottage.doorClosedRad) < 1e-6);
  assert.ok(Math.abs(parsedCottage.doorOpenRad - (-100 * Math.PI) / 180) < 1e-4);
  assert.ok(parsedCottage.doorPassRangeX[1] - parsedCottage.doorPassRangeX[0] >= 1.5);

  // 3. Delivered bridge manifest parses 45 deckSamples + 45 innerHalfWidthZ stations matching our analytic curves to < 1 mm!
  const parsedBridge = parseBridgeMetaJson(bridgeRaw);
  assert.equal(parsedBridge.deckSamples.length, 45);
  assert.equal(parsedBridge.innerHalfWidthSamples.length, 45);
  for (const s of parsedBridge.deckSamples) {
    const analyticY = sampleAbbeyBridgeDeckLocalY(s.x, null);
    assert.ok(
      Math.abs(analyticY - s.y) < 0.001,
      `Bridge deck analytic formula must match manifest sample at x=${s.x} within 1mm (got diff=${Math.abs(analyticY - s.y)})`
    );
  }
  for (const w of parsedBridge.innerHalfWidthSamples) {
    const analyticW = getAbbeyBridgeInnerHalfWidthZ(w.x, null);
    assert.ok(
      Math.abs(analyticW - w.z) < 0.001,
      `Bridge flare formula must match manifest sample at x=${w.x} within 1mm (got diff=${Math.abs(analyticW - w.z)})`
    );
  }

  // 4. Delivered props manifest parses exact +90 deg pasture gate open angle
  const parsedProps = parseValleyPropsMetaJson(propsRaw);
  assert.ok(Math.abs(parsedProps.pastureGateOpenRad - Math.PI * 0.5) < 1e-4);

  // 5. Graded terrain keeps soil <= -1.550m below Brook Cottage interior flagstones & joins porch sill cleanly at -1.500m
  for (const [lx, lz] of [
    [0, 0],
    [-4.5, -2.0],
    [4.5, -2.0],
    [-4.5, 2.0],
    [4.5, 2.0],
  ] as const) {
    const wp = abbeyCottageLocalToWorld(lx, lz);
    const groundY = getOuterCountrysideY(wp.x, wp.z);
    assert.ok(
      groundY <= ABBEY_VALLEY_COTTAGE.baseY - 0.05,
      `Terrain under cottage flagstones (${lx},${lz}) must sit >= 50mm below -1.500m (got ${groundY.toFixed(4)}m)`
    );
    assert.equal(isInsideBrookCottageFootprint(wp.x, wp.z), true);
  }
  const sillWorld = abbeyCottageLocalToWorld(0, 3.59);
  assert.ok(
    Math.abs(getOuterCountrysideY(sillWorld.x, sillWorld.z) - ABBEY_VALLEY_COTTAGE.baseY) < 0.02,
    'Porch sill apron must meet -1.500m grade cleanly'
  );

  // 6. Graded terrain cuts soil below BOTH bridge portals (no +19cm south hump!) & keeps brook level at 0.111m through arch
  for (const lx of [-5.5, 0, 5.5] as const) {
    const wp = abbeyBridgeLocalToWorld(lx, 0);
    const deckWorldY = ABBEY_VALLEY_BRIDGE.baseY + sampleAbbeyBridgeDeckLocalY(lx, parsedBridge.deckSamples);
    const groundUnder = getOuterCountrysideY(wp.x, wp.z);
    assert.ok(
      groundUnder <= deckWorldY - 0.05,
      `Graded terrain at bridge lx=${lx} (${groundUnder.toFixed(3)}m) must sit below BridgeRoadDeck (${deckWorldY.toFixed(3)}m)`
    );
  }
  const centerWaterY = sampleBridgeBrookWaterY(
    ABBEY_VALLEY_BRIDGE.centerX,
    ABBEY_VALLEY_BRIDGE.centerZ,
    -0.5
  );
  assert.ok(Math.abs(centerWaterY - ABBEY_VALLEY_BRIDGE.worldWaterY) < 1e-6);

  // 7. Walking straight through BOTH openable oak pasture gates passes smoothly without snagging on posts
  for (const gate of ABBEY_VALLEY_PASTURE_GATES) {
    const [gx, , gz] = gate.position;
    const res = clampToAbbeyValleyWalkable(gx, gz, { valleyPropsMounted: true });
    assert.ok(
      Math.hypot(res.x - gx, res.z - gz) <= 0.15,
      `Center of 3.20m pasture gate '${gate.id}' must pass cleanly unobstructed`
    );
  }
});

test('Heavy wrought-iron South Gate leaf swing envelope eases smoothly over 2.65s and matches PushSouthGate hand breakaway', () => {
  assert.ok(SOUTH_GATE_LEAF_SWING_DURATION_SEC >= 2.4 && SOUTH_GATE_LEAF_SWING_DURATION_SEC <= 3.0);
  assert.equal(sampleHeavyIronGateSwing01(-0.5), 0);
  assert.equal(sampleHeavyIronGateSwing01(0), 0);
  assert.equal(sampleHeavyIronGateSwing01(SOUTH_GATE_LEAF_SWING_DURATION_SEC), 1);
  assert.equal(sampleHeavyIronGateSwing01(SOUTH_GATE_LEAF_SWING_DURATION_SEC + 1), 1);

  // At pushRelease (t = 0.12s after pushContact), heavy breakaway stays gently near ~0.012 matching hand contact
  const atRelease = sampleHeavyIronGateSwing01(0.12);
  assert.ok(
    atRelease > 0.008 && atRelease < 0.02,
    `Heavy iron breakaway at 0.12s should stay near 0.012 (got ${atRelease.toFixed(4)})`
  );

  // Stately mid-swing: well under 55% open after 1.0s (no fast snap!) and strictly monotone across entire arc
  const atOneSec = sampleHeavyIronGateSwing01(1.0);
  assert.ok(atOneSec > 0.35 && atOneSec < 0.55, `Expected stately ~0.49 at 1.0s, got ${atOneSec.toFixed(3)}`);

  let prev = 0;
  for (let i = 1; i <= 50; i++) {
    const t = (i / 50) * SOUTH_GATE_LEAF_SWING_DURATION_SEC;
    const v = sampleHeavyIronGateSwing01(t);
    assert.ok(v >= prev && v <= 1, `Swing curve must be monotonically increasing at t=${t.toFixed(3)}`);
    prev = v;
  }
});

test('Brook Cottage outward -100° oak door detects sweep-arc overlap, computes safe stand stance, and deflects around moving & open leaves', () => {
  // 1. Standing right outside the closed oak door (porch stop at lz = 4.27) IS inside the outward door sweep arc!
  const porchClose = abbeyCottageLocalToWorld(0, 4.27);
  assert.equal(
    isInsideCottageDoorSweepArc(porchClose.x, porchClose.z),
    true,
    'Porch stop right outside closed cottage door must be flagged inside the outward -100° sweep arc'
  );

  // 2. Safe outdoor stand spot sits strictly OUTSIDE every door angle (0°..-100°) AND stays inside door prompt radius!
  const safeOutside = computeSafeCottageDoorStandPos(porchClose.x, porchClose.z);
  assert.equal(safeOutside.side, 'outside');
  assert.equal(
    isInsideCottageDoorSweepArc(safeOutside.x, safeOutside.z),
    false,
    'Safe outdoor stand spot must sit cleanly outside the outward oak door sweep radius'
  );
  const safeLocal = worldToAbbeyCottageLocal(safeOutside.x, safeOutside.z);
  const hingeDist = Math.hypot(
    safeLocal.lx - ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.hingeLocalX,
    safeLocal.lz - ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.hingeLocalZ
  );
  assert.ok(
    hingeDist >= ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.safeClearRadiusM + 0.15,
    `Safe outdoor stance must clear door hinge by >= 2.37m (got ${hingeDist.toFixed(3)}m)`
  );
  const proxAtSafe = evaluateCottageDoorProximity(safeOutside.x, safeOutside.z, true);
  assert.equal(proxAtSafe.near, true, 'Safe outdoor stand spot must remain inside cottage door interact radius');

  // 3. Standing right inside the threshold jamb triggers safe indoor step-back inside interior floor bounds
  const indoorJamb = abbeyCottageLocalToWorld(0, 2.50);
  assert.equal(isInsideCottageDoorSweepArc(indoorJamb.x, indoorJamb.z), true);
  const safeInside = computeSafeCottageDoorStandPos(indoorJamb.x, indoorJamb.z);
  assert.equal(safeInside.side, 'inside');
  assert.equal(isInsideCottageDoorSweepArc(safeInside.x, safeInside.z), false);

  // 4. While cottageDoorMoving === true, clampToAbbeyValleyWalkable actively pushes Odysseus out of the sweep disk!
  const clampedMoving = clampToAbbeyValleyWalkable(porchClose.x, porchClose.z, {
    cottageInteriorReady: true,
    cottageDoorOpen01: 0.45,
    cottageDoorMoving: true,
  });
  assert.equal(
    isInsideCottageDoorSweepArc(clampedMoving.x, clampedMoving.z),
    false,
    'Active door swing clamp must deflect Odysseus strictly outside the moving door sweep disk'
  );

  // 5. Once fully open (-100°), standing right inside the resting open oak panel gets deflected out while main doorway corridor stays open!
  const intoOpenLeaf = abbeyCottageLocalToWorld(-1.0, 4.45);
  const clampedLeaf = clampToAbbeyValleyWalkable(intoOpenLeaf.x, intoOpenLeaf.z, {
    cottageInteriorReady: true,
    cottageDoorOpen01: 1.0,
    cottageDoorMoving: false,
  });
  const clampedLeafLocal = worldToAbbeyCottageLocal(clampedLeaf.x, clampedLeaf.z);
  const leafBox = ABBEY_VALLEY_COTTAGE_DOOR_SWEEP.openLeafColliderLocal;
  assert.ok(
    clampedLeafLocal.lx <= leafBox.minX + 1e-4 ||
      clampedLeafLocal.lx >= leafBox.maxX - 1e-4 ||
      clampedLeafLocal.lz <= leafBox.minZ + 1e-4 ||
      clampedLeafLocal.lz >= leafBox.maxZ - 1e-4,
    'Resting open oak door leaf must deflect Odysseus rather than letting him walk through the panel'
  );
});

test('Abbey Valley polish pass: seamless cottage walk-out, 0.72m wall clearance, wool rug audio surface, OBB valley benches & sitting, fingerpost blade standoff, brook layers, and stay-at-South-Gate transition', () => {
  const openOpts = {
    cottageInteriorReady: true,
    cottageDoorOpen01: 1.0,
    cottageDoorMoving: false,
    valleyPropsMounted: true,
  };

  // 1. Incremental walk OUT of Brook Cottage (from interior center -> open doorway -> porch) never gets trapped!
  let cur = abbeyCottageLocalToWorld(0.0, 0.0);
  for (let step = 0; step < 30; step++) {
    const cl = worldToAbbeyCottageLocal(cur.x, cur.z);
    if (cl.lz >= 4.6) break;
    const nextTry = abbeyCottageLocalToWorld(0.0, cl.lz + 0.22);
    const res = clampToAbbeyValleyWalkable(nextTry.x, nextTry.z, openOpts);
    const nextLocal = worldToAbbeyCottageLocal(res.x, res.z);
    assert.ok(
      nextLocal.lz > cl.lz + 0.05,
      `Cottage exit walk stalled at step ${step} (prev lz=${cl.lz.toFixed(3)}, next lz=${nextLocal.lz.toFixed(3)})`
    );
    cur = { x: res.x, z: res.z };
  }
  const exitedLocal = worldToAbbeyCottageLocal(cur.x, cur.z);
  assert.ok(
    exitedLocal.lz >= 4.5,
    `Odysseus must walk seamlessly out of Brook Cottage onto the sunny porch (ended at lz=${exitedLocal.lz.toFixed(3)})`
  );

  // 2. Interior walls keep >= 0.70 m standoff so Odysseus's outstretched right arm & SunStaff never poke into plaster walls or window sills
  const b = ABBEY_VALLEY_COTTAGE.defaultInteriorBounds;
  for (const [tx, tz] of [
    [b.minX + 0.05, 0.0],
    [b.maxX - 0.05, 0.0],
    [1.8, b.minZ + 0.05],
    [2.4, b.maxZ - 0.05],
  ] as const) {
    const wTry = abbeyCottageLocalToWorld(tx, tz);
    const res = clampToAbbeyValleyWalkable(wTry.x, wTry.z, openOpts);
    const loc = worldToAbbeyCottageLocal(res.x, res.z);
    assert.ok(
      loc.lx >= b.minX + 0.7 &&
        loc.lx <= b.maxX - 0.7 &&
        loc.lz >= b.minZ + 0.7 &&
        loc.lz <= b.maxZ - 0.7,
      `Interior wall standoff at (${tx}, ${tz}) must stay >= 0.70m inside bounds (got lx=${loc.lx.toFixed(2)}, lz=${loc.lz.toFixed(2)})`
    );
  }

  // 3. Braided wool rug surface returns 'cottage-rug' while stone perimeter returns 'cottage-floor'
  const rugCenter = abbeyCottageLocalToWorld(
    BROOK_COTTAGE_RUG.centerLocalX,
    BROOK_COTTAGE_RUG.centerLocalZ
  );
  assert.equal(isInsideBrookCottageRug(rugCenter.x, rugCenter.z), true);
  assert.equal(sampleAbbeyValleySurface(rugCenter.x, rugCenter.z, openOpts).surface, 'cottage-rug');
  const stoneCorner = abbeyCottageLocalToWorld(3.4, 1.2);
  assert.equal(isInsideBrookCottageRug(stoneCorner.x, stoneCorner.z), false);
  assert.equal(sampleAbbeyValleySurface(stoneCorner.x, stoneCorner.z, openOpts).surface, 'cottage-floor');

  // 4. Both valley benches are cleanly sited, deflect across full OBB ends, respect ignoreBenchId, and compute grounded SitDown poses
  const meadowBench = ABBEY_VALLEY_BENCHES.find((vb) => vb.id === 'valley-brook-east')!;
  const gardenBench = ABBEY_VALLEY_BENCHES.find((vb) => vb.id === 'valley-cottage-garden')!;
  // All 4 corners of Meadow Brook Bench stay >= 0.40 m clear in front of the west roadside dry-stone wall inner face
  {
    const fx = -Math.sin(meadowBench.facingYawRad);
    const fz = -Math.cos(meadowBench.facingYawRad);
    const rx = Math.cos(meadowBench.facingYawRad);
    const rz = -Math.sin(meadowBench.facingYawRad);
    for (const su of [-1, 1] as const) {
      for (const sv of [-1, 1] as const) {
        const cx = meadowBench.x + su * meadowBench.halfLengthM * rx + sv * meadowBench.halfDepthM * fx;
        const cz = meadowBench.z + su * meadowBench.halfLengthM * rz + sv * meadowBench.halfDepthM * fz;
        const lcx = getSouthLaneCenterX(cz);
        const lcxN = getSouthLaneCenterX(cz + 0.5);
        const nx = 0.5 / Math.hypot(lcxN - lcx, 0.5);
        const wallOff = 3.65 + Math.sin(cz * 0.08) * 0.24;
        const westWallInnerX = lcx - nx * wallOff + 0.25;
        assert.ok(
          cx - westWallInnerX >= 0.4,
          `Meadow Brook Bench corner (${cx.toFixed(2)}, ${cz.toFixed(2)}) must clear west dry-stone wall (${westWallInnerX.toFixed(2)}) by >= 0.40m`
        );
      }
    }
  }
  // Brook Cottage Garden Bench stays cleanly clear of the gravel footpath & brook
  assert.equal(
    isNearCottageFootpath(gardenBench.x, gardenBench.z, 1.2),
    false,
    'Brook Cottage Garden Bench must sit off the gravel footpath'
  );
  assert.ok(
    Math.abs(gardenBench.z - getOuterMeadowBrookZ(gardenBench.x)) >= 3.5,
    'Brook Cottage Garden Bench must sit cleanly north of CotswoldMeadowBrook'
  );

  for (const vb of ABBEY_VALLEY_BENCHES) {
    const fx = -Math.sin(vb.facingYawRad);
    const fz = -Math.cos(vb.facingYawRad);
    const rx = Math.cos(vb.facingYawRad);
    const rz = -Math.sin(vb.facingYawRad);
    // Test bench END collision (+0.95 m along timber length): must deflect cleanly outside full OBB!
    const endHit = clampToAbbeyValleyWalkable(vb.x + rx * 0.95, vb.z + rz * 0.95, {
      valleyPropsMounted: true,
    });
    const endLocalU = Math.abs((endHit.x - vb.x) * rx + (endHit.z - vb.z) * rz);
    const endLocalV = Math.abs((endHit.x - vb.x) * fx + (endHit.z - vb.z) * fz);
    assert.ok(
      endLocalU >= vb.halfLengthM + 0.45 || endLocalV >= vb.halfDepthM + 0.44,
      `Bench '${vb.id}' OBB must deflect around timber ends (got u=${endLocalU.toFixed(2)}, v=${endLocalV.toFixed(2)})`
    );

    // Nearest bench detection & grounded sit pose (0.400 m in front of bench center!)
    const approachX = vb.x + fx * 1.1;
    const approachZ = vb.z + fz * 1.1;
    const near = findNearestValleyBench(approachX, approachZ, 2.45);
    assert.equal(near?.bench.id, vb.id);
    const pose = computeValleyBenchSitPose(vb, approachX, approachZ);
    assert.ok(Math.abs(Math.hypot(pose.sitX - vb.x, pose.sitZ - vb.z) - 0.4) < 1e-4);
    assert.ok(Math.abs(pose.sitY - getOuterCountrysideY(vb.x, vb.z)) < 1e-6);

    // Stand-up escape (`ignoreBenchId`) permits leaving smoothly without collider snap
    const standStep = clampToAbbeyValleyWalkable(pose.sitX, pose.sitZ, {
      valleyPropsMounted: true,
      ignoreBenchId: vb.id,
    });
    assert.ok(Math.hypot(standStep.x - pose.sitX, standStep.z - pose.sitZ) < 0.05);
  }
  // Meadow Brook Bench refuses sitting from behind the stone wall side!
  const behindMeadow = findNearestValleyBench(
    meadowBench.x + Math.sin(meadowBench.facingYawRad) * 0.8,
    meadowBench.z + Math.cos(meadowBench.facingYawRad) * 0.8,
    2.45
  );
  assert.equal(behindMeadow, null, 'Meadow Brook Bench must not trigger sitting from behind the dry-stone wall');

  // 5. Valley fingerpost deflects Odysseus at >= 1.40 m so hat/shoulders never clip head-height sign blades
  const signHit = clampToAbbeyValleyWalkable(
    ABBEY_VALLEY_FORK.fingerpostPos[0] + 0.5,
    ABBEY_VALLEY_FORK.fingerpostPos[1] + 0.2,
    { valleyPropsMounted: true }
  );
  assert.ok(
    Math.hypot(
      signHit.x - ABBEY_VALLEY_FORK.fingerpostPos[0],
      signHit.z - ABBEY_VALLEY_FORK.fingerpostPos[1]
    ) >= ABBEY_VALLEY_FORK.fingerpostColliderRadiusM - 0.02,
    'Fingerpost collider must keep Odysseus clear of 1.012 m protruding sign blades'
  );

  // 6. Upgraded 3-layer brook assembly builds pebble bed, cobble bank stones, and upward-wound stream surface
  const stubMat = new THREE.MeshBasicMaterial();
  const stage = createGreatHallCourtyardStageAssembly(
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
  const brookBed = stage.rootGroup.getObjectByName('CotswoldBrookBed') as THREE.Mesh | undefined;
  const bankStones = stage.rootGroup.getObjectByName('CotswoldBrookBankStones') as THREE.Mesh | undefined;
  assert.ok(brookBed && brookBed.isMesh, 'CotswoldBrookBed pebble streambed mesh must exist');
  assert.ok(bankStones && bankStones.isMesh, 'CotswoldBrookBankStones mossy bank cobble mesh must exist');
  stage.dispose();
  stubMat.dispose();

  // 7. Staying at South Gate push stance (-0.36, 38.94) once open transitions smoothly to valley with zero pull-back!
  const stayAtGate = clampToGreatHallWalkable(-0.36, 38.94, 'courtyard', 0, 1, 'left', null, true);
  assert.equal(stayAtGate.floorLevel, 'valley');
  assert.ok(Math.abs(stayAtGate.x - -0.36) < 0.02);
  assert.ok(Math.abs(stayAtGate.z - 38.94) < 0.02);
  assert.ok(Math.abs(stayAtGate.y) < 0.05);
});



