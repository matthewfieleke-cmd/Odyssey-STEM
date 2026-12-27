import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LESSONS, getLessonById } from '../data/lessons';
import { ALL_SCHOLARLY_ENRICHMENTS, normalizeMathTypography } from '../data/scholarlyEnrichment';
import { getGlossaryEntry, parseGlossaryTokens } from './glossaryParser';

function stripCodeBlocks(text: string): string {
  return text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]+`/g, ' ');
}

test('Odyssey contains all 424 lessons with unique IDs and complete scholarly coverage', () => {
  assert.equal(ALL_LESSONS.length, 424);
  const ids = new Set(ALL_LESSONS.map((l) => l.id));
  assert.equal(ids.size, 424);
  assert.ok(Object.keys(ALL_SCHOLARLY_ENRICHMENTS).length >= 50);
});

test('Every one of the 424 lessons has a Deeper Seminar Note, validity note, worked example, and formula reveal', () => {
  const missingProfNote: string[] = [];
  const shortProfBody: string[] = [];
  const missingValidity: string[] = [];
  const missingWorkedExample: string[] = [];
  const missingFormulaReveal: string[] = [];
  const duplicateFormulas: string[] = [];

  for (const lesson of ALL_LESSONS) {
    const profSteps = lesson.steps.filter((s) => Boolean(s.professorNote));
    if (profSteps.length === 0) {
      missingProfNote.push(lesson.id);
    } else {
      const hasDeepBody = profSteps.some((s) => (s.professorNote?.body.trim().length ?? 0) >= 160);
      if (!hasDeepBody) {
        shortProfBody.push(`${lesson.id} (${Math.max(...profSteps.map((s) => s.professorNote?.body.trim().length ?? 0))})`);
      }
      const hasValidity = profSteps.some(
        (s) => (s.professorNote?.dimensionalOrEngineeringNote?.trim().length ?? 0) >= 25
      );
      if (!hasValidity) {
        missingValidity.push(lesson.id);
      }
    }

    const hasWorkedExample = lesson.steps.some(
      (s) => Boolean(s.workedExample) && (s.workedExample?.steps.length ?? 0) >= 2
    );
    if (!hasWorkedExample) {
      missingWorkedExample.push(lesson.id);
    }

    const hasFormulaReveal = lesson.steps.some(
      (s) => Boolean(s.formulaReveal?.equation?.trim())
    );
    if (!hasFormulaReveal) {
      missingFormulaReveal.push(lesson.id);
    }

    for (const step of lesson.steps) {
      if (
        step.formulaReveal?.equation &&
        step.professorNote?.formula &&
        step.formulaReveal.equation.trim() === step.professorNote.formula.trim()
      ) {
        duplicateFormulas.push(`${lesson.id}:${step.id}`);
      }
    }
  }

  assert.deepEqual(missingProfNote, [], `Missing professorNote: ${missingProfNote.join(', ')}`);
  assert.deepEqual(shortProfBody, [], `Short professorNote body (<160 chars): ${shortProfBody.join(', ')}`);
  assert.deepEqual(missingValidity, [], `Missing validity/engineering note: ${missingValidity.join(', ')}`);
  assert.deepEqual(missingWorkedExample, [], `Missing workedExample: ${missingWorkedExample.join(', ')}`);
  assert.deepEqual(missingFormulaReveal, [], `Missing formulaReveal: ${missingFormulaReveal.join(', ')}`);
  assert.deepEqual(duplicateFormulas, [], `Duplicate formulaReveal & professorNote.formula: ${duplicateFormulas.join(', ')}`);
});

test('All quiz feedbacks across all 406 lessons are substantive (>= 30 chars) and correct options are balanced across positions', () => {
  const terse: string[] = [];
  let totalQuizzes = 0;
  const correctCounts = [0, 0, 0, 0];

  for (const lesson of ALL_LESSONS) {
    for (const step of lesson.steps) {
      if (!step.quiz) continue;
      totalQuizzes += 1;
      const correctIdx = step.quiz.options.findIndex((o) => o.isCorrect);
      assert.ok(correctIdx >= 0, `${lesson.id}:${step.id} has no correct option`);
      if (correctIdx < 4) correctCounts[correctIdx] += 1;

      for (const opt of step.quiz.options) {
        if (opt.feedback.trim().length < 30) {
          terse.push(`${lesson.id}:${step.id}:${opt.id} (${opt.feedback.trim().length})`);
        }
      }
    }
  }
  assert.deepEqual(terse, [], `Terse quiz feedback found: ${terse.join(', ')}`);
  const option0Share = correctCounts[0] / totalQuizzes;
  assert.ok(
    option0Share < 0.4,
    `Expected Option A correct share < 40% after deterministic balancing, got ${(option0Share * 100).toFixed(1)}%`
  );
  assert.ok(correctCounts[1] > 40 && correctCounts[2] > 40, `Expected healthy spread across options B and C: ${correctCounts.join(', ')}`);
});

test('Junior-high Beginner Units across all 8 subjects (M1–M2, CS1–CS2, CE1–CE2, E1–E2, P1–P2, C1–C2, B1–B2 & BH1–BH2) Deeper notes scale appropriately without PhD jargon', () => {
  const jargonLeaks: string[] = [];
  for (const lesson of ALL_LESSONS) {
    const isBeginnerUnit =
      lesson.unitId === 'math-m1' ||
      lesson.unitId === 'math-m2' ||
      lesson.unitId === 'cs-m1' ||
      lesson.unitId === 'cs-m2' ||
      lesson.unitId === 'ce-m1' ||
      lesson.unitId === 'ce-m2' ||
      lesson.unitId === 'ee-m1' ||
      lesson.unitId === 'ee-m2' ||
      lesson.unitId === 'phys-m1' ||
      lesson.unitId === 'phys-m2' ||
      lesson.unitId === 'chem-m1' ||
      lesson.unitId === 'chem-m2' ||
      lesson.unitId === 'bio-u1' ||
      lesson.unitId === 'bio-u2' ||
      lesson.unitId === 'bh-u1' ||
      lesson.unitId === 'bh-u2';
    if (!isBeginnerUnit) continue;
    for (const step of lesson.steps) {
      if (!step.professorNote) continue;
      const combined = `${step.professorNote.title} ${step.professorNote.body} ${step.professorNote.dimensionalOrEngineeringNote ?? ''}`;
      if (/\b(?:commutative monoid|semiring|PID|UFD|Dedekind|Noetherian|Banach|Hilbert space|catamorphism|homomorphism|distributive lattice|Kleene algebra|differential form|Hodge|Sobolev|cohomology)\b/i.test(combined)) {
        jargonLeaks.push(`${lesson.id}:${step.id}`);
      }
    }
  }
  assert.deepEqual(jargonLeaks, [], `PhD jargon leaked into beginner units: ${jargonLeaks.join(', ')}`);
});

test('Zero broken glossary tokens and zero raw ungrouped ASCII arrows or powers outside code blocks', async () => {
  const { ALL_LESSON_STORIES } = await import('../data/lessonStorytelling');
  const brokenTerms: string[] = [];
  const rawAsciiIssues: string[] = [];
  const misplacedWidgetTerms: string[] = [];

  const checkText = (ctx: string, raw?: string) => {
    if (!raw) return;
    const segments = parseGlossaryTokens(raw);
    for (const seg of segments) {
      if (seg.type === 'term' && !getGlossaryEntry(seg.id)) {
        brokenTerms.push(`${ctx} -> ${seg.id}`);
      }
    }
    const stripped = stripCodeBlocks(raw);
    if (/\s->\s/.test(stripped)) {
      rawAsciiIssues.push(`${ctx} contains ASCII ' -> '`);
    }
    if (/\be\^\([^)]+\)/.test(stripped)) {
      rawAsciiIssues.push(`${ctx} contains raw e^(...)`);
    }
    if (/(?:^|[^\w])(?:2|10)\^(?:[A-Z]|-?\d|\([^)]+\))/.test(stripped)) {
      rawAsciiIssues.push(`${ctx} contains raw ASCII power: ${stripped.slice(0, 80)}`);
    }
  };

  const checkHowWeKnow = (ctx: string, hwk?: (typeof ALL_LESSONS)[number]['howWeKnow']) => {
    if (!hwk) return;
    checkText(`${ctx}:hwk:dataLabel`, hwk.dataLabel);
    checkText(`${ctx}:hwk:whatItEstablishes`, hwk.whatItEstablishes);
    checkText(`${ctx}:hwk:datingMethod`, hwk.datingMethod);
    checkText(`${ctx}:hwk:whatRemainsUncertain`, hwk.whatRemainsUncertain);
    checkText(`${ctx}:hwk:analogyLimit`, hwk.analogyLimit);
  };

  for (const lesson of ALL_LESSONS) {
    checkText(`${lesson.id}:title`, lesson.title);
    checkText(`${lesson.id}:subtitle`, lesson.subtitle);
    checkHowWeKnow(lesson.id, lesson.howWeKnow);
    for (const step of lesson.steps) {
      checkText(`${lesson.id}:${step.id}:title`, step.title);
      checkText(`${lesson.id}:${step.id}:prompt`, step.prompt);
      checkText(`${lesson.id}:${step.id}:insight`, step.insightCallout);
      checkText(`${lesson.id}:${step.id}:formula`, step.formulaReveal?.equation);
      checkText(`${lesson.id}:${step.id}:formulaCaption`, step.formulaReveal?.caption);
      checkText(`${lesson.id}:${step.id}:profFormula`, step.professorNote?.formula);
      checkText(`${lesson.id}:${step.id}:profBody`, step.professorNote?.body);
      checkText(`${lesson.id}:${step.id}:profValidity`, step.professorNote?.dimensionalOrEngineeringNote);
      checkHowWeKnow(`${lesson.id}:${step.id}`, step.howWeKnow);
      if (lesson.subjectId === 'bighistory' && step.widget && JSON.stringify(step.widget).includes('{{term:')) {
        misplacedWidgetTerms.push(`${lesson.id}:${step.id}`);
      }
      if (step.workedExample) {
        checkText(`${lesson.id}:${step.id}:weTitle`, step.workedExample.title);
        checkText(`${lesson.id}:${step.id}:weProblem`, step.workedExample.problem);
        checkText(`${lesson.id}:${step.id}:weTakeaway`, step.workedExample.takeaway);
        step.workedExample.steps.forEach((ws, i) => {
          checkText(`${lesson.id}:${step.id}:weStep${i}:expr`, ws.expression);
          checkText(`${lesson.id}:${step.id}:weStep${i}:expl`, ws.explanation);
        });
      }
    }
  }

  const checkGlossaryOnly = (ctx: string, raw?: string) => {
    if (!raw) return;
    const segments = parseGlossaryTokens(raw);
    for (const seg of segments) {
      if (seg.type === 'term' && !getGlossaryEntry(seg.id)) {
        brokenTerms.push(`${ctx} -> ${seg.id}`);
      }
    }
  };

  for (const [lessonId, story] of Object.entries(ALL_LESSON_STORIES)) {
    checkGlossaryOnly(`story:${lessonId}:title`, story.storyTitle);
    checkGlossaryOnly(`story:${lessonId}:hook`, story.storyHook);
    checkGlossaryOnly(`story:${lessonId}:why`, story.contextWhyItMatters);
    checkGlossaryOnly(`story:${lessonId}:basics`, story.basicsPlainLanguage);
    checkGlossaryOnly(`story:${lessonId}:resolution`, story.storyResolution);
    story.foundationalPrinciples.forEach((fp, i) => {
      checkGlossaryOnly(`story:${lessonId}:fp${i}:title`, fp.title);
      checkGlossaryOnly(`story:${lessonId}:fp${i}:expl`, fp.explanation);
    });
  }

  assert.deepEqual(brokenTerms, [], `Broken glossary IDs: ${brokenTerms.slice(0, 10).join(', ')}`);
  assert.deepEqual(rawAsciiIssues, [], `Raw ASCII math issues: ${rawAsciiIssues.slice(0, 10).join('; ')}`);
  assert.deepEqual(
    misplacedWidgetTerms,
    [],
    `Unparsed {{term:...}} token inside widget config: ${misplacedWidgetTerms.join(', ')}`
  );
});

test('normalizeMathTypography preserves inline and fenced code while upgrading math prose', () => {
  const input = 'Use 2^N states and e^(-t/τ) -> 0, but keep `a -> b` and:\n```python\nx = 2^3\n# a -> b\n```';
  const out = normalizeMathTypography(input);
  assert.ok(out.includes('2ᴺ'), `Expected 2ᴺ in: ${out}`);
  assert.ok(out.includes('exp(-t/τ) → 0'), `Expected exp(-t/τ) → 0 in: ${out}`);
  assert.ok(out.includes('`a -> b`'), `Inline code should stay unchanged: ${out}`);
  assert.ok(out.includes('x = 2^3\n# a -> b'), `Fenced code should stay unchanged: ${out}`);
});

