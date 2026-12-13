import type { Lesson, SubjectId } from '../types/curriculum';
import { getLessonById } from './lessons';
import { MATH_COURSE_MODULES } from './mathCourse';
import { CS_COURSE_MODULES } from './csCourse';
import { CE_COURSE_MODULES } from './ceCourse';
import { EE_COURSE_MODULES } from './eeCourse';
import { PHYSICS_COURSE_MODULES } from './physicsCourse';
import { CHEMISTRY_COURSE_MODULES } from './chemistryCourse';
import { BIOLOGY_COURSE_MODULES } from './biologyCourse';
import { BIGHISTORY_COURSE_MODULES } from './bigHistoryCourse';

export interface SubtopicMeta {
  id: string;
  subjectId: SubjectId;
  number: number;
  shortLabel: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  hasPrev: boolean;
  hasNext: boolean;
}

function hydrateLesson(lesson: Lesson): Lesson {
  return getLessonById(lesson.id) ?? lesson;
}

function hydrateById(lessonId: string): Lesson | null {
  return getLessonById(lessonId) ?? null;
}

interface RawModuleLike {
  id: string;
  number: number;
  shortLabel?: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

function mapModules(
  subjectId: SubjectId,
  rawModules: RawModuleLike[],
  insertions: Record<string, string[]> = {},
  extraSubtopic?: {
    id: string;
    shortLabel: string;
    title: string;
    summary: string;
    lessonIds: string[];
  }
): SubtopicMeta[] {
  const result: SubtopicMeta[] = rawModules.map((mod) => {
    const baseLessons = mod.lessons.map(hydrateLesson);
    const extraIds = insertions[mod.id] ?? [];
    const seen = new Set(baseLessons.map((l) => l.id));
    const extras: Lesson[] = [];
    for (const id of extraIds) {
      if (!seen.has(id)) {
        const found = hydrateById(id);
        if (found) {
          extras.push(found);
          seen.add(id);
        }
      }
    }
    return {
      id: mod.id,
      subjectId,
      number: mod.number,
      shortLabel: mod.shortLabel ?? mod.title,
      title: mod.title,
      summary: mod.summary,
      lessons: [...baseLessons, ...extras],
    };
  });

  if (extraSubtopic) {
    const extraLessons = extraSubtopic.lessonIds
      .map(hydrateById)
      .filter((l): l is Lesson => Boolean(l));
    if (extraLessons.length > 0) {
      result.push({
        id: extraSubtopic.id,
        subjectId,
        number: result.length + 1,
        shortLabel: extraSubtopic.shortLabel,
        title: extraSubtopic.title,
        summary: extraSubtopic.summary,
        lessons: extraLessons,
      });
    }
  }

  return result;
}

/**
 * Every subject is cleanly organized into an even 6, 7, or 8 subtopics
 * covering all 406 lessons with integrated Flagship and Explorer labs.
 */
export const SUBJECT_SUBTOPICS: Record<SubjectId, SubtopicMeta[]> = {
  math: mapModules('math', MATH_COURSE_MODULES),
  cs: mapModules('cs', CS_COURSE_MODULES),
  ce: mapModules('ce', CE_COURSE_MODULES),
  ee: mapModules('ee', EE_COURSE_MODULES),
  physics: mapModules('physics', PHYSICS_COURSE_MODULES),
  chemistry: mapModules('chemistry', CHEMISTRY_COURSE_MODULES),
  biology: mapModules('biology', BIOLOGY_COURSE_MODULES),
  bighistory: mapModules('bighistory', BIGHISTORY_COURSE_MODULES),
};

export function getSubjectSubtopics(subjectId: SubjectId): SubtopicMeta[] {
  return SUBJECT_SUBTOPICS[subjectId] ?? [];
}

export function getSubtopicById(
  subjectId: SubjectId,
  subtopicId: string
): SubtopicMeta | undefined {
  return getSubjectSubtopics(subjectId).find((s) => s.id === subtopicId);
}

export function getSubjectAllLessons(subjectId: SubjectId): Lesson[] {
  return getSubjectSubtopics(subjectId).flatMap((sub) => sub.lessons);
}

export function findSubtopicForLesson(
  lessonId: string
): { subjectId: SubjectId; subtopic: SubtopicMeta } | null {
  for (const subjectId of Object.keys(SUBJECT_SUBTOPICS) as SubjectId[]) {
    for (const subtopic of SUBJECT_SUBTOPICS[subjectId]) {
      if (subtopic.lessons.some((l) => l.id === lessonId)) {
        return { subjectId, subtopic };
      }
    }
  }
  return null;
}

export function paginateItems<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number
): PaginationResult<T> {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const page = Math.max(0, Math.min(totalPages - 1, Math.floor(requestedPage)));
  const startIndex = page * safeSize;
  const endIndex = Math.min(totalItems, startIndex + safeSize);

  return {
    items: items.slice(startIndex, endIndex),
    page,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    hasPrev: page > 0,
    hasNext: page < totalPages - 1,
  };
}
