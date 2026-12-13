import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { PhysicsHistoricalLabConfig } from '../../../types/curriculum';
import {
  CARNOT_PREDICTIONS,
  evaluateCarnotHeatEngine,
  evaluateHarrisonChronometer,
  evaluateMeitnerLiquidDropFission,
  HARRISON_PREDICTIONS,
  MEITNER_PREDICTIONS,
  type CarnotEngineMode,
  type ChronometerMechanism,
  type FissionNuclideId,
} from '../../../engine/historicalStemWave1Simulations';
import { PredictFirstGate } from '../PredictFirstGate';

interface PhysicsHistoricalLabWidgetProps {
  config: PhysicsHistoricalLabConfig;
}

export const PhysicsHistoricalLabWidget: React.FC<PhysicsHistoricalLabWidgetProps> = ({
  config,
}) => {
  switch (config.mode) {
    case 'carnot-engine':
      return <CarnotHeatEngineBench config={config} />;
    case 'harrison-chronometer':
      return <HarrisonChronometerBench config={config} />;
    case 'meitner-fission':
      return <MeitnerFissionBench config={config} />;
  }
};

// ============================================================================
// 1. SADI CARNOT & THE 1824 HEAT-ENGINE CEILING (η_max = 1 − T_C / T_H)
// ============================================================================

