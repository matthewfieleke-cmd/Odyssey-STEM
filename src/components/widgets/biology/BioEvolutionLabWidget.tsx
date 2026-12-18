import React, { useMemo, useState } from 'react';
import { Dna, Pause, Play, RotateCcw } from 'lucide-react';
import type { BioEvolutionLabConfig } from '../../../types/curriculum';
import { simulateEvolutionGenerations } from '../../../engine/biologyCourseEngine';
import { useSequentialStepper } from '../../../hooks/useSequentialStepper';

interface Props {
  config: BioEvolutionLabConfig;
}

const SCENARIO_BASELINES: Record<
  BioEvolutionLabConfig['scenarioId'],
  { initialMean: number; initialSd: number; binLabels: string[] }
> = {
  'finch-beak': {
    initialMean: 9.4,
    initialSd: 0.7,
    binLabels: ['8.0', '8.7', '9.4', '10.1', '10.8'],
  },
  'moth-camouflage': {
    initialMean: 35,
    initialSd: 14,
    binLabels: ['Pale', 'Light', 'Speck', 'Dusky', 'Dark'],
  },
  'bacteria-antibiotic': {
    initialMean: 2.0,
    initialSd: 0.8,
    binLabels: ['V.Low', 'Low', 'Mod', 'High', 'Resist'],
  },
};

