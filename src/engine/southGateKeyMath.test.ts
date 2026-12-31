import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import { getSubjectSubtopics } from '../data/subjectCatalog';
import {
  createInitialProgress,
  parseImportedProgress,
  serializeProgress,
} from './progress';
import {
  COURTYARD_BENCHES,
  COURTYARD_WALK_MAX_Z,
} from './greatHallCourtyardMath';
import { batchMergeStaticGroupByMaterial } from './greatHallCathedralGeometry';
import { HALL_MAX_Z, clampToGreatHallFloor } from './greatHallMath';
import { createGreatHallCourtyardStageAssembly } from './greatHallCourtyardGeometry';
import {
  buildGreatHallScoreboardViewModel,
  mountGreatHallScoreboardDisplay,
} from './greatHallScoreboardRuntime';
import {
  CATHEDRAL_KEY_SUBJECT_IDS,
  GREAT_HALL_SCOREBOARD_SPEC,
  SOUTH_GATE_KEY_PROP_SPEC,
  SOUTH_GATE_SPEC,
  assessSouthGateKeyEligibility,
  canReadGreatHallScoreboard,
  computeSouthGateWingTipSpan,
  crossedContactEvents,
  reconcileSouthGateKeyState,
} from './southGateKeyMath';
import { mountSouthGateKeyOnActor } from './southGateKeyPropRuntime';
import {
  SOUTH_GATE_CLOSED_STATE,
  SOUTH_GATE_KEY_CLIPS,
  advanceSouthGateClip,
  evaluateSouthGateProximity,
  settleSouthGateAndKey,
  type SouthGateKeyClipName,
} from './southGatePlaybackRuntime';
import type { UserProgress } from '../types/curriculum';

function markLessonsComplete(base: UserProgress, lessonIds: readonly string[]): UserProgress {
  const lessons = { ...base.lessons };
  for (const id of lessonIds) {
    lessons[id] = {
      completed: true,
      highestStepIndex: 5,
      firstTryCorrect: 4,
      totalQuestions: 4,
    };
  }
  return { ...base, lessons };
}

test('Progress parser enforces strict booleans, safe legacy defaults, and open-gate ownership invariant', () => {
  const poisonedJson = JSON.stringify({
    version: 1,
    streakDays: 3,
    xp: 250,
    keyEarned: 'false',
    keyPresentationPending: 'true',
    southGateOpen: 1,
    lessons: {
      'm-alg-1': { completed: 'false', highestStepIndex: 2, firstTryCorrect: 0, totalQuestions: 2 },
      'm-alg-2': { completed: 1, highestStepIndex: 2, firstTryCorrect: 1, totalQuestions: 2 },
      'm-alg-3': { completed: true, highestStepIndex: 4, firstTryCorrect: 3, totalQuestions: 3 },
    },
  });
  const parsed = parseImportedProgress(poisonedJson);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.data.lessons['m-alg-1']?.completed, false, 'String "false" must NOT coerce to completed=true');
  assert.equal(parsed.data.lessons['m-alg-2']?.completed, false, 'Number 1 must NOT coerce to completed=true');
  assert.equal(parsed.data.lessons['m-alg-3']?.completed, true);
  assert.equal(parsed.data.keyEarned, false);
  assert.equal(parsed.data.keyPresentationPending, false);
  assert.equal(parsed.data.southGateOpen, false);

  // Legacy v1 save without new key flags defaults cleanly to false
  const legacy = parseImportedProgress(JSON.stringify({ version: 1, xp: 100, lessons: {} }));
  assert.equal(legacy.ok, true);
  if (!legacy.ok) return;
  assert.equal(legacy.data.keyEarned, false);
  assert.equal(legacy.data.keyPresentationPending, false);
  assert.equal(legacy.data.southGateOpen, false);

  // Pending alone never grants ownership
  const pendingOnly = parseImportedProgress(
    JSON.stringify({ version: 1, keyEarned: false, keyPresentationPending: true, southGateOpen: false, lessons: {} })
  );
  assert.equal(pendingOnly.ok, true);
  if (!pendingOnly.ok) return;
  assert.equal(pendingOnly.data.keyEarned, false);
  assert.equal(pendingOnly.data.keyPresentationPending, false);

  // Open gate always implies ownership and clears pending presentation
  const openGate = parseImportedProgress(
    JSON.stringify({ version: 1, keyEarned: false, keyPresentationPending: true, southGateOpen: true, lessons: {} })
  );
  assert.equal(openGate.ok, true);
  if (!openGate.ok) return;
  assert.equal(openGate.data.southGateOpen, true);
  assert.equal(openGate.data.keyEarned, true);
  assert.equal(openGate.data.keyPresentationPending, false);

  // Round-trip export/import preserves flags
  const roundTrip = parseImportedProgress(serializeProgress(openGate.data));
  assert.equal(roundTrip.ok, true);
  if (!roundTrip.ok) return;
  assert.deepEqual(
    {
      keyEarned: roundTrip.data.keyEarned,
      keyPresentationPending: roundTrip.data.keyPresentationPending,
      southGateOpen: roundTrip.data.southGateOpen,
    },
    { keyEarned: true, keyPresentationPending: false, southGateOpen: true }
  );
});

