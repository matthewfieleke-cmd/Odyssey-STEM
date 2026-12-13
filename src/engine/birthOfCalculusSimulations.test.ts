import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateArchimedesPolygonForge,
  evaluateFtcSlopeAreaMachine,
  evaluateLeibnizCharacteristicTriangle,
  evaluateLeibnizFeudAndGears,
  evaluateNewtonAppleMoonOrbit,
  evaluateNewtonFluxionRamp,
  evaluateZenoAchillesRace,
  evaluateZenoCurveZoom,
  evaluateZenoRoomHalving,
  evaluateZenoStrobeArrow,
} from './birthOfCalculusSimulations';
import { MC_BIRTH_OF_CALCULUS_LESSONS } from '../data/mathCourse/m7BirthOfCalculus';
import { getSubjectSubtopics } from '../data/subjectCatalog';

test('Lab 1A: Zeno room-crossing halving converges monotonically toward finite 2.000 s limit while fixed pauses diverge', () => {
  const s1 = evaluateZenoRoomHalving(1, 'halving-time');
  assert.equal(s1.cumulativeDistanceRooms, 0.5);
  assert.equal(s1.cumulativeTimeSec, 1.0);
  assert.equal(s1.timeLimitSec, 2.0);

  const s10 = evaluateZenoRoomHalving(10, 'halving-time');
  assert.ok(s10.cumulativeDistanceRooms > 0.999 && s10.cumulativeDistanceRooms < 1.0);
  assert.ok(s10.cumulativeTimeSec > 1.998 && s10.cumulativeTimeSec < 2.0);
  assert.equal(s10.remainingRoomGap, Math.pow(0.5, 10));

  const sEqual = evaluateZenoRoomHalving(10, 'equal-pause');
  assert.equal(sEqual.cumulativeTimeSec, 10.0);
  assert.equal(sEqual.timeLimitSec, null);
});

test('Lab 1B: Achilles vs. Tortoise stays strictly before 10.000 s under Zeno catch-up stages and overtakes smoothly on real clock', () => {
  const zeno6 = evaluateZenoAchillesRace('zeno-stages', 6);
  assert.equal(zeno6.limitTimeSec, 10);
  assert.equal(zeno6.limitPositionMeters, 100);
  assert.ok(zeno6.elapsedSec < 10 && zeno6.elapsedSec > 9.999);
  assert.equal(zeno6.hasOvertaken, false);
  assert.ok(zeno6.gapMeters > 0);

  const realTie = evaluateZenoAchillesRace('real-clock', 10);
  assert.equal(realTie.achillesMeters, 100);
  assert.equal(realTie.tortoiseMeters, 100);
  assert.equal(realTie.gapMeters, 0);

  const realPast = evaluateZenoAchillesRace('real-clock', 11.5);
  assert.equal(realPast.hasOvertaken, true);
  assert.ok(realPast.achillesMeters > realPast.tortoiseMeters);
});

test('Lab 2A & 2B: Zeno Strobe Arrow hits 0/0 at Δt = 0, locks onto 6t₀ + 6 as Δt → 0, and flattens curvature 100× under zoom', () => {
  const frozen = evaluateZenoStrobeArrow(2.0, 0, true);
  assert.equal(frozen.isFrozenZero, true);
  assert.equal(frozen.deltaXMeters, 0);
  assert.equal(frozen.averageSpeedMps, null);
  assert.equal(frozen.exactLimitSpeedMps, 18);

  const coarse = evaluateZenoStrobeArrow(2.0, 0.5, false);
  const fine = evaluateZenoStrobeArrow(2.0, 0.005, false);
  assert.equal(coarse.averageSpeedMps, 19.5);
  assert.ok(Math.abs(fine.averageSpeedMps! - 18) < 0.02);
  assert.ok(fine.errorFromLimitMps! < coarse.errorFromLimitMps!);

  const zoom1 = evaluateZenoCurveZoom(2.0, 1);
  const zoom100 = evaluateZenoCurveZoom(2.0, 100);
  assert.equal(zoom1.tangentSlopeMps, 18);
  assert.equal(zoom100.tangentSlopeMps, 18);
  // 100× zoom shrinks halfWindow 100×, crushing quadratic sag 10,000× and relative deviation 100×!
  assert.ok(Math.abs(zoom1.quadraticSagMeters / zoom100.quadraticSagMeters - 10000) < 1e-6);
  assert.ok(zoom100.curvatureDeviationPct < 0.2);
});

