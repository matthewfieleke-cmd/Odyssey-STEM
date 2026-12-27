import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPSTONE_ORGANISMS,
  ISOTOPE_TREE_DATA,
  SAPLING_MASS_BALANCE_TRIALS,
  SUNLIGHT_CARBON_SOCRATIC_CHALLENGE,
  WOODEN_SPOON_ZOOM_LEVELS,
  evaluateDecomposerReturn,
  evaluateFieldNotebookCapstone,
  evaluateMassBalanceFilter,
  evaluateWoodenSpoonCarbonSource,
  simulateEvolutionGenerations,
  summarizeReplicates,
} from './biologyCourseEngine';
import {
  BIOLOGY_COURSE_BY_ID,
  BIOLOGY_COURSE_LESSONS,
  BIOLOGY_COURSE_MODULES,
} from '../data/biologyCourse';
import { ALL_LESSONS, getLessonById } from '../data/lessons';

test('Model Lesson B2.2 wooden spoon engine: zoom levels, mass-balance filter, ¹³CO₂ isotopes, Socratic sunlight challenge, and fungal return', () => {
  assert.equal(WOODEN_SPOON_ZOOM_LEVELS.length, 3);
  assert.equal(SAPLING_MASS_BALANCE_TRIALS.length, 4);
  assert.equal(ISOTOPE_TREE_DATA.length, 2);

  // Mass-balance filter: soil alone cannot be left open; water + air-co2 must stay open
  const missedSoil = evaluateMassBalanceFilter([], ['soil', 'water', 'air-co2']);
  assert.equal(missedSoil.isComplete, false);

  const ruledOutWaterTooEarly = evaluateMassBalanceFilter(['soil', 'water'], ['air-co2']);
  assert.equal(ruledOutWaterTooEarly.isComplete, false);

  const validFilter = evaluateMassBalanceFilter(['soil'], ['water', 'air-co2']);
  assert.equal(validFilter.isComplete, true);

  // Isotope tracing evaluation + exact Socratic challenge on sunlight misconception
  const sunlightEval = evaluateWoodenSpoonCarbonSource('sunlight');
  assert.equal(sunlightEval.isCorrect, false);
  assert.equal(
    sunlightEval.socraticChallenge,
    'Which input supplied the atoms you just traced? What did the light supply?'
  );
  assert.equal(sunlightEval.socraticChallenge, SUNLIGHT_CARBON_SOCRATIC_CHALLENGE);

  assert.equal(evaluateWoodenSpoonCarbonSource('soil').isCorrect, false);
  assert.equal(evaluateWoodenSpoonCarbonSource('water').isCorrect, false);
  assert.equal(evaluateWoodenSpoonCarbonSource('air-co2').isCorrect, true);

  // Fungal decomposer return path
  assert.equal(evaluateDecomposerReturn(['fungal-enzymes', 'absorb-sugars']).isComplete, false);
  assert.equal(
    evaluateDecomposerReturn([
      'fungal-enzymes',
      'absorb-sugars',
      'fungal-respiration',
      'sunlight-evaporates-wood',
    ]).isComplete,
    false
  );
  assert.equal(
    evaluateDecomposerReturn(['fungal-enzymes', 'absorb-sugars', 'fungal-respiration']).isComplete,
    true
  );
});

test('summarizeReplicates computes mean, min, max, and SD accurately', () => {
  const stats = summarizeReplicates([10, 12, 14, 16, 18]);
  assert.equal(stats.mean, 14);
  assert.equal(stats.min, 10);
  assert.equal(stats.max, 18);
  assert.ok(stats.sd > 2.8 && stats.sd < 2.85);

  const empty = summarizeReplicates([]);
  assert.equal(empty.mean, 0);
});

