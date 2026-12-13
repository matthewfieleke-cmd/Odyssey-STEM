import React, { useState } from 'react';
import type { CosmicTimelineConfig } from '../../types/curriculum';
import {
  COSMIC_THRESHOLDS,
  formatYearsAgo,
  getNearestThresholdIndex,
  logProgressToYearsAgo,
  yearsAgoToLogProgress,
} from '../../engine/simulations';

interface CosmicTimelineWidgetProps {
  config: CosmicTimelineConfig;
  accentColor: string;
}

export const CosmicTimelineWidget: React.FC<CosmicTimelineWidgetProps> = ({
  config,
  accentColor,
}) => {
  const initialThreshold = COSMIC_THRESHOLDS[config.initialThresholdIndex] ?? COSMIC_THRESHOLDS[0];
  const [logProgress, setLogProgress] = useState(
    yearsAgoToLogProgress(initialThreshold.yearsAgo)
  );

  const yearsAgo = logProgressToYearsAgo(logProgress);
  const activeIdx = getNearestThresholdIndex(yearsAgo);
  const activeThreshold = COSMIC_THRESHOLDS[activeIdx];

  const jumpToThreshold = (idx: number) => {
    const th = COSMIC_THRESHOLDS[idx];
    if (!th) return;
    setLogProgress(yearsAgoToLogProgress(th.yearsAgo));
  };

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="cosmic-timeline-widget"
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1.5">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            Cosmic Timeline (log₁₀)
          </span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
            {formatYearsAgo(yearsAgo)}
          </span>
        </div>
        <div className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
          Energy: <strong className="text-zinc-900 dark:text-zinc-100">{activeThreshold.energyDensity}</strong>
        </div>
      </div>

      {/* Logarithmic Threshold Track */}
      <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <div className="mb-2 grid grid-cols-8 gap-1">
          {COSMIC_THRESHOLDS.map((th, idx) => (
            <button
              key={th.id}
              type="button"
              onClick={() => jumpToThreshold(idx)}
              className={`rounded-md py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                idx === activeIdx
                  ? 'text-white'
                  : 'border border-[#E2E0D8] bg-white text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300'
              }`}
              style={idx === activeIdx ? { backgroundColor: accentColor } : undefined}
            >
              T{th.id}
            </button>
          ))}
        </div>

        <div className="mb-2">
          <div className="mb-0.5 flex items-center justify-between text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
            <label htmlFor="cosmic-log-slider">13.8B yrs ago (Big Bang)</label>
            <span>Today (Silicon Era)</span>
          </div>
          <input
            id="cosmic-log-slider"
            type="range"
            min={0}
            max={1}
            step={0.005}
            value={logProgress}
            onChange={(e) => setLogProgress(parseFloat(e.target.value))}
            style={{ '--slider-accent': accentColor } as React.CSSProperties}
            className="odyssey-slider w-full"
          />
        </div>

        {/* Active Threshold Detail Card */}
        <div className="mt-2.5 border-t border-[#E6E4DD] pt-2.5 dark:border-[#242B37]">
          <div className="flex flex-wrap items-baseline justify-between gap-1.5">
            <h4 className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {activeThreshold.name}
            </h4>
            <span className="font-mono text-[11px] font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
              {activeThreshold.yearsAgoLabel}
            </span>
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div>
              <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                Goldilocks Conditions
              </div>
              <p className="mt-0.5 text-xs leading-snug text-zinc-800 dark:text-zinc-200">
                {activeThreshold.goldilocksConditions}
              </p>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                Emergent Complexity
              </div>
              <p className="mt-0.5 text-xs leading-snug text-zinc-800 dark:text-zinc-200">
                {activeThreshold.newComplexity}
              </p>
            </div>
          </div>

          {config.highlightElements && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#ECEAE4] pt-2 text-[11px] dark:border-[#242B37]">
              <div className="text-zinc-600 dark:text-zinc-400">
                Elements:{' '}
                <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                  {activeThreshold.elementsAvailable.join(' · ')}
                </span>
              </div>
              <div className="text-zinc-500 dark:text-zinc-400">
                Bridges: <span className="font-medium text-zinc-800 dark:text-zinc-200">{activeThreshold.connectedSubjects.join(' / ')}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