test('Lab 3A & 3B: Newton fluxion 2t + o approaches 2t and Woolsthorpe 1/r² dilution (4.90 m / 60² = 1.361 mm) uniquely closes Kepler ellipses', () => {
  const flux = evaluateNewtonFluxionRamp(3.0, 0.001);
  assert.equal(flux.fluentY, 9);
  assert.equal(flux.exactFluxionYDot, 6);
  assert.ok(Math.abs(flux.newtonMomentRatio - 6.001) < 1e-9);
  assert.equal(flux.secondFluxionAccel, 2);

  const invSq = evaluateNewtonAppleMoonOrbit(2, 0.86);
  assert.equal(invSq.dilutionFactorAt60Re, 3600);
  assert.ok(Math.abs(invSq.predictedMoonDrop1SecMm - 1.361111) < 1e-3);
  assert.equal(invSq.matchesLunarObservation, true);
  assert.equal(invSq.orbitClassification, 'closed-kepler-ellipse');

  const invR = evaluateNewtonAppleMoonOrbit(1, 0.86);
  assert.equal(invR.matchesLunarObservation, false);
  assert.equal(invR.orbitClassification, 'precessing-rosette');

  const invCube = evaluateNewtonAppleMoonOrbit(3, 0.86);
  assert.equal(invCube.matchesLunarObservation, false);
  assert.equal(invCube.orbitClassification, 'unstable-spiral-or-escape');
});

test('Lab 4A & 4B: Leibniz characteristic triangle & ribbon sum approach exact slope and ∫₀³ y dx = 8.8125, and gear chain multiplies rates', () => {
  const coarse = evaluateLeibnizCharacteristicTriangle(1.6, 0.75, 'leibniz');
  const fine = evaluateLeibnizCharacteristicTriangle(1.6, 0.1, 'leibniz');
  assert.equal(fine.exactIntegralZeroToThree, 8.8125);
  assert.ok(
    Math.abs(fine.secantSlope - fine.exactSlope) < Math.abs(coarse.secantSlope - coarse.exactSlope)
  );
  assert.ok(
    Math.abs(fine.riemannRibbonSum - 8.8125) < Math.abs(coarse.riemannRibbonSum - 8.8125)
  );
  assert.ok(fine.slopeExpression.includes('dy / dx'));

  const newtonStyle = evaluateLeibnizCharacteristicTriangle(1.6, 0.1, 'newton');
  assert.ok(newtonStyle.slopeExpression.includes('ẏ / ẋ'));

  const gears = evaluateLeibnizFeudAndGears('1712-royalsociety', 2.5, 3.0);
  assert.equal(gears.totalDyDx, 7.5);
  assert.ok(gears.milestone.headline.includes('Newton Secretly Writes'));
});

test('Lab 5A & 5B: Archimedes exhaustion obeys geometric 1/4 scaling toward 32/3, and FTC machine satisfies A′(x) = f(x) identically', () => {
  const layer0 = evaluateArchimedesPolygonForge(0, false);
  assert.equal(layer0.triangleCount, 1);
  assert.equal(layer0.exhaustionArea, 8);

  const layer4 = evaluateArchimedesPolygonForge(4, true);
  assert.equal(layer4.triangleCount, 31); // 2^(4+1) - 1
  assert.equal(layer4.layerAreas[0], 8);
  assert.equal(layer4.layerAreas[1], 2);
  assert.equal(layer4.layerAreas[2], 0.5);
  assert.equal(layer4.layerAreas[3], 0.125);
  assert.ok(layer4.pctExhausted > 99.9);
  assert.ok(Math.abs(layer4.exactParabolicArea - 32 / 3) < 1e-9);

  for (const curve of ['galileo-ramp', 'parabola', 'wave'] as const) {
    const m = evaluateFtcSlopeAreaMachine(curve, 2.0);
    assert.equal(m.areaTangentSlopeApx, m.heightFx);
    assert.ok(Math.abs(m.sliverAreaDa - m.heightFx * m.sliverDx) < 1e-9);
  }
  const ramp3 = evaluateFtcSlopeAreaMachine('galileo-ramp', 3.0);
  assert.equal(ramp3.heightFx, 6);
  assert.equal(ramp3.accumulatedAreaAx, 9);
});

test('Birth of Calculus 3D subtopic room contains all 5 dual-lab chapters (MC.1–MC.5) inside Mathematics', () => {
  assert.equal(MC_BIRTH_OF_CALCULUS_LESSONS.length, 5);
  const mathSubs = getSubjectSubtopics('math');
  const birthRoom = mathSubs.find((s) => s.id === 'math-mc');
  assert.ok(birthRoom, 'Mathematics must expose the math-mc Birth of Calculus 3D subtopic room');
  assert.equal(birthRoom.lessons.length, 5);
  for (const lesson of birthRoom.lessons) {
    const widgetSteps = lesson.steps.filter((st) => Boolean(st.widget));
    assert.equal(
      widgetSteps.length,
      2,
      `Birth of Calculus lesson ${lesson.id} must feature 2 distinct interactive labs`
    );
  }
});
