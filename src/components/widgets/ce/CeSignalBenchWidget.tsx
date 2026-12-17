import React, { useState } from 'react';
import { CeSignalBenchConfig } from '../../../types/curriculum';
import {
  evaluateClosedLoopCircuit,
  evaluateOhmsCircuit,
  evaluateVoltageDivider,
  classifyDigitalVoltage,
  evaluateMosfetCircuit,
} from '../../../engine/ceSimulations';
import { RotateCcw, Zap, Activity, ShieldAlert, CheckCircle2, Power } from 'lucide-react';

interface Props {
  config: CeSignalBenchConfig;
}

type TopologyOption = 'inverter' | 'nand-series' | 'nor-parallel';

export const CeSignalBenchWidget: React.FC<Props> = ({ config }) => {
  const defaultSupply =
    config.initialVoltage ?? (config.mode === 'mosfet-switch' || config.mode === 'closed-loop' ? 3.3 : 5);
  const [voltage, setVoltage] = useState(defaultSupply);
  const [r1, setR1] = useState(config.initialR1 ?? (config.mode === 'closed-loop' ? 330 : 1000));
  const [r2, setR2] = useState(config.initialR2 ?? 1000);
  const [loopClosed, setLoopClosed] = useState(config.initialLoopClosed ?? false);
  const [gateAV, setGateAV] = useState(config.initialGateV ?? 0);
  const [gateBV, setGateBV] = useState(0);
  const [noiseV, setNoiseV] = useState(0);
  const [probeNode, setProbeNode] = useState<'supply' | 'mid' | 'out'>('out');
  const [activeTopology, setActiveTopology] = useState<
    'single-nmos' | 'inverter' | 'nand-series' | 'nor-parallel'
  >(config.switchTopology ?? 'inverter');

  const handleReset = () => {
    setVoltage(defaultSupply);
    setR1(config.initialR1 ?? (config.mode === 'closed-loop' ? 330 : 1000));
    setR2(config.initialR2 ?? 1000);
    setLoopClosed(config.initialLoopClosed ?? false);
    setGateAV(config.initialGateV ?? 0);
    setGateBV(0);
    setNoiseV(0);
    setProbeNode('out');
    setActiveTopology(config.switchTopology ?? 'inverter');
  };

  if (config.mode === 'closed-loop') {
    const loop = evaluateClosedLoopCircuit(voltage, r1, loopClosed);

    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
        data-testid="ce-signal-bench"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <span className="text-xs font-semibold text-indigo-800">
              Virtual Bench · Battery, Switch &amp; Closed Loop
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>

        {/* Interactive Closed-Loop SVG Schematic */}
        <div className="mb-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <svg
            viewBox="0 0 380 108"
            className="h-24 w-full"
            role="img"
            aria-label={`Battery and indicator lamp loop with switch ${loopClosed ? 'closed' : 'open'}`}
          >
            {/* Battery pack */}
            <rect
              x="16"
              y="22"
              width="72"
              height="64"
              rx="8"
              fill="#EEF2FF"
              stroke="#4F46E5"
              strokeWidth="2"
            />
            <text x="52" y="46" textAnchor="middle" className="fill-indigo-900 text-[10.5px] font-bold">
              BATTERY
            </text>
            <text
              x="52"
              y="66"
              textAnchor="middle"
              className="fill-indigo-700 font-mono text-[13px] font-bold"
            >
              {voltage.toFixed(1)} V
            </text>
            <text x="80" y="34" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
              +
            </text>
            <text x="80" y="80" textAnchor="middle" className="fill-slate-500 font-mono text-[10px] font-bold">
              −
            </text>

            {/* Top wire to switch */}
            <line x1="88" y1="34" x2="128" y2="34" stroke="#4F46E5" strokeWidth="3" />

            {/* Interactive Switch Contacts & Arm */}
            <g
              onClick={() => setLoopClosed((prev) => !prev)}
              className="cursor-pointer"
              role="presentation"
            >
              <rect x="120" y="8" width="66" height="40" rx="6" fill="transparent" />
              <circle cx="130" cy="34" r="4" fill="#1E293B" />
              <circle cx="174" cy="34" r="4" fill="#1E293B" />
              {loopClosed ? (
                <line
                  x1="130"
                  y1="34"
                  x2="174"
                  y2="34"
                  stroke="#059669"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <line
                    x1="130"
                    y1="34"
                    x2="168"
                    y2="16"
                    stroke="#D97706"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <text
                    x="152"
                    y="12"
                    textAnchor="middle"
                    className="fill-amber-800 font-mono text-[9.5px] font-bold"
                  >
                    Gap: {loop.switchGapVoltageV.toFixed(1)} V
                  </text>
                </>
              )}
              <text
                x="152"
                y="49"
                textAnchor="middle"
                className={`text-[9.5px] font-semibold ${loopClosed ? 'fill-emerald-800' : 'fill-amber-800'}`}
              >
                {loopClosed ? 'SWITCH CLOSED' : 'SWITCH OPEN'}
              </text>
            </g>

            {/* Wire from switch to ammeter */}
            <line
              x1="174"
              y1="34"
              x2="210"
              y2="34"
              stroke={loopClosed ? '#059669' : '#94A3B8'}
              strokeWidth="3"
              strokeDasharray={loopClosed ? undefined : '4 3'}
            />

            {/* Ammeter */}
            <circle
              cx="226"
              cy="34"
              r="15"
              fill="#FFFFFF"
              stroke={loopClosed && loop.currentMa > 0 ? '#059669' : '#94A3B8'}
              strokeWidth="2"
            />
            <text
              x="226"
              y="38"
              textAnchor="middle"
              className={`text-[10.5px] font-bold ${
                loopClosed && loop.currentMa > 0 ? 'fill-emerald-700' : 'fill-slate-500'
              }`}
            >
              A
            </text>

            {/* Wire to Indicator Lamp Load */}
            <line
              x1="241"
              y1="34"
              x2="312"
              y2="34"
              stroke={loopClosed ? '#059669' : '#94A3B8'}
              strokeWidth="3"
              strokeDasharray={loopClosed ? undefined : '4 3'}
            />

            {/* Indicator Lamp (330 Ω bulb load) */}
            {loop.lampLit && (
              <circle cx="312" cy="58" r="25" fill="#FEF08A" opacity="0.7" />
            )}
            <circle
              cx="312"
              cy="58"
              r="18"
              fill={loop.lampLit ? '#FDE047' : '#F1F5F9'}
              stroke={loop.lampLit ? '#CA8A04' : '#64748B'}
              strokeWidth="2"
            />
            <line x1="312" y1="34" x2="312" y2="40" stroke={loopClosed ? '#059669' : '#94A3B8'} strokeWidth="3" />
            <text
              x="312"
              y="57"
              textAnchor="middle"
              className="fill-slate-900 text-[9.5px] font-bold"
            >
              LAMP
            </text>
            <text
              x="312"
              y="68"
              textAnchor="middle"
              className="fill-slate-700 font-mono text-[9.5px] font-semibold"
            >
              {r1} Ω
            </text>

            {/* Shared Return / Ground Wire */}
            <line
              x1="312"
              y1="76"
              x2="312"
              y2="94"
              stroke={loopClosed ? '#059669' : '#64748B'}
              strokeWidth="3"
            />
            <line
              x1="52"
              y1="94"
              x2="312"
              y2="94"
              stroke={loopClosed ? '#059669' : '#64748B'}
              strokeWidth="3"
            />
            <line
              x1="52"
              y1="86"
              x2="52"
              y2="94"
              stroke={loopClosed ? '#059669' : '#64748B'}
              strokeWidth="3"
            />
            <text x="184" y="90" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px]">
              Return Wire · Ground (0.0 V)
            </text>
          </svg>
        </div>

        {/* 3 Focused Beginner Readouts (Voltage Push, Switch Gap, Loop Current — zero unintroduced Power clutter) */}
        <div className="mb-2.5 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-2 text-center">
            <div className="text-[11px] font-semibold text-indigo-800">Battery Voltage</div>
            <div
              className="font-mono text-base font-bold tabular-nums text-indigo-950"
              data-testid="ohms-voltage"
            >
              {loop.voltageV.toFixed(1)} V
            </div>
          </div>

          <div
            className={`rounded-lg border p-2 text-center ${
              loopClosed
                ? 'border-slate-200 bg-slate-50'
                : 'border-amber-300 bg-amber-50/80'
            }`}
          >
            <div
              className={`text-[11px] font-semibold ${
                loopClosed ? 'text-slate-600' : 'text-amber-900'
              }`}
            >
              Across Switch Gap
            </div>
            <div
              className={`font-mono text-base font-bold tabular-nums ${
                loopClosed ? 'text-slate-800' : 'text-amber-950'
              }`}
              data-testid="switch-gap-voltage"
            >
              {loop.switchGapVoltageV.toFixed(1)} V
            </div>
          </div>

          <div
            className={`rounded-lg border p-2 text-center ${
              loop.lampLit
                ? 'border-emerald-300 bg-emerald-50/80'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div
              className={`text-[11px] font-semibold ${
                loop.lampLit ? 'text-emerald-800' : 'text-slate-600'
              }`}
            >
              Loop Current (I)
            </div>
            <div
              className={`font-mono text-base font-bold tabular-nums ${
                loop.lampLit ? 'text-emerald-950' : 'text-slate-800'
              }`}
              data-testid="ohms-current"
            >
              {loop.currentMa.toFixed(2)} mA
            </div>
          </div>
        </div>

        {/* Tactile Switch Toggle + Battery Voltage Slider */}
        <div className="mb-2.5 grid items-center gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            data-testid="circuit-switch-toggle"
            aria-pressed={loopClosed}
            onClick={() => setLoopClosed((prev) => !prev)}
            className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              loopClosed
                ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
                : 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100'
            }`}
          >
            <Power className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {loopClosed ? 'Circuit Switch: CLOSED (Lamp ON)' : 'Circuit Switch: OPEN (Tap to Close)'}
            </span>
          </button>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="mb-0.5 flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="ce-loop-v">Battery Voltage</label>
              <span className="font-mono font-semibold tabular-nums">{voltage.toFixed(1)} V</span>
            </div>
            <input
              id="ce-loop-v"
              type="range"
              min={0}
              max={9}
              step={0.3}
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
          <strong className="font-semibold text-slate-900">Bench Probe:</strong>{' '}
          {loopClosed
            ? `Closed loop complete! ${voltage.toFixed(1)} V pushes ${loop.currentMa.toFixed(2)} mA continuously around the ${r1} Ω lamp and back through the return wire.`
            : `Open air gap breaks the loop: current is 0.00 mA everywhere, even though all ${voltage.toFixed(1)} V of battery push still waits across the open switch contacts.`}
        </div>
      </div>
    );
  }

  if (config.mode === 'ohms-meter') {
    const reading = evaluateOhmsCircuit(voltage, r1);
    const overCurrent = reading.currentMa > 25;

    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
        data-testid="ce-signal-bench"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <span className="text-xs font-semibold text-indigo-800">
              Virtual Bench · Ohm&apos;s Law &amp; Heat Power Meter
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>

        {/* SVG schematic */}
        <div className="mb-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <svg
            viewBox="0 0 360 112"
            className="h-24 w-full"
            role="img"
            aria-label="Simple battery and resistor circuit"
          >
            <rect
              x="22"
              y="24"
              width="66"
              height="62"
              rx="8"
              fill="#EEF2FF"
              stroke="#4F46E5"
              strokeWidth="2"
            />
            <text x="55" y="48" textAnchor="middle" className="fill-indigo-800 text-[10.5px] font-bold">
              SUPPLY
            </text>
            <text
              x="55"
              y="68"
              textAnchor="middle"
              className="fill-indigo-600 font-mono text-[13px] font-bold"
            >
              {voltage.toFixed(1)} V
            </text>

            <line x1="88" y1="38" x2="157" y2="38" stroke="#4F46E5" strokeWidth="3" />
            <circle cx="175" cy="38" r="16" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
            <text x="175" y="42" textAnchor="middle" className="fill-emerald-700 text-[11px] font-bold">
              A
            </text>
            <line x1="191" y1="38" x2="265" y2="38" stroke="#4F46E5" strokeWidth="3" />

            <rect
              x="240"
              y="38"
              width="50"
              height="42"
              rx="6"
              fill="#FFFBEB"
              stroke="#D97706"
              strokeWidth="2"
            />
            <text x="265" y="56" textAnchor="middle" className="fill-amber-900 text-[10px] font-bold">
              R
            </text>
            <text
              x="265"
              y="71"
              textAnchor="middle"
              className="fill-amber-800 font-mono text-[11px] font-bold"
            >
              {r1} Ω
            </text>

            <line x1="265" y1="80" x2="265" y2="98" stroke="#64748B" strokeWidth="3" />
            <line x1="55" y1="98" x2="265" y2="98" stroke="#64748B" strokeWidth="3" />
            <line x1="55" y1="86" x2="55" y2="98" stroke="#64748B" strokeWidth="3" />
            <text x="160" y="94" textAnchor="middle" className="fill-slate-500 font-mono text-[9.5px]">
              GND (0.0 V)
            </text>
          </svg>
        </div>

        {/* Live Meter Readouts */}
        <div className="mb-2.5 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-2 text-center">
            <div className="text-[11px] font-semibold text-indigo-800">Voltage (V)</div>
            <div
              className="font-mono text-base font-bold tabular-nums text-indigo-950"
              data-testid="ohms-voltage"
            >
              {reading.voltageV.toFixed(1)} V
            </div>
          </div>
          <div
            className={`rounded-lg border p-2 text-center ${
              overCurrent ? 'border-rose-300 bg-rose-50' : 'border-emerald-200 bg-emerald-50/70'
            }`}
          >
            <div
              className={`text-[11px] font-semibold ${
                overCurrent ? 'text-rose-800' : 'text-emerald-800'
              }`}
            >
              Current (I = V/R)
            </div>
            <div
              className={`font-mono text-base font-bold tabular-nums ${
                overCurrent ? 'text-rose-900' : 'text-emerald-950'
              }`}
              data-testid="ohms-current"
            >
              {reading.currentMa.toFixed(2)} mA
            </div>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2 text-center">
            <div className="text-[11px] font-semibold text-amber-900">Heat Power (V²/R)</div>
            <div className="font-mono text-base font-bold tabular-nums text-amber-950">
              {reading.powerMw.toFixed(1)} mW
            </div>
          </div>
        </div>

        {/* Sliders side-by-side on wide screens for compact landscape fit */}
        <div className="mb-2.5 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="mb-0.5 flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="ce-ohms-v">Supply Voltage (V)</label>
              <span className="font-mono font-semibold tabular-nums">{voltage.toFixed(1)} V</span>
            </div>
            <input
              id="ce-ohms-v"
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="mb-0.5 flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="ce-ohms-r">Resistance (R)</label>
              <span className="font-mono font-semibold tabular-nums">{r1} Ω</span>
            </div>
            <input
              id="ce-ohms-r"
              type="range"
              min={100}
              max={2000}
              step={50}
              value={r1}
              onChange={(e) => setR1(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>
        </div>

        <div
          className={`rounded-lg border px-3 py-2 text-xs ${
            overCurrent
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-slate-200 bg-slate-50 text-slate-700'
          }`}
        >
          <strong className="font-semibold">Bench Probe:</strong>{' '}
          {overCurrent
            ? `Current is ${reading.currentMa.toFixed(2)} mA (> 25 mA indicator LED limit). Raise Resistance R to throttle both current and heat.`
            : `I = ${voltage.toFixed(1)} V / ${r1} Ω = ${reading.currentMa.toFixed(2)} mA, and heat Power P = V × I = V² / R = ${reading.powerMw.toFixed(1)} mW.`}
        </div>
      </div>
    );
  }

  if (config.mode === 'divider-sensor') {
    const reading = evaluateVoltageDivider(voltage, r1, r2);
    const probeVal =
      probeNode === 'supply'
        ? `${reading.vSupply.toFixed(2)} V`
        : probeNode === 'mid'
          ? `${reading.vOut.toFixed(2)} V`
          : '0.00 V';

    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
        data-testid="ce-signal-bench"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <span className="text-xs font-semibold text-indigo-800">
              Virtual Bench · Voltage Divider Sensor
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 hover:bg-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>

        {/* Probe selector */}
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-600">Move Voltmeter Probe:</span>
          {(['supply', 'mid', 'out'] as const).map((node) => (
            <button
              key={node}
              type="button"
              onClick={() => setProbeNode(node)}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                probeNode === node
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {node === 'supply'
                ? 'TP1: Supply (V_in)'
                : node === 'mid'
                  ? 'TP2: Midpoint (V_out)'
                  : 'TP3: Ground (0 V)'}
            </button>
          ))}
        </div>

        <div className="mb-2.5 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-2 text-center">
            <div className="text-[11px] font-semibold text-indigo-800">Probed Point</div>
            <div className="font-mono text-base font-bold tabular-nums text-indigo-950">
              {probeVal}
            </div>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-center">
            <div className="text-[11px] font-semibold text-emerald-800">Midpoint V_out</div>
            <div
              className="font-mono text-base font-bold tabular-nums text-emerald-950"
              data-testid="divider-vout"
            >
              {reading.vOut.toFixed(2)} V
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-center">
            <div className="text-[11px] font-semibold text-slate-600">Loop Current</div>
            <div className="font-mono text-base font-bold tabular-nums text-slate-800">
              {reading.currentMa.toFixed(2)} mA
            </div>
          </div>
        </div>

        <div className="mb-2.5 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="mb-0.5 flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="ce-div-r1">Top Resistor R₁ (Fixed)</label>
              <span className="font-mono font-semibold tabular-nums">{r1} Ω</span>
            </div>
            <input
              id="ce-div-r1"
              type="range"
              min={200}
              max={4000}
              step={200}
              value={r1}
              onChange={(e) => setR1(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="mb-0.5 flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="ce-div-r2">Bottom Resistor R₂ (Sensor)</label>
              <span className="font-mono font-semibold tabular-nums">{r2} Ω</span>
            </div>
            <input
              id="ce-div-r2"
              type="range"
              min={200}
              max={4000}
              step={200}
              value={r2}
              onChange={(e) => setR2(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
          <strong className="font-semibold">Divider Equation:</strong> V_out ={' '}
          {voltage.toFixed(1)} V × ({r2} / ({r1} + {r2})) ={' '}
          <strong>{reading.vOut.toFixed(2)} V</strong>.
        </div>
      </div>
    );
  }

  if (config.mode === 'digital-threshold') {
    const effectiveV = Math.max(0, Math.min(5, Number((voltage + noiseV).toFixed(2))));
    const res = classifyDigitalVoltage(effectiveV);
    const pct = (effectiveV / 5) * 100;

    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
        data-testid="ce-signal-bench"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
            <span className="text-xs font-semibold text-indigo-800">
              Virtual Bench · Digital Thresholds &amp; Noise Margins (5 V)
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 hover:bg-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>

        {/* Voltage band bar */}
        <div className="mb-2.5">
          <div className="relative flex h-9 overflow-hidden rounded-lg border border-slate-300 text-[10px] font-bold">
            <div
              className="flex items-center justify-center bg-slate-200 text-slate-700"
              style={{ width: '16%' }}
            >
              LOW (0)
            </div>
            <div
              className="flex items-center justify-center border-x border-amber-300 bg-amber-100 text-amber-800"
              style={{ width: '32%' }}
            >
              FORBIDDEN (0.8–2.4 V)
            </div>
            <div
              className="flex items-center justify-center bg-emerald-100 text-emerald-800"
              style={{ width: '52%' }}
            >
              HIGH (1) ≥ 2.4 V
            </div>
            <div
              className="absolute top-0 bottom-0 w-1 bg-indigo-700 shadow-sm transition-all"
              style={{ left: `calc(${pct}% - 2px)` }}
            />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
            <span>0.0 V</span>
            <span>0.8 V</span>
            <span>2.4 V</span>
            <span>5.0 V</span>
          </div>
        </div>

        <div className="mb-2.5 grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
            <div className="text-[11px] font-semibold text-slate-500">Measured Wire Voltage</div>
            <div className="font-mono text-lg font-bold tabular-nums text-slate-900">
              {res.measuredVoltageV.toFixed(2)} V
            </div>
          </div>
          <div
            className={`rounded-lg border p-2.5 ${
              res.bit === 1
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : res.bit === 0
                  ? 'border-slate-300 bg-slate-100 text-slate-900'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            <div className="text-[11px] font-semibold opacity-75">Interpreted Digital Bit</div>
            <div
              className="font-mono text-sm font-bold"
              data-testid="digital-threshold-state"
            >
              {res.state}
            </div>
          </div>
        </div>

        <div className="mb-2.5 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="mb-0.5 flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="ce-dig-v">Signal Voltage</label>
              <span className="font-mono font-semibold tabular-nums">{voltage.toFixed(1)} V</span>
            </div>
            <input
              id="ce-dig-v"
              type="range"
              min={0}
              max={5}
              step={0.1}
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <div className="mb-0.5 flex justify-between text-xs font-medium text-slate-700">
              <label htmlFor="ce-dig-noise">Inject Wire Noise</label>
              <span className="font-mono font-semibold tabular-nums">
                {noiseV >= 0 ? `+${noiseV.toFixed(1)}` : noiseV.toFixed(1)} V
              </span>
            </div>
            <input
              id="ce-dig-noise"
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={noiseV}
              onChange={(e) => setNoiseV(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
          <strong className="font-semibold">Receiver Check:</strong> {res.marginNote}
        </div>
      </div>
    );
  }

  // mode === 'mosfet-switch'
  const supplyV = 3.3;
  const thresholdV = 1.2;
  const cmosMode = Boolean(config.cmosPullUp);
  const showTopologyTabs =
    Boolean(config.allowTopologySwitch) ||
    config.switchTopology === 'nand-series' ||
    config.switchTopology === 'nor-parallel' ||
    cmosMode;

  const mos = evaluateMosfetCircuit(
    activeTopology,
    gateAV,
    gateBV,
    supplyV,
    1000,
    thresholdV,
    cmosMode
  );
  const twoInputs = activeTopology === 'nand-series' || activeTopology === 'nor-parallel';

  const topologyLabels: { id: TopologyOption; label: string }[] = [
    { id: 'inverter', label: 'Inverter (NOT)' },
    { id: 'nand-series', label: 'Series NAND' },
    { id: 'nor-parallel', label: 'Parallel NOR' },
  ];

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
      data-testid="ce-signal-bench"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <span className="text-xs font-semibold text-indigo-800">
            Virtual Bench · {cmosMode ? 'Complementary CMOS' : 'MOSFET Transistor'} Switch (V_th ={' '}
            {thresholdV.toFixed(1)} V)
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700 hover:bg-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {/* Topology Switcher for CE1.6 & CE1.7 */}
      {showTopologyTabs && (
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-600">Gate Topology:</span>
          {topologyLabels.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setActiveTopology(opt.id)}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTopology === opt.id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Controls for Gate A (with continuous 0.0–3.3 V slider + LOW/HIGH buttons) & optional Gate B */}
      <div className={`mb-2.5 grid gap-2.5 ${twoInputs ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="ce-mos-ga" className="text-xs font-semibold text-slate-700">
              Gate A Voltage (V_G)
            </label>
            <span
              className={`font-mono text-xs font-bold tabular-nums ${
                mos.switchAClosed ? 'text-emerald-800' : 'text-slate-700'
              }`}
            >
              {gateAV.toFixed(1)} V · NMOS {mos.switchAClosed ? 'CLOSED' : 'OPEN'}
            </span>
          </div>
          {!twoInputs && (
            <input
              id="ce-mos-ga"
              type="range"
              min={0}
              max={supplyV}
              step={0.1}
              value={gateAV}
              onChange={(e) => setGateAV(Number(e.target.value))}
              className="mb-1.5 w-full accent-indigo-600"
            />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setGateAV(0)}
              className={`flex-1 rounded-md border py-1 text-xs font-semibold whitespace-nowrap ${
                !mos.switchAClosed
                  ? 'border-slate-800 bg-slate-800 text-white'
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              0.0 V (LOW · 0)
            </button>
            <button
              type="button"
              onClick={() => setGateAV(supplyV)}
              className={`flex-1 rounded-md border py-1 text-xs font-semibold whitespace-nowrap ${
                mos.switchAClosed
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              3.3 V (HIGH · 1)
            </button>
          </div>
        </div>

        {twoInputs && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">Gate B Voltage</span>
              <span
                className={`font-mono text-xs font-bold tabular-nums ${
                  mos.switchBClosed ? 'text-emerald-800' : 'text-slate-700'
                }`}
              >
                {gateBV.toFixed(1)} V · NMOS {mos.switchBClosed ? 'CLOSED' : 'OPEN'}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGateBV(0)}
                className={`flex-1 rounded-md border py-1 text-xs font-semibold whitespace-nowrap ${
                  !mos.switchBClosed
                    ? 'border-slate-800 bg-slate-800 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                0.0 V (LOW · 0)
              </button>
              <button
                type="button"
                onClick={() => setGateBV(supplyV)}
                className={`flex-1 rounded-md border py-1 text-xs font-semibold whitespace-nowrap ${
                  mos.switchBClosed
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                3.3 V (HIGH · 1)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Output probe readouts */}
      <div className="mb-2.5 grid grid-cols-3 gap-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-center">
          <div className="text-[11px] font-semibold text-slate-500">Pull-Down to GND</div>
          <div
            className={`font-mono text-xs font-bold ${
              mos.pullDownConducting ? 'text-amber-800' : 'text-slate-700'
            }`}
          >
            {mos.pullDownConducting ? 'CONDUCTING' : 'OPEN (BLOCKED)'}
          </div>
        </div>
        <div
          className={`rounded-lg border p-2 text-center ${
            mos.outputBit === 1
              ? 'border-emerald-300 bg-emerald-50'
              : 'border-slate-300 bg-slate-100'
          }`}
        >
          <div className="text-[11px] font-semibold text-slate-600">Output Y (V_out)</div>
          <div
            className="font-mono text-sm font-bold tabular-nums text-slate-900"
            data-testid="mosfet-vout"
          >
            {mos.vOutV.toFixed(1)} V (Bit {mos.outputBit})
          </div>
        </div>
        <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-2 text-center">
          <div className="text-[11px] font-semibold text-indigo-800">
            {cmosMode ? 'Steady DC Current' : 'Pull-Up Current'}
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-indigo-950">
            {mos.currentMa.toFixed(2)} mA
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 px-3 py-2 text-xs text-indigo-950">
        <strong className="font-semibold">Channel Probe:</strong> {mos.diagnosticNote}
      </div>
    </div>
  );
};
