import React, { useEffect, useState } from 'react';
import { Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { MathZenoNewtonLabConfig } from '../../../types/curriculum';
import {
  evaluateNewtonAppleMoonOrbit,
  evaluateNewtonFluxionRamp,
  evaluateZenoAchillesRace,
  evaluateZenoCurveZoom,
  evaluateZenoRoomHalving,
  evaluateZenoStrobeArrow,
  type AchillesClockMode,
  type GravityPowerLaw,
  type ZenoTimingMode,
  type ZenoZoomLevel,
} from '../../../engine/birthOfCalculusSimulations';

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSuperscriptInt(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

interface MathZenoNewtonLabWidgetProps {
  config: MathZenoNewtonLabConfig;
}

export const MathZenoNewtonLabWidget: React.FC<MathZenoNewtonLabWidgetProps> = ({
  config,
}) => {
  switch (config.mode) {
    case 'zeno-room-halving':
      return <ZenoRoomHalvingBench config={config} />;
    case 'zeno-achilles-race':
      return <ZenoAchillesRaceBench />;
    case 'zeno-strobe-arrow':
      return <ZenoStrobeArrowBench config={config} />;
    case 'zeno-curve-zoom':
      return <ZenoCurveZoomBench config={config} />;
    case 'newton-fluxion-ramp':
      return <NewtonFluxionRampBench config={config} />;
    case 'newton-apple-moon':
      return <NewtonAppleMoonOrbitBench config={config} />;
  }
};

// ============================================================================
// LAB 1A — Zeno's Room-Crossing Halving Clock & Finite Limit Wall
// ============================================================================

const ZenoRoomHalvingBench: React.FC<{ config: MathZenoNewtonLabConfig }> = ({
  config,
}) => {
  const [stepsN, setStepsN] = useState<number>(config.initialSteps ?? 4);
  const [timingMode, setTimingMode] = useState<ZenoTimingMode>('halving-time');

  const state = evaluateZenoRoomHalving(stepsN, timingMode);

  // Room bar geometry [x = 44 .. 344], width = 300
  const roomX0 = 44;
  const roomW = 300;
  // Time bar geometry: in halving-time mode full Limit Wall 2.0 s sits at x = 44 + 240 = 284 (leaving space on right to show equal-pause shooting past!)
  const timeScalePxPerSec = timingMode === 'halving-time' ? 120 : 24;
  const limitWallX = roomX0 + 2 * timeScalePxPerSec;

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="zeno-room-halving-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Elea Colonnade · Zeno’s Room-Crossing Dichotomy &amp; the Finite Limit
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`N = ${state.stepsN} halvings · Distance ${(state.cumulativeDistanceRooms * 100).toFixed(2)}% · Time ${state.cumulativeTimeSec.toFixed(3)} s ${
              timingMode === 'halving-time' ? '→ Limit 2.000 s' : '→ ∞ (No Limit!)'
            }`}
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Step timing mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={timingMode === 'halving-time'}
            onClick={() => setTimingMode('halving-time')}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              timingMode === 'halving-time'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Steady Walk (Halving Time)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={timingMode === 'equal-pause'}
            onClick={() => setTimingMode('equal-pause')}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              timingMode === 'equal-pause'
                ? 'bg-white text-amber-700 shadow-xs dark:bg-[#1E2530] dark:text-amber-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Fixed 1 s Pauses
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        {/* Left Zone: Dual Distance & Time Limit SVG */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 390 212"
            className="max-h-[246px] w-full select-none"
            role="img"
            aria-label="Zeno room-crossing fractional distance tiles and cumulative time bar approaching finite limit"
          >
            {/* Section 1: Distance across the Greek Stoa Room */}
            <text
              x={roomX0}
              y={22}
              className="fill-zinc-700 text-[11px] font-semibold dark:fill-zinc-200"
            >
              1. Room Distance: 1/2 + 1/4 + 1/8 + … → 1.000 Full Room
            </text>
            <rect
              x={roomX0}
              y={30}
              width={roomW}
              height={34}
              rx={5}
              className="fill-zinc-200/70 stroke-zinc-300 dark:fill-zinc-800/80 dark:stroke-zinc-700"
              strokeWidth={1}
            />
            {state.slices.map((sl, idx) => {
              const prevX =
                roomX0 + (sl.cumulativeDistance - sl.distanceSlice) * roomW;
              const segW = Math.max(1.2, sl.distanceSlice * roomW);
              const isEven = idx % 2 === 0;
              return (
                <g key={sl.stepIndex}>
                  <rect
                    x={prevX}
                    y={30}
                    width={segW}
                    height={34}
                    className={
                      isEven
                        ? 'fill-blue-600/85 stroke-white dark:fill-blue-500/85 dark:stroke-zinc-900'
                        : 'fill-sky-500/85 stroke-white dark:fill-sky-400/80 dark:stroke-zinc-900'
                    }
                    strokeWidth={0.9}
                  />
                  {segW >= 26 && (
                    <text
                      x={prevX + segW / 2}
                      y={51}
                      textAnchor="middle"
                      className="fill-white font-mono text-[10px] font-bold"
                    >
                      {sl.distanceFractionLabel}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Far Doorway Finish Wall */}
            <line
              x1={roomX0 + roomW}
              y1={24}
              x2={roomX0 + roomW}
              y2={72}
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth={2.5}
            />
            <text
              x={roomX0}
              y={82}
              className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
            >
              Start 0
            </text>
            <text
              x={roomX0 + roomW}
              y={82}
              textAnchor="end"
              className="fill-emerald-700 font-mono text-[10px] font-semibold dark:fill-emerald-300"
            >
              {`Gap left: (1/2)${toSuperscriptInt(state.stepsN)} = ${(state.remainingRoomGap * 100).toFixed(2)}%`}
            </text>

            {/* Section 2: Elapsed Time Clock vs Finite Limit Wall */}
            <text
              x={roomX0}
              y={114}
              className="fill-zinc-700 text-[11px] font-semibold dark:fill-zinc-200"
            >
              {timingMode === 'halving-time'
                ? '2. Elapsed Time: 1 + 1/2 + 1/4 + … → Hard Limit 2.000 s'
                : '2. Equal 1 s Pauses: 1 + 1 + 1 + … → Diverges Forever!'}
            </text>
            <rect
              x={roomX0}
              y={122}
              width={roomW}
              height={34}
              rx={5}
              className="fill-zinc-200/70 stroke-zinc-300 dark:fill-zinc-800/80 dark:stroke-zinc-700"
              strokeWidth={1}
            />
            {state.slices.map((sl, idx) => {
              const prevT = sl.cumulativeTimeSec - sl.timeSliceSec;
              const prevX = roomX0 + prevT * timeScalePxPerSec;
              const rawW = sl.timeSliceSec * timeScalePxPerSec;
              if (prevX >= roomX0 + roomW) return null;
              const clampedW = Math.max(
                1.2,
                Math.min(rawW, roomX0 + roomW - prevX)
              );
              return (
                <g key={`t-${sl.stepIndex}`}>
                  <rect
                    x={prevX}
                    y={122}
                    width={clampedW}
                    height={34}
                    className={
                      timingMode === 'halving-time'
                        ? idx % 2 === 0
                          ? 'fill-amber-500/90 stroke-white dark:stroke-zinc-900'
                          : 'fill-amber-400/85 stroke-white dark:stroke-zinc-900'
                        : 'fill-rose-500/85 stroke-white dark:stroke-zinc-900'
                    }
                    strokeWidth={0.9}
                  />
                  {clampedW >= 28 && (
                    <text
                      x={prevX + clampedW / 2}
                      y={143}
                      textAnchor="middle"
                      className="fill-zinc-950 font-mono text-[10px] font-bold"
                    >
                      {timingMode === 'halving-time'
                        ? sl.stepIndex === 1
                          ? '1s'
                          : `1/${Math.pow(2, sl.stepIndex - 1)}s`
                        : '1s'}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Golden Finite Limit Wall at 2.000 s */}
            <line
              x1={limitWallX}
              y1={116}
              x2={limitWallX}
              y2={168}
              strokeDasharray={timingMode === 'halving-time' ? undefined : '4 3'}
              className="stroke-amber-600 dark:stroke-amber-400"
              strokeWidth={2.6}
            />
            <text
              x={limitWallX}
              y={182}
              textAnchor="middle"
              className="fill-amber-700 font-mono text-[10px] font-bold dark:fill-amber-300"
            >
              2.000 s Finite Limit Wall
            </text>
            <text
              x={roomX0}
              y={199}
              className="fill-zinc-600 text-[10.5px] dark:fill-zinc-400"
            >
              {timingMode === 'halving-time'
                ? 'Infinitely many shrinking steps never cross 2.000 seconds!'
                : 'Notice the fallacy: Zeno treated vanishing steps as if they took fixed time.'}
            </text>
          </svg>
        </div>

        {/* Right Zone: Controls & Live Insight */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="zeno-halving-slider">Halving Steps Taken (N)</label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                {state.stepsN} / 12 steps
              </span>
            </div>
            <input
              id="zeno-halving-slider"
              type="range"
              min={1}
              max={12}
              step={1}
              value={stepsN}
              onChange={(e) => setStepsN(Number(e.target.value))}
              className="mt-1.5 w-full accent-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStepsN((n) => Math.min(12, n + 1))}
              disabled={stepsN >= 12}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" />
              Halve What’s Left
            </button>
            <button
              type="button"
              onClick={() => {
                setStepsN(1);
                setTimingMode('halving-time');
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Step 1
            </button>
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-3 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              Why a Limit Beats “Going On Forever”
            </div>
            <p className="mt-1">{state.verdictText}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 1B — Achilles vs. the Tortoise Camera Microscope
// ============================================================================

const ZenoAchillesRaceBench: React.FC = () => {
  const [clockMode, setClockMode] = useState<AchillesClockMode>('zeno-stages');
  const [stageK, setStageK] = useState<number>(2);
  const [realTimeSec, setRealTimeSec] = useState<number>(6.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying || clockMode !== 'real-clock') return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (now - last >= 42) {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        setRealTimeSec((prev) => {
          const next = prev + dt * 2.4;
          if (next >= 12) {
            setIsPlaying(false);
            return 12;
          }
          return Number(next.toFixed(2));
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, clockMode]);

  const state = evaluateZenoAchillesRace(
    clockMode,
    clockMode === 'zeno-stages' ? stageK : realTimeSec
  );

  // Track mapping: 0 m -> x=36, 125 m -> x=356 (width = 320)
  const trackX = (meters: number) => 36 + (meters / 125) * 320;
  const achillesX = trackX(state.achillesMeters);
  const tortoiseX = trackX(state.tortoiseMeters);
  const overtakeX = trackX(state.limitPositionMeters); // 100.0 m

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="zeno-achilles-race-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Achilles (10 m/s) vs. Tortoise (2 m/s + 80 m Head Start)
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`t = ${state.elapsedSec.toFixed(3)} s · Achilles ${state.achillesMeters.toFixed(2)} m · Tortoise ${state.tortoiseMeters.toFixed(2)} m`}
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Achilles race clock mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={clockMode === 'zeno-stages'}
            onClick={() => {
              setIsPlaying(false);
              setClockMode('zeno-stages');
            }}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              clockMode === 'zeno-stages'
                ? 'bg-white text-amber-700 shadow-xs dark:bg-[#1E2530] dark:text-amber-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Zeno Catch-Up Camera
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={clockMode === 'real-clock'}
            onClick={() => setClockMode('real-clock')}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              clockMode === 'real-clock'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#1E2530] dark:text-emerald-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Continuous Real Clock
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        {/* Left Zone: Race Track & Overtake Limit Line */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 390 205"
            className="max-h-[242px] w-full select-none"
            role="img"
            aria-label="Achilles and Tortoise stadium track showing overtake limit at 100 meters and 10 seconds"
          >
            <text
              x={36}
              y={22}
              className="fill-zinc-700 text-[11px] font-semibold dark:fill-zinc-200"
            >
              Greek Stadium Track (0 m → 120 m)
            </text>

            {/* Overtake Limit Vertical Marker at x = 100 m (t = 10.000 s) */}
            <line
              x1={overtakeX}
              y1={30}
              x2={overtakeX}
              y2={152}
              strokeDasharray="4 3"
              className="stroke-amber-600 dark:stroke-amber-400"
              strokeWidth={2}
            />
            <text
              x={overtakeX}
              y={167}
              textAnchor="middle"
              className="fill-amber-700 font-mono text-[10px] font-bold dark:fill-amber-300"
            >
              Limit Overtake: 100.0 m (10.000 s)
            </text>

            {/* Achilles Lane */}
            <line
              x1={36}
              y1={66}
              x2={356}
              y2={66}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={2}
            />
            <line
              x1={36}
              y1={66}
              x2={achillesX}
              y2={66}
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth={4}
            />
            <circle
              cx={achillesX}
              cy={66}
              r={8}
              className="fill-blue-600 stroke-white dark:fill-blue-400 dark:stroke-zinc-900"
              strokeWidth={2}
            />
            <text
              x={36}
              y={50}
              className="fill-blue-700 font-mono text-[10.5px] font-bold dark:fill-blue-300"
            >
              {`Achilles (10 m/s): ${state.achillesMeters.toFixed(2)} m`}
            </text>

            {/* Tortoise Lane */}
            <line
              x1={36}
              y1={122}
              x2={356}
              y2={122}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={2}
            />
            <line
              x1={trackX(80)}
              y1={122}
              x2={tortoiseX}
              y2={122}
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth={4}
            />
            <circle
              cx={tortoiseX}
              cy={122}
              r={8}
              className="fill-emerald-600 stroke-white dark:fill-emerald-400 dark:stroke-zinc-900"
              strokeWidth={2}
            />
            <text
              x={36}
              y={106}
              className="fill-emerald-700 font-mono text-[10.5px] font-bold dark:fill-emerald-300"
            >
              {`Tortoise (2 m/s from 80 m): ${state.tortoiseMeters.toFixed(2)} m`}
            </text>

            {/* Status Banner */}
            <text
              x={36}
              y={192}
              className="fill-zinc-600 text-[10.5px] font-medium dark:fill-zinc-300"
            >
              {state.hasOvertaken
                ? `Achilles passed the Tortoise at 10.000 s and now leads by ${Math.abs(state.gapMeters).toFixed(1)} m!`
                : `Remaining lead: ${state.gapMeters.toFixed(3)} m — Zeno’s camera freezes time before 10.000 s!`}
            </text>
          </svg>
        </div>

        {/* Right Zone: Controls */}
        <div className="space-y-3">
          {clockMode === 'zeno-stages' ? (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <label htmlFor="achilles-stage-slider">Zeno Catch-Up Checkpoint (k)</label>
                <span className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
                  Stage {stageK} / 6
                </span>
              </div>
              <input
                id="achilles-stage-slider"
                type="range"
                min={0}
                max={6}
                step={1}
                value={stageK}
                onChange={(e) => setStageK(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-600"
              />
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStageK((k) => Math.min(6, k + 1))}
                  disabled={stageK >= 6}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Next Catch-Up Spot
                </button>
                <button
                  type="button"
                  onClick={() => setStageK(0)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <label htmlFor="achilles-realtime-slider">Real Stadium Clock (t)</label>
                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                  {realTimeSec.toFixed(2)} s
                </span>
              </div>
              <input
                id="achilles-realtime-slider"
                type="range"
                min={0}
                max={12}
                step={0.1}
                value={realTimeSec}
                onChange={(e) => {
                  setIsPlaying(false);
                  setRealTimeSec(Number(e.target.value));
                }}
                className="mt-1.5 w-full accent-emerald-600"
              />
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (realTimeSec >= 12) setRealTimeSec(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause Race' : 'Run Past 10.0 s'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setRealTimeSec(0);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-3 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              Zeno’s Camera Trick Exposed
            </div>
            <p className="mt-1">
              Zeno’s time slices shrink by 1/5 every stage (
              <code className="font-mono text-[11px]">8 s + 1.6 s + 0.32 s + …</code>
              ), packing infinitely many snapshots before{' '}
              <code className="font-mono text-[11px]">t = 10.000 s</code>! Switch to{' '}
              <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                Continuous Real Clock
              </strong>{' '}
              to glide straight past the{' '}
              <code className="font-mono text-[11px]">10.000 s</code> limit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 2A — Zeno's Strobe-Shutter Arrow Bench
// ============================================================================

const ZenoStrobeArrowBench: React.FC<{ config: MathZenoNewtonLabConfig }> = ({
  config,
}) => {
  const [isFrozenZero, setIsFrozenZero] = useState<boolean>(false);
  const [deltaT, setDeltaT] = useState<number>(config.initialDeltaT ?? 0.5);
  const [t0Sec, setT0Sec] = useState<number>(config.initialTimeSec ?? 2.0);

  const state = evaluateZenoStrobeArrow(t0Sec, deltaT, isFrozenZero);

  // Courtyard range [0 .. 90 m] -> x ∈ [34 .. 354]
  const mapRangeX = (m: number) => 34 + Math.min(1, m / 90) * 320;
  const startArrowX = mapRangeX(state.xStartMeters);
  const endArrowX = mapRangeX(state.xEndMeters);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="zeno-strobe-arrow-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Zeno’s Flying Arrow · x(t) = 3t² + 6t · Resolving the 0 / 0 Instant Paradox
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {state.formulaSummary}
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Arrow shutter mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isFrozenZero}
            onClick={() => setIsFrozenZero(false)}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              !isFrozenZero
                ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Shrinking Shutter (Δt &gt; 0)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isFrozenZero}
            onClick={() => setIsFrozenZero(true)}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              isFrozenZero
                ? 'bg-white text-rose-700 shadow-xs dark:bg-[#1E2530] dark:text-rose-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Zeno Frozen Instant (Δt = 0)
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        {/* Left Zone: Archery Courtyard & Motion-Blur Window */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 390 205"
            className="max-h-[242px] w-full select-none"
            role="img"
            aria-label="Bronze arrow flight range showing shutter interval between t0 and t0 plus delta t"
          >
            <text
              x={34}
              y={22}
              className="fill-zinc-700 text-[11px] font-semibold dark:fill-zinc-200"
            >
              {isFrozenZero
                ? `Frozen Frame at t₀ = ${state.t0Sec.toFixed(1)} s: Zero Motion Visible!`
                : `Shutter Open [${state.t0Sec.toFixed(2)} s → ${(state.t0Sec + state.deltaTSec).toFixed(3)} s]`}
            </text>

            {/* Range ruler */}
            <line
              x1={34}
              y1={122}
              x2={354}
              y2={122}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1.5}
            />
            {[0, 30, 60, 90].map((m) => {
              const rx = mapRangeX(m);
              return (
                <g key={m}>
                  <line
                    x1={rx}
                    y1={117}
                    x2={rx}
                    y2={127}
                    className="stroke-zinc-400 dark:stroke-zinc-500"
                    strokeWidth={1.2}
                  />
                  <text
                    x={rx}
                    y={141}
                    textAnchor="middle"
                    className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
                  >
                    {m} m
                  </text>
                </g>
              );
            })}

            {/* Shaded Motion-Blur Streak when Δt > 0 */}
            {!isFrozenZero && (
              <rect
                x={startArrowX}
                y={64}
                width={Math.max(3, endArrowX - startArrowX)}
                height={24}
                rx={4}
                className="fill-amber-400/35 stroke-amber-500/70"
                strokeWidth={1}
              />
            )}

            {/* Ghosted Shutter-End Arrow */}
            {!isFrozenZero && (
              <g opacity={0.48}>
                <line
                  x1={endArrowX - 24}
                  y1={76}
                  x2={endArrowX}
                  y2={76}
                  className="stroke-amber-600 dark:stroke-amber-400"
                  strokeWidth={3}
                />
                <polygon
                  points={`${endArrowX + 7},76 ${endArrowX - 3},70 ${endArrowX - 3},82`}
                  className="fill-amber-600 dark:fill-amber-400"
                />
              </g>
            )}

            {/* Primary Bronze Arrow at t₀ */}
            <g>
              <line
                x1={startArrowX - 24}
                y1={76}
                x2={startArrowX}
                y2={76}
                className="stroke-blue-700 dark:stroke-blue-400"
                strokeWidth={3.5}
              />
              <polygon
                points={`${startArrowX + 8},76 ${startArrowX - 3},69 ${startArrowX - 3},83`}
                className="fill-blue-700 dark:fill-blue-400"
              />
            </g>

            {/* Live Speedometer Comparison Strip */}
            <rect
              x={34}
              y={156}
              width={320}
              height={36}
              rx={6}
              className="fill-white stroke-[#E6E4DD] dark:fill-[#161B22] dark:stroke-[#28303D]"
              strokeWidth={1}
            />
            <text
              x={46}
              y={178}
              className="fill-zinc-800 font-mono text-[10.5px] font-bold dark:fill-zinc-100"
            >
              {isFrozenZero
                ? 'Zeno Trap: Δx = 0, Δt = 0  ⇒  0 / 0 cannot be divided!'
                : `Window Avg: ${state.averageSpeedMps?.toFixed(3)} m/s   |   Target Limit: ${state.exactLimitSpeedMps.toFixed(3)} m/s`}
            </text>
          </svg>
        </div>

        {/* Right Zone: Shutter & Instant Controls */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="zeno-shutter-slider">Shutter Window Width (Δt)</label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                {isFrozenZero ? '0.000 s (Frozen)' : `${deltaT.toFixed(3)} s`}
              </span>
            </div>
            <input
              id="zeno-shutter-slider"
              type="range"
              min={0.005}
              max={1.0}
              step={0.005}
              value={deltaT}
              onChange={(e) => {
                setIsFrozenZero(false);
                setDeltaT(Number(e.target.value));
              }}
              className="mt-1.5 w-full accent-blue-600"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[1.0, 0.25, 0.05, 0.005].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setIsFrozenZero(false);
                    setDeltaT(preset);
                  }}
                  className="whitespace-nowrap rounded-md border border-[#E6E4DD] bg-[#FAF9F5] px-2 py-1 font-mono text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
                >
                  {`Δt = ${preset}s`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="zeno-t0-slider">Target Flight Moment (t₀)</label>
              <span className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                {t0Sec.toFixed(1)} s
              </span>
            </div>
            <input
              id="zeno-t0-slider"
              type="range"
              min={1.0}
              max={3.0}
              step={0.5}
              value={t0Sec}
              onChange={(e) => setT0Sec(Number(e.target.value))}
              className="mt-1 w-full accent-zinc-600"
            />
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            {isFrozenZero
              ? 'At Δt = 0 alone, an arrow in flight looks identical to an arrow glued in midair—which is why Greek math banished motion! Tap any nonzero Δt preset above to unlock the limit.'
              : `Notice that Δx / Δt = ${state.exactLimitSpeedMps.toFixed(1)} + 3·Δt! Shrinking Δt → 0.005 s squeezes the +3·Δt error down to +${state.errorFromLimitMps?.toFixed(3)} m/s without ever dividing by zero.`}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 2B — Curve-Flattening Zoom Microscope
// ============================================================================

const ZenoCurveZoomBench: React.FC<{ config: MathZenoNewtonLabConfig }> = ({
  config,
}) => {
  const [zoom, setZoom] = useState<ZenoZoomLevel>(config.initialZoom ?? 1);
  const [t0Sec, setT0Sec] = useState<number>(config.initialTimeSec ?? 2.0);

  const state = evaluateZenoCurveZoom(t0Sec, zoom);

  // Microscope viewport center (cx=195, cy=106, radius=74)
  const cx = 195;
  const cy = 108;
  const halfSpanPx = 76;

  const curvePath = state.samples
    .map((s, idx) => {
      const px = cx + s.uNorm * halfSpanPx;
      const py = cy - s.curveNormY * halfSpanPx;
      return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');

  const tanFirst = state.samples[0];
  const tanLast = state.samples[state.samples.length - 1];

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="zeno-curve-zoom-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Optical Linearity Microscope · Zooming Into x(t) = 3t² + 6t Around t₀ = {state.t0Sec.toFixed(1)} s
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`${state.zoomFactor}× Zoom (±${state.halfWindowSec.toFixed(2)} s) · Curvature Bend: ${state.curvatureDeviationPct.toFixed(2)}%`}
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="group"
          aria-label="Microscope magnification"
        >
          {([1, 5, 25, 100] as ZenoZoomLevel[]).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoom(z)}
              className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                zoom === z
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {z}×
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 390 210"
            className="max-h-[244px] w-full select-none"
            role="img"
            aria-label="Magnified circular reticle showing curved parabola flattening onto straight tangent line at 100x zoom"
          >
            <text
              x={24}
              y={22}
              className="fill-zinc-700 text-[11px] font-semibold dark:fill-zinc-200"
            >
              Blue = True Flight Curve x(t) · Gold Dashed = Straight Tangent Ramp
            </text>

            {/* Circular Optical Reticle */}
            <circle
              cx={cx}
              cy={cy}
              r={78}
              className="fill-white stroke-zinc-300 dark:fill-[#161B22] dark:stroke-zinc-700"
              strokeWidth={2}
            />
            <line
              x1={cx - 78}
              y1={cy}
              x2={cx + 78}
              y2={cy}
              className="stroke-zinc-200 dark:stroke-zinc-800"
              strokeWidth={1}
            />
            <line
              x1={cx}
              y1={cy - 78}
              x2={cx}
              y2={cy + 78}
              className="stroke-zinc-200 dark:stroke-zinc-800"
              strokeWidth={1}
            />

            {/* Straight Tangent Reference Line */}
            <line
              x1={cx + tanFirst.uNorm * halfSpanPx}
              y1={cy - tanFirst.tangentNormY * halfSpanPx}
              x2={cx + tanLast.uNorm * halfSpanPx}
              y2={cy - tanLast.tangentNormY * halfSpanPx}
              strokeDasharray="5 3"
              className="stroke-amber-500"
              strokeWidth={2.4}
            />

            {/* True Quadratic Flight Curve */}
            <path
              d={curvePath}
              fill="none"
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth={2.8}
            />

            {/* Center Anchor Dot */}
            <circle
              cx={cx}
              cy={cy}
              r={4.5}
              className="fill-amber-500 stroke-white dark:stroke-zinc-900"
              strokeWidth={1.5}
            />

            <text
              x={195}
              y={200}
              textAnchor="middle"
              className="fill-zinc-600 font-mono text-[10.5px] font-semibold dark:fill-zinc-300"
            >
              {`Linear rise: ${state.linearRiseMeters.toFixed(3)} m  vs.  Curved 3(Δt)² bend: ${state.quadraticSagMeters.toFixed(5)} m`}
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="zoom-t0-slider">Inspect Point (t₀)</label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                t₀ = {state.t0Sec.toFixed(1)} s (Slope {state.tangentSlopeMps.toFixed(1)} m/s)
              </span>
            </div>
            <input
              id="zoom-t0-slider"
              type="range"
              min={1.0}
              max={3.0}
              step={0.5}
              value={t0Sec}
              onChange={(e) => setT0Sec(Number(e.target.value))}
              className="mt-1.5 w-full accent-blue-600"
            />
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-3 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              Why Smooth Curves Turn Straight Under Magnification
            </div>
            <p className="mt-1">
              When you zoom in <code className="font-mono text-[11px]">10×</code>,{' '}
              <code className="font-mono text-[11px]">Δt</code> shrinks by{' '}
              <code className="font-mono text-[11px]">10×</code>—but the curved term{' '}
              <code className="font-mono text-[11px]">(Δt)²</code> shrinks by{' '}
              <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                100×
              </strong>
              ! At{' '}
              <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                100× zoom
              </strong>
              , the blue curve lies right on top of the straight gold ramp (
              <code className="font-mono text-[11px]">
                {state.curvatureDeviationPct.toFixed(2)}%
              </code>{' '}
              bend), giving every point one unmistakable instantaneous slope.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 3A — Newton's Fluxion Ramp Speedometer (Woolsthorpe 1665–1666)
// ============================================================================

const NewtonFluxionRampBench: React.FC<{ config: MathZenoNewtonLabConfig }> = ({
  config,
}) => {
  const [tSec, setTSec] = useState<number>(config.initialTimeSec ?? 2.0);
  const [momentO, setMomentO] = useState<number>(config.initialDeltaT ?? 0.4);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (now - last >= 42) {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        setTSec((prev) => {
          const next = prev + dt * 1.1;
          if (next >= 4) {
            setIsPlaying(false);
            return 4;
          }
          return Number(next.toFixed(2));
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const state = evaluateNewtonFluxionRamp(tSec, momentO);

  // Graph coordinates: t ∈ [0..4.5] -> x ∈ [44..244], y ∈ [0..20] -> y ∈ [176..28]
  const mapX = (t: number) => 44 + (t / 4.5) * 196;
  const mapY = (y: number) => 176 - (Math.min(21, y) / 21) * 146;

  const curvePts: string[] = [];
  for (let i = 0; i <= 36; i++) {
    const ti = (4.4 * i) / 36;
    curvePts.push(
      `${i === 0 ? 'M' : 'L'} ${mapX(ti).toFixed(1)} ${mapY(ti * ti).toFixed(1)}`
    );
  }

  const p0x = mapX(state.tSec);
  const p0y = mapY(state.fluentY);
  const p1x = mapX(Math.min(4.5, state.tSec + state.momentO));
  const p1y = mapY(Math.pow(Math.min(4.5, state.tSec + state.momentO), 2));

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="newton-fluxion-ramp-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Woolsthorpe Manor 1665 · Newton’s Flowing Fluent (y = t²) &amp; Fluxion (ẏ = 2t)
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {state.expansionEquation}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (tSec >= 4) setTSec(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause Flow' : 'Flow Time t'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTSec(2.0);
              setMomentO(0.001);
            }}
            className="whitespace-nowrap rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
          >
            Snap o → 0.001
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 390 208"
            className="max-h-[244px] w-full select-none"
            role="img"
            aria-label="Newton fluent distance parabola y equals t squared alongside live fluxion speedometer"
          >
            {/* Left plot: Galileo-Newton y = t² curve */}
            <line
              x1={44}
              y1={176}
              x2={244}
              y2={176}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.3}
            />
            <line
              x1={44}
              y1={24}
              x2={44}
              y2={176}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.3}
            />
            <text
              x={48}
              y={22}
              className="fill-zinc-600 font-mono text-[10px] font-semibold dark:fill-zinc-300"
            >
              Fluent y = t² (in)
            </text>
            <text
              x={244}
              y={192}
              textAnchor="end"
              className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
            >
              Time t (0 → 4 s)
            </text>

            <path
              d={curvePts.join(' ')}
              fill="none"
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth={2.5}
            />

            {/* Moment-o secant chord */}
            <line
              x1={p0x}
              y1={p0y}
              x2={p1x}
              y2={p1y}
              className="stroke-amber-500"
              strokeWidth={2.2}
            />
            <circle cx={p1x} cy={p1y} r={3.5} className="fill-amber-500" />
            <circle
              cx={p0x}
              cy={p0y}
              r={5}
              className="fill-blue-600 stroke-white dark:fill-blue-400 dark:stroke-zinc-900"
              strokeWidth={1.6}
            />

            {/* Right Instrument Panel: Dual Fluent & Fluxion Gauges */}
            <rect
              x={258}
              y={24}
              width={118}
              height={72}
              rx={8}
              className="fill-white stroke-[#E6E4DD] dark:fill-[#161B22] dark:stroke-[#28303D]"
              strokeWidth={1}
            />
            <text
              x={268}
              y={42}
              className="fill-zinc-500 text-[10px] font-semibold dark:fill-zinc-400"
            >
              Fluent Position (y)
            </text>
            <text
              x={268}
              y={64}
              className="fill-blue-700 font-mono text-[15px] font-bold dark:fill-blue-300"
            >
              {`${state.fluentY.toFixed(2)} in`}
            </text>
            <text
              x={268}
              y={82}
              className="fill-zinc-500 font-mono text-[9.5px] dark:fill-zinc-400"
            >
              Galileo: 1, 4, 9, 16
            </text>

            <rect
              x={258}
              y={106}
              width={118}
              height={82}
              rx={8}
              className="fill-white stroke-[#E6E4DD] dark:fill-[#161B22] dark:stroke-[#28303D]"
              strokeWidth={1}
            />
            <text
              x={268}
              y={124}
              className="fill-zinc-500 text-[10px] font-semibold dark:fill-zinc-400"
            >
              Fluxion Speed (ẏ)
            </text>
            <text
              x={268}
              y={146}
              className="fill-amber-600 font-mono text-[15px] font-bold dark:fill-amber-400"
            >
              {`${state.exactFluxionYDot.toFixed(2)} in/s`}
            </text>
            <text
              x={268}
              y={164}
              className="fill-zinc-500 font-mono text-[9.5px] dark:fill-zinc-400"
            >
              {`+o error: +${state.vanishingRemainderO.toFixed(3)}`}
            </text>
            <text
              x={268}
              y={179}
              className="fill-emerald-700 font-mono text-[9.5px] font-semibold dark:fill-emerald-400"
            >
              Accel ÿ = 2 in/s²
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="newton-time-slider">Flowing Time (t)</label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                t = {state.tSec.toFixed(2)} s
              </span>
            </div>
            <input
              id="newton-time-slider"
              type="range"
              min={0}
              max={4}
              step={0.1}
              value={tSec}
              onChange={(e) => {
                setIsPlaying(false);
                setTSec(Number(e.target.value));
              }}
              className="mt-1 w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="newton-moment-o-slider">Newton’s Fleeting Moment (o)</label>
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
                o = {state.momentO.toFixed(3)} s
              </span>
            </div>
            <input
              id="newton-moment-o-slider"
              type="range"
              min={0.001}
              max={1.0}
              step={0.005}
              value={momentO}
              onChange={(e) => setMomentO(Number(e.target.value))}
              className="mt-1 w-full accent-amber-600"
            />
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            In his 1665 notebook, Newton wrote{' '}
            <strong className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              o
            </strong>{' '}
            for an infinitely brief moment of flowing time: expanding{' '}
            <code className="font-mono text-[11px]">(t + o)² = t² + 2to + o²</code>,
            subtracting <code className="font-mono text-[11px]">t²</code>, and
            dividing by nonzero <code className="font-mono text-[11px]">o</code>{' '}
            leaves{' '}
            <strong className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              2t + o
            </strong>
            —which melts cleanly to{' '}
            <strong className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              ẏ = 2t
            </strong>{' '}
            as <code className="font-mono text-[11px]">o</code> vanishes!
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 3B — Woolsthorpe Apple-to-Moon 1/r² Drop & Kepler Ellipse Prover
// ============================================================================

const NewtonAppleMoonOrbitBench: React.FC<{ config: MathZenoNewtonLabConfig }> = ({
  config,
}) => {
  const [gravityPower, setGravityPower] = useState<GravityPowerLaw>(
    config.initialGravityPower ?? 2
  );
  const [speedScale, setSpeedScale] = useState<number>(0.88);

  const state = evaluateNewtonAppleMoonOrbit(gravityPower, speedScale);

  // Orbit canvas center (cx=254, cy=110), scale 62 px per lunar unit
  const ocx = 254;
  const ocy = 110;
  const oScale = 60;
  const orbitPath = state.orbitPoints
    .map((pt, idx) => {
      const px = ocx + pt.x * oScale;
      const py = ocy - pt.y * oScale;
      return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="newton-apple-moon-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Woolsthorpe Orchard to Lunar Orbit (60 Earth Radii) · 1-Second Gravity Drop Test
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`Apple (1 Rₑ): 4.90 m in 1 s · Moon (60 Rₑ, ${
              gravityPower === 1 ? '1/r' : `1/r${toSuperscriptInt(gravityPower)}`
            }): ${state.predictedMoonDrop1SecMm.toFixed(3)} mm in 1 s (Observed: 1.361 mm)`}
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Gravity force law"
        >
          {([1, 2, 3] as GravityPowerLaw[]).map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={gravityPower === p}
              onClick={() => setGravityPower(p)}
              className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                gravityPower === p
                  ? p === 2
                    ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#1E2530] dark:text-emerald-300'
                    : 'bg-white text-rose-700 shadow-xs dark:bg-[#1E2530] dark:text-rose-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {p === 1 ? '1/r Test' : p === 2 ? '1/r² (Newton)' : '1/r³ Test'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 400 214"
            className="max-h-[248px] w-full select-none"
            role="img"
            aria-label="Comparison of falling apple at 1 Earth radius and orbiting Moon at 60 Earth radii closing into a Kepler ellipse under inverse-square gravity"
          >
            {/* Left Mini-Card: Orchard Apple 1-Second Drop */}
            <rect
              x={12}
              y={18}
              width={112}
              height={178}
              rx={8}
              className="fill-white stroke-[#E6E4DD] dark:fill-[#161B22] dark:stroke-[#28303D]"
              strokeWidth={1}
            />
            <text
              x={68}
              y={36}
              textAnchor="middle"
              className="fill-zinc-700 text-[10.5px] font-semibold dark:fill-zinc-200"
            >
              Orchard (1 Rₑ)
            </text>
            <line
              x1={68}
              y1={54}
              x2={68}
              y2={132}
              strokeDasharray="3 3"
              className="stroke-rose-500"
              strokeWidth={2}
            />
            <circle cx={68} cy={54} r={5} className="fill-rose-400/50" />
            <circle cx={68} cy={132} r={7} className="fill-rose-600" />
            <text
              x={68}
              y={154}
              textAnchor="middle"
              className="fill-rose-700 font-mono text-[11px] font-bold dark:fill-rose-300"
            >
              4.90 m in 1 s
            </text>
            <text
              x={68}
              y={171}
              textAnchor="middle"
              className="fill-zinc-500 font-mono text-[9.5px] dark:fill-zinc-400"
            >
              {`÷ 60${gravityPower === 1 ? '' : toSuperscriptInt(gravityPower)} (${state.dilutionFactorAt60Re.toLocaleString()})`}
            </text>
            <text
              x={68}
              y={186}
              textAnchor="middle"
              className={
                state.matchesLunarObservation
                  ? 'fill-emerald-700 font-mono text-[10px] font-bold dark:fill-emerald-400'
                  : 'fill-amber-700 font-mono text-[10px] font-bold dark:fill-amber-400'
              }
            >
              {`→ ${state.predictedMoonDrop1SecMm.toFixed(2)} mm`}
            </text>

            {/* Right Arena: Earth + Straight Inertia Tangent + Resulting Lunar Orbit */}
            <text
              x={264}
              y={22}
              textAnchor="middle"
              className="fill-zinc-700 text-[10.5px] font-semibold dark:fill-zinc-200"
            >
              {state.orbitClassification === 'closed-kepler-ellipse'
                ? 'Closed Kepler Ellipse (1/r² Only!)'
                : state.orbitClassification === 'precessing-rosette'
                  ? 'Non-Closing Precessing Rosette (1/r)'
                  : 'Unstable Spiral / Escape (1/r³)'}
            </text>

            {/* Straight Tangent Coasting Vector + Tiny Gravity Drop Arrow at Launch */}
            <line
              x1={ocx + oScale}
              y1={ocy}
              x2={ocx + oScale}
              y2={ocy - 46}
              strokeDasharray="3 2"
              className="stroke-amber-500"
              strokeWidth={1.6}
            />
            <text
              x={ocx + oScale + 8}
              y={ocy - 40}
              className="fill-amber-700 font-mono text-[9px] font-semibold dark:fill-amber-300"
            >
              Straight tangent
            </text>

            {/* Simulated Orbit Trajectory */}
            <path
              d={orbitPath}
              fill="none"
              className={
                state.orbitClassification === 'closed-kepler-ellipse'
                  ? 'stroke-emerald-600 dark:stroke-emerald-400'
                  : 'stroke-rose-600 dark:stroke-rose-400'
              }
              strokeWidth={2.3}
            />

            {/* Central Earth */}
            <circle
              cx={ocx}
              cy={ocy}
              r={10}
              className="fill-blue-600 stroke-sky-200 dark:stroke-sky-900"
              strokeWidth={2}
            />
            {/* Starting Moon at (1, 0) */}
            <circle
              cx={ocx + oScale}
              cy={ocy}
              r={5.5}
              className="fill-zinc-500 stroke-white dark:fill-zinc-300 dark:stroke-zinc-900"
              strokeWidth={1.5}
            />

            <text
              x={264}
              y={202}
              textAnchor="middle"
              className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-400"
            >
              1.36 mm/s fall bends straight inertia into closed orbit!
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="moon-speed-slider">Tangential Launch Speed</label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                {speedScale.toFixed(2)} × v_circ
              </span>
            </div>
            <input
              id="moon-speed-slider"
              type="range"
              min={0.75}
              max={1.12}
              step={0.01}
              value={speedScale}
              onChange={(e) => setSpeedScale(Number(e.target.value))}
              className="mt-1.5 w-full accent-blue-600"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setGravityPower(2);
                  setSpeedScale(1.0);
                }}
                className="whitespace-nowrap rounded-md border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
              >
                Exact Circle (1.00×)
              </button>
              <button
                type="button"
                onClick={() => {
                  setGravityPower(2);
                  setSpeedScale(0.86);
                }}
                className="whitespace-nowrap rounded-md border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
              >
                Kepler Ellipse (0.86×)
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              Newton’s Plague-Year Revelation
            </div>
            <p className="mt-1">{state.orbitVerdict}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
