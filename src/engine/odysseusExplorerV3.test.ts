import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  EXPLORER_FOCUS_MAX_RIGHT_RAD,
  ODYSSEUS_EXPLORER_V3_ALL_CLIPS,
  ODYSSEUS_EXPLORER_V3_EXPECTED_JOINT_COUNT,
  ODYSSEUS_EXPLORER_V3_GESTURES,
  ODYSSEUS_EXPLORER_V3_MORPH_NAMES,
  ODYSSEUS_EXPLORER_V3_REVISION,
  approachSpeed,
  computeBodyLocalFocus,
  computeGreatHallClearance,
  computeSubjectChamberClearance,
  createExplorer,
  explorerState,
  type Gesture,
} from './odysseusExplorerV3';
import {
  HALL_NAVE_HALF_WIDTH_X,
  HALL_START_Z,
  applyGreatHallStickMove,
  createGreatHallNavigationState,
  engageArchwayAutoGlide,
  stepGreatHallState,
  type ExplorerMotionAdapter,
} from './greatHallMath';
import {
  CHAMBER_PORTAL_JAMB_OFFSET_X_M,
  CHAMBER_RETURN_ARCH_Z,
  applyChamberStickMove,
  buildChamberCardArcLayout,
  createSubjectChamberNavigationState,
  stepSubjectChamberState,
} from './subjectChamberMath';

/**
 * Builds a complete, valid in-memory Three.js `Odysseus-Explorer-v3` scene graph
 * matching the approved 61-joint + 7-morph + 7-clip + SunStaff + RightHandSocket +
 * Head + emissive SunCore specification so `createExplorer` can be exercised end-to-end.
 */
