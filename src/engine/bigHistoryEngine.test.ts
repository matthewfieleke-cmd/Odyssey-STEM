import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIG_HISTORY_TIMELINE_EVENTS,
  CAPSTONE_OBJECTS,
  STONE_STEP_EVIDENCE_ITEMS,
  STONE_STEP_HOTSPOTS,
  TIMELINE_BANDS,
  computeTimelinePosition,
  computeYearsAgoFromPosition,
  evaluateCapstoneHistory,
  evaluateStoneStepConclusion,
  evaluateTimelinePlacement,
  formatCompactYearsAgo,
  formatYearsAgo,
  getTimelineAxisTicks,
} from './bigHistoryEngine';
import {
  BIGHISTORY_COURSE_BY_ID,
  BIGHISTORY_COURSE_LESSONS,
  BIGHISTORY_COURSE_MODULES,
} from '../data/bigHistoryCourse';
import { ALL_LESSONS } from '../data/lessons';

test('Zoomable timeline spans 6 bands from 13.8 Gyr down to 100 yr with valid linear and log projections', () => {
  assert.equal(TIMELINE_BANDS.length, 6);
  assert.equal(TIMELINE_BANDS[0].maxYearsAgo, 13_800_000_000);
  assert.equal(TIMELINE_BANDS[5].maxYearsAgo, 100);
  assert.ok(BIG_HISTORY_TIMELINE_EVENTS.length >= 18);

  // Earth (4.54 Gyr) on 13.8 Gyr linear band sits ~67.1% from oldest
  const earthLinear = computeTimelinePosition(4_540_000_000, 'cosmic', 'linear');
  assert.ok(earthLinear > 65 && earthLinear < 69, `Unexpected Earth linear position: ${earthLinear}`);

  // Today always maps to 100%
  assert.equal(computeTimelinePosition(0, 'cosmic', 'linear'), 100);
  assert.equal(computeTimelinePosition(0, 'cosmic', 'log'), 100);
  assert.equal(computeTimelinePosition(13_800_000_000, 'cosmic', 'linear'), 0);
  assert.equal(computeTimelinePosition(13_800_000_000, 'cosmic', 'log'), 0);

  // Inverse pin position math round-trips cleanly on both Linear and Log10 scales
  const linearMidYears = computeYearsAgoFromPosition(50, 'cosmic', 'linear');
  assert.ok(Math.abs(linearMidYears - 6_900_000_000) < 10_000_000);
  const logMidYears = computeYearsAgoFromPosition(50, 'cosmic', 'log');
  assert.ok(
    logMidYears > 50_000 && logMidYears < 250_000,
    `Log10 midpoint should sit near ~117k yr ago, got ${logMidYears}`
  );
  const earthLogPct = computeTimelinePosition(4_540_000_000, 'cosmic', 'log');
  const earthLogBack = computeYearsAgoFromPosition(earthLogPct, 'cosmic', 'log');
  assert.ok(Math.abs(earthLogBack - 4_540_000_000) / 4_540_000_000 < 0.05);

  // Ruler ticks: Linear has 5 equal quarters; Log10 has powers-of-10 decades ending at Today
  const linearTicks = getTimelineAxisTicks('cosmic', 'linear');
  assert.equal(linearTicks.length, 5);
  assert.deepEqual(
    linearTicks.map((t) => t.pct),
    [0, 25, 50, 75, 100]
  );
  assert.equal(linearTicks[0].label, '13.8B');
  assert.equal(linearTicks[4].label, 'Today');

  const logTicks = getTimelineAxisTicks('cosmic', 'log');
  assert.ok(logTicks.length >= 10, 'Cosmic Log10 band should include decade notches 10^10 down to 10^1 + Today');
  assert.equal(logTicks[logTicks.length - 1].label, 'Today');
  const labeledLogTicks = logTicks.filter((t) => t.showLabel);
  assert.ok(labeledLogTicks.length >= 4 && labeledLogTicks.length <= 7);
  for (let i = 1; i < labeledLogTicks.length; i++) {
    assert.ok(
      labeledLogTicks[i].pct - labeledLogTicks[i - 1].pct >= 14,
      'Labeled Log10 ticks stay cleanly separated for 390px mobile'
    );
  }
  assert.equal(formatCompactYearsAgo(100_000_000), '100M');
  assert.equal(formatCompactYearsAgo(10_000), '10k');
  assert.equal(formatCompactYearsAgo(0), 'Today');

  // Placement evaluation catches accurate and off-target pins
  const good = evaluateTimelinePlacement(67, 4_540_000_000, 'cosmic', 'linear');
  assert.equal(good.withinTolerance, true);
  const miss = evaluateTimelinePlacement(15, 4_540_000_000, 'cosmic', 'linear');
  assert.equal(miss.withinTolerance, false);

  assert.equal(formatYearsAgo(0), 'Today');
  assert.ok(formatYearsAgo(13_800_000_000).includes('billion'));
  assert.ok(formatYearsAgo(335_000_000).includes('million'));
  assert.ok(formatYearsAgo(68).includes('68 yr ago'));
});

