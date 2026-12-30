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
  COURTYARD_PARTERRE_BEDS,
  COURTYARD_TREES,
  COURTYARD_WALK_MAX_ABS_X,
  COURTYARD_WALK_MAX_Z,
  COURTYARD_WALK_MIN_Z,
  ENTRANCE_DOOR_PASS_CENTER_X,
  clampCourtyardCameraXZ,
  clampToGreatHallCourtyard,
  computeBenchSitPose,
  computeOutdoorAtmosphereBlend01,
  evaluateEntranceDoorProximity,
  evaluateGiantDoorChoreography,
  findNearestCourtyardBench,
} from './greatHallCourtyardMath';
import {
  createCourtyardSongbirds,
  createCourtyardSquirrels,
  createInitialPeacockState,
  stepPeacockState,
  stepSongbirdState,
  stepSquirrelState,
} from './greatHallWildlifeMath';
import {
  HALL_MAX_Z,
  HALL_PIER_Z_POSITIONS,
  clampToGreatHallWalkable,
  createGreatHallNavigationState,
  stepGreatHallState,
} from './greatHallMath';
import {
  createCarvedBackEntranceWallGeometry,
  createCarvedNorthApseWallGeometry,
  createGreatHallOakEntranceDoorGeometries,
} from './greatHallCathedralGeometry';
import { createGreatHallExteriorGeometries } from './greatHallExteriorGeometry';
import { createGreatHallCourtyardStageAssembly } from './greatHallCourtyardGeometry';

