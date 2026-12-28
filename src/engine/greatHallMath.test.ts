import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_MAX_PITCH_RAD,
  CAMERA_MIN_PITCH_RAD,
  GREAT_HALL_ARCHWAYS,
  HALL_BAY_OPENING_HALF_WIDTH_Z,
  HALL_MAX_Z,
  HALL_MIN_Z,
  HALL_NAVE_HALF_WIDTH_X,
  HALL_PIER_COLLISION_RADIUS_M,
  HALL_PIER_X_ABS,
  HALL_PIER_Z_POSITIONS,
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
  beginArchwayWalkThrough,
  clampToGreatHallFloor,
  computeDesktopCursorPitchTarget,
  computeDesktopCursorTurnRate,
  computePortalVistaCoverCrop,
  computeTotkSphericalCamera,
  createGreatHallNavigationState,
  engageArchwayAutoGlide,
  resolveAimedArchway,
  sampleTernToWizardFrame,
  sampleWizardToTernFrame,
  setGreatHallCursorSteer,
  stepGreatHallState,
} from './greatHallMath';
import {
  CATHEDRAL_ARCH_APEX_Y,
  CATHEDRAL_ARCH_HALF_W,
  CLERESTORY_LANCET_SPECS,
  OUTER_GALLERY_WINDOW_SPECS,
  TRIFORIUM_GALLERY_OPENINGS,
  UPPER_GALLERY_OPENING_SPEC,
  computeCathedralLunetteWallHeight,
  createClusteredGothicPierGeometries,
  createOrnateGothicBayTraceryGeometries,
  createOrnateGothicPierCapitalGeometry,
  createPointedArchPortalVistaGeometry,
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

  // Free 2D floor roaming: aim sideways across the 9.7m wide table-free nave and jog laterally
  state.gazeYaw = -Math.PI * 0.42; // Aim toward +X right aisle
  state.targetGazeYaw = state.gazeYaw;
  applyGreatHallScrollThrust(state, 1.8, null);
  for (let i = 0; i < 25; i++) {
    stepGreatHallState(state, 0.04);
  }
  assert.ok(state.wizardX > 2.2 && state.wizardX <= HALL_NAVE_HALF_WIDTH_X, `Expected lateral 2D floor travel, got x=${state.wizardX}`);
  assert.ok(state.wizardBodyYaw < -0.8, `Moving Odysseus rotated smoothly into travel heading, got ${state.wizardBodyYaw}`);

  const clampedNave = clampToGreatHallFloor(9.0, -17.8);
  assert.ok(
    clampedNave.x <= HALL_NAVE_HALF_WIDTH_X,
    'Compound wall pilasters between portal bays and piers clamp cleanly to nave width'
  );
  const clampedBesideArch = clampToGreatHallFloor(6.05, -23.2);
  assert.equal(
    clampedBesideArch.insidePortalArchway,
    null,
    'Walking right up next to an archway (|x| = 6.05m) never hijacks Odysseus into entering prematurely'
  );
  const clampedPortal = clampToGreatHallFloor(6.55, -23.2);
  assert.ok(
    clampedPortal.insidePortalArchway?.subjectId === 'physics',
    'Purposefully stepping across the golden portal sill (|x| >= 6.38m) triggers room entry'
  );

  // All 14 clustered Gothic Nave Piers (±6.6m, plinth r = 0.96m + clearance = 1.74m) must strictly deflect Odysseus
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

  // Portal jamb colonnettes outside the narrowed 1.62m bay opening must remain unreachable
  const nearJamb = clampToGreatHallFloor(-7.0, -34.0 + HALL_BAY_OPENING_HALF_WIDTH_Z + 0.15);
  assert.ok(
    Math.abs(nearJamb.x) <= HALL_NAVE_HALF_WIDTH_X + 1e-4,
    `Odysseus must not step into stone portal jamb colonnettes (x=${nearJamb.x.toFixed(3)})`
  );

  // Far apse raised stone dais step (front edge at z = -48.6m) must stop Odysseus before the step
  const farApse = clampToGreatHallFloor(0, -52.0);
  assert.ok(farApse.z >= -48.3, `Odysseus must stop clear of the raised far apse dais step, got z=${farApse.z}`);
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
  state.wizardZ = -23.2;
  state.targetWizardZ = -23.2;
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
    Math.abs(returned.wizardZ - -23.2) < 4.5,
    'Returning from Chemistry places Odysseus outside Bay 1 (-23.2m)'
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

  // 3. Rear camera Z stays strictly in front of the entrance wall (backWallGroup at z=+3.25, trim at z=+2.89)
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

test('Initial 0:55 spawn camera pose gives unobstructed 16:9 perspective sightlines to all 8 archway openings, icons, and Bay 0 above-arch tracery', () => {
  const state = createGreatHallNavigationState();
  const initialStep = stepGreatHallState(state, 0);
  const { camX, camY, camZ, lookY, lookZ, fovDeg } = initialStep.camera;
  const aspect = 16 / 9;
  const tanV = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const tanH = tanV * aspect;

  // Verify Bay 0's film-proportioned golden arch apex (`CATHEDRAL_ARCH_APEX_Y = 6.52m` at `z = -12.4`) frames cleanly BELOW
  // the top screen edge so the crocketed gable, wide open 3D upper gallery bays, and clerestory lunettes tower visibly above!
  const camPitchRad = Math.atan2(lookY - camY, Math.abs(lookZ - camZ));
  const bay0Dz = Math.abs(GREAT_HALL_ARCHWAYS[0].worldZ - camZ);
  const bay0ApexAngle = Math.atan2(CATHEDRAL_ARCH_APEX_Y - camY, bay0Dz) - camPitchRad;
  const bay0ApexNdcY = Math.tan(bay0ApexAngle) / tanV;
  assert.ok(
    bay0ApexNdcY > 0.50 && bay0ApexNdcY < 0.96,
    `Bay 0 golden rounded arch apex must sit inside upper viewport with room above for open 3D upper galleries, got NDC_y=${bay0ApexNdcY.toFixed(3)}`
  );

  // Architectural inner pier face (|x| = 6.81m, z half-width = 0.37m for inner vaulting shafts) and golden archway jamb (|x| = 7.12m)
  const pierInnerX = 6.81;
  const pierHalfZ = 0.42;
  const archGoldenX = 7.12;
  const archHalfZ = CATHEDRAL_ARCH_HALF_W;
  const archApexY = CATHEDRAL_ARCH_APEX_Y;
  assert.ok(
    archApexY > archHalfZ * 2 * 1.05,
    `Gothic portal archways must be taller than they are wide (${archApexY}m > ${(archHalfZ * 2 * 1.05).toFixed(2)}m)`
  );
  const bayPiersBefore = [-7.0, -17.8, -28.6, -39.4];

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
        visibleNdcSpan > 0.024,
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
  assert.ok(Math.abs(PORTAL_VISTA_HALF_W_M - (CATHEDRAL_ARCH_HALF_W + 0.16)) < 1e-6);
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
    uStart <= 0.18 && uEnd >= 0.48,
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

test('Film-matched High-Gothic open 3D upper galleries, crocketed gables, cross-vault lunettes, and bundled clustered piers maintain crisp architectural bounds', () => {
  // 1. Wide open walkable 3D upper gallery archway (`7.16m` wide × `4.78m` tall) sits cleanly above the `7.40m` gallery sill
  assert.equal(TRIFORIUM_GALLERY_OPENINGS.length, 1);
  assert.ok(UPPER_GALLERY_OPENING_SPEC.halfW * 2 > 7.0, 'Upper 3D gallery arch spans > 7m wide per bay');
  assert.ok(Math.abs(UPPER_GALLERY_OPENING_SPEC.baseY - 7.46) < 1e-6);
  assert.ok(UPPER_GALLERY_OPENING_SPEC.apexY < 12.6, 'Upper gallery arch clears 12.76m clerestory string-course');
  assert.equal(OUTER_GALLERY_WINDOW_SPECS.length, 3);

  // 2. High cross-vault clerestory lunette rises from 13.15m at piers to 16.40m at bay center, framing all 3 tall lancets
  assert.ok(Math.abs(computeCathedralLunetteWallHeight(5.4, 5.4, 3.25) - 13.15) < 1e-6);
  assert.ok(Math.abs(computeCathedralLunetteWallHeight(0, 5.4, 3.25) - 16.40) < 1e-6);
  assert.equal(CLERESTORY_LANCET_SPECS.length, 3);
  for (const ls of CLERESTORY_LANCET_SPECS) {
    assert.ok(ls.baseY > 12.80, `Clerestory base ${ls.baseY} must sit above 12.76m upper cornice`);
    assert.ok(ls.apexY < 16.20, `Clerestory apex ${ls.apexY} must fit inside 16.34m lunette formeret`);
  }

  for (const lowPoly of [false, true]) {
    const tracery = createOrnateGothicBayTraceryGeometries(lowPoly);
    assert.ok(tracery.stoneGeo.attributes.position.count > 400);
    assert.ok(tracery.filigreePanelGeo.attributes.position.count > 100, 'Carved foliate capitals must be populated');
    assert.ok(tracery.darkGalleryBackGeo.attributes.position.count > 20);
    // Verify the walkable 3D vaulted upper gallery corridor extends > 3.0m deep behind the nave wall (`z_local <= -3.5m`)
    tracery.darkGalleryBackGeo.computeBoundingBox();
    const galBb = tracery.darkGalleryBackGeo.boundingBox!;
    assert.ok(galBb.min.z < -3.5, `Expected 3D upper gallery depth < -3.5m, got min.z=${galBb.min.z.toFixed(2)}`);
    tracery.stoneGeo.dispose();
    tracery.filigreePanelGeo.dispose();
    tracery.warmRecessGeo.dispose();
    tracery.darkGalleryBackGeo.dispose();

    // Bundled High-Gothic clustered pier keeps floor socle/bases compact (`max inward X <= 0.59m` — zero protruding cone stumps!)
    const pier = createClusteredGothicPierGeometries(lowPoly);
    pier.mouldedTrimGeo.computeBoundingBox();
    const trimBb = pier.mouldedTrimGeo.boundingBox!;
    assert.ok(
      trimBb.max.x <= 0.59 && trimBb.max.z - trimBb.min.z >= 2.8,
      `Clustered pier base must stay compact in X (${trimBb.max.x.toFixed(2)}m <= 0.59m) while spanning >= 2.8m along Z`
    );
    assert.ok(pier.foliateCapsGeo.attributes.position.count > 100);
    pier.flutedShaftsGeo.dispose();
    pier.mouldedTrimGeo.dispose();
    pier.foliateCapsGeo.dispose();

    const capGeo = createOrnateGothicPierCapitalGeometry(lowPoly);
    capGeo.computeBoundingBox();
    const bb = capGeo.boundingBox!;
    assert.ok(bb.min.y >= -0.02 && bb.max.y <= 1.24);
    capGeo.dispose();
  }
});


