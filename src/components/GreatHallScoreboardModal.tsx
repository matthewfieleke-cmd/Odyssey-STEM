import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, KeyRound, Lock, X } from 'lucide-react';
import {
  buildGreatHallScoreboardViewModel,
  type ScoreboardSubjectSummary,
  type ScoreboardSubtopicRow,
} from '../engine/greatHallScoreboardRuntime';
import type { SubjectId, UserProgress } from '../types/curriculum';

export interface GreatHallScoreboardModalProps {
  open: boolean;
  progress: UserProgress;
  selectedSubjectId: SubjectId | null;
  onSelectSubject: (subjectId: SubjectId | null) => void;
  onClose: () => void;
  onEnterSubjectChamber: (subjectId: SubjectId) => void;
  onOpenLesson?: (subjectId: SubjectId, subtopicId: string, lessonId: string) => void;
}

/**
 * Accessible, scalable Great Hall Progress Scoreboard Reading Panel.
 *
 * Mirrors the in-world 3D cathedral cabinet (`GreatHallScoreboard.glb`), supports full
 * Overview -> Subject -> Subtopic -> Lesson navigation, shows one list level at a time
 * on phones for effortless legibility, supports keyboard & Fire TV D-pad navigation,
 * and restores focus cleanly when closed or when Odysseus steps away from the board.
 */