test('Model Lesson BH3.2 triggers exact Socratic challenge and verifies dual-history plus local bedrock test', () => {
  assert.equal(STONE_STEP_HOTSPOTS.length, 4);
  assert.equal(STONE_STEP_EVIDENCE_ITEMS.length, 3);

  // Learner wrongly concludes city was underwater from steps -> exact Socratic prompt
  const wrongCity = evaluateStoneStepConclusion(true, ['bedrock-map'], 'local-bedrock-core');
  assert.equal(wrongCity.isComplete, false);
  assert.equal(
    wrongCity.socraticChallenge,
    'Which piece of evidence tells you where the shells lived?'
  );

  // Learner separates rock & city, opens 2+ records, but picks wrong local sea test
  const wrongTest = evaluateStoneStepConclusion(false, ['bedrock-map', 'quarry-ledger'], 'count-more-steps');
  assert.equal(wrongTest.isComplete, false);
  assert.equal(wrongTest.socraticChallenge, null);

  // Learner completes all pieces cleanly
  const passed = evaluateStoneStepConclusion(
    false,
    ['bedrock-map', 'quarry-ledger'],
    'local-bedrock-core'
  );
  assert.equal(passed.isComplete, true);
  assert.equal(passed.socraticChallenge, null);
});

test('Capstone BH8.5 validates 3 distinct timescales, rejects distractors, and requires 1 honest gap across all 4 objects', () => {
  assert.equal(CAPSTONE_OBJECTS.length, 4);

  for (const obj of CAPSTONE_OBJECTS) {
    const validIds = obj.evidenceOptions.filter((o) => o.isValidForObject).map((o) => o.id);
    const distractor = obj.evidenceOptions.find((o) => !o.isValidForObject)!;
    const honestGap = obj.gapOptions.find((g) => g.isHonestGap)!;
    const invalidGap = obj.gapOptions.find((g) => !g.isHonestGap)!;

    // Missing gap fails
    const noGap = evaluateCapstoneHistory(obj.id, validIds, null);
    assert.equal(noGap.isComplete, false);

    // Invalid gap fails
    const badGap = evaluateCapstoneHistory(obj.id, validIds, invalidGap.id);
    assert.equal(badGap.isComplete, false);

    // Including distractor fails even with all valid links + honest gap
    const withDistractor = evaluateCapstoneHistory(obj.id, [...validIds, distractor.id], honestGap.id);
    assert.equal(withDistractor.isComplete, false);
    assert.equal(withDistractor.allSelectedValid, false);

    // Valid 3-timescale evidence + honest gap passes
    const pass = evaluateCapstoneHistory(obj.id, validIds, honestGap.id);
    assert.equal(pass.isComplete, true);
    assert.equal(pass.hasThreeTimescales, true);
    assert.equal(pass.hasHonestGap, true);
  }
});

