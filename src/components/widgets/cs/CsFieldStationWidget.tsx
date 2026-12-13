import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  FlaskConical,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { CsFieldStationConfig } from '../../../types/curriculum';
import {
  SAMPLE_FIELD_STATION_CSV,
  STARTER_FIELD_STATION_PYTHON,
  evaluateAdversarialDataset,
  findMissingMinutesRef,
  parseFieldStationCsv,
  queryIntervalRef,
  sortReadingsRef,
  verifyFieldStationPython,
} from '../../../engine/csFieldStation';

interface Props {
  config: CsFieldStationConfig;
  accentColor: string;
}

const BUGGY_STARTER_PYTHON = `def sort_readings(readings):
    # Buggy draft: forgets to sort!
    return readings

def interval_stats(readings, start_min, end_min):
    # Buggy draft: excludes end_min and crashes on empty interval!
    in_range = []
    for row in readings:
        if row[0] >= start_min and row[0] < end_min:
            in_range.append(row[1])
    avg = round(sum(in_range) / len(in_range), 2)
    return [len(in_range), min(in_range), max(in_range), avg]

def find_missing_minutes(readings, start_min, end_min):
    # Buggy draft: excludes end_min!
    seen = set()
    for row in readings:
        seen.add(row[0])
    missing = []
    for m in range(start_min, end_min):
        if m not in seen:
            missing.append(m)
    return missing
`;

