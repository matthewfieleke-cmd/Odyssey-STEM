import React, { useState } from 'react';
import type { LogicGateConfig } from '../../types/curriculum';
import {
  evaluateGate,
  evaluateHalfAdder,
  getHalfAdderTruthTable,
  type Bit,
} from '../../engine/simulations';

interface LogicGateWidgetProps {
  config: LogicGateConfig;
  accentColor: string;
}

export const LogicGateWidget: React.FC<LogicGateWidgetProps> = ({ config, accentColor }) => {
  const [a, setA] = useState<Bit>(config.initialA);
  const [b, setB] = useState<Bit>(config.initialB);
  const [selectedGate, setSelectedGate] = useState<'AND' | 'OR' | 'XOR'>(
    config.highlightGate ?? 'XOR'
  );

  const halfAdder = evaluateHalfAdder(a, b);
  const truthTable = getHalfAdderTruthTable();
  const singleOut = evaluateGate(selectedGate, a, b);

  const wireColor = (bit: Bit) => (bit === 1 ? accentColor : '#94A3B8');

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="logic-gate-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {config.mode === 'half-adder' ? '1-Bit Half-Adder Circuit' : 'Interactive Logic Gate Bench'}
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {a} + {b} = {halfAdder.binaryString}₂ ({halfAdder.decimalTotal}₁₀)
          </span>
        </div>

        {config.mode === 'single-gates' && (
          <div className="flex items-center gap-1 rounded-lg bg-[#F3F2EE] p-1 dark:bg-[#0E1117]">
            {(['AND', 'OR', 'XOR'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGate(g)}
                className={`rounded-md px-3 py-1 font-mono text-xs font-semibold transition-colors ${
                  selectedGate === g
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#242B37] dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input Switches + Schematic SVG */}
      <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="mb-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setA(a === 1 ? 0 : 1)}
              aria-pressed={a === 1}
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                a === 1
                  ? 'border-transparent text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-800 dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-200'
              }`}
              style={a === 1 ? { backgroundColor: accentColor } : undefined}
            >
              <span>Input A</span>
              <span className="font-mono tabular-nums">{a === 1 ? '1 (HIGH)' : '0 (LOW)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setB(b === 1 ? 0 : 1)}
              aria-pressed={b === 1}
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                b === 1
                  ? 'border-transparent text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-800 dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-200'
              }`}
              style={b === 1 ? { backgroundColor: accentColor } : undefined}
            >
              <span>Input B</span>
              <span className="font-mono tabular-nums">{b === 1 ? '1 (HIGH)' : '0 (LOW)'}</span>
            </button>
          </div>

          {config.mode === 'half-adder' ? (
            <svg
              viewBox="0 0 460 210"
              className="h-auto w-full select-none"
              role="img"
              aria-label={`Half-Adder schematic with A=${a}, B=${b}, Sum=${halfAdder.sum}, Carry=${halfAdder.carry}`}
            >
              {/* Input labels */}
              <text x="16" y="54" className="fill-zinc-700 font-mono text-xs font-semibold dark:fill-zinc-300">
                A = {a}
              </text>
              <text x="16" y="156" className="fill-zinc-700 font-mono text-xs font-semibold dark:fill-zinc-300">
                B = {b}
              </text>

              {/* Wire A to XOR & branch to AND */}
              <path
                d="M 64 50 H 196"
                stroke={wireColor(a)}
                strokeWidth={a === 1 ? 3.2 : 2}
                fill="none"
              />
              <path
                d="M 116 50 V 134 H 196"
                stroke={wireColor(a)}
                strokeWidth={a === 1 ? 3.2 : 2}
                fill="none"
              />
              <circle cx="116" cy="50" r="4" fill={wireColor(a)} />

              {/* Wire B to AND & branch to XOR */}
              <path
                d="M 64 152 H 196"
                stroke={wireColor(b)}
                strokeWidth={b === 1 ? 3.2 : 2}
                fill="none"
              />
              <path
                d="M 142 152 V 74 H 196"
                stroke={wireColor(b)}
                strokeWidth={b === 1 ? 3.2 : 2}
                fill="none"
              />
              <circle cx="142" cy="152" r="4" fill={wireColor(b)} />

              {/* XOR Gate (Sum) */}
              <g transform="translate(192, 34)">
                <path
                  d="M 0 0 Q 12 28 0 56"
                  stroke="currentColor"
                  className="text-zinc-700 dark:text-zinc-200"
                  strokeWidth="2.2"
                  fill="none"
                />
                <path
                  d="M 8 0 Q 20 28 8 56 H 38 Q 70 56 82 28 Q 70 0 38 0 Z"
                  className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-200"
                  strokeWidth="2.2"
                />
                <text
                  x="43"
                  y="32"
                  textAnchor="middle"
                  className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100"
                >
                  XOR
                </text>
              </g>

              {/* AND Gate (Carry) */}
              <g transform="translate(196, 118)">
                <path
                  d="M 0 0 H 42 A 28 28 0 0 1 42 56 H 0 Z"
                  className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-200"
                  strokeWidth="2.2"
                />
                <text
                  x="33"
                  y="32"
                  textAnchor="middle"
                  className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100"
                >
                  AND
                </text>
              </g>

              {/* Output wire SUM */}
              <path
                d="M 274 62 H 356"
                stroke={wireColor(halfAdder.sum)}
                strokeWidth={halfAdder.sum === 1 ? 3.4 : 2}
                fill="none"
              />
              <rect
                x="356"
                y="44"
                width="92"
                height="36"
                rx="8"
                fill={halfAdder.sum === 1 ? accentColor : 'transparent'}
                stroke={halfAdder.sum === 1 ? accentColor : '#94A3B8'}
                strokeWidth="1.8"
              />
              <text
                x="402"
                y="66"
                textAnchor="middle"
                className={`font-mono text-xs font-bold ${
                  halfAdder.sum === 1 ? 'fill-white' : 'fill-zinc-700 dark:fill-zinc-300'
                }`}
              >
                SUM = {halfAdder.sum}
              </text>

              {/* Output wire CARRY */}
              <path
                d="M 266 146 H 356"
                stroke={wireColor(halfAdder.carry)}
                strokeWidth={halfAdder.carry === 1 ? 3.4 : 2}
                fill="none"
              />
              <rect
                x="356"
                y="128"
                width="92"
                height="36"
                rx="8"
                fill={halfAdder.carry === 1 ? '#059669' : 'transparent'}
                stroke={halfAdder.carry === 1 ? '#059669' : '#94A3B8'}
                strokeWidth="1.8"
              />
              <text
                x="402"
                y="150"
                textAnchor="middle"
                className={`font-mono text-xs font-bold ${
                  halfAdder.carry === 1 ? 'fill-white' : 'fill-zinc-700 dark:fill-zinc-300'
                }`}
              >
                CARRY = {halfAdder.carry}
              </text>
            </svg>
          ) : (
            <svg
              viewBox="0 0 460 140"
              className="h-auto w-full select-none"
              role="img"
              aria-label={`${selectedGate} gate with inputs A=${a}, B=${b}, Output=${singleOut}`}
            >
              <text x="16" y="48" className="fill-zinc-700 font-mono text-xs font-semibold dark:fill-zinc-300">
                A = {a}
              </text>
              <text x="16" y="102" className="fill-zinc-700 font-mono text-xs font-semibold dark:fill-zinc-300">
                B = {b}
              </text>
              <path d="M 64 44 H 184" stroke={wireColor(a)} strokeWidth={a === 1 ? 3.2 : 2} />
              <path d="M 64 98 H 184" stroke={wireColor(b)} strokeWidth={b === 1 ? 3.2 : 2} />

              <g transform="translate(184, 34)">
                <rect
                  x="0"
                  y="0"
                  width="92"
                  height="74"
                  rx="14"
                  className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-200"
                  strokeWidth="2.2"
                />
                <text
                  x="46"
                  y="42"
                  textAnchor="middle"
                  className="fill-zinc-900 font-mono text-sm font-bold dark:fill-zinc-100"
                >
                  {selectedGate}
                </text>
              </g>

              <path
                d="M 276 71 H 352"
                stroke={wireColor(singleOut)}
                strokeWidth={singleOut === 1 ? 3.4 : 2}
              />
              <rect
                x="352"
                y="53"
                width="94"
                height="36"
                rx="8"
                fill={singleOut === 1 ? accentColor : 'transparent'}
                stroke={singleOut === 1 ? accentColor : '#94A3B8'}
                strokeWidth="1.8"
              />
              <text
                x="399"
                y="75"
                textAnchor="middle"
                className={`font-mono text-xs font-bold ${
                  singleOut === 1 ? 'fill-white' : 'fill-zinc-700 dark:fill-zinc-300'
                }`}
              >
                OUT = {singleOut}
              </text>
            </svg>
          )}
        </div>

        {/* Truth Table */}
        {config.showTruthTable && (
          <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="mb-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {config.mode === 'half-adder' ? 'Half-Adder Truth Table' : `${selectedGate} Truth Table`}
            </div>
            <table className="w-full text-center font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#E6E4DD] text-zinc-500 dark:border-[#28303D] dark:text-zinc-400">
                  <th className="py-1.5 font-medium">A</th>
                  <th className="py-1.5 font-medium">B</th>
                  {config.mode === 'half-adder' ? (
                    <>
                      <th className="py-1.5 font-medium">Carry</th>
                      <th className="py-1.5 font-medium">Sum</th>
                    </>
                  ) : (
                    <th className="py-1.5 font-medium">Out</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {truthTable.map((row) => {
                  const isActive = row.a === a && row.b === b;
                  const outBit = evaluateGate(selectedGate, row.a, row.b);
                  return (
                    <tr
                      key={`${row.a}-${row.b}`}
                      onClick={() => {
                        setA(row.a);
                        setB(row.b);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-indigo-600/12 font-bold text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-300'
                          : 'text-zinc-700 hover:bg-zinc-200/50 dark:text-zinc-300 dark:hover:bg-zinc-800/60'
                      }`}
                    >
                      <td className="py-1.5">{row.a}</td>
                      <td className="py-1.5">{row.b}</td>
                      {config.mode === 'half-adder' ? (
                        <>
                          <td className="py-1.5">{row.carry}</td>
                          <td className="py-1.5">{row.sum}</td>
                        </>
                      ) : (
                        <td className="py-1.5">{outBit}</td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
