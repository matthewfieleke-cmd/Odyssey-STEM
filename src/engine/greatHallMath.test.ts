import test from 'node:test';
import assert from 'node:assert/strict';
import type * as THREE from 'three';
import {
  CAMERA_MAX_PITCH_RAD,
  CAMERA_MIN_PITCH_RAD,
  GREAT_HALL_ARCHWAYS,
  GREAT_HALL_CENTRAL_MONUMENTS,
  GREAT_HALL_STAIRWELL_FLOATING_CANDLES,
  GREAT_HALL_STAIRWELL_PORTRAITS,
  HALL_BAY_OPENING_HALF_WIDTH_Z,
  HALL_GALLERY_FLOOR_Y,
  HALL_GALLERY_MAX_X,
  HALL_GALLERY_MIN_X,
  HALL_MAX_Z,
  HALL_MEZZANINE_MAX_Z,
  HALL_MEZZANINE_MIN_Z,
  HALL_MEZZANINE_PIER_COLLISION_RADIUS_M,
  HALL_MEZZANINE_PIER_X_ABS,
  HALL_MEZZANINE_PIER_Z,
  HALL_MIN_Z,
  HALL_MONUMENT_CENTER_X,
  HALL_MONUMENT_CENTER_Z,
  HALL_MONUMENT_FLOOR_OUTER_RADIUS_M,
  HALL_MONUMENT_PLINTH_COLLISION_RADIUS_M,
  HALL_MONUMENT_RING_RADIUS_M,
  HALL_NAVE_HALF_WIDTH_X,
  HALL_PIER_COLLISION_RADIUS_M,
  HALL_PIER_X_ABS,
  HALL_PIER_Z_POSITIONS,
  HALL_STAIR_ENTRY_HALF_Z,
  HALL_STAIR_FLIGHT1_MAX_X,
  HALL_STAIR_FLIGHT1_MIN_X,
  HALL_STAIR_FLIGHT2_MAX_X,
  HALL_STAIR_FLIGHT2_MIN_X,
  HALL_STAIR_MID_Y,
  PORTAL_GLIDE_DURATION_SEC,
  PORTAL_VISTA_APEX_Y_M,
  PORTAL_VISTA_ASPECT,
  PORTAL_VISTA_CANVAS_H,
  PORTAL_VISTA_CANVAS_W,
  PORTAL_VISTA_HALF_W_M,
  TOTK_JOG_MPS,
  TOTK_SPRINT_MPS,
  applyGreatHallLookDelta,
  applyGreatHallScrollThrust,
  applyGreatHallStickMove,
  clampToGreatHallFloor,
  clampToGreatHallWalkable,
  computeDesktopCursorPitchTarget,
  computeDesktopCursorTurnRate,
  computePortalVistaCoverCrop,
  computeTotkSphericalCamera,
  createGreatHallNavigationState,
  engageArchwayAutoGlide,
  resolveAimedArchway,
  sampleStairwellSurfaceProfile,
  sampleTernToWizardFrame,
  sampleWizardToTernFrame,
  setGreatHallCursorSteer,
  steerGoalAroundCentralMonuments,
  stepGreatHallState,
} from './greatHallMath';
import {
  createCurvedBraidedWickGeometry,
  createSculptedBeeswaxCandleBodyGeometry,
} from './greatHallFloatingCandles';
import {
  CATHEDRAL_ARCH_APEX_Y,
  CATHEDRAL_ARCH_HALF_W,
  CATHEDRAL_ARCH_SPRING_Y,
  CATHEDRAL_GALLERY_FLOOR_Y,
  CLERESTORY_LANCET_SPECS,
  OUTER_GALLERY_WINDOW_SPECS,
  STONE_TILES_PER_METER,
  TRIFORIUM_GALLERY_OPENINGS,
  UPPER_GALLERY_OPENING_SPEC,
  VESTIBULE_CLERESTORY_LANCET_SPECS,
  computeCathedralLunetteWallHeight,
  createClusteredGothicPierGeometries,
  createExtrudedGothicBlindArchGeometries,
  createGothicWallSconceGeometries,
  createGreatHallOakEntranceDoorGeometries,
  createOrnateGothicBayTraceryGeometries,
  createOrnateGothicPierCapitalGeometry,
  createPointedArchPortalVistaGeometry,
  createRearCornerRespondPierGeometries,
  createRoundedGothicArchCurve3,
  createSculptedGothicFleuronFinialGeometry,
  createSculptedGothicGableFinialGeometry,
  createSculptedTeardropFlameGeometry,
  createVestibuleStairwayAndMezzanineGeometries,
} from './greatHallCathedralGeometry';

test('Great Hall defines all 8 subjects in the exact 0:55 4-bay pairing with cyan holographic icon IDs', () => {
  assert.equal(GREAT_HALL_ARCHWAYS.length, 8);
  const ids = GREAT_HALL_ARCHWAYS.map((a) => `${a.bayIndex}:${a.side}:${a.subjectId}:${a.iconId}`);
  assert.deepEqual(ids, [
    '0:left:bighistory:hourglass',
    '0:right:biology:dna',
    '1:left:chemistry:flask',
    '1:right:physics:atom',
    '2:left:ee:lightning',
    '2:right:ce:chip',
    '3:left:cs:network',
    '3:right:math:pi',
  ]);

  for (let bay = 0; bay < 4; bay++) {
    const inBay = GREAT_HALL_ARCHWAYS.filter((a) => a.bayIndex === bay);
    assert.equal(inBay.length, 2);
    assert.equal(inBay[0].worldZ, inBay[1].worldZ);
  }
});

test('Forward scroll thrust propels Odysseus at brisk Tears of the Kingdom jog (4.4 m/s) and rapid-scroll/Shift sprint (7.2 m/s) with alternating stone footsteps', () => {
  const state = createGreatHallNavigationState();
  const initialZ = state.wizardZ;

  // 1. Brisk jog across the nave with spaced scroll impulses (> 0.25s apart)
  const footsteps: Array<'left' | 'right'> = [];
  let peakJogSpeed = 0;
  for (let i = 0; i < 90; i++) {
    if (i % 8 === 0) {
      applyGreatHallScrollThrust(state, 1.8, null);
    }
    const res = stepGreatHallState(state, 0.05);
    if (res.footstepSide) footsteps.push(res.footstepSide);
    if (state.walkSpeedMps > peakJogSpeed) peakJogSpeed = state.walkSpeedMps;
    assert.ok(res.camera.camZ > state.wizardZ, 'Third-person camera stays behind Odysseus when facing -Z');
    assert.ok(
      state.walkSpeedMps <= TOTK_JOG_MPS + 0.08,
      `Jog speed should stay within TOTK_JOG_MPS (${TOTK_JOG_MPS}), got ${state.walkSpeedMps}`
    );
  }

  assert.ok(peakJogSpeed > 3.2, `Expected brisk Tears of the Kingdom jog > 3.2 m/s, got ${peakJogSpeed}`);
  assert.ok(state.wizardZ < initialZ - 14.0, 'Odysseus covered substantial ground briskly down the Great Hall');
  assert.ok(footsteps.length >= 10, `Expected >= 10 alternating footsteps, got ${footsteps.length}`);
  for (let i = 1; i < footsteps.length; i++) {
    assert.notEqual(footsteps[i], footsteps[i - 1], 'Footsteps strictly alternate left/right');
  }
  assert.ok(state.wizardZ >= HALL_MIN_Z && state.wizardZ <= HALL_MAX_Z);

  // 2. Rapid consecutive forward scroll rolls (<= 0.25s) or Shift engage Sprint Boost (> 4.8 m/s up to 7.2 m/s)
  let peakSprintSpeed = 0;
  for (let i = 0; i < 24; i++) {
    if (i % 2 === 0) {
      applyGreatHallScrollThrust(state, 2.2, null, { sprintHeld: true });
    }
    stepGreatHallState(state, 0.04);
    if (state.walkSpeedMps > peakSprintSpeed) peakSprintSpeed = state.walkSpeedMps;
    assert.ok(state.walkSpeedMps <= TOTK_SPRINT_MPS + 0.1);
  }
  assert.ok(
    peakSprintSpeed > TOTK_JOG_MPS + 0.8,
    `Expected sprint surge well above jog speed (${TOTK_JOG_MPS}), got ${peakSprintSpeed}`
  );

  // 3. Rolling wheel backward (thrust < 0) moves Odysseus toward entrance (+Z)
  const zBeforeBack = state.wizardZ;
  applyGreatHallScrollThrust(state, -2.2, null, { sprintHeld: false });
  for (let i = 0; i < 30; i++) {
    stepGreatHallState(state, 0.04);
  }
  assert.ok(state.wizardZ > zBeforeBack + 1.5, 'Negative thrust moves Odysseus backward');
});

test('Unbounded 360-degree camera orbit stays decoupled from idle Odysseus facing and aligns smoothly when walking in 2D', () => {
  assert.equal(computeDesktopCursorTurnRate(0), 0);
  assert.equal(computeDesktopCursorTurnRate(0.08), 0);
  assert.equal(computeDesktopCursorTurnRate(-0.09), 0);
  assert.ok(computeDesktopCursorTurnRate(-0.65) > 0, 'Cursor left turns gaze left (+yaw)');
  assert.ok(computeDesktopCursorTurnRate(0.65) < 0, 'Cursor right turns gaze right (-yaw)');

  const state = createGreatHallNavigationState();
  // Orbit camera a full 180 degrees (PI rad) around idle Odysseus
  applyGreatHallLookDelta(state, Math.PI, 0);
  for (let i = 0; i < 40; i++) {
    stepGreatHallState(state, 0.04);
  }
  assert.ok(state.gazeYaw > 3.05, `Camera orbited ~180° around idle Odysseus, got ${state.gazeYaw}`);
  assert.equal(
    state.wizardBodyYaw,
    0,
    'Idle Odysseus body facing remains decoupled so the viewer can inspect his front face & sun-staff!'
  );

  // Orbit continuously past 360 degrees (> 2*PI) via desktop cursor steering
  setGreatHallCursorSteer(state, -0.92, 0);
  for (let i = 0; i < 90; i++) {
    stepGreatHallState(state, 0.04);
  }
  assert.ok(state.gazeYaw > Math.PI * 2, `Expected unbounded >360° orbit (> 6.283), got ${state.gazeYaw}`);
  setGreatHallCursorSteer(state, null, null);

  // Free 2D floor roaming: aim sideways across the wide table-free nave (at Bay 0 z = -11.4) and jog laterally
  state.wizardZ = -11.4;
  state.targetWizardZ = -11.4;
  state.gazeYaw = -Math.PI * 0.42; // Aim toward +X right aisle
  state.targetGazeYaw = state.gazeYaw;
  applyGreatHallScrollThrust(state, 1.8, null);
  for (let i = 0; i < 25; i++) {
    stepGreatHallState(state, 0.04);
  }
  assert.ok(state.wizardX > 2.2 && state.wizardX <= HALL_NAVE_HALF_WIDTH_X, `Expected lateral 2D floor travel, got x=${state.wizardX}`);
  assert.ok(state.wizardBodyYaw < -0.8, `Moving Odysseus rotated smoothly into travel heading, got ${state.wizardBodyYaw}`);

  const clampedNave = clampToGreatHallFloor(9.0, -14.6);
  assert.ok(
    clampedNave.x <= HALL_NAVE_HALF_WIDTH_X,
    'Compound wall pilasters between portal bays and piers clamp cleanly to nave width'
  );
  const clampedBesideArch = clampToGreatHallFloor(6.05, -17.8);
  assert.equal(
    clampedBesideArch.insidePortalArchway,
    null,
    'Walking right up next to an archway (|x| = 6.05m) never hijacks Odysseus into entering prematurely'
  );
  const clampedPortal = clampToGreatHallFloor(6.55, -17.8);
  assert.ok(
    clampedPortal.insidePortalArchway?.subjectId === 'physics',
    'Purposefully stepping across the golden portal sill (|x| >= 6.38m) triggers room entry'
  );

  // All clustered Gothic Nave Piers (±6.72m, collision radius 1.48m) must strictly deflect Odysseus
  for (const pz of HALL_PIER_Z_POSITIONS) {
    if (pz < HALL_MIN_Z || pz > HALL_MAX_Z) continue;
    for (const sideSign of [-1, 1] as const) {
      const px = sideSign * HALL_PIER_X_ABS;
      const pushed = clampToGreatHallFloor(sideSign * 6.0, pz);
      const distToPier = Math.hypot(pushed.x - px, pushed.z - pz);
      assert.ok(
        distToPier >= HALL_PIER_COLLISION_RADIUS_M - 1e-4,
        `Odysseus clipped into Gothic Nave Pier at (${px}, ${pz}): dist=${distToPier.toFixed(3)} < ${HALL_PIER_COLLISION_RADIUS_M}`
      );
      assert.ok(
        Math.abs(pushed.x) < HALL_NAVE_HALF_WIDTH_X,
        `Odysseus must curve inward around Gothic pier plinth at z=${pz}, got x=${pushed.x.toFixed(3)}`
      );
    }
  }

  // Portal jamb colonnettes outside the narrowed bay opening must remain unreachable
  const nearJamb = clampToGreatHallFloor(-7.0, -24.2 + HALL_BAY_OPENING_HALF_WIDTH_Z + 0.15);
  assert.ok(
    Math.abs(nearJamb.x) <= HALL_NAVE_HALF_WIDTH_X + 1e-4,
    `Odysseus must not step into stone portal jamb colonnettes (x=${nearJamb.x.toFixed(3)})`
  );

  // Far apse raised stone dais step (front edge at z = -32.2m) must stop Odysseus before the step
  const farApse = clampToGreatHallFloor(0, -36.0);
  assert.ok(farApse.z >= HALL_MIN_Z - 1e-4, `Odysseus must stop clear of the raised far apse dais step, got z=${farApse.z}`);
});

test('Full vertical look (-58° flagstones to +72° vaulted ceiling) keeps spherical camera floor-safe', () => {
  assert.ok(computeDesktopCursorPitchTarget(-0.95) > 1.1, 'Cursor at top of screen looks steeply up toward vaults');
  assert.ok(computeDesktopCursorPitchTarget(0.95) < -0.85, 'Cursor at bottom of screen looks steeply down at flagstones');

  const upCam = computeTotkSphericalCamera({
    anchorX: 0,
    anchorZ: -18,
    yawRad: 0,
    pitchRad: CAMERA_MAX_PITCH_RAD,
    baseFollowDist: 4.35,
    baseCamHeight: 1.62,
    walkCamBob: 0,
  });
  assert.ok(upCam.camY >= 0.36, `Looking +72° upward must never clip camera below floor (camY=${upCam.camY})`);
  assert.ok(upCam.lookY > 14.0, `Looking +72° upward aims high into the Gothic vaulted ceiling (lookY=${upCam.lookY})`);

  const downCam = computeTotkSphericalCamera({
    anchorX: 0,
    anchorZ: -18,
    yawRad: 0,
    pitchRad: CAMERA_MIN_PITCH_RAD,
    baseFollowDist: 4.35,
    baseCamHeight: 1.62,
    walkCamBob: 0,
  });
  assert.ok(downCam.camY > 4.2, `Looking -58° downward orbits camera high overhead (camY=${downCam.camY})`);
  assert.ok(downCam.lookY < 0, `Looking -58° downward aims onto the stone flagstones around Odysseus`);
});

