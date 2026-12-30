import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HALL_EXPLORER_V3_FILENAME,
  HALL_EXPLORER_V4_FILENAME,
  HALL_EXPLORER_V5_FILENAME,
  HALL_IDLE_WALK_BLEND_SEC,
  HALL_LONG_STRIDE_FILENAME,
  HALL_MEASURED_PACE_MODEL_MPS,
  HALL_WALK_EXPECTED_JOINT_COUNT,
  HALL_WALK_PREVIEW_FILENAME,
  computeDistanceMatchedWalkTimeScale,
  computeHallGlbLocomotionState,
  evaluateHallWalkGlbContract,
  extractGestureRevisionFromUserDataCandidates,
  extractWalkCycleMetersFromUserDataCandidates,
  isHallGlbTestEnabledInUrl,
  resolveWalkCycleMetadata,
} from './greatHallGlbWalkTest';
import {
  applyGreatHallScrollThrust,
  applyGreatHallStickMove,
  createGreatHallNavigationState,
  stepGreatHallState,
} from './greatHallMath';

test('extractWalkCycleMetersFromUserDataCandidates prefers Odysseus node before other nodes', () => {
  const found = extractWalkCycleMetersFromUserDataCandidates([
    { nodeName: 'SceneRoot', walkCycleMeters: 0.96 },
    { nodeName: 'Odysseus', walkCycleMeters: 1.4 },
    { nodeName: 'OtherNode', walkCycleMeters: 1.1 },
  ]);
  assert.deepEqual(found, { walkCycleMeters: 1.4, nodeName: 'Odysseus' });

  const fallbackNode = extractWalkCycleMetersFromUserDataCandidates([
    { nodeName: 'Armature', walkCycleMeters: 1.32 },
  ]);
  assert.deepEqual(fallbackNode, { walkCycleMeters: 1.32, nodeName: 'Armature' });

  assert.equal(
    extractWalkCycleMetersFromUserDataCandidates([{ nodeName: 'Odysseus', walkCycleMeters: -1 }]),
    null
  );
});

test('resolveWalkCycleMetadata uses userData first, filename fallbacks second, and legacy behavior for other models', () => {
  // 1. Explicit userData wins even on an arbitrary filename
  const fromMeta = resolveWalkCycleMetadata({
    fileName: 'custom-copy.glb',
    userDataWalkCycleMeters: 1.4,
    userDataNodeName: 'Odysseus',
    walkClipDurationSec: 1.4,
  });
  assert.equal(fromMeta.walkCycleMeters, 1.4);
  assert.equal(fromMeta.stepLengthMeters, 0.7);
  assert.equal(fromMeta.source, 'userData');
  assert.equal(fromMeta.sourceNodeName, 'Odysseus');
  assert.equal(fromMeta.defaultMeasuredPace, true);

  // 2. Odysseus-Long-Stride.glb filename fallback -> 1.40 m / cycle (0.70 m / step), Measured pace ON
  const longStride = resolveWalkCycleMetadata({
    fileName: HALL_LONG_STRIDE_FILENAME,
    walkClipDurationSec: 1.4,
  });
  assert.equal(longStride.walkCycleMeters, 1.4);
  assert.equal(longStride.stepLengthMeters, 0.7);
  assert.equal(longStride.source, 'filename-fallback');
  assert.equal(longStride.defaultMeasuredPace, true);

  // 3. Odysseus-Walk-Preview.glb filename fallback -> 0.96 m / cycle (0.48 m / step), Measured pace OFF
  const preview = resolveWalkCycleMetadata({
    fileName: HALL_WALK_PREVIEW_FILENAME,
    walkClipDurationSec: 1.2,
  });
  assert.equal(preview.walkCycleMeters, 0.96);
  assert.equal(preview.stepLengthMeters, 0.48);
  assert.equal(preview.source, 'filename-fallback');
  assert.equal(preview.defaultMeasuredPace, false);

  // 4. Other unknown models without metadata keep legacy 0.80 m/s behavior
  const other = resolveWalkCycleMetadata({
    fileName: 'other-character.glb',
    walkClipDurationSec: 1.0,
  });
  assert.equal(other.source, 'legacy-fallback');
  assert.ok(Math.abs(other.walkCycleMeters - 0.8) < 1e-9);
  assert.equal(other.defaultMeasuredPace, false);
});

