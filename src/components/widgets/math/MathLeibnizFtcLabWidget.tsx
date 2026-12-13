import React, { useEffect, useState } from 'react';
import { Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { MathLeibnizFtcLabConfig } from '../../../types/curriculum';
import {
  archimedesArchY,
  evaluateArchimedesPolygonForge,
  evaluateFtcSlopeAreaMachine,
  evaluateLeibnizCharacteristicTriangle,
  evaluateLeibnizFeudAndGears,
  leibnizCurveY,
  type CalculusNotationStyle,
  type FeudEraId,
  type FtcMachineCurveId,
} from '../../../engine/birthOfCalculusSimulations';

interface MathLeibnizFtcLabWidgetProps {
  config: MathLeibnizFtcLabConfig;
}

export const MathLeibnizFtcLabWidget: React.FC<MathLeibnizFtcLabWidgetProps> = ({
  config,
}) => {
  switch (config.mode) {
    case 'leibniz-triangle-sum':
      return <LeibnizCharacteristicTriangleBench config={config} />;
    case 'leibniz-feud-gears':
      return <LeibnizFeudGearsBench />;
    case 'archimedes-polygon-forge':
      return <ArchimedesPolygonForgeBench config={config} />;
    case 'ftc-slope-area-machine':
      return <FtcSlopeAreaMachineBench config={config} />;
  }
};

// ============================================================================
// LAB 4A — Leibniz's Characteristic Triangle (dy/dx) & Ribbon Sum (∫ y dx)
// ============================================================================

const LeibnizCharacteristicTriangleBench: React.FC<{
  config: MathLeibnizFtcLabConfig;
}> = ({ config }) => {
  const [notation, setNotation] = useState<CalculusNotationStyle>('leibniz');
  const [x0, setX0] = useState<number>(config.initialX ?? 1.6);
  const [dx, setDx] = useState<number>(config.initialDx ?? 0.35);

  const state = evaluateLeibnizCharacteristicTriangle(x0, dx, notation);

  // Coordinate mapping: x ∈ [0..3.1] -> [44..346], y ∈ [0..9.2] -> [176..26]
  const mapX = (x: number) => 44 + (x / 3.1) * 302;
  const mapY = (y: number) => 176 - (Math.min(9.2, y) / 9.2) * 150;

  const curvePts: string[] = [];
  for (let i = 0; i <= 36; i++) {
    const xi = (3.05 * i) / 36;
    curvePts.push(
      `${i === 0 ? 'M' : 'L'} ${mapX(xi).toFixed(1)} ${mapY(leibnizCurveY(xi)).toFixed(1)}`
    );
  }

  const triX0 = mapX(state.x0);
  const triY0 = mapY(state.y0);
  const triX1 = mapX(state.x0 + state.dx);
  const triY1 = mapY(state.y0 + state.deltaYActual);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="leibniz-triangle-sum-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Paris 1675 · Leibniz’s Characteristic Triangle &amp; Elongated “S” (∫ Summa)
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {state.slopeExpression}
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Calculus notation comparison"
        >
          <button
            type="button"
            role="tab"
            aria-selected={notation === 'leibniz'}
            onClick={() => setNotation('leibniz')}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              notation === 'leibniz'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Leibniz (dy/dx &amp; ∫ y dx)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={notation === 'newton'}
            onClick={() => setNotation('newton')}
            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              notation === 'newton'
                ? 'bg-white text-amber-700 shadow-xs dark:bg-[#1E2530] dark:text-amber-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Newton Dots (ẏ / ẋ)
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 390 210"
            className="max-h-[246px] w-full select-none"
            role="img"
            aria-label="Leibniz characteristic right triangle dx and dy riding on curve above vertical y dx summation ribbons"
          >
            {/* Summation Ribbons ∫ y dx */}
            {state.ribbons.map((rib, idx) => {
              const rx = mapX(rib.xLeft);
              const rw = Math.max(1.5, mapX(rib.xLeft + rib.width) - rx - 1);
              const ry = mapY(rib.height);
              const rh = Math.max(1, 176 - ry);
              return (
                <rect
                  key={idx}
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rh}
                  className="fill-blue-500/18 stroke-blue-500/35"
                  strokeWidth={0.8}
                />
              );
            })}

            {/* Axes */}
            <line
              x1={44}
              y1={176}
              x2={352}
              y2={176}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.3}
            />
            <line
              x1={44}
              y1={22}
              x2={44}
              y2={176}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.3}
            />

            {/* Smooth Curve */}
            <path
              d={curvePts.join(' ')}
              fill="none"
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth={2.5}
            />

            {/* Highlighted Characteristic Right Triangle (dx, dy) */}
            <polygon
              points={`${triX0},${triY0} ${triX1},${triY0} ${triX1},${triY1}`}
              className="fill-amber-400/35 stroke-amber-600 dark:stroke-amber-400"
              strokeWidth={2}
            />
            <circle cx={triX0} cy={triY0} r={4} className="fill-amber-600 dark:fill-amber-400" />
            <circle cx={triX1} cy={triY1} r={4} className="fill-amber-600 dark:fill-amber-400" />

            <text
              x={(triX0 + triX1) / 2}
              y={Math.min(169, triY0 + 14)}
              textAnchor="middle"
              className="fill-amber-800 font-mono text-[10px] font-bold dark:fill-amber-300"
            >
              {notation === 'leibniz' ? 'dx' : 'ẋ·o'}
            </text>
            <text
              x={Math.min(378, triX1 + 8)}
              y={(triY0 + triY1) / 2 + 3}
              className="fill-amber-800 font-mono text-[10px] font-bold dark:fill-amber-300"
            >
              {notation === 'leibniz' ? 'dy' : 'ẏ·o'}
            </text>

            <text
              x={48}
              y={198}
              className="fill-zinc-700 font-mono text-[10.5px] font-semibold dark:fill-zinc-200"
            >
              {state.areaExpression}
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="leibniz-dx-slider">Differential Slice Width (dx)</label>
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
                dx = {state.dx.toFixed(2)}
              </span>
            </div>
            <input
              id="leibniz-dx-slider"
              type="range"
              min={0.1}
              max={0.75}
              step={0.05}
              value={dx}
              onChange={(e) => setDx(Number(e.target.value))}
              className="mt-1 w-full accent-amber-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="leibniz-x0-slider">Triangle Position (x₀)</label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                x₀ = {state.x0.toFixed(2)}
              </span>
            </div>
            <input
              id="leibniz-x0-slider"
              type="range"
              min={0.4}
              max={2.2}
              step={0.1}
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
              className="mt-1 w-full accent-blue-600"
            />
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            {notation === 'leibniz'
              ? 'Look how Leibniz’s symbols visually mirror geometry: dy/dx reminds you it came from tiny rise ÷ tiny run, while ∫ y dx reminds you area is the Summa (∫) of tall thin strips of height y and width dx!'
              : 'Newton’s dot notation ẏ is compact for time rates, yet hides the horizontal variable dx—making variable substitutions and multi-step integrals far harder to spot by eye.'}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 4B — Priority Feud Timeline & Linked-Gear Chain Rule Translator