test('South Gate Key eligibility against live 8-Subject / 60-Subtopic / 424-Lesson cathedral catalogue', () => {
  assert.equal(CATHEDRAL_KEY_SUBJECT_IDS.length, 8);
  let totalSubtopics = 0;
  let totalLessons = 0;
  for (const sid of CATHEDRAL_KEY_SUBJECT_IDS) {
    const subs = getSubjectSubtopics(sid);
    assert.ok(subs.length > 0, `Subject ${sid} must have subtopics`);
    totalSubtopics += subs.length;
    for (const sub of subs) {
      totalLessons += sub.lessons.length;
    }
  }
  assert.equal(totalSubtopics, 60, 'Expected 60 cathedral Subtopics');
  assert.equal(totalLessons, 424, 'Expected 424 cathedral Lessons');

  // Empty progress is ineligible
  const emptyRes = reconcileSouthGateKeyState(createInitialProgress(), getSubjectSubtopics);
  assert.equal(emptyRes.ready, true);
  assert.equal(emptyRes.award, false);
  assert.equal(emptyRes.counts?.eligible, false);
  assert.equal(emptyRes.progress.keyEarned, false);

  // Route A: completing any ONE entire Subject qualifies independently
  for (const sid of CATHEDRAL_KEY_SUBJECT_IDS) {
    const allIds = getSubjectSubtopics(sid).flatMap((sub) => sub.lessons.map((l) => l.id));
    const p = markLessonsComplete(createInitialProgress(), allIds);
    const res = reconcileSouthGateKeyState(p, getSubjectSubtopics);
    assert.equal(res.ready, true);
    assert.equal(res.counts?.fullSubject, true, `Full subject ${sid} must satisfy Route A`);
    assert.equal(res.counts?.acrossSubjects, false);
    assert.equal(res.award, true, `First qualification via ${sid} must emit award=true`);
    assert.equal(res.progress.keyEarned, true);
    assert.equal(res.progress.keyPresentationPending, true);
    // Second reconcile never double-awards
    const second = reconcileSouthGateKeyState(res.progress, getSubjectSubtopics);
    assert.equal(second.award, false);
    assert.equal(second.progress.keyEarned, true);
  }

  // Route B: completing 1 Subtopic in each of all 8 cathedral Subjects qualifies
  const oneSubPerSubjectIds = CATHEDRAL_KEY_SUBJECT_IDS.flatMap((sid) =>
    getSubjectSubtopics(sid)[0].lessons.map((l) => l.id)
  );
  const routeBProgress = markLessonsComplete(createInitialProgress(), oneSubPerSubjectIds);
  const routeBRes = reconcileSouthGateKeyState(routeBProgress, getSubjectSubtopics);
  assert.equal(routeBRes.counts?.fullSubject, false);
  assert.equal(routeBRes.counts?.acrossSubjects, true);
  assert.equal(routeBRes.award, true);
  assert.equal(routeBRes.progress.keyEarned, true);

  // Near miss: 7/8 Subjects + 1 lesson short in the 8th must NOT qualify
  const nearMissIds = oneSubPerSubjectIds.slice(0, -1);
  const nearMiss = reconcileSouthGateKeyState(
    markLessonsComplete(createInitialProgress(), nearMissIds),
    getSubjectSubtopics
  );
  assert.equal(nearMiss.counts?.eligible, false);
  assert.equal(nearMiss.award, false);
  assert.equal(nearMiss.progress.keyEarned, false);

  // High XP & unrelated village IDs grant zero key credit
  const highXpOnly: UserProgress = {
    ...markLessonsComplete(createInitialProgress(), ['village-bakery-1', 'village-apothecary-1']),
    xp: 999999,
    streakDays: 365,
  };
  const xpRes = reconcileSouthGateKeyState(highXpOnly, getSubjectSubtopics);
  assert.equal(xpRes.counts?.eligible, false);
  assert.equal(xpRes.award, false);

  // Both routes simultaneously still issue only ONE award
  const mathAllIds = getSubjectSubtopics('math').flatMap((sub) => sub.lessons.map((l) => l.id));
  const bothRes = reconcileSouthGateKeyState(
    markLessonsComplete(routeBProgress, mathAllIds),
    getSubjectSubtopics
  );
  assert.equal(bothRes.counts?.fullSubject, true);
  assert.equal(bothRes.counts?.acrossSubjects, true);
  assert.equal(bothRes.award, true);
  assert.equal(reconcileSouthGateKeyState(bothRes.progress, getSubjectSubtopics).award, false);

  // Catalogue loading guard: empty subtopics => ready=false, award=false
  const unloaded = reconcileSouthGateKeyState(routeBProgress, () => []);
  assert.equal(unloaded.ready, false);
  assert.equal(unloaded.award, false);
  assert.equal(unloaded.counts, null);

  // Non-revocation invariant: previously earned access is NEVER revoked even if catalogue expands later
  const alreadyOwned: UserProgress = {
    ...createInitialProgress(),
    keyEarned: true,
    keyPresentationPending: false,
    southGateOpen: true,
  };
  const preserved = reconcileSouthGateKeyState(alreadyOwned, getSubjectSubtopics);
  assert.equal(preserved.award, false);
  assert.equal(preserved.progress.keyEarned, true);
  assert.equal(preserved.progress.southGateOpen, true);
  assert.equal(preserved.progress.keyPresentationPending, false);

  // Empty direct assessment never throws or qualifies
  const emptyAssess = assessSouthGateKeyEligibility([], getSubjectSubtopics, createInitialProgress());
  assert.equal(emptyAssess.eligible, false);
});

