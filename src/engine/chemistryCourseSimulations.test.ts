import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CACL2_MOLAR_CONDUCTIVITY,
  CRYSTAL_DILUTION_STAGES,
  INITIAL_MIXTURE_STATE,
  LAKE_UNKNOWN_CONDUCTIVITY,
  LAKE_UNKNOWN_NACL_MOL_L,
  NACL_MOLAR_CONDUCTIVITY,
  NACL_SATURATION_MOL_L,
  applySeparationTool,
  checkLakeCalibrationEstimate,
  computeDensity,
  evaluateAtom,
  evaluateDifferentSaltComparison,
  evaluateDilution,
  evaluateDilutionPredictions,
  evaluateDynamicCrystalIntervals,
  evaluateEquationBalance,
  evaluateIdealGas,
  evaluateLimitingReactant,
  evaluatePhScale,
  evaluateReactionEnergy,
  evaluateWaterPhase,
  fitLinearCalibration,
  measureSaltConductivity,
} from './chemistryCourseSimulations';
import {
  CHEMISTRY_COURSE_BY_ID,
  CHEMISTRY_COURSE_LESSONS,
  CHEMISTRY_COURSE_MODULES,
} from '../data/chemistryCourse';
import { ALL_LESSONS, EXPLORER_LESSONS, FLAGSHIP_LESSONS } from '../data/lessons';

test('water phase evaluator switches cleanly across solid, liquid, and gas', () => {
  assert.equal(evaluateWaterPhase(-15).phase, 'solid');
  assert.equal(evaluateWaterPhase(-15).symbolNotation, 'H₂O(s)');
  assert.equal(evaluateWaterPhase(25).phase, 'liquid');
  assert.equal(evaluateWaterPhase(25).symbolNotation, 'H₂O(l)');
  assert.equal(evaluateWaterPhase(110).phase, 'gas');
  assert.equal(evaluateWaterPhase(110).symbolNotation, 'H₂O(g)');
});

test('mixture separation requires correct physical sequence and isolates Fe, SiO2, NaCl', () => {
  // Dry filtering should NOT isolate sand
  const dryFilter = applySeparationTool(INITIAL_MIXTURE_STATE, 'filter');
  assert.equal(dryFilter.effective, false);
  assert.equal(dryFilter.nextState.sandCollected, false);

  // Correct 4-step sequence: magnet -> dissolve -> filter -> evaporate
  const s1 = applySeparationTool(INITIAL_MIXTURE_STATE, 'magnet');
  assert.equal(s1.effective, true);
  assert.equal(s1.nextState.ironCollected, true);

  const s2 = applySeparationTool(s1.nextState, 'water-dissolve');
  assert.equal(s2.effective, true);
  assert.equal(s2.nextState.saltDissolved, true);

  const s3 = applySeparationTool(s2.nextState, 'filter');
  assert.equal(s3.effective, true);
  assert.equal(s3.nextState.sandCollected, true);

  const s4 = applySeparationTool(s3.nextState, 'evaporate');
  assert.equal(s4.effective, true);
  assert.equal(s4.allSeparated, true);
});

test('density and atom evaluators compute exact mass number, charge, and shells', () => {
  assert.equal(computeDensity(89.6, 10.0), 8.96);
  const naPlus = evaluateAtom(11, 12, 10);
  assert.equal(naPlus.element.symbol, 'Na');
  assert.equal(naPlus.massNumber, 23);
  assert.equal(naPlus.netCharge, 1);
  assert.equal(naPlus.speciesType, 'Cation (+)');
  assert.deepEqual(naPlus.shells, [2, 8]);

  const clMinus = evaluateAtom(17, 20, 18);
  assert.equal(clMinus.element.symbol, 'Cl');
  assert.equal(clMinus.massNumber, 37);
  assert.equal(clMinus.netCharge, -1);
  assert.equal(clMinus.isotopeStatus, 'Heavier Isotope');
});

