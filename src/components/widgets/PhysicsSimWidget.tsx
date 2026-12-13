import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { PhysicsSimConfig } from '../../types/curriculum';
import {
  circularOrbitSpeed,
  escapeSpeed,
  simulateNewtonCannonball,
} from '../../engine/simulations';

interface PhysicsSimWidgetProps {
  config: PhysicsSimConfig;
  accentColor: string;
}

const CX = 250;
const CY = 155;
const EARTH_PX = 54;

export const PhysicsSimWidget: React.FC<PhysicsSimWidgetProps> = ({ config, accentColor }) => {
  const [velocity, setVelocity] = useState(config.initialVelocity);
  const [playing, setPlaying] = useState(true);
  const [pointIdx, setPointIdx] = useState(0);

  const vCirc = circularOrbitSpeed(config.altitudeKm);
  const vEsc = escapeSpeed(config.altitudeKm);

  const sim = useMemo(
    () => simulateNewtonCannonball(velocity, config.altitudeKm, 360),
    [velocity, config.altitudeKm]
  );

  // Reset projectile animation cleanly when velocity changes
  useEffect(() => {
    setPointIdx(0);
  }, [velocity]);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setPointIdx((prev) => {
        if (prev + 2 >= sim.points.length) {
          return sim.crashed || sim.regime === 'escape' ? 0 : (prev + 2) % sim.points.length;
        }
        return prev + 2;
      });
    }, 32);
    return () => window.clearInterval(interval);
  }, [playing, sim.points.length, sim.crashed, sim.regime]);

  // Visually exaggerate altitude above Earth's surface (r > 1) slightly so 400 km low-Earth arcs read unmistakably
  const toCanvas = (p: { x: number; y: number }) => {
    const r = Math.hypot(p.x, p.y);
    const visualR = r <= 1 ? r : 1 + (r - 1) * 2.4;
    const scale = r > 0 ? visualR / r : 1;
    return {
      sx: CX + p.x * scale * EARTH_PX,
      sy: CY - p.y * scale * EARTH_PX,
    };
  };

  const pathD = useMemo(() => {
    return sim.points
      .map((p, i) => {
        const { sx, sy } = toCanvas(p);
        return `${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
      })
      .join(' ');
  }, [sim.points]);

  const activePoint = sim.points[Math.min(pointIdx, sim.points.length - 1)] ?? sim.points[0];
  const nextPoint = sim.points[Math.min(pointIdx + 1, sim.points.length - 1)] ?? activePoint;
  const activeCanvas = toCanvas(activePoint);
  const nextCanvas = toCanvas(nextPoint);
  const satX = activeCanvas.sx;
  const satY = activeCanvas.sy;

  const lastCanvas = toCanvas(sim.points[sim.points.length - 1] ?? activePoint);
  const launchR = EARTH_PX * (1 + (config.altitudeKm / 6371) * 2.4);

  // Tangent velocity vector direction
  const dx = nextCanvas.sx - activeCanvas.sx;
  const dy = nextCanvas.sy - activeCanvas.sy;
  const dLen = Math.hypot(dx, dy) || 1;
  const vxEnd = satX + (dx / dLen) * 30;
  const vyEnd = satY + (dy / dLen) * 30;

  // Inward gravity vector direction
  const gx = CX - satX;
  const gy = CY - satY;
  const gLen = Math.hypot(gx, gy) || 1;
  const gxEnd = satX + (gx / gLen) * 24;
  const gyEnd = satY + (gy / gLen) * 24;

  const regimeLabel: Record<typeof sim.regime, string> = {
    suborbital: 'Suborbital (Impacts Earth)',
    circular: 'Circular Orbit (Perpetual Free Fall)',
    elliptical: 'Elliptical Orbit',
    escape: 'Hyperbolic Escape Trajectory',
  };

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="physics-sim-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            Newton’s Cannonball Lab
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="font-medium text-violet-700 dark:text-violet-300">
            {regimeLabel[sim.regime]}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: '5.5 km/s', val: 5.5 },
            { label: '7.67 Orbit', val: 7.67 },
            { label: '9.3 Ellipse', val: 9.3 },
            { label: '11.2 Escape', val: 11.2 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setVelocity(preset.val)}
              className={`rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                Math.abs(velocity - preset.val) < 0.08
                  ? 'border-violet-600 bg-violet-600 text-white'
                  : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#0E1117] dark:text-zinc-300 dark:hover:border-zinc-500'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orbital Canvas SVG */}
      <div className="overflow-hidden rounded-lg border border-[#242B37] bg-[#0B1020]">
        <svg
          viewBox="0 0 500 310"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Newton's Cannonball orbit simulator at launch speed ${velocity.toFixed(2)} kilometers per second, regime: ${regimeLabel[sim.regime]}`}
        >
          {/* Subtle starfield dots */}
          {[
            [42, 34], [96, 68], [148, 28], [392, 46], [448, 86],
            [416, 260], [64, 244], [122, 276], [344, 282], [462, 198],
          ].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="1.2" fill="#94A3B8" opacity="0.5" />
          ))}

          {/* Reference circular orbit guide */}
          <circle
            cx={CX}
            cy={CY}
            r={launchR}
            fill="none"
            stroke="#334155"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />

          {/* Earth */}
          <circle cx={CX} cy={CY} r={EARTH_PX} fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.8" />
          <path
            d={`M ${CX - 28} ${CY - 14} Q ${CX - 10} ${CY - 28} ${CX + 12} ${CY - 12} Q ${CX + 26} ${CY + 6} ${CX + 6} ${CY + 24} Q ${CX - 16} ${CY + 16} ${CX - 28} ${CY - 14} Z`}
            fill="#15803D"
            opacity="0.72"
          />
          <text
            x={CX}
            y={CY + 4}
            textAnchor="middle"
            className="fill-white/90 font-mono text-[10px] font-semibold"
          >
            Earth
          </text>

          {/* Mountain / Launch tower at north pole */}
          <path
            d={`M ${CX - 7} ${CY - EARTH_PX} L ${CX} ${CY - launchR} L ${CX + 7} ${CY - EARTH_PX} Z`}
            fill="#94A3B8"
          />

          {/* Simulated RK4 trajectory */}
          <path
            d={pathD}
            fill="none"
            stroke={sim.crashed ? '#F59E0B' : '#A78BFA'}
            strokeWidth="2.6"
            strokeDasharray={sim.crashed ? '5 3' : undefined}
          />

          {/* Impact marker for suborbital trajectories */}
          {sim.crashed && (
            <circle
              cx={lastCanvas.sx}
              cy={lastCanvas.sy}
              r="4.5"
              fill="#F59E0B"
              stroke="#FEF3C7"
              strokeWidth="1.5"
            />
          )}

          {/* Vectors on satellite */}
          {config.showVectors && (
            <>
              {/* Velocity tangent vector */}
              <line
                x1={satX}
                y1={satY}
                x2={vxEnd}
                y2={vyEnd}
                stroke="#34D399"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Gravity inward vector */}
              <line
                x1={satX}
                y1={satY}
                x2={gxEnd}
                y2={gyEnd}
                stroke="#F43F5E"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Moving cannonball / satellite */}
          <circle cx={satX} cy={satY} r="5.5" fill="#FAF9F6" stroke={accentColor} strokeWidth="2.2" />

          {/* Legend */}
          <g transform="translate(14, 286)">
            <line x1="0" y1="0" x2="14" y2="0" stroke="#34D399" strokeWidth="2.2" />
            <text x="20" y="3.5" className="fill-slate-300 font-mono text-[10px]">
              Velocity (tangent)
            </text>
            <line x1="138" y1="0" x2="152" y2="0" stroke="#F43F5E" strokeWidth="2.2" />
            <text x="158" y="3.5" className="fill-slate-300 font-mono text-[10px]">
              Gravity (inward)
            </text>
          </g>
        </svg>
      </div>

      {/* Readouts */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Launch Speed</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {velocity.toFixed(2)} km/s
          </div>
        </div>
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Circular Speed</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {vCirc.toFixed(2)} km/s
          </div>
        </div>
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Escape Speed</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {vEsc.toFixed(2)} km/s
          </div>
        </div>
      </div>

      {/* Velocity Slider & Playback */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="orbit-v-slider" className="font-medium text-zinc-700 dark:text-zinc-300">
              Horizontal Launch Velocity (at {config.altitudeKm} km altitude)
            </label>
            <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {velocity.toFixed(2)} km/s
            </span>
          </div>
          <input
            id="orbit-v-slider"
            type="range"
            min={3.5}
            max={12.0}
            step={0.05}
            value={velocity}
            onChange={(e) => setVelocity(parseFloat(e.target.value))}
            style={{ '--slider-accent': accentColor } as React.CSSProperties}
            className="odyssey-slider w-full"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            style={{ backgroundColor: accentColor }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Launch'}
          </button>
          <button
            type="button"
            onClick={() => setPointIdx(0)}
            aria-label="Restart satellite launch"
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
