import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_PAN_MAX_RADIUS_M,
  CAMERA_POV_DEFAULT_ZOOM,
  CAMERA_POV_FIRST_PERSON,
  CAMERA_POV_MAX_OPTICAL_ZOOM,
  CAMERA_POV_MIN_ZOOM,
  CAMERA_POV_SHOULDER_END,
  applyCameraPovPanDelta,
  applyCameraPovZoomDelta,
  createCameraPovState,
  engageCameraFocusTarget,
  evaluateCameraPovProfile,
  notifyCameraPovWalkingStarted,
  pickInspectableScreenCandidate,
  stepCameraPovState,
  updateCameraFocusTargetKinematics,
  updateCameraFocusTargetWorldPos,
} from './cameraPovMath';
import {
  applyGreatHallCameraPanDelta,
  applyGreatHallCameraZoomDelta,
  applyGreatHallLookDelta,
  applyGreatHallScrollThrust,
  createGreatHallNavigationState,
  engageGreatHallCameraFocus,
  ensureGreatHallCameraPov,
  stepGreatHallState,
} from './greatHallMath';

test('evaluateCameraPovProfile spans Wide -> Default -> Close Shoulder -> First-Person -> 4x Telephoto monotonically', () => {
  const wide = evaluateCameraPovProfile(CAMERA_POV_MIN_ZOOM, 6.85, 46);
  const def = evaluateCameraPovProfile(CAMERA_POV_DEFAULT_ZOOM, 6.85, 46);
  const close = evaluateCameraPovProfile(CAMERA_POV_SHOULDER_END, 6.85, 46);
  const fp = evaluateCameraPovProfile(CAMERA_POV_FIRST_PERSON, 6.85, 46);
  const tele = evaluateCameraPovProfile(CAMERA_POV_MAX_OPTICAL_ZOOM, 6.85, 46);

  assert.ok(wide.followDistM > def.followDistM * 1.3, 'Wide vista pulls meaningfully back from default');
  assert.equal(def.followDistM, 6.85, 'Default zoom keeps exact canonical follow distance');
  assert.equal(def.shoulderRightOffsetM, 0);
  assert.equal(def.firstPerson01, 0);
  assert.equal(def.hideAvatar, false);

  assert.ok(close.followDistM < 2.0 && close.followDistM >= 1.4, 'Close Over-the-Shoulder pulls within ~5-6 ft');
  assert.ok(close.shoulderRightOffsetM > 0.3, 'Close Over-the-Shoulder offsets gently right to frame Odysseus left');
  assert.equal(close.hideAvatar, false);

  assert.equal(fp.followDistM, 0, 'First-Person places lens at eye position');
  assert.equal(fp.firstPerson01, 1);
  assert.equal(fp.hideAvatar, true, 'First-Person hides Odysseus avatar to prevent head/hood clipping');
  assert.equal(fp.opticalZoomFactor, 1);
  assert.equal(fp.fovDeg, 46);

  assert.ok(Math.abs(tele.opticalZoomFactor - 4.0) < 1e-4, 'Max optical telephoto reaches 4x');
  assert.ok(tele.fovDeg <= 12.0 && tele.fovDeg >= 11.5, `Expected ~11.5 deg telephoto FOV, got ${tele.fovDeg}`);
  assert.ok(tele.lookSensitivityScale <= 0.26, 'Drag sensitivity scales down proportionally at 4x telephoto');
});

