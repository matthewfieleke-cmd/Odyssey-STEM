import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARNOT_PREDICTIONS,
  ERATOSTHENES_PREDICTIONS,
  HARRISON_PREDICTIONS,
  MEITNER_PREDICTIONS,
  evaluateCarnotHeatEngine,
  evaluateEratosthenesEarthShadow,
  evaluateHarrisonChronometer,
  evaluateMeitnerLiquidDropFission,
} from './historicalStemWave1Simulations';
import { MATH_COURSE_MODULES } from '../data/mathCourse';
import { PHYSICS_COURSE_MODULES } from '../data/physicsCourse';
import { getLessonById } from '../data/lessons';

test('Eratosthenes (~240 BCE): 800 km arc & 7.2° shadow yields 50× circle multiplier, 40,000 km circumference (<0.05% error), and refutes flat-Earth at 3rd city', () => {
  assert.equal(ERATOSTHENES_PREDICTIONS.length, 3);
  assert.equal(ERATOSTHENES_PREDICTIONS.filter((p) => p.isSupported).length, 1);

  const solstice = evaluateEratosthenesEarthShadow(800, 7.2, 'curved-parallel');
  assert.equal(solstice.circleMultiplier, 50);
  assert.equal(solstice.estimatedCircumferenceKm, 40000);
  assert.ok(solstice.percentErrorVsModern < 0.05, `Expected <0.05% error, got ${solstice.percentErrorVsModern}`);
  assert.ok(Math.abs(solstice.estimatedRadiusKm - 6366.2) < 1);

  // Third-city tie-breaker (1,600 km north of Syene):
  // Curved Earth doubles linearly to 14.40°, whereas flat-Earth nearby-sun tan⁻¹(2·tan 7.2°) drops to ~14.18°
  assert.equal(solstice.thirdCityDistanceKm, 1600);
  assert.ok(Math.abs(solstice.curvedThirdCityAngleDeg - 14.4) < 1e-6);
  assert.ok(
    solstice.curvedThirdCityAngleDeg - solstice.flatThirdCityAngleDeg > 0.2,
    `Expected >0.2° flat-vs-curved divergence at 3rd city, got ${solstice.curvedThirdCityAngleDeg} vs ${solstice.flatThirdCityAngleDeg}`
  );
});

test('Sadi Carnot (1824): 600 K boiler & 300 K condenser caps efficiency at 50%, Cornish engine stays below ceiling, and 100% claim violates Second Law', () => {
  assert.equal(CARNOT_PREDICTIONS.length, 3);
  assert.equal(CARNOT_PREDICTIONS.filter((p) => p.isSupported).length, 1);

  const ideal = evaluateCarnotHeatEngine(600, 300, 1000, 'ideal-carnot');
  assert.ok(Math.abs(ideal.carnotMaxEfficiency - 0.5) < 1e-9);
  assert.equal(ideal.workOutputKj, 500);
  assert.equal(ideal.wasteHeatKj, 500);
  assert.ok(Math.abs(ideal.entropyChangeJK) < 1e-6);
  assert.equal(ideal.violatesSecondLaw, false);

  const cornish = evaluateCarnotHeatEngine(600, 300, 1000, 'cornish-1824');
  assert.ok(cornish.actualEfficiency < cornish.carnotMaxEfficiency);
  assert.ok(cornish.entropyChangeJK > 0);
  assert.equal(cornish.violatesSecondLaw, false);

  const impossible = evaluateCarnotHeatEngine(600, 300, 1000, 'perpetual-claim');
  assert.equal(impossible.actualEfficiency, 1.0);
  assert.equal(impossible.wasteHeatKj, 0);
  assert.ok(impossible.entropyChangeJK < 0);
  assert.equal(impossible.violatesSecondLaw, true);
});

test('John Harrison (1714–1761): 17:00 GMT at local noon yields 75° W, and H4 spring watch passes 81-day Jamaica trial while gravity pendulum shipwrecks', () => {
  assert.equal(HARRISON_PREDICTIONS.length, 3);
  assert.equal(HARRISON_PREDICTIONS.filter((p) => p.isSupported).length, 1);

  const h4Trial = evaluateHarrisonChronometer(12, 17.0, 'harrison-h4', 81);
  assert.equal(h4Trial.timeOffsetHours, -5);
  assert.equal(h4Trial.trueLongitudeDeg, -75); // 75° West
  assert.ok(h4Trial.totalVoyageDriftSec < 10, `Expected H4 81-day drift < 10 s, got ${h4Trial.totalVoyageDriftSec}`);
  assert.ok(h4Trial.nauticalMileErrorAtTropicalLat < 3);
  assert.equal(h4Trial.navigationVerdict, 'safe-harbor');

  const pendulumAtSea = evaluateHarrisonChronometer(12, 17.0, 'gravity-pendulum', 81);
  assert.ok(pendulumAtSea.totalVoyageDriftSec > 3000);
  assert.ok(pendulumAtSea.nauticalMileErrorAtTropicalLat > 500);
  assert.equal(pendulumAtSea.navigationVerdict, 'shipwreck-danger');
});

