import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { MathGeometryLabConfig } from '../../../types/curriculum';
import {
  computeFixedPerimeterRectangle,
  computePythagorean,
} from '../../../engine/mathCourseSimulations';

interface MathGeometryLabWidgetProps {
  config: MathGeometryLabConfig;
  accentColor: string;
}

export const MathGeometryLabWidget: React.FC<MathGeometryLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [width, setWidth] = useState(config.initialWidth ?? 2);
  const [angle, setAngle] = useState(config.initialAngle ?? 45);
  const [legA, setLegA] = useState(config.initialA ?? 3);
  const [legB, setLegB] = useState(config.initialB ?? 4);
  const [scaleK, setScaleK] = useState(config.initialScale ?? 2);

  if (config.mode === 'fixed-perimeter') {
    const perim = config.perimeter ?? 24;
    const rect = computeFixedPerimeterRectangle(perim, width);
    const maxSide = perim / 2 - 1;
    const scalePx = 150 / maxSide;
    const rectW = rect.width * scalePx;
    const rectH = rect.height * scalePx;

    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-geometry-lab-widget"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Interactive Fixed-Perimeter Area Maximizer (Perimeter = {perim} m)
            </div>
            <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {rect.width} m × {rect.height} m ={' '}
              <span data-testid="geometry-area-readout" style={{ color: accentColor }}>
                {rect.area} m²
              </span>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              rect.isSquare
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-[#F4F3EE] text-zinc-700 dark:bg-[#242B37] dark:text-zinc-300'
            }`}
          >
            {rect.isSquare ? 'MAXIMUM AREA (SQUARE!)' : `${rect.efficiencyPct}% of max area`}
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 460 190" className="h-auto w-full select-none" role="img" aria-label={`Rectangle with perimeter ${perim}, width ${rect.width}, height ${rect.height}, area ${rect.area}`}>
            {/* Centered rectangle */}
            <rect
              x={230 - rectW / 2}
              y={95 - rectH / 2}
              width={rectW}
              height={rectH}
              rx="4"
              fill={accentColor}
              fillOpacity="0.22"
              stroke={accentColor}
              strokeWidth="2.5"
            />
            <text
              x="230"
              y={95 - rectH / 2 - 8}
              textAnchor="middle"
              className="fill-zinc-700 font-mono text-xs font-bold dark:fill-zinc-200"
            >
              width = {rect.width} m
            </text>
            <text
              x={230 + rectW / 2 + 12}
              y="99"
              className="fill-zinc-700 font-mono text-xs font-bold dark:fill-zinc-200"
            >
              h = {rect.height} m
            </text>
            {rectW >= 64 && rectH >= 28 ? (
              <text
                x="230"
                y="99"
                textAnchor="middle"
                className="fill-zinc-900 font-mono text-sm font-bold dark:fill-zinc-50"
              >
                {rect.area} m²
              </text>
            ) : (
              <text
                x={230 - rectW / 2 - 12}
                y="99"
                textAnchor="end"
                className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-50"
              >
                Area = {rect.area} m²
              </text>
            )}
          </svg>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Decrease rectangle width"
            onClick={() => setWidth((w) => Math.max(1, w - 1))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={1}
            max={maxSide}
            step={0.5}
            value={rect.width}
            aria-label="Rectangle width in meters"
            onChange={(e) => setWidth(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
          <button
            type="button"
            aria-label="Increase rectangle width"
            onClick={() => setWidth((w) => Math.min(maxSide, w + 1))}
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

  if (config.mode === 'pythagorean') {
    const py = computePythagorean(legA, legB);
    const s = 18;
    const x0 = 185;
    const y0 = 148;
    const wA = legA * s;
    const hB = legB * s;

    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-geometry-lab-widget"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Interactive Pythagorean Area Proof (a² + b² = c²)
            </div>
            <div className="mt-0.5 font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {py.a}² + {py.b}² = {py.a2} + {py.b2} ={' '}
              <span style={{ color: accentColor }}>{py.c2}</span> → c = {py.c}
            </div>
          </div>
          {Number.isInteger(py.c) && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              Pythagorean Triple ({py.a}-{py.b}-{py.c})!
            </span>
          )}
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 460 195" className="h-auto w-full select-none" role="img" aria-label={`Right triangle with legs ${py.a} and ${py.b} and hypotenuse ${py.c}`}>
            {/* Square on leg b (left) */}
            <rect x={x0 - hB} y={y0 - hB} width={hB} height={hB} fill="#0D9488" fillOpacity="0.22" stroke="#0D9488" strokeWidth="1.8" />
            <text x={x0 - hB / 2} y={y0 - hB / 2 + 4} textAnchor="middle" className="fill-teal-800 font-mono text-xs font-bold dark:fill-teal-300">
              b²={py.b2}
            </text>
            {/* Square on leg a (bottom right) */}
            <rect x={x0} y={y0} width={wA} height={Math.min(42, wA)} fill={accentColor} fillOpacity="0.22" stroke={accentColor} strokeWidth="1.8" />
            <text x={x0 + wA / 2} y={y0 + Math.min(42, wA) / 2 + 4} textAnchor="middle" className="fill-blue-800 font-mono text-xs font-bold dark:fill-blue-300">
              a²={py.a2}
            </text>
            {/* Right triangle */}
            <polygon
              points={`${x0},${y0} ${x0 + wA},${y0} ${x0},${y0 - hB}`}
              fill="#F59E0B"
              fillOpacity="0.25"
              stroke="#B45309"
              strokeWidth="2.4"
            />
            <rect x={x0} y={y0 - 10} width="10" height="10" fill="none" stroke="#B45309" strokeWidth="1.4" />
            <text x={x0 + wA / 2 + 28} y={y0 - hB / 2 - 4} className="fill-amber-800 font-mono text-xs font-bold dark:fill-amber-300">
              c = {py.c} (c² = {py.c2})
            </text>
          </svg>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
          {[
            { label: 'Leg a', val: legA, set: setLegA },
            { label: 'Leg b', val: legB, set: setLegB },
          ].map((ctrl) => (
            <div key={ctrl.label} className="flex items-center justify-between rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
              <span className="font-semibold text-zinc-600 dark:text-zinc-400">{ctrl.label}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => ctrl.set((v) => Math.max(1, v - 1))} className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]">−</button>
                <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">{ctrl.val}</span>
                <button type="button" onClick={() => ctrl.set((v) => Math.min(8, v + 1))} className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]">+</button>
              </div>
            </div>
          ))}
        </div>

        {config.promptHint && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>
    );
  }

  if (config.mode === 'angles') {
    const rad = (angle * Math.PI) / 180;
    const cx = 230;
    const cy = 140;
    const r = 95;
    const x2 = cx + r * Math.cos(-rad);
    const y2 = cy + r * Math.sin(-rad);
    const kind =
      angle === 90 ? 'Right Angle' : angle === 180 ? 'Straight Angle' : angle < 90 ? 'Acute Angle' : 'Obtuse Angle';

    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-geometry-lab-widget"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Interactive Angle &amp; Supplement Explorer
            </div>
            <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              θ = <span style={{ color: accentColor }}>{angle}°</span> · Supplement = {180 - angle}°
            </div>
          </div>
          <span className="rounded-full bg-[#F4F3EE] px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-[#242B37] dark:text-zinc-200">
            {kind}
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 460 165" className="h-auto w-full select-none" role="img" aria-label={`Angle of ${angle} degrees`}>
            <line x1="110" y1={cy} x2="350" y2={cy} stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" />
            <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#334155" strokeWidth="3" strokeLinecap="round" />
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={accentColor} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx={cx} cy={cy} r="4.5" fill="#18181B" />
            <text x={cx + 34} y={cy - 18} className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100">
              {angle}°
            </text>
            <text x={cx - 64} y={cy - 18} className="fill-zinc-500 font-mono text-xs font-semibold dark:fill-zinc-400">
              {180 - angle}°
            </text>
          </svg>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button type="button" aria-label="Decrease angle" onClick={() => setAngle((a) => Math.max(10, a - 5))} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]">
            <Minus className="h-4 w-4" />
          </button>
          <input type="range" min={10} max={180} step={5} value={angle} aria-label="Angle in degrees" onChange={(e) => setAngle(Number(e.target.value))} className="odyssey-slider flex-1" style={{ ['--slider-accent' as string]: accentColor }} />
          <button type="button" aria-label="Increase angle" onClick={() => setAngle((a) => Math.min(180, a + 5))} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Scale-Area / Volume / Symmetry scaling explorer
  const baseSide = 2;
  const scaledSide = Number((baseSide * scaleK).toFixed(1));
  const areaFactor = Number((scaleK * scaleK).toFixed(2));
  const volFactor = Number((scaleK * scaleK * scaleK).toFixed(2));

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-geometry-lab-widget"
    >
      <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        Interactive Scaling Lab (Length ×k · Area ×k² · Volume ×k³)
      </div>
      <div className="mt-1 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
        Scale factor k = <span style={{ color: accentColor }}>{scaleK}</span> → Length ×{scaleK}, Area ×{areaFactor}, Volume ×{volFactor}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5 text-center font-mono text-xs">
        <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-zinc-500 dark:text-zinc-400">Side Length</div>
          <div className="mt-1 text-base font-bold text-zinc-900 dark:text-zinc-100">{scaledSide} cm</div>
          <div className="text-[11px] text-zinc-500">×{scaleK}</div>
        </div>
        <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-zinc-500 dark:text-zinc-400">Face Area</div>
          <div className="mt-1 text-base font-bold" style={{ color: accentColor }}>
            {Number((scaledSide * scaledSide).toFixed(1))} cm²
          </div>
          <div className="text-[11px] text-zinc-500">×{areaFactor}</div>
        </div>
        <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-zinc-500 dark:text-zinc-400">Cube Volume</div>
          <div className="mt-1 text-base font-bold text-teal-700 dark:text-teal-300">
            {Number((scaledSide * scaledSide * scaledSide).toFixed(1))} cm³
          </div>
          <div className="text-[11px] text-zinc-500">×{volFactor}</div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2.5">
        <button type="button" aria-label="Decrease scale factor" onClick={() => setScaleK((k) => Math.max(1, Number((k - 0.5).toFixed(1))))} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]">
          <Minus className="h-4 w-4" />
        </button>
        <input type="range" min={1} max={5} step={0.5} value={scaleK} aria-label="Scale factor k" onChange={(e) => setScaleK(Number(e.target.value))} className="odyssey-slider flex-1" style={{ ['--slider-accent' as string]: accentColor }} />
        <button type="button" aria-label="Increase scale factor" onClick={() => setScaleK((k) => Math.min(5, Number((k + 0.5).toFixed(1))))} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
