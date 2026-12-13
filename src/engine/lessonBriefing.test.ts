import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LESSONS, getLessonById } from '../data/lessons';
import { getSubjectById } from '../data/subjects';
import { ALL_LESSON_STORIES, hasLessonStoryEntry } from '../data/lessonStorytelling';
import { buildLessonBriefing, extractLessonKeyTerms } from './lessonBriefing';
import { buildLessonSlides } from './lessonSlides';
import {
  buildLessonStages,
  computeStageProgressPercent,
  getInitialStageIndex,
  getStepIndexForStage,
  isStageReachable,
} from './lessonFlow';
import { GLOSSARY } from './glossaryParser';

test('Merged scientific glossary contains >= 185 accurate definitions with zero short or empty entries', () => {
  const entries = Object.values(GLOSSARY);
  assert.ok(entries.length >= 185, `Expected >= 185 glossary entries, got ${entries.length}`);

  for (const entry of entries) {
    assert.ok(entry.term.trim().length >= 2, `Empty term for ${entry.id}`);
    assert.ok(
      entry.definition.trim().length >= 40,
      `Terse definition (<40 chars) for ${entry.id}: "${entry.definition}"`
    );
  }
  assert.ok(
    GLOSSARY['homo-sapiens'].definition.includes('11.4 minutes'),
    'homo-sapiens glossary definition must reflect accurate 11.4 minutes before midnight'
  );
});

test('Every single one of the 424 individual lessons has bespoke storytelling, clear plain-language basics, 1-slide opener, and 1-slide Takeaway', () => {
  assert.equal(ALL_LESSONS.length, 424);
  const allLessonIds = new Set(ALL_LESSONS.map((l) => l.id));
  const failures: string[] = [];

  for (const storyKey of Object.keys(ALL_LESSON_STORIES)) {
    if (!allLessonIds.has(storyKey)) {
      failures.push(`Orphaned story key not in ALL_LESSONS: "${storyKey}"`);
    }
  }

  for (const lesson of ALL_LESSONS) {
    if (!hasLessonStoryEntry(lesson.id)) {
      failures.push(`${lesson.id}: missing bespoke lessonStorytelling entry`);
      continue;
    }

    const subject = getSubjectById(lesson.subjectId);
    const briefing = buildLessonBriefing(lesson, subject);
    const { introduction, summary } = briefing;
    const slides = buildLessonSlides(lesson, briefing);

    if (introduction.storyTitle.trim().length < 8) {
      failures.push(`${lesson.id}: storyTitle too short "${introduction.storyTitle}"`);
    }
    if (introduction.storyHook.trim().length < 85) {
      failures.push(`${lesson.id}: storyHook too short (${introduction.storyHook.length})`);
    }
    if (introduction.basicsPlainLanguage.trim().length < 85) {
      failures.push(`${lesson.id}: basicsPlainLanguage too short (${introduction.basicsPlainLanguage.length})`);
    }
    if (introduction.contextWhyItMatters.trim().length < 55) {
      failures.push(`${lesson.id}: contextWhyItMatters too short (${introduction.contextWhyItMatters.length})`);
    }
    if (introduction.howWeExploreBridge.trim().length < 50) {
      failures.push(`${lesson.id}: howWeExploreBridge too short (${introduction.howWeExploreBridge.length})`);
    }
    if (summary.storyResolution.trim().length < 45) {
      failures.push(`${lesson.id}: storyResolution too short (${summary.storyResolution.length})`);
    }
    if (/\b(?:commutative monoid|semiring|banach|hilbert space|homeomorphism)\b/i.test(`${introduction.storyHook} ${introduction.basicsPlainLanguage}`)) {
      failures.push(`${lesson.id}: graduate-level jargon leaked into storyHook or basicsPlainLanguage`);
    }
    if (introduction.importantConcepts.length !== 3) {
      failures.push(`${lesson.id}: expected 3 foundationalPrinciples, got ${introduction.importantConcepts.length}`);
    }
    for (const fp of introduction.importantConcepts) {
      if (!fp.heading || fp.heading.trim().length < 4) {
        failures.push(`${lesson.id}: foundational principle missing heading`);
      }
      if (fp.description.trim().length < 35) {
        failures.push(`${lesson.id}: foundational principle description too short (${fp.description.length})`);
      }
      if (/^(?:Compute|Calculate|Write|Answer:|Encode and decode)\b/i.test(fp.description)) {
        failures.push(`${lesson.id}: foundational principle uses syllabus imperative "${fp.description.slice(0, 45)}"`);
      }
    }
    if (introduction.stepGuides.length !== lesson.steps.length) {
      failures.push(`${lesson.id}: stepGuides length (${introduction.stepGuides.length}) !== steps length (${lesson.steps.length})`);
    }
    for (const sg of introduction.stepGuides) {
      if (!sg.eyebrow || !sg.coachBridge || !sg.principleAnchorTitle || !sg.principleAnchorBody) {
        failures.push(`${lesson.id}: incomplete stepGuide on step "${sg.stepId}"`);
      }
    }

    const kinds = slides.map((s) => s.kind);
    if (kinds[0] !== 'intro-overview') {
      failures.push(`${lesson.id}: first slide must be intro-overview, got ${kinds[0]}`);
    }
    if (slides[1]?.phase !== 'step') {
      failures.push(`${lesson.id}: Slide 2 must launch straight into interactive step, got ${slides[1]?.kind}`);
    }
    if (
      kinds.includes('intro-foundations') ||
      kinds.includes('intro-concepts') ||
      kinds.includes('intro-terms') ||
      kinds.includes('summary-principles') ||
      kinds.includes('summary-curiosity')
    ) {
      failures.push(`${lesson.id}: legacy passive intro/summary slides should not be emitted: ${kinds.join(', ')}`);
    }
    if (kinds[kinds.length - 1] !== 'summary-big-idea') {
      failures.push(`${lesson.id}: final slide must be 1-slide Takeaway summary-big-idea, got ${kinds[kinds.length - 1]}`);
    }
  }

  assert.deepEqual(failures, [], `424-lesson storytelling & slide failures:\n${failures.slice(0, 20).join('\n')}`);
});

