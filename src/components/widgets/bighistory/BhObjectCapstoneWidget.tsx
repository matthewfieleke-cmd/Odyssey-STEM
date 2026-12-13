import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import type { BhObjectCapstoneConfig } from '../../../types/curriculum';
import {
  CAPSTONE_OBJECTS,
  evaluateCapstoneHistory,
  type CapstoneObjectId,
  type CapstoneTimescaleId,
} from '../../../engine/bigHistoryEngine';
import { SpecimenVisualFrame, type AnySpecimenVisualKind } from './specimenVisuals';

interface Props {
  config: BhObjectCapstoneConfig;
}

const OBJECT_VISUAL_MAP: Record<CapstoneObjectId, AnySpecimenVisualKind> = {
  'sourdough-bread': 'sourdough-photo',
  'limestone-step': 'limestone-step-photo',
  'tap-water-mug': 'rusty-nail-and-leaf',
  'smartphone-copper': 'steel-spoon-gold-ring',
};

const TIMESCALE_SHORT: Record<CapstoneTimescaleId, string> = {
  'cosmic-geo': 'Cosmic & Geo',
  'bio-agri': 'Bio & Farm',
  'hist-ind': 'Human & Modern',
};

export const BhObjectCapstoneWidget: React.FC<Props> = ({ config }) => {
  const [tab, setTab] = useState<'object' | 'evidence' | 'gap'>('object');
  const [objectId, setObjectId] = useState<CapstoneObjectId>(
    config.defaultObjectId ?? 'sourdough-bread'
  );
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [selectedGapId, setSelectedGapId] = useState<string | null>(null);
  const [hasChecked, setHasChecked] = useState<boolean>(false);

  const activeObj = CAPSTONE_OBJECTS.find((o) => o.id === objectId) ?? CAPSTONE_OBJECTS[0];

  const handleSwitchObject = (nextId: CapstoneObjectId) => {
    setObjectId(nextId);
    setSelectedEvidenceIds([]);
    setSelectedGapId(null);
    setHasChecked(false);
  };

  const toggleEvidenceId = (id: string) => {
    setHasChecked(false);
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const result = evaluateCapstoneHistory(objectId, selectedEvidenceIds, selectedGapId);

  return (
    <div className="space-y-2.5" data-testid="bh-object-capstone">
      {/* 3-Step Capstone Stepper */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#ECE7DC] p-1 dark:bg-[#132030]">
        <button
          type="button"
          onClick={() => setTab('object')}
          className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
            tab === 'object'
              ? 'bg-white text-[#10253A] shadow-xs dark:bg-[#1E2E42] dark:text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          1. Object
        </button>
        <button
          type="button"
          onClick={() => setTab('evidence')}
          data-testid="capstone-tab-evidence"
          className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
            tab === 'evidence'
              ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#1E2E42] dark:text-teal-300'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          2. Scales ({result.coveredTimescales.length}/3)
        </button>
        <button
          type="button"
          onClick={() => setTab('gap')}
          data-testid="capstone-tab-gap"
          className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
            tab === 'gap'
              ? 'bg-white text-[#C47A14] shadow-xs dark:bg-[#1E2E42] dark:text-amber-300'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          3. Gap {result.isComplete && hasChecked ? '✓' : ''}
        </button>
      </div>

      {tab === 'object' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            {CAPSTONE_OBJECTS.map((obj) => {
              const active = obj.id === objectId;
              return (
                <button
                  key={obj.id}
                  type="button"
                  data-testid={`capstone-object-${obj.id}`}
                  onClick={() => handleSwitchObject(obj.id)}
                  className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/35'
                      : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
                  }`}
                >
                  <div className="text-xs font-serif font-bold text-[#10253A] dark:text-slate-100 leading-snug">
                    {obj.title}
                  </div>
                  <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                    {obj.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          <SpecimenVisualFrame
            kind={OBJECT_VISUAL_MAP[objectId]}
            dataKind="reconstruction"
            caption={`${activeObj.specimenLabel} — Pick verified links across all 3 timescales, then mark 1 honest gap.`}
          />

          <button
            type="button"
            onClick={() => setTab('evidence')}
            className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] px-3 py-2 text-xs font-semibold text-white cursor-pointer transition-colors"
          >
            <span>Step 2: Select 3-Timescale Evidence Links</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {tab === 'evidence' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-[#10253A] dark:text-slate-100 truncate">
              {activeObj.title} · skip distractors
            </span>
            <span className="text-[#0F766E] dark:text-teal-300 font-bold shrink-0">
              {result.coveredTimescales.length}/3 scales
            </span>
          </div>

          <div className="space-y-1.5">
            {activeObj.evidenceOptions.map((opt) => {
              const checked = selectedEvidenceIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`capstone-evidence-${opt.id}`}
                  onClick={() => toggleEvidenceId(opt.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                    checked
                      ? 'border-[#0F766E] bg-teal-50/75 dark:bg-teal-950/35'
                      : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#C47A14] dark:text-amber-300 font-bold">
                        {TIMESCALE_SHORT[opt.timescale]} · {opt.datingMethod}
                      </div>
                      <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100 leading-snug">
                        {opt.claim}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#0F766E] dark:text-teal-300 shrink-0">
                      {checked ? '✓' : '+'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setTab('gap')}
            className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#10253A] hover:bg-[#1B3A57] dark:bg-teal-600 px-3 py-2 text-xs font-semibold text-white cursor-pointer transition-colors"
          >
            <span>Step 3: Declare One Honest Open Link</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {tab === 'gap' && (
        <div className="space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 font-semibold">
            Which link can you NOT prove from this object alone?
          </div>

          <div className="space-y-1.5">
            {activeObj.gapOptions.map((gap) => {
              const active = selectedGapId === gap.id;
              return (
                <button
                  key={gap.id}
                  type="button"
                  data-testid={`capstone-gap-${gap.id}`}
                  onClick={() => {
                    setSelectedGapId(gap.id);
                    setHasChecked(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/35'
                      : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100 leading-snug">
                    {gap.gapStatement}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    <strong>Test needed:</strong> {gap.whatWouldResolveIt}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="capstone-verify-btn"
            onClick={() => setHasChecked(true)}
            className="w-full px-3 py-2 rounded-lg bg-[#10253A] hover:bg-[#1B3A57] dark:bg-teal-600 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Evaluate My Multi-Scale Object History
          </button>

          {hasChecked && (
            <div
              data-testid="capstone-evaluation"
              className={`rounded-xl p-2.5 border space-y-1 text-xs ${
                result.isComplete
                  ? 'border-teal-400 dark:border-teal-600 bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                  : 'border-amber-400 dark:border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold">
                {result.isComplete ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                    <span>Capstone Verified (3 Scales + Honest Boundary)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#C47A14] shrink-0" />
                    <span>Keep Refining Your Evidence Chain</span>
                  </>
                )}
              </div>
              <p className="text-[11px] leading-snug">{result.feedback.join(' ')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