const CarnotHeatEngineBench: React.FC<{ config: PhysicsHistoricalLabConfig }> = ({
  config,
}) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [boilerTempK, setBoilerTempK] = useState<number>(config.initialThK ?? 600);
  const [condenserTempK, setCondenserTempK] = useState<number>(config.initialTcK ?? 300);
  const [engineMode, setEngineMode] = useState<CarnotEngineMode>('ideal-carnot');

  const safeTc = Math.min(boilerTempK - 40, condenserTempK);
  const state = evaluateCarnotHeatEngine(boilerTempK, safeTc, 1000, engineMode);

  const workPct = state.actualEfficiency * 100;
  const wastePct = 100 - workPct;
  const carnotPct = state.carnotMaxEfficiency * 100;

  // Sankey energy flow band thicknesses (total input band = 56px tall)
  const inBandH = 56;
  const workBandH = Math.max(4, Math.round(inBandH * state.actualEfficiency));
  const wasteBandH = Math.max(0, inBandH - workBandH);

  const resetLab = () => {
    setBoilerTempK(config.initialThK ?? 600);
    setCondenserTempK(config.initialTcK ?? 300);
    setEngineMode('ideal-carnot');
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="carnot-engine-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Paris &amp; Cornwall Steam Rivalry (1824) · Sadi Carnot’s Kelvin Reservoir Ceiling
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`T_H = ${state.boilerTempK} K → T_C = ${state.condenserTempK} K · Carnot Ceiling η_max = ${carnotPct.toFixed(
              1
            )}% · Work W = ${Math.round(state.workOutputKj)} / 1,000 kJ`}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          {(
            [
              { id: 'ideal-carnot', label: 'Ideal Carnot' },
              { id: 'cornish-1824', label: '1824 Cornish Steam' },
              { id: 'perpetual-claim', label: '100% Work Claim' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={!predictionLocked}
              onClick={() => setEngineMode(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                engineMode === tab.id
                  ? 'bg-white text-violet-700 shadow-xs dark:bg-[#1E2530] dark:text-violet-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Sankey & Reservoir Diagram */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 436 224"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Carnot heat engine energy flow from hot boiler reservoir T_H into mechanical work W and cold condenser T_C"
          >
            {/* Hot Boiler Reservoir Box (left) */}
            <rect
              x={16}
              y={58}
              width={92}
              height={96}
              rx={10}
              fill="rgba(220, 38, 38, 0.12)"
              stroke="#DC2626"
              strokeWidth={1.8}
            />
            <text
              x={62}
              y={84}
              textAnchor="middle"
              className="fill-red-700 dark:fill-red-400 text-[11px] font-bold"
            >
              Hot Boiler
            </text>
            <text
              x={62}
              y={104}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[13px] font-bold"
            >
              {`T_H = ${state.boilerTempK} K`}
            </text>
            <text
              x={62}
              y={122}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[9.5px]"
            >
              {`(${state.boilerTempK - 273} °C)`}
            </text>
            <text
              x={62}
              y={140}
              textAnchor="middle"
              className="fill-red-700 dark:fill-red-300 font-mono text-[10px] font-semibold"
            >
              Q_H = 1,000 kJ
            </text>

            {/* Input Heat Band Q_H entering Engine */}
            <rect
              x={108}
              y={78}
              width={64}
              height={inBandH}
              fill="rgba(220, 38, 38, 0.28)"
            />

            {/* Central Carnot Cylinder / Flywheel Circle */}
            <circle
              cx={204}
              cy={106}
              r={36}
              fill="rgba(124, 58, 237, 0.12)"
              stroke={state.violatesSecondLaw ? '#DC2626' : '#7C3AED'}
              strokeWidth={2.4}
            />
            <text
              x={204}
              y={102}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[10.5px] font-bold"
            >
              {state.violatesSecondLaw ? 'FORBIDDEN!' : 'Heat Engine'}
            </text>
            <text
              x={204}
              y={117}
              textAnchor="middle"
              className="fill-violet-700 dark:fill-violet-300 font-mono text-[11px] font-bold"
            >
              {`η = ${workPct.toFixed(1)}%`}
            </text>

            {/* Upper Output Band -> Mechanical Work W */}
            <path
              d={`M 238 ${106 - inBandH / 2} C 272 ${106 - inBandH / 2}, 278 42, 308 42 L 308 ${
                42 + workBandH
              } C 278 ${42 + workBandH}, 272 ${
                106 - inBandH / 2 + workBandH
              }, 238 ${106 - inBandH / 2 + workBandH} Z`}
              fill="rgba(5, 150, 105, 0.34)"
            />
            <rect
              x={308}
              y={26}
              width={114}
              height={58}
              rx={9}
              fill="rgba(5, 150, 105, 0.12)"
              stroke="#059669"
              strokeWidth={1.8}
            />
            <text
              x={365}
              y={46}
              textAnchor="middle"
              className="fill-emerald-800 dark:fill-emerald-300 text-[10.5px] font-bold"
            >
              Useful Work W
            </text>
            <text
              x={365}
              y={65}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[12px] font-bold"
            >
              {`${Math.round(state.workOutputKj)} kJ (${workPct.toFixed(0)}%)`}
            </text>

            {/* Lower Output Band -> Cold Condenser Sink Q_C */}
            {wasteBandH > 0 && (
              <path
                d={`M 238 ${106 + inBandH / 2 - wasteBandH} C 272 ${
                  106 + inBandH / 2 - wasteBandH
                }, 278 ${164 - wasteBandH / 2}, 308 ${164 - wasteBandH / 2} L 308 ${
                  164 + wasteBandH / 2
                } C 278 ${164 + wasteBandH / 2}, 272 ${106 + inBandH / 2}, 238 ${
                  106 + inBandH / 2
                } Z`}
                fill="rgba(2, 132, 199, 0.30)"
              />
            )}
            <rect
              x={308}
              y={116}
              width={114}
              height={76}
              rx={9}
              fill="rgba(2, 132, 199, 0.11)"
              stroke="#0284C7"
              strokeWidth={1.8}
            />
            <text
              x={365}
              y={136}
              textAnchor="middle"
              className="fill-sky-800 dark:fill-sky-300 text-[10.5px] font-bold"
            >
              Cold Sink T_C
            </text>
            <text
              x={365}
              y={154}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[12px] font-bold"
            >
              {`${state.condenserTempK} K (${state.condenserTempK - 273} °C)`}
            </text>
            <text
              x={365}
              y={174}
              textAnchor="middle"
              className="fill-sky-700 dark:fill-sky-300 font-mono text-[10px] font-semibold"
            >
              {`Q_C = ${Math.round(state.wasteHeatKj)} kJ (${wastePct.toFixed(0)}%)`}
            </text>

            {/* Bottom Second-Law Entropy Ledger */}
            <text
              x={16}
              y={212}
              className={`font-mono text-[9.3px] font-semibold ${
                state.violatesSecondLaw
                  ? 'fill-red-600 dark:fill-red-400'
                  : 'fill-zinc-600 dark:fill-zinc-400'
              }`}
            >
              {state.violatesSecondLaw
                ? `2nd Law Violation! ΔS = ${state.entropyChangeJK.toFixed(
                    0
                  )} J/K < 0 (Impossible for T_C > 0 K!)`
                : `2nd Law Verified: ΔS = +${Math.abs(state.entropyChangeJK).toFixed(
                    0
                  )} J/K ≥ 0 · Carnot Limit 1 − ${state.condenserTempK}/${state.boilerTempK} = ${carnotPct.toFixed(
                    1
                  )}%`}
            </text>
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="In 1824, British engineers tried to squeeze 100% mechanical work out of coal heat by polishing pistons and sealing pipes. If an ideal steam engine has ZERO friction, what limits its efficiency?"
            choices={CARNOT_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#7C3AED"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="carnot-controls">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="carnot-th-slider">Hot Boiler Temperature (T_H)</label>
                  <span className="font-mono tabular-nums text-red-600 dark:text-red-400">
                    {`${state.boilerTempK} K (${state.boilerTempK - 273} °C)`}
                  </span>
                </div>
                <input
                  id="carnot-th-slider"
                  type="range"
                  min={400}
                  max={900}
                  step={10}
                  value={boilerTempK}
                  onChange={(e) => setBoilerTempK(Number(e.target.value))}
                  className="mt-1 w-full accent-red-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="carnot-tc-slider">Cold Condenser Temperature (T_C)</label>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-300">
                    {`${state.condenserTempK} K (${state.condenserTempK - 273} °C)`}
                  </span>
                </div>
                <input
                  id="carnot-tc-slider"
                  type="range"
                  min={250}
                  max={Math.max(260, boilerTempK - 50)}
                  step={10}
                  value={safeTc}
                  onChange={(e) => setCondenserTempK(Number(e.target.value))}
                  className="mt-1 w-full accent-sky-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBoilerTempK(450);
                    setCondenserTempK(300);
                    setEngineMode('cornish-1824');
                  }}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  1824 High-Pressure Steam (450 K)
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
                Carnot saw why British high-pressure boilers beat French low-pressure engines:
                raising <code className="font-mono font-semibold">T_H</code> widens the Kelvin
                ratio <code className="font-mono font-semibold">1 − T_C / T_H</code>, whereas{' '}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  100% efficiency
                </strong>{' '}
                would require an unattainable{' '}
                <code className="font-mono font-semibold">T_C = 0 K</code>!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. JOHN HARRISON & THE MARINE CHRONOMETER (Δλ = 15°/hr · Δt)
// ============================================================================

function formatClockHours(hoursFloat: number): string {
  const norm = ((hoursFloat % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.round((norm - hh) * 60) % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} GMT`;
}

function formatLongitude(lonDeg: number): string {
  if (Math.abs(lonDeg) < 0.05) return '0.0° (Greenwich)';
  const dir = lonDeg < 0 ? 'W' : 'E';
  return `${Math.abs(lonDeg).toFixed(1)}° ${dir}`;
}

const HarrisonChronometerBench: React.FC<{ config: PhysicsHistoricalLabConfig }> = ({
  config,
}) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [rollDeg, setRollDeg] = useState<number>(config.initialRollDeg ?? 14);
  // Default 17.12 GMT (17:07 GMT) at local noon = ~76.8° W (Port Royal, Jamaica!)
  const [localNoonGmtHours, setLocalNoonGmtHours] = useState<number>(
    config.initialLocalNoonGmtHours ?? 17.0
  );
  const [mechanism, setMechanism] = useState<ChronometerMechanism>('harrison-h4');

  const state = evaluateHarrisonChronometer(rollDeg, localNoonGmtHours, mechanism, 81);

  // Map longitude [-120..+60] onto Atlantic ocean bar [x = 186 .. 404]
  const mapLonToX = (lon: number) => {
    const clamped = Math.min(60, Math.max(-120, lon));
    return 186 + ((clamped + 120) / 180) * 218;
  };
  const greenwichX = mapLonToX(0);
  const trueShipX = mapLonToX(state.trueLongitudeDeg);
  const measuredShipX = mapLonToX(state.measuredLongitudeDeg);

  const resetLab = () => {
    setRollDeg(config.initialRollDeg ?? 14);
    setLocalNoonGmtHours(config.initialLocalNoonGmtHours ?? 17.0);
    setMechanism('harrison-h4');
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="harrison-chronometer-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            1761 HMS Deptford Jamaica Trial (81 Days at Sea) · 15°/hr Rotational Longitude
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`Local Noon at ${formatClockHours(state.localNoonGmtHours)} → True ${formatLongitude(
              state.trueLongitudeDeg
            )} · 81-Day Error: ${state.nauticalMileErrorAtTropicalLat.toFixed(1)} nmi`}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setMechanism('harrison-h4')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              mechanism === 'harrison-h4'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#1E2530] dark:text-emerald-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Harrison H4 Spring Watch
          </button>
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setMechanism('gravity-pendulum')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              mechanism === 'gravity-pendulum'
                ? 'bg-white text-red-700 shadow-xs dark:bg-[#1E2530] dark:text-red-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Gravity Pendulum Clock
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Pitching Clock + Ocean Longitude Chart */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 432 224"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Comparison of pitching ship chronometer oscillator and 15 degrees per hour Atlantic longitude map"
          >
            {/* Left Panel: Tilted Ship Cabin Oscillator */}
            <rect
              x={12}
              y={16}
              width={154}
              height={176}
              rx={10}
              fill="rgba(124, 58, 237, 0.05)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={89}
              y={34}
              textAnchor="middle"
              className="fill-zinc-800 dark:fill-zinc-200 text-[10px] font-bold"
            >
              {`Pitching Cabin (Roll ${state.rollAngleDeg}°)`}
            </text>

            {/* Tilted cabin frame */}
            <g transform={`translate(89, 104) rotate(${state.rollAngleDeg})`}>
              <rect
                x={-44}
                y={-46}
                width={88}
                height={88}
                rx={8}
                fill="none"
                stroke="#64748B"
                strokeWidth={1.6}
                strokeDasharray="3 2"
              />
              {mechanism === 'harrison-h4' ? (
                <>
                  {/* H4 Symmetric Balance Wheel + Spiral Hooke Spring */}
                  <circle
                    cx={0}
                    cy={0}
                    r={26}
                    fill="rgba(5, 150, 105, 0.12)"
                    stroke="#059669"
                    strokeWidth={2.5}
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={11}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth={1.8}
                  />
                  <line x1={-26} y1={0} x2={26} y2={0} stroke="#059669" strokeWidth={2} />
                  <line x1={0} y1={-26} x2={0} y2={26} stroke="#059669" strokeWidth={2} />
                </>
              ) : (
                <>
                  {/* Gravity Pendulum Bob pulled toward true vertical instead of tilted clock axis! */}
                  <circle cx={0} cy={-34} r={3.5} fill="#475569" />
                  <line
                    x1={0}
                    y1={-34}
                    x2={Math.sin((-state.rollAngleDeg * Math.PI) / 180) * 56}
                    y2={-34 + Math.cos((-state.rollAngleDeg * Math.PI) / 180) * 56}
                    stroke="#DC2626"
                    strokeWidth={2.4}
                  />
                  <circle
                    cx={Math.sin((-state.rollAngleDeg * Math.PI) / 180) * 56}
                    cy={-34 + Math.cos((-state.rollAngleDeg * Math.PI) / 180) * 56}
                    r={9}
                    fill="#DC2626"
                  />
                </>
              )}
            </g>

            <text
              x={89}
              y={170}
              textAnchor="middle"
              className={`font-mono text-[10px] font-bold ${
                mechanism === 'harrison-h4'
                  ? 'fill-emerald-700 dark:fill-emerald-400'
                  : 'fill-red-600 dark:fill-red-400'
              }`}
            >
              {mechanism === 'harrison-h4'
                ? `T = 2π√(I/κ) (No g!)`
                : `T = 2π√(L/g_eff) (Fails!)`}
            </text>
            <text
              x={89}
              y={184}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[9.5px]"
            >
              {`Drift: ${state.dailyClockDriftSec.toFixed(2)} s/day`}
            </text>

            {/* Right Panel: Atlantic 15°/hr Longitude Track */}
            <rect
              x={174}
              y={16}
              width={246}
              height={176}
              rx={10}
              fill="rgba(2, 132, 199, 0.07)"
              stroke="#93C5FD"
              strokeWidth={1.2}
            />
            <text
              x={297}
              y={34}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[10.5px] font-bold"
            >
              15° Rotation Per Hour (Δλ = 15° × Δt)
            </text>

            {/* Ocean Meridian Gridlines */}
            {[-90, -60, -30, 0, 30].map((lon) => {
              const x = mapLonToX(lon);
              return (
                <g key={lon}>
                  <line
                    x1={x}
                    y1={50}
                    x2={x}
                    y2={148}
                    stroke={lon === 0 ? '#2563EB' : '#CBD5E1'}
                    strokeWidth={lon === 0 ? 1.8 : 1}
                    strokeDasharray={lon === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={x}
                    y={161}
                    textAnchor="middle"
                    className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.8px]"
                  >
                    {lon === 0 ? '0° GMT' : lon < 0 ? `${Math.abs(lon)}°W` : `${lon}°E`}
                  </text>
                </g>
              );
            })}

            {/* Ocean Horizon Line */}
            <line x1={186} y1={104} x2={404} y2={104} stroke="#0284C7" strokeWidth={2} />

            {/* Greenwich Prime Meridian Marker */}
            <circle cx={greenwichX} cy={104} r={4} fill="#2563EB" />

            {/* True Ship Position */}
            <circle cx={trueShipX} cy={104} r={6} fill="#059669" />
            <text
              x={trueShipX}
              y={88}
              textAnchor="middle"
              className="fill-emerald-700 dark:fill-emerald-300 font-mono text-[9.5px] font-bold"
            >
              True Ship
            </text>

            {/* Clock-Estimated Position (diverges wildly with Gravity Pendulum!) */}
            {Math.abs(measuredShipX - trueShipX) > 2 && (
              <>
                <line
                  x1={trueShipX}
                  y1={120}
                  x2={measuredShipX}
                  y2={120}
                  stroke="#DC2626"
                  strokeWidth={2.2}
                />
                <circle cx={measuredShipX} cy={104} r={5.5} fill="#DC2626" />
                <text
                  x={measuredShipX}
                  y={136}
                  textAnchor="middle"
                  className="fill-red-600 dark:fill-red-400 font-mono text-[9px] font-bold"
                >
                  Clock Fix!
                </text>
              </>
            )}

            {/* Verdict Readout */}
            <text
              x={297}
              y={182}
              textAnchor="middle"
              className={`font-mono text-[9.2px] font-bold ${
                state.navigationVerdict === 'safe-harbor'
                  ? 'fill-emerald-700 dark:fill-emerald-400'
                  : 'fill-red-600 dark:fill-red-400'
              }`}
            >
              {state.navigationVerdict === 'safe-harbor'
                ? `✓ Safe Landfall (±${state.nauticalMileErrorAtTropicalLat.toFixed(1)} nmi < 30 nmi Prize)`
                : `▲ Wreck Risk! Off by ${state.nauticalMileErrorAtTropicalLat.toFixed(0)} nmi (> 30 nmi)`}
            </text>

            <text
              x={14}
              y={213}
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[10px]"
            >
              {`81-Day Drift = ${state.totalVoyageDriftSec.toFixed(1)} s → ${state.longitudeErrorDeg.toFixed(
                2
              )}° Longitude Error`}
            </text>
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="Earth spins 360° eastward every 24 hours (15°/hr). At the exact instant your sextant sees the Sun peak at local 12:00 noon, your Greenwich watch reads 17:00 GMT (5:00 PM). Where is your ship?"
            choices={HARRISON_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#7C3AED"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="harrison-controls">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="harrison-gmt-slider">
                    Greenwich Watch Reading at Local Noon
                  </label>
                  <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                    {`${formatClockHours(state.localNoonGmtHours)} (${formatLongitude(
                      state.trueLongitudeDeg
                    )})`}
                  </span>
                </div>
                <input
                  id="harrison-gmt-slider"
                  type="range"
                  min={8}
                  max={20}
                  step={0.25}
                  value={localNoonGmtHours}
                  onChange={(e) => setLocalNoonGmtHours(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="harrison-roll-slider">Atlantic Storm Hull Roll Angle</label>
                  <span className="font-mono tabular-nums text-violet-700 dark:text-violet-300">
                    {`±${state.rollAngleDeg}° Roll`}
                  </span>
                </div>
                <input
                  id="harrison-roll-slider"
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={rollDeg}
                  onChange={(e) => setRollDeg(Number(e.target.value))}
                  className="mt-1 w-full accent-violet-600"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLocalNoonGmtHours(17.12);
                    setRollDeg(15);
                    setMechanism('harrison-h4');
                  }}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  Port Royal Jamaica (76.8° W)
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
                Switch between <strong className="font-semibold">Harrison H4</strong> and{' '}
                <strong className="font-semibold">Gravity Pendulum</strong>: a spiral Hooke’s-law
                balance spring (<code className="font-mono font-semibold">T = 2π√(I/κ)</code>)
                ignores gravity surges completely, winning the £20,000 Longitude Prize with just{' '}
                <code className="font-mono font-semibold">5.1 s</code> error after 81 days!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. LISE MEITNER & NUCLEAR FISSION (1938): Liquid-Drop Scission & E = Δm·c²
// ============================================================================

const MeitnerFissionBench: React.FC<{ config: PhysicsHistoricalLabConfig }> = ({
  config,
}) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [nuclide, setNuclide] = useState<FissionNuclideId>('U235-slow-n');
  const [alpha, setAlpha] = useState<number>(config.initialDeformation ?? 0.78);

  const state = evaluateMeitnerLiquidDropFission(nuclide, alpha);

  // Use clear nuclide-appropriate vertical scale so U-235's 5.7 MeV hill & downhill neck-thinning
  // slope are unmistakably legible, while Fe-56's towering 42 MeV stability bowl stands in contrast.
  const isIron = nuclide === 'Fe56';
  const zeroY = isIron ? 138 : 112;
  const scaleY = isIron ? 1.8 : 4.0;
  const clampMinMeV = isIron ? -5 : -11.5;
  const clampMaxMeV = isIron ? 44 : 9.5;

  const mapEnergyToY = (mev: number) => {
    const clamped = Math.max(clampMinMeV, Math.min(clampMaxMeV, mev));
    return zeroY - clamped * scaleY;
  };

  // Build potential energy curve points across α ∈ [0 .. 1]
  const curvePts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = i / 40;
    const pt = evaluateMeitnerLiquidDropFission(nuclide, a);
    const sx = 238 + a * 166;
    const sy = mapEnergyToY(pt.netBarrierPotentialMeV);
    curvePts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
  }

  const markerX = 238 + state.deformationAlpha * 166;
  const markerY = mapEnergyToY(state.netBarrierPotentialMeV);
  const excitationY = mapEnergyToY(state.excitationMeV);
  const peakX = 238 + state.saddleAlpha * 166;
  const peakY = mapEnergyToY(state.fissionBarrierMeV);
  const scissionX = 238 + state.scissionAlpha * 166;

  // Physical liquid-drop elongation stops at the classical turning point when slow-neutron kick < barrier
  const visualAlpha =
    nuclide === 'U238-slow-n'
      ? Math.min(state.deformationAlpha, 0.28)
      : nuclide === 'Fe56'
        ? Math.min(state.deformationAlpha, 0.2)
        : state.deformationAlpha;

  const resetLab = () => {
    setNuclide('U235-slow-n');
    setAlpha(0.78);
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="meitner-fission-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Kungälv Snowy Walk (Dec 1938) · Liquid-Drop Fission vs. Scission &amp; E = Δmc²
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {state.hasScissioned
              ? `²³⁵U + n → ¹⁴¹Ba (56p) + ⁹²Kr (36p) + 3n · Δm = ${state.massDefectU.toFixed(
                  4
                )} u → ${state.releasedEnergyMeV.toFixed(0)} MeV!`
              : isIron
                ? `Iron-56 Control: 26 Protons (Z=26), 56 Nucleons · 42.0 MeV Hill vs. 6.0 MeV Kick`
                : `${state.atomicNumberZ} Protons (Z=${state.atomicNumberZ}), ${state.massNumberA} Nucleons · Peak ${state.fissionBarrierMeV.toFixed(
                    1
                  )} MeV vs. Kick ${state.excitationMeV.toFixed(1)} MeV`}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          {(
            [
              { id: 'U235-slow-n', label: '²³⁵U + Slow n' },
              { id: 'U238-slow-n', label: '²³⁸U + Slow n' },
              { id: 'Fe56', label: '⁵⁶Fe Control (26p)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={!predictionLocked}
              onClick={() => {
                setNuclide(tab.id);
                setAlpha(tab.id === 'U235-slow-n' ? 0.78 : 0.35);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                nuclide === tab.id
                  ? 'bg-white text-violet-700 shadow-xs dark:bg-[#1E2530] dark:text-violet-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Liquid-Drop + Potential Energy Curve Stage */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 432 224"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Liquid-drop nuclear tug-of-war and potential energy versus stretch curve"
          >
            {/* Left Sub-Panel: Liquid-Drop Nucleus Tug-of-War */}
            <rect
              x={12}
              y={16}
              width={204}
              height={176}
              rx={10}
              fill="rgba(124, 58, 237, 0.05)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={114}
              y={32}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-bold"
            >
              Liquid-Drop Tug-of-War
            </text>
            <text
              x={114}
              y={47}
              textAnchor="middle"
              className="fill-violet-700 dark:fill-violet-300 font-mono text-[8.6px] font-semibold"
            >
              {state.hasScissioned
                ? '92 Protons Conserved: 56p + 36p'
                : `${state.atomicNumberZ} Protons (Z=${state.atomicNumberZ}) · ${state.massNumberA} Nucleons`}
            </text>

            {state.hasScissioned ? (
              /* Scissioned Barium-141 (56p) + Krypton-92 (36p) + 3 fast neutrons flying apart! */
              <g>
                <circle
                  cx={68 - (state.deformationAlpha - state.scissionAlpha) * 42}
                  cy={104}
                  r={24}
                  fill="rgba(220, 38, 38, 0.18)"
                  stroke="#DC2626"
                  strokeWidth={2.2}
                />
                <text
                  x={68 - (state.deformationAlpha - state.scissionAlpha) * 42}
                  y={102}
                  textAnchor="middle"
                  className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[10px] font-bold"
                >
                  ¹⁴¹Ba
                </text>
                <text
                  x={68 - (state.deformationAlpha - state.scissionAlpha) * 42}
                  y={114}
                  textAnchor="middle"
                  className="fill-red-700 dark:fill-red-300 font-mono text-[8.2px] font-semibold"
                >
                  56p
                </text>

                <circle
                  cx={160 + (state.deformationAlpha - state.scissionAlpha) * 42}
                  cy={104}
                  r={20}
                  fill="rgba(37, 99, 235, 0.18)"
                  stroke="#2563EB"
                  strokeWidth={2.2}
                />
                <text
                  x={160 + (state.deformationAlpha - state.scissionAlpha) * 42}
                  y={102}
                  textAnchor="middle"
                  className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.6px] font-bold"
                >
                  ⁹²Kr
                </text>
                <text
                  x={160 + (state.deformationAlpha - state.scissionAlpha) * 42}
                  y={114}
                  textAnchor="middle"
                  className="fill-blue-700 dark:fill-blue-300 font-mono text-[8px] font-semibold"
                >
                  36p
                </text>

                {/* 3 emitted chain-reaction neutrons */}
                {[-20, 0, 20].map((dy, idx) => (
                  <circle key={idx} cx={114} cy={104 + dy} r={3.5} fill="#D97706" />
                ))}
              </g>
            ) : (
              /* Peanut / Ellipsoid Stretching Liquid Drop */
              <g>
                {visualAlpha < 0.25 ? (
                  <ellipse
                    cx={114}
                    cy={104}
                    rx={30 + visualAlpha * 38}
                    ry={29 - visualAlpha * 15}
                    fill="rgba(124, 58, 237, 0.18)"
                    stroke="#7C3AED"
                    strokeWidth={2.4}
                  />
                ) : (
                  <path
                    d={`M ${114 - 24 - visualAlpha * 28} 104
                        C ${114 - 24 - visualAlpha * 28} 76, ${114 - 12} ${
                      80 + visualAlpha * 18
                    }, 114 ${88 + visualAlpha * 17}
                        C ${114 + 12} ${80 + visualAlpha * 18}, ${
                      114 + 24 + visualAlpha * 28
                    } 76, ${114 + 24 + visualAlpha * 28} 104
                        C ${114 + 24 + visualAlpha * 28} 132, ${114 + 12} ${
                      128 - visualAlpha * 18
                    }, 114 ${120 - visualAlpha * 17}
                        C ${114 - 12} ${128 - visualAlpha * 18}, ${
                      114 - 24 + 0 - visualAlpha * 28
                    } 132, ${114 - 24 - visualAlpha * 28} 104 Z`}
                    fill="rgba(124, 58, 237, 0.18)"
                    stroke="#7C3AED"
                    strokeWidth={2.4}
                  />
                )}

                {visualAlpha < 0.35 ? (
                  <text
                    x={114}
                    y={108}
                    textAnchor="middle"
                    className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.6px] font-bold"
                  >
                    {isIron
                      ? '⁵⁶Fe (26p)'
                      : nuclide === 'U238-slow-n'
                        ? '²³⁹U* (92p)'
                        : '²³⁶U* (92p)'}
                  </text>
                ) : (
                  /* Two separated proton-rich lobes pushing apart across the thinning waist */
                  <g>
                    <text
                      x={88}
                      y={107}
                      textAnchor="middle"
                      className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[8.5px] font-bold"
                    >
                      ←46p
                    </text>
                    <text
                      x={140}
                      y={107}
                      textAnchor="middle"
                      className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[8.5px] font-bold"
                    >
                      46p→
                    </text>
                  </g>
                )}
              </g>
            )}

            <text
              x={114}
              y={158}
              textAnchor="middle"
              className={`font-mono text-[8.9px] font-bold ${
                state.hasScissioned
                  ? 'fill-amber-700 dark:fill-amber-400'
                  : 'fill-zinc-700 dark:fill-zinc-300'
              }`}
            >
              {state.dropForceSummary}
            </text>

            <text
              x={114}
              y={177}
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[8.5px]"
            >
              {state.hasScissioned
                ? `${state.massBeforeU.toFixed(3)} → ${state.massAfterU.toFixed(3)} u (−${state.massDefectU.toFixed(3)} u)`
                : nuclide === 'U235-slow-n'
                  ? `Unsplit ²³⁶U* mass: ${state.massBeforeU.toFixed(3)} u`
                  : `Mass unchanged: ${state.massBeforeU.toFixed(3)} u`}
            </text>

            {/* Right Sub-Panel: Potential Energy Curve V(α) with Peak & Scission Landmarks */}
            <rect
              x={224}
              y={16}
              width={196}
              height={176}
              rx={10}
              fill="rgba(37, 99, 235, 0.05)"
              stroke="#CBD5E1"
              strokeWidth={1.2}
            />
            <text
              x={322}
              y={32}
              textAnchor="middle"
              className="fill-zinc-900 dark:fill-zinc-100 text-[9.8px] font-bold"
            >
              Potential Energy vs. Stretch (α)
            </text>

            {/* Zero baseline */}
            <line x1={234} y1={zeroY} x2={410} y2={zeroY} stroke="#94A3B8" strokeWidth={1} />

            {/* Barrier Peak & Scission Snap Landmarks */}
            {nuclide === 'U235-slow-n' && (
              <g>
                {/* Barrier Peak (α = 0.45) — Point of No Return */}
                <line
                  x1={peakX}
                  y1={56}
                  x2={peakX}
                  y2={156}
                  stroke="#7C3AED"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  opacity={0.65}
                />
                <circle cx={peakX} cy={peakY} r={3} fill="#7C3AED" />
                <text
                  x={peakX - 4}
                  y={51}
                  textAnchor="middle"
                  className="fill-violet-700 dark:fill-violet-300 font-mono text-[8.2px] font-bold"
                >
                  Peak 5.7 MeV
                </text>

                {/* Scission Line (α = 0.68) — Where Thinning Neck Actually Snaps */}
                <line
                  x1={scissionX}
                  y1={68}
                  x2={scissionX}
                  y2={158}
                  stroke="#DC2626"
                  strokeWidth={1.2}
                  strokeDasharray="3 2"
                />
                <text
                  x={383}
                  y={64}
                  textAnchor="middle"
                  className="fill-red-700 dark:fill-red-400 font-mono text-[8px] font-bold"
                >
                  Neck Snaps
                </text>
                <text
                  x={383}
                  y={73}
                  textAnchor="middle"
                  className="fill-red-700 dark:fill-red-400 font-mono text-[7.8px] font-semibold"
                >
                  (Scission)
                </text>
              </g>
            )}

            {nuclide === 'U238-slow-n' && (
              <g>
                <line
                  x1={peakX}
                  y1={56}
                  x2={peakX}
                  y2={152}
                  stroke="#7C3AED"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  opacity={0.65}
                />
                <circle cx={peakX} cy={peakY} r={3} fill="#7C3AED" />
                <text
                  x={peakX}
                  y={51}
                  textAnchor="middle"
                  className="fill-violet-700 dark:fill-violet-300 font-mono text-[8.2px] font-bold"
                >
                  Peak 6.2 MeV
                </text>
              </g>
            )}

            {isIron && (
              <text
                x={356}
                y={58}
                textAnchor="middle"
                className="fill-violet-700 dark:fill-violet-300 font-mono text-[8.6px] font-bold"
              >
                42 MeV Hill!
              </text>
            )}

            {/* Neutron Excitation Line */}
            <line
              x1={234}
              y1={excitationY}
              x2={410}
              y2={excitationY}
              stroke="#059669"
              strokeWidth={1.5}
              strokeDasharray="4 2"
            />
            <text
              x={236}
              y={nuclide === 'U238-slow-n' ? excitationY + 10 : excitationY - 4}
              className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[8.2px] font-bold"
            >
              {`Kick ${state.excitationMeV.toFixed(1)} MeV`}
            </text>

            {/* Potential Energy Polyline */}
            <polyline
              fill="none"
              stroke="#7C3AED"
              strokeWidth={2.4}
              points={curvePts.join(' ')}
            />

            {/* Current Deformation Marker */}
            <circle cx={markerX} cy={markerY} r={4.8} fill="#DC2626" />

            <text
              x={322}
              y={177}
              textAnchor="middle"
              className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[8.3px] font-semibold"
            >
              {nuclide === 'U235-slow-n'
                ? 'Uphill → Peak → Neck Thins → Snap'
                : nuclide === 'U238-slow-n'
                  ? 'Kick 4.8 < Peak 6.2 MeV (Blocked)'
                  : 'Splitting ⁵⁶Fe COSTS huge energy!'}
            </text>

            {/* Full-Width Centered Live Stage Summary */}
            <text
              x={216}
              y={213}
              textAnchor="middle"
              className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9.2px] font-semibold"
            >
              {state.liveStageCaption}
            </text>
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="In Dec 1938 Berlin, Otto Hahn bombarded Uranium (Z = 92 positive protons) with gentle slow neutrons and bafflingly found Barium (Z = 56 protons)—nearly half of Uranium! How could one slow neutron split a giant nucleus?"
            choices={MEITNER_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#7C3AED"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="meitner-controls">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="meitner-stretch-slider" className="whitespace-nowrap">
                    Neck Stretch (α)
                  </label>
                  <span className="font-mono tabular-nums text-violet-700 dark:text-violet-300 whitespace-nowrap">
                    {state.phaseBadgeLabel}
                  </span>
                </div>
                <input
                  id="meitner-stretch-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={alpha}
                  onChange={(e) => setAlpha(Number(e.target.value))}
                  className="mt-1 w-full accent-violet-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNuclide('U235-slow-n');
                    setAlpha(0.82);
                  }}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  Snap ²³⁵U Neck (Scission)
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
                {nuclide === 'U235-slow-n' ? (
                  <>
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Fission vs. Scission:
                    </strong>{' '}
                    <strong>Fission</strong> is the whole split; <strong>scission</strong> (
                    <code className="font-mono font-semibold">α = 0.68</code>) is the neck-snap{' '}
                    <em>after</em> crossing the <code className="font-mono font-semibold">5.7 MeV</code>{' '}
                    peak (<code className="font-mono font-semibold">α = 0.45</code>) as 92-proton push
                    rolls downhill! All{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      92 protons (56 + 36)
                    </strong>{' '}
                    survive; <code className="font-mono font-semibold">Δm = 0.215 u</code> →{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">200 MeV</strong>.
                  </>
                ) : nuclide === 'U238-slow-n' ? (
                  <>
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Why ²³⁸U Needs Fast Neutrons:
                    </strong>{' '}
                    Both isotopes hold{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      92 protons (Z = 92)
                    </strong>
                    , but a slow neutron gives ²³⁸U only{' '}
                    <code className="font-mono font-semibold">4.8 MeV</code>—stuck below its{' '}
                    <code className="font-mono font-semibold">6.2 MeV</code> barrier peak, so surface
                    tension pulls the drop back!
                  </>
                ) : (
                  <>
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      Why Iron-56 (Z = 26) Is Our Control:
                    </strong>{' '}
                    With only{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      26 protons
                    </strong>{' '}
                    at peak nuclear stability, stretching climbs a steep{' '}
                    <code className="font-mono font-semibold">42 MeV</code> hill—showing by contrast why
                    only giant 92-proton nuclei teeter near fission!
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
