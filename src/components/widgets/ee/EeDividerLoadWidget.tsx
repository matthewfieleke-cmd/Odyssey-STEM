import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Gauge, Plug, RotateCcw } from 'lucide-react';
import type { EeDividerLoadConfig } from '../../../types/curriculum';
import {
  E26_DESIGN_OPTIONS,
  evaluateLoadedVoltageDivider,
} from '../../../engine/eeCourseSimulations';

interface EeDividerLoadWidgetProps {
  config: EeDividerLoadConfig;
}

export const EeDividerLoadWidget: React.FC<EeDividerLoadWidgetProps> = ({ config }) => {
  const [activeTab, setActiveTab] = useState<'investigate-drop' | 'design-challenge'>(
    config.initialTab ?? 'investigate-drop'
  );

  // Part 1: Unloaded -> Predict -> Connect 1 kΩ Load -> Probe all 3 currents
  const [unloadedPred, setUnloadedPred] = useState<'6v' | '3v' | '1.5v' | null>(null);
  const [unloadedMeasured, setUnloadedMeasured] = useState(false);

  const [loadedPred, setLoadedPred] = useState<'stays-3v' | 'drops-2v' | 'drops-1v' | null>(null);
  const [loadConnected, setLoadConnected] = useState(false);

  const [probedTop, setProbedTop] = useState(false);
  const [probedBot, setProbedBot] = useState(false);
  const [probedLoad, setProbedLoad] = useState(false);

  // Part 2: Design Challenge — choose equal divider resistors R_div to stay within 5% of 3.00 V (>= 2.85 V)
  const [designRdiv, setDesignRdiv] = useState<number>(1000);
  const [designTested, setDesignTested] = useState(false);

  const part1State = useMemo(
    () => evaluateLoadedVoltageDivider(1000, loadConnected, 1000, 6.0),
    [loadConnected]
  );

  const designState = useMemo(
    () => evaluateLoadedVoltageDivider(designRdiv, true, 1000, 6.0),
    [designRdiv]
  );

  const baselineLoaded = useMemo(() => evaluateLoadedVoltageDivider(1000, true, 1000, 6.0), []);
  const allThreeCurrentsProbed = probedTop && probedBot && probedLoad;

  return (
    <div
      className="rounded-xl border border-amber-300/80 bg-amber-50/40 p-3 sm:p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-divider-load-widget"
    >
      {/* Header & Tabs */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 sm:mb-3 sm:gap-2">
        <div>
          <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-800 sm:text-[11px] dark:text-amber-300">
            Model Lesson E2.6 · Loaded Voltage Divider Workbench
          </div>
          <p className="hidden text-xs text-zinc-600 sm:block dark:text-zinc-400">
            Ideal 6.00 V source · Ideal voltmeter (∞ Ω) · Predict before measuring, then probe all three currents.
          </p>
        </div>

        <div role="tablist" aria-label="Divider Lab Parts" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'investigate-drop'}
            onClick={() => setActiveTab('investigate-drop')}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
              activeTab === 'investigate-drop'
                ? 'border-amber-600 bg-amber-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
            }`}
          >
            1. Investigate 3 V → 2 V Drop
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'design-challenge'}
            onClick={() => setActiveTab('design-challenge')}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
              activeTab === 'design-challenge'
                ? 'border-amber-600 bg-amber-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
            }`}
          >
            2. Design Challenge (±5% Spec)
          </button>
        </div>
      </div>

      {activeTab === 'investigate-drop' ? (
        <div className="space-y-2.5">
          {/* Interactive Schematic + Live Voltmeter */}
          <div className="grid gap-2.5 md:grid-cols-[1.15fr_0.85fr]">
            <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500">
                <span>6.00 V Source + 1 kΩ / 1 kΩ Divider</span>
                <span className="font-mono text-amber-800 dark:text-amber-300">
                  {loadConnected ? '1 kΩ CONNECTED' : 'Unloaded'}
                </span>
              </div>

              <svg
                viewBox="0 0 340 190"
                className="mt-1.5 h-36 w-full rounded bg-slate-50 sm:mt-2 sm:h-48 dark:bg-[#0B0E14]"
                aria-label="Voltage divider schematic with optional 1 kilo-ohm load"
              >
                {/* Left 6V Source rail */}
                <line x1="44" y1="26" x2="155" y2="26" stroke="#475569" strokeWidth="2.5" />
                <line x1="44" y1="26" x2="44" y2="70" stroke="#475569" strokeWidth="2.5" />
                <rect x="26" y="70" width="36" height="44" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                <text x="44" y="90" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400E" fontFamily="monospace">
                  6.0V
                </text>
                <text x="44" y="104" textAnchor="middle" fontSize="8.5" fill="#B45309" fontFamily="monospace">
                  Ideal
                </text>
                <line x1="44" y1="114" x2="44" y2="162" stroke="#475569" strokeWidth="2.5" />
                {/* Ground rail */}
                <line x1="44" y1="162" x2="275" y2="162" stroke="#475569" strokeWidth="2.5" />
                <line x1="155" y1="162" x2="155" y2="174" stroke="#475569" strokeWidth="2" />
                <line x1="143" y1="174" x2="167" y2="174" stroke="#475569" strokeWidth="2" />
                <line x1="148" y1="179" x2="162" y2="179" stroke="#475569" strokeWidth="2" />

                {/* Top Resistor R1 = 1 kΩ */}
                <line x1="155" y1="26" x2="155" y2="42" stroke="#475569" strokeWidth="2.5" />
                <rect x="139" y="42" width="32" height="38" rx="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
                <text x="155" y="59" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#0369A1" fontFamily="monospace">
                  R1
                </text>
                <text x="155" y="72" textAnchor="middle" fontSize="9" fill="#0369A1" fontFamily="monospace">
                  1 kΩ
                </text>
                <line x1="155" y1="80" x2="155" y2="104" stroke="#475569" strokeWidth="2.5" />
                {probedTop && (
                  <text x="108" y="64" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#0284C7" fontFamily="monospace">
                    {part1State.iTopMa.toFixed(2)} mA ↓
                  </text>
                )}

                {/* Midpoint Node */}
                <circle cx="155" cy="94" r="4.5" fill="#D97706" />
                <line x1="155" y1="94" x2="275" y2="94" stroke="#D97706" strokeWidth="2.5" />
                <text x="214" y="85" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#B45309" fontFamily="monospace">
                  V_mid = {unloadedMeasured || loadConnected ? `${part1State.vOutV.toFixed(2)} V` : '?.?? V'}
                </text>

                {/* Bottom Resistor R2 = 1 kΩ */}
                <rect x="139" y="106" width="32" height="38" rx="4" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
                <text x="155" y="123" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#047857" fontFamily="monospace">
                  R2
                </text>
                <text x="155" y="136" textAnchor="middle" fontSize="9" fill="#047857" fontFamily="monospace">
                  1 kΩ
                </text>
                <line x1="155" y1="144" x2="155" y2="162" stroke="#475569" strokeWidth="2.5" />
                {probedBot && (
                  <text x="108" y="128" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#059669" fontFamily="monospace">
                    {part1State.iBotMa.toFixed(2)} mA ↓
                  </text>
                )}

                {/* Load Branch R_load = 1 kΩ (switchable) */}
                {loadConnected ? (
                  <>
                    <line x1="275" y1="94" x2="275" y2="106" stroke="#DC2626" strokeWidth="2.5" />
                    <rect x="257" y="106" width="36" height="38" rx="4" fill="#FEF2F2" stroke="#DC2626" strokeWidth="2" />
                    <text x="275" y="123" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#991B1B" fontFamily="monospace">
                      R_L
                    </text>
                    <text x="275" y="136" textAnchor="middle" fontSize="9" fill="#991B1B" fontFamily="monospace">
                      1 kΩ
                    </text>
                    <line x1="275" y1="144" x2="275" y2="162" stroke="#DC2626" strokeWidth="2.5" />
                    {probedLoad && (
                      <text x="226" y="128" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#DC2626" fontFamily="monospace">
                        {part1State.iLoadMa.toFixed(2)} mA ↓
                      </text>
                    )}
                  </>
                ) : (
                  <>
                    <circle cx="275" cy="94" r="3.5" fill="none" stroke="#94A3B8" strokeWidth="2" />
                    <text x="275" y="126" textAnchor="middle" fontSize="9" fill="#64748B" fontFamily="monospace">
                      Open
                    </text>
                    <text x="275" y="138" textAnchor="middle" fontSize="8.5" fill="#64748B" fontFamily="monospace">
                      (No Load)
                    </text>
                  </>
                )}
              </svg>
            </div>

            {/* Step-by-Step Prediction & Measurement Panel */}
            <div className="min-w-0 space-y-2.5 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
              {/* Step A: Unloaded Midpoint */}
              <div>
                <div className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100">
                  Step A · Predict Unloaded Midpoint Voltage:
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: '6v', label: '6.00 V' },
                      { id: '3v', label: '3.00 V' },
                      { id: '1.5v', label: '1.50 V' },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      data-testid={`pred-unloaded-${o.id}`}
                      onClick={() => setUnloadedPred(o.id)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                        unloadedPred === o.id
                          ? 'border-amber-600 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-200'
                          : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    data-testid="btn-measure-unloaded"
                    disabled={!unloadedPred}
                    onClick={() => setUnloadedMeasured(true)}
                    className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-45"
                  >
                    <Gauge className="h-3.5 w-3.5" />
                    Measure
                  </button>
                </div>
                {unloadedMeasured && (
                  <p className="mt-1 text-[11.5px] text-emerald-800 dark:text-emerald-300">
                    Voltmeter reads <strong className="font-mono">3.00 V</strong> (6 V × 1 kΩ / 2 kΩ).
                  </p>
                )}
              </div>

              {/* Step B: Connect 1 kΩ Load */}
              <div className="border-t border-[#ECEAE4] pt-2.5 dark:border-[#242B37]">
                <div className="text-[11px] font-bold text-zinc-900 dark:text-zinc-100">
                  Step B · Now Connect a 1 kΩ Load to Ground — Predict New V_mid:
                </div>
                <div className="mt-1.5 grid gap-1.5">
                  {(
                    [
                      { id: 'stays-3v', label: 'Stays 3.00 V (divider holds steady)' },
                      { id: 'drops-2v', label: 'Drops to 2.00 V (load pulls midpoint down)' },
                      { id: 'drops-1v', label: 'Drops to 1.00 V' },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      data-testid={`pred-loaded-${o.id}`}
                      onClick={() => setLoadedPred(o.id)}
                      className={`rounded-md border px-2.5 py-1.5 text-left text-xs font-medium ${
                        loadedPred === o.id
                          ? 'border-amber-600 bg-amber-50 font-semibold text-amber-950 dark:bg-amber-950/40 dark:text-amber-200'
                          : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="btn-connect-load"
                    disabled={!loadedPred || loadConnected}
                    onClick={() => setLoadConnected(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-45"
                  >
                    <Plug className="h-3.5 w-3.5" />
                    {loadConnected ? '1 kΩ Load Connected → 2.00 V!' : 'Connect 1 kΩ Load & Reveal'}
                  </button>
                  {loadConnected && (
                    <button
                      type="button"
                      onClick={() => {
                        setLoadConnected(false);
                        setProbedTop(false);
                        setProbedBot(false);
                        setProbedLoad(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:border-[#323B4B] dark:text-zinc-300"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Disconnect
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Step C: Probe All 3 Resistor Currents */}
          {loadConnected && (
            <div className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 sm:p-3.5 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Step C · Probe All 3 Resistor Currents to Explain Why 3.00 V Fell to 2.00 V:
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2">
                <button
                  type="button"
                  data-testid="probe-current-top"
                  onClick={() => setProbedTop(true)}
                  className={`rounded-lg border p-2 text-left text-[11px] transition-colors sm:p-2.5 sm:text-xs ${
                    probedTop
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/30'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] hover:border-sky-400 dark:border-[#323B4B] dark:bg-[#0E1117]'
                  }`}
                >
                  <div className="font-semibold text-sky-800 dark:text-sky-300">R1 (1 kΩ)</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-zinc-900 sm:text-base dark:text-zinc-50">
                    {probedTop ? `${part1State.iTopMa.toFixed(2)} mA` : 'Probe I_top'}
                  </div>
                </button>
                <button
                  type="button"
                  data-testid="probe-current-bot"
                  onClick={() => setProbedBot(true)}
                  className={`rounded-lg border p-2 text-left text-[11px] transition-colors sm:p-2.5 sm:text-xs ${
                    probedBot
                      ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] hover:border-emerald-400 dark:border-[#323B4B] dark:bg-[#0E1117]'
                  }`}
                >
                  <div className="font-semibold text-emerald-800 dark:text-emerald-300">R2 (1 kΩ)</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-zinc-900 sm:text-base dark:text-zinc-50">
                    {probedBot ? `${part1State.iBotMa.toFixed(2)} mA` : 'Probe I_bot'}
                  </div>
                </button>
                <button
                  type="button"
                  data-testid="probe-current-load"
                  onClick={() => setProbedLoad(true)}
                  className={`rounded-lg border p-2 text-left text-[11px] transition-colors sm:p-2.5 sm:text-xs ${
                    probedLoad
                      ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] hover:border-rose-400 dark:border-[#323B4B] dark:bg-[#0E1117]'
                  }`}
                >
                  <div className="font-semibold text-rose-800 dark:text-rose-300">R_L (1 kΩ)</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-zinc-900 sm:text-base dark:text-zinc-50">
                    {probedLoad ? `${part1State.iLoadMa.toFixed(2)} mA` : 'Probe I_load'}
                  </div>
                </button>
              </div>

              {allThreeCurrentsProbed && (
                <div
                  data-testid="e26-kcl-explanation"
                  className="mt-2 rounded-lg border border-emerald-300 bg-emerald-50 p-2.5 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200"
                >
                  <strong>KCL + Parallel Proof Complete!</strong> All <span className="font-mono font-bold">4.00 mA</span> must flow through{' '}
                  <span className="font-mono">R1</span> before splitting evenly into <span className="font-mono font-bold">2.00 mA</span> through{' '}
                  <span className="font-mono">R2</span> and <span className="font-mono font-bold">2.00 mA</span> through{' '}
                  <span className="font-mono">R_L</span> (<span className="font-mono">R2 || R_L = 500 Ω</span>). That extra 1.00 mA in{' '}
                  <span className="font-mono">R1</span> increases its drop from 3.00 V to{' '}
                  <span className="font-mono font-bold">4.00 mA × 1 kΩ = 4.00 V</span>, leaving only{' '}
                  <span className="font-mono font-bold">6.00 V − 4.00 V = 2.00 V</span> at the midpoint!
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* PART 2: ENGINEERING DESIGN CHALLENGE */
        <div className="space-y-2.5 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div>
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Engineering Requirement: Keep the 1 kΩ Loaded Output Within 5% of 3.00 V (V_out ≥ 2.85 V) Using Equal Divider Resistors
            </div>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              Select a lower pair of equal divider resistors so the 1 kΩ load steals a much smaller fraction of R1’s current—then measure what that stability costs in supply current and battery power!
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {E26_DESIGN_OPTIONS.map((opt) => (
              <button
                key={opt.rDivOhm}
                type="button"
                data-testid={`design-rdiv-${opt.rDivOhm}`}
                onClick={() => {
                  setDesignRdiv(opt.rDivOhm);
                  setDesignTested(true);
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  designRdiv === opt.rDivOhm
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:border-amber-400 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs">
            <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
              <div className="text-[10.5px] text-zinc-500">Loaded V_out</div>
              <div
                className={`mt-0.5 text-base font-bold ${
                  designState.meetsFivePercentSpec
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {designState.vOutV.toFixed(3)} V
              </div>
              <div className="text-[10px] text-zinc-500">
                −{designState.percentDropFrom3V.toFixed(1)}% from 3.00 V
              </div>
            </div>

            <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
              <div className="text-[10.5px] text-zinc-500">Supply Current I_top</div>
              <div className="mt-0.5 text-base font-bold text-amber-800 dark:text-amber-300">
                {designState.iTopMa.toFixed(2)} mA
              </div>
              <div className="text-[10px] text-zinc-500">
                {(designState.iTopMa / baselineLoaded.iTopMa).toFixed(1)}× original 4.00 mA
              </div>
            </div>

            <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
              <div className="text-[10.5px] text-zinc-500">Load Current I_L</div>
              <div className="mt-0.5 text-base font-bold text-zinc-900 dark:text-zinc-50">
                {designState.iLoadMa.toFixed(2)} mA
              </div>
              <div className="text-[10px] text-zinc-500">
                Bleed I_bot: {designState.iBotMa.toFixed(2)} mA
              </div>
            </div>

            <div className="rounded-lg bg-[#FAF9F6] p-2.5 dark:bg-[#0E1117]">
              <div className="text-[10.5px] text-zinc-500">Total Supply Power</div>
              <div className="mt-0.5 text-base font-bold text-zinc-900 dark:text-zinc-50">
                {designState.pSupplyMw.toFixed(1)} mW
              </div>
              <div className="text-[10px] text-zinc-500">
                Load uses {designState.pLoadMw.toFixed(1)} mW
              </div>
            </div>
          </div>

          <div
            data-testid="e26-design-verdict"
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
              designState.meetsFivePercentSpec
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200'
            }`}
          >
            {designState.meetsFivePercentSpec ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>
              {designState.meetsFivePercentSpec
                ? `Spec Met! ${designRdiv} Ω / ${designRdiv} Ω holds the loaded output at ${designState.vOutV.toFixed(3)} V (only ${designState.percentDropFrom3V.toFixed(2)}% below 3.00 V, within the 5% spec). Tradeoff measured: supply current jumps from 4.00 mA to ${designState.iTopMa.toFixed(2)} mA (${(designState.iTopMa / baselineLoaded.iTopMa).toFixed(1)}× higher power—most wasted as heat in R1 and R2!). That is why engineers add an op-amp buffer in Module 5.`
                : `Spec Missed (${designState.vOutV.toFixed(3)} V is ${designState.percentDropFrom3V.toFixed(1)}% below 3.00 V; target ≥ 2.85 V). ${
                    designTested
                      ? `Measure R_th = R_div / 2 = ${designState.theveninROhm} Ω: to keep sag under 5% into a 1 kΩ load, R_th must be ≤ 52.6 Ω (so R_div ≤ 105 Ω). Try 100 Ω or 50 Ω!`
                      : 'Choose a smaller equal resistor pair above to test against the ≥ 2.85 V requirement.'
                  }`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