function buildSyntheticExplorerV3Rig(options?: {
  omitClip?: string;
  omitMorph?: string;
  omitFacialTrackOn?: Gesture;
  omitSunStaff?: boolean;
}) {
  const root = new THREE.Group();
  root.name = 'Scene';

  const odysseus = new THREE.Group();
  odysseus.name = 'Odysseus';
  odysseus.userData = {
    gestureRevision: ODYSSEUS_EXPLORER_V3_REVISION,
    walkCycleMeters: 1.4,
  };
  root.add(odysseus);

  // Build 61-joint skeletal hierarchy including Pelvis, Head, RightHand, RightHandSocket, legs & robe joints
  const bones: THREE.Bone[] = [];
  const pelvis = new THREE.Bone();
  pelvis.name = 'Pelvis';
  pelvis.position.set(0, 0.98, 0);
  odysseus.add(pelvis);
  bones.push(pelvis);

  const spine = new THREE.Bone();
  spine.name = 'Spine';
  spine.position.set(0, 0.28, 0);
  pelvis.add(spine);
  bones.push(spine);

  const head = new THREE.Bone();
  head.name = 'Head';
  head.position.set(0, 0.36, 0);
  spine.add(head);
  bones.push(head);

  const rightHand = new THREE.Bone();
  rightHand.name = 'RightHand';
  rightHand.position.set(0.32, -0.08, -0.18);
  spine.add(rightHand);
  bones.push(rightHand);

  const rightHandSocket = new THREE.Object3D();
  rightHandSocket.name = 'RightHandSocket';
  rightHandSocket.position.set(0.02, -0.02, -0.04);
  // Give socket a distinct non-identity rotation so IdleHat slerp-to-grip is measurable
  rightHandSocket.quaternion.setFromEuler(new THREE.Euler(0.18, -0.22, 0.12, 'YXZ'));
  rightHand.add(rightHandSocket);

  const leftThigh = new THREE.Bone();
  leftThigh.name = 'LeftThigh';
  leftThigh.position.set(-0.12, -0.06, 0);
  pelvis.add(leftThigh);
  bones.push(leftThigh);

  const rightThigh = new THREE.Bone();
  rightThigh.name = 'RightThigh';
  rightThigh.position.set(0.12, -0.06, 0);
  pelvis.add(rightThigh);
  bones.push(rightThigh);

  while (bones.length < ODYSSEUS_EXPLORER_V3_EXPECTED_JOINT_COUNT) {
    const b = new THREE.Bone();
    b.name = `ExtraJoint_${bones.length}`;
    spine.add(b);
    bones.push(b);
  }

  // Skinned body mesh with 7 facial morph targets
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array([
    -0.3, 0, -0.2,
    0.3, 0, -0.2,
    0, 1.903, 0.2,
  ]);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4));

  const morphNames = ODYSSEUS_EXPLORER_V3_MORPH_NAMES.filter((m) => m !== options?.omitMorph);
  const morphDict: Record<string, number> = {};
  const morphPositions: THREE.BufferAttribute[] = [];
  morphNames.forEach((mName, idx) => {
    morphDict[mName] = idx;
    morphPositions.push(new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 0, 0, 0, 0.01 * (idx + 1), 0]), 3));
  });
  geometry.morphAttributes.position = morphPositions;

  const body = new THREE.SkinnedMesh(geometry, new THREE.MeshStandardMaterial({ color: 0x1d3b5c }));
  body.name = 'OdysseusBody';
  body.morphTargetDictionary = morphDict;
  body.morphTargetInfluences = new Array(morphNames.length).fill(0);
  const skeleton = new THREE.Skeleton(bones);
  body.bind(skeleton);
  odysseus.add(body);

  // Separate animated SunStaff with emissive SunCore under authored parent (`Odysseus`)
  let sunStaff: THREE.Group | null = null;
  if (!options?.omitSunStaff) {
    sunStaff = new THREE.Group();
    sunStaff.name = 'SunStaff';
    sunStaff.position.set(0.34, 1.18, -0.22);
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 2.2,
      })
    );
    sunCore.name = 'SunCore';
    sunCore.position.set(0, 0.65, 0);
    sunStaff.add(sunCore);
    odysseus.add(sunStaff);
  }

  root.updateMatrixWorld(true);

  const clipDurations: Record<string, number> = {
    Idle: 4.8,
    Walk: 1.4,
    Explore: 1.04,
    IdleBeard: 6.4,
    IdleStaff: 4.2,
    IdleHat: 10.0,
    IdleBack: 6.8,
  };

  const clips: THREE.AnimationClip[] = [];
  for (const name of ODYSSEUS_EXPLORER_V3_ALL_CLIPS) {
    if (name === options?.omitClip) continue;
    const dur = clipDurations[name];
    const tracks: THREE.KeyframeTrack[] = [];

    // Lower body track (Pelvis / LeftThigh)
    const thighQ0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
    const thighQMid = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(name === 'Explore' ? 0.55 : name === 'Walk' ? 0.35 : 0.04, 0, 0)
    );
    tracks.push(
      new THREE.QuaternionKeyframeTrack(
        'LeftThigh.quaternion',
        [0, dur * 0.5, dur],
        [
          thighQ0.x, thighQ0.y, thighQ0.z, thighQ0.w,
          thighQMid.x, thighQMid.y, thighQMid.z, thighQMid.w,
          thighQ0.x, thighQ0.y, thighQ0.z, thighQ0.w,
        ]
      )
    );

    // Upper body Head track
    const headQ0 = new THREE.Quaternion();
    const headQMid = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.06, 0.04, 0));
    tracks.push(
      new THREE.QuaternionKeyframeTrack(
        'Head.quaternion',
        [0, dur * 0.5, dur],
        [
          headQ0.x, headQ0.y, headQ0.z, headQ0.w,
          headQMid.x, headQMid.y, headQMid.z, headQMid.w,
          headQ0.x, headQ0.y, headQ0.z, headQ0.w,
        ]
      )
    );

    // SunStaff animated orientation & position track (distinct tilt in IdleHat so slerp toward grip is observable)
    if (sunStaff) {
      const staffQ0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
      const staffQMid = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(name === 'IdleHat' ? -0.9 : 0.12, 0.1, name === 'IdleHat' ? 0.45 : 0)
      );
      tracks.push(
        new THREE.QuaternionKeyframeTrack(
          'SunStaff.quaternion',
          [0, dur * 0.5, dur],
          [
            staffQ0.x, staffQ0.y, staffQ0.z, staffQ0.w,
            staffQMid.x, staffQMid.y, staffQMid.z, staffQMid.w,
            staffQ0.x, staffQ0.y, staffQ0.z, staffQ0.w,
          ]
        )
      );
    }

    // Gesture facial morph tracks (7 channels: Curious, Smile, Blink, LookRight, LookLeft, Scrunch, LookUp)
    const isGesture = (ODYSSEUS_EXPLORER_V3_GESTURES as readonly string[]).includes(name);
    if (isGesture && name !== options?.omitFacialTrackOn) {
      const mCount = morphNames.length;
      const start = new Array(mCount).fill(0);
      const mid = new Array(mCount).fill(0);
      const end = new Array(mCount).fill(0);
      if (name === 'IdleHat' && morphDict.Scrunch !== undefined) {
        mid[morphDict.Scrunch] = 0.85;
      } else if (name === 'IdleBeard' && morphDict.LookUp !== undefined) {
        mid[morphDict.LookUp] = 0.72;
      } else if (morphDict.Curious !== undefined) {
        mid[morphDict.Curious] = 0.4;
      }
      tracks.push(
        new THREE.NumberKeyframeTrack(
          'OdysseusBody.morphTargetInfluences',
          [0, dur * 0.5, dur],
          [...start, ...mid, ...end]
        )
      );
    }

    clips.push(new THREE.AnimationClip(name, dur, tracks));
  }

  return { root, clips, body, head, sunStaff, rightHandSocket, morphDict };
}