test('Odysseus walks right up beside an archway under 100% manual control without involuntary suction, and enters smoothly only when purposefully crossing the sill', () => {
  assert.equal(PORTAL_GLIDE_DURATION_SEC, 0.48);
  const state = createGreatHallNavigationState();
  state.wizardZ = -17.8;
  state.targetWizardZ = -17.8;
  // Face directly toward right-side Physics archway (+X, yaw = -PI/2) from center of hall (x = 0)
  state.gazeYaw = -Math.PI * 0.5;
  state.targetGazeYaw = -Math.PI * 0.5;

  const aimedFromCenter = resolveAimedArchway(state.wizardX, state.wizardZ, state.gazeYaw);
  assert.ok(aimedFromCenter && aimedFromCenter.archway.subjectId === 'physics');
  assert.equal(
    aimedFromCenter.readyForScrollEntry,
    false,
    'Standing in the middle of the hall must never mark readyForScrollEntry true'
  );

  // Scroll forward ~2.45 units (~5.75m) right up next to the Physics archway (|x| ~ 5.75..6.0m):
  // Odysseus must remain 100% under manual control (crossingSubjectId === null)!
  applyGreatHallScrollThrust(state, 2.45, aimedFromCenter);
  assert.equal(state.crossingSubjectId, null, 'Scroll thrust must never hijack control from a distance');
  for (let i = 0; i < 40; i++) {
    stepGreatHallState(state, 0.04);
  }
  assert.ok(
    state.wizardX > 5.4 && state.wizardX < 6.3,
    `Odysseus walked right up next to the archway under manual control (x=${state.wizardX})`
  );
  assert.equal(state.crossingSubjectId, null, 'Standing right next to the archway does not force entry');

  // Now purposefully step forward across the golden archway threshold (|x| >= 6.38m)
  const aimedAtDoor = resolveAimedArchway(state.wizardX, state.wizardZ, state.gazeYaw);
  assert.equal(aimedAtDoor?.readyForScrollEntry, true);
  applyGreatHallScrollThrust(state, 0.85, aimedAtDoor);

  let entered: string | null = null;
  let finalBloom = 0;
  for (let i = 0; i < 45; i++) {
    const res = stepGreatHallState(state, 0.032);
    finalBloom = res.crossingBloom01;
    if (res.completedEntrySubjectId) {
      entered = res.completedEntrySubjectId;
      break;
    }
  }
  assert.equal(entered, 'physics');
  assert.equal(finalBloom, 1, 'Portal transition curtain reaches 100% full opacity (1.0) before room switch');

  const returned = createGreatHallNavigationState('chemistry');
  assert.ok(
    Math.abs(returned.wizardZ - -17.8) < 4.5,
    'Returning from Chemistry places Odysseus outside Bay 1 (-17.8m)'
  );
  assert.ok(returned.wizardX < -1.5, 'Returning from left-side Chemistry bay spawns on the left nave side');
});

test('Legacy transfiguration frame samplers enforce strict zero wizard pop-back', () => {
  const targetCard = { left: 620, top: 320, width: 220, height: 160 };
  for (let step = 48; step <= 100; step++) {
    const f = sampleWizardToTernFrame(step / 100, 1440, 900, targetCard);
    assert.equal(f.wizardAlpha, 0, `Wizard alpha must remain strictly 0 at t=${step / 100}`);
  }
  const fReturnEnd = sampleTernToWizardFrame(0.95, 1440, 900);
  assert.ok(fReturnEnd.wizardAlpha > 0.95);
});

test('Explicit Enter CTA Auto-Glide walks Odysseus at natural <= 7.2 m/s speed into Biology portal and cancels immediately on manual look/scroll', () => {
  const state = createGreatHallNavigationState();
  engageArchwayAutoGlide(state, 'biology');
  assert.equal(state.autoGlideSubjectId, 'biology');

  // Manual look drag cancels auto-glide immediately so player is never trapped
  applyGreatHallLookDelta(state, 0.25, 0);
  assert.equal(state.autoGlideSubjectId, null);

  // Re-engage auto-glide and verify dignified <= TOTK_SPRINT_MPS speed + full bloom transition
  engageArchwayAutoGlide(state, 'biology');
  let completedSubject: string | null = null;
  for (let i = 0; i < 180; i++) {
    const res = stepGreatHallState(state, 0.04);
    assert.ok(state.walkSpeedMps <= TOTK_SPRINT_MPS + 0.25);
    if (res.completedEntrySubjectId) {
      completedSubject = res.completedEntrySubjectId;
      break;
    }
  }
  assert.equal(completedSubject, 'biology');
});

test('Luna / Xbox dual-stick applyGreatHallStickMove drives 360° camera-relative movement and sprint', () => {
  const state = createGreatHallNavigationState();
  const startZ = state.wizardZ;
  for (let i = 0; i < 30; i++) {
    applyGreatHallStickMove(state, 0.35, 0.9, 0.032, null, true);
    stepGreatHallState(state, 0.032);
  }
  assert.ok(state.wizardZ < startZ - 3.0, `Expected forward stick travel, got z=${state.wizardZ}`);
  assert.ok(state.wizardX > 0.8, `Expected rightward strafe component, got x=${state.wizardX}`);
});

test('Desktop wheel scroll gives fine bounded steps without runaway sprint, supports live mid-walk turning, and clamps rear camera strictly inside entrance wall', () => {
  const state = createGreatHallNavigationState();
  const startZ = state.wizardZ;

  // 1. Single physical desktop scroll notch (~100px -> ~0.85 thrustUnits) stays crisp & bounded (< 1.15m)
  applyGreatHallScrollThrust(state, 100 / 118, null, { isDesktopWheel: true, sprintHeld: false });
  for (let i = 0; i < 45; i++) {
    stepGreatHallState(state, 1 / 60);
  }
  const singleStepDist = Math.abs(state.wizardZ - startZ);
  assert.ok(
    singleStepDist > 0.35 && singleStepDist < 1.15,
    `Single desktop scroll notch should step finely without overshooting, got ${singleStepDist.toFixed(2)}m`
  );
  assert.equal(state.sprintBoostTimerSec, 0, 'Desktop wheel should not auto-trigger sprint boost');

  // 2. Live mid-walk steering: scroll forward while smoothly turning left -> Odysseus curves laterally (-X) mid-stride!
  const xBeforeTurn = state.wizardX;
  applyGreatHallScrollThrust(state, 1.0, null, { isDesktopWheel: true, sprintHeld: false });
  setGreatHallCursorSteer(state, -0.75, 0);
  for (let i = 0; i < 25; i++) {
    if (i % 6 === 0) {
      applyGreatHallScrollThrust(state, 0.9, null, { isDesktopWheel: true, sprintHeld: false });
    }
    stepGreatHallState(state, 1 / 60);
  }
  setGreatHallCursorSteer(state, null, null);
  assert.ok(
    state.wizardX < xBeforeTurn - 0.35,
    `Turning cursor left mid-scroll must curve Odysseus smoothly toward -X, got dx=${(state.wizardX - xBeforeTurn).toFixed(2)}m`
  );

  // 3. Rear camera Z stays strictly in front of the entrance wall (backWallGroup at z=+3.60)
  state.wizardX = 0;
  state.wizardZ = HALL_MAX_Z;
  state.targetWizardX = 0;
  state.targetWizardZ = HALL_MAX_Z;
  state.gazeYaw = 0;
  state.targetGazeYaw = 0;
  const rearStep = stepGreatHallState(state, 1 / 60);
  assert.ok(
    rearStep.camera.camZ <= 2.36,
    `Rear camera Z must stay strictly inside the entrance doorway (<= 2.35m), got ${rearStep.camera.camZ.toFixed(2)}m`
  );
});

test('Initial 0:55 spawn camera pose gives unobstructed 16:9 perspective sightlines to all 8 slender archway openings, icons, and Bay 0 above-arch tracery', () => {
  const state = createGreatHallNavigationState();
  const initialStep = stepGreatHallState(state, 0);
  const { camX, camY, camZ, lookY, lookZ, fovDeg } = initialStep.camera;
  const aspect = 16 / 9;
  const tanV = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const tanH = tanV * aspect;

  // Verify Bay 0's slender golden arch apex (`CATHEDRAL_ARCH_APEX_Y = 7.28m` at `z = -11.4`) frames cleanly BELOW
  // the top screen edge so the bevelled gable, walkable 2nd-level gallery bays, and clerestory lunettes tower visibly above!
  const camPitchRad = Math.atan2(lookY - camY, Math.abs(lookZ - camZ));
  const bay0Dz = Math.abs(GREAT_HALL_ARCHWAYS[0].worldZ - camZ);
  const bay0ApexAngle = Math.atan2(CATHEDRAL_ARCH_APEX_Y - camY, bay0Dz) - camPitchRad;
  const bay0ApexNdcY = Math.tan(bay0ApexAngle) / tanV;
  assert.ok(
    bay0ApexNdcY > 0.50 && bay0ApexNdcY < 0.96,
    `Bay 0 golden pointed arch apex must sit inside upper viewport with room above for 2nd-level galleries, got NDC_y=${bay0ApexNdcY.toFixed(3)}`
  );

  // Architectural inner pier face (|x| = 6.72m, compact pier half-width = 0.42m) and slender golden archway jamb (|x| = 7.12m)
  const pierInnerX = 6.72;
  const pierHalfZ = 0.42;
  const archGoldenX = 7.12;
  const archHalfZ = CATHEDRAL_ARCH_HALF_W;
  const archApexY = CATHEDRAL_ARCH_APEX_Y;
  assert.ok(
    archApexY > archHalfZ * 2 * 1.5,
    `Slender film-matched Gothic portal archways must have >= 1.5:1 height-to-width ratio (${archApexY}m > ${(archHalfZ * 2 * 1.5).toFixed(2)}m)`
  );
  const bayPiersBefore = [-8.2, -14.6, -21.0, -27.4];

  for (const side of ['left', 'right'] as const) {
    const sign = side === 'left' ? -1 : 1;
    const baysOnSide = GREAT_HALL_ARCHWAYS.filter((a) => a.side === side);
    assert.equal(baysOnSide.length, 4);

    for (let b = 0; b < 4; b++) {
      const arch = baysOnSide[b];
      const precedingPierZ = bayPiersBefore[b];
      const pierFarDz = Math.abs(precedingPierZ - pierHalfZ - camZ);
      const archFarDz = Math.abs(arch.worldZ - archHalfZ - camZ);
      const iconDz = Math.abs(arch.worldZ - camZ);

      const pierInnerNdcAbs = Math.abs((sign * pierInnerX - camX) / (pierFarDz * tanH));
      const archFarNdcAbs = Math.abs((sign * archGoldenX - camX) / (archFarDz * tanH));
      const iconNdcAbs = Math.abs((sign * archGoldenX - camX) / (iconDz * tanH));

      // Every bay's far golden jamb must project strictly closer to screen center than the preceding pier's inner face
      const visibleNdcSpan = Math.min(1.0, pierInnerNdcAbs) - archFarNdcAbs;
      assert.ok(
        visibleNdcSpan > 0.022,
        `Bay ${b} (${arch.subjectId}) must have clear open screen width, got ndcSpan=${visibleNdcSpan.toFixed(4)}`
      );
      // Every bay's cyan holographic icon must sit strictly inside the viewport and clear of the preceding pier!
      assert.ok(
        iconNdcAbs < 0.92 && iconNdcAbs < pierInnerNdcAbs - 0.01 && iconNdcAbs > archFarNdcAbs + 0.008,
        `Bay ${b} (${arch.subjectId}) icon must be unoccluded inside its archway opening (icon=${iconNdcAbs.toFixed(3)}, pier=${pierInnerNdcAbs.toFixed(3)}, farJamb=${archFarNdcAbs.toFixed(3)})`
      );
    }
  }
});

test('Portal archway vista canvas and computePortalVistaCoverCrop preserve exact 1:1 world-space proportions with zero vertical stretching', () => {
  // 1. Canonical portal vista constants stay locked 1-to-1 with createPointedArchPortalVistaGeometry
  assert.ok(Math.abs(PORTAL_VISTA_HALF_W_M - (CATHEDRAL_ARCH_HALF_W + 0.14)) < 1e-6);
  assert.ok(Math.abs(PORTAL_VISTA_APEX_Y_M - (CATHEDRAL_ARCH_APEX_Y + 0.14)) < 1e-6);

  const vistaGeo = createPointedArchPortalVistaGeometry();
  vistaGeo.computeBoundingBox();
  const bb = vistaGeo.boundingBox!;
  const geoSpanW = bb.max.x - bb.min.x;
  const geoSpanH = bb.max.y - bb.min.y;
  const geoAspect = geoSpanW / geoSpanH;
  vistaGeo.dispose();

  const canvasAspect = PORTAL_VISTA_CANVAS_W / PORTAL_VISTA_CANVAS_H;
  assert.ok(
    Math.abs(geoAspect - PORTAL_VISTA_ASPECT) < 1e-4 &&
      Math.abs(canvasAspect - geoAspect) < 1e-3,
    `Portal canvas aspect (${canvasAspect.toFixed(4)}) must match 3D Gothic archway mesh aspect (${geoAspect.toFixed(4)})`
  );

  // 2. Every Great Hall subject crops isotropically (sw/sh === dstW/dstH) within source bounds
  for (const arch of GREAT_HALL_ARCHWAYS) {
    assert.ok(arch.vistaFocalX >= 0 && arch.vistaFocalX <= 1);
    const srcW = arch.subjectId === 'math' ? 1200 : 1376;
    const srcH = arch.subjectId === 'math' ? 896 : 768;
    const crop = computePortalVistaCoverCrop(
      srcW,
      srcH,
      PORTAL_VISTA_CANVAS_W,
      PORTAL_VISTA_CANVAS_H,
      arch.vistaFocalX
    );
    assert.ok(crop.sx >= 0 && crop.sy >= 0);
    assert.ok(crop.sx + crop.sw <= srcW + 1e-6);
    assert.ok(crop.sy + crop.sh <= srcH + 1e-6);
    const cropAspect = crop.sw / crop.sh;
    assert.ok(
      Math.abs(cropAspect - canvasAspect) < 1e-6,
      `Subject ${arch.subjectId} crop aspect (${cropAspect.toFixed(5)}) must equal portal canvas aspect (${canvasAspect.toFixed(5)})`
    );
  }

  // 3. Big History frames the Great Pyramids (located around u = 0.17..0.48 in the 1376x768 vista) dead-center
  const bigHistoryArch = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === 'bighistory')!;
  const pyramidCrop = computePortalVistaCoverCrop(
    1376,
    768,
    PORTAL_VISTA_CANVAS_W,
    PORTAL_VISTA_CANVAS_H,
    bigHistoryArch.vistaFocalX
  );
  const uStart = pyramidCrop.sx / 1376;
  const uEnd = (pyramidCrop.sx + pyramidCrop.sw) / 1376;
  assert.ok(
    uStart <= 0.19 && uEnd >= 0.48,
    `Big History crop [${uStart.toFixed(3)}..${uEnd.toFixed(3)}] must frame all three Giza Pyramids`
  );

  // 4. Portrait source images taller than the archway also crop isotropically vertically without horizontal stretch
  const tallPortraitCrop = computePortalVistaCoverCrop(
    480,
    1200,
    PORTAL_VISTA_CANVAS_W,
    PORTAL_VISTA_CANVAS_H,
    0.5,
    0.4
  );
  assert.equal(tallPortraitCrop.sw, 480);
  assert.ok(Math.abs(tallPortraitCrop.sw / tallPortraitCrop.sh - canvasAspect) < 1e-6);
  assert.ok(tallPortraitCrop.sy > 0 && tallPortraitCrop.sy + tallPortraitCrop.sh <= 1200);
});

