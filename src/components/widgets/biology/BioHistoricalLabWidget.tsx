import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { BioHistoricalLabConfig } from '../../../types/curriculum';
import {
  evaluateHumboldtChimborazo,
  evaluateJohnSnowCholera,
  evaluatePasteurSwanNeck,
  evaluatePottSootCohort,
  HUMBOLDT_PREDICTIONS,
  PASTEUR_PREDICTIONS,
  POTT_PREDICTIONS,
  SNOW_PREDICTIONS,
  type HumboldtClimateScenario,
  type PasteurFlaskMode,
  type PottGuildPolicy,
  type SnowInvestigationMode,
} from '../../../engine/historicalStemWave2Simulations';
import { PredictFirstGate } from '../PredictFirstGate';

interface BioHistoricalLabWidgetProps {
  config: BioHistoricalLabConfig;
}

export const BioHistoricalLabWidget: React.FC<BioHistoricalLabWidgetProps> = ({ config }) => {
  switch (config.mode) {
    case 'pasteur-swan-neck':
      return <PasteurSwanNeckBench config={config} />;
    case 'pott-soot-epidemiology':
      return <PottSootEpidemiologyBench config={config} />;
    case 'humboldt-chimborazo':
      return <HumboldtChimborazoBench config={config} />;
    case 'snow-broad-street':
      return <JohnSnowBroadStreetBench config={config} />;
  }
};

// ============================================================================
// 1. LOUIS PASTEUR & THE SWAN-NECK FLASK (1859–1861): Biogenesis & Controls
// ============================================================================

function formatCellDensity(cellsPerMl: number): string {
  if (cellsPerMl <= 0) return '0 cells/mL';
  if (cellsPerMl < 1000) return `${Math.round(cellsPerMl)} cells/mL`;
  const exp = Math.floor(Math.log10(cellsPerMl));
  const mantissa = cellsPerMl / Math.pow(10, exp);
  return `${mantissa.toFixed(1)} × 10^${exp} cells/mL`;
}

