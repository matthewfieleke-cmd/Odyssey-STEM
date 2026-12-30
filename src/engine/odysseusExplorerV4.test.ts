import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  archwayChoice,
  bindExplorerView,
  computeExplorerV4DiveOdie01,
  computeExplorerV4ReturnOdie01,
  createExplorer,
  createTravel,
  createV4TouchRoute,
  explorerState,
  hideLegacy,
  isExplorerLegTrackName,
  ODYSSEUS_EXPLORER_V4_ALL_CLIPS,
  ODYSSEUS_EXPLORER_V4_MORPH_NAMES,
  ODYSSEUS_EXPLORER_V5_ALL_CLIPS,
  ODYSSEUS_EXPLORER_V5_ROBE_MORPH_NAMES,
  stripMantleTrackPrefix,
  type Gesture,
} from './odysseusExplorerV4';
import {
  applyEmissiveDissolveShader,
  type DissolveUniformBag,
} from './odyssey3dActors';
import {
  applyGreatHallScrollThrust,
  clampToGreatHallFloor,
  commitManualCrossing,
  createGreatHallNavigationState,
  GREAT_HALL_ARCHWAYS,
  stepGreatHallState,
  type GreatHallArchwaySpec,
} from './greatHallMath';
import {
  applyChamberScrollThrust,
  CHAMBER_SIGIL_X,
  CHAMBER_SIGIL_Z,
  createSubjectChamberNavigationState,
  stepSubjectChamberState,
} from './subjectChamberMath';
import {
  createVirtualScrollWheelState,
  dragVirtualScrollWheel,
  grabVirtualScrollWheel,
  releaseVirtualScrollWheel,
  stepVirtualScrollWheel,
} from './virtualScrollWheelMath';

function makeDissolveBag(): DissolveUniformBag {
  return {
    uDissolve01: { value: 0 },
    uDissolveTime: { value: 0 },
    uEdgeGold: { value: new THREE.Color(0xffd266) },
    uEdgeTeal: { value: new THREE.Color(0x2dd4bf) },
  };
}

function isInsidePad(x: number, z: number, arch: GreatHallArchwaySpec): boolean {
  const inZ = Math.abs(z - arch.worldZ) <= 1.85;
  if (!inZ) return false;
  return arch.side === 'left' ? x <= -4.4 : x >= 4.4;
}

function buildSyntheticV4Rig(): {
  root: THREE.Group;
  clips: THREE.AnimationClip[];
  head: THREE.Bone;
  leftThigh: THREE.Bone;
  leftArm: THREE.Bone;
  sunStaff: THREE.Group;
  sunCore: THREE.Mesh;
  skinMesh: THREE.SkinnedMesh;
} {
  const root = new THREE.Group();
  root.name = 'Odysseus';
  root.userData = { gestureRevision: 4, walkCycleMeters: 1.4 };

  const pelvis = new THREE.Bone();
  pelvis.name = 'Pelvis';
  pelvis.position.set(0, 0.96, 0);
  root.add(pelvis);

  const spine = new THREE.Bone();
  spine.name = 'Spine';
  spine.position.set(0, 0.2, 0);
  pelvis.add(spine);

  const chest = new THREE.Bone();
  chest.name = 'Chest';
  chest.position.set(0, 0.2, 0);
  spine.add(chest);

  const neck = new THREE.Bone();
  neck.name = 'Neck';
  neck.position.set(0, 0.16, 0);
  chest.add(neck);

  const head = new THREE.Bone();
  head.name = 'Head';
  head.position.set(0, 0.12, 0);
  neck.add(head);

  const leftArm = new THREE.Bone();
  leftArm.name = 'LeftUpperArm';
  leftArm.position.set(-0.2, 0.14, 0);
  chest.add(leftArm);

  const rightArm = new THREE.Bone();
  rightArm.name = 'RightUpperArm';
  rightArm.position.set(0.2, 0.14, 0);
  chest.add(rightArm);

  const rightHand = new THREE.Bone();
  rightHand.name = 'RightHand';
  rightHand.position.set(0, -0.45, 0);
  rightArm.add(rightHand);

  const rightHandSocket = new THREE.Object3D();
  rightHandSocket.name = 'RightHandSocket';
  rightHand.add(rightHandSocket);

  const leftThigh = new THREE.Bone();
  leftThigh.name = 'LeftThigh';
  leftThigh.position.set(-0.12, -0.05, 0);
  pelvis.add(leftThigh);

  const rightThigh = new THREE.Bone();
  rightThigh.name = 'RightThigh';
  rightThigh.position.set(0.12, -0.05, 0);
  pelvis.add(rightThigh);

  const bones: THREE.Bone[] = [
    pelvis,
    spine,
    chest,
    neck,
    head,
    leftArm,
    rightArm,
    rightHand,
    leftThigh,
    rightThigh,
  ];
  while (bones.length < 61) {
    const b = new THREE.Bone();
    b.name = `ExtraBone_${bones.length}`;
    pelvis.add(b);
    bones.push(b);
  }

  const geo = new THREE.BoxGeometry(0.4, 1.903, 0.3);
  geo.translate(0, 1.903 / 2, 0);
  const posCount = geo.attributes.position.count;
  const skinIndices = new Uint16Array(posCount * 4);
  const skinWeights = new Float32Array(posCount * 4);
  for (let i = 0; i < posCount; i++) {
    skinWeights[i * 4] = 1;
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));

  const mat = new THREE.MeshStandardMaterial({ color: 0x224466 });
  const skinMesh = new THREE.SkinnedMesh(geo, mat);
  skinMesh.name = 'OdysseusSkin';
  skinMesh.morphTargetDictionary = {};
  skinMesh.morphTargetInfluences = [];
  ODYSSEUS_EXPLORER_V4_MORPH_NAMES.forEach((m, idx) => {
    skinMesh.morphTargetDictionary![m] = idx;
    skinMesh.morphTargetInfluences!.push(0);
  });
  skinMesh.bind(new THREE.Skeleton(bones));
  root.add(skinMesh);

  const sunStaff = new THREE.Group();
  sunStaff.name = 'SunStaff';
  const shaftMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 1.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4423 })
  );
  sunStaff.add(shaftMesh);
  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd266, emissive: 0xffb320, emissiveIntensity: 1.4 })
  );
  sunCore.name = 'SunCore';
  sunCore.position.set(0, 0.88, 0);
  sunStaff.add(sunCore);
  root.add(sunStaff);

  const durations: Record<string, number> = {
    Idle: 4.35,
    Walk: 1.4,
    Explore: 0.9,
    IdleBeard: 5.45,
    IdleStaff: 3.4,
    IdleHat: 9.0,
    IdleBack: 5.85,
    StaffConjure: 2.0,
    TransfigureSpread: 2.0,
  };

  const q0 = new THREE.Quaternion();
  const qLeg = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45, 0, 0));
  const qArmUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.2, 0, 0.3));
  const qStaffUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.9, 0, 0));

  const clips: THREE.AnimationClip[] = ODYSSEUS_EXPLORER_V4_ALL_CLIPS.map((name) => {
    const dur = durations[name];
    const tracks: THREE.KeyframeTrack[] = [];

    const legQ = name === 'Walk' || name === 'Explore' ? qLeg : q0;
    tracks.push(
      new THREE.QuaternionKeyframeTrack(
        'LeftThigh.quaternion',
        [0, dur * 0.5, dur],
        [q0.x, q0.y, q0.z, q0.w, legQ.x, legQ.y, legQ.z, legQ.w, q0.x, q0.y, q0.z, q0.w]
      )
    );

    const armQ =
      name.startsWith('Idle') && name !== 'Idle'
        ? qArmUp
        : name === 'StaffConjure' || name === 'TransfigureSpread'
          ? qStaffUp
          : q0;
    tracks.push(
      new THREE.QuaternionKeyframeTrack(
        'LeftUpperArm.quaternion',
        [0, dur * 0.5, dur],
        [q0.x, q0.y, q0.z, q0.w, armQ.x, armQ.y, armQ.z, armQ.w, q0.x, q0.y, q0.z, q0.w]
      )
    );

    const staffRot = name === 'StaffConjure' ? qStaffUp : q0;
    tracks.push(
      new THREE.QuaternionKeyframeTrack(
        'SunStaff.quaternion',
        [0, dur * 0.5, dur],
        [q0.x, q0.y, q0.z, q0.w, staffRot.x, staffRot.y, staffRot.z, staffRot.w, q0.x, q0.y, q0.z, q0.w]
      )
    );

    if (name !== 'Idle' && name !== 'Walk' && name !== 'Explore') {
      const zeroMorphs = new Array(ODYSSEUS_EXPLORER_V4_MORPH_NAMES.length).fill(0);
      const midMorphs = [...zeroMorphs];
      midMorphs[0] = 0.85; // Curious
      tracks.push(
        new THREE.NumberKeyframeTrack(
          'OdysseusSkin.morphTargetInfluences',
          [0, dur * 0.5, dur],
          [...zeroMorphs, ...midMorphs, ...zeroMorphs]
        )
      );
    }

    return new THREE.AnimationClip(name, dur, tracks);
  });

  return { root, clips, head, leftThigh, leftArm, sunStaff, sunCore, skinMesh };
}

test('createTravel handles short wheel pulse, decaying trackpad tail rejection, 85ms expiry, 0.105m cap, direct release, 90° turn, reversal, and Explorer vs Measured pace', () => {
  const travel = createTravel();

  // 1. Short wheel pulse: moves forward briefly then stops cleanly after 85 ms expiry
  travel.wheel(0.08, 1.0);
  let pulseDist = 0;
  for (let i = 0; i < 30; i++) {
    const t = 1.0 + i * 0.016;
    const step = travel.step({ dt: 0.016, now: t, mode: 'wheel', x: 0, z: -1 });
    pulseDist += step.meters;
  }
  assert.ok(pulseDist > 0.02 && pulseDist <= 0.106, `Short pulse should be short & bounded, got ${pulseDist}`);
  // After 85 ms with no fresh wheel input, must return 0
  const afterExpiry = travel.step({ dt: 0.016, now: 1.5, mode: 'wheel', x: 0, z: -1 });
  assert.equal(afterExpiry.meters, 0);

  // 2. Decaying trackpad inertia tail is rejected (`falling >= 3 && a < 0.34 * peak`)
  travel.reset();
  travel.wheel(0.09, 2.0);
  travel.wheel(0.06, 2.02);
  travel.wheel(0.04, 2.04);
  travel.wheel(0.02, 2.06); // 3rd falling delta < 0.34 * 0.09 => triggers brakeWheel()
  const tailStep = travel.step({ dt: 0.016, now: 2.07, mode: 'wheel', x: 0, z: -1 });
  assert.equal(tailStep.meters, 0, 'Decaying trackpad inertia tail must brake immediately');

  // 3. Single wheel cap: huge wheel burst never stacks beyond 0.105 m reserve
  travel.reset();
  travel.wheel(5.0, 3.0);
  let cappedDist = 0;
  for (let i = 0; i < 40; i++) {
    const s = travel.step({ dt: 0.016, now: 3.0 + i * 0.016, mode: 'wheel', x: 0, z: -1 });
    cappedDist += s.meters;
  }
  assert.ok(cappedDist <= 0.106, `Single burst must stay capped at 0.105 m, got ${cappedDist}`);

  // 4. Direct hold builds to Explorer pace (~1.8 m/s) and Measured pace caps at 1.0 m/s; direct release drops to 0 immediately
  travel.reset();
  const dt = 0.016;
  let maxExplorerSpeed = 0;
  for (let i = 0; i < 120; i++) {
    const s = travel.step({ dt, now: 4.0 + i * dt, mode: 'drive', x: 0, z: -1, amount: 1 });
    const speed = s.meters / dt;
    if (speed > maxExplorerSpeed) maxExplorerSpeed = speed;
  }
  assert.ok(maxExplorerSpeed > 1.72 && maxExplorerSpeed <= 1.805, `Expected ~1.8 m/s, got ${maxExplorerSpeed}`);

  // Direct release -> mode 'stop' drops cleanly to 0 with zero residual
  const stopStep = travel.step({ dt, now: 6.0, mode: 'stop', x: 0, z: 0 });
  assert.equal(stopStep.meters, 0);

  // Measured pace caps at 1.0 m/s
  travel.reset();
  let maxMeasuredSpeed = 0;
  for (let i = 0; i < 120; i++) {
    const s = travel.step({
      dt,
      now: 7.0 + i * dt,
      mode: 'drive',
      x: 0,
      z: -1,
      amount: 1,
      measured: true,
    });
    const speed = s.meters / dt;
    if (speed > maxMeasuredSpeed) maxMeasuredSpeed = speed;
  }
  assert.ok(maxMeasuredSpeed > 0.96 && maxMeasuredSpeed <= 1.005, `Expected ~1.0 m/s, got ${maxMeasuredSpeed}`);

  // 5. 90° turn (`dot < 0.25`) resets speed down to initial launch speed (0.48 m/s)
  travel.reset();
  for (let i = 0; i < 100; i++) {
    travel.step({ dt, now: 9.0 + i * dt, mode: 'drive', x: 0, z: -1, amount: 1 });
  }
  const sharpTurn = travel.step({ dt, now: 11.0, mode: 'drive', x: 1, z: 0, amount: 1 });
  const turnSpeed = sharpTurn.meters / dt;
  assert.ok(turnSpeed <= 0.68, `Sharp 90° turn should reset speed near launch pace, got ${turnSpeed}`);

  // 6. Wheel mode + `turning: true` brakes cleanly to 0
  travel.reset();
  travel.wheel(0.08, 12.0);
  const wheelTurn = travel.step({ dt, now: 12.01, mode: 'wheel', x: 0, z: -1, turning: true });
  assert.equal(wheelTurn.meters, 0);

  // 7. Reversal in wheel mode resets prior forward queue immediately
  travel.reset();
  travel.wheel(0.09, 13.0);
  travel.wheel(-0.05, 13.02);
  const revStep = travel.step({ dt, now: 13.03, mode: 'wheel', x: 0, z: -1 });
  assert.ok(revStep.z > 0, `Wheel reversal should move backward (+Z), got z=${revStep.z}`);

  // 8. Precision approach slows down smoothly inside approach distance
  travel.reset();
  let approachSpeed = 1.8;
  for (let i = 0; i < 40; i++) {
    const s = travel.step({
      dt,
      now: 14.0 + i * dt,
      mode: 'drive',
      x: 0,
      z: -1,
      amount: 1,
      approach: 0.2,
    });
    approachSpeed = s.meters / dt;
  }
  assert.ok(approachSpeed < 1.05, `Close precision approach should slow below 1.05 m/s, got ${approachSpeed}`);
});