test('Distance-matched Walk.timeScale: 7m of continuous travel advances Odysseus-Long-Stride by exact 5 cycles (10 steps) and ~86 spm at 1 m/s', () => {
  // Zero dt skips cleanly
  assert.equal(
    computeDistanceMatchedWalkTimeScale({
      horizontalWorldDistance: 0.1,
      dtSec: 0,
      effectiveUniformScale: 1.0,
      walkClipDurationSec: 1.4,
      walkCycleMeters: 1.4,
    }),
    null
  );

  // Steady 1.0 m/s at unit scale for Odysseus-Long-Stride (1.40 m cycle, 1.40 s clip)
  const dt = 1 / 60;
  const distPerTick = 1.0 * dt;
  const step = computeDistanceMatchedWalkTimeScale({
    horizontalWorldDistance: distPerTick,
    dtSec: dt,
    effectiveUniformScale: 1.0,
    walkClipDurationSec: 1.4,
    walkCycleMeters: 1.4,
  })!;
  assert.ok(Math.abs(step.walkTimeScale - 1.0) < 1e-9);
  // 2 steps / 1.40 s * 60 = 85.714... ≈ 86 steps/min
  assert.equal(Math.round(step.stepsPerMinute), 86);

  // Integrate 7.0 meters of continuous travel (varying frame dt to verify dt cancels exactly!)
  const frameDts = [1 / 60, 1 / 30, 1 / 120, 0.025, 0.011];
  let traveled = 0;
  let totalCycles = 0;
  let totalSteps = 0;
  let i = 0;
  while (traveled < 7.0 - 1e-9) {
    const fdt = frameDts[i % frameDts.length];
    const d = Math.min(7.0 - traveled, 1.0 * fdt);
    const res = computeDistanceMatchedWalkTimeScale({
      horizontalWorldDistance: d,
      dtSec: fdt,
      effectiveUniformScale: 1.0,
      walkClipDurationSec: 1.4,
      walkCycleMeters: 1.4,
    })!;
    traveled += d;
    totalCycles += res.cyclesAdvanced;
    totalSteps += res.stepsAdvanced;
    i++;
  }
  assert.ok(Math.abs(totalCycles - 5.0) < 1e-9, `Expected 5.0 cycles, got ${totalCycles}`);
  assert.ok(Math.abs(totalSteps - 10.0) < 1e-9, `Expected 10.0 steps, got ${totalSteps}`);

  // Effective uniform scale converts world distance to model meters exactly once
  const scaled = computeDistanceMatchedWalkTimeScale({
    horizontalWorldDistance: 1.04 * dt, // 1.04 world m/s at scale 1.04 => 1.00 model m/s
    dtSec: dt,
    effectiveUniformScale: 1.04,
    walkClipDurationSec: 1.4,
    walkCycleMeters: 1.4,
  })!;
  assert.ok(Math.abs(scaled.speedInModelMps - 1.0) < 1e-9);
  assert.ok(Math.abs(scaled.walkTimeScale - 1.0) < 1e-9);

  // Odysseus-Walk-Preview (0.96 m, 1.20 s) at 0.80 m/s => timeScale = 1.0
  const previewTick = computeDistanceMatchedWalkTimeScale({
    horizontalWorldDistance: 0.8 * dt,
    dtSec: dt,
    effectiveUniformScale: 1.0,
    walkClipDurationSec: 1.2,
    walkCycleMeters: 0.96,
  })!;
  assert.ok(Math.abs(previewTick.walkTimeScale - 1.0) < 1e-9);
});

