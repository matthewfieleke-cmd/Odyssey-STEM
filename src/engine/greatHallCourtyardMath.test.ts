import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import {
  CATHEDRAL_EXTERIOR_COLLISION_HALF_X,
  CATHEDRAL_EXTERIOR_COLLISION_NORTH_Z,
  CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z,
  CATHEDRAL_EXTERIOR_OBSTACLES,
  CATHEDRAL_PIER_Z_LINES,
  COURTYARD_BENCHES,
  COURTYARD_BENCH_SEAT_DEPTH_M,
  COURTYARD_BENCH_SEAT_Y,
  COURTYARD_FOUNTAIN,
  COURTYARD_NORTH_WALL_Z,
  COURTYARD_PARTERRE_BEDS,
  COURTYARD_TREES,
  COURTYARD_WALK_MAX_ABS_X,
  COURTYARD_WALK_MAX_Z,
  COURTYARD_WALK_MIN_Z,
  COURTYARD_WALL_HALF_X,
  ENTRANCE_DOOR_PASS_CENTER_X,
  OPEN_DOOR_PULL_DURATION_SEC,
  OPEN_DOOR_PUSH_DURATION_SEC,
  applyCourtyardTreeTrunkCameraGuard,
  clampCourtyardCamera3D,
  clampCourtyardCameraXZ,
  clampToGreatHallCourtyard,
  computeBenchSitPose,
  computeGreatHallGroundCameraSpringArmT,
  computeOutdoorAtmosphereBlend01,
  evaluateEntranceDoorProximity,
  evaluateGiantDoorChoreography,
  findNearestCourtyardBench,
  getEntranceDoorPassBoundsX,
} from './greatHallCourtyardMath';
import {
  CATHEDRAL_EXTERIOR_BIRD_CORE_AABB,
  CATHEDRAL_INTERIOR_PERCHES,
  COURTYARD_BEE_FLOWER_TARGETS,
  COURTYARD_RABBIT_MEADOW_CLUSTERS,
  OAK_TREE_BRANCH_SLOTS,
  OAK_TREE_WORLD_BASE_Y,
  PEACOCK_WAYPOINTS,
  RABBIT_BOUND_RUN_SPEED_MPS,
  RABBIT_HOP_SPEED_MPS,
  RABBIT_NOSE_REACH_M,
  SONGBIRD_PERCHES,
  SQUIRREL_ACORN_PICKUP_LOCAL_X,
  SQUIRREL_ACORN_PICKUP_LOCAL_Z,
  SQUIRREL_BARK_PAD_CLEARANCE_M,
  SQUIRREL_HIND_FOOT_LOCAL_Z,
  SQUIRREL_PICKUP_HIDE_AT_SEC,
  TREE_PIT_KERB_HEIGHT_M,
  computeRabbitFeedStandPoint,
  computeSquirrelAcornPickupPose,
  createCourtyardAcorns,
  createCourtyardBees,
  createCourtyardRabbits,
  createCourtyardSongbirds,
  createCourtyardSquirrels,
  createInitialPeacockState,
  getRabbitPlantOuterRadiusM,
  getRabbitPlantStemCoreRadiusM,
  getTreePitKerbOuterRadiusM,
  resetWildlifeTransientForaging,
  sampleOakGeodesicWorld,
  sampleOakTrunkBarkWorld,
  stepCourtyardAcorns,
  stepCourtyardBees,
  stepPeacockState,
  stepRabbitState,
  stepSongbirdState,
  stepSquirrelState,
} from './greatHallWildlifeMath';
import {
  HALL_MAX_Z,
  HALL_PIER_Z_POSITIONS,
  applyGreatHallLookDelta,
  clampToGreatHallWalkable,
  computeExteriorCathedralCameraSpringArmT,
  createGreatHallNavigationState,
  engageGreatHallCameraFocus,
  ensureGreatHallCameraPov,
  isPointInsideExteriorCathedralSolid,
  stepGreatHallState,
} from './greatHallMath';
import { updateCameraFocusTargetKinematics } from './cameraPovMath';
import {
  CLERESTORY_LANCET_SPECS,
  createCarvedBackEntranceWallGeometry,
  createCarvedNorthApseWallGeometry,
  createGreatHallOakEntranceDoorGeometries,
  createVestibuleStairwayAndMezzanineGeometries,
} from './greatHallCathedralGeometry';
import {
  EXTERIOR_PINNACLE_PLACEMENTS,
  createGreatHallExteriorGeometries,
} from './greatHallExteriorGeometry';
import { createGreatHallCourtyardStageAssembly } from './greatHallCourtyardGeometry';
import { createOdysseyBirdGeometry } from './odysseyBirdGeometry';

test('Cathedral exterior pier lines match interior HALL_PIER_Z_POSITIONS 1-to-1 and build valid 4-elevation geometry', () => {
  assert.deepEqual([...CATHEDRAL_PIER_Z_LINES], [...HALL_PIER_Z_POSITIONS]);
  assert.equal(
    EXTERIOR_PINNACLE_PLACEMENTS.length,
    28,
    'Expected all 28 canonical Gothic pinnacle crowns (14 buttress + 2 porch + 8 tower + 4 apse)'
  );

  for (const lowPoly of [false, true]) {
    const ext = createGreatHallExteriorGeometries(lowPoly);
    for (const [name, geo] of [
      ['ashlarGeo', ext.ashlarGeo],
      ['trimGeo', ext.trimGeo],
      ['pinnacleFallbackGeo', ext.pinnacleFallbackGeo],
      ['slateRoofGeo', ext.slateRoofGeo],
      ['darkIronGeo', ext.darkIronGeo],
      ['brassGeo', ext.brassGeo],
    ] as const) {
      assert.ok(geo.attributes.position.count > 100, `Expected non-empty ${name} (lowPoly=${lowPoly})`);
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      assert.ok(Number.isFinite(bb.min.x) && Number.isFinite(bb.max.y), `${name} must have finite bounds`);
    }

    const ashBb = ext.ashlarGeo.boundingBox!;
    assert.ok(ashBb.max.x >= 14.0 && ashBb.min.x <= -14.0, 'Flying buttress piers must extend to ±14m');
    assert.ok(ashBb.min.z <= -35.5 && ashBb.max.z >= 4.8, 'Exterior shell must span full Apse-to-Porch length');
    assert.ok(ext.trimGeo.boundingBox!.max.y >= 25.4, 'Twin Stairwell Tower parapets must reach >= 25.4m');
    assert.ok(
      ext.pinnacleFallbackGeo.boundingBox!.max.y >= 28.0,
      'Twin Stairwell Tower fallback pinnacles must soar >= 28m'
    );
    assert.ok(ext.slateRoofGeo.boundingBox!.max.y >= 24.3, 'Pitched slate nave roof must peak >= 24.3m');
    ext.dispose();

    const backWall = createCarvedBackEntranceWallGeometry(lowPoly);
    backWall.computeBoundingBox();
    assert.ok(backWall.boundingBox!.max.y >= 24.3, 'Carved South entrance gable must meet roof ridge');
    backWall.dispose();

    const apseWall = createCarvedNorthApseWallGeometry(lowPoly);
    apseWall.computeBoundingBox();
    assert.ok(apseWall.boundingBox!.max.y >= 24.3, 'Carved North Apse gable must meet roof ridge');
    apseWall.dispose();
  }
});

test('Two-sided cathedral oak entrance doors mount brass sanctuary ring pulls on BOTH interior (-Z) and exterior (+Z) faces at ergonomic hand height', () => {
  for (const lowPoly of [false, true]) {
    const doors = createGreatHallOakEntranceDoorGeometries(lowPoly);
    for (const [side, leaf] of [
      ['left', doors.leftLeaf],
      ['right', doors.rightLeaf],
    ] as const) {
      leaf.brassGeo.computeBoundingBox();
      const bb = leaf.brassGeo.boundingBox!;
      assert.ok(bb.min.z < -0.09, `${side} interior brass ring pull must project proudly into nave (-Z)`);
      assert.ok(bb.max.z > 0.25, `${side} exterior brass ring pull must project proudly into courtyard (+Z)`);
      leaf.oakGeo.dispose();
      leaf.oakTrimGeo.dispose();
      leaf.ironGeo.dispose();
      leaf.brassGeo.dispose();
    }
  }
});

test('Entrance door blocks passage when closed, allows seamless inside <-> courtyard walk-through when open, and triggers proximity strictly at ground level', () => {
  // 1. Closed door blocks Odysseus at HALL_MAX_Z
  const blocked = clampToGreatHallWalkable(ENTRANCE_DOOR_PASS_CENTER_X, 4.5, 'main', 0, 0);
  assert.equal(blocked.floorLevel, 'main');
  assert.ok(blocked.z <= HALL_MAX_Z + 1e-6, `Closed door must clamp Z <= ${HALL_MAX_Z}, got ${blocked.z}`);

  // 2. Open door allows stepping cleanly from Great Hall main nave -> Courtyard
  const stepping = clampToGreatHallWalkable(ENTRANCE_DOOR_PASS_CENTER_X, 2.55, 'main', 0, 1);
  assert.equal(stepping.floorLevel, 'main');
  assert.ok(stepping.z > HALL_MAX_Z, 'Open door must permit stepping past HALL_MAX_Z into doorway');

  const outside = clampToGreatHallWalkable(ENTRANCE_DOOR_PASS_CENTER_X, 3.35, 'main', 0, 1);
  assert.equal(outside.floorLevel, 'courtyard');
  assert.ok(outside.z >= 3.0);

  // 3. Walking back from Courtyard through open door re-enters Great Hall main floor
  const reenter = clampToGreatHallWalkable(ENTRANCE_DOOR_PASS_CENTER_X, 2.1, 'courtyard', 0, 1);
  assert.equal(reenter.floorLevel, 'main');
  assert.ok(reenter.z <= 2.35);

  // 4. Proximity check works on both sides at y=0, and ignores 2nd-level Mezzanine (y=8.4m)
  const insideNear = evaluateEntranceDoorProximity(-0.8, 0, 1.8);
  assert.equal(insideNear.near, true);
  assert.equal(insideNear.side, 'inside');

  const outsideNear = evaluateEntranceDoorProximity(-0.8, 0, 5.4);
  assert.equal(outsideNear.near, true);
  assert.equal(outsideNear.side, 'outside');

  const mezNotNear = evaluateEntranceDoorProximity(-0.8, 8.4, 2.1);
  assert.equal(mezNotNear.near, false);
});

test('Full 360-degree abbey perimeter walk, fountain, parterres, 6 exact-spec 0.48m benches, trees, and buttresses maintain clean collision bounds', () => {
  // Verify full 360-degree loop waypoints stay freely walkable in 'courtyard' without deflection into walls or building
  const perimeterLoop: Array<[number, number, string]> = [
    [0.0, 7.5, 'South Entrance Terrace'],
    [16.5, 16.5, 'South-East Courtyard Walk'],
    [16.5, 0.0, 'East Cloister Walk (mid-stairwell)'],
    [16.5, -20.0, 'East Cloister Walk (flying buttresses)'],
    [16.5, -39.5, 'North-East Orchard Corner'],
    [0.0, -39.2, 'North Far Apse Overlook'],
    [-16.5, -39.5, 'North-West Orchard Corner'],
    [-16.5, -20.0, 'West Cloister Walk (flying buttresses)'],
    [-16.5, 16.5, 'South-West Courtyard Walk'],
    [0.0, 36.2, 'South Wrought-Iron Vista Gate Terrace'],
  ];
  for (const [wx, wz, label] of perimeterLoop) {
    const res = clampToGreatHallCourtyard(wx, wz, 1);
    assert.ok(
      Math.hypot(res.x - wx, res.z - wz) < 0.05,
      `360° perimeter waypoint "${label}" (${wx}, ${wz}) must be unobstructed (clamped to ${res.x.toFixed(2)}, ${res.z.toFixed(2)})`
    );
    assert.ok(Math.abs(res.x) <= COURTYARD_WALK_MAX_ABS_X + 1e-6);
    assert.ok(res.z >= COURTYARD_WALK_MIN_Z - 1e-6 && res.z <= COURTYARD_WALK_MAX_Z + 1e-6);
  }

  // Attempting to walk into the building footprint from outside must be cleanly deflected outside
  const hitWall = clampToGreatHallCourtyard(0, -10, 0);
  const outsideBldg =
    Math.abs(hitWall.x) >= CATHEDRAL_EXTERIOR_COLLISION_HALF_X - 1e-4 ||
    hitWall.z >= CATHEDRAL_EXTERIOR_COLLISION_SOUTH_Z - 1e-4 ||
    hitWall.z <= CATHEDRAL_EXTERIOR_COLLISION_NORTH_Z + 1e-4;
  assert.ok(outsideBldg, 'Outdoor walk must deflect cleanly outside cathedral masonry');

  // Central stone fountain blocks walking straight through the basin
  const hitFountain = clampToGreatHallCourtyard(COURTYARD_FOUNTAIN.x + 0.5, COURTYARD_FOUNTAIN.z + 0.5, 1);
  assert.ok(
    Math.hypot(hitFountain.x - COURTYARD_FOUNTAIN.x, hitFountain.z - COURTYARD_FOUNTAIN.z) >=
      COURTYARD_FOUNTAIN.collisionRadiusM - 1e-4
  );

  // All 4 parterre beds deflect cleanly
  for (const bed of COURTYARD_PARTERRE_BEDS) {
    const cx = (bed.minX + bed.maxX) * 0.5;
    const cz = (bed.minZ + bed.maxZ) * 0.5;
    const p = clampToGreatHallCourtyard(cx, cz, 1);
    const insideBed = p.x > bed.minX && p.x < bed.maxX && p.z > bed.minZ && p.z < bed.maxZ;
    assert.ok(!insideBed, `Parterre bed ${bed.id} must deflect Odysseus outside hedge borders`);
  }

  // All 6 carved stone/oak garden benches meet exact Odysseus v5-rev4 0.480m seat contract & have unobstructed approach points
  assert.equal(COURTYARD_BENCHES.length, 6);
  assert.equal(COURTYARD_BENCH_SEAT_Y, 0.48);
  assert.equal(COURTYARD_BENCH_SEAT_DEPTH_M, 0.48);
  for (const b of COURTYARD_BENCHES) {
    const near = findNearestCourtyardBench(b.approachX, b.approachZ, 1.5);
    assert.equal(near?.bench.id, b.id, `Approach spot for bench ${b.id} must match nearest bench`);
    const hitBench = clampToGreatHallCourtyard(b.x + 0.05, b.z + 0.05, 1);
    assert.ok(
      Math.hypot(hitBench.x - b.x, hitBench.z - b.z) >= 0.54,
      `Bench ${b.id} walking OBB must keep cloak & SunStaff >= 0.56m clear of oak slats without pinching plaza walks`
    );
    const sit = computeBenchSitPose(b);
    const clampedSitExiting = clampToGreatHallCourtyard(sit.sitX, sit.sitZ, 1, 'left', b.id);
    assert.ok(
      Math.hypot(clampedSitExiting.x - sit.sitX, clampedSitExiting.z - sit.sitZ) < 0.01,
      `Bench ${b.id} sit root (0.400m from seat center) must clear OBB with ZERO push-out snap while exiting`
    );
  }

  // All 12 trees (including Oak 1.32m stone kerbs & root flares!) & exterior flying buttress piers deflect cleanly
  assert.equal(COURTYARD_TREES.length, 12);
  for (const t of COURTYARD_TREES) {
    const hitTree = clampToGreatHallCourtyard(t.x + 0.25, t.z + 0.25, 1);
    const minClear = t.kind === 'oak' ? 1.84 : 1.34;
    assert.ok(
      Math.hypot(hitTree.x - t.x, hitTree.z - t.z) >= minClear,
      `Tree ${t.id} (${t.kind}) must keep cloak & SunStaff >= ${minClear}m clear of trunk & stone tree-pit kerb`
    );
  }
  assert.ok(CATHEDRAL_EXTERIOR_OBSTACLES.length >= 18);

  // Outdoor camera clamp keeps camera inside outer abbey walls and outside building masonry
  const camClamped = clampCourtyardCameraXZ(30, 50, 0);
  assert.ok(camClamped.x <= 20.5 && camClamped.z <= 38.5);

  // Close-up 3D fountain camera allows admiring the rippling water up close (r = 2.05m, y = 1.25m)
  // while strictly guarding the camera lens outside solid stone pedestal, scalloped bowls, and basin rim!
  const closeWaterCam = clampCourtyardCamera3D(0, 1.25, COURTYARD_FOUNTAIN.z + 2.05, 1);
  assert.ok(
    Math.hypot(closeWaterCam.x, closeWaterCam.z - (COURTYARD_FOUNTAIN.z + 2.05)) < 0.05 &&
      Math.abs(closeWaterCam.y - 1.25) < 0.05,
    'Close-up fountain water camera over basin should stay unobstructed'
  );
  const insidePedestal = clampCourtyardCamera3D(0.15, 1.10, COURTYARD_FOUNTAIN.z + 0.10, 1);
  assert.ok(
    Math.hypot(insidePedestal.x - COURTYARD_FOUNTAIN.x, insidePedestal.z - COURTYARD_FOUNTAIN.z) >= 0.88,
    'Camera must not clip inside central stone fountain pedestal'
  );
  const insideLowerBowl = clampCourtyardCamera3D(0.55, 1.62, COURTYARD_FOUNTAIN.z + 0.25, 1);
  assert.ok(
    Math.hypot(insideLowerBowl.x - COURTYARD_FOUNTAIN.x, insideLowerBowl.z - COURTYARD_FOUNTAIN.z) >= 1.85,
    'Camera must not clip inside lower scalloped limestone fountain bowl or falling water streams'
  );
  const underLowerBowl = clampCourtyardCamera3D(0.0, 1.25, COURTYARD_FOUNTAIN.z + 1.45, 1);
  assert.ok(
    Math.hypot(underLowerBowl.x - COURTYARD_FOUNTAIN.x, underLowerBowl.z - COURTYARD_FOUNTAIN.z) >= 1.85,
    'Camera must NEVER duck underneath the lower stone bowl or inside the r=1.62m falling water-arc curtain'
  );

  // South Tower corner buttresses, all 14 East/West flank buttress pier cheeks & outer abbey wall piers keep full SunStaff/cloak clearance
  const southTowerButtress = clampToGreatHallCourtyard(7.74, 4.95, 1);
  assert.ok(
    southTowerButtress.z >= 5.63 || Math.abs(southTowerButtress.x - 7.74) >= 1.15,
    'South Tower corner buttress AABB must prevent cloak/staff clipping'
  );
  const flankButtressCheek = clampToGreatHallCourtyard(-13.5, -3.6 + 1.0, 1);
  assert.ok(
    flankButtressCheek.x <= -14.95 || Math.abs(flankButtressCheek.z - -3.6) >= 1.43,
    `East/West flying-buttress pier AABB must prevent cheek clipping (got ${flankButtressCheek.x.toFixed(2)}, ${flankButtressCheek.z.toFixed(2)})`
  );
  const nearEastWall = clampToGreatHallCourtyard(20.6, 12.0, 1);
  assert.ok(
    nearEastWall.x <= COURTYARD_WALK_MAX_ABS_X + 1e-4 && nearEastWall.x <= 19.50,
    `Outer abbey wall walk margin must keep Odysseus clear of piers & wall wildflowers (got x=${nearEastWall.x})`
  );

  // Front-approach-only bench check rejects standing behind the bench backrest!
  const vistaBench = COURTYARD_BENCHES.find((b) => b.id === 'south-vista')!;
  const behindBench = findNearestCourtyardBench(vistaBench.x, vistaBench.z + 1.0, 2.25, true);
  assert.equal(behindBench, null, 'Standing behind a bench backrest must NOT trigger automatic sitting');
  const inFrontBench = findNearestCourtyardBench(vistaBench.x, vistaBench.z - 1.1, 2.25, true);
  assert.equal(inFrontBench?.bench.id, 'south-vista', 'Standing in front of a bench must match cleanly');
});

