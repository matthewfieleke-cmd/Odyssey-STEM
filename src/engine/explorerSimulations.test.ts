import test from 'node:test';
import assert from 'node:assert/strict';
import {
  caesarDecodeText,
  caesarShiftText,
  computeCosmicCalendarState,
  computeLedCircuit,
  computePaperFoldState,
  computeWaterIceState,
  evaluateVaultCircuit,
  simulateIceAgeEvolution,
  simulateMarsDescent,
} from './explorerSimulations';

test('Math Paper Fold: 42 folds surpasses Earth-Moon distance (384,400 km)', () => {
  const f0 = computePaperFoldState(0);
  assert.equal(f0.layers, 1);
  assert.equal(f0.reachedMoon, false);

  const f20 = computePaperFoldState(20);
  assert.ok(f20.thicknessMeters > 100 && f20.thicknessMeters < 110);

  const f42 = computePaperFoldState(42);
  assert.equal(f42.reachedMoon, true);
  assert.ok(f42.thicknessMeters > 384_400_000);
  assert.ok(f42.thicknessMeters > f42.linearThicknessMm * 1000);
});

test('CS Caesar Cipher: shift and decode are exact inverses', () => {
  const secret = 'MEET AT THE SECRET LAB';
  const cipher = caesarShiftText(secret, 7);
  assert.notEqual(cipher, secret);
  assert.equal(caesarDecodeText(cipher, 7), secret);
  assert.equal(caesarDecodeText(cipher, 0), cipher);
});

test('CE Secret Vault Lock: opens ONLY for A=1, B=1, C=0 and triggers alarm when C=1 with A or B active', () => {
  const unlocked = evaluateVaultCircuit(1, 1, 0);
  assert.equal(unlocked.vaultOpen, true);
  assert.equal(unlocked.alarmTriggered, false);
  assert.equal(unlocked.status, 'unlocked');

  const alarm = evaluateVaultCircuit(1, 1, 1);
  assert.equal(alarm.vaultOpen, false);
  assert.equal(alarm.alarmTriggered, true);
  assert.equal(alarm.status, 'alarm');

  const locked = evaluateVaultCircuit(1, 0, 0);
  assert.equal(locked.vaultOpen, false);
  assert.equal(locked.alarmTriggered, false);
  assert.equal(locked.status, 'locked');
});

test('EE LED Circuit: low resistance blows LED, 470 ohm hits safe zone, series halves and parallel doubles current', () => {
  const blown = computeLedCircuit(9, 2, 100, 'single');
  assert.equal(blown.status, 'blown');

  const safe = computeLedCircuit(9, 2, 470, 'single');
  assert.equal(safe.status, 'safe');
  assert.ok(safe.currentMa > 14 && safe.currentMa < 16);

  const series = computeLedCircuit(9, 2, 470, 'series');
  assert.ok(Math.abs(series.currentMa - safe.currentMa / 2) < 0.05);

  const parallel = computeLedCircuit(9, 2, 470, 'parallel');
  assert.ok(Math.abs(parallel.currentMa - safe.currentMa * 2) < 0.05);
  assert.equal(parallel.status, 'blown');
});

test('Physics Mars Lander: insufficient thrust crashes, tuned burn lands softly, extreme thrust floats away', () => {
  const crash = simulateMarsDescent(2500, 200);
  assert.equal(crash.outcome, 'crash');

  const soft = simulateMarsDescent(6200, 210);
  assert.equal(soft.outcome, 'soft-landing');
  assert.ok(soft.touchdownSpeedMs <= 5.5);

  const floatAway = simulateMarsDescent(11000, 420);
  assert.equal(floatAway.outcome, 'floated-away');
});

test('Chemistry Ice Floats: 4C is peak liquid density, <= 0C locks hexagonal crystal and density drops below 1.0', () => {
  const warm = computeWaterIceState(20);
  const dense = computeWaterIceState(4);
  const ice = computeWaterIceState(-5);

  assert.equal(dense.densityGCm3, 1);
  assert.ok(dense.densityGCm3 > warm.densityGCm3);
  assert.equal(ice.phase, 'solid-ice');
  assert.equal(ice.floats, true);
  assert.ok(ice.densityGCm3 < 0.93);
  assert.ok(ice.relativeVolume > 1.08);
});

test('Biology Ice Age Creature: adapted traits thrive while unadapted traits decline sharply', () => {
  const weak = simulateIceAgeEvolution(1, 1, 1);
  assert.equal(weak.survived, false);
  assert.ok(weak.finalPopulation < 40);

  const adapted = simulateIceAgeEvolution(5, 4, 5);
  assert.equal(adapted.survived, true);
  assert.ok(adapted.finalPopulation >= 90);
});

test('Big History Cosmic Calendar: maps Jan 1 to Big Bang, Sep 2 to Earth, Dec 31 to Humans', () => {
  const jan1 = computeCosmicCalendarState(1);
  assert.equal(jan1.monthDay, 'Jan 1');
  assert.equal(jan1.activeMilestone.title, 'The Big Bang');

  const sep2 = computeCosmicCalendarState(245);
  assert.equal(sep2.monthDay, 'Sep 2');
  assert.equal(sep2.activeMilestone.title, 'Sun & Earth Are Born');

  const dec31 = computeCosmicCalendarState(365);
  assert.equal(dec31.monthDay, 'Dec 31');
  assert.equal(dec31.activeMilestone.title, 'All of Human History!');
});
