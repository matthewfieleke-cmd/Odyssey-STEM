import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  RotateCcw,
  Telescope,
  XCircle,
} from 'lucide-react';
import type { Lesson, LessonProgressRecord, SubjectId } from '../types/curriculum';
import { getSubjectById } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import { getExploreGoal } from '../data/exploreGoals';
import { getNextLessonInSequence } from '../engine/progress';
import { evaluateMathInput, type MathInputEvaluation } from '../engine/mathEquivalence';
import {
  applyKeypadAction,
  buildUnitOptions,
  evaluateCalculatorExpression,
  previewCalculatorResult,
  type KeypadAction,
} from '../engine/mathKeypadModel';
import { buildLessonBriefing } from '../engine/lessonBriefing';
import {
  buildLessonSlides,
  getInitialSlideIndex,
  getStepIndexForSlide,
} from '../engine/lessonSlides';
import { WidgetRenderer } from './widgets/WidgetRenderer';
import { GroundZeroDiagram } from './GroundZeroDiagram';
import { MathKeypad } from './MathKeypad';
import { NoScrollSlideViewport } from './NoScrollSlideViewport';
import { PagedSheetModal } from './PagedSheetModal';
import { SubjectIcon } from './SubjectIcon';
import { MathText, RichText } from './Term';
import { OdysseyMascot } from './OdysseyBrand';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { useTvSpatialNavigation } from '../hooks/useTvSpatialNavigation';

