import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { MathFractionStripConfig } from '../../../types/curriculum';
import {
  analyzeFractionMultiplyGrid,
  analyzeFractionSubdivision,
} from '../../../engine/mathCourseSimulations';

interface MathFractionStripWidgetProps {
  config: MathFractionStripConfig;
  accentColor: string;
}

type MultiplyStage = 1 | 2 | 3;

const FractionMultiplyAreaLab: React.FC<{
  config: MathFractionStripConfig;
  accentColor: string;
}> = ({ config, accentColor }) => {
  // "firstNum/firstDen of secondNum/secondDen" -> rows = first (take), cols = second (start)
  const [rowNum, setRowNum] = useState(config.firstNum);
  const [rowDen, setRowDen] = useState(config.firstDen);
  const [colNum, setColNum] = useState(config.secondNum ?? 3);
  const [colDen, setColDen] = useState(config.secondDen ?? 4);
  const [stage, setStage] = useState<MultiplyStage>(3);

  const area = analyzeFractionMultiplyGrid(rowNum, rowDen, colNum, colDen);

  const updateRowDen = (delta: number) => {
    const nextDen = Math.max(2, Math.min(6, rowDen + delta));
    setRowDen(nextDen);
    setRowNum((n) => Math.min(n, nextDen));
  };
  const updateColDen = (delta: number) => {
    const nextDen = Math.max(2, Math.min(6, colDen + delta));
    setColDen(nextDen);
    setColNum((n) => Math.min(n, nextDen));
  };

  // SVG 2-zone layout: left 1x1 unit square, right live cell breakdown
  const sqX = 48;
  const sqY = 30;
  const sqSize = 144;
  const cellW = sqSize / area.colDen;
  const cellH = sqSize / area.rowDen;

  const overlapW = area.colNum * cellW;
  const overlapH = area.rowNum * cellH;

  const stageNote =
    stage === 1
      ? `Step 1: Start with ${area.colNum}/${area.colDen} of 1 whole square shaded (${area.colNum} of ${area.colDen} vertical strips).`
      : stage === 2
        ? `Step 2: Slicing horizontally into ${area.rowDen} rows splits the whole into ${area.colDen} × ${area.rowDen} = ${area.totalCells} equal cells.`
        : `Overlap: Keeping ${area.rowNum} of ${area.rowDen} rows from those ${area.colNum} columns leaves ${area.overlapCells}/${area.totalCells}${
            area.isAlreadySimplified ? '' : ` = ${area.simplified.num}/${area.simplified.den}`
          } of the whole${area.smallerThanStart ? ` — smaller than ${area.colNum}/${area.colDen}!` : '.'}`;

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-fraction-multiply-widget"
    >
      {/* Header Row — clean unboxed equation & tabular readout */}
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Unit-Square Area Model · Part of a Part
          </div>
          <div
            data-testid="fraction-multiply-equation"
            className="mt-0.5 font-display text-lg font-bold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50"
          >
            {area.rowNum}/{area.rowDen} × {area.colNum}/{area.colDen} = {area.overlapCells}/{area.totalCells}
            {!area.isAlreadySimplified && (
              <span style={{ color: accentColor }}>
                {' '}
                = {area.simplified.num}/{area.simplified.den}
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right font-mono text-[11px] font-semibold text-zinc-600 tabular-nums dark:text-zinc-300">
          {stage === 1
            ? `${area.colNum}/${area.colDen} shaded`
            : stage === 2
              ? `${area.totalCells} equal cells`
              : `${area.overlapCells} of ${area.totalCells} · ${area.percentOfWhole}%`}
        </div>
      </div>

      {/* 3-Step Progressive Disclosure Segmented Control */}
      <div
        role="tablist"
        aria-label="Fraction multiplication steps"
        className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl bg-[#F3F1EA] p-1 dark:bg-[#0E1117]"
      >
        {(
          [
            { id: 1 as const, label: `1. Shade ${area.colNum}/${area.colDen}` },
            { id: 2 as const, label: `2. Cut ${area.rowDen} rows` },
            { id: 3 as const, label: `3. Take ${area.rowNum}/${area.rowDen}` },
          ] as const
        ).map((tab) => {
          const active = stage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`multiply-stage-${tab.id}`}
              onClick={() => setStage(tab.id)}
              style={active ? { color: accentColor } : undefined}
              className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-white shadow-xs dark:bg-[#1E2734]'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Interactive 1×1 Unit Square + Live Cell Breakdown */}
      <div className="mt-2.5 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-2.5 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 430 184"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`1 by 1 unit square split into ${area.colDen} columns and ${area.rowDen} rows showing ${area.rowNum}/${area.rowDen} of ${area.colNum}/${area.colDen} equals ${area.overlapCells}/${area.totalCells}`}
        >
          <defs>
            <pattern
              id="bh-overlap-hatch"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="7" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2" />
            </pattern>
          </defs>

          {/* Top bracket for Start Fraction (columns: colNum/colDen) */}
          <path
            d={`M ${sqX + 1} ${sqY - 6} V ${sqY - 11} H ${sqX + overlapW - 1} V ${sqY - 6}`}
            fill="none"
            stroke="#0D9488"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text
            x={sqX + overlapW / 2}
            y={sqY - 15}
            textAnchor="middle"
            className="fill-[#0F766E] font-mono text-[11px] font-bold dark:fill-teal-300"
          >
            {area.colNum}/{area.colDen} width
          </text>

          {/* Left bracket for Take Fraction (rows: rowNum/rowDen) */}
          {stage === 3 ? (
            <g>
              <path
                d={`M ${sqX - 6} ${sqY + 1} H ${sqX - 11} V ${sqY + overlapH - 1} H ${sqX - 6}`}
                fill="none"
                stroke="#C2410C"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <text
                x={sqX - 15}
                y={sqY + overlapH / 2 + 4}
                textAnchor="end"
                className="fill-[#C2410C] font-mono text-[11px] font-bold dark:fill-orange-300"
              >
                {area.rowNum}/{area.rowDen}
              </text>
            </g>
          ) : (
            <text
              x={sqX - 10}
              y={sqY + sqSize / 2 + 4}
              textAnchor="end"
              className="fill-zinc-400 font-mono text-[10px] font-semibold"
            >
              1 whole
            </text>
          )}

          {/* Base 1×1 Unit Square */}
          <rect
            x={sqX}
            y={sqY}
            width={sqSize}
            height={sqSize}
            rx="4"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.5"
            className="dark:fill-[#161B22]"
          />

          {/* Stage 1: vertical column strips only */}
          {stage === 1 &&
            Array.from({ length: area.colDen }, (_, c) => {
              const shaded = c < area.colNum;
              return (
                <rect
                  key={`c-${c}`}
                  x={sqX + c * cellW}
                  y={sqY}
                  width={cellW}
                  height={sqSize}
                  fill={shaded ? '#0D9488' : 'transparent'}
                  fillOpacity={shaded ? 0.24 : 0}
                  stroke="#94A3B8"
                  strokeWidth="1.1"
                />
              );
            })}

          {/* Stage 2 & 3: full row × col cells */}
          {stage >= 2 &&
            Array.from({ length: area.rowDen }, (_, r) =>
              Array.from({ length: area.colDen }, (_, c) => {
                const inCol = c < area.colNum;
                const inRow = r < area.rowNum;
                const isOverlap = stage === 3 && inCol && inRow;
                const isColOnly = inCol && !isOverlap;
                const isRowOnly = stage === 3 && inRow && !inCol;
                const overlapIdx = isOverlap ? r * area.colNum + c + 1 : 0;

                return (
                  <g key={`cell-${r}-${c}`}>
                    <rect
                      x={sqX + c * cellW}
                      y={sqY + r * cellH}
                      width={cellW}
                      height={cellH}
                      fill={
                        isOverlap
                          ? accentColor
                          : isColOnly
                            ? '#0D9488'
                            : isRowOnly
                              ? '#EA580C'
                              : 'transparent'
                      }
                      fillOpacity={isOverlap ? 0.9 : isColOnly ? 0.2 : isRowOnly ? 0.08 : 0}
                      stroke="#94A3B8"
                      strokeWidth="1"
                    />
                    {isOverlap && (
                      <rect
                        x={sqX + c * cellW}
                        y={sqY + r * cellH}
                        width={cellW}
                        height={cellH}
                        fill="url(#bh-overlap-hatch)"
                      />
                    )}
                    {isOverlap && cellW >= 22 && cellH >= 20 && (
                      <text
                        x={sqX + c * cellW + cellW / 2}
                        y={sqY + r * cellH + cellH / 2 + 4}
                        textAnchor="middle"
                        className="fill-white font-mono text-[11px] font-bold"
                      >
                        {overlapIdx}
                      </text>
                    )}
                  </g>
                );
              })
            )}

          {/* Crisp outer border of whole 1×1 square */}
          <rect
            x={sqX}
            y={sqY}
            width={sqSize}
            height={sqSize}
            rx="4"
            fill="none"
            stroke="#334155"
            strokeWidth="1.6"
            className="dark:stroke-slate-400"
          />

          {/* Bold accent outline framing the doubly-shaded overlap block in Stage 3 */}
          {stage === 3 && (
            <rect
              x={sqX + 0.5}
              y={sqY + 0.5}
              width={overlapW - 1}
              height={overlapH - 1}
              fill="none"
              stroke="#C2410C"
              strokeWidth="2.4"
              rx="2"
            />
          )}

          {/* Right Zone: Live Visual Key & Numerator/Denominator Breakdown */}
          <g transform="translate(212, 30)">
            {/* Legend Row 1: Whole Grid */}
            <rect x="0" y="2" width="14" height="14" rx="3" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
            <text x="22" y="13" className="fill-zinc-700 font-sans text-[11px] font-semibold dark:fill-zinc-200">
              1 Whole Square
            </text>
            <text x="22" y="27" className="fill-zinc-500 font-mono text-[10.5px] dark:fill-zinc-400">
              {stage === 1
                ? `${area.colDen} vertical strips`
                : `${area.colDen} cols × ${area.rowDen} rows = ${area.totalCells} cells`}
            </text>

            {/* Legend Row 2: Start Fraction */}
            <rect
              x="0"
              y="44"
              width="14"
              height="14"
              rx="3"
              fill="#0D9488"
              fillOpacity="0.24"
              stroke="#0D9488"
              strokeWidth="1.2"
            />
            <text x="22" y="55" className="fill-zinc-700 font-sans text-[11px] font-semibold dark:fill-zinc-200">
              Start: {area.colNum}/{area.colDen} shaded
            </text>
            <text x="22" y="69" className="fill-zinc-500 font-mono text-[10.5px] dark:fill-zinc-400">
              {stage === 1
                ? `${area.colNum} of ${area.colDen} columns`
                : `${area.colShadedCells} of ${area.totalCells} cells`}
            </text>

            {/* Legend Row 3: Doubly-Shaded Overlap */}
            <rect
              x="0"
              y="86"
              width="14"
              height="14"
              rx="3"
              fill={accentColor}
              fillOpacity={stage === 3 ? 0.92 : 0.25}
              stroke={stage === 3 ? '#C2410C' : '#94A3B8'}
              strokeWidth="1.5"
            />
            <text
              x="22"
              y="97"
              className={`font-sans text-[11px] font-bold ${
                stage === 3 ? 'fill-zinc-900 dark:fill-zinc-100' : 'fill-zinc-400'
              }`}
            >
              Take {area.rowNum}/{area.rowDen} of {area.colNum}/{area.colDen}
            </text>
            <text
              x="22"
              y="111"
              className={`font-mono text-[10.5px] font-semibold ${
                stage === 3 ? 'fill-[#C2410C] dark:fill-orange-300' : 'fill-zinc-400'
              }`}
            >
              {stage === 3
                ? `${area.rowNum} × ${area.colNum} = ${area.overlapCells} numbered cells`
                : 'Tap Step 3 to overlap'}
            </text>

            {/* Bottom Summary Formula Strip inside SVG */}
            <line x1="0" y1="124" x2="204" y2="124" stroke="#E2E8F0" strokeWidth="1" />
            <text x="0" y="140" className="fill-zinc-800 font-mono text-[11.5px] font-bold dark:fill-zinc-100">
              {stage === 3
                ? `(${area.rowNum}×${area.colNum}) / (${area.rowDen}×${area.colDen}) = ${area.overlapCells}/${area.totalCells}${
                    area.isAlreadySimplified ? '' : ` = ${area.simplified.num}/${area.simplified.den}`
                  }`
                : stage === 2
                  ? `Denominator: ${area.rowDen} × ${area.colDen} = ${area.totalCells}`
                  : `Width shaded: ${area.colNum}/${area.colDen} (${Math.round((area.colNum / area.colDen) * 100)}%)`}
            </text>
          </g>
        </svg>
      </div>

      {/* Compact Live Fraction Steppers (change either fraction to test!) */}
      <div className="mt-2.5 space-y-1.5">
        {/* Row 1: Start Fraction (columns) */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#ECEAE4] bg-[#FCFBF7] px-2.5 py-1.5 dark:border-[#242B37] dark:bg-[#101620]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-semibold text-zinc-600 whitespace-nowrap dark:text-zinc-300">
              Start width
            </span>
            <span className="font-mono text-xs font-bold text-[#0F766E] tabular-nums dark:text-teal-300">
              {area.colNum}/{area.colDen}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-zinc-500">Top</span>
              <button
                type="button"
                aria-label="Decrease start numerator"
                data-testid="col-num-dec"
                onClick={() => setColNum((n) => Math.max(1, n - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Increase start numerator"
                data-testid="col-num-inc"
                onClick={() => setColNum((n) => Math.min(colDen, n + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-zinc-500">Cols</span>
              <button
                type="button"
                aria-label="Decrease start denominator"
                data-testid="col-den-dec"
                onClick={() => updateColDen(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Increase start denominator"
                data-testid="col-den-inc"
                onClick={() => updateColDen(1)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Take Fraction (rows) */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#ECEAE4] bg-[#FCFBF7] px-2.5 py-1.5 dark:border-[#242B37] dark:bg-[#101620]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-semibold text-zinc-600 whitespace-nowrap dark:text-zinc-300">
              Take part
            </span>
            <span className="font-mono text-xs font-bold text-[#C2410C] tabular-nums dark:text-orange-300">
              {area.rowNum}/{area.rowDen}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-zinc-500">Top</span>
              <button
                type="button"
                aria-label="Decrease take numerator"
                data-testid="row-num-dec"
                onClick={() => setRowNum((n) => Math.max(1, n - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Increase take numerator"
                data-testid="row-num-inc"
                onClick={() => setRowNum((n) => Math.min(rowDen, n + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-zinc-500">Rows</span>
              <button
                type="button"
                aria-label="Decrease take denominator"
                data-testid="row-den-dec"
                onClick={() => updateRowDen(-1)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Increase take denominator"
                data-testid="row-den-inc"
                onClick={() => updateRowDen(1)}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 cursor-pointer dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Contextual Takeaway */}
      <p className="mt-2 text-xs leading-snug text-zinc-600 dark:text-zinc-300">{stageNote}</p>
    </div>
  );
};

export const MathFractionStripWidget: React.FC<MathFractionStripWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [subdivision, setSubdivision] = useState(config.initialSubdivision);
  const [firstNum, setFirstNum] = useState(config.firstNum);

  if (config.mode === 'multiply') {
    return <FractionMultiplyAreaLab config={config} accentColor={accentColor} />;
  }

  const secondNum = config.secondNum ?? 0;
  const secondDen = config.secondDen ?? 1;
  const unit = config.unitLabel ?? 'unit';
  const refWhole = config.referenceWhole ?? 1;

  const grid = analyzeFractionSubdivision(
    firstNum,
    config.firstDen,
    secondNum,
    secondDen,
    subdivision,
    refWhole
  );

  const maxSpan = Math.max(refWhole, grid.decimalSum > 1 ? Math.ceil(grid.decimalSum) : 1);
  const barX = 36;
  const barW = 448;
  const toW = (fracVal: number) => (fracVal / maxSpan) * barW;

  const w1 = toW(firstNum / config.firstDen);
  const w2 = toW(secondNum / secondDen);
  const totalCells = subdivision * maxSpan;

  const quickDenominators = [2, 3, 4, 5, 6, 8, 10, 12, 16];

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-fraction-strip-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Fraction Subdivision Lab
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {secondNum > 0 ? (
              <>
                {firstNum}/{config.firstDen} + {secondNum}/{secondDen} {unit}
              </>
            ) : (
              <>
                {firstNum}/{config.firstDen} {unit} on a 1/{subdivision} grid
              </>
            )}
          </div>
        </div>

        <span
          data-testid="fraction-alignment-badge"
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            grid.bothAlign
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          {grid.bothAlign
            ? `Exact match in ${subdivision}ths!`
            : `Not aligned in ${subdivision}ths yet`}
        </span>
      </div>

      {/* End-to-End Fraction Bars + Live Subdivision Grid */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 175"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Fraction strip subdivided into ${subdivision} equal parts per whole`}
        >
          {/* Whole reference ruler */}
          <text x={barX} y="20" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            0 {unit}
          </text>
          <text
            x={barX + toW(refWhole)}
            y="20"
            textAnchor="middle"
            className="fill-zinc-700 font-mono text-[10px] font-bold dark:fill-zinc-300"
          >
            {refWhole} {unit}
          </text>
          {maxSpan > refWhole && (
            <text
              x={barX + barW}
              y="20"
              textAnchor="end"
              className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
            >
              {maxSpan} {unit}
            </text>
          )}

          {/* Base reference track */}
          <rect
            x={barX}
            y="30"
            width={barW}
            height="42"
            rx="8"
            fill="#E2E8F0"
            className="dark:fill-[#242B37]"
          />

          {/* First bar */}
          <rect x={barX} y="30" width={w1} height="42" rx="6" fill={accentColor} fillOpacity="0.88" />
          {w1 > 34 && (
            <text
              x={barX + w1 / 2}
              y="55"
              textAnchor="middle"
              className="fill-white font-mono text-xs font-bold"
            >
              {firstNum}/{config.firstDen}
            </text>
          )}

          {/* Second bar laid end-to-end */}
          {secondNum > 0 && (
            <g>
              <rect
                x={barX + w1}
                y="30"
                width={w2}
                height="42"
                rx="6"
                fill="#0D9488"
                fillOpacity="0.88"
              />
              {w2 > 34 && (
                <text
                  x={barX + w1 + w2 / 2}
                  y="55"
                  textAnchor="middle"
                  className="fill-white font-mono text-xs font-bold"
                >
                  {secondNum}/{secondDen}
                </text>
              )}
            </g>
          )}

          {/* Subdivision ruler bar directly underneath */}
          <rect
            x={barX}
            y="90"
            width={barW}
            height="34"
            rx="6"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.4"
            className="dark:fill-[#161B22]"
          />

          {Array.from({ length: totalCells }, (_, i) => {
            const cellW = barW / totalCells;
            const x = barX + i * cellW;
            const isInsideFirst = i + 0.001 < grid.firstParts;
            const isInsideSecond =
              secondNum > 0 && !isInsideFirst && i + 0.001 < grid.totalParts;
            return (
              <rect
                key={i}
                x={x}
                y="90"
                width={cellW}
                height="34"
                fill={
                  isInsideFirst
                    ? accentColor
                    : isInsideSecond
                      ? '#0D9488'
                      : 'transparent'
                }
                fillOpacity={isInsideFirst || isInsideSecond ? 0.25 : 0}
                stroke="#94A3B8"
                strokeWidth="1"
              />
            );
          })}

          {/* Vertical alignment guides from bar boundaries down into subdivision grid */}
          <line
            x1={barX + w1}
            y1="26"
            x2={barX + w1}
            y2="132"
            stroke={grid.firstExact ? '#059669' : '#D97706'}
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          {secondNum > 0 && (
            <line
              x1={barX + w1 + w2}
              y1="26"
              x2={barX + w1 + w2}
              y2="132"
              stroke={grid.bothAlign ? '#059669' : '#D97706'}
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          )}

          {/* Readout caption */}
          <text
            x="260"
            y="156"
            textAnchor="middle"
            className="fill-zinc-700 font-mono text-[11px] font-semibold dark:fill-zinc-300"
          >
            {secondNum > 0
              ? grid.bothAlign
                ? `${Math.round(grid.firstParts)}/${subdivision} + ${Math.round(grid.secondParts)}/${subdivision} = ${Math.round(grid.totalParts)}/${subdivision} ${unit}`
                : `${grid.firstParts}/${subdivision} + ${grid.secondParts}/${subdivision} — try a grid where both boundaries land on tick marks`
              : grid.firstExact
                ? `${firstNum}/${config.firstDen} = ${Math.round(grid.firstParts)}/${subdivision}`
                : `${firstNum}/${config.firstDen} ≈ ${grid.firstParts}/${subdivision} (lands between ticks)`}
          </text>
        </svg>
      </div>

      {/* Subdivision Selector Controls */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold">Subdivide each whole into:</span>
          <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {subdivision} equal parts (1/{subdivision}s)
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-label="Decrease subdivisions"
            onClick={() => setSubdivision((s) => Math.max(2, s - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>

          {quickDenominators.map((d) => (
            <button
              key={d}
              type="button"
              data-testid={`subdiv-${d}`}
              onClick={() => setSubdivision(d)}
              style={subdivision === d ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
              className={`min-w-[34px] rounded-lg border px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                subdivision === d
                  ? 'text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {d}
            </button>
          ))}

          <button
            type="button"
            aria-label="Increase subdivisions"
            onClick={() => setSubdivision((s) => Math.min(24, s + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {config.allowNumeratorEdit && (
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold">Adjust numerator:</span>
            <button
              type="button"
              aria-label="Decrease numerator"
              onClick={() => setFirstNum((n) => Math.max(1, n - 1))}
              className="rounded-lg border border-[#D8D6CE] px-2 py-1 dark:border-[#323B4B]"
            >
              −
            </button>
            <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
              {firstNum}/{config.firstDen}
            </span>
            <button
              type="button"
              aria-label="Increase numerator"
              onClick={() => setFirstNum((n) => Math.min(config.firstDen * 2, n + 1))}
              className="rounded-lg border border-[#D8D6CE] px-2 py-1 dark:border-[#323B4B]"
            >
              +
            </button>
          </div>
        )}
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
