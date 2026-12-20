import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSliderStepValue,
  createDirectionalRepeatState,
  findNextSpatialFocusTarget,
  isTvBackKey,
  isTvSelectKey,
  mapKeyToSpatialDirection,
  resolve3dMovementKeyCode,
  stepDirectionalRepeat,
  type SpatialCandidate,
  type SpatialRect,
} from './spatialFocusNav';

function rect(x: number, y: number, w = 100, h = 44): SpatialRect {
  return { left: x, top: y, right: x + w, bottom: y + h, width: w, height: h };
}

test('findNextSpatialFocusTarget navigates a 3x2 keypad/option grid cleanly in all 4 directions', () => {
  const grid: SpatialCandidate<string>[] = [
    { id: 'r0c0', rect: rect(0, 0) },
    { id: 'r0c1', rect: rect(120, 0) },
    { id: 'r0c2', rect: rect(240, 0) },
    { id: 'r1c0', rect: rect(0, 64) },
    { id: 'r1c1', rect: rect(120, 64) },
    { id: 'r1c2', rect: rect(240, 64) },
  ];

  assert.equal(findNextSpatialFocusTarget(grid[0].rect, grid, 'right'), 'r0c1');
  assert.equal(findNextSpatialFocusTarget(grid[0].rect, grid, 'down'), 'r1c0');
  assert.equal(findNextSpatialFocusTarget(grid[0].rect, grid, 'left'), null);
  assert.equal(findNextSpatialFocusTarget(grid[0].rect, grid, 'up'), null);

  assert.equal(findNextSpatialFocusTarget(grid[4].rect, grid, 'up'), 'r0c1');
  assert.equal(findNextSpatialFocusTarget(grid[4].rect, grid, 'left'), 'r1c0');
  assert.equal(findNextSpatialFocusTarget(grid[4].rect, grid, 'right'), 'r1c2');
  assert.equal(findNextSpatialFocusTarget(grid[4].rect, grid, 'down'), null);
});

test('findNextSpatialFocusTarget prefers directly aligned column targets over diagonally closer elements', () => {
  const current = rect(100, 0, 120, 44);
  const candidates: SpatialCandidate<string>[] = [
    { id: 'offset-near', rect: rect(280, 52, 80, 44) },
    { id: 'aligned-below', rect: rect(100, 72, 120, 44) },
  ];
  assert.equal(findNextSpatialFocusTarget(current, candidates, 'down'), 'aligned-below');
});

test('computeSliderStepValue respects discrete steps, clamps bounds, and accelerates ultra-fine continuous ranges', () => {
  assert.equal(
    computeSliderStepValue({ value: 2, min: 0, max: 10, step: 1, deltaSign: 1 }),
    3
  );
  assert.equal(
    computeSliderStepValue({ value: 0, min: 0, max: 10, step: 1, deltaSign: -1 }),
    0
  );
  // Ultra-fine 0.01 step across 0..100 jumps ~5 units per TV D-pad press instead of 0.01
  assert.equal(
    computeSliderStepValue({ value: 10, min: 0, max: 100, step: 0.01, deltaSign: 1 }),
    15
  );
  // 'any' step jumps 5% of span
  assert.equal(
    computeSliderStepValue({ value: 0.5, min: 0, max: 2, step: 'any', deltaSign: 1 }),
    0.6
  );
});

test('Fire TV Remote Back, Select, and D-Pad keys map reliably without breaking text input Backspace', () => {
  assert.equal(isTvBackKey('Escape'), true);
  assert.equal(isTvBackKey('BrowserBack'), true);
  assert.equal(isTvBackKey('GoBack'), true);
  assert.equal(isTvBackKey('XF86Back'), true);
  assert.equal(isTvBackKey('Backspace', false), true);
  assert.equal(isTvBackKey('Backspace', true), false);

  assert.equal(isTvSelectKey('Enter'), true);
  assert.equal(isTvSelectKey('DPadCenter'), true);
  assert.equal(mapKeyToSpatialDirection('ArrowUp'), 'up');
  assert.equal(mapKeyToSpatialDirection('DPadRight'), 'right');
  assert.equal(mapKeyToSpatialDirection('Up'), 'up');
  assert.equal(mapKeyToSpatialDirection('Left'), 'left');
  assert.equal(mapKeyToSpatialDirection('KeyA'), null);

  // Android TV / Fire TV Remote KeyEvents often arrive with scanCode=0 -> e.code === '' or 'Unidentified'
  assert.equal(resolve3dMovementKeyCode('ArrowUp', ''), 'ArrowUp');
  assert.equal(resolve3dMovementKeyCode('ArrowDown', 'Unidentified'), 'ArrowDown');
  assert.equal(resolve3dMovementKeyCode('DPadLeft', ''), 'ArrowLeft');
  assert.equal(resolve3dMovementKeyCode('Right', ''), 'ArrowRight');
  assert.equal(resolve3dMovementKeyCode('w', 'KeyW'), 'KeyW');
  assert.equal(resolve3dMovementKeyCode('Enter', 'Enter'), null);
});

test('stepDirectionalRepeat fires immediately on press, waits initial delay, then repeats steadily', () => {
  let state = createDirectionalRepeatState();
  const r1 = stepDirectionalRepeat(state, 'right', 16);
  assert.equal(r1.firedDir, 'right');
  state = r1.nextState;

  // Still inside 300ms initial delay -> must NOT repeat yet
  const r2 = stepDirectionalRepeat(state, 'right', 160);
  assert.equal(r2.firedDir, null);
  state = r2.nextState;

  // Crossing 300ms -> fires repeat
  const r3 = stepDirectionalRepeat(state, 'right', 160);
  assert.equal(r3.firedDir, 'right');
  state = r3.nextState;

  // Release resets state
  const r4 = stepDirectionalRepeat(state, null, 16);
  assert.equal(r4.firedDir, null);
  assert.equal(r4.nextState.activeDir, null);
});
