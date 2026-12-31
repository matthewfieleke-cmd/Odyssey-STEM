import type { Lesson, LessonProgressRecord, SubjectId, UserProgress } from '../types/curriculum';

export const PROGRESS_STORAGE_KEY = 'odyssey_user_progress_v1';
const LEGACY_PROGRESS_STORAGE_KEY = 'axiom_user_progress_v1';

export function createInitialProgress(): UserProgress {
  return {
    version: 1,
    streakDays: 0,
    lastActiveDate: null,
    lastLessonId: null,
    lessons: {},
    xp: 0,
    keyEarned: false,
    keyPresentationPending: false,
    southGateOpen: false,
  };
}

export function getLocalDateStamp(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(`${dateA}T00:00:00Z`).getTime();
  const b = new Date(`${dateB}T00:00:00Z`).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function updateStreakForDate(
  progress: UserProgress,
  todayStamp: string
): { streakDays: number; lastActiveDate: string } {
  if (!progress.lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayStamp };
  }
  const diff = daysBetween(progress.lastActiveDate, todayStamp);
  if (diff <= 0) {
    return {
      streakDays: Math.max(1, progress.streakDays),
      lastActiveDate: progress.lastActiveDate,
    };
  }
  if (diff === 1) {
    return {
      streakDays: progress.streakDays + 1,
      lastActiveDate: todayStamp,
    };
  }
  return { streakDays: 1, lastActiveDate: todayStamp };
}

export function recordLessonStepProgress(
  progress: UserProgress,
  lessonId: string,
  stepIndex: number,
  todayStamp = getLocalDateStamp(),
  visitedAt = new Date().toISOString()
): UserProgress {
  const existing = progress.lessons[lessonId] ?? {
    completed: false,
    highestStepIndex: 0,
    firstTryCorrect: 0,
    totalQuestions: 0,
  };
  const streak = updateStreakForDate(progress, todayStamp);

  return {
    ...progress,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
    lastLessonId: lessonId,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        ...existing,
        highestStepIndex: Math.max(existing.highestStepIndex, stepIndex),
        currentStepIndex: Math.max(0, stepIndex),
        lastVisitedAt: visitedAt,
      },
    },
  };
}

export function completeLessonProgress(
  progress: UserProgress,
  lessonId: string,
  firstTryCorrect: number,
  totalQuestions: number,
  totalSteps: number,
  todayStamp = getLocalDateStamp(),
  completedAt = new Date().toISOString()
): UserProgress {
  const existing = progress.lessons[lessonId];
  const wasAlreadyCompleted = existing?.completed === true;
  const streak = updateStreakForDate(progress, todayStamp);
  const xpGain = wasAlreadyCompleted ? 25 : 100 + firstTryCorrect * 15;
  const finalStepIndex = Math.max(0, totalSteps - 1);

  return {
    ...progress,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
    lastLessonId: lessonId,
    xp: progress.xp + xpGain,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        completed: true,
        completedAt,
        highestStepIndex: Math.max(existing?.highestStepIndex ?? 0, finalStepIndex),
        currentStepIndex: finalStepIndex,
        lastVisitedAt: completedAt,
        firstTryCorrect: Math.max(existing?.firstTryCorrect ?? 0, firstTryCorrect),
        totalQuestions,
      },
    },
  };
}

export function getNextLessonInSequence(
  currentLesson: Lesson,
  allLessons: Lesson[]
): Lesson | null {
  const sameSubject = allLessons.filter((l) => l.subjectId === currentLesson.subjectId);
  const sameTrack = sameSubject.filter(
    (l) => (l.track ?? 'course') === (currentLesson.track ?? 'course')
  );
  const idxInTrack = sameTrack.findIndex((l) => l.id === currentLesson.id);
  if (idxInTrack >= 0 && idxInTrack + 1 < sameTrack.length) {
    return sameTrack[idxInTrack + 1];
  }
  const idxInSubject = sameSubject.findIndex((l) => l.id === currentLesson.id);
  if (idxInSubject >= 0 && idxInSubject + 1 < sameSubject.length) {
    return sameSubject[idxInSubject + 1];
  }
  return null;
}

