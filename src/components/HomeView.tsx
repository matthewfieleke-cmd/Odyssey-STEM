import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import {
  getSubjectAllLessons,
  getSubjectSubtopics,
} from '../data/subjectCatalog';
import { getResumeLessonState } from '../engine/progress';
import type { SubjectId, UserProgress } from '../types/curriculum';
import type { RectBox } from '../engine/birdFlightMath';
import { FlightSoundToggle, OdysseyWordmark } from './OdysseyBrand';
import { SpatialCanopy, getSpatialCardVars } from './SpatialCanopy';
import { SubjectIllustration } from './SubjectIllustration';

interface HomeViewProps {
  progress: UserProgress;
  onOpenSubject: (subjectId: SubjectId, cardRect?: RectBox) => void;
  onOpenConnections: () => void;
  onScoutFlight?: () => void;
  perchEmpty?: boolean;
  launchingSubjectId?: SubjectId | null;
  soundMuted: boolean;
  onToggleSound: () => void;
}

/**
 * Zero-scroll, mobile-first Living Home Screen:
 * Pairs Odie's live naturalistic 3D perch in the header with all 8 subjects inside
 * a concave 3D spatial canopy featuring subtle living scientific field-atlas plates.
 */
export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onOpenSubject,
  onOpenConnections,
  onScoutFlight,
  perchEmpty = false,
  launchingSubjectId = null,
  soundMuted,
  onToggleSound,
}) => {
  const [perkNonce, setPerkNonce] = useState(0);
  const lastHoverPerkRef = useRef(0);

  const resumeState = useMemo(
    () => getResumeLessonState(progress, ALL_LESSONS),
    [progress]
  );
  const activeSubjectId: SubjectId | null =
    resumeState.kind !== 'new' ? resumeState.lesson.subjectId : null;

  const handleOdieClick = useCallback(() => {
    if (perchEmpty) return;
    onScoutFlight?.();
  }, [onScoutFlight, perchEmpty]);

  const handleOdieHover = useCallback(() => {
    if (perchEmpty) return;
    const now = Date.now();
    if (now - lastHoverPerkRef.current < 900) return;
    lastHoverPerkRef.current = now;
    setPerkNonce((n) => n + 1);
  }, [perchEmpty]);

  return (
    <div
      data-testid="home-view"
      className="odyssey-spatial-room flex h-dvh w-full flex-col overflow-hidden bg-[#F4ECE0] text-[#16364E]"
    >
      {/* Live 3D Odie Perch Header with Balanced Quiet Sound Toggle */}
      <header className="relative z-20 shrink-0 overflow-visible border-b border-[#DFD4C2] bg-[#F4ECE0] pt-safe">
        <div className="mx-auto grid h-14 max-w-5xl grid-cols-[44px_1fr_44px] items-center overflow-visible px-3 sm:h-16 sm:px-6">
          <div aria-hidden="true" />
          <div className="flex justify-center overflow-visible">
            <OdysseyWordmark
              className="text-[1.5rem] sm:text-[1.75rem]"
              mascotClassName="h-9 w-9 sm:h-10 sm:w-10"
              mascotPerched={!perchEmpty}
              isActivePerch
              mascotPerkNonce={perkNonce}
              onMascotClick={handleOdieClick}
              onMascotHover={handleOdieHover}
              mascotAriaLabel="Fly Odie across Home"
            />
          </div>
          <div className="flex justify-end">
            <FlightSoundToggle muted={soundMuted} onToggle={onToggleSound} />
          </div>
        </div>
      </header>

      {/* 8 Subject Cards in a Living 3D Concave Spatial Canopy (2 Columns x 4 Rows, Zero Scroll) */}
      <main
        id="main-content"
        aria-label="Subjects"
        className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3 pt-2 pb-2.5 sm:px-6 sm:pt-3 sm:pb-4 pb-safe"
      >
        {/* Slim Workspace Mode Switch: Standard vs. Interdisciplinary Connections */}
        <div className="mb-2 flex shrink-0 items-center justify-between gap-3 sm:mb-2.5">
          <div
            role="group"
            aria-label="Organization Mode"
            className="mx-auto flex items-center gap-1 rounded-xl border border-[#D4C6B0] bg-[#EAE0CE]/80 p-1 sm:mx-0"
          >
            <button
              type="button"
              data-testid="mode-switch-standard"
              aria-current="page"
              className="min-h-[32px] shrink-0 rounded-lg bg-[#FBF7F0] px-3 py-1 text-xs font-semibold whitespace-nowrap text-[#16364E] shadow-xs sm:px-3.5"
            >
              Standard
            </button>
            <button
              type="button"
              data-testid="mode-switch-connections"
              onClick={onOpenConnections}
              className="min-h-[32px] shrink-0 rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap text-[#355064] transition-colors hover:bg-[#FBF7F0]/70 hover:text-[#16364E] sm:px-3.5"
            >
              Interdisciplinary Connections
            </button>
          </div>

          <p className="hidden font-mono text-xs whitespace-nowrap text-[#546B7B] tabular-nums sm:block">
            8 disciplines · 60 topics · 424 labs
          </p>
        </div>

        <SpatialCanopy
          data-testid="subject-grid"
          className="grid min-h-0 flex-1 grid-cols-2 grid-rows-4 gap-2 sm:gap-3 lg:gap-3.5"
        >
          {SUBJECTS.map((subject, idx) => {
            const subtopics = getSubjectSubtopics(subject.id);
            const lessons = getSubjectAllLessons(subject.id);
            const completedCount = lessons.filter((l) =>
              Boolean(progress.lessons[l.id]?.completed)
            ).length;
            const totalCount = lessons.length;
            const pct =
              totalCount > 0
                ? Math.round((completedCount / totalCount) * 100)
                : 0;
            const isAllDone = totalCount > 0 && completedCount === totalCount;
            const isActive = activeSubjectId === subject.id;
            const isLaunching = launchingSubjectId === subject.id;

            const colNorm = idx % 2 === 0 ? -1 : 1;
            const rowIndex = Math.floor(idx / 2);
            const rowNorm = (rowIndex / 3) * 2 - 1;
            const spatialVars = getSpatialCardVars(colNorm, rowNorm, idx);

            return (
              <button
                key={subject.id}
                type="button"
                data-testid={`subject-card-${subject.id}`}
                style={spatialVars}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  onOpenSubject(subject.id, {
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                  });
                }}
                className="odyssey-vr-hit group flex h-full min-h-0 w-full rounded-2xl text-left"
              >
                <div className="odyssey-vr-float-layer flex h-full min-h-0 w-full">
                  <div
                    className={`odyssey-vr-card flex h-full min-h-0 w-full flex-col justify-between overflow-hidden rounded-2xl border p-2.5 sm:p-4 md:flex-row md:items-center md:gap-4 ${
                      isLaunching
                        ? 'odyssey-vr-card-active border-[#D95826] bg-[#FBECE5] ring-2 ring-[#D95826]/35'
                        : isActive
                          ? 'odyssey-vr-card-active border-[#D95826]/80 bg-[#FBF7F0]'
                          : 'border-[#D4C6B0] bg-[#FBF7F0] group-hover:border-[#225D58]'
                    }`}
                  >
                    {/* Living Field-Atlas Subject Illustration (Top on mobile, Right on desktop) */}
                    <div className="odyssey-vr-card-depth flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-[#F1E8D8]/85 px-2 py-1 text-[#16364E] md:order-2 md:h-full md:w-[40%] md:flex-none md:px-2.5">
                      <SubjectIllustration
                        subjectId={subject.id}
                        className="h-full max-h-[68px] w-full object-contain sm:max-h-[84px] md:max-h-[96px]"
                      />
                    </div>

                    {/* Subject Title, Quiet Unboxed Metadata & Progress Track */}
                    <div className="odyssey-vr-card-depth mt-2 flex shrink-0 flex-col justify-between md:order-1 md:mt-0 md:h-full md:min-w-0 md:flex-1">
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <h2 className="font-display text-[13.5px] font-bold leading-tight text-[#16364E] transition-colors group-hover:text-[#225D58] sm:text-base lg:text-[1.125rem]">
                            {subject.name}
                          </h2>
                          {isAllDone && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[#225D58]"
                              aria-label="Completed"
                            />
                          )}
                        </div>

                        <p className="mt-0.5 hidden text-xs leading-snug text-[#476072] line-clamp-2 md:block">
                          {subject.tagline}
                        </p>

                        <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-mono tabular-nums text-[#476072] sm:mt-1 sm:text-xs">
                          <span className="truncate">
                            {completedCount > 0
                              ? `${completedCount}/${totalCount} done`
                              : isActive
                                ? `${totalCount} labs`
                                : `${subtopics.length} topics · ${totalCount} labs`}
                          </span>
                          {isActive && !isAllDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="shrink-0 font-sans font-semibold text-[#B84316]">
                                Active
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Slim Mascot-Sage / Spruce / Vermilion Progress Track */}
                      <div
                        aria-hidden="true"
                        className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#E3D8C5] sm:mt-2"
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isActive ? 'bg-[#D95826]' : 'bg-[#225D58]'
                          }`}
                          style={{ width: `${Math.max(pct, isActive ? 8 : 0)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </SpatialCanopy>
      </main>
    </div>
  );
};