test('Big History course has 8 units, 42 unique acyclic lessons, unified BH1.1/BH2.1 entries, Your Turn practice, and How We Know on every lesson', () => {
  assert.equal(BIGHISTORY_COURSE_MODULES.length, 8);
  assert.equal(BIGHISTORY_COURSE_LESSONS.length, 42);

  const ids = new Set(BIGHISTORY_COURSE_LESSONS.map((l) => l.id));
  assert.equal(ids.size, 42);

  assert.equal(BIGHISTORY_COURSE_MODULES[0].lessons[0].id, 'exp-bighistory-cosmic-calendar');
  assert.equal(BIGHISTORY_COURSE_MODULES[0].lessons[0].courseCode, 'BH1.1');
  assert.equal(BIGHISTORY_COURSE_MODULES[1].lessons[0].id, 'bighistory-stars');
  assert.equal(BIGHISTORY_COURSE_MODULES[1].lessons[0].courseCode, 'BH2.1');

  // Verify Units 1-2 have 6 lessons, Units 3-8 have 5 lessons, second-to-last is Transfer Case, last is Notice From Home or Course Capstone
  for (const mod of BIGHISTORY_COURSE_MODULES) {
    const expectedCount = mod.number <= 2 ? 6 : 5;
    assert.equal(mod.lessons.length, expectedCount, `Unit ${mod.number} should have ${expectedCount} lessons`);
    const transferLesson = mod.lessons[mod.lessons.length - 2];
    const closingLesson = mod.lessons[mod.lessons.length - 1];
    assert.equal(transferLesson.badgeLabel, 'Transfer Case', `${transferLesson.courseCode} should be a Transfer Case`);
    if (mod.number < 8) {
      assert.equal(closingLesson.badgeLabel, 'Notice From Home', `${closingLesson.courseCode} should be Notice From Home`);
      assert.equal(closingLesson.steps[0].widget?.type, 'bh-notice-specimen');
    } else {
      assert.equal(closingLesson.badgeLabel, 'Course Capstone');
      assert.equal(closingLesson.steps[0].widget?.type, 'bh-object-capstone');
    }
  }

  // Verify acyclic prerequisite DAG within Big History course
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const visit = (id: string) => {
    if (visited.has(id)) return;
    assert.ok(!visiting.has(id), `Cycle detected at ${id}`);
    visiting.add(id);
    const lesson = BIGHISTORY_COURSE_BY_ID[id];
    assert.ok(lesson, `Missing prerequisite target ${id}`);
    for (const pre of lesson.prerequisiteIds ?? []) {
      visit(pre);
    }
    visiting.delete(id);
    visited.add(id);
  };
  for (const lesson of BIGHISTORY_COURSE_LESSONS) {
    visit(lesson.id);
  }

  // Verify ALL 42 Big History lessons have How We Know with credible URLs and a blank-input Your Turn calculation step
  const allBhLessons = ALL_LESSONS.filter((l) => l.subjectId === 'bighistory');
  assert.equal(allBhLessons.length, 42);
  for (const lesson of allBhLessons) {
    assert.ok(lesson.howWeKnow, `Missing howWeKnow on ${lesson.id}`);
    assert.ok(lesson.howWeKnow.whatItEstablishes.length >= 30, `Short whatItEstablishes on ${lesson.id}`);
    assert.ok(lesson.howWeKnow.whatRemainsUncertain.length >= 25, `Short whatRemainsUncertain on ${lesson.id}`);
    assert.ok(lesson.howWeKnow.sources.length >= 1, `No primary sources on ${lesson.id}`);
    for (const src of lesson.howWeKnow.sources) {
      assert.ok(src.url.startsWith('https://'), `Invalid URL on ${lesson.id}: ${src.url}`);
    }
    const mathStep = lesson.steps.find((s) => Boolean(s.mathInput));
    assert.ok(mathStep, `Missing Your Turn calculation mathInput step on ${lesson.id}`);
    assert.equal(
      mathStep.mathInput?.placeholder,
      undefined,
      `mathInput placeholder should be blank (undefined) on ${lesson.id}`
    );
  }
});