test('simulateEvolutionGenerations distinguishes heritability, directional selection, reversal, and drift', () => {
  // Zero heritability: even strong selection yields negligible directional shift in large N
  const zeroH2 = simulateEvolutionGenerations({
    initialMean: 9.4,
    initialSd: 0.8,
    heritability: 0,
    selectionStrength: 1.0,
    populationSize: 1000,
    generations: 10,
  });
  assert.equal(zeroH2.length, 11);
  assert.ok(Math.abs(zeroH2[10].meanTrait - zeroH2[0].meanTrait) < 0.25);

  // High heritability + positive selection shifts trait strongly upward
  const strongPos = simulateEvolutionGenerations({
    initialMean: 9.4,
    initialSd: 0.8,
    heritability: 0.75,
    selectionStrength: 0.8,
    populationSize: 500,
    generations: 10,
  });
  assert.ok(strongPos[10].meanTrait > strongPos[0].meanTrait + 1.5);

  // Negative selection shifts trait downward
  const strongNeg = simulateEvolutionGenerations({
    initialMean: 9.4,
    initialSd: 0.8,
    heritability: 0.75,
    selectionStrength: -0.8,
    populationSize: 500,
    generations: 10,
  });
  assert.ok(strongNeg[10].meanTrait < strongNeg[0].meanTrait - 1.5);

  // Small population with zero selection drifts more than huge population
  const smallDrift = simulateEvolutionGenerations({
    initialMean: 9.4,
    initialSd: 0.8,
    heritability: 0.75,
    selectionStrength: 0,
    populationSize: 20,
    generations: 10,
  });
  const bigDrift = simulateEvolutionGenerations({
    initialMean: 9.4,
    initialSd: 0.8,
    heritability: 0.75,
    selectionStrength: 0,
    populationSize: 1000,
    generations: 10,
  });
  const stepSpread = (pts: typeof smallDrift) =>
    pts.slice(1).reduce((acc, p, i) => acc + Math.abs(p.meanTrait - pts[i].meanTrait), 0);
  assert.ok(stepSpread(smallDrift) > stepSpread(bigDrift) * 3);
});

test('Field Notebook Capstone validates all 4 organisms across 3 scales with starter and custom questions', () => {
  assert.equal(CAPSTONE_ORGANISMS.length, 4);

  for (const org of CAPSTONE_ORGANISMS) {
    const validIds = org.observations.filter((o) => o.isValid).map((o) => o.id);
    const invalidIds = org.observations.filter((o) => !o.isValid).map((o) => o.id);
    const realisticStarter = org.questionStarters.find((q) => q.isRealistic)!;
    const badStarter = org.questionStarters.find((q) => !q.isRealistic)!;

    assert.equal(validIds.length, 3, `${org.id} should have 3 valid scale observations`);
    assert.ok(invalidIds.length >= 1, `${org.id} should have at least 1 unsupported distractor`);

    // Passing with realistic starter
    const okStarter = evaluateFieldNotebookCapstone(org.id, validIds, realisticStarter.id);
    assert.equal(okStarter.isComplete, true);
    assert.equal(okStarter.coveredScales.length, 3);
    assert.equal(okStarter.invalidSelectedCount, 0);

    // Passing with custom question + realistic plan
    const okCustom = evaluateFieldNotebookCapstone(
      org.id,
      validIds,
      'custom',
      'Does soil moisture alter foraging or growth rate across matched plots?',
      'Compare 10 watered plots against 10 dry control plots and measure outcomes daily for 2 weeks.'
    );
    assert.equal(okCustom.isComplete, true);

    // Rejecting distractor note
    const withBadNote = evaluateFieldNotebookCapstone(
      org.id,
      [...validIds, invalidIds[0]],
      realisticStarter.id
    );
    assert.equal(withBadNote.isComplete, false);
    assert.equal(withBadNote.invalidSelectedCount, 1);

    // Rejecting unrealistic starter question
    const withBadQuestion = evaluateFieldNotebookCapstone(org.id, validIds, badStarter.id);
    assert.equal(withBadQuestion.isComplete, false);

    // Rejecting short/empty custom question
    const withShortCustom = evaluateFieldNotebookCapstone(org.id, validIds, 'custom', 'Why?', 'Look');
    assert.equal(withShortCustom.isComplete, false);
  }
});