test('canReadGreatHallScoreboard enforces main floor, reader radius, body facing, clear sight, and finite inputs', () => {
  const [rx, rz] = GREAT_HALL_SCOREBOARD_SPEC.readerCenter;
  const clampedClassic = clampToGreatHallFloor(4.3, 1.45);
  const clampedWall = clampToGreatHallFloor(4.3, HALL_MAX_Z);
  assert.ok(Math.abs(clampedClassic.x - 4.3) < 1e-6 && Math.abs(clampedClassic.z - 1.45) < 1e-6);
  assert.ok(Math.abs(clampedWall.x - 4.3) < 1e-6 && Math.abs(clampedWall.z - HALL_MAX_Z) < 1e-6);
  // Both (4.30, 1.45) and standing right up against the wall stop at Z = 2.10 qualify
  for (const testZ of [1.45, rz, HALL_MAX_Z]) {
    assert.equal(
      canReadGreatHallScoreboard({
        floorLevel: 'main',
        wizardX: rx,
        wizardZ: testZ,
        wizardBodyYaw: Math.PI, // facing +Z directly toward Z = 3.245
        clearSight: true,
      }),
      true,
      `Expected scoreboard readable at (4.30, ${testZ})`
    );
  }
  // Mezzanine above NEVER triggers
  assert.equal(
    canReadGreatHallScoreboard({
      floorLevel: 'gallery',
      wizardX: rx,
      wizardZ: rz,
      wizardBodyYaw: Math.PI,
      clearSight: true,
    }),
    false
  );
  // Outside reader radius (stepping back into nave or over near oak doors) fails
  assert.equal(
    canReadGreatHallScoreboard({
      floorLevel: 'main',
      wizardX: rx,
      wizardZ: rz - GREAT_HALL_SCOREBOARD_SPEC.readerRadiusM - 0.1,
      wizardBodyYaw: Math.PI,
      clearSight: true,
    }),
    false
  );
  assert.equal(
    canReadGreatHallScoreboard({
      floorLevel: 'main',
      wizardX: 2.5,
      wizardZ: HALL_MAX_Z,
      wizardBodyYaw: Math.PI,
      clearSight: true,
    }),
    false
  );
  // Facing away (> 45 deg) fails; 40 deg passes
  assert.equal(
    canReadGreatHallScoreboard({
      floorLevel: 'main',
      wizardX: rx,
      wizardZ: rz,
      wizardBodyYaw: 0,
      clearSight: true,
    }),
    false
  );
  assert.equal(
    canReadGreatHallScoreboard({
      floorLevel: 'main',
      wizardX: rx,
      wizardZ: rz,
      wizardBodyYaw: Math.PI + (40 * Math.PI) / 180,
      clearSight: true,
    }),
    true
  );
  // Obstructed sightline or non-finite values fail
  assert.equal(
    canReadGreatHallScoreboard({
      floorLevel: 'main',
      wizardX: rx,
      wizardZ: rz,
      wizardBodyYaw: Math.PI,
      clearSight: false,
    }),
    false
  );
  assert.equal(
    canReadGreatHallScoreboard({
      floorLevel: 'main',
      wizardX: Number.NaN,
      wizardZ: rz,
      wizardBodyYaw: Math.PI,
      clearSight: true,
    }),
    false
  );
});

test('crossedContactEvents catches every crossed marker chronologically even across skipped low-FPS frames', () => {
  const markers = [
    { timeSec: 0.0, event: 'start' as const },
    { timeSec: 1.4, event: 'insert' as const },
    { timeSec: 0.55, event: 'draw' as const },
    { timeSec: 2.1, event: 'withdraw' as const },
  ];
  const initialJump = crossedContactEvents(markers, -0.001, 1.5);
  assert.deepEqual(
    initialJump.map((m) => m.event),
    ['start', 'draw', 'insert']
  );
  // Exact boundary does NOT re-fire previously delivered markers
  const nextTick = crossedContactEvents(markers, 1.4, 2.1);
  assert.deepEqual(
    nextTick.map((m) => m.event),
    ['withdraw']
  );
  assert.deepEqual(crossedContactEvents(markers, 2.1, 1.0), []);
  assert.deepEqual(crossedContactEvents(markers, Number.NaN, 1.0), []);
});

