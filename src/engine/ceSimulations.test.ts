import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateClosedLoopCircuit,
  evaluateOhmsCircuit,
  evaluateVoltageDivider,
  classifyDigitalVoltage,
  evaluateMosfetCircuit,
  analyzeBitPattern,
  intToBitArray,
  filterConsistentGates,
  evaluateMux2To1,
  evaluateDecoder2To4,
  evaluateFullAdder,
  evaluateTwoBitAdder,
  stepBinaryCounter,
  evaluateAlu4Bit,
  createDFlipFlopState,
  setDFlipFlopInput,
  pulseDFlipFlopClock,
  pulseRegister4Bit,
  createRam8x8State,
  pulseRamClock,
  evaluateKarnaughMap3Var,
  evaluateCriticalPathTiming,
  simulate5StagePipeline,
  simulateDirectMappedCache,
  evaluateAmdahlSpeedup,
} from './ceSimulations';
import { runCpuToHalt, createCpuState, stepCpuMicroPhase } from './ceCpuEngine';
import {
  temperatureToVoltage,
  voltageToAdc8Bit,
  simulateFieldStationHardware,
} from './ceFieldStationHardware';
import { evaluateMathInput } from './mathEquivalence';
import { buildLessonBriefing } from './lessonBriefing';
import { getSubjectById } from '../data/subjects';
import { CE_COURSE_LESSONS, CE_COURSE_MODULES, CE_COURSE_BY_ID } from '../data/ceCourse';
import { ALL_LESSONS, CORE_DISCOVERY_LESSONS, LESSONS_BY_ID } from '../data/lessons';

test('Module 1: Ohm’s law, voltage divider, noise margins, and MOSFET switches', () => {
  const ohm = evaluateOhmsCircuit(10, 1000);
  assert.equal(ohm.currentMa, 10);
  assert.equal(ohm.powerMw, 100);

  const div = evaluateVoltageDivider(5, 1000, 3000);
  assert.equal(div.vOut, 3.75);

  assert.equal(classifyDigitalVoltage(0.3).bit, 0);
  assert.equal(classifyDigitalVoltage(1.6).bit, null);
  assert.equal(classifyDigitalVoltage(3.9).bit, 1);

  // Closed-loop starter circuit (CE1.1): open switch blocks current and drops full battery V across gap
  const openLoop = evaluateClosedLoopCircuit(3.3, 330, false);
  assert.equal(openLoop.switchClosed, false);
  assert.equal(openLoop.currentMa, 0);
  assert.equal(openLoop.switchGapVoltageV, 3.3);
  assert.equal(openLoop.loadVoltageV, 0);
  assert.equal(openLoop.lampLit, false);

  const closedLoop = evaluateClosedLoopCircuit(3.3, 330, true);
  assert.equal(closedLoop.switchClosed, true);
  assert.equal(closedLoop.currentMa, 10);
  assert.equal(closedLoop.switchGapVoltageV, 0);
  assert.equal(closedLoop.loadVoltageV, 3.3);
  assert.equal(closedLoop.lampLit, true);

  // Series NAND outputs 0 only when both gates HIGH
  assert.equal(evaluateMosfetCircuit('nand-series', 3.3, 0).outputBit, 1);
  assert.equal(evaluateMosfetCircuit('nand-series', 3.3, 3.3).outputBit, 0);
  // Parallel NOR outputs 1 only when both gates LOW
  assert.equal(evaluateMosfetCircuit('nor-parallel', 0, 0).outputBit, 1);
  assert.equal(evaluateMosfetCircuit('nor-parallel', 3.3, 0).outputBit, 0);
  // Complementary CMOS pull-up burns 0.00 mA steady DC current in either state (unlike resistive pull-up: 3.20 mA)
  assert.equal(evaluateMosfetCircuit('inverter', 3.3, 0, 3.3, 1000, 1.2, false).currentMa, 3.2);
  assert.equal(evaluateMosfetCircuit('inverter', 3.3, 0, 3.3, 1000, 1.2, true).currentMa, 0);
  assert.equal(evaluateMosfetCircuit('inverter', 0, 0, 3.3, 1000, 1.2, true).currentMa, 0);
});