function createTestMotionAdapter(measured: boolean, unitsPerModelMeter = 1.0): {
  adapter: ExplorerMotionAdapter;
  getSpeedModelMps: () => number;
  getState: () => ReturnType<typeof explorerState>;
} {
  const st = explorerState(
    { IdleBeard: 6.4, IdleStaff: 4.2, IdleHat: 10.0, IdleBack: 6.8 },
    () => 0.5
  );
  let speedModelMps = 0;

  const adapter: ExplorerMotionAdapter = {
    computeStep(dtSec: number, intent01: number, remainingWorldM: number) {
      if (!(dtSec > 0) || !Number.isFinite(dtSec)) {
        return { stepWorldM: 0, speedWorldMps: speedModelMps * unitsPerModelMeter };
      }
      const remainingModelM = Number.isFinite(remainingWorldM)
        ? Math.max(0, remainingWorldM) / unitsPerModelMeter
        : Infinity;
      const targetModelMps = st.desiredSpeed(dtSec, intent01, remainingModelM, measured);
      speedModelMps = approachSpeed(speedModelMps, targetModelMps, dtSec);
      const stepModelM = Math.min(remainingModelM, speedModelMps * dtSec);
      return {
        stepWorldM: stepModelM * unitsPerModelMeter,
        speedWorldMps: speedModelMps * unitsPerModelMeter,
      };
    },
    onPostCollision(actualMovedWorldM: number, dtSec: number) {
      if (!(dtSec > 0) || !Number.isFinite(dtSec)) return;
      speedModelMps = Math.max(0, actualMovedWorldM) / unitsPerModelMeter / dtSec;
    },
  };

  return {
    adapter,
    getSpeedModelMps: () => speedModelMps,
    getState: () => st,
  };
}