interface LessonPlayerProps {
  lesson: Lesson;
  savedProgress?: LessonProgressRecord;
  teacherMode?: boolean;
  onExit: (subjectId: SubjectId) => void;
  onGoHome?: () => void;
  perchEmpty?: boolean;
  onNavigateLesson: (lessonId: string) => void;
  onStepReached: (lessonId: string, stepIndex: number) => void;
  onLessonComplete: (
    lessonId: string,
    firstTryCorrect: number,
    totalQuestions: number,
    totalSteps: number
  ) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

type SheetKind = 'terms' | 'principles' | 'deeper' | 'evidence' | 'connections' | 'feedback' | null;

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  savedProgress,
  onExit,
  onGoHome,
  perchEmpty = false,
  onNavigateLesson,
  onStepReached,
  onLessonComplete,
}) => {
  const subject = getSubjectById(lesson.subjectId)!;
  const { isMobileLandscape } = useMobileViewport();

  const briefing = useMemo(
    () => buildLessonBriefing(lesson, subject),
    [lesson, subject]
  );

  const slides = useMemo(
    () => buildLessonSlides(lesson, briefing),
    [lesson, briefing]
  );

  const initialSlideIdx = useMemo(
    () => getInitialSlideIndex(slides, savedProgress),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lesson.id]
  );

  const [slideIdx, setSlideIdx] = useState<number>(initialSlideIdx);
  const [highestSlideIdx, setHighestSlideIdx] = useState<number>(
    Math.max(initialSlideIdx, savedProgress?.completed ? slides.length - 1 : 0)
  );
  const [navDirection, setNavDirection] = useState<'forward' | 'backward'>('forward');

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedOptionId, setSubmittedOptionId] = useState<string | null>(null);
  const [solvedStepIds, setSolvedStepIds] = useState<Record<string, boolean>>({});
  const [attemptedStepIds, setAttemptedStepIds] = useState<Record<string, boolean>>({});
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [lessonCompletedRecorded, setLessonCompletedRecorded] = useState<boolean>(
    Boolean(savedProgress?.completed)
  );

  const [mathInputValue, setMathInputValue] = useState('');
  const [selectedMathUnit, setSelectedMathUnit] = useState<string | null>(null);
  const [mathCalcTrace, setMathCalcTrace] = useState<string | null>(null);
  const [mathInputEval, setMathInputEval] = useState<MathInputEvaluation | null>(null);
  const [showMathHint, setShowMathHint] = useState(false);

  const [activeSheet, setActiveSheet] = useState<SheetKind>(null);

  const nextSequentialLesson = useMemo(
    () => getNextLessonInSequence(lesson, ALL_LESSONS),
    [lesson]
  );

  // Reset all state cleanly when opening a different lesson
  useEffect(() => {
    const freshSlides = buildLessonSlides(lesson, briefing);
    const restored = getInitialSlideIndex(freshSlides, savedProgress);
    setSlideIdx(restored);
    setHighestSlideIdx(
      Math.max(restored, savedProgress?.completed ? freshSlides.length - 1 : 0)
    );
    setNavDirection('forward');
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setSolvedStepIds({});
    setAttemptedStepIds({});
    setFirstTryCorrectCount(0);
    setLessonCompletedRecorded(Boolean(savedProgress?.completed));
    setMathInputValue('');
    setSelectedMathUnit(null);
    setMathCalcTrace(null);
    setMathInputEval(null);
    setShowMathHint(false);
    setActiveSheet(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const activeSlide = slides[slideIdx] ?? slides[0];
  const totalSlides = slides.length;

  const currentStep =
    activeSlide.phase === 'step' ? lesson.steps[activeSlide.stepIndex] : null;
  const activeStepGuide =
    activeSlide.phase === 'step'
      ? briefing.introduction.stepGuides[activeSlide.stepIndex] ?? null
      : null;

  const totalQuizCount = useMemo(
    () => lesson.steps.filter((s) => Boolean(s.quiz || s.mathInput)).length,
    [lesson.steps]
  );

  const interactiveStepCount = useMemo(
    () => lesson.steps.length - (lesson.steps[0]?.groundZero ? 1 : 0),
    [lesson.steps]
  );

  // Persist underlying lesson step progress
  useEffect(() => {
    const persistedStepIndex = getStepIndexForSlide(activeSlide, lesson.steps.length);
    onStepReached(lesson.id, persistedStepIndex);
  }, [lesson.id, lesson.steps.length, activeSlide, onStepReached]);

  const isCheckSlide = activeSlide.kind === 'step-check';
  const isCurrentStepSolved =
    !isCheckSlide || !currentStep || Boolean(solvedStepIds[currentStep.id]);

  const submittedOption =
    currentStep?.quiz?.options.find((o) => o.id === submittedOptionId) ?? null;

  const isLastSlide = slideIdx === totalSlides - 1;
  const isLastIntroSlide =
    activeSlide.phase === 'intro' && slides[slideIdx + 1]?.phase === 'step';
  const isLastStepBeforeSummary =
    activeSlide.phase === 'step' && slides[slideIdx + 1]?.phase === 'summary';

  const resetCheckInputs = () => {
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setMathInputValue('');
    setSelectedMathUnit(null);
    setMathCalcTrace(null);
    setMathInputEval(null);
    setShowMathHint(false);
    setActiveSheet(null);
  };

  const goToSlide = (targetIdx: number, direction: 'forward' | 'backward') => {
    const clamped = Math.max(0, Math.min(totalSlides - 1, targetIdx));
    setNavDirection(direction);
    setSlideIdx(clamped);
    setHighestSlideIdx((prev) => Math.max(prev, clamped));
    resetCheckInputs();

    if (slides[clamped]?.phase === 'summary' && !lessonCompletedRecorded) {
      setLessonCompletedRecorded(true);
      onLessonComplete(
        lesson.id,
        firstTryCorrectCount,
        totalQuizCount,
        lesson.steps.length
      );
    }
  };

  const handleAdvance = () => {
    if (slideIdx + 1 < totalSlides) {
      goToSlide(slideIdx + 1, 'forward');
    }
  };

  const handlePrevious = () => {
    if (slideIdx > 0) {
      goToSlide(slideIdx - 1, 'backward');
    }
  };

  const handleCheckAnswer = () => {
    if (!currentStep?.quiz || !selectedOptionId) return;
    const option = currentStep.quiz.options.find((o) => o.id === selectedOptionId);
    if (!option) return;

    setSubmittedOptionId(option.id);
    const alreadyAttempted = Boolean(attemptedStepIds[currentStep.id]);
    if (!alreadyAttempted) {
      setAttemptedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
      if (option.isCorrect) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    }
    if (option.isCorrect) {
      setSolvedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
    }
  };

  const activeUnitOptions = useMemo(
    () =>
      currentStep?.mathInput?.unitSuffix
        ? buildUnitOptions(
            currentStep.mathInput.unitSuffix,
            lesson.subjectId,
            `${lesson.id}-${currentStep.id}`
          )
        : [],
    [currentStep, lesson.id, lesson.subjectId]
  );

  const handleCheckMathInput = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentStep?.mathInput || !mathInputValue.trim()) return;
    const res = evaluateMathInput(mathInputValue, currentStep.mathInput, {
      selectedUnit: selectedMathUnit,
      requireUnit: Boolean(currentStep.mathInput.unitSuffix),
    });
    setMathInputEval(res);
    const alreadyAttempted = Boolean(attemptedStepIds[currentStep.id]);
    if (!alreadyAttempted) {
      setAttemptedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
      if (res.isCorrect) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    }
    if (res.isCorrect) {
      setSolvedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
    }
  };

  // Keyboard shortcuts: Alt+ArrowLeft / Alt+ArrowRight
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && slideIdx > 0) {
        e.preventDefault();
        goToSlide(slideIdx - 1, 'backward');
      } else if (
        e.key === 'ArrowRight' &&
        isCurrentStepSolved &&
        slideIdx + 1 < totalSlides
      ) {
        e.preventDefault();
        goToSlide(slideIdx + 1, 'forward');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIdx, isCurrentStepSolved, totalSlides]);

  const lessonContainerRef = useRef<HTMLDivElement | null>(null);

  useTvSpatialNavigation({
    containerRef: lessonContainerRef,
    onBack: () => {
      if (activeSheet) {
        setActiveSheet(null);
      } else if (slideIdx > 0) {
        handlePrevious();
      } else {
        onExit(lesson.subjectId);
      }
    },
    onPrevPage: () => {
      if (!activeSheet && slideIdx > 0) {
        handlePrevious();
      }
    },
    onNextPage: () => {
      if (!activeSheet && isCurrentStepSolved && slideIdx + 1 < totalSlides) {
        handleAdvance();
      }
    },
    focusResetKey: `${lesson.id}-${slideIdx}-${activeSheet ?? 'main'}`,
    preferredFocusSelector:
      '[role="dialog"] button, [data-testid="lesson-check-btn"], [data-testid="lesson-continue-btn"], [data-testid="lesson-start-btn"], [data-testid="next-lesson-btn"]',
  });

  const dockFeedback = useMemo(() => {
    if (!isCheckSlide) return null;
    if (submittedOption) {
      return {
        isCorrect: submittedOption.isCorrect,
        headline: submittedOption.isCorrect
          ? 'Insight Confirmed'
          : 'Check this idea — try another option',
        body: submittedOption.feedback,
      };
    }
    if (mathInputEval) {
      return {
        isCorrect: mathInputEval.isCorrect,
        headline: mathInputEval.isCorrect ? 'Verified' : 'Pause & try again',
        body: mathInputEval.feedback,
      };
    }
    return null;
  }, [isCheckSlide, submittedOption, mathInputEval]);

  const needsCheckAction = isCheckSlide && !isCurrentStepSolved;
  const canCheckAction = currentStep?.quiz
    ? Boolean(selectedOptionId)
    : currentStep?.mathInput
      ? Boolean(mathInputValue.trim())
      : false;

  const activeHowWeKnow = currentStep?.howWeKnow ?? lesson.howWeKnow;
  const activeProfessorNote = currentStep?.professorNote ?? null;
  const xpEarned = 100 + firstTryCorrectCount * 15;

  // Build paginated modal pages for optional sheets (Key Terms, Deeper, Evidence, Connections, Feedback)
  const sheetProps = useMemo(() => {
    if (activeSheet === 'terms') {
      const terms = briefing.introduction.keyTerms;
      const pages: React.ReactNode[] = [];
      for (let i = 0; i < terms.length; i += 2) {
        const pair = terms.slice(i, i + 2);
        pages.push(
          <dl
            key={i}
            className={`grid grid-cols-1 gap-3.5 ${
              pair.length > 1
                ? '[@media(max-height:500px)_and_(orientation:landscape)]:grid-cols-2 [@media(max-height:500px)_and_(orientation:landscape)]:gap-3'
                : ''
            }`}
          >
            {pair.map((term) => (
              <div
                key={term.id}
                className="rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/65 p-4 [@media(max-height:500px)_and_(orientation:landscape)]:p-3"
              >
                <dt className="font-display text-sm font-bold text-[#16364E]">
                  {term.term}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-[#476072] sm:text-sm [@media(max-height:500px)_and_(orientation:landscape)]:text-xs [@media(max-height:500px)_and_(orientation:landscape)]:leading-snug">
                  <RichText text={term.definition} />
                  {term.analogy && (
                    <span className="mt-1.5 block text-xs text-[#476072]">
                      <strong className="font-semibold text-[#16364E]">
                        Intuition:{' '}
                      </strong>
                      {term.analogy}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        );
      }
      return {
        title: 'Key Terms',
        kicker: lesson.title,
        pages,
        testId: 'step-key-terms-drawer',
      };
    }

    if (activeSheet === 'principles') {
      const principles = briefing.introduction.importantConcepts;
      const pages: React.ReactNode[] = [];
      for (let i = 0; i < principles.length; i += 2) {
        const chunk = principles.slice(i, i + 2);
        pages.push(
          <ol
            key={i}
            className={`grid grid-cols-1 gap-3 ${
              chunk.length > 1
                ? '[@media(max-height:500px)_and_(orientation:landscape)]:grid-cols-2'
                : ''
            }`}
          >
            {chunk.map((c) => (
              <li
                key={c.indexLabel}
                className="flex items-start gap-3 rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/70 p-3.5 [@media(max-height:500px)_and_(orientation:landscape)]:p-3"
              >
                <span className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#225D58]">
                  {c.indexLabel}
                </span>
                <div className="min-w-0 space-y-1">
                  {c.heading && (
                    <h3 className="font-display text-sm font-bold text-[#16364E]">
                      <RichText text={c.heading} />
                    </h3>
                  )}
                  <p className="text-xs leading-relaxed text-[#476072] sm:text-sm [@media(max-height:500px)_and_(orientation:landscape)]:text-xs [@media(max-height:500px)_and_(orientation:landscape)]:leading-snug">
                    <RichText text={c.description} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        );
      }
      return {
        title: 'Foundational Principles',
        kicker: lesson.title,
        pages,
        testId: 'principles-sheet-modal',
      };
    }

    if (activeSheet === 'deeper') {
      const note =
        activeSlide.phase === 'summary' && briefing.summary.formalFormulation
          ? {
              title: briefing.summary.formalFormulation.title,
              formula: briefing.summary.formalFormulation.formula,
              body: briefing.summary.formalFormulation.body,
              regime: briefing.summary.formalFormulation.regimeOfValidity,
            }
          : activeProfessorNote
            ? {
                title: activeProfessorNote.title,
                formula: activeProfessorNote.formula,
                body: activeProfessorNote.body,
                regime: activeProfessorNote.dimensionalOrEngineeringNote,
              }
            : null;

      if (!note) return null;
      const pages: React.ReactNode[] = [
        <div key="body" className="space-y-3">
          {note.formula && (
            <div className="overflow-x-auto rounded-xl border border-[#DFD4C2] bg-[#F4ECE0] px-4 py-3 font-mono text-xs font-semibold text-[#16364E] sm:text-sm">
              <MathText text={note.formula} />
            </div>
          )}
          <p className="text-sm leading-relaxed text-[#16364E]">
            <RichText text={note.body} />
          </p>
        </div>,
      ];
      if (note.regime) {
        pages.push(
          <div key="regime" className="space-y-2">
            <div className="font-mono text-xs font-semibold text-[#225D58]">
              Assumptions &amp; Regime of Validity
            </div>
            <p className="text-sm leading-relaxed text-[#16364E]">
              <RichText text={note.regime} />
            </p>
          </div>
        );
      }
      return {
        title: note.title,
        kicker: 'Formal Precision',
        pages,
        testId: 'deeper-sheet-modal',
      };
    }

    if (activeSheet === 'evidence' && activeHowWeKnow) {
      const pages: React.ReactNode[] = [
        <div key="establishes" className="space-y-3">
          <div className="font-mono text-xs font-semibold text-[#225D58]">
            What the evidence establishes
          </div>
          <p className="text-sm leading-relaxed text-[#16364E]">
            <RichText text={activeHowWeKnow.whatItEstablishes} />
          </p>
          {activeHowWeKnow.datingMethod && (
            <p className="border-t border-[#E1D6C3] pt-3 text-xs leading-relaxed text-[#476072]">
              <strong className="font-semibold text-[#16364E]">Method: </strong>
              <RichText text={activeHowWeKnow.datingMethod} />
            </p>
          )}
        </div>,
      ];
      if (activeHowWeKnow.whatRemainsUncertain || activeHowWeKnow.analogyLimit) {
        pages.push(
          <div key="limits" className="space-y-3">
            {activeHowWeKnow.whatRemainsUncertain && (
              <div>
                <div className="font-mono text-xs font-semibold text-[#B84316]">
                  What remains uncertain or open
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#16364E]">
                  <RichText text={activeHowWeKnow.whatRemainsUncertain} />
                </p>
              </div>
            )}
            {activeHowWeKnow.analogyLimit && (
              <div className="border-t border-[#E1D6C3] pt-3">
                <div className="font-mono text-xs font-semibold text-[#225D58]">
                  Where common analogies break down
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#476072] sm:text-sm">
                  <RichText text={activeHowWeKnow.analogyLimit} />
                </p>
              </div>
            )}
          </div>
        );
      }
      if (activeHowWeKnow.sources.length > 0) {
        for (let sIdx = 0; sIdx < activeHowWeKnow.sources.length; sIdx += 2) {
          const chunk = activeHowWeKnow.sources.slice(sIdx, sIdx + 2);
          pages.push(
            <div key={`sources-${sIdx}`} className="space-y-2.5">
              <div className="font-mono text-xs font-semibold text-[#225D58]">
                Primary Sources &amp; Archives
                {activeHowWeKnow.sources.length > 2
                  ? ` (${Math.floor(sIdx / 2) + 1}/${Math.ceil(activeHowWeKnow.sources.length / 2)})`
                  : ''}
              </div>
              <ul className="space-y-2 text-xs">
                {chunk.map((src, i) => (
                  <li
                    key={sIdx + i}
                    className="rounded-xl border border-[#DFD4C2] bg-[#F4ECE0]/70 p-3"
                  >
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1 font-semibold leading-snug text-[#225D58] hover:underline"
                    >
                      <span>{src.citation}</span>
                      <ExternalLink
                        className="mt-0.5 h-3 w-3 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                    <span className="mt-1 block text-[11px] leading-snug text-[#476072]">
                      {src.institutionOrJournal}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }
      }
      return {
        title: activeHowWeKnow.dataLabel,
        kicker: 'How We Know',
        pages,
        testId: 'how-we-know-sheet',
      };
    }

    if (activeSheet === 'connections' && lesson.connections.length > 0) {
      const pages: React.ReactNode[] = [];
      for (let i = 0; i < lesson.connections.length; i += 2) {
        const chunk = lesson.connections.slice(i, i + 2);
        pages.push(
          <div key={i} className="space-y-3">
            {chunk.map((conn, idx) => {
              const targetSub = getSubjectById(conn.targetSubjectId);
              if (!targetSub) return null;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/70 p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#225D58]">
                    <SubjectIcon subjectId={targetSub.id} className="h-4 w-4" />
                    <span>{targetSub.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-normal text-[#476072]">
                      {conn.targetConcept}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-sm font-bold text-[#16364E]">
                    {conn.bridgeTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#476072]">
                    <RichText text={conn.explanation} />
                  </p>
                  {conn.targetLessonId && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSheet(null);
                        onNavigateLesson(conn.targetLessonId!);
                      }}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#225D58] hover:underline"
                    >
                      <span>Explore lesson</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        );
      }
      return {
        title: 'Across Odyssey',
        kicker: 'Cross-Disciplinary Links',
        pages,
        testId: 'connections-sheet',
      };
    }

    if (activeSheet === 'feedback' && dockFeedback) {
      return {
        title: dockFeedback.headline,
        kicker: dockFeedback.isCorrect ? 'Explanation' : 'Hint & Reasoning',
        pages: [
          <p key="fb" className="text-sm leading-relaxed text-[#16364E]">
            <RichText text={dockFeedback.body} />
          </p>,
        ],
        testId: 'feedback-sheet',
      };
    }

    return null;
  }, [
    activeSheet,
    briefing,
    lesson,
    activeSlide.phase,
    activeProfessorNote,
    activeHowWeKnow,
    dockFeedback,
    onNavigateLesson,
  ]);

  const animClass =
    navDirection === 'forward'
      ? 'odyssey-stage-forward'
      : 'odyssey-stage-backward';

  return (
    <div
      ref={lessonContainerRef}
      data-testid="lesson-player"
      className="flex h-dvh w-full flex-col overflow-clip bg-[#F4ECE0] text-[#16364E]"
    >
      {/* Slim Segmented Slide Progress Header */}
      <header className="relative z-20 shrink-0 overflow-x-clip overflow-y-visible border-b border-[#DFD4C2] bg-[#F4ECE0] pt-safe tv-safe-x">
        <div
          className={`mx-auto flex max-w-5xl items-center justify-between gap-2.5 ${
            isMobileLandscape
              ? 'h-10 px-safe-x'
              : 'h-12 px-3 sm:h-14 sm:px-6'
          }`}
        >
          <button
            type="button"
            onClick={() => onExit(lesson.subjectId)}
            className={`inline-flex items-center gap-1 rounded-xl px-2 text-xs font-semibold text-[#476072] transition-colors hover:bg-[#EAE0CE] hover:text-[#16364E] whitespace-nowrap shrink-0 sm:text-sm ${
              isMobileLandscape ? 'min-h-[34px]' : 'min-h-[40px]'
            }`}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{subject.shortName}</span>
          </button>

          {/* Horizontal Segmented Track */}
          <div
            data-testid="lesson-progress-track"
            className={`flex min-w-0 max-w-md flex-1 items-center ${
              totalSlides > 14 ? 'gap-[3px] sm:gap-1' : 'gap-1'
            }`}
            role="navigation"
            aria-label={`Slide ${slideIdx + 1} of ${totalSlides}`}
          >
            {slides.map((sl, idx) => {
              const isCurrent = idx === slideIdx;
              const isDone =
                idx < slideIdx ||
                (lessonCompletedRecorded && idx < totalSlides - 1);
              const reachable =
                lessonCompletedRecorded || idx <= Math.max(slideIdx, highestSlideIdx);

              return (
                <button
                  key={sl.id}
                  type="button"
                  disabled={!reachable}
                  title={`${sl.label} (${idx + 1}/${totalSlides})`}
                  aria-label={`Slide ${idx + 1}: ${sl.label}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => {
                    if (reachable && idx !== slideIdx) {
                      goToSlide(idx, idx > slideIdx ? 'forward' : 'backward');
                    }
                  }}
                  className="flex flex-1 items-center py-2 disabled:cursor-default"
                >
                  <span
                    className={`block w-full rounded-full transition-all duration-200 ${
                      isCurrent
                        ? 'h-[6px] bg-[#D95826]'
                        : isDone
                          ? 'h-[4px] bg-[#225D58]'
                          : 'h-[4px] bg-[#D4C6B0]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span
              data-testid="slide-counter"
              className="font-mono text-[11px] font-medium tabular-nums text-[#476072] whitespace-nowrap sm:text-xs"
            >
              {slideIdx + 1}/{totalSlides}
            </span>
            <button
              type="button"
              data-testid="step-key-terms-toggle"
              onClick={() => setActiveSheet('terms')}
              aria-label="Open Key Terms"
              className={`inline-flex items-center gap-1 rounded-xl border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 text-xs font-semibold text-[#16364E] transition-colors hover:border-[#225D58] whitespace-nowrap ${
                isMobileLandscape ? 'h-8' : 'h-9'
              }`}
            >
              <BookMarked className="h-3.5 w-3.5 text-[#225D58]" aria-hidden="true" />
              <span className="hidden sm:inline">Terms</span>
            </button>
            {onGoHome && (
              <button
                type="button"
                data-testid="lesson-odie-perch"
                onClick={onGoHome}
                aria-label="Fly Home with Odie"
                className={`flex shrink-0 items-center justify-center overflow-visible rounded-xl transition-transform duration-150 hover:scale-[1.05] active:scale-95 ${
                  isMobileLandscape ? 'h-8 w-8' : 'h-10 w-10'
                }`}
              >
                <OdysseyMascot
                  className={isMobileLandscape ? 'h-7 w-7' : 'h-8 w-8 sm:h-9 sm:w-9'}
                  alt=""
                  perched={!perchEmpty}
                  isActivePerch
                  quiet
                />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Paginated Zero-Scroll Slide Stage (full-width fit on every slide across portrait, landscape, and desktop) */}
      <NoScrollSlideViewport
        slideKey={activeSlide.id}
        maxWidthClass={
          isMobileLandscape
            ? 'max-w-none'
            : activeSlide.kind === 'step-explore' ||
                activeSlide.kind === 'intro-overview'
              ? 'max-w-5xl'
              : 'max-w-4xl'
        }
        fillHeight={activeSlide.kind !== 'step-explore'}
        fillWidth={true}
        compactPadding={isMobileLandscape}
        animationClass={animClass}
      >
        <main
          id="lesson-main"
          className={`min-w-0 w-full tv-safe-x ${
            activeSlide.kind !== 'step-explore'
              ? 'flex flex-1 flex-col'
              : ''
          }`}
        >
          {/* INTRO SLIDE 1: THE STORY + IN PLAIN WORDS + CENTRAL QUESTION */}
          {activeSlide.kind === 'intro-overview' && (
            <article
              data-testid="lesson-intro-view"
              className="flex flex-1 w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] px-4 py-3.5 sm:rounded-3xl sm:px-8 sm:py-6"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between gap-3 font-mono text-[13px] text-[#476072] sm:text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 font-semibold text-[#225D58]">
                      {lesson.courseCode
                        ? `${subject.name} · ${lesson.courseCode}`
                        : subject.name}
                    </span>
                    <span className="hidden sm:inline" aria-hidden="true">
                      ·
                    </span>
                    <span className="hidden truncate sm:inline">
                      {briefing.introduction.subtopicTitle ?? 'Story & Idea'}
                    </span>
                  </div>
                  <span className="shrink-0 tabular-nums whitespace-nowrap">
                    {lesson.durationMinutes} min
                  </span>
                </div>

                <h1 className="text-balance font-display text-[25px] font-bold leading-[1.14] text-[#16364E] sm:text-[32px]">
                  <RichText text={lesson.title} />
                </h1>

                <div>
                  <div className="font-mono text-[13px] font-semibold leading-snug text-[#B84316] sm:text-sm">
                    The Story · <RichText text={briefing.introduction.storyTitle} />
                  </div>
                  <p
                    data-testid="lesson-intro-paragraphs"
                    className="mt-1.5 text-[16.5px] leading-[1.58] text-[#16364E] sm:text-[18px] sm:leading-[1.6]"
                  >
                    <RichText text={activeSlide.paragraph} />
                  </p>
                </div>

                <div className="-mx-4 space-y-2.5 border-y border-[#E5DAC8] bg-[#F4ECE0]/85 px-4 py-3.5 sm:mx-0 sm:space-y-3 sm:rounded-2xl sm:border sm:border-[#E5DAC8] sm:px-6 sm:py-4">
                  <div>
                    <div className="font-mono text-[13px] font-semibold text-[#225D58] sm:text-sm">
                      In Plain Words
                    </div>
                    <p
                      data-testid="lesson-intro-plain-words"
                      className="mt-1 text-[16px] leading-[1.56] text-[#16364E] sm:text-[17px] sm:leading-[1.58]"
                    >
                      <RichText text={briefing.introduction.basicsPlainLanguage} />
                    </p>
                  </div>

                  {briefing.introduction.contextWhyItMatters && (
                    <p
                      data-testid="lesson-intro-why-matters"
                      className="border-t border-[#DFD4C2] pt-2.5 text-[15px] leading-[1.52] text-[#334E63] sm:text-[16px]"
                    >
                      <strong className="font-semibold text-[#B84316]">
                        Why it matters:{' '}
                      </strong>
                      <RichText text={briefing.introduction.contextWhyItMatters} />
                    </p>
                  )}

                  {lesson.centralQuestion && (
                    <p className="border-t border-[#DFD4C2] pt-2.5 text-[15.5px] font-medium leading-[1.5] text-[#16364E] sm:text-[16.5px]">
                      <strong className="font-semibold text-[#225D58]">
                        Question we will solve:{' '}
                      </strong>
                      <RichText text={lesson.centralQuestion} />
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 font-mono text-[13px] tabular-nums text-[#476072] sm:mt-4 sm:border-t sm:border-[#E1D6C3] sm:pt-3 sm:text-sm">
                <span>{interactiveStepCount} interactive steps</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  data-testid="intro-principles-btn"
                  onClick={() => setActiveSheet('principles')}
                  className="inline-flex min-h-[36px] items-center font-semibold text-[#225D58] underline decoration-[#225D58]/40 underline-offset-4 hover:decoration-[#225D58] whitespace-nowrap"
                >
                  {briefing.introduction.importantConcepts.length} foundational principles
                </button>
                <span aria-hidden="true">·</span>
                <span>Tap underlined words or Terms anytime</span>
              </div>
            </article>
          )}

          {/* INTRO DIAGRAM SLIDE */}
          {activeSlide.kind === 'intro-diagram' && (
            <article className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7">
              <div>
                <div className="font-mono text-xs font-semibold text-[#225D58] sm:text-sm">
                  Visual Orientation
                </div>
                <h2 className="mt-1.5 text-balance font-display text-[22px] font-bold leading-tight text-[#16364E] sm:text-2xl">
                  <RichText text={lesson.title} />
                </h2>
              </div>
              <div
                className={
                  isMobileLandscape
                    ? 'mx-auto my-auto w-full max-w-[460px] py-1'
                    : 'my-auto py-4'
                }
                data-testid="ground-zero-card"
              >
                <GroundZeroDiagram
                  diagramId={activeSlide.diagramId}
                  accentColor="#225D58"
                  caption={activeSlide.caption}
                />
              </div>
              <div className="font-mono text-xs text-[#476072]">
                {subject.name} · Visual Guide
              </div>
            </article>
          )}

          {/* INTRO BASICS SLIDE: STARTING FROM THE BASICS IN PLAIN WORDS */}
          {activeSlide.kind === 'intro-foundations' && (
            <article className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#225D58] sm:text-sm">
                    <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Starting From the Basics</span>
                  </div>
                  <h2 className="mt-2 text-balance font-display text-[23px] font-bold leading-tight text-[#16364E] sm:text-[27px]">
                    How It Works — In Plain Words
                  </h2>
                </div>

                <p className="text-[16.5px] leading-[1.68] text-[#16364E] sm:text-[18px]">
                  <RichText text={activeSlide.paragraph} />
                </p>

                <div className="space-y-2 rounded-2xl bg-[#F4ECE0] px-4 py-3.5 sm:px-5 sm:py-4">
                  <div className="font-mono text-xs font-semibold text-[#225D58]">
                    Bringing You Along · How We Explore This
                  </div>
                  <p className="text-[14.5px] leading-[1.58] text-[#334E63] sm:text-[15.5px]">
                    <RichText text={briefing.introduction.howWeExploreBridge} />
                  </p>
                  {briefing.introduction.prerequisiteSummary && (
                    <p className="border-t border-[#DFD4C2] pt-2 text-xs leading-relaxed text-[#476072] sm:text-[13px]">
                      <strong className="font-semibold text-[#16364E]">
                        Builds on:{' '}
                      </strong>
                      <RichText text={briefing.introduction.prerequisiteSummary} />
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-[#E1D6C3] pt-3 font-mono text-xs text-[#476072]">
                {briefing.introduction.subtopicTitle
                  ? `${subject.name} · ${briefing.introduction.subtopicTitle}`
                  : lesson.title}
              </div>
            </article>
          )}

          {/* INTRO FOUNDATIONAL PRINCIPLES SLIDE */}
          {activeSlide.kind === 'intro-concepts' && (
            <article className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7">
              <div>
                <div className="flex items-center justify-between font-mono text-xs text-[#225D58] sm:text-sm">
                  <span className="font-semibold">Foundational Principles</span>
                  {activeSlide.pageCount > 1 && (
                    <span className="tabular-nums text-[#476072]">
                      {activeSlide.pageIndex + 1} of {activeSlide.pageCount}
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-balance font-display text-[23px] font-bold leading-tight text-[#16364E] sm:text-[27px]">
                  Three Principles That Govern This Topic
                </h2>

                <ol
                  data-testid="lesson-intro-concepts"
                  className="mt-4 space-y-3"
                >
                  {activeSlide.concepts.map((c) => (
                    <li
                      key={c.indexLabel}
                      className="flex items-start gap-3.5 rounded-2xl bg-[#F4ECE0] p-4 sm:p-4"
                    >
                      <span className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#225D58]">
                        {c.indexLabel}
                      </span>
                      <div className="min-w-0 space-y-1">
                        {c.heading && (
                          <h3 className="font-display text-[16.5px] font-bold leading-snug text-[#16364E] sm:text-[17.5px]">
                            <RichText text={c.heading} />
                          </h3>
                        )}
                        <p className="text-[15px] leading-[1.58] text-[#334E63] sm:text-[15.5px]">
                          <RichText text={c.description} />
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-5 border-t border-[#E1D6C3] pt-3 font-mono text-xs text-[#476072]">
                {subject.name} · <RichText text={briefing.introduction.storyTitle} />
              </div>
            </article>
          )}

          {/* INTRO KEY TERMS SLIDE (BALANCED 2-3 TERMS PER SLIDE) */}
          {activeSlide.kind === 'intro-terms' && (
            <article className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7">
              <div>
                <div className="flex items-center justify-between font-mono text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#225D58]">
                    <BookMarked className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Key Terms</span>
                  </span>
                  {activeSlide.pageCount > 1 && (
                    <span className="tabular-nums text-[#476072]">
                      Part {activeSlide.pageIndex + 1} of {activeSlide.pageCount}
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-balance font-display text-[23px] font-bold leading-tight text-[#16364E] sm:text-[27px]">
                  Plain-Language Vocabulary for This Lesson
                </h2>

                <dl
                  data-testid="lesson-intro-key-terms"
                  className="mt-4 space-y-3"
                >
                  {activeSlide.terms.map((term) => (
                    <div
                      key={term.id}
                      className="rounded-2xl bg-[#F4ECE0] p-4 sm:p-4"
                    >
                      <dt className="font-display text-[17.5px] font-bold leading-snug text-[#16364E] sm:text-[18.5px]">
                        {term.term}
                      </dt>
                      <dd className="mt-1 text-[15px] leading-[1.6] text-[#334E63] sm:text-[15.5px]">
                        <RichText text={term.definition} />
                        {term.analogy && (
                          <span className="mt-1.5 block text-[14px] leading-relaxed text-[#476072]">
                            <strong className="font-semibold text-[#16364E]">
                              Intuition:{' '}
                            </strong>
                            {term.analogy}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-5 border-t border-[#E1D6C3] pt-3 font-mono text-xs text-[#476072]">
                Tap Terms anytime in the top right to review
              </div>
            </article>
          )}

          {/* STEP EXPLORE SLIDE (DEDICATED INTERACTIVE WORKBENCH / SIMULATION) */}
          {activeSlide.kind === 'step-explore' && currentStep && (
            <article
              data-testid="step-explore-article"
              className={
                isMobileLandscape && currentStep.widget
                  ? 'grid min-w-0 w-full grid-cols-[minmax(210px,24%)_minmax(0,1fr)] items-center gap-3'
                  : 'min-w-0 w-full space-y-2'
              }
            >
              <div
                className={
                  isMobileLandscape && currentStep.widget
                    ? 'flex min-w-0 flex-col gap-2.5 rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-3.5'
                    : 'space-y-1.5'
                }
              >
                <div
                  className={
                    isMobileLandscape && currentStep.widget
                      ? 'space-y-1.5'
                      : 'flex flex-wrap items-center justify-between gap-2 px-1'
                  }
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] font-semibold text-[#225D58]">
                      {currentStep.phase}
                      {activeStepGuide
                        ? ` · ${activeStepGuide.principleAnchorTitle}`
                        : ''}
                    </div>
                    <h1
                      className={`text-balance font-display font-bold leading-snug text-[#16364E] ${
                        isMobileLandscape ? 'mt-0.5 text-lg' : 'text-base sm:text-xl'
                      }`}
                    >
                      <RichText text={currentStep.title} />
                    </h1>
                  </div>

                  {!(isMobileLandscape && currentStep.widget) && (
                    <div className="flex shrink-0 items-center gap-1.5">
                      {activeProfessorNote && (
                        <button
                          type="button"
                          onClick={() => setActiveSheet('deeper')}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 text-xs font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#225D58]" aria-hidden="true" />
                          <span>Deeper</span>
                        </button>
                      )}
                      {activeHowWeKnow && (
                        <button
                          type="button"
                          onClick={() => setActiveSheet('evidence')}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 text-xs font-semibold text-[#16364E] hover:border-[#D95826] whitespace-nowrap shrink-0"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#B84316]" aria-hidden="true" />
                          <span>Evidence</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {(() => {
                  const exploreGoal = getExploreGoal(currentStep.id);
                  return (
                    <div
                      className={
                        isMobileLandscape && currentStep.widget
                          ? 'space-y-1.5'
                          : 'space-y-1 px-1'
                      }
                    >
                      {exploreGoal && (
                        <p
                          data-testid="explore-slide-goal"
                          className={`leading-snug text-[#16364E] ${
                            isMobileLandscape ? 'text-[13px]' : 'text-[12.5px] sm:text-sm'
                          }`}
                        >
                          <strong className="font-semibold text-[#225D58]">Goal: </strong>
                          <RichText text={exploreGoal} />
                        </p>
                      )}
                      <p
                        className={`leading-snug text-[#476072] ${
                          isMobileLandscape ? 'text-[12.5px]' : 'text-xs sm:text-[13.5px]'
                        }`}
                      >
                        <RichText text={currentStep.prompt} />
                        {!exploreGoal && activeStepGuide && currentStep.prompt.length < 135 && (
                          <span className="text-[#225D58]">
                            {' '}
                            <RichText text={activeStepGuide.coachBridge} />
                          </span>
                        )}
                      </p>
                    </div>
                  );
                })()}

                {isMobileLandscape &&
                  currentStep.widget &&
                  (activeProfessorNote || activeHowWeKnow) && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {activeProfessorNote && (
                        <button
                          type="button"
                          onClick={() => setActiveSheet('deeper')}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#CBBCA4] bg-[#F4ECE0] px-2.5 text-xs font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#225D58]" aria-hidden="true" />
                          <span>Deeper</span>
                        </button>
                      )}
                      {activeHowWeKnow && (
                        <button
                          type="button"
                          onClick={() => setActiveSheet('evidence')}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#CBBCA4] bg-[#F4ECE0] px-2.5 text-xs font-semibold text-[#16364E] hover:border-[#D95826] whitespace-nowrap shrink-0"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 text-[#B84316]" aria-hidden="true" />
                          <span>Evidence</span>
                        </button>
                      )}
                    </div>
                  )}
              </div>

              {currentStep.widget && (
                <div data-testid="lesson-interactive-stage" className="min-w-0">
                  <WidgetRenderer
                    key={`${currentStep.id}-${currentStep.widget.type}`}
                    config={currentStep.widget}
                    accentColor="#225D58"
                  />
                </div>
              )}
            </article>
          )}

          {/* STEP CONTEXT SLIDE (LONG PROMPT BEFORE CHECK) */}
          {activeSlide.kind === 'step-context' && currentStep && (
            <article className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7">
              <div>
                <div className="font-mono text-xs font-semibold text-[#225D58] sm:text-sm">
                  {activeStepGuide ? activeStepGuide.eyebrow : currentStep.phase}
                </div>
                <h1 className="mt-2.5 text-balance font-display text-[24px] font-bold leading-tight text-[#16364E] sm:text-[28px]">
                  <RichText text={currentStep.title} />
                </h1>
                <p className="mt-5 text-[16.5px] leading-[1.7] text-[#243E52] sm:text-[18px]">
                  <RichText text={currentStep.prompt} />
                </p>
                {activeStepGuide && (
                  <div className="mt-5 rounded-2xl bg-[#F4ECE0] px-4 py-3.5 text-[14.5px] leading-[1.58] text-[#334E63] sm:text-[15px]">
                    <strong className="font-semibold text-[#225D58]">
                      {activeStepGuide.principleAnchorTitle}:{' '}
                    </strong>
                    <RichText text={activeStepGuide.principleAnchorBody} />
                  </div>
                )}
              </div>
              <div className="mt-5 border-t border-[#E1D6C3] pt-3 font-mono text-xs text-[#476072]">
                Continue to test this idea
              </div>
            </article>
          )}

          {/* STEP INSIGHT / FORMULA / BIG HISTORY SLIDE */}
          {(activeSlide.kind === 'step-insight' ||
            activeSlide.kind === 'step-concept') &&
            currentStep && (
              <article className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7">
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#225D58] sm:text-sm">
                      {activeSlide.label}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      {activeProfessorNote && (
                        <button
                          type="button"
                          onClick={() => setActiveSheet('deeper')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#225D58] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                        >
                          <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Go Deeper</span>
                        </button>
                      )}
                      {activeHowWeKnow && (
                        <button
                          type="button"
                          onClick={() => setActiveSheet('evidence')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#B84316] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>How We Know</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <h1 className="text-balance font-display text-[23px] font-bold leading-tight text-[#16364E] sm:text-[27px]">
                    <RichText text={currentStep.title} />
                  </h1>

                  {activeSlide.kind === 'step-concept' || !currentStep.widget ? (
                    <p className="text-[15.5px] leading-[1.64] text-[#16364E] sm:text-[17px]">
                      <RichText text={currentStep.prompt} />
                    </p>
                  ) : (
                    activeStepGuide && (
                      <p className="text-[15.5px] leading-[1.62] text-[#334E63] sm:text-[16.5px]">
                        <RichText text={activeStepGuide.principleAnchorBody} />
                      </p>
                    )
                  )}

                  {currentStep.formulaReveal && (
                    <div
                      data-testid="formula-reveal-plate"
                      className="rounded-2xl bg-[#F4ECE0] px-5 py-4 text-center"
                    >
                      {activeSlide.label !== 'Core Relationship' && (
                        <div className="mb-2 font-mono text-xs font-semibold text-[#225D58]">
                          Core Relationship
                        </div>
                      )}
                      <div className="overflow-x-auto whitespace-pre-line font-mono text-[19px] font-semibold leading-snug text-[#16364E] sm:text-xl">
                        <MathText text={currentStep.formulaReveal.equation} />
                      </div>
                      <p className="mx-auto mt-2.5 max-w-[54ch] text-[14.5px] leading-relaxed text-[#334E63] sm:text-[15px]">
                        <RichText text={currentStep.formulaReveal.caption} />
                      </p>
                    </div>
                  )}

                  {!currentStep.widget &&
                    !currentStep.formulaReveal &&
                    !currentStep.insightCallout &&
                    !currentStep.bigHistoryBadge &&
                    activeStepGuide && (
                      <div className="rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/70 px-4 py-3.5 text-[14px] leading-[1.56] text-[#334E63] sm:text-[15px]">
                        <strong className="font-semibold text-[#225D58]">
                          Foundational Principle · {activeStepGuide.principleAnchorTitle}:{' '}
                        </strong>
                        <RichText text={activeStepGuide.principleAnchorBody} />
                      </div>
                    )}

                  {currentStep.insightCallout && (
                    <div className="rounded-2xl bg-[#EAE0CE]/65 px-5 py-4 text-[15.5px] leading-[1.64] text-[#16364E] sm:text-[16.5px]">
                      <RichText text={currentStep.insightCallout} />
                    </div>
                  )}

                  {currentStep.bigHistoryBadge && (
                    <div className="rounded-2xl bg-[#FBECE5]/80 px-5 py-4">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-[#B84316]">
                        <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{currentStep.bigHistoryBadge.title}</span>
                      </div>
                      <p className="mt-1.5 text-[15px] leading-[1.6] text-[#16364E] sm:text-base">
                        <RichText text={currentStep.bigHistoryBadge.summary} />
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5 border-t border-[#E1D6C3] pt-3 font-mono text-xs text-[#476072]">
                  {lesson.title}
                </div>
              </article>
            )}

          {/* STEP WORKED EXAMPLE SLIDE (MAX 2 STEPS PER SLIDE) */}
          {activeSlide.kind === 'step-worked' &&
            currentStep?.workedExample && (
              <article
                data-testid="worked-example-card"
                className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7"
              >
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between gap-2 font-mono text-xs sm:text-sm">
                    <span className="font-semibold text-[#225D58]">
                      Worked Example
                      {activeStepGuide
                        ? ` · ${activeStepGuide.principleAnchorTitle}`
                        : ''}
                    </span>
                    {activeSlide.pageCount > 1 && (
                      <span className="tabular-nums text-[#476072] whitespace-nowrap">
                        Part {activeSlide.pageIndex + 1} of {activeSlide.pageCount}
                      </span>
                    )}
                  </div>

                  <h2 className="text-balance font-display text-[22px] font-bold leading-tight text-[#16364E] sm:text-2xl">
                    <RichText text={currentStep.workedExample.title} />
                  </h2>

                  {activeSlide.showProblem && (
                    <p className="text-[15.5px] leading-[1.58] text-[#334E63] sm:text-[17px]">
                      <RichText text={currentStep.workedExample.problem} />
                    </p>
                  )}

                  <ol className="space-y-2.5 sm:space-y-3">
                    {activeSlide.workedSteps.map((ws, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 rounded-2xl bg-[#F4ECE0] px-3.5 py-3 sm:px-4 sm:py-3.5"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E4EFEA] font-mono text-xs font-bold tabular-nums text-[#225D58] sm:h-7 sm:w-7">
                          {activeSlide.startOrdinal + i}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="overflow-x-auto font-mono text-[15px] font-bold leading-snug text-[#16364E] sm:text-base">
                            <MathText text={ws.expression} />
                          </div>
                          <p className="mt-1 text-[14.5px] leading-[1.52] text-[#334E63] sm:text-[15px]">
                            <RichText text={ws.explanation} />
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {activeSlide.showTakeaway ? (
                  <div className="mt-3.5 rounded-2xl bg-[#EAE0CE] px-3.5 py-3 text-[14px] font-medium leading-relaxed text-[#16364E] sm:mt-4 sm:px-4 sm:py-3.5 sm:text-[15px]">
                    <strong>Key takeaway:</strong>{' '}
                    <RichText text={currentStep.workedExample.takeaway} />
                  </div>
                ) : (
                  <div className="mt-3.5 border-t border-[#E1D6C3] pt-2.5 font-mono text-xs text-[#476072] sm:mt-4 sm:pt-3">
                    Continue for the next step
                  </div>
                )}
              </article>
            )}

          {/* STEP CHECK SLIDE (MULTIPLE CHOICE OR MATH INPUT) */}
          {activeSlide.kind === 'step-check' && currentStep && (
            <article
              className={`flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] ${
                isMobileLandscape ? 'px-3.5 py-2.5' : 'p-4 sm:rounded-3xl sm:p-7'
              }`}
            >
              <div className={isMobileLandscape ? 'space-y-1.5' : 'space-y-3 sm:space-y-3.5'}>
                <div className="flex items-center justify-between gap-2 font-mono text-xs sm:text-sm">
                  <span className="font-semibold text-[#225D58]">
                    Check Your Understanding
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    {activeProfessorNote && (
                      <button
                        type="button"
                        onClick={() => setActiveSheet('deeper')}
                        className="text-xs font-semibold text-[#225D58] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                      >
                        Deeper
                      </button>
                    )}
                    {activeHowWeKnow && (
                      <button
                        type="button"
                        onClick={() => setActiveSheet('evidence')}
                        className="text-xs font-semibold text-[#B84316] hover:underline whitespace-nowrap shrink-0 sm:text-sm"
                      >
                        Evidence
                      </button>
                    )}
                  </div>
                </div>

                {activeSlide.showStepPrompt ? (
                  <div
                    data-testid="step-check-problem-context"
                    className={`rounded-xl bg-[#F4ECE0] text-[#16364E] ${
                      isMobileLandscape
                        ? 'px-3 py-1.5 text-[12.5px] leading-snug'
                        : currentStep.prompt.length > 320
                          ? 'px-3.5 py-2.5 text-[13px] leading-[1.46] sm:text-[14.5px]'
                          : currentStep.prompt.length > 210
                            ? 'px-3.5 py-2.5 text-[13.5px] leading-[1.5] sm:text-[15px]'
                            : 'px-3.5 py-2.5 text-[14.5px] leading-[1.56] sm:text-[15.5px]'
                    }`}
                  >
                    <RichText text={currentStep.prompt} />
                  </div>
                ) : (
                  activeStepGuide && (
                    <div
                      className={`rounded-xl bg-[#F4ECE0] text-[#334E63] ${
                        isMobileLandscape
                          ? 'px-3 py-1.5 text-[12.5px] leading-snug'
                          : 'px-3.5 py-2.5 text-[14px] leading-[1.54] sm:text-[14.5px]'
                      }`}
                    >
                      <strong className="font-semibold text-[#225D58]">
                        {activeStepGuide.principleAnchorTitle}:{' '}
                      </strong>
                      <RichText text={activeStepGuide.principleAnchorBody} />
                    </div>
                  )
                )}

                {currentStep.quiz && (
                  <section aria-label="Interactive knowledge check" className="space-y-3.5">
                    <h1 className="text-balance font-display text-[20px] font-bold leading-snug text-[#16364E] sm:text-[23px]">
                      <RichText text={currentStep.quiz.prompt} />
                    </h1>

                    <div className="space-y-2.5">
                      {currentStep.quiz.options.map((opt, optIdx) => {
                        const isSelected = selectedOptionId === opt.id;
                        const isSubmittedThis = submittedOptionId === opt.id;
                        const showCorrect = isSubmittedThis && opt.isCorrect;
                        const showWrong = isSubmittedThis && !opt.isCorrect;
                        const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setSelectedOptionId(opt.id);
                              if (submittedOptionId && !solvedStepIds[currentStep.id]) {
                                setSubmittedOptionId(null);
                              }
                            }}
                            className={`flex min-h-[54px] w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-150 ${
                              showCorrect
                                ? 'border-[#225D58] bg-[#E4EFEA]'
                                : showWrong
                                  ? 'border-[#D95826] bg-[#FBECE5]'
                                  : isSelected
                                    ? 'border-[#16364E] bg-[#F4ECE0] ring-1 ring-[#16364E]'
                                    : 'border-[#D4C6B0] bg-[#FBF7F0] hover:border-[#225D58]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                                showCorrect
                                  ? 'bg-[#225D58] text-white'
                                  : showWrong
                                    ? 'bg-[#D95826] text-white'
                                    : isSelected
                                      ? 'bg-[#16364E] text-white'
                                      : 'border border-[#CBBCA4] bg-[#F4ECE0] text-[#476072]'
                              }`}
                            >
                              {letter}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-[15.5px] font-medium leading-snug text-[#16364E] sm:text-base">
                                <RichText text={opt.label} />
                              </div>
                              {opt.sublabel && (
                                <div className="mt-0.5 font-mono text-xs text-[#476072]">
                                  {opt.sublabel}
                                </div>
                              )}
                            </div>
                            {showCorrect && (
                              <CheckCircle2
                                className="mt-0.5 h-5 w-5 shrink-0 text-[#225D58]"
                                aria-label="Correct"
                              />
                            )}
                            {showWrong && (
                              <XCircle
                                className="mt-0.5 h-5 w-5 shrink-0 text-[#B84316]"
                                aria-label="Try again"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {currentStep.mathInput && (
                  <section
                    aria-label="Free-response mathematical check"
                    data-testid="math-input-section"
                    className={isMobileLandscape ? 'grid grid-cols-[minmax(0,1fr)_248px] items-start gap-3' : 'space-y-2.5'}
                  >
                    {(() => {
                      const liveCalcPreview = previewCalculatorResult(mathInputValue);
                      const handleKeypadAction = (action: KeypadAction) => {
                        if (action.type === 'select-unit') {
                          setSelectedMathUnit((prev) =>
                            prev === action.unit ? null : action.unit
                          );
                        } else if (action.type === 'clear') {
                          setMathInputValue('');
                          setSelectedMathUnit(null);
                          setMathCalcTrace(null);
                        } else if (action.type === 'evaluate') {
                          const res = evaluateCalculatorExpression(mathInputValue);
                          if (res.didEvaluate) {
                            setMathInputValue(res.evaluated);
                            setMathCalcTrace(res.trace);
                          }
                        } else {
                          setMathInputValue((prev) => applyKeypadAction(prev, action));
                          setMathCalcTrace(null);
                        }
                        if (mathInputEval && !mathInputEval.isCorrect) {
                          setMathInputEval(null);
                        }
                      };

                      const inputFormBlock = (
                        <form onSubmit={handleCheckMathInput} className="space-y-2">
                          {mathCalcTrace && (
                            <div
                              data-testid="math-calc-trace"
                              className="px-1 font-mono text-xs text-[#476072] tabular-nums"
                            >
                              {mathCalcTrace}
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                              <input
                                type="text"
                                inputMode="none"
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck={false}
                                aria-label="Your mathematical answer"
                                data-testid="math-answer-input"
                                value={mathInputValue}
                                onChange={(e) => {
                                  setMathInputValue(e.target.value);
                                  setMathCalcTrace(null);
                                  if (mathInputEval && !mathInputEval.isCorrect) {
                                    setMathInputEval(null);
                                  }
                                }}
                                placeholder="0"
                                className={`w-full rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] font-mono font-bold tracking-wide text-[#16364E] tabular-nums placeholder:text-[#9CA3AF] focus:border-[#225D58] focus:outline-none focus:ring-2 focus:ring-[#225D58]/20 ${
                                  isMobileLandscape ? 'py-2 pl-3 text-base' : 'py-2.5 pl-4 text-lg'
                                } ${
                                  selectedMathUnit || liveCalcPreview ? 'pr-24' : 'pr-4'
                                }`}
                              />
                              <div className="pointer-events-none absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                                {liveCalcPreview && (
                                  <span
                                    data-testid="math-live-preview"
                                    className="font-mono text-xs font-semibold text-[#476072] tabular-nums"
                                  >
                                    = {liveCalcPreview}
                                  </span>
                                )}
                                {selectedMathUnit && (
                                  <span
                                    data-testid="math-selected-unit-display"
                                    className="rounded-md bg-[#E4EFEA] px-2 py-0.5 font-mono text-xs font-bold text-[#225D58]"
                                  >
                                    {selectedMathUnit}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              data-testid="toggle-math-hint-btn"
                              aria-expanded={showMathHint}
                              onClick={() => setShowMathHint((h) => !h)}
                              className={`inline-flex shrink-0 touch-manipulation items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] font-semibold text-[#16364E] hover:bg-[#EAE0CE] ${
                                isMobileLandscape
                                  ? 'min-h-[40px] px-2.5 text-xs'
                                  : 'min-h-[46px] px-3.5 text-sm'
                              }`}
                            >
                              <HelpCircle className="h-4 w-4" aria-hidden="true" />
                              <span>Hint</span>
                            </button>
                          </div>

                          {!isMobileLandscape && (
                            <MathKeypad
                              customKeypad={currentStep.mathInput.keypad}
                              unitOptions={activeUnitOptions}
                              selectedUnit={selectedMathUnit}
                              onAction={handleKeypadAction}
                            />
                          )}
                        </form>
                      );

                      if (isMobileLandscape) {
                        return (
                          <>
                            <div className="min-w-0 space-y-2">
                              <h1 className="font-display text-[17px] font-bold leading-snug text-[#16364E]">
                                <RichText text={currentStep.mathInput.prompt} />
                              </h1>
                              {inputFormBlock}
                              {activeUnitOptions.length > 0 && (
                                <div
                                  data-testid="math-keypad-units"
                                  className="flex items-center gap-1.5"
                                >
                                  <span className="shrink-0 font-mono text-[11px] font-semibold text-[#476072]">
                                    Unit
                                  </span>
                                  <div className="grid flex-1 grid-cols-4 gap-1.5">
                                    {activeUnitOptions.map((unit) => {
                                      const isSelected = selectedMathUnit === unit;
                                      return (
                                        <button
                                          key={unit}
                                          type="button"
                                          aria-pressed={isSelected}
                                          aria-label={`Select unit ${unit}`}
                                          data-testid={`math-unit-${unit}`}
                                          onClick={() =>
                                            handleKeypadAction({ type: 'select-unit', unit })
                                          }
                                          className={`flex min-h-[36px] touch-manipulation items-center justify-center truncate rounded-lg border px-1.5 font-mono text-xs font-bold transition-all duration-100 active:translate-y-[1px] select-none ${
                                            isSelected
                                              ? 'border-[#1E534E] bg-[#225D58] text-[#FBF7F0]'
                                              : 'border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E] hover:border-[#225D58] hover:bg-[#E4EFEA]'
                                          }`}
                                        >
                                          <span className="truncate">{unit}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                              {showMathHint && (
                                <div
                                  data-testid="math-hint-box"
                                  className="rounded-xl border border-[#225D58]/30 bg-[#E4EFEA] px-3 py-2 text-xs leading-snug text-[#16364E]"
                                >
                                  <strong>Hint:</strong>{' '}
                                  <RichText text={currentStep.mathInput.hint} />
                                </div>
                              )}
                            </div>

                            <MathKeypad
                              customKeypad={currentStep.mathInput.keypad}
                              unitOptions={activeUnitOptions}
                              selectedUnit={selectedMathUnit}
                              compact
                              hideUnits={activeUnitOptions.length > 0}
                              onAction={handleKeypadAction}
                            />
                          </>
                        );
                      }

                      return (
                        <>
                          <h1 className="font-display text-[19px] font-bold leading-snug text-[#16364E] sm:text-[22px]">
                            <RichText text={currentStep.mathInput.prompt} />
                          </h1>
                          <p className="text-xs text-[#476072] sm:text-sm">
                            {activeUnitOptions.length > 0
                              ? 'Use the keypad to calculate with =, then tap the matching unit.'
                              : 'Use the keypad to calculate with = — equivalent forms are accepted.'}
                          </p>
                          {inputFormBlock}
                          {showMathHint && (
                            <div
                              data-testid="math-hint-box"
                              className="rounded-xl border border-[#225D58]/30 bg-[#E4EFEA] px-3.5 py-2.5 text-sm leading-relaxed text-[#16364E]"
                            >
                              <strong>Hint:</strong>{' '}
                              <RichText text={currentStep.mathInput.hint} />
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </section>
                )}
              </div>

              {!isMobileLandscape && (
                <div className="mt-2.5 border-t border-[#E1D6C3] pt-2 font-mono text-xs text-[#476072]">
                  {currentStep.mathInput
                    ? activeUnitOptions.length > 0
                      ? 'Calculate, select a unit, and tap Check Answer'
                      : 'Enter your answer and tap Check Answer'
                    : 'Select an answer and tap Check Answer'}
                </div>
              )}
            </article>
          )}

          {/* UNIFIED 1-SLIDE CRISP TAKEAWAY SUMMARY */}
          {activeSlide.kind === 'summary-big-idea' && (
            <article
              data-testid="lesson-complete-view"
              className="flex flex-1 flex-col justify-between rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:rounded-3xl sm:p-7"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="border-b border-[#E1D6C3] pb-3.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#225D58]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Lesson Takeaway</span>
                    </span>
                    <span className="font-semibold tabular-nums text-[#225D58]">
                      +{xpEarned} XP
                      {totalQuizCount > 0
                        ? ` · ${firstTryCorrectCount}/${totalQuizCount} first-try`
                        : ''}
                    </span>
                  </div>
                  <h1 className="mt-1.5 text-balance font-display text-[22px] font-bold leading-tight text-[#16364E] sm:text-[27px]">
                    <RichText text={lesson.title} />
                  </h1>
                </div>

                <div className="space-y-2" data-testid="summary-big-idea">
                  <div className="font-mono text-xs font-semibold text-[#B84316]">
                    Closing the Story · <RichText text={briefing.introduction.storyTitle} />
                  </div>
                  {activeSlide.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-[15.5px] leading-[1.64] text-[#16364E] sm:text-[17px]"
                    >
                      <RichText text={p} />
                    </p>
                  ))}
                </div>

                {briefing.summary.coreFormulation && (
                  <div
                    data-testid="summary-core-formula"
                    className="rounded-2xl bg-[#F4ECE0] px-4 py-3.5"
                  >
                    <div className="font-mono text-xs font-semibold text-[#225D58]">
                      Core Relationship
                    </div>
                    <div className="mt-1.5 overflow-x-auto whitespace-pre-line font-mono text-[15.5px] font-bold leading-relaxed text-[#16364E] sm:text-lg">
                      <MathText text={briefing.summary.coreFormulation.equation} />
                    </div>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#334E63] sm:text-[14.5px]">
                      <RichText text={briefing.summary.coreFormulation.caption} />
                    </p>
                  </div>
                )}

                <div
                  data-testid="summary-up-next-teaser"
                  className="rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/65 px-4 py-3 text-[13.5px] leading-relaxed text-[#334E63] sm:text-[14.5px]"
                >
                  <div className="font-mono text-xs font-semibold text-[#B84316]">
                    {nextSequentialLesson
                      ? `Up Next${nextSequentialLesson.courseCode ? ` · ${nextSequentialLesson.courseCode}` : ''} — ${nextSequentialLesson.title}`
                      : `Track Complete · ${subject.name}`}
                  </div>
                  <p className="mt-1 text-[#16364E]">
                    {nextSequentialLesson?.centralQuestion ? (
                      <RichText text={nextSequentialLesson.centralQuestion} />
                    ) : (
                      `You’ve finished the ${subject.name} sequence—revisit any interactive lab or explore a connected Odyssey subject next.`
                    )}
                  </p>
                </div>
              </div>

              {/* Clean Single-Line Optional Depth & Review Actions */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E1D6C3] pt-3.5">
                {briefing.summary.formalFormulation && (
                  <button
                    type="button"
                    data-testid="summary-formal-toggle"
                    onClick={() => setActiveSheet('deeper')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] px-3.5 py-2 text-xs font-semibold text-[#16364E] transition-colors hover:border-[#225D58] whitespace-nowrap shrink-0 sm:text-sm"
                  >
                    <GraduationCap
                      className="h-4 w-4 shrink-0 text-[#B84316]"
                      aria-hidden="true"
                    />
                    <span>Go Deeper</span>
                  </button>
                )}
                {activeHowWeKnow && (
                  <button
                    type="button"
                    onClick={() => setActiveSheet('evidence')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] px-3.5 py-2 text-xs font-semibold text-[#16364E] transition-colors hover:border-[#225D58] whitespace-nowrap shrink-0 sm:text-sm"
                  >
                    <FileText
                      className="h-3.5 w-3.5 shrink-0 text-[#B84316]"
                      aria-hidden="true"
                    />
                    <span>How We Know</span>
                  </button>
                )}
                {lesson.connections.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveSheet('connections')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] px-3.5 py-2 text-xs font-semibold text-[#16364E] transition-colors hover:border-[#225D58] whitespace-nowrap shrink-0 sm:text-sm"
                  >
                    <Compass
                      className="h-3.5 w-3.5 shrink-0 text-[#225D58]"
                      aria-hidden="true"
                    />
                    <span>Connections ({lesson.connections.length})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => goToSlide(0, 'backward')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#476072] transition-colors hover:bg-[#EAE0CE] hover:text-[#16364E] whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Restart</span>
                </button>
              </div>
            </article>
          )}

          {/* SUMMARY SLIDE 2+: UNDERLYING PRINCIPLES (BALANCED 2-3 PER SLIDE) */}
          {activeSlide.kind === 'summary-principles' && (
            <article className="flex flex-1 flex-col justify-between rounded-3xl border border-[#D4C6B0] bg-[#FBF7F0] p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between font-mono text-xs sm:text-sm">
                  <span className="font-semibold text-[#225D58]">
                    Underlying Principles
                  </span>
                  {activeSlide.pageCount > 1 && (
                    <span className="tabular-nums text-[#476072]">
                      Part {activeSlide.pageIndex + 1} of {activeSlide.pageCount}
                    </span>
                  )}
                </div>

                <h2 className="mt-2 font-display text-[24px] font-bold leading-tight text-[#16364E] sm:text-[28px]">
                  What Holds This Topic Together
                </h2>

                <ol
                  data-testid="summary-detailed-concepts"
                  className="mt-5 space-y-3.5"
                >
                  {activeSlide.concepts.map((concept, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3.5 rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/75 p-4 sm:p-5"
                    >
                      <span className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#225D58]">
                        {String(activeSlide.startOrdinal + idx).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 space-y-1">
                        {concept.heading && (
                          <h3 className="font-display text-[17px] font-bold leading-snug text-[#16364E] sm:text-lg">
                            <RichText text={concept.heading} />
                          </h3>
                        )}
                        <p className="text-[15.5px] leading-[1.62] text-[#334E63] sm:text-base">
                          <RichText text={concept.explanation} />
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-5 border-t border-[#E1D6C3] pt-3 font-mono text-xs text-[#476072]">
                {lesson.title}
              </div>
            </article>
          )}

          {/* SUMMARY SLIDE: WORDS & SYMBOLS + FORMAL PRECISION SHEET */}
          {activeSlide.kind === 'summary-symbols' && (
            <article className="flex flex-1 flex-col justify-between rounded-3xl border border-[#D4C6B0] bg-[#FBF7F0] p-6 sm:p-8">
              <div className="space-y-5">
                <div>
                  <div className="font-mono text-xs font-semibold text-[#225D58] sm:text-sm">
                    In Plain Words &amp; Symbols
                  </div>
                  <h2 className="mt-2 font-display text-[24px] font-bold leading-tight text-[#16364E] sm:text-[28px]">
                    How the Idea Writes Itself
                  </h2>
                </div>

                {briefing.summary.coreFormulation && (
                  <div data-testid="summary-core-formula" className="space-y-5">
                    <p className="text-[17px] leading-[1.7] text-[#16364E] sm:text-[18px]">
                      <RichText text={briefing.summary.coreFormulation.inPlainWords} />
                    </p>
                    <div className="rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0] px-5 py-5 text-center">
                      <div className="overflow-x-auto font-mono text-[18px] font-semibold text-[#16364E] sm:text-xl">
                        <MathText text={briefing.summary.coreFormulation.equation} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {briefing.summary.formalFormulation ? (
                <button
                  type="button"
                  data-testid="summary-formal-toggle"
                  onClick={() => setActiveSheet('deeper')}
                  className="mt-6 flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-[#CBBCA4] bg-[#F4ECE0]/85 px-4 py-3.5 text-left transition-colors hover:border-[#225D58]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <GraduationCap
                      className="h-5 w-5 shrink-0 text-[#B84316]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block font-mono text-xs font-semibold text-[#B84316]">
                        Go Deeper · Formal Precision
                      </span>
                      <span className="mt-0.5 block font-display text-[15px] font-bold leading-snug text-[#16364E] sm:text-[15.5px]">
                        <RichText text={briefing.summary.formalFormulation.title} />
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#476072]" aria-hidden="true" />
                </button>
              ) : (
                <div className="mt-5 border-t border-[#E1D6C3] pt-3 font-mono text-xs text-[#476072]">
                  {lesson.title}
                </div>
              )}
            </article>
          )}

          {/* FINAL SUMMARY SLIDE: WHERE CURIOSITY LEADS NEXT */}
          {activeSlide.kind === 'summary-curiosity' && (
            <article
              data-testid="summary-curiosity-spark"
              className="flex flex-1 flex-col justify-between rounded-3xl border border-[#D95826]/40 bg-[#FBF7F0] p-6 sm:p-8"
            >
              <div className="space-y-5">
                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#B84316] sm:text-sm">
                  <Telescope className="h-4 w-4" aria-hidden="true" />
                  <span>{briefing.summary.curiositySpark.kicker}</span>
                </div>

                <h2 className="font-display text-[24px] font-bold leading-snug text-[#16364E] sm:text-[28px]">
                  <RichText text={briefing.summary.curiositySpark.question} />
                </h2>

                <p className="text-[16.5px] leading-[1.7] text-[#334E63] sm:text-[17.5px]">
                  <RichText text={briefing.summary.curiositySpark.explorationNote} />
                </p>

                <div className="rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0] p-4 sm:p-5">
                  <div className="font-mono text-xs font-semibold text-[#225D58]">
                    Notice It Beyond This Lesson
                  </div>
                  <p className="mt-1.5 text-[15.5px] leading-[1.64] text-[#16364E] sm:text-base">
                    <RichText text={briefing.summary.curiositySpark.realWorldLens} />
                  </p>
                </div>
              </div>

              {/* Quiet Sheet Triggers for Evidence, Connections & Replay */}
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E1D6C3] pt-4">
                {activeHowWeKnow && (
                  <button
                    type="button"
                    onClick={() => setActiveSheet('evidence')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] px-3.5 py-2 text-xs font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0 sm:text-sm"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 text-[#B84316]" aria-hidden="true" />
                    <span>How We Know</span>
                  </button>
                )}
                {lesson.connections.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveSheet('connections')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] px-3.5 py-2 text-xs font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0 sm:text-sm"
                  >
                    <Compass className="h-3.5 w-3.5 shrink-0 text-[#225D58]" aria-hidden="true" />
                    <span>Connections ({lesson.connections.length})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => goToSlide(0, 'backward')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#476072] hover:bg-[#EAE0CE] hover:text-[#16364E] whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Restart</span>
                </button>
              </div>
            </article>
          )}
        </main>
      </NoScrollSlideViewport>

      {/* Pinned Ergonomic Bottom Action & Feedback Dock (Single-row inline feedback in mobile landscape!) */}
      <footer
        data-testid="lesson-bottom-dock"
        className={`shrink-0 border-t transition-colors duration-150 pb-safe tv-safe-x ${
          dockFeedback
            ? dockFeedback.isCorrect
              ? 'border-[#225D58]/40 bg-[#E4EFEA]'
              : 'border-[#D95826]/40 bg-[#FBECE5]'
            : 'border-[#DFD4C2] bg-[#FBF7F0]'
        }`}
      >
        <div
          className={`mx-auto max-w-4xl ${
            isMobileLandscape ? 'px-safe-x py-1.5' : 'px-3 py-2.5 sm:px-6 sm:py-3'
          }`}
        >
          {dockFeedback && !isMobileLandscape && (
            <div
              role="status"
              data-testid={
                currentStep?.mathInput ? 'math-input-feedback' : 'quiz-feedback-tray'
              }
              className="mb-2 flex items-start justify-between gap-2 text-xs leading-snug sm:text-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 font-bold">
                  {dockFeedback.isCorrect ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#225D58]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="h-4 w-4 shrink-0 text-[#B84316]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      dockFeedback.isCorrect ? 'text-[#225D58]' : 'text-[#B84316]'
                    }
                  >
                    {dockFeedback.headline}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[#16364E]">
                  <RichText text={dockFeedback.body} />
                </p>
              </div>
              {dockFeedback.body.length > 140 && (
                <button
                  type="button"
                  onClick={() => setActiveSheet('feedback')}
                  className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-[#225D58] underline underline-offset-2"
                >
                  More
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            {/* Left Button: Back */}
            {slideIdx > 0 ? (
              <button
                type="button"
                data-testid="lesson-back-btn"
                onClick={handlePrevious}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] font-semibold text-[#16364E] transition-colors hover:border-[#225D58] hover:bg-[#EAE0CE] whitespace-nowrap ${
                  isMobileLandscape
                    ? 'min-h-[38px] px-3 py-1.5 text-xs'
                    : 'min-h-[44px] px-4 py-2 text-xs sm:text-sm'
                }`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>
            ) : (
              <span className="shrink-0 font-mono text-xs text-[#476072]">
                {activeSlide.label}
              </span>
            )}

            {/* Inline Feedback Strip on Short Horizontal Mobile Screens (Zero Card Squeeze!) */}
            {dockFeedback && isMobileLandscape && (
              <div
                role="status"
                data-testid={
                  currentStep?.mathInput ? 'math-input-feedback' : 'quiz-feedback-tray'
                }
                className="flex min-w-0 flex-1 items-center gap-2 text-xs leading-tight"
              >
                {dockFeedback.isCorrect ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#225D58]"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="h-4 w-4 shrink-0 text-[#B84316]"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">
                    <span
                      className={
                        dockFeedback.isCorrect ? 'text-[#225D58]' : 'text-[#B84316]'
                      }
                    >
                      {dockFeedback.headline}
                    </span>
                    <span className="font-normal text-[#16364E]">
                      {' — '}
                      <RichText text={dockFeedback.body} />
                    </span>
                  </p>
                </div>
                {dockFeedback.body.length > 68 && (
                  <button
                    type="button"
                    onClick={() => setActiveSheet('feedback')}
                    className="shrink-0 rounded-lg px-1.5 py-1 text-xs font-semibold text-[#225D58] underline underline-offset-2"
                  >
                    More
                  </button>
                )}
              </div>
            )}

            {/* Right Primary CTA */}
            <div className={dockFeedback && isMobileLandscape ? 'shrink-0' : 'ml-auto'}>
              {needsCheckAction ? (
                <button
                  type="button"
                  data-testid={
                    currentStep?.mathInput
                      ? 'check-math-input-btn'
                      : 'lesson-check-btn'
                  }
                  disabled={!canCheckAction}
                  onClick={() =>
                    currentStep?.mathInput
                      ? handleCheckMathInput()
                      : handleCheckAnswer()
                  }
                  className={`inline-flex items-center gap-2 rounded-xl bg-[#225D58] font-semibold text-white transition-colors hover:bg-[#194A46] disabled:cursor-not-allowed disabled:bg-[#CBBCA4] disabled:text-[#476072] whitespace-nowrap ${
                    isMobileLandscape
                      ? 'min-h-[38px] px-4 py-1.5 text-xs'
                      : 'min-h-[44px] px-5 py-2 text-sm sm:px-6'
                  }`}
                >
                  <span>Check Answer</span>
                </button>
              ) : isLastSlide ? (
                nextSequentialLesson ? (
                  <button
                    type="button"
                    data-testid="next-lesson-btn"
                    onClick={() => onNavigateLesson(nextSequentialLesson.id)}
                    className={`inline-flex items-center gap-2 rounded-xl bg-[#225D58] font-semibold text-white transition-colors hover:bg-[#194A46] whitespace-nowrap ${
                      isMobileLandscape
                        ? 'min-h-[38px] px-4 py-1.5 text-xs'
                        : 'min-h-[44px] px-5 py-2 text-sm sm:px-6'
                    }`}
                  >
                    <span>
                      Next Lesson
                      {nextSequentialLesson.courseCode
                        ? `: ${nextSequentialLesson.courseCode}`
                        : ''}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="finish-lesson-btn"
                    onClick={() => onExit(lesson.subjectId)}
                    className={`inline-flex items-center gap-2 rounded-xl bg-[#225D58] font-semibold text-white transition-colors hover:bg-[#194A46] whitespace-nowrap ${
                      isMobileLandscape
                        ? 'min-h-[38px] px-4 py-1.5 text-xs'
                        : 'min-h-[44px] px-5 py-2 text-sm sm:px-6'
                    }`}
                  >
                    <span>Done</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )
              ) : (
                <button
                  type="button"
                  data-testid={
                    slideIdx === 0 ? 'lesson-start-btn' : 'lesson-continue-btn'
                  }
                  onClick={handleAdvance}
                  className={`inline-flex items-center gap-2 rounded-xl bg-[#225D58] font-semibold text-white transition-colors hover:bg-[#194A46] whitespace-nowrap ${
                    isMobileLandscape
                      ? 'min-h-[38px] px-4 py-1.5 text-xs'
                      : 'min-h-[44px] px-5 py-2 text-sm sm:px-6'
                  }`}
                >
                  <span>
                    {isLastIntroSlide
                      ? 'Start Lesson'
                      : isLastStepBeforeSummary
                        ? 'View Summary'
                        : 'Continue'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* Zero-Scroll Paginated Sheet Modal */}
      {sheetProps && (
        <PagedSheetModal
          isOpen={Boolean(activeSheet)}
          title={sheetProps.title}
          kicker={sheetProps.kicker}
          pages={sheetProps.pages}
          testId={sheetProps.testId}
          onClose={() => setActiveSheet(null)}
        />
      )}
    </div>
  );
};
