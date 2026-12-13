import React, { useMemo, useState } from 'react';
import type { CoordinateGraphConfig } from '../../types/curriculum';
import {
  computeDerivative,
  computeSecantSlope,
  evaluateCurve,
} from '../../engine/simulations';

interface CoordinateGraphWidgetProps {
  config: CoordinateGraphConfig;
  accentColor: string;
}

const SVG_W = 560;
const SVG_H = 310;
const PAD_L = 48;
const PAD_R = 24;
const PAD_T = 22;
const PAD_B = 34;

const X_MIN = -3.2;
const X_MAX = 4.2;
const Y_MIN = -0.8;
const Y_MAX = 6.2;

function toSvgX(x: number): number {
  return PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * (SVG_W - PAD_L - PAD_R);
}

function toSvgY(y: number): number {
  return SVG_H - PAD_B - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (SVG_H - PAD_T - PAD_B);
}

export const CoordinateGraphWidget: React.FC<CoordinateGraphWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [xVal, setXVal] = useState(config.initialX);
  const [hVal, setHVal] = useState(config.initialH);

  const fx = evaluateCurve(config.curve, xVal);
  const fxh = evaluateCurve(config.curve, xVal + hVal);
  const secantSlope = computeSecantSlope(config.curve, xVal, hVal);
  const tangentSlope = computeDerivative(config.curve, xVal);
  const slopeDiff = Math.abs(secantSlope - tangentSlope);

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    const samples = 140;
    for (let i = 0; i <= samples; i++) {
      const x = X_MIN + (i / samples) * (X_MAX - X_MIN);
      const y = evaluateCurve(config.curve, x);
      const sx = toSvgX(x);
      const sy = toSvgY(y);
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [config.curve]);

  const secantLine = useMemo(() => {
    const x1 = X_MIN;
    const y1 = fx + secantSlope * (x1 - xVal);
    const x2 = X_MAX;
    const y2 = fx + secantSlope * (x2 - xVal);
    return { x1: toSvgX(x1), y1: toSvgY(y1), x2: toSvgX(x2), y2: toSvgY(y2) };
  }, [fx, secantSlope, xVal]);

  const tangentLine = useMemo(() => {
    const x1 = X_MIN;
    const y1 = fx + tangentSlope * (x1 - xVal);
    const x2 = X_MAX;
    const y2 = fx + tangentSlope * (x2 - xVal);
    return { x1: toSvgX(x1), y1: toSvgY(y1), x2: toSvgX(x2), y2: toSvgY(y2) };
  }, [fx, tangentSlope, xVal]);

  const curveLabel =
    config.curve === 'quadratic'
      ? 'f(x) = ½x²'
      : config.curve === 'sine'
        ? 'f(x) = 2 sin(x) + 2.5'
        : 'f(x) = 0.15x³ − 0.6x + 1.5';

  const converged = slopeDiff < 0.08;

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="coordinate-graph-widget"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">{curveLabel}</span>
          <span aria-hidden="true">·</span>
          <span>Live Secant &amp; Tangent Lab</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setXVal(config.initialX);
            setHVal(config.initialH);
          }}
          className="text-xs font-medium text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Reset
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Interactive coordinate graph of ${curveLabel} at x equals ${xVal.toFixed(2)} with step h equals ${hVal.toFixed(2)}`}
        >
          <defs>
            <clipPath id="graph-plot-clip">
              <rect
                x={PAD_L}
                y={PAD_T}
                width={SVG_W - PAD_L - PAD_R}
                height={SVG_H - PAD_T - PAD_B}
              />
            </clipPath>
          </defs>

          {/* Grid lines */}
          {[-3, -2, -1, 0, 1, 2, 3, 4].map((gx) => (
            <g key={`gx-${gx}`}>
              <line
                x1={toSvgX(gx)}
                y1={PAD_T}
                x2={toSvgX(gx)}
                y2={SVG_H - PAD_B}
                stroke="currentColor"
                className={
                  gx === 0
                    ? 'text-zinc-400 dark:text-zinc-600'
                    : 'text-zinc-200 dark:text-zinc-800'
                }
                strokeWidth={gx === 0 ? 1.4 : 1}
              />
              <text
                x={toSvgX(gx)}
                y={SVG_H - 12}
                textAnchor="middle"
                className="fill-zinc-500 font-mono text-[11px] dark:fill-zinc-400"
              >
                {gx}
              </text>
            </g>
          ))}
          {[0, 1, 2, 3, 4, 5, 6].map((gy) => (
            <g key={`gy-${gy}`}>
              <line
                x1={PAD_L}
                y1={toSvgY(gy)}
                x2={SVG_W - PAD_R}
                y2={toSvgY(gy)}
                stroke="currentColor"
                className={
                  gy === 0
                    ? 'text-zinc-400 dark:text-zinc-600'
                    : 'text-zinc-200 dark:text-zinc-800'
                }
                strokeWidth={gy === 0 ? 1.4 : 1}
              />
              <text
                x={PAD_L - 10}
                y={toSvgY(gy) + 4}
                textAnchor="end"
                className="fill-zinc-500 font-mono text-[11px] dark:fill-zinc-400"
              >
                {gy}
              </text>
            </g>
          ))}

          <g clipPath="url(#graph-plot-clip)">
            {/* Rise / Run triangle */}
            {config.showSecant && (
              <g>
                <line
                  x1={toSvgX(xVal)}
                  y1={toSvgY(fx)}
                  x2={toSvgX(xVal + hVal)}
                  y2={toSvgY(fx)}
                  stroke="#D97706"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <line
                  x1={toSvgX(xVal + hVal)}
                  y1={toSvgY(fx)}
                  x2={toSvgX(xVal + hVal)}
                  y2={toSvgY(fxh)}
                  stroke="#D97706"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              </g>
            )}

            {/* Main curve */}
            <path
              d={curvePath}
              fill="none"
              stroke={accentColor}
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Exact tangent line */}
            {config.showTangent && (
              <line
                x1={tangentLine.x1}
                y1={tangentLine.y1}
                x2={tangentLine.x2}
                y2={tangentLine.y2}
                stroke="#059669"
                strokeWidth="2.2"
              />
            )}

            {/* Secant line */}
            {config.showSecant && (
              <line
                x1={secantLine.x1}
                y1={secantLine.y1}
                x2={secantLine.x2}
                y2={secantLine.y2}
                stroke="#D97706"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            )}

            {/* Second point (x + h, f(x+h)) */}
            {config.showSecant && (
              <circle
                cx={toSvgX(xVal + hVal)}
                cy={toSvgY(fxh)}
                r="5.5"
                fill="#D97706"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}

            {/* Primary point (x, f(x)) */}
            <circle
              cx={toSvgX(xVal)}
              cy={toSvgY(fx)}
              r="6.5"
              fill={accentColor}
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
          </g>
        </svg>
      </div>

      {/* Live Numeric Readouts */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Point (x, f(x))</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            ({xVal.toFixed(2)}, {fx.toFixed(2)})
          </div>
        </div>
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-xs text-amber-700 dark:text-amber-400">Secant Slope (Avg)</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {secantSlope.toFixed(3)}
          </div>
        </div>
        {config.showTangent && (
          <div className="col-span-2 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2.5 sm:col-span-1 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs text-emerald-700 dark:text-emerald-400">
              Tangent f′(x) {converged ? '· Matched' : ''}
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {tangentSlope.toFixed(3)}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Sliders */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="graph-x-slider" className="font-medium text-zinc-700 dark:text-zinc-300">
              Position x
            </label>
            <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              x = {xVal.toFixed(2)}
            </span>
          </div>
          <input
            id="graph-x-slider"
            type="range"
            min={-2.5}
            max={3.0}
            step={0.05}
            value={xVal}
            onChange={(e) => setXVal(parseFloat(e.target.value))}
            style={{ '--slider-accent': accentColor } as React.CSSProperties}
            className="odyssey-slider w-full"
          />
        </div>

        {config.showSecant && (
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="graph-h-slider" className="font-medium text-zinc-700 dark:text-zinc-300">
                Step width h (shrink toward 0)
              </label>
              <span className="font-mono font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                h = {hVal.toFixed(2)}
              </span>
            </div>
            <input
              id="graph-h-slider"
              type="range"
              min={0.05}
              max={1.8}
              step={0.05}
              value={hVal}
              onChange={(e) => setHVal(parseFloat(e.target.value))}
              style={{ '--slider-accent': '#D97706' } as React.CSSProperties}
              className="odyssey-slider w-full"
            />
          </div>
        )}
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