test('10 m straight route from rest: Explorer pace (~1.52 m/s peak) vs Measured pace (1.00 m/s peak) with zero overshoot', () => {
  const run10mRoute = (measured: boolean) => {
    const st = explorerState(
      { IdleBeard: 6.4, IdleStaff: 4.2, IdleHat: 10.0, IdleBack: 6.8 },
      () => 0.5
    );
    const dt = 1 / 60;
    const goal = 10.0;
    let pos = 0;
    let speed = 0;
    let elapsed = 0;
    let peakSpeed = 0;
    let maxPos = 0;

    while (elapsed < 20) {
      const remaining = Math.max(0, goal - pos);
      if (remaining < 0.0015 && speed < 0.05) {
        pos = goal;
        break;
      }
      const target = st.desiredSpeed(dt, 1.0, remaining, measured);
      speed = approachSpeed(speed, target, dt);
      const step = Math.min(remaining, speed * dt);
      pos += step;
      elapsed += dt;
      if (speed > peakSpeed) peakSpeed = speed;
      if (pos > maxPos) maxPos = pos;
      st.sample({
        dt,
        distance: step,
        steering: remaining > 0.0015,
        busy: false,
        wideClear: true,
        hatClear: true,
      });
    }
    return { elapsed, peakSpeed, finalError: Math.abs(goal - pos), overshoot: Math.max(0, maxPos - goal) };
  };

  const explorer = run10mRoute(false);
  const measured = run10mRoute(true);

  console.log(
    `[METRIC] 10m straight route from rest -> Explorer pace: ${explorer.elapsed.toFixed(2)} s (peak ${explorer.peakSpeed.toFixed(3)} m/s) | Measured pace: ${measured.elapsed.toFixed(2)} s (peak ${measured.peakSpeed.toFixed(3)} m/s)`
  );

  // Explorer pace reaches ~1.52 m/s and finishes noticeably faster (~7.0 s vs ~10.3 s)
  assert.ok(explorer.peakSpeed > 1.50 && explorer.peakSpeed <= 1.525, `Explorer peak speed=${explorer.peakSpeed}`);
  assert.ok(measured.peakSpeed > 0.99 && measured.peakSpeed <= 1.005, `Measured peak speed=${measured.peakSpeed}`);
  assert.ok(explorer.elapsed < measured.elapsed - 2.5, `Expected Explorer (${explorer.elapsed}s) faster than Measured (${measured.elapsed}s)`);
  assert.ok(explorer.finalError < 0.002, `Explorer final error=${explorer.finalError}`);
  assert.ok(measured.finalError < 0.002, `Measured final error=${measured.finalError}`);
  assert.equal(explorer.overshoot, 0);
  assert.equal(measured.overshoot, 0);
});

test('Real Great Hall archway trip (start -> Bay 0 Big History) runs at Explorer vs Measured pace with zero sprint fallback', () => {
  const simulateArchwayTrip = (measured: boolean) => {
    const nav = createGreatHallNavigationState(null);
    engageArchwayAutoGlide(nav, 'bighistory');
    const { adapter } = createTestMotionAdapter(measured, 1.0);
    const dt = 1 / 60;
    let elapsed = 0;
    let maxSprintBlend = 0;
    let reachedCrossing = false;

    for (let i = 0; i < 1800; i++) {
      stepGreatHallState(nav, dt, { explorerMotion: adapter });
      elapsed += dt;
      if (nav.sprintBlend01 > maxSprintBlend) maxSprintBlend = nav.sprintBlend01;
      if (nav.crossingSubjectId === 'bighistory') {
        reachedCrossing = true;
        break;
      }
    }
    return { elapsed, maxSprintBlend, reachedCrossing };
  };

  const explorerTrip = simulateArchwayTrip(false);
  const measuredTrip = simulateArchwayTrip(true);

  console.log(
    `[METRIC] Great Hall start (0, ${HALL_START_Z}) -> Bay 0 archway -> Explorer pace: ${explorerTrip.elapsed.toFixed(2)} s | Measured pace: ${measuredTrip.elapsed.toFixed(2)} s`
  );

  assert.equal(explorerTrip.reachedCrossing, true);
  assert.equal(measuredTrip.reachedCrossing, true);
  assert.equal(explorerTrip.maxSprintBlend, 0);
  assert.equal(measuredTrip.maxSprintBlend, 0);
  assert.ok(explorerTrip.elapsed < measuredTrip.elapsed - 2.5);
});

