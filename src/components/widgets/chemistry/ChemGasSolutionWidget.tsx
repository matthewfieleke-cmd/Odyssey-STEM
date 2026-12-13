import React, { useMemo, useState } from 'react';
import type { ChemGasSolutionConfig } from '../../../types/curriculum';
import {
  evaluateDilution,
  evaluateIdealGas,
} from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemGasSolutionConfig;
}

export const ChemGasSolutionWidget: React.FC<Props> = ({ config }) => {
  const [moles, setMoles] = useState(config.initialMoles ?? 1.0);
  const [tempK, setTempK] = useState(config.initialTempK ?? 300);
  const [volumeL, setVolumeL] = useState(config.initialVolumeL ?? 5.0);
  const [addedWaterL, setAddedWaterL] = useState(0);
  const [solute, setSolute] = useState<'nacl' | 'sucrose' | 'kno3'>(config.soluteType ?? 'nacl');
  const [solTempC, setSolTempC] = useState(25);

  const gas = useMemo(() => evaluateIdealGas(moles, tempK, volumeL), [moles, tempK, volumeL]);
  const dilution = useMemo(
    () => evaluateDilution(moles, volumeL, addedWaterL),
    [moles, volumeL, addedWaterL]
  );

  // Mode 1: Gas Pressure & Kinetic Molecular Theory
  if (config.mode === 'gas-pressure') {
    const particleCount = Math.min(20, Math.max(4, Math.round(moles * 8)));
    const boxWidth = Math.round(90 + (volumeL / 10) * 160);

    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-gas-solution"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Kinetic Gas Chamber · PV = nRT
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
            P = {gas.pressureAtm.toFixed(2)} atm
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
          <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex justify-between font-semibold">
              <span>n</span>
              <span className="font-mono">{moles.toFixed(1)} mol</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.5}
              value={moles}
              aria-label="Gas moles n"
              onChange={(e) => setMoles(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </label>
          <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex justify-between font-semibold">
              <span>T</span>
              <span className="font-mono">{tempK} K</span>
            </div>
            <input
              type="range"
              min={150}
              max={600}
              step={50}
              value={tempK}
              aria-label="Temperature in Kelvin"
              onChange={(e) => setTempK(Number(e.target.value))}
              className="mt-1 w-full accent-rose-600"
            />
          </label>
          <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex justify-between font-semibold">
              <span>V</span>
              <span className="font-mono">{volumeL.toFixed(1)} L</span>
            </div>
            <input
              type="range"
              min={2.0}
              max={10.0}
              step={0.5}
              value={volumeL}
              aria-label="Volume in Liters"
              onChange={(e) => setVolumeL(Number(e.target.value))}
              className="mt-1 w-full accent-sky-600"
            />
          </label>
        </div>

        <div className="mt-2.5 grid gap-2 md:grid-cols-2 md:gap-3">
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Wall Collisions (V = {volumeL.toFixed(1)} L)
            </div>
            <svg viewBox="0 0 280 120" className="mt-1 h-24 w-full rounded bg-slate-50 sm:h-28 dark:bg-[#0B0E14]">
              <rect
                x="14"
                y="14"
                width={boxWidth}
                height="92"
                rx="6"
                fill="none"
                stroke="#059669"
                strokeWidth="2"
              />
              <rect x={14 + boxWidth} y="14" width="8" height="92" fill="#475569" />
              {Array.from({ length: particleCount }, (_, i) => {
                const px = 24 + ((i * 37 + tempK) % Math.max(20, boxWidth - 20));
                const py = 24 + ((i * 29) % 72);
                const arrowLen = Math.round(6 * gas.avgSpeedRelative);
                return (
                  <g key={i}>
                    <circle cx={px} cy={py} r="3.5" fill="#0284C7" />
                    <line
                      x1={px}
                      y1={py}
                      x2={px + (i % 2 === 0 ? arrowLen : -arrowLen)}
                      y2={py + (i % 3 === 0 ? -arrowLen * 0.6 : arrowLen * 0.5)}
                      stroke="#EF4444"
                      strokeWidth="1.2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Pressure Gauge &amp; Ideal Gas Law
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-zinc-900 sm:text-lg dark:text-zinc-50">
              P = nRT / V = {gas.pressureAtm.toFixed(2)} atm
            </div>
            <p className="mt-1 text-[11px] leading-snug text-zinc-600 sm:text-xs dark:text-zinc-300">
              Speed: <strong className="font-mono">{gas.avgSpeedRelative}×</strong> (vs 300 K). Smaller V crowds wall impacts; higher K boosts both impact speed and frequency!
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: Dissolving & Solubility Curves
  if (config.mode === 'dissolving-solubility') {
    const solubilityGPer100g =
      solute === 'nacl'
        ? Math.round((35.7 + solTempC * 0.035) * 10) / 10
        : solute === 'kno3'
        ? Math.round((13.3 + solTempC * 0.9 + solTempC * solTempC * 0.015) * 10) / 10
        : Math.round((180 + solTempC * 2.5) * 10) / 10;

    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-gas-solution"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Dissolving &amp; Solubility Explorer
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {([
              { id: 'nacl', label: 'NaCl' },
              { id: 'kno3', label: 'KNO₃' },
              { id: 'sucrose', label: 'Sucrose' },
            ] as const).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSolute(s.id)}
                className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${
                  solute === s.id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          Water Temperature: <span className="font-mono">{solTempC} °C</span>
          <input
            type="range"
            min={0}
            max={80}
            step={5}
            value={solTempC}
            onChange={(e) => setSolTempC(Number(e.target.value))}
            className="mt-1 w-full accent-emerald-600"
          />
        </label>

        <div className="mt-2.5 grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">Solubility Limit</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-emerald-700 sm:text-base dark:text-emerald-300">
              {solubilityGPer100g} g / 100 g H₂O
            </div>
            <p className="mt-0.5 text-[11px] leading-snug text-zinc-600 dark:text-zinc-300">
              {solute === 'nacl'
                ? 'Nearly flat vs. temperature.'
                : solute === 'kno3'
                ? 'Climbs steeply in hot water!'
                : 'High H-bonding solubility.'}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">Dissolving Equation</div>
            <div className="mt-1 font-mono text-[11px] font-bold text-zinc-900 sm:text-xs dark:text-zinc-100">
              {solute === 'nacl'
                ? 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)'
                : solute === 'kno3'
                ? 'KNO₃(s) → K⁺(aq) + NO₃⁻(aq)'
                : 'C₁₂H₂₂O₁₁(s) → C₁₂H₂₂O₁₁(aq)'}
            </div>
          </div>
          <div className="col-span-2 min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 md:col-span-1 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">Particle State in Water</div>
            <p className="mt-0.5 text-[11px] leading-snug text-zinc-700 sm:text-xs dark:text-zinc-300">
              {solute === 'sucrose'
                ? 'Intact neutral C₁₂H₂₂O₁₁ molecules disperse—zero free ions (non-electrolyte).'
                : solute === 'nacl'
                ? 'Dissociates into mobile hydrated Na⁺ and Cl⁻ ions (strong electrolyte).'
                : 'Dissociates into mobile hydrated K⁺ and NO₃⁻ ions (strong electrolyte).'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Mode 3: Molarity & Dilution (M1V1 = M2V2)
  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-gas-solution"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Molarity &amp; Dilution · M₁V₁ = M₂V₂
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>
        <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
          M₂ = {dilution.finalMolarity.toFixed(2)} mol/L
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold">
            <span>n</span>
            <span className="font-mono">{moles.toFixed(1)} mol</span>
          </div>
          <input
            type="range"
            min={0.2}
            max={2.0}
            step={0.2}
            value={moles}
            aria-label="Dissolved solute moles"
            onChange={(e) => setMoles(Number(e.target.value))}
            className="mt-1 w-full accent-emerald-600"
          />
        </label>
        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold">
            <span>V₁</span>
            <span className="font-mono">{volumeL.toFixed(2)} L</span>
          </div>
          <input
            type="range"
            min={0.25}
            max={2.0}
            step={0.25}
            value={volumeL}
            aria-label="Initial volume V1"
            onChange={(e) => setVolumeL(Number(e.target.value))}
            className="mt-1 w-full accent-sky-600"
          />
        </label>
        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold">
            <span>+H₂O</span>
            <span className="font-mono">+{addedWaterL.toFixed(2)} L</span>
          </div>
          <input
            type="range"
            min={0}
            max={3.0}
            step={0.25}
            value={addedWaterL}
            aria-label="Added water volume"
            onChange={(e) => setAddedWaterL(Number(e.target.value))}
            className="mt-1 w-full accent-indigo-600"
          />
        </label>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">Color &amp; Molarity</div>
          <div
            className="mt-1.5 h-6 w-full rounded-md border border-sky-700/20"
            style={{
              backgroundColor: `rgba(2, 132, 199, ${Math.min(0.95, 0.12 + dilution.finalMolarity * 0.28)})`,
            }}
          />
          <div className="mt-1 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
            {dilution.initialMolarity.toFixed(2)} → {dilution.finalMolarity.toFixed(2)} M
          </div>
        </div>
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">Conservation</div>
          <div className="mt-1 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            M₁V₁ = {dilution.molesConserved} mol
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
            M₂V₂ = {dilution.molesConserved} mol
          </div>
        </div>
        <div className="col-span-2 min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 sm:col-span-1 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">Particle Accounting</div>
          <p className="mt-0.5 text-[11px] leading-snug text-zinc-700 sm:text-xs dark:text-zinc-300">
            Total volume <strong className="font-mono">{dilution.totalVolumeL.toFixed(2)} L</strong> spreads the exact same <strong className="font-mono">{dilution.molesConserved} mol</strong> of solute particles further apart.
          </p>
        </div>
      </div>
    </div>
  );
};
