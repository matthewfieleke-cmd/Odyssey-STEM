import React, { useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, Microscope, Search } from 'lucide-react';
import type { BioSpecimenLabConfig } from '../../../types/curriculum';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioSpecimenLabConfig;
}

export const BioSpecimenLabWidget: React.FC<Props> = ({ config }) => {
  const [activeId, setActiveId] = useState<string>(config.hotspots[0]?.id ?? '');
  const [visited, setVisited] = useState<string[]>(config.hotspots[0] ? [config.hotspots[0].id] : []);
  const [selectedExpIds, setSelectedExpIds] = useState<string[]>([]);
  const [openedObsIds, setOpenedObsIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'specimen' | 'hypotheses'>('specimen');

  const hasHypotheses = Boolean(config.explanations && config.explanations.length > 0);
  const activeHotspot =
    config.hotspots.find((h) => h.id === activeId) ?? config.hotspots[0];

  const handleSelectHotspot = (id: string) => {
    setActiveId(id);
    setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleExplanation = (id: string) => {
    setSelectedExpIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleObservation = (id: string) => {
    setOpenedObsIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const consistentCount = (config.explanations ?? []).filter(
    (e) => e.consistentWithInitialData
  ).length;
  const decisiveOpened = (config.followUpObservations ?? []).some(
    (obs) => obs.distinguishes && openedObsIds.includes(obs.id)
  );

  return (
    <div className="space-y-2.5" data-testid="bio-specimen-lab">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF] min-w-0 leading-snug">
          <Microscope className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{config.specimenTitle}</span>
        </div>
        {config.hotspots.length > 0 && (
          <span className="text-[11px] font-mono tabular-nums text-[#42586E] dark:text-[#A5B8CB] whitespace-nowrap shrink-0 mt-0.5">
            {visited.length}/{config.hotspots.length} pins
          </span>
        )}
      </div>

      {hasHypotheses && (
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#EFE9DC] dark:bg-[#101C2A]">
          <button
            type="button"
            onClick={() => setActiveTab('specimen')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'specimen'
                ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#42586E] dark:text-[#A5B8CB]'
            }`}
          >
            1. Inspect Specimen
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hypotheses')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'hypotheses'
                ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#42586E] dark:text-[#A5B8CB]'
            }`}
          >
            2. Test Hypotheses
          </button>
        </div>
      )}

      {(!hasHypotheses || activeTab === 'specimen') && (
        <div className="space-y-2.5">
          <BioVisualFrame
            kind={config.visualKind}
            dataKind={config.dataKind}
            scaleLabel={config.scaleLabel}
            hotspots={config.hotspots}
            activeHotspotId={activeId}
            visitedHotspotIds={visited}
            onSelectHotspot={handleSelectHotspot}
          />

          {activeHotspot && (
            <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <h4 className="text-sm font-display font-bold text-[#10253A] dark:text-[#F3EFE6] leading-snug">
                  {config.hotspots.findIndex((h) => h.id === activeHotspot.id) + 1}. {activeHotspot.label}
                </h4>
                <span className="text-[11px] font-mono text-[#C47A14] dark:text-[#F59E0B] shrink-0">
                  {activeHotspot.scaleNote}
                </span>
              </div>
              <p className="text-xs text-[#42586E] dark:text-[#A5B8CB] leading-snug">
                {activeHotspot.observation}
              </p>
              <p className="text-[11px] font-medium text-[#0F766E] dark:text-[#2DD4BF] leading-snug">
                Role: {activeHotspot.biologicalRole}
              </p>
            </div>
          )}

          {config.dailyLifePrompt && (
            <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] px-3 py-2 flex items-start gap-2 text-[11px]">
              <Eye className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
              <p className="text-[#42586E] dark:text-[#A5B8CB] leading-snug line-clamp-3">
                <strong className="text-[#10253A] dark:text-[#F3EFE6]">Everyday check: </strong>
                {config.dailyLifePrompt}
              </p>
            </div>
          )}

          {hasHypotheses && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('hypotheses')}
                className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Next: Test Hypotheses →
              </button>
            </div>
          )}
        </div>
      )}

      {hasHypotheses && activeTab === 'hypotheses' && (
        <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-3 space-y-2.5">
          <div className="flex items-start gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-[#C47A14] shrink-0 mt-0.5" />
            <div className="text-xs text-[#10253A] dark:text-[#F3EFE6]">
              <span className="font-semibold">
                {consistentCount > 1
                  ? 'Multiple hypotheses fit first clues: '
                  : 'Compare competing hypotheses: '}
              </span>
              {config.mysteryPrompt && (
                <span className="text-[#42586E] dark:text-[#A5B8CB]">{config.mysteryPrompt}</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(config.explanations ?? []).map((exp) => {
              const selected = selectedExpIds.includes(exp.id);
              return (
                <button
                  key={exp.id}
                  type="button"
                  data-testid={`bio-exp-${exp.id}`}
                  onClick={() => toggleExplanation(exp.id)}
                  className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/35'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] hover:border-[#0F766E]'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-[#10253A] dark:text-[#F3EFE6] leading-tight">
                    {exp.label}
                  </div>
                  <p className="text-[10px] text-[#42586E] dark:text-[#A5B8CB] mt-0.5 leading-snug line-clamp-2">
                    {exp.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {config.followUpObservations && config.followUpObservations.length > 0 && (
            <div className="pt-2 border-t border-[#DDD5C5] dark:border-[#243A52] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                <Search className="w-3.5 h-3.5" />
                <span>Run Follow-Up Check to Separate Them</span>
              </div>
              <div className="space-y-1.5">
                {config.followUpObservations.map((obs) => {
                  const isOpen = openedObsIds.includes(obs.id);
                  return (
                    <div
                      key={obs.id}
                      className="rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] overflow-hidden"
                    >
                      <button
                        type="button"
                        data-testid={`bio-followup-${obs.id}`}
                        onClick={() => toggleObservation(obs.id)}
                        className="w-full text-left px-2.5 py-1.5 flex items-center justify-between gap-2 hover:bg-[#F6F2E9] dark:hover:bg-[#182C42] cursor-pointer"
                      >
                        <span className="text-[11px] font-semibold text-[#10253A] dark:text-[#F3EFE6] truncate">
                          {obs.label}
                        </span>
                        <span className="text-[10px] font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap shrink-0">
                          {isOpen ? 'Checked ✓' : 'Run →'}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-2.5 pb-2 pt-1.5 border-t border-[#EFE9DC] dark:border-[#243A52] text-[11px] space-y-0.5 leading-snug">
                          <p className="text-[#10253A] dark:text-[#F3EFE6]">
                            <strong>Result:</strong> {obs.observedOutcome}
                          </p>
                          <p
                            className={
                              obs.distinguishes
                                ? 'text-[#0F766E] dark:text-[#2DD4BF] font-medium'
                                : 'text-[#92400E] dark:text-amber-300'
                            }
                          >
                            {obs.distinguishes ? 'Decisive: ' : 'Ambiguous: '}
                            {obs.interpretation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {decisiveOpened && (
                <div className="rounded-lg border border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/35 px-2.5 py-1.5 text-[11px] text-[#10253A] dark:text-teal-100 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                  <span>Decisive test identified—competing hypotheses separated!</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
