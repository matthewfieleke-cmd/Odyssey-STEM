import React, { useState } from 'react';
import { Flame, Lightbulb, Minus, Plus } from 'lucide-react';
import type { LedResistorConfig } from '../../../types/curriculum';
import {
  type LedCircuitMode,
  computeLedCircuit,
} from '../../../engine/explorerSimulations';

interface LedResistorWidgetProps {
  config: LedResistorConfig;
  accentColor: string;
}

const STANDARD_RESISTORS = [100, 220, 330, 470, 680, 1000, 2200];

export const LedResistorWidget: React.FC<LedResistorWidgetProps> = ({
  config,
  accentColor,
}) => {
  const initialIdx = Math.max(
    0,
    STANDARD_RESISTORS.findIndex((r) => r >= config.initialResistance)
  );
  const [resIdx, setResIdx] = useState(initialIdx === -1 ? 0 : initialIdx);
  const [mode, setMode] = useState<LedCircuitMode>('single');

  const resistorOhms = STANDARD_RESISTORS[resIdx];
  const state = computeLedCircuit(
    config.supplyVoltage,
    config.ledForwardVoltage,
    resistorOhms,
    mode
  );

  const stepResistor = (delta: number) => {
    setResIdx((prev) =>
      Math.max(0, Math.min(STANDARD_RESISTORS.length - 1, prev + delta))
    );
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="led-resistor-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mission Toy · Live LED Current Limiter
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Current: {state.currentMa.toFixed(1)} mA
          </div>
        </div>

        <div
          data-testid="led-status-pill"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            state.status === 'safe'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : state.status === 'blown'
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          {state.status === 'blown' ? (
            <Flame className="h-3.5 w-3.5" />
          ) : (
            <Lightbulb className="h-3.5 w-3.5" />
          )}
          <span>
            {state.status === 'safe'
              ? 'SAFE GLOW (6–25 mA)'
              : state.status === 'blown'
                ? 'LED POPPED!'
                : 'TOO DIM (< 6 mA)'}
          </span>
        </div>
      </div>

      {/* Live Circuit SVG */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 190"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`9V battery wired through ${state.effectiveResistanceOhms} ohms to an LED drawing ${state.currentMa.toFixed(1)} milliamps, status ${state.status}`}
        >
          {/* Main Loop */}
          <rect
            x="68"
            y="40"
            width="384"
            height="108"
            rx="16"
            fill="none"
            stroke={state.status === 'blown' ? '#E11D48' : '#64748B'}
            strokeWidth="2.8"
            strokeDasharray={state.status === 'blown' ? '6 5' : undefined}
          />

          {/* Battery on Left */}
          <rect x="40" y="64" width="56" height="60" rx="10" className="fill-white stroke-zinc-800 dark:fill-[#161B22] dark:stroke-zinc-200" strokeWidth="2" />
          <text x="68" y="90" textAnchor="middle" className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100">
            {config.supplyVoltage}V
          </text>
          <text x="68" y="108" textAnchor="middle" className="fill-zinc-500 font-sans text-[10px] dark:fill-zinc-400">
            Battery
          </text>

          {/* Top Resistor Block */}
          <rect
            x="176"
            y="20"
            width="168"
            height="40"
            rx="10"
            className="fill-white dark:fill-[#161B22]"
            stroke={accentColor}
            strokeWidth="2.2"
          />
          <text x="260" y="38" textAnchor="middle" style={{ fill: accentColor }} className="font-mono text-xs font-bold">
            {mode === 'single'
              ? `1 × ${resistorOhms} Ω`
              : mode === 'series'
                ? `2 × ${resistorOhms} Ω (Series)`
                : `2 × ${resistorOhms} Ω (Parallel)`}
          </text>
          <text x="260" y="53" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            Total R = {state.effectiveResistanceOhms} Ω
          </text>

          {/* LED on Right */}
          {state.status === 'safe' && (
            <circle
              cx="452"
              cy="94"
              r={26 + state.brightness * 12}
              fill="#F59E0B"
              fillOpacity={0.18 + state.brightness * 0.25}
            />
          )}
          <circle
            cx="452"
            cy="94"
            r="24"
            fill={
              state.status === 'blown'
                ? '#1F2937'
                : state.status === 'safe'
                  ? '#F59E0B'
                  : '#FEF3C7'
            }
            stroke={state.status === 'blown' ? '#E11D48' : '#D97706'}
            strokeWidth="2.4"
          />
          <text
            x="452"
            y="98"
            textAnchor="middle"
            className={`font-mono text-xs font-bold ${
              state.status === 'blown'
                ? 'fill-rose-400'
                : state.status === 'safe'
                  ? 'fill-white'
                  : 'fill-amber-900'
            }`}
          >
            {state.status === 'blown' ? 'POP!' : 'LED'}
          </text>

          {/* Safe Meter Bar at Bottom */}
          <rect x="130" y="164" width="260" height="12" rx="6" className="fill-[#E5E2D9] dark:fill-[#242B37]" />
          {/* Safe green zone overlay (6mA..25mA out of 50mA scale) */}
          <rect x={130 + (6 / 50) * 260} y="164" width={((25 - 6) / 50) * 260} height="12" fill="#10B981" fillOpacity="0.35" />
          {/* Current Needle */}
          <circle
            cx={130 + Math.min(1, state.currentMa / 50) * 260}
            cy="170"
            r="7"
            fill={
              state.status === 'safe'
                ? '#059669'
                : state.status === 'blown'
                  ? '#E11D48'
                  : '#D97706'
            }
          />
          <text x="122" y="174" textAnchor="end" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            0 mA
          </text>
          <text x="398" y="174" textAnchor="start" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            50+ mA
          </text>
        </svg>
      </div>

      {/* Diagnostic Live Message */}
      <p className="mt-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {state.summary}
      </p>

      {/* Resistor Swapper with +/- buttons */}
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          aria-label="Decrease resistance"
          onClick={() => stepResistor(-1)}
          disabled={resIdx === 0}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Minus className="h-4 w-4" />
        </button>

        <div className="flex flex-1 flex-wrap justify-center gap-1.5">
          {STANDARD_RESISTORS.map((r, i) => (
            <button
              key={r}
              type="button"
              onClick={() => setResIdx(i)}
              style={resIdx === i ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                resIdx === i
                  ? 'text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {r >= 1000 ? `${r / 1000}kΩ` : `${r}Ω`}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-label="Increase resistance"
          onClick={() => stepResistor(1)}
          disabled={resIdx === STANDARD_RESISTORS.length - 1}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Series vs Parallel Wiring Toggle */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#ECEAE4] pt-3 dark:border-[#242B37]">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Wiring:
        </span>
        {(
          [
            { id: 'single', label: '1 Resistor' },
            { id: 'series', label: '2 in Series (2R)' },
            { id: 'parallel', label: '2 in Parallel (R/2)' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setMode(opt.id)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              mode === opt.id
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};
