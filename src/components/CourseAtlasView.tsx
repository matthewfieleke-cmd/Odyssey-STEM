import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  GraduationCap,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import type { Lesson, SubjectMeta, UserProgress } from '../types/curriculum';
import { getLessonById } from '../data/lessons';
import { SubjectIllustration } from './SubjectIllustration';
import { RichText } from './Term';

export interface CourseModuleGroup {
  id: string;
  number: number;
  shortLabel?: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export interface FeaturedMilestone {
  lesson: Lesson;
  kicker: string;
  description: string;
  ctaLabel: string;
  reviewLabel: string;
  testId?: string;
}

interface CourseAtlasViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
  testId?: string;
  courseKicker: string;
  courseTitle: string;
  courseDescription: string;
  modules: CourseModuleGroup[];
  allLessons: Lesson[];
  lessonsById: Record<string, Lesson>;
  nextLesson: Lesson;
  entryNote: string;
  prereqPrefix?: string;
  actionLabel?: string;
  outcomeLabel?: string;
  startLessonCta?: string;
  searchPlaceholder: string;
  specToggleLabel?: string;
  modelMilestone?: FeaturedMilestone;
  capstoneMilestone?: FeaturedMilestone;
}

export const CourseAtlasView: React.FC<CourseAtlasViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
  testId,
  courseKicker,
  courseTitle,
  courseDescription,
  modules,
  allLessons,
  lessonsById,
  nextLesson,
  entryNote,
  prereqPrefix = 'Builds on',
  actionLabel = 'Investigate',
  outcomeLabel = 'You can explain',
  startLessonCta = 'Open',
  searchPlaceholder,
  specToggleLabel = 'Show Lab Details',
  modelMilestone,
  capstoneMilestone,
}) => {
  const [selectedModuleId, setSelectedModuleId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllDetails, setShowAllDetails] = useState(false);

  const flagship = getLessonById(subject.flagshipLessonId);
  const explorer = getLessonById(subject.explorerLessonId);
  const flagshipDone = flagship ? Boolean(progress.lessons[flagship.id]?.completed) : false;
  const explorerDone = explorer ? Boolean(progress.lessons[explorer.id]?.completed) : false;

  const completedCourseCount = useMemo(
    () => allLessons.filter((l) => Boolean(progress.lessons[l.id]?.completed)).length,
    [allLessons, progress.lessons]
  );
  const coursePct = Math.round((completedCourseCount / Math.max(1, allLessons.length)) * 100);

  // Determine the learner's active waypoint inside this course
  const currentWaypointLesson = useMemo(() => {
    if (progress.lastLessonId && lessonsById[progress.lastLessonId]) {
      const lastRec = progress.lessons[progress.lastLessonId];
      if (lastRec && !lastRec.completed) {
        return lessonsById[progress.lastLessonId];
      }
    }
    const inProgress = allLessons.find(
      (l) => !progress.lessons[l.id]?.completed && (progress.lessons[l.id]?.highestStepIndex ?? 0) > 0
    );
    return inProgress ?? nextLesson;
  }, [allLessons, lessonsById, nextLesson, progress.lastLessonId, progress.lessons]);

  const currentWaypointRec = progress.lessons[currentWaypointLesson.id];
  const isResumingCurrent = Boolean(
    currentWaypointRec &&
      !currentWaypointRec.completed &&
      (currentWaypointRec.highestStepIndex > 0 || (currentWaypointRec.currentStepIndex ?? 0) > 0)
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    return modules
      .filter((mod) => selectedModuleId === 'all' || mod.id === selectedModuleId)
      .map((mod) => {
        if (!normalizedQuery) return mod;
        const matched = mod.lessons.filter((l) => {
          const haystack = [
            l.courseCode,
            l.title,
            l.badgeLabel,
            l.centralQuestion,
            l.interactionSummary,
            l.observableOutcome,
            l.standardsTag,
            ...(l.prerequisites ?? []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(normalizedQuery);
        });
        return { ...mod, lessons: matched };
      })
      .filter((mod) => mod.lessons.length > 0);
  }, [modules, selectedModuleId, normalizedQuery]);

  const totalVisibleLessons = filteredModules.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );

  const renderPrerequisiteLinks = (lesson: Lesson) => {
    const prereqIds = lesson.prerequisiteIds ?? [];
    if (prereqIds.length === 0) {
      return (
        <span className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
          {entryNote}
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span className="font-medium text-[#42586E] dark:text-[#A5B8CB]">
          {prereqPrefix}:
        </span>
        {prereqIds.map((pid) => {
          const prereq = lessonsById[pid];
          const done = Boolean(progress.lessons[pid]?.completed);
          if (!prereq) return null;
          return (
            <button
              key={pid}
              type="button"
              onClick={() => onOpenLesson(pid)}
              title={`Open prerequisite: ${prereq.title}`}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                done
                  ? 'border-[#0F766E]/35 bg-[#0F766E]/10 text-[#0F766E] hover:bg-[#0F766E]/15 dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]'
                  : 'border-[#DDD5C5] bg-[#F6F2E9] text-[#10253A] hover:border-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:border-[#2DD4BF]'
              }`}
            >
              {done && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
              <span>{prereq.courseCode}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8" data-testid={testId}>
      {/* Top Breadcrumb & Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-[#42586E] transition-colors hover:text-[#10253A] dark:text-[#A5B8CB] dark:hover:text-[#F3EFE6]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Subjects
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={showAllDetails}
            onClick={() => setShowAllDetails((v) => !v)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] px-3 py-1.5 text-xs font-medium text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {showAllDetails ? 'Compact View' : specToggleLabel}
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
      </div>

      {/* Field Atlas Subject Header with Unified Illustration */}
      <header className="overflow-hidden rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] dark:border-[#243A52] dark:bg-[#122234]">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
          <div>
            <p className="font-mono text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              {courseKicker}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#10253A] text-balance sm:text-3xl dark:text-[#F3EFE6]">
              {courseTitle}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
              {courseDescription}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenLesson(currentWaypointLesson.id)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
              >
                <span>
                  {isResumingCurrent
                    ? `Resume ${currentWaypointLesson.courseCode}`
                    : completedCourseCount > 0
                      ? `Continue ${currentWaypointLesson.courseCode}`
                      : `Start ${currentWaypointLesson.courseCode}`}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#C47A14] align-middle mr-1.5 dark:bg-[#F59E0B]" aria-hidden="true" />
                Current stop:{' '}
                <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                  {currentWaypointLesson.courseCode} · {currentWaypointLesson.title}
                </strong>
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] dark:border-[#243A52] dark:bg-[#0B1623]">
            <SubjectIllustration subjectId={subject.id} className="h-36 w-full sm:h-40" />
          </div>
        </div>

        {/* Connected Module Route Overview Strip */}
        <div className="border-t border-[#E5DFD2] bg-[#F6F2E9]/70 px-5 py-4 sm:px-7 dark:border-[#1D3045] dark:bg-[#0B1623]/50">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[#42586E] dark:text-[#A5B8CB]">
              <span>
                Course route:{' '}
                <strong className="font-mono tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
                  {completedCourseCount} / {allLessons.length}
                </strong>{' '}
                completed ({coursePct}%)
              </span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-3 whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]" aria-hidden="true">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  Done
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#C47A14] dark:bg-[#F59E0B]" aria-hidden="true" />
                  Current
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[#64748B]" aria-hidden="true" />
                  Upcoming
                </span>
              </span>
            </div>
            <div className="h-1.5 w-36 overflow-hidden rounded-full bg-[#DDD5C5] dark:bg-[#243A52]">
              <div
                className="h-full rounded-full bg-[#0F766E] transition-all duration-300 dark:bg-[#2DD4BF]"
                style={{ width: `${coursePct}%` }}
              />
            </div>
          </div>

          {/* Horizontal Connected Module Waypoints (scrollable on small screens, grid on desktop) */}
          <ol
            aria-label="Course modules route"
            className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
          >
            {modules.map((mod) => {
              const doneInMod = mod.lessons.filter(
                (l) => Boolean(progress.lessons[l.id]?.completed)
              ).length;
              const modAllDone = doneInMod === mod.lessons.length && mod.lessons.length > 0;
              const isCurrentMod = mod.lessons.some((l) => l.id === currentWaypointLesson.id);
              const isSelected = selectedModuleId === mod.id;

              return (
                <li key={mod.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedModuleId((prev) => (prev === mod.id ? 'all' : mod.id))
                    }
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-[#10253A] bg-[#10253A] text-[#FCFBF7] dark:border-[#F3EFE6] dark:bg-[#F3EFE6] dark:text-[#0B1623]'
                        : isCurrentMod
                          ? 'border-[#C47A14]/60 bg-[#FCFBF7] text-[#10253A] hover:border-[#C47A14] dark:border-[#F59E0B]/50 dark:bg-[#122234] dark:text-[#F3EFE6]'
                          : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] hover:border-[#0F766E] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6]'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                        modAllDone
                          ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                          : isCurrentMod
                            ? 'bg-[#C47A14] text-white dark:bg-[#F59E0B] dark:text-[#0B1623]'
                            : isSelected
                              ? 'border border-current'
                              : 'border-2 border-[#64748B]/70 text-[#42586E] dark:text-[#A5B8CB]'
                      }`}
                    >
                      {modAllDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : mod.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">
                        {mod.shortLabel ?? mod.title}
                      </span>
                      <span
                        className={`block font-mono text-[10.5px] tabular-nums ${
                          isSelected
                            ? 'opacity-80'
                            : 'text-[#42586E] dark:text-[#A5B8CB]'
                        }`}
                      >
                        {doneInMod}/{mod.lessons.length} ·{' '}
                        {modAllDone ? 'Done' : isCurrentMod ? 'Current' : 'Upcoming'}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </header>

      {/* Featured Waypoints (Model Lesson & Capstone if provided) */}
      {(modelMilestone || capstoneMilestone) && (
        <section className="mt-5 grid gap-4 md:grid-cols-2" aria-label="Featured course waypoints">
          {modelMilestone && (
            <div className="flex flex-col justify-between rounded-xl border border-[#C47A14]/45 bg-[#FCFBF7] p-5 dark:border-[#F59E0B]/40 dark:bg-[#122234]">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#B45309] dark:text-[#FBBF24]">
                    {modelMilestone.kicker}
                  </span>
                  <span className="font-mono tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                    {progress.lessons[modelMilestone.lesson.id]?.completed
                      ? 'Completed'
                      : `${modelMilestone.lesson.durationMinutes} min`}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {modelMilestone.lesson.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                  {modelMilestone.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(modelMilestone.lesson.id)}
                data-testid={modelMilestone.testId}
                className="mt-3.5 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#0F766E] underline-offset-4 hover:underline dark:text-[#2DD4BF]"
              >
                {progress.lessons[modelMilestone.lesson.id]?.completed
                  ? modelMilestone.reviewLabel
                  : modelMilestone.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {capstoneMilestone && (
            <div className="flex flex-col justify-between rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 dark:border-[#243A52] dark:bg-[#122234]">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                    {capstoneMilestone.kicker}
                  </span>
                  <span className="font-mono tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                    {progress.lessons[capstoneMilestone.lesson.id]?.completed
                      ? 'Completed'
                      : `${capstoneMilestone.lesson.durationMinutes} min`}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {capstoneMilestone.lesson.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                  {capstoneMilestone.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(capstoneMilestone.lesson.id)}
                data-testid={capstoneMilestone.testId}
                className="mt-3.5 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#0F766E] underline-offset-4 hover:underline dark:text-[#2DD4BF]"
              >
                {progress.lessons[capstoneMilestone.lesson.id]?.completed
                  ? capstoneMilestone.reviewLabel
                  : capstoneMilestone.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Companion Flagship & Explorer Missions */}
      {(flagship || explorer) && (
        <section className="mt-4 grid gap-4 md:grid-cols-2" aria-label="Companion subject labs">
          {flagship && (
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-4 py-3.5 dark:border-[#243A52] dark:bg-[#122234]">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Flagship Lab · {flagshipDone ? 'Completed' : `${flagship.durationMinutes} min`}
                  </span>
                </div>
                <div className="mt-0.5 truncate font-display text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {flagship.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(flagship.id)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-xs font-semibold text-[#0F766E] underline-offset-4 hover:underline whitespace-nowrap dark:text-[#2DD4BF]"
              >
                {flagshipDone ? 'Review' : 'Open'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {explorer && (
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#C47A14]/40 bg-[#FCFBF7] px-4 py-3.5 dark:border-[#F59E0B]/35 dark:bg-[#122234]">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Explorer Mission ·{' '}
                    {explorerDone ? 'Completed' : `${explorer.durationMinutes} min`}
                  </span>
                </div>
                <div className="mt-0.5 truncate font-display text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {explorer.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(explorer.id)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-xs font-semibold text-[#B45309] underline-offset-4 hover:underline whitespace-nowrap dark:text-[#FBBF24]"
              >
                {explorerDone ? 'Replay' : 'Play'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Search & Module Filter Bar */}
      <section className="mt-8" aria-label={`Filter ${subject.name} lessons`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#10253A] dark:text-[#F3EFE6]">
              Learning Route
            </h2>
            <p className="mt-0.5 text-xs text-[#42586E] dark:text-[#A5B8CB]">
              Showing <span className="font-mono tabular-nums">{totalVisibleLessons}</span> of{' '}
              <span className="font-mono tabular-nums">{allLessons.length}</span> sequenced stops.
              {selectedModuleId !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedModuleId('all')}
                  className="ml-2 font-semibold text-[#0F766E] underline underline-offset-4 dark:text-[#2DD4BF]"
                >
                  Show all modules
                </button>
              )}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#42586E] dark:text-[#A5B8CB]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={`Search ${subject.name} lessons`}
              className="w-full rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] py-2 pl-9 pr-3 text-xs text-[#10253A] placeholder:text-[#42586E]/70 focus:border-[#0F766E] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:placeholder:text-[#A5B8CB]/70 dark:focus:border-[#2DD4BF]"
            />
          </div>
        </div>
      </section>

      {/* Vertical Connected Route by Module */}
      <div className="mt-5 space-y-7">
        {filteredModules.length === 0 ? (
          <div className="rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] p-8 text-center text-sm text-[#42586E] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#A5B8CB]">
            No lessons match "{searchQuery}". Clear your search to see all {allLessons.length} stops.
          </div>
        ) : (
          filteredModules.map((mod) => {
            const modCompleted = mod.lessons.filter(
              (l) => Boolean(progress.lessons[l.id]?.completed)
            ).length;

            return (
              <section
                key={mod.id}
                aria-labelledby={`heading-${mod.id}`}
                className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-4 sm:p-6 dark:border-[#243A52] dark:bg-[#122234]"
              >
                <div className="flex flex-col justify-between gap-2 border-b border-[#E5DFD2] pb-4 sm:flex-row sm:items-end dark:border-[#1D3045]">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                      Module {mod.number} · {mod.lessons.length} Stops
                    </div>
                    <h3
                      id={`heading-${mod.id}`}
                      className="mt-1 font-display text-lg font-bold text-[#10253A] sm:text-xl dark:text-[#F3EFE6]"
                    >
                      {mod.title}
                    </h3>
                    <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                      {mod.summary}
                    </p>
                  </div>

                  <div className="shrink-0 font-mono text-xs tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                    {modCompleted} / {mod.lessons.length} done
                  </div>
                </div>

                {/* Connected Route List with Labeled Stops */}
                <ol className="relative mt-4 space-y-1">
                  {mod.lessons.map((lesson, idx) => {
                    const rec = progress.lessons[lesson.id];
                    const done = Boolean(rec?.completed);
                    const isCurrent = lesson.id === currentWaypointLesson.id && !done;
                    const inProgress = !done && (rec?.highestStepIndex ?? 0) > 0;
                    const isLast = idx === mod.lessons.length - 1;
                    const showMeta = showAllDetails || teacherMode;

                    const statusText = done
                      ? 'Completed'
                      : isCurrent || inProgress
                        ? 'Current'
                        : 'Upcoming';

                    return (
                      <li key={lesson.id} className="relative pl-8 sm:pl-10">
                        {/* Vertical connecting route line */}
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[11px] top-7 bottom-0 w-[2px] sm:left-[13px] ${
                              done
                                ? 'bg-[#0F766E]/60 dark:bg-[#2DD4BF]/50'
                                : 'bg-[#DDD5C5] dark:bg-[#243A52]'
                            }`}
                          />
                        )}

                        {/* Route Waypoint Node (Shape + Color) */}
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-3.5 flex h-6 w-6 items-center justify-center rounded-full sm:h-7 sm:w-7 ${
                            done
                              ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                              : isCurrent || inProgress
                                ? 'border-2 border-[#C47A14] bg-[#FEF3C7] text-[#B45309] dark:border-[#F59E0B] dark:bg-[#451A03] dark:text-[#FBBF24]'
                                : 'border-2 border-[#B8AE9B] bg-[#FCFBF7] dark:border-[#36506B] dark:bg-[#122234]'
                          }`}
                        >
                          {done ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : isCurrent || inProgress ? (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#C47A14] dark:bg-[#F59E0B]" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#9CA3AF] dark:bg-[#64748B]" />
                          )}
                        </span>

                        <article
                          className={`flex flex-col justify-between gap-3 rounded-xl px-3 py-3 transition-colors sm:px-4 md:flex-row md:items-start ${
                            isCurrent
                              ? 'border border-[#C47A14]/45 bg-[#FEF7EC]/75 dark:border-[#F59E0B]/40 dark:bg-[#1A2D42]'
                              : 'border border-transparent hover:bg-[#F6F2E9]/70 dark:hover:bg-[#182C42]/60'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            {/* Scannable Title Row (easy to tap on mobile) */}
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                              <span className="font-mono text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                                {lesson.courseCode}
                              </span>
                              <button
                                type="button"
                                onClick={() => onOpenLesson(lesson.id)}
                                className="text-left font-display text-[15px] font-bold leading-snug text-[#10253A] underline-offset-4 hover:text-[#0F766E] hover:underline sm:text-base dark:text-[#F3EFE6] dark:hover:text-[#2DD4BF]"
                              >
                                {lesson.title}
                              </button>
                            </div>

                            {/* Unboxed Inline Metadata (Status via text + shape + color, zero pills) */}
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#42586E] dark:text-[#A5B8CB]">
                              <span
                                className={`font-semibold ${
                                  done
                                    ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                                    : isCurrent || inProgress
                                      ? 'text-[#B45309] dark:text-[#FBBF24]'
                                      : 'text-[#42586E] dark:text-[#A5B8CB]'
                                }`}
                              >
                                {statusText}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {lesson.durationMinutes} min
                              </span>
                              {lesson.badgeLabel && lesson.badgeLabel !== lesson.courseCode && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-[#10253A] dark:text-[#F3EFE6]">
                                    {lesson.badgeLabel}
                                  </span>
                                </>
                              )}
                            </div>

                            {/* Central Question */}
                            {lesson.centralQuestion && (
                              <p className="mt-1.5 text-xs leading-relaxed text-[#42586E] sm:text-[13px] dark:text-[#A5B8CB]">
                                <RichText text={lesson.centralQuestion} />
                              </p>
                            )}

                            {/* Prerequisite Connections */}
                            <div className="mt-2">{renderPrerequisiteLinks(lesson)}</div>

                            {/* Expandable Lab Details (kept clean by default on mobile/desktop unless toggled) */}
                            {showMeta && (
                              <div className="mt-2.5 grid gap-2 text-xs leading-relaxed text-[#42586E] sm:grid-cols-2 dark:text-[#A5B8CB]">
                                {lesson.interactionSummary && (
                                  <div className="rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] px-3 py-2 dark:border-[#243A52] dark:bg-[#0B1623]">
                                    <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                                      {actionLabel}:{' '}
                                    </span>
                                    <RichText text={lesson.interactionSummary} />
                                  </div>
                                )}
                                {lesson.observableOutcome && (
                                  <div className="flex items-start gap-1.5 rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] px-3 py-2 dark:border-[#243A52] dark:bg-[#0B1623]">
                                    <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                                    <div>
                                      <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                                        {outcomeLabel}:{' '}
                                      </span>
                                      <RichText text={lesson.observableOutcome} />
                                    </div>
                                  </div>
                                )}
                                <div className="sm:col-span-2 font-mono text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
                                  {lesson.standardsTag} · {lesson.difficulty}
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="shrink-0 md:pt-0.5">
                            <button
                              type="button"
                              onClick={() => onOpenLesson(lesson.id)}
                              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                                done
                                  ? 'border border-[#0F766E]/40 bg-[#0F766E]/10 text-[#0F766E] hover:bg-[#0F766E]/15 dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]'
                                  : isCurrent || inProgress
                                    ? 'bg-[#C47A14] text-white hover:bg-[#B45309] dark:bg-[#F59E0B] dark:text-[#0B1623] dark:hover:bg-[#FBBF24]'
                                    : 'border border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]'
                              }`}
                            >
                              <span>
                                {done
                                  ? 'Review'
                                  : inProgress
                                    ? 'Resume'
                                    : isCurrent
                                      ? 'Start Next'
                                      : startLessonCta}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};
