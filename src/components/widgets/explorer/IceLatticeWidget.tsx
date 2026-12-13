import React, { useState } from 'react';
import { Minus, Plus, Snowflake } from 'lucide-react';
import type { IceLatticeConfig } from '../../../types/curriculum';
import { computeWaterIceState } from '../../../engine/explorerSimulations';

interface IceLatticeWidgetProps {
  config: IceLatticeConfig;
  accentColor: string;
}

// 6 water molecules that either pack tightly (liquid) or snap into an open hexagon (ice)
const HEX_COORDS = [
  { lx: 112, ly: 76, ix: 125, iy: 42 },
  { lx: 152, ly: 72, ix: 173, iy: 68 },
  { lx: 146, ly: 108, ix: 173, iy: 122 },
  { lx: 110, ly: 112, ix: 125, iy: 148 },
  { lx: 78, ly: 104, ix: 77, iy: 122 },
  { lx: 82, ly: 74, ix: 77, iy: 68 },
];

export const IceLatticeWidget: React.FC<IceLatticeWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [tempC, setTempC] = useState(config.initialTempC);
  const state = computeWaterIceState(tempC);
  const t = state.crystalOrder; // 0 = liquid, 1 = open hexagonal ice

  const pts = HEX_COORDS.map((c) => ({
    x: c.lx + (c.ix - c.lx) * t,
    y: c.ly + (c.iy - c.ly) * t,
  }));

  const stepTemp = (delta: number) => {
    setTempC((prev) => Math.max(-10, Math.min(20, prev + delta)));
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="ice-lattice-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
            Explorer Lab · Molecular Freezing &amp; Density
          </div>
          <div className="mt-0.5 font-display text-base font-bold text-zinc-900 sm:text-lg dark:text-zinc-50">
            {state.tempC}°C · Density {state.densityGCm3.toFixed(3)} g/cm³
          </div>
        </div>

        <div
          data-testid="ice-phase-pill"
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
            state.floats
              ? 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300'
              : 'bg-[#F4F3EE] text-zinc-700 dark:bg-[#242B37] dark:text-zinc-200'
          }`}
        >
          {state.floats && <Snowflake className="h-3.5 w-3.5" />}
          <span>{state.floats ? 'ICE FLOATS!' : state.tempC <= 6 ? 'PEAK LIQUID DENSITY' : 'LIQUID WATER'}</span>
        </div>
      </div>

      {/* Dual Visual: Left Molecular Hexagon + Right Winter Lake with Fish */}
      <div className="mt-2.5 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2 sm:p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 200"
          className="mx-auto h-auto max-h-36 w-full select-none sm:max-h-48"
          role="img"
          aria-label={`Water at ${state.tempC} degrees Celsius has density ${state.densityGCm3} g/cm3 and ${state.floats ? 'forms an open floating hexagonal ice crystal' : 'remains compact liquid water'}`}
        >
          {/* Left Panel: Molecular Zoom */}
          <text x="125" y="20" textAnchor="middle" className="fill-zinc-700 font-sans text-[11px] font-semibold dark:fill-zinc-300">
            {state.floats ? 'Open Hexagonal Crystal' : 'Tumbling Liquid Molecules'}
          </text>

          {/* Hydrogen bond dashed ring when freezing */}
          {t > 0.25 && (
            <polygon
              points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="#38BDF8"
              fillOpacity={0.12 * t}
              stroke="#0284C7"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}

          {/* Open center label when frozen */}
          {state.floats && (
            <text x="125" y="99" textAnchor="middle" className="fill-sky-700 font-mono text-[10px] font-bold dark:fill-sky-300">
              Empty Space!
            </text>
          )}

          {/* 6 H2O molecules */}
          {pts.map((p, idx) => (
            <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
              <circle cx="-7" cy="6" r="4.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
              <circle cx="7" cy="6" r="4.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
              <circle cx="0" cy="0" r="8.5" fill={state.floats ? '#0284C7' : accentColor} />
              <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                O
              </text>
            </g>
          ))}

          <text x="125" y="184" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
            Volume: {Math.round(state.relativeVolume * 100)}% of liquid size
          </text>

          {/* Divider */}
          <line x1="252" y1="18" x2="252" y2="186" stroke="#CBD5E1" strokeDasharray="3 4" className="dark:stroke-zinc-700" />

          {/* Right Panel: Winter Lake Cross-Section */}
          <text x="386" y="20" textAnchor="middle" className="fill-zinc-700 font-sans text-[11px] font-semibold dark:fill-zinc-300">
            Lake Habitat Effect
          </text>
          <rect x="282" y="36" width="208" height="128" rx="12" fill="#0EA5E9" fillOpacity="0.18" stroke="#0284C7" strokeWidth="1.6" />

          {/* Floating Ice Roof at top if frozen */}
          {state.floats && (
            <g>
              <rect x="284" y="38" width="204" height="28" rx="8" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2" />
              <text x="386" y="55.5" textAnchor="middle" className="fill-sky-900 font-mono text-[9.5px] font-bold">
                FLOATING ICE · 0.917 g/cm³
              </text>
            </g>
          )}

          {/* Warm-ish 4°C Liquid Bottom + Happy Fish */}
          <ellipse cx="366" cy="122" rx="22" ry="11" fill="#F97316" />
          <polygon points="344,122 330,113 330,131" fill="#EA580C" />
          <circle cx="378" cy="119" r="2.2" fill="#FFFFFF" />
          <text x="414" y="125" className="fill-zinc-800 font-mono text-[10px] font-semibold dark:fill-zinc-200">
            4°C refuge
          </text>

          <text x="386" y="184" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
            {state.floats ? 'Ice insulates lake—fish survive!' : 'Still liquid from top to bottom'}
          </text>
        </svg>
      </div>

      <p className="mt-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {state.summary}
      </p>

      {/* Touch-friendly +/- & Temp Slider */}
      <div className="mt-2.5 flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Cool water temperature"
          onClick={() => stepTemp(-2)}
          disabled={tempC <= -10}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Minus className="h-4 w-4" />
        </button>

        <div className="flex-1">
          <div className="flex justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
            <span>−10°C (Frozen)</span>
            <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
              {tempC}°C
            </span>
            <span>20°C (Warm)</span>
          </div>
          <input
            type="range"
            min={-10}
            max={20}
            step={1}
            value={tempC}
            aria-label="Water temperature in Celsius"
            onChange={(e) => setTempC(Number(e.target.value))}
            className="mt-1 w-full accent-emerald-600"
          />
        </div>

        <button
          type="button"
          aria-label="Warm water temperature"
          onClick={() => stepTemp(2)}
          disabled={tempC >= 20}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
