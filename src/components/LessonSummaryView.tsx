import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  Telescope,
} from 'lucide-react';
import type { Lesson, SubjectMeta } from '../types/curriculum';
import type { LessonSummaryData } from '../engine/lessonBriefing';
import { getSubjectById } from '../data/subjects';
import { SubjectIcon } from './SubjectIcon';
import { MathText, RichText } from './Term';

interface LessonSummaryViewProps {
  lesson: Lesson;
  subject: SubjectMeta;
  summary: LessonSummaryData;
  interactiveStepCount: number;
  firstTryCorrectCount: number;
  totalQuizCount: number;
  seminarMode?: boolean;
  nextLesson?: Lesson | null;
  onNavigateLesson: (lessonId: string) => void;
}

export const LessonSummaryView: React.FC<LessonSummaryViewProps> = ({
  lesson,
  subject,
  summary,
  interactiveStepCount,
  firstTryCorrectCount,
  totalQuizCount,
  seminarMode = false,
  nextLesson = null,
  onNavigateLesson,
}) => {
  const xpEarned = 100 + firstTryCorrectCount * 15;
  const [showFormalDepth, setShowFormalDepth] = useState<boolean>(seminarMode);

  useEffect(() => {
    setShowFormalDepth(seminarMode);
  }, [seminarMode, lesson.id]);

  return (
    <article
      data-testid="lesson-complete-view"
      className="mx-auto max-w-3xl space-y-11 pb-10"
    >
      {/* Chapter 1: Editorial Header & The Big Idea in Plain Words */}
      <header className="space-y-6 border-b border-[#DDD5C5] pb-8 dark:border-[#243A52]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#42586E] dark:text-[#A5B8CB]">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Lesson Summary · {subject.name}
                {lesson.courseCode ? ` · ${lesson.courseCode}` : ''}
              </span>
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10253A] text-balance sm:text-[2.1rem] sm:leading-[1.18] dark:text-[#F3EFE6]">
            <RichText text={lesson.title} />
          </h1>

          {/* Quiet, unboxed tabular progress ledger */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
            <span className="whitespace-nowrap">
              <strong className="font-mono font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                {interactiveStepCount}/{interactiveStepCount}
              </strong>{' '}
              steps
            </span>
            {totalQuizCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">
                  <strong className="font-mono font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                    {firstTryCorrectCount}/{totalQuizCount}
                  </strong>{' '}
                  first-try
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              +{xpEarned} XP
            </span>
          </div>
        </div>

        {/* The Big Idea — Explained Clearly in Plain Words */}
        <div
          data-testid="summary-big-idea"
          className="space-y-4 pt-1"
        >
          <div className="font-mono text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            The Big Idea — In Plain Words
          </div>
          <div
            data-testid="summary-central-resolution"
            className="max-w-[64ch] space-y-4 text-[16px] leading-[1.78] text-[#10253A] sm:text-[16.5px] dark:text-[#EAE6DD]"
          >
            {summary.bigIdeaParagraphs.map((para, idx) => (
              <p key={idx}>
                <RichText text={para} />
              </p>
            ))}
          </div>
        </div>
      </header>

      {/* Chapter 2: Underlying Principles You Now Understand */}
      <section aria-labelledby="summary-concepts-heading" className="space-y-4">
        <div className="space-y-1">
          <h2
            id="summary-concepts-heading"
            className="font-display text-xl font-bold tracking-tight text-[#10253A] sm:text-[1.4rem] dark:text-[#F3EFE6]"
          >
            Underlying Principles You Now Understand
          </h2>
          <p className="text-sm text-[#42586E] dark:text-[#A5B8CB]">
            The core ideas that hold this topic together—stated simply so they stick.
          </p>
        </div>

        <ol
          data-testid="summary-detailed-concepts"
          className="divide-y divide-[#E3DCCE] border-y border-[#DDD5C5] dark:divide-[#1F344B] dark:border-[#243A52]"
        >
          {summary.detailedConcepts.map((concept, idx) => (
            <li key={idx} className="flex items-start gap-4 py-5">
              <span
                aria-hidden="true"
                className="mt-1 font-mono text-xs font-bold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]"
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 space-y-1.5">
                {concept.heading ? (
                  <>
                    <h3 className="font-display text-[17px] font-bold leading-snug text-[#10253A] dark:text-[#F3EFE6]">
                      <RichText text={concept.heading} />
                    </h3>
                    <p className="max-w-[62ch] text-[15px] leading-[1.74] text-[#354B61] dark:text-[#D5DFE9]">
                      <RichText text={concept.explanation} />
                    </p>
                  </>
                ) : (
                  <p className="max-w-[62ch] text-[15.5px] leading-[1.74] text-[#10253A] dark:text-[#EAE6DD]">
                    <RichText text={concept.explanation} />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Chapter 3: The Principle in Words & Symbols (+ Expandable PhD Precision) */}
      {(summary.coreFormulation || summary.formalFormulation) && (
        <section aria-labelledby="summary-formulation-heading" className="space-y-4">
          <h2
            id="summary-formulation-heading"
            className="font-display text-xl font-bold tracking-tight text-[#10253A] sm:text-[1.4rem] dark:text-[#F3EFE6]"
          >
            In Plain Words &amp; Symbols
          </h2>

          {summary.coreFormulation && (
            <div
              data-testid="summary-core-formula"
              className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 sm:p-7 space-y-4 dark:border-[#243A52] dark:bg-[#122234]"
            >
              <div className="space-y-1.5">
                <div className="font-mono text-[11px] font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                  What the Relationship Says in Words
                </div>
                <p className="max-w-[62ch] text-[15.5px] leading-[1.74] text-[#10253A] dark:text-[#EAE6DD]">
                  <RichText text={summary.coreFormulation.inPlainWords} />
                </p>
              </div>

              <div className="rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] px-5 py-4 text-center dark:border-[#1D3045] dark:bg-[#0B1623]">
                <div className="overflow-x-auto font-mono text-base font-semibold tracking-tight text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
                  <MathText text={summary.coreFormulation.equation} />
                </div>
              </div>
            </div>
          )}

          {/* Collapsible PhD-Level Formal Precision & Boundaries (auto-open in Seminar Mode) */}
          {summary.formalFormulation && (
            <div
              data-testid="summary-formal-formulation"
              className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] dark:border-[#243A52] dark:bg-[#122234]"
            >
              <button
                type="button"
                data-testid="summary-formal-toggle"
                aria-expanded={showFormalDepth}
                onClick={() => setShowFormalDepth((prev) => !prev)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl px-5 py-4 text-left transition-colors hover:bg-[#EFE9DC]/60 sm:px-6 dark:hover:bg-[#182C42]"
              >
                <span className="flex items-start gap-2.5 min-w-0">
                  <GraduationCap
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C47A14] dark:text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block font-mono text-[11px] font-semibold text-[#C47A14] dark:text-[#F59E0B]">
                      Go Deeper · Formal Precision &amp; Where This Model Breaks Down
                    </span>
                    <span className="mt-0.5 block font-display text-sm font-bold text-[#10253A] sm:text-base dark:text-[#F3EFE6]">
                      <RichText text={summary.formalFormulation.title} />
                    </span>
                  </span>
                </span>
                {showFormalDepth ? (
                  <ChevronUp
                    className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]"
                    aria-hidden="true"
                  />
                )}
              </button>

              {showFormalDepth && (
                <div className="space-y-4 border-t border-[#E5DFD2] px-5 py-5 sm:px-6 dark:border-[#1D3045]">
                  {summary.formalFormulation.formula && (
                    <div className="overflow-x-auto rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] px-4 py-3 font-mono text-xs font-semibold text-[#10253A] sm:text-[13px] dark:border-[#1D3045] dark:bg-[#0B1623] dark:text-[#F3EFE6]">
                      <MathText text={summary.formalFormulation.formula} />
                    </div>
                  )}

                  <p className="max-w-[64ch] text-[15px] leading-[1.76] text-[#354B61] dark:text-[#D5DFE9]">
                    <RichText text={summary.formalFormulation.body} />
                  </p>

                  {summary.formalFormulation.regimeOfValidity && (
                    <div className="border-t border-[#E5DFD2] pt-3.5 text-sm leading-[1.7] text-[#354B61] dark:border-[#1D3045] dark:text-[#CBD5E1]">
                      <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                        Assumptions &amp; Regime of Validity:{' '}
                      </strong>
                      <RichText text={summary.formalFormulation.regimeOfValidity} />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Chapter 4: Key Terms Reference */}
      {summary.keyTerms.length > 0 && (
        <section aria-labelledby="summary-terms-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <BookMarked
              className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
              aria-hidden="true"
            />
            <h2
              id="summary-terms-heading"
              className="font-display text-xl font-bold tracking-tight text-[#10253A] sm:text-[1.4rem] dark:text-[#F3EFE6]"
            >
              Key Terms Reference
            </h2>
          </div>

          <dl
            data-testid="summary-key-terms"
            className="grid divide-y divide-[#E5DFD2] rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] sm:grid-cols-2 sm:divide-y-0 dark:divide-[#1D3045] dark:border-[#243A52] dark:bg-[#122234]"
          >
            {summary.keyTerms.map((term, idx) => {
              const isRightCol = idx % 2 === 1;
              const isSecondRowOrLater = idx >= 2;
              return (
                <div
                  key={term.id}
                  className={`p-5 ${
                    isRightCol ? 'sm:border-l sm:border-[#E5DFD2] dark:sm:border-[#1D3045]' : ''
                  } ${
                    isSecondRowOrLater
                      ? 'sm:border-t sm:border-[#E5DFD2] dark:sm:border-[#1D3045]'
                      : ''
                  }`}
                >
                  <dt className="font-display text-[15px] font-bold text-[#10253A] dark:text-[#F3EFE6]">
                    {term.term}
                  </dt>
                  <dd className="mt-1.5 text-[13.5px] leading-[1.68] text-[#354B61] dark:text-[#CBD5E1]">
                    <RichText text={term.definition} />
                    {term.analogy && (
                      <span className="mt-2 block text-[12.5px] leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                        <strong className="font-semibold text-[#10253A]/85 dark:text-[#F3EFE6]/90">
                          Everyday picture:{' '}
                        </strong>
                        {term.analogy}
                      </span>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}

      {/* Chapter 5: Where Curiosity Leads Next (Open Question, Real-World Lens & Next Horizon) */}
      <section
        aria-labelledby="summary-curiosity-heading"
        data-testid="summary-curiosity-spark"
        className="space-y-5"
      >
        <div className="flex items-center gap-2">
          <Telescope
            className="h-4 w-4 shrink-0 text-[#C47A14] dark:text-[#F59E0B]"
            aria-hidden="true"
          />
          <h2
            id="summary-curiosity-heading"
            className="font-display text-xl font-bold tracking-tight text-[#10253A] sm:text-[1.4rem] dark:text-[#F3EFE6]"
          >
            Where Curiosity Leads Next
          </h2>
        </div>

        <div className="rounded-2xl border border-[#C47A14]/35 bg-[#FEF9F0] p-6 sm:p-7 space-y-4 dark:border-[#F59E0B]/35 dark:bg-[#172638]">
          <div className="font-mono text-[11px] font-semibold tracking-wide text-[#B45309] dark:text-[#FBBF24]">
            {summary.curiositySpark.kicker}
          </div>

          <h3 className="font-display text-lg font-bold leading-snug text-[#10253A] text-balance sm:text-[1.25rem] dark:text-[#F3EFE6]">
            <RichText text={summary.curiositySpark.question} />
          </h3>

          <p className="max-w-[64ch] text-[15px] leading-[1.76] text-[#354B61] dark:text-[#D5DFE9]">
            <RichText text={summary.curiositySpark.explorationNote} />
          </p>

          <div className="border-t border-[#E6D9C0] pt-4 dark:border-[#243A52]">
            <div className="font-mono text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              Notice It Beyond This Lesson
            </div>
            <p className="mt-1.5 max-w-[64ch] text-[14.5px] leading-[1.72] text-[#10253A]/90 dark:text-[#EAE6DD]">
              <RichText text={summary.curiositySpark.realWorldLens} />
            </p>
          </div>
        </div>

        {/* Next Sequential Lesson Invitation */}
        {nextLesson && (
          <div
            data-testid="summary-next-lesson-preview"
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 sm:flex-row sm:items-center sm:p-6 dark:border-[#243A52] dark:bg-[#122234]"
          >
            <div className="space-y-1 min-w-0">
              <div className="font-mono text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                Up Next in {subject.name}
                {nextLesson.courseCode ? ` · ${nextLesson.courseCode}` : ''}
              </div>
              <h3 className="font-display text-base font-bold text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
                <RichText text={nextLesson.title} />
              </h3>
              <p className="max-w-[56ch] text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                <RichText text={nextLesson.subtitle} />
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateLesson(nextLesson.id)}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap sm:self-center sm:text-sm dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
            >
              <span>Explore Next</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Primary Evidence & Scholarly Archives (when available on the lesson) */}
      {summary.howWeKnow && (
        <section
          aria-labelledby="summary-evidence-heading"
          className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 space-y-4 dark:border-[#243A52] dark:bg-[#122234]"
        >
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#C47A14] dark:text-[#F59E0B]">
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h2 id="summary-evidence-heading">
              How We Know · {summary.howWeKnow.dataLabel}
            </h2>
          </div>

          <p className="max-w-[64ch] text-[15px] leading-[1.74] text-[#10253A] dark:text-[#EAE6DD]">
            {summary.howWeKnow.whatItEstablishes}
          </p>

          {summary.howWeKnow.analogyLimit && (
            <div className="border-t border-[#E5DFD2] pt-3.5 text-sm leading-relaxed text-[#354B61] dark:border-[#1D3045] dark:text-[#CBD5E1]">
              <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                Where common analogies break down:{' '}
              </strong>
              {summary.howWeKnow.analogyLimit}
            </div>
          )}

          {summary.howWeKnow.sources.length > 0 && (
            <div className="border-t border-[#E5DFD2] pt-3.5 space-y-2 dark:border-[#1D3045]">
              <div className="font-mono text-[11px] font-semibold text-[#42586E] dark:text-[#A5B8CB]">
                Primary Sources &amp; Further Reading
              </div>
              <ul className="space-y-1.5 text-xs">
                {summary.howWeKnow.sources.map((src, idx) => (
                  <li key={idx}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#0F766E] underline-offset-2 hover:underline dark:text-[#2DD4BF]"
                    >
                      <span>{src.citation}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                    <span className="ml-1.5 text-[11px] text-[#42586E] dark:text-[#94A3B8]">
                      — {src.institutionOrJournal}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Cross-Disciplinary Connections Across Odyssey */}
      {lesson.connections.length > 0 && (
        <section
          aria-labelledby="summary-connections-heading"
          className="space-y-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Compass
                className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]"
                aria-hidden="true"
              />
              <h2
                id="summary-connections-heading"
                className="font-display text-xl font-bold tracking-tight text-[#10253A] sm:text-[1.4rem] dark:text-[#F3EFE6]"
              >
                How This Connects Across Odyssey
              </h2>
            </div>
            <p className="text-sm text-[#42586E] dark:text-[#A5B8CB]">
              Follow the exact same underlying principle into neighboring disciplines and deeper scales of Big History.
            </p>
          </div>

          <div className="divide-y divide-[#E3DCCE] rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] px-5 sm:px-6 dark:divide-[#1D3045] dark:border-[#243A52] dark:bg-[#122234]">
            {lesson.connections.map((conn, idx) => {
              const targetSub = getSubjectById(conn.targetSubjectId);
              if (!targetSub) return null;
              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] text-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#2DD4BF]">
                      <SubjectIcon subjectId={targetSub.id} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
                        <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                          {targetSub.name}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{conn.targetConcept}</span>
                      </div>
                      <h3 className="mt-0.5 font-display text-[15px] font-bold text-[#10253A] dark:text-[#F3EFE6]">
                        {conn.bridgeTitle}
                      </h3>
                      <p className="mt-1 max-w-[58ch] text-sm leading-relaxed text-[#354B61] dark:text-[#CBD5E1]">
                        <RichText text={conn.explanation} />
                      </p>
                    </div>
                  </div>

                  {conn.targetLessonId && (
                    <button
                      type="button"
                      onClick={() => onNavigateLesson(conn.targetLessonId!)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-lg border border-[#DDD5C5] bg-[#F6F2E9] px-3.5 py-1.5 text-xs font-semibold text-[#10253A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] whitespace-nowrap shrink-0 sm:self-center dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
                    >
                      <span>Explore</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
};