test('Idle and Walk blend smoothly over ~0.2 s at starts and stops, reach full Walk weight at steady 1.0 m/s, and exclude teleports', () => {
  const dt = 0.02; // 10 steps = 0.20 s
  let progress = 0;
  let last = computeHallGlbLocomotionState({
    horizontalWorldDistance: 0,
    dtSec: 0,
    prevWalkBlendProgress01: 0,
    effectiveUniformScale: 1.0,
    walkClipDurationSec: 1.4,
    walkCycleMeters: 1.4,
    intentionalSprintActive: false,
    intentionalSprintBlend01: 0,
    autoGlideActive: false,
    portalCrossingActive: false,
    unsupportedGestureActive: false,
    userForcedOriginal: false,
    loadFailed: false,
  });
  assert.equal(last.skipTick, true);

  // Ramp up over 0.20 s at steady 1.0 m/s
  const stepsForBlend = Math.round(HALL_IDLE_WALK_BLEND_SEC / dt);
  for (let i = 0; i < stepsForBlend; i++) {
    last = computeHallGlbLocomotionState({
      horizontalWorldDistance: 1.0 * dt,
      dtSec: dt,
      prevWalkBlendProgress01: progress,
      effectiveUniformScale: 1.0,
      walkClipDurationSec: 1.4,
      walkCycleMeters: 1.4,
      intentionalSprintActive: false,
      intentionalSprintBlend01: 0,
      autoGlideActive: false,
      portalCrossingActive: false,
      unsupportedGestureActive: false,
      userForcedOriginal: false,
      loadFailed: false,
    });
    assert.equal(last.skipTick, false);
    assert.ok(Math.abs(last.idleWeight01 + last.walkWeight01 - 1) < 1e-9);
    progress = last.walkBlendProgress01;
  }
  assert.equal(last.walkWeight01, 1);
  assert.equal(last.idleWeight01, 0);
  assert.ok(Math.abs(last.walkTimeScale - 1.0) < 1e-9);

  // Teleport / loading-reset exclusion does not spike walkTimeScale
  const teleportTick = computeHallGlbLocomotionState({
    horizontalWorldDistance: 8.5,
    dtSec: dt,
    prevWalkBlendProgress01: progress,
    effectiveUniformScale: 1.0,
    walkClipDurationSec: 1.4,
    walkCycleMeters: 1.4,
    intentionalSprintActive: false,
    intentionalSprintBlend01: 0,
    autoGlideActive: false,
    portalCrossingActive: false,
    unsupportedGestureActive: false,
    userForcedOriginal: false,
    loadFailed: false,
  });
  assert.equal(teleportTick.walkTimeScale, 0);
  assert.equal(teleportTick.distanceInModelMeters, 0);

  // Stop smoothly over 0.20 s -> settles back to pure Idle
  for (let i = 0; i < stepsForBlend; i++) {
    last = computeHallGlbLocomotionState({
      horizontalWorldDistance: 0,
      dtSec: dt,
      prevWalkBlendProgress01: progress,
      effectiveUniformScale: 1.0,
      walkClipDurationSec: 1.4,
      walkCycleMeters: 1.4,
      intentionalSprintActive: false,
      intentionalSprintBlend01: 0,
      autoGlideActive: false,
      portalCrossingActive: false,
      unsupportedGestureActive: false,
      userForcedOriginal: false,
      loadFailed: false,
    });
    progress = last.walkBlendProgress01;
  }
  assert.equal(last.walkWeight01, 0);
  assert.equal(last.idleWeight01, 1);
  assert.equal(last.walkTimeScale, 0);
});

