import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  getSubjectAllLessons,
  getSubjectSubtopics,
} from '../data/subjectCatalog';
import type { RectBox } from '../engine/birdFlightMath';
import { resolveSubtopicCardBackSummary } from '../engine/cardBackCopy';
import { resolveSubtopicPhenomenonPreview } from '../engine/phenomenonPreviews';
import { SUBJECT_ROOM_THEMES } from '../engine/subjectRoomThemes';
import type { SpatialRoomItem } from './SpatialRoomStage';
import { SubjectChamber3DView } from './SubjectChamber3DView';

interface SubtopicGridViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  onBack: () => void;
  onGoHome: () => void;
  onOpenSubtopic: (subtopicId: string, cardRect?: RectBox) => void;
  returningFromSubtopicId?: string | null;
  onReturnTransfigurationComplete?: () => void;
  perchEmpty?: boolean;
  wizardPresenceVisible?: boolean;
  launchingSubtopicId?: string | null;
  soundMuted: boolean;
  onToggleSound: () => void;
}

/**
 * Level 2 Immersive 360° Walkable 3D Subject Chamber:
 * Spawns 3D Odysseus inside a vast navigable 3D biome world matched to the portal's `0:55` vista,
 * where the distant Subtopic glimmer sits ahead, walking onto the Central Floor Sigil conjures
 * a wide curved 3D arc of spinnable 7-slice monolith cards, and diving into a card performs a
 * single continuous in-world 3D volumetric `Odysseus <-> Golden-Teal Vortex <-> 3D Odie` flight.
 */
export const SubtopicGridView: React.FC<SubtopicGridViewProps> = ({
  subject,
  progress,
  onBack,
  onOpenSubtopic,
  returningFromSubtopicId = null,
  onReturnTransfigurationComplete,
  wizardPresenceVisible = true,
  launchingSubtopicId = null,
  soundMuted,
  onToggleSound,
}) => {
  const subtopics = useMemo(
    () => getSubjectSubtopics(subject.id),
    [subject.id]
  );
  const allLessons = useMemo(
    () => getSubjectAllLessons(subject.id),
    [subject.id]
  );

  const completedTotal = useMemo(
    () =>
      allLessons.filter((l) => Boolean(progress.lessons[l.id]?.completed))
        .length,
    [allLessons, progress.lessons]
  );

  // Focus the subtopic containing the learner's last or next incomplete lesson
  const activeSubtopicIndex = useMemo(() => {
    if (progress.lastLessonId) {
      const fromLast = subtopics.findIndex((sub) =>
        sub.lessons.some(
          (l) =>
            l.id === progress.lastLessonId && !progress.lessons[l.id]?.completed
        )
      );
      if (fromLast !== -1) return fromLast;
    }
    const firstIncomplete = subtopics.findIndex((sub) =>
      sub.lessons.some((l) => !progress.lessons[l.id]?.completed)
    );
    return firstIncomplete !== -1 ? firstIncomplete : 0;
  }, [progress.lastLessonId, progress.lessons, subtopics]);

  const activeSubtopicId = subtopics[activeSubtopicIndex]?.id ?? null;

  const spatialItems: SpatialRoomItem[] = useMemo(
    () =>
      subtopics.map((sub) => {
        const doneCount = sub.lessons.filter((l) =>
          Boolean(progress.lessons[l.id]?.completed)
        ).length;
        const totalCount = sub.lessons.length;
        const pct =
          totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
        const isDone = totalCount > 0 && doneCount === totalCount;
        const isUpNext = sub.id === activeSubtopicId && !isDone;
        const isInProgress = !isDone && doneCount > 0;

        return {
          id: sub.id,
          testId: `subtopic-card-${sub.id}`,
          indexLabel: `${String(sub.number).padStart(2, '0')}`,
          title: sub.title,
          summary: resolveSubtopicCardBackSummary(sub),
          metaLeft:
            doneCount > 0
              ? `${doneCount}/${totalCount} done`
              : `${totalCount} lessons`,
          metaRight: `${pct}%`,
          progressPct: pct,
          isCompleted: isDone,
          isUpNext,
          isInProgress,
          preview: resolveSubtopicPhenomenonPreview(sub),
        };
      }),
    [subtopics, progress.lessons, activeSubtopicId]
  );

  const roomTheme = SUBJECT_ROOM_THEMES[subject.id];

  return (
    <SubjectChamber3DView
      subjectId={subject.id}
      roomTitle={subject.name}
      roomSubtitle={roomTheme.roomLabel}
      items={spatialItems}
      initialFocusIndex={activeSubtopicIndex}
      completedCount={completedTotal}
      totalCount={allLessons.length}
      onBack={onBack}
      onOpenSubtopic={onOpenSubtopic}
      returningFromSubtopicId={returningFromSubtopicId}
      onReturnTransfigurationComplete={onReturnTransfigurationComplete}
      wizardPresenceVisible={wizardPresenceVisible}
      launchingItemId={launchingSubtopicId}
      soundMuted={soundMuted}
      onToggleSound={onToggleSound}
      testId={`subject-subtopics-${subject.id}`}
    />
  );
};