function collectStringsWithoutSources(value: unknown, path = ''): Array<{ path: string; text: string }> {
  if (typeof value === 'string') return [{ path, text: value }];
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectStringsWithoutSources(item, `${path}[${idx}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, val]) => {
      if (key === 'sources' || key === 'sourceLabel' || key === 'url') return [];
      return collectStringsWithoutSources(val, path ? `${path}.${key}` : key);
    });
  }
  return [];
}

test('Big History retires Ga/Ma/ka/Gya/Mya/kya/Byr/cal BP/BP across all lessons, stories, explore goals, practice, and engine data', async () => {
  const { BIG_HISTORY_LESSON_STORIES } = await import('../data/lessonStorytelling/bigHistoryStories');
  const { BIG_HISTORY_EXPLORE_GOALS } = await import('../data/exploreGoals/bigHistoryGoals');
  const { BIG_HISTORY_PRACTICE_BY_ID } = await import('../data/bigHistoryCourse/bigHistoryPractice');

  const retiredPattern = /\b(?:Ga|Ma|ka|Gya|Mya|kya|Byr|cal\s+BP|BP)\b/;
  const violations: string[] = [];

  const scan = (label: string, obj: unknown) => {
    for (const { path, text } of collectStringsWithoutSources(obj)) {
      const m = text.match(retiredPattern);
      if (m) {
        violations.push(`${label}.${path}: matched "${m[0]}" in "${text.slice(0, 90)}"`);
      }
    }
  };

  for (const lesson of BIGHISTORY_COURSE_LESSONS) {
    scan(lesson.id, lesson);
  }
  scan('BIG_HISTORY_LESSON_STORIES', BIG_HISTORY_LESSON_STORIES);
  scan('BIG_HISTORY_EXPLORE_GOALS', BIG_HISTORY_EXPLORE_GOALS);
  scan('BIG_HISTORY_PRACTICE_BY_ID', BIG_HISTORY_PRACTICE_BY_ID);
  scan('TIMELINE_BANDS', TIMELINE_BANDS);
  scan('BIG_HISTORY_TIMELINE_EVENTS', BIG_HISTORY_TIMELINE_EVENTS);
  scan('STONE_STEP_EVIDENCE_ITEMS', STONE_STEP_EVIDENCE_ITEMS);
  scan('CAPSTONE_OBJECTS', CAPSTONE_OBJECTS);

  assert.deepEqual(violations, [], `Retired deep-time units found:\n${violations.join('\n')}`);
});

test('All Big History How We Know panels use plain-English deep-time units and explain technical acronyms', () => {
  const shorthandPattern = /\b(?:Gyr|Myr|kyr)\b/;
  const coldAcronymChecks: Array<{ pattern: RegExp; allowedIfContextHas?: RegExp; name: string }> = [
    { pattern: /ΛCDM/, name: 'ΛCDM' },
    { pattern: /\bPb[–-]Pb\b/, allowedIfContextHas: /lead[–-]lead/i, name: 'Pb–Pb' },
    { pattern: /\bU[–-]Pb\b/, allowedIfContextHas: /uranium[–-]lead/i, name: 'U–Pb' },
    { pattern: /\bAr[–-]Ar\b/, allowedIfContextHas: /argon[–-]argon/i, name: 'Ar–Ar' },
    { pattern: /\bTL\b/, allowedIfContextHas: /thermoluminescence/i, name: 'TL' },
    { pattern: /\bOSL\b/, allowedIfContextHas: /optically stimulated luminescence/i, name: 'OSL' },
    { pattern: /\bESR\b/, allowedIfContextHas: /electron[- ]spin resonance/i, name: 'ESR' },
    { pattern: /\bAMS\b/, name: 'AMS' },
    { pattern: /\bBBN\b/, allowedIfContextHas: /Big Bang Nucleosynthesis/i, name: 'BBN' },
    { pattern: /\bMIF-S\b/, name: 'MIF-S' },
    { pattern: /\bPAL\b/, name: 'PAL' },
    { pattern: /\bBIFs?\b/, allowedIfContextHas: /banded iron/i, name: 'BIF' },
    { pattern: /\bGOE\b/, allowedIfContextHas: /Great Oxidation/i, name: 'GOE' },
    { pattern: /\bGPa\b/, allowedIfContextHas: /gigapascal/i, name: 'GPa' },
    { pattern: /\bMAT\b/, name: 'MAT' },
    { pattern: /\bIODP\b/, name: 'IODP' },
    { pattern: /\bSEM\b/, allowedIfContextHas: /scanning electron microscope/i, name: 'SEM' },
    { pattern: /\bCDLI\b/, name: 'CDLI' },
    { pattern: /\bINA\b/, name: 'INA' },
    { pattern: /\bECS\b/, allowedIfContextHas: /Equilibrium Climate Sensitivity/i, name: 'ECS' },
    { pattern: /\bUSGS\b/, allowedIfContextHas: /Geological Survey/i, name: 'USGS' },
    { pattern: /\bFAO\b/, name: 'FAO' },
    { pattern: /\bIUGS\b/, name: 'IUGS' },
  ];

  const shorthandViolations: string[] = [];
  const acronymViolations: string[] = [];

  const checkPanel = (ctx: string, panel?: (typeof BIGHISTORY_COURSE_LESSONS)[number]['howWeKnow']) => {
    if (!panel) return;
    const learnerText = [
      panel.dataLabel,
      panel.whatItEstablishes,
      panel.datingMethod ?? '',
      panel.whatRemainsUncertain,
      panel.analogyLimit ?? '',
    ].join(' ');

    const sh = learnerText.match(shorthandPattern);
    if (sh) {
      shorthandViolations.push(`${ctx}: matched "${sh[0]}"`);
    }

    for (const check of coldAcronymChecks) {
      if (check.pattern.test(learnerText)) {
        if (!check.allowedIfContextHas || !check.allowedIfContextHas.test(learnerText)) {
          acronymViolations.push(`${ctx}: unexplained "${check.name}"`);
        }
      }
    }
  };

  for (const lesson of BIGHISTORY_COURSE_LESSONS) {
    checkPanel(lesson.id, lesson.howWeKnow);
    for (const step of lesson.steps) {
      checkPanel(`${lesson.id}:${step.id}`, step.howWeKnow);
    }
  }

  assert.deepEqual(
    shorthandViolations,
    [],
    `How We Know panels should use plain English, not Gyr/Myr/kyr:\n${shorthandViolations.join('\n')}`
  );
  assert.deepEqual(
    acronymViolations,
    [],
    `Unexplained cold acronyms in How We Know panels:\n${acronymViolations.join('\n')}`
  );
});

test('Beginner units BH1–BH2 and Zoom Timeline use plain-English deep-time units, with BH1.2 teaching kyr/Myr/Gyr explicitly', async () => {
  const { BIG_HISTORY_LESSON_STORIES } = await import('../data/lessonStorytelling/bigHistoryStories');
  const { BIG_HISTORY_EXPLORE_GOALS } = await import('../data/exploreGoals/bigHistoryGoals');
  const { BIG_HISTORY_PRACTICE_BY_ID } = await import('../data/bigHistoryCourse/bigHistoryPractice');

  const shorthandPattern = /\b(?:Gyr|Myr|kyr)\b/;
  const beginnerLessons = BIGHISTORY_COURSE_LESSONS.filter(
    (l) => l.unitId === 'bh-u1' || l.unitId === 'bh-u2'
  );
  assert.equal(beginnerLessons.length, 12);

  const violations: string[] = [];

  for (const lesson of beginnerLessons) {
    for (const { path, text } of collectStringsWithoutSources(lesson)) {
      // Allow ONLY BH1.2's explicit shorthand-definition professorNote
      if (lesson.id === 'bh-c-1-1' && path.includes('professorNote')) continue;
      const m = text.match(shorthandPattern);
      if (m) violations.push(`${lesson.id}.${path}: matched "${m[0]}"`);
    }

    const story = BIG_HISTORY_LESSON_STORIES[lesson.id];
    if (story && lesson.id !== 'bh-c-1-1') {
      for (const { path, text } of collectStringsWithoutSources(story)) {
        const m = text.match(shorthandPattern);
        if (m) violations.push(`story:${lesson.id}.${path}: matched "${m[0]}"`);
      }
    }

    const practice = BIG_HISTORY_PRACTICE_BY_ID[lesson.id];
    if (practice) {
      for (const { path, text } of collectStringsWithoutSources(practice)) {
        const m = text.match(shorthandPattern);
        if (m) violations.push(`practice:${lesson.id}.${path}: matched "${m[0]}"`);
      }
    }

    for (const step of lesson.steps) {
      const goal = BIG_HISTORY_EXPLORE_GOALS[step.id];
      if (goal && shorthandPattern.test(goal)) {
        violations.push(`goal:${step.id}: matched "${goal.match(shorthandPattern)?.[0]}"`);
      }
    }
  }

  // Zoom timeline bands & events are displayed inside BH1.2 so they must stay plain English
  for (const { path, text } of collectStringsWithoutSources(TIMELINE_BANDS)) {
    const m = text.match(shorthandPattern);
    if (m) violations.push(`TIMELINE_BANDS.${path}: matched "${m[0]}"`);
  }
  for (const { path, text } of collectStringsWithoutSources(BIG_HISTORY_TIMELINE_EVENTS)) {
    const m = text.match(shorthandPattern);
    if (m) violations.push(`BIG_HISTORY_TIMELINE_EVENTS.${path}: matched "${m[0]}"`);
  }

  assert.deepEqual(
    violations,
    [],
    `Unexpected Gyr/Myr/kyr shorthand in beginner BH1–BH2 or Zoom Timeline:\n${violations.join('\n')}`
  );

  // Confirm BH1.2 explicitly teaches kyr/Myr/Gyr with the tappable deep-time-units glossary link
  const bh12 = BIGHISTORY_COURSE_BY_ID['bh-c-1-1'];
  const bh12Prof = bh12.steps.find((s) => Boolean(s.professorNote))?.professorNote?.body ?? '';
  assert.ok(
    bh12Prof.includes('deep-time-units') &&
      bh12Prof.includes('kyr') &&
      bh12Prof.includes('Myr') &&
      bh12Prof.includes('Gyr'),
    'BH1.2 professorNote should explicitly introduce kyr/Myr/Gyr linked to deep-time-units'
  );
  const bh12Story = BIG_HISTORY_LESSON_STORIES['bh-c-1-1']?.basicsPlainLanguage ?? '';
  assert.ok(
    bh12Story.includes('deep-time-units') &&
      bh12Story.includes('kyr') &&
      bh12Story.includes('Myr') &&
      bh12Story.includes('Gyr'),
    'BH1.2 story should explicitly introduce kyr/Myr/Gyr linked to deep-time-units'
  );
});
