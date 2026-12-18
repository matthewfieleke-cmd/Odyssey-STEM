import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeContainerScrollTop,
  measureUnscaledContainerItem,
  planSequentialRunStart,
  stepSequentialTick,
} from './sequentialPlayback';

test('planSequentialRunStart advances immediately by 1 from start and continues playing', () => {
  const plan = planSequentialRunStart({
    currentStep: 0,
    minStep: 0,
    targetStep: 6,
  });
  assert.equal(plan.immediateStep, 1);
  assert.equal(plan.shouldContinuePlaying, true);
});

test('planSequentialRunStart finishes immediately if only 1 step remains', () => {
  const plan = planSequentialRunStart({
    currentStep: 5,
    minStep: 0,
    targetStep: 6,
  });
  assert.equal(plan.immediateStep, 6);
  assert.equal(plan.shouldContinuePlaying, false);
});

test('planSequentialRunStart rewinds to minStep when clicked at or past targetStep', () => {
  const zeroBased = planSequentialRunStart({
    currentStep: 6,
    minStep: 0,
    targetStep: 6,
  });
  assert.equal(zeroBased.immediateStep, 0);
  assert.equal(zeroBased.shouldContinuePlaying, true);

  const oneBased = planSequentialRunStart({
    currentStep: 8,
    minStep: 1,
    targetStep: 8,
  });
  assert.equal(oneBased.immediateStep, 1);
  assert.equal(oneBased.shouldContinuePlaying, true);
});

test('planSequentialRunStart handles empty or single-state sequences safely', () => {
  const empty = planSequentialRunStart({
    currentStep: 0,
    minStep: 0,
    targetStep: 0,
  });
  assert.equal(empty.immediateStep, 0);
  assert.equal(empty.shouldContinuePlaying, false);
});

test('stepSequentialTick steps sequentially one unit at a time until targetStep', () => {
  const visited: number[] = [];
  let cursor = 1;
  const target = 6;

  while (true) {
    const res = stepSequentialTick({ currentStep: cursor, targetStep: target });
    cursor = res.nextStep;
    visited.push(cursor);
    if (res.reachedTarget) break;
  }

  assert.deepEqual(visited, [2, 3, 4, 5, 6]);
});

test('computeContainerScrollTop keeps active row visible without scrolling when already in view', () => {
  assert.equal(
    computeContainerScrollTop({
      containerScrollTop: 0,
      containerClientHeight: 160,
      itemOffsetTop: 40,
      itemOffsetHeight: 30,
      paddingPx: 8,
    }),
    null
  );
});

test('computeContainerScrollTop scrolls down when step 5 or 6 falls below queue fold', () => {
  const nextTop = computeContainerScrollTop({
    containerScrollTop: 0,
    containerClientHeight: 150,
    itemOffsetTop: 140,
    itemOffsetHeight: 32,
    paddingPx: 8,
  });
  assert.equal(nextTop, 30);
});

test('computeContainerScrollTop scrolls back up on rewind to step 1', () => {
  const nextTop = computeContainerScrollTop({
    containerScrollTop: 80,
    containerClientHeight: 150,
    itemOffsetTop: 6,
    itemOffsetHeight: 32,
    paddingPx: 8,
  });
  assert.equal(nextTop, 0);
});

test('measureUnscaledContainerItem compensates for CSS transform scale on mobile landscape', () => {
  const scale = 0.72;
  const clientHeight = 176;
  const measured = measureUnscaledContainerItem({
    containerRectTop: 100,
    containerRectHeight: clientHeight * scale,
    containerClientHeight: clientHeight,
    containerScrollTop: 0,
    itemRectTop: 100 + 204 * scale,
    itemRectHeight: 36 * scale,
  });
  assert.ok(Math.abs(measured.itemOffsetTop - 204) < 1e-6);
  assert.ok(Math.abs(measured.itemOffsetHeight - 36) < 1e-6);

  const nextTop = computeContainerScrollTop({
    containerScrollTop: 0,
    containerClientHeight: clientHeight,
    itemOffsetTop: measured.itemOffsetTop,
    itemOffsetHeight: measured.itemOffsetHeight,
    paddingPx: 6,
  });
  assert.equal(nextTop, 70);
});

