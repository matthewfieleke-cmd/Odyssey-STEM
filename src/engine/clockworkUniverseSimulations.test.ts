import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESCARTES_MOTION_PRESETS,
  evaluateDescartesMotionPreset,
} from './mathCourseSimulations';
import {
  KEPLER_SOLAR_SYSTEM_PLANETS,
  WATER_GRAMS_PER_BEAT,
  evaluateCustomKeplerPlanet,
  evaluateGalileoParabola,
  evaluateGalileoRampWaterClock,
  evaluateGalileoStringRatio,
  evaluateKeplerEqualAreaState,
  evaluateTwoPinStringEllipse,
  evaluateTychoMarsOrbitFit,
  solveKeplerEccentricAnomaly,
} from './clockworkUniverseSimulations';
import { LESSONS_BY_ID } from '../data/lessons';

test('Descartes Distance-vs-Time presets map speed to geometric slope and ramp curve to changing instantaneous slope', () => {
  assert.equal(DESCARTES_MOTION_PRESETS.length, 4);

  const still = evaluateDescartesMotionPreset('still', 3);
  assert.equal(still.distanceM, 3);
  assert.equal(still.instantSpeedMs, 0);
  assert.equal(still.stepAverageSpeedMs, 0);
  assert.equal(still.preset.isCurved, false);

  const walk = evaluateDescartesMotionPreset('walk', 4);
  assert.equal(walk.distanceM, 6);
  assert.equal(walk.instantSpeedMs, 1.5);
  assert.equal(walk.stepAverageSpeedMs, 1.5);
  assert.equal(walk.preset.isCurved, false);

  const sprint = evaluateDescartesMotionPreset('sprint', 3);
  assert.equal(sprint.distanceM, 9);
  assert.equal(sprint.instantSpeedMs, 3);
  assert.equal(sprint.stepAverageSpeedMs, 3);

  const ramp = evaluateDescartesMotionPreset('ramp', 4);
  assert.equal(ramp.preset.isCurved, true);
  assert.equal(ramp.distanceM, 8); // 0.5 * 4^2 = 8
  assert.equal(ramp.instantSpeedMs, 4); // d/dt (0.5 t^2) = t = 4
  assert.equal(ramp.stepRiseM, 3.5); // between t=3 (4.5m) and t=4 (8.0m)
});

test('Galileo ramp & bottom-hole water clock yields 1, 4, 9, 16 inches, odd step gains 1, 3, 5, 7, and linear water mass', () => {
  const s1 = evaluateGalileoRampWaterClock(1, 1);
  const s2 = evaluateGalileoRampWaterClock(2, 1);
  const s3 = evaluateGalileoRampWaterClock(3, 1);
  const s4 = evaluateGalileoRampWaterClock(4, 1);

  assert.equal(s1.distanceIn, 1);
  assert.equal(s2.distanceIn, 4);
  assert.equal(s3.distanceIn, 9);
  assert.equal(s4.distanceIn, 16);

  assert.deepEqual(
    s4.beatRows.map((b) => b.totalDistanceIn),
    [1, 4, 9, 16]
  );
  assert.deepEqual(
    s4.beatRows.map((b) => b.intervalGainIn),
    [1, 3, 5, 7]
  );
  assert.deepEqual(
    s4.beatRows.map((b) => b.waterGrams),
    [
      WATER_GRAMS_PER_BEAT,
      2 * WATER_GRAMS_PER_BEAT,
      3 * WATER_GRAMS_PER_BEAT,
      4 * WATER_GRAMS_PER_BEAT,
    ]
  );

  // Medium (2x) groove scales total distances to 2, 8, 18, 32 inches while keeping odd ratios 1:3:5:7
  const steep = evaluateGalileoRampWaterClock(3, 2);
  assert.equal(steep.distanceIn, 18);
  assert.deepEqual(
    steep.beatRows.map((b) => b.oddMultiplier),
    [1, 3, 5, 7]
  );
});

test('Galileo plucked lute string ratios verify 2:1 octave, 3:2 fifth, and Vincenzo Galilei 4x tension square law', () => {
  const unison = evaluateGalileoStringRatio('unison');
  assert.equal(unison.frequencyMultiplier, 1);
  assert.equal(unison.tensionWeightMultipleForSamePitch, 1);

  const fifth = evaluateGalileoStringRatio('fifth');
  assert.equal(fifth.frequencyMultiplier, 1.5);
  assert.equal(fifth.frequencyRatioText, '3 : 2');
  assert.equal(fifth.tensionWeightMultipleForSamePitch, 2.25);

  const octave = evaluateGalileoStringRatio('octave');
  assert.equal(octave.frequencyMultiplier, 2);
  assert.equal(octave.frequencyRatioText, '2 : 1');
  assert.equal(octave.tensionWeightMultipleForSamePitch, 4);
});

test('Galileo compound parabola combines linear horizontal coasting with t² vertical drop and contrasts Aristotle impetus myth', () => {
  const p = evaluateGalileoParabola(4, 10, 1);
  assert.equal(p.currentX, 40);
  assert.equal(p.currentDropY, 16);
  assert.deepEqual(
    p.beatSnapshots.map((b) => [b.xHoriz, b.yDrop]),
    [
      [0, 0],
      [10, 1],
      [20, 4],
      [30, 9],
      [40, 16],
    ]
  );
  // Aristotle's impetus path flies nearly flat out to the knee before dropping straight down vertically
  assert.ok(p.aristotleMythPath[1].yDrop < 2);
  assert.ok(p.aristotleMythPath[1].xHoriz > 25);
  assert.equal(p.aristotleMythPath[2].xHoriz, p.aristotleMythPath[1].xHoriz);
  assert.equal(p.aristotleMythPath[2].yDrop, 16);
});

