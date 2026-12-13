import React, { useState } from 'react';
import { BookOpen, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { BioFieldNotebookCapstoneConfig } from '../../../types/curriculum';
import {
  CAPSTONE_ORGANISMS,
  evaluateFieldNotebookCapstone,
  type BioCapstoneOrganismId,
  type BioScaleKey,
} from '../../../engine/biologyCourseEngine';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioFieldNotebookCapstoneConfig;
}

const SCALE_LABELS: Record<BioScaleKey, string> = {
  cellular: 'Cellular',
  organismal: 'Organismal',
  ecological: 'Ecological',
};

export const BioFieldNotebookCapstoneWidget: React.FC<Props> = ({ config }) => {
  const [organismId, setOrganismId] = useState<BioCapstoneOrganismId>(
    config.defaultOrganismId ?? 'sugar-maple'
  );
  const [activeTab, setActiveTab] = useState<'specimen' | 'scales' | 'verify'>('specimen');
  const [selectedObsIds, setSelectedObsIds] = useState<string[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [customQuestion, setCustomQuestion] = useState('');
  const [customPlan, setCustomPlan] = useState('');
  const [hasChecked, setHasChecked] = useState(false);

  const activeOrg =
    CAPSTONE_ORGANISMS.find((o) => o.id === organismId) ?? CAPSTONE_ORGANISMS[0];

  const handleSelectOrganism = (id: BioCapstoneOrganismId) => {
    setOrganismId(id);
    setSelectedObsIds([]);
    setSelectedQuestionId(null);
    setHasChecked(false);
  };

  const toggleObs = (id: string) => {
    setHasChecked(false);
    setSelectedObsIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const evaluation = evaluateFieldNotebookCapstone(
    organismId,
    selectedObsIds,
    selectedQuestionId,
    customQuestion,
    customPlan
  );

  return (
    <div className="space-y-2.5" data-testid="bio-field-notebook-capstone">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
          <BookOpen className="w-3.5 h-3.5" />
          3-Scale Field Notebook
        </span>
        <span className="font-mono text-[11px] text-[#0F766E] dark:text-[#2DD4BF] tabular-nums">
          {evaluation.coveredScales.length}/3 scales linked
        </span>
      </div>

      {/* 3-Tab Segmented Bar */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#EFE9DC] dark:bg-[#101C2A]">
        <button
          type="button"
          onClick={() => setActiveTab('specimen')}
          className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
            activeTab === 'specimen'
              ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
              : 'text-[#42586E] dark:text-[#A5B8CB]'
          }`}
        >
          1. Organism
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('scales')}
          className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
            activeTab === 'scales'
              ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
              : 'text-[#42586E] dark:text-[#A5B8CB]'
          }`}
        >
          2. Scales ({evaluation.coveredScales.length}/3)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('verify')}
          className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
            activeTab === 'verify'
              ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
              : 'text-[#42586E] dark:text-[#A5B8CB]'
          }`}
        >
          3. Question
        </button>
      </div>

      {activeTab === 'specimen' && (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            {CAPSTONE_ORGANISMS.map((org) => {
              const active = org.id === organismId;
              return (
                <button
                  key={org.id}
                  type="button"
                  data-testid={`bio-capstone-org-${org.id}`}
                  onClick={() => handleSelectOrganism(org.id)}
                  className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/35'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234]'
                  }`}
                >
                  <div className="text-xs font-display font-bold text-[#10253A] dark:text-[#F3EFE6] truncate">
                    {org.name}
                  </div>
                  <div className="text-[10px] italic text-[#42586E] dark:text-[#A5B8CB] truncate">
                    {org.scientificName}
                  </div>
                </button>
              );
            })}
          </div>

          <BioVisualFrame
            kind={activeOrg.visualKind}
            dataKind="direct-measurement"
            scaleLabel={activeOrg.fieldLocation}
            caption={`${activeOrg.name}: ${activeOrg.summary}`}
          />

          <button
            type="button"
            onClick={() => setActiveTab('scales')}
            className="w-full py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer"
          >
            Next: Log 3-Scale Field Notes →
          </button>
        </div>
      )}

      {activeTab === 'scales' && (
        <div className="space-y-2">
          <p className="text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
            Select verified observations across Cellular, Organismal &amp; Ecological scales (skip unsupported claims):
          </p>
          <div className="space-y-1.5">
            {activeOrg.observations.map((obs) => {
              const checked = selectedObsIds.includes(obs.id);
              return (
                <button
                  key={obs.id}
                  type="button"
                  data-testid={`bio-capstone-obs-${obs.id}`}
                  onClick={() => toggleObs(obs.id)}
                  className={`w-full text-left p-2 rounded-lg border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                    checked
                      ? 'border-[#0F766E] bg-teal-50/75 dark:bg-teal-950/35'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold text-[#C47A14] dark:text-[#F59E0B]">
                      {SCALE_LABELS[obs.scale]} ·{' '}
                    </span>
                    <span className="text-[11px] font-medium text-[#10253A] dark:text-[#F3EFE6] leading-snug">
                      {obs.observation}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap shrink-0">
                    {checked ? '✓' : '+'}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('verify')}
            className="w-full py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer"
          >
            Next: Choose Investigation Question →
          </button>
        </div>
      )}

      {activeTab === 'verify' && (
        <div className="space-y-2">
          <div className="space-y-1.5">
            {activeOrg.questionStarters.map((starter) => {
              const active = selectedQuestionId === starter.id;
              return (
                <button
                  key={starter.id}
                  type="button"
                  data-testid={`bio-capstone-q-${starter.id}`}
                  onClick={() => {
                    setSelectedQuestionId(starter.id);
                    setHasChecked(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#C47A14] bg-amber-50/75 dark:bg-amber-950/35'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6] leading-snug">
                    {starter.question}
                  </div>
                  <div className="text-[10px] text-[#42586E] dark:text-[#A5B8CB] mt-0.5 line-clamp-2">
                    Plan: {starter.controlComparison} · {starter.measurementPlan}
                  </div>
                </button>
              );
            })}

            <div
              className={`rounded-lg border p-2.5 space-y-1.5 ${
                selectedQuestionId === 'custom'
                  ? 'border-[#C47A14] bg-amber-50/60 dark:bg-amber-950/30'
                  : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234]'
              }`}
            >
              <button
                type="button"
                data-testid="bio-capstone-q-custom"
                onClick={() => {
                  setSelectedQuestionId('custom');
                  setHasChecked(false);
                }}
                className="w-full text-left flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                  Or write your own testable question
                </span>
                <span className="text-[10px] font-mono font-bold text-[#C47A14] dark:text-[#F59E0B] whitespace-nowrap">
                  {selectedQuestionId === 'custom' ? 'Active ✓' : 'Write'}
                </span>
              </button>

              {selectedQuestionId === 'custom' && (
                <div className="space-y-1.5 pt-1">
                  <input
                    type="text"
                    aria-label="Your unanswered biological question"
                    value={customQuestion}
                    onChange={(e) => {
                      setCustomQuestion(e.target.value);
                      setHasChecked(false);
                    }}
                    placeholder={`Question about ${activeOrg.name.toLowerCase()}...`}
                    className="w-full rounded border border-[#DDD5C5] dark:border-[#243A52] bg-white dark:bg-[#0B1623] px-2.5 py-1.5 text-xs text-[#10253A] dark:text-[#F3EFE6]"
                  />
                  <input
                    type="text"
                    aria-label="Control vs test comparison and measurement plan"
                    value={customPlan}
                    onChange={(e) => {
                      setCustomPlan(e.target.value);
                      setHasChecked(false);
                    }}
                    placeholder="Control vs. test group & what you will measure..."
                    className="w-full rounded border border-[#DDD5C5] dark:border-[#243A52] bg-white dark:bg-[#0B1623] px-2.5 py-1.5 text-xs text-[#10253A] dark:text-[#F3EFE6]"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            data-testid="bio-capstone-verify-btn"
            onClick={() => setHasChecked(true)}
            className="w-full py-2 rounded-lg bg-[#10253A] text-[#FCFBF7] dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer"
          >
            Verify My 3-Scale Field Notebook
          </button>

          {hasChecked && (
            <div
              data-testid="bio-capstone-result"
              className={`rounded-lg border p-2.5 text-[11px] space-y-1 ${
                evaluation.isComplete
                  ? 'border-[#0F766E] bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                  : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold text-xs">
                {evaluation.isComplete ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                    <span>Field Notebook Verified!</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-[#C47A14] dark:text-[#F59E0B]" />
                    <span>Needs Revision</span>
                  </>
                )}
              </div>
              <ul className="list-disc pl-4 space-y-0.5 leading-snug">
                {evaluation.feedback.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
