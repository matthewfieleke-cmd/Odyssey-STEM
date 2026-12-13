import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { MathLinearLabConfig } from '../../../types/curriculum';
import {
  DESCARTES_MOTION_PRESETS,
  evaluateDescartesMotionPreset,
  type DescartesMotionPresetId,
} from '../../../engine/mathCourseSimulations';

interface DescartesMotionLabPanelProps {
  config: MathLinearLabConfig;
  accentColor: string;
}

export const DescartesMotionLabPanel: React.FC<DescartesMotionLabPanelProps> = ({
  config,
  accentColor,
}) => {
  const [eraMode, setEraMode] = useState<'greek-static' | 'descartes-motion'>('descartes-motion');
  const [presetId, setPresetId] = useState<DescartesMotionPresetId>(
    config.initialMotionPreset ?? 'walk'
  );
  const [tSec, setTSec] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const elapsedMs = now - lastTs;
      if (elapsedMs >= 42) {
        const dt = Math.min(0.1, elapsedMs / 1000);
        lastTs = now;
        setTSec((prev) => {
          const next = prev + dt * 1.1;
          if (next >= 4) {
            setIsPlaying(false);
            return 4;
          }
          return Number(next.toFixed(2));
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const sample = evaluateDescartesMotionPreset(presetId, tSec);

  // SVG plot geometry: t in [0, 4], d in [0, 12]
  const plotLeft = 52;
  const plotRight = 344;
  const plotTop = 22;
  const plotBottom = 198;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const toSvgX = (t: number) => plotLeft + (t / 4) * plotW;
  const toSvgY = (d: number) => plotBottom - (d / 12) * plotH;

  const polylinePoints = sample.curvePoints
    .map((pt) => `${toSvgX(pt.t).toFixed(1)},${toSvgY(pt.d).toFixed(1)}`)
    .join(' ');

  const triX1 = toSvgX(sample.stepStartT);
  const triY1 = toSvgY(sample.stepStartD);
  const triX2 = toSvgX(sample.stepEndT);
  const triY2 = toSvgY(sample.stepEndD);

  const curSvgX = toSvgX(sample.tSec);
  const curSvgY = toSvgY(sample.distanceM);

  const trackProgressPct = Math.min(100, Math.max(0, (sample.distanceM / 12) * 100));

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="descartes-motion-lab"
    >
      {/* Top Header & Era Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            The Clockwork Universe · Graphing Motion &amp; Steepness
          </div>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="font-mono text-base sm:text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {eraMode === 'greek-static'
                ? 'Euclid’s Static Geometry (No Time Axis)'
                : `${sample.preset.equationText} · speed = ${sample.instantSpeedMs.toFixed(1)} m/s`}
            </span>
          </div>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#E6E4DD] bg-[#F8F7F3] p-1 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Compare Ancient Greek geometry with Descartes motion graph"
        >
          <button
            type="button"
            role="tab"
            aria-selected={eraMode === 'greek-static'}
            onClick={() => {
              setIsPlaying(false);
              setEraMode('greek-static');
            }}
            className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              eraMode === 'greek-static'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#1E2633] dark:text-zinc-50'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Greek Static Shapes
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={eraMode === 'descartes-motion'}
            onClick={() => setEraMode('descartes-motion')}
            className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              eraMode === 'descartes-motion'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#1E2633] dark:text-zinc-50'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Descartes Speed Graph
          </button>
        </div>
      </div>

      {eraMode === 'greek-static' ? (
        <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.45fr_0.95fr] lg:items-center">
          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <svg
              viewBox="0 0 360 195"
              className="mx-auto h-auto max-h-[245px] w-full"
              role="img"
              aria-label="Ancient Greek static circle and 3-4-5 triangle compared against a speeding-up rolling sphere with no time axis"
            >
              {/* Left side: Perfect Frozen Circle */}
              <circle
                cx="68"
                cy="74"
                r="38"
                fill="none"
                stroke="#D97706"
                strokeWidth="2.2"
              />
              <line
                x1="30"
                y1="74"
                x2="106"
                y2="74"
                stroke="#D97706"
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              <text
                x="68"
                y="68"
                textAnchor="middle"
                className="fill-amber-700 dark:fill-amber-400 font-mono text-[10px] font-semibold"
              >
                Diameter D
              </text>
              <text
                x="68"
                y="130"
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-300 text-[10px] font-semibold"
              >
                Fixed Ratio: C / D = π
              </text>

              {/* Center: Frozen 3-4-5 Triangle */}
              <polygon
                points="142,110 206,110 142,58"
                fill="rgba(37, 99, 235, 0.08)"
                stroke="#2563EB"
                strokeWidth="2.2"
              />
              <rect
                x="142"
                y="101"
                width="9"
                height="9"
                fill="none"
                stroke="#2563EB"
                strokeWidth="1.2"
              />
              <text
                x="174"
                y="123"
                textAnchor="middle"
                className="fill-blue-700 dark:fill-blue-400 font-mono text-[10px] font-semibold"
              >
                4
              </text>
              <text
                x="133"
                y="88"
                textAnchor="middle"
                className="fill-blue-700 dark:fill-blue-400 font-mono text-[10px] font-semibold"
              >
                3
              </text>
              <text
                x="180"
                y="80"
                textAnchor="middle"
                className="fill-blue-700 dark:fill-blue-400 font-mono text-[10px] font-semibold"
              >
                5
              </text>
              <text
                x="174"
                y="138"
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-300 text-[10px] font-semibold"
              >
                Frozen Shape: 3² + 4² = 5²
              </text>

              {/* Right: The Motion Dilemma */}
              <line
                x1="240"
                y1="56"
                x2="338"
                y2="112"
                stroke="#71717A"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="256" cy="59" r="6" fill="#D97706" opacity="0.4" />
              <circle cx="286" cy="76" r="6" fill="#D97706" opacity="0.7" />
              <circle cx="326" cy="99" r="7" fill="#DC2626" />
              <text
                x="292"
                y="45"
                textAnchor="middle"
                className="fill-red-600 dark:fill-red-400 text-[10.5px] font-bold"
              >
                Speeding Up Every Instant!
              </text>
              <text
                x="290"
                y="134"
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-300 text-[10px] font-semibold"
              >
                Where do you draw Time t?
              </text>

              {/* Bottom Explanation Ribbon */}
              <rect
                x="14"
                y="150"
                width="332"
                height="36"
                rx="8"
                className="fill-white dark:fill-[#161B22] stroke-[#E6E4DD] dark:stroke-[#28303D]"
              />
              <text
                x="180"
                y="165"
                textAnchor="middle"
                className="fill-zinc-800 dark:fill-zinc-200 text-[10px] font-semibold"
              >
                Ancient Greeks mastered timeless shapes, yet lacked a coordinate axis for time.
              </text>
              <text
                x="180"
                y="179"
                textAnchor="middle"
                className="fill-zinc-500 dark:fill-zinc-400 text-[9.5px]"
              >
                In 1637, René Descartes crossed x (Time) with y (Distance)—turning motion into steepness!
              </text>
            </svg>
          </div>

          <div className="space-y-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Why Motion Stumped Ancient Geometry
            </div>
            <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              Greek geometers only trusted ratios of like quantities—one length divided by another
              length. Dividing meters by seconds felt meaningless until Descartes gave flowing time
              its own horizontal coordinate axis!
            </p>
            <button
              type="button"
              onClick={() => setEraMode('descartes-motion')}
              className="min-h-[40px] w-full rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-700 transition-colors"
            >
              See Descartes’ Grid →
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-start">
          {/* Left Stage: Descartes Distance vs Time XY Coordinate Graph */}
          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <svg
              viewBox="0 0 366 228"
              className="mx-auto h-auto max-h-[252px] w-full select-none"
              role="img"
              aria-label={`Descartes Distance versus Time graph for ${sample.preset.label}`}
            >
              {/* Grid lines */}
              {[0, 1, 2, 3, 4].map((t) => (
                <line
                  key={`gx-${t}`}
                  x1={toSvgX(t)}
                  y1={plotTop}
                  x2={toSvgX(t)}
                  y2={plotBottom}
                  className="stroke-zinc-200 dark:stroke-zinc-800"
                  strokeWidth={t === 0 ? 1.8 : 1}
                />
              ))}
              {[0, 3, 6, 9, 12].map((d) => (
                <line
                  key={`gy-${d}`}
                  x1={plotLeft}
                  y1={toSvgY(d)}
                  x2={plotRight}
                  y2={toSvgY(d)}
                  className="stroke-zinc-200 dark:stroke-zinc-800"
                  strokeWidth={d === 0 ? 1.8 : 1}
                />
              ))}

              {/* Numbered X and Y Axes */}
              <line
                x1={plotLeft}
                y1={plotBottom}
                x2={plotRight + 8}
                y2={plotBottom}
                className="stroke-zinc-700 dark:stroke-zinc-300"
                strokeWidth={1.8}
              />
              <line
                x1={plotLeft}
                y1={plotBottom}
                x2={plotLeft}
                y2={plotTop - 8}
                className="stroke-zinc-700 dark:stroke-zinc-300"
                strokeWidth={1.8}
              />

              {/* Axis tick numbers */}
              {[0, 1, 2, 3, 4].map((t) => (
                <text
                  key={`tx-${t}`}
                  x={toSvgX(t)}
                  y={plotBottom + 13}
                  textAnchor="middle"
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[10px] tabular-nums"
                >
                  {t}s
                </text>
              ))}
              {[0, 3, 6, 9, 12].map((d) => (
                <text
                  key={`ty-${d}`}
                  x={plotLeft - 7}
                  y={toSvgY(d) + 3.5}
                  textAnchor="end"
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[10px] tabular-nums"
                >
                  {d}m
                </text>
              ))}

              {/* Axis Titles */}
              <text
                x={(plotLeft + plotRight) / 2}
                y={223}
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-300 text-[10.5px] font-semibold"
              >
                Horizontal x-axis: Time t (seconds) →
              </text>
              <text
                x={14}
                y={(plotTop + plotBottom) / 2}
                textAnchor="middle"
                transform={`rotate(-90 14 ${(plotTop + plotBottom) / 2})`}
                className="fill-zinc-700 dark:fill-zinc-300 text-[10.5px] font-semibold"
              >
                ↑ y-axis: Distance d (m)
              </text>

              {/* Dashed Ghost Reference Line (Steady Walk 1.5t) when comparing Sprint or Ramp */}
              {presetId !== 'walk' && (
                <line
                  x1={toSvgX(0)}
                  y1={toSvgY(0)}
                  x2={toSvgX(4)}
                  y2={toSvgY(6)}
                  stroke="#94A3B8"
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                />
              )}

              {/* Rise / Run Speed-Slope Triangle */}
              <line
                x1={triX1}
                y1={triY1}
                x2={triX2}
                y2={triY1}
                stroke="#059669"
                strokeWidth={1.8}
                strokeDasharray="3 3"
              />
              <line
                x1={triX2}
                y1={triY1}
                x2={triX2}
                y2={triY2}
                stroke="#059669"
                strokeWidth={1.8}
                strokeDasharray="3 3"
              />

              {/* Motion Curve / Line */}
              <polyline
                fill="none"
                stroke={sample.preset.isCurved ? '#D97706' : accentColor}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />

              {/* Milestone integer dots */}
              {sample.milestoneTable.map((row) => (
                <circle
                  key={row.t}
                  cx={toSvgX(row.t)}
                  cy={toSvgY(row.d)}
                  r={3.3}
                  fill={sample.preset.isCurved ? '#D97706' : accentColor}
                />
              ))}

              {/* Active scrubbed point (t, d) */}
              <line
                x1={curSvgX}
                y1={plotBottom}
                x2={curSvgX}
                y2={curSvgY}
                stroke={sample.preset.isCurved ? '#D97706' : accentColor}
                strokeWidth={1.2}
                strokeDasharray="2 2"
                opacity={0.65}
              />
              <circle
                cx={curSvgX}
                cy={curSvgY}
                r={5.8}
                fill={sample.preset.isCurved ? '#D97706' : accentColor}
                stroke="#FFFFFF"
                strokeWidth={2}
              />

              {/* Slope / Speed Badge inside upper-left of plot */}
              <rect
                x={plotLeft + 8}
                y={plotTop + 4}
                width={196}
                height={34}
                rx={7}
                className="fill-white/95 dark:fill-[#161B22]/95 stroke-[#E6E4DD] dark:stroke-[#28303D]"
              />
              <text
                x={plotLeft + 16}
                y={plotTop + 18}
                className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[10px] font-bold tabular-nums"
              >
                Slope = Δd / Δt = +{sample.stepRiseM}m / 1s
              </text>
              <text
                x={plotLeft + 16}
                y={plotTop + 31}
                className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[9.5px] font-semibold tabular-nums"
              >
                {sample.preset.isCurved
                  ? `Avg [${sample.stepStartT}→${sample.stepEndT}s]: ${sample.stepAverageSpeedMs} m/s`
                  : `Steepness = Speed: ${sample.stepAverageSpeedMs} m/s`}
              </text>
            </svg>
          </div>

          {/* Right Control & Concept Deck */}
          <div className="space-y-2.5">
            {/* Preset Speed Selector */}
            <div className="grid grid-cols-2 gap-1.5">
              {DESCARTES_MOTION_PRESETS.map((preset) => {
                const active = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setPresetId(preset.id);
                    }}
                    className={`min-h-[42px] rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50/90 text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-100'
                        : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                    }`}
                  >
                    <div className="text-xs font-bold whitespace-nowrap truncate">{preset.label}</div>
                    <div className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                      {preset.equationText}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Synchronized Live Physical Motion Track */}
            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2 dark:border-[#28303D] dark:bg-[#0D1117]">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                <span>Real-World Track</span>
                <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  t={sample.tSec.toFixed(1)}s · d={sample.distanceM.toFixed(1)}m · {sample.instantSpeedMs.toFixed(1)} m/s
                </span>
              </div>
              <div className="relative mt-1.5 h-6 rounded-lg bg-zinc-200/75 dark:bg-zinc-800">
                {[0, 3, 6, 9, 12].map((mark) => (
                  <div
                    key={mark}
                    className="absolute top-0 bottom-0 flex flex-col justify-end pb-0.5"
                    style={{ left: `${(mark / 12) * 100}%` }}
                  >
                    <span className="-translate-x-1/2 font-mono text-[9px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      {mark}m
                    </span>
                  </div>
                ))}
                <div
                  className="absolute top-1 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white shadow-sm transition-transform duration-75 dark:border-zinc-900"
                  style={{
                    left: `${trackProgressPct}%`,
                    backgroundColor: sample.preset.isCurved ? '#D97706' : accentColor,
                  }}
                  aria-label={`Traveler at ${sample.distanceM} meters`}
                />
              </div>
            </div>

            {/* Time Scrubber + Playback Controls */}
            <div className="space-y-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (tSec >= 4) setTSec(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-700 transition-colors"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause' : 'Play Motion'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setTSec((prev) => (prev >= 4 ? 0 : Math.min(4, Math.floor(prev) + 1)));
                  }}
                  className="min-h-[38px] rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold whitespace-nowrap text-zinc-800 hover:bg-zinc-50 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-100"
                >
                  +1 s Beat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setTSec(0);
                  }}
                  aria-label="Reset time to 0 seconds"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-zinc-600 hover:text-zinc-900 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <span className="font-mono whitespace-nowrap tabular-nums">
                  Time t: {sample.tSec.toFixed(1)} s
                </span>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.1}
                  value={tSec}
                  aria-label="Time t in seconds"
                  onChange={(e) => {
                    setIsPlaying(false);
                    setTSec(Number(e.target.value));
                  }}
                  className="flex-1 accent-blue-600"
                />
              </label>
            </div>

            {/* Story Takeaway Banner */}
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                {sample.preset.slopeSummary}:
              </strong>{' '}
              {sample.preset.storyNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
