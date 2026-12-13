import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS } from '../data/subjects';
import { ALL_LESSONS, getLessonById } from '../data/lessons';
import {
  findSubtopicForLesson,
  getSubjectAllLessons,
  getSubjectSubtopics,
  paginateItems,
} from '../data/subjectCatalog';
import { buildLessonBriefing } from './lessonBriefing';
import {
  buildLessonSlides,
  getInitialSlideIndex,
  getStepIndexForSlide,
} from './lessonSlides';
import { parseHashRoute, routeToHash } from '../hooks/useHashRoute';

test('All 8 subjects have 6–9 subtopics, Math, CS, CE, EE, Physics, Chemistry & Biology cap every subtopic at 5–9 lessons, and all 424 lessons are covered without duplicates', () => {
  assert.equal(SUBJECTS.length, 8);
  const seenLessonIds = new Set<string>();

  for (const subject of SUBJECTS) {
    const subtopics = getSubjectSubtopics(subject.id);
    assert.ok(
      subtopics.length >= 6 && subtopics.length <= 9,
      `Subject ${subject.id} must have 6–9 subtopics, got ${subtopics.length}`
    );

    for (const sub of subtopics) {
      assert.ok(sub.lessons.length >= 2, `Subtopic ${sub.id} should have at least 2 lessons`);
      if (
        subject.id === 'math' ||
        subject.id === 'cs' ||
        subject.id === 'ce' ||
        subject.id === 'ee' ||
        subject.id === 'physics' ||
        subject.id === 'chemistry' ||
        subject.id === 'biology'
      ) {
        assert.ok(
          sub.lessons.length >= 5 && sub.lessons.length <= 9,
          `${subject.id} subtopic ${sub.id} must have 5–9 lessons for 3D constellation rooms, got ${sub.lessons.length}`
        );
      }
      for (const lesson of sub.lessons) {
        assert.ok(!seenLessonIds.has(lesson.id), `Duplicate lesson ${lesson.id} in catalog`);
        seenLessonIds.add(lesson.id);
      }
    }
  }

  assert.equal(seenLessonIds.size, ALL_LESSONS.length);
  for (const lesson of ALL_LESSONS) {
    const loc = findSubtopicForLesson(lesson.id);
    assert.ok(loc, `Lesson ${lesson.id} must belong to a subtopic`);
    assert.equal(loc.subjectId, lesson.subjectId);
  }

  const mathAll = getSubjectAllLessons('math');
  assert.equal(mathAll.length, 66);
  assert.equal(mathAll[0].id, 'math-c-1-1');
  assert.equal(mathAll[mathAll.length - 1].id, 'math-m8-8');

  const csAll = getSubjectAllLessons('cs');
  assert.equal(csAll.length, 56);
  assert.equal(csAll[0].id, 'cs-c-1-1');
  assert.equal(csAll[csAll.length - 1].id, 'cs-c-5-9');

  const ceAll = getSubjectAllLessons('ce');
  assert.equal(ceAll.length, 56);
  assert.equal(ceAll[0].id, 'ce-c-1-1');
  assert.equal(ceAll[ceAll.length - 1].id, 'ce-c-6-7');

  const eeAll = getSubjectAllLessons('ee');
  assert.equal(eeAll.length, 48);
  assert.equal(eeAll[0].id, 'ee-c-1-1');
  assert.equal(eeAll[eeAll.length - 1].id, 'ee-c-6-8');

  const physAll = getSubjectAllLessons('physics');
  assert.equal(physAll.length, 56);
  assert.equal(physAll[0].id, 'phys-c-1-1');
  assert.equal(physAll[physAll.length - 1].id, 'phys-c-7-5');

  const chemAll = getSubjectAllLessons('chemistry');
  assert.equal(chemAll.length, 48);
  assert.equal(chemAll[0].id, 'chem-c-1-1');
  assert.equal(chemAll[chemAll.length - 1].id, 'chem-c-6-8');

  const bioAll = getSubjectAllLessons('biology');
  assert.equal(bioAll.length, 52);
  assert.equal(bioAll[0].id, 'bio-c-1-1');
  assert.equal(bioAll[bioAll.length - 1].id, 'bio-c-8-5');
});

test('paginateItems clamps page bounds and slices items cleanly', () => {
  const sample = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const p0 = paginateItems(sample, 0, 5);
  assert.deepEqual(p0.items, ['a', 'b', 'c', 'd', 'e']);
  assert.equal(p0.page, 0);
  assert.equal(p0.totalPages, 2);
  assert.equal(p0.hasPrev, false);
  assert.equal(p0.hasNext, true);

  const p1 = paginateItems(sample, 1, 5);
  assert.deepEqual(p1.items, ['f', 'g', 'h']);
  assert.equal(p1.page, 1);
  assert.equal(p1.hasPrev, true);
  assert.equal(p1.hasNext, false);

  const clampedHigh = paginateItems(sample, 99, 5);
  assert.equal(clampedHigh.page, 1);

  const clampedLow = paginateItems(sample, -5, 5);
  assert.equal(clampedLow.page, 0);
});

