import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { MathPlaceValueConfig } from '../../../types/curriculum';
import {
  computeFactorRectangleGridSpec,
  formatPrimeFactorization,
  getFactorPairs,
  isPrimeNumber,
} from '../../../engine/mathCourseSimulations';

interface MathPlaceValueWidgetProps {
  config: MathPlaceValueConfig;
  accentColor: string;
}

export const MathPlaceValueWidget: React.FC<MathPlaceValueWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [num, setNum] = useState(config.initialNumber);
  const [selectedFactorShape, setSelectedFactorShape] = useState<{
    forNum: number;
    index: number;
  }>(() => ({
    forNum: config.initialNumber,
    index: Math.max(0, getFactorPairs(config.initialNumber).length - 1),
  }));
  const [groupParens, setGroupParens] = useState<'standard' | 'left-to-right'>('standard');

  if (config.mode === 'factors') {
    const pairs = getFactorPairs(num);
    const prime = isPrimeNumber(num);
    const activePairIndex =
      selectedFactorShape.forNum === num && selectedFactorShape.index < pairs.length
        ? selectedFactorShape.index
        : Math.max(0, pairs.length - 1);
    const [rows, cols] = pairs[activePairIndex] ?? [1, num];
    const gridSpec = computeFactorRectangleGridSpec(rows, cols);
    const primeBreakdown = formatPrimeFactorization(num);

    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-place-value-widget"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Interactive Factor Rectangle Builder
            </div>
            <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              n = {num} · {pairs.length} rectangle {pairs.length === 1 ? 'shape' : 'shapes'}
            </div>
          </div>
          <div
            data-testid="factor-classification-label"
            className={`font-mono text-xs font-semibold tabular-nums ${
              prime
                ? 'text-[#5B21B6] dark:text-[#C4B5FD]'
                : 'text-[#1E564F] dark:text-[#5EEAD4]'
            }`}
          >
            {num === 1
              ? 'Unit (neither)'
              : prime
                ? 'Prime number · 1 row only'
                : `Composite · ${num} = ${primeBreakdown}`}
          </div>
        </div>

        {/* Visual tile rectangle of the selected factor pair (always exact rows × cols, never wrapping a single row!) */}
        <div className="mt-3.5 flex flex-col items-center rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-4 sm:px-4 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="flex min-h-[76px] w-full items-center justify-center">
            <div
              data-testid="factor-rectangle-grid"
              data-rows={gridSpec.rows}
              data-cols={gridSpec.cols}
              className="grid w-full"
              style={{
                maxWidth: `${gridSpec.maxGridWidthPx}px`,
                gridTemplateColumns: `repeat(${gridSpec.cols}, minmax(0, 1fr))`,
                gap: `${gridSpec.gapPx}px`,
              }}
            >
              {Array.from({ length: gridSpec.tileCount }, (_, idx) => (
                <div
                  key={idx}
                  data-testid="factor-tile"
                  className="aspect-square w-full"
                  style={{
                    backgroundColor: accentColor,
                    opacity: 0.88,
                    borderRadius: `${gridSpec.radiusPx}px`,
                  }}
                />
              ))}
            </div>
          </div>

          <div
            data-testid="factor-active-dimensions"
            className="mt-3 text-center font-mono text-xs font-semibold tabular-nums text-zinc-700 dark:text-zinc-300"
          >
            Showing {rows} {rows === 1 ? 'row' : 'rows'} × {cols}{' '}
            {cols === 1 ? 'column' : 'columns'} = {num} tiles
          </div>
          <p className="mt-1 text-center text-xs leading-snug text-zinc-500 dark:text-zinc-400">
            {prime
              ? `${num} cannot divide evenly into 2 or more equal rows without leftover tiles—so only one single 1 × ${num} row works.`
              : `${num} divides evenly into ${rows} equal ${rows === 1 ? 'row' : 'rows'} of ${cols} with zero tiles left over.`}
          </p>

          {/* Interactive tappable factor-pair rectangle selector */}
          <div className="mt-3 w-full border-t border-[#E6E2D8] pt-3 dark:border-[#242B37]">
            <div className="mb-2 text-center font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {pairs.length > 1
                ? 'Tap a factor pair to view each rectangle:'
                : 'Only 1 factor pair exists:'}
            </div>
            <div
              role="group"
              aria-label={`Rectangle shapes for ${num}`}
              className="flex flex-wrap items-center justify-center gap-2"
            >
              {pairs.map(([r, c], pIdx) => {
                const isSelected = pIdx === activePairIndex;
                return (
                  <button
                    key={`${r}x${c}`}
                    type="button"
                    aria-pressed={isSelected}
                    data-testid={`factor-pair-btn-${r}x${c}`}
                    onClick={() => setSelectedFactorShape({ forNum: num, index: pIdx })}
                    style={
                      isSelected
                        ? { backgroundColor: accentColor, borderColor: accentColor }
                        : undefined
                    }
                    className={`inline-flex min-h-[38px] items-center justify-center rounded-xl border px-3.5 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'text-white shadow-xs'
                        : 'border-[#D5CFC2] bg-white text-zinc-800 hover:border-zinc-400 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
                    }`}
                  >
                    {r} × {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Decrease number"
            onClick={() => setNum((v) => Math.max(2, v - 1))}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={2}
            max={36}
            value={Math.min(36, Math.max(2, num))}
            aria-label="Select integer to factor"
            onChange={(e) => setNum(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
          <button
            type="button"
            aria-label="Increase number"
            onClick={() => setNum((v) => Math.min(36, v + 1))}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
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

  if (config.mode === 'operations') {
    const a = config.initialNumber;
    const b = config.secondaryNumber ?? 4;
    const c = config.targetNumber ?? 2;
    const standardVal = a + b * c;
    const leftVal = (a + b) * c;
    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-place-value-widget"
      >
        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Interactive Expression Grouping Lab
        </div>
        <div className="mt-1 font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {groupParens === 'standard'
            ? `${a} + (${b} × ${c}) = ${a} + ${b * c} = ${standardVal}`
            : `(${a} + ${b}) × ${c} = ${a + b} × ${c} = ${leftVal}`}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setGroupParens('standard')}
            style={groupParens === 'standard' ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
              groupParens === 'standard'
                ? 'text-white'
                : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
            }`}
          >
            Multiply first: {a} + ({b} × {c}) = {standardVal}
          </button>
          <button
            type="button"
            onClick={() => setGroupParens('left-to-right')}
            style={groupParens === 'left-to-right' ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
              groupParens === 'left-to-right'
                ? 'text-white'
                : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
            }`}
          >
            Add first: ({a} + {b}) × {c} = {leftVal}
          </button>
        </div>
        {config.promptHint && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>
    );
  }

  if (config.mode === 'exponents') {
    const base = config.secondaryNumber ?? 10;
    const exp = Math.max(-4, Math.min(9, Math.round(num)));
    const val = Math.pow(base, exp);
    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-place-value-widget"
      >
        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Interactive Power &amp; Scale Explorer
        </div>
        <div className="mt-1 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {base}
          <sup className="text-base" style={{ color: accentColor }}>
            {exp}
          </sup>{' '}
          = {exp >= 0 ? val.toLocaleString() : val.toFixed(Math.abs(exp))}
        </div>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
          {exp > 0
            ? `Multiply by ${base} a total of ${exp} ${exp === 1 ? 'time' : 'times'}.`
            : exp === 0
              ? `Dividing ${base}¹ by ${base} lands cleanly on 1—so ${base}⁰ = 1.`
              : `Each step left divides by ${base}: 1 / ${base}${Math.abs(exp) > 1 ? `^${Math.abs(exp)}` : ''} = 1/${Math.pow(base, Math.abs(exp))}.`}
        </p>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Decrease exponent"
            onClick={() => setNum((v) => Math.max(-4, v - 1))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={-4}
            max={9}
            step={1}
            value={exp}
            aria-label="Exponent value"
            onChange={(e) => setNum(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
          <button
            type="button"
            aria-label="Increase exponent"
            onClick={() => setNum((v) => Math.min(9, v + 1))}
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

  // Base-10 Place Value (whole numbers or decimals)
  const isDecimal = config.mode === 'decimals';
  const clamped = isDecimal
    ? Math.max(0, Math.min(9.99, Number(num.toFixed(2))))
    : Math.max(0, Math.min(999, Math.round(num)));

  const columns = isDecimal
    ? [
        { label: 'Ones (1)', digit: Math.floor(clamped), delta: 1 },
        { label: 'Tenths (0.1)', digit: Math.floor((clamped * 10) % 10), delta: 0.1 },
        { label: 'Hundredths (0.01)', digit: Math.round((clamped * 100) % 10), delta: 0.01 },
      ]
    : [
        { label: 'Hundreds (100)', digit: Math.floor(clamped / 100), delta: 100 },
        { label: 'Tens (10)', digit: Math.floor((clamped % 100) / 10), delta: 10 },
        { label: 'Ones (1)', digit: clamped % 10, delta: 1 },
      ];

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-place-value-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Base-10 Regrouping Tray
          </div>
          <div className="mt-0.5 font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {isDecimal ? clamped.toFixed(2) : clamped}
          </div>
        </div>
        <div className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
          {columns.map((c) => `${c.digit}×${c.delta}`).join(' + ')}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {columns.map((col) => (
          <div
            key={col.label}
            className="flex flex-col items-center rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]"
          >
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 text-center">
              {col.label}
            </span>
            <span
              className="mt-1 font-mono text-2xl font-bold"
              style={{ color: col.digit > 0 ? accentColor : undefined }}
            >
              {col.digit}
            </span>
            {/* Visual unit counters */}
            <div className="mt-2 flex min-h-[24px] flex-wrap justify-center gap-1">
              {Array.from({ length: col.digit }, (_, i) => (
                <span
                  key={i}
                  className="inline-block h-2.5 w-2.5 rounded-[3px]"
                  style={{ backgroundColor: accentColor }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Subtract ${col.delta}`}
                onClick={() => setNum((v) => Math.max(0, Number((v - col.delta).toFixed(2))))}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                −
              </button>
              <button
                type="button"
                aria-label={`Add ${col.delta}`}
                onClick={() =>
                  setNum((v) =>
                    Math.min(isDecimal ? 9.99 : 999, Number((v + col.delta).toFixed(2)))
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