test('archwayChoice locks Biology pad over incidental look changes, clears on leave, and preserves all 8 subjects', () => {
  const biologyArch = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === 'biology')!;
  assert.ok(biologyArch, 'Biology archway must exist');
  assert.equal(GREAT_HALL_ARCHWAYS.length, 8);

  const padX = biologyArch.side === 'left' ? -5.55 : 5.55;
  const padPositions = [
    { x: padX, z: biologyArch.worldZ + 0.4 },
    { x: padX, z: biologyArch.worldZ - 0.4 },
  ];
  for (const pos of padPositions) {
    assert.equal(isInsidePad(pos.x, pos.z, biologyArch), true);
    const pads = GREAT_HALL_ARCHWAYS.map((arch) => ({
      id: arch.subjectId,
      insidePad: isInsidePad(pos.x, pos.z, arch),
      distance: Math.hypot(arch.worldX - pos.x, arch.worldZ - pos.z),
    }));
    // Incidental cursor look sweeping toward Big History never steals Biology pad!
    assert.equal(archwayChoice('biology', 'bighistory', pads), 'biology');
    assert.equal(archwayChoice(undefined, 'bighistory', pads), 'biology');
  }

  // Leaving pad into center aisle clears pad lock and respects current look/explicit selection
  const aislePads = GREAT_HALL_ARCHWAYS.map((arch) => ({
    id: arch.subjectId,
    insidePad: isInsidePad(0, 0, arch),
    distance: Math.hypot(arch.worldX, arch.worldZ),
  }));
  assert.equal(archwayChoice(undefined, 'physics', aislePads), 'physics');
  assert.equal(archwayChoice('biology', 'chemistry', aislePads), 'chemistry');
});

test('createExplorer (v4) runs idle gestures, mid-action IdleHat walk interruption, StaffConjure peak at 1s, and TransfigureSpread peak at 1s', () => {
  const rig = buildSyntheticV4Rig();
  const player = createExplorer(rig.root, rig.clips);

  // Settle stationary until moving === 0
  let sample = player.update({
    dt: 0.05,
    distance: 0,
    steering: false,
    busy: false,
    hatClear: true,
    wideClear: true,
  });
  for (let i = 0; i < 20; i++) {
    sample = player.update({
      dt: 0.05,
      distance: 0,
      steering: false,
      busy: false,
      hatClear: true,
      wideClear: true,
    });
  }

  // 1. Trigger IdleHat via testOnce and advance into mid-action (~4.5 s)
  sample = player.update({
    dt: 0.05,
    distance: 0,
    steering: false,
    busy: false,
    hatClear: true,
    wideClear: true,
    testOnce: 'IdleHat',
  });
  for (let i = 0; i < 89; i++) {
    sample = player.update({
      dt: 0.05,
      distance: 0,
      steering: false,
      busy: false,
      hatClear: true,
      wideClear: true,
    });
  }
  assert.ok(sample);
  assert.equal(sample.gesture, 'IdleHat');
  assert.ok(sample.g >= 3.5 && sample.g <= 6.5, `Expected mid-action IdleHat, got ${sample.g}`);
  assert.ok(sample.idleWeight > 0.7);

  // Interrupt mid-action IdleHat by walking: legs respond immediately while upper body exits gracefully
  sample = player.update({
    dt: 0.05,
    distance: 0.05,
    steering: true,
    busy: false,
    hatClear: true,
    wideClear: true,
  });
  assert.ok(sample);
  assert.ok(sample.stride > 0, 'Legs/stride must engage immediately on walk interruption');
  for (let i = 0; i < 50; i++) {
    sample = player.update({
      dt: 0.05,
      distance: 0.05,
      steering: true,
      busy: false,
      hatClear: true,
      wideClear: true,
    });
  }
  assert.ok(sample);
  assert.equal(sample.gesture, undefined);
  assert.ok(sample.stride > 0.85);

  // 2. StaffConjure driven by staffRaise01 peaks at 1.0 s (half of 2.0 s clip)
  for (let i = 0; i < 15; i++) {
    sample = player.update({
      dt: 0.05,
      distance: 0,
      steering: false,
      busy: true,
      wideClear: true,
      staffRaise01: 1.0,
    });
  }
  assert.ok(sample);
  assert.ok(sample.cast > 0.95, `Expected StaffConjure full weight, got ${sample.cast}`);
  assert.ok(Math.abs(rig.sunStaff.quaternion.x) > 0.3, 'Expected SunStaff rotated at StaffConjure peak');
  assert.ok(rig.skinMesh.morphTargetInfluences![0] > 0.5, 'Expected facial morph active at StaffConjure peak');

  // Release staffRaise01 back to 0 -> returns cleanly to idle
  for (let i = 0; i < 15; i++) {
    sample = player.update({
      dt: 0.05,
      distance: 0,
      steering: false,
      busy: false,
      wideClear: true,
      staffRaise01: 0,
    });
  }
  assert.ok(sample);
  assert.equal(sample.cast, 0);

  // 3. TransfigureSpread driven by transfigureSpread01 peaks at 1.0 s
  for (let i = 0; i < 15; i++) {
    sample = player.update({
      dt: 0.05,
      distance: 0,
      steering: false,
      busy: true,
      wideClear: true,
      transfigureSpread01: 1.0,
    });
  }
  assert.ok(sample);
  assert.ok(sample.wing > 0.95, `Expected TransfigureSpread full weight, got ${sample.wing}`);
  assert.ok(rig.skinMesh.morphTargetInfluences![0] > 0.5, 'Expected facial morph active at TransfigureSpread peak');

  player.dispose();
});

test('bindExplorerView patches standard materials with dissolve, synchronizes complementary Odysseus <-> Odie cuts, drives SunCore strength, and hides legacy roots', () => {
  const rig = buildSyntheticV4Rig();
  const legacyGroup = new THREE.Group();
  const legacyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 1.8, 0.5),
    new THREE.MeshStandardMaterial()
  );
  legacyGroup.add(legacyMesh);

  const birdGroup = new THREE.Group();
  const birdBag = makeDissolveBag();
  const wizardBag = makeDissolveBag();

  let lastSunStrength = -1;

  const view = bindExplorerView({
    avatar: rig.root,
    bird: birdGroup,
    legacy: [legacyGroup],
    patch: (mat: THREE.MeshStandardMaterial) => {
      applyEmissiveDissolveShader(mat, wizardBag, 'test-v4');
    },
    setWizardCut: (gone, clock) => {
      wizardBag.uDissolve01.value = gone;
      wizardBag.uDissolveTime.value = clock;
    },
    setBirdCut: (gone, clock) => {
      birdBag.uDissolve01.value = gone;
      birdBag.uDissolveTime.value = clock;
    },
    setSunStrength: (v) => {
      lastSunStrength = v;
    },
  });

  // Legacy root is hidden on bind
  assert.equal(legacyGroup.visible, false);

  // At odie01 = 0 (pure Odysseus): wizard cut = 0 (visible), bird cut = 1 (gone), sun = 1
  view.present(0, 12.5, true);
  assert.equal(rig.root.visible, true);
  assert.equal(birdGroup.visible, false);
  assert.equal(wizardBag.uDissolve01.value, 0);
  assert.equal(birdBag.uDissolve01.value, 1);
  assert.equal(wizardBag.uDissolveTime.value, 12.5);
  assert.equal(birdBag.uDissolveTime.value, 12.5);
  assert.equal(lastSunStrength, 1);

  // Mid-dissolve (odie01 = 0.4): complementary cuts sum to 1, same clock, both visible, sun = 0.6
  view.present(0.4, 13.2, true);
  assert.equal(rig.root.visible, true);
  assert.equal(birdGroup.visible, true);
  assert.ok(Math.abs(wizardBag.uDissolve01.value - 0.4) < 1e-9);
  assert.ok(Math.abs(birdBag.uDissolve01.value - 0.6) < 1e-9);
  assert.equal(wizardBag.uDissolveTime.value, 13.2);
  assert.equal(birdBag.uDissolveTime.value, 13.2);
  assert.ok(Math.abs(lastSunStrength - 0.6) < 1e-9);

  // Full Odie (odie01 = 1): wizard hidden, bird visible with cut 0, sun = 0
  view.present(1, 14.0, true);
  assert.equal(rig.root.visible, false);
  assert.equal(birdGroup.visible, true);
  assert.equal(wizardBag.uDissolve01.value, 1);
  assert.equal(birdBag.uDissolve01.value, 0);
  assert.equal(lastSunStrength, 0);

  // Lesson hidden (onStage = false): both hidden, sun = 0
  view.present(0, 15.0, false);
  assert.equal(rig.root.visible, false);
  assert.equal(birdGroup.visible, false);
  assert.equal(lastSunStrength, 0);

  // Helper dive & return curves
  assert.equal(computeExplorerV4DiveOdie01(0), 0);
  assert.ok(computeExplorerV4DiveOdie01(0.32) > 0 && computeExplorerV4DiveOdie01(0.32) < 1);
  assert.equal(computeExplorerV4DiveOdie01(0.6), 1);

  assert.equal(computeExplorerV4ReturnOdie01(0), 1);
  assert.ok(computeExplorerV4ReturnOdie01(0.7) > 0 && computeExplorerV4ReturnOdie01(0.7) < 1);
  assert.equal(computeExplorerV4ReturnOdie01(1), 0);

  // hideLegacy utility hides all provided roots
  legacyGroup.visible = true;
  hideLegacy([legacyGroup]);
  assert.equal(legacyGroup.visible, false);

  view.dispose();
});

