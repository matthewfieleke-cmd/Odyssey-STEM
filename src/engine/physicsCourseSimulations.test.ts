import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FRESH_WATER_DENSITY,
  SEAWATER_DENSITY,
  checkStarSpectrumMatch,
  evaluateCollision1D,
  evaluateCoulombForce,
  evaluateDualHullChallenge,
  evaluateEnergyTrack,
  evaluateFluidPressure,
  evaluateForceBalance,
  evaluateFreeFall,
  evaluateHeatingCurve,
  evaluateHullBuoyancy,
  evaluateInductionVoltage,
  evaluateKinematics1D,
  evaluateRelativeVelocity,
  evaluateReversingCart,
  evaluateSeriesParallelCircuit,
  evaluateSnellRefraction,
  evaluateSpringOscillator,
  evaluateThermalMixing,
  evaluateTorqueBeam,
  evaluateWaveSuperposition,
  sampleReversingCartCurve,
} from './physicsCourseSimulations';
import {
  PHYSICS_COURSE_BY_ID,
  PHYSICS_COURSE_LESSONS,
  PHYSICS_COURSE_MODULES,
} from '../data/physicsCourse';
import { ALL_LESSONS, CORE_DISCOVERY_LESSONS, LESSONS_BY_ID } from '../data/lessons';

test('Module 1: 1D kinematics, relative frames, and free-fall vacuum vs air drag', () => {
  const k = evaluateKinematics1D(0, 2, 2, 4);
  assert.equal(k.v, 10);
  assert.equal(k.x, 24); // 2*4 + 0.5*2*16 = 24

  const rel = evaluateRelativeVelocity(4, 6);
  assert.equal(rel.vRelativeMs, -2);
  assert.match(rel.directionLabel, /left/i);

  const vac = evaluateFreeFall(100, 3, false, 1);
  const drag = evaluateFreeFall(100, 3, true, 1);
  assert.ok(vac.vDownMs > drag.vDownMs, 'Vacuum fall should exceed air-drag fall speed');
  assert.ok(drag.accelDownMs2 < vac.accelDownMs2, 'Air drag should reduce downward acceleration');
});

test('Model Lesson P2.4: 2 kg cart moving right (+3 m/s) under constant -2 N leftward force', () => {
  const baseParams = { massKg: 2, v0Ms: 3, leftForceN: 2, releaseTimeS: null, frictionCoeffMu: 0 };

  // At t = 3.0 s: v = 0, x = 4.5 m, yet netForce = -2 N and slope = -1 m/s^2!
  const atTurn = evaluateReversingCart(baseParams, 3.0);
  assert.equal(atTurn.v, 0);
  assert.equal(atTurn.x, 4.5);
  assert.equal(atTurn.netForceN, -2);
  assert.equal(atTurn.velocitySlopeMs2, -1);
  assert.equal(atTurn.turningTimeS, 3);
  assert.equal(atTurn.isAtZeroVelocity, true);

  // Resuming past turnaround: at t = 5.0 s cart accelerates left to -2 m/s
  const afterTurn = evaluateReversingCart(baseParams, 5.0);
  assert.equal(afterTurn.v, -2);
  assert.equal(afterTurn.x, 2.5);
  assert.equal(afterTurn.isMovingRight, false);

  // Transfer Challenge: releasing force early at t = 1.5 s leaves constant +1.5 m/s forever
  const earlyReleaseParams = { ...baseParams, releaseTimeS: 1.5 };
  const coastingAt5 = evaluateReversingCart(earlyReleaseParams, 5.0);
  assert.equal(coastingAt5.v, 1.5);
  assert.equal(coastingAt5.a, 0);
  assert.equal(coastingAt5.netForceN, 0);
  assert.equal(coastingAt5.velocitySlopeMs2, 0);
  assert.equal(coastingAt5.turningTimeS, null);

  // Testing assumption: adding track friction shortens turnaround time
  const withFriction = evaluateReversingCart({ ...baseParams, frictionCoeffMu: 0.1 }, 4.0);
  assert.ok(
    withFriction.turningTimeS !== null && withFriction.turningTimeS < 3.0,
    'Friction opposing rightward motion should bring v to 0 before 3.0 s'
  );

  const curve = sampleReversingCartCurve(baseParams, 6, 0.5);
  assert.equal(curve.length, 13);
});

