import React, { useState } from 'react';
import type { CeArchitectureLabConfig } from '../../../types/curriculum';
import {
  evaluateKarnaughMap3Var,
  evaluateCriticalPathTiming,
  simulate5StagePipeline,
  simulateDirectMappedCache,
  evaluateAmdahlSpeedup,
  type PipelineProgramId,
} from '../../../engine/ceSimulations';
import { RotateCcw } from 'lucide-react';

interface Props {
  config: CeArchitectureLabConfig;
  accentColor?: string;
}

const CACHE_PRESETS: Record<
  'spatial-array' | 'conflict-thrash' | 'temporal-loop',
  { label: string; addresses: number[]; description: string }
> = {
  'spatial-array': {
    label: 'Sequential Array [0, 1, 2, 3, 4, 5, 6, 7]',
    addresses: [0, 1, 2, 3, 4, 5, 6, 7],
    description: '4-byte cache blocks turn 1 Cold Miss into 3 instant Spatial Locality Hits (75% Hit Rate)!',
  },
  'conflict-thrash': {
    label: 'Conflict Thrash [0, 16, 0, 16, 0, 16]',
    addresses: [0, 16, 0, 16, 0, 16],
    description: 'Addr 0 and Addr 16 both map to Line 0 (16 / 4 = Block 4; 4 % 4 = Line 0), evicting each other every time (0% Hit Rate)!',
  },
  'temporal-loop': {
    label: 'Tight Loop [4, 8, 4, 8, 4, 8, 4, 8]',
    addresses: [4, 8, 4, 8, 4, 8, 4, 8],
    description: 'Addr 4 (Line 1) and Addr 8 (Line 2) stay warm across loop iterations via Temporal Locality (75% Hit Rate)!',
  },
};

