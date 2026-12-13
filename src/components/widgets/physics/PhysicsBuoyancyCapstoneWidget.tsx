import React, { useState } from 'react';
import { PhysicsBuoyancyCapstoneConfig } from '../../../types/curriculum';
import {
  FRESH_WATER_DENSITY,
  SEAWATER_DENSITY,
  evaluateHullBuoyancy,
  evaluateDualHullChallenge,
} from '../../../engine/physicsCourseSimulations';
import {
  Anchor,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Waves,
  Scale,
} from 'lucide-react';

interface Props {
  config: PhysicsBuoyancyCapstoneConfig;
}

export const PhysicsBuoyancyCapstoneWidget: React.FC<Props> = ({ config }) => {
  const hullLengthM = config.hullLengthM ?? 2.0;
  const hullHeightM = config.hullHeightM ?? 0.8;
  const hullShellMassKg = config.hullShellMassKg ?? 40;
  const minFreeboardM = config.minFreeboardM ?? 0.25;

  const [activeTab, setActiveTab] = useState<'design-test' | 'dual-hull'>(
    config.initialTab ?? 'design-test'
  );

  // Tab 1: Design, Predict Waterline & Test Hull
  const [widthM, setWidthM] = useState<number>(config.initialWidthM ?? 1.0);
  const [payloadKg, setPayloadKg] = useState<number>(config.initialPayloadKg ?? 760);
  const [predictedDraftM, setPredictedDraftM] = useState<number>(0.35);
  const [tested, setTested] = useState<boolean>(false);
  const [useSeawater, setUseSeawater] = useState<boolean>(false);

  // Tab 2: Equal-Mass Dual-Hull Challenge
  const [widthA, setWidthA] = useState<number>(0.6);
  const [payloadA, setPayloadA] = useState<number>(200);
  const [widthB, setWidthB] = useState<number>(1.2);
  const [payloadB, setPayloadB] = useState<number>(200);

  const rho = useSeawater ? SEAWATER_DENSITY : FRESH_WATER_DENSITY;

  const designRes = evaluateHullBuoyancy({
    hullLengthM,
    hullWidthM: widthM,
    hullHeightM,
    hullShellMassKg,
    payloadMassKg: payloadKg,
    minFreeboardM,
    fluidDensityKgM3: rho,
  });

  const dualRes = evaluateDualHullChallenge(
    {
      hullLengthM,
      hullWidthM: widthA,
      hullHeightM,
      hullShellMassKg,
      payloadMassKg: payloadA,
      minFreeboardM,
      fluidDensityKgM3: FRESH_WATER_DENSITY,
    },
    {
      hullLengthM,
      hullWidthM: widthB,
      hullHeightM,
      hullShellMassKg,
      payloadMassKg: payloadB,
      minFreeboardM,
      fluidDensityKgM3: FRESH_WATER_DENSITY,
    }
  );

  const predErrorM = Math.abs(predictedDraftM - designRes.draftM);

  const renderTankSvg = (
    label: string,
    wM: number,
    res: ReturnType<typeof evaluateHullBuoyancy>,
    predDraft?: number
  ) => {
    const waterY = 92;
    const pxPerM = 95;
    const hullPxH = hullHeightM * pxPerM;
    const hullPxW = Math.max(44, Math.min(148, wM * 74));
    const draftPx = res.draftM * pxPerM;
    const hullTopY = res.floats ? waterY - (hullPxH - draftPx) : waterY + 14;
    const cx = 110;

    return (
      <svg viewBox="0 0 220 170" className="h-28 w-full rounded-lg bg-sky-50/70 sm:h-36 dark:bg-[#0B1420]" role="img" aria-label={`${label} buoyancy cross-section`}>
        {/* Water fill */}
        <rect x="0" y={waterY} width="220" height={170 - waterY} fill="#0284C7" fillOpacity="0.22" />
        <line x1="0" y1={waterY} x2="220" y2={waterY} stroke="#0284C7" strokeWidth="2" strokeDasharray="5 3" />

        {/* Minimum freeboard marker line above water */}
        <line
          x1="4"
          y1={waterY - minFreeboardM * pxPerM}
          x2="216"
          y2={waterY - minFreeboardM * pxPerM}
          stroke="#10B981"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        {/* Corner legend clear of all hull widths */}
        <line x1="6" y1="11" x2="18" y2="11" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="21" y="14" className="fill-emerald-700 dark:fill-emerald-400 text-[7.5px] font-mono font-semibold">
          Min +{minFreeboardM.toFixed(2)}m
        </text>

        {/* Hull body */}
        <rect
          x={cx - hullPxW / 2}
          y={hullTopY}
          width={hullPxW}
          height={hullPxH}
          rx="4"
          fill={res.meetsDeckSpec ? '#4F46E5' : res.floats ? '#D97706' : '#E11D48'}
          fillOpacity="0.90"
          stroke="#1E293B"
          strokeWidth="1.8"
        />

        {/* Instrument mast on deck */}
        <line x1={cx} y1={hullTopY} x2={cx} y2={hullTopY - 12} stroke="#334155" strokeWidth="2" />
        <circle cx={cx} cy={hullTopY - 14} r="3.5" fill="#F59E0B" />

        {/* Predicted waterline marker if provided */}
        {predDraft !== undefined && (
          <line
            x1={cx - hullPxW / 2 - 8}
            y1={hullTopY + hullPxH - predDraft * pxPerM}
            x2={cx + hullPxW / 2 + 8}
            y2={hullTopY + hullPxH - predDraft * pxPerM}
            stroke="#F59E0B"
            strokeWidth="2.5"
          />
        )}

        <text x={cx} y={hullTopY + 17} textAnchor="middle" className="fill-white text-[9px] font-mono font-bold">
          {res.totalMassKg} kg
        </text>
        <text x={cx} y={hullTopY + 29} textAnchor="middle" className="fill-white/90 text-[8px] font-mono">
          W={wM.toFixed(2)}m
        </text>

        {/* Force Arrows positioned cleanly below hull text: Weight Down (rose) & Buoyancy Up (emerald) */}
        <line x1={cx - 10} y1={hullTopY + 42} x2={cx - 10} y2={hullTopY + 62} stroke="#FB7185" strokeWidth="2.5" />
        <line x1={cx + 10} y1={hullTopY + 62} x2={cx + 10} y2={hullTopY + 42} stroke="#34D399" strokeWidth="2.5" />

        {/* Bottom caption */}
        <text x="110" y="162" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono font-bold">
          Draft d={res.draftM.toFixed(2)}m · V={Math.round(res.displacedVolumeM3 * 1000)} L
        </text>
      </svg>
    );
  };

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-buoyancy-capstone"
    >
      {/* Top Tabs */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-100 pb-2 sm:mb-3 dark:border-[#242B37]">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('design-test')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'design-test'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#212836] dark:text-slate-300'
            }`}
            data-testid="tab-buoyancy-design"
          >
            1. Design &amp; Predict
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dual-hull')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'dual-hull'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#212836] dark:text-slate-300'
            }`}
            data-testid="tab-buoyancy-dual"
          >
            2. Dual-Hull Challenge
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setWidthM(config.initialWidthM ?? 1.0);
            setPayloadKg(config.initialPayloadKg ?? 760);
            setPredictedDraftM(0.35);
            setTested(false);
            setUseSeawater(false);
            setWidthA(0.6);
            setPayloadA(200);
            setWidthB(1.2);
            setPayloadB(200);
          }}
          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-[#212836] dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {activeTab === 'design-test' ? (
        <div>
          <div className="mb-2.5 grid gap-2.5 sm:grid-cols-2">
            {/* Design Controls */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs sm:space-y-2.5 sm:p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
              <div className="font-bold text-slate-800 dark:text-slate-100">
                Hull Spec: L = {hullLengthM.toFixed(1)} m · H = {hullHeightM.toFixed(2)} m · Shell = {hullShellMassKg} kg
              </div>

              <div>
                <div className="mb-1 flex justify-between">
                  <label htmlFor="hull-width">Hull Width (W)</label>
                  <span className="font-mono font-bold text-violet-700 dark:text-violet-300">{widthM.toFixed(2)} m</span>
                </div>
                <input
                  id="hull-width"
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.1}
                  value={widthM}
                  onChange={(e) => {
                    setWidthM(Number(e.target.value));
                    setTested(false);
                  }}
                  className="w-full accent-violet-600"
                  data-testid="hull-width-slider"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between">
                  <label htmlFor="hull-payload">Instrument Payload</label>
                  <span className="font-mono font-bold text-violet-700 dark:text-violet-300">
                    {payloadKg} kg (Total {designRes.totalMassKg} kg)
                  </span>
                </div>
                <input
                  id="hull-payload"
                  type="range"
                  min={40}
                  max={1200}
                  step={20}
                  value={payloadKg}
                  onChange={(e) => {
                    setPayloadKg(Number(e.target.value));
                    setTested(false);
                  }}
                  className="w-full accent-violet-600"
                  data-testid="hull-payload-slider"
                />
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 dark:border-amber-800/50 dark:bg-amber-950/30">
                <div className="mb-1 flex justify-between font-semibold text-amber-950 dark:text-amber-200">
                  <label htmlFor="pred-waterline">Predict Submerged Depth (d)</label>
                  <span className="font-mono">{predictedDraftM.toFixed(2)} m</span>
                </div>
                <input
                  id="pred-waterline"
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.05}
                  value={predictedDraftM}
                  onChange={(e) => setPredictedDraftM(Number(e.target.value))}
                  className="w-full accent-amber-600"
                  data-testid="predict-waterline-slider"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTested(true)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700"
                  data-testid="test-hull-btn"
                >
                  <Anchor className="h-3.5 w-3.5" /> Test Hull in Water
                </button>
                <button
                  type="button"
                  onClick={() => setUseSeawater((s) => !s)}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-2 text-[11px] font-semibold text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200"
                  data-testid="toggle-water-density"
                >
                  <Waves className="h-3.5 w-3.5" />
                  {useSeawater ? 'Seawater (1025)' : 'Fresh (1000)'}
                </button>
              </div>
            </div>

            {/* Live Tank Visual + Readouts */}
            <div className="flex flex-col justify-between space-y-2.5">
              {renderTankSvg('Field Station Hull', widthM, designRes, predictedDraftM)}
              <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-[#2C3546] dark:bg-[#0E1117]">
                  <div className="text-[10px] text-slate-500">Submerged d</div>
                  <div className="font-bold text-slate-900 dark:text-slate-100" data-testid="buoyancy-draft">
                    {tested ? `${designRes.draftM.toFixed(2)} m` : 'Test to see'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-[#2C3546] dark:bg-[#0E1117]">
                  <div className="text-[10px] text-slate-500">Deck Freeboard</div>
                  <div
                    className={`font-bold ${designRes.meetsDeckSpec ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}
                    data-testid="buoyancy-freeboard"
                  >
                    {tested ? `${designRes.freeboardM.toFixed(2)} m` : '—'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-[#2C3546] dark:bg-[#0E1117]">
                  <div className="text-[10px] text-slate-500">Displaced V</div>
                  <div className="font-bold text-violet-700 dark:text-violet-300" data-testid="buoyancy-vol">
                    {tested ? `${Math.round(designRes.displacedVolumeM3 * 1000)} L` : '—'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
              tested && designRes.meetsDeckSpec
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                : tested
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700/50 dark:bg-rose-950/30 dark:text-rose-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-300'
            }`}
            data-testid="buoyancy-verdict"
          >
            {tested && designRes.meetsDeckSpec ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
            <span>
              {!tested ? (
                <>
                  <strong>Predict First:</strong> Calculate <code>d = M / (ρ·L·W)</code>, move the amber prediction line, then click <strong>Test Hull in Water</strong>. Spec requires deck freeboard ≥ <strong>{minFreeboardM.toFixed(2)} m</strong> above fresh water.
                </>
              ) : designRes.meetsDeckSpec ? (
                <>
                  <strong>Safe Freeboard ({designRes.freeboardM.toFixed(2)} m ≥ {minFreeboardM.toFixed(2)} m)!</strong>{' '}
                  Weight ({designRes.weightN} N) equals buoyant force ({designRes.buoyantForceN} N) at submerged depth <strong>{designRes.draftM.toFixed(2)} m</strong>.{' '}
                  {predErrorM <= 0.05 ? 'Your waterline prediction was right on target!' : `Your prediction (${predictedDraftM.toFixed(2)} m) was off by ${predErrorM.toFixed(2)} m.`}
                </>
              ) : (
                <>
                  <strong>{designRes.statusLabel}!</strong> Freeboard is {designRes.freeboardM.toFixed(2)} m (needs ≥ {minFreeboardM.toFixed(2)} m). Widen the hull or reduce instrument payload so the deck rides higher above water.
                </>
              )}
            </span>
          </div>
        </div>
      ) : (
        /* Tab 2: Equal-Mass Dual-Hull Challenge */
        <div>
          <div className="mb-2 rounded-lg border border-violet-200 bg-violet-50/70 p-2 text-xs text-violet-950 dark:border-violet-800/50 dark:bg-violet-950/30 dark:text-violet-200">
            <div className="flex items-center gap-1.5 font-bold">
              <Scale className="h-4 w-4 shrink-0" />
              Build two hulls of EQUAL total mass that float at DIFFERENT depths!
            </div>
          </div>

          <div className="mb-2 grid grid-cols-2 gap-2 sm:gap-3">
            {/* Hull A */}
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs sm:p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-100">
                <span>Hull A (Narrow)</span>
                <span className="font-mono text-violet-700 dark:text-violet-300" data-testid="hull-a-summary">
                  {dualRes.hullA.totalMassKg} kg · d = {dualRes.hullA.draftM.toFixed(2)} m
                </span>
              </div>
              {renderTankSvg('Hull A', widthA, dualRes.hullA)}
              <div>
                <div className="flex justify-between text-[11px]">
                  <label htmlFor="dual-wa">Width A</label>
                  <span className="font-mono">{widthA.toFixed(2)} m</span>
                </div>
                <input
                  id="dual-wa"
                  type="range"
                  min={0.4}
                  max={1.8}
                  step={0.1}
                  value={widthA}
                  onChange={(e) => setWidthA(Number(e.target.value))}
                  className="w-full accent-violet-600"
                  data-testid="dual-width-a"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px]">
                  <label htmlFor="dual-pa">Payload A</label>
                  <span className="font-mono">{payloadA} kg</span>
                </div>
                <input
                  id="dual-pa"
                  type="range"
                  min={60}
                  max={360}
                  step={20}
                  value={payloadA}
                  onChange={(e) => setPayloadA(Number(e.target.value))}
                  className="w-full accent-violet-600"
                  data-testid="dual-payload-a"
                />
              </div>
            </div>

            {/* Hull B */}
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs sm:p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-100">
                <span>Hull B (Wide)</span>
                <span className="font-mono text-violet-700 dark:text-violet-300" data-testid="hull-b-summary">
                  {dualRes.hullB.totalMassKg} kg · d = {dualRes.hullB.draftM.toFixed(2)} m
                </span>
              </div>
              {renderTankSvg('Hull B', widthB, dualRes.hullB)}
              <div>
                <div className="flex justify-between text-[11px]">
                  <label htmlFor="dual-wb">Width B</label>
                  <span className="font-mono">{widthB.toFixed(2)} m</span>
                </div>
                <input
                  id="dual-wb"
                  type="range"
                  min={0.4}
                  max={1.8}
                  step={0.1}
                  value={widthB}
                  onChange={(e) => setWidthB(Number(e.target.value))}
                  className="w-full accent-violet-600"
                  data-testid="dual-width-b"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px]">
                  <label htmlFor="dual-pb">Payload B</label>
                  <span className="font-mono">{payloadB} kg</span>
                </div>
                <input
                  id="dual-pb"
                  type="range"
                  min={60}
                  max={360}
                  step={20}
                  value={payloadB}
                  onChange={(e) => setPayloadB(Number(e.target.value))}
                  className="w-full accent-violet-600"
                  data-testid="dual-payload-b"
                />
              </div>
            </div>
          </div>

          {/* Side-by-side displaced volume proof */}
          <div className="mb-3 grid grid-cols-2 gap-2.5 text-center font-mono text-xs">
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-2.5 dark:border-sky-800/50 dark:bg-sky-950/30">
              <div className="text-[10px] uppercase text-sky-700 dark:text-sky-300">Hull A Displaced Water</div>
              <div className="text-base font-bold text-sky-950 dark:text-sky-100" data-testid="dual-vol-a">
                {Math.round(dualRes.hullA.displacedVolumeM3 * 1000)} L ({dualRes.hullA.displacedVolumeM3.toFixed(3)} m³)
              </div>
            </div>
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-2.5 dark:border-sky-800/50 dark:bg-sky-950/30">
              <div className="text-[10px] uppercase text-sky-700 dark:text-sky-300">Hull B Displaced Water</div>
              <div className="text-base font-bold text-sky-950 dark:text-sky-100" data-testid="dual-vol-b">
                {Math.round(dualRes.hullB.displacedVolumeM3 * 1000)} L ({dualRes.hullB.displacedVolumeM3.toFixed(3)} m³)
              </div>
            </div>
          </div>

          <div
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
              dualRes.challengeSolved
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200'
            }`}
            data-testid="dual-hull-verdict"
          >
            {dualRes.challengeSolved ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
            <span>{dualRes.explanation}</span>
          </div>
        </div>
      )}
    </div>
  );
};
