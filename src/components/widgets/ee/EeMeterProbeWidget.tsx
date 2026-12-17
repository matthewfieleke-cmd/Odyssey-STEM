import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Gauge, Zap } from 'lucide-react';
import type { EeMeterProbeConfig } from '../../../types/curriculum';
import {
  evaluateBasicOhmPower,
  evaluateMeterPlacement,
  evaluateReferenceNodeShift,
  type MeterPlacementMode,
  type ReferenceNodeId,
} from '../../../engine/eeCourseSimulations';

interface EeMeterProbeWidgetProps {
  config: EeMeterProbeConfig;
}

export const EeMeterProbeWidget: React.FC<EeMeterProbeWidgetProps> = ({ config }) => {
  const [voltageV, setVoltageV] = useState(config.initialVoltageV ?? 6);
  const [resistanceOhm, setResistanceOhm] = useState(config.initialResistanceOhm ?? 300);
  const [groundNode, setGroundNode] = useState<ReferenceNodeId>('node-0');
  const [meterMode, setMeterMode] = useState<MeterPlacementMode>('voltmeter-parallel');
  const [predictedSafe, setPredictedSafe] = useState<'safe' | 'unsafe' | null>(null);
  const [meterTested, setMeterTested] = useState(false);

  const basic = useMemo(
    () => evaluateBasicOhmPower(voltageV, resistanceOhm),
    [voltageV, resistanceOhm]
  );
  const refShift = useMemo(() => evaluateReferenceNodeShift(groundNode), [groundNode]);
  const meter = useMemo(() => evaluateMeterPlacement(meterMode), [meterMode]);

  return (
    <div
      className="rounded-xl border border-amber-300/70 bg-amber-50/35 p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-meter-probe-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Virtual Electronics Workbench · Quantities &amp; Meters
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {config.promptHint ??
              'Inspect schematic nodes, place meters cleanly, and reconcile every reading with V = I·R and P = V·I.'}
          </p>
        </div>
        <span className="rounded-md border border-amber-300/70 bg-white px-2 py-0.5 font-mono text-[10.5px] text-amber-900 dark:border-amber-800 dark:bg-[#0E1117] dark:text-amber-300">
          {config.mode === 'meter-placement'
            ? 'Digital Multimeter: R_Voltmeter = 10 MΩ · R_Ammeter = 0.5 Ω'
            : 'Model: Ideal DC Battery Loop'}
        </span>
      </div>

      {config.mode === 'quantities-power' && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Live Schematic */}
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              Live Schematic · Single Loop with Power Dissipation
            </div>
            <svg
              viewBox="0 0 280 150"
              className="mt-2 h-36 w-full rounded bg-slate-50 dark:bg-[#0B0E14]"
              aria-label="Single loop DC circuit schematic"
            >
              {/* Wires */}
              <rect x="48" y="30" width="184" height="90" fill="none" stroke="#64748B" strokeWidth="2.5" rx="4" />
              {/* Battery Source on left */}
              <rect x="34" y="55" width="28" height="40" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" rx="4" />
              <text x="48" y="72" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400E" fontFamily="monospace">
                {basic.voltageV}V
              </text>
              <text x="48" y="86" textAnchor="middle" fontSize="9" fill="#B45309" fontFamily="monospace">
                + / −
              </text>
              {/* Current Arrow on top wire */}
              <line x1="110" y1="30" x2="155" y2="30" stroke="#D97706" strokeWidth="3" />
              <polygon points="155,24 166,30 155,36" fill="#D97706" />
              <text x="136" y="20" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#B45309" fontFamily="monospace">
                I = {basic.currentMa} mA
              </text>
              {/* Resistor on right */}
              <rect
                x="218"
                y="50"
                width="28"
                height="50"
                rx="4"
                fill={basic.powerMw > 250 ? '#FEE2E2' : '#ECFDF5'}
                stroke={basic.powerMw > 250 ? '#DC2626' : '#059669'}
                strokeWidth="2"
              />
              <text
                x="232"
                y="72"
                textAnchor="middle"
                fontSize="10"
                fontWeight="bold"
                fill={basic.powerMw > 250 ? '#991B1B' : '#065F46'}
                fontFamily="monospace"
              >
                {basic.resistanceOhm}Ω
              </text>
              <text x="232" y="88" textAnchor="middle" fontSize="8.5" fill="#475569" fontFamily="monospace">
                {basic.powerMw}mW
              </text>
              {/* Ground Reference */}
              <line x1="140" y1="120" x2="140" y2="134" stroke="#64748B" strokeWidth="2" />
              <line x1="128" y1="134" x2="152" y2="134" stroke="#64748B" strokeWidth="2" />
              <line x1="133" y1="139" x2="147" y2="139" stroke="#64748B" strokeWidth="2" />
              <text x="165" y="138" fontSize="9" fill="#64748B" fontFamily="monospace">
                0 V Ref
              </text>
            </svg>

            <div className="mt-3 space-y-2.5 text-xs">
              <label className="block">
                <div className="flex justify-between font-medium text-zinc-700 dark:text-zinc-300">
                  <span>Source Voltage (V)</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{voltageV.toFixed(1)} V</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={voltageV}
                  onChange={(e) => setVoltageV(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-600"
                />
              </label>

              <label className="block">
                <div className="flex justify-between font-medium text-zinc-700 dark:text-zinc-300">
                  <span>Load Resistance (R)</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{resistanceOhm} Ω</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1000}
                  step={50}
                  value={resistanceOhm}
                  onChange={(e) => setResistanceOhm(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-600"
                />
              </label>
            </div>
          </div>

          {/* Live Readout + 1/4 W Rating Check */}
          <div className="min-w-0 space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              Live Meter &amp; Energy Audit (1/4 W = 250 mW Resistor Limit)
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
                <div className="text-[10.5px] text-zinc-500">Current (I = V/R)</div>
                <div className="mt-0.5 font-mono text-base font-bold text-zinc-900 dark:text-zinc-50">
                  {basic.currentMa} mA
                </div>
              </div>
              <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
                <div className="text-[10.5px] text-zinc-500">Power (P = V·I)</div>
                <div
                  className={`mt-0.5 font-mono text-base font-bold ${
                    basic.powerMw > 250
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {basic.powerMw} mW
                </div>
              </div>
              <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
                <div className="text-[10.5px] text-zinc-500">Charge in 10 s (Q = I·t)</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  {basic.chargeCoulombsIn10s} C
                </div>
              </div>
              <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
                <div className="text-[10.5px] text-zinc-500">Energy in 10 s (E = P·t)</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  {basic.energyJoulesIn10s} J
                </div>
              </div>
            </div>

            <div
              className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                basic.powerMw > 250
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              }`}
            >
              {basic.powerMw > 250 ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>
                {basic.powerMw > 250
                  ? `Thermal Overload! ${basic.powerMw} mW exceeds a standard 250 mW (1/4 W) resistor rating. Raise R or lower V so P = V²/R ≤ 250 mW.`
                  : `Within 250 mW rating (${Math.round((basic.powerMw / 250) * 100)}% of thermal limit). Notice doubling V quadruples power because P = V²/R!`}
              </span>
            </div>
          </div>
        </div>
      )}

      {config.mode === 'reference-node' && (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Move the Black 0 V Reference Clip (9 V source across series R1 = 1 kΩ &amp; R2 = 2 kΩ):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'node-0', label: 'GND at Bottom (Node 0)' },
                  { id: 'node-1', label: 'GND at Midpoint (Node 1)' },
                  { id: 'node-2', label: 'GND at Top Rail (Node 2)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGroundNode(opt.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    groundNode === opt.id
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:border-amber-400 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {(['node-2', 'node-1', 'node-0'] as const).map((nid) => (
              <div
                key={nid}
                className={`rounded-lg border p-2.5 text-xs ${
                  groundNode === nid
                    ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-[#ECEAE4] bg-[#FAF9F6] dark:border-[#242B37] dark:bg-[#0E1117]'
                }`}
              >
                <div className="font-semibold text-zinc-500">
                  {nid === 'node-2' ? 'Node 2 (Top)' : nid === 'node-1' ? 'Node 1 (Mid)' : 'Node 0 (Bottom)'}
                  {groundNode === nid ? ' · 0 V REF' : ''}
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
                  {refShift.nodeVoltages[nid] > 0 ? '+' : ''}
                  {refShift.nodeVoltages[nid].toFixed(1)} V
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-emerald-300/70 bg-emerald-50/60 p-2.5 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
            <strong>Physical Invariance Check:</strong> Regardless of which node is labeled 0 V, the{' '}
            <em>difference</em> across R1 is always <span className="font-mono font-bold">+{refShift.vAcrossR1.toFixed(1)} V</span>,
            across R2 is <span className="font-mono font-bold">+{refShift.vAcrossR2.toFixed(1)} V</span>, and loop current stays{' '}
            <span className="font-mono font-bold">{refShift.currentMa.toFixed(1)} mA</span>! Voltage is always measured between TWO points.
          </div>
        </div>
      )}

      {config.mode === 'meter-placement' && (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
            Choose Meter Connection (6.0 V Source + 1 kΩ Load), Predict Outcome, Then Energize:
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                { id: 'voltmeter-parallel', label: 'Voltmeter in PARALLEL across 1 kΩ load' },
                { id: 'voltmeter-series', label: 'Voltmeter in SERIES with 1 kΩ load' },
                { id: 'ammeter-series', label: 'Ammeter in SERIES (loop broken)' },
                { id: 'ammeter-parallel', label: 'Ammeter in PARALLEL across 1 kΩ load' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMeterMode(opt.id);
                  setPredictedSafe(null);
                  setMeterTested(false);
                }}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  meterMode === opt.id
                    ? 'border-amber-600 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-200'
                    : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEAE4] pt-2.5 dark:border-[#242B37]">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Predict first:</span>
            <button
              type="button"
              onClick={() => setPredictedSafe('safe')}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                predictedSafe === 'safe'
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Valid &amp; Safe Reading
            </button>
            <button
              type="button"
              onClick={() => setPredictedSafe('unsafe')}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                predictedSafe === 'unsafe'
                  ? 'border-rose-600 bg-rose-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Disturbs Circuit or Blows Fuse
            </button>
            <button
              type="button"
              disabled={!predictedSafe}
              onClick={() => setMeterTested(true)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-45"
            >
              <Gauge className="h-3.5 w-3.5" />
              Energize &amp; Read Meter
            </button>
          </div>

          {meterTested && (
            <div
              className={`rounded-lg border p-3 text-xs ${
                meter.isSafeAndValid
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5" />
                  DMM Display: {meter.measuredReading}
                </span>
                <span>
                  Load: {meter.actualLoadVoltageV} V · {meter.actualLoadCurrentMa} mA
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed">{meter.diagnosticMessage}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