test('Module 2: Binary, Hex, Two’s Complement, and Mystery Gate Detective', () => {
  const b4 = analyzeBitPattern(intToBitArray(15, 4));
  assert.equal(b4.binaryString, '1111');
  assert.equal(b4.hexString, '0xF');
  assert.equal(b4.unsignedValue, 15);
  assert.equal(b4.signedTwosComp, -1);

  const b8 = analyzeBitPattern(intToBitArray(0xa3, 8));
  assert.equal(b8.binaryString, '10100011');
  assert.equal(b8.hexString, '0xA3');

  // Probing (0,0)->0, (0,1)->1, (1,1)->0 uniquely identifies XOR
  const mystery = filterConsistentGates([
    { a: 0, b: 0, output: 0 },
    { a: 0, b: 1, output: 1 },
    { a: 1, b: 1, output: 0 },
  ]);
  assert.deepEqual(mystery.remaining, ['XOR']);
  assert.equal(mystery.nextDistinguishingInput, null);
});

test('Module 3 & Model Lesson CE3.5: MUX, Decoder, Full Adder, 2-bit Overflow (11+01=00, Cout=1), and Counter Sizing', () => {
  assert.equal(evaluateMux2To1(1, 0, 0).out, 1);
  assert.equal(evaluateMux2To1(1, 0, 1).out, 0);
  assert.deepEqual(evaluateDecoder2To4(1, 0), [0, 0, 1, 0]);

  const fa = evaluateFullAdder(1, 1, 1);
  assert.equal(fa.sum, 1);
  assert.equal(fa.cout, 1);

  // Model Lesson CE3.5: 11 (3) + 01 (1) -> 2-lamp sum "00", Cout=1, full3Bits="100", trueDecimalSum=4
  const overflow = evaluateTwoBitAdder(3, 1);
  assert.equal(overflow.sum2Bits, '00');
  assert.equal(overflow.bit1.cout, 1);
  assert.equal(overflow.full3Bits, '100');
  assert.equal(overflow.trueDecimalSum, 4);
  assert.equal(overflow.overflowed2Bits, true);

  // Counter design for 0..20: 4-bit rolls over at 15->0; 5-bit reaches 16 cleanly and canReachTarget=true
  const c4 = stepBinaryCounter(15, 4, 20);
  assert.equal(c4.nextValue, 0);
  assert.equal(c4.rolledOver, true);
  assert.equal(c4.canReachTarget, false);

  const c5 = stepBinaryCounter(15, 5, 20);
  assert.equal(c5.nextValue, 16);
  assert.equal(c5.rolledOver, false);
  assert.equal(c5.canReachTarget, true);

  // 4-bit ALU SUB and flags
  const subZero = evaluateAlu4Bit(6, 6, 'SUB');
  assert.equal(subZero.result, 0);
  assert.equal(subZero.zeroFlag, 1);

  const signedOv = evaluateAlu4Bit(7, 1, 'ADD');
  assert.equal(signedOv.carryOut, 0);
  assert.equal(signedOv.signedOverflow, 1);
});

test('Module 4: D Flip-Flop edge triggering, 4-bit Register Load Enable, and 8x8 RAM', () => {
  let dff = createDFlipFlopState(0, 0);
  dff = setDFlipFlopInput(dff, 1);
  assert.equal(dff.storedQ, 0); // Must NOT change before clock edge
  dff = pulseDFlipFlopClock(dff);
  assert.equal(dff.storedQ, 1);
  dff = setDFlipFlopInput(dff, 0);
  assert.equal(dff.storedQ, 1); // Still holds 1 between clock edges

  const regHold = pulseRegister4Bit({
    dataIn: 15,
    loadEnable: false,
    storedValue: 5,
    clockCycle: 0,
    lastEvent: '',
  });
  assert.equal(regHold.storedValue, 5);

  let ram = createRam8x8State();
  ram = { ...ram, address: 4, dataIn: 99, writeEnable: true };
  ram = pulseRamClock(ram);
  assert.equal(ram.cells[4], 99);
  ram = { ...ram, address: 4, dataIn: 12, writeEnable: false };
  ram = pulseRamClock(ram);
  assert.equal(ram.cells[4], 99); // Protected when WE=0
});