export const CsFieldStationWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [tab, setTab] = useState<'code-runner' | 'adversarial-tester'>(
    config.initialTab ?? 'code-runner'
  );

  // Tab 1: Python Software Builder
  const [pythonCode, setPythonCode] = useState<string>(STARTER_FIELD_STATION_PYTHON);
  const [verifyReport, setVerifyReport] = useState<ReturnType<
    typeof verifyFieldStationPython
  > | null>(null);

  // Tab 2: Adversarial Dataset Builder
  const [customCsv, setCustomCsv] = useState<string>(SAMPLE_FIELD_STATION_CSV);
  const [obsStart, setObsStart] = useState<number>(10);
  const [obsEnd, setObsEnd] = useState<number>(15);

  const parsedCustom = useMemo(() => parseFieldStationCsv(customCsv), [customCsv]);
  const sortedCustom = useMemo(
    () => sortReadingsRef(parsedCustom.readings),
    [parsedCustom.readings]
  );
  const customStats = useMemo(
    () => queryIntervalRef(parsedCustom.readings, obsStart, obsEnd),
    [parsedCustom.readings, obsStart, obsEnd]
  );
  const customMissing = useMemo(
    () => findMissingMinutesRef(parsedCustom.readings, obsStart, obsEnd),
    [parsedCustom.readings, obsStart, obsEnd]
  );
  const adversarialResults = useMemo(
    () => evaluateAdversarialDataset(parsedCustom.readings, obsStart, obsEnd),
    [parsedCustom.readings, obsStart, obsEnd]
  );
  const caughtCount = adversarialResults.filter((r) => r.caught).length;

  return (
    <section
      data-testid="cs-field-station-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Capstone Studio · Odyssey Field Station Software
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Order Readings, Query Intervals, Find Gaps &amp; Break Buggy Solutions
          </h3>
        </div>

        <div
          role="group"
          aria-label="Field station studio mode"
          className="inline-flex rounded-xl border border-[#DDDAD0] bg-[#FAF9F6] p-1 text-xs font-semibold dark:border-[#28303D] dark:bg-[#0E1117]"
        >
          <button
            type="button"
            data-testid="fs-tab-code"
            aria-pressed={tab === 'code-runner'}
            onClick={() => setTab('code-runner')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 ${
              tab === 'code-runner'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            1. Build &amp; Verify Python
          </button>
          <button
            type="button"
            data-testid="fs-tab-adversarial"
            aria-pressed={tab === 'adversarial-tester'}
            onClick={() => setTab('adversarial-tester')}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 ${
              tab === 'adversarial-tester'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            2. Invent Test Dataset
          </button>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      {tab === 'code-runner' && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-zinc-600 dark:text-zinc-400">
              Implement or inspect <code>sort_readings</code>, <code>interval_stats</code>, and{' '}
              <code>find_missing_minutes</code>:
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                data-testid="fs-load-buggy-btn"
                onClick={() => {
                  setPythonCode(BUGGY_STARTER_PYTHON);
                  setVerifyReport(null);
                }}
                className="rounded-lg border border-amber-400/60 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-200"
              >
                Load Buggy Draft to Debug
              </button>
              <button
                type="button"
                onClick={() => {
                  setPythonCode(STARTER_FIELD_STATION_PYTHON);
                  setVerifyReport(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Clean Solution
              </button>
            </div>
          </div>

          <label htmlFor="field-station-python-editor" className="sr-only">
            Field station Python code
          </label>
          <textarea
            id="field-station-python-editor"
            data-testid="fs-python-editor"
            rows={18}
            value={pythonCode}
            onChange={(e) => setPythonCode(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#242B37] bg-[#0F172A] p-3.5 font-mono text-xs leading-relaxed text-slate-100 outline-none focus:border-teal-400"
          />

          <button
            type="button"
            data-testid="fs-run-tests-btn"
            onClick={() => setVerifyReport(verifyFieldStationPython(pythonCode))}
            style={{ backgroundColor: accentColor }}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white hover:opacity-92"
          >
            <Play className="h-3.5 w-3.5" />
            Run Field Station Test Suite (6 Checks)
          </button>

          {verifyReport && (
            <div data-testid="fs-test-report" className="space-y-2">
              {verifyReport.compileError ? (
                <div className="rounded-xl border border-rose-500/40 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-900 dark:bg-rose-950/35 dark:text-rose-100">
                  {verifyReport.compileError}
                </div>
              ) : (
                <>
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                      verifyReport.ok
                        ? 'border-emerald-600/35 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100'
                        : 'border-amber-500/40 bg-amber-50 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100'
                    }`}
                  >
                    {verifyReport.results.filter((r) => r.passed).length} /{' '}
                    {verifyReport.results.length} tests passed
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {verifyReport.results.map((r, i) => (
                      <div
                        key={i}
                        className={`rounded-xl border px-3 py-2.5 text-xs ${
                          r.passed
                            ? 'border-emerald-600/25 bg-emerald-50/50 text-emerald-950 dark:bg-emerald-950/20 dark:text-emerald-100'
                            : 'border-rose-500/35 bg-rose-50/70 text-rose-950 dark:bg-rose-950/25 dark:text-rose-100'
                        }`}
                      >
                        <div className="flex items-start gap-1.5 font-semibold">
                          {r.passed ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                          )}
                          <span>{r.name}</span>
                        </div>
                        <div className="mt-1 font-mono text-[11px] opacity-85">
                          {r.passed ? `Output: ${r.actual}` : `Expected ${r.expected}, got ${r.actual}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'adversarial-tester' && (
        <div className="mt-4 space-y-4" data-testid="fs-adversarial-panel">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-zinc-600 dark:text-zinc-400">
              Invent a <code>minute,temperature_c</code> dataset &amp; window to catch all 4 buggy student solutions:
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                data-testid="fs-preset-killer-btn"
                onClick={() => {
                  setCustomCsv(`minute,temperature_c\n15,-2.4\n10,-5.1\n12,-3.0\n12,-4.0`);
                  setObsStart(10);
                  setObsEnd(15);
                }}
                className="rounded-lg border border-[#DDDAD0] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300"
              >
                Load Out-of-Order + Negative + Dupes
              </button>
              <button
                type="button"
                data-testid="fs-preset-empty-btn"
                onClick={() => {
                  setCustomCsv(`minute,temperature_c\n14,18.6\n10,17.2`);
                  setObsStart(20);
                  setObsEnd(22);
                }}
                className="rounded-lg border border-[#DDDAD0] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300"
              >
                Load Empty Window
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2.5">
              <label htmlFor="custom-station-csv" className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Your CSV Dataset (<code>minute,temperature_c</code>)
              </label>
              <textarea
                id="custom-station-csv"
                data-testid="fs-custom-csv"
                rows={6}
                value={customCsv}
                onChange={(e) => setCustomCsv(e.target.value)}
                spellCheck={false}
                className="w-full rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] p-3 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
              />
              <div className="grid grid-cols-2 gap-2">
                <label className="block text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="font-semibold">start_min</span>
                  <input
                    type="number"
                    value={obsStart}
                    onChange={(e) => setObsStart(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
                  />
                </label>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="font-semibold">end_min</span>
                  <input
                    type="number"
                    value={obsEnd}
                    onChange={(e) => setObsEnd(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
                  />
                </label>
              </div>
              {parsedCustom.errors.length > 0 && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-50 px-3 py-2 text-xs text-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                  {parsedCustom.errors[0]}
                </div>
              )}
            </div>

            {/* Live Reference Output */}
            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 font-mono text-xs dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="font-sans text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Reference Answer on Your Dataset
              </div>
              <div className="mt-2 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                <div>
                  <strong>Ordered minutes:</strong>{' '}
                  {sortedCustom.length > 0
                    ? sortedCustom.map((r) => `${r.minute}(${r.temperature_c}°C)`).join(', ')
                    : '(empty)'}
                </div>
                <div>
                  <strong>Interval [{obsStart}, {obsEnd}]:</strong> count={customStats.count}, min=
                  {customStats.min_c ?? 'None'}, max={customStats.max_c ?? 'None'}, avg=
                  {customStats.avg_c ?? 'None'}
                </div>
                <div>
                  <strong>Missing minutes:</strong>{' '}
                  {customMissing.length > 0 ? `[${customMissing.join(', ')}]` : '[] (none)'}
                </div>
              </div>
            </div>
          </div>

          {/* Adversarial Scoreboard */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-zinc-100">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                Buggy Student Solutions Caught by Your Dataset
              </span>
              <span data-testid="fs-caught-count" className="font-mono tabular-nums" style={{ color: accentColor }}>
                {caughtCount} / {adversarialResults.length} bugs exposed
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {adversarialResults.map((rep) => (
                <div
                  key={rep.id}
                  className={`rounded-xl border px-3 py-2.5 text-xs ${
                    rep.caught
                      ? 'border-emerald-600/35 bg-emerald-50/70 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100'
                      : 'border-[#ECEAE4] bg-[#FAF9F6] text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span>{rep.label}</span>
                    <span className="font-mono text-[11px]">
                      {rep.caught ? 'CAUGHT' : 'Not yet'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed">{rep.divergenceNote}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