test('Every one of the 424 lessons builds complete Introduction data, domain-pure Key Terms, and Summary with zero broken links', () => {
  assert.equal(ALL_LESSONS.length, 424);
  const allLessonIds = new Set(ALL_LESSONS.map((l) => l.id));
  const failures: string[] = [];

  for (const lesson of ALL_LESSONS) {
    const subject = getSubjectById(lesson.subjectId);
    const briefing = buildLessonBriefing(lesson, subject);
    const { introduction, summary } = briefing;

    if (!lesson.centralQuestion || lesson.centralQuestion.trim().length < 20) {
      failures.push(`${lesson.id}: missing centralQuestion`);
    }
    for (const conn of lesson.connections) {
      if (conn.targetLessonId && !allLessonIds.has(conn.targetLessonId)) {
        failures.push(`${lesson.id}: broken connection targetLessonId "${conn.targetLessonId}"`);
      }
    }
    if (/\s->\s/.test(lesson.observableOutcome ?? '') || /\s->\s/.test(lesson.centralQuestion ?? '')) {
      failures.push(`${lesson.id}: unnormalized ASCII arrow in lesson metadata`);
    }
    for (const step of lesson.steps) {
      if (step.workedExample && /^Worked\s+Example\s*[:·—–-]/i.test(step.workedExample.title)) {
        failures.push(`${lesson.id}: double Worked Example prefix "${step.workedExample.title}"`);
      }
    }

    if (introduction.paragraphs.length !== 2) {
      failures.push(`${lesson.id}: expected 2 intro paragraphs, got ${introduction.paragraphs.length}`);
    }
    if (introduction.paragraphs[0].trim().length < 75) {
      failures.push(`${lesson.id}: intro paragraph 1 too short (${introduction.paragraphs[0].length})`);
    }
    if (introduction.paragraphs[1].trim().length < 75) {
      failures.push(`${lesson.id}: intro paragraph 2 too short (${introduction.paragraphs[1].length})`);
    }
    if (introduction.paragraphs[0].trim() === introduction.paragraphs[1].trim()) {
      failures.push(`${lesson.id}: intro paragraphs 1 and 2 are identical`);
    }
    if (introduction.importantConcepts.length < 2) {
      failures.push(`${lesson.id}: fewer than 2 important concepts`);
    }
    if (introduction.keyTerms.length < 1 || introduction.keyTerms.length > 6) {
      failures.push(`${lesson.id}: expected 1-6 domain key terms, got ${introduction.keyTerms.length}`);
    }

    // Verify auto-extracted terms never leak across subjects unless explicitly tagged via {{term:id}}
    const rawLessonJson = JSON.stringify(lesson);
    for (const kt of introduction.keyTerms) {
      if (kt.subjectId !== lesson.subjectId && !rawLessonJson.includes(`{{term:${kt.id}`)) {
        failures.push(`${lesson.id} (${lesson.subjectId}): cross-subject false-positive term "${kt.id}" (${kt.subjectId})`);
      }
    }

    if (summary.centralResolution.trim().length < 35) {
      failures.push(`${lesson.id}: summary centralResolution too short`);
    }
    if (summary.bigIdeaParagraphs.length !== 2) {
      failures.push(`${lesson.id}: summary must have 2 bigIdeaParagraphs`);
    }
    if (summary.bigIdeaParagraphs[0].trim().length < 60 || summary.bigIdeaParagraphs[1].trim().length < 55) {
      failures.push(`${lesson.id}: summary bigIdeaParagraphs too terse (${summary.bigIdeaParagraphs[0].length}, ${summary.bigIdeaParagraphs[1].length})`);
    }
    if (/^(?:Compute|Calculate|Write|Encode and decode|Explain using)\b/.test(summary.bigIdeaParagraphs[0])) {
      failures.push(`${lesson.id}: summary opens with dry rubric imperative "${summary.bigIdeaParagraphs[0].slice(0, 60)}"`);
    }
    if (!summary.coreFormulation?.equation || summary.coreFormulation.inPlainWords.length < 40) {
      failures.push(`${lesson.id}: summary missing coreFormulation or plain-words explanation`);
    }
    if (!summary.formalFormulation?.body || summary.formalFormulation.body.length < 150) {
      failures.push(`${lesson.id}: summary missing formalFormulation`);
    }
    if (
      summary.curiositySpark.question.trim().length < 25 ||
      summary.curiositySpark.explorationNote.trim().length < 45 ||
      summary.curiositySpark.realWorldLens.trim().length < 40
    ) {
      failures.push(`${lesson.id}: incomplete curiositySpark on summary`);
    }
    for (const c of introduction.importantConcepts) {
      if (c.heading) {
        if (/\b(?:a|an|the|to|of|in|on|for|with|by|from|into|through|and|or)$/i.test(c.heading)) {
          failures.push(`${lesson.id}: dangling concept heading "${c.heading}"`);
        }
        if (c.description.toLowerCase().startsWith(c.heading.toLowerCase())) {
          failures.push(`${lesson.id}: concept heading verbatim-duplicates description "${c.heading}"`);
        }
      }
    }
  }

  assert.deepEqual(failures, [], `Lesson briefing quality failures:\n${failures.slice(0, 15).join('\n')}`);
});