test('Film-matched High-Gothic 6.40m bays, monolithic bevelled gables, walkable 2nd-level galleries, compact clustered piers, and Twin Stairways maintain crisp architectural bounds', () => {
  // 1. Walkable 2nd-level gallery archway (`4.48m` wide × `4.28m` tall) sits flush on the `8.40m` gallery floor
  assert.equal(TRIFORIUM_GALLERY_OPENINGS.length, 1);
  assert.ok(UPPER_GALLERY_OPENING_SPEC.halfW * 2 >= 4.4, '2nd-level gallery arch spans >= 4.4m wide per 6.4m bay');
  assert.ok(Math.abs(UPPER_GALLERY_OPENING_SPEC.baseY - CATHEDRAL_GALLERY_FLOOR_Y) < 1e-6);
  assert.ok(UPPER_GALLERY_OPENING_SPEC.apexY < 13.15, 'Upper gallery arch clears 13.24m clerestory string-course');
  assert.equal(OUTER_GALLERY_WINDOW_SPECS.length, 2);
  for (const ws of OUTER_GALLERY_WINDOW_SPECS) {
    const w = ws.halfW * 2;
    const h = ws.apexY - ws.baseY;
    const aspect = w / h;
    const springFrac = (ws.springY - ws.baseY) / h;
    assert.ok(
      aspect >= 0.47 && aspect <= 0.52,
      `Scholar outer gallery window must match 1:2 stained-glass ratio (got ${aspect.toFixed(3)})`
    );
    assert.ok(
      Math.abs(springFrac - 0.65) <= 0.02,
      `Scholar outer gallery window arch must spring at ~65% height (got ${springFrac.toFixed(3)})`
    );
    assert.ok(
      Math.abs(ws.cx) + ws.halfW + 0.14 < 2.95,
      `Scholar window outer surround must clear ±2.98m transverse bay piers`
    );
    assert.ok(
      Math.abs(ws.cx) - ws.halfW - 0.14 > 0.35,
      `Twin scholar windows must leave generous stone wall between them for the centered candle sconce`
    );
  }

  // 2. High cross-vault clerestory lunettes (main 6.40m nave bays + twin entrance vestibule/mezzanine bays):
  // Every point along BOTH the window opening and its carved +0.09m/+0.12m surround MUST stay strictly inside
  // the sloped lunette wall so Earcut triangulation never clips or bridges across any clerestory lancet!
  assert.ok(Math.abs(computeCathedralLunetteWallHeight(3.2, 3.2, 3.15) - 13.15) < 1e-6);
  assert.ok(Math.abs(computeCathedralLunetteWallHeight(0, 3.2, 3.15) - 16.30) < 1e-6);
  assert.equal(CLERESTORY_LANCET_SPECS.length, 3);
  assert.equal(VESTIBULE_CLERESTORY_LANCET_SPECS.length, 4);

  const assertPointedClerestoryFitsLunette = (
    label: string,
    spec: { cx: number; halfW: number; baseY: number; springY: number; apexY: number },
    bayCenter: number,
    bayHalfW: number,
    peakRise: number
  ) => {
    assert.ok(spec.baseY > 13.30, `${label} base ${spec.baseY} must sit above 13.24m upper cornice`);
    for (const [kind, hw, apY, minReq] of [
      ['opening', spec.halfW, spec.apexY, 0.25],
      ['surround', spec.halfW + 0.09, spec.apexY + 0.12, 0.18],
    ] as const) {
      let minMargin = Infinity;
      const rise = apY - spec.springY;
      for (const side of [-1, 1] as const) {
        const p0x = spec.cx + side * hw;
        const p0y = spec.springY;
        const p1x = spec.cx + side * hw * 0.62;
        const p1y = spec.springY + rise * 0.72;
        const p2x = spec.cx;
        const p2y = apY;
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const u = 1 - t;
          const x = u * u * p0x + 2 * u * t * p1x + t * t * p2x;
          const y = u * u * p0y + 2 * u * t * p1y + t * t * p2y;
          const lunetteY = computeCathedralLunetteWallHeight(x - bayCenter, bayHalfW, peakRise);
          minMargin = Math.min(minMargin, lunetteY - y);
        }
      }
      assert.ok(
        minMargin >= minReq,
        `${label} ${kind} must stay >= ${minReq}m inside lunette arch (minMargin=${minMargin.toFixed(3)}m)`
      );
    }
  };

  for (const ls of CLERESTORY_LANCET_SPECS) {
    assertPointedClerestoryFitsLunette(`Main nave clerestory (cx=${ls.cx})`, ls, 0, 3.2, 3.15);
  }
  // Verify non-overlapping carved surrounds between adjacent main-nave triple lancets
  for (let i = 0; i < CLERESTORY_LANCET_SPECS.length - 1; i++) {
    const a = CLERESTORY_LANCET_SPECS[i];
    const b = CLERESTORY_LANCET_SPECS[i + 1];
    const surroundGap = (b.cx - b.halfW - 0.09) - (a.cx + a.halfW + 0.09);
    assert.ok(surroundGap >= 0.06, `Main nave clerestory surrounds must keep >= 6cm gap (got ${surroundGap.toFixed(3)}m)`);
  }

  for (const vs of VESTIBULE_CLERESTORY_LANCET_SPECS) {
    assertPointedClerestoryFitsLunette(
      `Vestibule clerestory (cx=${vs.cx})`,
      vs,
      vs.bayCenterZ,
      vs.bayHalfW,
      vs.peakRise
    );
  }
  // Verify Rear Mezzanine Arcade bay (z=-0.1) forms a symmetrical graduated triple-lancet with non-overlapping surrounds
  const mezLancets = VESTIBULE_CLERESTORY_LANCET_SPECS.filter((s) => s.bayCenterZ === -0.1);
  assert.equal(mezLancets.length, 3, 'Rear Mezzanine bay must feature a symmetrical triple-lancet clerestory');
  assert.ok(Math.abs((mezLancets[0].cx + mezLancets[2].cx) * 0.5 - -0.1) < 1e-6);
  assert.ok(Math.abs(mezLancets[1].cx - -0.1) < 1e-6);
  assert.ok(mezLancets[1].apexY > mezLancets[0].apexY + 0.5, 'Center mezzanine lancet must rise higher than flanking pair');
  for (let i = 0; i < mezLancets.length - 1; i++) {
    const a = mezLancets[i];
    const b = mezLancets[i + 1];
    const surroundGap = (b.cx - b.halfW - 0.09) - (a.cx + a.halfW + 0.09);
    assert.ok(surroundGap >= 0.06, `Mezzanine clerestory surrounds must keep >= 6cm gap (got ${surroundGap.toFixed(3)}m)`);
  }

  for (const lowPoly of [false, true]) {
    const tracery = createOrnateGothicBayTraceryGeometries(lowPoly);
    assert.ok(tracery.stoneGeo.attributes.position.count > 400);
    assert.ok(tracery.filigreePanelGeo.attributes.position.count > 100, 'Carved foliate capitals must be populated');
    assert.ok(tracery.darkGalleryBackGeo.attributes.position.count > 20);
    assert.ok(tracery.galleryFloorGeo.attributes.position.count > 12, 'Walkable 2nd-level flagstone floor must exist');
    // Verify the walkable 2nd-level vaulted gallery corridor extends > 3.5m deep behind the nave wall
    tracery.darkGalleryBackGeo.computeBoundingBox();
    const galBb = tracery.darkGalleryBackGeo.boundingBox!;
    assert.ok(galBb.min.z < -3.5, `Expected 2nd-level gallery depth < -3.5m, got min.z=${galBb.min.z.toFixed(2)}`);
    tracery.stoneGeo.dispose();
    tracery.filigreePanelGeo.dispose();
    tracery.warmRecessGeo.dispose();
    tracery.darkGalleryBackGeo.dispose();
    tracery.galleryFloorGeo.dispose();

    // Compact monumental 5-shaft High-Gothic clustered pier (`~1.84..2.04m` wide along Z — zero wide flat brick gaps!)
    const pier = createClusteredGothicPierGeometries(lowPoly);
    pier.mouldedTrimGeo.computeBoundingBox();
    const trimBb = pier.mouldedTrimGeo.boundingBox!;
    assert.ok(
      trimBb.max.x <= 0.86 && trimBb.max.z - trimBb.min.z >= 1.95 && trimBb.max.z - trimBb.min.z <= 2.30,
      `Compact clustered pier must stay tightly proportioned (maxX=${trimBb.max.x.toFixed(2)}m, spanZ=${(trimBb.max.z - trimBb.min.z).toFixed(2)}m)`
    );
    assert.ok(pier.foliateCapsGeo.attributes.position.count > 100);
    pier.flutedShaftsGeo.dispose();
    pier.mouldedTrimGeo.dispose();
    pier.foliateCapsGeo.dispose();

    // Monolithic extruded & bevelled blind arch builder
    const blind = createExtrudedGothicBlindArchGeometries({
      cx: 0,
      halfW: 0.9,
      baseY: 1.5,
      springY: 4.4,
      apexY: 6.2,
      zFront: 0.02,
      twinLights: true,
      lowPoly,
    });
    assert.ok(blind.stoneGeo.attributes.position.count > 100);
    assert.ok(blind.recessGeo.attributes.position.count > 12);
    blind.stoneGeo.dispose();
    blind.foliateCapGeo.dispose();
    blind.recessGeo.dispose();

    // Twin Symmetrical Grand Gothic Stone Stairways & Rear Rose Window Mezzanine Balcony
    const stairMez = createVestibuleStairwayAndMezzanineGeometries(lowPoly);
    assert.ok(stairMez.pierStoneGeo.attributes.position.count > 200);
    assert.ok(stairMez.trimStoneGeo.attributes.position.count > 500);
    assert.ok(stairMez.flagstoneFloorGeo.attributes.position.count > 200);
    assert.ok(stairMez.wornStairTreadGeo.attributes.position.count > 500);
    assert.equal(stairMez.stairWindowGlassPositions.length, 16, '8 sunlit stairwell/clerestory lancets per side');
    assert.ok(stairMez.torchHaloAnchors.length >= 10);
    stairMez.pierStoneGeo.dispose();
    stairMez.trimStoneGeo.dispose();
    stairMez.foliateCapGeo.dispose();
    stairMez.flagstoneFloorGeo.dispose();
    stairMez.wornStairTreadGeo.dispose();
    stairMez.galleryInteriorGeo.dispose();
    stairMez.brassGeo.dispose();
    stairMez.ironGeo.dispose();
    stairMez.waxGeo.dispose();
    stairMez.flameGeo.dispose();

    const capGeo = createOrnateGothicPierCapitalGeometry(lowPoly);
    capGeo.computeBoundingBox();
    const bb = capGeo.boundingBox!;
    assert.ok(bb.min.y >= -0.02 && bb.max.y <= 1.24);
    capGeo.dispose();
  }
});

test('Odysseus smoothly ascends Twin Entrance Stairways (0m -> 4.2m -> 8.4m), roams the U-shaped 2nd-Level Promenade & Rose Window Mezzanine Balcony, and descends cleanly without clipping or accidental portal entry', () => {
  const state = createGreatHallNavigationState();
  assert.equal(state.floorLevel, 'main');
  assert.equal(state.wizardY, 0);

  // 1. Walk from spawn (0, -5.6) right into the Right Grand Staircase Entry Portal (z ≈ -5.9, x > 6.6)
  state.wizardZ = -5.9;
  state.targetWizardZ = -5.9;
  const enterStair = clampToGreatHallWalkable(7.8, -5.9, state.floorLevel, state.stairSide);
  assert.equal(enterStair.floorLevel, 'stairs-lower');
  assert.equal(enterStair.stairSide, 1);
  assert.equal(enterStair.y, 0);

  // 2. Climb Flight 1 southward (z = -4.55 -> +1.75) to the Sunlit Mid-Landing (y = 4.20m)
  const midFlight1 = clampToGreatHallWalkable(8.3, -1.4, 'stairs-lower', 1);
  assert.ok(midFlight1.y > 1.8 && midFlight1.y < 2.4, `Mid Flight 1 height should be ~2.1m, got ${midFlight1.y}`);
  const atMidLanding = clampToGreatHallWalkable(8.5, 2.4, 'stairs-lower', 1);
  assert.ok(Math.abs(atMidLanding.y - HALL_STAIR_MID_Y) < 1e-4, `Mid-landing must sit at exact 4.20m, got ${atMidLanding.y}`);

  // 3. Cross outward on the Mid-Landing (x > 9.15) to transition to Flight 2 ('stairs-upper')
  const ontoFlight2 = clampToGreatHallWalkable(9.9, 2.4, 'stairs-lower', 1);
  assert.equal(ontoFlight2.floorLevel, 'stairs-upper');
  assert.ok(Math.abs(ontoFlight2.y - HALL_STAIR_MID_Y) < 1e-4);

  // 4. Climb Flight 2 northward (z = +1.75 -> -4.55) to the 2nd-Level Arrival Terrace (y = 8.40m)
  const midFlight2 = clampToGreatHallWalkable(9.9, -1.4, 'stairs-upper', 1);
  assert.ok(midFlight2.y > 6.0 && midFlight2.y < 6.6, `Mid Flight 2 height should be ~6.3m, got ${midFlight2.y}`);
  const arrivedGallery = clampToGreatHallWalkable(9.9, -5.1, 'stairs-upper', 1);
  assert.equal(arrivedGallery.floorLevel, 'gallery');
  assert.equal(arrivedGallery.stairSide, 0);
  assert.ok(Math.abs(arrivedGallery.y - HALL_GALLERY_FLOOR_Y) < 1e-4, `2nd-level gallery must sit at exact 8.40m, got ${arrivedGallery.y}`);

  // 5. Walk all the way down the Right 2nd-Level Gallery to Bay 3 (z = -30.6) & verify railing safety + zero floor portal hijack!
  const bay3Gallery = clampToGreatHallWalkable(5.0, -30.6, 'gallery', 0);
  assert.equal(bay3Gallery.floorLevel, 'gallery');
  assert.ok(
    bay3Gallery.x >= HALL_GALLERY_MIN_X - 1e-4,
    `Stone balustrade railing must hold Odysseus on the 2nd-level gallery (x=${bay3Gallery.x.toFixed(2)} >= ${HALL_GALLERY_MIN_X})`
  );
  assert.equal(bay3Gallery.insidePortalArchway, null);
  assert.equal(
    resolveAimedArchway(bay3Gallery.x, bay3Gallery.z, Math.PI * 0.5, bay3Gallery.y),
    null,
    'Looking across the hall from the 2nd-level gallery must never trigger ground-floor portal aiming'
  );

  // 6. Walk southward onto the Grand Rear Rose Window Mezzanine Balcony (z = +2.1) and cross from Right (+8.3) -> Center (0) -> Left (-8.3)!
  for (const mx of [8.3, 4.2, 0.0, -4.2, -8.3]) {
    const mezStep = clampToGreatHallWalkable(mx, 2.1, 'gallery', 0);
    assert.equal(mezStep.floorLevel, 'gallery');
    assert.ok(Math.abs(mezStep.y - HALL_GALLERY_FLOOR_Y) < 1e-4);
    assert.ok(Math.abs(mezStep.x - mx) < 1e-4, `Mezzanine crossing must allow unobstructed walk at x=${mx}, got ${mezStep.x}`);
  }
  // Verify Mezzanine front balustrade stops Odysseus from stepping off into the nave at x = 0!
  const mezEdge = clampToGreatHallWalkable(0, -1.5, 'gallery', 0);
  assert.ok(mezEdge.z >= 1.12 - 1e-4, `Mezzanine front balustrade must clamp z >= 1.12, got ${mezEdge.z}`);

  // 7. Descend the opposite Left Grand Staircase (-X) all the way back to the Main Hall floor!
  const downLeftFlight2 = clampToGreatHallWalkable(-9.9, -4.3, 'gallery', 0);
  assert.equal(downLeftFlight2.floorLevel, 'stairs-upper');
  assert.equal(downLeftFlight2.stairSide, -1);

  const downLeftMid = clampToGreatHallWalkable(-8.4, 2.4, 'stairs-upper', -1);
  assert.equal(downLeftMid.floorLevel, 'stairs-lower');
  assert.equal(downLeftMid.stairSide, -1);
  assert.ok(Math.abs(downLeftMid.y - HALL_STAIR_MID_Y) < 1e-4);

  const backToMain = clampToGreatHallWalkable(-6.2, -5.9, 'stairs-lower', -1);
  assert.equal(backToMain.floorLevel, 'main');
  assert.equal(backToMain.stairSide, 0);
  assert.equal(backToMain.y, 0);

  // 8. Verify stepGreatHallState keeps elevated camera safe inside the 2nd-level vaulted ceiling & floor!
  state.floorLevel = 'gallery';
  state.stairSide = 0;
  state.wizardX = 0;
  state.wizardY = HALL_GALLERY_FLOOR_Y;
  state.wizardZ = 2.1;
  state.targetWizardX = 0;
  state.targetWizardZ = 2.1;
  state.gazeYaw = 0;
  state.targetGazeYaw = 0;
  const mezFrame = stepGreatHallState(state, 1 / 60);
  assert.ok(
    mezFrame.camera.camY >= HALL_GALLERY_FLOOR_Y + 0.4 && mezFrame.camera.camY <= 13.8,
    `Mezzanine camera height must stay comfortably above deck and below Rose Window vault, got camY=${mezFrame.camera.camY.toFixed(2)}`
  );
  assert.ok(
    mezFrame.camera.camZ <= 3.35,
    `Mezzanine camera Z must stay strictly inside the rear Rose Window wall (<= 3.35m), got camZ=${mezFrame.camera.camZ.toFixed(2)}`
  );
  // Dispose check for waxGeo on stairMez is verified in dedicated test below.
});