test('Partial analog stick intent (0.45), free continuous steering (remaining = Infinity), and collision velocity reset', () => {
  const dt = 1 / 60;

  // 1. Partial analog stick (45%) in Great Hall: steady speed stays proportional (~0.45 * 1.52 ≈ 0.68 m/s)
  const nav = createGreatHallNavigationState(null);
  const { adapter, getSpeedModelMps } = createTestMotionAdapter(false, 1.0);
  let lastDist = 0;
  for (let i = 0; i < 120; i++) {
    const prevZ = nav.wizardZ;
    applyGreatHallStickMove(nav, 0, 0.45, dt, null, false);
    stepGreatHallState(nav, dt, { explorerMotion: adapter });
    lastDist = Math.abs(nav.wizardZ - prevZ);
  }
  const partialSpeed = lastDist / dt;
  assert.ok(partialSpeed > 0.62 && partialSpeed < 0.72, `Expected ~0.684 m/s at 45% stick, got ${partialSpeed}`);
  assert.equal(nav.sprintBlend01, 0);

  // 2. Wall collision velocity reset in Great Hall: pushing straight into side wall clamps movement & drops carried speed to 0
  nav.wizardX = HALL_NAVE_HALF_WIDTH_X;
  nav.wizardZ = -20.1;
  nav.targetWizardX = nav.wizardX;
  nav.targetWizardZ = nav.wizardZ;
  applyGreatHallStickMove(nav, 1.0, 0, dt, null, false);
  stepGreatHallState(nav, dt, { explorerMotion: adapter });
  assert.ok(getSpeedModelMps() < 0.05, `Expected wall collision to reset speed to ~0, got ${getSpeedModelMps()}`);

  // 3. Subject Chamber partial stick & Return Portal jamb collision reset
  const chamber = createSubjectChamberNavigationState();
  const { adapter: chamberAdapter, getSpeedModelMps: getChamberSpeed } = createTestMotionAdapter(false, 1.0);
  for (let i = 0; i < 90; i++) {
    applyChamberStickMove(chamber, 0, 0.45, dt, false);
    stepSubjectChamberState(chamber, dt, { explorerMotion: chamberAdapter });
  }
  assert.ok(getChamberSpeed() > 0.60 && getChamberSpeed() < 0.72, `Chamber partial stick speed=${getChamberSpeed()}`);

  // Push straight into the right Return Portal jamb (+2.05, +13.2) from just in front of it
  chamber.wizardX = CHAMBER_PORTAL_JAMB_OFFSET_X_M;
  chamber.wizardZ = CHAMBER_RETURN_ARCH_Z - 0.86;
  chamber.targetWizardX = chamber.wizardX;
  chamber.targetWizardZ = chamber.wizardZ;
  chamber.headingYaw = Math.PI; // facing +Z directly into the stone jamb
  chamber.targetHeadingYaw = Math.PI;
  for (let i = 0; i < 4; i++) {
    applyChamberStickMove(chamber, 0, 1.0, dt, false);
    stepSubjectChamberState(chamber, dt, { explorerMotion: chamberAdapter });
  }
  assert.ok(getChamberSpeed() < 0.15, `Expected portal jamb collision to drop speed, got ${getChamberSpeed()}`);
});

