import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Microscope, FlaskConical, Recycle, ZoomIn } from 'lucide-react';
import type { BioWoodenSpoonLabConfig } from '../../../types/curriculum';
import {
  ISOTOPE_TREE_DATA,
  SAPLING_MASS_BALANCE_TRIALS,
  WOODEN_SPOON_ZOOM_LEVELS,
  evaluateDecomposerReturn,
  evaluateMassBalanceFilter,
  evaluateWoodenSpoonCarbonSource,
  summarizeReplicates,
  type CarbonSourceOptionId,
  type DecomposerStepId,
} from '../../../engine/biologyCourseEngine';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioWoodenSpoonLabConfig;
}

const CARBON_SOURCE_CHOICES: { id: CarbonSourceOptionId; label: string; detail: string }[] = [
  { id: 'soil', label: 'Soil (dirt)', detail: 'Roots sit in soil.' },
  { id: 'water', label: 'Water (H₂O)', detail: 'Roots drink liquid water.' },
  { id: 'air-co2', label: 'Air (CO₂ gas)', detail: 'Leaves take in CO₂ gas.' },
  { id: 'sunlight', label: 'Sunlight', detail: 'Leaves absorb bright sun.' },
];

const DECOMPOSER_STEPS: { id: DecomposerStepId; label: string }[] = [
  { id: 'fungal-enzymes', label: '1. Fungus secretes enzymes to split solid cellulose outside cells' },
  { id: 'absorb-sugars', label: '2. Fungal hyphae absorb soluble 6-carbon glucose sugars' },
  { id: 'fungal-respiration', label: '3. Fungal respiration oxidizes glucose and exhales ¹³CO₂ gas' },
  { id: 'sunlight-evaporates-wood', label: '4. Sunlight directly evaporates solid wood into CO₂ without life' },
  { id: 'soil-absorbs-intact-wood', label: '5. Mineral clay turns intact wood fibers back into pure air' },
];

