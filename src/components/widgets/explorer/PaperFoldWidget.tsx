import React, { useState } from 'react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import type { PaperFoldConfig } from '../../../types/curriculum';
import {
  PAPER_FOLD_MILESTONES,
  computePaperFoldState,
} from '../../../engine/explorerSimulations';

interface PaperFoldWidgetProps {
  config: PaperFoldConfig;
  accentColor: string;
}

export const PaperFoldWidget: React.FC<PaperFoldWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [folds, setFolds] = useState(config.initialFolds);
  const state = computePaperFoldState(folds, config.paperThicknessMm ?? 0.1);

  const step = (delta: number) => {
    setFolds((prev) => Math.max(0, Math.min(42, prev + delta)));
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="paper-fold-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mission Toy · Exponential Folding Tower
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {state.folds} folds → {state.formattedThickness}
          </div>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            state.reachedMoon
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-[#F4F3EE] text-zinc-700 dark:bg-[#242B37] dark:text-zinc-200'
          }`}
        >
          {state.reachedMoon && <Sparkles className="h-3.5 w-3.5" />}
          <span>{state.milestone.label}</span>
        </div>
      </div>

      {/* Interactive SVG Vertical Scale Visualizer */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 210"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Paper stack at ${state.folds} folds is ${state.formattedThickness} tall, reaching ${state.milestone.label}`}
        >
          {/* Reference Landmark Markers across logarithmic scale */}
          {PAPER_FOLD_MILESTONES.filter((_, idx) => [0, 3, 5, 7].includes(idx)).map((m) => {
            const minLog = Math.log10(0.0001);
            const maxLog = Math.log10(384_400_000 * 1.2);
            const ratio = Math.max(
              0,
              Math.min(1, (Math.log10(m.heightMeters) - minLog) / (maxLog - minLog))
            );
            const x = 44 + ratio * 424;
            const reached = state.thicknessMeters >= m.heightMeters * 0.9;
            return (
              <g key={m.label}>
                <line
                  x1={x}
                  y1="38"
                  x2={x}
                  y2="132"
                  stroke={reached ? accentColor : '#CBD5E1'}
                  strokeWidth={reached ? 2 : 1.2}
                  strokeDasharray="3 3"
                  className={reached ? '' : 'dark:stroke-zinc-700'}
                />
                <circle
                  cx={x}
                  cy="38"
                  r="5"
                  fill={reached ? accentColor : '#94A3B8'}
                />
                <text
                  x={x}
                  y="24"
                  textAnchor="middle"
                  className="fill-zinc-700 font-sans text-[10px] font-semibold dark:fill-zinc-300"
                >
                  {m.label}
                </text>
                <text
                  x={x}
                  y="148"
                  textAnchor="middle"
                  className="fill-zinc-500 font-mono text-[9.5px] dark:fill-zinc-400"
                >
                  {m.shortHeight}
                </text>
              </g>
            );
          })}

          {/* Track Background */}
          <rect
            x="44"
            y="84"
            width="424"
            height="18"
            rx="9"
            className="fill-[#E5E2D9] dark:fill-[#242B37]"
          />

          {/* Exponential Growth Bar */}
          <rect
            x="44"
            y="84"
            width={Math.max(12, state.logProgress * 424)}
            height="18"
            rx="9"
            fill={state.reachedMoon ? '#059669' : accentColor}
          />

          {/* Moon icon at the far right */}
          <circle
            cx="474"
            cy="93"
            r="14"
            fill={state.reachedMoon ? '#FDE047' : '#CBD5E1'}
            stroke={state.reachedMoon ? '#CA8A04' : '#94A3B8'}
            strokeWidth="2"
          />
          <circle cx="469" cy="89" r="3" fill="#000000" fillOpacity="0.12" />
          <circle cx="478" cy="96" r="2.2" fill="#000000" fillOpacity="0.12" />

          {/* Bottom Comparison Strip: Exponential vs Linear */}
          <text
            x="44"
            y="182"
            className="fill-zinc-700 font-mono text-[11px] font-semibold dark:fill-zinc-200"
          >
            Doubling (×2): {state.layers.toLocaleString('en-US')} layers ({state.formattedThickness})
          </text>
          <text
            x="44"
            y="200"
            className="fill-zinc-500 font-mono text-[10.5px] dark:fill-zinc-400"
          >
            Linear (+1 sheet each time): only {state.linearThicknessMm.toFixed(1)} mm!
          </text>
        </svg>
      </div>

      {/* Touch-friendly +/- & Slider Controls */}
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Decrease folds"
            onClick={() => step(-1)}
            disabled={folds <= 0}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Minus className="h-4 w-4" />
          </button>

          <div className="flex-1">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <span>Number of Folds</span>
              <span className="font-mono font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                2^{folds} layers
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={42}
              step={1}
              value={folds}
              aria-label="Number of paper folds"
              onChange={(e) => setFolds(Number(e.target.value))}
              className="mt-1.5 w-full accent-blue-600"
            />
          </div>

          <button
            type="button"
            aria-label="Increase folds"
            onClick={() => step(1)}
            disabled={folds >= 42}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Jump Presets */}
        <div className="flex flex-wrap gap-2">
          {[0, 10, 27, 41, 42].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setFolds(preset)}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                folds === preset
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {preset} folds
            </button>
          ))}
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          {config.promptHint}
        </p>
      )}
    </div>
  );
};
