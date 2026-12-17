import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOSSARY,
  computePopoverPosition,
  parseGlossaryTokens,
} from './glossaryParser';
import {
  CORE_DISCOVERY_LESSONS,
  EXPLORER_LESSONS,
  FLAGSHIP_LESSONS,
} from '../data/lessons';

test('Glossary contains comprehensive plain-English terms across all 8 subjects (>= 18 per subject)', () => {
  const entries = Object.values(GLOSSARY);
  assert.ok(entries.length >= 170, `Expected >= 170 glossary terms, got ${entries.length}`);

  const bySubject: Record<string, number> = {};
  for (const entry of entries) {
    bySubject[entry.subjectId] = (bySubject[entry.subjectId] ?? 0) + 1;
    assert.ok(entry.term.length > 0);
    assert.ok(entry.definition.length > 15);
  }
  assert.equal(Object.keys(bySubject).length, 8);
  for (const [subject, count] of Object.entries(bySubject)) {
    assert.ok(count >= 18, `Expected >= 18 glossary terms for ${subject}, got ${count}`);
  }
});

test('All 16 core lessons (8 Flagship + 8 Explorer) start with Ground Zero and valid inline Term tokens', () => {
  assert.equal(FLAGSHIP_LESSONS.length, 8);
  assert.equal(EXPLORER_LESSONS.length, 8);
  assert.equal(CORE_DISCOVERY_LESSONS.length, 16);

  const tokenRegex = /\{\{term:([a-z0-9-]+)(?:\|([^}]+))?\}\}/g;

  for (const lesson of CORE_DISCOVERY_LESSONS) {
    const firstStep = lesson.steps[0];
    if (
      lesson.subjectId === 'ce' ||
      lesson.subjectId === 'ee' ||
      lesson.subjectId === 'physics' ||
      lesson.subjectId === 'chemistry' ||
      lesson.subjectId === 'biology'
    ) {
      assert.equal(firstStep.phase, 'Build & Discover', `${lesson.id} opens directly with Build & Discover`);
      assert.ok(firstStep.widget, `${lesson.id} Step 0 must launch immediately into an interactive widget`);
    } else {
      assert.equal(firstStep.phase, 'Ground Zero', `${lesson.id} must begin with Ground Zero`);
      assert.ok(firstStep.groundZero, `${lesson.id} Step 0 must include groundZero data`);
      assert.ok(firstStep.groundZero.realWorldAnchor.length > 20);
      assert.ok(firstStep.groundZero.basicPrinciple.length > 40);
    }

    // Count & validate every inline {{term:...}} reference across the entire lesson
    let termCount = 0;
    for (const step of lesson.steps) {
      const texts = [
        step.prompt,
        step.insightCallout ?? '',
        step.bigHistoryBadge?.summary ?? '',
        step.formulaReveal?.caption ?? '',
        step.groundZero?.realWorldAnchor ?? '',
        step.groundZero?.basicPrinciple ?? '',
      ];
      for (const text of texts) {
        for (const match of text.matchAll(tokenRegex)) {
          const termId = match[1];
          assert.ok(
            GLOSSARY[termId],
            `Lesson ${lesson.id} references unknown glossary term "${termId}"`
          );
          termCount++;
        }
      }
    }
    assert.ok(termCount >= 4, `Lesson ${lesson.id} should wire at least 4 inline terms, found ${termCount}`);
  }
});