export const GreatHallScoreboardModal: React.FC<GreatHallScoreboardModalProps> = ({
  open,
  progress,
  selectedSubjectId,
  onSelectSubject,
  onClose,
  onEnterSubjectChamber,
  onOpenLesson,
}) => {
  const [selectedSubtopicId, setSelectedSubtopicId] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const model = useMemo(() => buildGreatHallScoreboardViewModel(progress), [progress]);

  const selectedSubject: ScoreboardSubjectSummary | null = useMemo(
    () =>
      selectedSubjectId
        ? model.subjects.find((s) => s.id === selectedSubjectId) ?? null
        : null,
    [model.subjects, selectedSubjectId]
  );

  const selectedSubtopic: ScoreboardSubtopicRow | null = useMemo(() => {
    if (!selectedSubject || !selectedSubtopicId) return null;
    return selectedSubject.subtopics.find((s) => s.id === selectedSubtopicId) ?? null;
  }, [selectedSubject, selectedSubtopicId]);

  // Reset subtopic selection when subject changes or modal closes
  useEffect(() => {
    setSelectedSubtopicId(null);
  }, [selectedSubjectId, open]);

  // Focus management + restoration on open/close
  useEffect(() => {
    if (open) {
      previouslyFocusedRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const raf = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    } else if (previouslyFocusedRef.current) {
      const target = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (target.isConnected) {
        target.focus();
      }
    }
  }, [open]);

  // Escape / Backspace navigation inside the reading panel
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (selectedSubtopic) {
          setSelectedSubtopicId(null);
        } else if (selectedSubject) {
          onSelectSubject(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, selectedSubject, selectedSubtopic, onSelectSubject, onClose]);

  if (!open) return null;

  const keyBanner =
    model.keyStatus === 'open'
      ? {
          title: 'South Abbey Gate Open',
          detail: 'The brass key has unlocked the South Wrought-Iron Vista Gate.',
          unlocked: true,
        }
      : model.keyStatus === 'stowed'
        ? {
            title: 'South Gate Key Carried at Belt',
            detail: 'Walk to the South Wrought-Iron Vista Gate in the courtyard to unlock it.',
            unlocked: true,
          }
        : model.keyStatus === 'pending'
          ? {
              title: 'South Gate Key Earned!',
              detail: 'Close the ledger to receive your brass South Gate Key in the Great Hall.',
              unlocked: true,
            }
          : {
              title: 'Earn the South Gate Key',
              detail:
                'Complete either Route A (every lesson in any 1 Chamber) or Route B (1 complete Subtopic in all 8 Chambers).',
              unlocked: false,
            };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="great-hall-scoreboard-heading"
      data-hall-hud="true"
      data-testid="great-hall-scoreboard-modal"
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#060908]/78 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-2 border-[#D9B160]/65 bg-[#0B2523] text-[#F7F1E1] shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
        {/* Top Cathedral Oak & Antique Brass Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#D9B160]/35 bg-[#151E1D]/90 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#D9B160] uppercase">
              Great Hall Progress Ledger
            </p>
            <h2
              id="great-hall-scoreboard-heading"
              className="mt-0.5 truncate font-display text-lg font-bold text-[#FBF6EA] sm:text-2xl"
            >
              {selectedSubtopic
                ? `${selectedSubject?.shortName}: ${selectedSubtopic.title}`
                : selectedSubject
                  ? selectedSubject.name
                  : 'The Eight Cathedral Chambers'}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {(selectedSubject || selectedSubtopic) && (
              <button
                type="button"
                onClick={() => {
                  if (selectedSubtopic) {
                    setSelectedSubtopicId(null);
                  } else {
                    onSelectSubject(null);
                  }
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D9B160]/40 bg-white/5 px-3 text-xs font-semibold text-[#F7F1E1] transition-colors hover:bg-white/12 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
                <span>Back</span>
              </button>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close Progress Ledger"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#D9B160]/40 bg-white/5 text-[#F7F1E1] transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Dual South Gate Key Route Banner */}
        <div className="border-b border-[#D9B160]/25 bg-[#0F312E]/85 px-4 py-3 sm:px-6">
          <div className="flex items-start gap-2.5">
            {keyBanner.unlocked ? (
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#F3C979]" aria-hidden="true" />
            ) : (
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B160]" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#F3CF76] sm:text-sm">{keyBanner.title}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-[#D6E2DD] sm:text-xs">
                {keyBanner.detail}
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-[#D9B160]/25 bg-[#091F1D]/80 px-2.5 py-1.5 text-[11px]">
                  <span className="font-semibold text-[#F3C979]">
                    Route A {model.eligibility.fullSubject ? '✓' : '·'} Any 1 Full Chamber
                  </span>
                  <span className="mt-0.5 block text-[#C4D5CF]">
                    {model.eligibility.fullSubject
                      ? `${model.fullSubjectCount} chamber${model.fullSubjectCount === 1 ? '' : 's'} mastered`
                      : `Closest: ${model.bestSubjectName} (${model.bestSubjectPct}%)`}
                  </span>
                </div>
                <div className="rounded-lg border border-[#D9B160]/25 bg-[#091F1D]/80 px-2.5 py-1.5 text-[11px]">
                  <span className="font-semibold text-[#F3C979]">
                    Route B {model.eligibility.acrossSubjects ? '✓' : '·'} 1 Subtopic in All 8 Chambers
                  </span>
                  <span className="mt-0.5 block text-[#C4D5CF]">
                    {model.representedSubjectCount} / 8 chambers represented ({model.totalLessonsDone}/
                    {model.totalLessons} lessons)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Single-Focus List Body (Overview -> Subject Subtopics -> Subtopic Lessons) */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-4">
          {!selectedSubject ? (
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" aria-label="Cathedral Subjects">
              {model.subjects.map((sub) => {
                const pct =
                  sub.lessonsTotal > 0 ? Math.round((sub.lessonsDone / sub.lessonsTotal) * 100) : 0;
                return (
                  <li key={sub.id}>
                    <button
                      type="button"
                      onClick={() => onSelectSubject(sub.id)}
                      className="flex w-full flex-col rounded-xl border border-[#D9B160]/30 bg-[#0E2E2B]/90 p-3 text-left transition-colors hover:border-[#F3C979]/70 hover:bg-[#133B37] focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#FBF6EA] sm:text-base">
                          {sub.name}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#F3C979] tabular-nums">
                          {sub.complete && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
                          )}
                          {sub.subtopicsDone}/{sub.subtopicsTotal} topics
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#E2B963] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#C5D5D0]">
                        <span>
                          {sub.lessonsDone} of {sub.lessonsTotal} lessons ({pct}%)
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#E8CB8B]">
                          Inspect <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : !selectedSubtopic ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <p className="text-xs text-[#C6D7D2]">
                  {selectedSubject.subtopicsDone} of {selectedSubject.subtopicsTotal} subtopics ·{' '}
                  {selectedSubject.lessonsDone} of {selectedSubject.lessonsTotal} lessons completed
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEnterSubjectChamber(selectedSubject.id);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#7B521D] px-3 text-xs font-semibold text-[#FFF8E8] transition-colors hover:bg-[#936324] focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
                >
                  <span>Enter {selectedSubject.shortName} Chamber</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <ul className="space-y-2" aria-label={`${selectedSubject.name} Subtopics`}>
                {selectedSubject.subtopics.map((st) => {
                  const pct = st.total > 0 ? Math.round((st.done / st.total) * 100) : 0;
                  return (
                    <li key={st.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedSubtopicId(st.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#D9B160]/28 bg-[#0E2E2B]/90 px-3.5 py-2.5 text-left transition-colors hover:border-[#F3C979]/65 hover:bg-[#133B37] focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {st.complete ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F3C979]" aria-hidden="true" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-[#7DA49A]" aria-hidden="true" />
                            )}
                            <span className="truncate text-sm font-semibold text-[#FBF6EA]">
                              {st.title}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-[#E2B963]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold text-[#E8CB8B] tabular-nums">
                          {st.done}/{st.total}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <ul className="space-y-2" aria-label={`${selectedSubtopic.title} Lessons`}>
              {selectedSubtopic.lessons.map((lesson) => (
                <li key={lesson.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onOpenLesson) {
                        onOpenLesson(selectedSubject.id, selectedSubtopic.id, lesson.id);
                      } else {
                        onEnterSubjectChamber(selectedSubject.id);
                      }
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#D9B160]/25 bg-[#0E2E2B]/90 px-3.5 py-2.5 text-left transition-colors hover:border-[#F3C979]/65 hover:bg-[#133B37] focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      {lesson.completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F3C979]" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-[#7DA49A]" aria-hidden="true" />
                      )}
                      <span className="truncate text-sm font-medium text-[#FBF6EA]">
                        {lesson.title}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[#E8CB8B]">
                      {lesson.completed ? 'Review' : 'Begin'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