test('Portal gable masonry never projects diagonal stone triangles across the open Gothic portal arch', () => {
  const archCurve = createRoundedGothicArchCurve3(
    1,
    CATHEDRAL_ARCH_HALF_W,
    CATHEDRAL_ARCH_SPRING_Y,
    CATHEDRAL_ARCH_APEX_Y,
    0
  );
  const curvePts = Array.from({ length: 101 }, (_, i) => archCurve.getPoint(i / 100));
  const archCurveYAtX = (absX: number): number => {
    if (absX >= CATHEDRAL_ARCH_HALF_W) return CATHEDRAL_ARCH_SPRING_Y;
    for (let i = 0; i < curvePts.length - 1; i++) {
      const a = curvePts[i];
      const b = curvePts[i + 1];
      if (absX <= a.x + 1e-5 && absX >= b.x - 1e-5) {
        return a.y + (b.y - a.y) * ((a.x - absX) / Math.max(1e-6, a.x - b.x));
      }
    }
    return CATHEDRAL_ARCH_APEX_Y;
  };

  for (const lowPoly of [false, true]) {
    const tracery = createOrnateGothicBayTraceryGeometries(lowPoly);
    for (const [label, geo] of [
      ['stoneGeo', tracery.stoneGeo],
      ['warmRecessGeo', tracery.warmRecessGeo],
      ['filigreePanelGeo', tracery.filigreePanelGeo],
    ] as const) {
      const pos = geo.attributes.position;
      const idx = geo.index;
      const triCount = idx ? idx.count / 3 : pos.count / 3;
      let intrudingTris = 0;

      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

        // Only inspect triangles near the portal plane (z in [-0.22, +0.46])
        const zMin = Math.min(pos.getZ(i0), pos.getZ(i1), pos.getZ(i2));
        const zMax = Math.max(pos.getZ(i0), pos.getZ(i1), pos.getZ(i2));
        if (zMax < -0.22 || zMin > 0.46) continue;

        const x0 = pos.getX(i0), y0 = pos.getY(i0);
        const x1 = pos.getX(i1), y1 = pos.getY(i1);
        const x2 = pos.getX(i2), y2 = pos.getY(i2);

        // Sample centroid + edge midpoints to catch any diagonal triangle or jamb capital protruding inside the golden rim
        const samples: Array<[number, number]> = [
          [(x0 + x1 + x2) / 3, (y0 + y1 + y2) / 3],
          [(x0 + x1) * 0.5, (y0 + y1) * 0.5],
          [(x1 + x2) * 0.5, (y1 + y2) * 0.5],
          [(x2 + x0) * 0.5, (y2 + y0) * 0.5],
        ];
        for (const [sx, sy] of samples) {
          const ax = Math.abs(sx);
          // Portal clear opening is ±2.04m — even jamb capitals must remain strictly outside `|x| >= 2.02m`!
          if (ax < 2.02 && sy > 0.15 && sy < archCurveYAtX(ax) - 0.06) {
            intrudingTris++;
            break;
          }
        }
      }

      assert.equal(
        intrudingTris,
        0,
        `Bay ${label} (lowPoly=${lowPoly}) must have ZERO triangles intruding inside the ±2.02m open portal arch (found ${intrudingTris})`
      );
    }

    // Verify triangulation-invariant 100% left/right mirror symmetry of the pierced portal gable & spandrel screens
    // (area-weighted X center-of-mass across `y in [5.2, 8.6], z in [0.04, 0.30]` must be ~0.000m!)
    {
      const pos = tracery.stoneGeo.attributes.position;
      const idx = tracery.stoneGeo.index;
      const triCount = idx ? idx.count / 3 : pos.count / 3;
      let totalArea = 0;
      let momentX = 0;
      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        const cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3;
        const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
        const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
        if (cz < 0.04 || cz > 0.30 || cy < 5.2 || cy > 8.6) continue;
        const ux = pos.getX(i1) - pos.getX(i0), uy = pos.getY(i1) - pos.getY(i0), uz = pos.getZ(i1) - pos.getZ(i0);
        const vx = pos.getX(i2) - pos.getX(i0), vy = pos.getY(i2) - pos.getY(i0), vz = pos.getZ(i2) - pos.getZ(i0);
        const area = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
        totalArea += area;
        momentX += area * cx;
      }
      const meanX = momentX / Math.max(1e-4, totalArea);
      assert.ok(
        Math.abs(meanX) < 0.005,
        `Portal gable & spandrels (lowPoly=${lowPoly}) must be mirror-symmetric around x=0 (got meanX=${meanX.toFixed(4)}m)`
      );
    }

    tracery.stoneGeo.dispose();
    tracery.warmRecessGeo.dispose();
    tracery.filigreePanelGeo.dispose();
    tracery.darkGalleryBackGeo.dispose();
    tracery.galleryFloorGeo.dispose();
  }
});

test('Vaulted stairwell ribs anchor strictly on solid masonry piers and live candle sconces provide wax & teardrop flame geometry', () => {
  // Open stairwell arch/window Z spans that transverse ribs must NEVER float over
  const forbiddenZones: Array<[number, number]> = [
    [-7.14, -4.66], // entry arch, upGal1, & outer lancet window around -5.9
    [-3.47, 0.47],  // outer lancet windows (swFlight2B/2A) & trimmed upGal2
    [1.12, 3.32],   // Grand Mezzanine Crossing Portal & outer mid-landing window
  ];

  for (const lowPoly of [false, true]) {
    const stairMez = createVestibuleStairwayAndMezzanineGeometries(lowPoly);
    assert.ok(stairMez.stairVaultRibZPositions.length >= 4, 'Expected at least 4 transverse barrel-vault ribs');
    for (const rz of stairMez.stairVaultRibZPositions) {
      for (const [zA, zB] of forbiddenZones) {
        assert.ok(
          rz < zA || rz > zB,
          `Stairwell vault rib at z=${rz} must rest on solid pier masonry, never float across opening [${zA}, ${zB}]`
        );
      }
    }

    assert.ok(stairMez.waxGeo.attributes.position.count > 100, 'Wall sconces & stands must include beeswax pillar candles');
    assert.ok(stairMez.sconceFlameAnchors.length >= 10, 'Stairwell & mezzanine must expose live candle flame anchors');

    const flameGeo = createSculptedTeardropFlameGeometry(lowPoly);
    flameGeo.computeBoundingBox();
    const fbb = flameGeo.boundingBox!;
    assert.ok(fbb.min.y >= -0.005 && fbb.max.y >= 0.18 && fbb.max.y <= 0.24, `Teardrop flame height out of range: [${fbb.min.y}, ${fbb.max.y}]`);
    assert.ok(fbb.max.x <= 0.06 && fbb.min.x >= -0.06, 'Teardrop flame radius should stay refined and realistic');

    flameGeo.dispose();
    stairMez.pierStoneGeo.dispose();
    stairMez.trimStoneGeo.dispose();
    stairMez.foliateCapGeo.dispose();
    stairMez.flagstoneFloorGeo.dispose();
    stairMez.wornStairTreadGeo.dispose();
    stairMez.galleryInteriorGeo.dispose();
    stairMez.brassGeo.dispose();
    stairMez.ironGeo.dispose();
    stairMez.waxGeo.dispose();
    stairMez.flameGeo.dispose();
  }
});

test('Widened stairwell, 2nd-level gallery, and mezzanine maintain >= 0.56m lateral clearance for Odysseus robes and staff', () => {
  const INNER_RAIL_X = 7.80;
  const SPINE_INNER_X = 9.60;
  const SPINE_OUTER_X = 9.86;
  const OUTER_WALL_X = 11.86;
  const PASSAGE_INNER_JAMB_X = 8.04;
  const PASSAGE_OUTER_JAMB_X = 11.36;
  const BENCH_FRONT_X = 11.55;
  const MEZ_BALUSTRADE_Z = 0.90;
  const MEZ_REAR_WALL_Z = 3.50;

  assert.ok(HALL_STAIR_FLIGHT1_MIN_X - INNER_RAIL_X >= 0.56, 'Flight 1 inner rail clearance');
  assert.ok(SPINE_INNER_X - HALL_STAIR_FLIGHT1_MAX_X >= 0.56, 'Flight 1 central spine clearance');
  assert.ok(HALL_STAIR_FLIGHT2_MIN_X - SPINE_OUTER_X >= 0.56, 'Flight 2 central spine clearance');
  assert.ok(OUTER_WALL_X - HALL_STAIR_FLIGHT2_MAX_X >= 0.56, 'Flight 2 outer wall clearance');
  assert.ok(HALL_GALLERY_MIN_X - PASSAGE_INNER_JAMB_X >= 0.58, 'Gallery inner passage jamb clearance');
  assert.ok(PASSAGE_OUTER_JAMB_X - HALL_GALLERY_MAX_X >= 0.58, 'Gallery outer passage jamb clearance');
  assert.ok(BENCH_FRONT_X - HALL_GALLERY_MAX_X >= 0.75, 'Gallery outer stone bench clearance');
  assert.ok(HALL_MEZZANINE_MIN_Z - MEZ_BALUSTRADE_Z >= 0.62, 'Mezzanine front balustrade clearance');
  assert.ok(MEZ_REAR_WALL_Z - HALL_MEZZANINE_MAX_Z >= 0.60, 'Mezzanine rear wall clearance');
  assert.ok(HALL_STAIR_ENTRY_HALF_Z <= 0.92, 'Stair entry arch Z half-bound maintains jamb clearance');
});

test('Downhill stair camera stays above uphill steps, preserves corner head clearance, smoothly damps follow distance, and offers soft stairwell follow-yaw assist', () => {
  // 1. Downhill walk along Flight 2 (southward, z = -4.2 -> +1.7) and Flight 1 (northward, z = +1.7 -> -4.2)
  const downhillCases: Array<{
    level: 'stairs-upper' | 'stairs-lower';
    x: number;
    zValues: number[];
    yaws: number[];
  }> = [
    {
      level: 'stairs-upper',
      x: 10.82,
      zValues: [-4.2, -3.0, -1.5, 0.0, 1.2, 1.7],
      yaws: [Math.PI, Math.PI * 0.92, Math.PI * 1.08, Math.PI * 0.5, 0],
    },
    {
      level: 'stairs-lower',
      x: 8.66,
      zValues: [1.7, 0.5, -0.8, -2.2, -3.5, -4.2],
      yaws: [0, 0.25, -0.25, Math.PI * 0.5, Math.PI],
    },
  ];

  for (const tc of downhillCases) {
    for (const z of tc.zValues) {
      for (const yaw of tc.yaws) {
        const st = createGreatHallNavigationState();
        st.floorLevel = tc.level;
        st.stairSide = 1;
        const clamped = clampToGreatHallWalkable(tc.x, z, tc.level, 1);
        st.wizardX = clamped.x;
        st.wizardZ = clamped.z;
        st.wizardY = clamped.y;
        st.targetWizardX = clamped.x;
        st.targetWizardZ = clamped.z;
        st.gazeYaw = yaw;
        st.targetGazeYaw = yaw;
        st.gazePitch = -0.18;
        st.targetGazePitch = -0.18;
        st.camFollowDistSmoothed = 2.6;

        const out = stepGreatHallState(st, 1 / 60);
        const camU = Math.abs(out.camera.camX);
        const surf = sampleStairwellSurfaceProfile(camU, out.camera.camZ, tc.level);
        assert.ok(
          out.camera.camY >= surf.floorY + 0.55,
          `Camera dipped too close/under stairs on ${tc.level} at z=${z}, yaw=${yaw.toFixed(2)}: camY=${out.camera.camY.toFixed(2)} vs floorY=${surf.floorY.toFixed(2)}`
        );
        assert.ok(
          out.camera.camY <= surf.ceilingY - 0.22,
          `Camera clipped overhead ceiling/soffit on ${tc.level} at z=${z}, yaw=${yaw.toFixed(2)}: camY=${out.camera.camY.toFixed(2)} vs ceilingY=${surf.ceilingY.toFixed(2)}`
        );

        const headDist = Math.hypot(
          out.camera.camX - st.wizardX,
          out.camera.camY - (st.wizardY + 1.66),
          out.camera.camZ - st.wizardZ
        );
        assert.ok(
          headDist >= 0.88,
          `Camera penetrated Odysseus head clearance on ${tc.level} at z=${z}, yaw=${yaw.toFixed(2)}: headDist=${headDist.toFixed(2)}m`
        );
      }
    }
  }

  // 2. Mid-landing tight corners across 16 yaw angles — never clips inside hat/beard
  const cornerSpots: Array<[number, number, 'stairs-lower' | 'stairs-upper']> = [
    [HALL_STAIR_FLIGHT1_MIN_X, 2.92, 'stairs-lower'],
    [HALL_STAIR_FLIGHT2_MAX_X, 2.92, 'stairs-upper'],
  ];
  for (const [cx, cz, lvl] of cornerSpots) {
    for (let i = 0; i < 16; i++) {
      const yaw = (i / 16) * Math.PI * 2 - Math.PI;
      const st = createGreatHallNavigationState();
      st.floorLevel = lvl;
      st.stairSide = 1;
      const clamped = clampToGreatHallWalkable(cx, cz, lvl, 1);
      st.wizardX = clamped.x;
      st.wizardZ = clamped.z;
      st.wizardY = clamped.y;
      st.targetWizardX = clamped.x;
      st.targetWizardZ = clamped.z;
      st.gazeYaw = yaw;
      st.targetGazeYaw = yaw;
      st.camFollowDistSmoothed = 2.6;

      const out = stepGreatHallState(st, 1 / 60);
      const headDist = Math.hypot(
        out.camera.camX - st.wizardX,
        out.camera.camY - (st.wizardY + 1.66),
        out.camera.camZ - st.wizardZ
      );
      assert.ok(
        headDist >= 0.88,
        `Corner camera at (${cx}, ${cz}) yaw=${yaw.toFixed(2)} breached head clearance: ${headDist.toFixed(2)}m`
      );
    }
  }

  // 3. Smooth follow-distance damping when stepping across main -> stairs-lower (zero abrupt >0.5m single-frame zoom snap)
  const dampState = createGreatHallNavigationState();
  dampState.wizardX = 6.5;
  dampState.wizardZ = -5.9;
  dampState.targetWizardX = 6.5;
  dampState.targetWizardZ = -5.9;
  stepGreatHallState(dampState, 1 / 60);
  const distBefore = dampState.camFollowDistSmoothed ?? 0;

  dampState.floorLevel = 'stairs-lower';
  dampState.stairSide = 1;
  dampState.wizardX = 8.4;
  dampState.targetWizardX = 8.4;
  stepGreatHallState(dampState, 1 / 60);
  const singleFrameDrop = distBefore - (dampState.camFollowDistSmoothed ?? distBefore);
  assert.ok(
    singleFrameDrop > 0 && singleFrameDrop < 0.35,
    `Follow distance should damp smoothly on stair entry, got single-frame drop=${singleFrameDrop.toFixed(3)}m`
  );

  // 4. Gentle follow-yaw assist on stairs aligns while walking, and immediately yields to manual look input
  const assistState = createGreatHallNavigationState();
  assistState.floorLevel = 'stairs-lower';
  assistState.stairSide = 1;
  assistState.wizardX = 8.66;
  assistState.wizardZ = -2.2;
  assistState.wizardY = clampToGreatHallWalkable(8.66, -2.2, 'stairs-lower', 1).y;
  assistState.targetWizardX = 8.66;
  assistState.targetWizardZ = -2.2;
  assistState.gazeYaw = Math.PI * 0.72; // slightly off-axis from climbing south (PI)
  assistState.targetGazeYaw = Math.PI * 0.72;
  assistState.manualLookIdleSec = 1.0;

  const initialYawErr = Math.abs(Math.PI - assistState.gazeYaw);
  for (let k = 0; k < 25; k++) {
    // Walk forward along current facing (which advances south up Flight 1)
    applyGreatHallStickMove(assistState, 0, 1, 1 / 60, null);
    stepGreatHallState(assistState, 1 / 60);
  }
  const afterAssistErr = Math.abs(Math.PI - assistState.gazeYaw);
  assert.ok(
    afterAssistErr < initialYawErr - 0.04,
    `Stairwell follow-yaw assist should gently align camera toward climb direction (before=${initialYawErr.toFixed(3)}, after=${afterAssistErr.toFixed(3)})`
  );

  // Manual drag immediately resets idle timer so user has full uncontested 360° camera control
  applyGreatHallLookDelta(assistState, 0.3, 0);
  assert.equal(assistState.manualLookIdleSec, 0, 'Manual camera look must immediately pause stairwell follow-yaw assist');
});

