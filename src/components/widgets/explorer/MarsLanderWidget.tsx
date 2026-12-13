import React, { useEffect, useState } from 'react';
import { Minus, Play, Plus, RotateCcw } from 'lucide-react';
import type { MarsLanderConfig } from '../../../types/curriculum';
import { simulateMarsDescent } from '../../../engine/explorerSimulations';

interface MarsLanderWidgetProps {
  config: MarsLanderConfig;
  accentColor: string;
}

export const MarsLanderWidget: React.FC<MarsLanderWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [thrustN, setThrustN] = useState(config.initialThrust);
  const [burnAltM, setBurnAltM] = useState(config.initialBurnAltitude);
  const [animStep, setAnimStep] = useState<number | null>(null);

  const sim = simulateMarsDescent(thrustN, burnAltM);

  useEffect(() => {
    if (animStep === null) return;
    if (animStep >= sim.points.length - 1) return;
    const timer = window.setTimeout(() => {
      setAnimStep((s) => (s === null ? null : Math.min(sim.points.length - 1, s + 1)));
    }, 55);
    return () => window.clearTimeout(timer);
  }, [animStep, sim.points.length]);

  const activePoint =
    animStep !== null
      ? sim.points[Math.min(animStep, sim.points.length - 1)]
      : sim.points[sim.points.length - 1];

  const isFinished = animStep === null || animStep >= sim.points.length - 1;

  // Map altitude (0..320m) to SVG y (170..26)
  const altToY = (alt: number) => 170 - (Math.max(0, Math.min(320, alt)) / 320) * 142;
  const burnLineY = altToY(burnAltM);
  const landerY = altToY(activePoint.altitudeM);

  const triggerLaunch = () => setAnimStep(0);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="mars-lander-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mission Toy · Mars Retro-Thruster Descent
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {isFinished
              ? sim.outcome === 'soft-landing'
                ? `Soft Touchdown! (${sim.touchdownSpeedMs.toFixed(1)} m/s)`
                : sim.outcome === 'floated-away'
                  ? 'Floated Back to Space!'
                  : `Hard Crash! (${sim.touchdownSpeedMs.toFixed(1)} m/s)`
              : `Descending: ${Math.round(activePoint.altitudeM)} m`}
          </div>
        </div>

        <button
          type="button"
          onClick={triggerLaunch}
          style={{ backgroundColor: accentColor }}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-92"
        >
          {animStep === null ? <Play className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
          <span>{animStep === null ? 'Test Descent' : 'Replay Drop'}</span>
        </button>
      </div>

      {/* Mars Descent Visual */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 205"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Mars lander simulation with ${thrustN} Newtons thrust firing below ${burnAltM} meters, outcome ${sim.outcome}`}
        >
          {/* Left column: Visual Mars Drop Zone */}
          <rect x="20" y="16" width="180" height="174" rx="12" fill="#1E1B2E" />
          {/* Mars ground */}
          <path d="M 20 172 Q 110 164 200 172 L 200 190 L 20 190 Z" fill="#C2410C" />
          {/* Burn altitude line */}
          <line
            x1="28"
            y1={burnLineY}
            x2="192"
            y2={burnLineY}
            stroke="#FBBF24"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="188" y={burnLineY - 4} textAnchor="end" className="fill-amber-300 font-mono text-[9px]">
            Burn @ {burnAltM}m
          </text>

          {/* Lander craft */}
          <g transform={`translate(110, ${landerY})`}>
            {/* Thruster flame */}
            {activePoint.burning && (
              <polygon points="-7,8 7,8 0,24" fill="#F59E0B" />
            )}
            {/* Legs */}
            <line x1="-10" y1="6" x2="-15" y2="12" stroke="#E2E8F0" strokeWidth="2" />
            <line x1="10" y1="6" x2="15" y2="12" stroke="#E2E8F0" strokeWidth="2" />
            {/* Capsule */}
            <polygon points="-11,6 11,6 7,-8 -7,-8" fill="#F8FAFC" stroke={accentColor} strokeWidth="1.8" />
          </g>

          {/* Force Vector Readout Panel on Right */}
          <text x="224" y="34" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">
            Force Tug-of-War (1,000 kg Lander)
          </text>

          {/* Gravity vs Thrust Bars */}
          <text x="224" y="60" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
            Mars Gravity (down): 3,720 N
          </text>
          <rect x="224" y="68" width={Math.round((3720 / 12000) * 260)} height="12" rx="6" fill="#E11D48" />

          <text x="224" y="102" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
            Retro-Thrust (up): {thrustN.toLocaleString('en-US')} N
          </text>
          <rect x="224" y="110" width={Math.round((thrustN / 12000) * 260)} height="12" rx="6" fill={accentColor} />

          <text
            x="224"
            y="146"
            className="fill-zinc-900 font-mono text-[11px] font-bold dark:fill-zinc-100"
          >
            Net Force while burning:{' '}
            {sim.netForceDuringBurnN >= 0 ? '+' : ''}
            {Math.round(sim.netForceDuringBurnN).toLocaleString('en-US')} N{' '}
            {sim.netForceDuringBurnN > 0 ? '(braking ↑)' : '(still speeding up ↓)'}
          </text>

          <text
            x="224"
            y="170"
            className={`font-mono text-[11px] font-bold ${
              sim.outcome === 'soft-landing'
                ? 'fill-emerald-700 dark:fill-emerald-400'
                : 'fill-rose-600 dark:fill-rose-400'
            }`}
          >
            Safe Target: ≤ 5.5 m/s · Yours: {sim.touchdownSpeedMs.toFixed(1)} m/s
          </text>
        </svg>
      </div>

      <p className="mt-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {sim.summary}
      </p>

      {/* Dual Touch-Friendly +/- Controls */}
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Decrease thruster force"
            onClick={() => {
              setThrustN((v) => Math.max(2000, v - 400));
              setAnimStep(null);
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Minus className="h-4 w-4" />
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
              <span>Upward Thrust</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                {thrustN.toLocaleString('en-US')} N
              </span>
            </div>
            <input
              type="range"
              min={2000}
              max={11000}
              step={200}
              value={thrustN}
              aria-label="Upward thruster force in Newtons"
              onChange={(e) => {
                setThrustN(Number(e.target.value));
                setAnimStep(null);
              }}
              className="mt-1 w-full accent-violet-600"
            />
          </div>
          <button
            type="button"
            aria-label="Increase thruster force"
            onClick={() => {
              setThrustN((v) => Math.min(11000, v + 400));
              setAnimStep(null);
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Decrease burn start altitude"
            onClick={() => {
              setBurnAltM((v) => Math.max(40, v - 20));
              setAnimStep(null);
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Minus className="h-4 w-4" />
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
              <span>Start Thrusters At Altitude</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                {burnAltM} m
              </span>
            </div>
            <input
              type="range"
              min={40}
              max={280}
              step={10}
              value={burnAltM}
              aria-label="Retro-burn start altitude in meters"
              onChange={(e) => {
                setBurnAltM(Number(e.target.value));
                setAnimStep(null);
              }}
              className="mt-1 w-full accent-violet-600"
            />
          </div>
          <button
            type="button"
            aria-label="Increase burn start altitude"
            onClick={() => {
              setBurnAltM((v) => Math.min(280, v + 20));
              setAnimStep(null);
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
