import React, { useState } from 'react';
import { Microscope, CheckCircle2, FileSearch, AlertCircle, ArrowRight } from 'lucide-react';
import type { BhEvidenceLabConfig } from '../../../types/curriculum';
import { SpecimenVisualFrame, formatDataKindLabel, hotspotsToPoints } from './specimenVisuals';

interface Props {
  config: BhEvidenceLabConfig;
}

export const BhEvidenceLabWidget: React.FC<Props> = ({ config }) => {
  const [activeTab, setActiveTab] = useState<'hypothesis' | 'tests'>('hypothesis');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    config.hotspots?.[0]?.id ?? null
  );
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>(
    config.hotspots?.[0] ? [config.hotspots[0].id] : []
  );
  const [chosenHypothesisId, setChosenHypothesisId] = useState<string | null>(null);
  const [openedRecordIds, setOpenedRecordIds] = useState<string[]>([]);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);

  const activeHotspot = config.hotspots?.find((h) => h.id === activeHotspotId) ?? null;
  const activeRecord =
    config.evidenceRecords.find((r) => r.id === activeRecordId) ?? null;

  const handleSelectHotspot = (id: string) => {
    setActiveHotspotId(id);
    setVisitedHotspots((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRequestRecord = (id: string) => {
    setActiveRecordId(id);
    setOpenedRecordIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const hasDecisiveRecord = openedRecordIds.includes(config.decisiveRecordId);

  return (
    <div className="space-y-2.5" data-testid="bh-evidence-lab">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold truncate">
          <Microscope className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{config.specimenLabel}</span>
        </div>
        <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 shrink-0">
          Tests {openedRecordIds.length}/{config.evidenceRecords.length}
        </span>
      </div>

      <SpecimenVisualFrame
        kind={config.specimenKind}
        dataKind={config.dataKind}
        caption={activeHotspot ? `${activeHotspot.label}: ${activeHotspot.observation} ${activeHotspot.historyHint}` : config.visualCaption}
        points={hotspotsToPoints(config.hotspots)}
        activePointId={activeHotspotId}
        visitedPointIds={visitedHotspots}
        onSelectPoint={handleSelectHotspot}
      />

      {/* Compact 2-Step Lab Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#ECE7DC] p-1 dark:bg-[#132030]">
        <button
          type="button"
          onClick={() => setActiveTab('hypothesis')}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'hypothesis'
              ? 'bg-white text-[#10253A] shadow-xs dark:bg-[#1E2E42] dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
          }`}
        >
          1. Pick Hypothesis {chosenHypothesisId ? '✓' : ''}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tests')}
          data-testid="evidence-tab-tests"
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
            activeTab === 'tests'
              ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#1E2E42] dark:text-teal-300'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
          }`}
        >
          <FileSearch className="w-3.5 h-3.5" />
          <span>2. Run Tests ({openedRecordIds.length}/{config.evidenceRecords.length})</span>
        </button>
      </div>

      {activeTab === 'hypothesis' ? (
        <div className="space-y-2">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#101C2A] px-3 py-2 text-xs text-[#10253A] dark:text-slate-100 leading-snug">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#C47A14] dark:text-amber-300 font-bold mr-1.5">
              Observation:
            </span>
            {config.initialObservation}
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {config.hypotheses.map((hyp) => {
              const selected = chosenHypothesisId === hyp.id;
              return (
                <button
                  key={hyp.id}
                  type="button"
                  data-testid={`evidence-hyp-${hyp.id}`}
                  onClick={() => setChosenHypothesisId(hyp.id)}
                  className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/35'
                      : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:border-slate-400'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100">
                    {hyp.label}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {hyp.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {chosenHypothesisId && (
            <button
              type="button"
              onClick={() => setActiveTab('tests')}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] px-3 py-2 text-xs font-semibold text-white cursor-pointer transition-colors"
            >
              <span>Now Run Evidence Tests to Check Your Hypothesis</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {config.evidenceRecords.map((rec) => {
              const isOpen = openedRecordIds.includes(rec.id);
              const isSelected = activeRecordId === rec.id;
              return (
                <button
                  key={rec.id}
                  type="button"
                  data-testid={`evidence-rec-${rec.id}`}
                  onClick={() => handleRequestRecord(rec.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40'
                      : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:bg-[#F6F2E9] dark:hover:bg-[#19293D]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100 leading-snug">
                      {rec.label}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      {formatDataKindLabel(rec.sourceType)}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-[#0F766E] dark:text-teal-300 shrink-0">
                    {isOpen ? 'Examined ✓' : 'Test →'}
                  </span>
                </button>
              );
            })}
          </div>

          {activeRecord ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F6F2E9]/90 dark:bg-[#0F1B29] p-3 space-y-1.5 text-xs">
              <p className="text-slate-800 dark:text-slate-200 leading-snug">
                {activeRecord.summary}
              </p>
              <div
                className={`flex items-start gap-1.5 pt-1 border-t border-slate-200/80 dark:border-slate-700/80 font-medium leading-snug ${
                  activeRecord.discriminates || activeRecord.id === config.decisiveRecordId
                    ? 'text-[#0F766E] dark:text-teal-300'
                    : 'text-[#92400E] dark:text-amber-300'
                }`}
              >
                {activeRecord.discriminates || activeRecord.id === config.decisiveRecordId ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                )}
                <span>{activeRecord.finding}</span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#FAF7F0] dark:bg-[#101C2A] p-3 text-xs text-slate-600 dark:text-slate-300 text-center">
              Tap either test above to see which measurement separates the two explanations.
            </div>
          )}

          {hasDecisiveRecord && (
            <div className="rounded-lg border border-teal-300 dark:border-teal-700 bg-teal-50/80 dark:bg-teal-950/40 px-3 py-1.5 text-[11px] text-[#10253A] dark:text-teal-100">
              <strong>Decisive test unlocked:</strong> Evidence settles a debate only when the two hypotheses predict <em>different</em> results.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
