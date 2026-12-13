import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import type { CsRequestTraceConfig } from '../../../types/curriculum';
import { traceStationRequest } from '../../../engine/csSimulations';

interface Props {
  config: CsRequestTraceConfig;
  accentColor: string;
}

export const CsRequestTraceWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [station, setStation] = useState<string>(config.initialStation);
  const [startMin, setStartMin] = useState<number>(config.initialStart);
  const [endMin, setEndMin] = useState<number>(config.initialEnd);

  const trace = useMemo(
    () => traceStationRequest(station, startMin, endMin),
    [station, startMin, endMin]
  );

  return (
    <section
      data-testid="cs-request-trace-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            End-to-End Request Pipeline Tracer
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Trace a Query from Request to Storage to Response
          </h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
            trace.httpStatus === 200
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          HTTP {trace.httpStatus}
        </span>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      {/* Quick Scenario Buttons */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setStation('north-ridge');
            setStartMin(10);
            setEndMin(14);
          }}
          className="rounded-lg border border-[#DDDAD0] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          Valid Query
        </button>
        <button
          type="button"
          onClick={() => {
            setStation('north-ridge');
            setStartMin(20);
            setEndMin(25);
          }}
          className="rounded-lg border border-[#DDDAD0] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          Empty Window
        </button>
        <button
          type="button"
          onClick={() => {
            setStation('north-ridge');
            setStartMin(15);
            setEndMin(10);
          }}
          className="rounded-lg border border-[#DDDAD0] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          Invalid Range (start &gt; end)
        </button>
        <button
          type="button"
          onClick={() => {
            setStation('');
            setStartMin(10);
            setEndMin(14);
          }}
          className="rounded-lg border border-[#DDDAD0] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          Blank Station
        </button>
      </div>

      {/* Interactive Inputs */}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <label className="block text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold">station</span>
          <input
            type="text"
            value={station}
            onChange={(e) => setStation(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          />
        </label>
        <label className="block text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold">start_min</span>
          <input
            type="number"
            value={startMin}
            onChange={(e) => setStartMin(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          />
        </label>
        <label className="block text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold">end_min</span>
          <input
            type="number"
            value={endMin}
            onChange={(e) => setEndMin(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          />
        </label>
      </div>

      {/* Pipeline Stages */}
      <ol className="mt-4 space-y-2">
        {trace.stages.map((st, idx) => (
          <li
            key={st.stage}
            className={`rounded-xl border px-3.5 py-2.5 text-xs ${
              st.status === 'error'
                ? 'border-rose-500/40 bg-rose-50/75 text-rose-950 dark:bg-rose-950/30 dark:text-rose-100'
                : st.status === 'empty'
                  ? 'border-amber-500/40 bg-amber-50/70 text-amber-950 dark:bg-amber-950/25 dark:text-amber-100'
                  : 'border-[#ECEAE4] bg-[#FAF9F6] text-zinc-800 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold">
                {st.status === 'error' ? (
                  <XCircle className="h-3.5 w-3.5 text-rose-600" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                )}
                <span>
                  {idx + 1}. {st.stage}
                </span>
              </span>
              {idx < trace.stages.length - 1 && (
                <ArrowRight className="h-3.5 w-3.5 opacity-50" />
              )}
            </div>
            <p className="mt-1">{st.summary}</p>
            <div className="mt-1.5 overflow-x-auto rounded-md bg-white/80 px-2 py-1 font-mono text-[11px] text-zinc-700 dark:bg-[#161B22] dark:text-zinc-300">
              {st.payload}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};
