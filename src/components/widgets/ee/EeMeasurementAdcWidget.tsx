import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Sliders } from 'lucide-react';
import type { EeMeasurementAdcConfig } from '../../../types/curriculum';
import {
  evaluateAdcConversion,
  evaluateSamplingAliasing,
} from '../../../engine/eeCourseSimulations';

interface EeMeasurementAdcWidgetProps {
  config: EeMeasurementAdcConfig;
}

export const EeMeasurementAdcWidget: React.FC<EeMeasurementAdcWidgetProps> = ({ config }) => {
  const [bits, setBits] = useState(config.initialBits ?? 8);
  const [vInput, setVInput] = useState(1.42);
  const [signalHz, setSignalHz] = useState(8);
  const [sampleHz, setSampleHz] = useState(config.initialSampleHz ?? 12);

  // Conditioning / Tradeoff controls
  const [gain, setGain] = useState(2.0);
  const [offsetV, setOffsetV] = useState(0.2);

  const adc = useMemo(() => evaluateAdcConversion(bits, 3.3, vInput), [bits, vInput]);
  const alias = useMemo(() => evaluateSamplingAliasing(signalHz, sampleHz), [signalHz, sampleHz]);

  // Build true wave vs sampled dots SVG for Nyquist demo
  const { trueWavePath, sampleDots, aliasWavePath } = useMemo(() => {
    const tPts: string[] = [];
    const aPts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100; // 1.0 second window
      const x = 20 + t * 280;
      const yTrue = 65 - Math.sin(2 * Math.PI * signalHz * t) * 42;
      const yAlias = 65 - Math.sin(2 * Math.PI * alias.apparentFreqHz * t) * 42;
      tPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yTrue.toFixed(1)}`);
      aPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yAlias.toFixed(1)}`);
    }
    const dots: { x: number; y: number }[] = [];
    const nDots = Math.min(40, Math.floor(sampleHz));
    for (let k = 0; k <= nDots; k++) {
      const t = k / sampleHz;
      if (t > 1) break;
      dots.push({
        x: 20 + t * 280,
        y: 65 - Math.sin(2 * Math.PI * signalHz * t) * 42,
      });
    }
    return { trueWavePath: tPts.join(' '), sampleDots: dots, aliasWavePath: aPts.join(' ') };
  }, [signalHz, sampleHz, alias.apparentFreqHz]);

  return (
    <div
      className="rounded-xl border border-amber-300/70 bg-amber-50/35 p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-measurement-adc-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Virtual Instrumentation Workbench · Conditioning, Sampling &amp; ADC
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {config.promptHint ??
              'Inspect analog conditioning, Nyquist aliasing, and ADC quantization step size on a 3.3 V system.'}
          </p>
        </div>
      </div>

      {config.mode === 'sampling-aliasing' ? (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-zinc-900 dark:text-zinc-100">
              Nyquist Sampling Bench (True Signal: {signalHz} Hz · Sample Rate: {sampleHz} Hz)
            </span>
            <span
              className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                alias.isAliased
                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              }`}
            >
              {alias.isAliased
                ? `ALIASED! Appears as ${alias.apparentFreqHz} Hz`
                : `Safe (f_s > 2·f_sig = ${signalHz * 2} Hz)`}
            </span>
          </div>

          <svg viewBox="0 0 320 130" className="h-32 w-full rounded bg-[#0E1117]">
            <path d={trueWavePath} fill="none" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 3" />
            {alias.isAliased && (
              <path d={aliasWavePath} fill="none" stroke="#F43F5E" strokeWidth="2.2" />
            )}
            {sampleDots.map((d, idx) => (
              <circle key={idx} cx={d.x} cy={d.y} r="3.5" fill="#FBBF24" />
            ))}
          </svg>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <div className="flex justify-between font-medium">
                <span>True Input Signal Frequency (f_sig)</span>
                <span className="font-mono font-bold">{signalHz} Hz</span>
              </div>
              <input type="range" min={2} max={15} step={1} value={signalHz} onChange={(e) => setSignalHz(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
            <label className="block">
              <div className="flex justify-between font-medium">
                <span>ADC Sampling Rate (f_s)</span>
                <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{sampleHz} Hz</span>
              </div>
              <input type="range" min={4} max={36} step={1} value={sampleHz} onChange={(e) => setSampleHz(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
          </div>
        </div>
      ) : config.mode === 'sensor-conditioning' || config.mode === 'system-tradeoffs' ? (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100">
            <Sliders className="h-4 w-4 text-amber-600" />
            Sensor Front-End Span Matcher (Raw Sensor: 0.10 V to 1.10 V → Target 0–3.3 V ADC Input)
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <div className="flex justify-between">
                <span>Amplifier Gain (G)</span>
                <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{gain.toFixed(1)}×</span>
              </div>
              <input type="range" min={1} max={4} step={0.2} value={gain} onChange={(e) => setGain(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
            <label className="block">
              <div className="flex justify-between">
                <span>DC Offset Shift</span>
                <span className="font-mono font-bold">{offsetV.toFixed(2)} V</span>
              </div>
              <input type="range" min={-0.5} max={0.5} step={0.05} value={offsetV} onChange={(e) => setOffsetV(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
          </div>
          {(() => {
            const minOut = 0.1 * gain + offsetV;
            const maxOut = 1.1 * gain + offsetV;
            const clips = minOut < 0 || maxOut > 3.3;
            const spanPct = Math.round(((Math.min(3.3, maxOut) - Math.max(0, minOut)) / 3.3) * 100);
            return (
              <div className={`flex items-start gap-2 rounded-lg border p-2.5 ${clips ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200' : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'}`}>
                {clips ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
                <span>
                  Conditioned ADC Swing: <strong className="font-mono">{minOut.toFixed(2)} V → {maxOut.toFixed(2)} V</strong> (uses{' '}
                  <strong>{spanPct}%</strong> of the 3.3 V ADC full-scale range).{' '}
                  {clips
                    ? 'CLIPPING! Output leaves the 0–3.3 V ADC window. Lower gain or adjust offset.'
                    : spanPct >= 75
                      ? 'Great span utilization—maximizes effective ADC resolution without clipping!'
                      : 'Safe, but under-using the ADC range—increase gain toward 2.8–3.0× to shrink effective quantization noise.'}
                </span>
              </div>
            );
          })()}
        </div>
      ) : (
        /* ADC Quantization Workbench */
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-zinc-900 dark:text-zinc-100">
              ADC Quantization Explorer (V_ref = 3.30 V)
            </span>
            <div className="flex gap-1.5">
              {[4, 6, 8, 10, 12].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBits(b)}
                  className={`rounded-md border px-2 py-1 font-mono text-xs font-semibold ${
                    bits === b
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {b}-bit
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <div className="flex justify-between font-medium">
              <span>Analog Input Voltage (V_in)</span>
              <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{vInput.toFixed(3)} V</span>
            </div>
            <input type="range" min={0.05} max={3.25} step={0.01} value={vInput} onChange={(e) => setVInput(Number(e.target.value))} className="w-full accent-amber-600" />
          </label>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono">
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Digital Code</div>
              <div className="text-sm font-bold text-amber-800 dark:text-amber-300">
                {adc.adcCode} / {adc.levels - 1}
              </div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">1 LSB Step</div>
              <div className="text-sm font-bold">{adc.lsbStepMv} mV</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Quant Error</div>
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{adc.quantizationErrorMv} mV</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Ideal SNR</div>
              <div className="text-sm font-bold">{adc.snrDbIdeal} dB</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
