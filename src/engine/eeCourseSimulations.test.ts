import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateBasicOhmPower,
  evaluateReferenceNodeShift,
  evaluateMeterPlacement,
  evaluateDcNetwork,
  evaluateTheveninLoad,
  evaluateCircuitFault,
  evaluateLoadedVoltageDivider,
  evaluateRcStepResponse,
  evaluateRlStepResponse,
  evaluateAcRcFilter,
  evaluateRlcBandpass,
  evaluateDiodeSeriesCircuit,
  evaluateOpAmpFeedback,
  evaluateIdealTransformer,
  evaluateDcMotor,
  evaluateAdcConversion,
  evaluateSamplingAliasing,
  evaluateLakeStationReadout,
} from './eeCourseSimulations';
import { EE_COURSE_LESSONS, EE_COURSE_MODULES } from '../data/eeCourse';
import { ALL_LESSONS } from '../data/lessons';

test('M1: Ohm power, reference node invariance, and meter placement safety', () => {
  const basic = evaluateBasicOhmPower(12, 1000);
  assert.equal(basic.currentMa, 12);
  assert.equal(basic.powerMw, 144);
  assert.equal(basic.energyJoulesIn10s, 1.44);
  assert.equal(basic.chargeCoulombsIn10s, 0.12);

  // Moving ground shifts node labels while keeping resistor voltage drops invariant
  const g0 = evaluateReferenceNodeShift('node-0');
  const g1 = evaluateReferenceNodeShift('node-1');
  const g2 = evaluateReferenceNodeShift('node-2');
  assert.deepEqual(g0.nodeVoltages, { 'node-0': 0, 'node-1': 6, 'node-2': 9 });
  assert.deepEqual(g1.nodeVoltages, { 'node-0': -6, 'node-1': 0, 'node-2': 3 });
  assert.deepEqual(g2.nodeVoltages, { 'node-0': -9, 'node-1': -3, 'node-2': 0 });
  assert.equal(g1.vAcrossR1, 3.0);
  assert.equal(g1.vAcrossR2, 6.0);

  // Meter placement rules
  const vmPar = evaluateMeterPlacement('voltmeter-parallel');
  assert.equal(vmPar.isSafeAndValid, true);
  assert.equal(vmPar.fuseBlown, false);
  assert.equal(vmPar.actualLoadVoltageV, 6);

  const vmSer = evaluateMeterPlacement('voltmeter-series');
  assert.equal(vmSer.isSafeAndValid, false);
  assert.ok(vmSer.actualLoadCurrentMa < 0.01);

  const amSer = evaluateMeterPlacement('ammeter-series');
  assert.equal(amSer.isSafeAndValid, true);
  assert.equal(amSer.actualLoadCurrentMa, 6);

  const amPar = evaluateMeterPlacement('ammeter-parallel');
  assert.equal(amPar.isSafeAndValid, false);
  assert.equal(amPar.fuseBlown, true);
});

test('M2: Series/parallel networks, KCL/KVL residuals, Thevenin, and DC fault diagnosis', () => {
  const ser = evaluateDcNetwork('series', 12, 1000, 2000);
  assert.equal(ser.rEqOhm, 3000);
  assert.equal(ser.iTotalMa, 4);
  assert.equal(ser.v1V, 4);
  assert.equal(ser.v2V, 8);
  assert.equal(ser.kvlResidualV, 0);

  const par = evaluateDcNetwork('parallel', 12, 1000, 1000);
  assert.equal(par.rEqOhm, 500);
  assert.equal(par.i1Ma, 12);
  assert.equal(par.i2Ma, 12);
  assert.equal(par.iTotalMa, 24);
  assert.equal(par.kclResidualMa, 0);

  // Maximum power transfer at R_load = R_th
  const matched = evaluateTheveninLoad(6, 500, 500);
  assert.equal(matched.vLoadV, 3);
  assert.equal(matched.efficiencyPct, 50);

  const openR2 = evaluateCircuitFault('open-r2');
  assert.equal(openR2.vMidNodeV, 6);
  assert.equal(openR2.iSupplyMa, 0);

  const shortR2 = evaluateCircuitFault('short-r2');
  assert.equal(shortR2.vMidNodeV, 0);
  assert.ok(shortR2.iSupplyMa > 5.5);

  const weakSource = evaluateCircuitFault('high-rsource');
  assert.equal(weakSource.vSupplyNodeV, 3);
  assert.equal(weakSource.vMidNodeV, 1.5);
});

