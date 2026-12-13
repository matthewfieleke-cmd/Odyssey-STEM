import React, { useState } from 'react';
import type { ChemistryLabConfig } from '../../types/curriculum';
import { CHEM_ELEMENTS, evaluateBond } from '../../engine/simulations';

interface ChemistryLabWidgetProps {
  config: ChemistryLabConfig;
  accentColor: string;
}

const ELEMENT_LIST = Object.values(CHEM_ELEMENTS);

export const ChemistryLabWidget: React.FC<ChemistryLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [leftSym, setLeftSym] = useState(config.initialLeftSymbol);
  const [rightSym, setRightSym] = useState(config.initialRightSymbol);

  const bond = evaluateBond(leftSym, rightSym);
  // Shift shared electron cloud between x=150 (left) and x=370 (right)
  const cloudCenterX = 260 + bond.electronCloudShift * 72;
  const leftIsNegative = bond.left.electronegativity > bond.right.electronegativity;
  const rightIsNegative = bond.right.electronegativity > bond.left.electronegativity;

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="chemistry-lab-widget"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            Bond Polarity &amp; Electron Cloud Lab
          </span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
            {bond.bondType}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            ['H', 'H'],
            ['C', 'H'],
            ['H', 'O'],
            ['H', 'F'],
            ['Na', 'Cl'],
          ].map(([l, r]) => (
            <button
              key={`${l}-${r}`}
              type="button"
              onClick={() => {
                setLeftSym(l);
                setRightSym(r);
              }}
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                leftSym === l && rightSym === r
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {l}–{r}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Electron Cloud Tug-of-War */}
      <div className="overflow-hidden rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 200"
          className="mx-auto h-auto max-h-36 w-full select-none sm:max-h-48"
          role="img"
          aria-label={`Chemical bond between ${bond.left.name} and ${bond.right.name} classified as ${bond.bondType} with delta electronegativity ${bond.deltaEN}`}
        >
          <defs>
            <radialGradient id="electron-cloud-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.45" />
              <stop offset="70%" stopColor={accentColor} stopOpacity="0.16" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* Electron density cloud */}
          <ellipse
            cx={cloudCenterX}
            cy="100"
            rx={bond.bondType === 'Ionic' ? 76 : 126}
            ry={bond.bondType === 'Ionic' ? 66 : 52}
            fill="url(#electron-cloud-grad)"
            className="transition-all duration-300"
          />

          {/* Bond axis / electrostatic attraction line */}
          <line
            x1="150"
            y1="100"
            x2="370"
            y2="100"
            stroke="#94A3B8"
            strokeWidth={bond.bondType === 'Ionic' ? 1.8 : 2.8}
            strokeDasharray={bond.bondType === 'Ionic' ? '5 4' : undefined}
          />

          {/* Shared / transferred bonding electron pair */}
          <circle cx={cloudCenterX} cy="88" r="5" fill={accentColor} stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx={cloudCenterX} cy="112" r="5" fill={accentColor} stroke="#FFFFFF" strokeWidth="1.5" />

          {/* Left Atom */}
          <g transform="translate(150, 100)">
            <circle r="40" fill="none" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle r="23" className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-300" strokeWidth="2.2" />
            <text y="5" textAnchor="middle" className="fill-zinc-900 font-display text-base font-bold dark:fill-zinc-100">
              {bond.left.symbol}
            </text>
            <text y="58" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-400">
              EN = {bond.left.electronegativity.toFixed(2)}
            </text>
            {bond.deltaEN >= 0.4 && (
              <text
                y="-48"
                textAnchor="middle"
                className={`font-mono text-xs font-bold ${
                  leftIsNegative ? 'fill-rose-600 dark:fill-rose-400' : 'fill-blue-600 dark:fill-blue-400'
                }`}
              >
                {bond.bondType === 'Ionic'
                  ? leftIsNegative
                    ? '−1 (Anion)'
                    : '+1 (Cation)'
                  : leftIsNegative
                    ? 'δ− (Partial Neg)'
                    : 'δ+ (Partial Pos)'}
              </text>
            )}
          </g>

          {/* Right Atom */}
          <g transform="translate(370, 100)">
            <circle r="40" fill="none" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle r="23" className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-300" strokeWidth="2.2" />
            <text y="5" textAnchor="middle" className="fill-zinc-900 font-display text-base font-bold dark:fill-zinc-100">
              {bond.right.symbol}
            </text>
            <text y="58" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-400">
              EN = {bond.right.electronegativity.toFixed(2)}
            </text>
            {bond.deltaEN >= 0.4 && (
              <text
                y="-48"
                textAnchor="middle"
                className={`font-mono text-xs font-bold ${
                  rightIsNegative ? 'fill-rose-600 dark:fill-rose-400' : 'fill-blue-600 dark:fill-blue-400'
                }`}
              >
                {bond.bondType === 'Ionic'
                  ? rightIsNegative
                    ? '−1 (Anion)'
                    : '+1 (Cation)'
                  : rightIsNegative
                    ? 'δ− (Partial Neg)'
                    : 'δ+ (Partial Pos)'}
              </text>
            )}
          </g>
        </svg>
      </div>

      {/* Element Selectors */}
      {config.allowSelection && (
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:gap-3">
          <div>
            <label htmlFor="chem-left-atom" className="mb-0.5 block text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
              Left Atom
            </label>
            <select
              id="chem-left-atom"
              value={leftSym}
              onChange={(e) => setLeftSym(e.target.value)}
              className="w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-900 sm:text-sm dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
            >
              {ELEMENT_LIST.map((el) => (
                <option key={el.symbol} value={el.symbol}>
                  {el.symbol} — {el.name} ({el.electronegativity})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="chem-right-atom" className="mb-0.5 block text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
              Right Atom
            </label>
            <select
              id="chem-right-atom"
              value={rightSym}
              onChange={(e) => setRightSym(e.target.value)}
              className="w-full rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-900 sm:text-sm dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
            >
              {ELEMENT_LIST.map((el) => (
                <option key={el.symbol} value={el.symbol}>
                  {el.symbol} — {el.name} ({el.electronegativity})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Quantitative Bond Summary */}
      <div className="mt-2.5 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-2.5 py-1.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400">ΔEN</div>
          <div className="font-mono text-xs font-semibold tabular-nums text-zinc-900 sm:text-sm dark:text-zinc-100">
            {bond.deltaEN.toFixed(2)}
          </div>
        </div>
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-2.5 py-1.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400">Ionic %</div>
          <div className="font-mono text-xs font-semibold tabular-nums text-zinc-900 sm:text-sm dark:text-zinc-100">
            {bond.ionicCharacterPercent}%
          </div>
        </div>
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-2.5 py-1.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400">Type</div>
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {bond.bondType}
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">{bond.summary}</p>
    </div>
  );
};
