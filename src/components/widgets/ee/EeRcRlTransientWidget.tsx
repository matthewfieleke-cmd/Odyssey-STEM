import React, { useMemo, useState } from 'react';
import { Activity, CheckCircle2, ShieldAlert, Zap } from 'lucide-react';
import type { EeRcRlTransientConfig } from '../../../types/curriculum';
import {
  evaluateRcStepResponse,
  evaluateRlStepResponse,
} from '../../../engine/eeCourseSimulations';

interface EeRcRlTransientWidgetProps {
  config: EeRcRlTransientConfig;
}

export const EeRcRlTransientWidget: React.FC<EeRcRlTransientWidgetProps> = ({ config }) => {
  const [rOhm, setROhm] = useState(config.initialR ?? (config.mode === 'rc-step' ? 10000 : 100));
  const [cUf, setCUf] = useState(config.initialC_uF ?? 100);
  const [lMh, setLMh] = useState(config.initialL_mH ?? 200);
  const [charging, setCharging] = useState(true);
  const [flybackDiode, setFlybackDiode] = useState(false);

  // Predict-the-trace-shape before revealing the oscilloscope!
  const [shapePrediction, setShapePrediction] = useState<
    'instant-jump' | 'straight-ramp' | 'exponential-curve' | null
  >(null);
  const [traceRevealed, setTraceRevealed] = useState(false);

  const rc = useMemo(() => evaluateRcStepResponse(5.0, rOhm, cUf, charging), [rOhm, cUf, charging]);
  const rl = useMemo(() => evaluateRlStepResponse(5.0, rOhm, lMh), [rOhm, lMh]);

  const isRc = config.mode === 'rc-step';
  const points = isRc ? rc.points : rl.points;
  const maxT = points[points.length - 1]?.tMs || 1;
  const maxY = isRc ? 5.2 : Math.max(10, rl.iFinalMa * 1.1);

  const svgPath = points
    .map((pt, idx) => {
      const x = 36 + (pt.tMs / maxT) * 268;
      const val = isRc ? pt.vOutV : pt.iMa;
      const y = 132 - (val / maxY) * 108;
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      className="rounded-xl border border-amber-300/70 bg-amber-50/35 p-3 sm:p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-rc-rl-transient-widget"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 sm:mb-3 sm:gap-2">
        <div>
          <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-800 sm:text-[11px] dark:text-amber-300">
            Virtual Oscilloscope · Time-Domain Transients ({isRc ? 'τ = R·C' : 'τ = L/R'})
          </div>
          <p className="hidden text-xs text-zinc-600 sm:block dark:text-zinc-400">
            {config.promptHint ??
              'Predict the waveform shape BEFORE revealing the scope trace, then adjust R and C/L to reconcile τ.'}
          </p>
        </div>
      </div>

      {/* Predict the Trace Shape First */}
      <div className="mb-2.5 rounded-lg border border-[#E6E4DD] bg-white p-2.5 sm:mb-3 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
        <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
          Predict Trace Shape First: When a 5.0 V switch closes at t = 0, how does{' '}
          {isRc ? (charging ? 'capacitor voltage V_C(t)' : 'discharging V_C(t)') : 'inductor current I_L(t)'} respond?
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {(
            [
              { id: 'instant-jump', label: 'Instant step jump (vertical wall)' },
              { id: 'straight-ramp', label: 'Constant-slope straight ramp' },
              {
                id: 'exponential-curve',
                label: 'Fast start, exponentially flattening (63% at 1τ)',
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setShapePrediction(opt.id)}
              className={`rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                shapePrediction === opt.id
                  ? 'border-amber-600 bg-amber-50 font-semibold text-amber-950 dark:bg-amber-950/40 dark:text-amber-200'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!shapePrediction}
            onClick={() => setTraceRevealed(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-45"
          >
            <Activity className="h-3.5 w-3.5" />
            Trigger Oscilloscope Capture
          </button>
          {isRc && (
            <button
              type="button"
              onClick={() => setCharging((c) => !c)}
              className="rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
            >
              Mode: {charging ? 'Charging (0 → 5 V)' : 'Discharging (5 → 0 V)'}
            </button>
          )}
        </div>
      </div>

      {/* Live Oscilloscope + Controls */}
      <div className="grid gap-3 md:grid-cols-[1.2fr_0.8fr]">
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
            <span>Oscilloscope Trace (0 to 5τ = {maxT.toFixed(0)} ms)</span>
            <span className="font-mono text-amber-800 dark:text-amber-300">
              τ = {(isRc ? rc.tauMs : rl.tauMs).toFixed(1)} ms
            </span>
          </div>

          <svg viewBox="0 0 320 156" className="mt-1.5 h-32 w-full rounded bg-[#0E1117] sm:mt-2 sm:h-40">
            {/* Grid lines */}
            {[1, 2, 3, 4, 5].map((k) => {
              const gx = 36 + (k / 5) * 268;
              return (
                <g key={k}>
                  <line x1={gx} y1="18" x2={gx} y2="132" stroke="#1E293B" strokeDasharray="3 3" />
                  <text x={gx} y="146" textAnchor="middle" fontSize="9" fill="#94A3B8" fontFamily="monospace">
                    {k}τ
                  </text>
                </g>
              );
            })}
            <line x1="36" y1="24" x2="304" y2="24" stroke="#1E293B" strokeDasharray="3 3" />
            <line x1="36" y1="132" x2="304" y2="132" stroke="#475569" />
            <line x1="36" y1="18" x2="36" y2="132" stroke="#475569" />
            <text x="30" y="28" textAnchor="end" fontSize="8.5" fill="#94A3B8" fontFamily="monospace">
              {isRc ? '5V' : `${rl.iFinalMa.toFixed(0)}mA`}
            </text>
            <text x="30" y="135" textAnchor="end" fontSize="8.5" fill="#94A3B8" fontFamily="monospace">
              0
            </text>

            {traceRevealed ? (
              <>
                <path d={svgPath} fill="none" stroke="#FBBF24" strokeWidth="2.5" />
                {/* 1 tau marker */}
                <circle
                  cx={36 + 268 / 5}
                  cy={132 - ((isRc ? rc.vAt1TauV : rl.iAt1TauMa) / maxY) * 108}
                  r="4"
                  fill="#34D399"
                />
                <text
                  x={36 + 268 / 5 + 8}
                  y={132 - ((isRc ? rc.vAt1TauV : rl.iAt1TauMa) / maxY) * 108 + 4}
                  fontSize="9"
                  fill="#34D399"
                  fontFamily="monospace"
                >
                  1τ: {isRc ? `${rc.vAt1TauV.toFixed(2)}V` : `${rl.iAt1TauMa.toFixed(1)}mA`}
                </text>
              </>
            ) : (
              <text x="170" y="80" textAnchor="middle" fontSize="11" fill="#94A3B8" fontFamily="monospace">
                Lock in a shape prediction above to trigger capture
              </text>
            )}
          </svg>

          {traceRevealed && (
            <div className="mt-2 flex items-start gap-2 rounded-md border border-emerald-300/70 bg-emerald-50/70 p-2 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {shapePrediction === 'exponential-curve'
                  ? 'Spot-on prediction! Because the driving difference shrinks as the element charges, the rate slows exponentially—reaching 63.2% at 1τ, 95.0% at 3τ, and 99.3% at 5τ.'
                  : 'Compare your prediction with the trace: energy storage forbids an instant jump, and shrinking driving current flattens the slope into an exponential curve (63.2% at 1τ).'}
              </span>
            </div>
          )}
        </div>

        {/* Component Knobs + Energy / Flyback Readout */}
        <div className="min-w-0 space-y-2 rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
            <label className="block">
              <div className="flex justify-between font-medium">
                <span>Resistor R</span>
                <span className="font-mono font-bold text-amber-800 dark:text-amber-300">
                  {rOhm >= 1000 ? `${(rOhm / 1000).toFixed(1)} kΩ` : `${rOhm} Ω`}
                </span>
              </div>
              <input
                type="range"
                min={isRc ? 1000 : 25}
                max={isRc ? 20000 : 250}
                step={isRc ? 1000 : 25}
                value={rOhm}
                onChange={(e) => setROhm(Number(e.target.value))}
                className="mt-1 w-full accent-amber-600"
              />
            </label>

            {isRc ? (
              <label className="block">
                <div className="flex justify-between font-medium">
                  <span>Capacitor C</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{cUf} µF</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={470}
                  step={10}
                  value={cUf}
                  onChange={(e) => setCUf(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-600"
                />
              </label>
            ) : (
              <label className="block">
                <div className="flex justify-between font-medium">
                  <span>Inductor L</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{lMh} mH</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={500}
                  step={20}
                  value={lMh}
                  onChange={(e) => setLMh(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-600"
                />
              </label>
            )}
          </div>

          <div className="rounded-lg bg-[#FAF9F6] p-2.5 font-mono text-[11px] dark:bg-[#0E1117]">
            <div>Time Constant τ = {isRc ? `${rc.tauMs} ms` : `${rl.tauMs} ms`}</div>
            <div className="mt-0.5">
              Stored Energy = {isRc ? `½CV² = ${rc.maxEnergyMicroJ} µJ` : `½LI² = ${rl.maxEnergyMicroJ} µJ`}
            </div>
            <div className="mt-0.5 text-zinc-500">5τ Settling ≈ {((isRc ? rc.tauMs : rl.tauMs) * 5).toFixed(0)} ms</div>
          </div>

          {config.mode === 'energy-kickback' && (
            <div className="space-y-1.5 border-t border-[#ECEAE4] pt-2 dark:border-[#242B37]">
              <button
                type="button"
                onClick={() => setFlybackDiode((d) => !d)}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                  flybackDiode
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {flybackDiode ? <Zap className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
                {flybackDiode ? 'Flyback Diode Installed' : 'No Flyback Diode (Open Switch!)'}
              </button>
              <div className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                Switch-Off Spike:{' '}
                <strong className={flybackDiode ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'}>
                  {flybackDiode ? `${rl.flybackPeakVWithDiode} V (Clamped Safe)` : `${rl.flybackPeakVWithoutDiode} V (Arc / Transistor Destroyed!)`}
                </strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