test('Module 2: Force balance, static/kinetic friction, and torque beam equilibrium', () => {
  const hold = evaluateForceBalance(5, 15, 0, 0.4, 0.25);
  assert.equal(hold.stateLabel, 'Static Hold');
  assert.equal(hold.accelMs2, 0);
  assert.equal(hold.frictionForceN, -15);

  const slide = evaluateForceBalance(5, 30, 0, 0.4, 0.25);
  assert.equal(slide.stateLabel, 'Accelerating Right');
  assert.ok(slide.accelMs2 > 0);

  const balanced = evaluateTorqueBeam(4, 1.5, 3, 2.0);
  assert.equal(balanced.balanceStatus, 'Balanced');
  assert.equal(balanced.netTorqueNm, 0);
});

test('Module 3: Energy conservation with/without friction and elastic vs inelastic collisions', () => {
  const ideal = evaluateEnergyTrack(2, 10, 0, 0);
  assert.equal(ideal.thermalJ, 0);
  assert.equal(ideal.keJ, ideal.totalInitialJ);

  const withFric = evaluateEnergyTrack(2, 10, 0, 0.25);
  assert.ok(withFric.thermalJ > 0);
  assert.ok(Math.abs(withFric.keJ + withFric.thermalJ - withFric.totalInitialJ) < 0.05);

  const sticky = evaluateCollision1D(3, 4, 1, 0, 'inelastic');
  assert.equal(sticky.pBefore, sticky.pAfter);
  assert.equal(sticky.v1After, 3);
  assert.equal(sticky.v2After, 3);
  assert.equal(sticky.keLostJ, 6);

  const elastic = evaluateCollision1D(2, 4, 2, 0, 'elastic');
  assert.equal(elastic.pBefore, elastic.pAfter);
  assert.equal(elastic.v1After, 0);
  assert.equal(elastic.v2After, 4);
  assert.equal(elastic.keLostJ, 0);
});

test('Module 4 & Capstone P6.8: Fluid pressure, Archimedes hull buoyancy, seawater lift, thermal mixing & phase plateaus', () => {
  const press = evaluateFluidPressure(10, FRESH_WATER_DENSITY);
  assert.ok(press.gaugePressureKPa > 95 && press.gaugePressureKPa < 101);
  assert.ok(press.atmospheres > 1.9 && press.atmospheres < 2.05);

  // Capstone spec: L = 2.0, H = 0.80, shell = 40 kg, minFreeboard = 0.25 m
  const safeHull = evaluateHullBuoyancy({
    hullLengthM: 2.0,
    hullWidthM: 1.0,
    hullHeightM: 0.8,
    hullShellMassKg: 40,
    payloadMassKg: 760,
    minFreeboardM: 0.25,
    fluidDensityKgM3: FRESH_WATER_DENSITY,
  });
  assert.equal(safeHull.totalMassKg, 800);
  assert.equal(safeHull.displacedVolumeM3, 0.8);
  assert.equal(safeHull.draftM, 0.4);
  assert.equal(safeHull.freeboardM, 0.4);
  assert.equal(safeHull.meetsDeckSpec, true);

  // Overloaded payload: freeboard fails (< 0.25 m)
  const tooLow = evaluateHullBuoyancy({
    hullLengthM: 2.0,
    hullWidthM: 1.0,
    hullHeightM: 0.8,
    hullShellMassKg: 40,
    payloadMassKg: 1200,
    minFreeboardM: 0.25,
    fluidDensityKgM3: FRESH_WATER_DENSITY,
  });
  assert.equal(tooLow.floats, true);
  assert.equal(tooLow.meetsDeckSpec, false);
  assert.equal(tooLow.statusLabel, 'Floats Too Low');

  // Saltwater rides higher (shallower draft, larger freeboard) than freshwater
  const saltHull = evaluateHullBuoyancy({
    hullLengthM: 2.0,
    hullWidthM: 1.0,
    hullHeightM: 0.8,
    hullShellMassKg: 40,
    payloadMassKg: 760,
    minFreeboardM: 0.25,
    fluidDensityKgM3: SEAWATER_DENSITY,
  });
  assert.ok(saltHull.draftM < safeHull.draftM);
  assert.ok(saltHull.freeboardM > safeHull.freeboardM);

  // Equal-Mass Dual-Hull Challenge: narrow vs wide equal-mass hulls displace identical water volume at different depths!
  const dual = evaluateDualHullChallenge(
    {
      hullLengthM: 2.0,
      hullWidthM: 0.8,
      hullHeightM: 0.8,
      hullShellMassKg: 40,
      payloadMassKg: 760,
      minFreeboardM: 0.25,
    },
    {
      hullLengthM: 2.0,
      hullWidthM: 1.6,
      hullHeightM: 0.8,
      hullShellMassKg: 40,
      payloadMassKg: 760,
      minFreeboardM: 0.25,
    }
  );
  assert.equal(dual.challengeSolved, true);
  assert.equal(dual.sameTotalMass, true);
  assert.equal(dual.differentDepths, true);
  assert.equal(dual.sameDisplacedVolume, true);
  assert.equal(dual.hullA.displacedVolumeM3, dual.hullB.displacedVolumeM3);
  assert.equal(dual.hullA.draftM, 0.5);
  assert.equal(dual.hullB.draftM, 0.25);

  // Thermal mixing & phase-change plateaus
  const mix = evaluateThermalMixing(1, 90, 3, 10);
  assert.equal(mix.equilibriumTempC, 30);

  const melting = evaluateHeatingCurve(200);
  assert.equal(melting.tempC, 0);
  assert.equal(melting.phase, 'Melting (Ice + Water)');

  const boiling = evaluateHeatingCurve(1500);
  assert.equal(boiling.tempC, 100);
  assert.equal(boiling.phase, 'Boiling (Water + Steam)');
});