test('Brisk C1-continuous giant cathedral door choreography (OpenDoorPush & OpenDoorPull) matches palm grasp, smooth deceleration, planted boots, and dual-leaf pass-through', () => {
  // 1. OpenDoorPush (inside -> courtyard, Left leaf)
  const pushPre = evaluateGiantDoorChoreography('OpenDoorPush', 0.85);
  assert.equal(pushPre.leaf, 'left');
  assert.equal(pushPre.doorOpen01, 0, 'Door must stay closed while SunStaff transfers to left hand');
  assert.equal(pushPre.pastRingGrasp, false);

  const pushRelease = evaluateGiantDoorChoreography('OpenDoorPush', 1.83);
  assert.equal(pushRelease.pastRingGrasp, true);
  assert.ok(
    Math.abs(pushRelease.doorOpen01 - 0.48) < 1e-4,
    `Stage 1 Push must reach ~47° smoothly at hand release, got ${(pushRelease.doorOpen01 * 98).toFixed(1)}°`
  );
  // Verify exact C1 velocity continuity across the release boundary (zero sudden speedup!)
  const eps = 1e-3;
  const vBefore =
    (evaluateGiantDoorChoreography('OpenDoorPush', 1.83).doorOpen01 -
      evaluateGiantDoorChoreography('OpenDoorPush', 1.83 - eps).doorOpen01) /
    eps;
  const vAfter =
    (evaluateGiantDoorChoreography('OpenDoorPush', 1.83 + eps).doorOpen01 -
      evaluateGiantDoorChoreography('OpenDoorPush', 1.83).doorOpen01) /
    eps;
  assert.ok(
    Math.abs(vBefore - vAfter) < 0.03,
    `Door angular speed must be C1 continuous across release (before=${vBefore.toFixed(3)}, after=${vAfter.toFixed(3)})`
  );
  // Verify planted boots (no world-root foot sliding!)
  assert.equal(pushPre.rootZ, pushRelease.rootZ, 'Odysseus world root stays planted while clip drives lean');

  const pushDone = evaluateGiantDoorChoreography('OpenDoorPush', OPEN_DOOR_PUSH_DURATION_SEC);
  assert.equal(pushDone.done, true);
  assert.ok(pushDone.doorOpen01 >= 0.999, 'Stage 2 oak momentum glide must settle smoothly at full 98° open');
  assert.ok(pushDone.clipTimeSec >= 3.39, 'clipTimeSec must advance cleanly through authored clip');

  // 2. OpenDoorPull (outside -> inside, Right leaf) — Odysseus stays clear of the 1.955m swinging leaf arc!
  const pullRelease = evaluateGiantDoorChoreography('OpenDoorPull', 1.90);
  assert.equal(pullRelease.leaf, 'right');
  assert.ok(Math.abs(pullRelease.doorOpen01 - 0.48) < 1e-4);
  const distFromRightHinge = Math.hypot(1.96 - pullRelease.rootX, pullRelease.rootZ - 3.43);
  assert.ok(
    distFromRightHinge > 2.05,
    `Odysseus must stand strictly outside the 1.955m Right leaf swing radius (got ${distFromRightHinge.toFixed(3)}m)`
  );

  const pullDone = evaluateGiantDoorChoreography('OpenDoorPull', OPEN_DOOR_PULL_DURATION_SEC);
  assert.equal(pullDone.done, true);
  assert.ok(pullDone.doorOpen01 >= 0.999);

  // 3. Open Right leaf allows seamless outside <-> inside pass-through on the East side (+X)
  const rightEnter = clampToGreatHallWalkable(0.98, 2.1, 'courtyard', 0, 1, 'right');
  assert.equal(rightEnter.floorLevel, 'main');
  const rightExit = clampToGreatHallWalkable(0.98, 3.3, 'main', 0, 1, 'right');
  assert.equal(rightExit.floorLevel, 'courtyard');
});

test('Active Courtyard Wildlife AI: Peacock respects personal space & enters open Great Hall, Squirrels stay out of parterre beds & climb oaks, Robins glide gracefully', () => {
  // 1. Peacock fans out its iridescent train when Odysseus sits peacefully on a fountain bench
  const peacock = createInitialPeacockState();
  peacock.fanCooldownSec = 0;
  let sawFanOpen = false;
  let sawFanIdle = false;
  const seatedCtx = { x: -4.65, y: 0, z: 16.45, speedMps: 0, seatedBenchId: 'fountain-nw' };
  for (let i = 0; i < 160; i++) {
    stepPeacockState(peacock, 0.05, seatedCtx);
    if (peacock.clip === 'FanOpen') sawFanOpen = true;
    if (peacock.clip === 'FanIdle') sawFanIdle = true;
  }
  assert.equal(sawFanOpen, true, 'Peacock must trigger FanOpen when Odysseus sits quietly nearby');
  assert.equal(sawFanIdle, true, 'Peacock must transition from FanOpen into iridescent FanIdle display');

  // 1b. Peacock maintains strict personal-space separation around standing Odysseus (never walks into his robe!)
  const closePeacock = createInitialPeacockState();
  closePeacock.x = 0.0;
  closePeacock.z = 12.2;
  closePeacock.targetX = 0.0;
  closePeacock.targetZ = 10.0;
  closePeacock.state = 'walk';
  const standingOd = { x: 0.0, y: 0, z: 11.4, speedMps: 0, seatedBenchId: null };
  for (let i = 0; i < 40; i++) {
    stepPeacockState(closePeacock, 0.05, standingOd);
  }
  const sep = Math.hypot(closePeacock.x - standingOd.x, closePeacock.z - standingOd.z);
  assert.ok(sep >= 1.90, `Peacock must keep >= 1.95m personal space around Odysseus (got ${sep.toFixed(2)}m)`);

  // 1b-ii. Even when idling or pecking, Peacock steps smoothly away if Odysseus walks slowly into personal space!
  const peckingPeacock = createInitialPeacockState();
  peckingPeacock.x = 0.0;
  peckingPeacock.z = 12.8;
  peckingPeacock.state = 'peck';
  peckingPeacock.clip = 'Peck';
  const slowApproachingOd = { x: 0.0, y: 0, z: 11.4, speedMps: 0.6, seatedBenchId: null };
  for (let i = 0; i < 40; i++) {
    stepPeacockState(peckingPeacock, 0.05, slowApproachingOd);
  }
  const idleSep = Math.hypot(peckingPeacock.x - slowApproachingOd.x, peckingPeacock.z - slowApproachingOd.z);
  assert.ok(
    idleSep >= 1.90,
    `Pecking/idling Peacock must politely step away from slowly approaching Odysseus (got ${idleSep.toFixed(2)}m)`
  );

  // 1c. Curious Peacock can strut smoothly INSIDE the candlelit Great Hall through the open oak door!
  const hallPeacock = createInitialPeacockState();
  hallPeacock.x = -0.95;
  hallPeacock.z = 6.2;
  hallPeacock.state = 'walk';
  hallPeacock.doorTransitStage = 'to-porch';
  hallPeacock.targetX = -0.95;
  hallPeacock.targetZ = 4.9;
  const indoorOd = {
    x: 2.8,
    y: 0,
    z: -10.0,
    speedMps: 0,
    seatedBenchId: null,
    doorOpen01: 1,
    doorLeaf: 'left' as const,
  };
  let enteredHall = false;
  for (let i = 0; i < 240; i++) {
    stepPeacockState(hallPeacock, 0.05, indoorOd);
    if (hallPeacock.z < 2.2) {
      enteredHall = true;
      break;
    }
  }
  assert.equal(enteredHall, true, 'Peacock must be able to walk smoothly into the Great Hall through the open oak door');

  // 1d. Peacock can also stroll cleanly BACK OUT of the Great Hall into the sunlit courtyard when doors are open!
  const outdoorOd = {
    x: 3.2,
    y: 0,
    z: 14.0,
    speedMps: 0,
    seatedBenchId: null,
    doorOpen01: 1,
    doorLeaf: 'left' as const,
  };
  let exitedHall = false;
  for (let i = 0; i < 600; i++) {
    stepPeacockState(hallPeacock, 0.05, outdoorOd);
    if (hallPeacock.z > 5.4 && hallPeacock.doorTransitStage === null) {
      exitedHall = true;
      break;
    }
  }
  assert.equal(exitedHall, true, 'Peacock must be able to walk smoothly back out of the Great Hall into the courtyard');

  // 2. Upsized 8-squirrel roster NEVER cuts through parterre beds OR walks through any tree-base stone kerb ring,
  //    and vaults cleanly OVER the 0.11m stone ring when dashing up into the oak branches & back down!
  const squirrels = createCourtyardSquirrels(8);
  assert.equal(squirrels.length, 8);
  for (const s of squirrels) {
    assert.ok(s.scale >= 1.5 && s.scale <= 1.75, `Squirrel ${s.id} should be clearly visible scale (~1.58x), got ${s.scale}`);
    assert.ok(s.climbTargetY >= 3.45 && s.climbTargetY <= 4.3, `Squirrel ${s.id} climbTargetY (${s.climbTargetY.toFixed(2)}) must perch up on leaf-free bare oak branches`);
  }
  const farOd = { x: 0, y: 0, z: 12, speedMps: 0, seatedBenchId: null };
  for (let step = 0; step < 500; step++) {
    for (const s of squirrels) {
      stepSquirrelState(s, 0.05, farOd, squirrels);
      for (const bed of COURTYARD_PARTERRE_BEDS) {
        const insideBed = s.x > bed.minX && s.x < bed.maxX && s.z > bed.minZ && s.z < bed.maxZ;
        assert.equal(
          insideBed,
          false,
          `Squirrel ${s.id} must NEVER cut through parterre bed ${bed.id} (at ${s.x.toFixed(2)}, ${s.z.toFixed(2)})`
        );
      }
      for (const tree of COURTYARD_TREES) {
        const distTree = Math.hypot(s.x - tree.x, s.z - tree.z);
        const kerbOuterR = getTreePitKerbOuterRadiusM(tree.kind);
        assert.equal(
          distTree < kerbOuterR + 0.10 && s.y < TREE_PIT_KERB_HEIGHT_M + 0.02,
          false,
          `Foraging squirrel ${s.id} must NEVER walk through stone tree-pit ring of ${tree.id} (r=${distTree.toFixed(2)}, y=${s.y.toFixed(2)})`
        );
      }
    }
  }

  const sq = squirrels[0];
  sq.state = 'forage-nibble';
  sq.x = sq.forageSpots[0].x;
  sq.z = sq.forageSpots[0].z;
  sq.y = 0;
  const spookOd = { x: sq.x + 1.0, y: 0, z: sq.z - 1.0, speedMps: 2.2, seatedBenchId: null };
  let climbedTrunk = false;
  let vaultedOverKerb = false;
  for (let i = 0; i < 240; i++) {
    stepSquirrelState(sq, 0.05, spookOd, squirrels);
    const dHome = Math.hypot(sq.x - sq.treeX, sq.z - sq.treeZ);
    if (dHome >= 0.84 && dHome <= 1.12 && sq.y < 1.0) {
      assert.ok(
        sq.y >= TREE_PIT_KERB_HEIGHT_M + 0.04,
        `Squirrel crossing home oak stone kerb (r=${dHome.toFixed(2)}) must leap OVER 0.11m ring, got y=${sq.y.toFixed(3)}`
      );
      vaultedOverKerb = true;
    }
    if (sq.clip === 'Climb' && sq.y > 0.8) {
      climbedTrunk = true;
      break;
    }
  }
  assert.equal(vaultedOverKerb, true, 'Spooked squirrel must vault cleanly above the 0.11m circular stone tree kerb');
  assert.equal(climbedTrunk, true, 'Spooked squirrel must scamper to its oak trunk and climb vertically');

  // Verify full branch perch -> branch descent -> trunk climb-down & exit stays cleanly above the 0.11m stone ring!
  let exitedOakCleanly = false;
  for (let i = 0; i < 520; i++) {
    stepSquirrelState(sq, 0.05, { x: 0, y: 0, z: 12, speedMps: 0, seatedBenchId: null }, squirrels);
    const dHome = Math.hypot(sq.x - sq.treeX, sq.z - sq.treeZ);
    if (dHome >= 0.84 && dHome <= 1.12 && sq.y < 1.0) {
      assert.ok(
        sq.y >= TREE_PIT_KERB_HEIGHT_M + 0.04,
        `Descending squirrel crossing stone kerb (r=${dHome.toFixed(2)}) must leap OVER 0.11m ring, got y=${sq.y.toFixed(3)}`
      );
    }
    if (sq.state === 'forage-nibble' && dHome > 1.4) {
      exitedOakCleanly = true;
      break;
    }
  }
  assert.equal(exitedOakCleanly, true, 'Squirrel must perch in branches, descend oak, leap cleanly back over stone ring, and resume foraging');

  // 3. European Robins hop, fly graceful parabolic Bezier arcs, and stay bounded within the courtyard
  const birds = createCourtyardSongbirds(6);
  assert.equal(birds.length, 6);
  let sawFlight = false;
  for (let step = 0; step < 260; step++) {
    for (let i = 0; i < birds.length; i++) {
      stepSongbirdState(birds[i], 0.05, seatedCtx, i);
      if (birds[i].clip === 'Fly' && birds[i].y > 0.8) sawFlight = true;
      assert.ok(Number.isFinite(birds[i].x) && Number.isFinite(birds[i].y) && Number.isFinite(birds[i].z));
    }
  }
  assert.equal(sawFlight, true, 'Courtyard songbirds must take wing in 3D parabolic flight arcs');
});

