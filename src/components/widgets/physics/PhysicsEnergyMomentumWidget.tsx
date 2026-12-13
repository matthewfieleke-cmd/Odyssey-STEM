import React, { useState } from 'react';
import { PhysicsEnergyMomentumConfig } from '../../../types/curriculum';
import {
  evaluateEnergyTrack,
  evaluateCollision1D,
} from '../../../engine/physicsCourseSimulations';
import { Flame, Zap, Box, RotateCcw } from 'lucide-react';

interface Props {
  config: PhysicsEnergyMomentumConfig;
}

export const PhysicsEnergyMomentumWidget: React.FC<Props> = ({ config }) => {
  // Energy + system selector state
  const [startH] = useState<number>(config.initialHeightM ?? 10);
  const [curH, setCurH] = useState<number>(4);
  const [frictionOn, setFrictionOn] = useState<boolean>(false);
  const [systemChoice, setSystemChoice] = useState<'cart-only' | 'cart-earth' | 'cart-earth-track'>('cart-earth');

  // Work & Power state
  const [pushF, setPushF] = useState<number>(20);
  const [distM, setDistM] = useState<number>(5);
  const [timeSec, setTimeSec] = useState<number>(4);

  // Collision state
  const [m1, setM1] = useState<number>(config.initialMass1Kg ?? 2);
  const [v1, setV1] = useState<number>(config.initialVel1Ms ?? 6);
  const [m2, setM2] = useState<number>(config.initialMass2Kg ?? 4);
  const [v2, setV2] = useState<number>(config.initialVel2Ms ?? 0);
  const [colType, setColType] = useState<'elastic' | 'inelastic'>('inelastic');

  if (config.mode === 'impulse-collision') {
    const col = evaluateCollision1D(m1, v1, m2, v2, colType);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-energy-momentum"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Box className="h-4 w-4" /> 1D Collision &amp; Momentum Conservation Lab
          </div>
          <div className="flex gap-1.5">
            {(['inelastic', 'elastic'] as const).map((ct) => (
              <button
                key={ct}
                type="button"
                onClick={() => setColType(ct)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
                  colType === ct
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-[#212836] dark:text-slate-300'
                }`}
              >
                {ct}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3 grid gap-2.5 sm:grid-cols-2 text-xs">
          <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="font-bold text-violet-700 dark:text-violet-300">Cart 1 (Before)</div>
            <label className="flex justify-between"><span>m₁ = {m1} kg</span><input type="range" min={1} max={6} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="w-28 accent-violet-600" /></label>
            <label className="flex justify-between"><span>v₁ = {v1} m/s</span><input type="range" min={0} max={10} value={v1} onChange={(e) => setV1(Number(e.target.value))} className="w-28 accent-violet-600" /></label>
          </div>
          <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="font-bold text-emerald-700 dark:text-emerald-300">Cart 2 (Before)</div>
            <label className="flex justify-between"><span>m₂ = {m2} kg</span><input type="range" min={1} max={6} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="w-28 accent-emerald-600" /></label>
            <label className="flex justify-between"><span>v₂ = {v2} m/s</span><input type="range" min={-6} max={6} value={v2} onChange={(e) => setV2(Number(e.target.value))} className="w-28 accent-emerald-600" /></label>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 dark:border-emerald-800/50 dark:bg-emerald-950/30">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Momentum (p)</div>
            <div className="font-bold text-emerald-800 dark:text-emerald-300">
              {col.pBefore} → {col.pAfter}
            </div>
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Always Conserved</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="text-[10px] text-slate-500">After Velocities</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">
              v₁&apos;={col.v1After}, v₂&apos;={col.v2After}
            </div>
            <div className="text-[10px] text-slate-500">J₂ = {col.impulseOn2Ns} N·s</div>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 dark:border-amber-800/50 dark:bg-amber-950/30">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Kinetic Energy</div>
            <div className="font-bold text-amber-900 dark:text-amber-300">
              {col.keBeforeJ} → {col.keAfterJ} J
            </div>
            <div className="text-[10px] text-amber-800 dark:text-amber-400">
              {col.keLostJ > 0 ? `${col.keLostJ} J → Heat/Sound` : '0 J Lost (Elastic)'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (config.mode === 'work-power') {
    const workJ = pushF * distM;
    const powerW = Number((workJ / Math.max(0.5, timeSec)).toFixed(1));
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-energy-momentum"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Zap className="h-4 w-4" /> Work (W = F·d) &amp; Power (P = W / t) Lab
        </div>
        <div className="mb-3 grid gap-2.5 sm:grid-cols-3 text-xs">
          <label className="block">
            <span className="flex justify-between"><span>Force F</span><strong className="font-mono">{pushF} N</strong></span>
            <input type="range" min={5} max={50} step={5} value={pushF} onChange={(e) => setPushF(Number(e.target.value))} className="w-full accent-violet-600" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Distance d</span><strong className="font-mono">{distM} m</strong></span>
            <input type="range" min={1} max={12} value={distM} onChange={(e) => setDistM(Number(e.target.value))} className="w-full accent-emerald-600" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Time t</span><strong className="font-mono">{timeSec} s</strong></span>
            <input type="range" min={1} max={10} value={timeSec} onChange={(e) => setTimeSec(Number(e.target.value))} className="w-full accent-amber-600" />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3 text-center font-mono">
          <div className="rounded-lg bg-slate-900 p-3 text-white">
            <div className="text-[10px] uppercase text-slate-400">Work Transferred (F × d)</div>
            <div className="text-xl font-bold text-emerald-300">{workJ} J</div>
          </div>
          <div className="rounded-lg bg-slate-900 p-3 text-white">
            <div className="text-[10px] uppercase text-slate-400">Power Rate (W / t)</div>
            <div className="text-xl font-bold text-amber-300">{powerW} W</div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'energy-system' — System boundary selector + live energy bars
  const en = evaluateEnergyTrack(2, startH, curH, frictionOn ? 0.25 : 0);
  const pct = (v: number) => Math.min(100, Math.round((v / Math.max(1, en.totalInitialJ)) * 100));

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-energy-momentum"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Flame className="h-4 w-4" /> System Boundary &amp; Energy Bar Chart Lab
        </div>
        <button
          type="button"
          onClick={() => {
            setCurH(4);
            setFrictionOn(false);
            setSystemChoice('cart-earth');
          }}
          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-[#212836] dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* System Boundary Selector */}
      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-semibold text-slate-600 dark:text-slate-400">System:</span>
        {(
          [
            ['cart-only', 'Cart Only (Open)'],
            ['cart-earth', 'Cart + Earth'],
            ['cart-earth-track', 'Cart + Earth + Track (Closed)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSystemChoice(id)}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              systemChoice === id
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-[#212836] dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setFrictionOn((f) => !f)}
          className={`ml-auto rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
            frictionOn
              ? 'border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200'
              : 'border-slate-300 bg-white text-slate-700 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-300'
          }`}
        >
          {frictionOn ? 'Track Friction: ON' : 'Assumption: Frictionless'}
        </button>
      </div>

      {/* Height slider */}
      <div className="mb-3 text-xs">
        <div className="mb-1 flex justify-between">
          <label htmlFor="en-height">Roller Cart Height on Ramp (starts at {startH} m, m = 2 kg)</label>
          <span className="font-mono font-bold text-violet-700 dark:text-violet-300">
            h = {curH.toFixed(1)} m · v = {en.speedMs} m/s
          </span>
        </div>
        <input
          id="en-height"
          type="range"
          min={0}
          max={startH}
          step={0.5}
          value={curH}
          onChange={(e) => setCurH(Number(e.target.value))}
          className="w-full accent-violet-600"
        />
      </div>

      {/* Energy Bars */}
      <div className="mb-3 space-y-2 rounded-xl bg-slate-900 p-3.5 font-mono text-xs text-white">
        <div className="flex items-center gap-2">
          <span className="w-24 text-slate-300">KE (½mv²)</span>
          <div className="h-4 flex-1 overflow-hidden rounded bg-slate-800">
            <div className="h-full bg-emerald-400 transition-all" style={{ width: `${pct(en.keJ)}%` }} />
          </div>
          <span className="w-16 text-right">{en.keJ} J</span>
        </div>
        {systemChoice !== 'cart-only' && (
          <div className="flex items-center gap-2">
            <span className="w-24 text-slate-300">PE (mgh)</span>
            <div className="h-4 flex-1 overflow-hidden rounded bg-slate-800">
              <div className="h-full bg-violet-400 transition-all" style={{ width: `${pct(en.peJ)}%` }} />
            </div>
            <span className="w-16 text-right">{en.peJ} J</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span className="w-24 text-slate-300">Thermal</span>
          <div className="h-4 flex-1 overflow-hidden rounded bg-slate-800">
            <div className="h-full bg-amber-400 transition-all" style={{ width: `${pct(en.thermalJ)}%` }} />
          </div>
          <span className="w-16 text-right">{en.thermalJ} J</span>
        </div>
        <div className="border-t border-slate-700 pt-2 text-[11px] text-slate-300">
          Total Initial Energy = {en.totalInitialJ} J ·{' '}
          {systemChoice === 'cart-only'
            ? `Gravity does +${(en.totalInitialJ - en.peJ).toFixed(1)} J external work on the cart!`
            : systemChoice === 'cart-earth' && frictionOn
              ? `Friction removes ${en.thermalJ} J from mechanical energy into the track.`
              : `KE + PE + Thermal = ${(en.keJ + en.peJ + en.thermalJ).toFixed(1)} J (Conserved inside closed system!).`}
        </div>
      </div>
    </div>
  );
};