test('Kepler First Law Lab 1A & Lab 1B: taut-string sum r1 + r2 = 2a invariant and Tycho Mars 8-arcminute crisis', () => {
  for (const deg of [0, 37, 90, 143, 180, 265, 330]) {
    const state = evaluateTwoPinStringEllipse(0.6, deg, 2.5);
    assert.ok(
      Math.abs(state.sumR1PlusR2 - 5.0) < 1e-2,
      `Expected r1 + r2 = 5.00 at θ=${deg}°, got ${state.sumR1PlusR2}`
    );
    assert.equal(state.totalStringLoopSpan2A, 5.0);
  }
  const circle = evaluateTwoPinStringEllipse(0, 120, 2.5);
  assert.equal(circle.isPerfectGreekCircle, true);
  assert.equal(circle.focalOffsetC, 0);
  assert.equal(circle.semiMinorB, 2.5);

  const centered = evaluateTychoMarsOrbitFit('greek-centered-circle');
  const equant = evaluateTychoMarsOrbitFit('greek-equant-circle');
  const kepler = evaluateTychoMarsOrbitFit('kepler-ellipse');

  assert.ok(centered.maxErrorArcmin > 300);
  assert.equal(centered.matchesTychoLedger, false);

  assert.equal(equant.maxErrorArcmin, 8.0);
  assert.equal(equant.matchesTychoLedger, false);

  assert.ok(kepler.maxErrorArcmin <= 0.5);
  assert.equal(kepler.matchesTychoLedger, true);
  assert.equal(kepler.sightings.length, 8);
});

test('Kepler Second Law Equal-Area Sweeper keeps perihelion and aphelion sector areas equal and speeds inversely proportional to r', () => {
  const E = solveKeplerEccentricAnomaly(1.1, 0.5);
  assert.ok(Math.abs(E - 0.5 * Math.sin(E) - 1.1) < 1e-8);

  const state = evaluateKeplerEqualAreaState(0.5, 0.25, 0.1);
  assert.ok(
    Math.abs(
      state.perihelionWedge.areaPercentOfOrbit - state.aphelionWedge.areaPercentOfOrbit
    ) <= 0.2,
    `Expected equal 10% swept areas, got ${state.perihelionWedge.areaPercentOfOrbit}% vs ${state.aphelionWedge.areaPercentOfOrbit}%`
  );
  assert.ok(state.perihelionWedge.arcLengthAu > state.aphelionWedge.arcLengthAu);
  assert.ok(state.perihelionWedge.midRadiusAu < state.aphelionWedge.midRadiusAu);

  // r_peri * v_peri == r_aph * v_aph (with a = 1, r_peri = 1 - e = 0.5, r_aph = 1 + e = 1.5 => v_peri / v_aph = 3.0)
  assert.equal(state.periToAphSpeedRatio, 3);
  assert.ok(
    Math.abs(0.5 * state.perihelionSpeedKmS - 1.5 * state.aphelionSpeedKmS) < 0.05,
    'Angular momentum r * v must match at perihelion and aphelion'
  );
});

test('Kepler Third Law Cosmic Harmony verifies T² = a³ across solar-system planets and custom Test World', () => {
  assert.equal(KEPLER_SOLAR_SYSTEM_PLANETS.length, 6);
  for (const planet of KEPLER_SOLAR_SYSTEM_PLANETS) {
    assert.ok(
      Math.abs(planet.harmonyRatioT2OverA3 - 1) < 0.015,
      `${planet.name} should satisfy T²/a³ ≈ 1, got ${planet.harmonyRatioT2OverA3}`
    );
  }

  const asteroid4Au = evaluateCustomKeplerPlanet(4.0);
  assert.equal(asteroid4Au.aCubed, 64);
  assert.equal(asteroid4Au.tSquared, 64);
  assert.equal(asteroid4Au.periodYears, 8);
  assert.equal(asteroid4Au.harmonyRatioT2OverA3, 1);
});

test('Clockwork Universe lesson wiring: Math M2.1 Descartes slide + Physics M7 P7.1–P7.5 including two separate labs in Kepler First Law', () => {
  const m21 = LESSONS_BY_ID['math-m2-1'];
  assert.ok(m21, 'math-m2-1 must exist');
  assert.equal(m21.steps.length, 5, 'math-m2-1 must include extra Descartes speed-as-slope slide');
  assert.equal(m21.steps[1].id, 'math-m2-1-s1b');
  assert.equal(m21.steps[1].widget?.type, 'math-linear-lab');
  if (m21.steps[1].widget?.type === 'math-linear-lab') {
    assert.equal(m21.steps[1].widget.mode, 'descartes-motion');
  }

  const p73 = LESSONS_BY_ID['phys-c-7-3'];
  assert.ok(p73, 'phys-c-7-3 Kepler First Law must exist');
  assert.equal(p73.steps.length, 5, 'phys-c-7-3 must house TWO separate interactive labs + Why It Works + Your Turn + Apply It');
  assert.equal(p73.steps[0].widget?.type, 'physics-kepler-lab');
  assert.equal(p73.steps[1].widget?.type, 'physics-kepler-lab');
  if (
    p73.steps[0].widget?.type === 'physics-kepler-lab' &&
    p73.steps[1].widget?.type === 'physics-kepler-lab'
  ) {
    assert.equal(p73.steps[0].widget.mode, 'ellipse-pins');
    assert.equal(p73.steps[1].widget.mode, 'tycho-mars-fit');
  }
});