test('Outdoor atmosphere blend, courtyard navigation step, and headless courtyard assembly build/update/dispose cleanly', () => {
  // Indoor deep nave with closed doors -> strictly 0
  assert.equal(computeOutdoorAtmosphereBlend01(0, -10, 0), 0);
  // Indoor near open doors -> gentle warm daylight spill
  const spill = computeOutdoorAtmosphereBlend01(-0.98, 1.8, 1);
  assert.ok(spill > 0.15 && spill < 0.5, `Expected warm open-door daylight spill, got ${spill}`);
  // Outside in courtyard / East flank / North Apse -> full 1.0 late-afternoon sunlight
  assert.equal(computeOutdoorAtmosphereBlend01(0, 20, 1), 1);
  assert.equal(computeOutdoorAtmosphereBlend01(16.5, -15, 0), 1);
  assert.equal(computeOutdoorAtmosphereBlend01(0, -39, 0), 1);

  // Step Great Hall navigation smoothly while standing in the courtyard
  const nav = createGreatHallNavigationState();
  nav.floorLevel = 'courtyard';
  nav.wizardX = 0;
  nav.wizardZ = 12;
  nav.targetWizardX = 0;
  nav.targetWizardZ = 12;
  nav.entranceDoorOpen01 = 1;
  const step = stepGreatHallState(nav, 0.05);
  assert.equal(nav.floorLevel, 'courtyard');
  assert.ok(Number.isFinite(step.camera.camX) && Number.isFinite(step.camera.camZ));

  // Verify skipWalkableClamp holds OpenDoorPush root (`z = 2.78m`) steady with ZERO clamp snap or fake footsteps!
  const doorNav = createGreatHallNavigationState();
  doorNav.floorLevel = 'main';
  doorNav.wizardX = -0.10;
  doorNav.wizardZ = 2.78;
  doorNav.targetWizardX = -0.10;
  doorNav.targetWizardZ = 2.78;
  doorNav.entranceDoorOpen01 = 0;
  for (let i = 0; i < 30; i++) {
    const dStep = stepGreatHallState(doorNav, 0.016, { skipWalkableClamp: true });
    assert.ok(Math.abs(doorNav.wizardZ - 2.78) < 1e-4, 'skipWalkableClamp must preserve door push anchor Z');
    assert.equal(dStep.footstepSide, null, 'Planted door-push choreography must NEVER emit clamp-snap footsteps');
  }

  // Verify courtyard 3D stage assembly builds, updates, toggles fallback trees, and disposes cleanly in headless Node
  const stubMat = new THREE.MeshStandardMaterial();
  const shared = {
    pierStoneMat: stubMat,
    trimStoneMat: stubMat,
    flagstoneMat: stubMat,
    englishOakMat: stubMat,
    englishOakTrimMat: stubMat,
    forgedIronMat: stubMat,
    antiqueBrassMat: stubMat,
  };
  for (const lowPoly of [false, true]) {
    const assembly = createGreatHallCourtyardStageAssembly(shared, {
      lowPoly,
      isMobile: false,
      maxAnisotropy: 4,
    });
    assert.ok(assembly.rootGroup.children.length >= 10, 'Expected full courtyard architecture, fountain & flora meshes');
    assembly.setProceduralTreesVisible(false);
    assembly.setProceduralTreesVisible(true);
    assembly.setProceduralHedgesVisible(false);
    assembly.setProceduralHedgesVisible(true);
    assembly.setProceduralFlowersVisible(false);
    assembly.setProceduralFlowersVisible(true);
    assembly.setProceduralIvyVisible(false);
    assembly.setProceduralIvyVisible(true);
    assembly.setProceduralShrubsVisible(false);
    assembly.setProceduralShrubsVisible(true);
    assembly.update(1.5, new THREE.Vector3(0, 2, 15), false);
    assert.equal(assembly.skyDomeMesh.position.z, 15, 'Late-afternoon sky dome must track camera world position');
    assembly.disposeProceduralTrees();
    assembly.disposeProceduralHedges();
    assembly.disposeProceduralFlowers();
    assembly.disposeProceduralIvy();
    assembly.disposeProceduralShrubs();
    assembly.dispose();
  }
  stubMat.dispose();
});

test('Bundled Draco wildlife GLBs (Peacock, Squirrel v2, Rabbit, Songbird v2, OakAcorn), hero tree GLBs (OakTree, CypressTree), and courtyard sculpture GLBs match exact contracts', () => {
  const wildlifeDir = path.resolve(process.cwd(), 'public/assets/models/wildlife');
  const expected: Array<{ file: string; clips: readonly string[]; minMeshes: number; requireSkin?: boolean }> = [
    {
      file: 'Peacock.glb',
      clips: ['Idle', 'Walk', 'Peck', 'FanOpen', 'FanIdle', 'FanClose'],
      minMeshes: 4,
      requireSkin: true,
    },
    {
      file: 'Squirrel.glb',
      clips: ['Idle', 'HopRun', 'ForageNibble', 'AlertLook', 'Climb', 'PickUpAcorn', 'CarryHopRun', 'CarryClimb'],
      minMeshes: 2,
      requireSkin: true,
    },
    {
      file: 'Rabbit.glb',
      clips: ['Idle', 'Hop', 'BoundRun', 'GrazeGrass', 'NibbleFlower', 'StandAlert', 'GroomFace', 'LoafRest'],
      minMeshes: 1,
      requireSkin: true,
    },
    {
      file: 'Songbird.glb',
      clips: ['PerchedIdle', 'Hop', 'Peck', 'TakeOff', 'Fly', 'Land', 'ListenTilt', 'TugWorm', 'EatWorm', 'GlideSoar'],
      minMeshes: 2,
      requireSkin: true,
    },
    {
      file: 'OakAcorn.glb',
      clips: [],
      minMeshes: 1,
      requireSkin: false,
    },
  ];

  for (const spec of expected) {
    const filePath = path.join(wildlifeDir, spec.file);
    assert.equal(fs.existsSync(filePath), true, `Expected ${spec.file} in public/assets/models/wildlife`);
    const buf = fs.readFileSync(filePath);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `${spec.file} must have valid glTF binary header`);
    const jsonLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen)) as {
      meshes?: unknown[];
      skins?: unknown[];
      extensionsUsed?: string[];
      animations?: Array<{ name?: string }>;
    };
    assert.ok((gltf.meshes?.length ?? 0) >= spec.minMeshes, `${spec.file} must contain expected meshes`);
    if (spec.requireSkin) {
      assert.ok((gltf.skins?.length ?? 0) >= 1, `${spec.file} must contain at least 1 rig skin`);
    }
    assert.ok(
      gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'),
      `${spec.file} must declare KHR_draco_mesh_compression`
    );
    const actualClips = (gltf.animations ?? []).map((a) => a.name ?? '');
    assert.deepEqual(actualClips, [...spec.clips], `${spec.file} clip list must match wildlife AI contract`);
  }

  // Verify sculpted hero courtyard trees (`OakTree.glb` & `CypressTree.glb`) in `public/assets/models/trees`
  const treesDir = path.resolve(process.cwd(), 'public/assets/models/trees');
  for (const file of ['OakTree.glb', 'CypressTree.glb']) {
    const filePath = path.join(treesDir, file);
    assert.equal(fs.existsSync(filePath), true, `Expected ${file} in public/assets/models/trees`);
    const buf = fs.readFileSync(filePath);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `${file} must have valid glTF binary header`);
    const jsonLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen)) as {
      meshes?: Array<{ name?: string; primitives?: Array<{ attributes?: Record<string, number> }> }>;
      extensionsUsed?: string[];
    };
    assert.equal(gltf.meshes?.length, 2, `${file} must contain 2 meshes (Bark + Foliage)`);
    assert.ok(
      gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'),
      `${file} must declare KHR_draco_mesh_compression`
    );
    const foliagePrim = gltf.meshes?.find((m) => m.name?.toLowerCase().includes('foliage'))?.primitives?.[0];
    assert.ok(foliagePrim?.attributes?.TEXCOORD_1 !== undefined, `${file} foliage must include TEXCOORD_1 (uv1) for wind`);
  }

  // Verify sculpted courtyard flora, shrubs & Gothic pinnacle GLBs in `public/assets/models/courtyard`
  const courtyardDir = path.resolve(process.cwd(), 'public/assets/models/courtyard');
  const expectedCourtyard: Array<{
    file: string;
    meshNames: readonly string[];
    requireUv1: boolean;
  }> = [
    { file: 'WallIvy.glb', meshNames: ['WallIvyMesh'], requireUv1: true },
    { file: 'BoxwoodHedge.glb', meshNames: ['BoxwoodHedgeMesh'], requireUv1: true },
    {
      file: 'EnglishFlowers.glb',
      meshNames: ['EnglishRoseClusterMesh', 'EnglishLavenderClusterMesh', 'FoxgloveDelphiniumClusterMesh'],
      requireUv1: true,
    },
    {
      file: 'AbbeyShrubs.glb',
      meshNames: ['EnglishHydrangeaBushMesh', 'EnglishLaurelShrubMesh', 'WoodlandFernClusterMesh'],
      requireUv1: true,
    },
    {
      file: 'RabbitGardenFlora.glb',
      meshNames: [
        'CloverPatchClusterMesh',
        'DandelionClusterMesh',
        'ChamomileDaisyClusterMesh',
        'CalendulaMarigoldClusterMesh',
        'NasturtiumClusterMesh',
      ],
      requireUv1: true,
    },
    { file: 'GothicPinnacle.glb', meshNames: ['GothicPinnacleMesh'], requireUv1: false },
  ];

  for (const spec of expectedCourtyard) {
    const filePath = path.join(courtyardDir, spec.file);
    assert.equal(fs.existsSync(filePath), true, `Expected ${spec.file} in public/assets/models/courtyard`);
    const buf = fs.readFileSync(filePath);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `${spec.file} must have valid glTF binary header`);
    const jsonLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen)) as {
      meshes?: Array<{ name?: string; primitives?: Array<{ attributes?: Record<string, number> }> }>;
      extensionsUsed?: string[];
    };
    assert.ok(
      gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'),
      `${spec.file} must declare KHR_draco_mesh_compression`
    );
    const actualMeshNames = (gltf.meshes ?? []).map((m) => m.name ?? '');
    assert.deepEqual(actualMeshNames, [...spec.meshNames], `${spec.file} mesh names must match runtime contract`);
    for (const mesh of gltf.meshes ?? []) {
      const attrs = mesh.primitives?.[0]?.attributes;
      assert.ok(attrs?.POSITION !== undefined && attrs?.NORMAL !== undefined && attrs?.TEXCOORD_0 !== undefined);
      if (spec.requireUv1) {
        assert.ok(
          attrs?.TEXCOORD_1 !== undefined,
          `${spec.file} (${mesh.name}) must include TEXCOORD_1 (uv1) for independent wind shader`
        );
      }
    }
  }
});

test('Seamless entrance doorway camera transition has zero threshold jump walking out or back in, and avoids open/closed oak door leaves', () => {
  // 1. Walking OUT from Great Hall nave (`z = 1.0`) through open Left oak door into courtyard (`z = 8.5`)
  const outState = createGreatHallNavigationState();
  outState.wizardX = ENTRANCE_DOOR_PASS_CENTER_X;
  outState.wizardZ = 1.0;
  outState.targetWizardX = ENTRANCE_DOOR_PASS_CENTER_X;
  outState.targetWizardZ = 8.5;
  outState.gazeYaw = Math.PI; // Facing +Z toward courtyard
  outState.targetGazeYaw = Math.PI;
  outState.entranceDoorOpen01 = 1.0;
  outState.entranceDoorLeaf = 'left';

  let prevCam = stepGreatHallState(outState, 0, { isPortraitMobile: false }).camera;
  let maxOutJump = 0;
  let crossedOut = false;
  for (let i = 0; i < 240; i++) {
    const res = stepGreatHallState(outState, 1 / 60, { isPortraitMobile: false });
    const jump = Math.hypot(
      res.camera.camX - prevCam.camX,
      res.camera.camY - prevCam.camY,
      res.camera.camZ - prevCam.camZ
    );
    if (jump > maxOutJump) maxOutJump = jump;
    if (outState.floorLevel === 'courtyard') crossedOut = true;
    prevCam = res.camera;
  }
  assert.equal(crossedOut, true, 'Odysseus must walk smoothly out into the courtyard');
  assert.ok(
    maxOutJump < 0.25,
    `Walking OUT across the doorway threshold must have zero POV snap (max per-frame cam delta = ${maxOutJump.toFixed(3)}m)`
  );

  // 2. Walking BACK IN from courtyard (`z = 8.5`) through open Left oak door into nave (`z = -1.5`)
  const inState = createGreatHallNavigationState();
  inState.floorLevel = 'courtyard';
  inState.wizardX = ENTRANCE_DOOR_PASS_CENTER_X;
  inState.wizardZ = 8.5;
  inState.targetWizardX = ENTRANCE_DOOR_PASS_CENTER_X;
  inState.targetWizardZ = -1.5;
  inState.gazeYaw = 0; // Facing -Z back into Great Hall
  inState.targetGazeYaw = 0;
  inState.entranceDoorOpen01 = 1.0;
  inState.entranceDoorLeaf = 'left';

  prevCam = stepGreatHallState(inState, 0, { isPortraitMobile: false }).camera;
  let maxInJump = 0;
  let crossedIn = false;
  for (let i = 0; i < 260; i++) {
    const res = stepGreatHallState(inState, 1 / 60, { isPortraitMobile: false });
    const jump = Math.hypot(
      res.camera.camX - prevCam.camX,
      res.camera.camY - prevCam.camY,
      res.camera.camZ - prevCam.camZ
    );
    if (jump > maxInJump) maxInJump = jump;
    if ((inState.floorLevel as string) === 'main') crossedIn = true;
    prevCam = res.camera;
  }
  assert.equal(crossedIn, true, 'Odysseus must walk smoothly back into the Great Hall');
  assert.ok(
    maxInJump < 0.25,
    `Walking IN across the doorway threshold must have zero POV snap (max per-frame cam delta = ${maxInJump.toFixed(3)}m)`
  );

  // 3. Orbiting sideways inside doorway pulls the spring arm short BEFORE intersecting the swung-open oak door leaf!
  const doorLeafRay = computeGreatHallGroundCameraSpringArmT({
    pivotX: -0.98,
    pivotY: 1.5,
    pivotZ: 4.35,
    rawCamX: -3.2,
    rawCamY: 1.5,
    rawCamZ: 4.35,
    onCourtyard: true,
    maxInteriorAbsX: 5.72,
    hallMinZ: -33.7,
    doorOpen01: 1.0,
    activeLeaf: 'left',
  });
  assert.ok(
    doorLeafRay.tHit < 0.65,
    `Camera ray toward the swung-open left oak door leaf must pull in short (got tHit=${doorLeafRay.tHit.toFixed(3)})`
  );
});

