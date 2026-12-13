import React, { useMemo, useState } from 'react';
import type { ChemStoichBalanceConfig } from '../../../types/curriculum';
import {
  REACTION_SPECS,
  evaluateEquationBalance,
  evaluateLimitingReactant,
  type ReactionId,
} from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemStoichBalanceConfig;
}

export const ChemStoichBalanceWidget: React.FC<Props> = ({ config }) => {
  const [reactionId, setReactionId] = useState<ReactionId>(config.reactionId ?? 'water-synthesis');
  const [cA, setCA] = useState(config.initialLeftA ?? 1);
  const [cB, setCB] = useState(config.initialLeftB ?? 1);
  const [cC, setCC] = useState(1);
  const [cD, setCD] = useState(1);

  const [limA, setLimA] = useState(config.initialLeftA ?? 4);
  const [limB, setLimB] = useState(config.initialLeftB ?? 3);

  const spec = REACTION_SPECS[reactionId];
  const balance = useMemo(
    () => evaluateEquationBalance(reactionId, [cA, cB, cC, spec.productD ? cD : 0]),
    [reactionId, cA, cB, cC, cD, spec.productD]
  );
  const limiting = useMemo(
    () => evaluateLimitingReactant(reactionId, limA, limB),
    [reactionId, limA, limB]
  );

  // Mode: Limiting Reactant Workbench
  if (config.mode === 'limiting-reactant') {
    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-stoich-balance"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Limiting Reactant Bench · {spec.title}
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
            {spec.balancedCoeffs[0]} {spec.reactantA.formula} + {spec.balancedCoeffs[1]}{' '}
            {spec.reactantB.formula} → {spec.balancedCoeffs[2]} {spec.productC.formula}
            {spec.productD ? ` + ${spec.balancedCoeffs[3]} ${spec.productD.formula}` : ''}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <label className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex justify-between font-semibold">
              <span>{spec.reactantA.formula}</span>
              <span className="font-mono text-emerald-700 dark:text-emerald-300">{limA}</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              value={limA}
              aria-label={`Starting ${spec.reactantA.formula} molecules`}
              onChange={(e) => setLimA(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </label>
          <label className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex justify-between font-semibold">
              <span>{spec.reactantB.formula}</span>
              <span className="font-mono text-emerald-700 dark:text-emerald-300">{limB}</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              value={limB}
              aria-label={`Starting ${spec.reactantB.formula} molecules`}
              onChange={(e) => setLimB(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </label>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Formed
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-emerald-700 sm:text-sm dark:text-emerald-300">
              {limiting.productCMolecules} {spec.productC.formula}
              {spec.productD ? ` + ${limiting.productDMolecules} ${spec.productD.formula}` : ''}
            </div>
          </div>
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Leftover
            </div>
            <div className="mt-0.5 font-mono text-[11px] font-semibold text-zinc-800 sm:text-xs dark:text-zinc-200">
              {limiting.leftoverA} {spec.reactantA.formula}, {limiting.leftoverB} {spec.reactantB.formula}
            </div>
          </div>
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Limiting
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-amber-700 sm:text-sm dark:text-amber-300">
              {limiting.limitingFormula}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mode: Particle Diagram Repair & Equation Balancer
  const elements = Array.from(
    new Set([...Object.keys(balance.leftCounts), ...Object.keys(balance.rightCounts)])
  );

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-stoich-balance"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            {config.mode === 'particle-repair'
              ? 'Particle Diagram Repair · Account for Every Atom'
              : 'Equation Balancer · Coefficients Preserve Formulas'}
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1">
          {(Object.keys(REACTION_SPECS) as ReactionId[]).map((rid) => (
            <button
              key={rid}
              type="button"
              onClick={() => {
                setReactionId(rid);
                setCA(1);
                setCB(1);
                setCC(1);
                setCD(1);
              }}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                reactionId === rid
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
              }`}
            >
              {REACTION_SPECS[rid].reactantA.formula} + {REACTION_SPECS[rid].reactantB.formula}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Symbolic Equation with Coefficient Steppers */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-[#E6E4DD] bg-white p-2.5 font-mono text-xs sm:gap-2 sm:text-sm dark:border-[#28303D] dark:bg-[#161B22]">
        {[
          { label: spec.reactantA.formula, val: cA, set: setCA },
          { label: spec.reactantB.formula, val: cB, set: setCB },
        ].map((item, idx) => (
          <React.Fragment key={item.label}>
            {idx > 0 && <span className="font-bold text-zinc-400">+</span>}
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] px-2 py-1 dark:bg-[#0E1117]">
              <button
                type="button"
                aria-label={`Decrease ${item.label} coefficient`}
                onClick={() => item.set((v) => Math.max(1, v - 1))}
                className="h-6 w-6 rounded border border-[#D8D6CE] text-xs font-bold hover:bg-zinc-100 dark:border-[#323B4B]"
              >
                −
              </button>
              <span className="w-4 text-center font-bold text-emerald-700 dark:text-emerald-300">
                {item.val}
              </span>
              <button
                type="button"
                aria-label={`Increase ${item.label} coefficient`}
                onClick={() => item.set((v) => Math.min(6, v + 1))}
                className="h-6 w-6 rounded border border-[#D8D6CE] text-xs font-bold hover:bg-zinc-100 dark:border-[#323B4B]"
              >
                +
              </button>
              <span className="ml-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
                {item.label}
              </span>
            </div>
          </React.Fragment>
        ))}

        <span className="px-0.5 font-bold text-zinc-500">→</span>

        <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] px-2 py-1 dark:bg-[#0E1117]">
          <button
            type="button"
            aria-label={`Decrease ${spec.productC.formula} coefficient`}
            onClick={() => setCC((v) => Math.max(1, v - 1))}
            className="h-6 w-6 rounded border border-[#D8D6CE] text-xs font-bold hover:bg-zinc-100 dark:border-[#323B4B]"
          >
            −
          </button>
          <span className="w-4 text-center font-bold text-emerald-700 dark:text-emerald-300">{cC}</span>
          <button
            type="button"
            aria-label={`Increase ${spec.productC.formula} coefficient`}
            onClick={() => setCC((v) => Math.min(6, v + 1))}
            className="h-6 w-6 rounded border border-[#D8D6CE] text-xs font-bold hover:bg-zinc-100 dark:border-[#323B4B]"
          >
            +
          </button>
          <span className="ml-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
            {spec.productC.formula}
          </span>
        </div>

        {spec.productD && (
          <>
            <span className="font-bold text-zinc-400">+</span>
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] px-2 py-1 dark:bg-[#0E1117]">
              <button
                type="button"
                aria-label={`Decrease ${spec.productD.formula} coefficient`}
                onClick={() => setCD((v) => Math.max(1, v - 1))}
                className="h-6 w-6 rounded border border-[#D8D6CE] text-xs font-bold hover:bg-zinc-100 dark:border-[#323B4B]"
              >
                −
              </button>
              <span className="w-4 text-center font-bold text-emerald-700 dark:text-emerald-300">{cD}</span>
              <button
                type="button"
                aria-label={`Increase ${spec.productD.formula} coefficient`}
                onClick={() => setCD((v) => Math.min(6, v + 1))}
                className="h-6 w-6 rounded border border-[#D8D6CE] text-xs font-bold hover:bg-zinc-100 dark:border-[#323B4B]"
              >
                +
              </button>
              <span className="ml-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
                {spec.productD.formula}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Atom Ledger */}
      <div className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2">
        {elements.map((el) => {
          const l = balance.leftCounts[el] ?? 0;
          const r = balance.rightCounts[el] ?? 0;
          const ok = l === r;
          return (
            <div
              key={el}
              className={`rounded-lg border px-2 py-1.5 font-mono text-[11px] sm:text-xs ${
                ok
                  ? 'border-emerald-500/50 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-amber-400/60 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              <div className="font-bold">
                {el}: {l} vs {r} {ok ? '✓' : '✗'}
              </div>
            </div>
          );
        })}
      </div>

      <div
        className={`mt-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
          balance.isBalanced
            ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
            : 'bg-zinc-100 text-zinc-700 dark:bg-[#161B22] dark:text-zinc-300'
        }`}
      >
        {balance.isBalanced
          ? balance.isLowestWholeRatio
            ? 'Balanced in lowest whole-number ratio! Every atom is conserved.'
            : 'Atoms balanced! Divide every coefficient by a common factor for lowest ratio.'
          : `Unbalanced: ${balance.unbalancedElements.join(', ')}. Adjust coefficients—never alter subscripts!`}
      </div>
    </div>
  );
};
