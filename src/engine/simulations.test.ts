import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateCurve,
  computeDerivative,
  computeSecantSlope,
  generateBinarySearchTrace,
  maxBinarySearchSteps,
  evaluateHalfAdder,
  getHalfAdderTruthTable,
  evaluateCircuit,
  circularOrbitSpeed,
  escapeSpeed,
  classifyOrbitVelocity,
  simulateNewtonCannonball,
  evaluateBond,
  transcribeDNATemplateToMRNA,
  translateMRNA,
  yearsAgoToLogProgress,
  logProgressToYearsAgo,
  getNearestThresholdIndex,
} from './simulations';
import {
  createInitialProgress,
  completeLessonProgress,
  updateStreakForDate,
  serializeProgress,
  parseImportedProgress,
} from './progress';

test('Math: secant slope converges to exact derivative as h -> 0', () => {
  const exact = computeDerivative('quadratic', 2);
  assert.equal(exact, 2);
  assert.equal(evaluateCurve('quadratic', 2), 2);
  const nearSecant = computeSecantSlope('quadratic', 2, 0.001);
  assert.ok(Math.abs(nearSecant - exact) < 0.001);
});

test('Computer Science: binary search finds element in logarithmic steps', () => {
  const arr = [4, 9, 15, 22, 31, 40, 52, 63, 71, 84, 92, 99, 108, 121, 137];
  const trace = generateBinarySearchTrace(arr, 99);
  assert.equal(trace.foundIndex, 11);
  assert.ok(trace.steps.length <= maxBinarySearchSteps(arr.length));
  assert.equal(trace.linearComparisons, 12);
});

test('Computer Engineering: half-adder computes exact XOR sum and AND carry', () => {
  const table = getHalfAdderTruthTable();
  assert.equal(table.length, 4);
  const onePlusOne = evaluateHalfAdder(1, 1);
  assert.equal(onePlusOne.sum, 0);
  assert.equal(onePlusOne.carry, 1);
  assert.equal(onePlusOne.binaryString, '10');
  assert.equal(onePlusOne.decimalTotal, 2);
});

test('Electrical Engineering: Ohm law and voltage divider calculate current and drift velocity', () => {
  const simple = evaluateCircuit(12, 100);
  assert.ok(Math.abs(simple.currentAmp - 0.12) < 1e-6);
  assert.ok(Math.abs(simple.powerWatt - 1.44) < 1e-6);
  // Drift velocity in copper wire is sub-millimeter per second!
  assert.ok(simple.driftVelocityMmPerSec < 1);

  const divider = evaluateCircuit(10, 100, 100);
  assert.ok(Math.abs(divider.vOutV - 5) < 1e-6);
});

test('Physics: Newton cannonball distinguishes suborbital, circular, elliptical, and escape', () => {
  const alt = 400;
  const vCirc = circularOrbitSpeed(alt);
  const vEsc = escapeSpeed(alt);
  assert.ok(vCirc > 7.5 && vCirc < 7.8);
  assert.ok(vEsc > 10.7 && vEsc < 11.1);
  assert.equal(classifyOrbitVelocity(5.0, alt), 'suborbital');
  assert.equal(classifyOrbitVelocity(vCirc, alt), 'circular');
  assert.equal(classifyOrbitVelocity(9.2, alt), 'elliptical');
  assert.equal(classifyOrbitVelocity(vEsc + 0.5, alt), 'escape');

  const crashSim = simulateNewtonCannonball(4.5, alt, 200);
  assert.equal(crashSim.crashed, true);

  const orbitSim = simulateNewtonCannonball(vCirc, alt, 200);
  assert.equal(orbitSim.crashed, false);
});

test('Chemistry: electronegativity difference classifies nonpolar, polar, and ionic bonds', () => {
  assert.equal(evaluateBond('H', 'H').bondType, 'Nonpolar Covalent');
  assert.equal(evaluateBond('H', 'O').bondType, 'Polar Covalent');
  assert.equal(evaluateBond('Na', 'Cl').bondType, 'Ionic');
  assert.ok(evaluateBond('Na', 'Cl').ionicCharacterPercent > 65);
});

test('Biology: DNA transcription and codon translation detect point mutations and stop codons', () => {
  const mrna = transcribeDNATemplateToMRNA('TACCTTTTACTG');
  assert.equal(mrna, 'AUGGAAAAUGAC');
  const normal = translateMRNA(mrna);
  assert.equal(normal.aminoAcids[0].code, 'Met');
  assert.equal(normal.aminoAcids[1].code, 'Glu');

  // Sickle-cell-like A->T mutation in template (T->A in coding, GAA->GUA in mRNA)
  const mutatedMrna = transcribeDNATemplateToMRNA('TACCATTTACTG');
  const mutated = translateMRNA(mutatedMrna);
  assert.equal(mutated.aminoAcids[1].code, 'Val');
  assert.equal(mutated.aminoAcids[1].property, 'hydrophobic');
});

test('Big History: logarithmic timeline maps 13.8B years cleanly to [0, 1]', () => {
  assert.ok(Math.abs(yearsAgoToLogProgress(13_800_000_000) - 0) < 1e-6);
  assert.ok(Math.abs(yearsAgoToLogProgress(10) - 1) < 1e-6);
  const roundTrip = logProgressToYearsAgo(yearsAgoToLogProgress(4_560_000_000));
  assert.ok(Math.abs(roundTrip - 4_560_000_000) / 4_560_000_000 < 0.001);
  assert.equal(getNearestThresholdIndex(4_560_000_000), 3);
});

test('Progress: streak updates across consecutive days and export/import validates JSON', () => {
  let prog = createInitialProgress();
  const day1 = updateStreakForDate(prog, '2026-11-28');
  assert.equal(day1.streakDays, 1);
  prog = { ...prog, ...day1 };
  const day2 = updateStreakForDate(prog, '2026-11-29');
  assert.equal(day2.streakDays, 2);
  const gapDay = updateStreakForDate({ ...prog, ...day2 }, '2026-12-02');
  assert.equal(gapDay.streakDays, 1);

  const completed = completeLessonProgress(prog, 'math-derivative', 3, 3, 5, '2026-11-28');
  assert.equal(completed.lessons['math-derivative'].completed, true);
  assert.ok(completed.xp >= 145);

  const json = serializeProgress(completed);
  const imported = parseImportedProgress(json);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.data.xp, completed.xp);
  }

  const badImport = parseImportedProgress('{not valid json');
  assert.equal(badImport.ok, false);
});
