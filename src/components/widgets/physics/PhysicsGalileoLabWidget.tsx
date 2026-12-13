import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import type { PhysicsGalileoLabConfig } from '../../../types/curriculum';
import {
  evaluateGalileoParabola,
  evaluateGalileoRampWaterClock,
  evaluateGalileoStringRatio,
  type GalileoStringIntervalId,
} from '../../../engine/clockworkUniverseSimulations';

interface PhysicsGalileoLabWidgetProps {
  config: PhysicsGalileoLabConfig;
}

export const PhysicsGalileoLabWidget: React.FC<PhysicsGalileoLabWidgetProps> = ({
  config,
}) => {
  if (config.mode === 'compound-parabola') {
    return <GalileoParabolaBench config={config} />;
  }
  return <GalileoRampWaterStringsBench config={config} />;
};

const GalileoRampWaterStringsBench: React.FC<{ config: PhysicsGalileoLabConfig }> = ({
  config,
}) => {
  const [benchTab, setBenchTab] = useState<'ramp-water' | 'lute-strings'>('ramp-water');
  const [tiltScale, setTiltScale] = useState<1 | 2 | 3>(config.initialTiltScale ?? 1);
  const [beatT, setBeatT] = useState<number>(config.initialBeat ?? 2);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Plucked string sub-bench state
  const [intervalId, setIntervalId] = useState<GalileoStringIntervalId>('octave');
  const [pluckPulse, setPluckPulse] = useState<number>(0);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const elapsedMs = now - last;
      if (elapsedMs >= 42) {
        const dt = Math.min(0.1, elapsedMs / 1000);
        last = now;
        setBeatT((prev) => {
          const next = prev + dt * 1.05;
          if (next >= 4) {
            setIsPlaying(false);
            return 4;
          }
          return Number(next.toFixed(2));
        });
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  useEffect(() => {
    if (pluckPulse <= 0) return;
    const timer = window.setTimeout(() => setPluckPulse(0), 650);
    return () => window.clearTimeout(timer);
  }, [pluckPulse]);

  const ramp = evaluateGalileoRampWaterClock(beatT, tiltScale);
  const strState = evaluateGalileoStringRatio(intervalId);

  // Ramp SVG geometry
  const xStart = 36;
  const yStart = 46;
  const xEnd = 248;
  const yEnd = 96 + tiltScale * 14;
  const fracAlongRamp = ramp.distanceIn / ramp.maxDistanceIn;
  const ballX = xStart + fracAlongRamp * (xEnd - xStart);
  const ballY = yStart + fracAlongRamp * (yEnd - yStart) - 8;

  // Water clock fill height (0..4 beats -> 0..60 g)
  const cupMaxH = 54;
  const cupFillH = Math.min(cupMaxH, (ramp.waterCollectedGrams / 60) * cupMaxH);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="physics-galileo-ramp-lab"
    >
      {/* Top Header & Sub-Bench Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Galileo’s Padua Workshop · Diluting Gravity &amp; Musical Ratios
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {benchTab === 'ramp-water'
              ? `d = ${tiltScale === 1 ? '' : tiltScale}t² · t = ${ramp.beatT.toFixed(1)} beats → ${ramp.distanceIn.toFixed(1)} in`
              : `${strState.intervalName} · Length ${strState.vibratingLengthFraction} → Pitch ${strState.frequencyRatioText}`}
          </div>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#E6E4DD] bg-[#F8F7F3] p-1 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Switch between Galileo ramp water clock and musical string ratios"
        >
          <button
            type="button"
            role="tab"
            aria-selected={benchTab === 'ramp-water'}
            onClick={() => setBenchTab('ramp-water')}
            className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              benchTab === 'ramp-water'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#1E2633] dark:text-zinc-50'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Ramp &amp; Water Clock
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={benchTab === 'lute-strings'}
            onClick={() => {
              setIsPlaying(false);
              setBenchTab('lute-strings');
            }}
            className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              benchTab === 'lute-strings'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#1E2633] dark:text-zinc-50'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Plucked String Ratios
          </button>
        </div>
      </div>

      {benchTab === 'ramp-water' ? (
        <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-start">
          {/* Left Interactive Stage: Inclined Ramp with Brass Chimes + Leaking Water Bucket Clock */}
          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <svg
              viewBox="0 0 368 192"
              className="mx-auto h-auto max-h-[252px] w-full select-none"
              role="img"
              aria-label="Galileo inclined ramp with chimes at 1, 4, 9, 16 units and leaking water-bucket timer"
            >
              {/* Wooden Ramp Support Triangle */}
              <polygon
                points={`${xStart},${yStart + 4} ${xEnd},${yEnd + 4} ${xStart},${yEnd + 4}`}
                className="fill-amber-900/10 dark:fill-amber-500/10 stroke-amber-800/40 dark:stroke-amber-400/30"
                strokeWidth={1.3}
              />
              {/* Grooved Cedar Rail */}
              <line
                x1={xStart}
                y1={yStart}
                x2={xEnd}
                y2={yEnd}
                stroke="#B45309"
                strokeWidth={5}
                strokeLinecap="round"
              />

              {/* Start marker (0″) positioned left of the rail top so it never overlaps the 1″ chime */}
              <circle cx={xStart} cy={yStart} r={3} fill="#71717A" />
              <text
                x={xStart - 7}
                y={yStart + 3}
                textAnchor="end"
                className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[9.5px] font-semibold"
              >
                0″
              </text>

              {/* Movable Brass Chimes spaced at t^2 (1, 4, 9, 16) */}
              {ramp.chimePositionsIn.map((posIn, idx) => {
                const beatNum = idx + 1;
                const f = posIn / ramp.maxDistanceIn;
                const cx = xStart + f * (xEnd - xStart);
                const cy = yStart + f * (yEnd - yStart);
                const rung = ramp.rungChimeBeats.includes(beatNum);
                return (
                  <g key={beatNum}>
                    <line
                      x1={cx}
                      y1={cy - 18}
                      x2={cx}
                      y2={cy + 3}
                      stroke={rung ? '#059669' : '#94A3B8'}
                      strokeWidth={rung ? 2.2 : 1.4}
                    />
                    <circle
                      cx={cx}
                      cy={cy - 20}
                      r={rung ? 5.5 : 4}
                      fill={rung ? '#059669' : '#CBD5E1'}
                    />
                    <text
                      x={cx}
                      y={cy - 28}
                      textAnchor="middle"
                      className={`font-mono text-[9.5px] font-bold tabular-nums ${
                        rung
                          ? 'fill-emerald-700 dark:fill-emerald-400'
                          : 'fill-zinc-500 dark:fill-zinc-400'
                      }`}
                    >
                      {posIn}″
                    </text>
                    <text
                      x={cx}
                      y={cy + 16}
                      textAnchor="middle"
                      className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[8.5px] tabular-nums"
                    >
                      t={beatNum}
                    </text>
                  </g>
                );
              })}

              {/* Rolling Bronze Sphere */}
              <circle
                cx={ballX}
                cy={ballY}
                r={7.5}
                fill="#D97706"
                stroke="#FEF3C7"
                strokeWidth={1.8}
              />

              {/* Right Column: Galileo's Leaking Water Bucket With Bottom Hole */}
              <g transform="translate(272, 12)">
                <text
                  x="42"
                  y="9"
                  textAnchor="middle"
                  className="fill-zinc-700 dark:fill-zinc-300 text-[9.5px] font-bold"
                >
                  Water Bucket Clock
                </text>
                {/* Upper Bucket */}
                <polygon
                  points="18,16 66,16 60,56 24,56"
                  className="fill-sky-500/20 stroke-zinc-600 dark:stroke-zinc-400"
                  strokeWidth={1.6}
                />
                <rect x="22" y="24" width="40" height="30" fill="#0284C7" opacity={0.45} rx="2" />
                {/* Spigot / Hole at bottom of bucket */}
                <rect x="39" y="56" width="6" height="7" fill="#52525B" />
                {/* Dripping Water Stream when t > 0 and < 4 or playing */}
                {(isPlaying || (ramp.beatT > 0 && ramp.beatT < 4)) && (
                  <line
                    x1="42"
                    y1="63"
                    x2="42"
                    y2={132 - cupFillH}
                    stroke="#0284C7"
                    strokeWidth={2.4}
                    strokeDasharray="4 3"
                  />
                )}

                {/* Lower Weighing Cup on Balance Platform */}
                <rect
                  x="23"
                  y="78"
                  width="38"
                  height={cupMaxH}
                  rx="3"
                  className="fill-white/60 dark:fill-zinc-900/60 stroke-zinc-600 dark:stroke-zinc-400"
                  strokeWidth={1.5}
                />
                {cupFillH > 0.5 && (
                  <rect
                    x="24.5"
                    y={78 + (cupMaxH - cupFillH)}
                    width="35"
                    height={cupFillH}
                    fill="#0284C7"
                    opacity={0.75}
                  />
                )}
                {/* Scale Platform */}
                <line x1="14" y1="136" x2="70" y2="136" stroke="#71717A" strokeWidth={2.5} />
                <text
                  x="42"
                  y="151"
                  textAnchor="middle"
                  className="fill-sky-700 dark:fill-sky-400 font-mono text-[10px] font-bold tabular-nums"
                >
                  {ramp.waterCollectedGrams.toFixed(0)} g water
                </text>
                <text
                  x="42"
                  y="163"
                  textAnchor="middle"
                  className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[9px] tabular-nums"
                >
                  ({ramp.beatT.toFixed(1)}× beat weight)
                </text>
              </g>

              {/* Bottom Odd-Number & Square Law Callout */}
              <text
                x="132"
                y="180"
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9px] font-semibold"
              >
                Chimes at 1², 2², 3², 4² ring on an exact steady beat!
              </text>
            </svg>
          </div>

          {/* Right Control & Concept Deck */}
          <div className="space-y-2.5">
            {/* Ramp Tilt Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { scale: 1 as const, label: 'Gentle (1,4,9,16″)' },
                  { scale: 2 as const, label: 'Medium (2,8,18,32″)' },
                  { scale: 3 as const, label: 'Steep (3,12,27,48″)' },
                ]
              ).map((opt) => (
                <button
                  key={opt.scale}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setTiltScale(opt.scale);
                  }}
                  className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                    tiltScale === opt.scale
                      ? 'border-amber-600 bg-amber-50 text-amber-950 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-100'
                      : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Playback & Beat Scrubber */}
            <div className="space-y-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (beatT >= 4) setBeatT(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-amber-700 transition-colors"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? 'Pause Roll' : 'Roll Ball'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setBeatT((prev) => (prev >= 4 ? 1 : Math.min(4, Math.floor(prev) + 1)));
                  }}
                  className="min-h-[38px] rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold whitespace-nowrap text-zinc-800 hover:bg-zinc-50 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-100"
                >
                  +1 Beat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setBeatT(0);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-zinc-600 hover:text-zinc-900 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <span className="font-mono whitespace-nowrap tabular-nums">
                  Beat t: {ramp.beatT.toFixed(1)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={4}
                  step={0.1}
                  value={beatT}
                  aria-label="Water clock beat t"
                  onChange={(e) => {
                    setIsPlaying(false);
                    setBeatT(Number(e.target.value));
                  }}
                  className="flex-1 accent-amber-600"
                />
              </label>
            </div>

            {/* Tappable 4-Beat Time-Squared & Odd-Number Ledger */}
            <div className="grid grid-cols-2 gap-1.5">
              {ramp.beatRows.map((row) => {
                const active = Math.abs(ramp.beatT - row.beat) < 0.25;
                const reached = ramp.beatT >= row.beat - 0.02;
                return (
                  <button
                    key={row.beat}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setBeatT(row.beat);
                    }}
                    className={`rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? 'border-amber-600 bg-amber-50/90 dark:border-amber-400 dark:bg-amber-950/40'
                        : reached
                          ? 'border-emerald-500/40 bg-emerald-50/40 dark:border-emerald-500/30 dark:bg-emerald-950/20'
                          : 'border-[#E6E4DD] bg-[#FAF9F6] dark:border-[#28303D] dark:bg-[#0D1117]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                      <span>t = {row.beat}s ({row.waterGrams}g)</span>
                      <span className="text-amber-700 dark:text-amber-400">
                        d = {row.totalDistanceIn} in
                      </span>
                    </div>
                    <div className="font-mono text-[10px] tabular-nums text-emerald-700 dark:text-emerald-400">
                      +{row.intervalGainIn} in this beat (odd {row.oddMultiplier})
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
          {/* Left Stage: Vibrating String & Hanging Brass Weight Diagram */}
          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 dark:border-[#28303D] dark:bg-[#0D1117]">
            <svg
              viewBox="0 0 364 156"
              className="mx-auto h-auto max-h-[235px] w-full"
              role="img"
              aria-label={`Galileo vibrating lute string stopped at ${strState.vibratingLengthFraction} length`}
            >
              {/* Soundboard Beam */}
              <rect
                x="22"
                y="74"
                width="278"
                height="12"
                rx="3"
                fill="#92400E"
                opacity={0.85}
              />
              {/* Left Nut */}
              <rect x="28" y="56" width="6" height="20" rx="1" fill="#52525B" />
              {/* Right Pulley */}
              <circle cx="298" cy="64" r="9" fill="#71717A" />

              {/* Movable Bridge at vibratingLengthFraction */}
              {(() => {
                const fullSpan = 260;
                const bridgeX = 34 + strState.lengthRatioNumeric * fullSpan;
                const amp = pluckPulse > 0 ? 13 : 7;
                const midX = (34 + bridgeX) / 2;
                return (
                  <>
                    {/* Active Vibrating Envelope */}
                    <path
                      d={`M 34 58 Q ${midX} ${58 - amp} ${bridgeX} 58`}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth={2.4}
                    />
                    <path
                      d={`M 34 58 Q ${midX} ${58 + amp} ${bridgeX} 58`}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth={1.6}
                      strokeDasharray="3 2"
                      opacity={0.7}
                    />
                    {/* Muted right remainder of string */}
                    <line
                      x1={bridgeX}
                      y1="58"
                      x2="298"
                      y2="58"
                      stroke="#94A3B8"
                      strokeWidth={1.8}
                    />
                    {/* Movable Fret Triangle */}
                    <polygon
                      points={`${bridgeX},58 ${bridgeX - 7},74 ${bridgeX + 7},74`}
                      fill="#059669"
                    />
                    <text
                      x={Math.max(108, midX)}
                      y="32"
                      textAnchor="middle"
                      className="fill-amber-700 dark:fill-amber-400 font-mono text-[10.5px] font-bold"
                    >
                      Vibrating Length = {strState.vibratingLengthFraction} · {strState.resultingFreqHz} Hz
                    </text>
                  </>
                );
              })()}

              {/* Hanging Brass Weight Over Pulley */}
              <line x1="307" y1="64" x2="307" y2="98" stroke="#71717A" strokeWidth={1.8} />
              <rect x="292" y="98" width="30" height="28" rx="4" fill="#D97706" />
              <text
                x="307"
                y="116"
                textAnchor="middle"
                className="fill-white font-mono text-[9.5px] font-bold"
              >
                {strState.tensionWeightMultipleForSamePitch}×W
              </text>
              <text
                x="182"
                y="142"
                textAnchor="middle"
                className="fill-zinc-600 dark:fill-zinc-400 text-[10px] font-medium"
              >
                Frequency Ratio {strState.frequencyRatioText} · Or hang {strState.tensionWeightMultipleForSamePitch}× weight at full length!
              </text>
            </svg>
          </div>

          {/* Right Control & Musical Ratio Deck */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'unison' as const, label: 'Open (1/1)' },
                  { id: 'fourth' as const, label: 'Fourth (3/4)' },
                  { id: 'fifth' as const, label: 'Fifth (2/3)' },
                  { id: 'octave' as const, label: 'Octave (1/2)' },
                ]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIntervalId(item.id);
                    setPluckPulse((c) => c + 1);
                  }}
                  className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    intervalId === item.id
                      ? 'border-amber-600 bg-amber-50 text-amber-950 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-100'
                      : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 dark:border-[#28303D] dark:bg-[#0D1117]">
              <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                {strState.musicalInsight}
              </p>
              <button
                type="button"
                onClick={() => setPluckPulse((c) => c + 1)}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-amber-700 transition-colors"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Pluck String
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const GalileoParabolaBench: React.FC<{ config: PhysicsGalileoLabConfig }> = ({ config }) => {
  const [vxStep, setVxStep] = useState<number>(config.initialHorizontalStep ?? 2);
  const [tBeat, setTBeat] = useState<number>(config.initialBeat ?? 3);
  const [showAristotleMyth, setShowAristotleMyth] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const elapsedMs = now - last;
      if (elapsedMs >= 42) {
        const dt = Math.min(0.1, elapsedMs / 1000);
        last = now;
        setTBeat((prev) => {
          const next = prev + dt * 1.15;
          if (next >= 4) {
            setIsPlaying(false);
            return 4;
          }
          return Number(next.toFixed(2));
        });
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const sim = evaluateGalileoParabola(tBeat, vxStep, 1);

  // Plot space: x in [0, 12], yDrop in [0, 16] (yDrop goes DOWNWARD from table top!)
  const left = 54;
  const right = 344;
  const top = 32;
  const bottom = 198;
  const w = right - left;
  const h = bottom - top;

  const toX = (x: number) => left + (x / 12) * w;
  const toY = (yDrop: number) => top + (yDrop / 16) * h;

  const curvePts = sim.smoothCurve
    .map((p) => `${toX(p.xHoriz).toFixed(1)},${toY(p.yDrop).toFixed(1)}`)
    .join(' ');
  const aristotlePts = sim.aristotleMythPath
    .map((p) => `${toX(p.xHoriz).toFixed(1)},${toY(p.yDrop).toFixed(1)}`)
    .join(' ');

  const ballSvgX = toX(sim.currentX);
  const ballSvgY = toY(sim.currentDropY);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="physics-galileo-parabola-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Galileo’s Two-Motion Breakthrough · Steady Coasting + Time-Squared Fall
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            x = {vxStep}t · y_drop = t² → Parabola {sim.equationText}
          </div>
        </div>

        <button
          type="button"
          aria-pressed={showAristotleMyth}
          onClick={() => setShowAristotleMyth((s) => !s)}
          className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
            showAristotleMyth
              ? 'border-red-500/60 bg-red-50 text-red-900 dark:border-red-400/50 dark:bg-red-950/30 dark:text-red-200'
              : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
          }`}
        >
          {showAristotleMyth ? 'Hide Aristotle Myth' : 'Compare Aristotle Myth'}
        </button>
      </div>

      <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-start">
        {/* Left Stage: Parabola SVG */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 368 222"
            className="mx-auto h-auto max-h-[252px] w-full select-none"
            role="img"
            aria-label="Galileo compound parabola showing equal horizontal steps and 1, 4, 9, 16 vertical drop steps"
          >
            {/* Workshop Table Ledge at left */}
            <rect x="10" y={top - 4} width={left - 10} height="8" rx="2" fill="#92400E" />

            {/* Grid lines for horizontal equal steps and vertical t^2 steps (1, 4, 9, 16) */}
            {[0, 2, 4, 6, 8, 10, 12].map((x) => (
              <g key={`gx-${x}`}>
                <line
                  x1={toX(x)}
                  y1={top}
                  x2={toX(x)}
                  y2={bottom}
                  className="stroke-zinc-200 dark:stroke-zinc-800"
                  strokeWidth={x === 0 ? 1.8 : 1}
                />
                <text
                  x={toX(x)}
                  y={top - 10}
                  textAnchor="middle"
                  className="fill-blue-700 dark:fill-blue-400 font-mono text-[9.5px] font-semibold tabular-nums"
                >
                  {x}″
                </text>
              </g>
            ))}

            {[0, 1, 4, 9, 16].map((yd) => (
              <g key={`gy-${yd}`}>
                <line
                  x1={left}
                  y1={toY(yd)}
                  x2={right}
                  y2={toY(yd)}
                  className="stroke-zinc-200 dark:stroke-zinc-800"
                  strokeWidth={yd === 0 ? 1.8 : 1}
                />
                <text
                  x={left - 7}
                  y={toY(yd) + 3.5}
                  textAnchor="end"
                  className="fill-amber-700 dark:fill-amber-400 font-mono text-[9.5px] font-bold tabular-nums"
                >
                  {yd}″
                </text>
              </g>
            ))}

            {/* Aristotle's Broken Straight-Then-Drop Path */}
            {showAristotleMyth && (
              <g>
                <polyline
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  points={aristotlePts}
                />
                <text
                  x={Math.max(left + 148, toX(sim.aristotleMythPath[1].xHoriz) - 4)}
                  y={top + 20}
                  textAnchor="end"
                  className="fill-red-600 dark:fill-red-400 text-[9.5px] font-semibold"
                >
                  Aristotle’s Myth (straight, then cliff-drop)
                </text>
              </g>
            )}

            {/* Galileo's True Parabolic Trajectory */}
            <polyline
              fill="none"
              stroke="#2563EB"
              strokeWidth={3}
              strokeLinecap="round"
              points={curvePts}
            />

            {/* Integer-Beat Snapshots + Projected Horizontal & Vertical Shadow Dots */}
            {sim.beatSnapshots.map((snap) => (
              <g key={snap.t}>
                {/* Top horizontal coasting shadow (equal spacing!) */}
                <circle cx={toX(snap.xHoriz)} cy={top} r={3.2} fill="#2563EB" />
                {/* Left vertical fall shadow (1, 4, 9, 16!) */}
                <circle cx={left} cy={toY(snap.yDrop)} r={3.2} fill="#D97706" />
                {/* Point on parabola */}
                <circle
                  cx={toX(snap.xHoriz)}
                  cy={toY(snap.yDrop)}
                  r={3.6}
                  fill="#1D4ED8"
                />
              </g>
            ))}

            {/* Dashed Projection Crosshairs for Current Ball */}
            <line
              x1={ballSvgX}
              y1={top}
              x2={ballSvgX}
              y2={ballSvgY}
              stroke="#2563EB"
              strokeWidth={1.3}
              strokeDasharray="3 3"
            />
            <line
              x1={left}
              y1={ballSvgY}
              x2={ballSvgX}
              y2={ballSvgY}
              stroke="#D97706"
              strokeWidth={1.3}
              strokeDasharray="3 3"
            />

            {/* Active Bronze Sphere */}
            <circle
              cx={ballSvgX}
              cy={ballSvgY}
              r={6.8}
              fill="#D97706"
              stroke="#FFFFFF"
              strokeWidth={2}
            />

            <text
              x={(left + right) / 2}
              y={214}
              textAnchor="middle"
              className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[10px] font-semibold tabular-nums"
            >
              Beat t = {sim.tBeat.toFixed(1)} · x = {sim.currentX}″ (steady) · drop ={' '}
              {sim.currentDropY}″ (t²)
            </text>
          </svg>
        </div>

        {/* Right Control & Coordinate Ledger Deck */}
        <div className="space-y-2.5">
          {/* Horizontal Launch Speed Selector */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Horizontal Coasting Speed (Inertia):
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[1, 2, 3].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setVxStep(speed);
                  }}
                  className={`min-h-[36px] rounded-lg border px-2 py-1 font-mono text-xs font-semibold whitespace-nowrap transition-colors ${
                    vxStep === speed
                      ? 'border-blue-600 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-100'
                      : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                  }`}
                >
                  {speed} in/beat
                </button>
              ))}
            </div>
          </div>

          {/* Playback & Beat Scrubber */}
          <div className="space-y-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (tBeat >= 4) setTBeat(0);
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-700 transition-colors"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? 'Pause' : 'Launch Ball'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setTBeat((prev) => (prev >= 4 ? 1 : Math.min(4, Math.floor(prev) + 1)));
                }}
                className="min-h-[38px] rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 font-mono text-xs font-semibold whitespace-nowrap text-zinc-800 hover:bg-zinc-50 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-100"
              >
                +1 Beat
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setTBeat(0);
                }}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-zinc-600 hover:text-zinc-900 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="font-mono whitespace-nowrap tabular-nums">
                Beat t: {sim.tBeat.toFixed(1)}
              </span>
              <input
                type="range"
                min={0}
                max={4}
                step={0.1}
                value={tBeat}
                aria-label="Flight beat t"
                onChange={(e) => {
                  setIsPlaying(false);
                  setTBeat(Number(e.target.value));
                }}
                className="flex-1 accent-blue-600"
              />
            </label>
          </div>

          {/* Tappable Coordinate Pairs (x = v_x t, y_drop = t^2) */}
          <div className="grid grid-cols-2 gap-1.5">
            {sim.beatSnapshots.slice(1).map((snap) => (
              <button
                key={snap.t}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setTBeat(snap.t);
                }}
                className={`rounded-xl border px-2.5 py-1.5 text-left font-mono text-[11px] tabular-nums transition-colors ${
                  Math.abs(sim.tBeat - snap.t) < 0.25
                    ? 'border-blue-600 bg-blue-50/90 text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-100'
                    : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                }`}
              >
                <div className="font-bold">Beat t = {snap.t}</div>
                <div className="text-[10.5px] text-zinc-600 dark:text-zinc-400">
                  x = {snap.xHoriz}″ · drop = {snap.yDrop}″
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
