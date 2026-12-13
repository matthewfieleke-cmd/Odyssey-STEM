import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAKE_TAP_SPEED_THRESHOLD,
  OVERDRIVE_SPEED_THRESHOLD,
  applyCardPointerDrag,
  beginCardGrab,
  createCardSpinBodyState,
  endCardGrab,
  getAngularSpeed,
  getFrontNormalZ,
  getTiltAngleFromUprightRad,
  quatFromGalleryCantDeg,
  quatToCssMatrix3d,
  stepCardSpinPhysics,
} from './spatialCardSpinPhysics';

test('identity quaternion emits clean CSS identity matrix3d with front normal +1', () => {
  const body = createCardSpinBodyState();
  assert.equal(
    quatToCssMatrix3d(body.q),
    'matrix3d(1.00000,0,0,0,0,1.00000,0,0,0,0,1.00000,0,0,0,0,1)'
  );
  assert.equal(getFrontNormalZ(body.q), 1);
  assert.equal(getTiltAngleFromUprightRad(body.q), 0);
});

test('center horizontal swipe spins around Y without unwanted Z roll, while corner swipe induces natural 3D Z tilt wobble', () => {
  const centerBody = createCardSpinBodyState();
  beginCardGrab(centerBody);
  for (let i = 0; i < 6; i++) {
    applyCardPointerDrag(centerBody, {
      dxPx: 28,
      dyPx: 0,
      dtSec: 0.016,
      localNx: 0,
      localNy: 0,
      cardWidthPx: 170,
      cardHeightPx: 130,
    });
    stepCardSpinPhysics(centerBody, 0.016);
  }
  assert.ok(centerBody.omega.y > 4, 'rightward swipe spins +Y');
  assert.ok(Math.abs(centerBody.omega.z) < 1e-4, 'pure center swipe has zero Z roll');

  const cornerBody = createCardSpinBodyState();
  beginCardGrab(cornerBody);
  for (let i = 0; i < 6; i++) {
    applyCardPointerDrag(cornerBody, {
      dxPx: 28,
      dyPx: 0,
      dtSec: 0.016,
      localNx: 0,
      localNy: -0.88,
      cardWidthPx: 170,
      cardHeightPx: 130,
    });
    stepCardSpinPhysics(cornerBody, 0.016);
  }
  assert.ok(cornerBody.omega.y > 4, 'top-edge rightward swipe still spins +Y');
  assert.ok(cornerBody.omega.z > 2.5, 'top-edge rightward swipe induces clockwise +Z 3D tilt wobble');
});

test('slow 360-degree drag rotates smoothly past 90 and 180 degrees with zero gimbal lock', () => {
  const body = createCardSpinBodyState();
  beginCardGrab(body);

  let minFrontZ = 1;
  // Drag slowly across 45 steps: passes 90° edge-on, flips past ~180° rear face, and continues toward 360°
  for (let i = 0; i < 45; i++) {
    applyCardPointerDrag(body, {
      dxPx: 6,
      dyPx: 4,
      dtSec: 0.02,
      localNx: 0.2,
      localNy: -0.2,
      cardWidthPx: 165,
      cardHeightPx: 128,
    });
    stepCardSpinPhysics(body, 0.02);
    minFrontZ = Math.min(minFrontZ, getFrontNormalZ(body.q));
  }

  const norm = Math.hypot(body.q.x, body.q.y, body.q.z, body.q.w);
  assert.ok(Math.abs(norm - 1) < 1e-5, 'quaternion stays strictly unit norm');
  assert.ok(minFrontZ < -0.75, `flipped cleanly past rear face (minFrontZ=${minFrontZ.toFixed(3)})`);
  assert.ok(body.cumulativeSpinRad > 5.0, 'accumulated smooth ~300+ degree 3D rotation without gimbal lock');
});

test('repeated co-directional flicks pump heavy monolith into overdrive, and counter-swipe creates momentum resistance before reversing', () => {
  const body = createCardSpinBodyState();
  let sawOverdrive = false;

  // Pump 1 & Pump 2 in +X direction (like pushing a stone sphere on water at the zoo)
  for (let pump = 0; pump < 2; pump++) {
    beginCardGrab(body);
    for (let f = 0; f < 6; f++) {
      applyCardPointerDrag(body, {
        dxPx: 34,
        dyPx: 0,
        dtSec: 0.016,
        localNx: 0,
        localNy: 0,
        cardWidthPx: 168,
        cardHeightPx: 128,
      });
      stepCardSpinPhysics(body, 0.016);
      if (body.enteredOverdrive) sawOverdrive = true;
    }
    endCardGrab(body);
    stepCardSpinPhysics(body, 0.032);
  }

  const fastClockwiseY = body.omega.y;
  assert.ok(fastClockwiseY >= OVERDRIVE_SPEED_THRESHOLD, `pumped into overdrive (${fastClockwiseY.toFixed(2)} rad/s)`);
  assert.equal(sawOverdrive, true);

  // Now grab the fast-spinning slab and swipe OPPOSITE (-dx):
  // First frame MUST NOT instantaneously snap to negative velocity — it must resist with positive slipIntensity!
  const grabInfo = beginCardGrab(body);
  assert.equal(grabInfo.caughtFastSpin, true);
  assert.equal(body.wasFastAtGrab, true);

  applyCardPointerDrag(body, {
    dxPx: -32,
    dyPx: 0,
    dtSec: 0.016,
    localNx: 0,
    localNy: 0,
    cardWidthPx: 168,
    cardHeightPx: 128,
  });
  stepCardSpinPhysics(body, 0.016);

  assert.ok(
    body.omega.y > 0,
    'heavy stone-sphere inertia resists instant reversal on first opposing frame'
  );
  assert.ok(body.slipIntensity > 0.3, 'opposing swipe generates strong haptic slip resistance');

  // Sustained opposing shove bleeds momentum through zero (`crossedZeroOnClash`) and whips in reverse!
  let sawZeroCross = false;
  for (let f = 0; f < 22; f++) {
    applyCardPointerDrag(body, {
      dxPx: -32,
      dyPx: 0,
      dtSec: 0.016,
      localNx: 0,
      localNy: 0,
      cardWidthPx: 168,
      cardHeightPx: 128,
    });
    if (body.crossedZeroOnClash) sawZeroCross = true;
    stepCardSpinPhysics(body, 0.016);
    if (body.crossedZeroOnClash) sawZeroCross = true;
  }
  assert.equal(sawZeroCross, true, 'detected momentum turnaround inflection across zero');
  assert.ok(body.omega.y < -3, 'sustained opposing shove reverses spin direction after bleeding momentum');
});

