import React, { useState } from 'react';
import { CeAdderOverflowConfig } from '../../../types/curriculum';
import {
  evaluateTwoBitAdder,
  stepBinaryCounter,
  intToBitArray,
} from '../../../engine/ceSimulations';
import { Eye, EyeOff, Play, RotateCcw, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';

interface Props {
  config: CeAdderOverflowConfig;
}

export const CeAdderOverflowWidget: React.FC<Props> = ({ config }) => {
  const [activeTab, setActiveTab] = useState<'two-bit-adder' | 'counter-design'>(
    config.initialTab ?? 'two-bit-adder'
  );

  // Tab 1: 2-bit unsigned adder ("Where did the 4 go?")
  const [valA, setValA] = useState(config.initialA ?? 3); // 11₂ = 3
  const [valB, setValB] = useState(config.initialB ?? 1); // 01₂ = 1
  const [carryRevealed, setCarryRevealed] = useState(false);
  const [traceStage, setTraceStage] = useState<0 | 1 | 2>(0); // 0 = idle, 1 = Bit 0 probed, 2 = Bit 1 + Cout probed

  // Tab 2: Design a counter for 0..20
  const targetMax = config.targetMaxCount ?? 20;
  const [counterBits, setCounterBits] = useState<number>(4);
  const [counterVal, setCounterVal] = useState<number>(15);
  const [lastRollover, setLastRollover] = useState(false);

  const trace = evaluateTwoBitAdder(valA, valB);

  const handleToggleBit = (which: 'A' | 'B', bitPos: 1 | 0) => {
    const mask = bitPos === 1 ? 2 : 1;
    if (which === 'A') setValA((v) => v ^ mask);
    else setValB((v) => v ^ mask);
    setTraceStage(0);
  };

  const handleStepCarryTrace = () => {
    setTraceStage((s) => (s === 0 ? 1 : s === 1 ? 2 : 0));
    if (traceStage === 1) setCarryRevealed(true);
  };

  const handleSelectCounterWidth = (w: number) => {
    setCounterBits(w);
    const maxForWidth = Math.pow(2, w) - 1;
    setCounterVal(Math.min(15, maxForWidth));
    setLastRollover(false);
  };

  const handleClockCounter = () => {
    const res = stepBinaryCounter(counterVal, counterBits, targetMax);
    setCounterVal(res.nextValue);
    setLastRollover(res.rolledOver);
  };

  const counterMax = Math.pow(2, counterBits) - 1;
  const counterCanReach = counterMax >= targetMax;
  const counterBitArr = intToBitArray(counterVal, counterBits);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-adder-overflow">
      {/* Mode Switch Tabs */}
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('two-bit-adder')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'two-bit-adder'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            data-testid="tab-two-bit-adder"
          >
            1. 2-Bit Adder Lab
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('counter-design')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'counter-design'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            data-testid="tab-counter-design"
          >
            2. Design a 0..{targetMax} Counter
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            if (activeTab === 'two-bit-adder') {
              setValA(3);
              setValB(1);
              setCarryRevealed(false);
              setTraceStage(0);
            } else {
              setCounterBits(4);
              setCounterVal(15);
              setLastRollover(false);
            }
          }}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {activeTab === 'two-bit-adder' ? (
        <div>
          {/* Inputs A and B */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Input A (2-bit)</span>
                <span className="font-mono text-indigo-700">{trace.aBits.join('')}₂ = {trace.a}₁₀</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleBit('A', 1)}
                  className={`py-1.5 rounded-md font-mono text-xs font-bold border ${
                    trace.aBits[0] ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  A1 (2s): {trace.aBits[0]}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBit('A', 0)}
                  className={`py-1.5 rounded-md font-mono text-xs font-bold border ${
                    trace.aBits[1] ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  A0 (1s): {trace.aBits[1]}
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Input B (2-bit)</span>
                <span className="font-mono text-indigo-700">{trace.bBits.join('')}₂ = {trace.b}₁₀</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleBit('B', 1)}
                  className={`py-1.5 rounded-md font-mono text-xs font-bold border ${
                    trace.bBits[0] ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  B1 (2s): {trace.bBits[0]}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBit('B', 0)}
                  className={`py-1.5 rounded-md font-mono text-xs font-bold border ${
                    trace.bBits[1] ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-300'
                  }`}
                >
                  B0 (1s): {trace.bBits[1]}
                </button>
              </div>
            </div>
          </div>

          {/* Output Lamps Panel */}
          <div className="bg-slate-900 rounded-xl p-4 mb-4 text-white">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Adder Output Lamps
              </span>
              <span className="text-xs font-mono text-slate-300" data-testid="adder-visible-readout">
                {carryRevealed
                  ? `Full 3-bit value: ${trace.full3Bits}₂ = ${trace.trueDecimalSum}₁₀`
                  : `2-Lamp Display: ${trace.sum2Bits}₂ = ${trace.visibleSumDecimal}₁₀`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Hidden / Revealed Carry-Out Lamp */}
              <div
                className={`rounded-lg border p-2.5 text-center transition-all ${
                  !carryRevealed
                    ? 'bg-slate-800/70 border-dashed border-slate-600 text-slate-400'
                    : trace.bit1.cout === 1
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
                data-testid="adder-cout-lamp"
              >
                <div className="text-[10px] font-semibold uppercase">
                  {carryRevealed ? 'Cout (4s place)' : 'Covered Wire'}
                </div>
                <div className="text-2xl font-mono font-bold mt-0.5">
                  {carryRevealed ? trace.bit1.cout : '?'}
                </div>
              </div>

              <div
                className={`rounded-lg border p-2.5 text-center ${
                  trace.bit1.sum === 1
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-[10px] font-semibold uppercase">Lamp S1 (2s)</div>
                <div className="text-2xl font-mono font-bold mt-0.5">{trace.bit1.sum}</div>
              </div>

              <div
                className={`rounded-lg border p-2.5 text-center ${
                  trace.bit0.sum === 1
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                <div className="text-[10px] font-semibold uppercase">Lamp S0 (1s)</div>
                <div className="text-2xl font-mono font-bold mt-0.5">{trace.bit0.sum}</div>
              </div>
            </div>
          </div>

          {/* Action Buttons: Uncover Cout + Step Carry Trace */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              onClick={() => setCarryRevealed((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors"
              data-testid="toggle-carry-out"
            >
              {carryRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {carryRevealed ? 'Hide Carry-Out Lamp' : 'Uncover Hidden Carry-Out Lamp (Cout)'}
            </button>
            <button
              type="button"
              onClick={handleStepCarryTrace}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              data-testid="step-carry-trace"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              {traceStage === 0
                ? 'Trace Carry Signal (Bit 0)'
                : traceStage === 1
                  ? 'Trace Carry Signal (Bit 1 → Cout)'
                  : 'Clear Carry Trace'}
            </button>
          </div>

          {/* Carry Chain Trace Readout */}
          <div className="grid grid-cols-2 gap-2.5 mb-3">
            <div
              className={`rounded-lg border p-2.5 text-xs ${
                traceStage >= 1 ? 'bg-indigo-50 border-indigo-300 text-indigo-950' : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="font-bold mb-0.5">Stage 1 · Bit 0 (1s Place)</div>
              <div className="font-mono">
                {trace.bit0.a} + {trace.bit0.b} = S0:{trace.bit0.sum}, C1:{trace.bit0.cout}
              </div>
            </div>
            <div
              className={`rounded-lg border p-2.5 text-xs ${
                traceStage >= 2 ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="font-bold mb-0.5">Stage 2 · Bit 1 (2s Place)</div>
              <div className="font-mono">
                {trace.bit1.a} + {trace.bit1.b} + C1({trace.bit1.cin}) = S1:{trace.bit1.sum}, Cout:{trace.bit1.cout}
              </div>
            </div>
          </div>

          {/* Diagnostic Observation */}
          <div
            className={`text-xs rounded-lg p-3 border ${
              trace.overflowed2Bits && !carryRevealed
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {trace.overflowed2Bits && !carryRevealed ? (
              <span>
                <strong className="font-semibold">Missing Value Alert:</strong> You entered{' '}
                <code className="font-mono">{trace.aBits.join('')} + {trace.bBits.join('')}</code> ({trace.a} + {trace.b} = {trace.trueDecimalSum}),
                yet the 2 visible lamps read <code className="font-mono font-bold">{trace.sum2Bits}</code> ({trace.visibleSumDecimal})!
                Where did the extra 4 go? Probe the covered wire by clicking <strong>Uncover Hidden Carry-Out Lamp</strong>.
              </span>
            ) : (
              <span>
                <strong className="font-semibold">Hardware Proof:</strong> The circuit did not lose the 4 — the carry rippled out of Bit 1 into{' '}
                <code className="font-mono font-bold">Cout = {trace.bit1.cout}</code> (worth 4). Reading all 3 wires gives{' '}
                <code className="font-mono font-bold">{trace.full3Bits}₂ = {trace.trueDecimalSum}₁₀</code>!
              </span>
            )}
          </div>
        </div>
      ) : (
        /* Tab 2: Counter Bit-Width Design Problem (0..20) */
        <div>
          <div className="text-xs text-slate-700 mb-3">
            <strong>Design Spec:</strong> Pick the smallest bit width that lets an unsigned binary counter count cleanly from{' '}
            <strong>0 to {targetMax}</strong> without rolling over early.
          </div>

          <div className="grid grid-cols-5 gap-1.5 mb-4">
            {[3, 4, 5, 6, 8].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => handleSelectCounterWidth(w)}
                className={`py-2 rounded-lg text-xs font-mono font-bold border transition-colors ${
                  counterBits === w
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                data-testid={`counter-width-${w}`}
              >
                {w}-bit
                <div className={`text-[10px] font-normal ${counterBits === w ? 'text-indigo-100' : 'text-slate-500'}`}>
                  0..{Math.pow(2, w) - 1}
                </div>
              </button>
            ))}
          </div>

          {/* Counter Register Readout */}
          <div className="bg-slate-900 text-white rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                {counterBits}-Bit Counter Register (Max = {counterMax})
              </span>
              <span className="text-sm font-mono font-bold text-emerald-400" data-testid="counter-decimal">
                Count = {counterVal}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 justify-center py-2">
              {counterBitArr.map((b, i) => (
                <div
                  key={i}
                  className={`w-9 h-10 rounded-md flex items-center justify-center font-mono text-lg font-bold border ${
                    b === 1
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {b}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 mt-3">
              <button
                type="button"
                onClick={handleClockCounter}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white"
                data-testid="counter-clock-pulse"
              >
                <Play className="w-3.5 h-3.5" /> Pulse Clock ↑ (+1)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCounterVal(Math.min(15, counterMax));
                  setLastRollover(false);
                }}
                className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                Jump to {Math.min(15, counterMax)}
              </button>
            </div>
          </div>

          <div
            className={`text-xs rounded-lg p-3 border flex items-start gap-2 ${
              lastRollover && !counterCanReach
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : counterCanReach
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
            data-testid="counter-verdict"
          >
            {lastRollover && !counterCanReach ? (
              <>
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>
                  <strong>Rollover Overflow!</strong> A {counterBits}-bit counter maxes out at {counterMax} (all 1s) and wraps straight back to <strong>0</strong> — it can never display {targetMax}! Try selecting <strong>5-bit</strong> and stepping past 15.
                </span>
              </>
            ) : counterCanReach ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>
                  <strong>Meets Spec!</strong> {counterBits} bits hold 0..{counterMax} (2^{counterBits} = {counterMax + 1} states), so it steps cleanly from 15 to 16 and reaches {targetMax} without rollover.
                  {counterBits === 5 ? ' And 5 bits is the exact minimum!' : ' Can you meet the spec with even fewer bits (5)?'}
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Currently at <strong>{counterVal}</strong> on a {counterBits}-bit counter (max {counterMax}). Click <strong>Pulse Clock ↑ (+1)</strong> to watch what happens when the carry runs off the left edge!
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