test('SOUTH_GATE_SPEC geometry, open tip span, lane wall clearance, and measured Odysseus arm reach', () => {
  const closed = computeSouthGateWingTipSpan(0, 0);
  assert.ok(Math.abs(closed.clearSpanM - SOUTH_GATE_SPEC.centerGapM) < 1e-6);

  const open = computeSouthGateWingTipSpan(1, 1);
  assert.ok(Math.abs(open.leftTipX - 2.1546) < 0.005);
  assert.ok(Math.abs(open.leftTipZ - 42.062) < 0.005);
  assert.ok(Math.abs(open.rightTipX - -2.1546) < 0.005);
  assert.ok(Math.abs(open.rightTipZ - 42.062) < 0.005);
  assert.ok(Math.abs(open.clearSpanM - 4.309) < 0.005, `Expected ~4.31m open span, got ${open.clearSpanM}`);
  assert.ok(
    SOUTH_GATE_SPEC.westLaneWallSafeStartZ - open.rightTipZ >= 0.70,
    'westLaneWall must start >= 0.70m south of open SouthGateRight tip'
  );

  // Verify all 4 stances against measured Odysseus-Explorer-v5-rev4 left arm (upper 0.227 + fore 0.220 = 0.448m wrist, 0.563m palm)
  // LeftUpperArm local [-0.231, 1.343, 0] -> when actor faces +Z (yaw = PI), world offset is (+0.231, 1.343, 0)
  // Idle SunStaff local [+0.407, 1.201, -0.353] -> facing +Z, world offset is (-0.407, 1.201, +0.353)
  const wristMax = 0.448;
  const palmMax = 0.563;
  const shoulderAt = (s: { x: number; z: number }) => new THREE.Vector3(s.x + 0.231, 1.343, s.z);

  const unlockDist = shoulderAt(SOUTH_GATE_SPEC.stances.unlock).distanceTo(
    new THREE.Vector3(...SOUTH_GATE_SPEC.keyGripSeated)
  );
  assert.ok(unlockDist <= wristMax * 0.92, `Unlock stance reach ${unlockDist.toFixed(3)}m exceeds 92% wrist reach`);
  const unlockStaffZ = SOUTH_GATE_SPEC.stances.unlock.z + 0.353;
  assert.ok(
    SOUTH_GATE_SPEC.gatePlaneZ - unlockStaffZ >= 0.15,
    `Unlock stance SunStaff clearance ${(SOUTH_GATE_SPEC.gatePlaneZ - unlockStaffZ).toFixed(3)}m < 0.15m`
  );

  const pushLeftDist = shoulderAt(SOUTH_GATE_SPEC.stances.pushLeft).distanceTo(new THREE.Vector3(0.36, 1.15, 39.26));
  assert.ok(pushLeftDist <= wristMax * 0.92);

  const leverDist = shoulderAt(SOUTH_GATE_SPEC.stances.liftDropBolt).distanceTo(
    new THREE.Vector3(...SOUTH_GATE_SPEC.dropBoltLeverHandle)
  );
  assert.ok(leverDist <= palmMax * 0.85);

  const pushRightDist = shoulderAt(SOUTH_GATE_SPEC.stances.pushRight).distanceTo(new THREE.Vector3(-0.26, 1.15, 39.26));
  assert.ok(pushRightDist <= wristMax * 0.92);

  // Phase 1 walk limit stays solid and south-vista bench clears the gate approach
  assert.equal(COURTYARD_WALK_MAX_Z, 37.04);
  const vistaBench = COURTYARD_BENCHES.find((b) => b.id === 'south-vista');
  assert.ok(vistaBench);
  assert.equal(vistaBench.x, 9.6);
  assert.equal(vistaBench.z, 35.55);
  assert.equal(vistaBench.facingYawRad, 0);
});

