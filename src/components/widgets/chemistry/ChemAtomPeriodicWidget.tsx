import React, { useMemo, useState } from 'react';
import type { ChemAtomPeriodicConfig } from '../../../types/curriculum';
import { FIRST_18_ELEMENTS, evaluateAtom } from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemAtomPeriodicConfig;
}

export const ChemAtomPeriodicWidget: React.FC<Props> = ({ config }) => {
  const [protons, setProtons] = useState(config.initialProtons ?? 6);
  const [neutrons, setNeutrons] = useState(config.initialNeutrons ?? 6);
  const [electrons, setElectrons] = useState(config.initialElectrons ?? 6);

  const atom = useMemo(() => evaluateAtom(protons, neutrons, electrons), [protons, neutrons, electrons]);

  const shellRadii = [28, 48, 68, 86];

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-atom-periodic"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Atomic &amp; Periodic Explorer · p⁺, n⁰, e⁻
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>
        <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
          {atom.symbolNotation} · {atom.element.name}
        </span>
      </div>

      {/* Quick Element Jump for Valence Trends Mode */}
      {config.mode === 'valence-trends' && (
        <div className="mb-2 flex flex-wrap gap-1">
          {FIRST_18_ELEMENTS.filter((el) => [3, 6, 8, 9, 10, 11, 12, 17, 18].includes(el.z)).map((el) => (
            <button
              key={el.z}
              type="button"
              onClick={() => {
                setProtons(el.z);
                setNeutrons(el.typicalNeutrons);
                setElectrons(el.z);
              }}
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                protons === el.z
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
              }`}
            >
              {el.z} {el.symbol}
            </button>
          ))}
        </div>
      )}

      {/* Particle Sliders — 3 across even on mobile */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold text-rose-700 dark:text-rose-400">
            <span className="sm:hidden">p⁺</span>
            <span className="hidden sm:inline">Protons (p⁺)</span>
            <span className="font-mono">{protons}</span>
          </div>
          <input
            type="range"
            min={1}
            max={18}
            value={protons}
            aria-label="Protons"
            onChange={(e) => setProtons(Number(e.target.value))}
            className="mt-1 w-full accent-rose-600"
          />
          <div className="text-[10px] text-zinc-500">Identity (Z)</div>
        </label>

        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
            <span className="sm:hidden">n⁰</span>
            <span className="hidden sm:inline">Neutrons (n⁰)</span>
            <span className="font-mono">{neutrons}</span>
          </div>
          <input
            type="range"
            min={0}
            max={22}
            value={neutrons}
            aria-label="Neutrons"
            onChange={(e) => setNeutrons(Number(e.target.value))}
            className="mt-1 w-full accent-slate-600"
          />
          <div className="text-[10px] text-zinc-500">Isotope mass</div>
        </label>

        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold text-sky-700 dark:text-sky-400">
            <span className="sm:hidden">e⁻</span>
            <span className="hidden sm:inline">Electrons (e⁻)</span>
            <span className="font-mono">{electrons}</span>
          </div>
          <input
            type="range"
            min={0}
            max={18}
            value={electrons}
            aria-label="Electrons"
            onChange={(e) => setElectrons(Number(e.target.value))}
            className="mt-1 w-full accent-sky-600"
          />
          <div className="text-[10px] text-zinc-500">Charge &amp; shells</div>
        </label>
      </div>

      {/* Synchronized Three-View Panel — 2-col on mobile, 3-col on desktop */}
      <div className="mt-2.5 grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
        {/* Particle Shell SVG */}
        <div className="flex flex-col items-center rounded-lg border border-[#E6E4DD] bg-white p-2 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="self-start text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
            Shell Model
          </div>
          <svg viewBox="0 0 200 180" className="mt-0.5 h-28 w-full max-w-[175px] sm:h-36">
            {atom.shells.map((count, sIdx) => {
              const r = shellRadii[sIdx] ?? 86;
              const isValence = sIdx === atom.shells.length - 1;
              return (
                <g key={sIdx}>
                  <circle
                    cx="100"
                    cy="90"
                    r={r}
                    fill="none"
                    stroke={isValence ? '#059669' : '#94A3B8'}
                    strokeDasharray={isValence ? undefined : '3 3'}
                    strokeWidth={isValence ? 1.6 : 1}
                  />
                  {Array.from({ length: count }, (_, eIdx) => {
                    const angle = (2 * Math.PI * eIdx) / count - Math.PI / 2;
                    const ex = 100 + r * Math.cos(angle);
                    const ey = 90 + r * Math.sin(angle);
                    return (
                      <circle
                        key={eIdx}
                        cx={ex}
                        cy={ey}
                        r={isValence ? 4.5 : 3.5}
                        fill={isValence ? '#0284C7' : '#64748B'}
                      />
                    );
                  })}
                </g>
              );
            })}
            <circle cx="100" cy="90" r="15" fill="#DC2626" opacity="0.9" />
            <text
              x="100"
              y="94"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {protons}p/{neutrons}n
            </text>
          </svg>
          <div className="font-mono text-[10.5px] text-zinc-600 dark:text-zinc-300">
            [{atom.shells.join(', ') || '0'}] · Outer: {atom.valenceCount}e⁻
          </div>
        </div>

        {/* Symbolic Nuclear Notation */}
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2 sm:p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
            Symbols &amp; Charge
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono">
            <span className="text-xl font-bold text-emerald-700 sm:text-2xl dark:text-emerald-300">
              {atom.element.symbol}
            </span>
            <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
              A={atom.massNumber} · Z={protons}
            </span>
          </div>
          <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
            <div>A = {protons}+{neutrons} = {atom.massNumber}</div>
            <div>q = {protons}−{electrons} = {atom.chargeLabel}</div>
            <div>{atom.speciesType}</div>
            <div className="text-[10.5px] text-zinc-500">{atom.isotopeStatus}</div>
          </div>
        </div>

        {/* Observable Chemical Behavior */}
        <div className="col-span-2 min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 sm:p-3 md:col-span-1 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400">
              Chemical Family &amp; Valence Pattern
            </span>
            <span className="font-display text-xs font-bold text-zinc-900 dark:text-zinc-50">
              {atom.element.family} (Group {atom.element.group})
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-zinc-600 sm:text-xs dark:text-zinc-300">
            Neutral atoms hold {atom.element.valenceElectrons} valence e⁻.{' '}
            {atom.element.commonIonCharge === 0
              ? 'Balanced or full outer shell—unreactive noble gas or covalent sharer.'
              : atom.element.commonIonCharge > 0
              ? `Loses ${atom.element.commonIonCharge} e⁻ to form a ${atom.element.commonIonCharge}+ cation.`
              : `Gains ${Math.abs(atom.element.commonIonCharge)} e⁻ to form a ${Math.abs(atom.element.commonIonCharge)}− anion.`}
          </p>
        </div>
      </div>
    </div>
  );
};