test('createV4TouchRoute manages ownership, ignores zero/non-finite input, clears stale v4 commands once, and supports end(true) vs end(false)', () => {
  const nav = {
    wizardX: 0,
    wizardZ: 0,
    targetWizardX: 0,
    targetWizardZ: 0,
  };
  let clearCount = 0;
  const pushed: number[] = [];

  const route = createV4TouchRoute(
    nav,
    () => {
      clearCount++;
    },
    (u) => {
      pushed.push(u);
      nav.targetWizardZ -= u * 2.35;
    }
  );

  assert.equal(route.active, false);

  // Ignores 0, NaN, Infinity without taking ownership
  route.push(0);
  route.push(Number.NaN);
  route.push(Number.POSITIVE_INFINITY);
  assert.equal(route.active, false);
  assert.equal(clearCount, 0);
  assert.equal(pushed.length, 0);

  // Acquires ownership on first real input, calls clearV4Input once across repeated pushes
  route.push(0.25);
  route.push(0.25);
  assert.equal(route.active, true);
  assert.equal(clearCount, 1);
  assert.deepEqual(pushed, [0.25, 0.25]);
  assert.ok(Math.abs(nav.targetWizardZ - -1.175) < 1e-9);

  // Remains active across idle frames while target is not yet reached
  route.afterNavigation();
  assert.equal(route.active, true);

  // Releases ownership once arrived within 1e-6
  nav.wizardZ = nav.targetWizardZ;
  route.afterNavigation();
  assert.equal(route.active, false);

  // Re-acquiring calls clearV4Input again; end(true) snaps manual target to wizard pos
  route.push(0.4);
  assert.equal(clearCount, 2);
  assert.equal(route.active, true);
  route.end(true);
  assert.equal(route.active, false);
  assert.equal(nav.targetWizardZ, nav.wizardZ);

  // end(false) preserves a newly written scripted target
  route.push(0.4);
  assert.equal(route.active, true);
  route.end(false);
  nav.targetWizardZ = -12.5;
  assert.equal(route.active, false);
  assert.equal(nav.targetWizardZ, -12.5);
});

interface WheelDragScenarioResult {
  distanceM: number;
  endX: number;
  endZ: number;
  peakStride: number;
  finalStride: number;
  triggeredConjure: boolean;
  crossingSubjectId: string | null;
}

function simulateVirtualWheelDrag(opts: {
  scene: 'hall' | 'chamber';
  mode: 'original' | 'v4';
  hz: 60 | 30;
  dragPx: number;
  dragDurationSec: number;
  settleSec?: number;
  reverseDragPx?: number;
  reverseDurationSec?: number;
  startZOverride?: number;
  startXOverride?: number;
  startYawOverride?: number;
}): WheelDragScenarioResult {
  const dt = 1 / opts.hz;
  const moveSteps = Math.max(1, Math.round(opts.dragDurationSec * opts.hz));
  const settleSteps = Math.round((opts.settleSec ?? 3.0) * opts.hz);
  const wheelState = createVirtualScrollWheelState();
  const v4Travel = createTravel();

  const rig = opts.mode === 'v4' ? buildSyntheticV4Rig() : null;
  const player = rig ? createExplorer(rig.root, rig.clips) : null;

  let peakStride = 0;
  let finalStride = 0;
  let triggeredConjure = false;

  if (opts.scene === 'hall') {
    const nav = createGreatHallNavigationState();
    if (opts.startXOverride !== undefined) {
      nav.wizardX = opts.startXOverride;
      nav.targetWizardX = opts.startXOverride;
    }
    if (opts.startZOverride !== undefined) {
      nav.wizardZ = opts.startZOverride;
      nav.targetWizardZ = opts.startZOverride;
    }
    if (opts.startYawOverride !== undefined) {
      nav.gazeYaw = opts.startYawOverride;
      nav.targetGazeYaw = opts.startYawOverride;
      nav.wizardBodyYaw = opts.startYawOverride;
    }

    const startX = nav.wizardX;
    const startZ = nav.wizardZ;
    const v4Route = createV4TouchRoute(
      nav,
      () => v4Travel.reset(),
      (u) => applyGreatHallScrollThrust(nav, u, null, { isTouchWheel: true })
    );

    const pushThrust = (thrustUnits: number) => {
      if (Math.abs(thrustUnits) < 1e-4) return;
      if (opts.mode === 'v4') {
        if (nav.crossingSubjectId) return;
        v4Route.push(thrustUnits);
      } else {
        applyGreatHallScrollThrust(nav, thrustUnits, null, { isTouchWheel: true });
      }
    };

    const stepFrame = () => {
      const prevX = nav.wizardX;
      const prevZ = nav.wizardZ;
      const useTouch = opts.mode === 'v4' && v4Route.active && !nav.crossingSubjectId;
      stepGreatHallState(nav, dt, {
        isPortraitMobile: true,
        reducedMotion: false,
        v4TravelMotion:
          opts.mode === 'v4' && !useTouch
            ? {
                stepGoal: (_d, wx, wz) => ({ nextX: wx, nextZ: wz, requestedWorldDist: 0 }),
                stepFree: (_d, wx, wz) => ({ nextX: wx, nextZ: wz, requestedWorldDist: 0 }),
              }
            : undefined,
      });
      if (nav.crossingSubjectId && opts.mode === 'v4') {
        v4Route.end(false);
        v4Travel.reset();
      }
      const moved = Math.hypot(nav.wizardX - prevX, nav.wizardZ - prevZ);
      if (useTouch && !nav.crossingSubjectId) {
        v4Route.afterNavigation();
      }
      if (player) {
        const rem = Math.hypot(nav.targetWizardX - nav.wizardX, nav.targetWizardZ - nav.wizardZ);
        const s = player.update({
          dt,
          distance: moved,
          steering: (v4Route.active && rem > 0.002) || moved > 1e-4,
          busy: false,
          hatClear: true,
          wideClear: true,
        });
        if (s) {
          peakStride = Math.max(peakStride, s.stride);
          finalStride = s.stride;
        }
      }
    };

    grabVirtualScrollWheel(wheelState);
    for (let i = 0; i < moveSteps; i++) {
      const out = dragVirtualScrollWheel(wheelState, -opts.dragPx / moveSteps, dt, {
        walkingMode: true,
      });
      pushThrust(out.thrustUnits);
      stepFrame();
    }
    releaseVirtualScrollWheel(wheelState, { walkingMode: true });

    if (opts.reverseDragPx && opts.reverseDurationSec) {
      // Allow 2 frames of forward coasting, then reverse immediately
      for (let i = 0; i < 2; i++) {
        const coast = stepVirtualScrollWheel(wheelState, dt, { walkingMode: true });
        pushThrust(coast.thrustUnits);
        stepFrame();
      }
      grabVirtualScrollWheel(wheelState);
      const revSteps = Math.max(1, Math.round(opts.reverseDurationSec * opts.hz));
      for (let i = 0; i < revSteps; i++) {
        const out = dragVirtualScrollWheel(wheelState, opts.reverseDragPx / revSteps, dt, {
          walkingMode: true,
        });
        pushThrust(out.thrustUnits);
        stepFrame();
      }
      releaseVirtualScrollWheel(wheelState, { walkingMode: true });
    }

    for (let i = 0; i < settleSteps; i++) {
      const coast = stepVirtualScrollWheel(wheelState, dt, { walkingMode: true });
      pushThrust(coast.thrustUnits);
      stepFrame();
    }

    player?.dispose();
    return {
      distanceM: Math.hypot(nav.wizardX - startX, nav.wizardZ - startZ),
      endX: nav.wizardX,
      endZ: nav.wizardZ,
      peakStride,
      finalStride,
      triggeredConjure: false,
      crossingSubjectId: nav.crossingSubjectId,
    };
  }

  // Subject Chamber
  const nav = createSubjectChamberNavigationState();
  if (opts.startXOverride !== undefined) {
    nav.wizardX = opts.startXOverride;
    nav.targetWizardX = opts.startXOverride;
  }
  if (opts.startZOverride !== undefined) {
    nav.wizardZ = opts.startZOverride;
    nav.targetWizardZ = opts.startZOverride;
  }
  if (opts.startYawOverride !== undefined) {
    nav.headingYaw = opts.startYawOverride;
    nav.targetHeadingYaw = opts.startYawOverride;
    nav.wizardBodyYaw = opts.startYawOverride;
  }

  const startX = nav.wizardX;
  const startZ = nav.wizardZ;
  const v4Route = createV4TouchRoute(
    nav,
    () => v4Travel.reset(),
    (u) => applyChamberScrollThrust(nav, u, { isTouchWheel: true })
  );

  const pushThrust = (thrustUnits: number) => {
    if (Math.abs(thrustUnits) < 1e-4) return;
    if (opts.mode === 'v4') {
      v4Route.push(thrustUnits);
    } else {
      applyChamberScrollThrust(nav, thrustUnits, { isTouchWheel: true });
    }
  };

  const stepFrame = () => {
    const prevX = nav.wizardX;
    const prevZ = nav.wizardZ;
    const useTouch = opts.mode === 'v4' && v4Route.active;
    const stepRes = stepSubjectChamberState(nav, dt, {
      isPortraitMobile: true,
      reducedMotion: false,
      v4TravelMotion:
        opts.mode === 'v4' && !useTouch
          ? {
              stepFree: (_d, wx, wz) => ({ nextX: wx, nextZ: wz, requestedWorldDist: 0 }),
            }
          : undefined,
    });
    if (stepRes.justTriggeredConjure) {
      triggeredConjure = true;
      if (useTouch) v4Route.end(true);
    }
    const moved = Math.hypot(nav.wizardX - prevX, nav.wizardZ - prevZ);
    if (useTouch) {
      v4Route.afterNavigation();
    }
    if (player) {
      const rem = Math.hypot(nav.targetWizardX - nav.wizardX, nav.targetWizardZ - nav.wizardZ);
      const s = player.update({
        dt,
        distance: moved,
        steering: (v4Route.active && rem > 0.002) || moved > 1e-4,
        busy: nav.conjureState === 'conjuring',
        hatClear: true,
        wideClear: true,
        staffRaise01: stepRes.staffRaise01,
      });
      if (s) {
        peakStride = Math.max(peakStride, s.stride);
        finalStride = s.stride;
      }
    }
  };

  grabVirtualScrollWheel(wheelState);
  for (let i = 0; i < moveSteps; i++) {
    const out = dragVirtualScrollWheel(wheelState, -opts.dragPx / moveSteps, dt, {
      walkingMode: true,
    });
    pushThrust(out.thrustUnits);
    stepFrame();
  }
  releaseVirtualScrollWheel(wheelState, { walkingMode: true });

  if (opts.reverseDragPx && opts.reverseDurationSec) {
    for (let i = 0; i < 2; i++) {
      const coast = stepVirtualScrollWheel(wheelState, dt, { walkingMode: true });
      pushThrust(coast.thrustUnits);
      stepFrame();
    }
    grabVirtualScrollWheel(wheelState);
    const revSteps = Math.max(1, Math.round(opts.reverseDurationSec * opts.hz));
    for (let i = 0; i < revSteps; i++) {
      const out = dragVirtualScrollWheel(wheelState, opts.reverseDragPx / revSteps, dt, {
        walkingMode: true,
      });
      pushThrust(out.thrustUnits);
      stepFrame();
    }
    releaseVirtualScrollWheel(wheelState, { walkingMode: true });
  }

  for (let i = 0; i < settleSteps; i++) {
    const coast = stepVirtualScrollWheel(wheelState, dt, { walkingMode: true });
    pushThrust(coast.thrustUnits);
    stepFrame();
  }

  player?.dispose();
  return {
    distanceM: Math.hypot(nav.wizardX - startX, nav.wizardZ - startZ),
    endX: nav.wizardX,
    endZ: nav.wizardZ,
    peakStride,
    finalStride,
    triggeredConjure,
    crossingSubjectId: null,
  };
}