test('Courtyard assembly builds dynamic split South Gate wings, lock/bolt controls, and upward-wound brook/lane', () => {
  const stubMat = new THREE.MeshBasicMaterial();
  const assembly = createGreatHallCourtyardStageAssembly(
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

  const left = assembly.southGateLeftGroup;
  const right = assembly.southGateRightGroup;
  assert.equal(left.name, 'SouthGateLeft');
  assert.equal(right.name, 'SouthGateRight');
  assert.equal(left.userData.dynamic, true);
  assert.equal(right.userData.dynamic, true);
  assert.ok(left.getObjectByName('LockCase'));
  assert.ok(left.getObjectByName('BrassPlate'));
  assert.ok(left.getObjectByName('LockMouth'));
  assert.ok(left.getObjectByName('LockTipTarget'));
  const deadbolt = left.getObjectByName('Deadbolt')!;
  assert.ok(deadbolt);
  assert.ok(right.getObjectByName('Receiver'));
  const dropBolt = right.getObjectByName('DropBolt')!;
  assert.ok(dropBolt);
  assert.ok(dropBolt.getObjectByName('LiftLever'));
  assert.ok(assembly.rootGroup.getObjectByName('GroundSocket'));
  assert.ok(assembly.rootGroup.getObjectByName('SouthGatePierLanternGlass'));

  // Closed default check
  assembly.rootGroup.updateMatrixWorld(true);
  const deadboltLockedX = deadbolt.position.x;
  const dropBoltLockedY = dropBolt.position.y;
  assert.equal(left.rotation.y, 0);
  assert.equal(right.rotation.y, 0);

  // Fully open + retracted deadbolt + lifted drop bolt
  assembly.setSouthGateState({
    deadboltRetract01: 1,
    dropBoltLift01: 1,
    leftOpen01: 1,
    rightOpen01: 1,
  });
  assert.ok(Math.abs(deadbolt.position.x - (deadboltLockedX + 0.08)) < 1e-6);
  assert.ok(Math.abs(dropBolt.position.y - (dropBoltLockedY + 0.14)) < 1e-6);
  assert.ok(Math.abs(left.rotation.y - SOUTH_GATE_SPEC.leftOpenAngleRad) < 1e-6);
  assert.ok(Math.abs(right.rotation.y - SOUTH_GATE_SPEC.rightOpenAngleRad) < 1e-6);

  // Verify the brook water ribbon & south gravel lane have upward (+Y) face normals after Courtyard.patch
  const checkUpwardWinding = (geo: THREE.BufferGeometry, label: string) => {
    const pos = geo.getAttribute('position');
    const idx = geo.getIndex();
    assert.ok(idx && idx.count >= 6, `${label} must be indexed`);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();
    const n = new THREE.Vector3();
    let upward = 0;
    const tris = idx.count / 3;
    for (let t = 0; t < tris; t++) {
      a.fromBufferAttribute(pos, idx.getX(t * 3));
      b.fromBufferAttribute(pos, idx.getX(t * 3 + 1));
      c.fromBufferAttribute(pos, idx.getX(t * 3 + 2));
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      n.crossVectors(ab, ac);
      if (n.y > 0) upward++;
    }
    assert.equal(upward, tris, `${label}: expected all ${tris} triangles wound upward (+Y), got ${upward}`);
  };

  const brookMesh = assembly.rootGroup.getObjectByName('CotswoldMeadowBrook') as THREE.Mesh | undefined;
  assert.ok(brookMesh && brookMesh.geometry instanceof THREE.BufferGeometry, 'Expected CotswoldMeadowBrook mesh');
  checkUpwardWinding(brookMesh.geometry, 'CotswoldMeadowBrook');

  const laneMesh = assembly.rootGroup.getObjectByName('SouthGravelLane') as THREE.Mesh | undefined;
  assert.ok(laneMesh && laneMesh.geometry instanceof THREE.BufferGeometry, 'Expected SouthGravelLane mesh');
  checkUpwardWinding(laneMesh.geometry, 'SouthGravelLane');

  assembly.dispose();
  stubMat.dispose();
});

test('Bundled SouthGateKey.glb & BeltKeeper.glb contracts and actor-scoped mountSouthGateKeyOnActor handoffs', () => {
  const propsDir = path.resolve(process.cwd(), 'public/assets/models/props');
  for (const [file, requiredNodes] of [
    ['SouthGateKey.glb', ['SouthGateKey', 'KeyGrip', 'BeltSeat', 'LockTip']],
    ['BeltKeeper.glb', ['BeltKeeper']],
  ] as const) {
    const filePath = path.join(propsDir, file);
    assert.equal(fs.existsSync(filePath), true, `Expected ${file} in public/assets/models/props`);
    const buf = fs.readFileSync(filePath);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF');
    const jsonLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as {
      nodes?: Array<{ name?: string }>;
      materials?: Array<{ alphaMode?: string }>;
    };
    const names = new Set((gltf.nodes ?? []).map((n) => n.name));
    for (const req of requiredNodes) {
      assert.equal(names.has(req), true, `${file} missing required node "${req}"`);
    }
    assert.equal(gltf.materials?.length, 1, `${file} must use 1 compact opaque material`);
  }

  // Build mock actor with Spine + LeftHand and mock prop scenes matching exact anchor offsets
  const actor = new THREE.Group();
  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 1.05, 0);
  const leftHand = new THREE.Group();
  leftHand.name = 'LeftHand';
  leftHand.position.set(-0.28, 0.96, -0.18);
  actor.add(spine, leftHand);

  const keyScene = new THREE.Group();
  const keyRoot = new THREE.Group();
  keyRoot.name = 'SouthGateKey';
  for (const [anchorName, y] of Object.entries(SOUTH_GATE_KEY_PROP_SPEC.anchorsLocalY)) {
    const marker = new THREE.Object3D();
    marker.name = anchorName;
    marker.position.set(0, y, 0);
    keyRoot.add(marker);
  }
  keyScene.add(keyRoot);

  const keeperScene = new THREE.Group();
  const keeperRoot = new THREE.Group();
  keeperRoot.name = 'BeltKeeper';
  keeperScene.add(keeperRoot);

  const kit = mountSouthGateKeyOnActor({ actor, keyScene, keeperScene });
  assert.equal(kit.key.visible, false);
  assert.equal(kit.keeper.visible, false);

  // Accept -> parented to LeftHand KeyGripSocket with KeyGrip aligned to socket origin
  kit.accept();
  assert.equal(kit.key.parent, kit.leftGripSocket);
  assert.equal(kit.key.visible, true);
  assert.equal(kit.keeper.visible, true);

  // Stow -> parented to BeltKeySocket with BeltSeat matching beltSocket origin (< 1e-6m)
  kit.stow();
  assert.equal(kit.key.parent, kit.beltSocket);
  const beltSeatWorld = new THREE.Vector3();
  const beltSocketWorld = new THREE.Vector3();
  kit.key.getObjectByName('BeltSeat')!.getWorldPosition(beltSeatWorld);
  kit.beltSocket.getWorldPosition(beltSocketWorld);
  assert.ok(beltSeatWorld.distanceTo(beltSocketWorld) < 1e-5);

  // Insert into movingLockTip -> LockTip matches target world position (< 1e-6m)
  const lockTip = new THREE.Object3D();
  lockTip.position.set(0.2, 1.1, 39.23);
  lockTip.updateMatrixWorld(true);
  kit.insert(lockTip);
  assert.equal(kit.key.parent, lockTip);
  const keyTipWorld = new THREE.Vector3();
  kit.key.getObjectByName('LockTip')!.getWorldPosition(keyTipWorld);
  assert.ok(keyTipWorld.distanceTo(lockTip.position) < 1e-5);

  // Withdraw -> Stow -> JumpingJacks tunic removal hides BOTH key & keeper cleanly
  kit.withdraw();
  assert.equal(kit.key.parent, kit.leftGripSocket);
  kit.stow();
  kit.setHiddenForTunicRemoval(true);
  assert.equal(kit.key.visible, false);
  assert.equal(kit.keeper.visible, false);
  kit.setHiddenForTunicRemoval(false);
  assert.equal(kit.key.visible, true);
  assert.equal(kit.keeper.visible, true);

  // Restore(false) hides both & unparents key; detach restores scenes cleanly
  kit.restore(false);
  assert.equal(kit.key.visible, false);
  assert.equal(kit.keeper.visible, false);
  kit.detach();
  assert.equal(kit.key.parent, keyScene);
  assert.equal(kit.keeper.parent, keeperScene);
  assert.equal(actor.getObjectByName('BeltKeySocket'), undefined);
  assert.equal(actor.getObjectByName('KeyGripSocket'), undefined);
});