test('createExplorer drives all 4 idle gestures with intact morph tracks, handles mid-action IdleHat interruption, attention focus, arrived smile, and zero-dt ticks', () => {
  const { root, clips, body, sunStaff, rightHandSocket, morphDict } = buildSyntheticExplorerV3Rig();
  const player = createExplorer(root, clips);
  const dt = 1 / 60;

  // Zero-dt tick returns undefined cleanly without NaN
  assert.equal(
    player.update({ dt: 0, distance: 0, steering: false, busy: false, wideClear: true, hatClear: true }),
    undefined
  );

  // Settle idle for 1 tick
  const baseSample = player.update({
    dt,
    distance: 0,
    steering: false,
    busy: false,
    wideClear: true,
    hatClear: true,
  })!;
  assert.equal(baseSample.stride, 0);
  assert.equal(baseSample.gesture, undefined);

  // 1. Trigger IdleBeard via testOnce -> LookUp facial morph track stays intact at midpoint
  player.update({
    dt,
    distance: 0,
    steering: false,
    busy: false,
    wideClear: true,
    hatClear: true,
    testOnce: 'IdleBeard',
  });
  let maxLookUp = 0;
  for (let i = 0; i < Math.ceil(6.5 / dt); i++) {
    const s = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      wideClear: true,
      hatClear: true,
    })!;
    const lookUpVal = body.morphTargetInfluences![morphDict.LookUp]!;
    if (lookUpVal > maxLookUp) maxLookUp = lookUpVal;
    if (!s.gesture) break;
  }
  assert.ok(maxLookUp > 0.65, `Expected IdleBeard LookUp morph track intact (>0.65), got ${maxLookUp}`);

  // 2. Trigger IdleStaff and IdleBack via testOnce -> both activate and complete
  for (const gName of ['IdleStaff', 'IdleBack'] as const) {
    const started = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      wideClear: true,
      hatClear: true,
      testOnce: gName,
    })!;
    assert.equal(started.gesture, gName);
    let completed = false;
    for (let i = 0; i < 600; i++) {
      const s = player.update({
        dt,
        distance: 0,
        steering: false,
        busy: false,
        wideClear: true,
        hatClear: true,
      })!;
      if (!s.gesture) {
        completed = true;
        break;
      }
    }
    assert.equal(completed, true, `Gesture ${gName} did not complete cleanly`);
  }

  // 3. Trigger IdleHat -> run to ~5.0 s (scalp scratch + Scrunch morph), then interrupt with movement!
  const hatStart = player.update({
    dt,
    distance: 0,
    steering: false,
    busy: false,
    wideClear: true,
    hatClear: true,
    testOnce: 'IdleHat',
  })!;
  assert.equal(hatStart.gesture, 'IdleHat');

  let maxScrunch = 0;
  let lastG = 0;
  for (let i = 0; i < Math.round(5.05 / dt); i++) {
    const s = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      wideClear: true,
      hatClear: true,
    })!;
    lastG = s.g;
    const scrunch = body.morphTargetInfluences![morphDict.Scrunch]!;
    if (scrunch > maxScrunch) maxScrunch = scrunch;
  }
  assert.ok(lastG >= 5.0, `Expected IdleHat past 5.0 s, got ${lastG}`);
  assert.ok(maxScrunch > 0.75, `Expected IdleHat Scrunch morph intact (>0.75), got ${maxScrunch}`);

  // Measure staff quaternion distance to RightHandSocket grip before interruption
  const gripWorld = new THREE.Quaternion();
  const parentWorld = new THREE.Quaternion();
  rightHandSocket.getWorldQuaternion(gripWorld);
  sunStaff!.parent!.getWorldQuaternion(parentWorld);
  const localGrip = gripWorld.clone().premultiply(parentWorld.clone().invert());
  const dotBeforeInterrupt = Math.abs(sunStaff!.quaternion.dot(localGrip));

  // Now interrupt with walking movement: legs must respond immediately, g must fast-forward toward 10.0s,
  // SunStaff must slerp closer to grip, and staff tip y must stay >= 0.
  let sawMovingLegs = false;
  let sawCloserGrip = false;
  let hatExitedCleanly = false;
  const tip = new THREE.Vector3();
  for (let i = 0; i < 240; i++) {
    const s = player.update({
      dt,
      distance: 1.2 * dt,
      steering: true,
      busy: false,
      wideClear: true,
      hatClear: true,
    })!;
    if (s.stride > 0.05) sawMovingLegs = true;
    const dotNow = Math.abs(sunStaff!.quaternion.dot(localGrip));
    if (dotNow > dotBeforeInterrupt + 0.02) sawCloserGrip = true;
    tip.set(0, -1.2, 0).applyQuaternion(sunStaff!.quaternion).add(sunStaff!.position);
    assert.ok(tip.y >= -1e-4, `Staff tip dipped below floor: ${tip.y}`);
    if (!s.gesture) {
      hatExitedCleanly = true;
      break;
    }
    assert.ok(s.g > lastG, `Expected IdleHat exit from >5.0s to advance forward toward 10.0s`);
    lastG = s.g;
  }
  assert.equal(sawMovingLegs, true);
  assert.equal(sawCloserGrip, true);
  assert.equal(hatExitedCleanly, true);

  // 4. Attention focus within ±1.18 rad triggers Curious + LookRight after dwell; > 1.18 rad ignored
  // First settle stride back to 0
  for (let i = 0; i < 30; i++) {
    player.update({ dt, distance: 0, steering: false, busy: false, wideClear: true, hatClear: true });
  }
  const baseCurious = player.update({
    dt,
    distance: 0,
    steering: false,
    busy: false,
    wideClear: true,
    hatClear: true,
  })!.face.Curious;

  // Out-of-cone focus (right = 1.4 rad >= 1.18 rad) must not trigger LookRight
  let outOfConeLookRight = 0;
  for (let i = 0; i < 30; i++) {
    const s = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      wideClear: true,
      hatClear: true,
      focus: { id: 'behind', right: EXPLORER_FOCUS_MAX_RIGHT_RAD + 0.2, up: 0.1 },
    })!;
    outOfConeLookRight = Math.max(outOfConeLookRight, s.face.LookRight);
  }
  assert.ok(outOfConeLookRight < 0.02, `Out-of-cone focus triggered LookRight=${outOfConeLookRight}`);

  // Valid focus within cone triggers LookRight and Curious boost after 0.28s dwell
  let peakCurious = 0;
  let peakLookRight = 0;
  for (let i = 0; i < 50; i++) {
    const s = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      wideClear: true,
      hatClear: true,
      focus: { id: 'arch-biology', right: 0.45, up: 0.15 },
    })!;
    peakCurious = Math.max(peakCurious, s.face.Curious);
    peakLookRight = Math.max(peakLookRight, s.face.LookRight);
  }
  assert.ok(peakCurious > baseCurious + 0.2, `Expected Curious notice boost: base=${baseCurious}, peak=${peakCurious}`);
  assert.ok(peakLookRight > 0.3, `Expected LookRight gaze shift: peak=${peakLookRight}`);

  // 5. Arrived pulse triggers Smile boost
  const beforeSmile = player.update({
    dt,
    distance: 0,
    steering: false,
    busy: false,
    wideClear: true,
    hatClear: true,
  })!.face.Smile;
  let peakSmile = 0;
  for (let i = 0; i < 40; i++) {
    const s = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      wideClear: true,
      hatClear: true,
      arrived: i === 0,
    })!;
    peakSmile = Math.max(peakSmile, s.face.Smile);
  }
  assert.ok(peakSmile > beforeSmile + 0.15, `Expected arrived Smile boost: before=${beforeSmile}, peak=${peakSmile}`);

  player.dispose();
});

