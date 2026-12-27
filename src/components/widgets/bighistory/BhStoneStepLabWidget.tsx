import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, FileSearch, Compass, Layers, ArrowRight } from 'lucide-react';
import type { BhStoneStepLabConfig } from '../../../types/curriculum';
import {
  STONE_STEP_EVIDENCE_ITEMS,
  STONE_STEP_HOTSPOTS,
  evaluateStoneStepConclusion,
  type StoneEvidenceId,
} from '../../../engine/bigHistoryEngine';
import { SpecimenVisualFrame, formatDataKindLabel, hotspotsToPoints } from './specimenVisuals';

interface Props {
  config: BhStoneStepLabConfig;
}

const LOCAL_SEA_TEST_OPTIONS = [
  {
    id: 'local-bedrock-core',
    label: 'Inspect in-place local bedrock or a deep drill core under Atlanta',
    detail: 'Tests rock formed at this location rather than quarried stone.',
  },
  {
    id: 'count-more-steps',
    label: 'Count fossils on ten more limestone stairways downtown',
    detail: 'Checks more imported masonry, not native ground.',
  },
  {
    id: 'museum-shell-drawer',
    label: 'Measure shells inside a city museum drawer',
    detail: 'Specimens can come from anywhere on Earth.',
  },
];

export const BhStoneStepLabWidget: React.FC<Props> = ({ config }) => {
  const [inspectTab, setInspectTab] = useState<'clues' | 'hypothesis'>('clues');
  const [reconstructTab, setReconstructTab] = useState<'records' | 'verdict'>('records');
  const [activeHotspotId, setActiveHotspotId] = useState<string>(STONE_STEP_HOTSPOTS[0].id);
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([STONE_STEP_HOTSPOTS[0].id]);
  const [initialHypothesis, setInitialHypothesis] = useState<'city-underwater' | 'moved-stone' | null>(null);

  const [openedEvidence, setOpenedEvidence] = useState<StoneEvidenceId[]>([]);
  const [activeEvidenceId, setActiveEvidenceId] = useState<StoneEvidenceId | null>(null);
  const [claimedCityUnderwater, setClaimedCityUnderwater] = useState<boolean | null>(null);
  const [selectedLocalTest, setSelectedLocalTest] = useState<string | null>(null);

  const activeHotspot =
    STONE_STEP_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? STONE_STEP_HOTSPOTS[0];
  const activeEvidence =
    STONE_STEP_EVIDENCE_ITEMS.find((item) => item.id === activeEvidenceId) ?? null;

  const handleSelectHotspot = (id: string) => {
    setActiveHotspotId(id);
    setVisitedHotspots((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setInspectTab('clues');
  };

  const toggleEvidence = (id: StoneEvidenceId) => {
    setActiveEvidenceId(id);
    setOpenedEvidence((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const evaluation =
    claimedCityUnderwater !== null
      ? evaluateStoneStepConclusion(claimedCityUnderwater, openedEvidence, selectedLocalTest)
      : null;

  if (config.mode === 'inspect-and-propose') {
    return (
      <div className="space-y-2.5" data-testid="bh-stone-step-inspect">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold truncate">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Georgia State Capitol Steps · Atlanta, GA</span>
          </div>
          <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300 shrink-0">
            Clues {visitedHotspots.length}/{STONE_STEP_HOTSPOTS.length}
          </span>
        </div>

        <SpecimenVisualFrame
          kind="limestone-step-photo"
          dataKind="direct-measurement"
          caption="Tap markers 1–4 on the stone step to log fossils and mason tool marks before proposing an explanation."
          points={hotspotsToPoints(STONE_STEP_HOTSPOTS)}
          activePointId={activeHotspotId}
          visitedPointIds={visitedHotspots}
          onSelectPoint={handleSelectHotspot}
        />

        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#ECE7DC] p-1 dark:bg-[#132030]">
          <button
            type="button"
            onClick={() => setInspectTab('clues')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              inspectTab === 'clues'
                ? 'bg-white text-[#10253A] shadow-xs dark:bg-[#1E2E42] dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            1. Step Clues ({visitedHotspots.length}/4)
          </button>
          <button
            type="button"
            onClick={() => setInspectTab('hypothesis')}
            data-testid="stone-tab-hypothesis"
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              inspectTab === 'hypothesis'
                ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#1E2E42] dark:text-teal-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            2. Hypothesis {initialHypothesis ? '✓' : ''}
          </button>
        </div>

        {inspectTab === 'clues' ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-serif font-bold text-[#10253A] dark:text-slate-100">
                #{STONE_STEP_HOTSPOTS.findIndex((h) => h.id === activeHotspot.id) + 1} · {activeHotspot.label}
              </h4>
              <button
                type="button"
                onClick={() => setInspectTab('hypothesis')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] dark:text-teal-300 cursor-pointer shrink-0"
              >
                <span>Hypothesize</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
              {activeHotspot.observation}
            </p>
            <p className="text-[11px] text-[#0F766E] dark:text-teal-300 font-medium leading-snug">
              {activeHotspot.historyHint}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid sm:grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="stone-hyp-city-underwater"
                onClick={() => setInitialHypothesis('city-underwater')}
                className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  initialHypothesis === 'city-underwater'
                    ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/40'
                    : 'border-slate-300 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
                }`}
              >
                <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100">
                  A: Atlanta itself was once an ocean floor
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  Marine fossils on the Capitol steps mean this inland city sat beneath a sea.
                </p>
              </button>

              <button
                type="button"
                data-testid="stone-hyp-moved-stone"
                onClick={() => setInitialHypothesis('moved-stone')}
                className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  initialHypothesis === 'moved-stone'
                    ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40'
                    : 'border-slate-300 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
                }`}
              >
                <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100">
                  B: Rock formed in a sea, then humans moved it
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  Sawn corners suggest quarried blocks hauled here from far away.
                </p>
              </button>
            </div>

            {initialHypothesis === 'city-underwater' && (
              <div
                data-testid="stone-socratic-challenge"
                className="rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50/90 dark:bg-amber-950/40 p-2.5 text-xs text-[#10253A] dark:text-amber-100 flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-[#C47A14] shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong>Pause &amp; check:</strong> Which piece of evidence tells you <em>where</em> the shells lived? Markers 1–3 prove the limestone formed in a sea—not that it formed under Atlanta. Test bedrock vs. quarry archives next!
                </p>
              </div>
            )}

            {initialHypothesis === 'moved-stone' && (
              <div className="rounded-lg border border-teal-300 dark:border-teal-700 bg-teal-50/80 dark:bg-teal-950/40 p-2.5 text-xs text-[#10253A] dark:text-teal-100 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong>Sharp eye!</strong> A cut block could be local or imported—next, request bedrock maps and building archives to separate rock origin from rail transport.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Mode 2: request-and-reconstruct
  return (
    <div className="space-y-2.5" data-testid="bh-stone-step-reconstruct">
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#ECE7DC] p-1 dark:bg-[#132030]">
        <button
          type="button"
          onClick={() => setReconstructTab('records')}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors flex items-center justify-center gap-1 ${
            reconstructTab === 'records'
              ? 'bg-white text-[#10253A] shadow-xs dark:bg-[#1E2E42] dark:text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <FileSearch className="w-3.5 h-3.5" />
          <span>1. Records ({openedEvidence.length}/3)</span>
        </button>
        <button
          type="button"
          onClick={() => setReconstructTab('verdict')}
          data-testid="stone-tab-verdict"
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
            reconstructTab === 'verdict'
              ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#1E2E42] dark:text-teal-300'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          2. Verdict &amp; Local Test {evaluation?.isComplete ? '✓' : ''}
        </button>
      </div>

      {reconstructTab === 'records' ? (
        <div className="space-y-2">
          <div className="space-y-1.5">
            {STONE_STEP_EVIDENCE_ITEMS.map((item) => {
              const isOpen = openedEvidence.includes(item.id);
              const isActive = activeEvidenceId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`request-evidence-${item.id}`}
                  onClick={() => toggleEvidence(item.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isActive
                      ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40'
                      : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:bg-[#F6F2E9]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100 leading-snug">
                      {item.title}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      {formatDataKindLabel(item.dataKind)} · {item.archiveSource}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-[#0F766E] dark:text-teal-300 shrink-0">
                    {isOpen ? 'Examined ✓' : 'Open →'}
                  </span>
                </button>
              );
            })}
          </div>

          {activeEvidence ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F6F2E9]/90 dark:bg-[#0F1B29] p-3 text-xs space-y-1">
              <p className="text-slate-700 dark:text-slate-200 leading-snug">{activeEvidence.summary}</p>
              <p className="font-semibold text-[#0F766E] dark:text-teal-300 leading-snug">
                Establishes: {activeEvidence.whatItProves}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-2.5 text-center text-xs text-slate-600 dark:text-slate-300">
              Open at least 2 records above to compare Atlanta’s bedrock against Bedford’s quarries.
            </div>
          )}

          {openedEvidence.length >= 2 && (
            <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase text-[#0F766E] dark:text-teal-300 font-bold">
                <span className="flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" /> Two Nested Histories Unlocked
                </span>
                <button
                  type="button"
                  onClick={() => setReconstructTab('verdict')}
                  className="inline-flex items-center gap-1 underline cursor-pointer"
                >
                  State Verdict <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] leading-snug text-slate-700 dark:text-slate-200">
                <div><strong>~335 Myr ago:</strong> Shallow Indiana sea formed Salem Limestone.</div>
                <div><strong>1884–1889:</strong> Rail shipped blocks 650 km to Atlanta gneiss bedrock.</div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-testid="verdict-city-underwater"
              onClick={() => setClaimedCityUnderwater(true)}
              className={`text-left p-2.5 rounded-xl border text-[11px] leading-snug cursor-pointer transition-colors ${
                claimedCityUnderwater === true
                  ? 'border-[#C47A14] bg-amber-50 dark:bg-amber-950/40'
                  : 'border-slate-300 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
              }`}
            >
              <strong className="block text-xs text-[#10253A] dark:text-slate-100">
                Yes — Atlanta was underwater
              </strong>
              Seashells on the steps prove the city stood under a sea.
            </button>

            <button
              type="button"
              data-testid="verdict-two-histories"
              onClick={() => setClaimedCityUnderwater(false)}
              className={`text-left p-2.5 rounded-xl border text-[11px] leading-snug cursor-pointer transition-colors ${
                claimedCityUnderwater === false
                  ? 'border-[#0F766E] bg-teal-50 dark:bg-teal-950/40'
                  : 'border-slate-300 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
              }`}
            >
              <strong className="block text-xs text-[#10253A] dark:text-slate-100">
                No — two separate histories
              </strong>
              Rock formed in an Indiana sea, then humans railed it to Atlanta.
            </button>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 font-semibold">
              What WOULD test whether Atlanta’s own ground was ever a sea?
            </div>
            {LOCAL_SEA_TEST_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`local-sea-test-${opt.id}`}
                onClick={() => setSelectedLocalTest(opt.id)}
                className={`w-full text-left px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                  selectedLocalTest === opt.id
                    ? 'border-[#0F766E] bg-teal-50/75 dark:bg-teal-950/40'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030]'
                }`}
              >
                <div className="font-semibold text-[#10253A] dark:text-slate-100 leading-snug">
                  {opt.label}
                </div>
              </button>
            ))}
          </div>

          {evaluation && (
            <div
              data-testid="stone-step-evaluation"
              className={`rounded-lg px-3 py-2 border text-xs space-y-0.5 ${
                evaluation.isComplete
                  ? 'border-teal-400 dark:border-teal-600 bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                  : 'border-amber-400 dark:border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
              }`}
            >
              {evaluation.socraticChallenge && (
                <p className="font-bold text-[#92400E] dark:text-amber-300">
                  {evaluation.socraticChallenge}
                </p>
              )}
              <p className="leading-snug">{evaluation.feedback}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