test('First-Person camera stays anchored at eye height across extreme up/down pitches and lowers naturally when seated', () => {
  const st = createGreatHallNavigationState();
  st.floorLevel = 'courtyard';
  st.wizardX = 0;
  st.wizardZ = 14.0;
  st.targetWizardX = 0;
  st.targetWizardZ = 14.0;
  const pov = ensureGreatHallCameraPov(st);
  pov.targetZoomLevel = CAMERA_POV_FIRST_PERSON;
  pov.zoomLevel = CAMERA_POV_FIRST_PERSON;

  st.gazePitch = 1.05; // Looking steeply up at oak canopy / cathedral towers
  st.targetGazePitch = 1.05;
  const upRes = stepGreatHallState(st, 0.016);
  assert.equal(upRes.hideAvatarForFirstPerson, true);
  assert.ok(Math.abs(upRes.camera.camX - st.wizardX) < 0.02);
  assert.ok(Math.abs(upRes.camera.camZ - st.wizardZ) < 0.02);
  assert.ok(upRes.camera.camY >= 1.58 && upRes.camera.camY <= 1.72, `Standing eye height should hold ~1.64m looking up, got ${upRes.camera.camY}`);

  st.gazePitch = -0.85; // Looking steeply down at garden flowers / flagstones
  st.targetGazePitch = -0.85;
  const downRes = stepGreatHallState(st, 0.016);
  assert.ok(downRes.camera.camY >= 1.58 && downRes.camera.camY <= 1.72, `Standing eye height should hold ~1.64m looking down, got ${downRes.camera.camY}`);

  // Sitting on a courtyard bench smoothly lowers First-Person eyes to seated height (~1.18m)
  st.isSeatedOnBench = true;
  const seatedRes = stepGreatHallState(st, 0.016);
  assert.ok(seatedRes.camera.camY >= 1.12 && seatedRes.camera.camY <= 1.24, `Seated eye height should be ~1.18m, got ${seatedRes.camera.camY}`);

  // Scripted door choreography temporarily pulls back out of First-Person so hand-switch door opening stays visible
  st.isSeatedOnBench = false;
  st.suppressFirstPerson01 = 1;
  const doorRes = stepGreatHallState(st, 0.016);
  assert.equal(doorRes.hideAvatarForFirstPerson, false, 'Door opening choreography pulls back to show Odysseus');
});

test('Walking preserves Wide/Close/First-Person POV, auto-recenters pan & Tap-to-Focus, and eases deep telephoto back to 1x First-Person', () => {
  const st = createGreatHallNavigationState();
  st.floorLevel = 'courtyard';
  st.wizardZ = 14.0;
  st.targetWizardZ = 14.0;

  // 1. Zoom into 3x telephoto + pan off Odysseus
  applyGreatHallCameraZoomDelta(st, 1.8);
  applyGreatHallCameraPanDelta(st, 0.4, 0.15);
  for (let i = 0; i < 40; i++) stepGreatHallState(st, 0.02);
  const pov = ensureGreatHallCameraPov(st);
  assert.ok(pov.zoomLevel > 1.5);
  assert.ok(Math.hypot(pov.panX, pov.panZ) > 0.5);

  // 2. Start walking -> pan recenters to 0, telephoto eases back to First-Person (1.0), NOT default (0.0)!
  applyGreatHallScrollThrust(st, 1.2, null);
  assert.equal(pov.panTargetX, 0);
  assert.equal(pov.panTargetZ, 0);
  assert.equal(pov.targetZoomLevel, CAMERA_POV_FIRST_PERSON);

  // 3. Close walking POV (`0.55`) stays intact when walking starts
  pov.targetZoomLevel = 0.55;
  pov.zoomLevel = 0.55;
  notifyCameraPovWalkingStarted(pov);
  assert.equal(pov.targetZoomLevel, 0.55, 'Walking must preserve chosen Close POV');
});

test('Free pan stays tethered inside CAMERA_PAN_MAX_RADIUS_M and hands off seamlessly from Tap-to-Focus', () => {
  const pov = createCameraPovState();
  engageCameraFocusTarget(pov, {
    id: 'wildlife:songbird:robin-1',
    label: 'European Robin',
    category: 'wildlife',
    x: -4.6,
    y: 0.65,
    z: 16.4,
    idealDistM: 0.78,
    minDistM: 0.36,
    maxDistM: 4.5,
  });
  for (let i = 0; i < 40; i++) stepCameraPovState(pov, 0.02);
  assert.ok(pov.focusBlend01 > 0.95);

  // Panning while focused hands off cleanly starting right at the robin's offset from Odysseus
  applyCameraPovPanDelta(pov, 0.05, 0, 0, 0, 0, 1.5, 14.0, 5.0);
  assert.equal(pov.focusTarget, null, 'Panning releases Tap-to-Focus into Free Pan');
  assert.ok(Math.abs(pov.panX - (-4.6)) < 0.5, 'Free Pan starts right at the robin rather than snapping back');

  // Extreme pan stays strictly inside tether radius
  for (let i = 0; i < 20; i++) {
    applyCameraPovPanDelta(pov, 1.0, 0, 0, 0, 0, 1.5, 14.0, 5.0);
  }
  assert.ok(
    Math.hypot(pov.panTargetX, pov.panTargetZ) <= CAMERA_PAN_MAX_RADIUS_M + 1e-4,
    'Pan offset must stay within 12m horizontal tether'
  );
});