export const BioEvolutionLabWidget: React.FC<Props> = ({ config }) => {
  const base = SCENARIO_BASELINES[config.scenarioId];
  const [heritability, setHeritability] = useState(config.initialHeritability);
  const [selectionStrength, setSelectionStrength] = useState(config.initialSelectionStrength);
  const [populationSize, setPopulationSize] = useState(config.initialPopulationSize);
  const [activeGen, setActiveGen] = useState(0);

  const genStepper = useSequentialStepper({
    step: activeGen,
    setStep: setActiveGen,
    minStep: 0,
    targetStep: 10,
    intervalMs: 260,
  });

  const series = useMemo(
    () =>
      simulateEvolutionGenerations({
        initialMean: base.initialMean,
        initialSd: base.initialSd,
        heritability,
        selectionStrength,
        populationSize,
        generations: 10,
      }),
    [base.initialMean, base.initialSd, heritability, selectionStrength, populationSize]
  );

  const gen0 = series[0];
  const current = series[activeGen] ?? gen0;
  const maxBin = Math.max(...series.flatMap((s) => s.bins), 1);
  const deltaMean = Math.round((current.meanTrait - gen0.meanTrait) * 100) / 100;

  return (
    <div className="space-y-2.5" data-testid="bio-evolution-lab">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] min-w-0">
          <Dna className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{config.title}</span>
        </div>
        <span className="text-[10px] font-mono text-[#42586E] dark:text-[#A5B8CB] whitespace-nowrap shrink-0">
          R = h²S + Drift
        </span>
      </div>

      {/* Compact 3-Column Slider Strip */}
      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-2.5 grid grid-cols-3 gap-2 text-[11px]">
        <label className="space-y-1 block min-w-0">
          <div className="flex justify-between font-mono gap-1">
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-semibold truncate">h²</span>
            <span className="text-[#0F766E] dark:text-[#2DD4BF] font-bold tabular-nums">{heritability.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.95}
            step={0.05}
            value={heritability}
            aria-label="Heritability h squared"
            data-testid="evo-heritability-slider"
            onChange={(e) => {
              genStepper.stop();
              setHeritability(Number(e.target.value));
            }}
            className="w-full accent-[#0F766E]"
          />
          <span className="text-[10px] text-[#42586E] dark:text-[#A5B8CB] block truncate">Heritability</span>
        </label>

        <label className="space-y-1 block min-w-0">
          <div className="flex justify-between font-mono gap-1">
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-semibold truncate">Sel S</span>
            <span className="text-[#C47A14] dark:text-[#F59E0B] font-bold tabular-nums">
              {selectionStrength >= 0 ? `+${selectionStrength.toFixed(1)}` : selectionStrength.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={-1.2}
            max={1.2}
            step={0.2}
            value={selectionStrength}
            aria-label="Selection Pressure S"
            data-testid="evo-selection-slider"
            onChange={(e) => {
              genStepper.stop();
              setSelectionStrength(Number(e.target.value));
            }}
            className="w-full accent-[#C47A14]"
          />
          <span className="text-[10px] text-[#42586E] dark:text-[#A5B8CB] block truncate">Selection</span>
        </label>

        <label className="space-y-1 block min-w-0">
          <div className="flex justify-between font-mono gap-1">
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-semibold truncate">Pop N</span>
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-bold tabular-nums">{populationSize}</span>
          </div>
          <input
            type="range"
            min={20}
            max={500}
            step={20}
            value={populationSize}
            aria-label="Population Size N"
            data-testid="evo-pop-slider"
            onChange={(e) => {
              genStepper.stop();
              setPopulationSize(Number(e.target.value));
            }}
            className="w-full accent-[#10253A]"
          />
          <span className="text-[10px] text-[#42586E] dark:text-[#A5B8CB] block truncate">Pop Size</span>
        </label>
      </div>

      {/* Generation Histogram & Mean Shift */}
      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
            <span className="text-[#C47A14] dark:text-[#F59E0B] font-semibold">Gen {activeGen}/10</span>
            {' · '}
            Mean: <strong>{current.meanTrait} {config.traitUnit}</strong>{' '}
            <span className="text-[11px] text-[#0F766E] dark:text-[#2DD4BF]">
              ({deltaMean >= 0 ? `+${deltaMean}` : deltaMean})
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="evo-step-gen-btn"
              disabled={activeGen >= 10}
              onClick={() => {
                genStepper.stop();
                setActiveGen((g) => Math.min(10, g + 1));
              }}
              className="px-2.5 py-1 rounded-md bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-[11px] font-semibold cursor-pointer whitespace-nowrap disabled:opacity-45"
            >
              +1 Gen →
            </button>
            <button
              type="button"
              data-testid="evo-gen10-btn"
              onClick={() => genStepper.toggleRun()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#DDD5C5] dark:border-[#243A52] text-[11px] font-semibold text-[#10253A] dark:text-[#F3EFE6] cursor-pointer whitespace-nowrap"
            >
              {genStepper.isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              {genStepper.isPlaying ? 'Pause' : 'Run to Gen 10'}
            </button>
            <button
              type="button"
              aria-label="Reset generation to 0"
              onClick={() => {
                genStepper.stop();
                setActiveGen(0);
              }}
              className="p-1 rounded-md border border-[#DDD5C5] dark:border-[#243A52] text-[#42586E] dark:text-[#A5B8CB] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5 items-end h-24 pt-3 px-1 border-b border-[#DDD5C5] dark:border-[#243A52]">
          {current.bins.map((count, idx) => {
            const pct = Math.max(5, Math.round((count / maxBin) * 100));
            return (
              <div key={idx} className="flex flex-col items-center justify-end h-full gap-0.5">
                <span className="text-[10px] font-mono tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                  {count}
                </span>
                <div
                  style={{ height: `${pct}%` }}
                  className="w-full max-w-[46px] rounded-t bg-[#0F766E] dark:bg-[#2DD4BF] transition-all duration-150"
                />
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-5 gap-1 px-1 text-center text-[10px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
          {base.binLabels.map((lbl) => (
            <span key={lbl} className="truncate">{lbl}</span>
          ))}
        </div>

        {heritability === 0 && activeGen > 0 ? (
          <div className="rounded-lg border border-amber-400 bg-amber-50/85 dark:bg-amber-950/35 p-2 text-[11px] leading-snug text-[#10253A] dark:text-amber-100">
            <strong>h² = 0:</strong> Non-heritable traits do not shift next generation’s mean even under strong selection!
          </div>
        ) : (
          <div className="rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9]/70 dark:bg-[#0F1B29] p-2 text-[11px] leading-snug text-[#42586E] dark:text-[#A5B8CB] line-clamp-2">
            <strong className="text-[#0F766E] dark:text-[#2DD4BF]">{config.fieldReferenceLabel}: </strong>
            {config.fieldReferenceSummary}
          </div>
        )}
      </div>
    </div>
  );
};