test('Hash routing round-trips home, subject, subtopic, and lesson routes cleanly', () => {
  assert.deepEqual(parseHashRoute(''), { view: 'home' });
  assert.deepEqual(parseHashRoute('#/subject/ee'), { view: 'subject', subjectId: 'ee' });
  assert.deepEqual(parseHashRoute('#/subject/ee/ee-m2'), {
    view: 'subtopic',
    subjectId: 'ee',
    subtopicId: 'ee-m2',
  });
  assert.deepEqual(parseHashRoute('#/lesson/ee-c-2-6'), {
    view: 'lesson',
    lessonId: 'ee-c-2-6',
  });

  assert.equal(
    routeToHash({ view: 'subtopic', subjectId: 'biology', subtopicId: 'bio-u2' }),
    '#/subject/biology/bio-u2'
  );
});

test('buildLessonSlides produces 1 storytelling+plain-words opener, interactive step slides, and 1 crisp Takeaway slide for all 406 lessons', () => {
  for (const lesson of ALL_LESSONS) {
    const subject = SUBJECTS.find((s) => s.id === lesson.subjectId)!;
    const briefing = buildLessonBriefing(lesson, subject);
    const slides = buildLessonSlides(lesson, briefing);

    const introSlides = slides.filter((s) => s.phase === 'intro');
    const stepSlides = slides.filter((s) => s.phase === 'step');
    const summarySlides = slides.filter((s) => s.phase === 'summary');

    assert.equal(introSlides.length, 1, `${lesson.id}: expected exactly 1 opening intro slide`);
    assert.ok(stepSlides.length >= 1, `${lesson.id}: expected >= 1 step slide`);
    assert.equal(summarySlides.length, 1, `${lesson.id}: expected exactly 1 crisp Takeaway summary slide`);

    for (const s of slides) {
      if (s.kind === 'step-worked') {
        assert.ok(s.workedSteps.length <= 2, `${lesson.id}: step-worked slide has >2 steps`);
      }
    }
  }

  // Verify resume slide mapping on a real lesson
  const eeDivider = getLessonById('ee-c-2-6')!;
  const eeSubject = SUBJECTS.find((s) => s.id === 'ee')!;
  const slides = buildLessonSlides(eeDivider, buildLessonBriefing(eeDivider, eeSubject));
  const resumed = getInitialSlideIndex(slides, {
    completed: false,
    highestStepIndex: 2,
    currentStepIndex: 2,
    firstTryCorrect: 0,
    totalQuestions: 1,
  });
  assert.equal(slides[resumed].phase, 'step');
  assert.equal(getStepIndexForSlide(slides[resumed], eeDivider.steps.length), 2);

  assert.equal(getSubjectAllLessons('ee').length, 48);
});

test('every numeric keypad and standalone quiz check slide across all lessons keeps its full problem setup visible', () => {
  for (const lesson of ALL_LESSONS) {
    const subject = SUBJECTS.find((s) => s.id === lesson.subjectId)!;
    const briefing = buildLessonBriefing(lesson, subject);
    const slides = buildLessonSlides(lesson, briefing);

    for (const s of slides) {
      assert.notEqual(
        s.kind,
        'step-context',
        `${lesson.id}: step-context slide should not split problem data away from a check slide`
      );
      if (s.kind === 'step-check') {
        const step = lesson.steps[s.stepIndex];
        const standalone =
          !step.widget &&
          !step.workedExample &&
          !step.formulaReveal &&
          !step.insightCallout &&
          !step.bigHistoryBadge;
        if (step.mathInput || standalone) {
          assert.equal(
            s.showStepPrompt,
            true,
            `${lesson.id}/${step.id}: check slide must keep step.prompt visible so given values never vanish`
          );
        }
      }
    }
  }
});

test('Great Hall routes serialize cleanly and legacy #/connections bookmarks redirect into Great Hall rooms', () => {
  assert.deepEqual(parseHashRoute('#/'), { view: 'home' });
  assert.equal(routeToHash({ view: 'home' }), '#/');

  assert.deepEqual(parseHashRoute('#/connections'), { view: 'home' });

  assert.deepEqual(parseHashRoute('#/connections/physics'), {
    view: 'subject',
    subjectId: 'physics',
  });
  assert.equal(
    routeToHash({ view: 'subject', subjectId: 'physics' }),
    '#/subject/physics'
  );

  assert.deepEqual(parseHashRoute('#/connections/physics/phys-m7'), {
    view: 'subtopic',
    subjectId: 'physics',
    subtopicId: 'phys-m7',
  });
  assert.equal(
    routeToHash({
      view: 'subtopic',
      subjectId: 'physics',
      subtopicId: 'phys-m7',
    }),
    '#/subject/physics/phys-m7'
  );
});