test('Biology 52-lesson curriculum integrity: 8 units (6–8 cards each), acyclic DAG, blank mathInputs, Model B2.2 & Capstone B8.6, How we know on all 52 lessons, and 424 total lessons', () => {
  assert.equal(BIOLOGY_COURSE_MODULES.length, 8);
  assert.equal(BIOLOGY_COURSE_LESSONS.length, 52);
  assert.equal(ALL_LESSONS.length, 424);

  const seenIds = new Set<string>();
  const seenCodes = new Set<string>();

  for (const mod of BIOLOGY_COURSE_MODULES) {
    const expectedLen = mod.id === 'bio-u8' ? 8 : mod.id === 'bio-u1' || mod.id === 'bio-u4' ? 7 : 6;
    assert.equal(mod.lessons.length, expectedLen, `Unit ${mod.number} (${mod.id}) should have ${expectedLen} lessons`);
    assert.ok(mod.title.length <= 32, `Unit title too long for 1-line atlas tile: ${mod.title}`);
  }

  for (const lesson of BIOLOGY_COURSE_LESSONS) {
    assert.equal(lesson.subjectId, 'biology');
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

    if (lesson.id === 'bio-c-2-2') {
      assert.equal(lesson.steps.length, 6, 'Model lesson bio-c-2-2 must have 6 steps');
    } else {
      assert.equal(lesson.steps.length, 4, `Biology lesson ${lesson.id} must have 4 steps`);
    }

    const mathSteps = lesson.steps.filter((s) => Boolean(s.mathInput));
    assert.equal(mathSteps.length, 1, `${lesson.id} must have exactly 1 mathInput step`);
    assert.equal(
      mathSteps[0].mathInput?.placeholder,
      undefined,
      `mathInput placeholder must be blank on ${lesson.id}`
    );

    const quizSteps = lesson.steps.filter((s) => Boolean(s.quiz));
    assert.equal(quizSteps.length, 1, `${lesson.id} must have exactly 1 quiz step`);
    assert.equal(quizSteps[0].quiz?.options.length, 4, `${lesson.id} quiz must have 4 options`);

    // Acyclic DAG check: every prerequisite must appear earlier in the ordered course
    for (const prereqId of lesson.prerequisiteIds ?? []) {
      assert.ok(
        seenIds.has(prereqId),
        `Prerequisite ${prereqId} on ${lesson.id} must appear earlier in Biology course`
      );
    }

    // How we know panel with https:// primary sources and explicit analogy limits
    assert.ok(lesson.howWeKnow, `Missing howWeKnow on ${lesson.id}`);
    assert.ok(lesson.howWeKnow.sources.length >= 1, `Missing sources on ${lesson.id}`);
    assert.ok(
      lesson.howWeKnow.sources.every((s) => s.url.startsWith('https://')),
      `Non-HTTPS source URL on ${lesson.id}`
    );
    assert.ok(
      (lesson.howWeKnow.analogyLimit?.trim().length ?? 0) >= 25,
      `Missing analogyLimit on ${lesson.id}`
    );
  }

  // Model Lesson B2.2 has all 3 wooden spoon workbench modes + Why It Works + Your Turn + Apply It
  const b22 = BIOLOGY_COURSE_BY_ID['bio-c-2-2'];
  assert.equal(b22.steps.length, 6);
  assert.equal(b22.steps[0].widget?.type, 'bio-wooden-spoon-lab');
  assert.equal(b22.steps[1].widget?.type, 'bio-wooden-spoon-lab');
  assert.equal(b22.steps[2].widget?.type, 'bio-wooden-spoon-lab');

  // Capstone B8.6 (bio-c-8-5) uses Field Notebook Capstone widget + 4-step arc
  const b85 = BIOLOGY_COURSE_BY_ID['bio-c-8-5'];
  assert.equal(b85.steps.length, 4);
  assert.equal(b85.courseCode, 'B8.6');
  assert.equal(b85.steps[0].widget?.type, 'bio-field-notebook-capstone');

  // Integrated Flagship (B4.1) & Explorer (B7.1) Biology lessons sit in course and carry How we know + analogyLimit
  const flagshipBio = getLessonById('bio-code-of-life');
  const explorerBio = getLessonById('exp-bio-ice-age-creature');
  assert.equal(flagshipBio?.courseCode, 'B4.1');
  assert.equal(explorerBio?.courseCode, 'B7.1');
  assert.ok(flagshipBio?.howWeKnow?.sources.length);
  assert.ok(flagshipBio?.howWeKnow?.analogyLimit);
  assert.ok(explorerBio?.howWeKnow?.sources.length);
  assert.ok(explorerBio?.howWeKnow?.analogyLimit);
});