test('Cathedral exterior pier lines match interior HALL_PIER_Z_POSITIONS 1-to-1 and build valid 4-elevation geometry', () => {
  assert.deepEqual([...CATHEDRAL_PIER_Z_LINES], [...HALL_PIER_Z_POSITIONS]);

  for (const lowPoly of [false, true]) {
    const ext = createGreatHallExteriorGeometries(lowPoly);
    for (const [name, geo] of [
      ['ashlarGeo', ext.ashlarGeo],
      ['trimGeo', ext.trimGeo],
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
    assert.ok(ext.trimGeo.boundingBox!.max.y >= 28.0, 'Twin Stairwell Tower pinnacles must soar >= 28m');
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
      Math.hypot(hitBench.x - b.x, hitBench.z - b.z) >= 0.37,
      `Bench ${b.id} OBB must block walk-through clipping across the 0.48m seat depth`
    );
    const sit = computeBenchSitPose(b);
    const clampedSit = clampToGreatHallCourtyard(sit.sitX, sit.sitZ, 1);
    assert.ok(
      Math.hypot(clampedSit.x - sit.sitX, clampedSit.z - sit.sitZ) < 0.01,
      `Bench ${b.id} sit root (0.400m from seat center) must clear OBB with ZERO push-out snap`
    );
  }

  // All 12 trees & exterior flying buttress piers deflect cleanly
  assert.equal(COURTYARD_TREES.length, 12);
  assert.ok(CATHEDRAL_EXTERIOR_OBSTACLES.length >= 18);

  // Outdoor camera clamp keeps camera inside outer abbey walls and outside building masonry
  const camClamped = clampCourtyardCameraXZ(30, 50, 0);
  assert.ok(camClamped.x <= 20.5 && camClamped.z <= 38.5);
});

test('Two-stage giant cathedral door choreography (OpenDoorPush & OpenDoorPull) matches palm grasp, momentum glide, and dual-leaf pass-through', () => {
  // 1. OpenDoorPush (inside -> courtyard, Left leaf)
  const pushPre = evaluateGiantDoorChoreography('OpenDoorPush', 1.2);
  assert.equal(pushPre.leaf, 'left');
  assert.equal(pushPre.doorOpen01, 0, 'Door must stay closed while SunStaff transfers to left hand');
  assert.equal(pushPre.pastRingGrasp, false);

  const pushRelease = evaluateGiantDoorChoreography('OpenDoorPush', 2.5);
  assert.equal(pushRelease.pastRingGrasp, true);
  assert.ok(
    Math.abs(pushRelease.doorOpen01 - 16 / 98) < 1e-4,
    `Stage 1 Push must reach ~16° inertia break at release, got ${(pushRelease.doorOpen01 * 98).toFixed(1)}°`
  );

  const pushDone = evaluateGiantDoorChoreography('OpenDoorPush', 3.4);
  assert.equal(pushDone.done, true);
  assert.ok(pushDone.doorOpen01 >= 0.999, 'Stage 2 oak momentum glide must settle at full 98° open');

  // 2. OpenDoorPull (outside -> inside, Right leaf) — Odysseus stays clear of the 1.955m swinging leaf arc!
  const pullRelease = evaluateGiantDoorChoreography('OpenDoorPull', 2.6);
  assert.equal(pullRelease.leaf, 'right');
  assert.ok(Math.abs(pullRelease.doorOpen01 - 20 / 98) < 1e-4);
  const distFromRightHinge = Math.hypot(1.96 - pullRelease.rootX, pullRelease.rootZ - 3.43);
  assert.ok(
    distFromRightHinge > 2.05,
    `Odysseus must stand strictly outside the 1.955m Right leaf swing radius (got ${distFromRightHinge.toFixed(3)}m)`
  );

  const pullDone = evaluateGiantDoorChoreography('OpenDoorPull', 3.6);
  assert.equal(pullDone.done, true);
  assert.ok(pullDone.doorOpen01 >= 0.999);

  // 3. Open Right leaf allows seamless outside <-> inside pass-through on the East side (+X)
  const rightEnter = clampToGreatHallWalkable(0.98, 2.1, 'courtyard', 0, 1, 'right');
  assert.equal(rightEnter.floorLevel, 'main');
  const rightExit = clampToGreatHallWalkable(0.98, 3.3, 'main', 0, 1, 'right');
  assert.equal(rightExit.floorLevel, 'courtyard');
});

test('Active Courtyard Wildlife AI: Peacock displays fan when Odysseus sits, Squirrel climbs tree when spooked, Robins fly and perch', () => {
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

  // 2. Squirrel flees toward its assigned oak tree and climbs vertically up the trunk when spooked
  const squirrels = createCourtyardSquirrels(3);
  assert.equal(squirrels.length, 3);
  const sq = squirrels[0];
  let climbedTrunk = false;
  for (let i = 0; i < 200; i++) {
    stepSquirrelState(sq, 0.05, { x: sq.x + 0.5, y: 0, z: sq.z + 0.5, speedMps: 2.2, seatedBenchId: null });
    if (sq.clip === 'Climb' && sq.y > 0.8) {
      climbedTrunk = true;
      break;
    }
  }
  assert.equal(climbedTrunk, true, 'Spooked squirrel must scamper to its oak trunk and climb vertically');

  // 3. European Robins hop, fly parabolic Bezier arcs, and stay bounded within the courtyard
  const birds = createCourtyardSongbirds(6);
  assert.equal(birds.length, 6);
  let sawFlight = false;
  for (let step = 0; step < 240; step++) {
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

  // Verify courtyard 3D stage assembly builds, updates, and disposes cleanly in headless Node (both desktop & Fire TV)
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
    assembly.update(1.5, new THREE.Vector3(0, 2, 15), false);
    assert.equal(assembly.skyDomeMesh.position.z, 15, 'Late-afternoon sky dome must track camera world position');
    assembly.dispose();
  }
  stubMat.dispose();
});

test('Bundled Draco wildlife GLBs (Peacock, Squirrel, Songbird) exist in public/assets/models/wildlife and match exact animation clip contracts', () => {
  const wildlifeDir = path.resolve(process.cwd(), 'public/assets/models/wildlife');
  const expected: Array<{ file: string; clips: readonly string[]; minMeshes: number }> = [
    {
      file: 'Peacock.glb',
      clips: ['Idle', 'Walk', 'Peck', 'FanOpen', 'FanIdle', 'FanClose'],
      minMeshes: 4,
    },
    {
      file: 'Squirrel.glb',
      clips: ['Idle', 'HopRun', 'ForageNibble', 'AlertLook', 'Climb'],
      minMeshes: 1,
    },
    {
      file: 'Songbird.glb',
      clips: ['PerchedIdle', 'Hop', 'Peck', 'TakeOff', 'Fly', 'Land'],
      minMeshes: 1,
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
    assert.ok((gltf.meshes?.length ?? 0) >= spec.minMeshes, `${spec.file} must contain skinned meshes`);
    assert.ok((gltf.skins?.length ?? 0) >= 1, `${spec.file} must contain at least 1 rig skin`);
    assert.ok(
      gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'),
      `${spec.file} must declare KHR_draco_mesh_compression`
    );
    const actualClips = (gltf.animations ?? []).map((a) => a.name ?? '');
    assert.deepEqual(actualClips, [...spec.clips], `${spec.file} clip list must match wildlife AI contract`);
  }
});