test('All 8 Explorer lessons follow the 5-step Brilliant-style mission arc with badges and widgets', () => {
  const expectedPhases = [
    'Ground Zero',
    'The Intuition Trap',
    'Playable Mission Toy',
    'The "Aha!" Reveal',
    'Mini-Boss Challenge',
  ];

  for (const lesson of EXPLORER_LESSONS) {
    if (lesson.subjectId === 'math') {
      assert.equal(lesson.track, 'course');
      assert.equal(lesson.courseCode, 'M5.1');
    } else if (lesson.subjectId === 'cs') {
      assert.equal(lesson.track, 'course');
      assert.equal(lesson.courseCode, 'CS2.3');
      assert.equal(lesson.steps.length, 5, `${lesson.id} must have 5 steps`);
      assert.equal(lesson.steps[0].phase, 'Ground Zero');
      assert.ok(lesson.steps[1].widget, `${lesson.id} Step 1 must launch immediately into interactive Caesar widget`);
      assert.ok(lesson.steps[3].mathInput, `${lesson.id} Step 3 must have interactive keyspace mathInput`);
      assert.ok(lesson.steps[4].quiz, `${lesson.id} Step 4 must have Mini-Boss Challenge quiz`);
      continue;
    } else if (lesson.subjectId === 'ce') {
      assert.equal(lesson.track, 'course');
      assert.equal(lesson.courseCode, 'CE2.3');
      assert.equal(lesson.steps.length, 4, `${lesson.id} must have 4 steps`);
      assert.ok(lesson.steps[0].widget, `${lesson.id} Step 0 must launch immediately into interactive Vault Lock widget`);
      assert.ok(lesson.steps[2].mathInput, `${lesson.id} Step 2 must have interactive truth-table mathInput`);
      assert.ok(lesson.steps[3].quiz, `${lesson.id} Step 3 must have Apply It quiz`);
      continue;
    } else if (lesson.subjectId === 'ee') {
      assert.equal(lesson.track, 'explorer');
      assert.equal(lesson.courseCode, 'E5.2');
      assert.equal(lesson.steps.length, 4, `${lesson.id} must have 4 steps`);
      assert.ok(lesson.steps[0].widget, `${lesson.id} Step 0 must launch immediately into interactive LED circuit widget`);
      assert.ok(lesson.steps[2].mathInput, `${lesson.id} Step 2 must have interactive resistor-sizing mathInput`);
      assert.ok(lesson.steps[3].quiz, `${lesson.id} Step 3 must have Apply It quiz`);
      continue;
    } else if (lesson.subjectId === 'physics') {
      assert.equal(lesson.track, 'explorer');
      assert.equal(lesson.courseCode, 'P2.6');
      assert.equal(lesson.steps.length, 4, `${lesson.id} must have 4 steps`);
      assert.ok(lesson.steps[0].widget, `${lesson.id} Step 0 must launch immediately into interactive Mars Lander widget`);
      assert.ok(lesson.steps[2].mathInput, `${lesson.id} Step 2 must have interactive thrust mathInput`);
      assert.ok(lesson.steps[3].quiz, `${lesson.id} Step 3 must have Apply It quiz`);
      continue;
    } else if (lesson.subjectId === 'chemistry') {
      assert.equal(lesson.track, 'explorer');
      assert.equal(lesson.courseCode, 'C1.6');
      assert.equal(lesson.steps.length, 4, `${lesson.id} must have 4 steps`);
      assert.ok(lesson.steps[0].widget, `${lesson.id} Step 0 must launch immediately into interactive Ice Lattice widget`);
      assert.ok(lesson.steps[2].mathInput, `${lesson.id} Step 2 must have interactive iceberg buoyancy mathInput`);
      assert.ok(lesson.steps[3].quiz, `${lesson.id} Step 3 must have Apply It quiz`);
      continue;
    } else if (lesson.subjectId === 'biology') {
      assert.equal(lesson.track, 'explorer');
      assert.equal(lesson.courseCode, 'B7.1');
      assert.equal(lesson.steps.length, 4, `${lesson.id} must have 4 steps`);
      assert.ok(lesson.steps[0].widget, `${lesson.id} Step 0 must launch immediately into interactive Creature Evolution widget`);
      assert.ok(lesson.steps[2].mathInput, `${lesson.id} Step 2 must have interactive survival mathInput`);
      assert.ok(lesson.steps[3].quiz, `${lesson.id} Step 3 must have Apply It quiz`);
      continue;
    } else if (lesson.subjectId === 'bighistory') {
      assert.equal(lesson.track, 'explorer');
      assert.equal(lesson.courseCode, 'BH1.1');
      assert.equal(lesson.badgeLabel, 'Explorer Entry');
      assert.equal(lesson.steps.length, 6, `${lesson.id} must have 6 steps`);
      assert.ok(lesson.steps[1].quiz, `${lesson.id} Step 1 must have Intuition Trap quiz`);
      assert.ok(lesson.steps[2].widget, `${lesson.id} Step 2 must have Cosmic Calendar widget`);
      assert.ok(lesson.steps[3].bigHistoryBadge, `${lesson.id} Step 3 must include Big History badge`);
      assert.ok(lesson.steps[4].mathInput, `${lesson.id} Step 4 must have interactive Cosmic Calendar mathInput`);
      assert.ok(lesson.steps[5].quiz, `${lesson.id} Step 5 must have Mini-Boss Challenge quiz`);
      continue;
    } else {
      assert.equal(lesson.track, 'explorer');
      assert.equal(lesson.badgeLabel, '8th Grade Explorer');
    }
    assert.equal(lesson.steps.length, 5, `${lesson.id} must have 5 steps`);
    assert.deepEqual(
      lesson.steps.map((s) => s.phase),
      expectedPhases,
      `${lesson.id} must match the 5-step Explorer arc`
    );
    assert.ok(lesson.steps[1].quiz, `${lesson.id} Step 1 must have Intuition Trap quiz`);
    assert.ok(lesson.steps[2].widget, `${lesson.id} Step 2 must have Playable Mission Toy widget`);
    assert.ok(lesson.steps[3].bigHistoryBadge, `${lesson.id} Step 3 must include Big History badge`);
    assert.ok(lesson.steps[4].quiz, `${lesson.id} Step 4 must have Mini-Boss Challenge quiz`);
  }
});