test('Measured pace caps normal walking at 1.0 m/s, eases to wheel destination without overshoot, respects slower stick input, and ignores scroll bursts for sprint fallback', () => {
  // 1. Rapid scroll-wheel burst with disableScrollSprintBoost NEVER triggers sprintBoostTimerSec or overshoot
  const wheelState = createGreatHallNavigationState(null);
  applyGreatHallScrollThrust(wheelState, 1.0, null, {
    sprintHeld: false,
    disableScrollSprintBoost: true,
  });
  stepGreatHallState(wheelState, 0.05, { measuredPaceMaxSpeedMps: HALL_MEASURED_PACE_MODEL_MPS });
  applyGreatHallScrollThrust(wheelState, 1.0, null, {
    sprintHeld: false,
    disableScrollSprintBoost: true,
  });
  assert.equal(wheelState.sprintBoostTimerSec, 0);
  assert.equal(wheelState.sprintBlend01, 0);

  const destinationZ = wheelState.targetWizardZ;
  let maxInstSpeed = 0;
  let minZ = wheelState.wizardZ;
  for (let i = 0; i < 400; i++) {
    const prevZ = wheelState.wizardZ;
    stepGreatHallState(wheelState, 1 / 60, {
      measuredPaceMaxSpeedMps: HALL_MEASURED_PACE_MODEL_MPS,
    });
    const instSpeed = Math.abs(wheelState.wizardZ - prevZ) * 60;
    if (instSpeed > maxInstSpeed) maxInstSpeed = instSpeed;
    if (wheelState.wizardZ < minZ) minZ = wheelState.wizardZ;
  }
  assert.ok(maxInstSpeed <= HALL_MEASURED_PACE_MODEL_MPS + 1e-4, `Speed exceeded 1.0 m/s: ${maxInstSpeed}`);
  assert.ok(maxInstSpeed >= 0.92, `Expected steady pace near 1.0 m/s, got ${maxInstSpeed}`);
  // Must reach destination cleanly without overshooting past destinationZ
  assert.ok(minZ >= destinationZ - 1e-4, `Overshot wheel destination: minZ=${minZ}, destZ=${destinationZ}`);
  assert.ok(Math.abs(wheelState.wizardZ - destinationZ) < 0.01);
  assert.equal(wheelState.sprintBlend01, 0);

  // 2. Slower partial stick input (40%) is respected (~0.40 m/s instead of forcing 1.0 m/s)
  const slowStickState = createGreatHallNavigationState(null);
  let steadySlowSpeed = 0;
  for (let i = 0; i < 90; i++) {
    applyGreatHallStickMove(slowStickState, 0, 0.4, 1 / 60, null, false, HALL_MEASURED_PACE_MODEL_MPS);
    const prevZ = slowStickState.wizardZ;
    stepGreatHallState(slowStickState, 1 / 60, {
      measuredPaceMaxSpeedMps: HALL_MEASURED_PACE_MODEL_MPS,
    });
    steadySlowSpeed = Math.abs(slowStickState.wizardZ - prevZ) * 60;
  }
  assert.ok(steadySlowSpeed > 0.34 && steadySlowSpeed < 0.43, `Expected ~0.40 m/s, got ${steadySlowSpeed}`);

  // 3. Intentional Shift sprint still overrides Measured pace and raises sprintBlend01 for fallback
  const sprintState = createGreatHallNavigationState(null);
  for (let i = 0; i < 30; i++) {
    applyGreatHallStickMove(sprintState, 0, 1.0, 1 / 60, null, true, HALL_MEASURED_PACE_MODEL_MPS);
    stepGreatHallState(sprintState, 1 / 60, {
      measuredPaceMaxSpeedMps: HALL_MEASURED_PACE_MODEL_MPS,
    });
  }
  assert.ok(sprintState.sprintBlend01 > 0.5, 'Intentional Shift sprint must still engage sprintBlend01');
});

test('evaluateHallWalkGlbContract validates Odysseus-Long-Stride (37 joints, 1 skinned mesh, RightHandSocket, 1.40m / 1.40s)', () => {
  const validBounds = {
    min: { x: -0.45, y: 0, z: -0.35 },
    max: { x: 0.45, y: 1.903, z: 0.35 },
    size: { x: 0.9, y: 1.903, z: 0.7 },
    center: { x: 0, y: 0.9515, z: 0 },
    isEmpty: false,
  };

  const ok = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: HALL_WALK_EXPECTED_JOINT_COUNT, meshNames: ['OdysseusMesh'], jointNames: [] }],
    [{ name: 'OdysseusMesh', jointCount: 37, vertexCount: 12000, triangleCount: 18000 }],
    [
      { index: 0, name: 'Idle', durationSec: 4.8, trackCount: 111 },
      { index: 1, name: 'Walk', durationSec: 1.4, trackCount: 111 },
    ],
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_LONG_STRIDE_FILENAME,
      userDataWalkCycleMeters: 1.4,
      userDataNodeName: 'Odysseus',
    }
  );
  assert.equal(ok.compatible, true);
  assert.equal(ok.walkCycle.walkCycleMeters, 1.4);
  assert.equal(ok.walkCycle.source, 'userData');
  assert.equal(ok.walkDurationMatchesExpected, true);
  assert.equal(ok.notes.length, 0);
});