test('Lise Meitner (1938): U-235 climbs 5.7 MeV peak, rolls downhill thinning neck before scission at α = 0.68 (~200 MeV), while U-238 and Fe-56 control resist', () => {
  assert.equal(MEITNER_PREDICTIONS.length, 3);
  assert.equal(MEITNER_PREDICTIONS.filter((p) => p.isSupported).length, 1);

  const u235Uphill = evaluateMeitnerLiquidDropFission('U235-slow-n', 0.25);
  assert.equal(u235Uphill.deformationPhase, 'uphill-surface-tension');
  assert.equal(u235Uphill.hasCrossedSaddle, false);
  assert.equal(u235Uphill.hasScissioned, false);

  const u235Saddle = evaluateMeitnerLiquidDropFission('U235-slow-n', 0.45);
  assert.equal(u235Saddle.canFissionFromSlowNeutron, true);
  assert.ok(u235Saddle.excitationMeV > u235Saddle.fissionBarrierMeV);
  assert.equal(u235Saddle.hasCrossedSaddle, true);
  assert.equal(u235Saddle.hasScissioned, false);
  assert.ok(Math.abs(u235Saddle.netBarrierPotentialMeV - 5.7) < 1e-6);

  // α = 0.66 (right before splitting): energy has ALREADY dropped downhill from +5.7 MeV as 92-proton repulsion thins the neck!
  const u235NeckThinning = evaluateMeitnerLiquidDropFission('U235-slow-n', 0.66);
  assert.equal(u235NeckThinning.deformationPhase, 'downhill-neck-thinning');
  assert.equal(u235NeckThinning.hasCrossedSaddle, true);
  assert.equal(u235NeckThinning.hasScissioned, false);
  assert.ok(
    u235NeckThinning.netBarrierPotentialMeV < u235Saddle.netBarrierPotentialMeV,
    'Expected potential energy to roll downhill between α=0.45 peak and α=0.68 scission'
  );

  const u235Scission = evaluateMeitnerLiquidDropFission('U235-slow-n', 0.68);
  assert.equal(u235Scission.deformationPhase, 'scission-snapped');
  assert.equal(u235Scission.hasScissioned, true);
  assert.equal(u235Scission.massDefectU, 0.2147);
  assert.ok(Math.abs(u235Scission.releasedEnergyMeV - 200.0) < 0.2);

  const u238 = evaluateMeitnerLiquidDropFission('U238-slow-n', 0.85);
  assert.equal(u238.canFissionFromSlowNeutron, false);
  assert.ok(u238.excitationMeV < u238.fissionBarrierMeV);
  assert.equal(u238.deformationPhase, 'blocked-by-barrier');
  assert.equal(u238.hasScissioned, false);
  assert.equal(u238.releasedEnergyMeV, 0);

  const fe56 = evaluateMeitnerLiquidDropFission('Fe56', 0.85);
  assert.equal(fe56.atomicNumberZ, 26);
  assert.equal(fe56.canFissionFromSlowNeutron, false);
  assert.equal(fe56.deformationPhase, 'blocked-by-barrier');
  assert.equal(fe56.hasScissioned, false);
  assert.equal(fe56.releasedEnergyMeV, 0);
});

test('Wave 1 Sequential Placement & Single-Concept Archival Drawer Integrity', () => {
  // 1. Eratosthenes sits in Math M3 immediately after M3.3 and before M3.4
  const mathM3 = MATH_COURSE_MODULES.find((m) => m.id === 'math-m3')!;
  const m3Ids = mathM3.lessons.map((l) => l.id);
  assert.equal(m3Ids.indexOf('math-m3-3b'), m3Ids.indexOf('math-m3-3') + 1);
  assert.equal(m3Ids.indexOf('math-m3-4'), m3Ids.indexOf('math-m3-3b') + 1);

  // 2. Carnot sits at end of Physics M4 immediately after P4.8 (Latent Heat)
  const physM4 = PHYSICS_COURSE_MODULES.find((m) => m.id === 'phys-m4')!;
  const m4Ids = physM4.lessons.map((l) => l.id);
  assert.equal(m4Ids.indexOf('phys-c-4-9'), m4Ids.indexOf('phys-c-4-8') + 1);

  // 3. Harrison sits in Physics M5 immediately after P5.2 (SHM Period) and before P5.3
  const physM5 = PHYSICS_COURSE_MODULES.find((m) => m.id === 'phys-m5')!;
  const m5Ids = physM5.lessons.map((l) => l.id);
  assert.equal(m5Ids.indexOf('phys-c-5-2b'), m5Ids.indexOf('phys-c-5-2') + 1);
  assert.equal(m5Ids.indexOf('phys-c-5-3'), m5Ids.indexOf('phys-c-5-2b') + 1);

  // 4. Lise Meitner sits in Physics M6 immediately after P6.7 and strictly BEFORE P6.8 Course Capstone
  const physM6 = PHYSICS_COURSE_MODULES.find((m) => m.id === 'phys-m6')!;
  const m6Ids = physM6.lessons.map((l) => l.id);
  assert.equal(m6Ids.indexOf('phys-c-6-7b'), m6Ids.indexOf('phys-c-6-7') + 1);
  assert.equal(m6Ids.indexOf('phys-c-6-8'), m6Ids.indexOf('phys-c-6-7b') + 1);

  // 5. All 4 Wave 1 lessons carry archival Evidence (howWeKnow) drawers
  for (const id of ['math-m3-3b', 'phys-c-4-9', 'phys-c-5-2b', 'phys-c-6-7b']) {
    const lesson = getLessonById(id);
    assert.ok(lesson, `Expected lesson ${id} in ALL_LESSONS`);
    assert.ok(
      lesson.howWeKnow &&
        lesson.howWeKnow.sources.length >= 1 &&
        lesson.howWeKnow.whatItEstablishes.length > 20,
      `Expected archival howWeKnow drawer on ${id}`
    );
  }
});