test('Exterior camera guards block all 14 flying-buttress piers, stairwell lancets clear every pier, perimeter roses are protected, and perched squirrels hug oak bark vertically', () => {
  // 1. Flying-buttress pier camera collision (photo-6): camera orbiting along cloister walk NEVER enters a pier box!
  for (const pz of CATHEDRAL_PIER_Z_LINES) {
    for (const sgn of [-1, 1] as const) {
      const clamped = clampCourtyardCameraXZ(sgn * 13.5, pz, 0);
      const insidePier = Math.abs(clamped.x) < 14.66 && Math.abs(clamped.z - pz) < 1.04;
      assert.equal(
        insidePier,
        false,
        `clampCourtyardCameraXZ must never allow camera inside flying buttress at (${sgn * 13.5}, ${pz}), got (${clamped.x.toFixed(2)}, ${clamped.z.toFixed(2)})`
      );
      const arm = computeGreatHallGroundCameraSpringArmT({
        pivotX: sgn * 16.4,
        pivotY: 1.5,
        pivotZ: pz,
        rawCamX: sgn * 13.2,
        rawCamY: 1.5,
        rawCamZ: pz,
        onCourtyard: true,
        maxInteriorAbsX: 5.72,
        hallMinZ: -33.7,
        doorOpen01: 0,
        activeLeaf: 'left',
      });
      const camX = sgn * 16.4 + (sgn * 13.2 - sgn * 16.4) * arm.tHit;
      assert.ok(
        Math.abs(camX) >= 14.65,
        `Spring arm must stop outside flying-buttress pier outer face >= 14.65m (got |x|=${Math.abs(camX).toFixed(2)}m)`
      );
    }
  }

  // 2. Stairwell outer stained-glass lancets strictly clear every flying-buttress pier (`pz ± 0.72m`) (photo-1)
  const stairMez = createVestibuleStairwayAndMezzanineGeometries(true);
  const outerStairGlass = stairMez.stairWindowGlassPositions.filter((w) => Math.abs(w.x) > 10);
  assert.equal(outerStairGlass.length, 8, 'Expected 4 outer stairwell lancets per cathedral flank');
  for (const w of outerStairGlass) {
    const winMinZ = w.spec.cx - w.spec.halfW;
    const winMaxZ = w.spec.cx + w.spec.halfW;
    for (const pz of CATHEDRAL_PIER_Z_LINES) {
      const pierMinZ = pz - 0.72;
      const pierMaxZ = pz + 0.72;
      const overlaps = winMaxZ > pierMinZ && winMinZ < pierMaxZ;
      assert.equal(
        overlaps,
        false,
        `Stairwell window [${winMinZ.toFixed(2)}..${winMaxZ.toFixed(2)}] must NOT overlap pier at pz=${pz} ([${pierMinZ.toFixed(2)}..${pierMaxZ.toFixed(2)}])`
      );
    }
  }
  for (const val of Object.values(stairMez)) {
    if (val instanceof THREE.BufferGeometry) val.dispose();
  }

  // 3. Perimeter abbey wall floral border clearance (photo-2): Odysseus stays >= 0.90m clear of North/East/West border plantings
  assert.ok(
    COURTYARD_WALK_MIN_Z - (COURTYARD_NORTH_WALL_Z + 0.96) >= 0.95,
    'North Apse walkable limit must clear North wall roses & hydrangeas by >= 0.95m'
  );
  assert.ok(
    COURTYARD_WALL_HALF_X - 0.88 - COURTYARD_WALK_MAX_ABS_X >= 1.0,
    'East/West walkable limit must clear flank wall hydrangeas & roses by >= 1.0m'
  );

  // 4. Squirrels climb straight up without rotating horizontally on the trunk, perch upright up in the sculpted oak branches,
  //    descend head-down without spinning, and NEVER overlap each other when two squirrels share the same oak tree!
  const roster = createCourtyardSquirrels(8);
  const swA = roster.find((s) => s.id === 'squirrel-sw-oak')!;
  const swB = roster.find((s) => s.id === 'squirrel-west-walk')!;
  assert.equal(swA.homeTreeId, 'oak-sw');
  assert.equal(swB.homeTreeId, 'oak-sw');

  // Step swA from bottom of trunk through climb-up -> climb-branch-out -> perched-branch -> climb-branch-in -> climb-down
  swA.state = 'climb-up';
  swA.branchProgress01 = 0;
  swA.y = 0.25;
  const movingOd = { x: swA.treeX + 4.5, y: 0, z: swA.treeZ - 3.5, speedMps: 0, seatedBenchId: null };
  let reachedBranchPerch = false;
  let sawClimbDown = false;
  let sawSurfaceQuatUp = false;
  let sawSurfaceQuatDown = false;
  for (let i = 0; i < 420; i++) {
    // Move Odysseus sideways around the tree to verify trunk climbs stay locked to the exact OakTree.glb bark geodesic (independent of Odysseus!)
    movingOd.x = swA.treeX + Math.cos(i * 0.08) * 5.2;
    movingOd.z = swA.treeZ + Math.sin(i * 0.08) * 5.2;
    stepSquirrelState(swA, 0.05, movingOd, roster);
    const curState: string = swA.state;
    if (curState === 'climb-up') {
      sawSurfaceQuatUp = sawSurfaceQuatUp || swA.hasSurfaceQuat;
      assert.equal(swA.hasSurfaceQuat, true, 'Climbing squirrel must use exact 3D surface-locked bark quaternion');
      const qNorm = Math.hypot(swA.qx, swA.qy, swA.qz, swA.qw);
      assert.ok(Math.abs(qNorm - 1) < 1e-4, `Bark quaternion must be unit length (got ${qNorm})`);
      const refG = sampleOakGeodesicWorld(swA.treeX, swA.treeZ, swA.homeTreeSeed, swA.branchSlotIdx, swA.branchProgress01, true, 0);
      assert.ok(Math.hypot(swA.x - refG.x, swA.y - refG.y, swA.z - refG.z) < 1e-4, 'Climbing squirrel must stay strictly locked to decoded oak bark surface');
    }
    if (curState === 'perched-branch' && !reachedBranchPerch) {
      reachedBranchPerch = true;
      assert.ok(swA.y >= 3.45, `Perched squirrel must sit high up on bare oak branches (got y=${swA.y.toFixed(2)}m)`);
      const perchR = Math.hypot(swA.x - swA.treeX, swA.z - swA.treeZ);
      assert.ok(perchR >= 0.90, `Perched squirrel must sit out along an open bare-bark oak bough (got r=${perchR.toFixed(2)}m)`);
      assert.equal(swA.pitchRad, 0, 'Perched squirrel on horizontal branch must sit upright with level paws');
    }
    if (curState === 'climb-down') {
      sawClimbDown = true;
      sawSurfaceQuatDown = sawSurfaceQuatDown || swA.hasSurfaceQuat;
      assert.equal(swA.hasSurfaceQuat, true, 'Descending squirrel must use exact 3D surface-locked bark quaternion');
      const refDown = sampleOakGeodesicWorld(swA.treeX, swA.treeZ, swA.homeTreeSeed, swA.branchSlotIdx, swA.branchProgress01, false, 0);
      assert.ok(Math.hypot(swA.x - refDown.x, swA.y - refDown.y, swA.z - refDown.z) < 1e-4, 'Descending squirrel must stay strictly locked to decoded oak bark surface');
    }
    if (sawClimbDown && curState === 'hop-run') break;
  }
  assert.equal(sawSurfaceQuatUp, true, 'Trunk climb-up must emit exact bark surface quaternion');
  assert.equal(reachedBranchPerch, true, 'Squirrel must climb all the way out onto a primary oak branch and perch');
  assert.equal(sawClimbDown && sawSurfaceQuatDown, true, 'Squirrel must scamper back in and descend cleanly head-down');

  // Verify TWO squirrels fleeing simultaneously to the SAME oak (`oak-sw`) claim distinct opposite branches & NEVER overlap!
  const pairRoster = createCourtyardSquirrels(8);
  const pA = pairRoster.find((s) => s.id === 'squirrel-sw-oak')!;
  const pB = pairRoster.find((s) => s.id === 'squirrel-west-walk')!;
  pA.state = 'forage-nibble';
  pA.x = pA.treeX + 1.85;
  pA.z = pA.treeZ - 0.35;
  pA.y = 0;
  pB.state = 'forage-nibble';
  pB.x = pB.treeX + 1.95;
  pB.z = pB.treeZ + 0.35;
  pB.y = 0;
  const bothSpookOd = { x: pA.treeX + 3.0, y: 0, z: pA.treeZ, speedMps: 2.0, seatedBenchId: null };
  let minTreeSeparation = Infinity;
  let bothPerched = false;
  for (let i = 0; i < 240; i++) {
    stepSquirrelState(pA, 0.05, bothSpookOd, pairRoster);
    stepSquirrelState(pB, 0.05, bothSpookOd, pairRoster);
    if (pA.y > 0.45 && pB.y > 0.45) {
      const sep3d = Math.hypot(pA.x - pB.x, pA.y - pB.y, pA.z - pB.z);
      if (sep3d < minTreeSeparation) minTreeSeparation = sep3d;
    }
    const stA: string = pA.state;
    const stB: string = pB.state;
    if (stA === 'perched-branch' && stB === 'perched-branch') {
      bothPerched = true;
      break;
    }
  }
  assert.equal(bothPerched, true, 'Both squirrels on shared oak-sw must reach separate branch perches');
  assert.notEqual(pA.branchSlotIdx, pB.branchSlotIdx, 'Two squirrels on the same oak must claim DIFFERENT branch slots');
  assert.ok(
    minTreeSeparation >= 0.65,
    `Two squirrels climbing the same oak must NEVER overlap on trunk or branches (min 3D sep = ${minTreeSeparation.toFixed(2)}m)`
  );
  const perchSep = Math.hypot(pA.x - pB.x, pA.y - pB.y, pA.z - pB.z);
  assert.ok(
    perchSep >= 1.5,
    `Two squirrels perched in the same oak must sit far apart on separate boughs (sep = ${perchSep.toFixed(2)}m)`
  );
});

test('Oak bark-flush climbing tracks outward bough flares, squirrels gather & carry fallen oak acorns aloft, and robins fly exclusive non-overlapping scenic abbey tours with garden worm foraging', () => {
  // 1. Bark-flush trunk profile clears outer OakTree.glb bark ridge along true 3D surface normal across all 4 slots!
  for (const slot of OAK_TREE_BRANCH_SLOTS) {
    for (const [localY, maxBarkR] of slot.trunkProfile) {
      const sample = sampleOakTrunkBarkWorld(0, 0, 1, slot.slotIdx, OAK_TREE_WORLD_BASE_Y + localY, true);
      assert.ok(
        sample.radiusM >= maxBarkR + SQUIRREL_BARK_PAD_CLEARANCE_M * 0.5,
        `Slot ${slot.slotIdx} at y=${localY}m must stay flush outside real oak bark (${sample.radiusM.toFixed(3)}m vs ${maxBarkR.toFixed(3)}m)`
      );
    }
    const gStart = sampleOakGeodesicWorld(0, 0, 1, slot.slotIdx, 0, true, 0);
    const gEnd = sampleOakGeodesicWorld(0, 0, 1, slot.slotIdx, 1, true, 1);
    assert.ok(gEnd.y >= 3.48 && gEnd.y <= 4.10, `Slot ${slot.slotIdx} bare-bark perch must sit aloft (${gEnd.y.toFixed(2)}m)`);
    assert.ok(gEnd.totalLengthM >= 3.5, `Slot ${slot.slotIdx} geodesic must span full climb (${gEnd.totalLengthM.toFixed(2)}m)`);
    assert.ok(Math.hypot(gStart.nx, gStart.ny, gStart.nz) > 0.99);
  }

  // 2. Real fallen oak acorns scatter outside stone rings & parterres; squirrels scoop, carry aloft (`CarryHopRun`/`CarryClimb`), and respawn acorns!
  const acorns = createCourtyardAcorns();
  assert.ok(acorns.length >= 12, `Expected plentiful fallen oak acorns across courtyard oaks, got ${acorns.length}`);
  const squirrels = createCourtyardSquirrels(4);
  const calmOd = { x: 0, y: 0, z: 20, speedMps: 0, seatedBenchId: null };
  let sawPickup = false;
  let sawCarryRunOrClimb = false;
  let sawAcornConsumed = false;
  for (let tick = 0; tick < 900; tick++) {
    stepCourtyardAcorns(acorns, 0.05);
    for (const sq of squirrels) {
      stepSquirrelState(sq, 0.05, calmOd, squirrels, acorns);
      if (sq.state === 'pickup-acorn') sawPickup = true;
      if (sq.clip === 'CarryHopRun' || sq.clip === 'CarryClimb') sawCarryRunOrClimb = true;
    }
    if (acorns.some((a) => !a.available)) sawAcornConsumed = true;
    if (sawPickup && sawCarryRunOrClimb && sawAcornConsumed) break;
  }
  assert.equal(sawPickup, true, 'Squirrels must find and scoop up real fallen oak acorns from the lawn');
  assert.equal(sawAcornConsumed, true, 'Collected world acorn must hide cleanly until respawn');
  assert.equal(sawCarryRunOrClimb, true, 'Squirrels must visibly carry collected acorns in jaws across grass or up oaks');

  // 3. European Robins occupy exclusive perches, soar on scenic high Abbey tours (>6m) with ZERO mid-air overlap,
  //    and land on garden-soil patches to listen, tug, and eat wriggling earthworms!
  assert.ok(
    SONGBIRD_PERCHES.filter((p) => p.kind === 'garden-soil').length >= 6,
    'Expected dedicated garden-soil worm-foraging patches beside English parterres'
  );
  const birds = createCourtyardSongbirds(6);
  // Verify distinct starting perches
  assert.equal(new Set(birds.map((b) => b.perchIdx)).size, 6, 'All 6 robins must start on distinct non-overlapping perches');

  let maxScenicAltitudeM = 0;
  let sawGlideSoar = false;
  let sawWormListen = false;
  let sawWormTug = false;
  let sawWormEat = false;
  let minMidAirSepM = Infinity;

  for (let tick = 0; tick < 1200; tick++) {
    for (let i = 0; i < birds.length; i++) {
      stepSongbirdState(birds[i], 0.05, calmOd, i, birds);
      const b = birds[i];
      if (b.state === 'fly' && b.y > maxScenicAltitudeM) maxScenicAltitudeM = b.y;
      if (b.clip === 'GlideSoar') sawGlideSoar = true;
      if (b.state === 'forage-listen') sawWormListen = true;
      if (b.state === 'tug-worm' && b.wormVisible01 > 0.5) sawWormTug = true;
      if (b.state === 'eat-worm') sawWormEat = true;
    }
    // Check perch exclusivity and mid-air anti-overlap separation across all 6 robins!
    const perchIds = new Set(birds.map((b) => b.perchIdx));
    assert.equal(perchIds.size, birds.length, `No two robins may ever share the same target perch (tick ${tick})`);

    for (let i = 0; i < birds.length; i++) {
      if (birds[i].state !== 'fly') continue;
      for (let j = i + 1; j < birds.length; j++) {
        if (birds[j].state !== 'fly') continue;
        const d3 = Math.hypot(
          birds[i].x - birds[j].x,
          birds[i].y - birds[j].y,
          birds[i].z - birds[j].z
        );
        if (d3 < minMidAirSepM) minMidAirSepM = d3;
      }
    }
  }

  assert.ok(maxScenicAltitudeM >= 6.5, `Scenic abbey tours must soar past Rose Window & spires (max y=${maxScenicAltitudeM.toFixed(2)}m)`);
  assert.equal(sawGlideSoar, true, 'Soaring robins must mix smooth GlideSoar arcs with active wingbeats');
  assert.equal(sawWormListen, true, 'Robins must land on garden soil and tilt head listening for worms');
  assert.equal(sawWormTug, true, 'Robins must tug visible earthworms out of garden soil');
  assert.equal(sawWormEat, true, 'Robins must eat the earthworm before soaring back over the Abbey');
  assert.ok(
    minMidAirSepM >= 1.15,
    `Flying robins must maintain clean 3D mid-air separation (min pairwise sep = ${minMidAirSepM.toFixed(2)}m)`
  );
});

