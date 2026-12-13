import React, { useState } from 'react';
import { PhysicsThermalFluidConfig } from '../../../types/curriculum';
import {
  evaluateFluidPressure,
  evaluateThermalMixing,
  evaluateHeatingCurve,
  FRESH_WATER_DENSITY,
} from '../../../engine/physicsCourseSimulations';
import { Droplets, Thermometer, Flame } from 'lucide-react';

interface Props {
  config: PhysicsThermalFluidConfig;
}

export const PhysicsThermalFluidWidget: React.FC<Props> = ({ config }) => {
  const [objDensity, setObjDensity] = useState<number>(config.initialDensity ?? 600);
  const [depthM, setDepthM] = useState<number>(config.initialDepthM ?? 10);
  const [massHot, setMassHot] = useState<number>(1);
  const [tempHot, setTempHot] = useState<number>(80);
  const [massCold, setMassCold] = useState<number>(3);
  const [tempCold, setTempCold] = useState<number>(20);
  const [heatKJ, setHeatKJ] = useState<number>(200);

  if (config.mode === 'fluid-pressure') {
    const p = evaluateFluidPressure(depthM, FRESH_WATER_DENSITY);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-thermal-fluid"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Droplets className="h-4 w-4" /> Hydrostatic Depth Pressure Lab (P = P₀ + ρgh)
        </div>
        <div className="mb-3 text-xs">
          <div className="mb-1 flex justify-between">
            <label htmlFor="fl-depth">Probe Depth Below Fresh Water Surface</label>
            <span className="font-mono font-bold text-sky-700 dark:text-sky-300">{depthM} m</span>
          </div>
          <input id="fl-depth" type="range" min={0} max={30} step={1} value={depthM} onChange={(e) => setDepthM(Number(e.target.value))} className="w-full accent-sky-600" />
        </div>
        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="text-[10px] text-slate-500">Gauge ρgh</div>
            <div className="font-bold text-sky-700 dark:text-sky-300">{p.gaugePressureKPa} kPa</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="text-[10px] text-slate-500">Total Pressure</div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{p.totalPressureKPa} kPa</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-[#2C3546] dark:bg-[#0E1117]">
            <div className="text-[10px] text-slate-500">Atmospheres</div>
            <div className="font-bold text-violet-700 dark:text-violet-300">{p.atmospheres} atm</div>
          </div>
        </div>
      </div>
    );
  }

  if (config.mode === 'thermal-mixing') {
    const mix = evaluateThermalMixing(massHot, tempHot, massCold, tempCold);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-thermal-fluid"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Thermometer className="h-4 w-4" /> Thermal Equilibrium &amp; Specific Heat Mixer
        </div>
        <div className="mb-3 grid gap-2.5 sm:grid-cols-2 text-xs">
          <div className="space-y-1.5 rounded-lg border border-rose-200 bg-rose-50/60 p-3 dark:border-rose-800/50 dark:bg-rose-950/25">
            <div className="font-bold text-rose-800 dark:text-rose-200">Hot Water Sample</div>
            <label className="flex justify-between"><span>Mass: {massHot} kg</span><input type="range" min={1} max={5} value={massHot} onChange={(e) => setMassHot(Number(e.target.value))} className="w-24 accent-rose-600" /></label>
            <label className="flex justify-between"><span>Temp: {tempHot}°C</span><input type="range" min={50} max={95} step={5} value={tempHot} onChange={(e) => setTempHot(Number(e.target.value))} className="w-24 accent-rose-600" /></label>
          </div>
          <div className="space-y-1.5 rounded-lg border border-sky-200 bg-sky-50/60 p-3 dark:border-sky-800/50 dark:bg-sky-950/25">
            <div className="font-bold text-sky-800 dark:text-sky-200">Cold Water Sample</div>
            <label className="flex justify-between"><span>Mass: {massCold} kg</span><input type="range" min={1} max={5} value={massCold} onChange={(e) => setMassCold(Number(e.target.value))} className="w-24 accent-sky-600" /></label>
            <label className="flex justify-between"><span>Temp: {tempCold}°C</span><input type="range" min={5} max={40} step={5} value={tempCold} onChange={(e) => setTempCold(Number(e.target.value))} className="w-24 accent-sky-600" /></label>
          </div>
        </div>
        <div className="rounded-xl bg-slate-900 p-3.5 text-center font-mono text-white">
          <div className="text-[10px] uppercase text-slate-400">Final Equilibrium Temperature (Insulated)</div>
          <div className="mt-1 text-2xl font-bold text-amber-300">{mix.equilibriumTempC} °C</div>
          <div className="text-[11px] text-slate-300">Energy transferred hot → cold: {mix.heatTransferredKJ} kJ</div>
        </div>
      </div>
    );
  }

  if (config.mode === 'phase-change') {
    const hc = evaluateHeatingCurve(heatKJ);
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
        data-testid="phys-thermal-fluid"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Flame className="h-4 w-4" /> Latent Heat &amp; Phase-Change Plateau (1 kg H₂O)
        </div>
        <div className="mb-3 text-xs">
          <div className="mb-1 flex justify-between">
            <label htmlFor="pc-heat">Heat Energy Added (Q)</label>
            <span className="font-mono font-bold text-amber-700 dark:text-amber-300">{heatKJ} kJ</span>
          </div>
          <input id="pc-heat" type="range" min={0} max={3200} step={25} value={heatKJ} onChange={(e) => setHeatKJ(Number(e.target.value))} className="w-full accent-amber-600" />
        </div>
        <div className="grid grid-cols-2 gap-3 text-center font-mono">
          <div className="rounded-lg bg-slate-900 p-3 text-white">
            <div className="text-[10px] uppercase text-slate-400">Thermometer Reading</div>
            <div className="mt-0.5 text-2xl font-bold text-emerald-300">{hc.tempC} °C</div>
          </div>
          <div className="rounded-lg bg-slate-900 p-3 text-white">
            <div className="text-[10px] uppercase text-slate-400">Physical Phase</div>
            <div className="mt-1 text-sm font-bold text-amber-300">{hc.phase}</div>
          </div>
        </div>
        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
          Notice the thermometer stalls completely at <strong>0°C</strong> (42–376 kJ) and <strong>100°C</strong> (795–3055 kJ) while added energy breaks intermolecular bonds instead of raising kinetic energy!
        </p>
      </div>
    );
  }

  // Default: 'density-buoyancy'
  const floats = objDensity <= FRESH_WATER_DENSITY;
  const submergedPct = Math.min(100, Math.round((objDensity / FRESH_WATER_DENSITY) * 100));

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-thermal-fluid"
    >
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
        <Droplets className="h-4 w-4" /> Density &amp; Floating Fraction Lab (ρ_water = 1000 kg/m³)
      </div>
      <div className="mb-3 text-xs">
        <div className="mb-1 flex justify-between">
          <label htmlFor="den-slider">Block Density (ρ = m / V)</label>
          <span className="font-mono font-bold text-violet-700 dark:text-violet-300">{objDensity} kg/m³</span>
        </div>
        <input id="den-slider" type="range" min={200} max={1800} step={50} value={objDensity} onChange={(e) => setObjDensity(Number(e.target.value))} className="w-full accent-violet-600" />
      </div>
      <div className="grid grid-cols-2 gap-3 text-center font-mono text-xs">
        <div className="rounded-lg bg-slate-900 p-3 text-white">
          <div className="text-[10px] uppercase text-slate-400">Outcome in Fresh Water</div>
          <div className={`mt-1 text-base font-bold ${floats ? 'text-emerald-300' : 'text-rose-400'}`}>
            {floats ? 'FLOATS' : 'SINKS'}
          </div>
        </div>
        <div className="rounded-lg bg-slate-900 p-3 text-white">
          <div className="text-[10px] uppercase text-slate-400">Submerged Volume</div>
          <div className="mt-1 text-base font-bold text-sky-300">{submergedPct}% below surface</div>
        </div>
      </div>
    </div>
  );
};
