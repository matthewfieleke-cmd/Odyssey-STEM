import React, { useState } from 'react';
import { Eye, Compass } from 'lucide-react';
import type { BhNoticeSpecimenConfig } from '../../../types/curriculum';
import { SpecimenVisualFrame, hotspotsToPoints } from './specimenVisuals';

interface Props {
  config: BhNoticeSpecimenConfig;
}

export const BhNoticeSpecimenWidget: React.FC<Props> = ({ config }) => {
  const [panelTab, setPanelTab] = useState<'clue' | 'field-guide'>('clue');
  const [activeClueId, setActiveClueId] = useState<string>(config.clues[0]?.id ?? '');
  const [visitedClues, setVisitedClues] = useState<string[]>(
    config.clues[0] ? [config.clues[0].id] : []
  );

  const activeClue = config.clues.find((c) => c.id === activeClueId) ?? config.clues[0];
  const activeIndex = Math.max(0, config.clues.findIndex((c) => c.id === activeClue?.id)) + 1;

  const handleSelect = (id: string) => {
    setActiveClueId(id);
    setVisitedClues((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setPanelTab('clue');
  };

  return (
    <div className="space-y-2.5" data-testid="bh-notice-specimen">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold truncate">
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{config.objectTitle}</span>
        </div>
        <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 shrink-0">
          Clues {visitedClues.length}/{config.clues.length}
        </span>
      </div>

      <SpecimenVisualFrame
        kind={config.specimenKind}
        dataKind={config.dataKind}
        caption={config.specimenCaption}
        points={hotspotsToPoints(config.clues)}
        activePointId={activeClueId}
        visitedPointIds={visitedClues}
        onSelectPoint={handleSelect}
      />

      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#ECE7DC] p-1 dark:bg-[#132030]">
        <button
          type="button"
          onClick={() => setPanelTab('clue')}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
            panelTab === 'clue'
              ? 'bg-white text-[#10253A] shadow-xs dark:bg-[#1E2E42] dark:text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Clue #{activeIndex} Details
        </button>
        <button
          type="button"
          onClick={() => setPanelTab('field-guide')}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors flex items-center justify-center gap-1 ${
            panelTab === 'field-guide'
              ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#1E2E42] dark:text-teal-300'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-[#C47A14]" />
          <span>Spot It Nearby</span>
        </button>
      </div>

      {panelTab === 'clue' && activeClue ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-3 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <h4 className="text-sm font-serif font-bold text-[#10253A] dark:text-slate-100">
              {activeClue.label}
            </h4>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#C47A14] dark:text-amber-300 font-semibold">
              {activeClue.timescale}
            </span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
            {activeClue.detail}
          </p>
          <p className="text-[11px] text-[#0F766E] dark:text-teal-300 font-medium pt-1 border-t border-slate-200/70 dark:border-slate-700/70 leading-snug">
            Look for: {activeClue.evidenceToLookFor}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#101C2A] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
            <Compass className="w-3.5 h-3.5 text-[#C47A14]" />
            <span>Next Time You See This in Real Life</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
            {config.atHomePrompt}
          </p>
        </div>
      )}
    </div>
  );
};