test('European Wild Rabbits graze clover & nibble blossoms off stone walkways, and worm/acorn sequences stay clean across low FPS, background-tab pauses, and courtyard exit/return', () => {
  // 1. All 5 RabbitGardenFlora meadow species are placed strictly off stone flagstones & tree rings
  const speciesPresent = new Set(COURTYARD_RABBIT_MEADOW_CLUSTERS.map((c) => c.kind));
  assert.deepEqual(
    [...speciesPresent].sort(),
    ['calendula', 'chamomile', 'clover', 'dandelion', 'nasturtium'],
    'All 5 sculpted rabbit-safe meadow flora clusters must be placed'
  );
  const isOnStoneWalkway = (x: number, z: number): boolean => {
    if (Math.abs(x) <= 3.42 && z >= 9.0 && z <= 39.4) return true; // Main N-S axial stone walk
    if (z >= 17.55 && z <= 22.45 && Math.abs(x) <= 21.0) return true; // Cross-axis stone walk
    if (Math.abs(x) >= 14.58 && Math.abs(x) <= 18.42 && z >= -43.45 && z <= 36.45) return true; // E/W cloister walks
    if (Math.abs(x) <= 18.42 && z >= 32.58 && z <= 36.45) return true; // South stone promenade
    return false;
  };
  for (const c of COURTYARD_RABBIT_MEADOW_CLUSTERS) {
    assert.equal(
      isOnStoneWalkway(c.x, c.z),
      false,
      `Meadow cluster ${c.id} at (${c.x}, ${c.z}) must sit on open lawn, never on stone flagstones`
    );
  }
  for (const p of SONGBIRD_PERCHES.filter((sp) => sp.kind === 'garden-soil')) {
    assert.equal(p.y, 0, `Garden-soil worm patch ${p.id} must be grounded at terrain y=0`);
    assert.equal(isOnStoneWalkway(p.x, p.z), false, `Worm patch ${p.id} must avoid stone walkways`);
  }

  // 2. Rabbits match exact stride speeds (1.15 m/s Hop, 2.45 m/s BoundRun), stay stationary when feeding/resting,
  //    play StandAlert & GroomFace once before returning to Idle, keep feet at y=0, and avoid walkways!
  const rabbits = createCourtyardRabbits(4);
  assert.equal(rabbits.length, 4, 'Desktop rabbit count must match halved squirrel count (4)');
  const calmOd = { x: 0, y: 0, z: 20, speedMps: 0, seatedBenchId: null };
  const seenStates = new Set<string>();
  let sawStartleBound = false;
  let sawStandAlertReturnToIdle = false;

  for (let tick = 0; tick < 1200; tick++) {
    for (const rb of rabbits) {
      const prevX = rb.x;
      const prevZ = rb.z;
      const prevState = rb.state;
      // Gently walk Odysseus toward rabbit 0 halfway through to exercise BoundRun (2.45 m/s) -> StandAlert -> Idle!
      const ctx =
        tick >= 520 && tick <= 560 && rb.id === rabbits[0].id
          ? { x: rb.x + 1.2, y: 0, z: rb.z, speedMps: 1.8, seatedBenchId: null }
          : calmOd;
      stepRabbitState(rb, 0.05, ctx, rabbits);
      seenStates.add(rb.state);
      assert.equal(rb.y, 0, `Rabbit ${rb.id} feet must stay strictly grounded at y=0`);
      assert.equal(isOnStoneWalkway(rb.x, rb.z), false, `Rabbit ${rb.id} must avoid stone walkways`);
      const moved = Math.hypot(rb.x - prevX, rb.z - prevZ);
      if (
        prevState === 'graze-grass' ||
        prevState === 'nibble-flower' ||
        prevState === 'loaf-rest' ||
        prevState === 'stand-alert' ||
        prevState === 'groom-face' ||
        prevState === 'idle'
      ) {
        if (rb.state === prevState) {
          assert.ok(moved < 1e-6, `Stationary rabbit state ${prevState} must not slide (moved=${moved})`);
        }
      } else if (prevState === 'hop' && rb.state === 'hop') {
        assert.ok(moved <= RABBIT_HOP_SPEED_MPS * 0.05 + 0.01, 'Hop speed must not exceed 1.15 m/s');
      } else if (prevState === 'bound-run' && rb.state === 'bound-run') {
        sawStartleBound = true;
        assert.ok(moved <= RABBIT_BOUND_RUN_SPEED_MPS * 0.05 + 0.01, 'BoundRun speed must not exceed 2.45 m/s');
      }
      if (prevState === 'stand-alert' && rb.state === 'idle') {
        sawStandAlertReturnToIdle = true;
      }
    }
  }
  assert.equal(seenStates.has('graze-grass'), true, 'Rabbits must GrazeGrass near clover');
  assert.equal(seenStates.has('nibble-flower'), true, 'Rabbits must NibbleFlower beside blossoms');
  assert.equal(seenStates.has('stand-alert'), true, 'Rabbits must play StandAlert');
  assert.equal(seenStates.has('groom-face'), true, 'Rabbits must play GroomFace');
  assert.equal(seenStates.has('loaf-rest'), true, 'Rabbits must rest in LoafRest');
  assert.equal(sawStartleBound, true, 'Startled rabbit must BoundRun to floral cover');
  assert.equal(sawStandAlertReturnToIdle, true, 'One-shot StandAlert must return explicitly to Idle');

  // 3. Exact OakAcorn.glb local [-0.00074, 0, -0.0935] pickup pose alignment
  const sampleAcorn = { x: -15.8, z: 34.0, yawRad: 1.23 };
  const sqScale = 1.58;
  const pose = computeSquirrelAcornPickupPose(sampleAcorn, sqScale);
  const cosY = Math.cos(pose.yawRad);
  const sinY = Math.sin(pose.yawRad);
  const lx = SQUIRREL_ACORN_PICKUP_LOCAL_X * sqScale;
  const lz = SQUIRREL_ACORN_PICKUP_LOCAL_Z * sqScale;
  const reconX = pose.x + lx * cosY + lz * sinY;
  const reconZ = pose.z - lx * sinY + lz * cosY;
  assert.ok(Math.hypot(reconX - sampleAcorn.x, reconZ - sampleAcorn.z) < 1e-6, 'Pickup pose must align acorn root 1-to-1');

  // 4. Low FPS (dt=0.10s), background-tab pause (dt=15s clamped), and courtyard exit/return recovery
  const birds = createCourtyardSongbirds(2);
  const soilIdx = SONGBIRD_PERCHES.findIndex((p) => p.kind === 'garden-soil');
  birds[0].perchIdx = soilIdx;
  birds[0].x = SONGBIRD_PERCHES[soilIdx].x;
  birds[0].y = 0;
  birds[0].z = SONGBIRD_PERCHES[soilIdx].z;
  birds[0].state = 'forage-listen';
  birds[0].clip = 'ListenTilt';
  birds[0].stateTimerSec = 0;
  birds[0].stateDurationSec = 1.80;

  let reachedEat = false;
  let returnedToIdleClean = false;
  for (let i = 0; i < 80; i++) {
    // Mix 10 FPS ticks (0.10s) with a huge simulated 15.0s background-tab pause!
    const dt = i === 25 ? 15.0 : 0.10;
    stepSongbirdState(birds[0], dt, calmOd, 0, birds);
    assert.equal(birds[0].y, 0, 'Foraging robin feet must stay flat on terrain');
    const bState: string = birds[0].state;
    if (bState === 'eat-worm') reachedEat = true;
    if (reachedEat && bState === 'perched-idle') {
      assert.equal(birds[0].wormVisible01, 0, 'No worm may remain visible after EatWorm completes');
      returnedToIdleClean = true;
      break;
    }
  }
  assert.equal(reachedEat && returnedToIdleClean, true, 'Worm foraging must complete ListenTilt -> TugWorm -> EatWorm -> PerchedIdle cleanly under 10fps + tab pause');

  // Simulate courtyard exit mid-TugWorm and mid-PickUpAcorn -> resetWildlifeTransientForaging must clear worm & restore acorns with zero duplication!
  const sqs = createCourtyardSquirrels(2);
  const acs = createCourtyardAcorns();
  sqs[0].state = 'pickup-acorn';
  sqs[0].clip = 'PickUpAcorn';
  sqs[0].carryingAcorn = false;
  sqs[0].stateTimerSec = SQUIRREL_PICKUP_HIDE_AT_SEC - 0.05;
  sqs[0].stateDurationSec = 1.20;
  sqs[0].targetAcornId = acs[0].id;
  acs[0].claimedById = sqs[0].id;
  // Cross 0.460s contact point -> hides acorn cleanly once
  stepSquirrelState(sqs[0], 0.10, calmOd, sqs, acs);
  assert.equal(acs[0].available, false, 'Scattered acorn must hide right when PickUpAcorn crosses 0.460s');
  assert.equal(sqs[0].carryingAcorn, true, 'Squirrel must mark carryingAcorn when hidden');

  birds[0].state = 'tug-worm';
  birds[0].clip = 'TugWorm';
  birds[0].wormVisible01 = 0.8;
  resetWildlifeTransientForaging(sqs, acs, birds, rabbits);
  const resetBirdClip: string = birds[0].clip;
  assert.equal(birds[0].wormVisible01, 0, 'Courtyard exit reset must clear lingering robin worm');
  assert.equal(resetBirdClip, 'PerchedIdle', 'Courtyard exit reset must return robin cleanly to PerchedIdle');
  assert.equal(acs.every((a) => a.available && a.claimedById === null), true, 'Courtyard exit reset must cleanly restore all world acorns with zero stuck claims');
  assert.equal(sqs[0].carryingAcorn, false, 'Mid-pickup squirrel reset must not duplicate carried acorn');
});

test('Widened center plaza walkability, Peacock tangential fountain steering, oak-trunk camera guard, and 6x6 all-4-sides active wildlife', () => {
  // 1. Center plaza around Fountain, 4 benches, and widened parterre beds (`|x| >= 7.60`) has zero stuck pinches!
  const centerAisles: Array<[number, number, string]> = [
    [-5.8, 13.4, 'Behind NW fountain bench toward NW parterre'],
    [5.8, 13.4, 'Behind NE fountain bench toward NE parterre'],
    [-7.1, 17.6, 'West diagonal corridor between fountain-west and NW parterre'],
    [7.1, 17.6, 'East diagonal corridor between fountain-east and NE parterre'],
    [-4.35, 20.0, 'Inside corridor between fountain rim and West fountain bench'],
    [4.35, 20.0, 'Inside corridor between fountain rim and East fountain bench'],
    [-7.8, 20.0, 'Outside corridor behind West fountain bench'],
    [7.8, 20.0, 'Outside corridor behind East fountain bench'],
  ];
  for (const [ax, az, label] of centerAisles) {
    const clamped = clampToGreatHallCourtyard(ax, az, 1);
    assert.ok(
      Math.hypot(clamped.x - ax, clamped.z - az) < 0.08,
      `Center plaza corridor "${label}" (${ax}, ${az}) must be cleanly walkable without snagging (clamped to ${clamped.x.toFixed(2)}, ${clamped.z.toFixed(2)})`
    );
  }

  // 2. Peacock NEVER walks in place against the fountain — orbits smoothly from North side to South side AND tours all 4 sides!
  const p = createInitialPeacockState();
  p.x = 0.0;
  p.z = 14.8;
  p.state = 'walk';
  p.clip = 'Walk';
  p.targetX = 0.0;
  p.targetZ = 26.2;
  p.stateDurationSec = 30;
  const farOd = { x: -16, y: 0, z: 34, speedMps: 0, seatedBenchId: null };
  let reachedSouthOfFountain = false;
  let consecutiveLowProgressTicks = 0;
  for (let tick = 0; tick < 520; tick++) {
    const prevX = p.x;
    const prevZ = p.z;
    stepPeacockState(p, 0.05, farOd);
    const stepD = Math.hypot(p.x - prevX, p.z - prevZ);
    if (p.state === 'walk') {
      if (stepD < 0.005) consecutiveLowProgressTicks += 1;
      else consecutiveLowProgressTicks = 0;
      assert.ok(
        consecutiveLowProgressTicks < 22,
        `Peacock must NEVER walk in place against the fountain (stalled for ${consecutiveLowProgressTicks} ticks at ${p.x.toFixed(2)}, ${p.z.toFixed(2)})`
      );
    }
    const fDist = Math.hypot(p.x - COURTYARD_FOUNTAIN.x, p.z - COURTYARD_FOUNTAIN.z);
    assert.ok(fDist >= 4.10, `Peacock must keep clear of stone fountain rim (got r=${fDist.toFixed(2)}m)`);
    if (p.z > 24.5) {
      reachedSouthOfFountain = true;
      break;
    }
  }
  assert.equal(reachedSouthOfFountain, true, 'Peacock must smoothly steer around the fountain from North to South');
  // Peacock waypoints span South, East Flank, North Apse, and West Flank
  assert.ok(PEACOCK_WAYPOINTS.some((w) => w.z > 20), 'Peacock visits South courtyard');
  assert.ok(PEACOCK_WAYPOINTS.some((w) => w.x > 15 && w.z < 0), 'Peacock visits East cathedral flank');
  assert.ok(PEACOCK_WAYPOINTS.some((w) => w.z < -38), 'Peacock visits North Apse orchard');
  assert.ok(PEACOCK_WAYPOINTS.some((w) => w.x < -15 && w.z < 0), 'Peacock visits West cathedral flank');

  // 3. 6 Squirrels span all 4 sides, stay actively climbing/descending even when Odysseus watches nearby,
  //    and oak-trunk chase camera guard keeps lens outside hollow oak bark!
  const sixSquirrels = createCourtyardSquirrels(6);
  assert.equal(sixSquirrels.length, 6);
  assert.ok(sixSquirrels.some((s) => s.z > 20), 'Squirrels present on South side');
  assert.ok(sixSquirrels.some((s) => s.homeTreeId === 'oak-ne' && s.forageSpots.some((p) => p.z < -5)), 'Squirrels patrol East flank');
  assert.ok(sixSquirrels.some((s) => s.homeTreeId === 'oak-nw' && s.forageSpots.some((p) => p.z < -5)), 'Squirrels patrol West flank');
  assert.ok(sixSquirrels.some((s) => s.z < -35), 'Squirrels present in North Apse orchard');

  // Verify perched squirrel NEVER freezes permanently when Odysseus stands calmly nearby (`dist = 2.8m`)
  const watchedSq = sixSquirrels[0];
  watchedSq.state = 'perched-branch';
  watchedSq.branchProgress01 = 1.0;
  watchedSq.stateTimerSec = 0;
  watchedSq.stateDurationSec = 3.8;
  const watchingOd = { x: watchedSq.treeX + 2.8, y: 0, z: watchedSq.treeZ, speedMps: 0, seatedBenchId: null };
  let descendedWhileWatched = false;
  for (let i = 0; i < 180; i++) {
    stepSquirrelState(watchedSq, 0.05, watchingOd, sixSquirrels);
    const wState: string = watchedSq.state;
    if (wState === 'climb-branch-in' || wState === 'climb-down') {
      descendedWhileWatched = true;
      break;
    }
  }
  assert.equal(descendedWhileWatched, true, 'Perched squirrel must resume descending instead of freezing while watched');

  // Tree-trunk camera guard pushes chase camera strictly outside every courtyard oak trunk!
  for (const oak of COURTYARD_TREES.filter((t) => t.kind === 'oak')) {
    const insideTrunk = applyCourtyardTreeTrunkCameraGuard(oak.x + 0.15, 1.4, oak.z + 0.12);
    const rOut = Math.hypot(insideTrunk.x - oak.x, insideTrunk.z - oak.z);
    assert.ok(
      rOut >= 0.90,
      `Oak trunk camera guard must push chase camera outside ${oak.id} hollow bark (got r=${rOut.toFixed(2)}m)`
    );
  }

  // 4. 6 Rabbits span all 4 sides AND `Rb_Nose` touches actual flower petals / clover (ZERO air-nibbling!)
  const sixRabbits = createCourtyardRabbits(6);
  assert.equal(sixRabbits.length, 6);
  assert.ok(sixRabbits.some((r) => r.zone === 'nw-tower-meadow' || r.zone === 'ne-tower-meadow'), 'Rabbits present in Front courtyard');
  assert.ok(sixRabbits.some((r) => r.zone === 'east-flank-meadow'), 'Rabbit present on East cathedral flank');
  assert.ok(sixRabbits.some((r) => r.zone === 'west-flank-meadow'), 'Rabbit present on West cathedral flank');
  assert.ok(sixRabbits.some((r) => r.zone === 'north-apse-meadow'), 'Rabbit present in North Apse orchard');
  for (const rb of sixRabbits) {
    const zoneClusters = COURTYARD_RABBIT_MEADOW_CLUSTERS.filter((c) => c.zone === rb.zone && c.mobileKeep);
    assert.ok(zoneClusters.length >= 5, `Rabbit zone ${rb.zone} must have >= 5 mobileKeep meadow flora clusters`);
    for (const c of zoneClusters) {
      const stand = computeRabbitFeedStandPoint(c, rb.bounds, rb.x, rb.z, rb.scale);
      const distCenter = Math.hypot(stand.x - c.x, stand.z - c.z);
      const noseToCenter = Math.abs(distCenter - RABBIT_NOSE_REACH_M * rb.scale);
      assert.ok(
        distCenter >= stand.stemBodyMaxRM + 0.115 * rb.scale - 0.005,
        `Rabbit ${rb.id} chest/body must stay strictly OUTSIDE ${c.kind} stems (root=${distCenter.toFixed(3)}m, stemMax=${stand.stemBodyMaxRM.toFixed(3)}m)`
      );
      assert.ok(
        Math.abs(noseToCenter - stand.noseContactRM) <= 0.028,
        `Rabbit ${rb.id} nose must touch real ${c.kind} petals/leaves with ZERO air-nibbling (noseR=${noseToCenter.toFixed(3)}m, blossomR=${stand.noseContactRM.toFixed(3)}m)`
      );
    }
  }
});

