import React, { useState } from 'react';
import { PhysicsEmAtomsConfig } from '../../../types/curriculum';
import {
  evaluateCoulombForce,
  evaluateSeriesParallelCircuit,
  evaluateInductionVoltage,
  ELEMENT_SPECTRA,
  MYSTERY_STARS,
  checkStarSpectrumMatch,
} from '../../../engine/physicsCourseSimulations';
import { Zap, Magnet, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';

interface Props {
  config: PhysicsEmAtomsConfig;
}

export const PhysicsEmAtomsWidget: React.FC<Props> = ({ config }) => {
  const [q1, setQ1] = useState<number>(config.initialCharge ?? 2);
  const [q2, setQ2] = useState<number>(-2);
  const [distM, setDistM] = useState<number>(1.0);

  const [volts, setVolts] = useState<number>(config.initialVoltage ?? 12);
  const [r1, setR1] = useState<number>(6);
  const [r2, setR2] = useState<number>(6);
  const [topo, setTopo] = useState<'series' | 'parallel'>('series');

  const [turns, setTurns] = useState<number>(50);
  const [magSpeed, setMagSpeed] = useState<number>(2.0);

  const starId = config.mysteryStar ?? 'vega-h';
  const [selectedEls, setSelectedEls] = useState<('H' | 'He' | 'Na' | 'Fe')[]>([]);

  if (config.mode === 'star-spectra') {
    const star = MYSTERY_STARS[starId];
    const match = checkStarSpectrumMatch(starId, selectedEls);
    const mapNm = (nm: number) => 16 + ((nm - 400) / 300) * 348;

    const toggleEl = (id: 'H' | 'He' | 'Na' | 'Fe') => {
      setSelectedEls((prev) =>
        prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
      );
    };

    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-em-atoms"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Sparkles className="h-4 w-4" /> Starlight Spectroscopy Lab · {star.starName}
          </div>
          <span className="font-mono text-[11px] text-slate-500">400 nm (Violet) → 700 nm (Red)</span>
        </div>

        {/* Mystery Star Absorption Spectrum Bar */}
        <div className="mb-3 rounded-xl bg-slate-950 p-3 text-white">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Observed Starlight Absorption Spectrum (Dark Gaps = Elements Absorbing Photons)
          </div>
          <svg viewBox="0 0 380 54" className="h-14 w-full" role="img" aria-label="Continuous rainbow spectrum with dark atomic absorption lines">
            <defs>
              <linearGradient id="visibleRainbow" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6D28D9" />
                <stop offset="22%" stopColor="#2563EB" />
                <stop offset="45%" stopColor="#06B6D4" />
                <stop offset="62%" stopColor="#22C55E" />
                <stop offset="78%" stopColor="#EAB308" />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
            </defs>
            <rect x="16" y="8" width="348" height="28" rx="4" fill="url(#visibleRainbow)" />
            {star.darkLinesNm.map((nm) => (
              <line key={nm} x1={mapNm(nm)} y1="8" x2={mapNm(nm)} y2="36" stroke="#090D16" strokeWidth="3" />
            ))}
            {[400, 500, 600, 700].map((nm) => (
              <text key={nm} x={mapNm(nm)} y="49" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                {nm}nm
              </text>
            ))}
          </svg>
        </div>

        {/* Element Fingerprints Selector */}
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          {ELEMENT_SPECTRA.map((el) => {
            const active = selectedEls.includes(el.id);
            return (
              <button
                key={el.id}
                type="button"
                onClick={() => toggleEl(el.id)}
                className={`rounded-lg border p-2.5 text-left transition-colors ${
                  active
                    ? 'border-violet-600 bg-violet-50 dark:border-violet-400 dark:bg-violet-950/40'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-[#2C3546] dark:bg-[#0E1117]'
                }`}
                data-testid={`spectrum-el-${el.id}`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
                  <span>{el.name}</span>
                  <span className="font-mono text-[10px] text-violet-700 dark:text-violet-300">
                    {active ? 'MATCHED' : 'Compare'}
                  </span>
                </div>
                <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">{el.colorHint}</div>
                <svg viewBox="0 0 380 18" className="mt-1.5 h-4 w-full rounded bg-slate-950">
                  {el.linesNm.map((nm) => (
                    <line key={nm} x1={mapNm(nm)} y1="2" x2={mapNm(nm)} y2="16" stroke="#F8FAFC" strokeWidth="3" />
                  ))}
                </svg>
              </button>
            );
          })}
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            match.exactMatch
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/50 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-300'
          }`}
          data-testid="spectrum-verdict"
        >
          {match.exactMatch ? (
            <>
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span><strong>Star Decoded!</strong> {star.story}</span>
            </>
          ) : (
            <>
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Select every element whose bright spectral lines align cleanly with the dark absorption gaps in {star.starName}.
                {selectedEls.length > 0 && ` Currently selected: ${selectedEls.join(', ')}.`}
              </span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (config.mode === 'magnetic-induction') {
    const ind = evaluateInductionVoltage(turns, magSpeed, 0.5);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-em-atoms"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Magnet className="h-4 w-4" /> Faraday Electromagnetic Induction Lab
        </div>
        <div className="mb-3 grid gap-2.5 sm:grid-cols-2 text-xs">
          <label className="block">
            <span className="flex justify-between"><span>Coil Turns N</span><strong className="font-mono">{turns}</strong></span>
            <input type="range" min={10} max={100} step={10} value={turns} onChange={(e) => setTurns(Number(e.target.value))} className="w-full accent-violet-600" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Magnet Velocity</span><strong className="font-mono">{magSpeed.toFixed(1)} m/s</strong></span>
            <input type="range" min={-5} max={5} step={0.5} value={magSpeed} onChange={(e) => setMagSpeed(Number(e.target.value))} className="w-full accent-rose-600" />
          </label>
        </div>
        <div className="rounded-xl bg-slate-900 p-3.5 text-center font-mono text-white">
          <div className="text-[10px] uppercase text-slate-400">Induced Voltage ε = −N · (ΔΦ / Δt)</div>
          <div className="mt-1 text-2xl font-bold text-amber-300">{ind.inducedVoltageV} V</div>
          <div className="text-xs text-slate-300">{ind.currentDirection} — a stationary magnet induces ZERO voltage!</div>
        </div>
      </div>
    );
  }

  if (config.mode === 'circuits-sp') {
    const cir = evaluateSeriesParallelCircuit(volts, r1, r2, topo);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-em-atoms"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Zap className="h-4 w-4" /> Series vs. Parallel Circuit Lab
          </div>
          <div className="flex gap-1.5">
            {(['series', 'parallel'] as const).map((tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setTopo(tp)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
                  topo === tp
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-[#212836] dark:text-slate-300'
                }`}
              >
                {tp}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-3 grid gap-2.5 sm:grid-cols-3 text-xs">
          <label className="block">
            <span className="flex justify-between"><span>Battery V</span><strong className="font-mono">{volts} V</strong></span>
            <input type="range" min={3} max={24} step={3} value={volts} onChange={(e) => setVolts(Number(e.target.value))} className="w-full accent-violet-600" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Bulb R₁</span><strong className="font-mono">{r1} Ω</strong></span>
            <input type="range" min={2} max={12} step={2} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-emerald-600" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Bulb R₂</span><strong className="font-mono">{r2} Ω</strong></span>
            <input type="range" min={2} max={12} step={2} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-amber-600" />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg bg-slate-900 p-2.5 text-white">
            <div className="text-[10px] text-slate-400">R_eq</div>
            <div className="text-base font-bold text-violet-300">{cir.rEqOhm} Ω</div>
          </div>
          <div className="rounded-lg bg-slate-900 p-2.5 text-white">
            <div className="text-[10px] text-slate-400">Current I</div>
            <div className="text-base font-bold text-emerald-300">{cir.totalCurrentA} A</div>
          </div>
          <div className="rounded-lg bg-slate-900 p-2.5 text-white">
            <div className="text-[10px] text-slate-400">Power P = VI</div>
            <div className="text-base font-bold text-amber-300">{cir.totalPowerW} W</div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'coulomb-field'
  const c = evaluateCoulombForce(q1, q2, distM);
  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-em-atoms"
    >
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
        <Zap className="h-4 w-4" /> Coulomb Force &amp; Inverse-Square Field Lab
      </div>
      <div className="mb-3 grid gap-2.5 sm:grid-cols-3 text-xs">
        <label className="block">
          <span className="flex justify-between"><span>Charge q₁</span><strong className="font-mono">{q1} μC</strong></span>
          <input type="range" min={-5} max={5} step={1} value={q1} onChange={(e) => setQ1(Number(e.target.value))} className="w-full accent-rose-600" />
        </label>
        <label className="block">
          <span className="flex justify-between"><span>Charge q₂</span><strong className="font-mono">{q2} μC</strong></span>
          <input type="range" min={-5} max={5} step={1} value={q2} onChange={(e) => setQ2(Number(e.target.value))} className="w-full accent-sky-600" />
        </label>
        <label className="block">
          <span className="flex justify-between"><span>Distance r</span><strong className="font-mono">{distM.toFixed(1)} m</strong></span>
          <input type="range" min={0.5} max={3.0} step={0.5} value={distM} onChange={(e) => setDistM(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
      </div>
      <div className="rounded-xl bg-slate-900 p-3.5 text-center font-mono text-white">
        <div className="text-[10px] uppercase text-slate-400">F = k · |q₁·q₂| / r²</div>
        <div className="mt-1 text-2xl font-bold text-emerald-300">{c.forceN} N ({c.interaction})</div>
        <div className="text-[11px] text-slate-300">Doubling distance r cuts electric force to ¼ — exact inverse-square law!</div>
      </div>
    </div>
  );
};