test('Module 5: Educational 8-bit CPU executes all 4 programs accurately', () => {
  // Micro-phase progression check
  let s = createCpuState('single-add');
  assert.equal(s.phase, 'FETCH');
  s = stepCpuMicroPhase(s);
  assert.equal(s.phase, 'DECODE');
  s = stepCpuMicroPhase(s);
  assert.equal(s.phase, 'EXECUTE');
  s = stepCpuMicroPhase(s);
  assert.equal(s.phase, 'FETCH');
  assert.equal(s.registers[0], 5);

  const p1 = runCpuToHalt('single-add');
  assert.equal(p1.halted, true);
  assert.equal(p1.registers[0], 8);

  const p2 = runCpuToHalt('load-add-store');
  assert.equal(p2.halted, true);
  assert.equal(p2.ram[2], 21);

  const p3 = runCpuToHalt('branch-zero');
  assert.equal(p3.halted, true);
  assert.equal(p3.ram[0], 1);

  const p4 = runCpuToHalt('countdown-loop');
  assert.equal(p4.halted, true);
  assert.equal(p4.registers[0], 6);
  assert.equal(p4.ram[0], 6);
});

test('Module 6 & Capstone CE6.7: Field Station ADC, pipeline verification, and 8-slot sampling tradeoff', () => {
  assert.equal(temperatureToVoltage(25), 2.5);
  assert.equal(voltageToAdc8Bit(2.5).code, 128);

  const baseCfg = {
    sensorAdcWired: true,
    samplerTimerWired: true,
    memoryLoggerWired: true,
    comparatorLedWired: true,
    thresholdC: 28,
    memorySlots: 8,
    samplingIntervalMin: 1 as const,
    interruptLatchEnabled: false,
    spikeStartMin: 6,
    spikeDurationMin: 2,
    spikePeakC: 34,
  };

  // Every 1m: 8-min history, captures spike in RAM and lights LED
  const fast = simulateFieldStationHardware(baseCfg, 32);
  assert.equal(fast.historyCapacityMinutes, 8);
  assert.equal(fast.spikeCapturedInMemory, true);
  assert.equal(fast.ledTriggeredAtLeastOnce, true);

  // Every 4m without interrupt: 32-min history, but brief spike at t=6..7 slips between t=4 and t=8!
  const slowNoInt = simulateFieldStationHardware({ ...baseCfg, samplingIntervalMin: 4 }, 32);
  assert.equal(slowNoInt.historyCapacityMinutes, 32);
  assert.equal(slowNoInt.spikeCapturedInMemory, false);
  assert.equal(slowNoInt.ledTriggeredAtLeastOnce, false);

  // Every 4m WITH hardware threshold interrupt latch: keeps 32-min history AND catches spike!
  const slowWithInt = simulateFieldStationHardware(
    { ...baseCfg, samplingIntervalMin: 4, interruptLatchEnabled: true },
    32
  );
  assert.equal(slowWithInt.historyCapacityMinutes, 32);
  assert.equal(slowWithInt.spikeCaughtByInterrupt, true);
  assert.equal(slowWithInt.ledTriggeredAtLeastOnce, true);

  // Disconnected sensor diagnostic check
  const brokenSensor = simulateFieldStationHardware({ ...baseCfg, sensorAdcWired: false }, 16);
  assert.match(brokenSensor.diagnosticHint, /TP1/);
});