test('Staircase entry arch has zero gable intrusion, gallery floors butt-joint without Z-fighting, and stairwell ground floor covers undercroft', () => {
  const ENTRY_CX = -5.9;
  const ENTRY_HALF_W = 1.16;
  const ENTRY_SPRING_Y = 3.68;
  const ENTRY_APEX_Y = 5.62;
  const ENTRY_RISE = ENTRY_APEX_Y - ENTRY_SPRING_Y;

  const entryArchYAtAbsDz = (absDz: number): number => {
    if (absDz >= ENTRY_HALF_W) return ENTRY_SPRING_Y;
    // Invert quadratic Bezier x(t) = (1-t)^2*hw + 2(1-t)t*(0.62*hw) monotonically via binary search
    let lo = 0;
    let hi = 1;
    for (let it = 0; it < 20; it++) {
      const mid = (lo + hi) * 0.5;
      const u = 1 - mid;
      const x = u * u * ENTRY_HALF_W + 2 * u * mid * (ENTRY_HALF_W * 0.62);
      if (x > absDz) lo = mid;
      else hi = mid;
    }
    const t = (lo + hi) * 0.5;
    const u = 1 - t;
    return u * u * ENTRY_SPRING_Y + 2 * u * t * (ENTRY_SPRING_Y + ENTRY_RISE * 0.72) + t * t * ENTRY_APEX_Y;
  };

  for (const lowPoly of [false, true]) {
    // 1. Bay gallery floor must butt-joint at exact ±3.20m (`width <= 6.401m`, ZERO 4cm Z-fighting overlap!)
    const tracery = createOrnateGothicBayTraceryGeometries(lowPoly);
    tracery.galleryFloorGeo.computeBoundingBox();
    const gfb = tracery.galleryFloorGeo.boundingBox!;
    assert.ok(
      gfb.min.x >= -3.201 && gfb.max.x <= 3.201,
      `Gallery floor slab (lowPoly=${lowPoly}) must butt-joint cleanly at ±3.20m, got [${gfb.min.x.toFixed(3)}, ${gfb.max.x.toFixed(3)}]`
    );

    // 2. Staircase entry arch opening (`|x| in [6.9, 7.7], z around -5.9`) must have ZERO intruding gable/wall triangles!
    const stairMez = createVestibuleStairwayAndMezzanineGeometries(lowPoly);
    for (const [label, geo] of [
      ['trimStoneGeo', stairMez.trimStoneGeo],
      ['pierStoneGeo', stairMez.pierStoneGeo],
    ] as const) {
      const pos = geo.attributes.position;
      const idx = geo.index;
      const triCount = idx ? idx.count / 3 : pos.count / 3;
      let intrudingTris = 0;

      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

        const absXMin = Math.min(Math.abs(pos.getX(i0)), Math.abs(pos.getX(i1)), Math.abs(pos.getX(i2)));
        const absXMax = Math.max(Math.abs(pos.getX(i0)), Math.abs(pos.getX(i1)), Math.abs(pos.getX(i2)));
        if (absXMax < 6.92 || absXMin > 7.66) continue;

        const z0 = pos.getZ(i0), y0 = pos.getY(i0);
        const z1 = pos.getZ(i1), y1 = pos.getY(i1);
        const z2 = pos.getZ(i2), y2 = pos.getY(i2);

        const samples: Array<[number, number]> = [
          [(z0 + z1 + z2) / 3, (y0 + y1 + y2) / 3],
          [(z0 + z1) * 0.5, (y0 + y1) * 0.5],
          [(z1 + z2) * 0.5, (y1 + y2) * 0.5],
          [(z2 + z0) * 0.5, (y2 + y0) * 0.5],
        ];
        for (const [sz, sy] of samples) {
          const absDz = Math.abs(sz - ENTRY_CX);
          // Clear of the carved jamb column abacus lip (`0.16m` flare at `springY`, matching portal test)
          if (absDz < ENTRY_HALF_W - 0.16 && sy > 0.15 && sy < entryArchYAtAbsDz(absDz) - 0.06) {
            intrudingTris++;
            break;
          }
        }
      }

      assert.equal(
        intrudingTris,
        0,
        `Staircase ${label} (lowPoly=${lowPoly}) must have ZERO triangles intruding inside the pointed entry arch (found ${intrudingTris})`
      );
    }

    // 3. `lowerEndSeal` (`galleryInteriorGeo` around z = -8.20) must have ZERO coplanar faces at y = 8.40m!
    {
      const pos = stairMez.galleryInteriorGeo.attributes.position;
      const idx = stairMez.galleryInteriorGeo.index;
      const triCount = idx ? idx.count / 3 : pos.count / 3;
      let coplanarSeamTris = 0;
      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        const y0 = pos.getY(i0), y1 = pos.getY(i1), y2 = pos.getY(i2);
        const zMid = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
        const absXMid = Math.abs((pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3);
        if (
          absXMid >= 7.45 &&
          absXMid <= 11.95 &&
          zMid >= -8.42 &&
          zMid <= -7.98 &&
          Math.abs(y0 - HALL_GALLERY_FLOOR_Y) < 0.02 &&
          Math.abs(y1 - HALL_GALLERY_FLOOR_Y) < 0.02 &&
          Math.abs(y2 - HALL_GALLERY_FLOOR_Y) < 0.02
        ) {
          coplanarSeamTris++;
        }
      }
      assert.equal(
        coplanarSeamTris,
        0,
        `Stairwell galleryInteriorGeo (lowPoly=${lowPoly}) must have ZERO coplanar triangles at y=8.40m across z=-8.20 (found ${coplanarSeamTris})`
      );
    }

    // 4. Ground flagstone floor must span past Z_START (-4.55m) across the entire stairwell footprint (ZERO dark void!)
    {
      const pos = stairMez.flagstoneFloorGeo.attributes.position;
      let maxGroundZ = -Infinity;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) >= -0.05 && pos.getY(i) <= 0.05 && Math.abs(pos.getX(i)) >= 10.2) {
          maxGroundZ = Math.max(maxGroundZ, pos.getZ(i));
        }
      }
      assert.ok(
        maxGroundZ >= 3.5,
        `Stairwell ground flagstones (lowPoly=${lowPoly}) must cover the Flight 2 undercroft footprint (maxGroundZ=${maxGroundZ.toFixed(2)})`
      );
    }

    tracery.stoneGeo.dispose();
    tracery.warmRecessGeo.dispose();
    tracery.filigreePanelGeo.dispose();
    tracery.darkGalleryBackGeo.dispose();
    tracery.galleryFloorGeo.dispose();
    stairMez.pierStoneGeo.dispose();
    stairMez.trimStoneGeo.dispose();
    stairMez.foliateCapGeo.dispose();
    stairMez.flagstoneFloorGeo.dispose();
    stairMez.wornStairTreadGeo.dispose();
    stairMez.galleryInteriorGeo.dispose();
    stairMez.brassGeo.dispose();
    stairMez.ironGeo.dispose();
    stairMez.waxGeo.dispose();
    stairMez.flameGeo.dispose();
  }
});

test('Central Great Hall monument circle faces strictly radially outward, keeps interior & inter-statue gaps freely walkable, and deflects smoothly around each plinth', () => {
  // 1. Dead center of the 4 portal bays (`z = -21.0m`), medallion stays comfortably inside nave floor width
  assert.equal(HALL_MONUMENT_CENTER_X, 0);
  assert.equal(HALL_MONUMENT_CENTER_Z, -21.0);
  assert.ok(
    HALL_MONUMENT_FLOOR_OUTER_RADIUS_M < HALL_NAVE_HALF_WIDTH_X - 1.0,
    'Circular floor medallion must fit well inside the nave flagstones with clear flanking aisles'
  );
  assert.equal(GREAT_HALL_CENTRAL_MONUMENTS.length, 3);

  // 2. Every monument stands on `R = HALL_MONUMENT_RING_RADIUS_M` and faces strictly radially OUTWARD
  for (const mon of GREAT_HALL_CENTRAL_MONUMENTS) {
    const rx = mon.x - HALL_MONUMENT_CENTER_X;
    const rz = mon.z - HALL_MONUMENT_CENTER_Z;
    const distFromCenter = Math.hypot(rx, rz);
    assert.ok(
      Math.abs(distFromCenter - HALL_MONUMENT_RING_RADIUS_M) < 1e-6,
      `${mon.label} must sit exactly on R=${HALL_MONUMENT_RING_RADIUS_M}m (got ${distFromCenter})`
    );
    // Native statue forward is `+Z`, rotated by `rotation.y = facingYawRad` -> `(sin(yaw), cos(yaw))`
    const fwdX = Math.sin(mon.facingYawRad);
    const fwdZ = Math.cos(mon.facingYawRad);
    const outwardDot = (rx * fwdX + rz * fwdZ) / distFromCenter;
    assert.ok(
      outwardDot > 0.9999,
      `${mon.label} must face strictly radially outward from the ring center (dot=${outwardDot})`
    );
    assert.equal(mon.targetH, 3.1);
  }

  // 3. Interior center over the compass star `(0, -21.0)` and interior ring (`r <= 1.2m`) are completely unobstructed
  for (const [ix, iz] of [
    [HALL_MONUMENT_CENTER_X, HALL_MONUMENT_CENTER_Z],
    [HALL_MONUMENT_CENTER_X + 0.9, HALL_MONUMENT_CENTER_Z],
    [HALL_MONUMENT_CENTER_X - 0.9, HALL_MONUMENT_CENTER_Z],
    [HALL_MONUMENT_CENTER_X, HALL_MONUMENT_CENTER_Z + 1.0],
    [HALL_MONUMENT_CENTER_X, HALL_MONUMENT_CENTER_Z - 1.0],
  ]) {
    const clamped = clampToGreatHallFloor(ix, iz);
    assert.ok(
      Math.hypot(clamped.x - ix, clamped.z - iz) < 1e-6,
      `Interior point (${ix}, ${iz}) must be freely walkable without deflection`
    );
  }

  // 4. Midpoints between EVERY pair of adjacent monuments (all 3 walk-through gateways!) are freely walkable
  for (let i = 0; i < GREAT_HALL_CENTRAL_MONUMENTS.length; i++) {
    const a = GREAT_HALL_CENTRAL_MONUMENTS[i];
    const b = GREAT_HALL_CENTRAL_MONUMENTS[(i + 1) % GREAT_HALL_CENTRAL_MONUMENTS.length];
    const clearGap = Math.hypot(a.x - b.x, a.z - b.z) - (a.collisionRadiusM + b.collisionRadiusM);
    assert.ok(
      clearGap >= 2.0,
      `Walk-through gap between ${a.label} and ${b.label} must be >= 2.0m wide (got ${clearGap.toFixed(2)}m)`
    );
    // Test walking radially straight through the gap midpoint from outside to inside
    const midX = (a.x + b.x) * 0.5;
    const midZ = (a.z + b.z) * 0.5;
    const clampedMid = clampToGreatHallFloor(midX, midZ);
    assert.ok(
      Math.hypot(clampedMid.x - midX, clampedMid.z - midZ) < 1e-6,
      `Gateway midpoint between ${a.label} and ${b.label} must be completely unobstructed`
    );
  }

  // 5. Outer nave aisles beside left & right portals remain freely walkable
  for (const side of [-1, 1]) {
    const aisleX = side * 4.5;
    const aisleZ = HALL_MONUMENT_CENTER_Z;
    const clamped = clampToGreatHallFloor(aisleX, aisleZ);
    assert.ok(
      Math.hypot(clamped.x - aisleX, clamped.z - aisleZ) < 1e-6,
      `Outer aisle (${aisleX}, ${aisleZ}) must stay clear of monument plinths`
    );
  }

  // 6. Solid per-plinth collision blocks clipping into any marble plinth AND glides around dead-center approach
  for (const mon of GREAT_HALL_CENTRAL_MONUMENTS) {
    const inside = clampToGreatHallFloor(mon.x + 0.25, mon.z - 0.15);
    const dist = Math.hypot(inside.x - mon.x, inside.z - mon.z);
    assert.ok(
      dist >= HALL_MONUMENT_PLINTH_COLLISION_RADIUS_M - 1e-4,
      `Player must be pushed strictly outside ${mon.label}'s plinth (dist=${dist.toFixed(3)})`
    );
  }
  const alK = GREAT_HALL_CENTRAL_MONUMENTS.find((m) => m.key === 'alKhwarizmi')!;
  const headOn = clampToGreatHallFloor(alK.x, alK.z + 0.85);
  assert.ok(
    Math.abs(headOn.x - alK.x) > 0.05,
    'Head-on centerline contact with Al-Khwarizmi plinth must apply gentle shoulder-slide so straight-aisle travel never snags'
  );
  assert.ok(
    Math.hypot(headOn.x - alK.x, headOn.z - alK.z) >= alK.collisionRadiusM - 1e-4,
    'Shoulder-slide must still maintain exact plinth collision radius'
  );

  // 7. Auto-walk goal steering curves smoothly around Al-Khwarizmi when navigating from ring center to CS & Math
  const csSteer = steerGoalAroundCentralMonuments(0, -20.6, 0, -27.0);
  assert.ok(
    Math.abs(csSteer.x - alK.x) > alK.collisionRadiusM + 0.2,
    `Goal walk from ring center to CS & Math must steer clear of Al-Khwarizmi's plinth (got x=${csSteer.x.toFixed(2)})`
  );
  // Open front gateway walk from spawn to ring center (`ElecEng & CompEng`) stays dead straight along x = 0
  const centerSteer = steerGoalAroundCentralMonuments(0, -5.6, 0, -20.6);
  assert.equal(centerSteer.x, 0);
  assert.equal(centerSteer.z, -20.6);
});