test('Key scientific accuracy fixes remain intact across flagship, explorer, and course lessons', () => {
  const bh = JSON.stringify(getLessonById('bighistory-stars'));
  assert.ok(bh.includes('380,000'), 'Big History Stars should distinguish Recombination (~380,000 yr)');
  assert.ok(bh.includes('Nickel-62') || bh.includes('⁶²Ni'), 'Big History Stars should note Ni-62 highest binding energy per nucleon');

  const bio = JSON.stringify(getLessonById('bio-code-of-life'));
  assert.ok(bio.includes('GAG') && bio.includes('GUG'), 'Bio Code of Life should use canonical HBB GAG → GUG sickle-cell codon');
  assert.ok(bio.includes('6.2 billion'), 'Bio Code of Life should cite diploid ~6.2 billion bp');

  const ee = JSON.stringify(getLessonById('ee-ohms-law'));
  assert.ok(ee.includes('0.011'), 'EE Ohm’s Law should report 0.011 mm/s copper drift velocity');
  assert.ok(!ee.includes('0.009 mm/s'), 'EE Ohm’s Law should no longer contain 0.009 mm/s error');

  const cc = JSON.stringify(getLessonById('exp-bighistory-cosmic-calendar'));
  assert.ok(cc.includes('11:49 PM'), 'Cosmic Calendar should place 300,000-yr Homo sapiens at ~11:49 PM');
  assert.ok(!cc.includes('13–14 years old'), 'Cosmic Calendar must be age-neutral');

  const chem = JSON.stringify(getLessonById('chem-bonding'));
  assert.ok(chem.includes('Fajans') || chem.includes('van Arkel'), 'Chem Bonding should include Fajans / van Arkel-Ketelaar nuance');

  const phys = JSON.stringify(getLessonById('physics-orbit'));
  assert.ok(phys.includes('92.4') && phys.includes('vis-viva'), 'Physics Orbit should include 92.4 min ISS period and vis-viva equation');

  const c44 = JSON.stringify(getLessonById('chem-c-4-4'));
  assert.ok(c44.includes('6.02214076'), 'chem-c-4-4 should cite exact 2019 SI Avogadro constant');
  const c66 = JSON.stringify(getLessonById('chem-c-6-6'));
  assert.ok(c66.includes('6.14'), 'chem-c-6-6 should cite neutral water pH = 6.14 at 100 °C');
});

