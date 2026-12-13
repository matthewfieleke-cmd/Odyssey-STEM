import React, { useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { MathBalanceScaleConfig } from '../../../types/curriculum';

interface MathBalanceScaleWidgetProps {
  config: MathBalanceScaleConfig;
  accentColor: string;
}

export const MathBalanceScaleWidget: React.FC<MathBalanceScaleWidgetProps> = ({
  config,
  accentColor,
}) => {
  const sym = config.variableSymbol ?? 'x';

  // Equation mode: a*x + b = c -> user applies inverse operations to both sides
  const [lhsA, setLhsA] = useState(config.a);
  const [lhsB, setLhsB] = useState(config.b);
  const [rhsC, setRhsC] = useState(config.c);
  const [testX, setTestX] = useState(2);

  if (config.mode === 'distributive') {
    const [aVal, setAVal] = useState(config.a);
    const [bVal, setBVal] = useState(config.b);
    const [cVal, setCVal] = useState(config.c);
    const totalW = bVal + cVal;
    const leftW = (bVal / Math.max(1, totalW)) * 320;
    const rightW = (cVal / Math.max(1, totalW)) * 320;

    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-balance-scale-widget"
      >
        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Interactive Distributive Area Model
        </div>
        <div className="mt-0.5 font-mono text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {aVal}({bVal} + {cVal}) = {aVal}·{bVal} + {aVal}·{cVal} = {aVal * bVal} + {aVal * cVal} ={' '}
          <span style={{ color: accentColor }}>{aVal * (bVal + cVal)}</span>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 460 150" className="h-auto w-full select-none" role="img" aria-label="Area model of the distributive property">
            <text x="56" y="88" textAnchor="end" className="fill-zinc-800 font-mono text-sm font-bold dark:fill-zinc-200">
              {aVal}
            </text>
            <rect x="70" y="42" width={leftW} height="80" rx="6" fill={accentColor} fillOpacity="0.82" />
            <rect x={70 + leftW + 4} y="42" width={rightW} height="80" rx="6" fill="#0D9488" fillOpacity="0.82" />
            <text x={70 + leftW / 2} y="32" textAnchor="middle" className="fill-zinc-700 font-mono text-xs font-bold dark:fill-zinc-300">
              {bVal}
            </text>
            <text x={70 + leftW + 4 + rightW / 2} y="32" textAnchor="middle" className="fill-zinc-700 font-mono text-xs font-bold dark:fill-zinc-300">
              {cVal}
            </text>
            <text x={70 + leftW / 2} y="88" textAnchor="middle" className="fill-white font-mono text-sm font-bold">
              {aVal * bVal}
            </text>
            <text x={70 + leftW + 4 + rightW / 2} y="88" textAnchor="middle" className="fill-white font-mono text-sm font-bold">
              {aVal * cVal}
            </text>
          </svg>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          {[
            { label: 'Height a', val: aVal, set: setAVal, min: 1, max: 9 },
            { label: 'Part b', val: bVal, set: setBVal, min: 1, max: 12 },
            { label: 'Part c', val: cVal, set: setCVal, min: 1, max: 12 },
          ].map((ctrl) => (
            <div key={ctrl.label} className="flex items-center justify-between rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-2.5 py-1.5 dark:border-[#242B37] dark:bg-[#0E1117]">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">{ctrl.label}</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => ctrl.set((v) => Math.max(ctrl.min, v - 1))} className="px-1 font-bold">−</button>
                <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">{ctrl.val}</span>
                <button type="button" onClick={() => ctrl.set((v) => Math.min(ctrl.max, v + 1))} className="px-1 font-bold">+</button>
              </div>
            </div>
          ))}
        </div>

        {config.promptHint && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>
    );
  }

  if (config.mode === 'expression') {
    const out = config.a * testX + config.b;
    return (
      <div
        className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="math-balance-scale-widget"
      >
        <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Interactive Expression Evaluator
        </div>
        <div className="mt-1 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-50">
          {config.a}({testX}) {config.b >= 0 ? `+ ${config.b}` : `− ${Math.abs(config.b)}`} ={' '}
          <span style={{ color: accentColor }}>{out}</span>
        </div>
        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            aria-label={`Decrease ${sym}`}
            onClick={() => setTestX((v) => v - 1)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={-5}
            max={12}
            step={1}
            value={testX}
            aria-label={`Choose value for ${sym}`}
            onChange={(e) => setTestX(Number(e.target.value))}
            className="odyssey-slider flex-1"
            style={{ ['--slider-accent' as string]: accentColor }}
          />
          <button
            type="button"
            aria-label={`Increase ${sym}`}
            onClick={() => setTestX((v) => v + 1)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] dark:border-[#323B4B] dark:bg-[#0E1117]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        {config.promptHint && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>
    );
  }

  // Interactive Equation Balance Scale (apply same operation to both sides!)
  const solved = lhsA === 1 && lhsB === 0;
  const reset = () => {
    setLhsA(config.a);
    setLhsB(config.b);
    setRhsC(config.c);
  };

  const formatLhs = () => {
    const aPart = lhsA === 1 ? sym : `${lhsA}${sym}`;
    if (lhsB === 0) return aPart;
    return lhsB > 0 ? `${aPart} + ${lhsB}` : `${aPart} − ${Math.abs(lhsB)}`;
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-balance-scale-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Equation Balance Scale
          </div>
          <div className="mt-0.5 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatLhs()} = <span style={{ color: accentColor }}>{rhsC}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {solved && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              Isolated! {sym} = {rhsC}
            </span>
          )}
          <button
            type="button"
            onClick={reset}
            aria-label="Reset equation"
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-[#323B4B] dark:text-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Visual Balance Beam */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg viewBox="0 0 460 120" className="h-auto w-full select-none" role="img" aria-label={`Balanced scale showing ${formatLhs()} equals ${rhsC}`}>
          <polygon points="230,72 212,106 248,106" fill="#64748B" />
          <line x1="76" y1="70" x2="384" y2="70" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          {/* Left pan */}
          <rect x="64" y="24" width="144" height="40" rx="10" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="2" />
          <text x="136" y="49" textAnchor="middle" className="fill-zinc-900 font-mono text-sm font-bold dark:fill-zinc-100">
            {formatLhs()}
          </text>
          {/* Right pan */}
          <rect x="252" y="24" width="144" height="40" rx="10" fill="#0D9488" fillOpacity="0.16" stroke="#0D9488" strokeWidth="2" />
          <text x="324" y="49" textAnchor="middle" className="fill-zinc-900 font-mono text-sm font-bold dark:fill-zinc-100">
            {rhsC}
          </text>
          <text x="230" y="50" textAnchor="middle" className="fill-zinc-500 font-mono text-base font-bold">
            =
          </text>
        </svg>
      </div>

      {/* Balanced Operation Buttons */}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setLhsB((v) => v - 1);
            setRhsC((v) => v - 1);
          }}
          className="rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] px-3 py-2 font-mono text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200"
        >
          −1 both sides
        </button>
        <button
          type="button"
          onClick={() => {
            setLhsB((v) => v + 1);
            setRhsC((v) => v + 1);
          }}
          className="rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] px-3 py-2 font-mono text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200"
        >
          +1 both sides
        </button>
        {lhsB !== 0 && (
          <button
            type="button"
            onClick={() => {
              setRhsC((v) => v - lhsB);
              setLhsB(0);
            }}
            style={{ backgroundColor: accentColor, borderColor: accentColor }}
            className="rounded-xl border px-3 py-2 font-mono text-xs font-semibold text-white"
          >
            {lhsB > 0 ? `−${lhsB}` : `+${Math.abs(lhsB)}`} both sides
          </button>
        )}
        {lhsA > 1 && lhsB === 0 && (
          <button
            type="button"
            onClick={() => {
              setRhsC((v) => Number((v / lhsA).toFixed(3)));
              setLhsA(1);
            }}
            style={{ backgroundColor: accentColor, borderColor: accentColor }}
            className="rounded-xl border px-3 py-2 font-mono text-xs font-semibold text-white"
          >
            ÷{lhsA} both sides
          </button>
        )}
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
