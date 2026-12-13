import React, { useState } from 'react';
import { PhysicsMotionGraphConfig } from '../../../types/curriculum';
import {
  evaluateKinematics1D,
  evaluateFreeFall,
  evaluateRelativeVelocity,
} from '../../../engine/physicsCourseSimulations';
import { Compass, RotateCcw, Wind, Ruler } from 'lucide-react';

interface Props {
  config: PhysicsMotionGraphConfig;
}

export const PhysicsMotionGraphWidget: React.FC<Props> = ({ config }) => {
  const [v0, setV0] = useState<number>(config.initialV0 ?? 2);
  const [accel, setAccel] = useState<number>(config.initialAccel ?? 1);
  const [timeS, setTimeS] = useState<number>(2);
  const [frameSpeed, setFrameSpeed] = useState<number>(config.initialFrameSpeed ?? 0);
  const [airDrag, setAirDrag] = useState<boolean>(false);
  const [dropHeightM, setDropHeightM] = useState<number>(20);
  const [rulerTickCm, setRulerTickCm] = useState<1 | 0.1>(1);
  const [trueLengthCm] = useState<number>(12.4);

  const handleReset = () => {
    setV0(config.initialV0 ?? 2);
    setAccel(config.initialAccel ?? 1);
    setTimeS(2);
    setFrameSpeed(config.initialFrameSpeed ?? 0);
    setAirDrag(false);
    setDropHeightM(20);
  };

  if (config.mode === 'units-uncertainty') {
    const reported = rulerTickCm === 1 ? '12 ± 0.5 cm' : '12.4 ± 0.05 cm';
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-motion-graph"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Ruler className="h-4 w-4" /> Measurement Precision &amp; Uncertainty Lab
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setRulerTickCm(1)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${rulerTickCm === 1 ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-[#212836] dark:text-slate-300'}`}
            >
              1 cm ticks
            </button>
            <button
              type="button"
              onClick={() => setRulerTickCm(0.1)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${rulerTickCm === 0.1 ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-[#212836] dark:text-slate-300'}`}
            >
              0.1 cm (mm) ticks
            </button>
          </div>
        </div>

        <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
          <svg viewBox="0 0 380 86" className="h-20 w-full" role="img" aria-label="Ruler measuring a metal rod">
            <rect x="20" y="14" width={trueLengthCm * 24} height="18" rx="4" fill="#7C3AED" />
            <text x={20 + (trueLengthCm * 24) / 2} y="27" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
              Metal Sample Rod
            </text>
            <rect x="20" y="40" width="340" height="32" rx="3" fill="#FDE68A" stroke="#D97706" />
            {Array.from({ length: 15 }, (_, cm) => (
              <g key={cm}>
                <line x1={20 + cm * 24} y1="40" x2={20 + cm * 24} y2="54" stroke="#78350F" strokeWidth="1.5" />
                <text x={20 + cm * 24} y="66" textAnchor="middle" className="fill-amber-950 text-[9px] font-mono">
                  {cm}
                </text>
                {rulerTickCm === 0.1 &&
                  cm < 14 &&
                  Array.from({ length: 9 }, (_, mm) => (
                    <line
                      key={mm}
                      x1={20 + cm * 24 + (mm + 1) * 2.4}
                      y1="40"
                      x2={20 + cm * 24 + (mm + 1) * 2.4}
                      y2="47"
                      stroke="#92400E"
                      strokeWidth="0.7"
                    />
                  ))}
              </g>
            ))}
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-center font-mono text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="text-[10px] uppercase text-slate-500">Honest Reading</div>
            <div className="mt-0.5 text-base font-bold text-violet-700 dark:text-violet-300">{reported}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="text-[10px] uppercase text-slate-500">Relative Uncertainty</div>
            <div className="mt-0.5 text-base font-bold text-emerald-700 dark:text-emerald-300">
              {rulerTickCm === 1 ? '±4.2%' : '±0.4%'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (config.mode === 'reference-frames') {
    const rel = evaluateRelativeVelocity(v0, frameSpeed);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-motion-graph"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Compass className="h-4 w-4" /> Reference Frame Velocity Lab
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-[#212836] dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="mb-3 grid gap-3 sm:grid-cols-2 text-xs">
          <div>
            <div className="mb-1 flex justify-between">
              <label htmlFor="rf-obj">Train Speed (ground frame)</label>
              <span className="font-mono font-bold text-violet-700 dark:text-violet-300">{v0} m/s</span>
            </div>
            <input
              id="rf-obj"
              type="range"
              min={-10}
              max={20}
              step={1}
              value={v0}
              onChange={(e) => setV0(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between">
              <label htmlFor="rf-obs">Observer Car Speed (ground frame)</label>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{frameSpeed} m/s</span>
            </div>
            <input
              id="rf-obs"
              type="range"
              min={-10}
              max={20}
              step={1}
              value={frameSpeed}
              onChange={(e) => setFrameSpeed(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-center font-mono text-white dark:border-[#2C3546]">
          <div className="text-[11px] uppercase text-slate-400">v_relative = v_train − v_observer</div>
          <div className="mt-1 text-2xl font-bold text-emerald-300">
            {rel.vRelativeMs >= 0 ? '+' : ''}{rel.vRelativeMs} m/s
          </div>
          <div className="mt-1 text-xs text-slate-300">{rel.directionLabel}</div>
        </div>
      </div>
    );
  }

  if (config.mode === 'free-fall') {
    const heavy = evaluateFreeFall(dropHeightM, timeS, airDrag, 5.0);
    const light = evaluateFreeFall(dropHeightM, timeS, airDrag, 0.2);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-motion-graph"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Wind className="h-4 w-4" /> Free Fall &amp; Air-Resistance Assumption Lab
          </div>
          <button
            type="button"
            onClick={() => setAirDrag((d) => !d)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              airDrag
                ? 'border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200'
            }`}
          >
            {airDrag ? 'Air Drag: ON (Real Air)' : 'Assumption: Vacuum (No Drag)'}
          </button>
        </div>

        <div className="mb-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <svg viewBox="0 0 200 150" className="h-36 w-full" role="img" aria-label="Heavy ball and light ball falling side by side">
              <line x1="20" y1="138" x2="180" y2="138" stroke="#64748B" strokeWidth="3" />
              <circle cx="68" cy={138 - (heavy.yM / dropHeightM) * 116} r="10" fill="#7C3AED" />
              <text x="68" y="16" textAnchor="middle" className="fill-violet-700 dark:fill-violet-300 text-[10px] font-mono font-bold">5 kg</text>
              <circle cx="132" cy={138 - (light.yM / dropHeightM) * 116} r="7" fill="#F59E0B" />
              <text x="132" y="16" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">0.2 kg</text>
            </svg>
          </div>
          <div className="space-y-2.5 text-xs">
            <div>
              <div className="mb-1 flex justify-between">
                <label htmlFor="ff-time">Elapsed Time (t)</label>
                <span className="font-mono font-bold">{timeS.toFixed(2)} s</span>
              </div>
              <input
                id="ff-time"
                type="range"
                min={0}
                max={2.4}
                step={0.05}
                value={timeS}
                onChange={(e) => setTimeS(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono dark:border-[#2C3546] dark:bg-[#0E1117]">
              <div>5.0 kg: y = {heavy.yM.toFixed(1)} m, v = {heavy.vDownMs.toFixed(1)} m/s</div>
              <div className="mt-1">0.2 kg: y = {light.yM.toFixed(1)} m, v = {light.vDownMs.toFixed(1)} m/s</div>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {airDrag
                ? 'With air resistance turned ON, drag slows the lighter 0.2 kg ball far more strongly than the 5 kg sphere.'
                : 'In vacuum (no air drag), both masses accelerate at exactly g = 9.8 m/s² and fall side-by-side!'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Default mode: 'motion-graphs' (synchronized x(t), v(t), track, equation)
  const pt = evaluateKinematics1D(0, v0, accel, timeS);
  const displacementArea = Number((v0 * timeS + 0.5 * accel * timeS * timeS).toFixed(2));
  const mapT = (sec: number) => 30 + (sec / 5) * 150;
  const mapV = (vel: number) => 62 - Math.max(-8, Math.min(8, vel)) * 5.5;
  const mapX = (pos: number) => 86 - Math.max(-15, Math.min(35, pos)) * 1.9;

  const vPts = [0, 1, 2, 3, 4, 5]
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${mapT(s)} ${mapV(v0 + accel * s)}`)
    .join(' ');
  const xPts = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${mapT(s)} ${mapX(v0 * s + 0.5 * accel * s * s)}`)
    .join(' ');

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-motion-graph"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Compass className="h-4 w-4" /> Synchronized x(t) &amp; v(t) Motion Lab
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-[#212836] dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="mb-3 grid gap-2.5 sm:grid-cols-3 text-xs">
        <div>
          <div className="mb-1 flex justify-between">
            <label htmlFor="mg-v0">Initial v₀</label>
            <span className="font-mono font-bold">{v0} m/s</span>
          </div>
          <input id="mg-v0" type="range" min={-4} max={6} step={1} value={v0} onChange={(e) => setV0(Number(e.target.value))} className="w-full accent-violet-600" />
        </div>
        <div>
          <div className="mb-1 flex justify-between">
            <label htmlFor="mg-a">Accel a</label>
            <span className="font-mono font-bold">{accel} m/s²</span>
          </div>
          <input id="mg-a" type="range" min={-2} max={3} step={0.5} value={accel} onChange={(e) => setAccel(Number(e.target.value))} className="w-full accent-rose-600" />
        </div>
        <div>
          <div className="mb-1 flex justify-between">
            <label htmlFor="mg-t">Probe t</label>
            <span className="font-mono font-bold">{timeS.toFixed(1)} s</span>
          </div>
          <input id="mg-t" type="range" min={0} max={5} step={0.5} value={timeS} onChange={(e) => setTimeS(Number(e.target.value))} className="w-full accent-emerald-600" />
        </div>
      </div>

      <div className="mb-3 grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-lg bg-slate-900 p-2.5 text-white">
          <div className="mb-1 text-[10px] font-semibold uppercase text-slate-400">Position x(t) · Slope = v</div>
          <svg viewBox="0 0 200 112" className="h-28 w-full">
            <line x1="28" y1="86" x2="185" y2="86" stroke="#475569" />
            <line x1="30" y1="12" x2="30" y2="104" stroke="#475569" />
            <path d={xPts} fill="none" stroke="#A78BFA" strokeWidth="2.5" />
            <circle cx={mapT(timeS)} cy={mapX(pt.x)} r="4" fill="#FFFFFF" />
          </svg>
        </div>
        <div className="rounded-lg bg-slate-900 p-2.5 text-white">
          <div className="mb-1 text-[10px] font-semibold uppercase text-slate-400">Velocity v(t) · Area = Δx</div>
          <svg viewBox="0 0 200 112" className="h-28 w-full">
            <line x1="28" y1="62" x2="185" y2="62" stroke="#475569" />
            <line x1="30" y1="12" x2="30" y2="104" stroke="#475569" />
            <polygon
              points={`${mapT(0)},62 ${mapT(0)},${mapV(v0)} ${mapT(timeS)},${mapV(pt.v)} ${mapT(timeS)},62`}
              fill="#10B981"
              fillOpacity="0.25"
            />
            <path d={vPts} fill="none" stroke="#34D399" strokeWidth="2.5" />
            <circle cx={mapT(timeS)} cy={mapV(pt.v)} r="4" fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-800 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-200">
        At t = {pt.t} s: x = {pt.x} m (area under v(t) = {displacementArea} m) · v = {pt.v} m/s · slope a = {pt.a} m/s²
      </div>
    </div>
  );
};