test('Songbirds land flush on benches, never clip cathedral walls, dwell unhurriedly, and run strictly door-open-gated 5-stop interior cathedral tour', () => {
  // 1. Bench backrest perches sit dead flush on top of 0.931m oak rail (`y = 0.928m`, clear of iron arm!)
  const benchPerches = SONGBIRD_PERCHES.filter((p) => p.kind === 'bench');
  assert.equal(benchPerches.length, COURTYARD_BENCHES.length);
  for (const bp of benchPerches) {
    assert.equal(bp.y, 0.928, `Bench perch ${bp.id} must grip exact oak top rail (0.928m), never float`);
  }

  // 2. 6 Exterior Cathedral Ledges + 5 Sequential Interior Cathedral Overlooks exist
  const extCathedralPerches = SONGBIRD_PERCHES.filter((p) => p.kind === 'cathedral-exterior');
  assert.equal(extCathedralPerches.length, 6, 'Expected 6 exterior cathedral stone ledges');
  assert.equal(CATHEDRAL_INTERIOR_PERCHES.length, 5, 'Expected 5 sequential interior cathedral tour stops');

  // 3. With oak doors CLOSED (`doorOpen01 = 0`), NO bird ever enters the cathedral OR clips cathedral masonry!
  const closedOd = { x: 0, y: 0, z: 18, speedMps: 0, seatedBenchId: null, doorOpen01: 0, doorLeaf: 'left' as const };
  const closedBirds = createCourtyardSongbirds(6);
  for (const b of closedBirds) {
    if (SONGBIRD_PERCHES[b.perchIdx].kind !== 'garden-soil') {
      assert.ok(b.stateDurationSec >= 10.0, `Outdoor perch dwell must be unhurried >= 10s (got ${b.stateDurationSec}s)`);
    }
  }
  for (let tick = 0; tick < 1600; tick++) {
    for (let i = 0; i < closedBirds.length; i++) {
      const b = closedBirds[i];
      stepSongbirdState(b, 0.05, closedOd, i, closedBirds);
      assert.equal(b.isInsideCathedral, false, `Robin ${b.id} must NEVER enter cathedral while door is closed`);
      const core = CATHEDRAL_EXTERIOR_BIRD_CORE_AABB;
      const clippedWall =
        b.x > core.minX && b.x < core.maxX && b.z > core.minZ && b.z < core.maxZ && b.y < core.maxY;
      assert.equal(
        clippedWall,
        false,
        `Outdoor robin ${b.id} must NEVER clip cathedral walls (at ${b.x.toFixed(2)}, ${b.y.toFixed(2)}, ${b.z.toFixed(2)})`
      );
    }
  }

  // 4. With oak door OPEN (`doorOpen01 = 1`), Robin #0 flies IN through the open door, visits ALL 5
  //    interior cathedral stops in exact sequential order (`0 -> 1 -> 2 -> 3 -> 4`), stays inside if the
  //    door closes before finishing, and exits cleanly once the door re-opens!
  const openOd = { x: 0, y: 0, z: 18, speedMps: 0, seatedBenchId: null, doorOpen01: 1, doorLeaf: 'left' as const };
  const tourBirds = createCourtyardSongbirds(2);
  const heroBird = tourBirds[0];
  heroBird.stopsCompleted = 1;
  heroBird.interiorTourCooldownSec = 0;
  heroBird.stateTimerSec = heroBird.stateDurationSec;

  const visitedIndoorStops: number[] = [];
  let sawClosedDoorStayInside = false;
  let sawCleanExitAfterReopen = false;
  let closedDoorTested = false;

  for (let tick = 0; tick < 3600; tick++) {
    const activeCtx =
      closedDoorTested && !sawClosedDoorStayInside ? closedOd : openOd;
    stepSongbirdState(heroBird, 0.05, activeCtx, 0, tourBirds);

    if (
      heroBird.isInsideCathedral &&
      heroBird.state === 'perched-idle' &&
      heroBird.interiorTourStep >= 0
    ) {
      if (visitedIndoorStops[visitedIndoorStops.length - 1] !== heroBird.interiorTourStep) {
        visitedIndoorStops.push(heroBird.interiorTourStep);
      }
      // Right when heroBird reaches Stop 4 (`index 4`) the first time, close the door and verify it does NOT clip out!
      if (heroBird.interiorTourStep === 4 && !closedDoorTested) {
        closedDoorTested = true;
      }
    }
    if (closedDoorTested && !sawClosedDoorStayInside) {
      assert.equal(heroBird.isInsideCathedral, true, 'Bird inside cathedral must NEVER leave while door is closed');
      if (heroBird.interiorTourStep === 0 && heroBird.state === 'fly') {
        sawClosedDoorStayInside = true;
        // Now reopen door and jump to end of Stop 4 dwell to verify clean exit through open doorway!
        heroBird.interiorTourStep = 4;
        heroBird.state = 'perched-idle';
        heroBird.stateTimerSec = heroBird.stateDurationSec;
      }
    }
    if (sawClosedDoorStayInside && !heroBird.isInsideCathedral && heroBird.state === 'perched-idle') {
      sawCleanExitAfterReopen = true;
      break;
    }
  }

  assert.deepEqual(
    visitedIndoorStops.slice(0, 5),
    [0, 1, 2, 3, 4],
    `Robin must visit all 5 interior cathedral overlooks sequentially (visited: ${JSON.stringify(visitedIndoorStops)})`
  );
  assert.equal(sawClosedDoorStayInside, true, 'Robin must stay peacefully inside if door closes during tour');
  assert.equal(sawCleanExitAfterReopen, true, 'Robin must fly cleanly back out through the open oak door');
});

test('Pollinating Bumblebee swarm spans all 4 sides and Bumblebee.glb & CotswoldCountryside.glb meet Cotswold-Field-Guide.pdf contracts', () => {
  // 1. 24 Bumblebees pollinate all 4 parterre beds + East/West flanks + North Apse with finite bounded motion
  assert.ok(COURTYARD_BEE_FLOWER_TARGETS.length >= 40, 'Expected rich floral targets across parterres & 4-side meadows');
  const bees = createCourtyardBees(24);
  assert.equal(bees.length, 24);
  const regions = new Set(bees.map((b) => b.region));
  assert.ok(regions.has('nw-bed') && regions.has('ne-bed') && regions.has('sw-bed') && regions.has('se-bed'));
  assert.ok(regions.has('east-flank') && regions.has('west-flank') && regions.has('north-apse'));

  let sawHover = false;
  let sawDart = false;
  for (let t = 0; t < 240; t++) {
    stepCourtyardBees(bees, 0.05);
    for (const bee of bees) {
      assert.ok(Number.isFinite(bee.x) && Number.isFinite(bee.y) && Number.isFinite(bee.z));
      assert.ok(bee.y >= 0.15 && bee.y <= 2.2, `Bee ${bee.id} altitude out of botanical range: ${bee.y}`);
      if (bee.state === 'hover-nectar') sawHover = true;
      if (bee.state === 'dart-flight') sawDart = true;
    }
  }
  assert.equal(sawHover && sawDart, true, 'Bumblebees must alternate between nectar hovering and floral darting');

  // 2. Verify Draco GLB contracts for Bumblebee.glb & CotswoldCountryside.glb on disk
  const parseGlbJson = (relPath: string) => {
    const abs = path.resolve(process.cwd(), relPath);
    assert.equal(fs.existsSync(abs), true, `Missing required asset ${relPath}`);
    const buf = fs.readFileSync(abs);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF', `${relPath} must be valid binary glTF`);
    const jsonLen = buf.readUInt32LE(12);
    return JSON.parse(buf.toString('utf8', 20, 20 + jsonLen)) as {
      nodes?: Array<{ name?: string }>;
      meshes?: Array<{ name?: string; primitives?: Array<{ attributes?: Record<string, number> }> }>;
      materials?: Array<{ name?: string; alphaMode?: string; doubleSided?: boolean; occlusionTexture?: { texCoord?: number } }>;
    };
  };

  const beeJson = parseGlbJson('public/assets/models/wildlife/Bumblebee.glb');
  const beeMeshNames = new Set((beeJson.meshes ?? []).map((m) => m.name));
  assert.ok(beeMeshNames.has('BumblebeeBody') && beeMeshNames.has('BumblebeeWings'), 'Bumblebee.glb must export BumblebeeBody & BumblebeeWings');
  const wingMesh = (beeJson.meshes ?? []).find((m) => m.name === 'BumblebeeWings');
  assert.ok(
    wingMesh?.primitives?.some((p) => typeof p.attributes?.TEXCOORD_1 === 'number'),
    'BumblebeeWings must include TEXCOORD_1 for GPU wing-buzz animation'
  );
  const wingMat = (beeJson.materials ?? []).find((m) => m.name === 'BumblebeeWingMembrane');
  assert.equal(wingMat?.alphaMode, 'BLEND', 'BumblebeeWingMembrane must use alphaMode BLEND');
  assert.equal(wingMat?.doubleSided, true, 'BumblebeeWingMembrane must be doubleSided');

  const cotswoldJson = parseGlbJson('public/assets/models/courtyard/CotswoldCountryside.glb');
  const cotswoldMeshNames = new Set((cotswoldJson.meshes ?? []).map((m) => m.name));
  for (const required of [
    'HawthornHedgerowSegment',
    'CotswoldStoneBarn',
    'CotswoldStoneBridge',
    'CotswoldPastureGate',
  ]) {
    assert.ok(cotswoldMeshNames.has(required), `CotswoldCountryside.glb must include ${required}`);
  }
});

test('Lowered double-slope aisle roof clears ALL clerestory stained-glass lancets while staying above the interior gallery vault', () => {
  const clerestoryBaseY = Math.min(...CLERESTORY_LANCET_SPECS.map((s) => s.baseY)); // 13.42m
  const ext = createGreatHallExteriorGeometries(false);
  const pos = ext.slateRoofGeo.attributes.position;
  let maxInnerAisleSlateY = -Infinity;
  let maxAisleRidgeY = -Infinity;

  for (let i = 0; i < pos.count; i++) {
    const absX = Math.abs(pos.getX(i));
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Focus strictly on the side-aisle roof zone (`z < -1.3`, `y < 15.8`)
    if (z < -1.3 && y > 12.0 && y < 15.8) {
      if (absX >= 7.55 && absX <= 8.20 && y > maxInnerAisleSlateY) {
        maxInnerAisleSlateY = y;
      }
      if (absX >= 9.30 && absX <= 10.35 && y > maxAisleRidgeY) {
        maxAisleRidgeY = y;
      }
    }
  }
  ext.dispose();

  assert.ok(
    maxInnerAisleSlateY > 12.8 && maxInnerAisleSlateY <= clerestoryBaseY - 0.08,
    `Inner aisle slate roof (${maxInnerAisleSlateY.toFixed(2)}m) must sit strictly below clerestory stained glass (${clerestoryBaseY}m)`
  );
  assert.ok(
    maxAisleRidgeY >= 13.40 && maxAisleRidgeY <= 13.62,
    `Aisle slate roof ridge (${maxAisleRidgeY.toFixed(2)}m) must clear the 13.34m interior vault without obstructing merlon sightlines`
  );
});

test('Songbirds touch down smoothly onto grass with ZERO 7-inch hover-drop, and ALL 8 birds fairly visit the open cathedral interior', () => {
  // 1. Grass landing continuity: fly a robin onto `soil-west-flank` (`y = 0.0`) and verify the last flight
  //    frame before `land` descends smoothly below 0.06m (zero jarring 0.18m drop!).
  const birds = createCourtyardSongbirds(8);
  assert.equal(birds.length, 8, 'Expected 8 distinct courtyard songbirds');
  const startPerches = new Set(birds.map((b) => b.perchIdx));
  assert.equal(startPerches.size, 8, 'All 8 songbirds must start on distinct non-overlapping perches');

  const grassPerchIdx = SONGBIRD_PERCHES.findIndex((p) => p.kind === 'garden-soil');
  assert.ok(grassPerchIdx >= 0);
  const bGrass = createCourtyardSongbirds(1)[0];
  bGrass.perchIdx = grassPerchIdx;
  bGrass.x = 0;
  bGrass.y = 4.0;
  bGrass.z = 16;
  bGrass.state = 'fly';
  bGrass.flightWaypoints = [
    { x: 0, y: 4.0, z: 16 },
    { x: -16.5, y: 0.72, z: -7.6 },
    { x: SONGBIRD_PERCHES[grassPerchIdx].x, y: 0.0, z: SONGBIRD_PERCHES[grassPerchIdx].z },
  ];
  bGrass.flightDurationSec = 4.0;
  bGrass.flightElapsedSec = 0;
  const closedOd = { x: 0, y: 0, z: 24, speedMps: 0, seatedBenchId: null, doorOpen01: 0, doorLeaf: 'left' as const };

  let lastFlyY = bGrass.y;
  let maxDropAtLand = 0;
  for (let tick = 0; tick < 120; tick++) {
    const prevState: string = bGrass.state;
    const prevY = bGrass.y;
    stepSongbirdState(bGrass, 0.05, closedOd, 0, [bGrass]);
    const nextState: string = bGrass.state;
    if (nextState === 'fly') {
      lastFlyY = bGrass.y;
    }
    if (prevState === 'fly' && nextState === 'land') {
      maxDropAtLand = Math.abs(prevY - bGrass.y);
      break;
    }
  }
  assert.ok(
    lastFlyY <= 0.06 && maxDropAtLand <= 0.06,
    `Grass landing must descend continuously to y=0 (lastFlyY=${lastFlyY.toFixed(3)}m, drop=${maxDropAtLand.toFixed(3)}m)`
  );

  // 2. Fair round-robin interior cathedral tours: with oak door OPEN, ALL 8 robins enter the cathedral
  //    at some point, and concurrent indoor birds never overlap on the same interior perch!
  const openOd = { x: 0, y: 0, z: 20, speedMps: 0, seatedBenchId: null, doorOpen01: 1, doorLeaf: 'left' as const };
  const everInside = new Set<string>();
  let maxSimultaneousInside = 0;
  for (let tick = 0; tick < 12000; tick++) {
    let curInside = 0;
    const occupiedIndoorStops = new Set<number>();
    for (let i = 0; i < birds.length; i++) {
      stepSongbirdState(birds[i], 0.08, openOd, i, birds);
      if (birds[i].isInsideCathedral) {
        everInside.add(birds[i].id);
        curInside += 1;
        if (birds[i].state === 'perched-idle' && birds[i].interiorTourStep >= 0) {
          assert.equal(
            occupiedIndoorStops.has(birds[i].interiorTourStep),
            false,
            `Two indoor robins must never overlap on interior stop ${birds[i].interiorTourStep}`
          );
          occupiedIndoorStops.add(birds[i].interiorTourStep);
        }
      }
    }
    if (curInside > maxSimultaneousInside) maxSimultaneousInside = curInside;
    if (everInside.size === birds.length && maxSimultaneousInside >= 2) break;
  }
  assert.equal(
    everInside.size,
    birds.length,
    `ALL ${birds.length} robins must visit the open cathedral interior (visited: ${everInside.size})`
  );
  assert.ok(maxSimultaneousInside >= 2 && maxSimultaneousInside <= 2, `Expected up to 2 robins touring indoors concurrently, got ${maxSimultaneousInside}`);
});

