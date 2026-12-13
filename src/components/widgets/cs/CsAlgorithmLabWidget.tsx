import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { CsAlgorithmLabConfig } from '../../../types/curriculum';
import {
  compareGreedyVsDpCoins,
  complexityEstimate,
  measureFibMemoization,
  measureInsertionSort,
  measureMergeSort,
  measureSelectionSort,
  traceFiniteStateMachine,
  type FsmMachineId,
} from '../../../engine/csSimulations';

interface Props {
  config: CsAlgorithmLabConfig;
  accentColor: string;
}

const INPUT_PRESETS: Record<string, { label: string; arr: number[] }> = {
  random: { label: 'Mixed', arr: [34, 12, 49, 8, 27, 19, 41, 5, 22, 14] },
  sorted: { label: 'Already Sorted', arr: [5, 8, 12, 14, 19, 22, 27, 34, 41, 49] },
  reversed: { label: 'Reversed (Worst)', arr: [49, 41, 34, 27, 22, 19, 14, 12, 8, 5] },
  duplicates: { label: 'Repeated Values', arr: [12, 5, 12, 5, 19, 5, 12, 19, 5, 12] },
};

export const CsAlgorithmLabWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [n, setN] = useState<number>(config.initialN ?? 64);
  const [presetKey, setPresetKey] = useState<string>('random');

  // Greedy vs DP coin change state
  const [coinSetKey, setCoinSetKey] = useState<'trap' | 'us'>('trap');
  const [targetAmount, setTargetAmount] = useState<number>(config.initialN ?? 6);

  // Memoization state
  const [fibN, setFibN] = useState<number>(config.initialN ?? 20);

  // FSM state
  const [fsmId, setFsmId] = useState<FsmMachineId>('even-ones');
  const [fsmInputs, setFsmInputs] = useState<string[]>(['1', '0', '1']);

  const activeArr =
    presetKey === 'random' && config.initialArray
      ? config.initialArray
      : INPUT_PRESETS[presetKey].arr;

  const sortStats = useMemo(
    () => ({
      selection: measureSelectionSort(activeArr),
      insertion: measureInsertionSort(activeArr),
      merge: measureMergeSort(activeArr),
    }),
    [activeArr]
  );

  const growth = useMemo(() => complexityEstimate(n), [n]);

  const coinResult = useMemo(
    () =>
      compareGreedyVsDpCoins(
        coinSetKey === 'trap' ? [1, 3, 4] : [1, 5, 10, 25],
        Math.max(1, Math.min(30, targetAmount))
      ),
    [coinSetKey, targetAmount]
  );

  const fibStats = useMemo(() => measureFibMemoization(fibN), [fibN]);

  const fsmResult = useMemo(
    () => traceFiniteStateMachine(fsmId, fsmInputs),
    [fsmId, fsmInputs]
  );

  // 1. Sorting Comparison Instrument
  if (config.mode === 'sort-compare') {
    const rows = [
      { name: 'Selection Sort', bigO: 'O(n²)', mem: 'O(1)', data: sortStats.selection },
      { name: 'Insertion Sort', bigO: 'O(n) to O(n²)', mem: 'O(1)', data: sortStats.insertion },
      { name: 'Merge Sort', bigO: 'O(n log n)', mem: 'O(n)', data: sortStats.merge },
    ];
    const maxOps = Math.max(1, ...rows.map((r) => r.data.comparisons + r.data.moves));

    return (
      <section
        data-testid="cs-sort-compare-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Sorting Cost Instrument · Comparisons, Moves &amp; Memory
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          Compare How Algorithms React to Different Input Shapes
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(INPUT_PRESETS).map(([k, p]) => (
            <button
              key={k}
              type="button"
              onClick={() => setPresetKey(k)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                presetKey === k
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 font-mono text-xs tabular-nums text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300">
          Input ({activeArr.length} items): [{activeArr.join(', ')}]
        </div>

        <div className="mt-4 space-y-2.5">
          {rows.map((row) => {
            const total = row.data.comparisons + row.data.moves;
            const pct = Math.round((total / maxOps) * 100);
            return (
              <div
                key={row.name}
                className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {row.name}{' '}
                    <span className="font-mono font-normal text-zinc-500">({row.bigO})</span>
                  </span>
                  <span className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {row.data.comparisons} compares · {row.data.moves} moves · {row.data.extraMemorySlots} extra slots ({row.mem})
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6E4DD] dark:bg-[#242B37]">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{ width: `${pct}%`, backgroundColor: accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // 2. Time–Memory Trade-Off & Hardware Cache Locality Lab
  if (config.mode === 'space-tradeoff') {
    const nestedOps = n * (n - 1) / 2;
    const hashOps = n;
    const hashBytes = n * 16;
    const cacheLinesContiguous = Math.max(1, Math.ceil((n * 8) / 64));
    const cacheLinesLinked = n;

    return (
      <section
        data-testid="cs-space-tradeoff-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Time–Memory Trade-Off &amp; CPU Cache Locality
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Trading Extra RAM for Dramatic Speedups (and Keeping Bytes Contiguous)
            </h3>
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
            n = {n.toLocaleString()}
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[64, 512, 4096, 16384].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setN(val)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                n === val
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              n = {val.toLocaleString()}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Strategy A · Nested Loop Duplicate Check
            </div>
            <div className="mt-1 font-mono text-xs tabular-nums text-zinc-700 dark:text-zinc-300">
              Time: ~{nestedOps.toLocaleString()} pair checks · O(n²)
            </div>
            <div className="mt-0.5 font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
              Extra RAM: 16 bytes · O(1) space
            </div>
          </div>

          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Strategy B · Seen Hash Set
            </div>
            <div className="mt-1 font-mono text-xs tabular-nums" style={{ color: accentColor }}>
              Time: ~{hashOps.toLocaleString()} lookups · O(n)
            </div>
            <div className="mt-0.5 font-mono text-xs tabular-nums text-zinc-700 dark:text-zinc-300">
              Extra RAM: ~{(hashBytes / 1024).toFixed(1)} KB · O(n) space
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">64-Byte CPU Cache-Line Scan:</span>{' '}
          Contiguous array fetches{' '}
          <strong className="font-mono tabular-nums">{cacheLinesContiguous.toLocaleString()}</strong> cache lines
          (8 × 64-bit numbers per fetch), whereas pointer-chasing a scattered linked list triggers up to{' '}
          <strong className="font-mono tabular-nums">{cacheLinesLinked.toLocaleString()}</strong> separate RAM misses.
        </div>
      </section>
    );
  }

  // 3. Greedy vs. Dynamic Programming Coin Change
  if (config.mode === 'greedy-coins') {
    const amounts = coinSetKey === 'trap' ? [4, 6, 8, 9] : [6, 15, 28, 30];
    return (
      <section
        data-testid="cs-greedy-dp-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Greedy Choice vs. Optimal Dynamic Programming
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Test When Grabbing the Largest Coin First Succeeds — and When It Fails
            </h3>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCoinSetKey('trap');
                setTargetAmount(6);
              }}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap shrink-0 ${
                coinSetKey === 'trap'
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Coins [1, 3, 4]
            </button>
            <button
              type="button"
              onClick={() => {
                setCoinSetKey('us');
                setTargetAmount(30);
              }}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap shrink-0 ${
                coinSetKey === 'us'
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              US Coins [1, 5, 10, 25]
            </button>
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Target amount:</span>
          {amounts.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setTargetAmount(amt)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                targetAmount === amt
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Amount = {amt}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-900 dark:text-zinc-100">Greedy Strategy</span>
              <span className="font-mono font-semibold tabular-nums text-zinc-600 dark:text-zinc-400">
                {coinResult.greedyOptimal ? '✓ Optimal here' : '▲ Suboptimal trap'}
              </span>
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {coinResult.greedyCoins.join(' + ')} ({coinResult.greedyCoins.length} coins)
            </div>
            <p className="mt-1 text-[11.5px] text-zinc-600 dark:text-zinc-400">
              Always grabs the largest coin ≤ remaining amount without looking ahead.
            </p>
          </div>

          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-zinc-900 dark:text-zinc-100">Dynamic Programming</span>
              <span className="font-mono font-semibold" style={{ color: accentColor }}>
                ✓ Guaranteed Min
              </span>
            </div>
            <div className="mt-1.5 font-mono text-sm font-bold tabular-nums" style={{ color: accentColor }}>
              {coinResult.dpCoins.join(' + ')} ({coinResult.dpCoins.length} coins)
            </div>
            <p className="mt-1 text-[11.5px] text-zinc-600 dark:text-zinc-400">
              dp[a] = 1 + min(dp[a − c]) checks every coin option using solved smaller amounts.
            </p>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 font-mono text-[11px] tabular-nums text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300">
          dp[0..{Math.min(10, coinResult.amount)}]: [
          {coinResult.dpTable
            .slice(0, 11)
            .map((v, i) => `${i}→${v}`)
            .join(', ')}
          ]
        </div>
      </section>
    );
  }

  // 4. Memoization & Overlapping Subproblems Lab
  if (config.mode === 'dp-memo') {
    const speedup = Math.max(1, Math.round(fibStats.naiveCalls / fibStats.memoizedCalls));
    return (
      <section
        data-testid="cs-dp-memo-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Overlapping Subproblems · Exponential Tree vs. Linear Memo Cache
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Watch Caching Collapse O(2ⁿ) Redundant Work into O(n) Lookups
            </h3>
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
            fib({fibStats.n}) = {fibStats.value.toLocaleString()}
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[6, 12, 20, 30, 35].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setFibN(val)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                fibN === val
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              n = {val}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Naive Recursion (No Cache)
            </div>
            <div className="mt-1 font-mono text-base font-bold tabular-nums text-amber-700 dark:text-amber-400">
              {fibStats.naiveCalls.toLocaleString()} function calls
            </div>
            <p className="mt-1 text-[11.5px] text-zinc-600 dark:text-zinc-400">
              Recomputes identical subtrees like fib({Math.max(1, fibStats.n - 3)}) thousands of times.
            </p>
          </div>

          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Memoized / Bottom-Up DP
            </div>
            <div className="mt-1 font-mono text-base font-bold tabular-nums" style={{ color: accentColor }}>
              {fibStats.memoizedCalls.toLocaleString()} lookups ({speedup.toLocaleString()}× fewer!)
            </div>
            <p className="mt-1 text-[11.5px] text-zinc-600 dark:text-zinc-400">
              Computes each state k ∈ [0..{fibStats.n}] once and reads it back in O(1).
            </p>
          </div>
        </div>
      </section>
    );
  }

  // 5. Deterministic Finite State Machine Tracer
  if (config.mode === 'fsm-trace') {
    const tokens = fsmId === 'even-ones' ? ['0', '1'] : ['COIN', 'PUSH'];
    const states =
      fsmId === 'even-ones'
        ? [
            { id: 'EVEN_1s', label: 'EVEN_1s (Accept)', accept: true },
            { id: 'ODD_1s', label: 'ODD_1s (Reject)', accept: false },
          ]
        : [
            { id: 'Locked', label: 'Locked', accept: false },
            { id: 'Unlocked', label: 'Unlocked (Pass)', accept: true },
          ];

    return (
      <section
        data-testid="cs-fsm-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Finite State Automaton · O(1) Memory Pattern &amp; Protocol Controller
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Feed Input Symbols and Watch State Transitions Live
            </h3>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFsmId('even-ones');
                setFsmInputs(['1', '0', '1']);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                fsmId === 'even-ones'
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Even 1s Parity DFA
            </button>
            <button
              type="button"
              onClick={() => {
                setFsmId('turnstile');
                setFsmInputs(['COIN', 'PUSH']);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                fsmId === 'turnstile'
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Subway Turnstile
            </button>
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {tokens.map((tok) => (
            <button
              key={tok}
              type="button"
              data-testid={`fsm-token-${tok}`}
              onClick={() => setFsmInputs((prev) => [...prev.slice(-7), tok])}
              style={{ backgroundColor: accentColor }}
              className="rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              + Feed {tok}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFsmInputs([])}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Tape
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {states.map((st) => {
            const active = fsmResult.finalState === st.id;
            return (
              <div
                key={st.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  active
                    ? 'border-teal-600 bg-teal-50/70 dark:border-teal-500 dark:bg-teal-950/30'
                    : 'border-[#ECEAE4] bg-[#FAF9F6] dark:border-[#242B37] dark:bg-[#0E1117]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    {st.label}
                  </span>
                  {active && (
                    <span className="font-mono font-semibold" style={{ color: accentColor }}>
                      ● Active State
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-xs text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300">
          Tape: [{fsmInputs.join(', ') || 'empty'}] → Final: <strong>{fsmResult.finalState}</strong>{' '}
          ({fsmResult.accepted ? 'ACCEPTED' : 'REJECTED'})
          {fsmResult.steps.length > 0 && (
            <div className="mt-1 font-sans text-zinc-600 dark:text-zinc-400">
              Last transition: {fsmResult.steps[fsmResult.steps.length - 1].note}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 6. Default: Complexity / Search Scaling Observatory
  const bars = [
    { label: 'O(1) Direct lookup (dict/index)', ops: growth.o1 },
    { label: 'O(log n) Binary search', ops: growth.ologn },
    { label: 'O(n) Linear scan', ops: growth.on },
    { label: 'O(n log n) Merge sort', ops: growth.onlogn },
    { label: 'O(n²) Nested loops / Selection sort', ops: growth.on2 },
  ];

  return (
    <section
      data-testid="cs-complexity-lab-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Scaling &amp; Complexity Observatory
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Watch Operation Counts Explode as Input Size n Grows
          </h3>
        </div>
        <div className="font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
          n = {n.toLocaleString()}
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {[16, 64, 256, 1024, 10000].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setN(val)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
              n === val
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
            }`}
          >
            n = {val.toLocaleString()}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2.5">
        {bars.map((b) => {
          const logWidth = Math.min(
            100,
            Math.max(4, Math.round((Math.log10(b.ops + 1) / Math.log10(growth.on2 + 1)) * 100))
          );
          return (
            <div
              key={b.label}
              className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 dark:border-[#242B37] dark:bg-[#0E1117]"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">{b.label}</span>
                <span className="font-mono font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                  ~{b.ops.toLocaleString()} ops
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E6E4DD] dark:bg-[#242B37]">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{ width: `${logWidth}%`, backgroundColor: accentColor }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11.5px] text-zinc-500 dark:text-zinc-400">
        Bars use a logarithmic visual scale so O(log n) remains visible beside O(n²). At n ={' '}
        {n.toLocaleString()}, O(n²) does{' '}
        <strong className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
          {Math.round(growth.on2 / growth.ologn).toLocaleString()}×
        </strong>{' '}
        more work than O(log n).
      </p>
    </section>
  );
};
