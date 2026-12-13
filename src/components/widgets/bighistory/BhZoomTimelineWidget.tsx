import React, { useMemo, useState } from 'react';
import { Clock, ZoomIn, CheckCircle2 } from 'lucide-react';
import type { BhTimelineBandId, BhZoomTimelineConfig } from '../../../types/curriculum';
import {
  BIG_HISTORY_TIMELINE_EVENTS,
  TIMELINE_BANDS,
  computeTimelinePosition,
  evaluateTimelinePlacement,
  formatYearsAgo,
} from '../../../engine/bigHistoryEngine';

interface Props {
  config: BhZoomTimelineConfig;
}

export const BhZoomTimelineWidget: React.FC<Props> = ({ config }) => {
  const [activeBandId, setActiveBandId] = useState<BhTimelineBandId>(config.initialBand);
  const [scaleMode, setScaleMode] = useState<'linear' | 'log'>('linear');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    config.highlightEventIds?.[0] ?? null
  );
  const [lowerTab, setLowerTab] = useState<'predict' | 'anchor'>(
    config.challengeEventId ? 'predict' : 'anchor'
  );

  const challengeEvent = useMemo(
    () =>
      config.challengeEventId
        ? BIG_HISTORY_TIMELINE_EVENTS.find((e) => e.id === config.challengeEventId) ?? null
        : null,
    [config.challengeEventId]
  );
  const [placedPct, setPlacedPct] = useState<number>(50);
  const [checkedPlacement, setCheckedPlacement] = useState<boolean>(false);

  const activeBand = TIMELINE_BANDS.find((b) => b.id === activeBandId) ?? TIMELINE_BANDS[0];

  const visibleEvents = useMemo(() => {
    return BIG_HISTORY_TIMELINE_EVENTS.filter(
      (ev) => ev.yearsAgo <= activeBand.maxYearsAgo && ev.yearsAgo >= activeBand.minYearsAgo
    );
  }, [activeBand]);

  const selectedEvent =
    visibleEvents.find((e) => e.id === selectedEventId) ??
    BIG_HISTORY_TIMELINE_EVENTS.find((e) => e.id === selectedEventId) ??
    visibleEvents[0] ??
    null;

  const challengeInRange = Boolean(
    challengeEvent && challengeEvent.yearsAgo <= activeBand.maxYearsAgo
  );

  const placementResult =
    challengeEvent && checkedPlacement
      ? evaluateTimelinePlacement(placedPct, challengeEvent.yearsAgo, activeBandId, scaleMode)
      : null;

  return (
    <div className="space-y-2.5" data-testid="bh-zoom-timeline">
      {/* Header + Linear/Log Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold truncate">
          <ZoomIn className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Zoom Timeline · {activeBand.label}</span>
        </div>

        <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[11px] font-mono shrink-0">
          <button
            type="button"
            onClick={() => {
              setScaleMode('linear');
              setCheckedPlacement(false);
            }}
            className={`px-2 py-1 cursor-pointer transition-colors ${
              scaleMode === 'linear'
                ? 'bg-[#10253A] text-white dark:bg-teal-600'
                : 'bg-[#FCFBF7] dark:bg-[#132030] text-slate-600 dark:text-slate-300'
            }`}
          >
            Linear
          </button>
          <button
            type="button"
            onClick={() => {
              setScaleMode('log');
              setCheckedPlacement(false);
            }}
            className={`px-2 py-1 cursor-pointer transition-colors ${
              scaleMode === 'log'
                ? 'bg-[#10253A] text-white dark:bg-teal-600'
                : 'bg-[#FCFBF7] dark:bg-[#132030] text-slate-600 dark:text-slate-300'
            }`}
          >
            Log₁₀
          </button>
        </div>
      </div>

      {/* 6 Scale Buttons in One Compact Row */}
      <div className="grid grid-cols-6 gap-1">
        {TIMELINE_BANDS.map((band) => {
          const isCurrent = band.id === activeBandId;
          return (
            <button
              key={band.id}
              type="button"
              data-testid={`timeline-band-${band.id}`}
              onClick={() => {
                setActiveBandId(band.id);
                setCheckedPlacement(false);
              }}
              className={`px-1 py-1.5 rounded-lg border text-[10px] sm:text-xs font-mono font-semibold transition-colors cursor-pointer truncate ${
                isCurrent
                  ? 'border-[#C47A14] bg-[#C47A14] text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] text-[#10253A] dark:text-slate-200 hover:border-slate-400'
              }`}
            >
              {band.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Interactive Axis Track */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-3 space-y-2.5">
        <div className="relative pt-6 pb-2 px-1">
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 relative">
            {visibleEvents.map((ev) => {
              const isHiddenChallenge =
                challengeEvent && ev.id === challengeEvent.id && !checkedPlacement;
              if (isHiddenChallenge) return null;

              const leftPct = computeTimelinePosition(ev.yearsAgo, activeBandId, scaleMode);
              const isSelected = selectedEvent?.id === ev.id;
              const isHighlighted = config.highlightEventIds?.includes(ev.id);

              return (
                <button
                  key={ev.id}
                  type="button"
                  title={`${ev.label} (${formatYearsAgo(ev.yearsAgo)})`}
                  data-testid={`timeline-event-${ev.id}`}
                  onClick={() => {
                    setSelectedEventId(ev.id);
                    setLowerTab('anchor');
                  }}
                  style={{ left: `${leftPct}%` }}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform cursor-pointer border-2 border-white dark:border-slate-900 ${
                    isSelected
                      ? 'w-5 h-5 bg-[#C47A14] z-20 scale-110 ring-4 ring-[#C47A14]/30'
                      : isHighlighted
                        ? 'w-4 h-4 bg-[#0F766E] z-10 hover:scale-125'
                        : 'w-3.5 h-3.5 bg-[#10253A] dark:bg-slate-300 hover:scale-125'
                  }`}
                />
              );
            })}

            {challengeInRange && (
              <div
                style={{ left: `${placedPct}%` }}
                className="absolute -top-6 -translate-x-1/2 flex flex-col items-center pointer-events-none"
              >
                <span className="text-[10px] font-mono font-bold text-[#C47A14] dark:text-amber-300 whitespace-nowrap">
                  Pin {placedPct}%
                </span>
                <div className="w-0.5 h-3.5 bg-[#C47A14]" />
              </div>
            )}
          </div>

          <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1.5">
            <span>{formatYearsAgo(activeBand.maxYearsAgo)}</span>
            <span>{scaleMode === 'log' ? 'Log₁₀ Scale' : 'Linear Scale'}</span>
            <span>Today</span>
          </div>
        </div>

        {/* Toggle between Predict Challenge and Anchor Evidence so height stays compact */}
        {challengeInRange && (
          <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#ECE7DC] p-1 dark:bg-[#0E1824]">
            <button
              type="button"
              onClick={() => setLowerTab('predict')}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                lowerTab === 'predict'
                  ? 'bg-white text-[#10253A] shadow-xs dark:bg-[#1E2E42] dark:text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Predict Pin {checkedPlacement ? '✓' : ''}
            </button>
            <button
              type="button"
              onClick={() => setLowerTab('anchor')}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                lowerTab === 'anchor'
                  ? 'bg-white text-[#0F766E] shadow-xs dark:bg-[#1E2E42] dark:text-teal-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Dated Anchor Evidence
            </button>
          </div>
        )}

        {challengeInRange && challengeEvent && lowerTab === 'predict' ? (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#0F1B29] p-3 space-y-2">
            <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100 leading-snug">
              Where does <span className="text-[#C47A14] dark:text-amber-300">“{challengeEvent.label}”</span> sit on this {activeBand.shortLabel} scale?
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={placedPct}
              aria-label="Place event on timeline"
              data-testid="timeline-challenge-slider"
              onChange={(e) => {
                setPlacedPct(Number(e.target.value));
                setCheckedPlacement(false);
              }}
              className="w-full accent-[#C47A14]"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="timeline-check-placement"
                onClick={() => {
                  setCheckedPlacement(true);
                  setSelectedEventId(challengeEvent.id);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Check Pin Against Dated Anchor
              </button>
              {placementResult && (
                <span className="text-[11px] text-[#10253A] dark:text-slate-100 flex items-center gap-1 leading-snug">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                  {placementResult.feedback}
                </span>
              )}
            </div>
          </div>
        ) : (
          selectedEvent && (
            <div className="rounded-lg border border-slate-200/80 dark:border-slate-700 bg-[#F6F2E9]/75 dark:bg-[#0F1B29] p-3 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                <h4 className="text-sm font-serif font-bold text-[#10253A] dark:text-slate-100">
                  {selectedEvent.label}
                </h4>
                <span className="text-[11px] font-mono font-semibold text-[#C47A14] dark:text-amber-300 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatYearsAgo(selectedEvent.yearsAgo)}
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                {selectedEvent.evidenceSummary}
              </p>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/70 dark:border-slate-700/70 leading-snug">
                <strong>How dated:</strong> {selectedEvent.datingMethod} ({selectedEvent.uncertainty})
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};