export const BioWoodenSpoonLabWidget: React.FC<Props> = ({ config }) => {
  // Mode 1: Zoom & Sapling Mass Balance
  const [zoomIdx, setZoomIdx] = useState<number>(0);
  const [zoomTab, setZoomTab] = useState<'zoom' | 'mass'>('zoom');
  const [prediction, setPrediction] = useState<CarbonSourceOptionId | null>(null);
  const [narrowedOut, setNarrowedOut] = useState<CarbonSourceOptionId[]>([]);
  const [leftOpen, setLeftOpen] = useState<CarbonSourceOptionId[]>([]);
  const [checkedFilter, setCheckedFilter] = useState(false);

  // Mode 2: Isotope Trace
  const [isotopePred, setIsotopePred] = useState<'none' | 'leaf-only' | 'leaf-and-wood' | null>(null);
  const [revealedIsotope, setRevealedIsotope] = useState(false);
  const [finalSource, setFinalSource] = useState<CarbonSourceOptionId | null>(null);

  // Mode 3: Decomposer Return
  const [selectedDecompSteps, setSelectedDecompSteps] = useState<DecomposerStepId[]>([]);
  const [checkedDecomp, setCheckedDecomp] = useState(false);

  const toggleNarrowed = (id: CarbonSourceOptionId) => {
    setCheckedFilter(false);
    setLeftOpen((prev) => prev.filter((x) => x !== id));
    setNarrowedOut((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleLeftOpen = (id: CarbonSourceOptionId) => {
    setCheckedFilter(false);
    setNarrowedOut((prev) => prev.filter((x) => x !== id));
    setLeftOpen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  if (config.mode === 'zoom-and-mass') {
    const activeZoom = WOODEN_SPOON_ZOOM_LEVELS[zoomIdx];
    const predEval = prediction ? evaluateWoodenSpoonCarbonSource(prediction) : null;
    const filterEval = checkedFilter ? evaluateMassBalanceFilter(narrowedOut, leftOpen) : null;

    return (
      <div className="space-y-2.5" data-testid="bio-wooden-spoon-zoom">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#EFE9DC] dark:bg-[#101C2A]">
          <button
            type="button"
            onClick={() => setZoomTab('zoom')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              zoomTab === 'zoom'
                ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#42586E] dark:text-[#A5B8CB]'
            }`}
          >
            1. Zoom &amp; Predict
          </button>
          <button
            type="button"
            disabled={!prediction}
            onClick={() => setZoomTab('mass')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 ${
              zoomTab === 'mass'
                ? 'bg-[#FCFBF7] dark:bg-[#182C42] text-[#10253A] dark:text-[#F3EFE6] shadow-xs'
                : 'text-[#42586E] dark:text-[#A5B8CB]'
            }`}
          >
            2. Sapling Mass Trials
          </button>
        </div>

        {zoomTab === 'zoom' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                <ZoomIn className="w-3.5 h-3.5" />
                Zoom Inside a Wooden Spoon
              </span>
              <span className="font-mono text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
                {activeZoom.scaleLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {WOODEN_SPOON_ZOOM_LEVELS.map((lvl, idx) => (
                <button
                  key={lvl.id}
                  type="button"
                  data-testid={`spoon-zoom-${lvl.id}`}
                  onClick={() => setZoomIdx(idx)}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    zoomIdx === idx
                      ? 'border-[#C47A14] bg-[#FEF7EC] dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB]'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-[#10253A] dark:text-[#F3EFE6] whitespace-nowrap truncate">
                    {idx + 1}. {idx === 0 ? 'Spoon' : idx === 1 ? 'Rings' : 'Cellulose'}
                  </div>
                </button>
              ))}
            </div>

            {zoomIdx === 0 ? (
              <BioVisualFrame
                kind="wooden-spoon-photo"
                dataKind="direct-measurement"
                scaleLabel={activeZoom.scaleLabel}
              />
            ) : zoomIdx === 1 ? (
              <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#0F1B29] overflow-hidden">
                <svg viewBox="0 0 640 200" className="w-full max-h-32 bg-[#F6F2E9]" role="img" aria-label="40x view of maple annual growth rings">
                  {[30, 56, 86, 120, 158, 198].map((r, i) => (
                    <circle key={r} cx="320" cy="200" r={r} fill="none" stroke={i % 2 === 0 ? '#92400E' : '#C4A46C'} strokeWidth={i % 2 === 0 ? 4 : 2} opacity="0.85" />
                  ))}
                  {[210, 260, 310, 360, 410].map((x) => (
                    <circle key={x} cx={x} cy="128" r="8" fill="#FCFBF7" stroke="#78350F" strokeWidth="2.5" />
                  ))}
                  <text x="320" y="30" textAnchor="middle" fill="#10253A" fontSize="13" fontWeight="700" fontFamily="monospace">40× ANNUAL XYLEM GROWTH RINGS</text>
                </svg>
              </div>
            ) : (
              <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#0F1B29] overflow-hidden">
                <svg viewBox="0 0 640 200" className="w-full max-h-32 bg-[#0D1B2A]" role="img" aria-label="Cellulose microfibril chain of linked 6-carbon glucose rings">
                  <text x="320" y="30" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="700" fontFamily="monospace">CELLULOSE · LINKED C₆ GLUCOSE RINGS (~50% CARBON)</text>
                  {[90, 210, 330, 450, 550].map((cx, i) => (
                    <g key={cx}>
                      <polygon
                        points={`${cx - 32},110 ${cx - 16},82 ${cx + 16},82 ${cx + 32},110 ${cx + 16},138 ${cx - 16},138`}
                        fill="#134E4A"
                        stroke="#2DD4BF"
                        strokeWidth="3"
                      />
                      <text x={cx} y="115" textAnchor="middle" fill="#FCFBF7" fontSize="13" fontWeight="700" fontFamily="monospace">C₆</text>
                      {i < 4 && <line x1={cx + 32} y1="110" x2={cx + 68} y2="110" stroke="#F59E0B" strokeWidth="3" />}
                    </g>
                  ))}
                </svg>
              </div>
            )}

            <p className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] leading-snug">
              <strong className="text-[#10253A] dark:text-[#F3EFE6]">{activeZoom.title}: </strong>
              {activeZoom.matterFact}
            </p>

            <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-2.5 space-y-2">
              <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                Predict first: Where did the maple tree get those carbon atoms?
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {CARBON_SOURCE_CHOICES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`spoon-pred-${opt.id}`}
                    onClick={() => setPrediction(opt.id)}
                    className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                      prediction === opt.id
                        ? 'border-[#C47A14] bg-amber-50/85 dark:bg-amber-950/40'
                        : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">{opt.label}</div>
                    <div className="text-[10px] text-[#42586E] dark:text-[#A5B8CB]">{opt.detail}</div>
                  </button>
                ))}
              </div>

              {predEval?.socraticChallenge && (
                <div
                  data-testid="spoon-sunlight-socratic"
                  className="rounded-lg border border-amber-400 dark:border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 p-2 text-[11px] text-[#10253A] dark:text-amber-100 flex items-start gap-1.5"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[#C47A14] shrink-0 mt-0.5" />
                  <span><strong>{predEval.socraticChallenge}</strong> Test whether light has mass in Tab 2!</span>
                </div>
              )}

              {prediction && (
                <button
                  type="button"
                  onClick={() => setZoomTab('mass')}
                  className="w-full py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer"
                >
                  Next: Inspect 3-Year Sapling Mass Trials →
                </button>
              )}
            </div>
          </div>
        )}

        {zoomTab === 'mass' && (
          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3 space-y-2.5" data-testid="spoon-mass-balance-panel">
            <div className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              Potted Maple Sapling Dry-Mass Trials (3 Years, van Helmont Assay)
            </div>

            <table className="w-full text-[11px] text-left border-collapse font-mono tabular-nums">
              <thead>
                <tr className="border-b border-[#DDD5C5] dark:border-[#243A52] text-[#42586E] dark:text-[#A5B8CB]">
                  <th className="py-1 pr-2">Pot</th>
                  <th className="py-1 px-2">Tree Dry Gain</th>
                  <th className="py-1 px-2">Soil Change</th>
                  <th className="py-1 pl-2">H₂O Added</th>
                </tr>
              </thead>
              <tbody className="text-[#10253A] dark:text-[#F3EFE6]">
                {SAPLING_MASS_BALANCE_TRIALS.map((row) => (
                  <tr key={row.replicate} className="border-b border-[#EFE9DC] dark:border-[#1D3045]">
                    <td className="py-1 pr-2 font-sans font-medium">{row.replicate}</td>
                    <td className="py-1 px-2 text-[#0F766E] dark:text-[#2DD4BF] font-semibold">+{row.saplingDryMassGainG} g</td>
                    <td className="py-1 px-2 text-[#C47A14] dark:text-[#F59E0B]">{row.soilDryMassChangeG.toFixed(1)} g</td>
                    <td className="py-1 pl-2">{row.waterAddedKg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="text-[11px] font-semibold text-[#10253A] dark:text-[#F3EFE6]">
              Classify what this dry-mass check rules out vs. leaves open:
            </p>

            <div className="grid grid-cols-2 gap-1.5">
              {CARBON_SOURCE_CHOICES.map((opt) => {
                const isOut = narrowedOut.includes(opt.id);
                const isOpen = leftOpen.includes(opt.id);
                return (
                  <div
                    key={opt.id}
                    className="p-2 rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9]/70 dark:bg-[#0F1B29] space-y-1.5"
                  >
                    <div className="text-[11px] font-semibold text-[#10253A] dark:text-[#F3EFE6] truncate">
                      {opt.label}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        data-testid={`filter-out-${opt.id}`}
                        onClick={() => toggleNarrowed(opt.id)}
                        className={`py-1 rounded text-[10px] font-mono font-semibold cursor-pointer border ${
                          isOut
                            ? 'bg-[#C47A14] text-white border-[#C47A14]'
                            : 'bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB] border-[#DDD5C5] dark:border-[#243A52]'
                        }`}
                      >
                        Out
                      </button>
                      <button
                        type="button"
                        data-testid={`filter-open-${opt.id}`}
                        onClick={() => toggleLeftOpen(opt.id)}
                        className={`py-1 rounded text-[10px] font-mono font-semibold cursor-pointer border ${
                          isOpen
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB] border-[#DDD5C5] dark:border-[#243A52]'
                        }`}
                      >
                        Open
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="check-mass-filter-btn"
              onClick={() => setCheckedFilter(true)}
              className="w-full py-1.5 rounded-lg bg-[#10253A] text-[#FCFBF7] dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer"
            >
              Check Which Possibilities Remain Open
            </button>

            {filterEval && (
              <div
                data-testid="mass-filter-feedback"
                className={`rounded-lg p-2.5 border text-[11px] leading-snug ${
                  filterEval.isComplete
                    ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                    : 'border-amber-400 bg-amber-50/85 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                }`}
              >
                {filterEval.feedback}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (config.mode === 'isotope-trace') {
    const finalEval = finalSource ? evaluateWoodenSpoonCarbonSource(finalSource) : null;

    return (
      <div className="space-y-2.5" data-testid="bio-wooden-spoon-isotope">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            <FlaskConical className="w-3.5 h-3.5" />
            Controlled ¹³CO₂ Pulse-Chase Chamber Trial
          </span>
          {revealedIsotope && (
            <button
              type="button"
              onClick={() => setRevealedIsotope(false)}
              className="text-[11px] font-medium text-[#42586E] dark:text-[#A5B8CB] underline cursor-pointer"
            >
              Edit Prediction
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {ISOTOPE_TREE_DATA.map((grp) => {
            const leafStats = summarizeReplicates(grp.leafSugar13CPct);
            const woodStats = summarizeReplicates(grp.newWoodCellulose13CPct);
            return (
              <div
                key={grp.group}
                className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-2.5 space-y-1.5"
              >
                <div className="text-[10px] font-mono font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                  {grp.group === 'control-ordinary-air' ? 'Control (¹²CO₂ Air)' : 'Labeled (¹³CO₂ Air)'}
                </div>
                <div className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] leading-snug">
                  Same H₂O &amp; full sun; only CO₂ isotope differs.
                </div>

                {revealedIsotope ? (
                  <div className="pt-1.5 border-t border-[#EFE9DC] dark:border-[#243A52] space-y-1 text-[11px] font-mono tabular-nums">
                    <div>
                      Leaf ¹³C: <strong className="text-[#10253A] dark:text-[#F3EFE6]">{leafStats.mean}%</strong>
                    </div>
                    <div>
                      Wood ¹³C: <strong className="text-[#C47A14] dark:text-[#F59E0B]">{woodStats.mean}%</strong>
                    </div>
                  </div>
                ) : (
                  <div className="pt-1.5 border-t border-[#EFE9DC] dark:border-[#243A52] text-[11px] italic text-[#42586E] dark:text-[#A5B8CB]">
                    Predict below to unseal readings
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!revealedIsotope ? (
          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-3 space-y-2">
            <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
              1. Predict first: Where will heavy ¹³C appear in the labeled chamber?
            </div>
            <div className="space-y-1.5">
              {[
                { id: 'none' as const, label: 'Nowhere—air gas cannot become solid wood' },
                { id: 'leaf-only' as const, label: 'Only briefly in leaves, never in trunk wood' },
                { id: 'leaf-and-wood' as const, label: 'First in leaf sugars, then locked into new wood rings' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`isotope-pred-${opt.id}`}
                  onClick={() => setIsotopePred(opt.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    isotopePred === opt.id
                      ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100 font-semibold'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!isotopePred}
              data-testid="reveal-isotope-btn"
              onClick={() => setRevealedIsotope(true)}
              className="w-full py-2 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer disabled:opacity-45"
            >
              Reveal Leaf Sugar &amp; Wood ¹³C Readings
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3 space-y-2">
            <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
              2. Conclude: Which input supplied the carbon atoms in the wooden spoon?
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CARBON_SOURCE_CHOICES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`isotope-source-${opt.id}`}
                  onClick={() => setFinalSource(opt.id)}
                  className={`p-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    finalSource === opt.id
                      ? 'border-[#C47A14] bg-amber-50 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                      : 'border-[#DDD5C5] dark:border-[#243A52] text-[#10253A] dark:text-[#F3EFE6]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {finalEval && (
              <div
                data-testid="isotope-source-feedback"
                className={`rounded-lg p-2.5 border text-[11px] leading-snug space-y-1 ${
                  finalEval.isCorrect
                    ? 'border-[#0F766E] bg-teal-50/85 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                    : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                }`}
              >
                {finalEval.socraticChallenge && (
                  <p className="font-bold text-[#92400E] dark:text-amber-300">
                    {finalEval.socraticChallenge}
                  </p>
                )}
                <p>{finalEval.feedback}</p>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Mode 3: Fallen Branch & Decomposer Carbon Return
  const toggleDecomp = (id: DecomposerStepId) => {
    setCheckedDecomp(false);
    setSelectedDecompSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };
  const decompEval = checkedDecomp ? evaluateDecomposerReturn(selectedDecompSteps) : null;

  return (
    <div className="space-y-2.5" data-testid="bio-wooden-spoon-decomposer">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
        <Recycle className="w-3.5 h-3.5" />
        <span>Fallen Branch · Closing the Carbon Loop</span>
      </div>

      <BioVisualFrame
        kind="bracket-fungus-photo"
        dataKind="direct-measurement"
        scaleLabel="Trametes Fungus"
      />

      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3 space-y-2">
        <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
          Select the 3 biological steps that return wood ¹³C back to air CO₂:
        </div>

        <div className="space-y-1.5">
          {DECOMPOSER_STEPS.map((st) => {
            const active = selectedDecompSteps.includes(st.id);
            return (
              <button
                key={st.id}
                type="button"
                data-testid={`decomp-step-${st.id}`}
                onClick={() => toggleDecomp(st.id)}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'border-[#0F766E] bg-teal-50/75 dark:bg-teal-950/35'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9]/50 dark:bg-[#0F1B29]'
                }`}
              >
                <span className="text-[11px] font-medium text-[#10253A] dark:text-[#F3EFE6] leading-snug">
                  {st.label}
                </span>
                <span className="text-[10px] font-mono font-bold text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap shrink-0">
                  {active ? '✓' : '+'}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="test-decomposer-btn"
          onClick={() => setCheckedDecomp(true)}
          className="w-full py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer"
        >
          Test Decomposer Pathway
        </button>

        {decompEval && (
          <div
            data-testid="decomposer-feedback"
            className={`rounded-lg p-2.5 border text-[11px] leading-snug flex items-start gap-1.5 ${
              decompEval.isComplete
                ? 'border-[#0F766E] bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
            }`}
          >
            {decompEval.isComplete ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
            ) : (
              <Microscope className="w-3.5 h-3.5 text-[#C47A14] shrink-0 mt-0.5" />
            )}
            <span>{decompEval.feedback}</span>
          </div>
        )}
      </div>
    </div>
  );
};
