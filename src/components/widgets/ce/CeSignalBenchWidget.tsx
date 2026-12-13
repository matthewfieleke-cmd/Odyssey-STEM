import React, { useState } from 'react';
import { CeSignalBenchConfig } from '../../../types/curriculum';
import {
  evaluateOhmsCircuit,
  evaluateVoltageDivider,
  classifyDigitalVoltage,
  evaluateMosfetCircuit,
} from '../../../engine/ceSimulations';
import { RotateCcw, Zap, Activity, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface Props {
  config: CeSignalBenchConfig;
}

export const CeSignalBenchWidget: React.FC<Props> = ({ config }) => {
  const [voltage, setVoltage] = useState(config.initialVoltage ?? 5);
  const [r1, setR1] = useState(config.initialR1 ?? 1000);
  const [r2, setR2] = useState(config.initialR2 ?? 1000);
  const [gateAV, setGateAV] = useState(config.initialGateV ?? 0);
  const [gateBV, setGateBV] = useState(0);
  const [noiseV, setNoiseV] = useState(0);
  const [probeNode, setProbeNode] = useState<'supply' | 'mid' | 'out'>('out');

  const topology = config.switchTopology ?? 'inverter';

  const handleReset = () => {
    setVoltage(config.initialVoltage ?? 5);
    setR1(config.initialR1 ?? 1000);
    setR2(config.initialR2 ?? 1000);
    setGateAV(config.initialGateV ?? 0);
    setGateBV(0);
    setNoiseV(0);
    setProbeNode('out');
  };

  if (config.mode === 'ohms-meter') {
    const reading = evaluateOhmsCircuit(voltage, r1);
    const overCurrent = reading.currentMa > 25;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-signal-bench">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Virtual Bench · Ohm&apos;s Law Meter
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* SVG schematic */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4">
          <svg viewBox="0 0 360 120" className="w-full h-28" role="img" aria-label="Simple battery and resistor circuit">
            <rect x="22" y="28" width="66" height="64" rx="8" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
            <text x="55" y="54" textAnchor="middle" className="fill-indigo-800 text-[11px] font-bold">SOURCE</text>
            <text x="55" y="74" textAnchor="middle" className="fill-indigo-600 text-[13px] font-mono font-bold">{voltage.toFixed(1)} V</text>

            {/* Top wire */}
            <line x1="88" y1="42" x2="155" y2="42" stroke="#4F46E5" strokeWidth="3" />
            {/* Ammeter circle */}
            <circle cx="175" cy="42" r="18" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
            <text x="175" y="46" textAnchor="middle" className="fill-emerald-700 text-[11px] font-bold">A</text>
            <line x1="193" y1="42" x2="265" y2="42" stroke="#4F46E5" strokeWidth="3" />

            {/* Resistor */}
            <rect x="242" y="42" width="46" height="44" rx="6" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
            <text x="265" y="61" textAnchor="middle" className="fill-amber-900 text-[10px] font-bold">R</text>
            <text x="265" y="76" textAnchor="middle" className="fill-amber-800 text-[11px] font-mono font-bold">{r1} Ω</text>

            {/* Return wire */}
            <line x1="265" y1="86" x2="265" y2="104" stroke="#64748B" strokeWidth="3" />
            <line x1="55" y1="104" x2="265" y2="104" stroke="#64748B" strokeWidth="3" />
            <line x1="55" y1="92" x2="55" y2="104" stroke="#64748B" strokeWidth="3" />
            <text x="160" y="100" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">GND (0.0 V)</text>
          </svg>
        </div>

        {/* Live Meter Readouts */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-2.5 text-center">
            <div className="text-[11px] font-semibold text-indigo-700 uppercase">Voltage (V)</div>
            <div className="text-lg font-mono font-bold text-indigo-950" data-testid="ohms-voltage">
              {reading.voltageV.toFixed(1)} V
            </div>
          </div>
          <div className={`border rounded-lg p-2.5 text-center ${overCurrent ? 'bg-rose-50 border-rose-300' : 'bg-emerald-50/70 border-emerald-200'}`}>
            <div className={`text-[11px] font-semibold uppercase ${overCurrent ? 'text-rose-700' : 'text-emerald-700'}`}>
              Current (I)
            </div>
            <div className={`text-lg font-mono font-bold ${overCurrent ? 'text-rose-800' : 'text-emerald-950'}`} data-testid="ohms-current">
              {reading.currentMa.toFixed(2)} mA
            </div>
          </div>
          <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-2.5 text-center">
            <div className="text-[11px] font-semibold text-amber-800 uppercase">Power (P)</div>
            <div className="text-lg font-mono font-bold text-amber-950">
              {reading.powerMw.toFixed(1)} mW
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-3 mb-4">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <label htmlFor="ce-ohms-v">Supply Voltage</label>
              <span className="font-mono font-semibold">{voltage.toFixed(1)} V</span>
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
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <label htmlFor="ce-ohms-r">Resistance (R)</label>
              <span className="font-mono font-semibold">{r1} Ω</span>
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

        <div className={`text-xs rounded-lg p-3 border ${overCurrent ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
          <strong className="font-semibold">Bench Probe:</strong>{' '}
          {overCurrent
            ? `Current is ${reading.currentMa} mA (> 25 mA limit for a typical indicator LED). Increase Resistance (R) or lower Supply Voltage to protect the component.`
            : `I = V / R = ${voltage.toFixed(1)} V / ${r1} Ω = ${reading.currentMa.toFixed(2)} mA. Try doubling R while keeping V fixed to verify current halves.`}
        </div>
      </div>
    );
  }

  if (config.mode === 'divider-sensor') {
    const reading = evaluateVoltageDivider(voltage, r1, r2);
    const probeVal =
      probeNode === 'supply' ? `${reading.vSupply.toFixed(2)} V` : probeNode === 'mid' ? `${reading.vOut.toFixed(2)} V` : '0.00 V';

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-signal-bench">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Virtual Bench · Voltage Divider Sensor
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Probe selector */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-slate-600">Move Voltmeter Probe:</span>
          {(['supply', 'mid', 'out'] as const).map((node) => (
            <button
              key={node}
              type="button"
              onClick={() => setProbeNode(node)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                probeNode === node
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {node === 'supply' ? 'TP1: Supply (Vdd)' : node === 'mid' ? 'TP2: Midpoint (Vout)' : 'TP3: Ground (GND)'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-2.5 text-center">
            <div className="text-[11px] font-semibold text-indigo-700 uppercase">Probed Node</div>
            <div className="text-lg font-mono font-bold text-indigo-950">{probeVal}</div>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 text-center">
            <div className="text-[11px] font-semibold text-emerald-700 uppercase">Vout (Mid)</div>
            <div className="text-lg font-mono font-bold text-emerald-950" data-testid="divider-vout">
              {reading.vOut.toFixed(2)} V
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center">
            <div className="text-[11px] font-semibold text-slate-600 uppercase">Loop Current</div>
            <div className="text-lg font-mono font-bold text-slate-800">{reading.currentMa.toFixed(2)} mA</div>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <label htmlFor="ce-div-r1">Top Resistor R1 (Fixed Reference)</label>
              <span className="font-mono font-semibold">{r1} Ω</span>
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
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <label htmlFor="ce-div-r2">Bottom Resistor R2 (Sensor Resistance)</label>
              <span className="font-mono font-semibold">{r2} Ω</span>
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

        <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
          <strong className="font-semibold">Divider Equation:</strong>{' '}
          Vout = {voltage.toFixed(1)} V × ({r2} / ({r1} + {r2})) = <strong>{reading.vOut.toFixed(2)} V</strong>.
          When R1 = R2, Vout sits at exactly half the supply ({(voltage / 2).toFixed(2)} V).
        </div>
      </div>
    );
  }

  if (config.mode === 'digital-threshold') {
    const effectiveV = Math.max(0, Math.min(5, Number((voltage + noiseV).toFixed(2))));
    const res = classifyDigitalVoltage(effectiveV);
    const pct = (effectiveV / 5) * 100;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-signal-bench">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Virtual Bench · Digital Noise Margins (5 V Logic)
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Voltage band bar */}
        <div className="mb-4">
          <div className="relative h-10 rounded-lg overflow-hidden border border-slate-300 flex text-[10px] font-bold">
            <div className="bg-slate-200 text-slate-700 flex items-center justify-center" style={{ width: '16%' }}>
              LOW (0)
            </div>
            <div className="bg-amber-100 text-amber-800 border-x border-amber-300 flex items-center justify-center" style={{ width: '32%' }}>
              FORBIDDEN (0.8–2.4 V)
            </div>
            <div className="bg-emerald-100 text-emerald-800 flex items-center justify-center" style={{ width: '52%' }}>
              HIGH (1) ≥ 2.4 V
            </div>
            <div
              className="absolute top-0 bottom-0 w-1 bg-indigo-700 shadow-sm transition-all"
              style={{ left: `calc(${pct}% - 2px)` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
            <span>0.0 V</span>
            <span>0.8 V</span>
            <span>2.4 V</span>
            <span>5.0 V</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="text-[11px] font-semibold text-slate-500 uppercase">Measured Pin Voltage</div>
            <div className="text-xl font-mono font-bold text-slate-900">{res.measuredVoltageV.toFixed(2)} V</div>
          </div>
          <div
            className={`border rounded-lg p-3 ${
              res.bit === 1
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : res.bit === 0
                  ? 'bg-slate-100 border-slate-300 text-slate-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <div className="text-[11px] font-semibold uppercase opacity-75">Interpreted Logic State</div>
            <div className="text-base font-mono font-bold" data-testid="digital-threshold-state">{res.state}</div>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <label htmlFor="ce-dig-v">Nominal Wire Signal</label>
              <span className="font-mono font-semibold">{voltage.toFixed(1)} V</span>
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
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
              <label htmlFor="ce-dig-noise">Inject Electrical Noise</label>
              <span className="font-mono font-semibold">{noiseV >= 0 ? `+${noiseV.toFixed(1)}` : noiseV.toFixed(1)} V</span>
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

        <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
          <strong className="font-semibold">Receiver Diagnostic:</strong> {res.marginNote}
        </div>
      </div>
    );
  }

  // mode === 'mosfet-switch'
  const mos = evaluateMosfetCircuit(topology, gateAV, gateBV);
  const twoInputs = topology === 'nand-series' || topology === 'nor-parallel';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-signal-bench">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Virtual Bench · MOSFET Transistor Switch ({topology.replace('-', ' ').toUpperCase()})
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Controls for Gate A & optional Gate B */}
      <div className={`grid gap-3 mb-4 ${twoInputs ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700">Gate A Input</span>
            <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${mos.switchAClosed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
              {gateAV.toFixed(1)} V ({mos.switchAClosed ? 'CLOSED' : 'OPEN'})
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setGateAV(0)}
              className={`flex-1 py-1.5 rounded text-xs font-semibold border ${gateAV < 2 ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-700 border-slate-300'}`}
            >
              0.0 V (LOW)
            </button>
            <button
              type="button"
              onClick={() => setGateAV(5)}
              className={`flex-1 py-1.5 rounded text-xs font-semibold border ${gateAV >= 2 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'}`}
            >
              5.0 V (HIGH)
            </button>
          </div>
        </div>

        {twoInputs && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">Gate B Input</span>
              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${mos.switchBClosed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                {gateBV.toFixed(1)} V ({mos.switchBClosed ? 'CLOSED' : 'OPEN'})
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGateBV(0)}
                className={`flex-1 py-1.5 rounded text-xs font-semibold border ${gateBV < 2 ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-700 border-slate-300'}`}
              >
                0.0 V (LOW)
              </button>
              <button
                type="button"
                onClick={() => setGateBV(5)}
                className={`flex-1 py-1.5 rounded text-xs font-semibold border ${gateBV >= 2 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'}`}
              >
                5.0 V (HIGH)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Output probe readouts */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Path to GND</div>
          <div className={`text-sm font-mono font-bold ${mos.pullDownConducting ? 'text-amber-700' : 'text-slate-600'}`}>
            {mos.pullDownConducting ? 'CONDUCTING' : 'BLOCKED'}
          </div>
        </div>
        <div className={`border rounded-lg p-2.5 text-center ${mos.outputBit === 1 ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-100 border-slate-300'}`}>
          <div className="text-[11px] font-semibold text-slate-600 uppercase">Output Vout</div>
          <div className="text-base font-mono font-bold text-slate-900" data-testid="mosfet-vout">
            {mos.vOutV.toFixed(1)} V (Bit {mos.outputBit})
          </div>
        </div>
        <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-2.5 text-center">
          <div className="text-[11px] font-semibold text-indigo-700 uppercase">Pull-Up Current</div>
          <div className="text-base font-mono font-bold text-indigo-950">{mos.currentMa.toFixed(2)} mA</div>
        </div>
      </div>

      <div className="text-xs rounded-lg p-3 bg-indigo-50/60 border border-indigo-200 text-indigo-950">
        <strong className="font-semibold">Channel Probe:</strong> {mos.diagnosticNote}
      </div>
    </div>
  );
};