test('Mobile VirtualHapticScrollWheel 64px / 0.20s drag: v4 matches original within 5% at 60Hz and 30Hz in both Great Hall and Subject Chamber', () => {
  const cases: Array<{ scene: 'hall' | 'chamber'; hz: 60 | 30 }> = [
    { scene: 'hall', hz: 60 },
    { scene: 'hall', hz: 30 },
    { scene: 'chamber', hz: 60 },
    { scene: 'chamber', hz: 30 },
  ];

  for (const c of cases) {
    const orig = simulateVirtualWheelDrag({
      scene: c.scene,
      mode: 'original',
      hz: c.hz,
      dragPx: 64,
      dragDurationSec: 0.2,
    });
    const v4 = simulateVirtualWheelDrag({
      scene: c.scene,
      mode: 'v4',
      hz: c.hz,
      dragPx: 64,
      dragDurationSec: 0.2,
    });

    assert.ok(
      orig.distanceM > 1.5 && orig.distanceM < 2.2,
      `${c.scene} ${c.hz}Hz original expected ~1.85m, got ${orig.distanceM.toFixed(4)}m`
    );
    const relDiff = Math.abs(v4.distanceM - orig.distanceM) / orig.distanceM;
    assert.ok(
      relDiff <= 0.05,
      `${c.scene} ${c.hz}Hz mismatch: orig=${orig.distanceM.toFixed(4)}m vs v4=${v4.distanceM.toFixed(4)}m (diff ${(relDiff * 100).toFixed(2)}%)`
    );
    assert.ok(v4.peakStride > 0.5, `${c.scene} ${c.hz}Hz v4 should enter walk stride, got ${v4.peakStride}`);
    assert.ok(
      v4.finalStride < 0.02,
      `${c.scene} ${c.hz}Hz v4 should return cleanly to idle, got ${v4.finalStride}`
    );
  }
});

test('Mobile VirtualHapticScrollWheel slow drags, short flicks, immediate reversal, archway pad guard, and Subject Chamber center-circle conjure', () => {
  // 1. Slow drag (16 px over 0.40 s)
  const slowOrig = simulateVirtualWheelDrag({
    scene: 'hall',
    mode: 'original',
    hz: 60,
    dragPx: 16,
    dragDurationSec: 0.4,
  });
  const slowV4 = simulateVirtualWheelDrag({
    scene: 'hall',
    mode: 'v4',
    hz: 60,
    dragPx: 16,
    dragDurationSec: 0.4,
  });
  assert.ok(slowOrig.distanceM > 0.35 && slowOrig.distanceM < 0.6);
  assert.ok(Math.abs(slowV4.distanceM - slowOrig.distanceM) / slowOrig.distanceM <= 0.05);

  // 2. Short brisk flick (96 px over 0.08 s -> triggers walking flywheel coast)
  const flickOrig = simulateVirtualWheelDrag({
    scene: 'hall',
    mode: 'original',
    hz: 60,
    dragPx: 96,
    dragDurationSec: 0.08,
  });
  const flickV4 = simulateVirtualWheelDrag({
    scene: 'hall',
    mode: 'v4',
    hz: 60,
    dragPx: 96,
    dragDurationSec: 0.08,
  });
  assert.ok(flickOrig.distanceM > 2.2);
  assert.ok(Math.abs(flickV4.distanceM - flickOrig.distanceM) / flickOrig.distanceM <= 0.05);

  // 3. Immediate reversal during forward glide
  const revOrig = simulateVirtualWheelDrag({
    scene: 'hall',
    mode: 'original',
    hz: 60,
    dragPx: 64,
    dragDurationSec: 0.2,
    reverseDragPx: 64,
    reverseDurationSec: 0.2,
  });
  const revV4 = simulateVirtualWheelDrag({
    scene: 'hall',
    mode: 'v4',
    hz: 60,
    dragPx: 64,
    dragDurationSec: 0.2,
    reverseDragPx: 64,
    reverseDurationSec: 0.2,
  });
  assert.ok(Math.abs(revV4.endZ - revOrig.endZ) < 0.05);

  // 4. Subject Chamber forward drag into center sigil circle triggers conjure & stops
  const chamberConjureV4 = simulateVirtualWheelDrag({
    scene: 'chamber',
    mode: 'v4',
    hz: 60,
    dragPx: 110,
    dragDurationSec: 0.25,
    startXOverride: CHAMBER_SIGIL_X,
    startZOverride: CHAMBER_SIGIL_Z + 3.2,
    startYawOverride: 0,
  });
  assert.equal(chamberConjureV4.triggeredConjure, true, 'Forward mobile drag into center circle should trigger conjure');
  assert.ok(
    Math.hypot(chamberConjureV4.endX - CHAMBER_SIGIL_X, chamberConjureV4.endZ - CHAMBER_SIGIL_Z) < 2.1,
    'Wizard should stop at the center sigil circle after conjure triggers'
  );
});

test('commitManualCrossing triggers only on inward sill motion and respects existing locks', () => {
  const biology = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === 'biology')!;
  const bigHistory = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === 'bighistory')!;

  // Standing still on right sill -> no trigger
  const navStill = createGreatHallNavigationState();
  navStill.wizardX = 6.45;
  navStill.wizardZ = biology.worldZ;
  commitManualCrossing(navStill, 6.45, biology);
  assert.equal(navStill.crossingSubjectId, null);

  // Backing away from right sill -> no trigger
  const navBack = createGreatHallNavigationState();
  navBack.wizardX = 6.40;
  navBack.wizardZ = biology.worldZ;
  commitManualCrossing(navBack, 6.50, biology);
  assert.equal(navBack.crossingSubjectId, null);

  // Moving inward across right sill -> triggers Biology
  const navRight = createGreatHallNavigationState();
  navRight.wizardX = 6.42;
  navRight.wizardZ = biology.worldZ;
  commitManualCrossing(navRight, 6.32, biology);
  assert.equal(navRight.crossingSubjectId, 'biology');

  // Moving inward across left sill -> triggers Big History
  const navLeft = createGreatHallNavigationState();
  navLeft.wizardX = -6.42;
  navLeft.wizardZ = bigHistory.worldZ;
  commitManualCrossing(navLeft, -6.32, bigHistory);
  assert.equal(navLeft.crossingSubjectId, 'bighistory');

  // Existing autoGlide lock blocks manual crossing override
  const navGlide = createGreatHallNavigationState();
  navGlide.wizardX = 6.42;
  navGlide.wizardZ = biology.worldZ;
  navGlide.autoGlideSubjectId = 'physics';
  commitManualCrossing(navGlide, 6.32, biology);
  assert.equal(navGlide.crossingSubjectId, null);
});

function runV4GreatHallWalkThrough(opts: {
  startX: number;
  startZ: number;
  startYaw: number;
  hz: 60 | 30;
  drags: Array<{ px: number; durationSec: number; pauseAfterSec?: number }>;
  returningFromSubjectId?: GreatHallArchwaySpec['subjectId'];
}) {
  const dt = 1 / opts.hz;
  const nav = createGreatHallNavigationState(opts.returningFromSubjectId);
  nav.wizardX = opts.startX;
  nav.wizardZ = opts.startZ;
  nav.targetWizardX = opts.startX;
  nav.targetWizardZ = opts.startZ;
  nav.gazeYaw = opts.startYaw;
  nav.targetGazeYaw = opts.startYaw;
  nav.wizardBodyYaw = opts.startYaw;

  const wheelState = createVirtualScrollWheelState();
  const v4Travel = createTravel();
  const v4Route = createV4TouchRoute(
    nav,
    () => v4Travel.reset(),
    (u) => applyGreatHallScrollThrust(nav, u, null, { isTouchWheel: true })
  );

  let dispatchedEntry: string | null = null;
  let dispatchCount = 0;
  let lastAimed: ReturnType<typeof stepGreatHallState>['aimed'] = null;
  let routeActiveAfterCrossing: boolean | null = null;

  const pushThrust = (u: number) => {
    if (Math.abs(u) < 1e-4 || nav.crossingSubjectId) return;
    v4Route.push(u);
  };

  const stepOneFrame = () => {
    const useTouch = v4Route.active && !nav.crossingSubjectId;
    let remDt = dt;
    let accCompleted: string | null = null;
    let res!: ReturnType<typeof stepGreatHallState>;
    while (remDt > 1e-5) {
      const subDt = Math.min(0.045, remDt);
      res = stepGreatHallState(nav, subDt, {
        isPortraitMobile: true,
        reducedMotion: false,
        v4TravelMotion: !useTouch
          ? {
              stepGoal: (_d, wx, wz) => ({ nextX: wx, nextZ: wz, requestedWorldDist: 0 }),
              stepFree: (_d, wx, wz) => ({ nextX: wx, nextZ: wz, requestedWorldDist: 0 }),
            }
          : undefined,
      });
      if (nav.crossingSubjectId) {
        v4Route.end(false);
        v4Travel.reset();
        routeActiveAfterCrossing = v4Route.active;
      }
      if (res.completedEntrySubjectId) accCompleted = res.completedEntrySubjectId;
      remDt -= subDt;
    }
    if (useTouch && !nav.crossingSubjectId) {
      v4Route.afterNavigation();
    }
    lastAimed = res.aimed;
    if (accCompleted && !dispatchedEntry) {
      dispatchedEntry = accCompleted;
      dispatchCount++;
    }
  };

  // First keep player still for 0.3s to verify prompt & no premature room entry
  for (let i = 0; i < Math.round(0.3 * opts.hz); i++) {
    stepOneFrame();
  }
  const stationaryAimed = lastAimed as ReturnType<typeof stepGreatHallState>['aimed'];
  const stationaryCrossing = nav.crossingSubjectId;
  const stationaryCompleted = dispatchedEntry as string | null;

  for (const drag of opts.drags) {
    const moveSteps = Math.max(1, Math.round(drag.durationSec * opts.hz));
    grabVirtualScrollWheel(wheelState);
    for (let i = 0; i < moveSteps; i++) {
      // Negative deltaPxY rolls wheel upward (forward); positive rolls downward (backward)
      const out = dragVirtualScrollWheel(wheelState, -drag.px / moveSteps, dt, {
        walkingMode: true,
      });
      pushThrust(out.thrustUnits);
      stepOneFrame();
    }
    releaseVirtualScrollWheel(wheelState, { walkingMode: true });

    const pauseSteps = Math.round((drag.pauseAfterSec ?? 1.8) * opts.hz);
    for (let i = 0; i < pauseSteps; i++) {
      const coast = stepVirtualScrollWheel(wheelState, dt, { walkingMode: true });
      pushThrust(coast.thrustUnits);
      stepOneFrame();
    }
  }

  return {
    nav,
    stationaryAimed,
    stationaryCrossing,
    stationaryCompleted,
    dispatchedEntry,
    dispatchCount,
    routeActiveAfterCrossing,
  };
}