test('createExplorer throws concise errors on missing clips, missing morphs, missing facial tracks, or incomplete rig', () => {
  const missingClip = buildSyntheticExplorerV3Rig({ omitClip: 'Explore' });
  assert.throws(() => createExplorer(missingClip.root, missingClip.clips), /Missing Odysseus clip Explore/);

  const missingMorph = buildSyntheticExplorerV3Rig({ omitMorph: 'Scrunch' });
  assert.throws(() => createExplorer(missingMorph.root, missingMorph.clips), /Missing v3 facial controls/);

  const missingFacial = buildSyntheticExplorerV3Rig({ omitFacialTrackOn: 'IdleHat' });
  assert.throws(() => createExplorer(missingFacial.root, missingFacial.clips), /Missing facial track in IdleHat/);

  const missingStaff = buildSyntheticExplorerV3Rig({ omitSunStaff: true });
  assert.throws(() => createExplorer(missingStaff.root, missingStaff.clips), /Incomplete Odysseus rig/);
});

test('computeBodyLocalFocus and static-geometry clearance gates behave accurately in Great Hall and Subject Chambers', () => {
  // Body-local focus: facing -Z (yaw = 0), target ahead-right at (+3, 2.5, -6)
  const aheadRight = computeBodyLocalFocus({
    wizardX: 0,
    wizardZ: 0,
    wizardBodyYaw: 0,
    unitsPerModelMeter: 1.0,
    targetId: 'portal',
    targetX: 3,
    targetY: 2.5,
    targetZ: -6,
  });
  assert.ok(aheadRight && aheadRight.right > 0.4 && aheadRight.right < 0.55 && aheadRight.up > 0.1);

  // Target directly behind (+Z when yaw = 0) -> undefined
  const behind = computeBodyLocalFocus({
    wizardX: 0,
    wizardZ: 0,
    wizardBodyYaw: 0,
    unitsPerModelMeter: 1.0,
    targetId: 'behind',
    targetX: 0,
    targetY: 2.0,
    targetZ: 5,
  });
  assert.equal(behind, undefined);

  // Great Hall clearance: center nave is wideClear & hatClear
  const hallCenter = computeGreatHallClearance(0, -20, 1.0);
  assert.deepEqual(hallCenter, { hatClear: true, wideClear: true });

  // Great Hall near side wall (x = 4.2 -> 1.35 m from wall at 5.55 m): hatClear (1.12 m) true, wideClear (1.7 m) false
  const hallNearWall = computeGreatHallClearance(4.2, -20, 1.0);
  assert.deepEqual(hallNearWall, { hatClear: true, wideClear: false });

  // Great Hall tight against side wall (x = 5.0 -> 0.55 m from wall): both false
  const hallTightWall = computeGreatHallClearance(5.0, -20, 1.0);
  assert.deepEqual(hallTightWall, { hatClear: false, wideClear: false });

  // Subject Chamber clearance: open center is clear; near card plinth / monolith blocks wideClear; tight to portal jamb blocks both
  const cards = buildChamberCardArcLayout(5);
  const chamberOpen = computeSubjectChamberClearance(0, 5.0, 1.0, cards);
  assert.deepEqual(chamberOpen, { hatClear: true, wideClear: true });

  const centerCard = cards[2];
  const underCardEdge = computeSubjectChamberClearance(
    centerCard.worldX,
    centerCard.worldZ + 1.9,
    1.0,
    cards
  );
  // 1.9 m from card center: outside hatClear plinth (0.52 + 1.12 = 1.64 m) & below card overhang (2.20 m < 2.25 m),
  // but inside wideClear elevated monolith (1.05 + 1.70 = 2.75 m, height 3.05 m >= 2.25 m)!
  assert.deepEqual(underCardEdge, { hatClear: true, wideClear: false });

  const tightToJamb = computeSubjectChamberClearance(
    CHAMBER_PORTAL_JAMB_OFFSET_X_M,
    CHAMBER_RETURN_ARCH_Z - 1.5,
    1.0,
    cards
  );
  assert.deepEqual(tightToJamb, { hatClear: false, wideClear: false });
});
