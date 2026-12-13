import React, { useState } from 'react';
import type { CsBinaryLogicConfig } from '../../../types/curriculum';
import {
  bitsToUnsignedInt,
  evaluateBooleanExpr,
  intToBits,
  textToAsciiCodes,
} from '../../../engine/csSimulations';

interface Props {
  config: CsBinaryLogicConfig;
  accentColor: string;
}

const PLACE_VALUES = [128, 64, 32, 16, 8, 4, 2, 1];

export const CsBinaryLogicWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [bits, setBits] = useState<(0 | 1)[]>(() => intToBits(config.initialNumber ?? 13, 8));
  const [text, setText] = useState<string>(config.initialText ?? 'Hi!');
  const [boolA, setBoolA] = useState<boolean>(true);
  const [boolB, setBoolB] = useState<boolean>(false);

  if (config.mode === 'bits') {
    const decimal = bitsToUnsignedInt(bits);
    const matchedTarget = config.targetNumber !== undefined && decimal === config.targetNumber;

    return (
      <section
        data-testid="cs-binary-bits-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              8-Bit Binary Place-Value Lab
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Toggle Bits to Build Numbers in Base-2
            </h3>
          </div>
          <div className="font-mono text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {bits.join('')}₂ = <span style={{ color: accentColor }}>{decimal}</span>₁₀
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {bits.map((bit, i) => (
            <button
              key={PLACE_VALUES[i]}
              type="button"
              aria-pressed={bit === 1}
              aria-label={`Bit ${PLACE_VALUES[i]}, currently ${bit}`}
              onClick={() =>
                setBits((prev) => prev.map((b, idx) => (idx === i ? (b === 1 ? 0 : 1) : b)))
              }
              className={`flex flex-col items-center rounded-xl border px-2 py-3 font-mono transition-colors ${
                bit === 1
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              <span className="text-[10px] opacity-80">{PLACE_VALUES[i]}</span>
              <span className="mt-1 text-lg font-bold">{bit}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-xs text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300">
          Sum of active powers of 2:{' '}
          {bits
            .map((b, i) => (b === 1 ? PLACE_VALUES[i] : null))
            .filter((v) => v !== null)
            .join(' + ') || '0'}{' '}
          = <strong>{decimal}</strong>
          {config.targetNumber !== undefined && (
            <span className="ml-2">
              {matchedTarget
                ? `✓ Target ${config.targetNumber} reached!`
                : `(Goal: build ${config.targetNumber})`}
            </span>
          )}
        </div>
      </section>
    );
  }

  if (config.mode === 'ascii') {
    const encoded = textToAsciiCodes(text.slice(0, 10));
    return (
      <section
        data-testid="cs-binary-ascii-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Text-to-Bits Encoding Lab (ASCII / UTF-8)
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          How Computers Store Letters as Numbers
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3">
          <label htmlFor="ascii-input" className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Type up to 10 characters:
          </label>
          <input
            id="ascii-input"
            type="text"
            maxLength={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1 w-full max-w-xs rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] px-3 py-2 font-mono text-sm text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          />
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {encoded.map((row, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 font-mono text-xs dark:border-[#242B37] dark:bg-[#0E1117]"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  '{row.char === ' ' ? '␣' : row.char}'
                </span>
                <span style={{ color: accentColor }} className="font-semibold">
                  ord = {row.code}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{row.binary}</div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Boolean Logic Lab
  const op = config.booleanOp ?? 'AND';
  const result = evaluateBooleanExpr(op, boolA, boolB);
  const exprLabel =
    op === 'AND'
      ? 'A and B'
      : op === 'OR'
        ? 'A or B'
        : op === 'NOT_A'
          ? 'not A'
          : op === 'A_AND_NOT_B'
            ? 'A and (not B)'
            : 'A != B (XOR)';

  const rows: [boolean, boolean][] = [
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ];

  return (
    <section
      data-testid="cs-boolean-logic-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="text-xs font-semibold" style={{ color: accentColor }}>
        Python Boolean Logic Lab
      </div>
      <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
        Test Truth Conditions: <span className="font-mono">{exprLabel}</span>
      </h3>
      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setBoolA((v) => !v)}
          className={`rounded-xl border px-4 py-2 font-mono text-xs font-bold ${
            boolA
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
          }`}
        >
          A = {boolA ? 'True' : 'False'}
        </button>
        {op !== 'NOT_A' && (
          <button
            type="button"
            onClick={() => setBoolB((v) => !v)}
            className={`rounded-xl border px-4 py-2 font-mono text-xs font-bold ${
              boolB
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
            }`}
          >
            B = {boolB ? 'True' : 'False'}
          </button>
        )}
        <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-4 py-2 font-mono text-xs font-bold text-zinc-900 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-100">
          Result: <span style={{ color: result ? '#059669' : '#DC2626' }}>{result ? 'True' : 'False'}</span>
        </div>
      </div>

      <table className="mt-4 w-full max-w-md border-collapse font-mono text-xs">
        <thead>
          <tr className="border-b border-[#E6E4DD] text-left text-zinc-500 dark:border-[#242B37] dark:text-zinc-400">
            <th className="py-1.5 pr-3">A</th>
            <th className="py-1.5 pr-3">B</th>
            <th className="py-1.5">{exprLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b], idx) => {
            const active = a === boolA && b === boolB;
            const out = evaluateBooleanExpr(op, a, b);
            return (
              <tr
                key={idx}
                className={
                  active
                    ? 'bg-teal-50/80 font-bold text-teal-950 dark:bg-teal-950/40 dark:text-teal-200'
                    : 'text-zinc-700 dark:text-zinc-300'
                }
              >
                <td className="py-1.5 pr-3">{a ? 'True' : 'False'}</td>
                <td className="py-1.5 pr-3">{b ? 'True' : 'False'}</td>
                <td className="py-1.5">{out ? 'True' : 'False'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
};