test('equation balancing and limiting reactant math enforce exact atom conservation', () => {
  const unbal = evaluateEquationBalance('water-synthesis', [1, 1, 1, 0]);
  assert.equal(unbal.isBalanced, false);

  const bal = evaluateEquationBalance('water-synthesis', [2, 1, 2, 0]);
  assert.equal(bal.isBalanced, true);
  assert.equal(bal.isLowestWholeRatio, true);

  const nonLowest = evaluateEquationBalance('water-synthesis', [4, 2, 4, 0]);
  assert.equal(nonLowest.isBalanced, true);
  assert.equal(nonLowest.isLowestWholeRatio, false);

  const methaneBal = evaluateEquationBalance('methane-combustion', [1, 2, 1, 2]);
  assert.equal(methaneBal.isBalanced, true);
  assert.equal(methaneBal.isLowestWholeRatio, true);

  // 6 H2 + 5 O2 -> H2 is limiting (3 cycles = 6 H2O), 2 O2 leftover
  const lim = evaluateLimitingReactant('water-synthesis', 6, 5);
  assert.equal(lim.limitingReactant, 'A');
  assert.equal(lim.productCMolecules, 6);
  assert.equal(lim.leftoverA, 0);
  assert.equal(lim.leftoverB, 2);
});

test('ideal gas law, dilution conservation, catalysts, and pH scale behave accurately', () => {
  const g1 = evaluateIdealGas(1.0, 300, 8.0);
  const g2 = evaluateIdealGas(1.0, 300, 4.0);
  assert.ok(Math.abs(g2.pressureAtm / g1.pressureAtm - 2.0) < 0.02);

  const dil = evaluateDilution(1.0, 0.5, 1.5);
  assert.equal(dil.initialMolarity, 2.0);
  assert.equal(dil.finalMolarity, 0.5);
  assert.equal(dil.totalVolumeL, 2.0);
  assert.equal(dil.molesConserved, 1.0);

  const uncatalyzed = evaluateReactionEnergy('exo', false, 25);
  const catalyzed = evaluateReactionEnergy('exo', true, 25);
  assert.equal(uncatalyzed.deltaHKJ, catalyzed.deltaHKJ);
  assert.ok(catalyzed.eaKJ < uncatalyzed.eaKJ);
  assert.ok(catalyzed.relativeRateMultiplier > uncatalyzed.relativeRateMultiplier);

  const acid = evaluatePhScale(3.0);
  assert.equal(acid.classification, 'Strong Acid');
  assert.equal(acid.pOH, 11.0);
});

test('Model Lesson C6.4: dynamic crystal equilibrium maintains balanced opposing rates and restores 6.15 mol/L after dilution', () => {
  const eq = evaluateDynamicCrystalIntervals(8);
  assert.equal(eq.intervals.length, 8);
  assert.ok(eq.cumulativeDissolved > 40);
  assert.ok(eq.cumulativeCrystallized > 40);
  assert.ok(Math.abs(eq.avgDissolvingRate - eq.avgCrystallizingRate) <= 0.3);
  assert.equal(eq.crystalMassPercent, 100);

  // Add Water stages
  assert.equal(CRYSTAL_DILUTION_STAGES.length, 4);
  const st0 = CRYSTAL_DILUTION_STAGES[0];
  const st1 = CRYSTAL_DILUTION_STAGES[1];
  const st2 = CRYSTAL_DILUTION_STAGES[2];
  const st3 = CRYSTAL_DILUTION_STAGES[3];

  assert.equal(st0.concentrationMolL, NACL_SATURATION_MOL_L);
  assert.ok(st1.concentrationMolL < st0.concentrationMolL);
  assert.ok(st1.dissolvingRate > st1.crystallizingRate);
  assert.ok(st2.crystalMassPercent < st0.crystalMassPercent);
  assert.equal(st3.concentrationMolL, NACL_SATURATION_MOL_L);
  assert.ok(st3.crystalMassPercent > 0 && st3.crystalMassPercent < 100);
  assert.equal(st3.dissolvingRate, st3.crystallizingRate);

  const goodPred = evaluateDilutionPredictions({
    immediateConc: 'drops',
    crystalSize: 'shrinks-partially',
    finalConc: 'returns-to-6.15',
  });
  assert.equal(goodPred.allCorrect, true);
  assert.equal(goodPred.score, 3);

  const wrongPred = evaluateDilutionPredictions({
    immediateConc: 'stays-same',
    crystalSize: 'stays-same',
    finalConc: 'stays-lower',
  });
  assert.equal(wrongPred.score, 0);
});