test('Model Lesson E2.6: Loaded voltage divider falls 3.00 V -> 2.00 V, KCL checks, and 100 Ω meets 5% spec', () => {
  const unloaded = evaluateLoadedVoltageDivider(1000, false, 1000, 6.0);
  assert.equal(unloaded.vOutV, 3.0);
  assert.equal(unloaded.iTopMa, 3.0);
  assert.equal(unloaded.iBotMa, 3.0);
  assert.equal(unloaded.iLoadMa, 0.0);

  const loaded1k = evaluateLoadedVoltageDivider(1000, true, 1000, 6.0);
  assert.equal(loaded1k.rBottomParallelOhm, 500);
  assert.equal(loaded1k.vOutV, 2.0);
  assert.equal(loaded1k.iTopMa, 4.0);
  assert.equal(loaded1k.iBotMa, 2.0);
  assert.equal(loaded1k.iLoadMa, 2.0);
  assert.equal(loaded1k.iTopMa, loaded1k.iBotMa + loaded1k.iLoadMa); // KCL!
  assert.equal(loaded1k.meetsFivePercentSpec, false);

  // 220 Ω is still outside 5% (V_out = 2.703 V < 2.85 V)
  const loaded220 = evaluateLoadedVoltageDivider(220, true, 1000, 6.0);
  assert.equal(loaded220.meetsFivePercentSpec, false);

  // 100 Ω meets the within-5% spec (2.857 V >= 2.85 V) at 31.43 mA supply current cost
  const loaded100 = evaluateLoadedVoltageDivider(100, true, 1000, 6.0);
  assert.ok(Math.abs(loaded100.vOutV - 2.857) < 0.002);
  assert.equal(loaded100.meetsFivePercentSpec, true);
  assert.ok(Math.abs(loaded100.iTopMa - 31.43) < 0.05);
  assert.ok(loaded100.iTopMa > loaded1k.iTopMa * 7);
});

test('M3: RC & RL step transients, time constants, stored energy, and flyback clamping', () => {
  const rc = evaluateRcStepResponse(5.0, 1000, 100, true);
  assert.equal(rc.tauMs, 100);
  assert.ok(Math.abs(rc.vAt1TauV - 3.161) < 0.01); // 63.2% of 5 V
  assert.ok(Math.abs(rc.vAt5TauV - 4.966) < 0.01); // 99.3% of 5 V
  assert.equal(rc.maxEnergyMicroJ, 1250); // 0.5 * 100e-6 * 25 = 1.25 mJ = 1250 uJ

  const rl = evaluateRlStepResponse(10.0, 100, 50);
  assert.equal(rl.tauMs, 0.5); // L/R = 0.05 / 100 = 0.5 ms
  assert.equal(rl.iFinalMa, 100);
  assert.ok(rl.flybackPeakVWithoutDiode > 100);
  assert.equal(rl.flybackPeakVWithDiode, 10.7);
});

