import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { AlgorithmTraceConfig } from '../../types/curriculum';
import { generateBinarySearchTrace } from '../../engine/simulations';

interface AlgorithmTraceWidgetProps {
  config: AlgorithmTraceConfig;
  accentColor: string;
}

const PRESET_TARGETS = [15, 50, 99, 137];

export const AlgorithmTraceWidget: React.FC<AlgorithmTraceWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [target, setTarget] = useState(config.target);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const trace = useMemo(
    () => generateBinarySearchTrace(config.array, target),
    [config.array, target]
  );

  const currentStep = trace.steps[Math.min(stepIdx, trace.steps.length - 1)];
  const isLastStep = stepIdx >= trace.steps.length - 1;

  useEffect(() => {
    if (!isPlaying) return;
    if (isLastStep) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, trace.steps.length - 1));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [isPlaying, isLastStep, stepIdx, trace.steps.length]);

  const handleSelectTarget = (nextTarget: number) => {
    setIsPlaying(false);
    setTarget(nextTarget);
    setStepIdx(0);
  };

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="algorithm-trace-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            Target: <span className="font-mono tabular-nums">{target}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Step {stepIdx + 1} of {trace.steps.length}
          </span>
        </div>

        {config.allowTargetChange && (
          <div className="flex items-center gap-1 rounded-lg bg-[#F3F2EE] p-1 dark:bg-[#0E1117]">
            {PRESET_TARGETS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleSelectTarget(val)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
                  target === val
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#242B37] dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {val === 50 ? '50 (absent)' : val}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sorted Array Visualization */}
      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[460px] grid-cols-15 gap-1.5">
          {config.array.map((value, idx) => {
            const inWindow =
              currentStep.comparison !== 'not-found' &&
              idx >= currentStep.low &&
              idx <= currentStep.high;
            const isMid = idx === currentStep.mid;
            const isFound = isMid && currentStep.comparison === 'found';

            return (
              <div key={idx} className="flex flex-col items-center">
                <div className="mb-1 h-4 font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                  {isMid ? 'mid' : idx === currentStep.low && inWindow ? 'lo' : idx === currentStep.high && inWindow ? 'hi' : ''}
                </div>
                <div
                  className={`flex h-11 w-full items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-all duration-200 ${
                    isFound
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : isMid
                        ? 'text-white shadow-sm'
                        : inWindow
                          ? 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-900 dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-100'
                          : 'border-transparent bg-zinc-100/70 text-zinc-400 line-through dark:bg-zinc-900/60 dark:text-zinc-600'
                  }`}
                  style={
                    isMid && !isFound
                      ? { backgroundColor: accentColor, borderColor: accentColor }
                      : undefined
                  }
                >
                  {value}
                </div>
                <div className="mt-1 font-mono text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  {idx}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Explanation & Linear Comparison */}
      <div className="mt-3 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{currentStep.note}</p>
        {config.compareLinear && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              Binary checks so far:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {currentStep.comparison === 'not-found' ? trace.steps.length - 1 : stepIdx + 1}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Linear scan checks needed:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {trace.linearComparisons}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Active window:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {currentStep.remainingCount} items
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* Playback Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (isLastStep) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            style={{ backgroundColor: accentColor }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : isLastStep ? 'Replay' : 'Play'}
          </button>

          <button
            type="button"
            disabled={isLastStep}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => Math.min(prev + 1, trace.steps.length - 1));
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D6CE] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-45 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-200 dark:hover:bg-[#262F3D]"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Step Forward
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset binary search trace"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D6CE] bg-white px-3 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-300 dark:hover:bg-[#262F3D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {config.promptHint && (
          <span className="text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</span>
        )}
      </div>
    </div>
  );
};