test('Key term extraction matches domain-specific concepts accurately across subjects without cross-subject pollution', () => {
  const bioSpoon = getLessonById('bio-c-2-2')!;
  const bioTerms = extractLessonKeyTerms(bioSpoon).map((t) => t.id);
  assert.ok(
    bioTerms.includes('photosynthesis-respiration') && bioTerms.includes('ecology-decomposers'),
    `Expected photosynthesis & decomposer terms for bio-c-2-2, got: ${bioTerms.join(', ')}`
  );

  const mathDeriv = getLessonById('math-derivative')!;
  const derivTerms = extractLessonKeyTerms(mathDeriv).map((t) => t.id);
  assert.ok(
    derivTerms.includes('derivative') && derivTerms.includes('tangent-line'),
    `Expected derivative & tangent-line for math-derivative, got: ${derivTerms.join(', ')}`
  );

  const mathFtc = getLessonById('math-m7-8')!;
  const ftcTerms = extractLessonKeyTerms(mathFtc).map((t) => t.id);
  assert.ok(
    ftcTerms.includes('fundamental-theorem-calculus') && ftcTerms.includes('riemann-integral'),
    `Expected FTC & Riemann integral terms for math-m7-8, got: ${ftcTerms.join(', ')}`
  );

  const eeOhm = getLessonById('ee-ohms-law')!;
  const eeTerms = extractLessonKeyTerms(eeOhm).map((t) => t.id);
  assert.ok(
    eeTerms.includes('ohms-law') && eeTerms.includes('voltage') && eeTerms.includes('current'),
    `Expected voltage/current/ohms-law for ee-ohms-law, got: ${eeTerms.join(', ')}`
  );
});