test('v4 Great Hall mobile wheel walk-through: Biology at 60Hz & 30Hz, all 8 archways, continuous/off-center/stop-resume/fast-flick, non-triggers, desktop drive, and return + re-entry', () => {
  const bioZ = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === 'biology')!.worldZ;
  const physZ = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === 'physics')!.worldZ;
  const betweenBioAndPhysWallZ = (bioZ + physZ) * 0.5;

  // 1. Biology centered approach (x = 5.55, z = bioZ, gazeYaw = -pi/2) at 60Hz & 30Hz
  for (const hz of [60, 30] as const) {
    const bio = runV4GreatHallWalkThrough({
      startX: 5.55,
      startZ: bioZ,
      startYaw: -Math.PI / 2,
      hz,
      drags: [{ px: 64, durationSec: 0.2, pauseAfterSec: 2.2 }],
    });
    assert.equal(bio.stationaryAimed?.archway.subjectId, 'biology');
    assert.equal(bio.stationaryAimed?.readyForScrollEntry, true);
    assert.equal(bio.stationaryCrossing, null, `Biology ${hz}Hz must stay closed while stationary`);
    assert.equal(bio.stationaryCompleted, null);
    assert.equal(bio.dispatchedEntry, 'biology', `Biology ${hz}Hz drag must complete Biology entry`);
    assert.equal(bio.dispatchCount, 1, `Biology ${hz}Hz must dispatch strictly one entry`);
    assert.equal(bio.routeActiveAfterCrossing, false, 'Touch route must release once crossing begins');
  }

  // 2. All 8 archways using their actual positions and sides
  for (const arch of GREAT_HALL_ARCHWAYS) {
    const padX = arch.side === 'left' ? -5.55 : 5.55;
    const facingYaw = arch.side === 'left' ? Math.PI / 2 : -Math.PI / 2;
    const run = runV4GreatHallWalkThrough({
      startX: padX,
      startZ: arch.worldZ,
      startYaw: facingYaw,
      hz: 60,
      drags: [{ px: 64, durationSec: 0.2, pauseAfterSec: 2.2 }],
    });
    assert.equal(run.stationaryCrossing, null, `${arch.subjectId} must stay closed while standing on pad`);
    assert.equal(run.dispatchedEntry, arch.subjectId, `${arch.subjectId} must enter on 64px forward wheel drag`);
    assert.equal(run.dispatchCount, 1);
  }

  // 3. Continuous approach from outside the pad (x = 2.6 -> straight through pad & sill into Biology)
  const continuous = runV4GreatHallWalkThrough({
    startX: 2.6,
    startZ: bioZ,
    startYaw: -Math.PI / 2,
    hz: 60,
    drags: [
      { px: 96, durationSec: 0.22, pauseAfterSec: 0.05 },
      { px: 96, durationSec: 0.22, pauseAfterSec: 2.2 },
    ],
  });
  assert.equal(continuous.dispatchedEntry, 'biology', 'Continuous approach from outside pad must enter without extra tap');
  assert.equal(continuous.dispatchCount, 1);

  // 4. Stopping short on the pad, then resuming into Biology
  const stopResume = runV4GreatHallWalkThrough({
    startX: 4.1,
    startZ: bioZ,
    startYaw: -Math.PI / 2,
    hz: 60,
    drags: [
      { px: 52, durationSec: 0.25, pauseAfterSec: 1.5 }, // settles near x = 5.6 (on pad, before sill)
      { px: 64, durationSec: 0.2, pauseAfterSec: 2.2 }, // resumes across 6.38m sill
    ],
  });
  assert.equal(stopResume.dispatchedEntry, 'biology', 'Stopping short then resuming must complete entry');
  assert.equal(stopResume.dispatchCount, 1);

  // 5. Slightly off-center approach (z = bioZ + 0.65 within narrowed sill width)
  const offCenter = runV4GreatHallWalkThrough({
    startX: 5.55,
    startZ: bioZ + 0.65,
    startYaw: -Math.PI / 2,
    hz: 60,
    drags: [{ px: 64, durationSec: 0.2, pauseAfterSec: 2.2 }],
  });
  assert.equal(offCenter.dispatchedEntry, 'biology', 'Slightly off-center sill approach must still enter');

  // 6. Fast drag / flick at 30Hz (bounded substeps ensure no tunneling)
  const fastFlick = runV4GreatHallWalkThrough({
    startX: 4.9,
    startZ: bioZ,
    startYaw: -Math.PI / 2,
    hz: 30,
    drags: [{ px: 128, durationSec: 0.08, pauseAfterSec: 2.2 }],
  });
  assert.equal(fastFlick.dispatchedEntry, 'biology', 'Fast flick at 30Hz must register sill and enter');
  assert.equal(fastFlick.dispatchCount, 1);

  // 7. Negative checks: walking past, backing away, pushing into solid wall NEVER trigger entry
  const walkPast = runV4GreatHallWalkThrough({
    startX: 5.2,
    startZ: bioZ + 3.0,
    startYaw: 0, // facing -Z along the aisle past Biology
    hz: 60,
    drags: [
      { px: 96, durationSec: 0.25, pauseAfterSec: 0.4 },
      { px: 96, durationSec: 0.25, pauseAfterSec: 1.5 },
    ],
  });
  assert.equal(walkPast.dispatchedEntry, null, 'Walking past Biology down the aisle must stay in Hall');

  const backAway = runV4GreatHallWalkThrough({
    startX: 5.55,
    startZ: bioZ,
    startYaw: -Math.PI / 2,
    hz: 60,
    drags: [{ px: -64, durationSec: 0.2, pauseAfterSec: 1.5 }], // downward drag = backward
  });
  assert.equal(backAway.dispatchedEntry, null, 'Backing away from Biology must stay in Hall');
  assert.ok(backAway.nav.wizardX < 4.5, 'Backing away should move into the nave');

  const solidWall = runV4GreatHallWalkThrough({
    startX: 5.2,
    startZ: betweenBioAndPhysWallZ, // solid limestone wall midway between Biology and Physics
    startYaw: -Math.PI / 2, // facing +X directly into solid wall
    hz: 60,
    drags: [{ px: 96, durationSec: 0.2, pauseAfterSec: 1.5 }],
  });
  assert.equal(solidWall.dispatchedEntry, null, 'Pushing into solid wall must not trigger any room');
  assert.ok(solidWall.nav.wizardX <= 5.56, 'Solid wall clamp must hold at aisle half-width');

  // 8. Desktop / keyboard / stick v4TravelMotion walk-through across sill
  const navDrive = createGreatHallNavigationState();
  navDrive.wizardX = 5.55;
  navDrive.wizardZ = bioZ;
  navDrive.targetWizardX = 5.55;
  navDrive.targetWizardZ = bioZ;
  navDrive.gazeYaw = -Math.PI / 2;
  navDrive.targetGazeYaw = -Math.PI / 2;
  navDrive.wizardBodyYaw = -Math.PI / 2;
  const driveTravel = createTravel();
  let driveCompleted: string | null = null;
  for (let i = 0; i < 180; i++) {
    const dt = 1 / 60;
    const nowSec = i * dt;
    const step = stepGreatHallState(navDrive, dt, {
      v4TravelMotion: {
        stepGoal: (_d, wx, wz) => ({ nextX: wx, nextZ: wz, requestedWorldDist: 0 }),
        stepFree: (dtStep, wx, wz, yaw) => {
          const s = driveTravel.step({
            dt: dtStep,
            now: nowSec,
            mode: 'drive',
            x: -Math.sin(yaw),
            z: -Math.cos(yaw),
            amount: 1,
          });
          return { nextX: wx + s.x, nextZ: wz + s.z, requestedWorldDist: s.meters };
        },
      },
    });
    if (step.completedEntrySubjectId && !driveCompleted) {
      driveCompleted = step.completedEntrySubjectId;
    }
  }
  assert.equal(driveCompleted, 'biology', 'Desktop/keyboard v4TravelMotion drive must walk straight into Biology');

  // 9. Return to Hall and re-entry allows a clean fresh crossing
  const returned = createGreatHallNavigationState('biology');
  assert.equal(returned.crossingSubjectId, null);
  assert.equal(clampToGreatHallFloor(returned.wizardX, returned.wizardZ).insidePortalArchway, null);
  const reentry = runV4GreatHallWalkThrough({
    startX: 5.55,
    startZ: bioZ,
    startYaw: -Math.PI / 2,
    hz: 60,
    returningFromSubjectId: 'biology',
    drags: [{ px: 64, durationSec: 0.2, pauseAfterSec: 2.2 }],
  });
  assert.equal(reentry.dispatchedEntry, 'biology', 'Returning to Hall must allow clean re-entry');
  assert.equal(reentry.dispatchCount, 1);
});

test('v4 idle gesture scheduler (createExplorer & explorerState): 40 starts = 10 each, no adjacent repeats, 15-20s quiet gap between gestures incl. 9s IdleHat, activity reset, clearance, testOnce, and reducedMotion', () => {
  const durations: Record<Gesture, number> = {
    IdleBeard: 5.45,
    IdleStaff: 3.4,
    IdleHat: 9.0,
    IdleBack: 5.85,
  };

  // Deterministic LCG PRNG in [0, 1)
  const makeRng = (seedInit: number) => {
    let s = seedInit >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 0x100000000;
    };
  };

  const dt = 0.05; // 20 Hz simulation tick

  // 1. Actual createExplorer controller (shared by Great Hall and all 8 Subject rooms) over 40 automatic starts in open space
  {
    const origRandom = Math.random;
    Math.random = makeRng(20261215);
    try {
      const { root, clips } = buildSyntheticV4Rig();
      const player = createExplorer(root, clips);
      const events: Array<{ gesture: Gesture; startTime: number; endTime: number | null }> = [];
      let prevGesture: Gesture | undefined;
      let simTime = 0;

      while (
        (events.length < 40 || events[events.length - 1]?.endTime === null) &&
        simTime < 2000
      ) {
        simTime += dt;
        const sample = player.update({
          dt,
          distance: 0,
          steering: false,
          busy: false,
          wideClear: true,
          hatClear: true,
          reducedMotion: false,
        });
        assert.ok(sample, 'createExplorer.update must return a sample for positive dt');
        if (prevGesture && sample.gesture !== prevGesture) {
          const lastEv = events[events.length - 1];
          if (lastEv && lastEv.endTime === null) lastEv.endTime = simTime;
        }
        if (sample.gesture && sample.gesture !== prevGesture && events.length < 40) {
          events.push({ gesture: sample.gesture, startTime: simTime, endTime: null });
        }
        prevGesture = sample.gesture;
      }

      assert.equal(events.length, 40, 'Should observe 40 automatic starts in open space');

      // Exact balance: 10 of each gesture
      const counts: Record<Gesture, number> = {
        IdleBeard: 0,
        IdleStaff: 0,
        IdleHat: 0,
        IdleBack: 0,
      };
      for (const s of events) counts[s.gesture]++;
      assert.deepEqual(counts, {
        IdleBeard: 10,
        IdleStaff: 10,
        IdleHat: 10,
        IdleBack: 10,
      });

      // Zero adjacent repeats across all 40 starts (including across 4-gesture round boundaries)
      for (let i = 1; i < events.length; i++) {
        assert.notEqual(
          events[i]!.gesture,
          events[i - 1]!.gesture,
          `Adjacent repeat at index ${i}: ${events[i]!.gesture}`
        );
      }

      // First wait and every subsequent quiet gap between gestures within [15, 20] s to the nearest tick
      assert.ok(
        events[0]!.startTime >= 15 - 1e-6 && events[0]!.startTime <= 20 + dt + 1e-6,
        `First start ${events[0]!.startTime.toFixed(3)}s outside 15-20s`
      );
      let hatFollowedChecked = 0;
      for (let i = 1; i < events.length; i++) {
        const prevEnd = events[i - 1]!.endTime!;
        const quietGap = events[i]!.startTime - prevEnd;
        assert.ok(
          quietGap >= 15 - 1e-6 && quietGap <= 20 + dt + 1e-6,
          `Quiet gap ${i} after ${events[i - 1]!.gesture} was ${quietGap.toFixed(3)}s (expected 15-20s)`
        );
        if (events[i - 1]!.gesture === 'IdleHat') {
          hatFollowedChecked++;
        }
      }
      assert.ok(hatFollowedChecked >= 9, 'Must explicitly verify 15-20s quiet gaps following 9s IdleHat');
    } finally {
      Math.random = origRandom;
    }
  }

  const idleFrame = (
    overrides: Partial<{
      dt: number;
      distance: number;
      steering: boolean;
      busy: boolean;
      wideClear: boolean;
      hatClear: boolean;
      reducedMotion: boolean;
      testOnce: Gesture;
    }> = {}
  ) => ({
    dt,
    distance: 0,
    steering: false,
    busy: false,
    wideClear: true,
    hatClear: true,
    reducedMotion: false,
    ...overrides,
  });

  // 2. Any of the 4 gestures can go first (no special first-gesture restriction)
  {
    const firstSeen = new Set<Gesture>();
    for (let seed = 1; seed <= 80 && firstSeen.size < 4; seed++) {
      const st = explorerState(durations, makeRng(seed * 7919));
      for (let i = 0; i < 800; i++) {
        const s = st.sample(idleFrame());
        if (s?.gesture) {
          firstSeen.add(s.gesture);
          break;
        }
      }
    }
    assert.deepEqual(
      [...firstSeen].sort(),
      ['IdleBack', 'IdleBeard', 'IdleHat', 'IdleStaff'],
      'All four gestures must be eligible to go first'
    );
  }

  // 3. Explicit check: 9-second IdleHat with fixed random waits full 15-20s quiet gap AFTER finishing
  {
    const st = explorerState(durations, () => 0.51); // 0.51 -> interval = 17.55s; picks index 2 ('IdleHat') first!
    let t = 0;
    const events: Array<{ gesture: Gesture; startTime: number; endTime: number | null }> = [];
    let prev: Gesture | undefined;
    while (events.length < 2 && t < 100) {
      t += dt;
      const s = st.sample(idleFrame());
      if (prev && s?.gesture !== prev) {
        const lastEv = events[events.length - 1];
        if (lastEv && lastEv.endTime === null) lastEv.endTime = t;
      }
      if (s?.gesture && s.gesture !== prev) {
        events.push({ gesture: s.gesture, startTime: t, endTime: null });
      }
      prev = s?.gesture;
    }
    assert.equal(events[0]!.gesture, 'IdleHat');
    const quietGapAfterHat = events[1]!.startTime - events[0]!.endTime!;
    assert.ok(
      Math.abs(quietGapAfterHat - 17.55) <= dt + 1e-6,
      `Expected ~17.55s quiet gap after 9s IdleHat finishes, got ${quietGapAfterHat.toFixed(3)}s`
    );
  }

  // 4. Moving before the deadline starts a fresh 15-20s wait (and busy/steering do not queue missed gestures)
  {
    const st = explorerState(durations, () => 0.0); // deterministic 15.0s intervals
    let t = 0;
    let firstStart: number | null = null;
    // Stay idle for 12s -> must NOT trigger
    for (let i = 0; i < Math.round(12 / dt); i++) {
      t += dt;
      const s = st.sample(idleFrame());
      assert.equal(s?.gesture, undefined, `Must not fire at ${t.toFixed(2)}s`);
    }
    // Walk for 1s -> resets idle clock and picks fresh interval
    for (let i = 0; i < Math.round(1 / dt); i++) {
      t += dt;
      const s = st.sample(idleFrame({ distance: dt * 1.4 }));
      assert.equal(s?.gesture, undefined);
    }
    const stoppedAt = t;
    // Remain idle until first gesture fires (must wait fresh ~15s after stopping, NOT fire at t=15s)
    for (let i = 0; i < Math.round(25 / dt); i++) {
      t += dt;
      const s = st.sample(idleFrame());
      if (s?.gesture) {
        firstStart = t;
        break;
      }
    }
    assert.ok(firstStart !== null, 'Gesture should fire after fresh wait');
    const waitedAfterStop = firstStart - stoppedAt;
    assert.ok(
      waitedAfterStop >= 15 - 1e-6 && waitedAfterStop <= 15.5,
      `Fresh wait after stopping should be ~15s, got ${waitedAfterStop.toFixed(3)}s (total t=${firstStart.toFixed(2)}s)`
    );

    // Steering/busy over 30s must not queue a missed gesture on release
    const stBusy = explorerState(durations, () => 0.0);
    for (let i = 0; i < Math.round(30 / dt); i++) {
      const s = stBusy.sample(idleFrame({ busy: true }));
      assert.equal(s?.gesture, undefined);
    }
    for (let i = 0; i < Math.round(12 / dt); i++) {
      const s = stBusy.sample(idleFrame({ busy: false }));
      assert.equal(s?.gesture, undefined, 'No missed gesture may fire immediately after busy ends');
    }
  }

  // 5. Limited space suppresses unsafe gestures and refills safely without consecutive repeats
  {
    // Both hatClear=false and wideClear=false -> only IdleBeard & IdleStaff
    const tight = explorerState(durations, makeRng(42));
    const tightStarts: Gesture[] = [];
    let prev: Gesture | undefined;
    for (let i = 0; i < Math.round(450 / dt) && tightStarts.length < 12; i++) {
      const s = tight.sample(idleFrame({ wideClear: false, hatClear: false }));
      if (s?.gesture && s.gesture !== prev) tightStarts.push(s.gesture);
      prev = s?.gesture;
    }
    assert.equal(tightStarts.length, 12);
    for (let i = 0; i < tightStarts.length; i++) {
      assert.ok(
        tightStarts[i] === 'IdleBeard' || tightStarts[i] === 'IdleStaff',
        `Unsafe gesture ${tightStarts[i]} fired in tight space`
      );
      if (i > 0) assert.notEqual(tightStarts[i], tightStarts[i - 1], 'No adjacent repeats in tight space');
    }

    // hatClear=true, wideClear=false -> IdleBack suppressed, IdleHat allowed
    const hatOnly = explorerState(durations, makeRng(99));
    const hatOnlyStarts: Gesture[] = [];
    let prevHat: Gesture | undefined;
    for (let i = 0; i < Math.round(500 / dt) && hatOnlyStarts.length < 12; i++) {
      const s = hatOnly.sample(idleFrame({ wideClear: false, hatClear: true }));
      if (s?.gesture && s.gesture !== prevHat) hatOnlyStarts.push(s.gesture);
      prevHat = s?.gesture;
    }
    assert.equal(hatOnlyStarts.length, 12);
    assert.ok(!hatOnlyStarts.includes('IdleBack'), 'IdleBack must be suppressed when wideClear=false');
    assert.ok(hatOnlyStarts.includes('IdleHat'), 'IdleHat must be allowed when hatClear=true');
    for (let i = 1; i < hatOnlyStarts.length; i++) {
      assert.notEqual(hatOnlyStarts[i], hatOnlyStarts[i - 1], 'No adjacent repeats when hatClear=true');
    }
  }

  // 6. Developer testOnce immediate previews and reducedMotion suppression
  {
    const st = explorerState(durations, makeRng(7));
    // Unsafe testOnce is ignored
    const blocked = st.sample(idleFrame({ wideClear: false, hatClear: false, testOnce: 'IdleBack' }));
    assert.equal(blocked?.gesture, undefined, 'testOnce must still obey clearance checks');

    // Safe testOnce triggers immediately without waiting 30s
    const immediate = st.sample(idleFrame({ testOnce: 'IdleHat' }));
    assert.equal(immediate?.gesture, 'IdleHat', 'Safe testOnce must trigger immediately');

    // Reduced motion suppresses automatic gestures and interrupts active gesture smoothly
    let active: Gesture | undefined = immediate?.gesture;
    let interruptedCleanly = false;
    for (let i = 0; i < Math.round(12 / dt); i++) {
      const s = st.sample(idleFrame({ reducedMotion: true }));
      if (active && !s?.gesture) {
        interruptedCleanly = true;
        break;
      }
      active = s?.gesture;
    }
    assert.equal(interruptedCleanly, true, 'reducedMotion must smoothly recover active gesture to idle');

    // Stay in reducedMotion for 45s -> zero automatic starts
    for (let i = 0; i < Math.round(45 / dt); i++) {
      const s = st.sample(idleFrame({ reducedMotion: true }));
      assert.equal(s?.gesture, undefined, 'reducedMotion must suppress automatic gestures');
    }
  }
});