test('Tap-to-Focus screen-space picker prioritizes a European Robin perched on a bench over the bench behind it', () => {
  const picked = pickInspectableScreenCandidate(
    [
      {
        target: {
          id: 'landmark:bench:fountain-nw',
          label: 'North-West Fountain Bench',
          category: 'landmark',
          x: -4.65,
          y: 0.56,
          z: 16.45,
          idealDistM: 2.55,
          minDistM: 1.05,
          maxDistM: 7.0,
        },
        ndcX: 0.1,
        ndcY: -0.05,
        cameraDistM: 6.2,
        hitRadiusPx: 64,
      },
      {
        target: {
          id: 'wildlife:songbird:robin-1',
          label: 'European Robin',
          category: 'wildlife',
          x: -4.4,
          y: 0.96,
          z: 16.45,
          idealDistM: 0.78,
          minDistM: 0.36,
          maxDistM: 4.5,
        },
        ndcX: 0.11,
        ndcY: -0.02,
        cameraDistM: 6.1,
        hitRadiusPx: 38,
      },
    ],
    0.105,
    -0.03,
    1280,
    720
  );

  assert.ok(picked !== null);
  assert.equal(picked!.id, 'wildlife:songbird:robin-1', 'Perched robin must win priority over bench behind it');
});

test('Tap-to-Focus smoothly tracks moving wildlife, enters Animal First-Person + optical zoom on deep pinch, and hides the focused animal cleanly', () => {
  const st = createGreatHallNavigationState();
  st.floorLevel = 'courtyard';
  st.wizardX = -1.5;
  st.wizardZ = 14.0;
  st.targetWizardX = -1.5;
  st.targetWizardZ = 14.0;

  engageGreatHallCameraFocus(
    st,
    {
      id: 'wildlife:songbird:robin-1',
      label: 'European Robin',
      category: 'wildlife',
      x: -4.5,
      y: 0.95,
      z: 16.4,
      yawRad: 0.35,
      pitchRad: 0,
      isFlying: false,
      eyeOffsetY: 0.05,
      eyeForwardM: 0.08,
      idealDistM: 0.76,
      minDistM: 0.42,
      maxDistM: 4.2,
    },
    { currentCamPos: { x: -1.5, y: 1.6, z: 20.5 } }
  );

  const pov = ensureGreatHallCameraPov(st);
  // First 20 ticks: orbit around perched robin at ~0.76m (~2.5 ft) before pinching into Animal First-Person
  for (let i = 0; i < 20; i++) {
    updateCameraFocusTargetWorldPos(pov, -4.5 + i * 0.008, 0.95, 16.4);
    applyGreatHallLookDelta(st, 0.04, 0.01);
    const step = stepGreatHallState(st, 0.02);
    assert.ok(step.camera.camY >= 0.18, `Focused orbit must stay cleanly above ground, got ${step.camera.camY}`);
    assert.equal(step.hiddenWildlifeId, null, 'Animal stays visible during normal 2-3 ft orbit');
  }
  const midStep = stepGreatHallState(st, 0.02);
  assert.ok(
    Math.hypot(midStep.camera.lookX - (-4.5 + 19 * 0.008), midStep.camera.lookZ - 16.4) < 0.25,
    'Orbit lookAt must track moving robin closely'
  );

  // Continue pinching deeply IN past minDistM -> enters Animal First-Person -> then engages optical telephoto!
  for (let i = 20; i < 65; i++) {
    updateCameraFocusTargetWorldPos(pov, -4.5 + i * 0.008, 0.95, 16.4);
    if (i < 44) {
      applyCameraPovZoomDelta(pov, 0.16);
    }
    stepGreatHallState(st, 0.02);
  }

  const finalStep = stepGreatHallState(st, 0.02);
  assert.equal(finalStep.cameraPovHud.focusLabel, 'European Robin');
  assert.equal(finalStep.cameraPovHud.isFirstPerson, true, 'Deep pinch on wildlife smoothly enters Animal First-Person');
  assert.equal(finalStep.hiddenWildlifeId, 'wildlife:songbird:robin-1', 'Focused animal hides cleanly in Animal First-Person');
  assert.equal(finalStep.cameraPovHud.isOpticallyZoomed, true, 'Further pinch engages optical zoom from Animal First-Person');
  assert.ok(finalStep.camera.fovDeg < 34, `Focused optical zoom should narrow FOV, got ${finalStep.camera.fovDeg}`);
  assert.ok(
    Math.hypot(finalStep.camera.camX - (-4.5 + 64 * 0.008), finalStep.camera.camZ - 16.4) < 0.20,
    'Animal First-Person camera must sit right at the robin eyes'
  );

  // Pinching back OUT exits optical zoom & Animal First-Person cleanly back to orbit view
  for (let i = 0; i < 30; i++) {
    applyCameraPovZoomDelta(pov, -0.18);
    stepGreatHallState(st, 0.02);
  }
  const exitStep = stepGreatHallState(st, 0.02);
  assert.equal(exitStep.hiddenWildlifeId, null, 'Pinching out restores animal mesh visibility');
  assert.equal(exitStep.cameraPovHud.isFirstPerson, false);
});

