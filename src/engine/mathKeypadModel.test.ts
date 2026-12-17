import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LESSONS } from '../data/lessons';
import {
  applyKeypadAction,
  buildMathKeypadLayout,
  buildUnitOptions,
  evaluateCalculatorExpression,
  previewCalculatorResult,
} from './mathKeypadModel';

test('buildMathKeypadLayout keeps core arithmetic keys on the 5x4 grid and elevates only extra symbols', () => {
  const plain = buildMathKeypadLayout(undefined);
  assert.deepEqual(plain.extraSymbols, []);

  const algebraic = buildMathKeypadLayout(['x', '+', '-', '*', '(', ')']);
  assert.deepEqual(algebraic.extraSymbols, ['x', '(', ')']);

  const trig = buildMathKeypadLayout(['pi', '*', '/', '.']);
  assert.deepEqual(trig.extraSymbols, ['pi']);

  const sciNotation = buildMathKeypadLayout(['10^', '0', '%', '=']);
  assert.deepEqual(sciNotation.extraSymbols, ['10^']);
});

test('evaluateCalculatorExpression computes clean intermediate results without IEEE-754 noise', () => {
  const chemMass = evaluateCalculatorExpression('200×0.393');
  assert.equal(chemMass.didEvaluate, true);
  assert.equal(chemMass.evaluated, '78.6');
  assert.equal(chemMass.trace, '200 × 0.393 =');

  const pct = evaluateCalculatorExpression('200×39.3%');
  assert.equal(pct.didEvaluate, true);
  assert.equal(pct.evaluated, '78.6');

  const add = evaluateCalculatorExpression('0.1+0.2');
  assert.equal(add.didEvaluate, true);
  assert.equal(add.evaluated, '0.3');

  const plainNum = evaluateCalculatorExpression('78.6');
  assert.equal(plainNum.didEvaluate, false);

  const algebraic = evaluateCalculatorExpression('2x+6');
  assert.equal(algebraic.didEvaluate, false);

  const incomplete = evaluateCalculatorExpression('200×');
  assert.equal(incomplete.didEvaluate, false);
});

test('applyKeypadAction inserts tokens, evaluates on =, clears cleanly, and backspaces multi-character tokens atomically', () => {
  let val = '';
  val = applyKeypadAction(val, { type: 'insert', token: '200' });
  val = applyKeypadAction(val, { type: 'insert', token: '×' });
  val = applyKeypadAction(val, { type: 'insert', token: '0.393' });
  assert.equal(val, '200×0.393');

  val = applyKeypadAction(val, { type: 'evaluate' });
  assert.equal(val, '78.6');

  val = applyKeypadAction(val, { type: 'backspace' });
  assert.equal(val, '78.');

  val = applyKeypadAction(val, { type: 'insert', token: 'sqrt(' });
  assert.equal(val, '78.sqrt(');
  val = applyKeypadAction(val, { type: 'backspace' });
  assert.equal(val, '78.');

  val = applyKeypadAction(val, { type: 'insert', token: 'pi' });
  assert.equal(val, '78.pi');
  val = applyKeypadAction(val, { type: 'backspace' });
  assert.equal(val, '78.');

  val = applyKeypadAction(val, { type: 'clear' });
  assert.equal(val, '');
  assert.equal(applyKeypadAction('', { type: 'backspace' }), '');
});

test('buildUnitOptions generates 4 distinct deterministic unit choices for every unit-bearing lesson across the curriculum', () => {
  assert.deepEqual(buildUnitOptions(undefined, 'math', 'test'), []);

  const chemUnits = buildUnitOptions('g', 'chemistry', 'chem-c-1-2');
  assert.equal(chemUnits.length, 4);
  assert.ok(chemUnits.includes('g'));
  assert.equal(new Set(chemUnits).size, 4);
  // Deterministic across repeated calls
  assert.deepEqual(chemUnits, buildUnitOptions('g', 'chemistry', 'chem-c-1-2'));

  // Verify EVERY unitSuffix across all 406 lessons yields 4 distinct choices containing the target
  for (const lesson of ALL_LESSONS) {
    for (const step of lesson.steps) {
      if (step.mathInput?.unitSuffix) {
        const opts = buildUnitOptions(
          step.mathInput.unitSuffix,
          lesson.subjectId,
          `${lesson.id}-${step.id}`
        );
        assert.equal(
          opts.length,
          4,
          `${lesson.id} (${step.mathInput.unitSuffix}) should have 4 unit choices`
        );
        assert.equal(
          new Set(opts).size,
          4,
          `${lesson.id} (${step.mathInput.unitSuffix}) had duplicate unit choices: ${opts.join(', ')}`
        );
        assert.ok(
          opts.includes(step.mathInput.unitSuffix.trim()),
          `${lesson.id} unit choices missing required unit ${step.mathInput.unitSuffix}`
        );
      }
    }
  }
});

test('calculator keypad prevents duplicate decimals, replaces consecutive binary operators cleanly, and computes live preview', () => {
  // Leading binary operator ignored, leading unary minus allowed
  assert.equal(applyKeypadAction('', { type: 'insert', token: '×' }), '');
  assert.equal(applyKeypadAction('', { type: 'insert', token: '-' }), '-');

  // Consecutive binary operator replaces cleanly instead of creating "12×+"
  assert.equal(applyKeypadAction('12×', { type: 'insert', token: '+' }), '12+');
  assert.equal(applyKeypadAction('12÷', { type: 'insert', token: '×' }), '12×');
  // Unary minus after multiply stays intact for negative multipliers
  assert.equal(applyKeypadAction('12×', { type: 'insert', token: '-' }), '12×-');

  // Decimal ergonomics: leading '.' inserts '0.', duplicate '.' in same token ignored
  assert.equal(applyKeypadAction('', { type: 'insert', token: '.' }), '0.');
  assert.equal(applyKeypadAction('3.1', { type: 'insert', token: '.' }), '3.1');
  assert.equal(applyKeypadAction('3.1+', { type: 'insert', token: '.' }), '3.1+0.');

  // Live preview evaluates while typing and returns null on plain numbers / incomplete expressions
  assert.equal(previewCalculatorResult('200×0.393'), '78.6');
  assert.equal(previewCalculatorResult('12÷4'), '3');
  assert.equal(previewCalculatorResult('78.6'), null);
  assert.equal(previewCalculatorResult('200×'), null);
});
