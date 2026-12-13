import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import type { SubtopicMeta } from '../data/subjectCatalog';
import type { RectBox } from '../engine/birdFlightMath';
import { resolveLessonCardBackSummary } from '../engine/cardBackCopy';
import { resolveLessonPhenomenonPreview } from '../engine/phenomenonPreviews';
import { SpatialRoomStage, type SpatialRoomItem } from './SpatialRoomStage';

interface SubtopicLessonsViewProps {
  subject: SubjectMeta;
  subtopic: SubtopicMeta;
  progress: UserProgress;
  onBackToSubject: () => void;
  onGoHome: () => void;
  onOpenLesson: (lessonId: string, cardRect?: RectBox) => void;
  perchEmpty?: boolean;
  launchingLessonId?: string | null;
  soundMuted: boolean;
  onToggleSound: () => void;
}

/**
 * Level 3 Immersive Mobile 3D VR Lessons Room:
 * Displays ALL lessons of the chosen subtopic together inside one continuous
 * 3D spatial room (zero pagination) woven sequentially along the glowing golden
 * 3D journey ribbon. Tapping any floating Lesson window triggers a smooth 650ms
 * 3D Camera Portal Dive straight through the card into the standard 2D parchment lesson.
 */
export const SubtopicLessonsView: React.FC<SubtopicLessonsViewProps> = ({
  subject,
  subtopic,
  progress,
  onBackToSubject,
  onGoHome,
  onOpenLesson,
  perchEmpty = false,
  launchingLessonId = null,
  soundMuted,
  onToggleSound,
}) => {
  // Arrive facing the learner's next incomplete lesson in this subtopic
  const nextLessonIdx = useMemo(() => {
    if (progress.lastLessonId) {
      const lastIdx = subtopic.lessons.findIndex(
        (l) =>
          l.id === progress.lastLessonId && !progress.lessons[l.id]?.completed
      );
      if (lastIdx !== -1) return lastIdx;
    }
    const firstIncomplete = subtopic.lessons.findIndex(
      (l) => !progress.lessons[l.id]?.completed
    );
    return firstIncomplete !== -1 ? firstIncomplete : 0;
  }, [progress.lastLessonId, progress.lessons, subtopic.lessons]);

  const completedCount = useMemo(
    () =>
      subtopic.lessons.filter((l) => Boolean(progress.lessons[l.id]?.completed))
        .length,
    [subtopic.lessons, progress.lessons]
  );

  const nextLesson = subtopic.lessons[nextLessonIdx] ?? subtopic.lessons[0];

  const spatialItems: SpatialRoomItem[] = useMemo(
    () =>
      subtopic.lessons.map((lesson, idx) => {
        const rec = progress.lessons[lesson.id];
        const isDone = Boolean(rec?.completed);
        const totalSteps = Math.max(1, lesson.steps.length);
        const highestStep = rec?.highestStepIndex ?? 0;
        const inProgress = !isDone && highestStep > 0;
        const isNext = lesson.id === nextLesson?.id && !isDone;
        const pct = isDone
          ? 100
          : inProgress
            ? Math.min(95, Math.round(((highestStep + 1) / totalSteps) * 100))
            : 0;

        return {
          id: lesson.id,
          testId: `lesson-row-${lesson.id}`,
          indexLabel: lesson.courseCode
            ? `${lesson.courseCode} · ${String(idx + 1).padStart(2, '0')}`
            : `${String(idx + 1).padStart(2, '0')}`,
          title: lesson.title,
          summary: resolveLessonCardBackSummary(lesson),
          metaLeft: `${lesson.durationMinutes} min · ${totalSteps} steps`,
          metaRight: isDone
            ? '100%'
            : inProgress
              ? `${highestStep + 1}/${totalSteps}`
              : undefined,
          progressPct: pct,
          isCompleted: isDone,
          isUpNext: isNext,
          isInProgress: inProgress,
          preview: resolveLessonPhenomenonPreview(lesson),
        };
      }),
    [subtopic.lessons, progress.lessons, nextLesson?.id]
  );

  const cleanSubtopicLabel = subtopic.shortLabel.replace(/^[MU]\d+\s+/i, '');

  return (
    <SpatialRoomStage
      subjectId={subject.id}
      variant="lessons"
      roomTitle={cleanSubtopicLabel}
      roomSubtitle={`${subject.shortName} · ${subtopic.lessons.length} lessons`}
      backLabel={subject.shortName}
      onBack={onBackToSubject}
      onGoHome={onGoHome}
      items={spatialItems}
      initialFocusIndex={nextLessonIdx}
      completedCount={completedCount}
      totalCount={subtopic.lessons.length}
      onSelectItem={(item, cardRect) => onOpenLesson(item.id, cardRect)}
      perchEmpty={perchEmpty}
      launchingItemId={launchingLessonId}
      soundMuted={soundMuted}
      onToggleSound={onToggleSound}
      useCardDiveOnSelect={false}
      testId={`subtopic-lessons-${subtopic.id}`}
      perchTestId="lessons-odie-perch"
    />
  );
};