// ============================================================================

const ERA_ORDER: { id: FeudEraId; short: string }[] = [
  { id: '1666-woolsthorpe', short: '1666 Plague' },
  { id: '1675-paris', short: '1675 Paris' },
  { id: '1684-print', short: '1684 Print' },
  { id: '1712-royalsociety', short: '1712 Feud' },
];

const LeibnizFeudGearsBench: React.FC = () => {
  const [eraId, setEraId] = useState<FeudEraId>('1675-paris');
  const [duDx, setDuDx] = useState<number>(2.0);
  const [dyDu, setDyDu] = useState<number>(1.5);

  const state = evaluateLeibnizFeudAndGears(eraId, duDx, dyDu);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="leibniz-feud-gears-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            The Great Priority War (1666–1712) &amp; Why Continental Science Chose dy/dx
          </div>
          <div className="mt-0.5 font-mono text-xs sm:text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {state.leibnizChainFormula}
          </div>
        </div>

        <div
          className="inline-flex flex-wrap rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Priority feud historical era"
        >
          {ERA_ORDER.map((era) => (
            <button
              key={era.id}
              type="button"
              role="tab"
              aria-selected={eraId === era.id}
              onClick={() => setEraId(era.id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                eraId === era.id
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {era.short}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        {/* Left Zone: Historical Archive Card + 3-Gear Chain Rule SVG */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-3 dark:border-[#28303D] dark:bg-[#0D1117]">
          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
            {state.milestone.yearLabel} — {state.milestone.headline}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
            {state.milestone.historicalDetail}
          </p>

          <svg
            viewBox="0 0 380 116"
            className="mt-2 max-h-[126px] w-full select-none"
            role="img"
            aria-label="Three linked brass gears showing Leibniz chain rule dy/dx equals dy/du times du/dx"
          >
            {/* Gear 1: Crank x */}
            <circle
              cx={64}
              cy={56}
              r={26}
              className="fill-blue-600/15 stroke-blue-600 dark:stroke-blue-400"
              strokeWidth={2.2}
            />
            <text
              x={64}
              y={54}
              textAnchor="middle"
              className="fill-blue-700 font-mono text-[11px] font-bold dark:fill-blue-300"
            >
              dx
            </text>
            <text
              x={64}
              y={68}
              textAnchor="middle"
              className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-400"
            >
              1 crank
            </text>

            {/* Gear 2: Intermediate Wheel u */}
            <circle
              cx={182}
              cy={56}
              r={32}
              className="fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400"
              strokeWidth={2.2}
            />
            <text
              x={182}
              y={53}
              textAnchor="middle"
              className="fill-amber-700 font-mono text-[11px] font-bold dark:fill-amber-300"
            >
              du/dx = {state.duDx.toFixed(1)}×
            </text>
            <text
              x={182}
              y={68}
              textAnchor="middle"
              className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-400"
            >
              du cancels!
            </text>

            {/* Gear 3: Output Hoist y */}
            <circle
              cx={308}
              cy={56}
              r={28}
              className="fill-emerald-600/15 stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth={2.2}
            />
            <text
              x={308}
              y={53}
              textAnchor="middle"
              className="fill-emerald-700 font-mono text-[11px] font-bold dark:fill-emerald-300"
            >
              dy/dx = {state.totalDyDx.toFixed(1)}×
            </text>
            <text
              x={308}
              y={68}
              textAnchor="middle"
              className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-400"
            >
              {state.dyDu.toFixed(1)} m/turn
            </text>

            {/* Connecting Drive Links */}
            <line
              x1={90}
              y1={56}
              x2={150}
              y2={56}
              strokeDasharray="4 2"
              className="stroke-zinc-400"
              strokeWidth={2}
            />
            <line
              x1={214}
              y1={56}
              x2={280}
              y2={56}
              strokeDasharray="4 2"
              className="stroke-zinc-400"
              strokeWidth={2}
            />
            <text
              x={190}
              y={106}
              textAnchor="middle"
              className="fill-zinc-600 font-mono text-[10px] font-semibold dark:fill-zinc-300"
            >
              Leibniz: (dy / du) · (du / dx) = dy / dx — “Symbols that think for you!”
            </text>
          </svg>
        </div>

        {/* Right Zone: Gear Ratio Sliders + Verdict */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="gear-dudx-slider">First Gear Ratio (du / dx)</label>
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
                {state.duDx.toFixed(1)} turns / crank
              </span>
            </div>
            <input
              id="gear-dudx-slider"
              type="range"
              min={0.5}
              max={4.0}
              step={0.5}
              value={duDx}
              onChange={(e) => setDuDx(Number(e.target.value))}
              className="mt-1 w-full accent-amber-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="gear-dydu-slider">Second Gear Ratio (dy / du)</label>
              <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                {state.dyDu.toFixed(1)} m / turn
              </span>
            </div>
            <input
              id="gear-dydu-slider"
              type="range"
              min={0.5}
              max={4.0}
              step={0.5}
              value={dyDu}
              onChange={(e) => setDyDu(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Historical Consequence:{' '}
            </span>
            {state.milestone.notationImpact}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 5A — Archimedes' Exhaustion Polygon Forge vs. 2-Line Antiderivative
// ============================================================================

const LAYER_FILL_CLASSES = [
  'fill-blue-600/40 stroke-blue-700 dark:stroke-blue-300',
  'fill-amber-500/50 stroke-amber-700 dark:stroke-amber-300',
  'fill-emerald-500/55 stroke-emerald-700 dark:stroke-emerald-300',
  'fill-purple-500/55 stroke-purple-700 dark:stroke-purple-300',
  'fill-rose-500/60 stroke-rose-700 dark:stroke-rose-300',
];

const ArchimedesPolygonForgeBench: React.FC<{
  config: MathLeibnizFtcLabConfig;
}> = ({ config }) => {
  const [layerK, setLayerK] = useState<number>(config.initialLayers ?? 1);
  const [showShortcut, setShowShortcut] = useState<boolean>(false);

  const state = evaluateArchimedesPolygonForge(layerK, showShortcut);

  // Arch y = 4 - x² on [-2, 2]: x ∈ [-2.2 .. 2.2] -> [44 .. 346], y ∈ [0 .. 4.4] -> [174 .. 26]
  const mapX = (x: number) => 195 + (x / 2.2) * 148;
  const mapY = (y: number) => 174 - (y / 4.4) * 148;

  const archPts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const xi = -2 + (4 * i) / 40;
    archPts.push(
      `${i === 0 ? 'M' : 'L'} ${mapX(xi).toFixed(1)} ${mapY(archimedesArchY(xi)).toFixed(1)}`
    );
  }
  const fullArchFillPath = `${archPts.join(' ')} Z`;

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="archimedes-polygon-forge-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Syracuse 250 BCE vs. 1670s · Parabolic Arch y = 4 − x² on [−2, 2]
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {showShortcut
              ? 'FTC 2-Line Shortcut: [4x − x³/3]₋₂² = 16/3 − (−16/3) = 32/3 = 10.6667 (Exact!)'
              : `${state.triangleCount} Archimedes Triangles · Area ${state.exhaustionArea.toFixed(4)} / 10.6667 (${state.pctExhausted.toFixed(2)}%)`}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowShortcut((s) => !s)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            showShortcut
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-amber-600 text-white hover:bg-amber-700'
          }`}
        >
          {showShortcut
            ? 'Back to Archimedes Triangles'
            : 'Flip Newton–Leibniz 2-Line Switch'}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 390 210"
            className="max-h-[246px] w-full select-none"
            role="img"
            aria-label="Parabolic arch packed with recursive Archimedes triangles compared against exact antiderivative area 32 over 3"
          >
            {/* Exact Antiderivative Golden Sweep when Shortcut is Active */}
            {showShortcut && (
              <path
                d={fullArchFillPath}
                className="fill-emerald-500/35 stroke-emerald-600"
                strokeWidth={1.5}
              />
            )}

            {/* Archimedes Recursive Triangles */}
            {!showShortcut &&
              state.triangles.map((tri, idx) => {
                const pts = tri.points
                  .map(([px, py]) => `${mapX(px).toFixed(1)},${mapY(py).toFixed(1)}`)
                  .join(' ');
                return (
                  <polygon
                    key={idx}
                    points={pts}
                    className={
                      LAYER_FILL_CLASSES[tri.layer % LAYER_FILL_CLASSES.length]
                    }
                    strokeWidth={0.9}
                  />
                );
              })}

            {/* Baseline & True Parabolic Arch */}
            <line
              x1={38}
              y1={174}
              x2={352}
              y2={174}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.4}
            />
            <path
              d={archPts.join(' ')}
              fill="none"
              className="stroke-zinc-900 dark:stroke-zinc-100"
              strokeWidth={2.2}
            />

            <text
              x={mapX(-2)}
              y={189}
              textAnchor="middle"
              className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
            >
              x = −2
            </text>
            <text
              x={mapX(0)}
              y={20}
              textAnchor="middle"
              className="fill-zinc-700 font-mono text-[10px] font-bold dark:fill-zinc-200"
            >
              Peak (0, 4)
            </text>
            <text
              x={mapX(2)}
              y={189}
              textAnchor="middle"
              className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
            >
              x = +2
            </text>

            <text
              x={195}
              y={203}
              textAnchor="middle"
              className="fill-zinc-700 font-mono text-[10px] font-semibold dark:fill-zinc-300"
            >
              {showShortcut
                ? 'Antiderivative F(x) = 4x − x³/3 solves ALL curved gaps in one line!'
                : `Polygon Sum (${state.triangleCount} Δs): ${state.exhaustionArea.toFixed(4)}  ·  Gap to 32/3: ${state.remainingGapArea.toFixed(4)}`}
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="archimedes-layer-slider">
                Archimedes Exhaustion Layers (k)
              </label>
              <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                {state.triangleCount} triangle{state.triangleCount > 1 ? 's' : ''}
              </span>
            </div>
            <input
              id="archimedes-layer-slider"
              type="range"
              min={0}
              max={4}
              step={1}
              value={layerK}
              onChange={(e) => {
                setShowShortcut(false);
                setLayerK(Number(e.target.value));
              }}
              className="mt-1.5 w-full accent-blue-600"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowShortcut(false);
                  setLayerK((k) => Math.min(4, k + 1));
                }}
                disabled={layerK >= 4 && !showShortcut}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                Pack Next Triangle Layer
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowShortcut(false);
                  setLayerK(0);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1.5 text-xs font-semibold text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            Archimedes proved each new wedge layer adds{' '}
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              1/4 of the previous layer
            </strong>{' '}
            (<code className="font-mono text-[11px]">8 + 2 + 1/2 + 1/8 + … → 32/3</code>
            )—a heroic 24-proposition geometric tour de force just for ONE parabola!
            Flip the{' '}
            <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
              Newton–Leibniz Switch
            </strong>{' '}
            to see why reversing differentiation changed civilization.
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// LAB 5B — Synchronized Slope–Area Inverse Machine (Fundamental Theorem)
// ============================================================================

const FtcSlopeAreaMachineBench: React.FC<{
  config: MathLeibnizFtcLabConfig;
}> = ({ config }) => {
  const [curveId, setCurveId] = useState<FtcMachineCurveId>(
    config.initialCurve ?? 'galileo-ramp'
  );
  const [wallX, setWallX] = useState<number>(config.initialX ?? 2.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (now - last >= 42) {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        setWallX((prev) => {
          const next = prev + dt * 0.9;
          if (next >= 3) {
            setIsPlaying(false);
            return 3;
          }
          return Number(next.toFixed(2));
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const state = evaluateFtcSlopeAreaMachine(curveId, wallX);

  // Stacked dual stages inside viewBox 0 0 420 226:
  // Upper graph (f(t) & shaded area A(x)): x ∈ [0..3] -> [34..394], y ∈ [0..maxRateY] -> [94..22]
  // Lower graph (A(t) & live tangent needle A'(x)): x ∈ [0..3] -> [34..394], y ∈ [0..maxAreaY] -> [198..126]
  const mapX = (t: number) => 34 + (t / 3.0) * 360;
  const mapUpperY = (ft: number) => 94 - (ft / state.maxRateY) * 72;
  const mapLowerY = (at: number) => 198 - (at / state.maxAreaY) * 72;

  const upperCurvePath = state.samples
    .map(
      (s, i) =>
        `${i === 0 ? 'M' : 'L'} ${mapX(s.t).toFixed(1)} ${mapUpperY(s.ft).toFixed(1)}`
    )
    .join(' ');

  const shadedSamples = state.samples.filter((s) => s.t <= state.wallX);
  const wallXPx = mapX(state.wallX);
  const wallUpperYPx = mapUpperY(state.heightFx);
  const shadedAreaPath =
    state.wallX <= 0.01
      ? ''
      : [
          `M ${mapX(0).toFixed(1)} 94`,
          ...shadedSamples.map(
            (s) => `L ${mapX(s.t).toFixed(1)} ${mapUpperY(s.ft).toFixed(1)}`
          ),
          `L ${wallXPx.toFixed(1)} ${wallUpperYPx.toFixed(1)}`,
          `L ${wallXPx.toFixed(1)} 94 Z`,
        ].join(' ');

  const lowerCurvePath = state.samples
    .map(
      (s, i) =>
        `${i === 0 ? 'M' : 'L'} ${mapX(s.t).toFixed(1)} ${mapLowerY(s.at).toFixed(1)}`
    )
    .join(' ');

  // Tangent needle on lower A(x) curve at wallX: Δt = ±0.42
  const tanHalfT = 0.42;
  const tLeft = Math.max(0, state.wallX - tanHalfT);
  const tRight = Math.min(3, state.wallX + tanHalfT);
  const aLeft =
    state.accumulatedAreaAx + state.areaTangentSlopeApx * (tLeft - state.wallX);
  const aRight =
    state.accumulatedAreaAx + state.areaTangentSlopeApx * (tRight - state.wallX);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="ftc-slope-area-machine-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            The Synchronized Inverse Machine · {state.rateFormula} ⇔ {state.areaFormula}
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`At x = ${state.wallX.toFixed(2)}: Curve Height f(x) = ${state.heightFx.toFixed(3)}  =  Area Slope A′(x) = ${state.areaTangentSlopeApx.toFixed(3)}`}
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E6E4DD] bg-[#F5F4EF] p-0.5 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="FTC curve selector"
        >
          {(
            [
              { id: 'galileo-ramp', label: 'Ramp 2x' },
              { id: 'parabola', label: 'Parabola x²' },
              { id: 'wave', label: 'Wave sin(x)+1.5' },
            ] as { id: FtcMachineCurveId; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={curveId === item.id}
              onClick={() => setCurveId(item.id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                curveId === item.id
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-center">
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 420 222"
            className="max-h-[252px] w-full select-none"
            role="img"
            aria-label="Dual synchronized upper curve f of x with shaded area and lower accumulated area A of x with matching tangent slope"
          >
            {/* UPPER STAGE: f(t) and Shaded Accumulated Area A(x) */}
            <text
              x={34}
              y={16}
              className="fill-blue-700 font-mono text-[10px] font-bold dark:fill-blue-300"
            >
              {`1. Height f(x) = ${state.heightFx.toFixed(2)}  ·  Shaded Area A(x) = ${state.accumulatedAreaAx.toFixed(2)}`}
            </text>
            <line
              x1={34}
              y1={94}
              x2={398}
              y2={94}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.2}
            />
            <line
              x1={34}
              y1={20}
              x2={34}
              y2={94}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.2}
            />
            {shadedAreaPath && (
              <path d={shadedAreaPath} className="fill-blue-500/25" />
            )}
            {/* Leading-edge golden ribbon dA = f(x) dx */}
            {state.wallX < 2.95 && (
              <rect
                x={wallXPx}
                y={wallUpperYPx}
                width={Math.max(3, mapX(state.wallX + state.sliverDx) - wallXPx)}
                height={Math.max(1, 94 - wallUpperYPx)}
                className="fill-amber-400/75 stroke-amber-600"
                strokeWidth={0.9}
              />
            )}
            <path
              d={upperCurvePath}
              fill="none"
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth={2.4}
            />
            <circle
              cx={wallXPx}
              cy={wallUpperYPx}
              r={4.5}
              className="fill-amber-500 stroke-white dark:stroke-zinc-900"
              strokeWidth={1.4}
            />

            {/* Synchronized Vertical Sweeper Wall linking Upper & Lower stages */}
            <line
              x1={wallXPx}
              y1={20}
              x2={wallXPx}
              y2={200}
              strokeDasharray="3 3"
              className="stroke-amber-500/80"
              strokeWidth={1.6}
            />

            {/* LOWER STAGE: Accumulated Area Curve A(x) and Live Tangent Needle A'(x) */}
            <text
              x={34}
              y={118}
              className="fill-emerald-700 font-mono text-[10px] font-bold dark:fill-emerald-300"
            >
              {`2. Area Curve A(x)  ·  Tangent Slope A′(x) = ${state.areaTangentSlopeApx.toFixed(2)} = f(x)`}
            </text>
            <line
              x1={34}
              y1={198}
              x2={398}
              y2={198}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.2}
            />
            <line
              x1={34}
              y1={124}
              x2={34}
              y2={198}
              className="stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth={1.2}
            />
            {[0, 1, 2, 3].map((tick) => {
              const tx = mapX(tick);
              return (
                <g key={tick}>
                  <line
                    x1={tx}
                    y1={198}
                    x2={tx}
                    y2={203}
                    className="stroke-zinc-400 dark:stroke-zinc-500"
                    strokeWidth={1}
                  />
                  <text
                    x={tx}
                    y={214}
                    textAnchor="middle"
                    className="fill-zinc-500 font-mono text-[9.5px] dark:fill-zinc-400"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            <path
              d={lowerCurvePath}
              fill="none"
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth={2.4}
            />
            {/* Live Tangent Slope Needle */}
            <line
              x1={mapX(tLeft)}
              y1={mapLowerY(aLeft)}
              x2={mapX(tRight)}
              y2={mapLowerY(aRight)}
              className="stroke-amber-500"
              strokeWidth={2.8}
            />
            <circle
              cx={wallXPx}
              cy={mapLowerY(state.accumulatedAreaAx)}
              r={4.5}
              className="fill-emerald-600 stroke-white dark:fill-emerald-400 dark:stroke-zinc-900"
              strokeWidth={1.4}
            />
          </svg>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <label htmlFor="ftc-wall-slider">Golden Sweeper Wall (x)</label>
              <span className="font-mono tabular-nums text-amber-700 dark:text-amber-300">
                x = {state.wallX.toFixed(2)}
              </span>
            </div>
            <input
              id="ftc-wall-slider"
              type="range"
              min={0}
              max={3}
              step={0.05}
              value={wallX}
              onChange={(e) => {
                setIsPlaying(false);
                setWallX(Number(e.target.value));
              }}
              className="mt-1.5 w-full accent-amber-600"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (wallX >= 3) setWallX(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause Sweep' : 'Sweep Wall Across'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setWallX(0);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1.5 text-xs font-semibold text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F5] p-2.5 text-xs leading-relaxed text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            Watch the thin gold ribbon{' '}
            <code className="font-mono text-[11px]">dA = f(x)·dx</code> on the top
            graph: wherever the blue curve{' '}
            <code className="font-mono text-[11px]">f(x)</code> is tall, shaded area
            grows rapidly so the bottom green curve’s gold tangent needle{' '}
            <code className="font-mono text-[11px]">A′(x)</code> tilts steep.{' '}
            <strong className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              dA / dx = f(x)
            </strong>
            —area growth speed IS curve height!
          </div>
        </div>
      </div>
    </div>
  );
};