test('University CE Architecture Engines: 3-var K-Map, Critical Path Timing, 5-Stage Pipeline, Direct-Mapped Cache, and Amdahl’s Law', () => {
  // 3-Variable Karnaugh Map minimization
  const kmapMajority = evaluateKarnaughMap3Var([3, 5, 6, 7]);
  assert.equal(kmapMajority.canonicalSopLiterals, 12);
  assert.equal(kmapMajority.minimizedLiterals, 6);
  assert.equal(kmapMajority.savedLiterals, 6);

  const kmapQuad = evaluateKarnaughMap3Var([0, 2, 4, 6]); // Wrap-around C' quad
  assert.equal(kmapQuad.minimizedExpression, "C'");
  assert.equal(kmapQuad.minimizedLiterals, 1);

  // Critical path & hold-time verification
  const safeTiming = evaluateCriticalPathTiming({
    tClkQPs: 40,
    tCombMaxPs: 160,
    tCombMinPs: 30,
    tSetupPs: 50,
    tHoldPs: 55,
  });
  assert.equal(safeTiming.minClockPeriodPs, 250);
  assert.equal(safeTiming.maxFreqGhz, 4);
  assert.equal(safeTiming.holdSlackPs, 15);
  assert.equal(safeTiming.holdViolated, false);

  const badHold = evaluateCriticalPathTiming({
    tClkQPs: 20,
    tCombMaxPs: 180,
    tCombMinPs: 10,
    tSetupPs: 50,
    tHoldPs: 45,
  });
  assert.equal(badHold.holdViolated, true);
  assert.equal(badHold.holdSlackPs, -15);

  // 5-Stage Pipeline forwarding vs stalls & branch predictor
  const rawStall = simulate5StagePipeline('alu-hazard', false);
  assert.equal(rawStall.totalCycles, 9);
  assert.equal(rawStall.stallCycles, 2);
  assert.equal(rawStall.effectiveCpi, 3.0);

  const rawFwd = simulate5StagePipeline('alu-hazard', true);
  assert.equal(rawFwd.totalCycles, 7);
  assert.equal(rawFwd.stallCycles, 0);
  assert.equal(rawFwd.effectiveCpi, 2.33);

  const loadUseFwd = simulate5StagePipeline('load-use', true);
  assert.equal(loadUseFwd.totalCycles, 8);
  assert.equal(loadUseFwd.stallCycles, 1);

  const branchFlush = simulate5StagePipeline('branch-loop', false);
  assert.equal(branchFlush.flushCycles, 2);
  const branchPred = simulate5StagePipeline('branch-loop', true);
  assert.equal(branchPred.flushCycles, 0);
  assert.equal(branchPred.totalCycles, 7);

  // Direct-Mapped Cache spatial hit vs conflict thrashing
  const spatial = simulateDirectMappedCache([0, 1, 2, 3, 4, 5, 6, 7], 4, 4, 20);
  assert.equal(spatial.misses, 2);
  assert.equal(spatial.hits, 6);
  assert.equal(spatial.hitRatePct, 75);
  assert.equal(spatial.amatCycles, 6);

  const conflict = simulateDirectMappedCache([0, 16, 0, 16], 4, 4, 20);
  assert.equal(conflict.hits, 0);
  assert.equal(conflict.misses, 4);
  assert.equal(conflict.steps[2].outcome, 'CONFLICT_MISS');

  // Amdahl's Law parallel speedup & serial ceiling
  const amdahl = evaluateAmdahlSpeedup(0.8, 4);
  assert.equal(amdahl.speedup, 2.5);
  assert.equal(amdahl.ceilingSpeedup, 5);
});

