import React, { useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { MathDataLabConfig } from '../../../types/curriculum';
import { computeDataSummary } from '../../../engine/mathCourseSimulations';

interface MathDataLabWidgetProps {
  config: MathDataLabConfig;
  accentColor: string;
}

export const MathDataLabWidget: React.FC<MathDataLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [values, setValues] = useState<number[]>(config.initialValues);
  const movableIdx = config.movableIndex ?? values.length - 1;
  const stats = computeDataSummary(values);

  const axisMin = Math.min(config.minValue, ...config.initialValues);
  const axisMax = Math.max(config.maxValue, ...config.initialValues);
  const span = Math.max(1, axisMax - axisMin);
  const toX = (v: number) => 36 + ((v - axisMin) / span) * 448;

  const setMovable = (nextVal: number) => {
    const clamped = Math.max(config.minValue, Math.min(config.maxValue, nextVal));
    setValues((prev) => prev.map((v, i) => (i === movableIdx ? clamped : v)));
  };

  // Stack dots cleanly when duplicate values share an x-coordinate
  const countsSeen: Record<number, number> = {};

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-data-lab-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Data Dot Plot · Mean vs. Median &amp; Spread
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-3 font-mono text-sm font-bold text-zinc-900 dark:text-zinc-50">
            <span data-testid="data-mean-readout" style={{ color: accentColor }}>
              Mean = {stats.mean}
            </span>
            <span data-testid="data-median-readout" className="text-emerald-700 dark:text-emerald-400">
              Median = {stats.median}
            </span>
            <span className="text-zinc-600 dark:text-zinc-400">
              Range = {stats.range} · IQR = {stats.iqr}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setValues(config.initialValues)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-[#323B4B] dark:text-zinc-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Interactive Dot Plot SVG */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg viewBox="0 0 520 150" className="h-auto w-full select-none" role="img" aria-label={`Dot plot with mean ${stats.mean} and median ${stats.median}`}>
          {/* Mean vertical line */}
          <line x1={toX(stats.mean)} y1="20" x2={toX(stats.mean)} y2="112" stroke={accentColor} strokeWidth="2.2" strokeDasharray="4 3" />
          <text x={toX(stats.mean)} y="15" textAnchor="middle" className="font-mono text-[9.5px] font-bold" fill={accentColor}>
            Mean ({stats.mean})
          </text>

          {/* Median vertical line */}
          <line x1={toX(stats.median)} y1="36" x2={toX(stats.median)} y2="112" stroke="#059669" strokeWidth="2.2" />
          <text x={toX(stats.median)} y="31" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold dark:fill-emerald-400">
            Median ({stats.median})
          </text>

          {/* Axis */}
          <line x1="36" y1="112" x2="484" y2="112" stroke="#64748B" strokeWidth="2" />
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const v = Math.round(axisMin + span * frac);
            return (
              <g key={frac}>
                <line x1={toX(v)} y1="108" x2={toX(v)} y2="118" stroke="#64748B" strokeWidth="1.4" />
                <text x={toX(v)} y="134" textAnchor="middle" className="fill-zinc-600 font-mono text-[10px] dark:fill-zinc-400">
                  {v}
                </text>
              </g>
            );
          })}

          {/* Data dots */}
          {values.map((v, idx) => {
            const stack = countsSeen[v] ?? 0;
            countsSeen[v] = stack + 1;
            const isMovable = idx === movableIdx;
            return (
              <circle
                key={idx}
                cx={toX(v)}
                cy={94 - stack * 16}
                r={isMovable ? 7.5 : 6}
                fill={isMovable ? '#D97706' : '#334155'}
                stroke={isMovable ? '#FFFFFF' : 'none'}
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </div>

      {/* Movable Point Slider */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold text-amber-700 dark:text-amber-300">
            Slide the highlighted orange data point:
          </span>
          <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {values[movableIdx]} {config.unitLabel ?? ''}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Decrease highlighted data point"
            onClick={() => setMovable(values[movableIdx] - 2)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={config.minValue}
            max={config.maxValue}
            step={1}
            value={values[movableIdx]}
            aria-label="Highlighted data point value"
            onChange={(e) => setMovable(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: '#D97706' }}
          />
          <button
            type="button"
            aria-label="Increase highlighted data point"
            onClick={() => setMovable(values[movableIdx] + 2)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