export type ResumeKind = 'resume' | 'next-after-complete' | 'new';

export interface ResumeLessonState {
  kind: ResumeKind;
  lesson: Lesson;
  completedLesson?: Lesson;
  stepIndex: number;
  totalSteps: number;
  percentComplete: number;
}

export function getResumeLessonState(
  progress: UserProgress,
  allLessons: Lesson[]
): ResumeLessonState {
  const fallbackLesson = allLessons[0];
  const byId = new Map(allLessons.map((l) => [l.id, l]));

  // 1. Check explicitly tracked lastLessonId
  if (progress.lastLessonId && byId.has(progress.lastLessonId)) {
    const lastLesson = byId.get(progress.lastLessonId)!;
    const rec = progress.lessons[lastLesson.id];
    const totalSteps = Math.max(1, lastLesson.steps.length);
    if (rec && !rec.completed) {
      const savedStep = Math.min(
        totalSteps - 1,
        Math.max(0, rec.currentStepIndex ?? rec.highestStepIndex ?? 0)
      );
      return {
        kind: 'resume',
        lesson: lastLesson,
        stepIndex: savedStep,
        totalSteps,
        percentComplete: Math.min(95, Math.round(((savedStep + 1) / totalSteps) * 100)),
      };
    }
    if (rec && rec.completed) {
      const nextInSeq =
        getNextLessonInSequence(lastLesson, allLessons) ??
        allLessons.find((l) => !progress.lessons[l.id]?.completed) ??
        lastLesson;
      return {
        kind: 'next-after-complete',
        lesson: nextInSeq,
        completedLesson: lastLesson,
        stepIndex: 0,
        totalSteps: Math.max(1, nextInSeq.steps.length),
        percentComplete: 0,
      };
    }
  }

  // 2. Fallback: find most recently visited incomplete lesson (handles legacy Axiom progress records)
  const incompleteEntries = Object.entries(progress.lessons)
    .filter(([id, rec]) => !rec.completed && byId.has(id))
    .sort((a, b) => {
      const timeA = a[1].lastVisitedAt ? Date.parse(a[1].lastVisitedAt) : 0;
      const timeB = b[1].lastVisitedAt ? Date.parse(b[1].lastVisitedAt) : 0;
      if (timeB !== timeA) return timeB - timeA;
      return b[1].highestStepIndex - a[1].highestStepIndex;
    });

  if (incompleteEntries.length > 0) {
    const [lessonId, rec] = incompleteEntries[0];
    const lesson = byId.get(lessonId)!;
    const totalSteps = Math.max(1, lesson.steps.length);
    const savedStep = Math.min(
      totalSteps - 1,
      Math.max(0, rec.currentStepIndex ?? rec.highestStepIndex ?? 0)
    );
    return {
      kind: 'resume',
      lesson,
      stepIndex: savedStep,
      totalSteps,
      percentComplete: Math.min(95, Math.round(((savedStep + 1) / totalSteps) * 100)),
    };
  }

  // 3. Fallback: most recently completed lesson -> suggest next lesson in sequence
  const completedEntries = Object.entries(progress.lessons)
    .filter(([id, rec]) => rec.completed && byId.has(id))
    .sort((a, b) => {
      const timeA = a[1].completedAt ? Date.parse(a[1].completedAt) : 0;
      const timeB = b[1].completedAt ? Date.parse(b[1].completedAt) : 0;
      return timeB - timeA;
    });

  if (completedEntries.length > 0) {
    const [completedId] = completedEntries[0];
    const completedLesson = byId.get(completedId)!;
    const nextInSeq =
      getNextLessonInSequence(completedLesson, allLessons) ??
      allLessons.find((l) => !progress.lessons[l.id]?.completed) ??
      completedLesson;
    return {
      kind: 'next-after-complete',
      lesson: nextInSeq,
      completedLesson,
      stepIndex: 0,
      totalSteps: Math.max(1, nextInSeq.steps.length),
      percentComplete: 0,
    };
  }

  // 4. First-time learner
  return {
    kind: 'new',
    lesson: fallbackLesson,
    stepIndex: 0,
    totalSteps: Math.max(1, fallbackLesson.steps.length),
    percentComplete: 0,
  };
}

