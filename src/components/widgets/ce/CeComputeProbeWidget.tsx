import React, { useState } from 'react';
import { CeComputeProbeConfig } from '../../../types/curriculum';
import {
  Bit,
  AluOp,
  evaluateMux2To1,
  evaluateDecoder2To4,
  evaluateFullAdder,
  evaluateAlu4Bit,
} from '../../../engine/ceSimulations';
import { Cpu, RotateCcw, Crosshair } from 'lucide-react';

interface Props {
  config: CeComputeProbeConfig;
}

export const CeComputeProbeWidget: React.FC<Props> = ({ config }) => {
  const [a, setA] = useState(config.initialA ?? 1);
  const [b, setB] = useState(config.initialB ?? 1);
  const [sel, setSel] = useState(config.initialSel ?? 0);
  const [op, setOp] = useState<AluOp>(config.initialOp ?? 'ADD');
  const [probedWire, setProbedWire] = useState<string>('out');

  const handleReset = () => {
    setA(config.initialA ?? 1);
    setB(config.initialB ?? 1);
    setSel(config.initialSel ?? 0);
    setOp(config.initialOp ?? 'ADD');
    setProbedWire('out');
  };

  if (config.mode === 'mux-2to1') {
    const d0: Bit = (a & 1) as Bit;
    const d1: Bit = (b & 1) as Bit;
    const s: Bit = (sel & 1) as Bit;
    const trace = evaluateMux2To1(d0, d1, s);

    const probes: { id: string; label: string; value: Bit; note: string }[] = [
      { id: 'notSel', label: 'NOT(Sel)', value: trace.notSel, note: `Inverter outputs ${trace.notSel}, enabling the D0 AND gate when Sel=0.` },
      { id: 'topAnd', label: 'Top AND (D0·~Sel)', value: trace.topAnd, note: `Passes D0 (${d0}) only when ~Sel=1 -> currently ${trace.topAnd}.` },
      { id: 'bottomAnd', label: 'Bot AND (D1·Sel)', value: trace.bottomAnd, note: `Passes D1 (${d1}) only when Sel=1 -> currently ${trace.bottomAnd}.` },
      { id: 'out', label: 'Final OR (Out)', value: trace.out, note: `OR combines both lanes: selected channel D${s} drives Out = ${trace.out}.` },
    ];
    const activeProbe = probes.find((p) => p.id === probedWire) ?? probes[3];

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-compute-probe">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              2-to-1 Multiplexer · Intermediate Wire Probe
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

        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => setA(d0 === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${d0 ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-300'}`}
          >
            D0 = {d0}
          </button>
          <button
            type="button"
            onClick={() => setB(d1 === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${d1 ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-300'}`}
          >
            D1 = {d1}
          </button>
          <button
            type="button"
            onClick={() => setSel(s === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${s ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-indigo-50 text-indigo-900 border-indigo-300'}`}
          >
            Sel = {s} (D{s})
          </button>
        </div>

        <div className="text-xs font-semibold text-slate-600 mb-1.5">Click any internal wire to probe its signal:</div>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {probes.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProbedWire(p.id)}
              className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-mono transition-colors ${
                activeProbe.id === p.id
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>{p.label}</span>
              <span className={`px-1.5 py-0.5 rounded font-bold ${activeProbe.id === p.id ? 'bg-white/20 text-white' : p.value ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                {p.value}
              </span>
            </button>
          ))}
        </div>

        <div className="text-xs rounded-lg p-3 bg-indigo-50/70 border border-indigo-200 text-indigo-950">
          <strong className="font-semibold">Wire Probe ({activeProbe.label} = {activeProbe.value}):</strong> {activeProbe.note}
        </div>
      </div>
    );
  }

  if (config.mode === 'decoder-2to4') {
    const a1: Bit = (a & 1) as Bit;
    const a0: Bit = (b & 1) as Bit;
    const outs = evaluateDecoder2To4(a1, a0);
    const activeLine = a1 * 2 + a0;

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-compute-probe">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              2-to-4 Address Decoder · One-Hot Wire Activator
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

        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => setA(a1 === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${a1 ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 text-slate-700 border-slate-300'}`}
          >
            Address Bit A1 = {a1}
          </button>
          <button
            type="button"
            onClick={() => setB(a0 === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${a0 ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 text-slate-700 border-slate-300'}`}
          >
            Address Bit A0 = {a0}
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {outs.map((val, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-2.5 text-center ${
                val === 1 ? 'bg-emerald-50 border-emerald-400 text-emerald-950' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <div className="text-[10px] font-semibold uppercase">Line Y{idx}</div>
              <div className="text-lg font-mono font-bold">{val}</div>
            </div>
          ))}
        </div>

        <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
          <strong className="font-semibold">One-Hot Output:</strong> Binary address{' '}
          <code className="font-mono font-bold">{a1}{a0}₂</code> (= {activeLine}₁₀) asserts{' '}
          <strong>exactly one wire (Y{activeLine} = 1)</strong> and holds all other lines at 0 — the exact mechanism RAM uses to wake up one memory row.
        </div>
      </div>
    );
  }

  if (config.mode === 'full-adder') {
    const ba: Bit = (a & 1) as Bit;
    const bb: Bit = (b & 1) as Bit;
    const cin: Bit = (sel & 1) as Bit;
    const fa = evaluateFullAdder(ba, bb, cin);

    const probes = [
      { id: 'xorAB', label: 'Wire 1: A XOR B', val: fa.xorAB, note: `Half-sum of A (${ba}) and B (${bb}) before Carry-In arrives.` },
      { id: 'andAB', label: 'Wire 2: A AND B', val: fa.andAB, note: `Carry generated directly by A and B both being 1.` },
      { id: 'andCin', label: 'Wire 3: Cin AND (A⊕B)', val: fa.andCinXor, note: `Carry propagated when incoming Cin=1 meets a half-sum of 1.` },
      { id: 'out', label: 'Outputs: Sum & Cout', val: fa.cout, note: `Final outputs: Sum = ${fa.sum} (1s place), Cout = ${fa.cout} (2s place) -> total ${ba + bb + cin}.` },
    ];
    const activeProbe = probes.find((p) => p.id === probedWire) ?? probes[3];

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-compute-probe">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              1-Bit Full Adder · Intermediate Wire Probe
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

        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => setA(ba === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${ba ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-300'}`}
          >
            A = {ba}
          </button>
          <button
            type="button"
            onClick={() => setB(bb === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${bb ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 text-slate-700 border-slate-300'}`}
          >
            B = {bb}
          </button>
          <button
            type="button"
            onClick={() => setSel(cin === 1 ? 0 : 1)}
            className={`py-2 rounded-lg text-xs font-mono font-bold border ${cin ? 'bg-amber-500 text-white border-amber-600' : 'bg-slate-50 text-slate-700 border-slate-300'}`}
          >
            Cin = {cin}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className={`rounded-lg border p-2.5 text-center ${fa.cout ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'}`}>
            <div className="text-[10px] font-semibold uppercase text-amber-800">Carry-Out (2s place)</div>
            <div className="text-xl font-mono font-bold text-slate-900">{fa.cout}</div>
          </div>
          <div className={`rounded-lg border p-2.5 text-center ${fa.sum ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}>
            <div className="text-[10px] font-semibold uppercase text-emerald-800">Sum Bit (1s place)</div>
            <div className="text-xl font-mono font-bold text-slate-900">{fa.sum}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3">
          {probes.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProbedWire(p.id)}
              className={`flex items-center justify-between px-2.5 py-2 rounded-lg border text-xs font-mono ${
                activeProbe.id === p.id
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span className="truncate">{p.label}</span>
              <span className="font-bold ml-1">{p.val}</span>
            </button>
          ))}
        </div>

        <div className="text-xs rounded-lg p-3 bg-indigo-50/60 border border-indigo-200 text-indigo-950">
          <strong className="font-semibold">Probe Reading:</strong> {activeProbe.note}
        </div>
      </div>
    );
  }

  // mode === 'alu-4bit'
  const alu = evaluateAlu4Bit(a, b, op);
  const ops: AluOp[] = ['ADD', 'SUB', 'AND', 'OR', 'XOR', 'SLT'];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-compute-probe">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            4-Bit Arithmetic Logic Unit (ALU) · Op Select &amp; Status Flags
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

      {/* Op selector (3x2 grid) */}
      <div className="grid grid-cols-3 gap-1.5 mb-4">
        {ops.map((candidate) => (
          <button
            key={candidate}
            type="button"
            onClick={() => setOp(candidate)}
            className={`py-1.5 rounded-md text-xs font-mono font-bold border transition-colors ${
              op === candidate
                ? 'bg-indigo-600 text-white border-indigo-700'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {candidate}
          </button>
        ))}
      </div>

      {/* A & B steppers */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
            <span>Input A (4-bit)</span>
            <span className="font-mono text-indigo-700">{alu.aBits} ({alu.a})</span>
          </div>
          <input
            aria-label="ALU Input A"
            type="range"
            min={0}
            max={15}
            value={alu.a}
            onChange={(e) => setA(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
            <span>Input B (4-bit)</span>
            <span className="font-mono text-indigo-700">{alu.bBits} ({alu.b})</span>
          </div>
          <input
            aria-label="ALU Input B"
            type="range"
            min={0}
            max={15}
            value={alu.b}
            onChange={(e) => setB(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </div>
      </div>

      {/* Result & Flags */}
      <div className="bg-slate-900 text-white rounded-lg p-3.5 mb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">ALU 4-Bit Output ({alu.op})</div>
            <div className="text-xl font-mono font-bold text-emerald-400" data-testid="alu-result">
              {alu.resultBits} <span className="text-sm text-slate-300">(u={alu.result}, s={alu.signedResult})</span>
            </div>
          </div>
          <div className="flex gap-1.5 font-mono text-xs">
            <span className={`px-2 py-1 rounded ${alu.zeroFlag ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
              Z={alu.zeroFlag}
            </span>
            <span className={`px-2 py-1 rounded ${alu.carryOut ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'}`}>
              C={alu.carryOut}
            </span>
            <span className={`px-2 py-1 rounded ${alu.signedOverflow ? 'bg-rose-500 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}>
              V={alu.signedOverflow}
            </span>
          </div>
        </div>
      </div>

      <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700">
        <strong className="font-semibold">Datapath Probe:</strong> {alu.wireSummary}
      </div>
    </div>
  );
};