const PasteurSwanNeckBench: React.FC<{ config: BioHistoricalLabConfig }> = ({ config }) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [flaskMode, setFlaskMode] = useState<PasteurFlaskMode>('intact-swan-neck');
  const [elapsedDays, setElapsedDays] = useState<number>(config.initialDays ?? 14);

  const state = evaluatePasteurSwanNeck(flaskMode, elapsedDays);

  const resetLab = () => {
    setFlaskMode('intact-swan-neck');
    setElapsedDays(config.initialDays ?? 14);
  };

  const brothFill =
    state.brothStatus === 'turbid-bloom'
      ? 'rgba(161, 98, 7, 0.52)'
      : 'rgba(245, 158, 11, 0.22)';

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="pasteur-swan-neck-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Paris Academy Prize (1859–1861) · Separating Fresh Air (O₂) From Airborne Dust Spores
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`Day ${state.elapsedDays} · Air O₂: ${state.admitsFreshAir ? 'OPEN' : 'BLOCKED'} · Seed N₀ = ${
              state.initialSeedCellsPerMl
            } → ${formatCellDensity(state.microbeDensityPerMl)}`}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          {(
            [
              { id: 'intact-swan-neck', label: 'Swan-Neck' },
              { id: 'tilted-swan-neck', label: 'Tilt Into Dust' },
              { id: 'straight-open-neck', label: 'Straight Neck' },
              { id: 'sealed-no-air', label: 'Sealed Glass' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={!predictionLocked}
              onClick={() => setFlaskMode(tab.id)}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                flaskMode === tab.id
                  ? 'bg-white text-rose-700 shadow-xs dark:bg-[#1E2530] dark:text-rose-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Boiled Flask & Variable Isolation Stage */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 436 226"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Louis Pasteur boiled broth flask apparatus comparing intact swan-neck, tilted neck, straight open neck, and sealed flask"
          >
            {/* Left Sub-panel: Glass Flask Apparatus */}
            <rect
              x={12}
              y={16}
              width={206}
              height={180}
              rx={10}
              fill="rgba(225, 29, 72, 0.04)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={115}
              y={34}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-bold"
            >
              {flaskMode === 'intact-swan-neck'
                ? 'Intact Swan-Neck (Upright)'
                : flaskMode === 'tilted-swan-neck'
                  ? 'Tilted Swan-Neck (Touches Dust!)'
                  : flaskMode === 'straight-open-neck'
                    ? 'Straight Open Neck (Positive)'
                    : 'Flame-Sealed Flask (Confounded)'}
            </text>

            <g
              transform={
                flaskMode === 'tilted-swan-neck' ? 'rotate(20, 96, 132)' : undefined
              }
            >
              {/* Round Glass Boiling Bulb */}
              <circle
                cx={86}
                cy={138}
                r={36}
                fill="rgba(255,255,255,0.65)"
                stroke="#475569"
                strokeWidth={2.2}
              />
              {/* Broth Liquid Half-Fill inside Bulb */}
              <path
                d="M 52 142 A 35 35 0 0 0 120 142 Z"
                fill={brothFill}
                stroke={state.brothStatus === 'turbid-bloom' ? '#B45309' : '#F59E0B'}
                strokeWidth={1.4}
              />

              {/* Microbe dots when turbid bloom occurs */}
              {state.brothStatus === 'turbid-bloom' &&
                [
                  [72, 152],
                  [86, 148],
                  [100, 154],
                  [78, 163],
                  [94, 164],
                  [85, 158],
                ].map(([mx, my], idx) => (
                  <circle key={idx} cx={mx} cy={my} r={2.3} fill="#991B1B" />
                ))}

              {/* Neck Geometry by Mode */}
              {(flaskMode === 'intact-swan-neck' || flaskMode === 'tilted-swan-neck') && (
                <>
                  <path
                    d="M 86 102 C 86 52, 132 52, 146 86 C 158 114, 182 114, 192 70"
                    fill="none"
                    stroke="#475569"
                    strokeWidth={7}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 86 102 C 86 52, 132 52, 146 86 C 158 114, 182 114, 192 70"
                    fill="none"
                    stroke="#FAF9F5"
                    strokeWidth={3.8}
                    strokeLinecap="round"
                  />
                  {/* Trapped dust spores resting in the low S-bend gravity trap! */}
                  <circle cx={162} cy={104} r={2.4} fill="#B45309" />
                  <circle cx={168} cy={105} r={2.2} fill="#991B1B" />
                  <circle cx={173} cy={103} r={2.1} fill="#B45309" />
                  {flaskMode === 'tilted-swan-neck' && (
                    /* Sloshed broth droplet washing trapped dust back! */
                    <circle cx={166} cy={103} r={5} fill="rgba(220, 38, 38, 0.35)" />
                  )}
                </>
              )}

              {flaskMode === 'straight-open-neck' && (
                <>
                  <line x1={80} y1={52} x2={80} y2={104} stroke="#475569" strokeWidth={2.2} />
                  <line x1={92} y1={52} x2={92} y2={104} stroke="#475569" strokeWidth={2.2} />
                  {/* Falling airborne dust spores straight into broth */}
                  <circle cx={86} cy={62} r={2.2} fill="#991B1B" />
                  <circle cx={85} cy={84} r={2.2} fill="#B45309" />
                  <circle cx={87} cy={112} r={2.2} fill="#991B1B" />
                </>
              )}

              {flaskMode === 'sealed-no-air' && (
                <path
                  d="M 80 104 L 80 68 A 6 6 0 0 1 92 68 L 92 104"
                  fill="rgba(255,255,255,0.5)"
                  stroke="#475569"
                  strokeWidth={2.2}
                />
              )}
            </g>

            {(flaskMode === 'intact-swan-neck' || flaskMode === 'tilted-swan-neck') && (
              <>
                <line
                  x1={174}
                  y1={flaskMode === 'tilted-swan-neck' ? 128 : 112}
                  x2={174}
                  y2={136}
                  stroke="#B45309"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                />
                <text
                  x={174}
                  y={147}
                  textAnchor="middle"
                  className="fill-amber-800 dark:fill-amber-300 font-mono text-[8.5px] font-semibold"
                >
                  Dust Trap
                </text>
              </>
            )}

            <text
              x={115}
              y={184}
              textAnchor="middle"
              className={`font-mono text-[9.3px] font-bold ${
                state.brothStatus === 'crystal-sterile'
                  ? 'fill-emerald-700 dark:fill-emerald-400'
                  : 'fill-red-700 dark:fill-red-400'
              }`}
            >
              {state.brothStatus === 'crystal-sterile'
                ? '✓ Broth Crystal-Clear (Sterile)'
                : `▲ Turbid Bloom (${Math.round(state.turbidityPercent)}% Cloudy)`}
            </text>

            {/* Right Sub-panel: Experimental Variable Matrix & Growth Gauge */}
            <rect
              x={226}
              y={16}
              width={198}
              height={180}
              rx={10}
              fill="rgba(2, 132, 199, 0.05)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={325}
              y={34}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-bold"
            >
              Single-Variable Isolation Ledger
            </text>

            {/* Row 1: Fresh Air O2 */}
            <text
              x={238}
              y={58}
              className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9.3px] font-semibold"
            >
              {`1. Fresh Air (O₂):   ${state.admitsFreshAir ? 'YES (Free)' : 'NO (Sealed)'}`}
            </text>
            {/* Row 2: Dust Spores */}
            <text
              x={238}
              y={76}
              className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9.3px] font-semibold"
            >
              {`2. Dust Spores (N₀): ${state.admitsAirborneSpores ? '12 cells/mL' : '0 cells/mL'}`}
            </text>

            {/* Bar Gauge for Microbial Density log10(N) */}
            <text
              x={238}
              y={104}
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px]"
            >
              Microbial Population N(t):
            </text>
            <rect
              x={238}
              y={112}
              width={172}
              height={16}
              rx={4}
              fill="rgba(148, 163, 184, 0.2)"
              stroke="#94A3B8"
              strokeWidth={1}
            />
            {state.microbeDensityPerMl > 0 && (
              <rect
                x={238}
                y={112}
                width={Math.max(
                  10,
                  Math.min(172, (Math.log10(state.microbeDensityPerMl) / 8) * 172)
                )}
                height={16}
                rx={4}
                fill="#DC2626"
              />
            )}
            <text
              x={325}
              y={146}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.8px] font-bold"
            >
              {formatCellDensity(state.microbeDensityPerMl)}
            </text>

            <text
              x={325}
              y={178}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-300 font-mono text-[8.8px] font-semibold"
            >
              {state.controlVerdict === 'decisive-biogenesis-control'
                ? 'O₂ present, yet N₀ = 0 → N(t) = 0!'
                : state.controlVerdict === 'confounded-no-air'
                  ? 'Confounded: Critics blame missing O₂!'
                  : 'Dust enters → N₀ > 0 doubles fast!'}
            </text>

            <text
              x={218}
              y={213}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px] font-semibold"
            >
              {state.controlVerdict === 'decisive-biogenesis-control'
                ? 'Decisive Control: Admits O₂ while trapping dust → Zero spontaneous life!'
                : state.controlVerdict === 'confounded-no-air'
                  ? 'Confounded Control: Pouchet argued sealing starved broth of vital air.'
                  : 'Positive Control: Identical boiled broth blooms once dust touches it!'}
            </text>
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="In 1859 Paris, Pasteur boiled nutrient broth inside a glass flask whose long S-curved neck stayed WIDE OPEN to fresh air at the tip. What happens to the broth over weeks of warm incubation?"
            choices={PASTEUR_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#E11D48"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="pasteur-controls">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="pasteur-days-slider">Warm Incubation Time (Days)</label>
                  <span className="font-mono tabular-nums text-rose-700 dark:text-rose-300">
                    {`Day ${state.elapsedDays} (${state.elapsedDays * 24} hrs)`}
                  </span>
                </div>
                <input
                  id="pasteur-days-slider"
                  type="range"
                  min={0}
                  max={30}
                  step={1}
                  value={elapsedDays}
                  onChange={(e) => setElapsedDays(Number(e.target.value))}
                  className="mt-1 w-full accent-rose-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFlaskMode('tilted-swan-neck');
                    if (elapsedDays < 2) setElapsedDays(3);
                  }}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  Tilt Broth Into Dust Trap
                </button>
                <button
                  type="button"
                  onClick={resetLab}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DD] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:border-[#2A3241] dark:text-zinc-400 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2 text-xs leading-relaxed text-zinc-700 dark:border-[#242C38] dark:bg-[#10151D] dark:text-zinc-300">
                Pasteur’s genius was{' '}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  single-variable isolation
                </strong>
                : keeping the tip open admitted fresh <code className="font-mono">O₂</code>, while
                tilting the exact same flask into its dust trap proved{' '}
                <code className="font-mono font-semibold">N(t) = N₀ · 2ⁿ (n = t/g)</code> requires
                living parent cells (<code className="font-mono font-semibold">N₀ ≥ 1</code>)!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. PERCIVALL POTT & CHIMNEY SWEEPS' CANCER (1775): Carcinogenesis & Risk Ratio
// ============================================================================

const PottSootEpidemiologyBench: React.FC<{ config: BioHistoricalLabConfig }> = ({ config }) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [exposureYears, setExposureYears] = useState<number>(config.initialExposureYears ?? 10);
  const [guildPolicy, setGuildPolicy] = useState<PottGuildPolicy>('london-1775-unwashed');

  const state = evaluatePottSootCohort(exposureYears, guildPolicy);

  const maxBarScale = 52; // per 1,000 workers
  const controlBarH = Math.max(4, Math.round((state.controlIncidencePer1000 / maxBarScale) * 96));
  const exposedBarH = Math.max(
    4,
    Math.min(104, Math.round((state.exposedIncidencePer1000 / maxBarScale) * 96))
  );

  const adductCells = Math.min(12, Math.round(state.somaticAdductScore / 6.5));

  const resetLab = () => {
    setExposureYears(config.initialExposureYears ?? 10);
    setGuildPolicy('london-1775-unwashed');
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="pott-epidemiology-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            St. Bartholomew’s Hospital, London (1775) · First Environmental Carcinogen &amp; Risk Ratio
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`Soot Exposure: ${state.exposureYears} yrs · Incidence ${state.exposedIncidencePer1000.toFixed(
              1
            )} vs. ${state.controlIncidencePer1000.toFixed(1)} / 1,000 → Relative Risk RR = ${state.relativeRisk.toFixed(
              1
            )}×`}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setGuildPolicy('london-1775-unwashed')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              guildPolicy === 'london-1775-unwashed'
                ? 'bg-white text-rose-700 shadow-xs dark:bg-[#1E2530] dark:text-rose-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            1775 London Flues
          </button>
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setGuildPolicy('danish-daily-wash')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              guildPolicy === 'danish-daily-wash'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#1E2530] dark:text-emerald-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Danish Daily-Wash Guild
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Mitotic DNA Adducts + Epidemiological Relative Risk */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 436 226"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Percivall Pott 1775 chimney sweep coal-soot somatic mutation grid and epidemiological Relative Risk chart"
          >
            {/* Left Sub-panel: Somatic Basal Stem Cells (Mitosis 2n -> 2n) */}
            <rect
              x={12}
              y={16}
              width={198}
              height={180}
              rx={10}
              fill="rgba(225, 29, 72, 0.04)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={111}
              y={34}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-bold"
            >
              Dividing Skin Stem Cells (Mitosis)
            </text>

            {/* 4x3 Grid of Basal Epithelial Cells */}
            {Array.from({ length: 12 }).map((_, idx) => {
              const col = idx % 4;
              const row = Math.floor(idx / 4);
              const cx = 44 + col * 44;
              const cy = 66 + row * 34;
              const hasAdduct = idx < adductCells;
              return (
                <g key={idx}>
                  <rect
                    x={cx - 17}
                    y={cy - 13}
                    width={34}
                    height={26}
                    rx={6}
                    fill={
                      hasAdduct ? 'rgba(220, 38, 38, 0.16)' : 'rgba(14, 165, 233, 0.12)'
                    }
                    stroke={hasAdduct ? '#DC2626' : '#0284C7'}
                    strokeWidth={1.5}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={5.5}
                    fill={hasAdduct ? '#DC2626' : '#0284C7'}
                  />
                </g>
              );
            })}

            <text
              x={111}
              y={168}
              textAnchor="middle"
              className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9px] font-semibold"
            >
              {`Coal-Tar PAH Adduct Score: ${state.somaticAdductScore}`}
            </text>
            <text
              x={111}
              y={183}
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[8.6px]"
            >
              Somatic hits copy via mitosis (B4.2)
            </text>

            {/* Right Sub-panel: Cohort Incidence & Relative Risk RR */}
            <rect
              x={218}
              y={16}
              width={206}
              height={180}
              rx={10}
              fill="rgba(2, 132, 199, 0.05)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={321}
              y={34}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-bold"
            >
              Cohort Incidence (per 1,000)
            </text>

            {/* Baseline Axis */}
            <line x1={236} y1={154} x2={406} y2={154} stroke="#64748B" strokeWidth={1.5} />

            {/* Unexposed Control Trades Bar */}
            <rect
              x={256}
              y={154 - controlBarH}
              width={44}
              height={controlBarH}
              rx={4}
              fill="#0284C7"
            />
            <text
              x={278}
              y={148 - controlBarH}
              textAnchor="middle"
              className="fill-sky-700 dark:fill-sky-300 font-mono text-[9.5px] font-bold"
            >
              {state.controlIncidencePer1000.toFixed(1)}
            </text>
            <text
              x={278}
              y={168}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px]"
            >
              Control
            </text>

            {/* Exposed Chimney Sweeps Bar */}
            <rect
              x={342}
              y={154 - exposedBarH}
              width={44}
              height={exposedBarH}
              rx={4}
              fill={guildPolicy === 'danish-daily-wash' ? '#059669' : '#DC2626'}
            />
            <text
              x={364}
              y={148 - exposedBarH}
              textAnchor="middle"
              className={`font-mono text-[9.5px] font-bold ${
                guildPolicy === 'danish-daily-wash'
                  ? 'fill-emerald-700 dark:fill-emerald-300'
                  : 'fill-red-700 dark:fill-red-400'
              }`}
            >
              {state.exposedIncidencePer1000.toFixed(1)}
            </text>
            <text
              x={364}
              y={168}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px]"
            >
              Sweeps
            </text>

            <text
              x={321}
              y={185}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.5px] font-bold"
            >
              {`RR = I_exp / I_ctrl = ${state.relativeRisk.toFixed(1)}×`}
            </text>

            <text
              x={14}
              y={214}
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[9.3px] font-semibold"
            >
              {`Attributable Risk Fraction (RR − 1)/RR = ${state.preventableFractionPct}% linked to coal soot`}
            </text>
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="In 1775 London, surgeon Percivall Pott noticed young men suffering a rare skin carcinoma had almost all worked as childhood 'climbing boys' inside soot-packed brick chimneys—even years after quitting. Why?"
            choices={POTT_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#E11D48"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="pott-controls">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="pott-years-slider">Childhood Flue Soot Exposure (Years)</label>
                  <span className="font-mono tabular-nums text-rose-700 dark:text-rose-300">
                    {`${state.exposureYears} yrs (RR = ${state.relativeRisk.toFixed(1)}×)`}
                  </span>
                </div>
                <input
                  id="pott-years-slider"
                  type="range"
                  min={0}
                  max={15}
                  step={1}
                  value={exposureYears}
                  onChange={(e) => setExposureYears(Number(e.target.value))}
                  className="mt-1 w-full accent-rose-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setGuildPolicy((p) =>
                      p === 'london-1775-unwashed'
                        ? 'danish-daily-wash'
                        : 'london-1775-unwashed'
                    )
                  }
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  {guildPolicy === 'london-1775-unwashed'
                    ? 'Compare Danish Daily-Wash Rule'
                    : 'Compare 1775 Unwashed London'}
                </button>
                <button
                  type="button"
                  onClick={resetLab}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DD] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:border-[#2A3241] dark:text-zinc-400 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2 text-xs leading-relaxed text-zinc-700 dark:border-[#242C38] dark:bg-[#10151D] dark:text-zinc-300">
                Pott shattered 2,000 years of humoral medicine: comparing exposed sweeps against
                unexposed trades (<code className="font-mono font-semibold">RR = I_exp / I_ctrl</code>
                ) proved external chemicals mutate body cells—and Danish bathing rules proved cancer
                could be{' '}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">prevented</strong>!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. ALEXANDER VON HUMBOLDT ON MOUNT CHIMBORAZO (1802): Lapse Rate & Biomes
// ============================================================================

const HumboldtChimborazoBench: React.FC<{ config: BioHistoricalLabConfig }> = ({ config }) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [elevationM, setElevationM] = useState<number>(config.initialElevationM ?? 3200);
  const [climateScenario, setClimateScenario] =
    useState<HumboldtClimateScenario>('1802-expedition');

  const state = evaluateHumboldtChimborazo(elevationM, climateScenario);

  // Map elevation [0 .. 6263 m] onto mountain height y ∈ [184 .. 28]
  const elevToY = (m: number) => 184 - (Math.min(6263, Math.max(0, m)) / 6263) * 156;
  const climberY = elevToY(state.elevationM);
  // Left slope runs from (36, 184) to summit (162, 28)
  const slopeFrac = Math.min(1, state.elevationM / 6263);
  const climberX = 48 + slopeFrac * 114;
  const snowlineY = elevToY(state.snowlineAltitudeM);

  const resetLab = () => {
    setElevationM(config.initialElevationM ?? 3200);
    setClimateScenario('1802-expedition');
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="humboldt-chimborazo-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mount Chimborazo, Andes (June 1802) · Humboldt’s Naturgemälde &amp; 6.5 °C/km Lapse Rate
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`Elevation ${state.elevationM.toLocaleString()} m → T = ${
              state.airTempC > 0 ? '+' : ''
            }${state.airTempC.toFixed(1)} °C · ${state.pressureHpa} hPa · ≈ ${
              state.equivalentLatitudeDeg
            }° Latitude`}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setClimateScenario('1802-expedition')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              climateScenario === '1802-expedition'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#1E2530] dark:text-emerald-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            1802 Survey (27 °C Base)
          </button>
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setClimateScenario('modern-plus-2c')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              climateScenario === 'modern-plus-2c'
                ? 'bg-white text-amber-700 shadow-xs dark:bg-[#1E2530] dark:text-amber-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            +2 °C Warming Shift
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Naturgemälde Elevation Profile */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 436 226"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Alexander von Humboldt 1802 Mount Chimborazo Naturgemälde elevation vegetation zones and lapse-rate thermometer"
          >
            <defs>
              <clipPath id="chimborazo-cone-clip">
                <polygon points="36,184 162,28 176,30 288,184" />
              </clipPath>
            </defs>

            {/* Clipped Vegetation Bands Inside Chimborazo Silhouette */}
            <g clipPath="url(#chimborazo-cone-clip)">
              {/* Tropical Palms (0..1000m) */}
              <rect
                x={30}
                y={elevToY(
                  1000 + (climateScenario === 'modern-plus-2c' ? 308 : 0)
                )}
                width={266}
                height={190}
                fill="rgba(5, 150, 105, 0.34)"
              />
              {/* Cinchona Cloud Forest (1000..2800m) */}
              <rect
                x={30}
                y={elevToY(
                  2800 + (climateScenario === 'modern-plus-2c' ? 308 : 0)
                )}
                width={266}
                height={
                  elevToY(1000 + (climateScenario === 'modern-plus-2c' ? 308 : 0)) -
                  elevToY(2800 + (climateScenario === 'modern-plus-2c' ? 308 : 0))
                }
                fill="rgba(16, 185, 129, 0.24)"
              />
              {/* Páramo Shrub & Grass (2800..4100m) */}
              <rect
                x={30}
                y={elevToY(
                  4100 + (climateScenario === 'modern-plus-2c' ? 308 : 0)
                )}
                width={266}
                height={
                  elevToY(2800 + (climateScenario === 'modern-plus-2c' ? 308 : 0)) -
                  elevToY(4100 + (climateScenario === 'modern-plus-2c' ? 308 : 0))
                }
                fill="rgba(217, 119, 6, 0.25)"
              />
              {/* Alpine Lichens (4100..snowline) */}
              <rect
                x={30}
                y={snowlineY}
                width={266}
                height={
                  elevToY(4100 + (climateScenario === 'modern-plus-2c' ? 308 : 0)) - snowlineY
                }
                fill="rgba(124, 58, 237, 0.20)"
              />
              {/* Nival Glacier Cap (above snowline) */}
              <rect
                x={30}
                y={22}
                width={266}
                height={Math.max(4, snowlineY - 22)}
                fill="rgba(224, 242, 254, 0.92)"
              />
            </g>

            {/* Mountain Outline */}
            <polygon
              points="36,184 162,28 176,30 288,184"
              fill="none"
              stroke="#475569"
              strokeWidth={2}
              strokeLinejoin="round"
            />

            {/* Snowline Dashed Marker */}
            <line
              x1={32}
              y1={snowlineY}
              x2={290}
              y2={snowlineY}
              stroke="#0284C7"
              strokeWidth={1.3}
              strokeDasharray="4 2"
            />
            <text
              x={286}
              y={snowlineY - 4}
              textAnchor="end"
              className="fill-sky-700 dark:fill-sky-300 font-mono text-[8.5px] font-bold"
            >
              {`Snowline ${state.snowlineAltitudeM.toLocaleString()} m`}
            </text>

            {/* Live Climber Elevation Line (rendered underneath haloed zone labels) */}
            <line
              x1={32}
              y1={climberY}
              x2={290}
              y2={climberY}
              stroke="#E11D48"
              strokeWidth={1.2}
              strokeDasharray="3 2"
            />

            {/* Zone Labels Centered on Peak with crisp stroke halo */}
            <text
              x={164}
              y={173}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="rgba(250, 249, 245, 0.82)"
              strokeWidth={2.8}
              className="fill-emerald-950 dark:fill-emerald-100 dark:stroke-slate-900 text-[8.8px] font-bold"
            >
              Palms &amp; Cacao (0–1 km)
            </text>
            <text
              x={164}
              y={140}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="rgba(250, 249, 245, 0.82)"
              strokeWidth={2.8}
              className="fill-emerald-900 dark:fill-emerald-100 dark:stroke-slate-900 text-[8.8px] font-bold"
            >
              Cinchona Forest (1–2.8 km)
            </text>
            <text
              x={164}
              y={104}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="rgba(250, 249, 245, 0.85)"
              strokeWidth={2.8}
              className="fill-amber-950 dark:fill-amber-100 dark:stroke-slate-900 text-[8.4px] font-bold"
            >
              Páramo (2.8–4.1 km)
            </text>
            <text
              x={164}
              y={77}
              textAnchor="middle"
              paintOrder="stroke"
              stroke="rgba(250, 249, 245, 0.85)"
              strokeWidth={2.8}
              className="fill-violet-950 dark:fill-violet-100 dark:stroke-slate-900 text-[8.3px] font-bold"
            >
              Lichens
            </text>

            {/* 1802 Humboldt High-Point Reference Pin (5,917 m) */}
            <circle cx={155} cy={elevToY(5917)} r={3} fill="#D97706" />
            <text
              x={147}
              y={elevToY(5917) - 5}
              textAnchor="end"
              className="fill-amber-700 dark:fill-amber-400 font-mono text-[8.5px] font-bold"
            >
              1802 Record (5,917 m)
            </text>

            {/* Live Climber Slope Marker Dot */}
            <circle
              cx={climberX}
              cy={climberY}
              r={5.5}
              fill="#E11D48"
              stroke="#FFFFFF"
              strokeWidth={1.5}
            />

            {/* Right Instrument Card: Humboldt's Field Kit */}
            <rect
              x={298}
              y={18}
              width={126}
              height={176}
              rx={10}
              fill="rgba(2, 132, 199, 0.05)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={361}
              y={35}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[9.6px] font-bold"
            >
              1802 Instrument Kit
            </text>
            <text
              x={361}
              y={58}
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[8.5px]"
            >
              Thermometer T(h)
            </text>
            <text
              x={361}
              y={74}
              textAnchor="middle"
              className="fill-rose-700 dark:fill-rose-300 font-mono text-[12px] font-bold"
            >
              {`${state.airTempC > 0 ? '+' : ''}${state.airTempC.toFixed(1)} °C`}
            </text>

            <text
              x={361}
              y={99}
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[8.5px]"
            >
              Barometer P(h)
            </text>
            <text
              x={361}
              y={115}
              textAnchor="middle"
              className="fill-sky-700 dark:fill-sky-300 font-mono text-[11px] font-bold"
            >
              {`${state.pressureHpa} hPa`}
            </text>

            <text
              x={361}
              y={140}
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[8.5px]"
            >
              Poleward Shift
            </text>
            <text
              x={361}
              y={156}
              textAnchor="middle"
              className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[10.5px] font-bold"
            >
              {`≈ ${state.equivalentLatitudeDeg}° Lat`}
            </text>
            <text
              x={361}
              y={173}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.3px]"
            >
              {`(${state.equivalentPolewardKm.toLocaleString()} km N/S)`}
            </text>

            <text
              x={218}
              y={213}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px] font-semibold"
            >
              {`${state.biomeZoneName} · ${state.signatureTaxa}`}
            </text>
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="In June 1802, Alexander von Humboldt & Aimé Bonpland hauled barometers and thermometers up equatorial Mount Chimborazo (6,263 m). What happens to plant communities as you climb straight up at the equator?"
            choices={HUMBOLDT_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#E11D48"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="humboldt-controls">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="humboldt-elev-slider">Chimborazo Survey Elevation (h)</label>
                  <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                    {`${state.elevationM.toLocaleString()} m (${state.airTempC.toFixed(1)} °C)`}
                  </span>
                </div>
                <input
                  id="humboldt-elev-slider"
                  type="range"
                  min={0}
                  max={6200}
                  step={50}
                  value={elevationM}
                  onChange={(e) => setElevationM(Number(e.target.value))}
                  className="mt-1 w-full accent-emerald-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setElevationM(5917)}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  Humboldt’s 1802 Peak (5,917 m)
                </button>
                <button
                  type="button"
                  onClick={resetLab}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DD] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:border-[#2A3241] dark:text-zinc-400 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2 text-xs leading-relaxed text-zinc-700 dark:border-[#242C38] dark:bg-[#10151D] dark:text-zinc-300">
                Toggle <strong className="font-semibold">+2 °C Warming Shift</strong>: because{' '}
                <code className="font-mono font-semibold">T(h) = T₀ − 6.5 °C/km · h</code>, warming
                by <code className="font-mono">2 °C</code> forces alpine plants and glaciers{' '}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  +308 m upslope
                </strong>
                —confirmed on Chimborazo 210 years after Humboldt’s map!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. JOHN SNOW & THE 1854 BROAD STREET PUMP: Spatial Epidemiology & Attack Rate
// ============================================================================

const SOHO_CASE_CLUSTERS: readonly [number, number, number][] = [
  // [x, y, deathCountBarHeight] centered tightly around Broad St Pump at (132, 108)
  [124, 96, 14],
  [142, 98, 16],
  [116, 114, 15],
  [146, 118, 13],
  [130, 124, 14],
  [98, 104, 9],
  [162, 104, 10],
  [112, 82, 8],
  [152, 84, 7],
  [84, 128, 4],
  [178, 132, 4],
  [66, 74, 2],
  [192, 68, 2],
];

const JohnSnowBroadStreetBench: React.FC<{ config: BioHistoricalLabConfig }> = () => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [mode, setMode] = useState<SnowInvestigationMode>('soho-pump-map');
  const [pumpHandleRemoved, setPumpHandleRemoved] = useState<boolean>(false);

  const state = evaluateJohnSnowCholera(mode, pumpHandleRemoved);

  const resetLab = () => {
    setMode('soho-pump-map');
    setPumpHandleRemoved(false);
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="snow-cholera-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Soho, London (Sept 1854) · John Snow’s Spatial Map &amp; Grand Waterworks Experiment
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {mode === 'soho-pump-map'
              ? `Near Broad St Pump: ${state.nearPumpAttackPer1000}/1,000 vs. Brewery Next Door: 0/${state.breweryWorkers} · Handle: ${
                  state.pumpHandleRemoved ? 'REMOVED' : 'ATTACHED'
                }`
              : `Southwark & Vauxhall: ${state.southwarkRatePer10k} vs. Lambeth: ${state.lambethRatePer10k} deaths / 10,000 houses (${state.waterworksRelativeRisk}×)`}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setMode('soho-pump-map')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              mode === 'soho-pump-map'
                ? 'bg-white text-rose-700 shadow-xs dark:bg-[#1E2530] dark:text-rose-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Soho Pump Map
          </button>
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setMode('grand-waterworks')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              mode === 'grand-waterworks'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Grand Waterworks Trial
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Soho Voronoi Map OR Grand Waterworks Chart */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 436 226"
            className="h-auto w-full select-none"
            role="img"
            aria-label="John Snow 1854 Broad Street cholera spatial map and Southwark versus Lambeth waterworks attack-rate comparison"
          >
            {mode === 'soho-pump-map' ? (
              <>
                {/* Left Panel: Soho Street Grid & Pump Catchment */}
                <rect
                  x={12}
                  y={16}
                  width={234}
                  height={180}
                  rx={10}
                  fill="rgba(2, 132, 199, 0.04)"
                  stroke="#CBD5E1"
                  strokeWidth={1.2}
                />
                <text
                  x={129}
                  y={33}
                  textAnchor="middle"
                  className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-bold"
                >
                  1854 Soho House-by-House Map
                </text>

                {/* Soho Streets */}
                <line x1={26} y1={108} x2={234} y2={108} stroke="#94A3B8" strokeWidth={5} />
                <line x1={132} y1={46} x2={132} y2={178} stroke="#94A3B8" strokeWidth={5} />
                <line x1={74} y1={46} x2={74} y2={178} stroke="#CBD5E1" strokeWidth={3} />
                <line x1={194} y1={46} x2={194} y2={178} stroke="#CBD5E1" strokeWidth={3} />

                {/* Walking-Time Voronoi Circle Around Broad Street Pump */}
                <circle
                  cx={132}
                  cy={108}
                  r={52}
                  fill="rgba(220, 38, 38, 0.07)"
                  stroke="#DC2626"
                  strokeWidth={1.2}
                  strokeDasharray="4 3"
                />

                {/* Clean Outlying Pumps (Safe Water) */}
                <circle cx={46} cy={62} r={4.5} fill="#0284C7" />
                <text
                  x={46}
                  y={53}
                  textAnchor="middle"
                  className="fill-sky-700 dark:fill-sky-300 font-mono text-[8px] font-bold"
                >
                  Warwick Pump
                </text>
                <circle cx={214} cy={164} r={4.5} fill="#0284C7" />
                <text
                  x={204}
                  y={178}
                  textAnchor="end"
                  className="fill-sky-700 dark:fill-sky-300 font-mono text-[8px] font-bold"
                >
                  Rupert Pump
                </text>

                {/* Lion Brewery Right Next to Broad St Pump (0 Deaths!) */}
                <rect
                  x={152}
                  y={90}
                  width={36}
                  height={16}
                  rx={3}
                  fill="rgba(5, 150, 105, 0.20)"
                  stroke="#059669"
                  strokeWidth={1.4}
                />
                <text
                  x={170}
                  y={101}
                  textAnchor="middle"
                  className="fill-emerald-800 dark:fill-emerald-300 font-mono text-[7.8px] font-bold"
                >
                  Brewery
                </text>

                {/* Cholera Mortality Bars */}
                {SOHO_CASE_CLUSTERS.map(([cx, cy, h], idx) => (
                  <rect
                    key={idx}
                    x={cx - 2.5}
                    y={cy - h / 2}
                    width={5}
                    height={h}
                    rx={1}
                    fill="#1E293B"
                    className="dark:fill-rose-400"
                    opacity={pumpHandleRemoved ? 0.45 : 0.9}
                  />
                ))}

                {/* Central Broad Street Pump Marker */}
                <circle
                  cx={132}
                  cy={108}
                  r={6.5}
                  fill={pumpHandleRemoved ? '#059669' : '#DC2626'}
                  stroke="#FFFFFF"
                  strokeWidth={1.6}
                />

                {/* Right Panel: Decisive Anti-Miasma Clues */}
                <rect
                  x={254}
                  y={16}
                  width={170}
                  height={180}
                  rx={10}
                  fill="rgba(225, 29, 72, 0.04)"
                  stroke="#CBD5E1"
                  strokeWidth={1.2}
                />
                <text
                  x={339}
                  y={33}
                  textAnchor="middle"
                  className="fill-zinc-900 dark:fill-zinc-100 text-[9.8px] font-bold"
                >
                  Two Anti-Miasma Proofs
                </text>

                <text
                  x={264}
                  y={55}
                  className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[9px] font-bold"
                >
                  1. Lion Brewery (Next Door)
                </text>
                <text
                  x={264}
                  y={69}
                  className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[8.8px]"
                >
                  0 / 70 workers died!
                </text>
                <text
                  x={264}
                  y={82}
                  className="fill-zinc-500 dark:fill-zinc-400 text-[8.4px]"
                >
                  Same Soho air, own deep well.
                </text>

                <text
                  x={264}
                  y={108}
                  className="fill-red-700 dark:fill-red-400 font-mono text-[9px] font-bold"
                >
                  2. Hampstead Widow (6 km N)
                </text>
                <text
                  x={264}
                  y={122}
                  className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[8.8px]"
                >
                  Clean hill air → Fatal case!
                </text>
                <text
                  x={264}
                  y={135}
                  className="fill-zinc-500 dark:fill-zinc-400 text-[8.4px]"
                >
                  Drank bottled Broad St water.
                </text>

                <text
                  x={339}
                  y={166}
                  textAnchor="middle"
                  className={`font-mono text-[9.2px] font-bold ${
                    pumpHandleRemoved
                      ? 'fill-emerald-700 dark:fill-emerald-400'
                      : 'fill-red-700 dark:fill-red-400'
                  }`}
                >
                  {pumpHandleRemoved
                    ? '✓ Pump Handle Removed!'
                    : '▲ Pump Active: Contaminated'}
                </text>
                <text
                  x={339}
                  y={181}
                  textAnchor="middle"
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.4px]"
                >
                  {`Rate: ~${state.projectedNewDailyCases} new exposures/day`}
                </text>

                <text
                  x={218}
                  y={213}
                  textAnchor="middle"
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px] font-semibold"
                >
                  {`Spatial Attack Rate: ${state.nearPumpAttackPer1000}/1,000 (<3 min walk) vs. ${state.farPumpAttackPer1000}/1,000 (outer Soho)`}
                </text>
              </>
            ) : (
              /* Grand Waterworks Natural Experiment (300,000 Londoners on Mixed Streets!) */
              <>
                <rect
                  x={12}
                  y={16}
                  width={412}
                  height={180}
                  rx={10}
                  fill="rgba(37, 99, 235, 0.04)"
                  stroke="#CBD5E1"
                  strokeWidth={1.2}
                />
                <text
                  x={218}
                  y={35}
                  textAnchor="middle"
                  className="fill-zinc-900 dark:fill-zinc-100 text-[10.2px] font-bold"
                >
                  Snow’s 1854 “Grand Experiment” — Mixed Houses on Identical Streets
                </text>

                {/* Southwark & Vauxhall Bar */}
                <text
                  x={26}
                  y={66}
                  className="fill-red-700 dark:fill-red-400 font-mono text-[9px] font-bold"
                >
                  Southwark &amp; Vauxhall Co. (Sewage-Tainted Battersea Intake)
                </text>
                <rect
                  x={26}
                  y={74}
                  width={312}
                  height={24}
                  rx={5}
                  fill="rgba(220, 38, 38, 0.82)"
                />
                <text
                  x={346}
                  y={90}
                  className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.6px] font-bold"
                >
                  315 / 10k
                </text>
                <text
                  x={26}
                  y={111}
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.6px]"
                >
                  {`${state.southwarkDeaths.toLocaleString()} deaths across ${state.southwarkHouses.toLocaleString()} supplied houses`}
                </text>

                {/* Lambeth Waterworks Bar */}
                <text
                  x={26}
                  y={135}
                  className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[9px] font-bold"
                >
                  Lambeth Waterworks Co. (Clean Upstream Thames Ditton Intake)
                </text>
                <rect
                  x={26}
                  y={143}
                  width={38}
                  height={24}
                  rx={5}
                  fill="rgba(5, 150, 105, 0.85)"
                />
                <text
                  x={72}
                  y={159}
                  className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.6px] font-bold"
                >
                  37.5 / 10k (8.4× Lower on Same Streets!)
                </text>
                <text
                  x={26}
                  y={180}
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.6px]"
                >
                  {`${state.lambethDeaths} deaths across ${state.lambethHouses.toLocaleString()} supplied houses`}
                </text>

                <text
                  x={218}
                  y={213}
                  textAnchor="middle"
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px] font-semibold"
                >
                  {`Attack-Rate Ratio RR = 315.4 / 37.5 = ${state.waterworksRelativeRisk}× · Same Air, Different Pipes!`}
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="In Sept 1854, 616 Soho residents died of cholera in 10 days. Authorities blamed foul airborne 'miasma' vapors over the whole neighborhood. What pattern did physician John Snow predict and verify door-to-door?"
            choices={SNOW_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#E11D48"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="snow-controls">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('soho-pump-map');
                    setPumpHandleRemoved((v) => !v);
                  }}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  {pumpHandleRemoved
                    ? 'Re-Attach Broad St Handle'
                    : 'Remove Broad St Pump Handle (Sept 8)'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMode((m) =>
                      m === 'soho-pump-map' ? 'grand-waterworks' : 'soho-pump-map'
                    )
                  }
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  {mode === 'soho-pump-map'
                    ? 'Inspect Grand Waterworks Trial'
                    : 'Back to Soho Pump Map'}
                </button>
                <button
                  type="button"
                  onClick={resetLab}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DD] px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:border-[#2A3241] dark:text-zinc-400 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2 text-xs leading-relaxed text-zinc-700 dark:border-[#242C38] dark:bg-[#10151D] dark:text-zinc-300">
                Inspect both tabs: Snow’s Soho map caught the contaminated well, and his{' '}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Grand Waterworks natural experiment
                </strong>{' '}
                (<code className="font-mono font-semibold">315 vs. 37.5 deaths / 10,000 houses</code>
                ) eliminated every air, wealth, and elevation confounder at once!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