export function computeSubjectMastery(
  progress: UserProgress,
  flagshipLessonId: string,
  totalSteps: number
): number {
  const rec = progress.lessons[flagshipLessonId];
  if (!rec) return 0;
  if (rec.completed) return 100;
  if (totalSteps <= 1) return 0;
  return Math.min(90, Math.round((rec.highestStepIndex / (totalSteps - 1)) * 85));
}

export function countCompletedFlagships(
  progress: UserProgress,
  lessonIds: string[]
): number {
  return lessonIds.filter((id) => progress.lessons[id]?.completed).length;
}

export function serializeProgress(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function parseImportedProgress(
  rawJson: string
): { ok: true; data: UserProgress } | { ok: false; error: string } {
  if (!rawJson.trim()) {
    return { ok: false, error: 'Please paste or select a JSON backup file before importing.' };
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<UserProgress>;
    if (typeof parsed !== 'object' || parsed === null) {
      return { ok: false, error: 'Invalid backup format: expected a JSON object.' };
    }
    if (typeof parsed.lessons !== 'object' || parsed.lessons === null || Array.isArray(parsed.lessons)) {
      return { ok: false, error: 'Invalid backup format: missing lessons progress map.' };
    }

    const sanitizedLessons: Record<string, LessonProgressRecord> = {};
    for (const [id, rec] of Object.entries(parsed.lessons)) {
      if (typeof rec === 'object' && rec !== null) {
        sanitizedLessons[id] = {
          completed: rec.completed === true,
          completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : undefined,
          highestStepIndex:
            typeof rec.highestStepIndex === 'number' && rec.highestStepIndex >= 0
              ? rec.highestStepIndex
              : 0,
          currentStepIndex:
            typeof rec.currentStepIndex === 'number' && rec.currentStepIndex >= 0
              ? rec.currentStepIndex
              : undefined,
          lastVisitedAt: typeof rec.lastVisitedAt === 'string' ? rec.lastVisitedAt : undefined,
          firstTryCorrect:
            typeof rec.firstTryCorrect === 'number' && rec.firstTryCorrect >= 0
              ? rec.firstTryCorrect
              : 0,
          totalQuestions:
            typeof rec.totalQuestions === 'number' && rec.totalQuestions >= 0
              ? rec.totalQuestions
              : 0,
        };
      }
    }

    // A saved open gate implies ownership. The presentation only applies to closed gates.
    const southGateOpen = parsed.southGateOpen === true;
    const keyEarned = southGateOpen || parsed.keyEarned === true;
    const data: UserProgress = {
      keyEarned,
      keyPresentationPending: keyEarned && !southGateOpen && parsed.keyPresentationPending === true,
      southGateOpen,
      version: 1,
      streakDays:
        typeof parsed.streakDays === 'number' && parsed.streakDays >= 0
          ? Math.floor(parsed.streakDays)
          : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      lastLessonId: typeof parsed.lastLessonId === 'string' ? parsed.lastLessonId : null,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? Math.floor(parsed.xp) : 0,
      lessons: sanitizedLessons,
    };

    return { ok: true, data };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON. Ensure the file is a valid Odyssey progress export.',
    };
  }
}

export function loadProgressFromStorage(): UserProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw =
      window.localStorage.getItem(PROGRESS_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const res = parseImportedProgress(raw);
    return res.ok ? res.data : createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveProgressToStorage(progress: UserProgress): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    // Ignore quota/private-mode errors cleanly while signaling caller
    return false;
  }
}

export function isValidSubjectId(value: string): value is SubjectId {
  return ['math', 'cs', 'ce', 'ee', 'physics', 'chemistry', 'biology', 'bighistory'].includes(value);
}
