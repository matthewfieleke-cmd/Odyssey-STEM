import React, { useState } from 'react';
import { PhysicsForceLabConfig } from '../../../types/curriculum';
import {
  evaluateForceBalance,
  evaluateTorqueBeam,
  GRAVITY_MS2,
} from '../../../engine/physicsCourseSimulations';
import { ArrowRightLeft, RotateCcw, Scale } from 'lucide-react';

interface Props {
  config: PhysicsForceLabConfig;
}

export const PhysicsForceLabWidget: React.FC<Props> = ({ config }) => {
  const [massKg, setMassKg] = useState<number>(config.initialMassKg ?? 4);
  const [rightForce, setRightForce] = useState<number>(config.initialRightForceN ?? 12);
  const [leftForce, setLeftForce] = useState<number>(config.initialLeftForceN ?? 4);
  const [muStatic, setMuStatic] = useState<number>(config.initialFrictionMu ?? 0.3);
  const [leftMass, setLeftMass] = useState<number>(4);
  const [leftDist, setLeftDist] = useState<number>(1.5);
  const [rightMass, setRightMass] = useState<number>(3);
  const [rightDist, setRightDist] = useState<number>(2.0);
  const [pushThirdLaw, setPushThirdLaw] = useState<number>(20);

  if (config.mode === 'circular-torque') {
    const torque = evaluateTorqueBeam(leftMass, leftDist, rightMass, rightDist);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-force-lab"
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Scale className="h-4 w-4" /> Torque &amp; Rotational Balance Lab (τ = r × F)
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              torque.balanceStatus === 'Balanced'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
            }`}
          >
            {torque.balanceStatus}
          </span>
        </div>

        <div className="mb-3 grid gap-3 sm:grid-cols-2 text-xs">
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="font-bold text-slate-800 dark:text-slate-100">Left Side (τ_L = {torque.leftTorqueNm} N·m)</div>
            <label className="flex justify-between"><span>Mass: {leftMass} kg</span><input type="range" min={1} max={10} value={leftMass} onChange={(e) => setLeftMass(Number(e.target.value))} className="w-28 accent-violet-600" /></label>
            <label className="flex justify-between"><span>Lever Arm r: {leftDist.toFixed(1)} m</span><input type="range" min={0.5} max={3.0} step={0.5} value={leftDist} onChange={(e) => setLeftDist(Number(e.target.value))} className="w-28 accent-violet-600" /></label>
          </div>
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="font-bold text-slate-800 dark:text-slate-100">Right Side (τ_R = {torque.rightTorqueNm} N·m)</div>
            <label className="flex justify-between"><span>Mass: {rightMass} kg</span><input type="range" min={1} max={10} value={rightMass} onChange={(e) => setRightMass(Number(e.target.value))} className="w-28 accent-emerald-600" /></label>
            <label className="flex justify-between"><span>Lever Arm r: {rightDist.toFixed(1)} m</span><input type="range" min={0.5} max={3.0} step={0.5} value={rightDist} onChange={(e) => setRightDist(Number(e.target.value))} className="w-28 accent-emerald-600" /></label>
          </div>
        </div>

        <div className="rounded-lg bg-slate-900 p-3 text-center font-mono text-xs text-slate-200">
          Net Torque = τ_R − τ_L = {torque.netTorqueNm > 0 ? '+' : ''}{torque.netTorqueNm} N·m · Balance requires m₁·r₁ = m₂·r₂
        </div>
      </div>
    );
  }

  if (config.mode === 'third-law') {
    const accelLight = Number((pushThirdLaw / 2).toFixed(1));
    const accelHeavy = Number((-pushThirdLaw / 8).toFixed(1));
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-force-lab"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <ArrowRightLeft className="h-4 w-4" /> Newton&apos;s Third Law · Force-Pair Inspector
        </div>
        <div className="mb-3 text-xs">
          <div className="mb-1 flex justify-between">
            <label htmlFor="third-push">Spring Push Force Between Carts</label>
            <span className="font-mono font-bold text-violet-700 dark:text-violet-300">{pushThirdLaw} N</span>
          </div>
          <input id="third-push" type="range" min={4} max={40} step={4} value={pushThirdLaw} onChange={(e) => setPushThirdLaw(Number(e.target.value))} className="w-full accent-violet-600" />
        </div>
        <div className="grid grid-cols-2 gap-3 text-center font-mono text-xs">
          <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-800/50 dark:bg-rose-950/30">
            <div className="font-bold text-rose-800 dark:text-rose-200">Heavy Skater (8 kg)</div>
            <div className="mt-1 text-sm font-bold">Force = −{pushThirdLaw} N</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">a = {accelHeavy} m/s²</div>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-800/50 dark:bg-emerald-950/30">
            <div className="font-bold text-emerald-800 dark:text-emerald-200">Light Skater (2 kg)</div>
            <div className="mt-1 text-sm font-bold">Force = +{pushThirdLaw} N</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">a = +{accelLight} m/s²</div>
          </div>
        </div>
        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
          Equal forces act on <strong>two different objects</strong>, so they never cancel — and the smaller mass gets 4× the acceleration!
        </p>
      </div>
    );
  }

  // Modes: 'fbd-net-force' & 'friction-block'
  const useFriction = config.mode === 'friction-block';
  const bal = evaluateForceBalance(
    massKg,
    rightForce,
    leftForce,
    useFriction ? muStatic : 0,
    useFriction ? Number((muStatic * 0.75).toFixed(2)) : 0
  );
  const weightN = Number((massKg * GRAVITY_MS2).toFixed(1));

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-force-lab"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <ArrowRightLeft className="h-4 w-4" />
          {useFriction ? 'Static & Kinetic Friction Lab' : 'Free-Body Diagram & Net Force Lab'}
        </div>
        <button
          type="button"
          onClick={() => {
            setMassKg(config.initialMassKg ?? 4);
            setRightForce(config.initialRightForceN ?? 12);
            setLeftForce(config.initialLeftForceN ?? 4);
            setMuStatic(config.initialFrictionMu ?? 0.3);
          }}
          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-[#212836] dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* Live FBD SVG */}
      <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-[#2C3546] dark:bg-[#0E1117]">
        <svg viewBox="0 0 360 116" className="h-28 w-full" role="img" aria-label="Free-body diagram showing normal, gravity, right push, and left or friction forces">
          {/* Block */}
          <rect x="150" y="38" width="60" height="40" rx="6" fill="#7C3AED" />
          <text x="180" y="62" textAnchor="middle" className="fill-white text-[11px] font-mono font-bold">{massKg} kg</text>
          {/* Normal Up & Weight Down */}
          <line x1="180" y1="38" x2="180" y2="12" stroke="#0284C7" strokeWidth="2.5" />
          <text x="188" y="20" className="fill-sky-600 dark:fill-sky-400 text-[9px] font-mono">F_N={weightN}N</text>
          <line x1="180" y1="78" x2="180" y2="104" stroke="#64748B" strokeWidth="2.5" />
          <text x="188" y="102" className="fill-slate-500 text-[9px] font-mono">F_g={weightN}N</text>
          {/* Right Push */}
          {rightForce > 0 && (
            <>
              <line x1="210" y1="58" x2={210 + Math.min(115, rightForce * 3.5)} y2="58" stroke="#10B981" strokeWidth="3.5" />
              <text x="275" y="48" textAnchor="middle" className="fill-emerald-600 text-[10px] font-mono font-bold">+{rightForce} N</text>
            </>
          )}
          {/* Left Push / Friction */}
          {(leftForce > 0 || bal.frictionForceN !== 0) && (
            <>
              <line
                x1="150"
                y1="58"
                x2={150 - Math.min(115, (leftForce + Math.abs(bal.frictionForceN)) * 3.5)}
                y2="58"
                stroke="#F43F5E"
                strokeWidth="3.5"
              />
              <text x="80" y="48" textAnchor="middle" className="fill-rose-600 text-[10px] font-mono font-bold">
                −{(leftForce + Math.abs(bal.frictionForceN)).toFixed(1)} N
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="mb-3 grid gap-2.5 sm:grid-cols-3 text-xs">
        <label className="block">
          <span className="flex justify-between"><span>Mass m</span><strong className="font-mono">{massKg} kg</strong></span>
          <input type="range" min={1} max={10} value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
        <label className="block">
          <span className="flex justify-between"><span>Push Right</span><strong className="font-mono">{rightForce} N</strong></span>
          <input type="range" min={0} max={30} value={rightForce} onChange={(e) => setRightForce(Number(e.target.value))} className="w-full accent-emerald-600" />
        </label>
        {useFriction ? (
          <label className="block">
            <span className="flex justify-between"><span>Static μ_s</span><strong className="font-mono">{muStatic.toFixed(2)}</strong></span>
            <input type="range" min={0} max={0.6} step={0.05} value={muStatic} onChange={(e) => setMuStatic(Number(e.target.value))} className="w-full accent-amber-600" />
          </label>
        ) : (
          <label className="block">
            <span className="flex justify-between"><span>Push Left</span><strong className="font-mono">{leftForce} N</strong></span>
            <input type="range" min={0} max={30} value={leftForce} onChange={(e) => setLeftForce(Number(e.target.value))} className="w-full accent-rose-600" />
          </label>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-[#2C3546] dark:bg-[#0E1117]">
          <div className="text-[10px] text-slate-500">Net Force</div>
          <div className="font-bold text-slate-900 dark:text-slate-100">{bal.netForceN} N</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-[#2C3546] dark:bg-[#0E1117]">
          <div className="text-[10px] text-slate-500">Accel a=F/m</div>
          <div className="font-bold text-violet-700 dark:text-violet-300">{bal.accelMs2} m/s²</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-[#2C3546] dark:bg-[#0E1117]">
          <div className="text-[10px] text-slate-500">Motion State</div>
          <div className="truncate font-bold text-emerald-700 dark:text-emerald-300">{bal.stateLabel}</div>
        </div>
      </div>
    </div>
  );
};
