import React from 'react';
import { CheckCircle2, Compass, Sparkles } from 'lucide-react';
import type { HistoricalPredictionChoice } from '../../engine/historicalStemWave1Simulations';

interface PredictFirstGateProps {
  question: string;
  choices: HistoricalPredictionChoice[];
  selectedId: string | null;
  locked: boolean;
  accentHex?: string;
  onSelect: (id: string) => void;
  onLock: () => void;
  onRevisitPrediction?: () => void;
}

export const PredictFirstGate: React.FC<PredictFirstGateProps> = ({
  question,
  choices,
  selectedId,
  locked,
  accentHex = '#2563EB',
  onSelect,
  onLock,
  onRevisitPrediction,
}) => {
  const chosen = choices.find((c) => c.id === selectedId) ?? null;

  if (locked && chosen) {
    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] px-3 py-2 text-xs leading-relaxed text-zinc-700 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-300"
        data-testid="prediction-verdict-banner"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
            {chosen.isSupported ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Compass className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            )}
            <span>
              {chosen.isSupported
                ? 'Prediction Confirmed by Experiment'
                : 'Prediction Tested Against Experiment'}
            </span>
          </span>
          {onRevisitPrediction && (
            <button
              type="button"
              onClick={onRevisitPrediction}
              className="whitespace-nowrap shrink-0 text-[11px] font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Change Prediction
            </button>
          )}
        </div>
        <p className="mt-1 text-[11.5px] leading-snug text-zinc-600 dark:text-zinc-300">
          {chosen.feedback}
        </p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-3 dark:border-[#2A3241] dark:bg-[#10151D]"
      data-testid="predict-first-gate"
    >
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
        <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: accentHex }} />
        <span>Stage 1 · Predict Before Testing the Apparatus</span>
      </div>
      <p className="mt-1 text-xs font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
        {question}
      </p>

      <div className="mt-2 space-y-1.5" role="radiogroup" aria-label={question}>
        {choices.map((choice, idx) => {
          const isSelected = selectedId === choice.id;
          const letter = String.fromCharCode(65 + idx);
          return (
            <button
              key={choice.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(choice.id)}
              className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] leading-snug transition-colors ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/80 font-medium text-zinc-900 dark:border-blue-400 dark:bg-blue-950/40 dark:text-zinc-50'
                  : 'border-[#E6E4DD] bg-white text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300 dark:hover:border-zinc-500'
              }`}
            >
              <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-current text-[10px] font-bold">
                {letter}
              </span>
              <span>{choice.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={!selectedId}
          onClick={onLock}
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
        >
          Lock Prediction &amp; Test
        </button>
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Pick any hypothesis to unlock controls
        </span>
      </div>
    </div>
  );
};
