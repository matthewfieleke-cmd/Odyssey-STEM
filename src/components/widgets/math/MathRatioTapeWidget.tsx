import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { MathRatioTapeConfig } from '../../../types/curriculum';

interface MathRatioTapeWidgetProps {
  config: MathRatioTapeConfig;
  accentColor: string;
}

export const MathRatioTapeWidget: React.FC<MathRatioTapeWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [scale, setScale] = useState(config.initialScale);

  if (config.mode === 'percent-grid') {
    const pct = Math.max(0, Math.min(100, Math.round(scale)));
    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-ratio-tape-widget"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Interactive 10×10 Percent Grid (“Per Hundred”)
            </div>
            <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {pct}% = {pct}/100 = {(pct / 100).toFixed(2)}
            </div>
          </div>
          <span className="font-mono text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            {pct}% of {config.baseRight} = {((pct / 100) * config.baseRight).toFixed(1)}
          </span>
        </div>

        <div className="mt-4 flex justify-center rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="grid grid-cols-10 gap-1">
            {Array.from({ length: 100 }, (_, i) => (
              <div
                key={i}
                className={`h-4 w-4 rounded-[3px] transition-colors ${
                  i < pct ? '' : 'bg-[#E2E8F0] dark:bg-[#242B37]'
                }`}
                style={i < pct ? { backgroundColor: accentColor } : undefined}
              />
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Decrease percentage"
            onClick={() => setScale((s) => Math.max(0, s - 5))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={pct}
            aria-label="Percentage shaded"
            onChange={(e) => setScale(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
          <button
            type="button"
            aria-label="Increase percentage"
            onClick={() => setScale((s) => Math.min(100, s + 5))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {config.promptHint && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>
    );
  }

  if (config.mode === 'percent-change') {
    const pctChange = scale; // e.g., +20 then -20 check
    const start = config.baseLeft;
    const afterUp = Number((start * (1 + pctChange / 100)).toFixed(2));
    const afterDown = Number((afterUp * (1 - pctChange / 100)).toFixed(2));
    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-ratio-tape-widget"
      >
        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Interactive Percent Change Simulator (Base Matters!)
        </div>
        <div
          data-testid="percent-change-equation"
          className="mt-1 whitespace-nowrap font-display text-[14.5px] font-bold tracking-tight tabular-nums text-zinc-900 sm:text-lg dark:text-zinc-50"
        >
          Start {start} → +{pctChange}% = {afterUp} → −{pctChange}% ={' '}
          <span style={{ color: accentColor }}>{afterDown}</span>
        </div>

        <div className="mt-4 space-y-2.5 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 text-xs dark:border-[#242B37] dark:bg-[#0E1117]">
          {[
            { label: 'Original', val: start, color: '#64748B' },
            { label: `After +${pctChange}%`, val: afterUp, color: '#059669' },
            { label: `Then −${pctChange}%`, val: afterDown, color: accentColor },
          ].map((row) => (
            <div key={row.label} className="flex items-center gap-3">
              <span className="w-24 shrink-0 font-medium text-zinc-600 dark:text-zinc-300">
                {row.label}
              </span>
              <div className="h-5 flex-1 overflow-hidden rounded-md bg-[#E2E8F0] dark:bg-[#242B37]">
                <div
                  className="h-full rounded-md transition-all"
                  style={{
                    width: `${Math.min(100, (row.val / (start * 1.6)) * 100)}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
              <span className="w-16 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                {row.val}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Decrease percent change"
            onClick={() => setScale((s) => Math.max(5, s - 5))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={pctChange}
            aria-label="Percent change amount"
            onChange={(e) => setScale(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
          <button
            type="button"
            aria-label="Increase percent change"
            onClick={() => setScale((s) => Math.min(50, s + 5))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {config.promptHint && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>
    );
  }

  // Ratio / Proportional Scaling bar diagram
  const leftVal = Number((config.baseLeft * scale).toFixed(2));
  const rightVal = Number((config.baseRight * scale).toFixed(2));
  const unitRate = Number((config.baseLeft / Math.max(1e-6, config.baseRight)).toFixed(3));
  const unitRateReadout =
    config.unitLeft && config.unitRight && config.unitLeft === config.unitRight
      ? `${leftVal} ÷ ${rightVal} = ${unitRate} per 1 ${config.unitRight}`
      : `${unitRate} ${config.unitLeft ?? ''}/${config.unitRight ?? '1'}`;

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-ratio-tape-widget"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Proportional Scaling · Batch ×{scale}
          </div>
          <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {leftVal} {config.unitLeft ?? config.leftLabel} : {rightVal}{' '}
            {config.unitRight ?? config.rightLabel}
          </div>
        </div>
        <div
          data-testid="ratio-unit-rate-readout"
          className="font-mono text-xs font-semibold tabular-nums text-[#0F766E] dark:text-teal-300"
        >
          {unitRateReadout}
        </div>
      </div>

      <div className="mt-3.5 space-y-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
        {[
          { label: config.leftLabel, val: leftVal, base: config.baseLeft, unit: config.unitLeft, color: accentColor },
          { label: config.rightLabel, val: rightVal, base: config.baseRight, unit: config.unitRight, color: '#0D9488' },
        ].map((row) => (
          <div key={row.label}>
            <div className="mb-1 flex justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span>{row.label}</span>
              <span className="font-mono font-bold tabular-nums">
                {row.val} {row.unit ?? ''}
              </span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(12, Math.max(1, Math.round(scale))) }, (_, i) => (
                <div
                  key={i}
                  className="flex h-7 flex-1 items-center justify-center rounded-md font-mono text-[10px] font-bold text-white"
                  style={{ backgroundColor: row.color }}
                >
                  {row.base}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3.5">
        <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-medium">Scale multiplier (both bars together)</span>
          <span className="font-mono font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
            ×{scale}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Decrease scale factor"
            onClick={() => setScale((s) => Math.max(1, s - 1))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] cursor-pointer dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={scale}
            aria-label="Scale multiplier"
            onChange={(e) => setScale(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
          <button
            type="button"
            aria-label="Increase scale factor"
            onClick={() => setScale((s) => Math.min(10, s + 1))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] cursor-pointer dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-2.5 text-xs leading-snug text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