test('Desktop v4 movement supports brisk 4.3 m/s walk, 6.8 m/s Shift sprint via maxPace, and responsive desktop mouse-wheel travel even while cursor-steering', () => {
  const travel = createTravel();
  const dt = 1 / 60;

  // 1. Desktop WASD brisk walk (maxPace: 4.3 m/s) accelerates smoothly to ~4.3 m/s
  let peakWalkSpeed = 0;
  for (let i = 0; i < 60; i++) {
    const s = travel.step({
      dt,
      now: 1.0 + i * dt,
      mode: 'drive',
      x: 0,
      z: -1,
      amount: 1,
      maxPace: 4.3,
    });
    peakWalkSpeed = Math.max(peakWalkSpeed, s.meters / dt);
  }
  assert.ok(
    peakWalkSpeed > 4.2 && peakWalkSpeed <= 4.31,
    `Expected desktop WASD walk ~4.3 m/s, got ${peakWalkSpeed.toFixed(3)}`
  );

  // 2. Desktop WASD + Shift sprint (maxPace: 6.8 m/s) accelerates smoothly to ~6.8 m/s
  let peakSprintSpeed = 0;
  for (let i = 0; i < 60; i++) {
    const s = travel.step({
      dt,
      now: 2.5 + i * dt,
      mode: 'drive',
      x: 0,
      z: -1,
      amount: 1,
      maxPace: 6.8,
    });
    peakSprintSpeed = Math.max(peakSprintSpeed, s.meters / dt);
  }
  assert.ok(
    peakSprintSpeed > 6.65 && peakSprintSpeed <= 6.81,
    `Expected desktop Shift sprint ~6.8 m/s, got ${peakSprintSpeed.toFixed(3)}`
  );

  // 3. Desktop mouse wheel routed via createV4TouchRoute propels ~2.2m per physical wheel notch (100px -> ~0.98 units) even while turning!
  const nav = createSubjectChamberNavigationState({ initiallyConjured: true });
  const startZ = nav.wizardZ;
  const route = createV4TouchRoute(
    nav,
    () => travel.reset(),
    (u, opts) =>
      applyChamberScrollThrust(nav, u, {
        isTouchWheel: opts?.isTouchWheel ?? true,
        sprintHeld: opts?.sprintHeld,
      })
  );

  // Simulate 2 physical mouse wheel notches (-100px each -> 100 / 102 = 0.9804 thrustUnits) while cursor steering slightly right
  nav.cursorSteerX = 0.65;
  route.push(100 / 102, { isTouchWheel: false, sprintHeld: false });
  for (let i = 0; i < 6; i++) {
    stepSubjectChamberState(nav, dt, { subjectId: 'bighistory' });
    route.afterNavigation();
  }
  route.push(100 / 102, { isTouchWheel: false, sprintHeld: false });
  for (let i = 0; i < 90; i++) {
    stepSubjectChamberState(nav, dt, { subjectId: 'bighistory' });
    route.afterNavigation();
  }

  const traveledM = Math.hypot(nav.wizardX, nav.wizardZ - startZ);
  assert.ok(
    traveledM > 3.8 && traveledM < 5.4,
    `Two desktop mouse-wheel notches should briskly travel ~4.4m even while cursor-steering, got ${traveledM.toFixed(2)}m`
  );

  // 4. Fine desktop wheel (isDesktopWheel: true) gives crisp bounded steps & curves live when steering mid-walk
  const fineNav = createSubjectChamberNavigationState({ initiallyConjured: true });
  const fineStartZ = fineNav.wizardZ;
  const fineRoute = createV4TouchRoute(
    fineNav,
    () => travel.reset(),
    (u, opts) =>
      applyChamberScrollThrust(fineNav, u, {
        isTouchWheel: opts?.isTouchWheel ?? true,
        isDesktopWheel: opts?.isDesktopWheel,
        sprintHeld: opts?.sprintHeld,
      })
  );
  fineRoute.push(100 / 118, { isTouchWheel: false, isDesktopWheel: true, sprintHeld: false });
  for (let i = 0; i < 45; i++) {
    stepSubjectChamberState(fineNav, dt, { subjectId: 'bighistory' });
    fineRoute.afterNavigation();
  }
  const singleFineDist = Math.abs(fineNav.wizardZ - fineStartZ);
  assert.ok(
    singleFineDist > 0.35 && singleFineDist < 1.15,
    `Single fine desktop scroll notch in chamber should step crisply (<1.15m), got ${singleFineDist.toFixed(2)}m`
  );
  const xBeforeFineCurve = fineNav.wizardX;
  fineNav.cursorSteerX = 0.72; // steer right (-yaw -> +X)
  for (let i = 0; i < 24; i++) {
    if (i % 6 === 0) {
      fineRoute.push(0.9, { isTouchWheel: false, isDesktopWheel: true, sprintHeld: false });
    }
    stepSubjectChamberState(fineNav, dt, { subjectId: 'bighistory' });
    fineRoute.afterNavigation();
  }
  assert.ok(
    fineNav.wizardX > xBeforeFineCurve + 0.3,
    `Steering cursor right mid-walk must curve Odysseus smoothly toward +X, got dx=${(fineNav.wizardX - xBeforeFineCurve).toFixed(2)}m`
  );
});