test('Bundled meshless animation GLBs and .events.json manifests match SOUTH_GATE_KEY_CLIPS bit-for-bit', () => {
  const animDir = path.resolve(process.cwd(), 'public/assets/models/animations');
  const sets = ['AcceptKey', 'KeyBeltActions', 'UseSouthGateKey'] as const;
  let checkedClips = 0;

  for (const suffix of sets) {
    const stem = `Odysseus-${suffix}`;
    const glbBytes = fs.readFileSync(path.join(animDir, `${stem}.glb`));
    const manifest = JSON.parse(
      fs.readFileSync(path.join(animDir, `${stem}.events.json`), 'utf8')
    ) as {
      sha256: string;
      clips: Array<{
        name: SouthGateKeyClipName;
        duration: number;
        events: Array<{ event: string; timeSec: number }>;
        curves?: Record<string, Array<[number, number]>>;
      }>;
    };

    const actualSha = crypto.createHash('sha256').update(glbBytes).digest('hex');
    assert.equal(actualSha, manifest.sha256, `${stem}.glb SHA-256 mismatch`);

    const jsonLen = glbBytes.readUInt32LE(12);
    const header = JSON.parse(glbBytes.subarray(20, 20 + jsonLen).toString('utf8')) as {
      nodes?: unknown[];
      meshes?: unknown[];
      skins?: unknown[];
      materials?: unknown[];
      textures?: unknown[];
      images?: unknown[];
      animations?: Array<{ name?: string }>;
    };
    assert.equal(header.nodes?.length, 118, `${stem}.glb must preserve exact 118-node hierarchy`);
    assert.equal(header.meshes, undefined, `${stem}.glb must be meshless`);
    assert.equal(header.skins, undefined, `${stem}.glb must have zero skins`);
    assert.equal(header.materials, undefined, `${stem}.glb must have zero materials`);
    assert.equal(header.textures, undefined, `${stem}.glb must have zero textures`);
    assert.equal(header.images, undefined, `${stem}.glb must have zero images`);

    const glbClipNames = (header.animations ?? []).map((a) => a.name);
    const manifestClipNames = manifest.clips.map((c) => c.name);
    assert.deepEqual(glbClipNames, manifestClipNames);

    for (const c of manifest.clips) {
      const runtimeSpec = SOUTH_GATE_KEY_CLIPS[c.name];
      assert.ok(runtimeSpec, `Missing runtime clip spec for ${c.name}`);
      assert.equal(runtimeSpec.duration, c.duration, `Duration mismatch for ${c.name}`);
      assert.deepEqual(
        runtimeSpec.events.map((e) => ({ event: e.event, timeSec: e.timeSec })),
        c.events.map((e) => ({ event: e.event, timeSec: e.timeSec })),
        `Event markers mismatch for ${c.name}`
      );
      checkedClips++;
    }
  }
  assert.equal(checkedClips, 7, 'Expected all 7 South Gate Key animation clips verified');
});

test('GreatHallScoreboard.glb binary contract, view-model, and dynamic DisplaySurface/IdleCrest gating', () => {
  const boardPath = path.resolve(process.cwd(), 'public/assets/models/hall/GreatHallScoreboard.glb');
  assert.equal(fs.existsSync(boardPath), true, 'Expected GreatHallScoreboard.glb under public/assets/models/hall');
  const buf = fs.readFileSync(boardPath);
  assert.equal(buf.toString('ascii', 0, 4), 'glTF');
  assert.ok(buf.length <= 2.5 * 1024 * 1024, 'GreatHallScoreboard.glb must stay <= 2.5 MB');
  const jsonLen = buf.readUInt32LE(12);
  const header = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8')) as {
    nodes?: Array<{ name?: string; extras?: { dynamic?: boolean } }>;
    materials?: Array<{ name?: string; alphaMode?: string }>;
  };
  assert.equal(header.materials?.length, 4, 'Expected 4 opaque PBR materials');
  for (const mat of header.materials ?? []) {
    assert.notEqual(mat.alphaMode, 'BLEND', `Scoreboard material ${mat.name} must not use BLEND`);
  }
  const byName = new Map((header.nodes ?? []).map((n) => [n.name, n]));
  assert.ok(byName.has('GreatHallScoreboard'));
  assert.equal(byName.get('DisplaySurface')?.extras?.dynamic, true);
  assert.equal(byName.get('IdleCrest')?.extras?.dynamic, true);

  // Build view model & verify dynamic IdleCrest toggle strictly follows canReadGreatHallScoreboard
  const model = buildGreatHallScoreboardViewModel(createInitialProgress());
  assert.equal(model.subjects.length, 8);
  assert.equal(model.totalLessons, 424);
  assert.equal(model.keyStatus, 'locked');

  const anchor = new THREE.Group();
  const mockScene = new THREE.Group();
  const board = new THREE.Group();
  board.name = 'GreatHallScoreboard';
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.84), new THREE.MeshBasicMaterial());
  screen.name = 'DisplaySurface';
  screen.userData.dynamic = true;
  const crest = new THREE.Group();
  crest.name = 'IdleCrest';
  crest.userData.dynamic = true;
  board.add(screen, crest);
  mockScene.add(board);

  const display = mountGreatHallScoreboardDisplay({ scene: mockScene, anchor, lite: true });
  assert.equal(crest.visible, true, 'IdleCrest must be visible at rest');

  // Standing on mezzanine above board -> stays hidden
  assert.equal(
    display.update(
      { floorLevel: 'gallery', wizardX: 4.3, wizardZ: 1.45, wizardBodyYaw: Math.PI, clearSight: true },
      '1',
      model,
      null
    ),
    false
  );
  assert.equal(crest.visible, true);

  // Standing on main floor at reader mark facing board with clear sight -> switches to reading mode
  assert.equal(
    display.update(
      { floorLevel: 'main', wizardX: 4.3, wizardZ: 1.45, wizardBodyYaw: Math.PI, clearSight: true },
      '1',
      model,
      null
    ),
    true
  );
  assert.equal(crest.visible, false);

  // Losing clear sight immediately restores IdleCrest
  assert.equal(
    display.update(
      { floorLevel: 'main', wizardX: 4.3, wizardZ: 1.45, wizardBodyYaw: Math.PI, clearSight: false },
      '1',
      model,
      null
    ),
    false
  );
  assert.equal(crest.visible, true);
  display.dispose();
});