test('Flying bird chase camera stays strictly ~2–3 ft away at full flight speed and smoothly aligns behind flight heading', () => {
  const st = createGreatHallNavigationState();
  st.floorLevel = 'courtyard';
  st.wizardX = 0;
  st.wizardZ = 20.0;
  st.targetWizardX = 0;
  st.targetWizardZ = 20.0;

  engageGreatHallCameraFocus(
    st,
    {
      id: 'wildlife:songbird:robin-1',
      label: 'European Robin',
      category: 'wildlife',
      x: -6.0,
      y: 8.5,
      z: 11.0,
      yawRad: -Math.PI * 0.5, // Flying +X across South Rose Window
      pitchRad: 0.12,
      isFlying: true,
      eyeOffsetY: 0.05,
      eyeForwardM: 0.08,
      idealDistM: 0.76,
      minDistM: 0.42,
      maxDistM: 4.2,
    },
    { currentCamPos: { x: 0, y: 1.6, z: 24.0 } }
  );

  const pov = ensureGreatHallCameraPov(st);
  // Settle initial focus blend
  for (let i = 0; i < 45; i++) {
    stepGreatHallState(st, 0.02);
  }

  // Fly robin briskly at 3.1 m/s across the high Rose Window corridor (`y = 8.5 -> 11.0m`)
  let maxDistFromBird = 0;
  let minDistFromBird = Infinity;
  let bx = -6.0;
  let by = 8.5;
  let bz = 11.0;
  for (let i = 0; i < 120; i++) {
    const dt = 1 / 60;
    bx += 3.1 * dt;
    by += 0.35 * dt;
    updateCameraFocusTargetKinematics(pov, {
      x: bx,
      y: by,
      z: bz,
      yawRad: -Math.PI * 0.5,
      pitchRad: 0.11,
      isFlying: true,
      eyeOffsetY: 0.05,
      eyeForwardM: 0.08,
    });
    const res = stepGreatHallState(st, dt);
    const dist = Math.hypot(res.camera.camX - bx, res.camera.camY - by, res.camera.camZ - bz);
    if (dist > maxDistFromBird) maxDistFromBird = dist;
    if (dist < minDistFromBird) minDistFromBird = dist;
  }

  // 0.76m (~2.5 ft) ideal chase distance with tight zero-lag tracking -> stays strictly inside 0.60..1.05m (~2–3.4 ft)!
  assert.ok(
    minDistFromBird >= 0.58 && maxDistFromBird <= 1.05,
    `Flying bird chase camera must stay a couple feet away (got [${minDistFromBird.toFixed(2)}..${maxDistFromBird.toFixed(2)}]m)`
  );
  // Hands-off gaze yaw should align cleanly behind the robin's +X flight heading (`-PI/2`)
  const yawErr = Math.abs(Math.atan2(Math.sin(st.gazeYaw - -Math.PI * 0.5), Math.cos(st.gazeYaw - -Math.PI * 0.5)));
  assert.ok(yawErr < 0.25, `Chase camera should align behind flying robin's flight path (yawErr=${yawErr.toFixed(3)})`);
});