function buildSyntheticV5Rig() {
  const v4 = buildSyntheticV4Rig();
  v4.root.userData = { gestureRevision: 5, walkCycleMeters: 1.4 };

  // Add Mantle_* tailoring skeleton + OdysseusOuterTunic with fabric-correction morphs
  const mantlePelvis = new THREE.Bone();
  mantlePelvis.name = 'Mantle_Pelvis';
  v4.root.add(mantlePelvis);

  const mantleLeftThigh = new THREE.Bone();
  mantleLeftThigh.name = 'Mantle_LeftThigh';
  mantlePelvis.add(mantleLeftThigh);

  const mantleLeftArm = new THREE.Bone();
  mantleLeftArm.name = 'Mantle_LeftUpperArm';
  mantlePelvis.add(mantleLeftArm);

  const tunicGeo = v4.skinMesh.geometry.clone();
  const tunicMat = new THREE.MeshStandardMaterial({ color: 0x18344a, vertexColors: true });
  const outerTunic = new THREE.SkinnedMesh(tunicGeo, tunicMat);
  outerTunic.name = 'OdysseusOuterTunic';
  outerTunic.morphTargetDictionary = {};
  outerTunic.morphTargetInfluences = [];
  ODYSSEUS_EXPLORER_V5_ROBE_MORPH_NAMES.forEach((m, idx) => {
    outerTunic.morphTargetDictionary![m] = idx;
    outerTunic.morphTargetInfluences!.push(0);
  });
  outerTunic.bind(new THREE.Skeleton([mantlePelvis, mantleLeftThigh, mantleLeftArm]));
  v4.root.add(outerTunic);

  const tunicFoldPivot = new THREE.Group();
  tunicFoldPivot.name = 'TunicFoldPivot';
  const tunicGroundProp = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.05, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x18344a })
  );
  tunicGroundProp.name = 'TunicGroundProp';
  tunicGroundProp.visible = false;
  tunicFoldPivot.add(tunicGroundProp);
  v4.root.add(tunicFoldPivot);

  const q0 = new THREE.Quaternion();
  const qLeg = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, 0, 0));
  const qArm = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.1, 0, 0.35));
  const qFloorStaff = new THREE.Quaternion(-0.6993, 0, 0, 0.7148).normalize();
  const qMartialGripA = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.65, 0.85, -0.4));
  const qMartialTwoHand = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, -0.55, 0.3));

  const durations: Record<string, number> = {
    Idle: 4.35,
    Walk: 1.4,
    Explore: 0.9,
    IdleBeard: 5.45,
    IdleHat: 9.0,
    IdleStaff: 3.4,
    IdleBack: 5.85,
    StaffConjure: 2.0,
    TransfigureSpread: 2.0,
    JumpingJacks: 7.2,
    StaffMartialArts: 11.9,
    OpenDoorPush: 3.4,
    OpenDoorPull: 3.6,
    SitDown: 1.6,
    SitIdle: 6.0,
    StandUp: 1.3,
  };

  const clips: THREE.AnimationClip[] = ODYSSEUS_EXPLORER_V5_ALL_CLIPS.map((name) => {
    const dur = durations[name];
    const tracks: THREE.KeyframeTrack[] = [];

    const isWalk = name === 'Walk' || name === 'Explore';
    const isAction = name === 'JumpingJacks' || name === 'StaffMartialArts';
    const legMid = isWalk || isAction ? qLeg : q0;
    const armMid = name !== 'Idle' ? qArm : q0;

    for (const prefix of ['', 'Mantle_']) {
      tracks.push(
        new THREE.QuaternionKeyframeTrack(
          `${prefix}LeftThigh.quaternion`,
          [0, dur * 0.5, dur],
          [q0.x, q0.y, q0.z, q0.w, legMid.x, legMid.y, legMid.z, legMid.w, q0.x, q0.y, q0.z, q0.w]
        )
      );
      tracks.push(
        new THREE.QuaternionKeyframeTrack(
          `${prefix}LeftUpperArm.quaternion`,
          [0, dur * 0.5, dur],
          [q0.x, q0.y, q0.z, q0.w, armMid.x, armMid.y, armMid.z, armMid.w, q0.x, q0.y, q0.z, q0.w]
        )
      );
    }

    const cloth = (weights: Partial<Record<typeof ODYSSEUS_EXPLORER_V5_ROBE_MORPH_NAMES[number], number>>) =>
      ODYSSEUS_EXPLORER_V5_ROBE_MORPH_NAMES.map((id) => weights[id] ?? 0);

    if (name === 'JumpingJacks') {
      const times = [0, 1.05, 6.15, dur];
      const held = [0.42, 0.88, -0.16];
      const floor = [0.62, 0.0423, -0.394];
      tracks.push(
        new THREE.VectorKeyframeTrack(
          'SunStaff.position',
          times,
          [...held, ...floor, ...floor, ...held]
        ),
        new THREE.QuaternionKeyframeTrack(
          'SunStaff.quaternion',
          times,
          [q0, qFloorStaff, qFloorStaff, q0].flatMap((q) => q.toArray())
        ),
        new THREE.NumberKeyframeTrack(
          'OdysseusOuterTunic.morphTargetInfluences',
          [0, 1.05, 2.05, 5.15, 6.15, dur],
          [{}, { StaffBend: 1 }, {}, {}, { StaffBend: 1 }, {}].flatMap(cloth)
        )
      );
    } else if (name === 'StaffMartialArts') {
      // Authored grip slide along shaft + two-hand landing
      tracks.push(
        new THREE.VectorKeyframeTrack(
          'SunStaff.position',
          [0, 4.2, 8.6, dur],
          [0.42, 0.88, -0.16, 0.14, 1.34, -0.58, -0.18, 1.05, -0.44, 0.42, 0.88, -0.16]
        ),
        new THREE.QuaternionKeyframeTrack(
          'SunStaff.quaternion',
          [0, 4.2, 8.6, dur],
          [
            q0.x,
            q0.y,
            q0.z,
            q0.w,
            qMartialGripA.x,
            qMartialGripA.y,
            qMartialGripA.z,
            qMartialGripA.w,
            qMartialTwoHand.x,
            qMartialTwoHand.y,
            qMartialTwoHand.z,
            qMartialTwoHand.w,
            q0.x,
            q0.y,
            q0.z,
            q0.w,
          ]
        ),
        new THREE.NumberKeyframeTrack(
          'OdysseusOuterTunic.morphTargetInfluences',
          [0, 4.2, 5.2, 8.6, dur],
          [
            {},
            { LowGuard: 0.9, KneeRight: 0.6 },
            { LowGuard: 0.9, KneeRight: 0.6 },
            { LowGuard: 0.3, KneeLeft: 0.4, SideKick: 0.85 },
            {},
          ].flatMap(cloth)
        )
      );
    } else {
      tracks.push(
        new THREE.VectorKeyframeTrack(
          'SunStaff.position',
          [0, dur],
          [0.42, 0.88, -0.16, 0.42, 0.88, -0.16]
        ),
        new THREE.QuaternionKeyframeTrack(
          'SunStaff.quaternion',
          [0, dur],
          [q0.x, q0.y, q0.z, q0.w, q0.x, q0.y, q0.z, q0.w]
        )
      );
    }

    const zeroFace = new Array(ODYSSEUS_EXPLORER_V4_MORPH_NAMES.length).fill(0);
    const midFace = [...zeroFace];
    midFace[1] = name === 'JumpingJacks' || name === 'StaffMartialArts' ? 0.72 : 0.25; // Smile
    tracks.push(
      new THREE.NumberKeyframeTrack(
        'OdysseusSkin.morphTargetInfluences',
        [0, dur * 0.5, dur],
        [...zeroFace, ...midFace, ...zeroFace]
      )
    );

    return new THREE.AnimationClip(name, dur, tracks);
  });

  return {
    ...v4,
    clips,
    outerTunic,
    mantleLeftThigh,
    mantleLeftArm,
    tunicFoldPivot,
    tunicGroundProp,
  };
}

test('Explorer v5 Mantle_* track filtering, OdysseusSkin-only facial expressions (no doubled procedural blinks), and live 15-20s automatic idle rotation including JumpingJacks and StaffMartialArts', () => {
  assert.equal(stripMantleTrackPrefix('Mantle_LeftThigh.quaternion'), 'LeftThigh.quaternion');
  assert.equal(stripMantleTrackPrefix('LeftThigh.quaternion'), 'LeftThigh.quaternion');
  assert.equal(isExplorerLegTrackName('Mantle_LeftThigh.quaternion'), true);
  assert.equal(isExplorerLegTrackName('Mantle_Pelvis.position'), true);
  assert.equal(isExplorerLegTrackName('Mantle_RightHemFront.quaternion'), true);
  assert.equal(isExplorerLegTrackName('Mantle_LeftUpperArm.quaternion'), false);
  assert.equal(isExplorerLegTrackName('Mantle_Spine.quaternion'), false);

  const makeRng = (seedInit: number) => {
    let s = seedInit >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 0x100000000;
    };
  };

  const origRandom = Math.random;
  Math.random = makeRng(20261218);
  try {
    const rig = buildSyntheticV5Rig();
    const player = createExplorer(rig.root, rig.clips);
    assert.equal(player.gestureRevision, 5);
    assert.deepEqual(player.availableReviewActions, ['JumpingJacks', 'StaffMartialArts']);

    // Observe 60 automatic live idle animations in open space:
    // 1) Balanced 6-item rotation: 10 each of IdleBeard, IdleStaff, IdleHat, IdleBack, JumpingJacks, StaffMartialArts
    // 2) Zero adjacent repeats and 15-20s quiet gap between every consecutive idle animation
    // 3) Procedural blinks remain 0 on revision 5; OdysseusOuterTunic morphs neutral outside the two exercises
    const dt = 0.05;
    const events: Array<{ item: string; startTime: number; endTime: number | null }> = [];
    let prevItem: string | undefined;
    let simTime = 0;

    while (
      (events.length < 60 || events[events.length - 1]?.endTime === null) &&
      simTime < 2600
    ) {
      simTime += dt;
      const s = player.update({
        dt,
        distance: 0,
        steering: false,
        busy: false,
        hatClear: true,
        wideClear: true,
        focus: { id: 'archway:physics', right: 0.35, up: 0.1 },
      })!;
      assert.ok(s);
      assert.equal(s.face.Blink, 0, 'Revision 5 must not add procedural blinks on top of baked clips');
      if (!s.reviewAction) {
        for (const inf of rig.outerTunic.morphTargetInfluences!) {
          assert.equal(inf, 0, 'Facial expressions must never write into OdysseusOuterTunic fabric morphs');
        }
      }
      const curItem = s.reviewAction ?? s.gesture;
      if (prevItem && curItem !== prevItem) {
        const lastEv = events[events.length - 1];
        if (lastEv && lastEv.endTime === null) lastEv.endTime = simTime;
      }
      if (curItem && curItem !== prevItem && events.length < 60) {
        events.push({ item: curItem, startTime: simTime, endTime: null });
      }
      prevItem = curItem;
    }

    assert.equal(events.length, 60, 'Should observe 60 automatic live idle animations on v5');
    const counts: Record<string, number> = {
      IdleBeard: 0,
      IdleStaff: 0,
      IdleHat: 0,
      IdleBack: 0,
      JumpingJacks: 0,
      StaffMartialArts: 0,
    };
    for (const ev of events) counts[ev.item] = (counts[ev.item] ?? 0) + 1;
    assert.deepEqual(counts, {
      IdleBeard: 10,
      IdleStaff: 10,
      IdleHat: 10,
      IdleBack: 10,
      JumpingJacks: 10,
      StaffMartialArts: 10,
    });

    assert.ok(
      events[0]!.startTime >= 15 - 1e-6 && events[0]!.startTime <= 20 + dt + 1e-6,
      `First v5 start ${events[0]!.startTime.toFixed(3)}s outside 15-20s`
    );
    for (let i = 1; i < events.length; i++) {
      assert.notEqual(events[i]!.item, events[i - 1]!.item, `Adjacent repeat at ${i}: ${events[i]!.item}`);
      const quietGap = events[i]!.startTime - events[i - 1]!.endTime!;
      assert.ok(
        quietGap >= 15 - 1e-6 && quietGap <= 20 + dt + 1e-6,
        `v5 quiet gap ${i} after ${events[i - 1]!.item} was ${quietGap.toFixed(3)}s (expected 15-20s)`
      );
    }

    // Clearance check on v5: when wideClear=false & hatClear=true, JumpingJacks, StaffMartialArts, and IdleBack are suppressed
    const tightStarts: string[] = [];
    let prevTight: string | undefined;
    for (let i = 0; i < Math.round(320 / dt) && tightStarts.length < 9; i++) {
      const s = player.update({
        dt,
        distance: 0,
        steering: false,
        busy: false,
        hatClear: true,
        wideClear: false,
      })!;
      const cur = s.reviewAction ?? s.gesture;
      if (cur && cur !== prevTight) tightStarts.push(cur);
      prevTight = cur;
    }
    assert.equal(tightStarts.length, 9);
    for (let i = 0; i < tightStarts.length; i++) {
      assert.ok(
        tightStarts[i] === 'IdleBeard' || tightStarts[i] === 'IdleStaff' || tightStarts[i] === 'IdleHat',
        `Wide-clearance action ${tightStarts[i]} must not fire when wideClear=false`
      );
      if (i > 0) assert.notEqual(tightStarts[i], tightStarts[i - 1]);
    }

    player.dispose();
  } finally {
    Math.random = origRandom;
  }
});