test('Stair treads sculpt realistic 3D concave center wear hollows above risers and all stairwell stonework uses non-twisted world-metric UVs on both left and right sides', () => {
  for (const lowPoly of [false, true]) {
    const stairMez = createVestibuleStairwayAndMezzanineGeometries(lowPoly);

    // 1. Verify sculpted 3D concave center foot-wear hollows on Left & Right, Flight 1 & Flight 2
    {
      const pos = stairMez.wornStairTreadGeo.attributes.position;
      const flights: Array<{
        label: string;
        sideSign: -1 | 1;
        minU: number;
        maxU: number;
        topY: number;
        zCenter: number;
      }> = [
        { label: 'Left Flight 1 step 10', sideSign: -1, minU: 7.66, maxU: 9.60, topY: 2.20, zCenter: -1.40 },
        { label: 'Right Flight 1 step 10', sideSign: 1, minU: 7.66, maxU: 9.60, topY: 2.20, zCenter: -1.40 },
        { label: 'Left Flight 2 step 10', sideSign: -1, minU: 9.86, maxU: 11.84, topY: 6.40, zCenter: -1.40 },
        { label: 'Right Flight 2 step 10', sideSign: 1, minU: 9.86, maxU: 11.84, topY: 6.40, zCenter: -1.40 },
      ];

      for (const fl of flights) {
        const flightCenterU = (fl.minU + fl.maxU) * 0.5;
        let outerMaxY = -Infinity;
        let centerMinY = Infinity;
        let matchedTopVerts = 0;

        for (let vi = 0; vi < pos.count; vi++) {
          const vx = pos.getX(vi);
          const vy = pos.getY(vi);
          const vz = pos.getZ(vi);
          if (Math.sign(vx) !== fl.sideSign) continue;
          const u = Math.abs(vx);
          if (u < fl.minU - 0.01 || u > fl.maxU + 0.01) continue;
          if (Math.abs(vz - fl.zCenter) > 0.17) continue;
          // Top tread surface vertices sit strictly above the bottom underside (`topY - 0.045`)
          if (vy <= fl.topY - 0.045 || vy > fl.topY + 0.005) continue;

          matchedTopVerts++;
          const du = Math.abs(u - flightCenterU);
          if (du > 0.72) {
            outerMaxY = Math.max(outerMaxY, vy);
          } else if (du < 0.25) {
            centerMinY = Math.min(centerMinY, vy);
          }
        }

        assert.ok(
          matchedTopVerts >= 24,
          `${fl.label} (lowPoly=${lowPoly}) must be subdivided to sculpt concave center wear (found ${matchedTopVerts} top verts)`
        );
        const wearDipM = outerMaxY - centerMinY;
        assert.ok(
          wearDipM >= 0.014 && wearDipM <= 0.036,
          `${fl.label} (lowPoly=${lowPoly}) center wear dip must be 1.4–3.6cm below unworn edges (got ${(wearDipM * 100).toFixed(2)}cm)`
        );
        const riserTopY = fl.topY - 0.066;
        assert.ok(
          centerMinY > riserTopY + 0.025,
          `${fl.label} (lowPoly=${lowPoly}) sculpted center hollow (${centerMinY.toFixed(4)}m) must clear masonry riser top (${riserTopY.toFixed(4)}m)`
        );
      }

      // Every non-degenerate triangle on wornStairTreadGeo (top tread, rounded front bullnose, underside, caps)
      // must have outward geometric winding agreeing with its vertex normals (ZERO back-face culled bullnoses!)
      const norm = stairMez.wornStairTreadGeo.attributes.normal;
      assert.ok(norm, 'wornStairTreadGeo must have explicit vertex normals');
      let invertedTris = 0;
      for (let i = 0; i < pos.count; i += 3) {
        const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
        const bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1);
        const cx = pos.getX(i + 2), cy = pos.getY(i + 2), cz = pos.getZ(i + 2);
        const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
        const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
        const gx = e1y * e2z - e1z * e2y;
        const gy = e1z * e2x - e1x * e2z;
        const gz = e1x * e2y - e1y * e2x;
        const area2 = Math.hypot(gx, gy, gz);
        if (area2 < 1e-7) continue;
        const vx = norm.getX(i) + norm.getX(i + 1) + norm.getX(i + 2);
        const vy = norm.getY(i) + norm.getY(i + 1) + norm.getY(i + 2);
        const vz = norm.getZ(i) + norm.getZ(i + 1) + norm.getZ(i + 2);
        if (gx * vx + gy * vy + gz * vz <= 0) invertedTris++;
      }
      assert.equal(
        invertedTris,
        0,
        `wornStairTreadGeo (lowPoly=${lowPoly}) must have ZERO back-face inverted triangles (found ${invertedTris})`
      );
    }

    // 2. Verify non-twisted, world-metric stonework UVs on BOTH left (`x < -1`) and right (`x > +1`) sides
    //    Catches both UV-swapped winding regressions (diagonal 45° chevrons) and unscaled BoxGeometry stretches!
    for (const [label, geo] of [
      ['pierStoneGeo', stairMez.pierStoneGeo],
      ['galleryInteriorGeo', stairMez.galleryInteriorGeo],
    ] as const) {
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      assert.ok(uv, `${label} must carry UV coordinates`);
      const idx = geo.index;
      const triCount = idx ? idx.count / 3 : pos.count / 3;

      const stats = {
        left: { count: 0, sumDensity: 0, maxEdgeRatio: 0 },
        right: { count: 0, sumDensity: 0, maxEdgeRatio: 0 },
      };

      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

        const x0 = pos.getX(i0), y0 = pos.getY(i0), z0 = pos.getZ(i0);
        const x1 = pos.getX(i1), y1 = pos.getY(i1), z1 = pos.getZ(i1);
        const x2 = pos.getX(i2), y2 = pos.getY(i2), z2 = pos.getZ(i2);
        const u0 = uv.getX(i0), v0 = uv.getY(i0);
        const u1 = uv.getX(i1), v1 = uv.getY(i1);
        const u2 = uv.getX(i2), v2 = uv.getY(i2);

        assert.ok(
          Number.isFinite(u0) && Number.isFinite(v0) &&
            Number.isFinite(u1) && Number.isFinite(v1) &&
            Number.isFinite(u2) && Number.isFinite(v2),
          `${label} contains non-finite UV coordinates`
        );

        const ex1 = x1 - x0, ey1 = y1 - y0, ez1 = z1 - z0;
        const ex2 = x2 - x0, ey2 = y2 - y0, ez2 = z2 - z0;
        const area3D = 0.5 * Math.hypot(ey1 * ez2 - ez1 * ey2, ez1 * ex2 - ex1 * ez2, ex1 * ey2 - ey1 * ex2);
        if (area3D < 0.02) continue;

        const uvArea = 0.5 * Math.abs((u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0));
        const density = Math.sqrt(uvArea / area3D);
        assert.ok(
          density >= STONE_TILES_PER_METER * 0.45 && density <= STONE_TILES_PER_METER * 1.45,
          `${label} (lowPoly=${lowPoly}) triangle ${t} has stretched/squashed UV density ${density.toFixed(4)} vs target ${STONE_TILES_PER_METER.toFixed(4)}`
        );

        let triMaxEdgeRatio = 0;
        const pairs: Array<[number, number, number, number, number, number, number, number, number, number]> = [
          [x0, y0, z0, u0, v0, x1, y1, z1, u1, v1],
          [x1, y1, z1, u1, v1, x2, y2, z2, u2, v2],
          [x2, y2, z2, u2, v2, x0, y0, z0, u0, v0],
        ];
        for (const [ax, ay, az, au, av, bx, by, bz, bu, bv] of pairs) {
          const len3D = Math.hypot(bx - ax, by - ay, bz - az);
          if (len3D < 0.15) continue;
          const lenUV = Math.hypot(bu - au, bv - av);
          const ratio = lenUV / len3D;
          triMaxEdgeRatio = Math.max(triMaxEdgeRatio, ratio);
          assert.ok(
            ratio <= STONE_TILES_PER_METER * 1.55,
            `${label} (lowPoly=${lowPoly}) triangle ${t} has twisted/swapped UV edge ratio ${ratio.toFixed(4)} (len3D=${len3D.toFixed(2)}m, lenUV=${lenUV.toFixed(3)})`
          );
        }

        const cx = (x0 + x1 + x2) / 3;
        if (cx < -1) {
          stats.left.count++;
          stats.left.sumDensity += density;
          stats.left.maxEdgeRatio = Math.max(stats.left.maxEdgeRatio, triMaxEdgeRatio);
        } else if (cx > 1) {
          stats.right.count++;
          stats.right.sumDensity += density;
          stats.right.maxEdgeRatio = Math.max(stats.right.maxEdgeRatio, triMaxEdgeRatio);
        }
      }

      assert.ok(stats.left.count > 20 && stats.right.count > 20, `${label} must span both left & right stairwells`);
      const leftMean = stats.left.sumDensity / stats.left.count;
      const rightMean = stats.right.sumDensity / stats.right.count;
      assert.ok(
        Math.abs(leftMean - rightMean) / rightMean < 0.05,
        `${label} (lowPoly=${lowPoly}) left/right UV density must match symmetrically (left=${leftMean.toFixed(4)}, right=${rightMean.toFixed(4)})`
      );
    }

    stairMez.pierStoneGeo.dispose();
    stairMez.trimStoneGeo.dispose();
    stairMez.foliateCapGeo.dispose();
    stairMez.flagstoneFloorGeo.dispose();
    stairMez.wornStairTreadGeo.dispose();
    stairMez.galleryInteriorGeo.dispose();
    stairMez.brassGeo.dispose();
    stairMez.ironGeo.dispose();
    stairMez.waxGeo.dispose();
    stairMez.flameGeo.dispose();
  }
});

test('Odysseus can never walk through or clip any stairwell banister, central spine wall, or newel post on either left or right staircase', () => {
  // Exact 3D obstacle footprints from `createVestibuleStairwayAndMezzanineGeometries` (local u = |x|, z):
  //   • Newel Post #1 (Flight 1 inner bottom): (7.73, -4.65), cap half-width 0.17m
  //   • Newel Post #2 (Flight 1 spine bottom): (9.73, -4.65), cap half-width 0.17m
  //   • Newel Post #3 (Mid-Landing spine post & Flight 2 banister end): (9.73, +1.85), cap half-width 0.17m
  //   • Newel Post #4 (Upper Flight 2 top / Overlook drop-rail corner): (9.73, -4.65), cap half-width 0.17m
  //   • Central dividing spine & Flight 2 sloped balustrade: u in [9.60..9.92], z in [-4.55..+1.75]
  //   • Upper Overlook drop rail: u in [9.52..9.76], z in [-4.51..+3.47]
  const MIN_CAP_CLEARANCE = 0.50; // Strict minimum clear air outside every 0.34m stone newel cap

  for (const side of [-1, 1] as const) {
    // 1. Dense sweep across the mid-landing (`z = 1.40 .. 2.95`, `u = 8.20 .. 11.30`) on BOTH `stairs-lower` and `stairs-upper`
    for (const lvl of ['stairs-lower', 'stairs-upper'] as const) {
      for (let uz = 1.40; uz <= 2.95; uz += 0.10) {
        for (let uu = 8.20; uu <= 11.30; uu += 0.12) {
          const res = clampToGreatHallWalkable(side * uu, uz, lvl, side);
          const uOut = Math.abs(res.x);
          const zOut = res.z;

          // Must NEVER land inside or within 0.50m of the Mid-Landing Newel Post cap (9.73 ± 0.17, 1.85 ± 0.17)
          const dxCap = Math.max(0, Math.abs(uOut - 9.73) - 0.17);
          const dzCap = Math.max(0, Math.abs(zOut - 1.85) - 0.17);
          const capDist = Math.hypot(dxCap, dzCap);
          assert.ok(
            capDist >= MIN_CAP_CLEARANCE - 1e-4,
            `Mid-landing (${lvl}, side=${side}) clipped mid-landing newel post from (${uu.toFixed(2)}, ${uz.toFixed(2)}) -> (${uOut.toFixed(2)}, ${zOut.toFixed(2)}), capDist=${capDist.toFixed(3)}m`
          );

          // Must NEVER overlap the Flight 2 sloped banister / central spine (`z <= 1.75`, `u in (9.02, 10.44)`)
          if (zOut <= 1.75 + 1e-4) {
            assert.ok(
              uOut <= HALL_STAIR_FLIGHT1_MAX_X + 1e-4 || uOut >= HALL_STAIR_FLIGHT2_MIN_X - 1e-4,
              `Stair banister/spine breached at (${uOut.toFixed(2)}, ${zOut.toFixed(2)}) on ${lvl}`
            );
          }
        }
      }
    }

    // 2. Dense sweep across the lower entry landing (`stairs-lower`, `z = -6.6 .. -4.2`, `u = 6.8 .. 10.2`)
    for (let uz = -6.6; uz <= -4.2; uz += 0.12) {
      for (let uu = 6.8; uu <= 10.2; uu += 0.14) {
        const res = clampToGreatHallWalkable(side * uu, uz, 'stairs-lower', side);
        const uOut = Math.abs(res.x);
        const zOut = res.z;
        // Clear of lower inner newel post (7.73, -4.65) and lower spine newel post (9.73, -4.65)
        const dInner = Math.hypot(Math.max(0, Math.abs(uOut - 7.73) - 0.17), Math.max(0, Math.abs(zOut - -4.65) - 0.17));
        const dSpine = Math.hypot(Math.max(0, Math.abs(uOut - 9.73) - 0.17), Math.max(0, Math.abs(zOut - -4.65) - 0.17));
        assert.ok(
          dInner >= 0.39,
          `Lower inner newel post clipped at (${uOut.toFixed(2)}, ${zOut.toFixed(2)}), dist=${dInner.toFixed(3)}m`
        );
        assert.ok(
          dSpine >= MIN_CAP_CLEARANCE - 1e-4,
          `Lower spine newel post clipped at (${uOut.toFixed(2)}, ${zOut.toFixed(2)}), dist=${dSpine.toFixed(3)}m`
        );
      }
    }

    // 3. Dense sweep across the 2nd-level upper arrival terrace & top of Flight 2 (`stairs-upper` & `gallery`)
    for (const lvl of ['stairs-upper', 'gallery'] as const) {
      for (let uz = -6.2; uz <= -3.8; uz += 0.12) {
        for (let uu = 8.6; uu <= 11.2; uu += 0.12) {
          const res = clampToGreatHallWalkable(side * uu, uz, lvl, lvl === 'stairs-upper' ? side : 0);
          const uOut = Math.abs(res.x);
          const zOut = res.z;
          const dTopNewel = Math.hypot(
            Math.max(0, Math.abs(uOut - 9.73) - 0.17),
            Math.max(0, Math.abs(zOut - -4.65) - 0.17)
          );
          assert.ok(
            dTopNewel >= MIN_CAP_CLEARANCE - 1e-4,
            `Upper Flight 2 top newel post (${lvl}, side=${side}) clipped at (${uOut.toFixed(2)}, ${zOut.toFixed(2)}), dist=${dTopNewel.toFixed(3)}m`
          );
          if (zOut >= -4.55 - 1e-4) {
            assert.ok(
              uOut <= 9.02 + 1e-4 || uOut >= HALL_STAIR_FLIGHT2_MIN_X - 1e-4,
              `Upper overlook drop-rail / Flight 2 banister breached at (${uOut.toFixed(2)}, ${zOut.toFixed(2)}) on ${lvl}`
            );
          }
        }
      }
    }

    // 4. Simulate holding stick straight sideways from the top of Flight 1 (`u = 8.80, z = 1.90`) toward the mid-landing banister:
    //    Odysseus must NEVER clip the newel post or Flight 2 banister on any frame — he must clear `z >= 2.60` before crossing!
    const st = createGreatHallNavigationState();
    st.floorLevel = 'stairs-lower';
    st.stairSide = side;
    st.wizardX = side * 8.80;
    st.wizardZ = 1.90;
    st.wizardY = HALL_STAIR_MID_Y;
    st.targetWizardX = st.wizardX;
    st.targetWizardZ = st.wizardZ;
    // Face directly toward the mid-landing banister (+u)
    st.gazeYaw = side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5;
    st.targetGazeYaw = st.gazeYaw;
    for (let step = 0; step < 60; step++) {
      applyGreatHallStickMove(st, 0, 1, 1 / 60, null);
      stepGreatHallState(st, 1 / 60);
      const uNow = Math.abs(st.wizardX);
      const zNow = st.wizardZ;
      const capDist = Math.hypot(
        Math.max(0, Math.abs(uNow - 9.73) - 0.17),
        Math.max(0, Math.abs(zNow - 1.85) - 0.17)
      );
      assert.ok(
        capDist >= MIN_CAP_CLEARANCE - 1e-4,
        `Frame ${step} walking into mid-landing banister (side=${side}) clipped newel post at (${uNow.toFixed(3)}, ${zNow.toFixed(3)}), capDist=${capDist.toFixed(3)}m`
      );
      if (zNow < 2.60 - 1e-4) {
        assert.ok(
          uNow <= HALL_STAIR_FLIGHT1_MAX_X + 1e-4 || uNow >= HALL_STAIR_FLIGHT2_MIN_X - 1e-4,
          `Frame ${step} breached mid-landing banister before clearing z>=2.60: (${uNow.toFixed(3)}, ${zNow.toFixed(3)})`
        );
      }
    }

    // 5. Mid-flight push straight into the central spine/banister (`z = 0.0`) must hold strictly at `u <= 9.02`
    const stMid = createGreatHallNavigationState();
    stMid.floorLevel = 'stairs-lower';
    stMid.stairSide = side;
    stMid.wizardX = side * 8.80;
    stMid.wizardZ = 0.0;
    stMid.wizardY = clampToGreatHallWalkable(stMid.wizardX, stMid.wizardZ, 'stairs-lower', side).y;
    stMid.targetWizardX = stMid.wizardX;
    stMid.targetWizardZ = stMid.wizardZ;
    stMid.gazeYaw = side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5;
    stMid.targetGazeYaw = stMid.gazeYaw;
    for (let step = 0; step < 60; step++) {
      applyGreatHallStickMove(stMid, 0, 1, 1 / 60, null);
      stepGreatHallState(stMid, 1 / 60);
      assert.ok(
        Math.abs(stMid.wizardX) <= HALL_STAIR_FLIGHT1_MAX_X + 1e-4,
        `Mid-flight push into central spine/banister (side=${side}) must hold u<=${HALL_STAIR_FLIGHT1_MAX_X}, got ${Math.abs(stMid.wizardX).toFixed(3)}`
      );
    }
  }
});

