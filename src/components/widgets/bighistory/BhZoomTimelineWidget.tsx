import React, { useMemo, useState } from 'react';
import { Clock, ZoomIn, CheckCircle2 } from 'lucide-react';
import type { BhTimelineBandId, BhZoomTimelineConfig } from '../../../types/curriculum';
import {
  BIG_HISTORY_TIMELINE_EVENTS,
  TIMELINE_BANDS,
  computeTimelinePosition,
  computeYearsAgoFromPosition,
  evaluateTimelinePlacement,
  formatCompactYearsAgo,
  formatYearsAgo,
  getTimelineAxisTicks,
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

  const axisTicks = useMemo(
    () => getTimelineAxisTicks(activeBandId, scaleMode),
    [activeBandId, scaleMode]
  );

  const pinYearsAgo = useMemo(
    () => computeYearsAgoFromPosition(placedPct, activeBandId, scaleMode),
    [placedPct, activeBandId, scaleMode]
  );

  const pinCompactAge =
    pinYearsAgo <= 0.5 ? 'Today' : `${formatCompactYearsAgo(pinYearsAgo)} ago`;
  const quarterStepLabel = formatCompactYearsAgo(activeBand.maxYearsAgo / 4);
  const clampedPinLabelPct = Math.max(20, Math.min(80, placedPct));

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
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold leading-snug min-w-0">
          <ZoomIn className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>Zoom Timeline · {activeBand.label}</span>
        </div>

        <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[11px] font-mono shrink-0">
          <button
            type="button"
            data-testid="timeline-mode-linear"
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
            data-testid="timeline-mode-log"
            onClick={() => {
              setScaleMode('log');
              setCheckedPlacement(false);
            }}
            className={`px-2 py-1 cursor-pointer transition-colors whitespace-nowrap ${
              scaleMode === 'log'
                ? 'bg-[#10253A] text-white dark:bg-teal-600'
                : 'bg-[#FCFBF7] dark:bg-[#132030] text-slate-600 dark:text-slate-300'
            }`}
          >
            Log₁₀ (×10)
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
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-3 space-y-2">
        <div className="relative pt-6 pb-5 px-1.5">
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
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left,transform] duration-500 ease-out cursor-pointer border-2 border-white dark:border-slate-900 ${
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
              <>
                <span
                  data-testid="timeline-pin-readout"
                  style={{ left: `${clampedPinLabelPct}%` }}
                  className="absolute -top-6 -translate-x-1/2 text-[10px] font-mono font-bold text-[#C47A14] dark:text-amber-300 whitespace-nowrap pointer-events-none"
                >
                  Pin {placedPct}% · {pinCompactAge}
                </span>
                <div
                  style={{ left: `${placedPct}%` }}
                  className="absolute -top-2.5 -translate-x-1/2 w-0.5 h-3.5 bg-[#C47A14] pointer-events-none"
                />
              </>
            )}

            {/* Dynamic Ruler Tick Marks (Equal-Year Steps vs. Powers-of-10 Decades) */}
            <div
              data-testid="timeline-axis-ticks"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-2.5"
            >
              {axisTicks.map((tick, idx) => {
                const alignClass =
                  tick.pct <= 3
                    ? 'translate-x-0'
                    : tick.pct >= 97
                      ? '-translate-x-full'
                      : '-translate-x-1/2';
                return (
                  <React.Fragment key={`${scaleMode}-${idx}-${tick.pct}`}>
                    <div
                      style={{ left: `${tick.pct}%` }}
                      className={`absolute top-0 -translate-x-1/2 w-px ${
                        tick.showLabel
                          ? 'h-2 bg-slate-500 dark:bg-slate-400'
                          : 'h-1.5 bg-slate-300 dark:bg-slate-600'
                      }`}
                    />
                    {tick.showLabel && (
                      <span
                        style={{ left: `${tick.pct}%` }}
                        className={`absolute top-2.5 ${alignClass} text-[9.5px] font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap`}
                      >
                        {tick.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live 1-Line Mode Explainer connecting Linear vs. Powers of Ten (Log10) */}
        <div
          data-testid="timeline-scale-explainer"
          className={`rounded-lg px-2.5 py-1.5 text-[11px] leading-snug border ${
            scaleMode === 'log'
              ? 'bg-[#E9F5F2] border-[#99D6CA] text-[#0D4A43] dark:bg-[#0F2A2A] dark:border-teal-800 dark:text-teal-200'
              : 'bg-[#F6F2E9] border-slate-200/90 text-slate-700 dark:bg-[#0F1B29] dark:border-slate-700 dark:text-slate-200'
          }`}
        >
          {scaleMode === 'log' ? (
            <>
              <strong className="font-semibold">Powers of 10 in time (Log₁₀):</strong> Like the{' '}
              <em>Powers of Ten</em> film in space, each notch right shrinks time <strong>÷10</strong>—spreading crowded eras across the bar.
            </>
          ) : (
            <>
              <strong className="font-semibold">Linear ruler:</strong> Every tick adds an equal{' '}
              <span className="font-mono">{quarterStepLabel}</span>—so recent history crowds against Today. Tap{' '}
              <strong className="font-mono">Log₁₀ (×10)</strong> to unpack it!
            </>
          )}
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
              Where does <span className="text-[#C47A14] dark:text-amber-300">“{challengeEvent.label}”</span> sit on this {activeBand.shortLabel}{' '}
              {scaleMode === 'log' ? 'Log₁₀ (×10)' : 'Linear'} scale?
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