test('isHallGlbTestEnabledInUrl stays strictly dev-only and opt-in', () => {
  assert.equal(isHallGlbTestEnabledInUrl('', '#/', true), false);
  assert.equal(isHallGlbTestEnabledInUrl('?hallGlbTest=1', '#/', false), false);
  assert.equal(isHallGlbTestEnabledInUrl('', '#/dev/hall-glb-test', true), true);
  assert.equal(isHallGlbTestEnabledInUrl('?hallGlbTest=1', '#/', true), true);
});

test('extractGestureRevisionFromUserDataCandidates recognizes Odysseus.userData.gestureRevision === 3', () => {
  assert.deepEqual(
    extractGestureRevisionFromUserDataCandidates([
      { nodeName: 'Scene', gestureRevision: 1 },
      { nodeName: 'Odysseus', gestureRevision: 3 },
    ]),
    { gestureRevision: 3, nodeName: 'Odysseus' }
  );
  assert.equal(
    extractGestureRevisionFromUserDataCandidates([{ nodeName: 'OtherNode', gestureRevision: 3 }]),
    null
  );
});

test('evaluateHallWalkGlbContract validates Odysseus-Explorer-v3 (61 joints, 7 morphs, 7 clips, SunStaff, SunCore, Explorer pace default) and rejects incomplete v3 rigs', () => {
  const validBounds = {
    min: { x: -0.45, y: 0, z: -0.35 },
    max: { x: 0.45, y: 1.903, z: 0.35 },
    size: { x: 0.9, y: 1.903, z: 0.7 },
    center: { x: 0, y: 0.9515, z: 0 },
    isEmpty: false,
  };
  const v3Clips = [
    { index: 0, name: 'Idle', durationSec: 4.8, trackCount: 120 },
    { index: 1, name: 'Walk', durationSec: 1.4, trackCount: 120 },
    { index: 2, name: 'Explore', durationSec: 1.04, trackCount: 120 },
    { index: 3, name: 'IdleBeard', durationSec: 6.4, trackCount: 121 },
    { index: 4, name: 'IdleStaff', durationSec: 4.2, trackCount: 121 },
    { index: 5, name: 'IdleHat', durationSec: 10.0, trackCount: 121 },
    { index: 6, name: 'IdleBack', durationSec: 6.8, trackCount: 121 },
  ];
  const v3Inspection = {
    gestureRevision: 3,
    gestureRevisionNodeName: 'Odysseus',
    odysseusNodePresent: true,
    headNodePresent: true,
    sunStaffPresent: true,
    sunStaffParentName: 'Odysseus',
    sunCorePresent: true,
    sunCoreEmissive: true,
    morphTargetNames: ['Curious', 'Smile', 'Blink', 'LookRight', 'LookLeft', 'Scrunch', 'LookUp'],
    missingMorphTargetNames: [],
    gestureClipsMissingFacialTracks: [],
  };

  const ok = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: 61, meshNames: ['OdysseusBody'], jointNames: [] }],
    [{ name: 'OdysseusBody', jointCount: 61, vertexCount: 16000, triangleCount: 24000 }],
    v3Clips,
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V3_FILENAME,
      userDataWalkCycleMeters: 1.4,
      userDataNodeName: 'Odysseus',
      explorerV3: v3Inspection,
    }
  );
  assert.equal(ok.compatible, true);
  assert.equal(ok.isExplorerV3, true);
  assert.equal(ok.gestureRevision, 3);
  assert.equal(ok.expectedJointCount, 61);
  assert.equal(ok.jointsMatchExpected, true);
  assert.equal(ok.morphCount, 7);
  assert.equal(ok.sunStaffPresent, true);
  assert.equal(ok.sunCorePresent, true);
  assert.equal(ok.walkCycle.defaultMeasuredPace, false);
  assert.equal(ok.notes.length, 0);

  // Missing a required v3 clip (e.g. IdleHat) must fail cleanly with a concise reason
  const missingClip = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: 61, meshNames: ['OdysseusBody'], jointNames: [] }],
    [{ name: 'OdysseusBody', jointCount: 61, vertexCount: 16000, triangleCount: 24000 }],
    v3Clips.filter((c) => c.name !== 'IdleHat'),
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V3_FILENAME,
      explorerV3: v3Inspection,
    }
  );
  assert.equal(missingClip.compatible, false);
  assert.match(missingClip.blockingError ?? '', /IdleHat/);

  // Missing facial morphs must fail cleanly
  const missingMorph = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: 61, meshNames: ['OdysseusBody'], jointNames: [] }],
    [{ name: 'OdysseusBody', jointCount: 61, vertexCount: 16000, triangleCount: 24000 }],
    v3Clips,
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V3_FILENAME,
      explorerV3: {
        ...v3Inspection,
        morphTargetNames: ['Curious', 'Smile', 'Blink', 'LookRight', 'LookLeft'],
        missingMorphTargetNames: ['Scrunch', 'LookUp'],
      },
    }
  );
  assert.equal(missingMorph.compatible, false);
  assert.match(missingMorph.blockingError ?? '', /Scrunch/);
});