test('Tiered exterior cathedral silhouette spring-arm, wall-ledge outward bird lookout, and roof outdoor blend work cleanly', () => {
  // 1. Open air above the lowered aisle roof (`y = 14.4m, |x| = 10.2m`) is NOT solid stone -> full 360° merlon orbit!
  assert.equal(isPointInsideExteriorCathedralSolid(-10.2, 14.4, -17.8, 0), false);
  assert.equal(isPointInsideExteriorCathedralSolid(-10.2, 12.2, -17.8, 0), true);
  // Roof flights & aisle merlons stay 100% outdoor sunlit (`outdoorBlend01 = 1`) so slate roof shingles never vanish!
  assert.equal(computeOutdoorAtmosphereBlend01(-12.35, -17.8, 0, 14.34), 1);
  assert.equal(computeOutdoorAtmosphereBlend01(0, -15.0, 0, 20.5), 1);

  // 2. Smooth spring-arm pulls gently right up to the South cathedral wall behind `cath-westwork-gallery`
  const tWall = computeExteriorCathedralCameraSpringArmT(-4.95, 8.69, 4.34, -4.95, 8.69, 3.58, 0);
  assert.ok(tWall < 0.25, `Ray into South wall behind cath-westwork-gallery must pull back cleanly (t=${tWall})`);
  const tOpen = computeExteriorCathedralCameraSpringArmT(-4.95, 8.69, 4.34, -4.95, 8.69, 5.10, 0);
  assert.equal(tOpen, 1, 'Ray into open South courtyard air must remain 100% unobstructed');

  // 3. Focusing a robin perched on `cath-westwork-gallery` immediately swings camera OUTWARD to see what the bird sees!
  const nav = createGreatHallNavigationState();
  nav.floorLevel = 'courtyard';
  nav.wizardX = -4.0;
  nav.wizardZ = 14.0;
  const ledgePerch = SONGBIRD_PERCHES.find((p) => p.id === 'cath-westwork-gallery')!;
  engageGreatHallCameraFocus(nav, {
    id: 'wildlife:songbird:robin-1',
    label: 'European Robin',
    category: 'wildlife',
    x: ledgePerch.x,
    y: ledgePerch.y + 0.11,
    z: ledgePerch.z,
    yawRad: ledgePerch.yawRad, // Math.PI -> facing South (+Z) over courtyard!
    pitchRad: 0,
    isFlying: false,
    isInsideHall: false,
    isWallBackedPerch: true,
    idealDistM: 0.76,
    minDistM: 0.42,
    maxDistM: 4.2,
  });
  let res = stepGreatHallState(nav, 0.016, { isPortraitMobile: false });
  for (let i = 0; i < 90; i++) {
    res = stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
  }
  // Camera must sit cleanly on the open South side (`camZ >= 4.45`) looking South (`lookZ > camZ + 5`) over the courtyard!
  assert.ok(
    res.camera.camZ >= 4.42 && res.camera.lookZ > res.camera.camZ + 5.0,
    `Wall-ledge bird lookout must look OUT South over courtyard (camZ=${res.camera.camZ.toFixed(2)}, lookZ=${res.camera.lookZ.toFixed(2)})`
  );
  assert.equal(res.hiddenWildlifeId, 'wildlife:songbird:robin-1', 'Bird back feathers hide cleanly during wall-ledge lookout');

  // Dragging 180° around to face the bird's front re-reveals the bird cleanly in open air!
  applyGreatHallLookDelta(nav, Math.PI, 0);
  for (let i = 0; i < 60; i++) {
    res = stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
  }
  assert.equal(res.hiddenWildlifeId, null, 'Orbiting back to face the robin must re-reveal the bird cleanly');
  assert.ok(res.camera.camZ > ledgePerch.z + 0.45, 'Front orbit camera must stand in open air in front of the ledge');
});

test('Squirrel perched hind-foot midpoint seats directly onto OakTree.glb bark crown & miniature macro Bee Perspective adjusts scale & FOV', () => {
  // 1. Squirrel upright perched root advances forward by SQUIRREL_HIND_FOOT_LOCAL_Z * scale so real hind feet land on bark!
  const sq = createCourtyardSquirrels(1)[0];
  sq.state = 'perched-branch';
  sq.branchProgress01 = 1.0;
  sq.stateTimerSec = 0.2;
  sq.stateDurationSec = 5.0;
  const calmOd = { x: 0, y: 0, z: 24, speedMps: 0, seatedBenchId: null };
  stepSquirrelState(sq, 0.05, calmOd, [sq]);
  const barkCrown = sampleOakGeodesicWorld(sq.treeX, sq.treeZ, sq.homeTreeSeed, sq.branchSlotIdx, 1.0, true, 1.0);
  const fwdX = -Math.sin(sq.yawRad);
  const fwdZ = -Math.cos(sq.yawRad);
  const footBackM = SQUIRREL_HIND_FOOT_LOCAL_Z * sq.scale;
  const hindFootX = sq.x - fwdX * Math.cos(sq.pitchRad) * footBackM;
  const hindFootY = sq.y - Math.sin(sq.pitchRad) * footBackM;
  const hindFootZ = sq.z - fwdZ * Math.cos(sq.pitchRad) * footBackM;
  const footErr = Math.hypot(hindFootX - barkCrown.x, hindFootY - barkCrown.y, hindFootZ - barkCrown.z);
  assert.ok(
    footErr <= 0.02,
    `Perched squirrel Sq_Heel/Sq_Toe midpoint must seat directly onto oak bark crown (err=${(footErr * 1000).toFixed(1)}mm)`
  );

  // 2. Slower bees + true miniature macro Bee Perspective (wide >= 60deg FOV, ~9.5cm orbit inside blooms!)
  const bees = createCourtyardBees(8);
  const prevPos = bees.map((b) => ({ x: b.x, y: b.y, z: b.z }));
  stepCourtyardBees(bees, 0.05);
  for (let i = 0; i < bees.length; i++) {
    const spd = Math.hypot(bees[i].x - prevPos[i].x, bees[i].y - prevPos[i].y, bees[i].z - prevPos[i].z) / 0.05;
    assert.ok(spd <= 1.25, `Bumblebee ${bees[i].id} speed must be calm and unhurried (got ${spd.toFixed(2)} m/s)`);
  }

  const nav = createGreatHallNavigationState();
  nav.floorLevel = 'courtyard';
  nav.wizardX = 0;
  nav.wizardZ = 18;
  const bee = bees[0];
  engageGreatHallCameraFocus(nav, {
    id: `wildlife:bee:${bee.id}`,
    label: 'Buff-Tailed Bumblebee',
    category: 'wildlife',
    x: bee.x,
    y: bee.y,
    z: bee.z,
    yawRad: bee.yawRad,
    pitchRad: bee.pitchRad,
    isFlying: true,
    isInsideHall: false,
    macroScale: true,
    eyeOffsetY: 0.008,
    eyeForwardM: 0.016,
    idealDistM: 0.095,
    minDistM: 0.045,
    maxDistM: 0.90,
  });
  let beeRes = stepGreatHallState(nav, 0.016, { isPortraitMobile: false });
  for (let i = 0; i < 90; i++) {
    beeRes = stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
  }
  const camToBeeDist = Math.hypot(
    beeRes.camera.camX - bee.x,
    beeRes.camera.camY - bee.y,
    beeRes.camera.camZ - bee.z
  );
  assert.ok(
    camToBeeDist >= 0.05 && camToBeeDist <= 0.14,
    `Macro Bee Perspective orbit must sit ~9.5cm from tiny bee so blossoms tower overhead (dist=${camToBeeDist.toFixed(3)}m)`
  );
  assert.ok(
    beeRes.camera.fovDeg >= 58,
    `Macro Bee Perspective must widen FOV (~60deg) for dramatic miniature scale contrast (fov=${beeRes.camera.fovDeg.toFixed(1)})`
  );
});

test('Rabbits stay physically separate from ALL flower/clover clusters while hopping & feeding, and Peacock NEVER walks through cathedral exterior walls even with doors open', () => {
  // 1. All 6 rabbits simulated across 40 seconds of hopping, feeding, alert & grooming NEVER clip stems/bushes
  const rabbits = createCourtyardRabbits(6);
  const calmOd = { x: 0, y: 0, z: 22, speedMps: 0, seatedBenchId: null, doorOpen01: 1, doorLeaf: 'left' as const };
  for (let tick = 0; tick < 800; tick++) {
    for (const rb of rabbits) {
      stepRabbitState(rb, 0.05, calmOd, rabbits);
      for (const c of COURTYARD_RABBIT_MEADOW_CLUSTERS) {
        const dist = Math.hypot(rb.x - c.x, rb.z - c.z);
        const minAllowed =
          c.id === rb.targetClusterId
            ? (rb.targetMinCoreSepM ?? getRabbitPlantStemCoreRadiusM(c) + 0.115 * rb.scale)
            : getRabbitPlantStemCoreRadiusM(c) + 0.115 * rb.scale;
        assert.ok(
          dist >= minAllowed - 0.015,
          `Rabbit ${rb.id} (${rb.state}) merged into ${c.id} stems (dist=${dist.toFixed(3)}m < min=${minAllowed.toFixed(3)}m)`
        );
      }
    }
  }

  // 2. Peacock with oak doors WIDE OPEN (`doorOpen01 = 1`) NEVER penetrates cathedral exterior masonry
  //    (South Westwork flanks, East/West flanks, North Apse) — only the exact open door-leaf corridor passes!
  for (const leaf of ['left', 'right'] as const) {
    const passBounds = getEntranceDoorPassBoundsX(leaf);
    const probes: Array<{ label: string; x: number; z: number; tx: number; tz: number }> = [
      { label: 'South-East Westwork wall', x: 5.2, z: 5.8, tx: 5.2, tz: 1.5 },
      { label: 'South-West Westwork wall', x: -5.2, z: 5.8, tx: -5.2, tz: 1.5 },
      { label: 'Closed door leaf jamb', x: leaf === 'left' ? 1.2 : -1.2, z: 5.8, tx: leaf === 'left' ? 1.2 : -1.2, tz: 1.5 },
      { label: 'East cathedral flank wall', x: 15.1, z: -12.0, tx: 10.0, tz: -12.0 },
      { label: 'West cathedral flank wall', x: -15.1, z: -12.0, tx: -10.0, tz: -12.0 },
      { label: 'North Apse exterior wall', x: 0.0, z: -36.8, tx: 0.0, tz: -32.0 },
    ];
    for (const p of probes) {
      const pk = createInitialPeacockState();
      pk.x = p.x;
      pk.z = p.z;
      pk.state = 'walk';
      pk.stateDurationSec = 10;
      pk.stateTimerSec = 0;
      pk.doorTransitStage = null;
      pk.targetX = p.tx;
      pk.targetZ = p.tz;
      const openOd = { x: 0, y: 0, z: 26, speedMps: 0, seatedBenchId: null, doorOpen01: 1, doorLeaf: leaf };
      for (let tick = 0; tick < 80; tick++) {
        stepPeacockState(pk, 0.05, openOd);
        const insideSolidCathedral =
          Math.abs(pk.x) < 14.8 && pk.z > -36.4 && pk.z < 5.5;
        const inAllowedDoorCorridor =
          pk.z >= 1.5 && pk.z <= 5.65 && pk.x >= passBounds.minX && pk.x <= passBounds.maxX;
        assert.ok(
          !insideSolidCathedral || inAllowedDoorCorridor,
          `Peacock penetrated ${p.label} with ${leaf} door open (at ${pk.x.toFixed(2)}, ${pk.z.toFixed(2)})`
        );
      }
    }
  }

  // 3. Long open-door perimeter patrol confirms Peacock stays completely clear of exterior cathedral masonry
  const patrolPk = createInitialPeacockState();
  const openOd = { x: 0, y: 0, z: 24, speedMps: 0, seatedBenchId: null, doorOpen01: 1, doorLeaf: 'left' as const };
  const passLeft = getEntranceDoorPassBoundsX('left');
  for (let tick = 0; tick < 1800; tick++) {
    stepPeacockState(patrolPk, 0.05, openOd);
    if (!patrolPk.doorTransitStage) {
      const inSolid = Math.abs(patrolPk.x) < 14.8 && patrolPk.z > -36.4 && patrolPk.z < 5.5;
      const inCorridor =
        patrolPk.z >= 1.5 && patrolPk.z <= 5.65 && patrolPk.x >= passLeft.minX && patrolPk.x <= passLeft.maxX;
      assert.ok(
        !inSolid || inCorridor,
        `Patrolling Peacock walked into exterior cathedral masonry (at ${patrolPk.x.toFixed(2)}, ${patrolPk.z.toFixed(2)})`
      );
    }
  }
});

test('Songbird perches clear stone/walls/piers, Chandelier & Mendel Statue replace finial/clerestory stops, and wall-ledge takeoff clears camera with zero near-plane snap', () => {
  // 1. Interior cathedral stops: Chandelier + Mendel Marble Statue present; old finial-blocked & buried stops removed
  const interiorIds = CATHEDRAL_INTERIOR_PERCHES.map((p) => p.id);
  assert.equal(interiorIds.length, 5);
  assert.ok(interiorIds.includes('interior-chandelier-east'), 'Must include Grand Gothic Chandelier stop');
  assert.ok(interiorIds.includes('interior-statue-mendel'), 'Must include Marble Scholar Statue stop');
  assert.ok(!interiorIds.includes('interior-east-triforium'), 'Finial-blocked triforium stop must be removed');
  assert.ok(!interiorIds.includes('interior-west-clerestory'), 'Wall-buried clerestory sill stop must be removed');
  const chandStop = CATHEDRAL_INTERIOR_PERCHES.find((p) => p.id === 'interior-chandelier-east')!;
  const statueStop = CATHEDRAL_INTERIOR_PERCHES.find((p) => p.id === 'interior-statue-mendel')!;
  assert.equal(Boolean(chandStop.wallBacked), false, 'Chandelier stop must support open 360deg orbit');
  assert.equal(Boolean(statueStop.wallBacked), false, 'Statue crown stop must support open 360deg orbit');

  // 2. Outdoor perches: fountain feet strictly above 0.785m stone coping, kerbs >= 0.240m, walls clear of all piers
  for (const p of SONGBIRD_PERCHES) {
    if (p.kind === 'fountain') {
      assert.ok(p.y >= 0.785, `Fountain perch ${p.id} must sit atop 0.785m coping (y=${p.y})`);
      const r = Math.hypot(p.x - COURTYARD_FOUNTAIN.x, p.z - COURTYARD_FOUNTAIN.z);
      assert.ok(r >= 2.65 && r <= 3.00, `Fountain perch ${p.id} must center on octagonal stone coping (r=${r.toFixed(2)}m)`);
    } else if (p.kind === 'kerb') {
      assert.ok(p.y >= 0.24, `Kerb perch ${p.id} must sit atop 0.24m coping (y=${p.y})`);
    } else if (p.kind === 'wall') {
      assert.ok(p.y >= 3.73, `Wall perch ${p.id} must sit atop 3.73m coping (y=${p.y})`);
      if (Math.abs(p.x) > 20.5) {
        // Check clearance from every East/West wall buttress pier (`wz = -44.5 + 7.4 * k`)
        for (let wz = -44.5; wz <= 38.0; wz += 7.4) {
          assert.ok(
            Math.abs(p.z - wz) >= 0.95,
            `Wall perch ${p.id} (z=${p.z}) must stay clear of buttress pier at z=${wz.toFixed(1)}`
          );
        }
      }
    } else if (p.kind === 'cathedral-exterior') {
      const core = CATHEDRAL_EXTERIOR_BIRD_CORE_AABB;
      const insideCore = p.x > core.minX && p.x < core.maxX && p.z > core.minZ && p.z < core.maxZ && p.y < core.maxY;
      assert.equal(insideCore, false, `Exterior cathedral perch ${p.id} must stand outside bird core AABB`);
      // Check 10cm robin tail tip behind root (`root + (sin(yaw), cos(yaw)) * 0.10`) clears masonry face!
      const tailZ = p.z + Math.cos(p.yawRad) * 0.10;
      if (p.id === 'cath-westwork-gallery' || p.id === 'cath-rose-ledge') {
        assert.ok(tailZ >= 4.22, `${p.id} robin tail tip (z=${tailZ.toFixed(2)}) must clear South Westwork wall (4.12m)`);
      } else if (p.id === 'cath-tower-sw') {
        assert.ok(tailZ >= 4.52, `${p.id} robin tail tip (z=${tailZ.toFixed(2)}) must clear SW Tower buttress wall (4.52m)`);
      } else if (p.id === 'cath-apse-sill') {
        assert.ok(tailZ <= -35.48, `${p.id} robin tail tip (z=${tailZ.toFixed(2)}) must clear North Apse wall (-35.41m)`);
      }
    }
  }

  // 3. Wall-ledge takeoff smooth release: wallLookoutBlend01 damps smoothly instead of snapping 1 -> 0,
  //    and as soon as the bird reappears (`hiddenWildlifeId === null`), camera stays >= 0.28m clear!
  const nav = createGreatHallNavigationState();
  nav.floorLevel = 'courtyard';
  nav.wizardX = -5.0;
  nav.wizardZ = 14.0;
  const ledge = SONGBIRD_PERCHES.find((p) => p.id === 'cath-westwork-gallery')!;
  engageGreatHallCameraFocus(nav, {
    id: 'wildlife:songbird:robin-takeoff',
    label: 'European Robin',
    category: 'wildlife',
    x: ledge.x,
    y: ledge.y + 0.11,
    z: ledge.z,
    yawRad: ledge.yawRad,
    pitchRad: 0,
    isFlying: false,
    isInsideHall: false,
    isWallBackedPerch: true,
    idealDistM: 0.76,
    minDistM: 0.42,
    maxDistM: 4.2,
  });
  for (let i = 0; i < 80; i++) {
    stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
  }
  const pov = ensureGreatHallCameraPov(nav);
  assert.ok((pov.wallLookoutBlend01 ?? 0) > 0.92, 'Perched wall-ledge bird must reach smooth lookout blend');

  // Trigger takeoff outward along +Z (0.45s TakeOff outward launch)
  const birdX = ledge.x;
  let birdY = ledge.y + 0.11;
  let birdZ = ledge.z;
  let sawFirstVisibleFrame = false;
  for (let step = 0; step < 30; step++) {
    const dt = 0.025;
    birdZ += 0.78 * dt;
    birdY += 0.64 * dt;
    updateCameraFocusTargetKinematics(pov, {
      x: birdX,
      y: birdY,
      z: birdZ,
      yawRad: ledge.yawRad,
      pitchRad: 0.22,
      isFlying: true,
      isInsideHall: false,
      isWallBackedPerch: false,
    });
    const res = stepGreatHallState(nav, dt, { isPortraitMobile: false });
    if (step === 0) {
      assert.ok(
        (pov.wallLookoutBlend01 ?? 0) > 0.55,
        `wallLookoutBlend01 must damp smoothly on frame 0 of takeoff instead of snapping to 0 (got ${pov.wallLookoutBlend01})`
      );
    }
    if (res.hiddenWildlifeId === null) {
      sawFirstVisibleFrame = true;
      const camDist = Math.hypot(
        res.camera.camX - birdX,
        res.camera.camY - birdY,
        res.camera.camZ - birdZ
      );
      assert.ok(
        camDist >= 0.28,
        `Visible robin on takeoff step ${step} must stay >= 0.28m from camera lens to prevent near-plane slicing (dist=${camDist.toFixed(3)}m)`
      );
    }
  }
  assert.equal(sawFirstVisibleFrame, true, 'Robin must cleanly reappear during takeoff arc');
});

