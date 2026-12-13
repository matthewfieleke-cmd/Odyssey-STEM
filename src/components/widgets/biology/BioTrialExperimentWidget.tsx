import React, { useState } from 'react';
import { BarChart3, CheckCircle2, FlaskConical } from 'lucide-react';
import type { BioTrialExperimentConfig } from '../../../types/curriculum';
import { summarizeReplicates } from '../../../engine/biologyCourseEngine';
import { formatDataKindLabel } from '../bighistory/specimenVisuals';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioTrialExperimentConfig;
}

export const BioTrialExperimentWidget: React.FC<Props> = ({ config }) => {
  const [predictionId, setPredictionId] = useState<string | null>(null);
  const [selectedTreatmentIds, setSelectedTreatmentIds] = useState<string[]>(
    config.treatments.slice(0, 2).map((t) => t.id)
  );
  const [ranTrials, setRanTrials] = useState(false);
  const [activeView, setActiveView] = useState<'setup' | 'results'>('setup');

  const toggleTreatment = (id: string) => {
    setSelectedTreatmentIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const activeTreatments = config.treatments.filter((t) =>
    selectedTreatmentIds.includes(t.id)
  );

  const allValues = activeTreatments.flatMap((t) => [...t.replicates, t.modelPrediction]);
  const maxVal = Math.max(...allValues, 1);
  const minVal = Math.min(...allValues, 0);
  const span = Math.max(maxVal - minVal, 1);

  const chosenPrediction = config.predictionOptions.find((p) => p.id === predictionId);
  const includesControl = activeTreatments.some((t) => t.isControl);

  return (
    <div className="space-y-2.5" data-testid="bio-trial-experiment">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] min-w-0">
          <FlaskConical className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{config.experimentTitle}</span>
        </div>
        <span className="text-[10px] font-mono text-[#42586E] dark:text-[#A5B8CB] whitespace-nowrap shrink-0">
          {formatDataKindLabel(config.dataKind)}
        </span>
      </div>

      {ranTrials && (
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#EFE9DC] dark:bg-[#101C2A]">
          <button
            type="button"
            onClick={() => setActiveView('setup')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'setup'
                ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#42586E] dark:text-[#A5B8CB]'
            }`}
          >
            1. Predict &amp; Setup
          </button>
          <button
            type="button"
            onClick={() => setActiveView('results')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeView === 'results'
                ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#42586E] dark:text-[#A5B8CB]'
            }`}
          >
            2. Replicate Results ✓
          </button>
        </div>
      )}

      {activeView === 'setup' && (
        <div className="space-y-2.5">
          <BioVisualFrame kind={config.visualKind} dataKind={config.dataKind} />

          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-3 space-y-2">
            <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6] leading-snug">
              1. Predict first: {config.question}
            </div>
            <div className="space-y-1.5">
              {config.predictionOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`trial-pred-${opt.id}`}
                  onClick={() => setPredictionId(opt.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs transition-colors cursor-pointer leading-snug ${
                    predictionId === opt.id
                      ? 'border-[#C47A14] bg-amber-50/85 dark:bg-amber-950/35 text-[#10253A] dark:text-amber-100 font-semibold'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] text-[#10253A] dark:text-[#F3EFE6] hover:border-[#0F766E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                2. Select Treatments
              </span>
              {!includesControl && config.treatments.some((t) => t.isControl) && (
                <span className="text-[10px] font-medium text-[#C47A14] dark:text-[#F59E0B]">
                  Include Control!
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {config.treatments.map((t) => {
                const active = selectedTreatmentIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-testid={`trial-treatment-${t.id}`}
                    onClick={() => toggleTreatment(t.id)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#2DD4BF] dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                        : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#0F1B29] text-[#10253A] dark:text-[#F3EFE6]'
                    }`}
                  >
                    {t.label}
                    {t.isControl ? ' (Ctrl)' : ''}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!predictionId}
              data-testid="run-trials-btn"
              onClick={() => {
                setRanTrials(true);
                setActiveView('results');
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#10253A] text-[#FCFBF7] dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer disabled:opacity-45"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{ranTrials ? 'View Replicate Results →' : 'Run Replicate Trials & Compare'}</span>
            </button>
          </div>
        </div>
      )}

      {ranTrials && activeView === 'results' && (
        <div
          className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3 space-y-2.5"
          data-testid="trial-results-panel"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
            <span className="truncate">{config.metricLabel} ({config.unit})</span>
            <span className="whitespace-nowrap shrink-0">● Trial · ◆ Model</span>
          </div>

          <div className="space-y-2">
            {activeTreatments.map((t) => {
              const stats = summarizeReplicates(t.replicates);
              const modelPct = ((t.modelPrediction - minVal) / span) * 100;
              const meanPct = ((stats.mean - minVal) / span) * 100;
              return (
                <div
                  key={t.id}
                  className="rounded-lg border border-[#EFE9DC] dark:border-[#243A52] bg-[#F6F2E9]/60 dark:bg-[#0F1B29] p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6] truncate">
                      {t.label}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-[#42586E] dark:text-[#A5B8CB] whitespace-nowrap shrink-0">
                      Mean <strong className="text-[#0F766E] dark:text-[#2DD4BF]">{stats.mean}</strong> · Model <strong className="text-[#C47A14] dark:text-[#F59E0B]">{t.modelPrediction}</strong> {t.unit}
                    </span>
                  </div>

                  <div className="relative h-5 rounded bg-[#FCFBF7] dark:bg-[#122234] border border-[#DDD5C5] dark:border-[#243A52] px-2.5">
                    <div className="absolute left-2.5 right-2.5 top-1/2 h-0.5 bg-[#DDD5C5] dark:bg-[#243A52] -translate-y-1/2" />
                    <div
                      style={{ left: `calc(10px + (100% - 20px) * ${meanPct / 100})` }}
                      className="absolute top-0.5 bottom-0.5 w-0.5 bg-[#0F766E] dark:bg-[#2DD4BF]"
                    />
                    <div
                      style={{ left: `calc(10px + (100% - 20px) * ${modelPct / 100})` }}
                      className="absolute top-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#C47A14] dark:bg-[#F59E0B] border border-white"
                    />
                    {t.replicates.map((val, idx) => {
                      const pct = ((val - minVal) / span) * 100;
                      return (
                        <span
                          key={idx}
                          style={{ left: `calc(10px + (100% - 20px) * ${pct / 100})` }}
                          className="absolute top-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#10253A] dark:bg-[#F3EFE6] opacity-80"
                        />
                      );
                    })}
                  </div>

                  <p className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] leading-snug line-clamp-2">
                    {t.interpretation}
                  </p>
                </div>
              );
            })}
          </div>

          {chosenPrediction && (
            <div
              className={`rounded-lg p-2.5 border text-xs leading-snug flex items-start gap-2 ${
                chosenPrediction.isSupported
                  ? 'border-[#0F766E] bg-teal-50/85 dark:bg-teal-950/35 text-[#10253A] dark:text-teal-100'
                  : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/35 text-[#10253A] dark:text-amber-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <div>
                <span className="font-semibold">
                  {chosenPrediction.isSupported
                    ? 'Prediction supported: '
                    : 'Revise your model: '}
                </span>
                <span>{chosenPrediction.feedback}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