test('evaluateHallWalkGlbContract validates Odysseus-Explorer-v4 (gestureRevision 4, 61 joints, OdysseusSkin, 7 morphs, 9 clips with facial tracks) and rejects missing v4 pieces', () => {
  const validBounds = {
    min: { x: -0.45, y: 0, z: -0.35 },
    max: { x: 0.45, y: 1.903, z: 0.35 },
    size: { x: 0.9, y: 1.903, z: 0.7 },
    center: { x: 0, y: 0.9515, z: 0 },
    isEmpty: false,
  };
  const v4Clips = [
    { index: 0, name: 'Idle', durationSec: 4.35, trackCount: 120 },
    { index: 1, name: 'Walk', durationSec: 1.4, trackCount: 120 },
    { index: 2, name: 'Explore', durationSec: 0.9, trackCount: 120 },
    { index: 3, name: 'IdleBeard', durationSec: 5.45, trackCount: 121 },
    { index: 4, name: 'IdleStaff', durationSec: 3.4, trackCount: 121 },
    { index: 5, name: 'IdleHat', durationSec: 9.0, trackCount: 121 },
    { index: 6, name: 'IdleBack', durationSec: 5.85, trackCount: 121 },
    { index: 7, name: 'StaffConjure', durationSec: 2.0, trackCount: 121 },
    { index: 8, name: 'TransfigureSpread', durationSec: 2.0, trackCount: 121 },
  ];
  const v4Inspection = {
    gestureRevision: 4,
    gestureRevisionNodeName: 'Odysseus',
    odysseusNodePresent: true,
    odysseusSkinPresent: true,
    headNodePresent: true,
    sunStaffPresent: true,
    sunStaffParentName: 'Odysseus',
    sunCorePresent: true,
    sunCoreEmissive: true,
    morphTargetNames: ['Curious', 'Smile', 'Blink', 'LookRight', 'LookLeft', 'Scrunch', 'LookUp'],
    missingMorphTargetNames: [],
    gestureClipsMissingFacialTracks: [],
    interactionClipsMissingFacialTracks: [],
  };

  const ok = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: 61, meshNames: ['OdysseusSkin'], jointNames: [] }],
    [{ name: 'OdysseusSkin', jointCount: 61, vertexCount: 16000, triangleCount: 24000 }],
    v4Clips,
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V4_FILENAME,
      userDataWalkCycleMeters: 1.4,
      userDataNodeName: 'Odysseus',
      explorerV3: v4Inspection,
    }
  );
  assert.equal(ok.compatible, true);
  assert.equal(ok.isExplorerV4, true);
  assert.equal(ok.isExplorerV3, false);
  assert.equal(ok.gestureRevision, 4);
  assert.equal(ok.expectedJointCount, 61);
  assert.equal(ok.morphCount, 7);
  assert.equal(ok.odysseusSkinPresent, true);
  assert.equal(ok.walkCycle.defaultMeasuredPace, false);
  assert.equal(ok.notes.length, 0);

  // Missing TransfigureSpread clip must fail cleanly
  const missingInteraction = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: 61, meshNames: ['OdysseusSkin'], jointNames: [] }],
    [{ name: 'OdysseusSkin', jointCount: 61, vertexCount: 16000, triangleCount: 24000 }],
    v4Clips.filter((c) => c.name !== 'TransfigureSpread'),
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V4_FILENAME,
      explorerV3: v4Inspection,
    }
  );
  assert.equal(missingInteraction.compatible, false);
  assert.match(missingInteraction.blockingError ?? '', /TransfigureSpread/);

  // Missing OdysseusSkin mesh must fail cleanly
  const missingSkin = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: 61, meshNames: ['BodyMesh'], jointNames: [] }],
    [{ name: 'BodyMesh', jointCount: 61, vertexCount: 16000, triangleCount: 24000 }],
    v4Clips,
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V4_FILENAME,
      explorerV3: { ...v4Inspection, odysseusSkinPresent: false },
    }
  );
  assert.equal(missingSkin.compatible, false);
  assert.match(missingSkin.blockingError ?? '', /OdysseusSkin/);

  // Missing facial track on StaffConjure must fail cleanly
  const missingFacial = evaluateHallWalkGlbContract(
    validBounds,
    [{ skinIndex: 0, jointCount: 61, meshNames: ['OdysseusSkin'], jointNames: [] }],
    [{ name: 'OdysseusSkin', jointCount: 61, vertexCount: 16000, triangleCount: 24000 }],
    v4Clips,
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V4_FILENAME,
      explorerV3: {
        ...v4Inspection,
        interactionClipsMissingFacialTracks: ['StaffConjure'],
      },
    }
  );
  assert.equal(missingFacial.compatible, false);
  assert.match(missingFacial.blockingError ?? '', /StaffConjure/);
});

