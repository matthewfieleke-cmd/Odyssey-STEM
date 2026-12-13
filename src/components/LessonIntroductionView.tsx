import React from 'react';
import { BookMarked, Compass } from 'lucide-react';
import type { Lesson, SubjectMeta } from '../types/curriculum';
import type { LessonIntroductionData } from '../engine/lessonBriefing';
import { GroundZeroDiagram } from './GroundZeroDiagram';
import { RichText } from './Term';

interface LessonIntroductionViewProps {
  lesson: Lesson;
  subject: SubjectMeta;
  introduction: LessonIntroductionData;
  interactiveStepCount: number;
}

export const LessonIntroductionView: React.FC<LessonIntroductionViewProps> = ({
  lesson,
  subject,
  introduction,
  interactiveStepCount,
}) => {
  return (
    <article
      data-testid="lesson-intro-view"
      className="mx-auto max-w-3xl space-y-8 pb-6"
    >
      {/* Editorial Header */}
      <header className="space-y-2.5 border-b border-[#DDD5C5] pb-6 dark:border-[#243A52]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#42586E] dark:text-[#A5B8CB]">
          <span className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            {lesson.courseCode ? `${subject.name} · ${lesson.courseCode}` : subject.name}
          </span>
          {lesson.badgeLabel && lesson.badgeLabel !== lesson.courseCode && (
            <>
              <span aria-hidden="true">·</span>
              <span
                data-testid="explorer-pill-badge"
                className="font-semibold text-[#B45309] dark:text-[#FBBF24]"
              >
                {lesson.badgeLabel}
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>Introduction</span>
        </div>

        <h1 className="font-display text-2xl font-bold tracking-tight text-[#10253A] text-balance sm:text-[2.05rem] sm:leading-[1.18] dark:text-[#F3EFE6]">
          <RichText text={lesson.title} />
        </h1>

        <div className="space-y-1 pt-0.5 text-xs tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>{lesson.durationMinutes} min</span>
            <span aria-hidden="true">·</span>
            <span>
              {interactiveStepCount} interactive{' '}
              {interactiveStepCount === 1 ? 'step' : 'steps'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{lesson.difficulty}</span>
          </div>
          {introduction.prerequisiteSummary && (
            <p className="text-[#42586E]/90 dark:text-[#A5B8CB]">
              <span className="font-medium text-[#10253A]/80 dark:text-[#F3EFE6]/85">
                Builds on:{' '}
              </span>
              {introduction.prerequisiteSummary}
            </p>
          )}
        </div>
      </header>

      {/* Two Foundational Paragraphs Explaining the Topic & Basics */}
      <section aria-labelledby="intro-basics-heading" className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
          <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <h2 id="intro-basics-heading" className="font-mono tracking-wide">
            Topic Overview &amp; Foundations
          </h2>
        </div>

        <div
          data-testid="lesson-intro-paragraphs"
          className="max-w-[68ch] space-y-4 text-[15.5px] leading-[1.72] text-[#10253A]/92 sm:text-base dark:text-[#E8E4DB]"
        >
          {introduction.paragraphs.map((paragraph, idx) => (
            <p key={idx}>
              <RichText text={paragraph} />
            </p>
          ))}
        </div>

        {introduction.groundZeroDiagram && (
          <div className="pt-2" data-testid="ground-zero-card">
            <GroundZeroDiagram
              diagramId={introduction.groundZeroDiagram.diagramId}
              accentColor="#0F766E"
              caption={introduction.groundZeroDiagram.caption}
            />
          </div>
        )}
      </section>

      {/* Important Concepts Introduced in This Lesson */}
      <section aria-labelledby="intro-concepts-heading" className="space-y-3.5">
        <h2
          id="intro-concepts-heading"
          className="font-display text-lg font-bold text-[#10253A] dark:text-[#F3EFE6]"
        >
          Important Concepts in This Lesson
        </h2>

        <ol
          data-testid="lesson-intro-concepts"
          className="grid gap-x-8 gap-y-4 border-t border-[#DDD5C5] pt-4 sm:grid-cols-2 dark:border-[#243A52]"
        >
          {introduction.importantConcepts.map((concept) => (
            <li key={concept.indexLabel} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]"
              >
                {concept.indexLabel}
              </span>
              <div className="min-w-0 space-y-1">
                {concept.heading ? (
                  <>
                    <h3 className="text-sm font-semibold leading-snug text-[#10253A] dark:text-[#F3EFE6]">
                      <RichText text={concept.heading} />
                    </h3>
                    <p className="text-xs leading-relaxed text-[#42586E] sm:text-[13px] dark:text-[#CBD5E1]">
                      <RichText text={concept.description} />
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-medium leading-relaxed text-[#10253A] dark:text-[#F3EFE6]">
                    <RichText text={concept.description} />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Key Terms Explained Clearly */}
      <section aria-labelledby="intro-terms-heading" className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookMarked
              className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
              aria-hidden="true"
            />
            <h2
              id="intro-terms-heading"
              className="font-display text-lg font-bold text-[#10253A] dark:text-[#F3EFE6]"
            >
              Key Terms Used in This Lesson
            </h2>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
            {introduction.keyTerms.length} terms · available on every step
          </span>
        </div>

        <dl
          data-testid="lesson-intro-key-terms"
          className="grid divide-y divide-[#E5DFD2] rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] sm:grid-cols-2 sm:divide-y-0 dark:divide-[#1D3045] dark:border-[#243A52] dark:bg-[#122234]"
        >
          {introduction.keyTerms.map((term, idx) => {
            const isRightCol = idx % 2 === 1;
            const isSecondRowOrLater = idx >= 2;
            return (
              <div
                key={term.id}
                className={`p-4 sm:p-5 ${
                  isRightCol ? 'sm:border-l sm:border-[#E5DFD2] dark:sm:border-[#1D3045]' : ''
                } ${
                  isSecondRowOrLater
                    ? 'sm:border-t sm:border-[#E5DFD2] dark:sm:border-[#1D3045]'
                    : ''
                }`}
              >
                <dt className="font-display text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {term.term}
                </dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-[#42586E] sm:text-[13px] dark:text-[#CBD5E1]">
                  <RichText text={term.definition} />
                  {term.analogy && (
                    <span className="mt-1.5 block text-[12px] text-[#42586E]/90 dark:text-[#A5B8CB]">
                      <strong className="font-semibold text-[#10253A]/85 dark:text-[#F3EFE6]/90">
                        Intuition:{' '}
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
    </article>
  );
};
