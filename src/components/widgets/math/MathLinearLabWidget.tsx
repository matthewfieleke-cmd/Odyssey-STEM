import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import type { MathLinearLabConfig } from '../../../types/curriculum';
import {
  clipLinearSegmentToBounds,
  computeLinearRiseRunStep,
} from '../../../engine/mathCourseSimulations';
import { DescartesMotionLabPanel } from './DescartesMotionLabPanel';

interface MathLinearLabWidgetProps {
  config: MathLinearLabConfig;
  accentColor: string;
}

function formatAxisNum(val: number): string {
  if (Object.is(val, -0) || val === 0) return '0';
  return val < 0 ? `−${Math.abs(val)}` : `${val}`;
}

function formatSignedDelta(val: number): string {
  const clean = Number(val.toFixed(1));
  if (clean === 0) return '0';
  return clean > 0 ? `+${clean}` : `−${Math.abs(clean)}`;
}

export const MathLinearLabWidget: React.FC<MathLinearLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  if (config.mode === 'descartes-motion') {
    return <DescartesMotionLabPanel config={config} accentColor={accentColor} />;
  }

  const [m, setM] = useState(config.initialM);
  const [b, setB] = useState(config.initialB);
  const [selectedX, setSelectedX] = useState<number>(2);
  const [showGuide, setShowGuide] = useState<boolean>(false);

  const xMin = -5;
  const xMax = 5;
  const yMin = -6;
  const yMax = 10;

  const plotLeft = 42;
  const plotRight = 342;
  const plotTop = 30;
  const plotBottom = 222;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const toSvgX = (x: number) => plotLeft + ((x - xMin) / (xMax - xMin)) * plotW;
  const toSvgY = (y: number) => plotBottom - ((y - yMin) / (yMax - yMin)) * plotH;

  const f = (x: number) => Number((m * x + b).toFixed(2));
  const tableXs = [0, 1, 2, 3, 4];

  const xAxisTitle = config.xLabel ? `x-axis (${config.xLabel})` : 'x-axis (Input)';
  const yAxisTitle = config.yLabel ? `y-axis (${config.yLabel})` : 'y-axis (Output)';
  const xColHeader =
    config.xLabel && !/^x\b/i.test(config.xLabel)
      ? `x (${config.xLabel})`
      : config.xLabel ?? 'x';
  const yColHeader =
    config.yLabel && !/^y\b/i.test(config.yLabel)
      ? `y (${config.yLabel})`
      : config.yLabel ?? 'y';

  const signB = b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`;
  const ruleText =
    m === 0
      ? `y = ${formatAxisNum(b)}`
      : m === 1
        ? `y = x${signB}`
        : m === -1
          ? `y = −x${signB}`
          : `y = ${formatAxisNum(m)}x${signB}`;

  const primarySeg = clipLinearSegmentToBounds(m, b, xMin, xMax, yMin, yMax);
  const compareSeg =
    config.compareM !== undefined && config.compareB !== undefined
      ? clipLinearSegmentToBounds(config.compareM, config.compareB, xMin, xMax, yMin, yMax)
      : null;

  const riseRun = computeLinearRiseRunStep(m, b, xMax, yMin, yMax);
  const xAxisSvgY = toSvgY(0);
  const yAxisSvgX = toSvgX(0);

  // Position the `run` label cleanly so it NEVER collides with the horizontal x-axis or tick numbers
  const rawRunLabelY =
    riseRun.rise >= 0 ? toSvgY(riseRun.startY) + 13 : toSvgY(riseRun.startY) - 6;
  const runLabelY =
    Math.abs(rawRunLabelY - xAxisSvgY) < 16 || Math.abs(rawRunLabelY - (xAxisSvgY + 13)) < 11
      ? riseRun.rise >= 0
        ? toSvgY(riseRun.startY) - 7
        : toSvgY(riseRun.startY) + 14
      : rawRunLabelY;

  const riseMidY = (toSvgY(riseRun.startY) + toSvgY(riseRun.endY)) / 2 + 3;
  const riseLabelX = Math.min(plotRight - 44, toSvgX(riseRun.endX) + 6);

  const selY = f(selectedX);
  const selInBounds =
    selectedX >= xMin && selectedX <= xMax && selY >= yMin && selY <= yMax;
  const selSvgX = toSvgX(selectedX);
  const selSvgY = toSvgY(selY);

  // Place selected coordinate callout cleanly inside the frame without overlapping the line
  const calloutOffsetX = selectedX >= 3 ? -34 : 34;
  const calloutX = Math.max(plotLeft + 28, Math.min(plotRight - 28, selSvgX + calloutOffsetX));
  const calloutY = Math.max(
    plotTop + 14,
    Math.min(plotBottom - 14, selSvgY + (m >= 0 ? -14 : 16))
  );

  // Build plain-English plotting instruction for the currently selected (x, y) point
  const xStepText =
    selectedX === 0
      ? 'stay at x = 0 on the y-axis'
      : selectedX > 0
        ? `move right ${selectedX} on the x-axis`
        : `move left ${Math.abs(selectedX)} on the x-axis`;
  const yStepText =
    selY === 0
      ? 'stay at y = 0'
      : selY > 0
        ? `go up ${selY} on the y-axis`
        : `go down ${Math.abs(selY)} on the y-axis`;
  const substitutedEquation =
    m === 0
      ? `y = ${formatAxisNum(b)}`
      : `${formatAxisNum(m)}(${formatAxisNum(selectedX)})${signB} = ${formatAxisNum(selY)}`;

  const xTicks = [-4, -3, -2, -1, 1, 2, 3, 4];
  const yTicks = [-4, -2, 2, 4, 6, 8, 10];

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-linear-lab-widget"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Table · Graph · Rule Lab
          </div>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {ruleText}
            </span>
            <span className="font-mono text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
              slope m = {formatAxisNum(m)} · intercept b = {formatAxisNum(b)}
            </span>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={showGuide}
          data-testid="xy-graph-guide-toggle"
          onClick={() => setShowGuide((v) => !v)}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-400 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200 whitespace-nowrap shrink-0"
        >
          <span>XY Graph Guide</span>
          {showGuide ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Expandable Plain-Language XY Graph Reference */}
      {showGuide && (
        <div
          data-testid="xy-graph-guide-panel"
          className="mt-3 grid gap-2.5 rounded-xl border border-[#E6E2D8] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-zinc-700 sm:grid-cols-3 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          <div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              1. The x-axis &amp; y-axis
            </div>
            <p className="mt-0.5">
              Two numbered lines cross at the <strong className="font-semibold">origin (0, 0)</strong>.
              The horizontal <strong className="font-semibold">x-axis</strong> tracks your input left
              to right; the vertical <strong className="font-semibold">y-axis</strong> tracks the
              resulting output up and down.
            </p>
          </div>
          <div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              2. How to graph an equation
            </div>
            <p className="mt-0.5">
              Pick an input <span className="font-mono font-semibold">x</span>, plug it into{' '}
              <span className="font-mono font-semibold">{ruleText}</span> to get{' '}
              <span className="font-mono font-semibold">y</span>, move across{' '}
              <span className="font-mono font-semibold">x</span> then up/down{' '}
              <span className="font-mono font-semibold">y</span> to place the dot{' '}
              <span className="font-mono font-semibold">(x, y)</span>, and connect the dots.
            </p>
          </div>
          <div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              3. Why XY graphs are helpful
            </div>
            <p className="mt-0.5">
              A graph turns a table of numbers into one visual shape—letting you spot starting
              values, steepness (how fast things grow), compare two rules, and predict future or
              in-between values at a glance.
            </p>
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-[1.45fr_0.95fr]">
        {/* Numbered & Labeled Coordinate Plane SVG */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg
            viewBox="0 0 380 264"
            className="h-auto w-full select-none"
            role="img"
            aria-label={`Coordinate plane showing ${ruleText} with numbered x-axis (${xAxisTitle}) and y-axis (${yAxisTitle})`}
            data-testid="xy-coordinate-svg"
          >
            <defs>
              <marker
                id="xy-axis-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569" />
              </marker>
            </defs>

            {/* Top Y-axis descriptive title */}
            <text
              x={yAxisSvgX}
              y="14"
              textAnchor="middle"
              data-testid="y-axis-title"
              className="fill-slate-700 font-sans text-[10px] font-bold dark:fill-slate-200"
            >
              ↑ {yAxisTitle}
            </text>

            {/* Minor & Major Vertical Grid Lines (every 1 unit from -5 to 5) */}
            {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((gx) => (
              <line
                key={`gx-${gx}`}
                x1={toSvgX(gx)}
                y1={plotTop}
                x2={toSvgX(gx)}
                y2={plotBottom}
                stroke={gx % 2 === 0 ? '#DCE3EC' : '#ECEFF4'}
                strokeWidth={gx % 2 === 0 ? 1 : 0.75}
                className={gx % 2 === 0 ? 'dark:stroke-zinc-800' : 'dark:stroke-zinc-900'}
              />
            ))}

            {/* Horizontal Grid Lines (every 2 units from -6 to 10) */}
            {[-6, -4, -2, 2, 4, 6, 8, 10].map((gy) => (
              <line
                key={`gy-${gy}`}
                x1={plotLeft}
                y1={toSvgY(gy)}
                x2={plotRight}
                y2={toSvgY(gy)}
                stroke="#DCE3EC"
                strokeWidth="1"
                className="dark:stroke-zinc-800"
              />
            ))}

            {/* Subtle border around coordinate grid */}
            <rect
              x={plotLeft}
              y={plotTop}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
              className="dark:stroke-zinc-800"
            />

            {/* Primary Y-Axis (x = 0) with arrowheads */}
            <line
              x1={yAxisSvgX}
              y1={plotBottom + 4}
              x2={yAxisSvgX}
              y2={plotTop - 7}
              stroke="#475569"
              strokeWidth="1.9"
              markerEnd="url(#xy-axis-arrow)"
              className="dark:stroke-slate-400"
            />

            {/* Primary X-Axis (y = 0) with arrowheads */}
            <line
              x1={plotLeft - 4}
              y1={xAxisSvgY}
              x2={plotRight + 8}
              y2={xAxisSvgY}
              stroke="#475569"
              strokeWidth="1.9"
              markerEnd="url(#xy-axis-arrow)"
              className="dark:stroke-slate-400"
            />

            {/* Inline 'x' & 'y' symbols right beside the arrowheads */}
            <text
              x={plotRight + 15}
              y={xAxisSvgY + 3.5}
              textAnchor="start"
              className="fill-slate-800 font-mono text-[11px] font-bold italic dark:fill-slate-100"
            >
              x
            </text>
            <text
              x={yAxisSvgX + 10}
              y={plotTop - 1}
              textAnchor="start"
              className="fill-slate-800 font-mono text-[11px] font-bold italic dark:fill-slate-100"
            >
              y
            </text>

            {/* X-axis tick marks & numbers */}
            {xTicks.map((gx) => {
              const sx = toSvgX(gx);
              return (
                <g key={`xtick-${gx}`}>
                  <line
                    x1={sx}
                    y1={xAxisSvgY - 3}
                    x2={sx}
                    y2={xAxisSvgY + 3}
                    stroke="#475569"
                    strokeWidth="1.2"
                    className="dark:stroke-slate-400"
                  />
                  <text
                    x={sx}
                    y={xAxisSvgY + 13}
                    textAnchor="middle"
                    data-testid={`x-tick-${gx}`}
                    className="fill-slate-600 font-mono text-[9px] font-semibold dark:fill-slate-400"
                  >
                    {formatAxisNum(gx)}
                  </text>
                </g>
              );
            })}

            {/* Y-axis tick marks & numbers */}
            {yTicks.map((gy) => {
              const sy = toSvgY(gy);
              return (
                <g key={`ytick-${gy}`}>
                  <line
                    x1={yAxisSvgX - 3}
                    y1={sy}
                    x2={yAxisSvgX + 3}
                    y2={sy}
                    stroke="#475569"
                    strokeWidth="1.2"
                    className="dark:stroke-slate-400"
                  />
                  <text
                    x={yAxisSvgX - 7}
                    y={sy + 3}
                    textAnchor="end"
                    data-testid={`y-tick-${gy}`}
                    className="fill-slate-600 font-mono text-[9px] font-semibold dark:fill-slate-400"
                  >
                    {formatAxisNum(gy)}
                  </text>
                </g>
              );
            })}

            {/* Origin (0) label neatly tucked bottom-left of (0,0) */}
            <text
              x={yAxisSvgX - 6}
              y={xAxisSvgY + 12}
              textAnchor="end"
              data-testid="origin-label"
              className="fill-slate-500 font-mono text-[9px] font-bold dark:fill-slate-400"
            >
              0
            </text>

            {/* Optional comparison line (clipped to grid bounds) */}
            {compareSeg && (
              <line
                x1={toSvgX(compareSeg.x1)}
                y1={toSvgY(compareSeg.y1)}
                x2={toSvgX(compareSeg.x2)}
                y2={toSvgY(compareSeg.y2)}
                stroke="#0D9488"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            )}

            {/* Primary equation line (clipped cleanly to grid bounds) */}
            {primarySeg && (
              <line
                x1={toSvgX(primarySeg.x1)}
                y1={toSvgY(primarySeg.y1)}
                x2={toSvgX(primarySeg.x2)}
                y2={toSvgY(primarySeg.y2)}
                stroke={accentColor}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}

            {/* Selected point coordinate-guide trace: across x, then up/down y (layered cleanly behind labels) */}
            {selInBounds && (
              <g data-testid="selected-point-guides">
                {/* Vertical trace from x-axis to (x, y) */}
                <line
                  x1={selSvgX}
                  y1={xAxisSvgY}
                  x2={selSvgX}
                  y2={selSvgY}
                  stroke="#B84316"
                  strokeWidth="1.6"
                  strokeDasharray="3 2.5"
                />
                {/* Horizontal trace from y-axis to (x, y) */}
                <line
                  x1={yAxisSvgX}
                  y1={selSvgY}
                  x2={selSvgX}
                  y2={selSvgY}
                  stroke="#B84316"
                  strokeWidth="1.6"
                  strokeDasharray="3 2.5"
                />
              </g>
            )}

            {/* Rise / Run step triangle */}
            {m !== 0 && (
              <g>
                <path
                  d={`M ${toSvgX(riseRun.startX)} ${toSvgY(riseRun.startY)} H ${toSvgX(riseRun.endX)} V ${toSvgY(riseRun.endY)}`}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="1.9"
                  strokeDasharray="3 3"
                />
                <text
                  x={(toSvgX(riseRun.startX) + toSvgX(riseRun.endX)) / 2}
                  y={runLabelY}
                  textAnchor="middle"
                  data-testid="rise-run-run-label"
                  style={{ paintOrder: 'stroke' }}
                  className="fill-amber-800 stroke-[#FAF9F6] stroke-[3.5px] font-mono text-[9px] font-bold dark:fill-amber-300 dark:stroke-[#0E1117]"
                >
                  run +{riseRun.run}
                </text>
                <text
                  x={riseLabelX}
                  y={riseMidY}
                  data-testid="rise-run-rise-label"
                  style={{ paintOrder: 'stroke' }}
                  className="fill-amber-800 stroke-[#FAF9F6] stroke-[3.5px] font-mono text-[9px] font-bold dark:fill-amber-300 dark:stroke-[#0E1117]"
                >
                  rise {formatSignedDelta(riseRun.rise)}
                </text>
              </g>
            )}

            {/* Highlight ring & coordinate tag for selected point (always on top for crisp legibility) */}
            {selInBounds && (
              <g>
                <circle
                  cx={selSvgX}
                  cy={selSvgY}
                  r="7.5"
                  fill="none"
                  stroke="#B84316"
                  strokeWidth="1.8"
                  opacity="0.85"
                />
                <text
                  x={calloutX}
                  y={calloutY}
                  textAnchor="middle"
                  data-testid="selected-point-badge"
                  style={{ paintOrder: 'stroke' }}
                  className="fill-[#9A3412] stroke-[#FAF9F6] stroke-[4px] font-mono text-[9.5px] font-bold dark:fill-[#FDBA74] dark:stroke-[#0E1117]"
                >
                  ({formatAxisNum(selectedX)}, {formatAxisNum(selY)})
                </text>
              </g>
            )}

            {/* Plotted interactive points from table */}
            {tableXs.map((px) => {
              const py = f(px);
              if (py < yMin || py > yMax) return null;
              const isSelected = px === selectedX;
              return (
                <circle
                  key={px}
                  cx={toSvgX(px)}
                  cy={toSvgY(py)}
                  r={isSelected ? 5 : 4.2}
                  fill={isSelected ? '#B84316' : accentColor}
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  className="cursor-pointer"
                  onClick={() => setSelectedX(px)}
                  aria-label={`Inspect plotted point (${px}, ${py})`}
                />
              );
            })}

            {/* Bottom X-axis descriptive title */}
            <text
              x={(plotLeft + plotRight) / 2}
              y="252"
              textAnchor="middle"
              data-testid="x-axis-title"
              className="fill-slate-700 font-sans text-[10px] font-bold dark:fill-slate-200"
            >
              {xAxisTitle} →
            </text>
          </svg>

          {/* Live Step-by-Step Point Plotting Readout */}
          <div
            data-testid="point-plot-readout"
            className="mt-1.5 border-t border-[#E6E2D8] px-1 pt-2 text-[11.5px] leading-snug text-zinc-700 dark:border-[#242B37] dark:text-zinc-300"
          >
            <span className="font-mono font-bold text-[#9A3412] dark:text-[#FDBA74]">
              Point ({formatAxisNum(selectedX)}, {formatAxisNum(selY)}):
            </span>{' '}
            Plug <span className="font-mono font-semibold">x = {formatAxisNum(selectedX)}</span> →{' '}
            <span className="font-mono font-semibold">{substitutedEquation}</span>.{' '}
            {selInBounds ? (
              <>
                From <span className="font-mono">(0, 0)</span>, {xStepText}, then {yStepText}.
              </>
            ) : (
              <>
                This point lies {selY > yMax ? 'above' : 'below'} the visible y-axis window, while
                the straight line continues along the same steady slope!
              </>
            )}
          </div>
        </div>

        {/* Linked Interactive Input -> Output Table */}
        <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Linked Input → Output Table
            </div>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Tap a row to plot
            </span>
          </div>
          <table className="w-full text-left font-mono text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#E2E0D8] text-[11px] text-zinc-500 dark:border-[#28303D] dark:text-zinc-400">
                <th className="py-1.5 pr-1">{xColHeader}</th>
                <th className="py-1.5 px-1">{yColHeader}</th>
                <th className="py-1.5 px-1">Point</th>
                <th className="py-1.5 pl-1 text-right">Δy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#242B37]">
              {tableXs.map((x, idx) => {
                const yVal = f(x);
                const isSelected = x === selectedX;
                return (
                  <tr
                    key={x}
                    onClick={() => setSelectedX(x)}
                    data-testid={`linear-table-row-${x}`}
                    data-selected={isSelected ? 'true' : 'false'}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#EFE7D8]/90 text-zinc-900 dark:bg-[#1E293B] dark:text-zinc-50'
                        : 'text-zinc-800 hover:bg-[#F3EFE6] dark:text-zinc-200 dark:hover:bg-[#161E2B]'
                    }`}
                  >
                    <td className="py-1.5 pr-1 font-semibold">
                      <button
                        type="button"
                        onClick={() => setSelectedX(x)}
                        aria-pressed={isSelected}
                        className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#225D58]"
                      >
                        {formatAxisNum(x)}
                      </button>
                    </td>
                    <td
                      className="py-1.5 px-1 font-bold"
                      style={{ color: isSelected ? '#B84316' : accentColor }}
                    >
                      {formatAxisNum(yVal)}
                    </td>
                    <td className="py-1.5 px-1 text-[11px] text-zinc-600 dark:text-zinc-400">
                      ({formatAxisNum(x)}, {formatAxisNum(yVal)})
                    </td>
                    <td className="py-1.5 pl-1 text-right text-zinc-500 dark:text-zinc-400">
                      {idx === 0 ? 'start' : formatSignedDelta(m)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slope m and Intercept b Controls */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Slope m</span>
          <button
            type="button"
            aria-label="Decrease slope"
            onClick={() => setM((v) => Math.max(-3, Number((v - 0.5).toFixed(1))))}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[36px] text-center font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatAxisNum(m)}
          </span>
          <button
            type="button"
            aria-label="Increase slope"
            onClick={() => setM((v) => Math.min(4, Number((v + 0.5).toFixed(1))))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            Intercept b
          </span>
          <button
            type="button"
            aria-label="Decrease intercept"
            onClick={() => setB((v) => Math.max(-4, v - 1))}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[36px] text-center font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatAxisNum(b)}
          </span>
          <button
            type="button"
            aria-label="Increase intercept"
            onClick={() => setB((v) => Math.min(6, v + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