test('evaluateHallWalkGlbContract validates Odysseus-Explorer-v5-rev4 (gestureRevision 5, 61 body joints + Mantle_* outer tunic, 7 facial morphs, exact 16 clips, stationary review + courtyard actions) and rejects incomplete v5 rigs', () => {
  const validBounds = {
    min: { x: -0.45, y: 0, z: -0.35 },
    max: { x: 0.45, y: 1.903, z: 0.35 },
    size: { x: 0.9, y: 1.903, z: 0.7 },
    center: { x: 0, y: 0.9515, z: 0 },
    isEmpty: false,
  };
  const v5Clips = [
    { index: 0, name: 'Idle', durationSec: 4.35, trackCount: 220 },
    { index: 1, name: 'Walk', durationSec: 1.4, trackCount: 220 },
    { index: 2, name: 'Explore', durationSec: 0.9, trackCount: 220 },
    { index: 3, name: 'IdleBeard', durationSec: 5.45, trackCount: 221 },
    { index: 4, name: 'IdleHat', durationSec: 9.0, trackCount: 221 },
    { index: 5, name: 'IdleStaff', durationSec: 3.4, trackCount: 221 },
    { index: 6, name: 'IdleBack', durationSec: 5.85, trackCount: 221 },
    { index: 7, name: 'StaffConjure', durationSec: 2.0, trackCount: 221 },
    { index: 8, name: 'TransfigureSpread', durationSec: 2.0, trackCount: 221 },
    { index: 9, name: 'JumpingJacks', durationSec: 7.2, trackCount: 225 },
    { index: 10, name: 'StaffMartialArts', durationSec: 11.9, trackCount: 225 },
    { index: 11, name: 'OpenDoorPush', durationSec: 3.4, trackCount: 159 },
    { index: 12, name: 'OpenDoorPull', durationSec: 3.6, trackCount: 159 },
    { index: 13, name: 'SitDown', durationSec: 1.6, trackCount: 170 },
    { index: 14, name: 'SitIdle', durationSec: 6.0, trackCount: 170 },
    { index: 15, name: 'StandUp', durationSec: 1.3, trackCount: 170 },
  ];
  const v5Inspection = {
    gestureRevision: 5,
    gestureRevisionNodeName: 'Odysseus',
    odysseusNodePresent: true,
    odysseusSkinPresent: true,
    odysseusOuterTunicPresent: true,
    bodySkinJointCount: 61,
    headNodePresent: true,
    sunStaffPresent: true,
    sunStaffParentName: 'Odysseus',
    sunCorePresent: true,
    sunCoreEmissive: true,
    morphTargetNames: ['Curious', 'Smile', 'Blink', 'LookRight', 'LookLeft', 'Scrunch', 'LookUp'],
    missingMorphTargetNames: [],
    gestureClipsMissingFacialTracks: [],
    interactionClipsMissingFacialTracks: [],
  };

  const v5Skins = [
    { skinIndex: 0, jointCount: 61, meshNames: ['OdysseusSkin'], jointNames: [] },
    { skinIndex: 1, jointCount: 49, meshNames: ['OdysseusOuterTunic'], jointNames: [] },
  ];
  const v5Meshes = [
    { name: 'OdysseusSkin', jointCount: 61, vertexCount: 16000, triangleCount: 24000 },
    { name: 'OdysseusOuterTunic', jointCount: 49, vertexCount: 7000, triangleCount: 12000 },
  ];

  const ok = evaluateHallWalkGlbContract(
    validBounds,
    v5Skins,
    v5Meshes,
    v5Clips,
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V5_FILENAME,
      userDataWalkCycleMeters: 1.4,
      userDataNodeName: 'Odysseus',
      explorerV3: v5Inspection,
    }
  );
  assert.equal(ok.compatible, true);
  assert.equal(ok.isExplorerV5, true);
  assert.equal(ok.isExplorerV4, true);
  assert.equal(ok.isExplorerV3, false);
  assert.equal(ok.gestureRevision, 5);
  assert.equal(ok.expectedJointCount, 61);
  assert.equal(ok.jointsMatchExpected, true);
  assert.equal(ok.odysseusSkinPresent, true);
  assert.equal(ok.odysseusOuterTunicPresent, true);
  assert.deepEqual(ok.availableReviewActions, ['JumpingJacks', 'StaffMartialArts']);
  assert.equal(ok.walkCycle.defaultMeasuredPace, false);
  assert.equal(ok.notes.length, 0);

  // Missing StaffMartialArts clip fails v5 contract cleanly
  const missingMartial = evaluateHallWalkGlbContract(
    validBounds,
    v5Skins,
    v5Meshes,
    v5Clips.filter((c) => c.name !== 'StaffMartialArts'),
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V5_FILENAME,
      explorerV3: v5Inspection,
    }
  );
  assert.equal(missingMartial.compatible, false);
  assert.match(missingMartial.blockingError ?? '', /StaffMartialArts/);

  // Missing OdysseusOuterTunic fails v5 contract cleanly
  const missingTunic = evaluateHallWalkGlbContract(
    validBounds,
    [v5Skins[0]],
    [v5Meshes[0]],
    v5Clips,
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 0.9, z: -0.1 },
    },
    {
      fileName: HALL_EXPLORER_V5_FILENAME,
      explorerV3: { ...v5Inspection, odysseusOuterTunicPresent: false },
    }
  );
  assert.equal(missingTunic.compatible, false);
  assert.match(missingTunic.blockingError ?? '', /OdysseusOuterTunic/);
});
