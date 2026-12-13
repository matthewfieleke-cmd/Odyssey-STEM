import React, { useState } from 'react';
import { PhysicsWaveOpticsConfig } from '../../../types/curriculum';
import {
  evaluateSpringOscillator,
  evaluateWaveSuperposition,
  evaluateSnellRefraction,
} from '../../../engine/physicsCourseSimulations';
import { Waves, Sparkles, Radio } from 'lucide-react';

interface Props {
  config: PhysicsWaveOpticsConfig;
}

export const PhysicsWaveOpticsWidget: React.FC<Props> = ({ config }) => {
  const [springK, setSpringK] = useState<number>(40);
  const [massKg, setMassKg] = useState<number>(1.0);
  const [phaseTime, setPhaseTime] = useState<number>(0);

  const [freqHz, setFreqHz] = useState<number>(config.initialFrequencyHz ?? 2);
  const [waveSpeed, setWaveSpeed] = useState<number>(12);
  const [phaseShiftDeg, setPhaseShiftDeg] = useState<number>(0);

  const [incidentDeg, setIncidentDeg] = useState<number>(config.initialAngleDeg ?? 35);
  const [n2, setN2] = useState<number>(1.33); // Water

  if (config.mode === 'spring-shm') {
    const shm = evaluateSpringOscillator(springK, massKg, 0.25, phaseTime);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-wave-optics"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Waves className="h-4 w-4" /> Hooke&apos;s Law &amp; Simple Harmonic Oscillator (T = 2π√(m/k))
        </div>
        <div className="mb-3 grid gap-2.5 sm:grid-cols-3 text-xs">
          <label className="block">
            <span className="flex justify-between"><span>Stiffness k</span><strong className="font-mono">{springK} N/m</strong></span>
            <input type="range" min={10} max={100} step={5} value={springK} onChange={(e) => setSpringK(Number(e.target.value))} className="w-full accent-violet-600" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Mass m</span><strong className="font-mono">{massKg.toFixed(1)} kg</strong></span>
            <input type="range" min={0.5} max={4} step={0.5} value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} className="w-full accent-emerald-600" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Time t</span><strong className="font-mono">{phaseTime.toFixed(2)} s</strong></span>
            <input type="range" min={0} max={2} step={0.05} value={phaseTime} onChange={(e) => setPhaseTime(Number(e.target.value))} className="w-full accent-amber-600" />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg bg-slate-900 p-2.5 text-white">
            <div className="text-[10px] text-slate-400">Period T</div>
            <div className="text-base font-bold text-violet-300">{shm.periodS} s</div>
          </div>
          <div className="rounded-lg bg-slate-900 p-2.5 text-white">
            <div className="text-[10px] text-slate-400">Frequency f</div>
            <div className="text-base font-bold text-emerald-300">{shm.freqHz} Hz</div>
          </div>
          <div className="rounded-lg bg-slate-900 p-2.5 text-white">
            <div className="text-[10px] text-slate-400">Restoring F = −kx</div>
            <div className="text-base font-bold text-amber-300">{shm.restoringForceN} N</div>
          </div>
        </div>
      </div>
    );
  }

  if (config.mode === 'interference') {
    const sup = evaluateWaveSuperposition(1.0, 1.0, phaseShiftDeg);
    const wavePath = (shiftDeg: number, amp = 20) => {
      const pts: string[] = [];
      for (let x = 0; x <= 320; x += 6) {
        const y = 44 - amp * Math.sin((x / 320) * 4 * Math.PI + (shiftDeg * Math.PI) / 180);
        pts.push(`${x === 0 ? 'M' : 'L'} ${x + 20} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };
    const sumPath = () => {
      const pts: string[] = [];
      for (let x = 0; x <= 320; x += 6) {
        const y1 = 18 * Math.sin((x / 320) * 4 * Math.PI);
        const y2 = 18 * Math.sin((x / 320) * 4 * Math.PI + (phaseShiftDeg * Math.PI) / 180);
        pts.push(`${x === 0 ? 'M' : 'L'} ${x + 20} ${(44 - (y1 + y2)).toFixed(1)}`);
      }
      return pts.join(' ');
    };
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-wave-optics"
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Radio className="h-4 w-4" /> Superposition &amp; Wave Interference Lab
          </div>
          <span className="rounded-full bg-violet-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-violet-800 dark:bg-violet-950/60 dark:text-violet-200">
            {sup.interferenceType} (A = {sup.resultantAmp})
          </span>
        </div>
        <div className="mb-3 rounded-lg bg-slate-900 p-2.5">
          <svg viewBox="0 0 360 88" className="h-24 w-full" role="img" aria-label="Two sine waves combining via superposition">
            <line x1="20" y1="44" x2="340" y2="44" stroke="#334155" strokeDasharray="3 3" />
            <path d={wavePath(0, 18)} fill="none" stroke="#38BDF8" strokeWidth="1.5" opacity="0.55" />
            <path d={wavePath(phaseShiftDeg, 18)} fill="none" stroke="#F59E0B" strokeWidth="1.5" opacity="0.55" />
            <path d={sumPath()} fill="none" stroke="#34D399" strokeWidth="3" />
          </svg>
        </div>
        <div className="text-xs">
          <div className="mb-1 flex justify-between">
            <label htmlFor="int-phase">Phase Shift Between Wave 1 &amp; Wave 2</label>
            <span className="font-mono font-bold">{phaseShiftDeg}°</span>
          </div>
          <input id="int-phase" type="range" min={0} max={360} step={15} value={phaseShiftDeg} onChange={(e) => setPhaseShiftDeg(Number(e.target.value))} className="w-full accent-violet-600" />
        </div>
      </div>
    );
  }

  if (config.mode === 'reflection-refraction') {
    const snell = evaluateSnellRefraction(incidentDeg, 1.0, n2);
    const rad1 = (incidentDeg * Math.PI) / 180;
    const rad2 = snell.refractedAngleDeg !== null ? (snell.refractedAngleDeg * Math.PI) / 180 : 0;
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-wave-optics"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Sparkles className="h-4 w-4" /> Reflection &amp; Snell&apos;s Law Refraction Bench
        </div>
        <div className="mb-3 rounded-lg bg-slate-900 p-2.5">
          <svg viewBox="0 0 320 140" className="h-36 w-full" role="img" aria-label="Light ray reflecting and refracting across air-medium boundary">
            <rect x="0" y="70" width="320" height="70" fill="#0284C7" fillOpacity="0.25" />
            <line x1="0" y1="70" x2="320" y2="70" stroke="#38BDF8" strokeWidth="1.5" />
            <line x1="160" y1="6" x2="160" y2="134" stroke="#64748B" strokeDasharray="4 4" />
            {/* Incident ray */}
            <line x1={160 - Math.sin(rad1) * 65} y1={70 - Math.cos(rad1) * 65} x2="160" y2="70" stroke="#FBBF24" strokeWidth="3" />
            {/* Reflected ray */}
            <line x1="160" y1="70" x2={160 + Math.sin(rad1) * 65} y2={70 - Math.cos(rad1) * 65} stroke="#FBBF24" strokeWidth="2" opacity="0.6" />
            {/* Refracted ray */}
            {snell.refractedAngleDeg !== null && (
              <line x1="160" y1="70" x2={160 + Math.sin(rad2) * 65} y2={70 + Math.cos(rad2) * 65} stroke="#34D399" strokeWidth="3" />
            )}
            <text x="12" y="20" className="fill-slate-300 text-[10px] font-mono">Air (n₁ = 1.00)</text>
            <text x="12" y="128" className="fill-sky-300 text-[10px] font-mono">Medium (n₂ = {n2.toFixed(2)})</text>
          </svg>
        </div>
        <div className="mb-2 grid gap-2.5 sm:grid-cols-2 text-xs">
          <label className="block">
            <span className="flex justify-between"><span>Incident θ₁</span><strong className="font-mono">{incidentDeg}°</strong></span>
            <input type="range" min={5} max={80} step={5} value={incidentDeg} onChange={(e) => setIncidentDeg(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Refractive Index n₂</span><strong className="font-mono">{n2.toFixed(2)}</strong></span>
            <input type="range" min={1.0} max={2.4} step={0.05} value={n2} onChange={(e) => setN2(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-800 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-200">
          Reflected θ_r = {snell.reflectedAngleDeg}° · Refracted θ₂ = {snell.refractedAngleDeg}° (bends toward normal when light slows down in higher n₂)
        </div>
      </div>
    );
  }

  // Default: 'traveling-sound' (v = f * lambda)
  const wavelengthM = Number((waveSpeed / Math.max(0.5, freqHz)).toFixed(2));
  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-wave-optics"
    >
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
        <Waves className="h-4 w-4" /> Traveling Wave Speed Lab (v = f · λ)
      </div>
      <div className="mb-3 grid gap-2.5 sm:grid-cols-2 text-xs">
        <label className="block">
          <span className="flex justify-between"><span>Frequency f</span><strong className="font-mono">{freqHz} Hz</strong></span>
          <input type="range" min={1} max={8} step={0.5} value={freqHz} onChange={(e) => setFreqHz(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
        <label className="block">
          <span className="flex justify-between"><span>Medium Wave Speed v</span><strong className="font-mono">{waveSpeed} m/s</strong></span>
          <input type="range" min={4} max={24} step={2} value={waveSpeed} onChange={(e) => setWaveSpeed(Number(e.target.value))} className="w-full accent-emerald-600" />
        </label>
      </div>
      <div className="rounded-xl bg-slate-900 p-3.5 text-center font-mono text-white">
        <div className="text-[10px] uppercase text-slate-400">Wavelength λ = v / f</div>
        <div className="mt-0.5 text-2xl font-bold text-emerald-300">{wavelengthM} m</div>
        <div className="text-[11px] text-slate-300">Higher frequency in the same medium packs crests closer together!</div>
      </div>
    </div>
  );
};
