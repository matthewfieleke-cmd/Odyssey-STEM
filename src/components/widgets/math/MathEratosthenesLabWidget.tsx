import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { MathEratosthenesLabConfig } from '../../../types/curriculum';
import {
  ERATOSTHENES_PREDICTIONS,
  evaluateEratosthenesEarthShadow,
  type EratosthenesSunModel,
} from '../../../engine/historicalStemWave1Simulations';
import { PredictFirstGate } from '../PredictFirstGate';

interface MathEratosthenesLabWidgetProps {
  config: MathEratosthenesLabConfig;
}

export const MathEratosthenesLabWidget: React.FC<MathEratosthenesLabWidgetProps> = ({
  config,
}) => {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string | null>(null);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [arcKm, setArcKm] = useState<number>(config.initialArcKm ?? 800);
  const [sunModel, setSunModel] = useState<EratosthenesSunModel>('curved-parallel');
  const [showThirdCity, setShowThirdCity] = useState<boolean>(false);

  // Earth true scale gives Δθ ≈ (arcKm / 40000) * 360 so 800 km -> 7.2°!
  const computedShadowDeg = Number(((arcKm / 40000) * 360).toFixed(2));
  const state = evaluateEratosthenesEarthShadow(arcKm, computedShadowDeg, sunModel);

  // SVG Geometry (viewBox 0 0 432 228)
  // Earth center at (132, 114), radius R_svg = 74 so full 360° circle (y = 40..188) sits cleanly inside frame
  const cx = 132;
  const cy = 114;
  const rSvg = 74;
  // Visually exaggerate small angle slightly (3.0× capped) so 7.2° Z-angle is crystal clear to read while labeling exact 7.2°!
  const visualDeg = Math.min(52, Math.max(14, state.shadowAngleDeg * 3.0));
  const syeneRad = 0; // pointing straight right toward parallel incoming sunbeams from x = 416
  const alexRad = (-visualDeg * Math.PI) / 180; // north along curved meridian

  const syeneX = cx + rSvg * Math.cos(syeneRad);
  const syeneY = cy + rSvg * Math.sin(syeneRad);
  const alexX = cx + rSvg * Math.cos(alexRad);
  const alexY = cy + rSvg * Math.sin(alexRad);

  // Obelisk tip extending radially outward from Earth center through Alexandria
  const obeliskLen = 26;
  const tipX = cx + (rSvg + obeliskLen) * Math.cos(alexRad);
  const tipY = cy + (rSvg + obeliskLen) * Math.sin(alexRad);

  const resetAll = () => {
    setArcKm(config.initialArcKm ?? 800);
    setSunModel('curved-parallel');
    setShowThirdCity(false);
  };

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="eratosthenes-earth-lab"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Alexandria &amp; Syene Solstice Noon (~240 BCE) · Alternate Interior Z-Angle Survey
          </div>
          <div className="mt-0.5 font-mono text-sm sm:text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {`Shadow Δθ = ${state.shadowAngleDeg.toFixed(1)}° (1/${state.circleMultiplier.toFixed(1)} circle) · Arc s = ${state.arcDistanceKm} km → C = ${Math.round(
              state.estimatedCircumferenceKm
            ).toLocaleString()} km`}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F3EE] p-1 dark:bg-[#0F141C]">
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => setSunModel('curved-parallel')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              sunModel === 'curved-parallel'
                ? 'bg-white text-blue-700 shadow-xs dark:bg-[#1E2530] dark:text-blue-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Curved Earth + Parallel Sun
          </button>
          <button
            type="button"
            disabled={!predictionLocked}
            onClick={() => {
              setSunModel('flat-nearby-sun');
              setShowThirdCity(true);
            }}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              sunModel === 'flat-nearby-sun'
                ? 'bg-white text-amber-700 shadow-xs dark:bg-[#1E2530] dark:text-amber-300'
                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            Test Flat-Earth Rival
          </button>
        </div>
      </div>

      {/* Two-Zone Layout */}
      <div className="mt-3 grid grid-cols-1 gap-3.5 lg:grid-cols-12 lg:items-center">
        {/* Left Interactive SVG Stage */}
        <div className="lg:col-span-7 rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] p-2 dark:border-[#242C38] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 432 228"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Eratosthenes noon solstice diagram comparing Syene vertical well and Alexandria obelisk shadow angle"
          >
            {sunModel === 'curved-parallel' ? (
              <>
                {/* Parallel horizontal incoming sunbeams from right */}
                {[-52, -26, 0, 26].map((dy, idx) => (
                  <g key={idx}>
                    <line
                      x1={414}
                      y1={cy + dy}
                      x2={idx === 2 ? cx + rSvg - 14 : 196}
                      y2={cy + dy}
                      stroke="#D97706"
                      strokeWidth={1.5}
                      strokeDasharray={idx === 2 ? undefined : '4 3'}
                      opacity={0.75}
                    />
                  </g>
                ))}
                {/* Parallel sunbeam grazing the obelisk tip horizontally */}
                <line
                  x1={414}
                  y1={tipY}
                  x2={tipX - 32}
                  y2={tipY}
                  stroke="#D97706"
                  strokeWidth={2.2}
                />
                <text
                  x={414}
                  y={20}
                  textAnchor="end"
                  className="fill-amber-700 dark:fill-amber-400 text-[10px] font-semibold"
                >
                  Parallel Solstice Sunbeams ☀️
                </text>

                {/* Curved Earth cross-section */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={rSvg}
                  fill="rgba(37, 99, 235, 0.09)"
                  stroke="#2563EB"
                  strokeWidth={2}
                />

                {/* Highlighted Meridian Arc s between Syene and Alexandria */}
                <path
                  d={`M ${syeneX} ${syeneY} A ${rSvg} ${rSvg} 0 0 0 ${alexX} ${alexY}`}
                  fill="none"
                  stroke="#059669"
                  strokeWidth={4}
                />

                {/* Center-to-Syene radial line (straight down well!) */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={syeneX + 18}
                  y2={syeneY}
                  stroke="#059669"
                  strokeWidth={1.8}
                />
                {/* Syene well notch */}
                <rect
                  x={syeneX - 12}
                  y={syeneY - 3}
                  width={12}
                  height={6}
                  fill="#0284C7"
                  rx={1}
                />
                <text
                  x={syeneX + 8}
                  y={syeneY + 15}
                  className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-semibold"
                >
                  Syene Well (0° shadow)
                </text>

                {/* Transversal radial line: Earth Center -> Alexandria -> Obelisk Tip */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={tipX}
                  y2={tipY}
                  stroke="#2563EB"
                  strokeWidth={2.4}
                />
                {/* Alexandria Obelisk shaft */}
                <line
                  x1={alexX}
                  y1={alexY}
                  x2={tipX}
                  y2={tipY}
                  stroke="#1E293B"
                  className="dark:stroke-zinc-100"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                />

                {/* Shadow ray from Obelisk tip onto ground near Alexandria */}
                <line
                  x1={tipX}
                  y1={tipY}
                  x2={alexX - 2}
                  y2={tipY}
                  stroke="#DC2626"
                  strokeWidth={1.8}
                  strokeDasharray="3 2"
                />

                {/* Central Angle Δθ wedge */}
                <path
                  d={`M ${cx + 26} ${cy} A 26 26 0 0 0 ${cx + 26 * Math.cos(alexRad)} ${
                    cy + 26 * Math.sin(alexRad)
                  }`}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth={2.2}
                />
                <text
                  x={cx + 31}
                  y={cy - 7}
                  className="fill-red-600 dark:fill-red-400 font-mono text-[10px] font-bold"
                >
                  {`Δθ = ${state.shadowAngleDeg.toFixed(1)}°`}
                </text>

                {/* Alternate Interior Z-angle label at Obelisk Tip */}
                <circle cx={tipX} cy={tipY} r={3.2} fill="#DC2626" />
                <text
                  x={tipX + 7}
                  y={tipY - 6}
                  className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[10px] font-bold"
                >
                  {`Alexandria Shadow = ${state.shadowAngleDeg.toFixed(1)}°`}
                </text>

                {/* Optional 3rd-City Meridian Check (Rhodes / 2×s) */}
                {showThirdCity && (
                  <g>
                    <circle
                      cx={cx + rSvg * Math.cos(alexRad * 1.75)}
                      cy={cy + rSvg * Math.sin(alexRad * 1.75)}
                      r={4}
                      fill="#7C3AED"
                    />
                    <text
                      x={Math.max(92, cx + (rSvg + 14) * Math.cos(alexRad * 1.75))}
                      y={Math.max(22, cy + (rSvg + 14) * Math.sin(alexRad * 1.75) - 4)}
                      textAnchor="middle"
                      className="fill-violet-700 dark:fill-violet-300 font-mono text-[9px] font-bold"
                    >
                      {`3rd City (${state.thirdCityDistanceKm} km): ${state.curvedThirdCityAngleDeg.toFixed(1)}°`}
                    </text>
                  </g>
                )}

                <text
                  x={14}
                  y={216}
                  className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[10px]"
                >
                  {`Modern Earth = 40,008 km · Eratosthenes Error = ${state.percentErrorVsModern.toFixed(2)}%`}
                </text>
              </>
            ) : (
              /* Flat-Earth Nearby-Sun Rival Test (Broken by 3rd City!) */
              <>
                <text
                  x={16}
                  y={20}
                  className="fill-amber-700 dark:fill-amber-400 text-[10.5px] font-bold"
                >
                  Why a 3rd Meridian City Refutes the Flat-Earth Nearby-Sun Claim
                </text>
                {/* Flat baseline */}
                <line x1={32} y1={184} x2={404} y2={184} stroke="#64748B" strokeWidth={2.5} />

                {/* Nearby local sun directly above Syene (x = 96, y = 56) */}
                <circle cx={96} cy={56} r={9.5} fill="#F59E0B" />
                <text
                  x={96}
                  y={39}
                  textAnchor="middle"
                  className="fill-amber-700 dark:fill-amber-300 font-mono text-[9.2px] font-semibold"
                >
                  {`Close Sun (${Math.round(state.flatSunAltitudeKm).toLocaleString()} km)`}
                </text>

                {/* Syene at x = 96 */}
                <line x1={96} y1={66} x2={96} y2={184} stroke="#059669" strokeWidth={1.8} />
                <text
                  x={96}
                  y={200}
                  textAnchor="middle"
                  className="fill-emerald-700 dark:fill-emerald-400 text-[9.5px] font-semibold"
                >
                  Syene (0°)
                </text>

                {/* Alexandria at x = 224 */}
                <line x1={224} y1={148} x2={224} y2={184} stroke="#2563EB" strokeWidth={3.2} />
                <line
                  x1={96}
                  y1={56}
                  x2={242}
                  y2={184}
                  stroke="#D97706"
                  strokeWidth={1.6}
                  strokeDasharray="4 2"
                />
                <text
                  x={224}
                  y={200}
                  textAnchor="middle"
                  className="fill-blue-700 dark:fill-blue-300 font-mono text-[9.5px] font-semibold"
                >
                  {`Alexandria (${state.shadowAngleDeg.toFixed(1)}°)`}
                </text>

                {/* 3rd City (2× distance) at x = 352 */}
                <line x1={352} y1={148} x2={352} y2={184} stroke="#7C3AED" strokeWidth={3.2} />
                <line
                  x1={96}
                  y1={56}
                  x2={384}
                  y2={184}
                  stroke="#DC2626"
                  strokeWidth={1.7}
                  strokeDasharray="4 2"
                />
                <text
                  x={352}
                  y={200}
                  textAnchor="middle"
                  className="fill-violet-700 dark:fill-violet-300 font-mono text-[9.5px] font-semibold"
                >
                  {`3rd City (${state.thirdCityDistanceKm} km)`}
                </text>

                {/* Quantitative Mismatch Box */}
                <rect
                  x={172}
                  y={46}
                  width={246}
                  height={56}
                  rx={8}
                  fill="rgba(220, 38, 38, 0.08)"
                  stroke="#DC2626"
                  strokeWidth={1}
                />
                <text
                  x={182}
                  y={64}
                  className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.8px] font-bold"
                >
                  {`Observed on Curved Earth: ${state.curvedThirdCityAngleDeg.toFixed(2)}°`}
                </text>
                <text
                  x={182}
                  y={80}
                  className="fill-red-700 dark:fill-red-400 font-mono text-[9.8px] font-bold"
                >
                  {`Flat-Sun Prediction:      ${state.flatThirdCityAngleDeg.toFixed(2)}° (Fails!)`}
                </text>
                <text
                  x={182}
                  y={94}
                  className="fill-zinc-600 dark:fill-zinc-300 text-[9.3px]"
                >
                  Real meridian shadows grow linearly with km (Δθ ∝ s)!
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Right Control & Predict-First Deck */}
        <div className="lg:col-span-5 space-y-3">
          <PredictFirstGate
            question="At solstice noon, sunbeams shine straight to the bottom of Syene’s vertical well (0°) while casting a 7.2° shadow off Alexandria’s upright obelisk. Which hidden angle equals 7.2°?"
            choices={ERATOSTHENES_PREDICTIONS}
            selectedId={selectedPredictionId}
            locked={predictionLocked}
            accentHex="#2563EB"
            onSelect={setSelectedPredictionId}
            onLock={() => setPredictionLocked(true)}
            onRevisitPrediction={() => setPredictionLocked(false)}
          />

          {predictionLocked && (
            <div className="space-y-2.5" data-testid="eratosthenes-controls">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  <label htmlFor="eratosthenes-arc-slider">
                    Bematist Paced Meridian Distance (s)
                  </label>
                  <span className="font-mono tabular-nums text-blue-700 dark:text-blue-300">
                    {`${state.arcDistanceKm} km (${Math.round(state.arcDistanceKm / 0.16).toLocaleString()} stadia)`}
                  </span>
                </div>
                <input
                  id="eratosthenes-arc-slider"
                  type="range"
                  min={400}
                  max={2000}
                  step={50}
                  value={arcKm}
                  onChange={(e) => setArcKm(Number(e.target.value))}
                  className="mt-1 w-full accent-blue-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setArcKm(800)}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  Syene–Alexandria (800 km · 7.2°)
                </button>
                <button
                  type="button"
                  onClick={() => setShowThirdCity((v) => !v)}
                  className="rounded-lg border border-[#E6E4DD] bg-[#FAF9F5] px-2.5 py-1 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#2A3241] dark:bg-[#10151D] dark:text-zinc-200 whitespace-nowrap shrink-0"
                >
                  {showThirdCity ? 'Hide 3rd City Check' : 'Add 3rd City Check'}
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DD] px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:border-[#2A3241] dark:text-zinc-400 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#ECEAE3] bg-[#FAF9F5] px-3 py-2 text-xs leading-relaxed text-zinc-700 dark:border-[#242C38] dark:bg-[#10151D] dark:text-zinc-300">
                Because <code className="font-mono font-semibold">7.2° / 360° = 1 / 50</code> of a
                full circle, multiplying the bematists’{' '}
                <code className="font-mono font-semibold">800 km</code> walk by{' '}
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">50</strong>{' '}
                gives Earth’s entire circumference (
                <code className="font-mono font-semibold">40,000 km</code>, radius{' '}
                <code className="font-mono font-semibold">
                  {Math.round(state.estimatedRadiusKm).toLocaleString()} km
                </code>
                ) without ever leaving Egypt!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