test('Full 6-clip South Gate playback sequence enforces latch prerequisites, low-FPS marker jumps, and settle guards', () => {
  // Build mock actor & mounted key kit
  const actor = new THREE.Group();
  const spine = new THREE.Group();
  spine.name = 'Spine';
  const leftHand = new THREE.Group();
  leftHand.name = 'LeftHand';
  actor.add(spine, leftHand);
  const keyScene = new THREE.Group();
  const keyRoot = new THREE.Group();
  keyRoot.name = 'SouthGateKey';
  for (const [name, y] of Object.entries(SOUTH_GATE_KEY_PROP_SPEC.anchorsLocalY)) {
    const m = new THREE.Object3D();
    m.name = name;
    m.position.set(0, y, 0);
    keyRoot.add(m);
  }
  keyScene.add(keyRoot);
  const keeperScene = new THREE.Group();
  const keeperRoot = new THREE.Group();
  keeperRoot.name = 'BeltKeeper';
  keeperScene.add(keeperRoot);

  const kit = mountSouthGateKeyOnActor({ actor, keyScene, keeperScene });
  kit.stow();
  const lockTarget = new THREE.Object3D();
  const gateState = { ...SOUTH_GATE_CLOSED_STATE };
  const applied = { ...SOUTH_GATE_CLOSED_STATE };
  const setGate = (next: Partial<typeof applied>) => Object.assign(applied, next);
  const noopSeek = () => {};

  // Guard: pushing Left wing before deadbolt is retracted throws
  assert.throws(() => {
    advanceSouthGateClip({
      clip: SOUTH_GATE_KEY_CLIPS.PushSouthGateLeft,
      prev: -1,
      now: 1.16,
      seek: noopSeek,
      kit,
      lockTarget,
      state: gateState,
      setSouthGateState: setGate,
    });
  });

  // 1. DrawKey (single coarse low-FPS frame jump still fires draw)
  const fired: string[] = [];
  advanceSouthGateClip({
    clip: SOUTH_GATE_KEY_CLIPS.DrawKey,
    prev: -1,
    now: 1.25,
    seek: noopSeek,
    kit,
    onMarker: (ev) => fired.push(ev),
  });
  assert.equal(kit.key.parent, kit.leftGripSocket);

  // 2. UseKeyUnlock (coarse jump crosses insert, turnStart, deadboltFree, turnReturn, withdraw in order)
  advanceSouthGateClip({
    clip: SOUTH_GATE_KEY_CLIPS.UseKeyUnlock,
    prev: -1,
    now: 2.55,
    seek: noopSeek,
    kit,
    lockTarget,
    state: gateState,
    setSouthGateState: setGate,
    onMarker: (ev) => fired.push(ev),
  });
  assert.deepEqual(fired, ['draw', 'insert', 'turnStart', 'deadboltFree', 'turnReturn', 'withdraw']);
  assert.equal(kit.key.parent, kit.leftGripSocket, 'Key returns to hand at withdraw');
  assert.equal(gateState.deadboltRetract01, 1, 'Deadbolt stays retracted after key returns to 0');

  // 3. StowKey
  advanceSouthGateClip({
    clip: SOUTH_GATE_KEY_CLIPS.StowKey,
    prev: -1,
    now: 1.3,
    seek: noopSeek,
    kit,
  });
  assert.equal(kit.key.parent, kit.beltSocket);

  // Guard: lifting drop bolt before Left wing opens throws
  assert.throws(() => {
    advanceSouthGateClip({
      clip: SOUTH_GATE_KEY_CLIPS.LiftSouthGateDropBolt,
      prev: -1,
      now: 1.6,
      seek: noopSeek,
      kit,
      state: gateState,
      setSouthGateState: setGate,
    });
  });

  // 4. PushSouthGateLeft -> 5. LiftSouthGateDropBolt -> 6. PushSouthGateRight
  advanceSouthGateClip({
    clip: SOUTH_GATE_KEY_CLIPS.PushSouthGateLeft,
    prev: -1,
    now: 1.16,
    seek: noopSeek,
    kit,
    state: gateState,
    setSouthGateState: setGate,
  });
  assert.equal(gateState.leftOpen01, 1);

  advanceSouthGateClip({
    clip: SOUTH_GATE_KEY_CLIPS.LiftSouthGateDropBolt,
    prev: -1,
    now: 1.6,
    seek: noopSeek,
    kit,
    state: gateState,
    setSouthGateState: setGate,
  });
  assert.equal(gateState.dropBoltLift01, 1);

  advanceSouthGateClip({
    clip: SOUTH_GATE_KEY_CLIPS.PushSouthGateRight,
    prev: -1,
    now: 1.16,
    seek: noopSeek,
    kit,
    state: gateState,
    setSouthGateState: setGate,
  });
  assert.deepEqual(applied, {
    deadboltRetract01: 1,
    leftOpen01: 1,
    dropBoltLift01: 1,
    rightOpen01: 1,
  });

  // settleSouthGateAndKey rejects unlocked=true without earned=true
  assert.throws(() => {
    settleSouthGateAndKey({
      kit,
      state: gateState,
      setSouthGateState: setGate,
      earned: false,
      unlocked: true,
    });
  });
  settleSouthGateAndKey({
    kit,
    state: gateState,
    setSouthGateState: setGate,
    earned: true,
    unlocked: false,
  });
  assert.deepEqual(applied, SOUTH_GATE_CLOSED_STATE);
  assert.equal(kit.key.visible, true);
  kit.detach();
});

