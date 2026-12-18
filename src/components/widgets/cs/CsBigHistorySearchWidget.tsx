import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  StepForward,
  XCircle,
} from 'lucide-react';
import type { CsBigHistorySearchConfig } from '../../../types/curriculum';
import {
  BIG_HISTORY_31_CARDS,
  evaluateCardDiscard,
  getDeterministicShuffledCards,
  traceBinarySearchOnCards,
} from '../../../engine/csSimulations';
import { useSequentialStepper } from '../../../hooks/useSequentialStepper';

interface Props {
  config: CsBigHistorySearchConfig;
  accentColor: string;
}

const BINARY_SEARCH_PYTHON_LINES = [
  'def find_year(years, target):',
  '    low = 0',
  '    high = len(years) - 1',
  '    while low <= high:',
  '        mid = (low + high) // 2',
  '        if years[mid] == target: return mid',
  '        elif years[mid] < target:',
  '            low = mid + 1   # discard left half',
  '        else:',
  '            high = mid - 1  # discard right half',
  '    return -1',
];

export const CsBigHistorySearchWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [phase, setPhase] = useState<'discover' | 'code-sync' | 'shuffle-break'>(
    config.initialPhase
  );
  const [targetYear, setTargetYear] = useState<number>(config.targetYear);

  // Discover phase state
  const [lowBound, setLowBound] = useState<number>(0);
  const [highBound, setHighBound] = useState<number>(BIG_HISTORY_31_CARDS.length - 1);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [pendingRevealIdx, setPendingRevealIdx] = useState<number | null>(null);
  const [discoverFeedback, setDiscoverFeedback] = useState<{
    kind: 'info' | 'error' | 'success';
    text: string;
  } | null>(null);
  const [foundTarget, setFoundTarget] = useState<boolean>(false);

  // Code-sync & Shuffle-break state
  const [syncStep, setSyncStep] = useState<number>(1);
  const [shuffleStep, setShuffleStep] = useState<number>(1);
  const [revealedHiddenTarget, setRevealedHiddenTarget] = useState<boolean>(false);

  const shuffledCards = useMemo(() => getDeterministicShuffledCards(BIG_HISTORY_31_CARDS), []);
  const sortedTrace = useMemo(
    () => traceBinarySearchOnCards(BIG_HISTORY_31_CARDS, targetYear),
    [targetYear]
  );
  const shuffledTrace = useMemo(
    () => traceBinarySearchOnCards(shuffledCards, 1947),
    [shuffledCards]
  );

  const syncStepper = useSequentialStepper({
    step: syncStep,
    setStep: setSyncStep,
    minStep: 1,
    targetStep: sortedTrace.steps.length,
    intervalMs: 480,
  });

  const shuffleStepper = useSequentialStepper({
    step: shuffleStep,
    setStep: setShuffleStep,
    minStep: 1,
    targetStep: shuffledTrace.steps.length,
    intervalMs: 520,
  });

  const resetDiscover = (nextYear = targetYear) => {
    syncStepper.stop();
    setTargetYear(nextYear);
    setLowBound(0);
    setHighBound(BIG_HISTORY_31_CARDS.length - 1);
    setRevealedIndices([]);
    setPendingRevealIdx(null);
    setDiscoverFeedback(null);
    setFoundTarget(false);
    setSyncStep(1);
  };

  const handleRevealCard = (idx: number) => {
    if (foundTarget) return;
    if (idx < lowBound || idx > highBound) return;
    if (pendingRevealIdx !== null) return;
    if (!revealedIndices.includes(idx)) {
      setRevealedIndices((prev) => [...prev, idx]);
    }
    setPendingRevealIdx(idx);
    const card = BIG_HISTORY_31_CARDS[idx];
    if (card.year === targetYear) {
      setDiscoverFeedback({
        kind: 'success',
        text: `Card #${idx} is ${card.year} (${card.event})! Confirm "Found Target" below.`,
      });
    } else {
      setDiscoverFeedback({
        kind: 'info',
        text: `Revealed Card #${idx}: ${card.year} — ${card.event}. Which remaining side can still contain ${targetYear}?`,
      });
    }
  };

  const handleDiscardChoice = (keepSide: 'left' | 'right' | 'found') => {
    if (pendingRevealIdx === null) return;
    const card = BIG_HISTORY_31_CARDS[pendingRevealIdx];
    const check = evaluateCardDiscard(card.year, targetYear, keepSide);

    if (!check.valid) {
      // Keep the revealed year visible and ask which direction leads toward target!
      setDiscoverFeedback({
        kind: 'error',
        text: check.feedback,
      });
      return;
    }

    if (keepSide === 'found') {
      setFoundTarget(true);
      setPendingRevealIdx(null);
      setDiscoverFeedback({
        kind: 'success',
        text: `${check.feedback} Completed in ${revealedIndices.length} reveal(s) ${
          revealedIndices.length <= 5
            ? '— within the 5-reveal guarantee!'
            : '— try starting at the exact middle (#15) to guarantee ≤ 5 reveals every time.'
        }`,
      });
      return;
    }

    if (keepSide === 'left') {
      setHighBound(Math.min(highBound, pendingRevealIdx - 1));
    } else {
      setLowBound(Math.max(lowBound, pendingRevealIdx + 1));
    }
    setPendingRevealIdx(null);
    setDiscoverFeedback({
      kind: 'success',
      text: check.feedback,
    });
  };

  const activeSync =
    sortedTrace.steps[Math.min(syncStep - 1, sortedTrace.steps.length - 1)];
  const activeShuffle =
    shuffledTrace.steps[Math.min(shuffleStep - 1, shuffledTrace.steps.length - 1)];
  const remainingCandidates = Math.max(0, highBound - lowBound + 1);

  return (
    <section
      data-testid="cs-bighistory-search-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      {/* Header + 3-Phase Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Model Lesson Lab · 31 Big History Event Cards
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Find One Year in Five Reveals
          </h3>
        </div>

        <div
          role="group"
          aria-label="Binary search lab phase"
          className="inline-flex flex-wrap rounded-xl border border-[#DDDAD0] bg-[#FAF9F6] p-1 text-xs font-semibold dark:border-[#28303D] dark:bg-[#0E1117]"
        >
          <button
            type="button"
            data-testid="bh-tab-discover"
            aria-pressed={phase === 'discover'}
            onClick={() => {
              syncStepper.stop();
              shuffleStepper.stop();
              setPhase('discover');
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition-colors ${
              phase === 'discover'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            1. Play 31 Cards
          </button>
          <button
            type="button"
            data-testid="bh-tab-code-sync"
            aria-pressed={phase === 'code-sync'}
            onClick={() => {
              syncStepper.stop();
              shuffleStepper.stop();
              setPhase('code-sync');
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition-colors ${
              phase === 'code-sync'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            2. Side-by-Side Python
          </button>
          <button
            type="button"
            data-testid="bh-tab-shuffle"
            aria-pressed={phase === 'shuffle-break'}
            onClick={() => {
              syncStepper.stop();
              shuffleStepper.stop();
              setPhase('shuffle-break');
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition-colors ${
              phase === 'shuffle-break'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            3. Shuffle &amp; Break
          </button>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      {/* PHASE 1: Interactive 31-Card Discovery */}
      {phase === 'discover' && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 text-xs dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Target Year:{' '}
                <strong
                  data-testid="bh-target-year"
                  style={{ color: accentColor }}
                  className="font-mono text-sm"
                >
                  {targetYear}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Reveals:{' '}
                <strong data-testid="bh-reveal-count" className="font-mono tabular-nums">
                  {revealedIndices.length} / 5
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Remaining:{' '}
                <strong data-testid="bh-remaining-count" className="font-mono tabular-nums">
                  {remainingCandidates}
                </strong>{' '}
                cards [{lowBound}..{highBound}]
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {[1947, 1543, 2012].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => resetDiscover(yr)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] ${
                    targetYear === yr
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-[#DDDAD0] bg-white text-zinc-600 dark:border-[#2C3544] dark:bg-[#161B22] dark:text-zinc-300'
                  }`}
                >
                  {yr}
                </button>
              ))}
              <button
                type="button"
                onClick={() => resetDiscover(targetYear)}
                aria-label="Reset 31-card deck"
                className="inline-flex items-center gap-1 rounded-md border border-[#D8D6CE] bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>

          {/* 31 Cards Grid */}
          <div
            data-testid="bh-31-cards-grid"
            className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 md:grid-cols-11"
          >
            {BIG_HISTORY_31_CARDS.map((card, idx) => {
              const isRevealed = revealedIndices.includes(idx);
              const isPending = pendingRevealIdx === idx;
              const isEliminated = idx < lowBound || idx > highBound;
              const isFoundCard = foundTarget && card.year === targetYear;

              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`bh-card-${idx}`}
                  disabled={isEliminated || (pendingRevealIdx !== null && !isPending) || foundTarget}
                  onClick={() => handleRevealCard(idx)}
                  aria-label={`Card ${idx}${isRevealed ? `, year ${card.year}` : ', face down'}${
                    isEliminated ? ', ruled out' : ', active candidate'
                  }`}
                  className={`flex flex-col items-center justify-center rounded-lg border px-1 py-2 font-mono text-[11px] transition-all ${
                    isFoundCard
                      ? 'border-emerald-600 bg-emerald-600 font-bold text-white'
                      : isPending
                        ? 'border-amber-500 bg-amber-50 font-bold text-amber-950 ring-2 ring-amber-400/50 dark:bg-amber-950/50 dark:text-amber-100'
                        : isEliminated
                          ? 'border-[#ECEAE4] bg-[#F4F3EE] text-zinc-400 opacity-45 line-through dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-600'
                          : isRevealed
                            ? 'border-teal-500/50 bg-teal-50 font-semibold text-teal-900 dark:bg-teal-950/35 dark:text-teal-200'
                            : 'border-[#D8D6CE] bg-white text-zinc-700 hover:border-teal-600 hover:bg-teal-50/40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  <span className="text-[9.5px] opacity-70">#{idx}</span>
                  <span className="mt-0.5 text-xs font-bold">{isRevealed ? card.year : '?'}</span>
                </button>
              );
            })}
          </div>

          {/* Decision Panel after Revealing a Card */}
          {pendingRevealIdx !== null && (
            <div
              data-testid="bh-discard-controls"
              className="rounded-xl border border-amber-400/60 bg-amber-50/70 p-3.5 dark:border-amber-700/50 dark:bg-amber-950/25"
            >
              <div className="text-xs font-bold text-amber-950 dark:text-amber-200">
                Card #{pendingRevealIdx} shows {BIG_HISTORY_31_CARDS[pendingRevealIdx].year}:{' '}
                <span className="font-normal">
                  {BIG_HISTORY_31_CARDS[pendingRevealIdx].event}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="bh-keep-left-btn"
                  onClick={() => handleDiscardChoice('left')}
                  className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
                >
                  ← Keep Left (#{lowBound}..#{pendingRevealIdx - 1})
                </button>
                <button
                  type="button"
                  data-testid="bh-keep-right-btn"
                  onClick={() => handleDiscardChoice('right')}
                  className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
                >
                  Keep Right (#{pendingRevealIdx + 1}..#{highBound}) →
                </button>
                <button
                  type="button"
                  data-testid="bh-found-btn"
                  onClick={() => handleDiscardChoice('found')}
                  style={{ backgroundColor: accentColor }}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Found {targetYear}!
                </button>
              </div>
            </div>
          )}

          {discoverFeedback && (
            <div
              role="status"
              data-testid="bh-feedback"
              className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                discoverFeedback.kind === 'success'
                  ? 'border-emerald-600/30 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100'
                  : discoverFeedback.kind === 'error'
                    ? 'border-rose-500/40 bg-rose-50 text-rose-950 dark:bg-rose-950/35 dark:text-rose-100'
                    : 'border-[#ECEAE4] bg-[#FAF9F6] text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {discoverFeedback.text}
            </div>
          )}
        </div>
      )}

      {/* PHASE 2: Side-by-Side Python Trace with Interval Highlighting */}
      {phase === 'code-sync' && activeSync && (
        <div className="mt-4 space-y-4" data-testid="bh-code-sync-panel">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  Remaining Interval [{activeSync.low}..{activeSync.high}] ({activeSync.remainingCount} cards)
                </span>
                <span className="font-mono font-bold" style={{ color: accentColor }}>
                  low={activeSync.low}, mid={activeSync.mid}, high={activeSync.high}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-5 gap-1.5 sm:grid-cols-6">
                {BIG_HISTORY_31_CARDS.map((card, idx) => {
                  const inWindow = idx >= activeSync.low && idx <= activeSync.high;
                  const isMid = idx === activeSync.mid;
                  return (
                    <div
                      key={idx}
                      className={`rounded-md border px-1 py-1.5 text-center font-mono text-[10.5px] tabular-nums ${
                        isMid
                          ? 'border-teal-600 bg-teal-600 font-bold text-white'
                          : inWindow
                            ? 'border-teal-400/50 bg-teal-50/70 text-teal-950 dark:bg-teal-950/35 dark:text-teal-200'
                            : 'border-[#ECEAE4] bg-white text-zinc-400 opacity-35 dark:border-[#242B37] dark:bg-[#161B22]'
                      }`}
                    >
                      <div className="text-[9px] opacity-75">#{idx}</div>
                      <div className="tracking-tight">{card.year}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#242B37] bg-[#0F172A] p-3 font-mono text-xs text-slate-200">
              <div>
                {BINARY_SEARCH_PYTHON_LINES.map((line, i) => {
                  const ln = i + 1;
                  const active = activeSync.pythonLine === ln;
                  return (
                    <div
                      key={ln}
                      className={`flex gap-2 rounded px-1.5 py-0.5 ${
                        active ? 'bg-teal-500/30 font-bold text-teal-100' : ''
                      }`}
                    >
                      <span className="w-4 text-right text-slate-500">{ln}</span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    syncStepper.stop();
                    setSyncStep(1);
                  }}
                  className="rounded-lg border border-slate-600 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-800"
                >
                  Restart
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="bh-sync-step-btn"
                    disabled={syncStep >= sortedTrace.steps.length}
                    onClick={() => {
                      syncStepper.stop();
                      setSyncStep((s) => Math.min(s + 1, sortedTrace.steps.length));
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-45"
                  >
                    <StepForward className="h-3.5 w-3.5" />
                    Step ({syncStep}/{sortedTrace.steps.length})
                  </button>
                  <button
                    type="button"
                    data-testid="bh-sync-run-btn"
                    onClick={() => syncStepper.toggleRun()}
                    style={{ backgroundColor: accentColor }}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-white hover:opacity-92"
                  >
                    {syncStepper.isPlaying ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5" />
                    )}
                    {syncStepper.isPlaying ? 'Pause' : 'Run'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-teal-500/30 bg-teal-50/60 px-3.5 py-2.5 text-xs text-teal-950 dark:bg-teal-950/30 dark:text-teal-100">
            <strong>Step {activeSync.step}:</strong> Checked <code>years[{activeSync.mid}]</code> ={' '}
            <strong>{activeSync.midYear}</strong> against target <strong>{targetYear}</strong> →{' '}
            {activeSync.decision === 'found'
              ? `Exact match! Found in ${activeSync.step} reveals (31 → 15 → 7 → 3 → 1 guarantees ≤ 5).`
              : activeSync.decision === 'go-right'
                ? `${activeSync.midYear} < ${targetYear}, so set low = ${activeSync.mid + 1} (discard left half).`
                : `${activeSync.midYear} > ${targetYear}, so set high = ${activeSync.mid - 1} (discard right half).`}
          </div>
        </div>
      )}

      {/* PHASE 3: Shuffled Deck Counterexample */}
      {phase === 'shuffle-break' && activeShuffle && (
        <div className="mt-4 space-y-3" data-testid="bh-shuffle-panel">
          <div className="rounded-xl border border-rose-500/35 bg-rose-50/75 px-3.5 py-2.5 text-xs text-rose-950 dark:bg-rose-950/30 dark:text-rose-100">
            <strong>Shuffled Deck Experiment (Target: 1947):</strong> The same 31 Big History cards are now out of chronological order. Step binary search below to pinpoint the exact moment it throws away 1947!
          </div>

          <div className="grid grid-cols-6 gap-1 sm:grid-cols-8">
            {shuffledCards.map((card, idx) => {
              const inWindow = idx >= activeShuffle.low && idx <= activeShuffle.high;
              const isMid = idx === activeShuffle.mid;
              const isActually1947 = card.year === 1947;
              return (
                <div
                  key={idx}
                  className={`rounded-md border px-1 py-1.5 text-center font-mono text-[10.5px] ${
                    revealedHiddenTarget && isActually1947
                      ? 'border-rose-600 bg-rose-600 font-bold text-white'
                      : isMid
                        ? 'border-amber-600 bg-amber-500 font-bold text-white'
                        : inWindow
                          ? 'border-[#D8D6CE] bg-white text-zinc-800 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-200'
                          : 'border-[#ECEAE4] bg-[#F4F3EE] text-zinc-400 opacity-45 dark:border-[#242B37] dark:bg-[#0E1117]'
                  }`}
                >
                  <div className="text-[9px] opacity-75">#{idx}</div>
                  <div>{isMid || (revealedHiddenTarget && isActually1947) ? card.year : '?'}</div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="bh-shuffle-step-btn"
                disabled={shuffleStep >= shuffledTrace.steps.length}
                onClick={() => {
                  shuffleStepper.stop();
                  setShuffleStep((s) => Math.min(s + 1, shuffledTrace.steps.length));
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D8D6CE] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-45 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step Shuffled Search ({shuffleStep}/{shuffledTrace.steps.length})
              </button>
              <button
                type="button"
                data-testid="bh-shuffle-run-btn"
                onClick={() => shuffleStepper.toggleRun()}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold text-white hover:opacity-92"
              >
                {shuffleStepper.isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {shuffleStepper.isPlaying ? 'Pause' : 'Run Search'}
              </button>
              <button
                type="button"
                data-testid="bh-reveal-broken-target-btn"
                onClick={() => setRevealedHiddenTarget((v) => !v)}
                className="rounded-xl border border-rose-500/40 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:bg-[#0E1117] dark:text-rose-300"
              >
                {revealedHiddenTarget ? 'Hide Where 1947 Was' : 'Reveal Where 1947 Was Hiding'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                shuffleStepper.stop();
                setShuffleStep(1);
                setRevealedHiddenTarget(false);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div
            role="status"
            data-testid="bh-shuffle-diagnosis"
            className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 text-xs leading-relaxed text-zinc-800 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-200"
          >
            {activeShuffle.discardedTargetInUnsortedDeck ? (
              <span className="inline-flex items-start gap-1.5 text-rose-800 dark:text-rose-300">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Reasoning broke right here (Step {activeShuffle.step})!</strong> Card #
                  {activeShuffle.mid} is {activeShuffle.midYear} &lt; 1947, so binary search threw
                  away cards #0..#{activeShuffle.mid}. Because the deck is shuffled, 1947 was
                  actually sitting on card #{shuffledTrace.actualTargetIndex} inside the discarded
                  left half!
                </span>
              </span>
            ) : shuffleStep >= shuffledTrace.steps.length ? (
              <span className="inline-flex items-start gap-1.5 text-rose-800 dark:text-rose-300">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Binary search returned <code>-1</code> (not found) even though 1947 is in the
                  deck at card #{shuffledTrace.actualTargetIndex} — it discarded 1947 on Step 1!
                </span>
              </span>
            ) : (
              <span className="inline-flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                <span>
                  Step {activeShuffle.step}: checked card #{activeShuffle.mid} ({activeShuffle.midYear}).
                </span>
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