test('M4: Dual-domain RC low-pass/high-pass filters and series RLC resonance', () => {
  // R = 1 kΩ, C = 1 µF -> f_c = 159.15 Hz
  const lpAtFc = evaluateAcRcFilter('low-pass', 1.0, 1.0, 159.15, 5.0);
  assert.ok(Math.abs(lpAtFc.cutoffHz - 159.15) < 0.1);
  assert.ok(Math.abs(lpAtFc.gainRatio - 0.707) < 0.005);
  assert.ok(Math.abs(lpAtFc.gainDb - -3.0) < 0.15);
  assert.ok(Math.abs(lpAtFc.phaseDeg - -45.0) < 0.5);

  const hpAtFc = evaluateAcRcFilter('high-pass', 1.0, 1.0, 159.15, 5.0);
  assert.ok(Math.abs(hpAtFc.gainRatio - 0.707) < 0.005);
  assert.ok(Math.abs(hpAtFc.phaseDeg - 45.0) < 0.5);

  // Series RLC at resonance: R=50, L=10mH, C=10uF -> f0 ≈ 503.3 Hz, |Z| = R = 50 Ω, gain = 1.0
  const rlc = evaluateRlcBandpass(50, 10, 10, 503.29);
  assert.ok(Math.abs(rlc.f0Hz - 503.3) < 0.5);
  assert.ok(Math.abs(rlc.zMagOhm - 50) < 0.5);
  assert.ok(Math.abs(rlc.bandpassGain - 1.0) < 0.01);
});

test('M5: Diodes, Op-Amp buffer solving E2.6, ideal transformer, and DC motor back-EMF', () => {
  const diodeOff = evaluateDiodeSeriesCircuit(0.4, 430, 0.7);
  assert.equal(diodeOff.isConducting, false);
  assert.equal(diodeOff.currentMa, 0);

  const diodeOn = evaluateDiodeSeriesCircuit(5.0, 430, 0.7);
  assert.equal(diodeOn.isConducting, true);
  assert.equal(diodeOn.currentMa, 10);

  const opAmp = evaluateOpAmpFeedback(1.0, 40, 10, 6.0);
  assert.equal(opAmp.unbufferedVoutV, 2.0);
  assert.equal(opAmp.bufferedVoutV, 3.0);
  assert.equal(opAmp.nonInvertingGain, 5.0);
  assert.equal(opAmp.nonInvertingVoutV, 5.0);
  assert.equal(opAmp.saturated, false);

  const xfmr = evaluateIdealTransformer(120, 0.1, 6);
  assert.equal(xfmr.vSecondaryV, 12);
  assert.equal(xfmr.iSecondaryA, 2);
  assert.equal(xfmr.iPrimaryA, 0.2);
  assert.equal(xfmr.powerW, 24);

  const motorCruise = evaluateDcMotor(12, 2, 10 / 12);
  assert.equal(motorCruise.iArmatureA, 1);
  assert.equal(motorCruise.mechanicalPowerOutW, 10);

  const motorStall = evaluateDcMotor(12, 2, 0);
  assert.equal(motorStall.iArmatureA, 6);
  assert.equal(motorStall.mechanicalPowerOutW, 0);
  assert.equal(motorStall.copperHeatLossW, 72);
});

test('M6 & Capstone E6.8: ADC quantization, Nyquist aliasing, and Odyssey Lake Station qualification', () => {
  const adc10 = evaluateAdcConversion(10, 3.3, 1.65);
  assert.equal(adc10.levels, 1024);
  assert.ok(Math.abs(adc10.lsbStepMv - 3.223) < 0.01);

  const alias = evaluateSamplingAliasing(9, 10);
  assert.equal(alias.isAliased, true);
  assert.equal(alias.apparentFreqHz, 1);

  // Failing baseline (fast filter τ = 0.05 s, coarse 6-bit ADC) triggers false alarm on the +1.50 V glitch!
  const baseline = evaluateLakeStationReadout({
    filterRKOhm: 5,
    filterCUf: 10,
    samplePeriodS: 0.2,
    adcBits: 6,
    alarmThresholdV: 1.25,
    confirmSamples: 1,
    injectSpike: true,
    injectStep: true,
  });
  assert.equal(baseline.falseAlarmTriggered, true);
  assert.equal(baseline.passesSpikeRejection, false);
  assert.equal(baseline.passesAccuracySpec, false);
  assert.equal(baseline.allRequirementsMet, false);

  // Qualified design: R = 20 kΩ, C = 25 µF (τ = 0.50 s), 10-bit ADC, T_s = 0.20 s (5 Hz), threshold = 1.25 V
  const qualified = evaluateLakeStationReadout({
    filterRKOhm: 20,
    filterCUf: 25,
    samplePeriodS: 0.2,
    adcBits: 10,
    alarmThresholdV: 1.25,
    confirmSamples: 2,
    injectSpike: true,
    injectStep: true,
  });
  assert.equal(qualified.tauS, 0.5);
  assert.equal(qualified.falseAlarmTriggered, false);
  assert.equal(qualified.passesSpikeRejection, true);
  assert.equal(qualified.passesDetectionDeadline, true);
  assert.equal(qualified.passesAccuracySpec, true);
  assert.equal(qualified.passesPowerBudget, true);
  assert.equal(qualified.allRequirementsMet, true);
  assert.ok(qualified.detectionLatencyS !== null && qualified.detectionLatencyS <= 1.5);
  assert.ok(qualified.estimatedPowerMw <= 15.0);
  assert.ok(qualified.samples.length > 100);
});