test('evaluateSouthGateProximity requires standing on courtyard floor between piers facing +Z within approach band', () => {
  for (const testZ of [36.0, COURTYARD_WALK_MAX_Z]) {
    assert.equal(
      evaluateSouthGateProximity({
        floorLevel: 'courtyard',
        wizardX: 0,
        wizardZ: testZ,
        wizardBodyYaw: Math.PI,
        seated: false,
      }).near,
      true,
      `Expected South Gate near at Z = ${testZ}`
    );
  }
  // Seated, wrong floor, facing away, outside piers, or too far north in courtyard all fail
  assert.equal(
    evaluateSouthGateProximity({
      floorLevel: 'courtyard',
      wizardX: 0,
      wizardZ: COURTYARD_WALK_MAX_Z,
      wizardBodyYaw: Math.PI,
      seated: true,
    }).near,
    false
  );
  assert.equal(
    evaluateSouthGateProximity({
      floorLevel: 'main',
      wizardX: 0,
      wizardZ: COURTYARD_WALK_MAX_Z,
      wizardBodyYaw: Math.PI,
      seated: false,
    }).near,
    false
  );
  assert.equal(
    evaluateSouthGateProximity({
      floorLevel: 'courtyard',
      wizardX: 0,
      wizardZ: COURTYARD_WALK_MAX_Z,
      wizardBodyYaw: 0,
      seated: false,
    }).near,
    false
  );
  assert.equal(
    evaluateSouthGateProximity({
      floorLevel: 'courtyard',
      wizardX: 3.1,
      wizardZ: COURTYARD_WALK_MAX_Z,
      wizardBodyYaw: Math.PI,
      seated: false,
    }).near,
    false
  );
  assert.equal(
    evaluateSouthGateProximity({
      floorLevel: 'courtyard',
      wizardX: 0,
      wizardZ: 34.5, // Too far north in courtyard
      wizardBodyYaw: Math.PI,
      seated: false,
    }).near,
    false
  );
});

test('batchMergeStaticGroupByMaterial preserves empty dynamic anchor nodes in the scene graph', () => {
  const root = new THREE.Group();
  const wallGroup = new THREE.Group();
  wallGroup.position.set(0, 0, 3.6);
  const mat = new THREE.MeshBasicMaterial();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 0.2), mat);
  const anchor = new THREE.Object3D();
  anchor.name = 'GreatHallScoreboardBayAnchor';
  anchor.userData.dynamic = true;
  anchor.position.set(4.3, 0, -0.075);
  wallGroup.add(wall, anchor);
  root.add(wallGroup);

  const tracked: THREE.BufferGeometry[] = [];
  batchMergeStaticGroupByMaterial(root, (g) => {
    tracked.push(g);
    return g;
  }, false);

  const found = root.getObjectByName('GreatHallScoreboardBayAnchor');
  assert.equal(found, anchor, 'Dynamic anchor must NOT be pruned by batchMergeStaticGroupByMaterial');
  for (const g of tracked) g.dispose();
  wall.geometry.dispose();
  mat.dispose();
});

test('SouthGateRight includes solid forged-iron palm push plate at (-0.26, 1.15, 39.26) from SouthGateRight-pad.patch', () => {
  const stubMat = new THREE.MeshBasicMaterial();
  const assembly = createGreatHallCourtyardStageAssembly(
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
  const rightIron = assembly.southGateRightGroup.getObjectByName('SouthGateRightIron') as THREE.Mesh | undefined;
  assert.ok(rightIron && rightIron.geometry instanceof THREE.BufferGeometry);
  const pos = rightIron.geometry.getAttribute('position');
  // Local palm pad bounds: x in [2.38..2.82], y in [1.06..1.24], z in [-0.020..+0.006]
  let padVerts = 0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (x >= 2.379 && x <= 2.821 && y >= 1.059 && y <= 1.241 && z >= -0.021 && z <= 0.007) {
      padVerts++;
    }
  }
  assert.ok(padVerts >= 24, `Expected solid iron push-plate vertices on SouthGateRightIron, found ${padVerts}`);
  assembly.dispose();
  stubMat.dispose();
});