test('CE1–CE8 Curriculum DAG integrity: 56 complete lessons across 8 symmetric 7-lesson modules, merged standalone labs, acyclic prerequisites, and 424 total lessons', () => {
  assert.equal(CE_COURSE_MODULES.length, 8);
  assert.equal(CE_COURSE_LESSONS.length, 56);
  assert.equal(CORE_DISCOVERY_LESSONS.length, 16);
  assert.equal(ALL_LESSONS.length, 424);

  for (const mod of CE_COURSE_MODULES) {
    assert.equal(
      mod.lessons.length,
      7,
      `CE subtopic ${mod.id} should have exactly 7 lessons (within 6–8 cap), got ${mod.lessons.length}`
    );
  }

  // Preserved standalone & cross-subject IDs in exact sequence
  assert.equal(CE_COURSE_BY_ID['ce-c-1-1']?.courseCode, 'CE1.1');
  assert.equal(CE_COURSE_BY_ID['exp-ce-vault-lock']?.courseCode, 'CE2.3');
  assert.equal(CE_COURSE_BY_ID['exp-ce-vault-lock']?.unitId, 'ce-m2');
  assert.equal(CE_COURSE_BY_ID['ce-half-adder']?.courseCode, 'CE3.1');
  assert.equal(CE_COURSE_BY_ID['ce-half-adder']?.unitId, 'ce-m3');
  assert.equal(CE_COURSE_BY_ID['ce-c-3-5']?.courseCode, 'CE3.3');
  assert.equal(CE_COURSE_BY_ID['ce-c-4-1']?.courseCode, 'CE4.1');
  assert.equal(CE_COURSE_BY_ID['ce-c-6-7']?.courseCode, 'CE8.7');

  const seenIds = new Set<string>();
  const seenCodes = new Set<string>();
  const indexById = new Map<string, number>();

  CE_COURSE_LESSONS.forEach((lesson, idx) => {
    assert.ok(!seenIds.has(lesson.id), `Duplicate CE lesson id: ${lesson.id}`);
    seenIds.add(lesson.id);
    indexById.set(lesson.id, idx);

    assert.ok(lesson.courseCode, `Missing courseCode on ${lesson.id}`);
    assert.ok(!seenCodes.has(lesson.courseCode), `Duplicate CE courseCode: ${lesson.courseCode}`);
    seenCodes.add(lesson.courseCode);
    assert.ok(LESSONS_BY_ID[lesson.id], `Missing ${lesson.id} in LESSONS_BY_ID`);

    assert.equal(lesson.subjectId, 'ce');
    assert.equal(lesson.title.includes('`'), false, `Raw backtick in CE title: ${lesson.title}`);
    for (const p of lesson.prerequisites) {
      assert.equal(p.includes('`'), false, `Raw backtick in CE prerequisite on ${lesson.id}: ${p}`);
    }
    assert.ok(lesson.steps.length >= 4, `Lesson ${lesson.id} should have at least 4 steps`);
    assert.ok(lesson.steps[0].widget, `Lesson ${lesson.id} must launch straight into an interactive widget on Step 1`);

    for (const step of lesson.steps) {
      if (step.mathInput) {
        assert.ok(step.mathInput.acceptedAnswers.length >= 1, `${lesson.id}:${step.id} missing acceptedAnswers`);
        const res = evaluateMathInput(step.mathInput.acceptedAnswers[0], step.mathInput);
        assert.equal(
          res.isCorrect,
          true,
          `${lesson.id}:${step.id} evaluateMathInput rejected "${step.mathInput.acceptedAnswers[0]}"`
        );
      }
    }
  });

  // Verify every prerequisite exists and strictly precedes the lesson (acyclic topological order)
  CE_COURSE_LESSONS.forEach((lesson, idx) => {
    for (const pid of lesson.prerequisiteIds ?? []) {
      assert.ok(CE_COURSE_BY_ID[pid], `Missing prerequisite ${pid} in ${lesson.id}`);
      assert.ok(
        (indexById.get(pid) ?? 999) < idx,
        `Prerequisite ${pid} must appear before ${lesson.id}`
      );
    }
  });

  // Verify CE1.1 launches into the beginner closed-loop switch bench without premature GPIO/microcontroller jargon
  const ce11 = CE_COURSE_BY_ID['ce-c-1-1']!;
  assert.equal(ce11.steps[0].widget?.type, 'ce-signal-bench');
  if (ce11.steps[0].widget?.type === 'ce-signal-bench') {
    assert.equal(ce11.steps[0].widget.mode, 'closed-loop');
  }
  const ce11Briefing = buildLessonBriefing(ce11, getSubjectById(ce11.subjectId));
  const ce11Corpus = JSON.stringify({ lesson: ce11, briefing: ce11Briefing });
  assert.equal(
    /GPIO|Microcontroller Pin|Arduino|before blaming software/i.test(ce11Corpus),
    false,
    'CE1.1 must not reference premature GPIO/Microcontroller jargon'
  );
  // Also assert CE1.1 Terms drawer only highlights focused beginner terms (no MOSFET/Logic Threshold)
  const ce11TermIds = ce11Briefing.introduction.keyTerms.map((t) => t.id);
  assert.equal(ce11TermIds.includes('transistor-switch'), false);
  assert.equal(ce11TermIds.includes('logic-threshold'), false);
});