test('EE 48-lesson curriculum integrity: 6×8 modules, merged Flagship/Explorer labs, blank mathInput checks, acyclic DAG, and 404 total Odyssey lessons', () => {
  assert.equal(EE_COURSE_MODULES.length, 6);
  assert.equal(EE_COURSE_LESSONS.length, 48);

  for (const mod of EE_COURSE_MODULES) {
    assert.equal(
      mod.lessons.length,
      8,
      `EE subtopic ${mod.id} must have 8 lessons (within 6–8 cap), got ${mod.lessons.length}`
    );
  }

  const seenIds = new Set<string>();
  const seenCodes = new Set<string>();

  for (const lesson of EE_COURSE_LESSONS) {
    assert.ok(!seenIds.has(lesson.id), `Duplicate lesson id: ${lesson.id}`);
    seenIds.add(lesson.id);

    assert.ok(lesson.courseCode, `Missing courseCode on ${lesson.id}`);
    assert.ok(!seenCodes.has(lesson.courseCode), `Duplicate courseCode: ${lesson.courseCode}`);
    seenCodes.add(lesson.courseCode);

    assert.ok(!lesson.title.includes('`'), `Raw backtick in title: ${lesson.title}`);
    assert.ok(!lesson.subtitle.includes('`'), `Raw backtick in subtitle: ${lesson.subtitle}`);
    assert.ok(
      !(lesson.centralQuestion ?? '').includes('`'),
      `Raw backtick in centralQuestion: ${lesson.id}`
    );
    assert.ok(
      lesson.durationMinutes >= 5 && lesson.durationMinutes <= 7,
      `Expected 5–7 min lesson duration on ${lesson.id}, got ${lesson.durationMinutes}`
    );
    assert.equal(lesson.steps.length, 4, `Expected 4 steps in ${lesson.id}`);

    const mathSteps = lesson.steps.filter((s) => Boolean(s.mathInput));
    assert.ok(mathSteps.length >= 1, `Expected numeric mathInput check in ${lesson.id}`);
    for (const ms of mathSteps) {
      assert.equal(ms.mathInput?.placeholder, undefined, `No spoiler placeholder on ${lesson.id}`);
    }

    for (const prereqId of lesson.prerequisiteIds ?? []) {
      assert.ok(
        seenIds.has(prereqId),
        `Prerequisite ${prereqId} on ${lesson.id} must appear earlier in the course`
      );
    }
  }

  assert.ok(seenIds.has('ee-ohms-law'), 'Merged Flagship ee-ohms-law must sit inside EE_COURSE_LESSONS');
  assert.ok(seenIds.has('exp-ee-led-circuit'), 'Merged Explorer exp-ee-led-circuit must sit inside EE_COURSE_LESSONS');
  assert.ok(!seenIds.has('ee-c-1-7'), 'Retired duplicate ee-c-1-7 must not appear');
  assert.ok(!seenIds.has('ee-c-5-8'), 'Retired review filler ee-c-5-8 must not appear');

  // Math (66) + CS (56) + CE (56) + EE (48) + Physics (56) + Chemistry (48) + Biology (52) + Big History (40) + remaining Flagships (1) + remaining Explorers (1) = 424
  assert.equal(ALL_LESSONS.length, 424);
});