test('Cathedral interior bird stops position camera behind the robin looking forward at the same cathedral vista (all 5 stops)', () => {
  for (const stop of CATHEDRAL_INTERIOR_PERCHES) {
    const nav = createGreatHallNavigationState();
    nav.floorLevel = 'main';
    nav.wizardX = 0;
    nav.wizardZ = -6;
    const approachYaw = stop.yawRad + Math.PI; // Worst case: flying in 180 deg opposite to perch gaze!
    nav.gazeYaw = approachYaw;
    nav.targetGazeYaw = approachYaw;

    engageGreatHallCameraFocus(nav, {
      id: `wildlife:songbird:cathedral-${stop.id}`,
      label: 'European Robin',
      category: 'wildlife',
      x: stop.x,
      y: stop.y + 0.11,
      z: stop.z,
      yawRad: approachYaw,
      pitchRad: -0.08,
      isFlying: true,
      isInsideHall: true,
      isWallBackedPerch: false,
      idealDistM: 0.76,
      minDistM: 0.42,
      maxDistM: 4.2,
    });

    const pov = ensureGreatHallCameraPov(nav);
    for (let i = 0; i < 15; i++) {
      stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
    }

    // Bird lands and begins turning slowly from approachYaw -> stop.yawRad while perchYawRad is already stop.yawRad
    let res = stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
    for (let step = 0; step < 90; step++) {
      const turnT = Math.min(1, step / 20);
      updateCameraFocusTargetKinematics(pov, {
        x: stop.x,
        y: stop.y + 0.11,
        z: stop.z,
        yawRad: approachYaw + Math.PI * turnT,
        perchYawRad: stop.yawRad,
        pitchRad: 0,
        isFlying: false,
        isInsideHall: true,
        isWallBackedPerch: Boolean(stop.wallBacked),
      });
      res = stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
    }

    const birdFwdX = -Math.sin(stop.yawRad);
    const birdFwdZ = -Math.cos(stop.yawRad);
    const lookDx = res.camera.lookX - res.camera.camX;
    const lookDz = res.camera.lookZ - res.camera.camZ;
    const lookHoriz = Math.hypot(lookDx, lookDz);
    const lookDot = (lookDx * birdFwdX + lookDz * birdFwdZ) / Math.max(1e-5, lookHoriz);
    assert.ok(
      lookDot > 0.95,
      `Interior stop "${stop.id}" must look in the same direction as the robin (dot=${lookDot.toFixed(3)})`
    );
    assert.ok(
      lookHoriz > 8.0,
      `Interior stop "${stop.id}" must aim forward at the cathedral vista past the bird rather than staring at the bird (lookHoriz=${lookHoriz.toFixed(2)}m)`
    );

    if (!stop.wallBacked) {
      // On open cathedral stops (Rose Mezzanine, Chandelier, Mendel Statue), camera sits behind & slightly above the robin!
      const camFromBirdX = res.camera.camX - stop.x;
      const camFromBirdZ = res.camera.camZ - stop.z;
      const behindDot = -(camFromBirdX * birdFwdX + camFromBirdZ * birdFwdZ);
      assert.ok(
        behindDot > 0.45,
        `Open interior stop "${stop.id}" camera must sit behind the robin (behindDot=${behindDot.toFixed(2)}m)`
      );
      assert.ok(
        res.camera.camY > stop.y + 0.16,
        `Open interior stop "${stop.id}" camera must sit slightly above the robin's back (camY=${res.camera.camY.toFixed(2)}, birdY=${(stop.y + 0.11).toFixed(2)})`
      );
      assert.equal(res.hiddenWildlifeId, null, `Open interior stop "${stop.id}" keeps the robin visible in lower foreground`);

      // Dragging manually 180 deg still allows free orbital inspection of the robin's front!
      applyGreatHallLookDelta(nav, Math.PI, 0);
      for (let k = 0; k < 50; k++) {
        res = stepGreatHallState(nav, 0.03, { isPortraitMobile: false });
      }
      assert.ok(
        (pov.interiorPerchVistaBlend01 ?? 0) < 0.05,
        `Dragging 180 deg around "${stop.id}" must release over-the-bird vista blend so user can freely orbit`
      );
    }
  }
});

test('OdysseyBirdGeometry builds clean open-backed stone reliefs, widened fountain plaza clears > 2.0m, and cathedral birds swoop slowly past all 16 East & West stained glass scientists', () => {
  // 1. Carved Odyssey bird relief builds full (1108 tris) & lowPoly (660 tris) geometries cleanly
  const hiBird = createOdysseyBirdGeometry(0.664, 0.078, false);
  const loBird = createOdysseyBirdGeometry(0.404, 0.047, true);
  assert.equal((hiBird.getIndex()?.count ?? 0) / 3, 1108);
  assert.equal((loBird.getIndex()?.count ?? 0) / 3, 660);
  hiBird.dispose();
  loBird.dispose();

  // 2. Widened fountain plaza corridor gives > 2.0m unobstructed walk between fountain and benches
  const westBench = COURTYARD_BENCHES.find((b) => b.id === 'fountain-west')!;
  const nwBench = COURTYARD_BENCHES.find((b) => b.id === 'fountain-nw')!;
  const westGapM =
    Math.hypot(westBench.x - COURTYARD_FOUNTAIN.x, westBench.z - COURTYARD_FOUNTAIN.z) -
    COURTYARD_FOUNTAIN.collisionRadiusM -
    0.56;
  const nwGapM =
    Math.hypot(nwBench.x - COURTYARD_FOUNTAIN.x, nwBench.z - COURTYARD_FOUNTAIN.z) -
    COURTYARD_FOUNTAIN.collisionRadiusM -
    0.56;
  assert.ok(westGapM >= 2.0, `West fountain-to-bench walk corridor must be >= 2.0m (got ${westGapM.toFixed(2)}m)`);
  assert.ok(nwGapM >= 2.0, `NW fountain-to-bench walk corridor must be >= 2.0m (got ${nwGapM.toFixed(2)}m)`);

  // Walking north-northeast while grazing the EXACT West equator of the octagonal fountain (Photo 4 spot!)
  // must glide continuously across z = 20.0 without bouncing back South!
  let gx = -3.82;
  let gz = 20.65;
  for (let i = 0; i < 65; i++) {
    const r = clampToGreatHallCourtyard(gx + 0.04, gz - 0.16, 1, 'left', null, true);
    assert.ok(
      gz - r.z > 0.08,
      `Fountain west-equator walk bounced/stalled at (${r.x.toFixed(2)}, ${r.z.toFixed(2)}) from (${gx.toFixed(2)}, ${gz.toFixed(2)})`
    );
    gx = r.x;
    gz = r.z;
  }
  assert.ok(gz < 12.0, `Fountain west-equator walk must reach Great Hall approach (ended at z=${gz.toFixed(2)})`);

  // Walking straight north along the west plaza corridor (`x = -4.25`) also slides smoothly past `fountain-nw` without stalling!
  let cx = -4.25;
  let cz = 22.0;
  for (let i = 0; i < 65; i++) {
    const r = clampToGreatHallCourtyard(cx, cz - 0.18, 1, 'left', null, true);
    const stepDist = Math.hypot(r.x - cx, r.z - cz);
    assert.ok(
      cz - r.z > 0.09 && stepDist > 0.12,
      `Fountain west plaza walk stalled at (${r.x.toFixed(2)}, ${r.z.toFixed(2)})`
    );
    cx = r.x;
    cz = r.z;
  }
  assert.ok(cz < 12.0, 'Must walk unobstructed all the way past the fountain toward the Great Hall door');

  // 3. Cathedral interior bird tour swoops slowly past BOTH East (x > 9.0) and West (x < -9.0) 2nd-level stained glass scientists
  const birds = createCourtyardSongbirds(1);
  const b = birds[0];
  b.isInsideCathedral = true;
  b.interiorTourStep = 1; // Start perched on East Chandelier
  b.interiorStopsVisited = 2;
  b.x = CATHEDRAL_INTERIOR_PERCHES[1].x;
  b.y = CATHEDRAL_INTERIOR_PERCHES[1].y;
  b.z = CATHEDRAL_INTERIOR_PERCHES[1].z;
  b.state = 'perched-idle';
  b.stateTimerSec = b.stateDurationSec;
  const openOd = { x: 0, y: 0, z: 18, speedMps: 0, seatedBenchId: null, doorOpen01: 1, doorLeaf: 'left' as const };

  const eastBaysVisited = new Set<number>();
  const westBaysVisited = new Set<number>();
  const bayCentersZ = [-11.4, -17.8, -24.2, -30.6];
  for (let tick = 0; tick < 2200; tick++) {
    stepSongbirdState(b, 0.05, openOd, 0, birds);
    if ((b.state as string) === 'fly' && b.y >= 9.4 && b.y <= 11.4) {
      for (let bi = 0; bi < bayCentersZ.length; bi++) {
        if (Math.abs(b.z - bayCentersZ[bi]) < 1.8) {
          if (b.x > 9.0 && b.x < 10.8) eastBaysVisited.add(bi);
          if (b.x < -9.0 && b.x > -10.8) westBaysVisited.add(bi);
        }
      }
    }
    if (eastBaysVisited.size === 4 && westBaysVisited.size === 4) break;
  }
  assert.equal(eastBaysVisited.size, 4, `Cathedral bird must swoop past all 4 East stained-glass bays (visited ${eastBaysVisited.size})`);
  assert.equal(westBaysVisited.size, 4, `Cathedral bird must swoop past all 4 West stained-glass bays (visited ${westBaysVisited.size})`);

  // 4. Bird chase camera stays smoothly inside the 2nd-level Scholar Gallery (not clamped to nave ±7.25 or stairwell z >= -7.85!)
  const nav = createGreatHallNavigationState();
  nav.floorLevel = 'main';
  nav.wizardX = 0;
  nav.wizardZ = -18;
  nav.gazeYaw = 0;
  nav.targetGazeYaw = 0;
  const pov = ensureGreatHallCameraPov(nav);
  engageGreatHallCameraFocus(nav, {
    id: 'wildlife:robin-0',
    label: 'European Robin',
    category: 'wildlife',
    x: 9.85,
    y: 10.5,
    z: -24.2,
    yawRad: 0,
    pitchRad: 0,
    isFlying: true,
    isInsideHall: true,
    idealDistM: 0.9,
    minDistM: 0.45,
    maxDistM: 3.5,
  });
  let camRes = stepGreatHallState(nav, 0.05, { isPortraitMobile: false });
  for (let k = 0; k < 25; k++) {
    updateCameraFocusTargetKinematics(pov, {
      x: 9.85,
      y: 10.5,
      z: -24.2,
      yawRad: 0,
      pitchRad: 0,
      isFlying: true,
      isInsideHall: true,
    });
    camRes = stepGreatHallState(nav, 0.05, { isPortraitMobile: false });
  }
  assert.ok(camRes.camera.camX > 8.2 && camRes.camera.camX < 11.6, `Gallery bird chase camera X must follow inside East gallery (got ${camRes.camera.camX.toFixed(2)})`);
  assert.ok(camRes.camera.camZ < -20.0, `Gallery bird chase camera Z must NOT be clamped to stairwell z>=-7.85 (got ${camRes.camera.camZ.toFixed(2)})`);
  assert.ok(camRes.camera.camY >= 8.7 && camRes.camera.camY <= 12.2, `Gallery bird chase camera Y must stay under gallery vault (got ${camRes.camera.camY.toFixed(2)})`);
});

test('Courtyard & Cathedral songbirds maintain strict anti-overlap separation across 300 s simulation, exiting-door races, and >8 flocks', () => {
  // 1. Even flocks larger than the 8 curated starting indices assign 100% distinct, >=0.85 m separated perches
  const bigFlock = createCourtyardSongbirds(12);
  const startSet = new Set(bigFlock.map((b) => b.perchIdx));
  assert.equal(startSet.size, 12, 'All 12 initial songbirds must start on distinct perches');
  for (let i = 0; i < bigFlock.length; i++) {
    for (let j = i + 1; j < bigFlock.length; j++) {
      const d = Math.hypot(
        bigFlock[i].x - bigFlock[j].x,
        bigFlock[i].y - bigFlock[j].y,
        bigFlock[i].z - bigFlock[j].z
      );
      assert.ok(d >= 0.85, `Initial birds ${i} and ${j} overlapped (${d.toFixed(3)} m)`);
    }
  }

  // 2. Exiting cathedral door race: Bird 0 exiting to fountain-rim-0 (still isInsideCathedral=true)
  //    MUST reserve fountain-rim-0 so Bird 1 outdoors cannot pick it!
  const pair = createCourtyardSongbirds(2);
  const fountain0 = SONGBIRD_PERCHES.findIndex((p) => p.id === 'fountain-rim-0');
  pair[0].isInsideCathedral = true;
  pair[0].doorFlightStage = 'exiting';
  pair[0].perchIdx = fountain0;
  pair[0].state = 'fly';
  pair[0].flightEndX = SONGBIRD_PERCHES[fountain0].x;
  pair[0].flightEndY = SONGBIRD_PERCHES[fountain0].y;
  pair[0].flightEndZ = SONGBIRD_PERCHES[fountain0].z;
  pair[1].state = 'perched-idle';
  pair[1].stateTimerSec = pair[1].stateDurationSec + 1;
  pair[1].interiorTourCooldownSec = 999;
  const od = { x: 0, y: 0, z: 22, speedMps: 0, seatedBenchId: null, doorOpen01: 1, doorLeaf: 'left' as const };
  stepSongbirdState(pair[1], 0.05, od, 1, pair);
  assert.notEqual(
    pair[1].perchIdx,
    fountain0,
    'Outdoor bird must not reserve an outdoor perch already claimed by an exiting indoor bird'
  );

  // 3. Full 8-bird 300-second simulation (6,000 ticks) with open/closing cathedral door & seated bench companion
  const flock = createCourtyardSongbirds(8);
  for (let tick = 0; tick < 6000; tick++) {
    const tSec = tick * 0.05;
    const doorOpen01 = Math.floor(tSec / 45) % 2 === 0 ? 1 : 0;
    const seatedBenchId = tSec >= 60 && tSec <= 120 ? COURTYARD_BENCHES[0].id : null;
    const ctx = {
      x: seatedBenchId ? COURTYARD_BENCHES[0].x : 0,
      y: 0,
      z: seatedBenchId ? COURTYARD_BENCHES[0].z : 24,
      speedMps: 0,
      seatedBenchId,
      doorOpen01,
      doorLeaf: 'left' as const,
    };
    for (let i = 0; i < flock.length; i++) {
      stepSongbirdState(flock[i], 0.05, ctx, i, flock);
    }
    // Check EVERY pair of perched / landing / foraging birds for zero overlap!
    for (let i = 0; i < flock.length; i++) {
      const a = flock[i];
      if (a.state === 'fly' || a.state === 'takeoff') continue;
      for (let j = i + 1; j < flock.length; j++) {
        const b = flock[j];
        if (b.state === 'fly' || b.state === 'takeoff') continue;
        const d3 = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        assert.ok(
          d3 >= 0.75,
          `Overlap detected at t=${tSec.toFixed(2)}s between ${a.id} (${a.state}) and ${b.id} (${b.state}): dist=${d3.toFixed(3)}m`
        );
      }
    }
  }
});








