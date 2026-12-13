import test from 'node:test';
import assert from 'node:assert/strict';
import { solveFullWidthFit } from './slideViewportMath';

test('solveFullWidthFit passes through natively at scale 1.0 when content already fits', () => {
  let calls = 0;
  const res = solveFullWidthFit(366, 680, () => {
    calls += 1;
    return 540;
  });

  assert.equal(calls, 1);
  assert.equal(res.scale, 1);
  assert.equal(res.layoutWidth, 366);
  assert.equal(res.renderedWidth, 366);
  assert.equal(res.renderedHeight, 540);
});

test('solveFullWidthFit keeps 100% full width, zero scroll, and larger effective font size than naive scaling', () => {
  const targetW = 366;
  const availH = 660;
  // Realistic mobile prose model: fixed card chrome (140px) + reflowing text area (inverse to width)
  const measureProseHeight = (w: number) => 140 + (820 * targetW) / w;

  const naturalH = measureProseHeight(targetW); // 960px (overflows 660px by 300px)
  const naiveScale = availH / naturalH; // 0.6875 -> naive rendered width = 251px (huge side gaps!)

  const res = solveFullWidthFit(targetW, availH, measureProseHeight);

  // Full width guaranteed
  assert.equal(res.renderedWidth, targetW);
  assert.ok(Math.abs(res.layoutWidth * res.scale - targetW) < 0.01);

  // Zero vertical scroll guaranteed
  assert.ok(res.renderedHeight <= availH, `Expected renderedHeight <= ${availH}, got ${res.renderedHeight}`);
  assert.ok(
    res.layoutHeight * res.scale <= availH + 0.5,
    `Expected scaled height <= ${availH}, got ${(res.layoutHeight * res.scale).toFixed(1)}`
  );

  // Much larger effective font size than naive uniform scaling
  assert.ok(
    res.scale > naiveScale + 0.1,
    `Expected reflow scale (${res.scale.toFixed(3)}) to exceed naive scale (${naiveScale.toFixed(3)}) by > 0.10`
  );
});

test('solveFullWidthFit gracefully handles extreme tall content without exceeding available height', () => {
  const targetW = 366;
  const availH = 500;
  // Fixed non-reflowing tall content (e.g., 1600px regardless of width)
  const res = solveFullWidthFit(targetW, availH, () => 1600, { minScale: 0.45 });

  assert.ok(res.renderedHeight <= availH + 1);
  assert.ok(res.scale <= 500 / 1600 + 0.001);
});
