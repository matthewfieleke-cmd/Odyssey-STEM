import React, { useMemo, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import type { EeLakeReadoutCapstoneConfig } from '../../../types/curriculum';
import {
  evaluateLakeStationReadout,
  LAKE_DETECTION_DEADLINE_S,
  LAKE_MAX_POWER_MW,
  LAKE_MAX_QUANT_ERROR_MS,
  LAKE_STEP_START_S,
} from '../../../engine/eeCourseSimulations';

interface EeLakeReadoutCapstoneWidgetProps {
  config: EeLakeReadoutCapstoneConfig;
}

export const EeLakeReadoutCapstoneWidget: React.FC<EeLakeReadoutCapstoneWidgetProps> = ({
  config,
}) => {
  const [activeTab, setActiveTab] = useState<'workbench' | 'defense'>(
    config.initialTab ?? 'workbench'
  );

  // Start with a purposely flawed baseline (fast 0.05 s tau, 6-bit ADC) so the learner
  // immediately sees the noise spike cause a FALSE ALARM and diagnoses + fixes the readout!
  const [filterRKOhm, setFilterRKOhm] = useState(5);
  const [filterCUf, setFilterCUf] = useState(10); // tau = 0.05 s -> spike punches straight through!
  const [samplePeriodS, setSamplePeriodS] = useState(0.2);
  const [adcBits, setAdcBits] = useState<6 | 8 | 10 | 12>(6);
  const [alarmThresholdV, setAlarmThresholdV] = useState(1.25);
  const [confirmSamples, setConfirmSamples] = useState(1);
  const [injectSpike, setInjectSpike] = useState(true);
  const [injectStep, setInjectStep] = useState(true);

  const [defenseChoice, setDefenseChoice] = useState<'a' | 'b' | 'c' | null>(null);

  const sim = useMemo(
    () =>
      evaluateLakeStationReadout({
        filterRKOhm,
        filterCUf,
        samplePeriodS,
        adcBits,
        alarmThresholdV,
        confirmSamples,
        injectSpike,
        injectStep,
      }),
    [
      filterRKOhm,
      filterCUf,
      samplePeriodS,
      adcBits,
      alarmThresholdV,
      confirmSamples,
      injectSpike,
      injectStep,
    ]
  );

  // Build synchronized 3-trace SVG paths (Raw, Filtered, Reported Digital Readout)
  const { rawPath, filtPath, repPath } = useMemo(() => {
    const rawPts: string[] = [];
    const filtPts: string[] = [];
    const repPts: string[] = [];
    const xOf = (t: number) => 38 + (t / 9.0) * 510;
    const yOf = (v: number) => 176 - (Math.min(2.5, Math.max(0, v)) / 2.5) * 148;

    sim.samples.forEach((s, idx) => {
      const cmd = idx === 0 ? 'M' : 'L';
      const x = xOf(s.tS).toFixed(1);
      rawPts.push(`${cmd} ${x} ${yOf(s.rawV).toFixed(1)}`);
      filtPts.push(`${cmd} ${x} ${yOf(s.filteredV).toFixed(1)}`);
      repPts.push(`${cmd} ${x} ${yOf(s.reportedV).toFixed(1)}`);
    });
    return {
      rawPath: rawPts.join(' '),
      filtPath: filtPts.join(' '),
      repPath: repPts.join(' '),
    };
  }, [sim.samples]);

  const thresholdY = 176 - (alarmThresholdV / 2.5) * 148;
  const deadlineX = 38 + ((LAKE_STEP_START_S + LAKE_DETECTION_DEADLINE_S) / 9.0) * 510;
  const stepStartX = 38 + (LAKE_STEP_START_S / 9.0) * 510;

  return (
    <div
      className="rounded-xl border border-amber-300/80 bg-amber-50/40 p-3 sm:p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-lake-readout-capstone-widget"
    >
      {/* Header & Tabs */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 sm:mb-3 sm:gap-2">
        <div>
          <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-800 sm:text-[11px] dark:text-amber-300">
            Capstone E6.8 · Odyssey Lake Readout
          </div>
          <p className="hidden text-xs text-zinc-600 sm:block dark:text-zinc-400">
            Sensor Model: V_sensor = 0.20 V + 0.25 V/(mS/cm) · Baseline 0.70 V (2.0 mS/cm) → Step 1.70 V (6.0 mS/cm)
          </p>
        </div>

        <div role="tablist" aria-label="Capstone Views" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'workbench'}
            onClick={() => setActiveTab('workbench')}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
              activeTab === 'workbench'
                ? 'border-amber-600 bg-amber-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
            }`}
          >
            1. Scope &amp; Design
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'defense'}
            onClick={() => setActiveTab('defense')}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
              activeTab === 'defense'
                ? 'border-amber-600 bg-amber-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
            }`}
          >
            2. Defend Design
          </button>
        </div>
      </div>

      {activeTab === 'workbench' ? (
        <div className="space-y-2 sm:space-y-2.5">
          {/* Synchronized Multi-Trace Oscilloscope */}
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-2 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] sm:text-[11px]">
              <div className="flex flex-wrap items-center gap-2 font-mono font-semibold sm:gap-3">
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-300">
                  <span className="h-2 w-2.5 rounded-sm bg-slate-400" /> Raw
                </span>
                <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-300">
                  <span className="h-2 w-2.5 rounded-sm bg-sky-400" /> RC (τ={sim.tauS.toFixed(2)}s)
                </span>
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                  <span className="h-2 w-2.5 rounded-sm bg-amber-400" /> ADC ({adcBits}b)
                </span>
              </div>

              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  data-testid="toggle-inject-spike"
                  aria-pressed={injectSpike}
                  onClick={() => setInjectSpike((v) => !v)}
                  className={`rounded border px-2 py-0.5 text-[10.5px] font-semibold ${
                    injectSpike
                      ? 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-500 dark:border-[#323B4B] dark:bg-[#0E1117]'
                  }`}
                >
                  Spike: {injectSpike ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  data-testid="toggle-inject-step"
                  aria-pressed={injectStep}
                  onClick={() => setInjectStep((v) => !v)}
                  className={`rounded border px-2 py-0.5 text-[10.5px] font-semibold ${
                    injectStep
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-500 dark:border-[#323B4B] dark:bg-[#0E1117]'
                  }`}
                >
                  Step: {injectStep ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            <svg
              viewBox="0 0 564 204"
              className="mt-1.5 h-32 w-full rounded bg-[#0E1117] sm:mt-2 sm:h-48"
              aria-label="Raw, filtered, and reported lake sensor waveforms"
            >
              {/* Time grid 0..9s */}
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((sec) => {
                const gx = 38 + (sec / 9) * 510;
                return (
                  <g key={sec}>
                    <line x1={gx} y1="22" x2={gx} y2="176" stroke="#1E293B" strokeDasharray="3 3" />
                    <text x={gx} y="192" textAnchor="middle" fontSize="9.5" fill="#94A3B8" fontFamily="monospace">
                      {sec}s
                    </text>
                  </g>
                );
              })}

              {/* Voltage ticks */}
              {[0, 1.0, 2.0].map((v) => {
                const gy = 176 - (v / 2.5) * 148;
                return (
                  <g key={v}>
                    <line x1="38" y1={gy} x2="548" y2={gy} stroke="#1E293B" />
                    <text x="32" y={gy + 3} textAnchor="end" fontSize="9" fill="#94A3B8" fontFamily="monospace">
                      {v.toFixed(1)}V
                    </text>
                  </g>
                );
              })}

              {/* Detection Deadline Window */}
              <rect
                x={stepStartX}
                y="22"
                width={deadlineX - stepStartX}
                height="154"
                fill="#10B981"
                fillOpacity="0.10"
              />
              <line x1={deadlineX} y1="22" x2={deadlineX} y2="176" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x={deadlineX + 4} y="34" fontSize="9" fill="#34D399" fontFamily="monospace">
                Deadline (6.5s)
              </text>

              {/* Alarm Threshold Horizontal Line */}
              <line x1="38" y1={thresholdY} x2="548" y2={thresholdY} stroke="#F43F5E" strokeWidth="1.4" strokeDasharray="5 3" />
              <text x="544" y={thresholdY - 4} textAnchor="end" fontSize="9" fill="#FB7185" fontFamily="monospace">
                Alarm Thresh ({alarmThresholdV.toFixed(2)}V)
              </text>

              {/* 3 Synchronized Traces */}
              <path d={rawPath} fill="none" stroke="#94A3B8" strokeWidth="1.4" strokeOpacity="0.7" />
              <path d={filtPath} fill="none" stroke="#38BDF8" strokeWidth="2.3" />
              <path d={repPath} fill="none" stroke="#FBBF24" strokeWidth="2.2" />

              {/* False Alarm / Detection Markers */}
              {sim.falseAlarmTimeS !== null && (
                <g>
                  <circle
                    cx={38 + (sim.falseAlarmTimeS / 9) * 510}
                    cy={thresholdY}
                    r="5"
                    fill="#F43F5E"
                  />
                  <text
                    x={38 + (sim.falseAlarmTimeS / 9) * 510 + 8}
                    y={thresholdY - 6}
                    fontSize="9.5"
                    fill="#FB7185"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    FALSE ALARM!
                  </text>
                </g>
              )}

              {sim.stepDetectionTimeS !== null && (
                <g>
                  <circle
                    cx={38 + (sim.stepDetectionTimeS / 9) * 510}
                    cy={thresholdY}
                    r="5"
                    fill="#34D399"
                  />
                  <text
                    x={38 + (sim.stepDetectionTimeS / 9) * 510 + 7}
                    y={thresholdY + 13}
                    fontSize="9.5"
                    fill="#34D399"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    Detected (+{sim.detectionLatencyS?.toFixed(2)}s)
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Engineering Design Controls */}
          <div className="grid gap-2 md:grid-cols-2">
            <div className="min-w-0 space-y-1.5 rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex flex-wrap items-center justify-between gap-1 font-bold text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Activity className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  RC Filter
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-[10.5px] text-sky-700 dark:text-sky-300">
                  τ = {sim.tauS.toFixed(2)}s · f_c = {sim.cutoffHz}Hz
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <div className="flex justify-between text-[11px]">
                    <span>R</span>
                    <span className="font-mono font-bold">{filterRKOhm} kΩ</span>
                  </div>
                  <input
                    type="range"
                    data-testid="capstone-r-slider"
                    min={1}
                    max={40}
                    step={1}
                    value={filterRKOhm}
                    onChange={(e) => setFilterRKOhm(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between text-[11px]">
                    <span>C</span>
                    <span className="font-mono font-bold">{filterCUf} µF</span>
                  </div>
                  <input
                    type="range"
                    data-testid="capstone-c-slider"
                    min={5}
                    max={100}
                    step={5}
                    value={filterCUf}
                    onChange={(e) => setFilterCUf(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
              </div>
              <label className="block">
                <div className="flex justify-between text-[11px]">
                  <span>Alarm Threshold</span>
                  <span className="font-mono font-bold">
                    {alarmThresholdV.toFixed(2)} V ({((alarmThresholdV - 0.2) / 0.25).toFixed(1)} mS/cm)
                  </span>
                </div>
                <input
                  type="range"
                  min={0.9}
                  max={1.6}
                  step={0.05}
                  value={alarmThresholdV}
                  onChange={(e) => setAlarmThresholdV(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
            </div>

            <div className="min-w-0 space-y-1.5 rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex items-center justify-between font-bold text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-amber-600" />
                  ADC &amp; Sampling
                </span>
                <span className="font-mono text-[10.5px] text-amber-800 dark:text-amber-300">
                  Step {sim.quantizationStepMsCm.toFixed(3)} · {sim.estimatedPowerMw}mW
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap gap-1">
                  {([6, 8, 10, 12] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      data-testid={`capstone-adc-${b}`}
                      onClick={() => setAdcBits(b)}
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        adcBits === b
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                      }`}
                    >
                      {b}b
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-zinc-500">Confirm:</span>
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      type="button"
                      data-testid={`capstone-confirm-${n}`}
                      onClick={() => setConfirmSamples(n)}
                      className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                        confirmSamples === n
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                      }`}
                    >
                      {n}×
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <div className="flex justify-between text-[11px]">
                  <span>Sample Period (T_s)</span>
                  <span className="font-mono font-bold">
                    {samplePeriodS.toFixed(2)} s ({(1 / samplePeriodS).toFixed(1)} Hz)
                  </span>
                </div>
                <input
                  type="range"
                  data-testid="capstone-ts-slider"
                  min={0.05}
                  max={0.60}
                  step={0.05}
                  value={samplePeriodS}
                  onChange={(e) => setSamplePeriodS(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
            </div>
          </div>

          {/* 4-Spec Quantitative Qualification Table + Diagnostic Hint */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 font-mono text-[10.5px]">
            <div
              className={`rounded-lg border px-2 py-1.5 ${
                sim.passesSpikeRejection
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
              }`}
            >
              <div className="font-bold">1. Spike Reject</div>
              <div>
                {sim.passesSpikeRejection
                  ? `PASS (${sim.spikeFilteredPeakV.toFixed(2)}V)`
                  : `FAIL (@ ${sim.falseAlarmTimeS}s)`}
              </div>
            </div>
            <div
              className={`rounded-lg border px-2 py-1.5 ${
                sim.passesDetectionDeadline
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
              }`}
            >
              <div className="font-bold">2. Delay ≤ {LAKE_DETECTION_DEADLINE_S}s</div>
              <div>
                {sim.detectionLatencyS !== null
                  ? `${sim.passesDetectionDeadline ? 'PASS' : 'SLOW'} (+${sim.detectionLatencyS.toFixed(2)}s)`
                  : 'FAIL (Missed)'}
              </div>
            </div>
            <div
              className={`rounded-lg border px-2 py-1.5 ${
                sim.passesAccuracySpec
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
              }`}
            >
              <div className="font-bold">3. Quant ≤ {LAKE_MAX_QUANT_ERROR_MS}</div>
              <div>
                {sim.passesAccuracySpec ? 'PASS' : 'COARSE'} ({sim.quantizationStepMsCm.toFixed(3)})
              </div>
            </div>
            <div
              className={`rounded-lg border px-2 py-1.5 ${
                sim.passesPowerBudget
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
              }`}
            >
              <div className="font-bold">4. Power ≤ {LAKE_MAX_POWER_MW}mW</div>
              <div>
                {sim.passesPowerBudget ? 'PASS' : 'OVER'} ({sim.estimatedPowerMw}mW)
              </div>
            </div>
          </div>

          <div
            data-testid="capstone-status-banner"
            className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11.5px] leading-snug ${
              sim.allRequirementsMet
                ? 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/35 dark:text-emerald-200'
                : 'border-amber-300 bg-white text-zinc-800 dark:border-amber-800/70 dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            {sim.allRequirementsMet ? (
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <span>
              <strong>{sim.allRequirementsMet ? 'Station Qualified (4/4 Specs Met): ' : 'Next Step: '}</strong>
              {sim.diagnosticHint}
            </span>
          </div>
        </div>
      ) : (
        /* TAB 2: ENGINEERING DESIGN DEFENSE */
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="font-bold text-zinc-900 dark:text-zinc-100">
            Engineering Review: Defend Your Odyssey Lake Readout Using Live Measurements
          </div>
          <div className="grid gap-2 sm:grid-cols-3 font-mono text-[11px]">
            <div className="rounded bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
              <div className="text-zinc-500">Your RC Filter</div>
              <div className="mt-0.5 font-bold text-zinc-900 dark:text-zinc-50">
                R={filterRKOhm} kΩ · C={filterCUf} µF → τ={sim.tauS.toFixed(2)} s
              </div>
              <div className="text-zinc-500">Spike peak damped to {sim.spikeFilteredPeakV.toFixed(2)} V</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
              <div className="text-zinc-500">Step Detection Latency</div>
              <div className="mt-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                {sim.detectionLatencyS !== null ? `+${sim.detectionLatencyS.toFixed(2)} s` : 'Not detected'} (Limit ≤ 1.50 s)
              </div>
              <div className="text-zinc-500">Sample period {samplePeriodS.toFixed(2)} s · {confirmSamples}× confirm</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
              <div className="text-zinc-500">Precision &amp; Power</div>
              <div className="mt-0.5 font-bold text-amber-800 dark:text-amber-300">
                {adcBits}-bit ({sim.quantizationStepMsCm.toFixed(3)} mS/cm) · {sim.estimatedPowerMw} mW
              </div>
              <div className="text-zinc-500">{sim.allRequirementsMet ? 'All 4 specs verified!' : 'Tune Tab 1 to hit 4/4'}</div>
            </div>
          </div>

          <div className="border-t border-[#ECEAE4] pt-2.5 dark:border-[#242B37]">
            <div className="font-bold text-zinc-900 dark:text-zinc-100">
              A reviewer asks: “Why not just make τ = 3.0 seconds so EVERY noise spike is crushed to almost zero?” Which defense uses engineering tradeoffs accurately?
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {(
                [
                  {
                    id: 'a',
                    label: 'A 3.0 s RC filter still rejects the spike AND hits the 1.50 s detection deadline easily.',
                  },
                  {
                    id: 'b',
                    label: 'Making τ = 3.0 s stretches rise time past the 1.50 s deadline—an RC low-pass filter trades noise rejection against step response speed, so τ must sit in the window between the 0.15 s spike and the 1.50 s deadline.',
                  },
                  {
                    id: 'c',
                    label: 'Increasing C only changes ADC quantization bits, not response speed.',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`defense-opt-${opt.id}`}
                  onClick={() => setDefenseChoice(opt.id)}
                  className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
                    defenseChoice === opt.id
                      ? opt.id === 'b'
                        ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-rose-600 bg-rose-50 text-rose-950 dark:bg-rose-950/40 dark:text-rose-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {defenseChoice && (
              <div
                data-testid="capstone-defense-verdict"
                className={`mt-2 flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                  defenseChoice === 'b'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
                }`}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {defenseChoice === 'b'
                    ? 'Exact engineering defense! Filtering separates timescales: τ must be much longer than the 0.15 s spike so the spike barely charges C, yet short enough for the genuine step to cross threshold before the 1.50 s deadline.'
                    : 'Check Tab 1 with τ ≈ 3.0 s (e.g., 30 kΩ × 100 µF): you will watch the step cross threshold well after 6.50 s, failing the detection deadline!'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
