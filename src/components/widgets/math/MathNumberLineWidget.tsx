import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { MathNumberLineConfig } from '../../../types/curriculum';
import { mapEarthHistoryToMeterStrip } from '../../../engine/mathCourseSimulations';

interface MathNumberLineWidgetProps {
  config: MathNumberLineConfig;
  accentColor: string;
}

const EARTH_STRIP_EVENTS = [
  { label: 'Earth forms', mya: 4540 },
  { label: 'First life', mya: 3800 },
  { label: 'Oxygen rises', mya: 2400 },
  { label: 'Cambrian explosion', mya: 540 },
  { label: 'Dinosaurs vanish', mya: 66 },
  { label: 'Homo sapiens', mya: 0.3 },
  { label: 'Agriculture', mya: 0.01 },
];

export const MathNumberLineWidget: React.FC<MathNumberLineWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [val, setVal] = useState(config.initialValue);
  const [delta, setDelta] = useState(config.secondaryValue ?? 0);

  const span = Math.max(1e-6, config.max - config.min);
  const toX = (n: number) => 40 + ((n - config.min) / span) * 440;

  const clampVal = (v: number) => {
    const stepped = Math.round(v / config.step) * config.step;
    return Number(Math.max(config.min, Math.min(config.max, stepped)).toFixed(4));
  };

  if (config.mode === 'earth-strip') {
    const mapped = mapEarthHistoryToMeterStrip(val);
    const mmFromToday = Number((1000 - mapped.positionMm).toFixed(3));
    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-number-line-widget"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Interactive Scale · 1-Meter Earth History Strip (1 mm = 4.54 million years)
            </div>
            <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {val >= 1 ? `${val.toLocaleString()} million years ago` : `${Math.round(val * 1000).toLocaleString()} thousand years ago`}
              {' · '}
              <span className="font-mono text-base" style={{ color: accentColor }}>
                {mapped.positionMm.toFixed(2)} mm
              </span>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              mapped.distinguishableFromPresentAt1Mm
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
          >
            {mapped.distinguishableFromPresentAt1Mm
              ? `${mmFromToday.toFixed(1)} mm before today (separable)`
              : `${mmFromToday.toFixed(3)} mm before today (< 1 mm mark!)`}
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 520 135" className="h-auto w-full select-none" role="img" aria-label="One-meter strip representing Earth's 4.54 billion year history">
            {/* 1000 mm strip */}
            <rect x="40" y="54" width="440" height="22" rx="6" fill="#E2E8F0" className="dark:fill-[#242B37]" />
            <rect
              x="40"
              y="54"
              width={Math.max(4, (mapped.positionMm / 1000) * 440)}
              height="22"
              rx="6"
              fill={accentColor}
              fillOpacity="0.3"
            />
            {[0, 250, 500, 750, 1000].map((mm) => {
              const x = 40 + (mm / 1000) * 440;
              return (
                <g key={mm}>
                  <line x1={x} y1="76" x2={x} y2="86" stroke="#64748B" strokeWidth="1.4" />
                  <text x={x} y="102" textAnchor="middle" className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-400">
                    {mm} mm
                  </text>
                </g>
              );
            })}
            <text x="40" y="120" textAnchor="start" className="fill-zinc-500 font-sans text-[9.5px] dark:fill-zinc-400">
              4.54 billion yr ago (Earth forms)
            </text>
            <text x="480" y="120" textAnchor="end" className="fill-zinc-500 font-sans text-[9.5px] dark:fill-zinc-400">
              Today (1,000 mm)
            </text>
            {/* Active marker */}
            <line
              x1={40 + (mapped.positionMm / 1000) * 440}
              y1="30"
              x2={40 + (mapped.positionMm / 1000) * 440}
              y2="78"
              stroke={accentColor}
              strokeWidth="2.5"
            />
            <circle
              cx={40 + (mapped.positionMm / 1000) * 440}
              cy="30"
              r="6"
              fill={accentColor}
            />
          </svg>
        </div>

        {/* Preset Big History Events */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {EARTH_STRIP_EVENTS.map((ev) => (
            <button
              key={ev.label}
              type="button"
              onClick={() => setVal(ev.mya)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                Math.abs(val - ev.mya) < 1e-4
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {ev.label}
            </button>
          ))}
        </div>

        {config.promptHint && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>
    );
  }

  const endVal = config.mode === 'jump' ? Number((val + delta).toFixed(3)) : val;
  const roundedVal =
    config.mode === 'round' && config.roundTo
      ? Math.round(val / config.roundTo) * config.roundTo
      : null;

  const tickCount = 6;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) =>
    Number((config.min + (span * i) / tickCount).toFixed(2))
  );

  const withinEstimate =
    config.targetValue !== undefined &&
    Math.abs(val - config.targetValue) <= (config.tolerance ?? span * 0.08);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-number-line-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Number Line
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {config.mode === 'jump' && (
              <>
                {val} {delta >= 0 ? `+ ${delta}` : `− ${Math.abs(delta)}`} ={' '}
                <span style={{ color: accentColor }}>{endVal}</span>
              </>
            )}
            {config.mode === 'absolute' && (
              <>
                |{val}| = <span style={{ color: accentColor }}>{Math.abs(val)}</span> units from 0
              </>
            )}
            {config.mode === 'round' && roundedVal !== null && (
              <>
                {val} rounds to <span style={{ color: accentColor }}>{roundedVal}</span> (nearest{' '}
                {config.roundTo})
              </>
            )}
            {config.mode === 'inequality' && (
              <>
                x {config.inequalityOp ?? '>'} <span style={{ color: accentColor }}>{val}</span>
              </>
            )}
            {config.mode === 'estimate' && (
              <>
                Your mark:{' '}
                <span style={{ color: accentColor }}>
                  {val}
                  {config.unitLabel ? ` ${config.unitLabel}` : ''}
                </span>
              </>
            )}
          </div>
        </div>

        {config.mode === 'estimate' && config.targetValue !== undefined && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              withinEstimate
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-[#F4F3EE] text-zinc-700 dark:bg-[#242B37] dark:text-zinc-300'
            }`}
          >
            {withinEstimate ? 'Strong estimate!' : 'Slide to place your estimate'}
          </span>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 120"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Number line from ${config.min} to ${config.max} with current value ${val}`}
        >
          {/* Main axis */}
          <line x1="36" y1="68" x2="484" y2="68" stroke="#64748B" strokeWidth="2.2" />
          <polygon points="488,68 479,63 479,73" fill="#64748B" />
          <polygon points="32,68 41,63 41,73" fill="#64748B" />

          {/* Zero highlight if visible */}
          {config.min < 0 && config.max > 0 && (
            <line
              x1={toX(0)}
              y1="52"
              x2={toX(0)}
              y2="84"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          )}

          {/* Inequality shaded ray */}
          {config.mode === 'inequality' && (
            <line
              x1={config.inequalityOp?.startsWith('>') ? toX(val) : 36}
              y1="68"
              x2={config.inequalityOp?.startsWith('>') ? 484 : toX(val)}
              y2="68"
              stroke={accentColor}
              strokeWidth="6"
              strokeOpacity="0.45"
            />
          )}

          {/* Absolute value distance bracket */}
          {config.mode === 'absolute' && config.min <= 0 && config.max >= 0 && (
            <g>
              <line
                x1={toX(0)}
                y1="44"
                x2={toX(val)}
                y2="44"
                stroke={accentColor}
                strokeWidth="3"
              />
              <text
                x={(toX(0) + toX(val)) / 2}
                y="34"
                textAnchor="middle"
                className="fill-zinc-700 font-mono text-[10.5px] font-bold dark:fill-zinc-200"
              >
                distance = {Math.abs(val)}
              </text>
            </g>
          )}

          {/* Jump arc */}
          {config.mode === 'jump' && delta !== 0 && (
            <g>
              <path
                d={`M ${toX(val)} 62 Q ${(toX(val) + toX(endVal)) / 2} 16 ${toX(endVal)} 62`}
                fill="none"
                stroke={accentColor}
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <text
                x={(toX(val) + toX(endVal)) / 2}
                y="26"
                textAnchor="middle"
                className="fill-zinc-800 font-mono text-[10.5px] font-bold dark:fill-zinc-200"
              >
                {delta > 0 ? `+${delta}` : `${delta}`}
              </text>
              <circle cx={toX(endVal)} cy="68" r="7" fill="#059669" />
            </g>
          )}

          {/* Reference markers */}
          {config.markers?.map((m) => (
            <g key={m.label}>
              <line x1={toX(m.value)} y1="56" x2={toX(m.value)} y2="80" stroke="#D97706" strokeWidth="2" />
              <text
                x={toX(m.value)}
                y="46"
                textAnchor="middle"
                className="fill-amber-700 font-mono text-[9.5px] font-semibold dark:fill-amber-300"
              >
                {m.label}
              </text>
            </g>
          ))}

          {/* Ticks */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={toX(t)} y1="62" x2={toX(t)} y2="74" stroke="#64748B" strokeWidth="1.5" />
              <text
                x={toX(t)}
                y="94"
                textAnchor="middle"
                className="fill-zinc-600 font-mono text-[10px] dark:fill-zinc-400"
              >
                {t}
              </text>
            </g>
          ))}

          {/* Primary marker */}
          <circle
            cx={toX(val)}
            cy="68"
            r="7.5"
            fill={
              config.mode === 'inequality' &&
              (config.inequalityOp === '>' || config.inequalityOp === '<')
                ? '#FFFFFF'
                : accentColor
            }
            stroke={accentColor}
            strokeWidth="2.8"
          />
        </svg>
      </div>

      {/* Primary Slider + Touch Buttons */}
      <div className="mt-4 flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Decrease value on number line"
          onClick={() => setVal((v) => clampVal(v - config.step))}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Minus className="h-4 w-4" />
        </button>

        <div className="flex-1">
          <input
            type="range"
            min={config.min}
            max={config.max}
            step={config.step}
            value={val}
            aria-label="Position on number line"
            onChange={(e) => setVal(Number(e.target.value))}
            className="odyssey-slider w-full"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
        </div>

        <button
          type="button"
          aria-label="Increase value on number line"
          onClick={() => setVal((v) => clampVal(v + config.step))}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Secondary Jump Control when in jump mode */}
      {config.mode === 'jump' && (
        <div className="mt-3 flex items-center gap-2.5 border-t border-[#ECEAE4] pt-3 dark:border-[#242B37]">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
            Jump step:
          </span>
          <button
            type="button"
            aria-label="Decrease jump step"
            onClick={() => setDelta((d) => Math.max(-10, d - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[44px] text-center font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {delta >= 0 ? `+${delta}` : delta}
          </span>
          <button
            type="button"
            aria-label="Increase jump step"
            onClick={() => setDelta((d) => Math.min(10, d + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