test('All 10 Stairwell Scientist Portraits match portraits.json, split 5 Left / 5 Right, face strictly inward, and use confirmed hero & pier scales', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const metaPath = path.resolve(process.cwd(), 'public', 'assets', 'models', 'portraits', 'portraits.json');
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as {
    frameSizeMeters: [number, number, number];
    portraits: Array<{ id: string; name: string; node: string }>;
  };

  assert.equal(GREAT_HALL_STAIRWELL_PORTRAITS.length, 10);
  const leftPortraits = GREAT_HALL_STAIRWELL_PORTRAITS.filter((p) => p.side === -1);
  const rightPortraits = GREAT_HALL_STAIRWELL_PORTRAITS.filter((p) => p.side === 1);
  assert.equal(leftPortraits.length, 5);
  assert.equal(rightPortraits.length, 5);

  const expectedNodes = new Set(meta.portraits.map((p) => p.node));
  const placedNodes = new Set<string>();
  const [frameW, frameH, frameD] = meta.frameSizeMeters;

  for (const p of GREAT_HALL_STAIRWELL_PORTRAITS) {
    assert.ok(expectedNodes.has(p.nodeName), `Portrait node ${p.nodeName} must exist in portraits.json`);
    assert.equal(placedNodes.has(p.nodeName), false, `Duplicate portrait node ${p.nodeName}`);
    placedNodes.add(p.nodeName);

    // Three.js Y-rotation maps native +Z front `(0, 0, 1)` to `(sin(ry), 0, cos(ry))` — must match inward wall normal!
    const fx = Math.sin(p.rotationY);
    const fz = Math.cos(p.rotationY);
    const dot = fx * p.wallNormalX + fz * p.wallNormalZ;
    assert.ok(
      dot > 0.9999,
      `Portrait ${p.nodeName} (${p.spotId}) must face strictly inward into stairwell (dot=${dot.toFixed(4)})`
    );

    const scaledW = frameW * p.scale;
    const scaledH = frameH * p.scale;
    const scaledD = frameD * p.scale;

    if (p.spotId === 'lower-entry-north') {
      assert.ok(
        p.scale >= 1.07 && p.scale <= 1.11,
        `Lower Entry hero spot ${p.spotId} (${p.nodeName}) should use ~1.08–1.10x hero scale, got ${p.scale}`
      );
    } else if (p.spotId === 'mid-landing-rear') {
      assert.ok(
        p.scale <= 0.88,
        `Mid-Landing Rear portrait ${p.nodeName} should be reduced below 0.88x, got ${p.scale}`
      );
      assert.ok(
        p.y + scaledH * 0.5 <= 7.85,
        `Mid-Landing Rear portrait ${p.nodeName} top (${(p.y + scaledH * 0.5).toFixed(2)}m) must clear the 8.16m overlook soffit`
      );
    } else if (p.spotId === 'mid-landing-inner') {
      assert.ok(
        p.scale <= 0.82,
        `Mid-Landing Inner portrait ${p.nodeName} should be reduced below 0.82x, got ${p.scale}`
      );
    } else if (p.spotId === 'flight1-spine') {
      assert.ok(
        p.scale <= 0.88,
        `Flight 1 Spine portrait ${p.nodeName} should stay refined (<= 0.88x), got ${p.scale}`
      );
    } else if (p.spotId === 'flight2-window-pier') {
      assert.ok(
        scaledW <= 1.35,
        `Window pier portrait ${p.nodeName} (${scaledW.toFixed(2)}m) must fit cleanly inside the 1.57m stone pier`
      );
      // Confirm >= 0.12m clear stone margin from both adjacent windows (`swFlight2A` maxZ = +0.37, `swMidLanding` minZ = +1.94)
      assert.ok(p.z - scaledW * 0.5 >= 0.37 + 0.12, `Window pier portrait ${p.nodeName} clears swFlight2A`);
      assert.ok(p.z + scaledW * 0.5 <= 1.94 - 0.12, `Window pier portrait ${p.nodeName} clears swMidLanding`);
    }

    // Strict sun-staff clearance check (`>= 0.60m` from the FRONT plane of every portrait frame so Odysseus's
    // right-hand sun-staff can NEVER pierce any stairwell painting!)
    const frontX = p.x + p.wallNormalX * scaledD;
    const frontZ = p.z + p.wallNormalZ * scaledD;
    const tangX = -p.wallNormalZ;
    const tangZ = p.wallNormalX;
    const nativeLevels: readonly ('stairs-lower' | 'stairs-upper')[] =
      p.spotId === 'lower-entry-north' || p.spotId === 'flight1-spine'
        ? ['stairs-lower']
        : p.spotId === 'flight2-window-pier'
          ? ['stairs-upper']
          : ['stairs-lower', 'stairs-upper'];

    for (const lvl of nativeLevels) {
      for (const s of [-0.45, -0.22, 0, 0.22, 0.45]) {
        const sampleX = frontX + tangX * scaledW * s;
        const sampleZ = frontZ + tangZ * scaledW * s;
        const clamped = clampToGreatHallWalkable(sampleX, sampleZ, lvl, p.side);
        const normalClearance =
          (clamped.x - frontX) * p.wallNormalX + (clamped.z - frontZ) * p.wallNormalZ;
        assert.ok(
          normalClearance >= 0.60 - 1e-4,
          `Portrait ${p.nodeName} (${p.spotId}, ${lvl}) front-of-frame staff clearance too tight: ${normalClearance.toFixed(3)}m < 0.60m`
        );
      }
    }
  }
  assert.equal(placedNodes.size, 10);
});

test('All 36 sculpted stairwell floating beeswax candles stay strictly outside Odysseus walkable bounds and build valid close-up 3D geometry', () => {
  assert.equal(GREAT_HALL_STAIRWELL_FLOATING_CANDLES.length, 36);
  assert.equal(GREAT_HALL_STAIRWELL_FLOATING_CANDLES.filter((c) => c.side === -1).length, 18);
  assert.equal(GREAT_HALL_STAIRWELL_FLOATING_CANDLES.filter((c) => c.side === 1).length, 18);

  const MIN_WALK_CLEARANCE_M = 0.45;
  for (const candle of GREAT_HALL_STAIRWELL_FLOATING_CANDLES) {
    // Attempt to walk Odysseus directly onto each floating candle's `(x, z)` on every walkable stair/gallery level
    // whose elevation band overlaps the candle (so a ground-floor candle at y=2.4m isn't compared 2D against the y=8.4m terrace above!)
    for (const lvl of ['stairs-lower', 'stairs-upper', 'gallery'] as const) {
      const clamped = clampToGreatHallWalkable(candle.x, candle.z, lvl, lvl === 'gallery' ? 0 : candle.side);
      const isNativeFloor =
        (candle.spotId === 'lower-entry-north' && lvl === 'stairs-lower') ||
        (candle.spotId === 'flight1-spine' && lvl === 'stairs-lower') ||
        (candle.spotId === 'mid-landing-rear' && (lvl === 'stairs-lower' || lvl === 'stairs-upper')) ||
        (candle.spotId === 'mid-landing-inner' && (lvl === 'stairs-lower' || lvl === 'stairs-upper')) ||
        (candle.spotId === 'flight2-window-pier' && lvl === 'stairs-upper');
      const verticalOverlap = candle.y >= clamped.y - 0.35 && candle.y <= clamped.y + 2.35;
      if (!isNativeFloor && !verticalOverlap) continue;
      const horizDist = Math.hypot(clamped.x - candle.x, clamped.z - candle.z);
      assert.ok(
        horizDist >= MIN_WALK_CLEARANCE_M - 1e-4,
        `Floating candle (${candle.spotId}, side=${candle.side}) at (${candle.x.toFixed(2)}, ${candle.y.toFixed(2)}, ${candle.z.toFixed(2)}) too close to walkable ${lvl} (y=${clamped.y.toFixed(2)}): dist=${horizDist.toFixed(3)}m`
      );
    }
  }

  // Verify all 3 sculpted beeswax candle-body variants (high-detail & low-poly) + curved braided wick build cleanly
  for (const lowPoly of [false, true]) {
    for (const variant of [0, 1, 2] as const) {
      const geo = createSculptedBeeswaxCandleBodyGeometry(variant, lowPoly);
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      assert.ok(pos.count > 250, `Candle body V${variant} (lowPoly=${lowPoly}) expected rich sculpted vertex count`);
      assert.equal(uv.count, pos.count);
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      assert.ok(bb.min.y >= -0.01 && bb.max.y >= 0.98 && bb.max.y <= 1.12, `Candle height bounds unexpected: [${bb.min.y}, ${bb.max.y}]`);
      // Sculpted wax drips protrude slightly beyond unit radius 1.0 radially in XZ
      const maxRadialExtent = Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z);
      assert.ok(maxRadialExtent > 1.10, `Sculpted wax drips should stand proud of the pillar (got ${maxRadialExtent.toFixed(3)})`);
      geo.dispose();
    }
    const { wickGeo, emberLocalPos } = createCurvedBraidedWickGeometry(lowPoly);
    assert.ok(wickGeo.attributes.position.count > 20);
    assert.ok(emberLocalPos.y > 0.025 && emberLocalPos.x > 0.002, 'Curved wick tip should rise and curl naturally');
    wickGeo.dispose();
  }
});

test('Freestanding Rear Rose Window Mezzanine Balcony support columns (±6.08m, +0.92m) block Odysseus from clipping into their stone bases', () => {
  for (const side of [-1, 1] as const) {
    const px = side * HALL_MEZZANINE_PIER_X_ABS;
    const pz = HALL_MEZZANINE_PIER_Z;

    // 1. Dense radial & rectangular sweep pushing directly toward the column base (`r_plinth = 0.42m`)
    for (let dx = -1.1; dx <= 1.1; dx += 0.14) {
      for (let dz = -1.1; dz <= 1.1; dz += 0.14) {
        const res = clampToGreatHallFloor(px + dx, pz + dz, true);
        const dist = Math.hypot(res.x - px, res.z - pz);
        assert.ok(
          dist >= HALL_MEZZANINE_PIER_COLLISION_RADIUS_M - 1e-4,
          `Mezzanine column (side=${side}) clipped at (${res.x.toFixed(3)}, ${res.z.toFixed(3)}), dist=${dist.toFixed(3)}m < ${HALL_MEZZANINE_PIER_COLLISION_RADIUS_M}m`
        );
      }
    }

    // 2. 60-frame continuous stick walk straight into the mezzanine column from the main hall nave
    const st = createGreatHallNavigationState();
    st.floorLevel = 'main';
    st.wizardX = side * 4.55;
    st.wizardZ = 0.92;
    st.targetWizardX = st.wizardX;
    st.targetWizardZ = st.wizardZ;
    st.gazeYaw = side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5;
    st.targetGazeYaw = st.gazeYaw;

    for (let frame = 0; frame < 60; frame++) {
      applyGreatHallStickMove(st, 0, 1, 1 / 60, null);
      stepGreatHallState(st, 1 / 60);
      const dist = Math.hypot(st.wizardX - px, st.wizardZ - pz);
      assert.ok(
        dist >= HALL_MEZZANINE_PIER_COLLISION_RADIUS_M - 1e-4,
        `Frame ${frame} walking into rear mezzanine pier (side=${side}) clipped: dist=${dist.toFixed(3)}m`
      );
    }
  }
});

test('Ornate Gothic Wall Sconce builder generates sleek straight-sided plaque, single S-scroll bar, scalloped chalice cup, beeswax candle, and curved-column saddle variant', () => {
  for (const lowPoly of [false, true]) {
    for (const curvedColumnMount of [false, true]) {
      const sc = createGothicWallSconceGeometries(lowPoly, curvedColumnMount);
      assert.ok(sc.ironGeo.attributes.position.count > 100, `Expected recessed bronze backplate + curved wick (lowPoly=${lowPoly})`);
      assert.ok(sc.brassGeo.attributes.position.count > 700, `Expected sculpted brass Gothic frame, trefoil, single S-scroll arm & scalloped chalice cup (lowPoly=${lowPoly})`);
      assert.ok(sc.waxGeo.attributes.position.count > 200, `Expected sculpted beeswax candle with 3D wax drips (lowPoly=${lowPoly})`);

      sc.ironGeo.computeBoundingBox();
      sc.brassGeo.computeBoundingBox();
      sc.waxGeo.computeBoundingBox();
      const ib = sc.ironGeo.boundingBox!;
      const bb = sc.brassGeo.boundingBox!;
      const wb = sc.waxGeo.boundingBox!;

      // Flat wall mount sits flush on `x = 0`; curved column mount adds recessed rear bronze saddle (`<= -0.020m`)
      if (curvedColumnMount) {
        assert.ok(ib.min.x <= -0.020, `Curved-column saddle pad should extend behind x=0, got min.x=${ib.min.x}`);
      } else {
        assert.ok(ib.min.x >= -0.005, `Iron backplate should mount flush on x=0, got min.x=${ib.min.x}`);
      }
      assert.ok(bb.min.x >= -0.005, `Brass trim should stay proud of x=0, got min.x=${bb.min.x}`);
      assert.ok(bb.max.x >= 0.28 && bb.max.x <= 0.34, `Scalloped chalice outward reach unexpected: max.x=${bb.max.x.toFixed(3)}`);
      // Sleek straight-sided pointed Gothic backplate proportions (~0.45m tall, ~0.146m wide)
      assert.ok(bb.max.y - bb.min.y >= 0.42 && bb.max.y - bb.min.y <= 0.50, `Gothic plaque height unexpected: ${(bb.max.y - bb.min.y).toFixed(3)}`);
      assert.ok(bb.max.z - bb.min.z >= 0.14 && bb.max.z - bb.min.z <= 0.20, `Scalloped cup / plaque width unexpected: ${(bb.max.z - bb.min.z).toFixed(3)}`);
      // Flame offset sits directly atop the sculpted beeswax pillar crater & curved wick
      assert.ok(Math.abs(sc.flameOffset.x - (wb.min.x + wb.max.x) * 0.5) < 0.02);
      assert.ok(sc.flameOffset.y >= wb.max.y - 0.02 && sc.flameOffset.y <= wb.max.y + 0.02);

      sc.ironGeo.dispose();
      sc.brassGeo.dispose();
      sc.waxGeo.dispose();
    }
  }
});

