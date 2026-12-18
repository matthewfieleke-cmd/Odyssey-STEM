import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  XCircle,
} from 'lucide-react';
import type { CsCodeStepperConfig } from '../../../types/curriculum';
import {
  createPythonSession,
  formatPyValue,
  pyEqual,
  runPython,
  type PyValue,
} from '../../../engine/pythonRunner';
import {
  scrollActiveChildInContainer,
  useSequentialStepper,
} from '../../../hooks/useSequentialStepper';

interface Props {
  config: CsCodeStepperConfig;
  accentColor: string;
}

export const CsCodeStepperWidget: React.FC<Props> = ({ config, accentColor }) => {
  // Trace-and-predict state
  const traceRun = useMemo(() => runPython(config.code), [config.code]);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [selectedPredId, setSelectedPredId] = useState<string | null>(null);
  const [submittedPredId, setSubmittedPredId] = useState<string | null>(null);
  const [predictionSolved, setPredictionSolved] = useState<boolean>(false);
  const codeContainerRef = useRef<HTMLDivElement | null>(null);

  const totalSteps = traceRun.trace.length;
  const pauseTarget = config.pauseBeforeStep;
  const hasUnsolvedPauseAhead =
    pauseTarget !== undefined &&
    Boolean(config.predictOptions) &&
    !predictionSolved &&
    stepIndex < pauseTarget;
  const isPausedForPrediction =
    pauseTarget !== undefined &&
    Boolean(config.predictOptions) &&
    !predictionSolved &&
    stepIndex === pauseTarget;
  const runTargetStep = hasUnsolvedPauseAhead ? pauseTarget! : totalSteps;

  const traceStepper = useSequentialStepper({
    step: stepIndex,
    setStep: setStepIndex,
    minStep: 0,
    targetStep: runTargetStep,
    intervalMs: 380,
    shouldPause: isPausedForPrediction,
  });

  // Editable Python runner state
  const [editorCode, setEditorCode] = useState<string>(config.code);
  const [editorResult, setEditorResult] = useState<{
    ok: boolean;
    output: string[];
    error?: string;
    testResults: { label: string; passed: boolean; actual: string; expected: string }[];
  } | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);

  const codeLines = config.code.split('\n');
  const activeFocusLine =
    stepIndex > 0
      ? traceRun.trace[Math.min(stepIndex - 1, Math.max(0, totalSteps - 1))]?.lineNumber ?? null
      : traceRun.trace[0]?.lineNumber ?? null;

  useEffect(() => {
    if (config.mode === 'python-editor') return;
    const box = codeContainerRef.current;
    if (!box || activeFocusLine === null) return;
    const lineEl = box.querySelector<HTMLElement>(`[data-code-line="${activeFocusLine}"]`);
    scrollActiveChildInContainer(box, lineEl, 8);
  }, [activeFocusLine, config.mode, stepIndex]);

  if (config.mode === 'python-editor') {
    const handleRunEditor = () => {
      const { vm, initResult } = createPythonSession(editorCode, { maxSteps: 5000 });
      if (!initResult.ok) {
        setEditorResult({
          ok: false,
          output: initResult.output,
          error: `Line ${initResult.error?.lineNumber ?? 1}: ${initResult.error?.message}`,
          testResults: [],
        });
        return;
      }

      const testResults: { label: string; passed: boolean; actual: string; expected: string }[] = [];

      if (config.functionTest) {
        for (const tc of config.functionTest.cases) {
          const callRes = vm.callFunction(config.functionTest.fnName, tc.args as PyValue[]);
          if (!callRes.ok) {
            testResults.push({
              label: tc.label,
              passed: false,
              actual: `Error: ${callRes.error}`,
              expected: formatPyValue(tc.expected as PyValue),
            });
          } else {
            const passed = pyEqual(callRes.value ?? null, tc.expected as PyValue);
            testResults.push({
              label: tc.label,
              passed,
              actual: formatPyValue(callRes.value ?? null),
              expected: formatPyValue(tc.expected as PyValue),
            });
          }
        }
      }

      if (config.expectedOutputContains) {
        const joined = initResult.output.join('\n');
        for (const needle of config.expectedOutputContains) {
          testResults.push({
            label: `Output includes "${needle}"`,
            passed: joined.includes(needle),
            actual: joined || '(no output)',
            expected: needle,
          });
        }
      }

      setEditorResult({
        ok: testResults.length === 0 || testResults.every((t) => t.passed),
        output: initResult.output,
        testResults,
      });
    };

    return (
      <section
        data-testid="cs-python-editor-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Interactive Python Runner
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Edit, Run &amp; Test Your Python Code
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {config.editorHint && (
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {showHint ? 'Hide Hint' : 'Hint'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEditorCode(config.code);
                setEditorResult(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3">
          <label htmlFor="cs-python-editor-area" className="sr-only">
            Python code editor
          </label>
          <textarea
            id="cs-python-editor-area"
            data-testid="cs-python-textarea"
            rows={Math.max(7, editorCode.split('\n').length + 1)}
            value={editorCode}
            onChange={(e) => setEditorCode(e.target.value)}
            spellCheck={false}
            className="w-full rounded-xl border border-[#D8D6CE] bg-[#0F172A] p-3.5 font-mono text-xs leading-relaxed text-slate-100 outline-none focus:border-teal-400 dark:border-[#323B4B]"
          />
        </div>

        {showHint && config.editorHint && (
          <div className="mt-2.5 rounded-xl border border-teal-500/30 bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-950 dark:bg-teal-950/30 dark:text-teal-100">
            <strong>Hint:</strong> {config.editorHint}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="cs-python-run-btn"
            onClick={handleRunEditor}
            style={{ backgroundColor: accentColor }}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white hover:opacity-92"
          >
            <Play className="h-3.5 w-3.5" />
            Run &amp; Check Tests
          </button>
        </div>

        {editorResult && (
          <div className="mt-4 space-y-2.5" data-testid="cs-python-output">
            {editorResult.error && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                {editorResult.error}
              </div>
            )}

            {editorResult.output.length > 0 && (
              <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  Console Output
                </div>
                <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-zinc-900 dark:text-zinc-100">
                  {editorResult.output.join('\n')}
                </pre>
              </div>
            )}

            {editorResult.testResults.length > 0 && (
              <div className="space-y-1.5">
                {editorResult.testResults.map((tr, i) => (
                  <div
                    key={i}
                    className={`flex flex-wrap items-start justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                      tr.passed
                        ? 'border-emerald-600/30 bg-emerald-50/70 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100'
                        : 'border-amber-600/35 bg-amber-50/80 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100'
                    }`}
                  >
                    <div className="flex items-start gap-1.5">
                      {tr.passed ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                      )}
                      <div>
                        <div className="font-semibold">{tr.label}</div>
                        {!tr.passed && (
                          <div className="mt-0.5 font-mono text-[11px]">
                            Expected {tr.expected}, got {tr.actual}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  // ---------- Mode: trace-predict (Pause & Predict Stepper) ----------
  const currentStep = stepIndex > 0 ? traceRun.trace[Math.min(stepIndex - 1, totalSteps - 1)] : null;
  const nextStep = stepIndex < totalSteps ? traceRun.trace[stepIndex] : null;

  const submittedPred = config.predictOptions?.find((o) => o.id === submittedPredId) ?? null;

  const handleCheckPrediction = () => {
    if (!selectedPredId || !config.predictOptions) return;
    setSubmittedPredId(selectedPredId);
    const chosen = config.predictOptions.find((o) => o.id === selectedPredId);
    if (chosen?.isCorrect) {
      setPredictionSolved(true);
    }
  };

  return (
    <section
      data-testid="cs-code-stepper-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Python Execution Tracer · Pause &amp; Predict
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Step Through the Program Line by Line
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            traceStepper.stop();
            setStepIndex(0);
            setSelectedPredId(null);
            setSubmittedPredId(null);
            setPredictionSolved(false);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-[1.25fr_0.95fr]">
        {/* Code listing with live active & next line pointers */}
        <div
          ref={codeContainerRef}
          className="max-h-64 overflow-x-auto overflow-y-auto rounded-xl border border-[#242B37] bg-[#0F172A] p-3 font-mono text-xs text-slate-200"
        >
          {codeLines.map((line, i) => {
            const lineNum = i + 1;
            const isExecuted = currentStep?.lineNumber === lineNum;
            const isNext = nextStep?.lineNumber === lineNum;
            return (
              <div
                key={lineNum}
                data-code-line={lineNum}
                className={`flex items-start gap-2.5 rounded px-2 py-0.5 ${
                  isExecuted
                    ? 'bg-teal-500/25 text-teal-100'
                    : isNext
                      ? 'bg-amber-500/15 text-amber-100'
                      : ''
                }`}
              >
                <span className="w-5 shrink-0 select-none text-right text-slate-500">
                  {lineNum}
                </span>
                <span className="w-3 shrink-0 select-none text-center text-[11px]">
                  {isExecuted ? '✓' : isNext ? '▶' : ''}
                </span>
                <span className="whitespace-pre">{line || ' '}</span>
              </div>
            );
          })}
        </div>

        {/* Live Variables & Output Inspector */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                Memory (Variables)
              </span>
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                step {stepIndex} / {totalSteps}
              </span>
            </div>

            <div className="mt-2 space-y-1.5" data-testid="stepper-variables">
              {!currentStep || Object.keys(currentStep.locals).length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#D8D6CE] px-3 py-2 text-xs text-zinc-400 dark:border-[#2C3544]">
                  No variables assigned yet.
                </div>
              ) : (
                Object.entries(currentStep.locals).map(([k, val]) => {
                  const changed = currentStep.changedVars.includes(k);
                  return (
                    <div
                      key={k}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                        changed
                          ? 'border-teal-500/50 bg-teal-50/70 font-bold text-teal-950 dark:bg-teal-950/35 dark:text-teal-200'
                          : 'border-[#E6E4DD] bg-white text-zinc-800 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-200'
                      }`}
                    >
                      <span>{k}</span>
                      <span>{val}</span>
                    </div>
                  );
                })
              )}
            </div>

            {currentStep && currentStep.outputSnapshot.length > 0 && (
              <div className="mt-3">
                <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  Printed Output
                </div>
                <pre className="mt-1 rounded-lg bg-white px-2.5 py-2 font-mono text-xs text-zinc-900 dark:bg-[#161B22] dark:text-zinc-100">
                  {currentStep.outputSnapshot.join('\n')}
                </pre>
              </div>
            )}

            {currentStep?.note && (
              <div className="mt-2.5 text-[11.5px] text-zinc-600 dark:text-zinc-400">
                Last step: {currentStep.note}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              data-testid="stepper-next-btn"
              disabled={stepIndex >= totalSteps || isPausedForPrediction}
              onClick={() => {
                traceStepper.stop();
                setStepIndex((s) => Math.min(s + 1, totalSteps));
              }}
              style={
                stepIndex < totalSteps && !isPausedForPrediction
                  ? { backgroundColor: accentColor }
                  : undefined
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-300 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-700"
            >
              <StepForward className="h-3.5 w-3.5" />
              {stepIndex === 0 ? 'Execute Line 1' : 'Step Forward'}
            </button>
            <button
              type="button"
              data-testid="stepper-run-btn"
              disabled={(isPausedForPrediction && !traceStepper.isPlaying) || totalSteps === 0}
              onClick={() => traceStepper.toggleRun()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D6CE] bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-45 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
            >
              {traceStepper.isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {traceStepper.isPlaying
                ? 'Pause'
                : hasUnsolvedPauseAhead
                  ? 'Run to Pause'
                  : 'Run to End'}
            </button>
          </div>
        </div>
      </div>

      {/* Inline Pause-and-Predict Checkpoint */}
      {isPausedForPrediction && config.predictQuestion && config.predictOptions && (
        <div
          data-testid="stepper-predict-checkpoint"
          className="mt-4 rounded-xl border border-amber-400/60 bg-amber-50/75 p-4 dark:border-amber-700/60 dark:bg-amber-950/25"
        >
          <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
            Paused Before Line {nextStep?.lineNumber} — Predict Before Running
          </div>
          <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {config.predictQuestion}
          </p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {config.predictOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedPredId(opt.id);
                  setSubmittedPredId(null);
                }}
                className={`rounded-lg border px-3 py-2 text-left font-mono text-xs transition-colors ${
                  selectedPredId === opt.id
                    ? 'border-zinc-900 bg-white font-bold text-zinc-900 dark:border-zinc-100 dark:bg-[#161B22] dark:text-zinc-50'
                    : 'border-[#DDDAD0] bg-white/80 text-zinc-700 hover:border-zinc-400 dark:border-[#2C3544] dark:bg-[#161B22] dark:text-zinc-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              data-testid="stepper-check-prediction-btn"
              disabled={!selectedPredId}
              onClick={handleCheckPrediction}
              style={selectedPredId ? { backgroundColor: accentColor } : undefined}
              className="rounded-lg bg-zinc-300 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-45 dark:bg-zinc-700"
            >
              Test Prediction
            </button>
          </div>
          {submittedPred && !submittedPred.isCorrect && (
            <div
              role="status"
              data-testid="stepper-divergence-feedback"
              className="mt-2.5 rounded-lg border border-rose-500/35 bg-rose-50 px-3 py-2 text-xs text-rose-950 dark:bg-rose-950/35 dark:text-rose-100"
            >
              <strong>First divergence:</strong> {submittedPred.feedback}
            </div>
          )}
        </div>
      )}

      {predictionSolved && submittedPred && (
        <div
          role="status"
          data-testid="stepper-prediction-confirmed"
          className="mt-3 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100"
        >
          <strong>Prediction confirmed:</strong> {submittedPred.feedback} Keep stepping to finish the trace!
        </div>
      )}
    </section>
  );
};