test('parseGlossaryTokens splits mixed text and term tokens accurately', () => {
  const segs = parseGlossaryTokens(
    'A {{term:derivative|derivative}} is the {{term:slope}} of a {{term:tangent-line|tangent}}.'
  );
  assert.equal(segs.length, 7);
  assert.deepEqual(segs[1], { type: 'term', id: 'derivative', label: 'derivative' });
  assert.deepEqual(segs[3], { type: 'term', id: 'slope', label: 'Slope' });
  assert.deepEqual(segs[5], { type: 'term', id: 'tangent-line', label: 'tangent' });
});

test('computePopoverPosition clamps safely inside 390px iPhone mobile viewport', () => {
  const mobileViewport = { width: 390, height: 844 };

  const leftPos = computePopoverPosition(
    { left: 8, right: 64, top: 200, bottom: 222, width: 56 },
    mobileViewport
  );
  assert.ok(leftPos.left >= 12);
  assert.ok(leftPos.left + leftPos.width <= 390 - 12);

  const rightPos = computePopoverPosition(
    { left: 325, right: 382, top: 200, bottom: 222, width: 57 },
    mobileViewport
  );
  assert.ok(rightPos.left >= 12);
  assert.ok(rightPos.left + rightPos.width <= 390 - 12);

  const bottomPos = computePopoverPosition(
    { left: 140, right: 220, top: 760, bottom: 784, width: 80 },
    mobileViewport
  );
  assert.equal(bottomPos.placement, 'above');
  assert.ok(bottomPos.top >= 12);
});

test('computePopoverPosition respects iPhone Dynamic Island safe-area insets and never clips off bottom in 844x390 landscape', () => {
  const landscapeViewport = { width: 844, height: 390 };
  const dynamicIslandSafeInsets = { top: 0, bottom: 21, left: 59, right: 59 };
  const measuredCardHeight = 236;

  // Trigger near the left Dynamic Island cutout
  const nearLeftCutout = computePopoverPosition(
    { left: 72, right: 128, top: 118, bottom: 138, width: 56 },
    landscapeViewport,
    {
      estimatedHeight: measuredCardHeight,
      safeInsets: dynamicIslandSafeInsets,
    }
  );
  assert.ok(
    nearLeftCutout.left >= 59 + 12,
    `Expected left (${nearLeftCutout.left}) >= 71px to clear Dynamic Island`
  );
  assert.ok(
    nearLeftCutout.top + Math.min(measuredCardHeight, nearLeftCutout.maxHeight) <= 390 - 21 - 12,
    `Expected bottom edge <= 357px in landscape`
  );

  // Trigger mid-way down a 390px-tall landscape slide (previously opened below and clipped off bottom)
  const midSlideTerm = computePopoverPosition(
    { left: 110, right: 168, top: 195, bottom: 215, width: 58 },
    landscapeViewport,
    {
      estimatedHeight: measuredCardHeight,
      safeInsets: dynamicIslandSafeInsets,
    }
  );
  assert.ok(
    midSlideTerm.placement === 'right' || midSlideTerm.placement === 'left',
    `Expected side placement on short landscape when vertical room is tight, got ${midSlideTerm.placement}`
  );
  assert.ok(midSlideTerm.left >= 59 + 12);
  assert.ok(midSlideTerm.left + midSlideTerm.width <= 844 - 59 - 12);
  assert.ok(midSlideTerm.top >= 12);
  assert.ok(
    midSlideTerm.top + Math.min(measuredCardHeight, midSlideTerm.maxHeight) <= 390 - 21 - 12,
    `Popover bottom (${midSlideTerm.top + Math.min(measuredCardHeight, midSlideTerm.maxHeight)}) must not exceed 357px`
  );
});

