import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createVirtualScrollWheelState,
  dragVirtualScrollWheel,
  grabVirtualScrollWheel,
  projectVirtualWheelRidges,
  releaseVirtualScrollWheel,
  stepVirtualScrollWheel,
} from './virtualScrollWheelMath';

test('rolling virtual haptic scroll wheel upward emits positive forward thrust and discrete detent ticks, while downward emits reverse thrust', () => {
  const wheel = createVirtualScrollWheelState();
  const grab0 = grabVirtualScrollWheel(wheel);
  assert.equal(grab0.caughtFastSpin, false);
  assert.equal(wheel.isDragging, true);

  let forwardThrustTotal = 0;
  let totalDetentTicks = 0;
  for (let i = 0; i < 6; i++) {
    const out = dragVirtualScrollWheel(wheel, -18, 0.016);
    assert.ok(out.thrustUnits > 0, 'Upward thumb roll should emit positive forward thrust');
    forwardThrustTotal += out.thrustUnits;
    totalDetentTicks += out.detentTicks;
  }
  assert.ok(forwardThrustTotal > 180);
  assert.ok(totalDetentTicks >= 5, `Expected >= 5 haptic detent ticks across 108px drag, got ${totalDetentTicks}`);

  const down = dragVirtualScrollWheel(wheel, 24, 0.016);
  assert.ok(down.thrustUnits < 0, 'Downward thumb roll should emit negative reverse thrust');
});

test('flick release coasts smoothly on flywheel momentum and grabbing mid-spin catches and brakes immediately', () => {
  const wheel = createVirtualScrollWheelState();
  grabVirtualScrollWheel(wheel);

  // Fast upward flick
  for (let i = 0; i < 4; i++) {
    dragVirtualScrollWheel(wheel, -36, 0.016);
  }
  releaseVirtualScrollWheel(wheel);
  assert.equal(wheel.isDragging, false);
  assert.ok(wheel.omegaRadPerSec > 8, `Expected lively flywheel angular speed, got ${wheel.omegaRadPerSec}`);

  // Coasting frames emit positive forward thrust and decelerate exponentially
  const coast1 = stepVirtualScrollWheel(wheel, 0.016);
  assert.ok(coast1.thrustUnits > 0);
  assert.equal(coast1.isActive, true);

  // Touching the spinning wheel catches and brakes it immediately
  const caught = grabVirtualScrollWheel(wheel);
  assert.equal(caught.caughtFastSpin, true);
  assert.equal(wheel.omegaRadPerSec, 0);

  // Another flick left to coast all the way to rest settles cleanly to zero
  dragVirtualScrollWheel(wheel, -28, 0.016);
  releaseVirtualScrollWheel(wheel);
  for (let i = 0; i < 160; i++) {
    stepVirtualScrollWheel(wheel, 0.02);
  }
  assert.equal(wheel.omegaRadPerSec, 0);
  assert.equal(wheel.glowEnergy01, 0);
});

test('3D cylindrical ridge projection foreshortens top/bottom poles and shifts ridges upward when rolled forward', () => {
  const ridges0 = projectVirtualWheelRidges(0, 28);
  assert.ok(ridges0.length >= 12 && ridges0.length <= 15);

  // Sorted top-to-bottom [0..1]
  for (let i = 1; i < ridges0.length; i++) {
    assert.ok(ridges0[i].yNorm01 > ridges0[i - 1].yNorm01);
  }

  // Center equator ridge has peak foreshorten01 (~1.0), while extreme top/bottom ridges taper toward 0
  const centerRidge = ridges0.reduce((best, r) =>
    Math.abs(r.yNorm01 - 0.5) < Math.abs(best.yNorm01 - 0.5) ? r : best
  );
  assert.ok(centerRidge.foreshorten01 > 0.96);
  assert.ok(ridges0[0].foreshorten01 < 0.35);
  assert.ok(ridges0[ridges0.length - 1].foreshorten01 < 0.35);

  // Rolling forward slightly (angleRad = +0.08) shifts that ridge upward (smaller yNorm01)
  const ridgesRolled = projectVirtualWheelRidges(0.08, 28);
  const movedCenter = ridgesRolled.find((r) => r.id === centerRidge.id)!;
  assert.ok(
    movedCenter.yNorm01 < centerRidge.yNorm01,
    `Expected ridge ${centerRidge.id} to shift upward when rolled forward (${movedCenter.yNorm01} < ${centerRidge.yNorm01})`
  );
});

test('walkingMode scales down mobile thumb-wheel thrust to fine-grained step increments and stops promptly without runaway coasting', () => {
  const wheel = createVirtualScrollWheelState();
  grabVirtualScrollWheel(wheel);

  // Barely nudging thumb upward by 10px emits a gentle ~0.15 walking thrust unit (not 68+ cosmic flight units!)
  const gentleNudge = dragVirtualScrollWheel(wheel, -10, 0.06, { walkingMode: true });
  assert.ok(
    gentleNudge.thrustUnits > 0.1 && gentleNudge.thrustUnits < 0.25,
    `Expected fine-grained walking thrust (~0.15) for 10px thumb nudge, got ${gentleNudge.thrustUnits}`
  );

  // Releasing after a gentle roll stops immediately with zero unintended coasting
  releaseVirtualScrollWheel(wheel, { walkingMode: true });
  assert.equal(wheel.omegaRadPerSec, 0, 'Gentle thumb release in walkingMode stops immediately');
  const postRelease = stepVirtualScrollWheel(wheel, 0.016, { walkingMode: true });
  assert.equal(postRelease.thrustUnits, 0);
});