test('Biology Unit 1 consistency: B1.1 pond-water + ribosomes + 4 microscope checks, and dedicated B1.4/B1.6 diagrams', async () => {
  const { BIOLOGY_LESSON_STORIES } = await import('../data/lessonStorytelling/biologyStories');
  const { getGlossaryEntry } = await import('./glossaryParser');

  // Dedicated ribosome glossary entry exists
  const ribo = getGlossaryEntry('ribosome');
  assert.ok(ribo, 'Expected dedicated ribosome glossary entry');
  assert.ok(/protein/i.test(ribo.definition), 'Ribosome glossary entry should explain protein building');

  // B1.1 story & lesson alignment: 1674 pond drop (not Raindrop), no unexplained plastids, explicit 4 checks & ribosomes
  const b11 = BIOLOGY_COURSE_BY_ID['bio-c-1-1'];
  const b11Story = BIOLOGY_LESSON_STORIES['bio-c-1-1'];
  assert.ok(!b11Story.storyTitle.includes('Raindrop'), 'B1.1 title should match 1674 pond water, not Raindrop');
  assert.ok(!/plastids?/i.test(b11Story.storyResolution), 'B1.1 resolution should use chloroplasts, not unexplained plastids');
  assert.ok(
    b11Story.basicsPlainLanguage.includes('{{term:ribosome|') &&
      /four quick checks/i.test(b11Story.basicsPlainLanguage) &&
      /four quick checks/i.test(b11.steps[1].prompt) &&
      /four microscope checks/i.test(b11.steps[3].prompt),
    'B1.1 should teach the four microscope checks consistently across Slide 1, Explain, and Quiz'
  );

  // B1.4 Paramecium and B1.6 Endosymbiosis use their dedicated diagrams (not generic cell-comparison-svg)
  const b14Widget = BIOLOGY_COURSE_BY_ID['bio-c-1-4'].steps[0].widget;
  const b16Widget = BIOLOGY_COURSE_BY_ID['bio-c-1-6'].steps[0].widget;
  assert.equal(b14Widget?.type, 'bio-specimen-lab');
  assert.equal(b14Widget.visualKind, 'paramecium-svg');
  assert.equal(b16Widget?.type, 'bio-specimen-lab');
  assert.equal(b16Widget.visualKind, 'endosymbiosis-svg');

  // B1.4 story timing matches lesson (~8 seconds, not Ten Seconds)
  assert.ok(!/Ten Seconds/i.test(BIOLOGY_LESSON_STORIES['bio-c-1-4'].storyTitle));

  // No raw unparsed {{term:...}} tokens inside Biology Unit 1 widget configs
  for (const lesson of BIOLOGY_COURSE_MODULES[0].lessons) {
    for (const step of lesson.steps) {
      if (step.widget) {
        assert.ok(
          !JSON.stringify(step.widget).includes('{{term:'),
          `Unparsed glossary token inside widget config on ${lesson.id}:${step.id}`
        );
      }
    }
  }
});
