import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Search, Wrench } from 'lucide-react';
import type { EeDcCircuitConfig } from '../../../types/curriculum';
import {
  evaluateCircuitFault,
  evaluateDcNetwork,
  evaluateTheveninLoad,
  type FaultScenarioId,
} from '../../../engine/eeCourseSimulations';

interface EeDcCircuitWidgetProps {
  config: EeDcCircuitConfig;
}

export const EeDcCircuitWidget: React.FC<EeDcCircuitWidgetProps> = ({ config }) => {
  const [topology, setTopology] = useState<'series' | 'parallel'>('series');
  const [vs, setVs] = useState(config.initialVs ?? 6);
  const [r1, setR1] = useState(config.initialR1 ?? 1000);
  const [r2, setR2] = useState(config.initialR2 ?? 2000);

  // Thevenin state
  const [rLoad, setRLoad] = useState(500);

  // Fault diagnosis state
  const [faultId, setFaultId] = useState<FaultScenarioId>(config.faultType ?? 'open-r2');
  const [probedSupply, setProbedSupply] = useState(false);
  const [probedMid, setProbedMid] = useState(true);
  const [probedCurrent, setProbedCurrent] = useState(false);
  const [selectedFaultGuess, setSelectedFaultGuess] = useState<FaultScenarioId | null>(null);

  const dc = useMemo(() => evaluateDcNetwork(topology, vs, r1, r2), [topology, vs, r1, r2]);
  const thev = useMemo(() => evaluateTheveninLoad(3.0, 500, rLoad), [rLoad]);
  const fault = useMemo(() => evaluateCircuitFault(faultId), [faultId]);

  return (
    <div
      className="rounded-xl border border-amber-300/70 bg-amber-50/35 p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-dc-circuit-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Virtual Electronics Workbench · DC Circuits &amp; Diagnostics
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {config.promptHint ??
              'Compare series & parallel paths, verify KCL/KVL sums, or isolate a hidden bench fault with targeted probe measurements.'}
          </p>
        </div>
      </div>

      {(config.mode === 'series-parallel' || config.mode === 'kcl-kvl') && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['series', 'parallel'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopology(t)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  topology === t
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
                }`}
              >
                {t} Connection
              </button>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="space-y-2.5 text-xs">
                <label className="block">
                  <div className="flex justify-between font-medium">
                    <span>Source Voltage (Vs)</span>
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{vs} V</span>
                  </div>
                  <input type="range" min={3} max={12} step={1} value={vs} onChange={(e) => setVs(Number(e.target.value))} className="mt-1 w-full accent-amber-600" />
                </label>
                <label className="block">
                  <div className="flex justify-between font-medium">
                    <span>Resistor R1</span>
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{r1} Ω</span>
                  </div>
                  <input type="range" min={200} max={3000} step={200} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="mt-1 w-full accent-amber-600" />
                </label>
                <label className="block">
                  <div className="flex justify-between font-medium">
                    <span>Resistor R2</span>
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{r2} Ω</span>
                  </div>
                  <input type="range" min={200} max={3000} step={200} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="mt-1 w-full accent-amber-600" />
                </label>
              </div>
            </div>

            <div className="min-w-0 space-y-2 rounded-lg border border-[#E6E4DD] bg-white p-3 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="font-bold text-zinc-500">Live Node &amp; Branch Probe Readings</div>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">R_eq</div>
                  <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{dc.rEqOhm} Ω</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">I_total</div>
                  <div className="text-sm font-bold text-amber-800 dark:text-amber-300">{dc.iTotalMa} mA</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">R1: V1 · I1</div>
                  <div className="font-bold text-zinc-900 dark:text-zinc-50">{dc.v1V} V · {dc.i1Ma} mA</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">R2: V2 · I2</div>
                  <div className="font-bold text-zinc-900 dark:text-zinc-50">{dc.v2V} V · {dc.i2Ma} mA</div>
                </div>
              </div>
              <div className="rounded-md border border-emerald-300/70 bg-emerald-50/70 p-2 text-[11.5px] text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                {topology === 'series'
                  ? `KVL Check: V1 (${dc.v1V} V) + V2 (${dc.v2V} V) = ${(dc.v1V + dc.v2V).toFixed(2)} V = Vs (${vs} V). Same current (${dc.iTotalMa} mA) flows through both resistors.`
                  : `KCL Check: I1 (${dc.i1Ma} mA) + I2 (${dc.i2Ma} mA) = ${(dc.i1Ma + dc.i2Ma).toFixed(2)} mA = I_total. Adding a parallel branch ALWAYS lowers R_eq below the smallest resistor!`}
              </div>
            </div>
          </div>
        </div>
      )}

      {config.mode === 'thevenin-source' && (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
            Thevenin Equivalent Bench: V_th = 3.00 V in series with R_th = 500 Ω (exact equivalent of 6 V + 1 kΩ/1 kΩ divider!)
          </div>
          <label className="block text-xs">
            <div className="flex justify-between font-medium">
              <span>Connected Load Resistance (R_load)</span>
              <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{rLoad} Ω</span>
            </div>
            <input
              type="range"
              min={100}
              max={5000}
              step={100}
              value={rLoad}
              onChange={(e) => setRLoad(Number(e.target.value))}
              className="mt-1 w-full accent-amber-600"
            />
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs">
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">V_load</div>
              <div className="text-sm font-bold text-amber-800 dark:text-amber-300">{thev.vLoadV} V</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">I_load</div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{thev.iLoadMa} mA</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">P_load</div>
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{thev.pLoadMw} mW</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Efficiency</div>
              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{thev.efficiencyPct}%</div>
            </div>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Notice two classic rules: maximum power transfer ({evaluateTheveninLoad(3.0, 500, 500).pLoadMw} mW) happens when{' '}
            <span className="font-mono font-semibold">R_load = R_th = 500 Ω</span> (50% efficiency), whereas preserving voltage accuracy requires{' '}
            <span className="font-mono font-semibold">R_load ≥ 10 × R_th</span>!
          </p>
        </div>
      )}

      {config.mode === 'fault-diagnosis' && (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Mystery Bench Fault (Nominal: 6.0 V rail, R1 = 1 kΩ, R2 = 1 kΩ → Expected V_mid = 3.00 V, I = 3.00 mA)
            </div>
            <div className="flex gap-1.5">
              {(['open-r2', 'short-r2', 'high-rsource'] as const).map((f, idx) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setFaultId(f);
                    setProbedSupply(false);
                    setProbedMid(true);
                    setProbedCurrent(false);
                    setSelectedFaultGuess(null);
                  }}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${
                    faultId === f
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  Case #{idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Targeted Probes */}
          <div className="grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setProbedMid(true)}
              className="rounded-lg border border-amber-400/70 bg-amber-50/50 p-2.5 text-left text-xs dark:bg-amber-950/30"
            >
              <div className="flex items-center gap-1 font-semibold text-amber-900 dark:text-amber-300">
                <Search className="h-3.5 w-3.5" />
                Probe 1: V_mid
              </div>
              <div className="mt-1 font-mono text-base font-bold text-zinc-900 dark:text-zinc-50">
                {probedMid ? `${fault.vMidNodeV.toFixed(2)} V` : 'Click to probe'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setProbedSupply(true)}
              className="rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] p-2.5 text-left text-xs hover:border-amber-400 dark:border-[#323B4B] dark:bg-[#0E1117]"
            >
              <div className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                <Search className="h-3.5 w-3.5" />
                Probe 2: Supply Rail V_s
              </div>
              <div className="mt-1 font-mono text-base font-bold text-zinc-900 dark:text-zinc-50">
                {probedSupply ? `${fault.vSupplyNodeV.toFixed(2)} V` : 'Click to measure'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setProbedCurrent(true)}
              className="rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] p-2.5 text-left text-xs hover:border-amber-400 dark:border-[#323B4B] dark:bg-[#0E1117]"
            >
              <div className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                <Search className="h-3.5 w-3.5" />
                Probe 3: Supply Current I_s
              </div>
              <div className="mt-1 font-mono text-base font-bold text-zinc-900 dark:text-zinc-50">
                {probedCurrent ? `${fault.iSupplyMa.toFixed(2)} mA` : 'Click to measure'}
              </div>
            </button>
          </div>

          <div className="rounded-lg border border-sky-300/70 bg-sky-50/70 p-2.5 text-xs text-sky-950 dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-200">
            <strong>Diagnostic Hint (Next Useful Measurement):</strong> {fault.hintNextMeasurement}
          </div>

          {/* Identify the Fault */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
              <Wrench className="h-3.5 w-3.5" />
              Diagnose the Fault &amp; Explain What Your Measurements Ruled Out:
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'open-r2', label: 'Open R2 (broken ground leg)' },
                  { id: 'short-r2', label: 'Shorted R2 (midpoint pinned to GND)' },
                  { id: 'high-rsource', label: 'Weak Battery (high source resistance)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedFaultGuess(opt.id)}
                  className={`rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                    selectedFaultGuess === opt.id
                      ? opt.id === faultId
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'border-rose-600 bg-rose-50 text-rose-950 dark:bg-rose-950/40 dark:text-rose-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {selectedFaultGuess && (
              <div
                className={`mt-2 flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                  selectedFaultGuess === faultId
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                    : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
                }`}
              >
                {selectedFaultGuess === faultId ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>
                  {selectedFaultGuess === faultId
                    ? fault.correctDiagnosis
                    : 'Check your probes again! Compare V_supply and I_supply against what each candidate fault would force.'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