test('released spin glides smoothly on hydrostatic water damping and settles cleanly upright', () => {
  const body = createCardSpinBodyState();
  beginCardGrab(body);
  for (let f = 0; f < 5; f++) {
    applyCardPointerDrag(body, {
      dxPx: 26,
      dyPx: -14,
      dtSec: 0.016,
      localNx: 0.5,
      localNy: 0.5,
      cardWidthPx: 168,
      cardHeightPx: 128,
    });
    stepCardSpinPhysics(body, 0.016);
  }
  endCardGrab(body);

  const speedAtRelease = getAngularSpeed(body);
  assert.ok(speedAtRelease > 6);

  // After 0.4s it is still gliding smoothly (not dead-stopped abruptly)
  for (let i = 0; i < 25; i++) {
    stepCardSpinPhysics(body, 0.016);
  }
  const speedMidGlide = getAngularSpeed(body);
  assert.ok(speedMidGlide > 1.5 && speedMidGlide < speedAtRelease);

  // After coasting for ~4.5 seconds total, magnetic geodesic spring settles it cleanly front-facing upright!
  let settledTriggered = false;
  for (let i = 0; i < 280; i++) {
    stepCardSpinPhysics(body, 0.016);
    if (body.settledDetent) settledTriggered = true;
  }

  assert.equal(settledTriggered, true);
  assert.ok(getTiltAngleFromUprightRad(body.q) < 0.03, 'settled cleanly upright');
  assert.ok(getFrontNormalZ(body.q) > 0.998, 'settled onto readable front face (never stuck backward)');
});

test('gallery cant quaternion helper produces valid unit quaternion', () => {
  const cant = quatFromGalleryCantDeg(-12, 24, 3);
  const len = Math.hypot(cant.x, cant.y, cant.z, cant.w);
  assert.ok(Math.abs(len - 1) < 1e-6);
});

test('Odie perched curiosity director turns toward grabbed card, double-blinks on momentum clash, and celebrates overdrive spins', async () => {
  const { createCuriosityState, stepCuriosityState } = await import('./odieCuriosity');
  const odie = createCuriosityState('upper', false, () => 0.35);

  // 1. Grabbing a card while Odie faces right (+1) prompts Odie to turn leftward (-1) toward the 3D room
  const poseOnGrab = stepCuriosityState(odie, 16, {
    rng: () => 0.35,
    spinObservation: {
      active: true,
      cardNx: 0.3,
      cardNy: 0.5,
      angularSpeed: 2.0,
      spinPhaseRad: 0.8,
      overdrive: 0,
      grabNonce: 1,
      clashNonce: 0,
      overdriveNonce: 0,
      settleNonce: 0,
    },
  });
  assert.equal(poseOnGrab.visualState, 'turning');
  assert.equal(poseOnGrab.facing, -1);

  // 2. Momentum clash triggers startled double-blink + feather shrug
  stepCuriosityState(odie, 16, {
    rng: () => 0.35,
    spinObservation: {
      active: true,
      cardNx: 0.3,
      cardNy: 0.5,
      angularSpeed: 8.5,
      spinPhaseRad: 2.2,
      overdrive: 0.2,
      grabNonce: 1,
      clashNonce: 1,
      overdriveNonce: 0,
      settleNonce: 0,
    },
  });
  assert.equal(odie.isBlinking, true);
  assert.equal(odie.pendingDoubleBlink, true);
  assert.ok(odie.shrugAmp >= 0.25);

  // 3. Pumping into overdrive triggers celebratory buoyant hover-resettle above the ring
  const poseOnOverdrive = stepCuriosityState(odie, 16, {
    rng: () => 0.35,
    spinObservation: {
      active: true,
      cardNx: 0.3,
      cardNy: 0.5,
      angularSpeed: 15.2,
      spinPhaseRad: 5.0,
      overdrive: 0.9,
      grabNonce: 1,
      clashNonce: 1,
      overdriveNonce: 1,
      settleNonce: 0,
    },
  });
  assert.equal(poseOnOverdrive.visualState, 'hovering');
});