test('Every interactive slide across all 8 subjects has a concise bespoke upfront Goal and no lesson uses generic edge-of-model boilerplate', async () => {
  const { getExploreGoal } = await import('../data/exploreGoals');
  const { buildLessonBriefing } = await import('./lessonBriefing');
  const { getSubjectById } = await import('../data/subjects');

  const revisedSubjects = new Set(['math', 'cs', 'ce', 'ee', 'physics', 'chemistry', 'biology', 'bighistory']);
  const missingGoals: string[] = [];
  const overlyLongGoals: string[] = [];
  const boilerplateLeaks: string[] = [];

  for (const lesson of ALL_LESSONS) {
    const subject = getSubjectById(lesson.subjectId);
    const briefing = buildLessonBriefing(lesson, subject);
    if (briefing.summary.curiositySpark.question.includes('Where does this clean model reach its edge')) {
      boilerplateLeaks.push(lesson.id);
    }

    if (!revisedSubjects.has(lesson.subjectId)) continue;
    for (const step of lesson.steps) {
      if (!step.widget) continue;
      const goal = getExploreGoal(step.id);
      if (!goal || goal.trim().length < 40) {
        missingGoals.push(`${lesson.id}:${step.id}`);
      } else if (goal.trim().length > 195) {
        overlyLongGoals.push(`${lesson.id}:${step.id} (${goal.length} chars)`);
      }
    }
  }

  assert.deepEqual(missingGoals, [], `Interactive steps missing bespoke exploreGoal: ${missingGoals.join(', ')}`);
  assert.deepEqual(overlyLongGoals, [], `Explore goals too long (>195 chars): ${overlyLongGoals.join(', ')}`);
  assert.deepEqual(boilerplateLeaks, [], `Lessons still emitting boilerplate curiositySpark: ${boilerplateLeaks.join(', ')}`);
});
