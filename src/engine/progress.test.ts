import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  completeLessonProgress,
  createInitialProgress,
  getNextLessonInSequence,
  getResumeLessonState,
  parseImportedProgress,
  recordLessonStepProgress,
} from './progress';
import type { Lesson } from '../types/curriculum';

function makeStubLesson(id: string, subjectId: Lesson['subjectId'], stepCount = 5): Lesson {
  return {
    id,
    subjectId,
    unitId: `${subjectId}-u1`,
    track: 'course',
    title: `Lesson ${id}`,
    subtitle: 'Stub subtitle',
    durationMinutes: 6,
    difficulty: 'Foundational',
    learningObjectives: ['Understand concept'],
    prerequisites: [],
    standardsTag: 'TEST',
    connections: [],
    steps: Array.from({ length: stepCount }, (_, i) => ({
      id: `${id}-s${i}`,
      phase: 'Interactive Exploration',
      title: `Step ${i + 1}`,
      prompt: 'Prompt',
    })),
  };
}

describe('Odyssey progress & resume engine', () => {
  const lessons: Lesson[] = [
    makeStubLesson('phys-c-2-3', 'physics', 4),
    makeStubLesson('phys-c-2-4', 'physics', 5),
    makeStubLesson('phys-c-2-5', 'physics', 4),
    makeStubLesson('ee-c-2-6', 'ee', 5),
    makeStubLesson('ee-c-2-7', 'ee', 5),
  ];

  it('returns new-learner state when no progress has been recorded', () => {
    const progress = createInitialProgress();
    const state = getResumeLessonState(progress, lessons);
    assert.equal(state.kind, 'new');
    assert.equal(state.lesson.id, 'phys-c-2-3');
    assert.equal(state.stepIndex, 0);
  });

  it('resumes an in-progress lesson at the exact saved step', () => {
    let progress = createInitialProgress();
    progress = recordLessonStepProgress(progress, 'phys-c-2-4', 2, '2026-12-01', '2026-12-01T10:00:00Z');
    assert.equal(progress.lastLessonId, 'phys-c-2-4');
    assert.equal(progress.lessons['phys-c-2-4'].currentStepIndex, 2);

    const state = getResumeLessonState(progress, lessons);
    assert.equal(state.kind, 'resume');
    assert.equal(state.lesson.id, 'phys-c-2-4');
    assert.equal(state.stepIndex, 2);
    assert.equal(state.totalSteps, 5);
    assert.equal(state.percentComplete, 60);
  });

  it('suggests the next sequential lesson in the same subject after completion', () => {
    let progress = createInitialProgress();
    progress = completeLessonProgress(progress, 'ee-c-2-6', 2, 2, 5, '2026-12-01', '2026-12-01T11:00:00Z');

    const state = getResumeLessonState(progress, lessons);
    assert.equal(state.kind, 'next-after-complete');
    assert.equal(state.completedLesson?.id, 'ee-c-2-6');
    assert.equal(state.lesson.id, 'ee-c-2-7');
    assert.equal(state.stepIndex, 0);
  });

  it('finds next lesson in sequence within the same subject', () => {
    const next = getNextLessonInSequence(lessons[1], lessons);
    assert.equal(next?.id, 'phys-c-2-5');
    const none = getNextLessonInSequence(lessons[2], lessons);
    assert.equal(none, null);
  });

  it('parses legacy Axiom progress backups cleanly and restores in-progress state', () => {
    const legacyBackup = JSON.stringify({
      version: 1,
      streakDays: 4,
      lastActiveDate: '2026-11-30',
      xp: 350,
      lessons: {
        'phys-c-2-4': {
          completed: false,
          highestStepIndex: 3,
          firstTryCorrect: 1,
          totalQuestions: 2,
        },
      },
    });
    const parsed = parseImportedProgress(legacyBackup);
    assert.equal(parsed.ok, true);
    if (parsed.ok) {
      assert.equal(parsed.data.streakDays, 4);
      const state = getResumeLessonState(parsed.data, lessons);
      assert.equal(state.kind, 'resume');
      assert.equal(state.lesson.id, 'phys-c-2-4');
      assert.equal(state.stepIndex, 3);
    }
  });
});
