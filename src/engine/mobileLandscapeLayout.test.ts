import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyMobileViewport,
  computeThumbstickVector,
} from './mobileLandscapeLayout';

test('classifyMobileViewport keeps desktop and Fire TV 100% free of mobile touch chrome', () => {
  const desktop = classifyMobileViewport({
    width: 1440,
    height: 810,
    coarsePointer: false,
    maxTouchPoints: 0,
    isFireTv: false,
  });
  assert.equal(desktop.isMobilePortrait, false);
  assert.equal(desktop.isMobileLandscape, false);
  assert.equal(desktop.showTouchControls, false);
  assert.equal(desktop.showLandscapeThumbstick, false);

  const fireTv = classifyMobileViewport({
    width: 1280,
    height: 720,
    coarsePointer: false,
    maxTouchPoints: 0,
    isFireTv: true,
  });
  assert.equal(fireTv.showTouchControls, false);
  assert.equal(fireTv.isMobileLandscape, false);
  assert.equal(fireTv.isMobilePortrait, false);
});

test('classifyMobileViewport distinguishes phone portrait vs phone landscape accurately across iPhone sizes', () => {
  const iphonePortrait = classifyMobileViewport({
    width: 390,
    height: 844,
    coarsePointer: true,
    maxTouchPoints: 5,
    isFireTv: false,
  });
  assert.equal(iphonePortrait.isMobilePortrait, true);
  assert.equal(iphonePortrait.isMobileLandscape, false);
  assert.equal(iphonePortrait.showTouchControls, true);
  assert.equal(iphonePortrait.showLandscapeThumbstick, false);

  const iphoneLandscape = classifyMobileViewport({
    width: 844,
    height: 390,
    coarsePointer: true,
    maxTouchPoints: 5,
    isFireTv: false,
  });
  assert.equal(iphoneLandscape.isMobilePortrait, false);
  assert.equal(iphoneLandscape.isMobileLandscape, true);
  assert.equal(iphoneLandscape.showTouchControls, true);
  assert.equal(iphoneLandscape.showLandscapeThumbstick, true);

  const iphoneProMaxLandscape = classifyMobileViewport({
    width: 932,
    height: 430,
    coarsePointer: true,
    maxTouchPoints: 5,
    isFireTv: false,
  });
  assert.equal(iphoneProMaxLandscape.isMobileLandscape, true);
  assert.equal(iphoneProMaxLandscape.showTouchControls, true);
  assert.equal(iphoneProMaxLandscape.showLandscapeThumbstick, true);
});

test('computeThumbstickVector applies circular clamping, deadzone, forward=-Y convention, and outer-rim sprint', () => {
  // Inside deadzone -> zero movement, knob still tracks slightly
  const dead = computeThumbstickVector(2, -3, 36, 0.14);
  assert.equal(dead.moveForward, 0);
  assert.equal(dead.moveRight, 0);
  assert.equal(dead.sprintHeld, false);

  // Full push straight up (dy = -50 > radius 36) -> forward = +1, sprint = true, clamped knobY = -36
  const up = computeThumbstickVector(0, -50, 36, 0.14);
  assert.ok(up.moveForward > 0.99);
  assert.equal(Math.abs(up.moveRight), 0);
  assert.equal(up.sprintHeld, true);
  assert.equal(Math.round(up.knobY), -36);

  // Mid push right -> positive moveRight, not sprinting
  const rightMid = computeThumbstickVector(22, 0, 36, 0.14);
  assert.ok(rightMid.moveRight > 0.3 && rightMid.moveRight < 0.75);
  assert.equal(rightMid.moveForward, 0);
  assert.equal(rightMid.sprintHeld, false);

  // Diagonal clamp preserves unit circle radius
  const diag = computeThumbstickVector(80, 80, 36, 0.14);
  assert.ok(Math.abs(Math.hypot(diag.knobX, diag.knobY) - 36) < 0.01);
  assert.ok(diag.moveRight > 0.68 && diag.moveForward < -0.68);
  assert.equal(diag.sprintHeld, true);
});