test('Explorer v5 JumpingJacks sets the visible staff down and picks it up in 7.20s, locks only while grounded, and cancels safely', () => {
  const rig = buildSyntheticV5Rig();
  const staffShaftMesh = rig.sunStaff.children[0] as THREE.Mesh;
  rig.skinMesh.castShadow = true;
  rig.outerTunic.castShadow = true;
  staffShaftMesh.castShadow = true;
  rig.sunCore.castShadow = true;
  const player = createExplorer(rig.root, rig.clips);

  const wizardBag = makeDissolveBag();
  const staffBag = makeDissolveBag();
  const patchedTargets: Array<{ name: string; target: 'body' | 'staff' }> = [];
  let lastSunStrength = -1;

  const view = bindExplorerView({
    avatar: rig.root,
    legacy: [],
    patch: (mat, mesh, target) => {
      patchedTargets.push({ name: mesh.name, target });
      applyEmissiveDissolveShader(
        mat,
        target === 'staff' ? staffBag : wizardBag,
        target === 'staff' ? 'v5-staff' : 'v5-body'
      );
    },
    setWizardCut: (gone, clock) => {
      wizardBag.uDissolve01.value = gone;
      wizardBag.uDissolveTime.value = clock;
    },
    setStaffOnlyCut: (gone, clock) => {
      staffBag.uDissolve01.value = gone;
      staffBag.uDissolveTime.value = clock;
    },
    setSunStrength: (v) => {
      lastSunStrength = v;
    },
  });

  // Both OdysseusSkin and OdysseusOuterTunic receive body dissolve; SunStaff & SunCore receive staff dissolve
  assert.equal(
    patchedTargets.some((p) => p.name === 'OdysseusSkin' && p.target === 'body'),
    true
  );
  assert.equal(
    patchedTargets.some((p) => p.name === 'OdysseusOuterTunic' && p.target === 'body'),
    true
  );
  assert.equal(
    patchedTargets.some((p) => p.target === 'staff'),
    true
  );

  // Settle idle for 0.5s
  const dt = 0.01;
  for (let i = 0; i < 50; i++) {
    player.update({ dt, distance: 0, steering: false, busy: false, hatClear: true, wideClear: true });
  }
  const heldStaffPos = rig.sunStaff.position.clone();

  // Rejects trigger when wideClear is false (not enough room for action)
  const blockedSample = player.update({
    dt,
    distance: 0,
    steering: false,
    busy: false,
    hatClear: true,
    wideClear: false,
  });
  assert.equal(blockedSample?.reviewAction, undefined);
  assert.equal(player.triggerReviewAction('JumpingJacks'), false);

  // Return to safe idle (`wideClear: true`) and trigger JumpingJacks through completion
  player.update({ dt, distance: 0, steering: false, busy: false, hatClear: true, wideClear: true });
  let completedCount = 0;
  assert.equal(
    player.triggerReviewAction('JumpingJacks', () => {
      completedCount += 1;
    }),
    true
  );

  let sawSetDown = false;
  let sawPickup = false;
  let floorTicks = 0;
  let reachedFloor = false;
  let bendCount = 0;
  let maxClipTimeSeen = 0;

  for (let i = 0; i < 760; i++) {
    const s = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      hatClear: true,
      wideClear: true,
    })!;
    view.present(0, i * dt, true, s.staffDissolve01);

    // Normal exercise never hides the staff, its light or the avatar.
    assert.equal(wizardBag.uDissolve01.value, 0);
    assert.equal(rig.skinMesh.castShadow, true);
    assert.equal(rig.outerTunic.castShadow, true);
    assert.equal(staffShaftMesh.castShadow, s.staffDissolve01 < 0.35);
    assert.equal(rig.sunCore.castShadow, s.staffDissolve01 < 0.35);
    assert.ok(Math.abs(staffBag.uDissolve01.value - s.staffDissolve01) < 1e-9);
    assert.ok(Math.abs(lastSunStrength - (1 - s.staffDissolve01)) < 1e-9);

    assert.equal(s.staffDissolve01, 0);
    const t = s.reviewActionTime;
    const y = rig.sunStaff.position.y;
    const bend = rig.outerTunic.morphTargetInfluences![
      rig.outerTunic.morphTargetDictionary!.StaffBend!
    ]!;
    if (Math.abs(t - 1.05) < 1e-5 || Math.abs(t - 6.15) < 1e-5) {
      assert.ok(bend > 0.999, 'The robe must follow both bends');
      bendCount++;
    }
    const onFloor = t >= 1.05 - 1e-6 && t <= 6.15 + 1e-6;
    assert.equal(s.staffOnFloor, onFloor);
    assert.equal(player.isStaffGroundedLocked(), onFloor);
    if (onFloor) {
      reachedFloor = true;
      floorTicks++;
      assert.ok(Math.abs(rig.sunStaff.position.x - 0.62) < 1e-3);
      assert.ok(Math.abs(y - 0.0423) < 1e-3);
      assert.ok(Math.abs(rig.sunStaff.position.z + 0.394) < 1e-3);
    } else if (y > 0.2 && y < 0.7) {
      if (reachedFloor) sawPickup = true;
      else sawSetDown = true;
    }
    maxClipTimeSeen = Math.max(maxClipTimeSeen, t);
    if (!player.isReviewActionActive()) break;
  }

  assert.ok(sawSetDown && sawPickup);
  assert.equal(bendCount, 2);
  assert.equal(floorTicks, 511);
  assert.ok(rig.sunStaff.position.distanceTo(heldStaffPos) < 1e-3);
  assert.ok(Math.abs(maxClipTimeSeen - 7.2) < 0.02, `Expected 7.20s JumpingJacks, got ${maxClipTimeSeen}`);
  assert.equal(completedCount, 1);
  assert.equal(player.isStaffGroundedLocked(), false);

  // Mid-motion interruption test: stale callback must NOT fire, floor staff dissolves out while invisible, and equipped staff restores smoothly
  let staleCallbackFired = false;
  assert.equal(
    player.triggerReviewAction('JumpingJacks', () => {
      staleCallbackFired = true;
    }),
    true
  );
  // Advance 1.2s into middle of jumps (staff lying visible on floor)
  for (let i = 0; i < 120; i++) {
    player.update({ dt, distance: 0, steering: false, busy: false, hatClear: true, wideClear: true });
  }
  assert.equal(player.isStaffGroundedLocked(), true);

  // Player provides input -> cancelReviewAction()
  player.cancelReviewAction();
  const frozenFloor = rig.sunStaff.position.clone();
  let prevFloorCancel = true;
  let cancelSwitchedInvisible = false;
  for (let i = 0; i < 50; i++) {
    const s = player.update({
      dt,
      distance: player.isStaffGroundedLocked() ? 0 : 0.015,
      steering: true,
      busy: false,
      hatClear: true,
      wideClear: true,
    })!;
    if (s.staffOnFloor) {
      assert.ok(rig.sunStaff.position.distanceTo(frozenFloor) < 1e-5);
    }
    if (s.staffOnFloor !== prevFloorCancel) {
      assert.equal(s.staffDissolve01, 1, 'Cancel recovery must switch floor->held strictly while invisible');
      cancelSwitchedInvisible = true;
      prevFloorCancel = s.staffOnFloor;
    }
  }
  assert.equal(cancelSwitchedInvisible, true);
  assert.equal(player.isStaffGroundedLocked(), false);
  assert.equal(player.isReviewActionActive(), false);
  assert.equal(staleCallbackFired, false, 'Interrupted review action must clear stale completion callback');
  assert.ok(
    rig.sunStaff.position.distanceTo(heldStaffPos) < 1e-3,
    'Equipped held staff must be restored'
  );

  // Full Odie transfiguration (`odie01 >= 0.35`) disables real-time castShadow on both body and staff, and `0` restores both
  view.present(0.8, 5.0, true, 0);
  assert.equal(rig.skinMesh.castShadow, false);
  assert.equal(rig.outerTunic.castShadow, false);
  assert.equal(staffShaftMesh.castShadow, false);
  assert.equal(rig.sunCore.castShadow, false);
  view.present(0, 5.5, true, 0);
  assert.equal(rig.skinMesh.castShadow, true);
  assert.equal(rig.outerTunic.castShadow, true);
  assert.equal(staffShaftMesh.castShadow, true);
  assert.equal(rig.sunCore.castShadow, true);

  view.dispose();
  player.dispose();
});

test('Explorer v5 StaffMartialArts (11.90s) plays full body at 1.0x speed, preserves authored SunStaff grip slide and two-hand landing without RightHandSocket parenting, and cancels immediately on player input', () => {
  const rig = buildSyntheticV5Rig();
  const player = createExplorer(rig.root, rig.clips);

  const dt = 0.05;
  for (let i = 0; i < 15; i++) {
    player.update({ dt, distance: 0, steering: false, busy: false, hatClear: true, wideClear: true });
  }

  let finishedCount = 0;
  assert.equal(
    player.triggerReviewAction('StaffMartialArts', () => {
      finishedCount += 1;
    }),
    true
  );

  let sawGripSlidePose = false;
  let sawTwoHandLandingPose = false;
  let sawOuterTunicFabricMorph = false;

  for (let i = 0; i < Math.round(12.8 / dt); i++) {
    const s = player.update({
      dt,
      distance: 0,
      steering: false,
      busy: false,
      hatClear: true,
      wideClear: true,
    })!;
    // SunStaff must remain direct child of Odysseus root (NEVER parented to RightHandSocket!)
    assert.equal(rig.sunStaff.parent, rig.root);
    assert.equal(s.staffOnFloor, false);
    assert.equal(s.staffDissolve01, 0);

    // A cached Three.js sample need not be rewritten. A per-frame reset would
    // drop the robe to neutral on the second tick of this one-second hold.
    if (s.reviewActionTime > 4.22 && s.reviewActionTime < 5.18) {
      assert.ok(Math.abs(rig.outerTunic.morphTargetInfluences![0]! - 0.9) < 1e-5);
      assert.ok(Math.abs(rig.outerTunic.morphTargetInfluences![1]! - 0.6) < 1e-5);
    }
    if (s.reviewAction === 'StaffMartialArts' && s.reviewActionTime > 3.9 && s.reviewActionTime < 4.5) {
      if (rig.sunStaff.position.y > 1.25 && rig.sunStaff.position.z < -0.45) {
        sawGripSlidePose = true;
      }
      if (rig.outerTunic.morphTargetInfluences![0] > 0.7) {
        sawOuterTunicFabricMorph = true;
      }
    }
    if (s.reviewAction === 'StaffMartialArts' && s.reviewActionTime > 8.3 && s.reviewActionTime < 8.9) {
      if (rig.sunStaff.position.x < -0.1) {
        sawTwoHandLandingPose = true;
      }
    }
    if (!player.isReviewActionActive() && i > 20) break;
  }

  assert.equal(sawGripSlidePose, true, 'Authored SunStaff grip-slide track must drive SunStaff');
  assert.equal(sawTwoHandLandingPose, true, 'Authored two-hand landing track must drive SunStaff');
  assert.equal(
    sawOuterTunicFabricMorph,
    true,
    'OdysseusOuterTunic fabric-correction morphs must animate during StaffMartialArts'
  );
  assert.equal(finishedCount, 1);

  // Mid-maneuver interruption on player input returns control immediately and clears stale callback
  let staleFired = false;
  assert.equal(
    player.triggerReviewAction('StaffMartialArts', () => {
      staleFired = true;
    }),
    true
  );
  for (let i = 0; i < 60; i++) {
    player.update({ dt, distance: 0, steering: false, busy: false, hatClear: true, wideClear: true });
  }
  assert.equal(player.isReviewActionActive(), true);

  // Player starts walking -> steering: true & distance > 0 cancels immediately and blends over ~0.15s
  const interruptTick = player.update({
    dt: 0.05,
    distance: 0.06,
    steering: true,
    busy: false,
    hatClear: true,
    wideClear: true,
  })!;
  assert.ok(interruptTick.stride > 0, 'Locomotion stride must respond immediately on StaffMartialArts interruption');
  for (let i = 0; i < 10; i++) {
    player.update({ dt: 0.05, distance: 0.06, steering: true, busy: false, hatClear: true, wideClear: true });
  }
  assert.equal(player.isReviewActionActive(), false);
  assert.equal(staleFired, false);

  player.dispose();
});

