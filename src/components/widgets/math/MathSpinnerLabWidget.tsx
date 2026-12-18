import React, { useEffect, useState } from 'react';
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { MathSpinnerLabConfig } from '../../../types/curriculum';
import { runSpinnerTrials } from '../../../engine/mathCourseSimulations';

interface MathSpinnerLabWidgetProps {
  config: MathSpinnerLabConfig;
  accentColor: string;
}

interface PendingSpinQueue {
  batchSize: number;
  remainingTicks: number;
  chunkSize: number;
}

export const MathSpinnerLabWidget: React.FC<MathSpinnerLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [totalSectors, setTotalSectors] = useState(config.initialTotalSectors);
  const [winSectors, setWinSectors] = useState(config.initialWinSectors);
  const [totalWins, setTotalWins] = useState(0);
  const [totalSpins, setTotalSpins] = useState(0);
  const [seed, setSeed] = useState(101);
  const [pointerDeg, setPointerDeg] = useState(25);
  const [spinQueue, setSpinQueue] = useState<PendingSpinQueue | null>(null);

  const safeWins = Math.min(winSectors, totalSectors);
  const theoretical = safeWins / totalSectors;
  const experimental = totalSpins > 0 ? totalWins / totalSpins : null;

  const applySpinChunk = (chunkCount: number, currentSeed: number) => {
    const res = runSpinnerTrials(safeWins, totalSectors, chunkCount, currentSeed);
    setTotalWins((w) => w + res.wins);
    setTotalSpins((s) => s + res.trials);
    setSeed(currentSeed + chunkCount * 17 + 31);
    setPointerDeg((d) => (d + 137 + chunkCount * 43) % 360);
  };

  useEffect(() => {
    if (!spinQueue || spinQueue.remainingTicks <= 0) {
      if (spinQueue) setSpinQueue(null);
      return;
    }
    const timer = window.setTimeout(() => {
      applySpinChunk(spinQueue.chunkSize, seed);
      setSpinQueue((prev) => {
        if (!prev || prev.remainingTicks <= 1) return null;
        return { ...prev, remainingTicks: prev.remainingTicks - 1 };
      });
    }, 85);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinQueue, seed]);

  const spinBatch = (count: number) => {
    if (spinQueue && spinQueue.batchSize === count) {
      setSpinQueue(null);
      return;
    }
    if (count <= 1) {
      setSpinQueue(null);
      applySpinChunk(1, seed);
      return;
    }
    // Step 10 visible ticks sequentially (1 spin/tick for ×10, 10 spins/tick for ×100)
    const chunkSize = count === 10 ? 1 : Math.max(1, Math.round(count / 10));
    const totalTicks = Math.max(1, Math.round(count / chunkSize));
    applySpinChunk(chunkSize, seed);
    if (totalTicks > 1) {
      setSpinQueue({
        batchSize: count,
        remainingTicks: totalTicks - 1,
        chunkSize,
      });
    } else {
      setSpinQueue(null);
    }
  };

  const resetHistory = () => {
    setSpinQueue(null);
    setTotalWins(0);
    setTotalSpins(0);
  };

  // Build SVG sectors
  const cx = 92;
  const cy = 92;
  const r = 74;
  const sectors = Array.from({ length: totalSectors }, (_, i) => {
    const a0 = (i / totalSectors) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / totalSectors) * 2 * Math.PI - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const largeArc = a1 - a0 > Math.PI ? 1 : 0;
    const path = `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1} Z`;
    return { i, path, isWin: i < safeWins };
  });

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-spinner-lab-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Spinner Designer &amp; Probability Simulator
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Predicted P(Win) = {safeWins}/{totalSectors} ({Math.round(theoretical * 100)}%)
          </div>
        </div>
        <button
          type="button"
          onClick={resetHistory}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-[#323B4B] dark:text-zinc-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Spins
        </button>
      </div>

      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[190px_1fr]">
        {/* Custom Spinner Wheel */}
        <div className="flex justify-center rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 184 184" className="h-44 w-44 select-none" role="img" aria-label={`Spinner with ${safeWins} winning sectors out of ${totalSectors}`}>
            {sectors.map((s) => (
              <path
                key={s.i}
                d={s.path}
                fill={s.isWin ? accentColor : '#E2E8F0'}
                fillOpacity={s.isWin ? 0.85 : 1}
                stroke="#FFFFFF"
                strokeWidth="2"
                className={s.isWin ? '' : 'dark:fill-[#242B37] dark:stroke-[#0E1117]'}
              />
            ))}
            {/* Rotating Pointer */}
            <g transform={`rotate(${pointerDeg} ${cx} ${cy})`}>
              <line x1={cx} y1={cy} x2={cx} y2={cy - 54} stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={cx} cy={cy} r="6" fill="#18181B" />
            </g>
          </svg>
        </div>

        {/* Design & Experiment Controls */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="text-zinc-500 dark:text-zinc-400">Winning Slices</div>
              <div className="mt-1.5 flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Fewer winning slices"
                  onClick={() => {
                    setWinSectors((w) => Math.max(0, w - 1));
                    resetHistory();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {safeWins}
                </span>
                <button
                  type="button"
                  aria-label="More winning slices"
                  onClick={() => {
                    setWinSectors((w) => Math.min(totalSectors, w + 1));
                    resetHistory();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="text-zinc-500 dark:text-zinc-400">Total Slices</div>
              <div className="mt-1.5 flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Fewer total slices"
                  onClick={() => {
                    setTotalSectors((t) => {
                      const next = Math.max(2, t - 1);
                      setWinSectors((w) => Math.min(w, next));
                      return next;
                    });
                    resetHistory();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {totalSectors}
                </span>
                <button
                  type="button"
                  aria-label="More total slices"
                  onClick={() => {
                    setTotalSectors((t) => Math.min(12, t + 1));
                    resetHistory();
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Experimental vs Predicted Comparison */}
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 text-xs dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="flex justify-between font-mono">
              <span className="text-zinc-500 dark:text-zinc-400">Experimental result:</span>
              <span data-testid="spinner-result-readout" className="font-bold text-zinc-900 dark:text-zinc-100">
                {totalSpins === 0
                  ? 'No spins yet'
                  : `${totalWins}/${totalSpins} (${Math.round((experimental ?? 0) * 100)}%)`}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-[#242B37]">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.round((experimental ?? 0) * 100)}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
          </div>

          {/* Spin Buttons */}
          <div className="flex flex-wrap gap-2">
            {[1, 10, 100].map((n) => {
              const isBatchRunning = spinQueue?.batchSize === n;
              return (
                <button
                  key={n}
                  type="button"
                  data-testid={`spin-${n}`}
                  onClick={() => spinBatch(n)}
                  style={n === 100 ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    n === 100
                      ? 'text-white'
                      : 'border-[#D8D6CE] bg-white text-zinc-800 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
                  }`}
                >
                  {isBatchRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {isBatchRunning ? 'Pause' : `Spin ×${n}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
