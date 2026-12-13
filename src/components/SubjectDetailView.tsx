import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Layers,
  Lock,
  Sparkles,
} from 'lucide-react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import { getLessonById } from '../data/lessons';
import { computeSubjectMastery } from '../engine/progress';
import { SubjectIllustration } from './SubjectIllustration';
import { MathCourseMapView } from './MathCourseMapView';
import { CsCourseMapView } from './CsCourseMapView';
import { CeCourseMapView } from './CeCourseMapView';
import { PhysicsCourseMapView } from './PhysicsCourseMapView';
import { ChemistryCourseMapView } from './ChemistryCourseMapView';
import { EeCourseMapView } from './EeCourseMapView';
import { BigHistoryCourseMapView } from './BigHistoryCourseMapView';
import { BiologyCourseMapView } from './BiologyCourseMapView';

interface SubjectDetailViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  if (subject.id === 'math') {
    return (
      <MathCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'cs') {
    return (
      <CsCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'ce') {
    return (
      <CeCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'physics') {
    return (
      <PhysicsCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'chemistry') {
    return (
      <ChemistryCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'ee') {
    return (
      <EeCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'bighistory') {
    return (
      <BigHistoryCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'biology') {
    return (
      <BiologyCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  const flagship = getLessonById(subject.flagshipLessonId)!;
  const explorer = getLessonById(subject.explorerLessonId)!;
  const flagshipMastery = computeSubjectMastery(progress, flagship.id, flagship.steps.length);
  const explorerMastery = computeSubjectMastery(progress, explorer.id, explorer.steps.length);
  const mastery = Math.round((flagshipMastery + explorerMastery) / 2);
  const flagshipDone = Boolean(progress.lessons[flagship.id]?.completed);
  const explorerDone = Boolean(progress.lessons[explorer.id]?.completed);

  return (
    <div
      className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8"
      data-testid={`${subject.id}-subject-view`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-[#42586E] transition-colors hover:text-[#10253A] dark:text-[#A5B8CB] dark:hover:text-[#F3EFE6]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Subjects
        </button>

        <button
          type="button"
          aria-pressed={teacherMode}
          onClick={onToggleTeacherMode}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            teacherMode
              ? 'border-[#10253A] bg-[#10253A] text-[#FCFBF7] dark:border-[#F3EFE6] dark:bg-[#F3EFE6] dark:text-[#0B1623]'
              : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          Teacher View: {teacherMode ? 'On' : 'Off'}
        </button>
      </div>

      {/* Field Atlas Subject Header */}
      <header className="overflow-hidden rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] dark:border-[#243A52] dark:bg-[#122234]">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
          <div>
            <p className="font-mono text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              Field Atlas Route · {subject.units.length} Units · 2 Interactive Investigations
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#10253A] text-balance sm:text-3xl dark:text-[#F3EFE6]">
              {subject.name}
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
              {subject.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenLesson(flagship.id)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
              >
                <span>{flagshipDone ? 'Review Flagship Lesson' : 'Start Flagship Lesson'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="font-mono text-xs tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                Progress: <strong className="text-[#10253A] dark:text-[#F3EFE6]">{mastery}%</strong>
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] dark:border-[#243A52] dark:bg-[#0B1623]">
            <SubjectIllustration subjectId={subject.id} className="h-36 w-full sm:h-40" />
          </div>
        </div>
      </header>

      {/* Featured Explorer Mission Card */}
      <section className="mt-5 rounded-2xl border border-[#C47A14]/45 bg-[#FCFBF7] p-5 sm:p-6 dark:border-[#F59E0B]/40 dark:bg-[#122234]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Explorer Mission
              </span>
              <span aria-hidden="true" className="text-[#42586E] dark:text-[#A5B8CB]">·</span>
              <span className="font-mono tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                {explorer.durationMinutes} min · {explorer.steps.length} steps
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-lg font-bold text-[#10253A] dark:text-[#F3EFE6]">
              {explorer.title}
            </h2>
            <p className="mt-1 text-sm text-[#42586E] dark:text-[#A5B8CB]">
              {explorer.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(explorer.id)}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              explorerDone
                ? 'border border-[#0F766E]/40 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]'
                : 'bg-[#C47A14] text-white hover:bg-[#B45309] dark:bg-[#F59E0B] dark:text-[#0B1623] dark:hover:bg-[#FBBF24]'
            }`}
          >
            {explorerDone ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Completed · Replay</span>
              </>
            ) : (
              <>
                <span>Play Mission</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </section>

      {/* Connected Vertical Unit Route */}
      <section className="mt-7 rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 sm:p-6 dark:border-[#243A52] dark:bg-[#122234]" aria-label={`${subject.name} curriculum route`}>
        <h2 className="font-display text-xl font-bold text-[#10253A] dark:text-[#F3EFE6]">
          Unit Route
        </h2>
        <p className="mt-1 text-xs text-[#42586E] dark:text-[#A5B8CB]">
          Follow how each unit connects to the next across scales of time and complexity.
        </p>

        <ol className="relative mt-5 space-y-4">
          {subject.units.map((unit, idx) => {
            const unitLesson = unit.flagshipLessonId
              ? getLessonById(unit.flagshipLessonId)
              : undefined;
            const unitDone = unitLesson ? Boolean(progress.lessons[unitLesson.id]?.completed) : false;
            const isCurrent = Boolean(unitLesson) && !unitDone;
            const isLast = idx === subject.units.length - 1;

            return (
              <li key={unit.id} className="relative pl-9 sm:pl-11">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-[13px] top-8 bottom-[-16px] w-[2px] ${
                      unitDone
                        ? 'bg-[#0F766E]/60 dark:bg-[#2DD4BF]/50'
                        : 'bg-[#DDD5C5] dark:bg-[#243A52]'
                    }`}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1 flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    unitDone
                      ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                      : isCurrent
                        ? 'border-2 border-[#C47A14] bg-[#FEF3C7] text-[#B45309] dark:border-[#F59E0B] dark:bg-[#451A03] dark:text-[#FBBF24]'
                        : 'border-2 border-[#B8AE9B] bg-[#FCFBF7] text-[#42586E] dark:border-[#36506B] dark:bg-[#122234] dark:text-[#A5B8CB]'
                  }`}
                >
                  {unitDone ? <Check className="h-3.5 w-3.5" /> : unit.number}
                </span>

                <div
                  className={`rounded-xl border p-4 sm:p-5 ${
                    isCurrent
                      ? 'border-[#C47A14]/45 bg-[#FEF7EC]/65 dark:border-[#F59E0B]/40 dark:bg-[#1A2D42]'
                      : 'border-[#E5DFD2] bg-[#F6F2E9]/50 dark:border-[#1D3045] dark:bg-[#0B1623]/45'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#42586E] dark:text-[#A5B8CB]">
                        <span className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                          Unit {String(unit.number).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{unit.lessonCount} lessons</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">~{unit.estimatedHours} hrs</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold">
                          {unitDone ? 'Completed' : isCurrent ? 'Ready now' : 'Roadmap'}
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#10253A] dark:text-[#F3EFE6]">
                        {unit.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                        {unit.summary}
                      </p>

                      <div className="mt-3 text-xs text-[#42586E] dark:text-[#A5B8CB]">
                        <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                          Builds on:{' '}
                        </span>
                        {unit.prerequisites.join(' · ')}
                      </div>

                      {teacherMode && (
                        <div className="mt-4 rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] p-3.5 dark:border-[#243A52] dark:bg-[#122234]">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                            <Layers className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                            <span>Learning Objectives</span>
                          </div>
                          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                            {unit.learningObjectives.map((obj, oIdx) => (
                              <li key={oIdx}>{obj}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 sm:pl-4">
                      {unitLesson ? (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(unitLesson.id)}
                          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                            unitDone
                              ? 'border border-[#0F766E]/40 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]'
                              : 'bg-[#0F766E] text-white hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]'
                          }`}
                        >
                          {unitDone ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Review Lesson</span>
                            </>
                          ) : (
                            <>
                              <span>Open Lesson</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </>
                          )}
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#42586E] dark:text-[#A5B8CB]">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Upcoming unit</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
};
