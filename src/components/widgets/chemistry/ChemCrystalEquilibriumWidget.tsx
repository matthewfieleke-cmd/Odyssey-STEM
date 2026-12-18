import React, { useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { ChemCrystalEquilibriumConfig } from '../../../types/curriculum';
import {
  CRYSTAL_DILUTION_STAGES,
  NACL_SATURATION_MOL_L,
  evaluateDilutionPredictions,
  evaluateDynamicCrystalIntervals,
  type DilutionPredictionSet,
} from '../../../engine/chemistryCourseSimulations';
import { useSequentialStepper } from '../../../hooks/useSequentialStepper';

interface Props {
  config: ChemCrystalEquilibriumConfig;
}

export const ChemCrystalEquilibriumWidget: React.FC<Props> = ({ config }) => {
  const [activeTab, setActiveTab] = useState<'dynamic-exchange' | 'add-water'>(
    config.initialTab ?? 'dynamic-exchange'
  );

  // Part A: Dynamic Equilibrium Exchange state
  const [exchangePrediction, setExchangePrediction] = useState<
    'stopped' | 'one-way' | 'dynamic' | null
  >(null);
  const [intervalCount, setIntervalCount] = useState(1);

  // Part B: Add Water Disturbance state (3 separate predictions BEFORE testing)
  const [predImmediate, setPredImmediate] = useState<DilutionPredictionSet['immediateConc'] | null>(
    null
  );
  const [predCrystal, setPredCrystal] = useState<DilutionPredictionSet['crystalSize'] | null>(null);
  const [predFinal, setPredFinal] = useState<DilutionPredictionSet['finalConc'] | null>(null);
  const [dilutionLocked, setDilutionLocked] = useState(false);
  const [dilutionStageIdx, setDilutionStageIdx] = useState(0);

  const exchangeStepper = useSequentialStepper({
    step: intervalCount,
    setStep: setIntervalCount,
    minStep: 1,
    targetStep: 12,
    intervalMs: 320,
  });

  const dilutionStepper = useSequentialStepper({
    step: dilutionStageIdx,
    setStep: setDilutionStageIdx,
    minStep: 1,
    targetStep: CRYSTAL_DILUTION_STAGES.length - 1,
    intervalMs: 650,
  });

  const exchangeData = useMemo(
    () => evaluateDynamicCrystalIntervals(intervalCount),
    [intervalCount]
  );

  const allThreePicked = Boolean(predImmediate && predCrystal && predFinal);
  const predictionResult = useMemo(() => {
    if (!predImmediate || !predCrystal || !predFinal) return null;
    return evaluateDilutionPredictions({
      immediateConc: predImmediate,
      crystalSize: predCrystal,
      finalConc: predFinal,
    });
  }, [predImmediate, predCrystal, predFinal]);

  const stage = CRYSTAL_DILUTION_STAGES[dilutionStageIdx] ?? CRYSTAL_DILUTION_STAGES[0];
  const latestInterval = exchangeData.intervals[exchangeData.intervals.length - 1];

  return (
    <div
      className="rounded-xl border border-emerald-300/70 bg-[#FAF9F6] p-3 sm:p-4 dark:border-emerald-800/60 dark:bg-[#0E1117]"
      data-testid="chem-crystal-equilibrium"
    >
      {/* Header & Mode Switch */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Saturated NaCl(s) Crystal Equilibrium · 25 °C
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Crystal equilibrium lab tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dynamic-exchange'}
            data-testid="tab-crystal-exchange"
            onClick={() => {
              exchangeStepper.stop();
              dilutionStepper.stop();
              setActiveTab('dynamic-exchange');
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'dynamic-exchange'
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            Part A: Surface Exchange
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'add-water'}
            data-testid="tab-crystal-dilute"
            onClick={() => {
              exchangeStepper.stop();
              dilutionStepper.stop();
              setActiveTab('add-water');
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'add-water'
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            Part B: Add Water
          </button>
        </div>
      </div>

      {activeTab === 'dynamic-exchange' ? (
        <div className="space-y-2">
          {/* Step 1: Prediction Before Observing Particle Motion */}
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-900 sm:text-xs dark:text-zinc-100">
              Predict First: Crystal size stays steady at 25 °C. What are surface ions doing?
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:gap-2">
              {[
                {
                  id: 'stopped' as const,
                  testId: 'predict-crystal-stopped',
                  label: 'Stopped moving',
                },
                {
                  id: 'one-way' as const,
                  testId: 'predict-crystal-oneway',
                  label: 'One-way dissolving',
                },
                {
                  id: 'dynamic' as const,
                  testId: 'predict-crystal-dynamic',
                  label: 'Equal two-way swap',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={opt.testId}
                  aria-pressed={exchangePrediction === opt.id}
                  onClick={() => setExchangePrediction(opt.id)}
                  className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium leading-tight transition-colors sm:text-xs ${
                    exchangePrediction === opt.id
                      ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:border-emerald-400 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Controls to Step Time Intervals */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="btn-step-interval"
                onClick={() => {
                  exchangeStepper.stop();
                  setIntervalCount((c) => Math.min(12, c + 1));
                }}
                disabled={intervalCount >= 12}
                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                +1 s ({intervalCount}/12)
              </button>
              <button
                type="button"
                data-testid="btn-run-8s"
                onClick={() => exchangeStepper.toggleRun(8)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200"
              >
                {exchangeStepper.isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {exchangeStepper.isPlaying ? 'Pause' : 'Run 8 s'}
              </button>
              <button
                type="button"
                onClick={() => {
                  exchangeStepper.stop();
                  setIntervalCount(1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
              <span className="text-emerald-700 dark:text-emerald-300">{exchangeData.cumulativeDissolved} left</span> ·{' '}
              <span className="text-sky-700 dark:text-sky-300">{exchangeData.cumulativeCrystallized} joined</span>
            </div>
          </div>

          {/* 2 Side-by-Side Synchronized Views even on mobile */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {/* Synchronized Macroscopic + Tracked Particle Surface SVG */}
            <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
                <span>Surface Ions</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-300">
                  {NACL_SATURATION_MOL_L.toFixed(2)} M
                </span>
              </div>

              <svg viewBox="0 0 300 165" className="mt-1 h-28 w-full rounded bg-slate-50 sm:h-36 dark:bg-[#0B0E14]">
                {/* Solution background */}
                <rect x="8" y="10" width="284" height="145" rx="8" fill="#E0F2FE" fillOpacity="0.45" stroke="#94A3B8" strokeWidth="1.2" />
                {/* Solid Crystal Block at bottom */}
                <rect x="75" y="102" width="150" height="46" rx="4" fill="#FFFFFF" stroke="#059669" strokeWidth="1.8" />
                {/* Lattice ions inside crystal */}
                {[0, 1, 2, 3, 4, 5].map((col) =>
                  [0, 1].map((row) => {
                    const isNa = (col + row) % 2 === 0;
                    const cx = 92 + col * 23;
                    const cy = 115 + row * 20;
                    const isTracked = col === (intervalCount % 5) && row === 0;
                    return (
                      <circle
                        key={`${col}-${row}`}
                        cx={cx}
                        cy={cy}
                        r={isNa ? 5.5 : 7}
                        fill={isNa ? '#059669' : '#0284C7'}
                        stroke={isTracked ? '#F59E0B' : 'none'}
                        strokeWidth={isTracked ? 2.5 : 0}
                      />
                    );
                  })
                )}

                {/* Highlighted Tracked Ion LEAVING crystal (Dissolving arrow up-left) */}
                <g transform={`translate(${115 + (intervalCount % 3) * 14}, ${68 - (intervalCount % 2) * 10})`}>
                  <circle cx="0" cy="0" r="7" fill="#059669" stroke="#F59E0B" strokeWidth="2.5" />
                  <text x="0" y="3" textAnchor="middle" fill="#FFF" fontSize="7" fontWeight="bold">Na⁺</text>
                  <line x1="0" y1="26" x2="0" y2="10" stroke="#059669" strokeWidth="2" />
                  <polygon points="0,7 -3.5,13 3.5,13" fill="#059669" />
                </g>

                {/* Highlighted Tracked Ion JOINING crystal (Crystallizing arrow down-right) */}
                <g transform={`translate(${195 - (intervalCount % 3) * 12}, ${58 + (intervalCount % 2) * 12})`}>
                  <circle cx="0" cy="0" r="8" fill="#0284C7" stroke="#F59E0B" strokeWidth="2.5" />
                  <text x="0" y="3" textAnchor="middle" fill="#FFF" fontSize="7" fontWeight="bold">Cl⁻</text>
                  <line x1="0" y1="10" x2="0" y2="26" stroke="#0284C7" strokeWidth="2" />
                  <polygon points="0,30 -3.5,24 3.5,24" fill="#0284C7" />
                </g>

                {/* Free solution ions */}
                <circle cx="42" cy="40" r="5.5" fill="#059669" opacity="0.8" />
                <circle cx="62" cy="65" r="7" fill="#0284C7" opacity="0.8" />
                <circle cx="248" cy="42" r="5.5" fill="#059669" opacity="0.8" />
                <circle cx="262" cy="76" r="7" fill="#0284C7" opacity="0.8" />

                <text x="16" y="24" fontSize="9.5" fill="#334155" fontWeight="bold">
                  Tracked ions swap every 1 s
                </text>
                <text x="150" y="152" textAnchor="middle" fontSize="9" fill="#065F46" fontFamily="monospace">
                  Crystal Mass: {exchangeData.crystalMassPercent}%
                </text>
              </svg>
            </div>

            {/* Equal-Interval Rate Graph: Dissolving vs Crystallizing */}
            <div
              className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]"
              data-testid="crystal-rate-chart"
            >
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
                <span>Rates / s</span>
                <span className="font-mono text-zinc-700 dark:text-zinc-300">
                  {exchangeData.avgDissolvingRate} vs {exchangeData.avgCrystallizingRate}/s
                </span>
              </div>

              <svg viewBox="0 0 300 165" className="mt-1 h-28 w-full rounded bg-slate-50 sm:h-36 dark:bg-[#0B0E14]">
                {/* Horizontal gridlines */}
                {[2, 4, 6, 8].map((val) => {
                  const y = 136 - val * 14;
                  return (
                    <g key={val}>
                      <line x1="30" y1={y} x2="290" y2={y} stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="0.8" />
                      <text x="24" y={y + 3} textAnchor="end" fontSize="8.5" fill="#64748B" fontFamily="monospace">
                        {val}
                      </text>
                    </g>
                  );
                })}
                <line x1="30" y1="136" x2="290" y2="136" stroke="#64748B" strokeWidth="1.2" />

                {/* Paired Bars per Interval */}
                {exchangeData.intervals.map((iv, idx) => {
                  const baseX = 36 + idx * 21;
                  const hDiss = iv.dissolvedCount * 14;
                  const hCryst = iv.crystallizedCount * 14;
                  return (
                    <g key={iv.intervalNumber}>
                      <rect
                        x={baseX}
                        y={136 - hDiss}
                        width="7.5"
                        height={hDiss}
                        rx="1.5"
                        fill="#059669"
                      />
                      <rect
                        x={baseX + 8.5}
                        y={136 - hCryst}
                        width="7.5"
                        height={hCryst}
                        rx="1.5"
                        fill="#0284C7"
                      />
                      <text
                        x={baseX + 8}
                        y="148"
                        textAnchor="middle"
                        fontSize="8"
                        fill="#64748B"
                        fontFamily="monospace"
                      >
                        {iv.intervalNumber}s
                      </text>
                    </g>
                  );
                })}

                {/* Legend at top */}
                <rect x="34" y="6" width="9" height="9" rx="2" fill="#059669" />
                <text x="46" y="14" fontSize="9" fill="#065F46" fontWeight="bold">
                  Diss ({latestInterval.dissolvedCount}/s)
                </text>
                <rect x="150" y="6" width="9" height="9" rx="2" fill="#0284C7" />
                <text x="162" y="14" fontSize="9" fill="#0369A1" fontWeight="bold">
                  Cryst ({latestInterval.crystallizedCount}/s)
                </text>
              </svg>
            </div>
          </div>

          {exchangePrediction && intervalCount >= 3 && (
            <div className="rounded-lg bg-emerald-50 px-2.5 py-2 text-[11px] leading-snug text-emerald-950 sm:text-xs dark:bg-emerald-950/40 dark:text-emerald-200">
              <strong>Evidence Check:</strong>{' '}
              {exchangePrediction === 'dynamic'
                ? 'Exact match! Visible crystal mass stays constant because dissolving and crystallizing balance (~6 ions/s each).'
                : 'Check the rate bars: both opposing processes continue at equal average rates (~6/s), holding visible size steady!'}
            </div>
          )}
        </div>
      ) : (
        /* PART B: ADD WATER DISTURBANCE WITH 3 SEPARATE PREDICTIONS */
        <div className="space-y-2">
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-900 sm:text-xs dark:text-zinc-100">
              Lock 3 Predictions Before Adding 50 mL Water (25 °C, Excess Solid Remains):
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-3">
              {/* Prediction 1 */}
              <div className="min-w-0 space-y-1">
                <div className="text-[10.5px] font-bold text-zinc-600 dark:text-zinc-300">
                  1. Immediate [NaCl]
                </div>
                {([
                  { id: 'drops', testId: 'dilute-pred-imm-drop', label: 'Drops first' },
                  { id: 'stays-same', testId: 'dilute-pred-imm-same', label: 'Stays 6.15 M' },
                  { id: 'rises', testId: 'dilute-pred-imm-rise', label: 'Rises first' },
                ] as const).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    data-testid={o.testId}
                    disabled={dilutionLocked}
                    onClick={() => setPredImmediate(o.id)}
                    className={`block w-full rounded-md border px-2 py-1 text-left text-[11px] leading-tight ${
                      predImmediate === o.id
                        ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>

              {/* Prediction 2 */}
              <div className="min-w-0 space-y-1">
                <div className="text-[10.5px] font-bold text-zinc-600 dark:text-zinc-300">
                  2. Crystal Size
                </div>
                {([
                  { id: 'shrinks-partially', testId: 'dilute-pred-crystal-shrink', label: 'Shrinks partly' },
                  { id: 'stays-same', testId: 'dilute-pred-crystal-same', label: 'Same size' },
                  { id: 'grows', testId: 'dilute-pred-crystal-grow', label: 'Grows larger' },
                ] as const).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    data-testid={o.testId}
                    disabled={dilutionLocked}
                    onClick={() => setPredCrystal(o.id)}
                    className={`block w-full rounded-md border px-2 py-1 text-left text-[11px] leading-tight ${
                      predCrystal === o.id
                        ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>

              {/* Prediction 3 */}
              <div className="min-w-0 space-y-1">
                <div className="text-[10.5px] font-bold text-zinc-600 dark:text-zinc-300">
                  3. Final [NaCl]
                </div>
                {([
                  { id: 'returns-to-6.15', testId: 'dilute-pred-final-same', label: 'Back to 6.15 M' },
                  { id: 'stays-lower', testId: 'dilute-pred-final-lower', label: 'Stays lower' },
                  { id: 'ends-higher', testId: 'dilute-pred-final-higher', label: 'Ends > 6.15 M' },
                ] as const).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    data-testid={o.testId}
                    disabled={dilutionLocked}
                    onClick={() => setPredFinal(o.id)}
                    className={`block w-full rounded-md border px-2 py-1 text-left text-[11px] leading-tight ${
                      predFinal === o.id
                        ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {!dilutionLocked ? (
                <button
                  type="button"
                  data-testid="btn-test-dilution"
                  disabled={!allThreePicked}
                  onClick={() => {
                    setDilutionLocked(true);
                    setDilutionStageIdx(1);
                  }}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                >
                  {allThreePicked
                    ? 'Lock 3 Predictions & Add 50 mL Water'
                    : 'Choose all 3 predictions above to run'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-testid="dilution-stage-next"
                    disabled={dilutionStageIdx >= CRYSTAL_DILUTION_STAGES.length - 1}
                    onClick={() => {
                      dilutionStepper.stop();
                      setDilutionStageIdx((i) => Math.min(CRYSTAL_DILUTION_STAGES.length - 1, i + 1));
                    }}
                    className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Next Stage ({dilutionStageIdx + 1}/{CRYSTAL_DILUTION_STAGES.length})
                  </button>
                  <button
                    type="button"
                    data-testid="dilution-stage-run"
                    onClick={() => dilutionStepper.toggleRun()}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200"
                  >
                    {dilutionStepper.isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    {dilutionStepper.isPlaying ? 'Pause' : 'Run Stages'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      dilutionStepper.stop();
                      setDilutionLocked(false);
                      setDilutionStageIdx(0);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Revise
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Synchronized Stage Visualization once locked */}
          {dilutionLocked && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {CRYSTAL_DILUTION_STAGES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      dilutionStepper.stop();
                      setDilutionStageIdx(st.stepIndex);
                    }}
                    className={`rounded-md border px-2 py-0.5 text-[10.5px] font-semibold ${
                      dilutionStageIdx === st.stepIndex
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {/* Macro Beaker + Crystal Size */}
                <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
                  <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
                    1 · Beaker ({Math.round(stage.volumeL * 1000)} mL)
                  </div>
                  <svg viewBox="0 0 180 120" className="mt-1.5 h-28 w-full rounded bg-slate-50 dark:bg-[#0B0E14]">
                    {/* Water fill height */}
                    <rect
                      x="30"
                      y={stage.volumeL > 0.12 ? 32 : 52}
                      width="120"
                      height={stage.volumeL > 0.12 ? 78 : 58}
                      fill="#BAE6FD"
                      fillOpacity="0.65"
                    />
                    {/* Crystal scaled by crystalMassPercent */}
                    <rect
                      x={90 - (stage.crystalMassPercent * 0.4)}
                      y={110 - Math.round(stage.crystalMassPercent * 0.24)}
                      width={stage.crystalMassPercent * 0.8}
                      height={Math.round(stage.crystalMassPercent * 0.24)}
                      rx="3"
                      fill="#FFFFFF"
                      stroke="#059669"
                      strokeWidth="2"
                    />
                    <polyline points="30,22 30,110 150,110 150,22" fill="none" stroke="#475569" strokeWidth="2" />
                    <text x="90" y="14" textAnchor="middle" fontSize="9.5" fill="#0369A1" fontFamily="monospace" fontWeight="bold">
                      [NaCl] = {stage.concentrationMolL.toFixed(2)} mol/L
                    </text>
                  </svg>
                  <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">{stage.macroObservation}</p>
                </div>

                {/* Particle Rate Imbalance */}
                <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
                  <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                    2 · Opposing Particle Rates
                  </div>
                  <div className="mt-2 space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-300">Dissolving Rate</span>
                        <span>{stage.dissolvingRate} ions/s</span>
                      </div>
                      <div className="mt-0.5 h-2.5 w-full rounded bg-zinc-200 dark:bg-zinc-800">
                        <div
                          className="h-full rounded bg-emerald-600"
                          style={{ width: `${(stage.dissolvingRate / 8) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="font-semibold text-sky-700 dark:text-sky-300">Crystallizing Rate</span>
                        <span>{stage.crystallizingRate} ions/s</span>
                      </div>
                      <div className="mt-0.5 h-2.5 w-full rounded bg-zinc-200 dark:bg-zinc-800">
                        <div
                          className="h-full rounded bg-sky-600"
                          style={{ width: `${(stage.crystallizingRate / 8) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {stage.particleExplanation}
                  </p>
                </div>

                {/* Symbolic Summary */}
                <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
                  <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                    3 · Symbolic Accounting
                  </div>
                  <div className="mt-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {stage.symbolicSummary}
                  </div>
                  <div className="mt-2 space-y-1 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                    <div>Volume: {stage.volumeL.toFixed(2)} L</div>
                    <div>Crystal Remaining: {stage.crystalMassPercent}%</div>
                    <div>Temp: 25.0 °C (Constant)</div>
                  </div>
                </div>
              </div>

              {dilutionStageIdx === CRYSTAL_DILUTION_STAGES.length - 1 && predictionResult && (
                <div
                  data-testid="dilution-verdict"
                  className="rounded-lg border border-emerald-500/40 bg-emerald-50 p-3 text-xs text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200"
                >
                  <div className="font-bold">
                    Prediction Check: {predictionResult.score} / 3 matched the experimental data!
                  </div>
                  <div className="mt-1 grid gap-1 sm:grid-cols-3 font-mono text-[11px]">
                    <div>1. Immediate [NaCl]: {predictionResult.immediateCorrect ? '✓ Drops (4.10 M)' : '✗ Actually drops to 4.10 M'}</div>
                    <div>2. Crystal Size: {predictionResult.crystalCorrect ? '✓ Shrinks to 71%' : '✗ Actually shrinks partially'}</div>
                    <div>3. Final [NaCl]: {predictionResult.finalCorrect ? '✓ Returns to 6.15 M' : '✗ Actually returns to 6.15 M'}</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