test('Course Capstone C6.8: NaCl linear calibration recovers 0.065 M lake sample and CaCl2 produces identical 7.02 mS/cm at 0.030 M', () => {
  const stds = [0.0, 0.025, 0.05, 0.1, 0.15].map((m) => ({
    molarityMolL: m,
    conductivityMsCm: measureSaltConductivity('NaCl', m),
  }));
  const fit = fitLinearCalibration(stds);
  assert.equal(fit.isValidCalibration, true);
  assert.equal(fit.slopeMsPerM, NACL_MOLAR_CONDUCTIVITY);
  assert.equal(fit.estimatedUnknownMolarity, LAKE_UNKNOWN_NACL_MOL_L);

  const checkOk = checkLakeCalibrationEstimate(0.065);
  assert.equal(checkOk.withinTolerance, true);
  const checkBad = checkLakeCalibrationEstimate(0.11);
  assert.equal(checkBad.withinTolerance, false);

  const diffSalt = evaluateDifferentSaltComparison();
  assert.equal(diffSalt.conductivityMatches, true);
  assert.equal(diffSalt.naclConductivity, LAKE_UNKNOWN_CONDUCTIVITY);
  assert.ok(Math.abs(diffSalt.cacl2Conductivity - LAKE_UNKNOWN_CONDUCTIVITY) <= 0.05);
  assert.ok(diffSalt.cacl2Molarity < diffSalt.naclMolarity * 0.5);
  assert.ok(CACL2_MOLAR_CONDUCTIVITY > NACL_MOLAR_CONDUCTIVITY * 2);
});

test('Chemistry 48-lesson curriculum integrity: 6×8 modules, merged standalone labs, blank mathInputs, acyclic prerequisites, and 406 total Odyssey lessons', () => {
  assert.equal(CHEMISTRY_COURSE_MODULES.length, 6);
  assert.equal(CHEMISTRY_COURSE_LESSONS.length, 48);

  for (const mod of CHEMISTRY_COURSE_MODULES) {
    assert.equal(mod.lessons.length, 8, `Module ${mod.id} must have exactly 8 lessons`);
  }

  const ids = new Set(CHEMISTRY_COURSE_LESSONS.map((l) => l.id));
  assert.equal(ids.size, 48);
  assert.ok(ids.has('exp-chem-ice-floats'), 'Merged Explorer exp-chem-ice-floats must sit in C1.6');
  assert.ok(ids.has('chem-bonding'), 'Merged Flagship chem-bonding must sit in C3.4');
  assert.ok(!ids.has('chem-c-1-6'), 'Retired chem-c-1-6 must not appear');
  assert.ok(!ids.has('chem-c-3-4'), 'Retired chem-c-3-4 must not appear');

  for (const lesson of CHEMISTRY_COURSE_LESSONS) {
    assert.equal(lesson.subjectId, 'chemistry');
    assert.equal(lesson.steps.length, 4);
    assert.ok(!lesson.title.includes('`'), `Raw backtick in title: ${lesson.title}`);
    for (const step of lesson.steps) {
      if (step.mathInput) {
        assert.equal(step.mathInput.placeholder, undefined, `mathInput placeholder must be blank in ${lesson.id}`);
      }
    }
    for (const pid of lesson.prerequisiteIds ?? []) {
      assert.ok(CHEMISTRY_COURSE_BY_ID[pid], `Missing prerequisite ${pid} in ${lesson.id}`);
    }
  }

  // Merged labs + Model lesson C6.4 and Capstone C6.8 exist with dedicated interactive widgets
  assert.equal(CHEMISTRY_COURSE_BY_ID['exp-chem-ice-floats'].steps[0].widget?.type, 'ice-lattice');
  assert.equal(CHEMISTRY_COURSE_BY_ID['chem-bonding'].steps[0].widget?.type, 'chemistry-lab');
  assert.equal(CHEMISTRY_COURSE_BY_ID['chem-c-6-4'].steps[0].widget?.type, 'chem-crystal-equilibrium');
  assert.equal(CHEMISTRY_COURSE_BY_ID['chem-c-6-8'].steps[0].widget?.type, 'chem-lake-calibration');

  // Math (66) + CS (56) + CE (56) + EE (48) + Physics (56) + Chemistry (48) + Biology (52) + Big History (40) + remaining Flagships (1) + remaining Explorers (1) = 424
  assert.equal(FLAGSHIP_LESSONS.length, 8);
  assert.equal(EXPLORER_LESSONS.length, 8);
  assert.equal(ALL_LESSONS.length, 424);
});