test('Module 5 & 6: SHM springs, wave interference, Snell TIR, circuits, induction & starlight spectra', () => {
  const s1 = evaluateSpringOscillator(100, 1, 0.2, 0);
  const s4 = evaluateSpringOscillator(100, 4, 0.2, 0);
  assert.ok(Math.abs(s4.periodS / s1.periodS - 2) < 0.05, '4x mass should double SHM period');

  const constructive = evaluateWaveSuperposition(1, 1, 0);
  const destructive = evaluateWaveSuperposition(1, 1, 180);
  assert.equal(constructive.resultantAmp, 2);
  assert.equal(destructive.resultantAmp, 0);
  assert.equal(destructive.interferenceType, 'Destructive');

  const refract = evaluateSnellRefraction(45, 1.0, 1.5);
  assert.equal(refract.totalInternalReflection, false);
  assert.ok(refract.refractedAngleDeg !== null && refract.refractedAngleDeg < 45);

  const tir = evaluateSnellRefraction(50, 1.5, 1.0);
  assert.equal(tir.totalInternalReflection, true);
  assert.equal(tir.refractedAngleDeg, null);

  const c1 = evaluateCoulombForce(2, -2, 1);
  const c2 = evaluateCoulombForce(2, -2, 2);
  assert.equal(c1.interaction, 'Attractive');
  assert.ok(Math.abs(c1.forceN / c2.forceN - 4) < 0.05, '2x distance quarters Coulomb force');

  const series = evaluateSeriesParallelCircuit(12, 6, 6, 'series');
  const parallel = evaluateSeriesParallelCircuit(12, 6, 6, 'parallel');
  assert.equal(series.rEqOhm, 12);
  assert.equal(parallel.rEqOhm, 3);
  assert.equal(parallel.totalCurrentA, 4);

  const stillMag = evaluateInductionVoltage(100, 0, 1.0);
  const movingMag = evaluateInductionVoltage(100, 3, 1.0);
  assert.equal(stillMag.inducedVoltageV, 0);
  assert.ok(movingMag.inducedVoltageV > 0);

  const vegaOk = checkStarSpectrumMatch('vega-h', ['H', 'He']);
  assert.equal(vegaOk.exactMatch, true);
  const vegaMissing = checkStarSpectrumMatch('vega-h', ['H']);
  assert.equal(vegaMissing.exactMatch, false);
  assert.deepEqual(vegaMissing.missing, ['He']);
});