test('lessonFlow folds Ground Zero into Intro without duplication and appends Summary cleanly', () => {
  const bhStars = getLessonById('bighistory-stars')!;
  const bhStarsStages = buildLessonStages(bhStars);
  assert.equal(bhStarsStages[0].kind, 'intro');
  assert.equal(bhStarsStages[0].foldedGroundZeroStepIndex, 0);
  assert.equal(bhStarsStages[1].kind, 'step');
  if (bhStarsStages[1].kind === 'step') {
    assert.equal(bhStarsStages[1].stepIndex, 1);
  }
  assert.equal(bhStarsStages[bhStarsStages.length - 1].kind, 'summary');
  assert.equal(bhStarsStages.length, bhStars.steps.length + 1);

  const bioCode = getLessonById('bio-code-of-life')!;
  const bioCodeStages = buildLessonStages(bioCode);
  assert.equal(bioCodeStages[0].kind, 'intro');
  assert.equal(bioCodeStages[0].foldedGroundZeroStepIndex, undefined);
  assert.equal(bioCodeStages.length, bioCode.steps.length + 2);

  const chemBonding = getLessonById('chem-bonding')!;
  const chemStages = buildLessonStages(chemBonding);
  assert.equal(chemStages[0].kind, 'intro');
  assert.equal(chemStages[0].foldedGroundZeroStepIndex, undefined);
  assert.equal(chemStages.length, chemBonding.steps.length + 2);

  const physOrbit = getLessonById('physics-orbit')!;
  const orbitStages = buildLessonStages(physOrbit);
  assert.equal(orbitStages[0].kind, 'intro');
  assert.equal(orbitStages[0].foldedGroundZeroStepIndex, undefined);
  assert.equal(orbitStages.length, physOrbit.steps.length + 2);

  const bioSpoon = getLessonById('bio-c-2-2')!;
  const bioStages = buildLessonStages(bioSpoon);
  assert.equal(bioStages[0].kind, 'intro');
  assert.equal(bioStages[0].foldedGroundZeroStepIndex, undefined);
  assert.equal(bioStages[1].kind, 'step');
  if (bioStages[1].kind === 'step') {
    assert.equal(bioStages[1].stepIndex, 0);
  }
  assert.equal(bioStages[bioStages.length - 1].kind, 'summary');
  assert.equal(bioStages.length, bioSpoon.steps.length + 2);

  assert.equal(getInitialStageIndex(bioStages, undefined), 0);
  assert.equal(
    getInitialStageIndex(bioStages, {
      completed: false,
      highestStepIndex: 2,
      currentStepIndex: 2,
      firstTryCorrect: 0,
      totalQuestions: 1,
    }),
    3
  );
  assert.equal(getStepIndexForStage(bioStages[0], bioSpoon.steps.length), 0);
  assert.equal(getStepIndexForStage(bioStages[bioStages.length - 1], bioSpoon.steps.length), bioSpoon.steps.length - 1);
  assert.equal(
    isStageReachable({
      targetStageIndex: 4,
      activeStageIndex: 1,
      highestUnlockedStageIndex: 1,
      seminarMode: false,
      lessonCompleted: false,
    }),
    false
  );
  assert.equal(
    isStageReachable({
      targetStageIndex: 4,
      activeStageIndex: 1,
      highestUnlockedStageIndex: 1,
      seminarMode: true,
      lessonCompleted: false,
    }),
    true
  );
  assert.equal(computeStageProgressPercent(bioStages.length - 1, bioStages.length, true), 100);
});