export const CeArchitectureLabWidget: React.FC<Props> = ({ config }) => {
  // 1. K-Map state
  const [minterms, setMinterms] = useState<number[]>(
    config.initialMinterms ?? [1, 3, 5, 7]
  );

  // 2. Timing state
  const [tClkQPs, setTClkQPs] = useState(30);
  const [tCombMaxPs, setTCombMaxPs] = useState(170);
  const [tCombMinPs, setTCombMinPs] = useState(25);
  const [tSetupPs, setTSetupPs] = useState(50);
  const [tHoldPs, setTHoldPs] = useState(40);

  // 3. Pipeline state
  const [pipeProgram, setPipeProgram] = useState<PipelineProgramId>(
    config.initialProgram ?? 'alu-hazard'
  );
  const [forwarding, setForwarding] = useState<boolean>(
    config.initialForwarding ?? false
  );

  // 4. Cache state
  const [cachePreset, setCachePreset] = useState<
    'spatial-array' | 'conflict-thrash' | 'temporal-loop'
  >(config.initialCachePreset ?? 'spatial-array');

  // 5. Amdahl state
  const [parallelFraction, setParallelFraction] = useState<number>(
    config.initialParallelFraction ?? 0.8
  );
  const [cores, setCores] = useState<number>(8);

  if (config.mode === 'kmap-3var') {
    const kmap = evaluateKarnaughMap3Var(minterms);
    const toggleMinterm = (m: number) => {
      setMinterms((prev) =>
        prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
      );
    };

    return (
      <section
        data-testid="ce-kmap-widget"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-xs font-semibold text-indigo-700">
              3-Variable Karnaugh Map · Gray-Code Adjacency Minimizer
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Click Minterm Cells to Fold Neighboring 1s Into Minimal Logic Gates
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setMinterms([1, 3, 5, 7])}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Quad (C)
            </button>
            <button
              type="button"
              onClick={() => setMinterms([0, 2, 6])}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Wrap + Pair
            </button>
            <button
              type="button"
              onClick={() => setMinterms([3, 5, 6, 7])}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Majority Carry
            </button>
          </div>
        </div>

        {config.promptHint && (
          <p className="mb-3 text-xs text-slate-600">{config.promptHint}</p>
        )}

        <div className="overflow-x-auto mb-4">
          <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
            <thead>
              <tr className="text-slate-600">
                <th className="border border-slate-200 bg-slate-50 px-2 py-1.5">A \ BC (Gray)</th>
                <th className="border border-slate-200 bg-slate-50 px-2 py-1.5">00</th>
                <th className="border border-slate-200 bg-slate-50 px-2 py-1.5">01</th>
                <th className="border border-slate-200 bg-indigo-50/70 px-2 py-1.5 text-indigo-800">
                  11 (Gray!)
                </th>
                <th className="border border-slate-200 bg-slate-50 px-2 py-1.5">10</th>
              </tr>
            </thead>
            <tbody>
              {kmap.grid.map((row, rIdx) => (
                <tr key={rIdx}>
                  <td className="border border-slate-200 bg-slate-50 px-2 py-2 font-bold text-slate-700">
                    A = {rIdx}
                  </td>
                  {row.map((cell) => (
                    <td key={cell.minterm} className="border border-slate-200 p-1.5">
                      <button
                        type="button"
                        onClick={() => toggleMinterm(cell.minterm)}
                        aria-label={`Toggle minterm m${cell.minterm}`}
                        className={`w-full rounded-lg border py-2 transition-colors ${
                          cell.value === 1
                            ? 'border-indigo-700 bg-indigo-600 font-bold text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-[10px] opacity-80">m{cell.minterm}</div>
                        <div className="text-base font-bold">{cell.value}</div>
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-semibold text-slate-600">Minimized Boolean Expression</div>
            <div className="mt-1 font-mono text-sm font-bold text-indigo-900">
              F(A, B, C) = {kmap.minimizedExpression}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs tabular-nums">
            <div className="text-slate-600">Gate-Input Literal Savings</div>
            <div className="mt-1 font-bold text-slate-900">
              Raw SOP: {kmap.canonicalSopLiterals} literals → Minimized: {kmap.minimizedLiterals}{' '}
              ({kmap.savedLiterals} saved)
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (config.mode === 'timing-path') {
    const timing = evaluateCriticalPathTiming({
      tClkQPs,
      tCombMaxPs,
      tCombMinPs,
      tSetupPs,
      tHoldPs,
    });

    return (
      <section
        data-testid="ce-timing-widget"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-xs font-semibold text-indigo-700">
              Critical Path & Hold-Slack Analyzer · Register-to-Register Timing
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Tune Combinational Gate Delay to See What Caps Maximum CPU Clock Speed
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setTClkQPs(30);
              setTCombMaxPs(170);
              setTCombMinPs(25);
              setTSetupPs(50);
              setTHoldPs(40);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset (4.00 GHz)
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 mb-4">
          <label className="block rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
            <div className="flex justify-between font-mono font-semibold text-slate-800 tabular-nums">
              <span>Longest Gate Path (t_comb,max)</span>
              <span>{tCombMaxPs} ps</span>
            </div>
            <input
              type="range"
              min={50}
              max={420}
              step={10}
              value={tCombMaxPs}
              onChange={(e) => setTCombMaxPs(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </label>
          <label className="block rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
            <div className="flex justify-between font-mono font-semibold text-slate-800 tabular-nums">
              <span>Shortest Contamination Path (t_comb,min)</span>
              <span>{tCombMinPs} ps</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              step={5}
              value={tCombMinPs}
              onChange={(e) => setTCombMinPs(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-3 font-mono tabular-nums">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <div className="text-[11px] text-slate-600">Min Period (T_clk)</div>
            <div className="mt-0.5 text-base font-bold text-slate-900">
              {timing.minClockPeriodPs} ps
            </div>
            <div className="text-[10px] text-slate-500">
              {tClkQPs}+{tCombMaxPs}+{tSetupPs} ps
            </div>
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-center">
            <div className="text-[11px] text-indigo-800">Max Clock (f_max)</div>
            <div className="mt-0.5 text-base font-bold text-indigo-950">
              {timing.maxFreqGhz.toFixed(2)} GHz
            </div>
            <div className="text-[10px] text-indigo-700">1000 / T_clk</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <div className="text-[11px] text-slate-600">Hold Check</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900">
              {timing.holdViolated ? '▲ VIOLATION' : '✓ SAFE'}
            </div>
            <div className="text-[10px] text-slate-500">
              Slack: {timing.holdSlackPs >= 0 ? `+${timing.holdSlackPs}` : timing.holdSlackPs} ps
            </div>
          </div>
        </div>

        <p className="text-xs font-medium text-slate-700">{timing.summary}</p>
      </section>
    );
  }

  if (config.mode === 'pipeline-5stage') {
    const sim = simulate5StagePipeline(pipeProgram, forwarding);
    const maxCols = Math.max(...sim.rows.map((r) => r.stagesByCycle.length));
    const toggleLabel =
      pipeProgram === 'branch-loop'
        ? forwarding
          ? '✓ 2-Bit Branch Predictor ON'
          : 'Enable 2-Bit Branch Predictor'
        : forwarding
          ? '✓ Hardware Forwarding ON'
          : 'Enable Hardware Forwarding';

    return (
      <section
        data-testid="ce-pipeline-widget"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-xs font-semibold text-indigo-700">
              5-Stage RISC Pipeline · IF · ID · EX · MEM · WB
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Inspect Pipeline Overlap, Hazard Bubbles & Hardware Bypassing
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setForwarding((f) => !f)}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              forwarding
                ? 'border-indigo-700 bg-indigo-600 text-white'
                : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
            }`}
          >
            {toggleLabel}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {(
            [
              ['alu-hazard', 'ALU Data Hazard (RAW)'],
              ['load-use', 'Load-Use Hazard (LW→ADD)'],
              ['branch-loop', 'Control Hazard (Branch)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPipeProgram(id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                pipeProgram === id
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto mb-3">
          <table className="w-full border-collapse font-mono text-xs tabular-nums">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="border border-slate-200 px-2.5 py-1.5 text-left">Instruction</th>
                {Array.from({ length: maxCols }, (_, c) => (
                  <th key={c} className="border border-slate-200 px-2 py-1.5 text-center">
                    C{c + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sim.rows.map((row) => (
                <tr key={row.instrLabel}>
                  <td className="border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-900 whitespace-nowrap">
                    {row.instrLabel}
                  </td>
                  {Array.from({ length: maxCols }, (_, c) => {
                    const st = row.stagesByCycle[c] ?? '';
                    const isPenalty = st === 'STALL' || st === 'FLUSH' || st === 'WAIT';
                    const isFast = st.endsWith('*');
                    return (
                      <td
                        key={c}
                        className={`border border-slate-200 px-1.5 py-1.5 text-center font-bold ${
                          isPenalty
                            ? 'bg-amber-50 text-amber-900'
                            : isFast
                              ? 'bg-indigo-600 text-white'
                              : st
                                ? 'bg-indigo-50/70 text-indigo-950'
                                : 'text-slate-300'
                        }`}
                      >
                        {st || '·'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
          <span className="text-slate-700">{sim.diagnosticNote}</span>
          <span className="font-mono font-bold tabular-nums text-indigo-900 whitespace-nowrap shrink-0">
            Total = {sim.totalCycles} cycles · CPI = {sim.effectiveCpi.toFixed(2)}
          </span>
        </div>
      </section>
    );
  }

  if (config.mode === 'cache-direct') {
    const preset = CACHE_PRESETS[cachePreset];
    const cache = simulateDirectMappedCache(preset.addresses, 4, 4, 20);

    return (
      <section
        data-testid="ce-cache-widget"
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="mb-3">
          <div className="text-xs font-semibold text-indigo-700">
            Direct-Mapped L1 Cache (4 Lines × 4-Byte Blocks, 20-Cycle Miss Penalty)
          </div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Compare Spatial Locality Hits Against Conflict-Miss Thrashing
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {(
            [
              ['spatial-array', 'Sequential Scan'],
              ['conflict-thrash', 'Conflict Thrash (0 & 16)'],
              ['temporal-loop', 'Warm Loop (4 & 8)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCachePreset(id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                cachePreset === id
                  ? 'border-indigo-700 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 font-mono text-xs tabular-nums">
          {cache.steps.map((s) => (
            <div
              key={s.step}
              className={`rounded-lg border p-2 ${
                s.outcome === 'HIT'
                  ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                  : 'border-amber-300 bg-amber-50/70 text-amber-950'
              }`}
            >
              <div className="font-bold">
                #{s.step} Addr {s.address}
              </div>
              <div className="text-[10px]">
                L{s.index} · Tag {s.tag} · Off {s.offset}
              </div>
              <div className="mt-0.5 text-[11px] font-bold">
                {s.outcome === 'HIT'
                  ? '✓ HIT (1 cyc)'
                  : s.outcome === 'COLD_MISS'
                    ? '▲ COLD MISS'
                    : '▲ CONFLICT'}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
          <span className="text-slate-700">{preset.description}</span>
          <span className="font-mono font-bold tabular-nums text-indigo-900 whitespace-nowrap shrink-0">
            Hit Rate = {cache.hitRatePct}% · AMAT = {cache.amatCycles} cycles
          </span>
        </div>
      </section>
    );
  }

  // Default: 'amdahl-law'
  const amdahl = evaluateAmdahlSpeedup(parallelFraction, cores);
  return (
    <section
      data-testid="ce-amdahl-widget"
      className="rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div className="mb-3">
        <div className="text-xs font-semibold text-indigo-700">
          Multicore Scaling & Amdahl&apos;s Serial Bottleneck Law
        </div>
        <h3 className="font-display text-base font-bold text-slate-900">
          See Why Unparallelizable Serial Work Caps Total Multicore Speedup
        </h3>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 mb-4">
        <label className="block rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="flex justify-between font-mono font-semibold text-slate-800 tabular-nums">
            <span>Parallelizable Fraction (p)</span>
            <span>{Math.round(parallelFraction * 100)}% (Serial = {Math.round(amdahl.serialFraction * 100)}%)</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={0.95}
            step={0.05}
            value={parallelFraction}
            onChange={(e) => setParallelFraction(Number(e.target.value))}
            className="mt-2 w-full accent-indigo-600"
          />
        </label>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="font-mono font-semibold text-slate-800 mb-1.5 tabular-nums">
            Processor Cores (N = {cores}):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 4, 8, 16, 64, 1024].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCores(n)}
                className={`rounded-lg border px-2 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                  cores === n
                    ? 'border-indigo-700 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {n}×
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 font-mono tabular-nums">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-center">
          <div className="text-xs text-indigo-800">Actual Speedup at {cores} Cores</div>
          <div className="mt-0.5 text-lg font-bold text-indigo-950">{amdahl.speedup}× faster</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
          <div className="text-xs text-slate-600">Infinite-Core Ceiling (1 / (1 − p))</div>
          <div className="mt-0.5 text-lg font-bold text-slate-900">
            {amdahl.ceilingSpeedup}× max possible
          </div>
        </div>
      </div>
    </section>
  );
};