test('Physics Curriculum DAG integrity: 56 lessons across 7 modules, acyclic prerequisites, clean titles, blank mathInputs, and registry sync', () => {
  assert.equal(PHYSICS_COURSE_MODULES.length, 7);
  assert.equal(PHYSICS_COURSE_LESSONS.length, 56);
  assert.equal(CORE_DISCOVERY_LESSONS.length, 16);
  assert.equal(ALL_LESSONS.length, 424);

  for (const mod of PHYSICS_COURSE_MODULES) {
    const expectedCount =
      mod.id === 'phys-m7' ? 5 : ['phys-m4', 'phys-m5', 'phys-m6'].includes(mod.id) ? 9 : 8;
    assert.equal(mod.lessons.length, expectedCount, `Module ${mod.id} must have ${expectedCount} lessons`);
  }

  const seenIds = new Set<string>();
  const indexById = new Map<string, number>();

  PHYSICS_COURSE_LESSONS.forEach((lesson, idx) => {
    assert.ok(!seenIds.has(lesson.id), `Duplicate Physics lesson id: ${lesson.id}`);
    seenIds.add(lesson.id);
    indexById.set(lesson.id, idx);
    assert.equal(lesson.subjectId, 'physics');
    assert.ok(LESSONS_BY_ID[lesson.id], `Missing ${lesson.id} in LESSONS_BY_ID`);
    assert.equal(lesson.title.includes('`'), false, `Raw backtick in lesson title: ${lesson.title}`);
    const expectedSteps = lesson.id === 'phys-c-7-3' ? 5 : 4;
    assert.equal(lesson.steps.length, expectedSteps, `Lesson ${lesson.id} must have ${expectedSteps} streamlined steps`);
    assert.ok(lesson.steps[0].widget, `Lesson ${lesson.id} step 1 must have an interactive widget`);
    const mathStep = lesson.steps[lesson.steps.length - 2];
    const quizStep = lesson.steps[lesson.steps.length - 1];
    assert.ok(mathStep.mathInput, `Lesson ${lesson.id} Your Turn step must have a numeric mathInput`);
    assert.equal(mathStep.mathInput?.placeholder, undefined, `Lesson ${lesson.id} mathInput must start blank`);
    assert.equal(quizStep.quiz?.options.length, 4, `Lesson ${lesson.id} Apply It step must have a 4-option quiz`);
    assert.ok(lesson.centralQuestion && lesson.centralQuestion.length > 10);
    assert.ok(lesson.interactionSummary && lesson.interactionSummary.length > 10);
    assert.ok(lesson.observableOutcome && lesson.observableOutcome.length > 10);
  });

  // Every prerequisite must exist and strictly precede the lesson (acyclic topological order)
  PHYSICS_COURSE_LESSONS.forEach((lesson, idx) => {
    for (const pid of lesson.prerequisiteIds ?? []) {
      assert.ok(PHYSICS_COURSE_BY_ID[pid], `Missing prerequisite ${pid} in ${lesson.id}`);
      const prereqIdx = indexById.get(pid);
      assert.ok(
        prereqIdx !== undefined && prereqIdx < idx,
        `Prerequisite ${pid} must precede ${lesson.id}`
      );
    }
  });

  // Model Lesson P2.3, integrated Mars Lander P2.6, Flagship Orbit P2.8 & Course Capstone P6.8 verified
  assert.equal(PHYSICS_COURSE_BY_ID['phys-c-2-4']?.badgeLabel, 'Model Lesson');
  assert.equal(PHYSICS_COURSE_BY_ID['phys-c-2-4']?.courseCode, 'P2.3');
  assert.equal(PHYSICS_COURSE_BY_ID['exp-physics-mars-lander']?.courseCode, 'P2.6');
  assert.equal(PHYSICS_COURSE_BY_ID['physics-orbit']?.courseCode, 'P2.8');
  assert.equal(PHYSICS_COURSE_BY_ID['phys-c-6-8']?.badgeLabel, 'Course Capstone');
});

