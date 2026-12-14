import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyRadialStickDeadzone,
  createOdysseyGamepadTracker,
  sampleOdysseyGamepad,
  type GamepadLike,
} from './odysseyGamepad';

function makeMockPad(overrides: Partial<GamepadLike> = {}): GamepadLike {
  const buttons = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  return {
    connected: true,
    id: 'Amazon Luna Controller (STANDARD GAMEPAD)',
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons,
    ...overrides,
  };
}

test('radial stick deadzone suppresses drift below threshold and reaches 1.0 at full deflection', () => {
  const drift = applyRadialStickDeadzone(0.08, -0.09);
  assert.equal(drift.x, 0);
  assert.equal(drift.y, 0);
  assert.equal(drift.magnitude, 0);

  const fullForward = applyRadialStickDeadzone(0, -1);
  assert.equal(fullForward.x, 0);
  assert.ok(Math.abs(fullForward.y - -1) < 1e-6);
  assert.ok(Math.abs(fullForward.magnitude - 1) < 1e-6);
});

test('sampleOdysseyGamepad prioritizes Luna/Xbox pads, maps dual sticks, and edge-triggers buttons', () => {
  const btns1 = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  btns1[0] = { pressed: true, value: 1 }; // A
  btns1[6] = { pressed: false, value: 0.8 }; // Analog LT
  btns1[10] = { pressed: true, value: 1 }; // L3 sprint
  btns1[15] = { pressed: true, value: 1 }; // D-Pad Right

  const lunaPad = makeMockPad({
    axes: [0.5, -0.8, -0.6, -0.5],
    buttons: btns1,
  });

  const frame1 = sampleOdysseyGamepad([lunaPad], createOdysseyGamepadTracker());
  assert.equal(frame1.connected, true);
  assert.equal(frame1.controllerLabel, 'Luna');
  assert.ok(frame1.moveRight > 0.25);
  assert.ok(frame1.moveForward > 0.55);
  assert.ok(frame1.lookRight < -0.3);
  assert.ok(frame1.lookUp > 0.25);
  assert.equal(frame1.sprintHeld, true);
  assert.equal(frame1.cardSpinHeld, true);
  assert.equal(frame1.justPressed.a, true);
  assert.equal(frame1.justPressed.dpadRight, true);

  // Holding A and D-Pad Right on frame 2 must NOT re-fire justPressed
  const frame2 = sampleOdysseyGamepad([lunaPad], frame1.tracker);
  assert.equal(frame2.justPressed.a, false);
  assert.equal(frame2.justPressed.dpadRight, false);
});
