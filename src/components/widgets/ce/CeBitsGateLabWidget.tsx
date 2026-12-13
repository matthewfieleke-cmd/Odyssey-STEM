import React, { useState } from 'react';
import { CeBitsGateLabConfig } from '../../../types/curriculum';
import {
  Bit,
  GateKind,
  GateProbeObservation,
  ALL_MYSTERY_GATES,
  analyzeBitPattern,
  intToBitArray,
  evaluateGate,
  filterConsistentGates,
} from '../../../engine/ceSimulations';
import { Cpu, RotateCcw, Search, CheckCircle2, Sparkles } from 'lucide-react';

interface Props {
  config: CeBitsGateLabConfig;
}

export const CeBitsGateLabWidget: React.FC<Props> = ({ config }) => {
  const initialWidth: 4 | 8 = config.bitWidth ?? 4;
  const [bits, setBits] = useState<Bit[]>(() =>
    intToBitArray(config.initialValue ?? 5, initialWidth)
  );

  // Mystery gate detective state
  const secretGate: GateKind = config.mysteryGate ?? 'XOR';
  const [inputA, setInputA] = useState<Bit>(0);
  const [inputB, setInputB] = useState<Bit>(1);
  const [observations, setObservations] = useState<GateProbeObservation[]>([]);
  const [guess, setGuess] = useState<GateKind | null>(null);

  // NAND universal builder state
  const [nandMode, setNandMode] = useState<'NOT' | 'AND' | 'OR'>('NOT');
  const [nandA, setNandA] = useState<Bit>(1);
  const [nandB, setNandB] = useState<Bit>(0);

  if (config.mode === 'bit-width') {
    const info = analyzeBitPattern(bits);
    const toggleBit = (idx: number) => {
      setBits((prev) => prev.map((b, i) => (i === idx ? (b === 1 ? 0 : 1) : b)));
    };
    const weights = Array.from({ length: info.bitWidth }, (_, i) =>
      Math.pow(2, info.bitWidth - 1 - i)
    );

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-bits-gate-lab">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              {info.bitWidth}-Bit Register Inspector (Binary · Hex · Signed)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBits(intToBitArray(0, info.bitWidth))}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear
          </button>
        </div>

        {/* Clickable bit switches — wrap gracefully to max 4 per row */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {info.bits.map((b, i) => {
            const isSignBit = i === 0;
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleBit(i)}
                className={`rounded-lg border p-2 text-center transition-all ${
                  b === 1
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className={`text-[10px] font-mono ${b === 1 ? 'text-indigo-100' : 'text-slate-500'}`}>
                  {isSignBit ? `MSB (-${weights[i]})` : `2^${info.bitWidth - 1 - i} (${weights[i]})`}
                </div>
                <div className="text-lg font-mono font-bold mt-0.5">{b}</div>
              </button>
            );
          })}
        </div>

        {/* Interpretations */}
        <div className="grid grid-cols-3 gap-2.5 mb-3">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center">
            <div className="text-[10px] font-semibold uppercase text-slate-500">Unsigned (0..{info.unsignedMax})</div>
            <div className="text-lg font-mono font-bold text-slate-900" data-testid="bit-unsigned">
              {info.unsignedValue}
            </div>
          </div>
          <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-2.5 text-center">
            <div className="text-[10px] font-semibold uppercase text-amber-800">Signed (2&apos;s Comp)</div>
            <div className="text-lg font-mono font-bold text-amber-950" data-testid="bit-signed">
              {info.signedTwosComp}
            </div>
          </div>
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-lg p-2.5 text-center">
            <div className="text-[10px] font-semibold uppercase text-indigo-700">Hexadecimal</div>
            <div className="text-lg font-mono font-bold text-indigo-950" data-testid="bit-hex">
              {info.hexString}
            </div>
          </div>
        </div>

        <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
          <strong className="font-semibold">Same Wires, Two Meanings:</strong>{' '}
          The exact voltage pattern <code className="font-mono font-semibold">{info.binaryString}</code> means{' '}
          <strong>{info.unsignedValue}</strong> if treated as unsigned, or{' '}
          <strong>{info.signedTwosComp}</strong> if the leftmost bit carries weight <strong>−{weights[0]}</strong> (two&apos;s complement).
        </div>
      </div>
    );
  }

  if (config.mode === 'mystery-gate') {
    const analysis = filterConsistentGates(observations);
    const liveOutput = evaluateGate(secretGate, inputA, inputB);

    const recordProbe = () => {
      const exists = observations.some((o) => o.a === inputA && o.b === inputB);
      if (!exists) {
        setObservations((prev) => [...prev, { a: inputA, b: inputB, output: liveOutput }]);
      }
    };

    const handleReset = () => {
      setObservations([]);
      setGuess(null);
      setInputA(0);
      setInputB(1);
    };

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-bits-gate-lab">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              Mystery Gate Detective · Choose Distinguishing Inputs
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

        {/* Input toggles + Black Box + Probe Output */}
        <div className="grid grid-cols-3 gap-2.5 items-center bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setInputA(inputA === 1 ? 0 : 1)}
              className={`w-full py-1.5 rounded-md text-xs font-mono font-bold border ${
                inputA === 1 ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Input A = {inputA}
            </button>
            <button
              type="button"
              onClick={() => setInputB(inputB === 1 ? 0 : 1)}
              className={`w-full py-1.5 rounded-md text-xs font-mono font-bold border ${
                inputB === 1 ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Input B = {inputB}
            </button>
          </div>

          <div className="bg-slate-900 text-white rounded-lg p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Black Box</div>
            <div className="text-lg font-mono font-bold text-indigo-300">? GATE</div>
            <button
              type="button"
              onClick={recordProbe}
              className="mt-1.5 w-full py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-semibold"
              data-testid="probe-mystery-gate"
            >
              Probe Output
            </button>
          </div>

          <div className={`rounded-lg border p-3 text-center ${liveOutput === 1 ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-100 border-slate-300'}`}>
            <div className="text-[10px] font-semibold uppercase text-slate-500">Live Meter Y</div>
            <div className="text-2xl font-mono font-bold text-slate-900">{liveOutput}</div>
          </div>
        </div>

        {/* Recorded Truth Table */}
        <div className="mb-4">
          <div className="text-xs font-semibold text-slate-700 mb-1.5">
            Recorded Probes ({observations.length}/4 input rows tested)
          </div>
          {observations.length === 0 ? (
            <div className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-300 rounded-lg p-2.5">
              Set A and B above, then click <strong>Probe Output</strong> to record an evidence row.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-xs">
              {observations.map((obs, idx) => (
                <div key={idx} className="bg-indigo-50 border border-indigo-200 rounded p-1.5">
                  <span className="text-slate-600">{obs.a},{obs.b}</span> →{' '}
                  <strong className="text-indigo-900">{obs.output}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Identify the gate */}
        <div className="mb-3">
          <div className="text-xs font-semibold text-slate-700 mb-1.5">
            Consistent Candidates ({analysis.remaining.length} left) — Identify the Unknown Gate:
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {ALL_MYSTERY_GATES.map((g) => {
              const consistent = analysis.remaining.includes(g);
              const selected = guess === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGuess(g)}
                  className={`py-1.5 rounded-md text-xs font-mono font-bold border transition-colors ${
                    selected && g === secretGate
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : selected
                        ? 'bg-rose-600 text-white border-rose-700'
                        : consistent
                          ? 'bg-white text-slate-800 border-slate-300 hover:border-indigo-500'
                          : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
          {guess === secretGate ? (
            <span className="text-emerald-800 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Confirmed! Every probed row uniquely matches a {secretGate} gate.
            </span>
          ) : guess ? (
            <span className="text-rose-700">
              <strong>Not {guess}.</strong>{' '}
              {analysis.nextDistinguishingInput
                ? analysis.nextDistinguishingInput.reason
                : `Check your recorded truth table rows against ${guess}.`}
            </span>
          ) : analysis.nextDistinguishingInput ? (
            <span>
              <strong className="font-semibold">Next Distinguishing Probe:</strong>{' '}
              {analysis.nextDistinguishingInput.reason}
            </span>
          ) : (
            <span>
              <strong className="font-semibold">Unique Match Found:</strong> Only{' '}
              <strong>{analysis.remaining[0]}</strong> fits all your probes — select it above to verify!
            </span>
          )}
        </div>
      </div>
    );
  }

  // mode === 'nand-builder'
  const nand = (x: Bit, y: Bit): Bit => (x === 1 && y === 1 ? 0 : 1);
  let stage1 = 0 as Bit;
  let stage2 = 0 as Bit;
  let finalOut = 0 as Bit;
  let wiringNote = '';

  if (nandMode === 'NOT') {
    stage1 = nand(nandA, nandA);
    finalOut = stage1;
    wiringNote = `Tie both inputs of one NAND gate together: NAND(A=${nandA}, A=${nandA}) = ${finalOut} = NOT(${nandA}).`;
  } else if (nandMode === 'AND') {
    stage1 = nand(nandA, nandB);
    finalOut = nand(stage1, stage1);
    wiringNote = `Stage 1: NAND(${nandA}, ${nandB}) = ${stage1}. Stage 2 inverts it: NAND(${stage1}, ${stage1}) = ${finalOut} = AND(${nandA}, ${nandB}).`;
  } else {
    stage1 = nand(nandA, nandA);
    stage2 = nand(nandB, nandB);
    finalOut = nand(stage1, stage2);
    wiringNote = `De Morgan's Law: Invert A -> ${stage1}, Invert B -> ${stage2}, then NAND(${stage1}, ${stage2}) = ${finalOut} = OR(${nandA}, ${nandB}).`;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-bits-gate-lab">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-indigo-600" />
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
          Universal NAND Workbench · Build Any Gate From NAND Alone
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {(['NOT', 'AND', 'OR'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setNandMode(m)}
            className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              nandMode === m
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Build {m}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <button
          type="button"
          onClick={() => setNandA(nandA === 1 ? 0 : 1)}
          className={`py-2 rounded-lg text-xs font-mono font-bold border ${
            nandA === 1 ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-300'
          }`}
        >
          Input A = {nandA}
        </button>
        <button
          type="button"
          disabled={nandMode === 'NOT'}
          onClick={() => setNandB(nandB === 1 ? 0 : 1)}
          className={`py-2 rounded-lg text-xs font-mono font-bold border ${
            nandMode === 'NOT'
              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
              : nandB === 1
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-slate-50 text-slate-700 border-slate-300'
          }`}
        >
          {nandMode === 'NOT' ? 'B (tied to A)' : `Input B = ${nandB}`}
        </button>
        <div className={`rounded-lg border p-2 text-center ${finalOut === 1 ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-100 border-slate-300'}`}>
          <div className="text-[10px] font-semibold uppercase text-slate-500">{nandMode} Out</div>
          <div className="text-lg font-mono font-bold text-slate-900">{finalOut}</div>
        </div>
      </div>

      <div className="text-xs rounded-lg p-3 bg-indigo-50/60 border border-indigo-200 text-indigo-950">
        <strong className="font-semibold">Wire Trace:</strong> {wiringNote}
      </div>
    </div>
  );
};
