import React, { useState } from 'react';
import { CeMemoryClockConfig } from '../../../types/curriculum';
import {
  Bit,
  createDFlipFlopState,
  setDFlipFlopInput,
  pulseDFlipFlopClock,
  pulseRegister4Bit,
  Register4BitState,
  stepBinaryCounter,
  intToBitArray,
  createRam8x8State,
  pulseRamClock,
} from '../../../engine/ceSimulations';
import { Clock, RotateCcw, Database, CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  config: CeMemoryClockConfig;
}

export const CeMemoryClockWidget: React.FC<Props> = ({ config }) => {
  // Mode 1: D Flip-Flop
  const [dff, setDff] = useState(() => createDFlipFlopState(1, 0));
  const [predictedQ, setPredictedQ] = useState<Bit | null>(null);
  const [predictionFeedback, setPredictionFeedback] = useState<string | null>(null);

  // Mode 2: 4-Bit Register
  const [reg, setReg] = useState<Register4BitState>({
    dataIn: config.initialBits ?? 10,
    loadEnable: true,
    storedValue: 0,
    clockCycle: 0,
    lastEvent: 'Set 4-bit Data-In, toggle Load Enable, and pulse the rising clock edge ↑.',
  });

  // Mode 3: Counter Rollover
  const bitWidth = config.bitWidth ?? 4;
  const [counterVal, setCounterVal] = useState(config.initialBits ?? 13);
  const [rolloverCount, setRolloverCount] = useState(0);

  // Mode 4: 8x8 RAM
  const [ram, setRam] = useState(() => createRam8x8State());

  if (config.mode === 'd-flipflop') {
    const handlePulseClock = () => {
      const next = pulseDFlipFlopClock(dff);
      if (predictedQ !== null) {
        if (predictedQ === next.storedQ) {
          setPredictionFeedback(
            `Spot on! Rising clock edge ↑ captured D=${dff.dInput} into Q=${next.storedQ}.`
          );
        } else {
          setPredictionFeedback(
            `Not quite: on a rising edge ↑, Q always copies whatever D is right then (D=${dff.dInput} -> Q=${next.storedQ}).`
          );
        }
      }
      setDff(next);
      setPredictedQ(null);
    };

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-memory-clock">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Edge-Triggered D Flip-Flop · Predict Before Clock ↑
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setDff(createDFlipFlopState(1, 0));
              setPredictedQ(null);
              setPredictionFeedback(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Flip-flop visual block */}
        <div className="grid grid-cols-3 gap-2.5 items-center bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4">
          <div>
            <div className="text-[10px] font-semibold uppercase text-slate-500 mb-1">1. Set Input D (Between Edges)</div>
            <button
              type="button"
              onClick={() => setDff((s) => setDFlipFlopInput(s, s.dInput === 1 ? 0 : 1))}
              className={`w-full py-2 rounded-lg font-mono text-sm font-bold border ${
                dff.dInput ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-800 border-slate-300'
              }`}
              data-testid="dff-toggle-d"
            >
              D = {dff.dInput}
            </button>
          </div>

          <div className="bg-slate-900 text-white rounded-lg p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">D Flip-Flop</div>
            <div className="text-xs font-mono text-amber-300 my-0.5">Cycle #{dff.clockCycle}</div>
            <button
              type="button"
              onClick={handlePulseClock}
              className="mt-1 w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded text-xs font-bold"
              data-testid="dff-clock-pulse"
            >
              Clock ↑ Edge
            </button>
          </div>

          <div className={`rounded-lg border p-3 text-center ${dff.storedQ ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-100 border-slate-300'}`}>
            <div className="text-[10px] font-semibold uppercase text-slate-500">Stored Q</div>
            <div className="text-2xl font-mono font-bold text-slate-900" data-testid="dff-q-value">
              {dff.storedQ}
            </div>
          </div>
        </div>

        {/* Predict Next Q */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50/70 border border-indigo-200 rounded-lg p-3 mb-3">
          <span className="text-xs font-semibold text-indigo-950">
            2. Predict Q after next Clock ↑:
          </span>
          <div className="flex gap-1.5">
            {([0, 1] as Bit[]).map((bit) => (
              <button
                key={bit}
                type="button"
                onClick={() => setPredictedQ(bit)}
                className={`px-3 py-1 rounded text-xs font-mono font-bold border ${
                  predictedQ === bit
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                Q = {bit}
              </button>
            ))}
          </div>
        </div>

        {predictionFeedback && (
          <div className="text-xs rounded-lg p-2.5 mb-3 bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{predictionFeedback}</span>
          </div>
        )}

        {/* Event Trace */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
          <div className="text-[10px] font-semibold uppercase text-slate-500 mb-1">Timing Trace (Latest Events)</div>
          <ul className="space-y-1 text-xs font-mono text-slate-700">
            {dff.history.slice(-4).map((h, i) => (
              <li key={i} className="truncate">
                [t={h.cycle}] {h.event}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (config.mode === 'register-4bit') {
    const inBits = intToBitArray(reg.dataIn, 4);
    const storedBits = intToBitArray(reg.storedValue, 4);

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-memory-clock">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              4-Bit Register · Parallel Flip-Flops + Load Enable
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setReg({
                dataIn: config.initialBits ?? 10,
                loadEnable: true,
                storedValue: 0,
                clockCycle: 0,
                lastEvent: 'Register cleared.',
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
              <span>Data Bus In (4-bit)</span>
              <span className="font-mono text-indigo-700">{inBits.join('')} ({reg.dataIn})</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {inBits.map((b, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    setReg((s) => ({ ...s, dataIn: s.dataIn ^ (1 << (3 - i)) }))
                  }
                  className={`py-1.5 rounded font-mono text-sm font-bold border ${
                    b ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-lg p-3">
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
              <span>Stored Q3..Q0</span>
              <span className="font-mono text-emerald-400">{storedBits.join('')} ({reg.storedValue})</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {storedBits.map((b, i) => (
                <div
                  key={i}
                  className={`py-1.5 rounded text-center font-mono text-sm font-bold border ${
                    b ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <button
            type="button"
            onClick={() => setReg((s) => ({ ...s, loadEnable: !s.loadEnable }))}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${
              reg.loadEnable
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            Load Enable = {reg.loadEnable ? '1 (WRITE)' : '0 (HOLD)'}
          </button>
          <button
            type="button"
            onClick={() => setReg((s) => pulseRegister4Bit(s))}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950"
            data-testid="reg-clock-pulse"
          >
            Pulse Clock ↑ (Cycle #{reg.clockCycle})
          </button>
        </div>

        <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
          <strong className="font-semibold">Bus Diagnostic:</strong> {reg.lastEvent}
        </div>
      </div>
    );
  }

  if (config.mode === 'counter-rollover') {
    const bits = intToBitArray(counterVal, bitWidth);
    const maxVal = Math.pow(2, bitWidth) - 1;

    const handleStep = () => {
      const res = stepBinaryCounter(counterVal, bitWidth);
      setCounterVal(res.nextValue);
      if (res.rolledOver) setRolloverCount((c) => c + 1);
    };

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-memory-clock">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              {bitWidth}-Bit Synchronous Binary Counter (0..{maxVal})
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setCounterVal(config.initialBits ?? 13);
              setRolloverCount(0);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <div className="bg-slate-900 text-white rounded-xl p-4 mb-4">
          <div className="flex justify-between text-xs text-slate-300 mb-2">
            <span>Binary State ({bitWidth} Flip-Flops)</span>
            <span className="font-mono font-bold text-emerald-400">
              {bits.join('')}₂ = {counterVal}₁₀ (Rollovers: {rolloverCount})
            </span>
          </div>
          <div className="flex justify-center gap-2 my-2">
            {bits.map((b, i) => (
              <div
                key={i}
                className={`w-10 h-11 rounded-lg flex items-center justify-center font-mono text-xl font-bold border ${
                  b ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {b}
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-2 mt-3">
            <button
              type="button"
              onClick={handleStep}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950"
            >
              Pulse Clock ↑ (+1)
            </button>
          </div>
        </div>

        <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
          <strong className="font-semibold">Counter Rule:</strong> A {bitWidth}-bit counter feeds its own output through a{' '}
          <code className="font-mono">+1</code> incrementer back to D. At {maxVal} ({'1'.repeat(bitWidth)}₂), the next pulse wraps to{' '}
          <code className="font-mono">{'0'.repeat(bitWidth)}₂</code> (0) and pulses a Terminal Count carry signal!
        </div>
      </div>
    );
  }

  // mode === 'ram-8x8'
  const selectedVal = ram.cells[ram.address];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-memory-clock">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            8 × 8-Bit Addressed SRAM · Decoder + Write Enable
          </span>
        </div>
        <button
          type="button"
          onClick={() => setRam(createRam8x8State())}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* 8 Memory Cells in a crisp 4x2 grid */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {ram.cells.map((val, addr) => {
          const isSelected = ram.address === addr;
          return (
            <button
              key={addr}
              type="button"
              onClick={() => setRam((s) => ({ ...s, address: addr }))}
              className={`rounded-lg border p-2 text-left transition-all ${
                isSelected
                  ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="text-[10px] font-mono font-semibold text-slate-500">
                ADDR [{addr}] ({addr.toString(2).padStart(3, '0')})
              </div>
              <div className="text-sm font-mono font-bold text-slate-900">
                {val} <span className="text-[10px] text-slate-500">0x{val.toString(16).toUpperCase().padStart(2, '0')}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bus controls */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
            <label htmlFor="ce-ram-datain">Data-In Byte (0..255)</label>
            <span className="font-mono text-indigo-700">{ram.dataIn}</span>
          </div>
          <input
            id="ce-ram-datain"
            type="range"
            min={0}
            max={255}
            value={ram.dataIn}
            onChange={(e) => setRam((s) => ({ ...s, dataIn: Number(e.target.value) }))}
            className="w-full accent-indigo-600"
          />
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between">
          <div className="text-[11px] font-semibold text-slate-600">
            Selected RAM[{ram.address}] Output
          </div>
          <div className="text-base font-mono font-bold text-emerald-700">
            {selectedVal} (0x{selectedVal.toString(16).toUpperCase().padStart(2, '0')})
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          onClick={() => setRam((s) => ({ ...s, writeEnable: !s.writeEnable }))}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border ${
            ram.writeEnable
              ? 'bg-indigo-600 text-white border-indigo-700'
              : 'bg-slate-100 text-slate-700 border-slate-300'
          }`}
        >
          Write Enable (WE) = {ram.writeEnable ? '1 (WRITE)' : '0 (READ ONLY)'}
        </button>
        <button
          type="button"
          onClick={() => setRam((s) => pulseRamClock(s))}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950"
          data-testid="ram-clock-pulse"
        >
          Pulse Clock ↑
        </button>
      </div>

      <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-indigo-600" />
        <span>{ram.lastEvent}</span>
      </div>
    </div>
  );
};
