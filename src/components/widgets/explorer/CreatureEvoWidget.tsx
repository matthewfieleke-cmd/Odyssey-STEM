import React, { useState } from 'react';
import { Minus, Plus, ShieldCheck } from 'lucide-react';
import type { CreatureEvoConfig } from '../../../types/curriculum';
import { simulateIceAgeEvolution } from '../../../engine/explorerSimulations';

interface CreatureEvoWidgetProps {
  config: CreatureEvoConfig;
  accentColor: string;
}

const CAMO_SWATCHES = ['#451A03', '#78350F', '#A8A29E', '#E2E8F0', '#F8FAFC'];
const CAMO_LABELS = ['Brown', 'Bark', 'Gray', 'Frost', 'White'];

export const CreatureEvoWidget: React.FC<CreatureEvoWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [fur, setFur] = useState(config.initialFur);
  const [size, setSize] = useState(config.initialSize);
  const [camo, setCamo] = useState(config.initialCamo);

  const sim = simulateIceAgeEvolution(fur, size, camo);

  const pointsStr = sim.generations
    .map((g, idx) => {
      const x = 42 + (idx / 5) * 440;
      const y = 134 - (Math.min(180, g.population) / 180) * 106;
      return `${x},${y}`;
    })
    .join(' ');

  const renderTraitControl = (
    label: string,
    value: number,
    display: string,
    onChange: (next: number) => void
  ) => (
    <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2 dark:border-[#242B37] dark:bg-[#0E1117] space-y-1.5">
      <div className="flex items-baseline justify-between gap-1">
        <span className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200 truncate">{label}</span>
        <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 truncate">{display}</span>
      </div>
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= 1}
          onClick={() => onChange(Math.max(1, value - 1))}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 cursor-pointer"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="font-mono text-xs font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
          {value}/5
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= 5}
          onClick={() => onChange(Math.min(5, value + 1))}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#D8D6CE] bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22] space-y-2.5"
      data-testid="creature-evo-widget"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-50 tabular-nums">
          Gen 5 Herd: {sim.finalPopulation} creatures
        </div>

        <div
          data-testid="creature-status-pill"
          className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${
            sim.survived
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-rose-700 dark:text-rose-400'
          }`}
        >
          {sim.survived && <ShieldCheck className="h-3.5 w-3.5" />}
          <span>{sim.survived ? 'SURVIVOR (≥70)' : 'AT RISK (<70)'}</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-2 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 166"
          className="max-h-32 w-full select-none"
          role="img"
          aria-label={`Ice Age survival curve across 5 generations ending at ${sim.finalPopulation} creatures`}
        >
          <line x1="42" y1={134 - (70 / 180) * 106} x2="486" y2={134 - (70 / 180) * 106} stroke="#10B981" strokeWidth="1.4" strokeDasharray="4 4" />
          <text x="486" y={134 - (70 / 180) * 106 - 4} textAnchor="end" className="fill-emerald-700 font-mono text-[9.5px] font-semibold dark:fill-emerald-400">
            Safe Line (70)
          </text>

          <line x1="42" y1="24" x2="42" y2="134" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="42" y1="134" x2="486" y2="134" stroke="#94A3B8" strokeWidth="1.5" />

          <polyline
            fill="none"
            stroke={sim.survived ? '#059669' : accentColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={pointsStr}
          />

          {sim.generations.map((g, idx) => {
            const x = 42 + (idx / 5) * 440;
            const y = 134 - (Math.min(180, g.population) / 180) * 106;
            return (
              <g key={g.generation}>
                <circle cx={x} cy={y} r="4.5" fill={sim.survived ? '#059669' : accentColor} />
                <text x={x} y={y - 8} textAnchor="middle" className="fill-zinc-800 font-mono text-[10px] font-bold dark:fill-zinc-200">
                  {g.population}
                </text>
                <text x={x} y="149" textAnchor="middle" className="fill-zinc-600 font-mono text-[9px] dark:fill-zinc-400">
                  G{g.generation} ({g.tempC}°C)
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-1 flex items-center justify-between gap-2 border-t border-[#ECEAE4] pt-1.5 text-[11px] dark:border-[#242B37]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="inline-block h-3.5 w-3.5 rounded-full border border-zinc-400 shrink-0"
              style={{ backgroundColor: CAMO_SWATCHES[camo - 1] }}
              aria-hidden="true"
            />
            <span className="text-zinc-700 dark:text-zinc-300 truncate">
              { sim.primaryFeedback }
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {renderTraitControl('Fur', fur, `Lv.${fur}`, setFur)}
        {renderTraitControl('Size', size, `Lv.${size}`, setSize)}
        {renderTraitControl('Camo', camo, CAMO_LABELS[camo - 1], setCamo)}
      </div>
    </div>
  );
};
