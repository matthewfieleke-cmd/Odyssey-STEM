import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';
import type { PhysicsKeplerLabConfig } from '../../../types/curriculum';
import {
  KEPLER_SOLAR_SYSTEM_PLANETS,
  MARS_TRUE_ECCENTRICITY,
  evaluateCustomKeplerPlanet,
  evaluateKeplerEqualAreaState,
  evaluateTwoPinStringEllipse,
  evaluateTychoMarsOrbitFit,
  type MarsOrbitHypothesisMode,
} from '../../../engine/clockworkUniverseSimulations';

interface PhysicsKeplerLabWidgetProps {
  config: PhysicsKeplerLabConfig;
}

export const PhysicsKeplerLabWidget: React.FC<PhysicsKeplerLabWidgetProps> = ({ config }) => {
  switch (config.mode) {
    case 'ellipse-pins':
      return <KeplerTwoPinStringLab config={config} />;
    case 'tycho-mars-fit':
      return <KeplerTychoMarsFitLab config={config} />;
    case 'equal-areas':
      return <KeplerEqualAreasLab config={config} />;
    case 'harmonic-third-law':
      return <KeplerHarmonicThirdLawLab config={config} />;
  }
};

// ---------------------------------------------------------------------------
// Lab 1A (P7.3 Step 1): Two-Pin & Taut-String Virtual Ellipse Drawing Board
// ---------------------------------------------------------------------------
const KeplerTwoPinStringLab: React.FC<{ config: PhysicsKeplerLabConfig }> = ({ config }) => {
  const [eccentricity, setEccentricity] = useState<number>(config.initialEccentricity ?? 0.55);
  const [angleDeg, setAngleDeg] = useState<number>(config.initialPinAngleDeg ?? 58);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  useEffect(() => {
    if (!isDrawing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsedMs = now - last;
      if (elapsedMs >= 42) {
        const dt = Math.min(0.1, elapsedMs / 1000);
        last = now;
        setAngleDeg((prev) => (prev + dt * 95) % 360);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isDrawing]);

  const state = evaluateTwoPinStringEllipse(eccentricity, angleDeg, 5);

  const cx = 182;
  const cy = 104;
  const scale = 25; // 5 units -> 125 px

  const toX = (x: number) => cx + x * scale;
  const toY = (y: number) => cy - y * scale;

  const sunX = toX(state.pin1Sun.x);
  const sunY = toY(state.pin1Sun.y);
  const f2X = toX(state.pin2Empty.x);
  const f2Y = toY(state.pin2Empty.y);
  const pX = toX(state.stylusPoint.x);
  const pY = toY(state.stylusPoint.y);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="kepler-two-pin-ellipse-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Lab 1A · Two-Pin &amp; Taut-String Ellipse Construction
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            r₁ ({state.r1FromSun.toFixed(2)}) + r₂ ({state.r2FromEmptyFocus.toFixed(2)}) ={' '}
            {state.sumR1PlusR2.toFixed(2)} (Constant 2a!)
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-start">
        {/* Left Stage: Drawing Board SVG */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 364 210"
            className="mx-auto h-auto max-h-[252px] w-full select-none"
            role="img"
            aria-label="Two-pin and taut-string ellipse construction board"
          >
            {/* Reference Greek Circle of radius a */}
            <circle
              cx={cx}
              cy={cy}
              r={state.semiMajorA * scale}
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.2}
              strokeDasharray="4 4"
              opacity={0.55}
            />

            {/* Major & Minor Axes */}
            <line
              x1={cx - state.semiMajorA * scale - 10}
              y1={cy}
              x2={cx + state.semiMajorA * scale + 10}
              y2={cy}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1.2}
            />
            <line
              x1={cx}
              y1={cy - state.semiMajorA * scale + 10}
              x2={cx}
              y2={cy + state.semiMajorA * scale - 10}
              className="stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth={1.2}
            />

            {/* Traced Ellipse */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={state.semiMajorA * scale}
              ry={state.semiMinorB * scale}
              fill="rgba(37, 99, 235, 0.05)"
              stroke="#2563EB"
              strokeWidth={2.8}
            />

            {/* Taut String Segments: F2 -> P and F1 (Sun) -> P */}
            <line x1={f2X} y1={f2Y} x2={pX} y2={pY} stroke="#059669" strokeWidth={2.2} />
            <line x1={sunX} y1={sunY} x2={pX} y2={pY} stroke="#D97706" strokeWidth={2.4} />

            {/* Empty Focus Pin F2 */}
            <circle cx={f2X} cy={f2Y} r={5} fill="#059669" stroke="#FFFFFF" strokeWidth={1.5} />
            <text
              x={f2X}
              y={f2Y + 17}
              textAnchor="middle"
              className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[9.5px] font-bold"
            >
              {state.isPerfectGreekCircle ? 'Both Pins Merged (Center)' : 'Empty Focus F₂'}
            </text>

            {/* Sun Focus Pin F1 */}
            <circle cx={sunX} cy={sunY} r={7.5} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={2} />
            {!state.isPerfectGreekCircle && (
              <text
                x={sunX}
                y={sunY + 18}
                textAnchor="middle"
                className="fill-amber-700 dark:fill-amber-400 font-mono text-[9.5px] font-bold"
              >
                Sun Focus F₁
              </text>
            )}

            {/* Moving Stylus / Planet Point P */}
            <circle cx={pX} cy={pY} r={6} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
            <text
              x={pX}
              y={pY > cy ? pY + 15 : pY - 10}
              textAnchor="middle"
              className="fill-blue-700 dark:fill-blue-300 font-mono text-[9.5px] font-bold"
            >
              Planet P
            </text>
          </svg>
        </div>

        {/* Right Control & Geometry Deck */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Greek Circle (e=0)', e: 0 },
              { label: 'Mars (e=0.093)', e: 0.093 },
              { label: 'Stretched (e=0.60)', e: 0.6 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setEccentricity(p.e)}
                className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  Math.abs(eccentricity - p.e) < 0.015
                    ? 'border-amber-600 bg-amber-50 text-amber-950 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-100'
                    : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1.5 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 text-xs font-medium text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300">
            <div className="flex items-center justify-between">
              <span>Pin Separation (Eccentricity e)</span>
              <span className="font-mono font-bold tabular-nums">{state.eccentricity.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.78}
              step={0.005}
              value={eccentricity}
              aria-label="Ellipse eccentricity e"
              onChange={(e) => setEccentricity(Number(e.target.value))}
              className="accent-amber-600"
            />
          </label>

          <div className="flex items-center gap-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <button
              type="button"
              onClick={() => setIsDrawing((d) => !d)}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-700 transition-colors"
            >
              {isDrawing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isDrawing ? 'Pause' : 'Sweep Loop'}
            </button>
            <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="font-mono text-[11px] tabular-nums">
                Angle: {Math.round(state.stylusAngleDeg)}°
              </span>
              <input
                type="range"
                min={0}
                max={359}
                step={1}
                value={angleDeg}
                aria-label="Stylus angle around string loop"
                onChange={(e) => {
                  setIsDrawing(false);
                  setAngleDeg(Number(e.target.value));
                }}
                className="accent-blue-600"
              />
            </label>
          </div>

          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            {state.isPerfectGreekCircle
              ? 'At e = 0, both pins sit on the exact same center point: r₁ = r₂ = a, tracing Euclid’s perfect circle.'
              : `No matter where Planet P glides, Sun segment r₁ (${state.r1FromSun.toFixed(2)}) + empty-focus segment r₂ (${state.r2FromEmptyFocus.toFixed(2)}) stays locked at 2a = 10.00!`}
          </p>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Lab 1B (P7.3 Step 3): Morph Greek Circle to Ellipse Against Tycho's Mars Data
// ---------------------------------------------------------------------------
const KeplerTychoMarsFitLab: React.FC<{ config: PhysicsKeplerLabConfig }> = ({ config }) => {
  const initialMode: MarsOrbitHypothesisMode =
    config.initialModelKind === 'greek-circle'
      ? 'greek-centered-circle'
      : config.initialModelKind === 'kepler-ellipse'
        ? 'kepler-ellipse'
        : 'greek-equant-circle';

  const [mode, setMode] = useState<MarsOrbitHypothesisMode>(initialMode);
  const [candidateE, setCandidateE] = useState<number>(config.initialEccentricity ?? 0.03);

  const fit = evaluateTychoMarsOrbitFit(mode, candidateE);

  const cx = 186;
  const cy = 104;
  // Exaggerate visual radial difference slightly ONLY on error vectors while drawing true geometric scale
  const scale = 52; // 1.524 AU * 52 ≈ 79 px

  const toX = (auX: number) => cx + auX * scale;
  const toY = (auY: number) => cy - auY * scale;

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="kepler-tycho-mars-fit-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Lab 1B · Kepler’s “War on Mars” Against Tycho Brahe’s Ledger (±2′ Precision)
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {fit.matchesTychoLedger ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            )}
            <span>Max Discrepancy: {fit.maxErrorArcmin.toFixed(1)} arcminutes</span>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.35fr_1.05fr] lg:items-start">
        {/* Left Stage: Sky Comparison SVG */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 368 208"
            className="mx-auto h-auto max-h-[252px] w-full select-none"
            role="img"
            aria-label="Comparison of Mars orbit hypothesis against 8 Tycho Brahe sky sightings"
          >
            {/* Sun at (0, 0) */}
            <circle cx={cx} cy={cy} r={8.5} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={2} />
            <text
              x={cx}
              y={cy + 20}
              textAnchor="middle"
              className="fill-amber-700 dark:fill-amber-400 font-mono text-[9.5px] font-bold"
            >
              Sun (Focus)
            </text>

            {/* Candidate Model Curve */}
            <ellipse
              cx={toX(-fit.sunOffsetAu)}
              cy={cy}
              rx={1.524 * scale}
              ry={fit.semiMinorAu * scale}
              fill="none"
              stroke={fit.matchesTychoLedger ? '#059669' : '#2563EB'}
              strokeWidth={2.4}
              strokeDasharray={fit.matchesTychoLedger ? undefined : '5 3'}
            />

            {/* 8 Tycho Brahe Mars Sightings (Red Brass Crosshairs) vs Candidate Positions */}
            {fit.sightings.map((s) => {
              const tx = toX(s.tychoTruePosAu.x);
              const ty = toY(s.tychoTruePosAu.y);
              // Magnify tiny octant visual vector slightly so the 8' mismatch is legible to the naked eye
              const errScale = mode === 'greek-equant-circle' ? 14 : 3.2;
              const mx = tx + (s.modelPosAu.x - s.tychoTruePosAu.x) * scale * errScale;
              const my = ty - (s.modelPosAu.y - s.tychoTruePosAu.y) * scale * errScale;
              const aligned = s.angularErrorArcmin <= 2.0;

              return (
                <g key={s.id}>
                  {!aligned && (
                    <line
                      x1={tx}
                      y1={ty}
                      x2={mx}
                      y2={my}
                      stroke="#DC2626"
                      strokeWidth={1.8}
                    />
                  )}
                  {/* Tycho Brahe True Mars Ledger Point */}
                  <circle
                    cx={tx}
                    cy={ty}
                    r={4.5}
                    fill={aligned ? '#059669' : '#DC2626'}
                    stroke="#FFFFFF"
                    strokeWidth={1.4}
                  />
                  {/* Model prediction hollow ring when misaligned */}
                  {!aligned && (
                    <circle
                      cx={mx}
                      cy={my}
                      r={3.5}
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth={1.6}
                    />
                  )}
                  {(s.angleDeg === 45 || s.angleDeg === 135 || s.angleDeg === 0 || s.angleDeg === 180) && (
                    <text
                      x={tx + (tx >= cx ? 9 : -9)}
                      y={ty + (ty >= cy ? 11 : -6)}
                      textAnchor={tx >= cx ? 'start' : 'end'}
                      className={`font-mono text-[9px] font-bold tabular-nums ${
                        aligned
                          ? 'fill-emerald-700 dark:fill-emerald-400'
                          : 'fill-red-600 dark:fill-red-400'
                      }`}
                    >
                      {s.angularErrorArcmin.toFixed(1)}′
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Control & Hypothesis Deck */}
        <div className="space-y-2">
          {/* 3 Historical Hypothesis Buttons */}
          <div className="grid grid-cols-1 gap-1.5">
            {(
              [
                {
                  id: 'greek-centered-circle' as const,
                  title: '1. Centered Greek Circle',
                  sub: 'Sun at center · 321′ error',
                },
                {
                  id: 'greek-equant-circle' as const,
                  title: '2. Best Off-Center Circle',
                  sub: 'Famous stubborn 8.0′ error!',
                },
                {
                  id: 'kepler-ellipse' as const,
                  title: '3. Morph Kepler Ellipse',
                  sub: 'Sun at focus · tune e → 0.093',
                },
              ]
            ).map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`flex min-h-[40px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/90 text-blue-950 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-100'
                      : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                  }`}
                >
                  <span className="text-xs font-bold whitespace-nowrap">{item.title}</span>
                  <span className="font-mono text-[10.5px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                    {item.sub}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Eccentricity Morph Slider */}
          <div className="space-y-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="font-mono whitespace-nowrap tabular-nums">
                Ellipse e: {fit.eccentricity.toFixed(3)}
              </span>
              <input
                type="range"
                min={0}
                max={0.2}
                step={0.002}
                value={mode === 'kepler-ellipse' ? candidateE : fit.eccentricity}
                aria-label="Candidate Mars orbital eccentricity"
                onChange={(e) => {
                  setMode('kepler-ellipse');
                  setCandidateE(Number(e.target.value));
                }}
                className="flex-1 accent-emerald-600"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                setMode('kepler-ellipse');
                setCandidateE(MARS_TRUE_ECCENTRICITY);
              }}
              className="min-h-[36px] w-full rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold whitespace-nowrap text-white hover:bg-emerald-700 transition-colors"
            >
              Lock Mars e = 0.093
            </button>
          </div>

          <p className="text-xs font-medium leading-relaxed text-zinc-700 dark:text-zinc-300">
            {fit.verdictLabel}
          </p>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Lab 2 (P7.4): Kepler's Second Law — Equal Areas Swept in Equal Times
// ---------------------------------------------------------------------------
const KeplerEqualAreasLab: React.FC<{ config: PhysicsKeplerLabConfig }> = ({ config }) => {
  const [eccentricity, setEccentricity] = useState<number>(config.initialEccentricity ?? 0.48);
  const [meanFrac, setMeanFrac] = useState<number>(0.04);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsedMs = now - last;
      if (elapsedMs >= 42) {
        const dt = Math.min(0.1, elapsedMs / 1000);
        last = now;
        // Mean anomaly advances uniformly in time -> planet naturally speeds up at perihelion and slows at aphelion!
        setMeanFrac((prev) => (prev + dt * 0.16) % 1);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const state = evaluateKeplerEqualAreaState(eccentricity, meanFrac, 0.1);

  const cx = 182;
  const cy = 106;
  const scale = 82;

  const toX = (auX: number) => cx + auX * scale;
  const toY = (auY: number) => cy - auY * scale;

  const polyPoints = (verts: { x: number; y: number }[]) =>
    verts.map((v) => `${toX(v.x).toFixed(1)},${toY(v.y).toFixed(1)}`).join(' ');

  const sunX = toX(state.sunFocusAu.x);
  const sunY = toY(state.sunFocusAu.y);
  const pX = toX(state.planetPosAu.x);
  const pY = toY(state.planetPosAu.y);

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="kepler-equal-areas-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Kepler’s Second Law · Equal Areas in Equal Times (Δt = 10% of Year Each)
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            Distance r = {state.currentDistanceAu.toFixed(2)} AU · Speed ={' '}
            {state.currentSpeedKmS.toFixed(1)} km/s
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.38fr_1fr] lg:items-start">
        {/* Left Stage: Equal-Area Wedges SVG */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 364 210"
            className="mx-auto h-auto max-h-[252px] w-full select-none"
            role="img"
            aria-label="Orbiting planet sweeping equal-area wedges at perihelion and aphelion"
          >
            {/* Elliptical Track */}
            <ellipse
              cx={cx}
              cy={cy}
              rx={state.semiMajorAu * scale}
              ry={state.semiMinorAu * scale}
              fill="none"
              stroke="#64748B"
              strokeWidth={2}
            />

            {/* Aphelion Wedge (Long & Narrow, Slow) */}
            <polygon
              points={polyPoints(state.aphelionWedge.verticesAu)}
              fill="rgba(37, 99, 235, 0.24)"
              stroke="#2563EB"
              strokeWidth={1.6}
            />

            {/* Perihelion Wedge (Short & Wide, Fast) */}
            <polygon
              points={polyPoints(state.perihelionWedge.verticesAu)}
              fill="rgba(217, 119, 6, 0.28)"
              stroke="#D97706"
              strokeWidth={1.6}
            />

            {/* Live Tether Line From Sun to Planet */}
            <line
              x1={sunX}
              y1={sunY}
              x2={pX}
              y2={pY}
              stroke="#059669"
              strokeWidth={1.8}
              strokeDasharray="3 2"
            />

            {/* Sun at Focus */}
            <circle cx={sunX} cy={sunY} r={8.5} fill="#F59E0B" stroke="#FEF3C7" strokeWidth={2} />
            <text
              x={sunX}
              y={sunY + 20}
              textAnchor="middle"
              className="fill-amber-700 dark:fill-amber-400 font-mono text-[9.5px] font-bold"
            >
              Sun
            </text>

            {/* Moving Planet */}
            <circle cx={pX} cy={pY} r={6} fill="#059669" stroke="#FFFFFF" strokeWidth={2} />

            {/* Labels for Aphelion vs Perihelion */}
            <text
              x="16"
              y="18"
              className="fill-blue-700 dark:fill-blue-400 font-mono text-[9.5px] font-bold"
            >
              Aphelion (Far · {state.aphelionSpeedKmS} km/s)
            </text>
            <text
              x="348"
              y="18"
              textAnchor="end"
              className="fill-amber-700 dark:fill-amber-400 font-mono text-[9.5px] font-bold"
            >
              Perihelion (Near · {state.perihelionSpeedKmS} km/s)
            </text>
          </svg>
        </div>

        {/* Right Control & Equal-Area Proof Deck */}
        <div className="space-y-2.5">
          {/* Equal-Area Proof Comparison Cards */}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
              <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                Near-Sun Wedge (0.10 yr)
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                Area = {state.perihelionWedge.areaPercentOfOrbit.toFixed(1)}%
              </div>
              <div className="font-mono text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
                {state.perihelionWedge.midRadiusAu} AU × Wide arc
              </div>
            </div>
            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
              <div className="text-[11px] font-bold text-blue-800 dark:text-blue-300">
                Far-Sun Wedge (0.10 yr)
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                Area = {state.aphelionWedge.areaPercentOfOrbit.toFixed(1)}%
              </div>
              <div className="font-mono text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
                {state.aphelionWedge.midRadiusAu} AU × Skinny arc
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-emerald-700 transition-colors"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? 'Pause Orbit' : 'Play Orbit'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setMeanFrac(0);
                }}
                className="min-h-[38px] rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-zinc-700 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-200"
              >
                Perihelion
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setMeanFrac(0.5);
                }}
                className="min-h-[38px] rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-zinc-700 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-200"
              >
                Aphelion
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="font-mono whitespace-nowrap tabular-nums">
                Eccentricity e: {state.eccentricity.toFixed(2)}
              </span>
              <input
                type="range"
                min={0}
                max={0.65}
                step={0.01}
                value={eccentricity}
                aria-label="Orbit eccentricity e"
                onChange={(e) => setEccentricity(Number(e.target.value))}
                className="flex-1 accent-emerald-600"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Lab 3 (P7.5): Kepler's Third Law — Multi-Planet Orbit Racer & Descartes T²=a³ Graph
// ---------------------------------------------------------------------------
const KeplerHarmonicThirdLawLab: React.FC<{ config: PhysicsKeplerLabConfig }> = ({ config }) => {
  const [graphMode, setGraphMode] = useState<'linearized-t2-a3' | 'raw-t-a'>('linearized-t2-a3');
  const [selectedId, setSelectedId] = useState<string>(config.initialPlanetId ?? 'mars');
  const [customAu, setCustomAu] = useState<number>(config.initialCustomAu ?? 2.8);
  const [simYears, setSimYears] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsedMs = now - last;
      if (elapsedMs >= 42) {
        const dt = Math.min(0.1, elapsedMs / 1000);
        last = now;
        setSimYears((prev) => prev + dt * 0.55);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const customPlanet = evaluateCustomKeplerPlanet(customAu);
  const allWorlds = [...KEPLER_SOLAR_SYSTEM_PLANETS, customPlanet];
  const activeWorld = allWorlds.find((w) => w.id === selectedId) ?? allWorlds[3];

  // Right-half Descartes Graph bounds
  const gLeft = 198;
  const gRight = 352;
  const gTop = 24;
  const gBottom = 178;
  const gW = gRight - gLeft;
  const gH = gBottom - gTop;

  const maxLinearBound = activeWorld.semiMajorAu > 3.5 ? 900 : 28;
  const toGraphX = (val: number, maxVal: number) =>
    gLeft + Math.min(1, Math.max(0, val / maxVal)) * gW;
  const toGraphY = (val: number, maxVal: number) =>
    gBottom - Math.min(1, Math.max(0, val / maxVal)) * gH;

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-3.5 sm:p-4 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="kepler-third-law-lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Kepler’s Third Law (Harmonices Mundi, 1619) · Orbit Racer &amp; Descartes Graph
          </div>
          <div className="mt-0.5 font-mono text-base sm:text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {activeWorld.name}: a³ = {activeWorld.aCubed} · T² = {activeWorld.tSquared} → T²/a³ ={' '}
            {activeWorld.harmonyRatioT2OverA3.toFixed(2)}
          </div>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#E6E4DD] bg-[#F8F7F3] p-1 dark:border-[#28303D] dark:bg-[#0D1117]"
          role="tablist"
          aria-label="Switch Descartes graph axes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={graphMode === 'raw-t-a'}
            onClick={() => setGraphMode('raw-t-a')}
            className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              graphMode === 'raw-t-a'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#1E2633] dark:text-zinc-50'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            T vs. a (Curve)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={graphMode === 'linearized-t2-a3'}
            onClick={() => setGraphMode('linearized-t2-a3')}
            className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              graphMode === 'linearized-t2-a3'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-[#1E2633] dark:text-zinc-50'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            T² vs. a³ (Slope 1!)
          </button>
        </div>
      </div>

      <div className="mt-3 grid gap-3.5 lg:grid-cols-[1.42fr_0.98fr] lg:items-start">
        {/* Left Stage: Dual SVG (Orbit Racer + Descartes XY Graph) */}
        <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
          <svg
            viewBox="0 0 368 206"
            className="mx-auto h-auto max-h-[252px] w-full select-none"
            role="img"
            aria-label="Multi-planet solar system orbit racer paired with Descartes T-squared versus a-cubed graph"
          >
            {/* LEFT PANEL: Live Solar System Orbit Racer */}
            <circle cx="86" cy="101" r="6.5" fill="#F59E0B" />
            {allWorlds.map((planet) => {
              const rPx = Math.sqrt(planet.semiMajorAu) * 23.5;
              const angle = (simYears / planet.periodYears) * 2 * Math.PI;
              const px = 86 + rPx * Math.cos(angle);
              const py = 101 - rPx * Math.sin(angle);
              const isSel = planet.id === activeWorld.id;
              return (
                <g key={planet.id}>
                  <circle
                    cx="86"
                    cy="101"
                    r={rPx}
                    fill="none"
                    stroke={isSel ? planet.colorHex : '#94A3B8'}
                    strokeWidth={isSel ? 1.8 : 0.8}
                    strokeDasharray={planet.id === 'custom' ? '3 2' : undefined}
                    opacity={isSel ? 0.9 : 0.4}
                  />
                  <circle
                    cx={px}
                    cy={py}
                    r={isSel ? 4.8 : 3.2}
                    fill={planet.colorHex}
                    stroke="#FFFFFF"
                    strokeWidth={isSel ? 1.5 : 0.8}
                  />
                </g>
              );
            })}
            <text
              x="86"
              y="196"
              textAnchor="middle"
              className="fill-zinc-600 dark:fill-zinc-400 font-mono text-[9.5px] font-semibold tabular-nums"
            >
              Elapsed: {simYears.toFixed(1)} Earth yrs
            </text>

            {/* RIGHT PANEL: Descartes XY Coordinate Graph */}
            <line
              x1={gLeft}
              y1={gBottom}
              x2={gRight}
              y2={gBottom}
              className="stroke-zinc-700 dark:stroke-zinc-300"
              strokeWidth={1.6}
            />
            <line
              x1={gLeft}
              y1={gBottom}
              x2={gLeft}
              y2={gTop}
              className="stroke-zinc-700 dark:stroke-zinc-300"
              strokeWidth={1.6}
            />

            {graphMode === 'linearized-t2-a3' ? (
              <>
                {/* Exact T^2 = a^3 Straight Line of Slope 1 */}
                <line
                  x1={gLeft}
                  y1={gBottom}
                  x2={gRight}
                  y2={gTop}
                  stroke="#059669"
                  strokeWidth={2.2}
                />
                <text
                  x={gLeft + 8}
                  y={gTop + 13}
                  className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[9.5px] font-bold"
                >
                  Line T² = 1 · a³ (0–{maxLinearBound})
                </text>
                {allWorlds
                  .filter((w) => w.aCubed <= maxLinearBound * 1.05)
                  .map((w) => {
                    const wx = toGraphX(w.aCubed, maxLinearBound);
                    const wy = toGraphY(w.tSquared, maxLinearBound);
                    const isSel = w.id === activeWorld.id;
                    return (
                      <g key={w.id}>
                        <circle
                          cx={wx}
                          cy={wy}
                          r={isSel ? 5.5 : 3.6}
                          fill={w.colorHex}
                          stroke="#FFFFFF"
                          strokeWidth={1.5}
                        />
                        {isSel && (
                          <text
                            x={Math.min(gRight - 36, wx + 7)}
                            y={Math.max(gTop + 24, wy + 3)}
                            className="fill-zinc-900 dark:fill-zinc-100 font-mono text-[9.5px] font-bold"
                          >
                            {w.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                <text
                  x={(gLeft + gRight) / 2}
                  y="196"
                  textAnchor="middle"
                  className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9.5px] font-semibold"
                >
                  x-axis: Distance Cubed a³ (AU³) →
                </text>
                <text
                  x={gLeft - 8}
                  y={(gTop + gBottom) / 2}
                  textAnchor="middle"
                  transform={`rotate(-90 ${gLeft - 8} ${(gTop + gBottom) / 2})`}
                  className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9.5px] font-semibold"
                >
                  ↑ y: Period² T² (yr²)
                </text>
              </>
            ) : (
              <>
                {/* Curved T = a^(3/2) on [0..10 AU] x [0..32 yr] */}
                <polyline
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth={2.2}
                  points={Array.from({ length: 25 }, (_, i) => {
                    const aVal = (i / 24) * 10;
                    const tVal = Math.pow(aVal, 1.5);
                    return `${toGraphX(aVal, 10).toFixed(1)},${toGraphY(tVal, 32).toFixed(1)}`;
                  }).join(' ')}
                />
                {allWorlds.map((w) => {
                  const wx = toGraphX(w.semiMajorAu, 10);
                  const wy = toGraphY(w.periodYears, 32);
                  const isSel = w.id === activeWorld.id;
                  return (
                    <circle
                      key={w.id}
                      cx={wx}
                      cy={wy}
                      r={isSel ? 5.5 : 3.6}
                      fill={w.colorHex}
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  );
                })}
                <text
                  x={gLeft + 8}
                  y={gTop + 13}
                  className="fill-blue-700 dark:fill-blue-400 font-mono text-[9.5px] font-bold"
                >
                  Curved Power Law: T = a³/²
                </text>
                <text
                  x={(gLeft + gRight) / 2}
                  y="196"
                  textAnchor="middle"
                  className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9.5px] font-semibold"
                >
                  x-axis: Distance a (0–10 AU) →
                </text>
                <text
                  x={gLeft - 8}
                  y={(gTop + gBottom) / 2}
                  textAnchor="middle"
                  transform={`rotate(-90 ${gLeft - 8} ${(gTop + gBottom) / 2})`}
                  className="fill-zinc-700 dark:fill-zinc-300 font-mono text-[9.5px] font-semibold"
                >
                  ↑ y: Period T (0–32 yr)
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Right Control & Planet Selector Deck */}
        <div className="space-y-2.5">
          {/* Planet Selector Buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            {allWorlds.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedId(w.id)}
                className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-left text-xs font-semibold whitespace-nowrap truncate transition-colors ${
                  w.id === activeWorld.id
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-100'
                    : 'border-[#E6E4DD] bg-[#FAF9F6] text-zinc-700 dark:border-[#28303D] dark:bg-[#0D1117] dark:text-zinc-300'
                }`}
              >
                {w.name} ({w.semiMajorAu} AU)
              </button>
            ))}
          </div>

          {/* Custom Test World Distance Slider + Playback */}
          <div className="space-y-2 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#28303D] dark:bg-[#0D1117]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-emerald-700 transition-colors"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? 'Pause' : 'Race Orbits'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setSimYears(0);
                }}
                aria-label="Reset elapsed years"
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-zinc-600 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Align
              </button>
            </div>

            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <span className="font-mono whitespace-nowrap tabular-nums">
                Test World a: {customPlanet.semiMajorAu.toFixed(1)} AU → T ={' '}
                {customPlanet.periodYears.toFixed(2)} yr
              </span>
              <input
                type="range"
                min={0.5}
                max={9.0}
                step={0.1}
                value={customAu}
                aria-label="Custom test planet distance in AU"
                onChange={(e) => {
                  setSelectedId('custom');
                  setCustomAu(Number(e.target.value));
                }}
                className="accent-emerald-600"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
