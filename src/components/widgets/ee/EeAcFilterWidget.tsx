import React, { useMemo, useState } from 'react';
import { Radio, Waves } from 'lucide-react';
import type { EeAcFilterConfig } from '../../../types/curriculum';
import {
  evaluateAcRcFilter,
  evaluateRcStepResponse,
  evaluateRlcBandpass,
} from '../../../engine/eeCourseSimulations';

interface EeAcFilterWidgetProps {
  config: EeAcFilterConfig;
}

export const EeAcFilterWidget: React.FC<EeAcFilterWidgetProps> = ({ config }) => {
  const [filterType, setFilterType] = useState<'low-pass' | 'high-pass'>(
    config.filterType ?? 'low-pass'
  );
  const [inputMode, setInputMode] = useState<'sine' | 'step'>('sine');
  const [rKOhm, setRKOhm] = useState(config.initialR_kOhm ?? 1.6);
  const [cUf, setCUf] = useState(config.initialC_uF ?? 1.0);
  const [freqHz, setFreqHz] = useState(config.initialFreqHz ?? 100);

  // RLC Resonance knobs
  const [rlcR, setRlcR] = useState(50);
  const [rlcL, setRlcL] = useState(10); // mH
  const [rlcC, setRlcC] = useState(2.5); // µF
  const [rlcFreq, setRlcFreq] = useState(1000);

  const ac = useMemo(
    () => evaluateAcRcFilter(filterType, rKOhm, cUf, freqHz, 5.0),
    [filterType, rKOhm, cUf, freqHz]
  );

  const stepResp = useMemo(
    () => evaluateRcStepResponse(5.0, rKOhm * 1000, cUf, true),
    [rKOhm, cUf]
  );

  const rlc = useMemo(
    () => evaluateRlcBandpass(rlcR, rlcL, rlcC, rlcFreq),
    [rlcR, rlcL, rlcC, rlcFreq]
  );

  // Build SVG wave paths for sine input vs filtered output (2 cycles)
  const { inPath, outPath } = useMemo(() => {
    const inPts: string[] = [];
    const outPts: string[] = [];
    const phaseRad = (ac.phaseDeg * Math.PI) / 180;
    for (let i = 0; i <= 80; i++) {
      const frac = i / 80;
      const x = 24 + frac * 276;
      const theta = frac * 4 * Math.PI;
      const yIn = 74 - Math.sin(theta) * 48;
      const yOut = 74 - ac.gainRatio * Math.sin(theta + phaseRad) * 48;
      inPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yIn.toFixed(1)}`);
      outPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yOut.toFixed(1)}`);
    }
    return { inPath: inPts.join(' '), outPath: outPts.join(' ') };
  }, [ac.gainRatio, ac.phaseDeg]);

  // Step path for same R & C (low-pass: Vc(t), high-pass: Vr(t) = 5 - Vc(t))
  const stepPath = useMemo(() => {
    const maxT = stepResp.points[stepResp.points.length - 1]?.tMs || 1;
    return stepResp.points
      .map((pt, i) => {
        const x = 24 + (pt.tMs / maxT) * 276;
        const val = filterType === 'low-pass' ? pt.vOutV : 5.0 - pt.vOutV;
        const y = 122 - (val / 5.2) * 96;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [stepResp.points, filterType]);

  // Bode magnitude curve across 0.1*fc to 10*fc (log scale)
  const bodePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 50; i++) {
      const logRatio = -1 + (i / 50) * 2; // 0.1x to 10x fc
      const r = Math.pow(10, logRatio);
      const gain =
        filterType === 'low-pass'
          ? 1 / Math.sqrt(1 + r * r)
          : r / Math.sqrt(1 + r * r);
      const x = 24 + (i / 50) * 276;
      const y = 122 - gain * 96;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [filterType]);

  const markerLogFrac = Math.max(
    0,
    Math.min(1, (Math.log10(Math.max(0.1, freqHz / ac.cutoffHz)) + 1) / 2)
  );

  return (
    <div
      className="rounded-xl border border-amber-300/70 bg-amber-50/35 p-3 sm:p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-ac-filter-widget"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 sm:mb-3 sm:gap-2">
        <div>
          <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-800 sm:text-[11px] dark:text-amber-300">
            Virtual Signal &amp; Filter Workbench · Dual-Domain Analysis
          </div>
          <p className="hidden text-xs text-zinc-600 sm:block dark:text-zinc-400">
            {config.promptHint ??
              'Drive the exact same RC filter with a sudden voltage step AND sine waves across frequencies to unite τ and f_c.'}
          </p>
        </div>
      </div>

      {config.mode !== 'rlc-resonance' ? (
        <div className="space-y-3">
          {/* Filter Topology + Stimulus Switch */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(['low-pass', 'high-pass'] as const).map((ft) => (
                <button
                  key={ft}
                  type="button"
                  onClick={() => setFilterType(ft)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${
                    filterType === ft
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
                  }`}
                >
                  RC {ft}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setInputMode('sine')}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  inputMode === 'sine'
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
                }`}
              >
                <Waves className="h-3.5 w-3.5" />
                Sine Wave Test
              </button>
              <button
                type="button"
                onClick={() => setInputMode('step')}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  inputMode === 'step'
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
                }`}
              >
                Sudden 0 → 5 V Step Test
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {/* Time-Domain Oscilloscope */}
            <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                <span>
                  {inputMode === 'sine'
                    ? `Time-Domain Scope (${freqHz} Hz · Input Gray, Output Amber)`
                    : `Same Filter Step Response (τ = ${ac.tauMs} ms)`}
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-amber-800 dark:text-amber-300">
                  f_c = {ac.cutoffHz} Hz
                </span>
              </div>
              <svg viewBox="0 0 320 144" className="mt-1.5 h-28 w-full rounded bg-[#0E1117] sm:mt-2 sm:h-36">
                <line x1="24" y1="74" x2="300" y2="74" stroke="#334155" strokeDasharray="3 3" />
                {inputMode === 'sine' ? (
                  <>
                    <path d={inPath} fill="none" stroke="#64748B" strokeWidth="1.8" strokeDasharray="4 3" />
                    <path d={outPath} fill="none" stroke="#FBBF24" strokeWidth="2.5" />
                  </>
                ) : (
                  <>
                    <polyline points="24,122 24,26 300,26" fill="none" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
                    <path d={stepPath} fill="none" stroke="#34D399" strokeWidth="2.5" />
                  </>
                )}
              </svg>
              <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono text-[11px]">
                <div className="rounded bg-[#FAF9F6] p-1.5 dark:bg-[#0E1117]">
                  <span className="text-zinc-500">Gain:</span>{' '}
                  <strong>{(ac.gainRatio * 100).toFixed(0)}% ({ac.gainDb} dB)</strong>
                </div>
                <div className="rounded bg-[#FAF9F6] p-1.5 dark:bg-[#0E1117]">
                  <span className="text-zinc-500">Phase:</span> <strong>{ac.phaseDeg}°</strong>
                </div>
                <div className="rounded bg-[#FAF9F6] p-1.5 dark:bg-[#0E1117]">
                  <span className="text-zinc-500">10–90% Rise:</span>{' '}
                  <strong>{ac.stepRiseTime10to90Ms} ms</strong>
                </div>
              </div>
            </div>

            {/* Frequency-Domain Magnitude + Knobs */}
            <div className="min-w-0 space-y-2 rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                <span>Frequency Response |H(f)| (0.1·f_c to 10·f_c)</span>
                <span className="font-mono text-sky-700 dark:text-sky-300">X_C = {ac.xcOhm} Ω</span>
              </div>
              <svg viewBox="0 0 320 140" className="h-24 w-full rounded bg-[#0E1117] sm:h-28">
                <line x1="24" y1="54" x2="300" y2="54" stroke="#1E293B" strokeDasharray="3 3" />
                <text x="296" y="50" textAnchor="end" fontSize="8.5" fill="#94A3B8" fontFamily="monospace">
                  −3 dB (0.707)
                </text>
                <line x1="162" y1="20" x2="162" y2="122" stroke="#334155" strokeDasharray="3 3" />
                <text x="162" y="135" textAnchor="middle" fontSize="8.5" fill="#94A3B8" fontFamily="monospace">
                  f_c = {ac.cutoffHz} Hz
                </text>
                <path d={bodePath} fill="none" stroke="#38BDF8" strokeWidth="2.5" />
                <circle
                  cx={24 + markerLogFrac * 276}
                  cy={122 - ac.gainRatio * 96}
                  r="5"
                  fill="#FBBF24"
                />
              </svg>

              <div className="space-y-2">
                <label className="block">
                  <div className="flex justify-between font-medium">
                    <span>Sine Frequency (f)</span>
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{freqHz} Hz</span>
                  </div>
                  <input type="range" min={10} max={1000} step={10} value={freqHz} onChange={(e) => setFreqHz(Number(e.target.value))} className="w-full accent-amber-600" />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <div className="flex justify-between font-medium">
                      <span>R</span>
                      <span className="font-mono font-bold">{rKOhm.toFixed(1)} kΩ</span>
                    </div>
                    <input type="range" min={0.5} max={10} step={0.5} value={rKOhm} onChange={(e) => setRKOhm(Number(e.target.value))} className="w-full accent-amber-600" />
                  </label>
                  <label className="block">
                    <div className="flex justify-between font-medium">
                      <span>C</span>
                      <span className="font-mono font-bold">{cUf.toFixed(1)} µF</span>
                    </div>
                    <input type="range" min={0.2} max={5} step={0.2} value={cUf} onChange={(e) => setCUf(Number(e.target.value))} className="w-full accent-amber-600" />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* RLC Resonance Bandpass Workbench */
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100">
            <Radio className="h-4 w-4 text-amber-600" />
            Series RLC Bandpass Tuner (Resonance when X_L = X_C)
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block">
                <div className="flex justify-between">
                  <span>Drive Frequency f</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{rlcFreq} Hz</span>
                </div>
                <input type="range" min={300} max={2000} step={25} value={rlcFreq} onChange={(e) => setRlcFreq(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>
              <label className="block">
                <div className="flex justify-between">
                  <span>Resistor R (controls sharpness Q)</span>
                  <span className="font-mono font-bold">{rlcR} Ω</span>
                </div>
                <input type="range" min={10} max={200} step={10} value={rlcR} onChange={(e) => setRlcR(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span>L = {rlcL} mH</span>
                  <input type="range" min={2} max={25} step={1} value={rlcL} onChange={(e) => setRlcL(Number(e.target.value))} className="w-full accent-amber-600" />
                </label>
                <label className="block">
                  <span>C = {rlcC} µF</span>
                  <input type="range" min={0.5} max={10} step={0.5} value={rlcC} onChange={(e) => setRlcC(Number(e.target.value))} className="w-full accent-amber-600" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono">
              <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                <div className="text-[10px] text-zinc-500">Resonant f₀</div>
                <div className="text-sm font-bold text-amber-800 dark:text-amber-300">{rlc.f0Hz} Hz</div>
              </div>
              <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                <div className="text-[10px] text-zinc-500">Gain |V_R/V_in|</div>
                <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{(rlc.bandpassGain * 100).toFixed(1)}%</div>
              </div>
              <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                <div className="text-[10px] text-zinc-500">X_L vs X_C</div>
                <div className="font-bold">{rlc.xlOhm} Ω / {rlc.xcOhm} Ω</div>
              </div>
              <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                <div className="text-[10px] text-zinc-500">Q · Bandwidth</div>
                <div className="font-bold">Q={rlc.qFactor} · {rlc.bandwidthHz} Hz</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