test('Sculpted Gothic Newel & Slender V-Saddle Gable Finials build outward normals, neutral stone AO, and mount across all 18 wall-clear cathedral locations', () => {
  for (const lowPoly of [false, true]) {
    // 1. Broad stepped-plinth balustrade newel finial (`photo-2.jpg` match)
    const newelGeo = createSculptedGothicFleuronFinialGeometry(lowPoly);
    const pos = newelGeo.attributes.position;
    const nrm = newelGeo.attributes.normal;
    const uv = newelGeo.attributes.uv;
    const col = newelGeo.attributes.color;
    assert.ok(pos && pos.count >= (lowPoly ? 1500 : 6000), `Expected sculpted newel finial vertices (lowPoly=${lowPoly}), got ${pos?.count}`);
    assert.equal(nrm.count, pos.count);
    assert.equal(uv.count, pos.count);
    assert.equal(col.count, pos.count);

    newelGeo.computeBoundingBox();
    const bb = newelGeo.boundingBox!;
    assert.ok(Math.abs(bb.min.y) < 1e-5, `Newel finial base should sit flush at y=0, got ${bb.min.y}`);
    assert.ok(Math.abs(bb.max.y - 1.0) < 1e-4, `Newel finial should normalize to height 1.0, got ${bb.max.y}`);
    assert.ok(Math.abs(bb.min.x + bb.max.x) < 1e-4 && Math.abs(bb.min.z + bb.max.z) < 1e-4);

    let vol6 = 0;
    for (let i = 0; i < pos.count; i += 3) {
      const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
      const bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1);
      const cx = pos.getX(i + 2), cy = pos.getY(i + 2), cz = pos.getZ(i + 2);
      vol6 += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
    }
    assert.ok(vol6 > 0.35, `Expected strictly positive CCW outward signed volume for newel finial, got ${vol6.toFixed(4)}`);
    for (let i = 0; i < nrm.count; i++) {
      assert.ok(Math.abs(Math.hypot(nrm.getX(i), nrm.getY(i), nrm.getZ(i)) - 1) < 1e-3);
      assert.ok(col.getX(i) >= 0.65 && col.getX(i) <= 1.04);
    }
    newelGeo.dispose();

    // 2. Slender gable finial with integrated V-saddle pedestal (`y = -0.18 .. 1.00`, zero rear overhang!)
    const gableGeo = createSculptedGothicGableFinialGeometry(lowPoly);
    const gPos = gableGeo.attributes.position;
    const gNrm = gableGeo.attributes.normal;
    assert.ok(gPos && gPos.count >= (lowPoly ? 1500 : 6000));
    gableGeo.computeBoundingBox();
    const gbb = gableGeo.boundingBox!;
    assert.ok(gbb.min.y <= -0.16 && gbb.min.y >= -0.20, `Gable V-saddle should extend down into apex, got min.y=${gbb.min.y}`);
    assert.ok(Math.abs(gbb.max.y - 1.0) < 1e-4);
    assert.ok(gbb.max.x <= 0.35 && gbb.max.z <= 0.35, `Gable finial leaves should remain sleek & narrow, got max=${gbb.max.x.toFixed(3)}`);
    let gVol6 = 0;
    for (let i = 0; i < gPos.count; i += 3) {
      const ax = gPos.getX(i), ay = gPos.getY(i), az = gPos.getZ(i);
      const bx = gPos.getX(i + 1), by = gPos.getY(i + 1), bz = gPos.getZ(i + 1);
      const cx = gPos.getX(i + 2), cy = gPos.getY(i + 2), cz = gPos.getZ(i + 2);
      gVol6 += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
    }
    assert.ok(gVol6 > 0.25, `Expected positive CCW outward volume for gable finial, got ${gVol6.toFixed(4)}`);
    for (let i = 0; i < gNrm.count; i++) {
      assert.ok(Math.abs(Math.hypot(gNrm.getX(i), gNrm.getY(i), gNrm.getZ(i)) - 1) < 1e-3);
    }
    gableGeo.dispose();
  }

  // Verify all 18 wall-clear finial anchors (8 open newel posts + 2 stairwell gables + 8 subject archway gables)
  const stairMez = createVestibuleStairwayAndMezzanineGeometries(false);
  assert.equal(stairMez.finialAnchors.length, 10, 'Expected 6 open stairwell newels + 2 outer mezzanine newels + 2 stairwell gables');
  const stairwellGables = stairMez.finialAnchors.filter((a) => a.kind === 'stairwell-gable');
  const newelPosts = stairMez.finialAnchors.filter((a) => a.kind === 'newel-post');
  assert.equal(stairwellGables.length, 2);
  assert.equal(newelPosts.length, 8);
  for (const g of stairwellGables) {
    assert.ok(Math.abs((g.rotationY ?? 0) - Math.PI * 0.5) < 1e-4, 'Stairwell gable V-saddle must align along Z gable plane');
  }
  for (const a of newelPosts) {
    // Zero finials on lower Flight 1 (`y < 2.0`) where walls clip!
    assert.ok(a.y >= 4.0, `Ground-level wall-adjacent posts must not spawn finials, got y=${a.y}`);
    // Zero finials on inner mezzanine candlestick posts (`±2.42, 0.90`)
    assert.ok(!(Math.abs(Math.abs(a.x) - 2.42) < 0.05 && Math.abs(a.z - 0.90) < 0.05));
    // Rear upper overlook newels clear `stairRearWall` (`z = 3.59`) by >= 0.25m
    assert.ok(a.z <= 3.34, `Rear overlook finial at z=${a.z} too close to rear wall (3.59m)`);
    // Outer mezzanine newels clear arcade wall (`|x| = 7.16`) by >= 0.25m
    if (Math.abs(a.z - 0.90) < 0.05) {
      assert.ok(Math.abs(a.x) <= 6.91, `Outer mezzanine finial at x=${a.x} too close to arcade wall (7.16m)`);
    }
  }
  stairMez.pierStoneGeo.dispose();
  stairMez.trimStoneGeo.dispose();
  stairMez.foliateCapGeo.dispose();
  stairMez.flagstoneFloorGeo.dispose();
  stairMez.wornStairTreadGeo.dispose();
  stairMez.galleryInteriorGeo.dispose();
  stairMez.brassGeo.dispose();
  stairMez.ironGeo.dispose();
  stairMez.waxGeo.dispose();
  stairMez.flameGeo.dispose();

  const bay = createOrnateGothicBayTraceryGeometries(false);
  assert.ok(bay.gableFinialLocalOffset.y >= 9.30 && bay.gableFinialLocalOffset.y <= 9.42);
  assert.ok(bay.gableFinialLocalOffset.heightM >= 0.72 && bay.gableFinialLocalOffset.heightM <= 0.84);
  assert.equal(stairMez.finialAnchors.length + GREAT_HALL_ARCHWAYS.length, 18);
  bay.stoneGeo.dispose();
  bay.filigreePanelGeo.dispose();
  bay.warmRecessGeo.dispose();
  bay.darkGalleryBackGeo.dispose();
  bay.galleryFloorGeo.dispose();
});

test('Twin 2nd-level Mezzanine Crossing Portals are 100% open (zero wall or rear corner pier intrusion) and preserve SunStaff rear-wall clearance', () => {
  // 1. Walkable mezzanine corridor sits comfortably clear of both crossing jambs (`z = +1.12..+3.32m`)
  //    AND leaves >= 0.72m clear of the sleek rear blind-arch capitals (`z = 3.34m`) so right-hand SunStaff never clips!
  assert.ok(HALL_MEZZANINE_MIN_Z - 1.12 >= 0.43, 'North crossing portal jamb clearance');
  assert.ok(3.32 - HALL_MEZZANINE_MAX_Z >= 0.68, 'South crossing portal jamb clearance');
  assert.ok(3.34 - HALL_MEZZANINE_MAX_Z >= 0.70, 'Rear blind-arch capital SunStaff clearance');

  // 2. Scan every triangle of stairwell/mezzanine masonry AND mounted rear corner respond piers (`pz = +3.40`)
  //    across both Left & Right crossing portal pass-through volumes:
  //      • Full-width doorway below arch spring (`|x| in [6.60, 7.65]`, `z in [1.24, 3.20]`, `y in [8.48, 10.36]`)
  //      • Central pointed-arch crown (`|x| in [6.60, 7.65]`, `z in [1.85, 2.59]`, `y in [10.36, 11.90]`)
  const countBlockingPortalTris = (geo: THREE.BufferGeometry): number => {
    const pos = geo.attributes.position;
    const idx = geo.index;
    const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
    let hits = 0;
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      const cx = (Math.abs(pos.getX(i0)) + Math.abs(pos.getX(i1)) + Math.abs(pos.getX(i2))) / 3;
      const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
      const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
      if (cx >= 6.60 && cx <= 7.65) {
        const inDoorway = cy >= 8.48 && cy <= 10.36 && cz >= 1.24 && cz <= 3.20;
        const inArchCrown = cy > 10.36 && cy <= 11.90 && cz >= 1.85 && cz <= 2.59;
        if (inDoorway || inArchCrown) {
          hits++;
        }
      }
    }
    return hits;
  };

  for (const lowPoly of [false, true]) {
    const stairMez = createVestibuleStairwayAndMezzanineGeometries(lowPoly);
    for (const [label, geo] of [
      ['pierStoneGeo', stairMez.pierStoneGeo],
      ['trimStoneGeo', stairMez.trimStoneGeo],
      ['foliateCapGeo', stairMez.foliateCapGeo],
      ['galleryInteriorGeo', stairMez.galleryInteriorGeo],
    ] as const) {
      const blocking = countBlockingPortalTris(geo);
      assert.equal(
        blocking,
        0,
        `Mezzanine crossing portal (${label}, lowPoly=${lowPoly}) must have ZERO blocking triangles, found ${blocking}`
      );
    }
    // Welcoming rear overlook sconces included (>= 12 live candle anchors)
    assert.ok(stairMez.sconceFlameAnchors.length >= 12, 'Expected welcoming stairwell overlook crossing sconces');

    // Mount Left & Right rear corner respond piers at `(±7.20, 0, +3.40)` exactly as in `greatHallWebglStage.ts`
    const respond = createRearCornerRespondPierGeometries(lowPoly);
    for (const sideSign of [-1, 1] as const) {
      for (const [label, rawGeo] of [
        ['flutedShaftsGeo', respond.flutedShaftsGeo],
        ['mouldedTrimGeo', respond.mouldedTrimGeo],
        ['foliateCapsGeo', respond.foliateCapsGeo],
      ] as const) {
        const mounted = rawGeo.clone();
        if (sideSign === 1) mounted.rotateY(Math.PI);
        mounted.translate(sideSign * 7.20, 0, 3.40);
        const blocking = countBlockingPortalTris(mounted);
        assert.equal(
          blocking,
          0,
          `Rear corner respond pier (${label}, side=${sideSign}, lowPoly=${lowPoly}) must NEVER intrude into 2nd-level crossing portal (found ${blocking})`
        );
        mounted.dispose();
      }
    }
    respond.flutedShaftsGeo.dispose();
    respond.mouldedTrimGeo.dispose();
    respond.foliateCapsGeo.dispose();
    stairMez.pierStoneGeo.dispose();
    stairMez.trimStoneGeo.dispose();
    stairMez.foliateCapGeo.dispose();
    stairMez.flagstoneFloorGeo.dispose();
    stairMez.wornStairTreadGeo.dispose();
    stairMez.galleryInteriorGeo.dispose();
    stairMez.brassGeo.dispose();
    stairMez.ironGeo.dispose();
    stairMez.waxGeo.dispose();
    stairMez.flameGeo.dispose();
  }
});

test('Hinged Great Hall Gothic oak entrance doors place sanctuary ring pulls at ergonomic hand height, anchor ornate strap hinges to outer hinge barrels, and replace stone center post with carved oak astragal', () => {
  for (const lowPoly of [false, true]) {
    const doors = createGreatHallOakEntranceDoorGeometries(lowPoly);
    assert.ok(
      doors.handleCenterY >= 1.12 && doors.handleCenterY <= 1.32,
      `Door handle center Y must sit at ergonomic hand height (1.12..1.32m), got ${doors.handleCenterY}`
    );
    assert.equal(doors.hingeHeightsY.length, 3, 'Expected 3 ornate wrought-iron strap hinges per leaf');
    assert.ok(Math.abs(doors.leftHingePivot.x + 1.96) < 1e-4, 'Left door pivot must sit at outer jamb x=-1.96m');
    assert.ok(Math.abs(doors.rightHingePivot.x - 1.96) < 1e-4, 'Right door pivot must sit at outer jamb x=+1.96m');

    for (const [side, leaf, pivot] of [
      ['left', doors.leftLeaf, doors.leftHingePivot],
      ['right', doors.rightLeaf, doors.rightHingePivot],
    ] as const) {
      for (const [partName, geo] of [
        ['oakGeo', leaf.oakGeo],
        ['oakTrimGeo', leaf.oakTrimGeo],
        ['ironGeo', leaf.ironGeo],
        ['brassGeo', leaf.brassGeo],
      ] as const) {
        assert.ok(
          geo.attributes.position.count > 40,
          `Expected rich geometry for ${side}.${partName} (lowPoly=${lowPoly})`
        );
        geo.computeBoundingBox();
      }

      // Ergonomic brass ring pull & rosette stay cleanly in Odysseus's reachable chest/hand zone (strictly below 1.45m!)
      const brassBb = leaf.brassGeo.boundingBox!;
      assert.ok(
        brassBb.min.y >= 0.84 && brassBb.max.y <= 1.42,
        `${side} brass handle/escutcheon Y bounds [${brassBb.min.y.toFixed(3)}, ${brassBb.max.y.toFixed(3)}] must sit at reachable hand height (well below Odysseus's head!)`
      );
      // Brass hardware projects proudly forward into the nave (-Z) ahead of oak stile face (-0.036)
      assert.ok(brassBb.min.z < -0.09, `${side} sanctuary ring pull must project proudly in front of oak stile`);

      // Ornate wrought-iron hinges anchor directly onto the outer hinge barrel (`x = 0` in leaf-local space)
      const ironBb = leaf.ironGeo.boundingBox!;
      if (side === 'left') {
        assert.ok(ironBb.min.x <= 0.0, 'Left door hinge barrel/gudgeon must anchor at outer pivot x <= 0');
        assert.ok(pivot.x + ironBb.max.x < -0.05, 'Left door ironwork must stay strictly clear of center seam');
      } else {
        assert.ok(ironBb.max.x >= 0.0, 'Right door hinge barrel/gudgeon must anchor at outer pivot x >= 0');
        assert.ok(pivot.x + ironBb.min.x > 0.05, 'Right door ironwork must stay strictly clear of center seam');
      }
      assert.ok(
        ironBb.min.y >= 0.30 && ironBb.max.y <= 4.88,
        `${side} ironwork Y bounds [${ironBb.min.y.toFixed(2)}, ${ironBb.max.y.toFixed(2)}] must fit cleanly on door`
      );

      // Carved oak meeting astragal on Left leaf overlaps exact center `x = 0` cleanly; Right leaf stays on `+X`
      const trimBb = leaf.oakTrimGeo.boundingBox!;
      if (side === 'left') {
        assert.ok(
          pivot.x + trimBb.max.x >= 0.04,
          `Left leaf oak meeting astragal must overlap center x=0 (got world maxX=${(pivot.x + trimBb.max.x).toFixed(3)})`
        );
      } else {
        assert.ok(
          pivot.x + trimBb.min.x >= 0.0,
          `Right leaf oak trim must stop cleanly at center seam (got world minX=${(pivot.x + trimBb.min.x).toFixed(3)})`
        );
      }

      leaf.oakGeo.dispose();
      leaf.oakTrimGeo.dispose();
      leaf.ironGeo.dispose();
      leaf.brassGeo.dispose();
    }
  }
});








