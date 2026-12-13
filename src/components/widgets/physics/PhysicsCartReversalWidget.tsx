import React, { useEffect, useState } from 'react';
import { PhysicsCartReversalConfig } from '../../../types/curriculum';
import {
  evaluateReversingCart,
  sampleReversingCartCurve,
} from '../../../engine/physicsCourseSimulations';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Sliders,
} from 'lucide-react';

interface Props {
  config: PhysicsCartReversalConfig;
}

type GraphSketchChoice = 'down-linear' | 'stops-flat' | 'instant-flip';

export const PhysicsCartReversalWidget: React.FC<Props> = ({ config }) => {
  const massKg = config.massKg ?? 2;
  const v0Ms = config.initialVelocityMs ?? 3;
  const leftForceN = config.leftForceN ?? 2;

  const [activeTab, setActiveTab] = useState<'reversal-lab' | 'early-release'>(
    config.initialTab ?? 'reversal-lab'
  );

  // Tab 1: Model Lesson Prediction -> Pause at t=3.0s -> Inspect -> Resume
  const [graphPrediction, setGraphPrediction] = useState<GraphSketchChoice | null>(null);
  const [predictedTurnTimeS, setPredictedTurnTimeS] = useState<number>(3);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [t, setT] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [pausedAtTurn, setPausedAtTurn] = useState<boolean>(false);
  const [pauseAnswer, setPauseAnswer] = useState<'left' | 'stay' | 'right' | null>(null);
  const [inspectedEvidence, setInspectedEvidence] = useState<boolean>(false);
  const [frictionOn, setFrictionOn] = useState<boolean>(false);

  // Tab 2: Transfer Challenge — release force BEFORE the cart stops
  const [releaseTimeS, setReleaseTimeS] = useState<number>(config.defaultReleaseTimeS ?? 1.5);
  const [transferPrediction, setTransferPrediction] = useState<
    'constant-right' | 'still-stops' | 'reverses-left' | null
  >(null);
  const [tTransfer, setTTransfer] = useState<number>(0);
  const [runningTransfer, setRunningTransfer] = useState<boolean>(false);

  const maxTimeS = 6;
  const mu = frictionOn ? 0.08 : 0;

  // Animation loop for Tab 1 (auto-pauses cleanly at t = 3.0 s when frictionless)
  useEffect(() => {
    if (!running || activeTab !== 'reversal-lab') return;
    const timer = window.setInterval(() => {
      setT((prev) => {
        const next = Number((prev + 0.1).toFixed(2));
        if (!frictionOn && prev < 3.0 && next >= 3.0 && !inspectedEvidence) {
          setRunning(false);
          setPausedAtTurn(true);
          return 3.0;
        }
        if (next >= maxTimeS) {
          setRunning(false);
          return maxTimeS;
        }
        return next;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [running, activeTab, frictionOn, inspectedEvidence]);

  // Animation loop for Tab 2 (Early Release Transfer Challenge)
  useEffect(() => {
    if (!runningTransfer || activeTab !== 'early-release') return;
    const timer = window.setInterval(() => {
      setTTransfer((prev) => {
        const next = Number((prev + 0.1).toFixed(2));
        if (next >= maxTimeS) {
          setRunningTransfer(false);
          return maxTimeS;
        }
        return next;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [runningTransfer, activeTab]);

  const activeParams =
    activeTab === 'reversal-lab'
      ? { massKg, v0Ms, leftForceN, releaseTimeS: null, frictionCoeffMu: mu }
      : { massKg, v0Ms, leftForceN, releaseTimeS, frictionCoeffMu: 0 };

  const curTime = activeTab === 'reversal-lab' ? t : tTransfer;
  const state = evaluateReversingCart(activeParams, curTime);
  const curve = sampleReversingCartCurve(activeParams, maxTimeS, 0.2);

  // Map cart x (-2..+10 m) to SVG pixel x (64..576) across full stage width
  const xMin = -2;
  const xMax = 10;
  const trackLeft = 64;
  const trackSpan = 512;
  const mapTrackX = (meters: number) =>
    trackLeft + ((meters - xMin) / (xMax - xMin)) * trackSpan;
  const cartSvgX = Math.max(trackLeft, Math.min(trackLeft + trackSpan, mapTrackX(state.x)));

  // Map v(t) graph: t in [0..6] -> gx [44..364], v in [-4..+4] -> gy [136..20]
  const mapT = (sec: number) => 44 + (sec / maxTimeS) * 320;
  const mapV = (vel: number) => 78 - (Math.max(-4, Math.min(4, vel)) / 4) * 56;

  const actualPathD = curve
    .filter((pt) => pt.t <= curTime + 0.001)
    .map(
      (pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapT(pt.t).toFixed(1)} ${mapV(pt.v).toFixed(1)}`
    )
    .join(' ');

  const predictedPathD =
    graphPrediction === 'down-linear'
      ? `M ${mapT(0)} ${mapV(v0Ms)} L ${mapT(predictedTurnTimeS)} ${mapV(0)} L ${mapT(6)} ${mapV(v0Ms - (v0Ms / Math.max(0.5, predictedTurnTimeS)) * 6)}`
      : graphPrediction === 'stops-flat'
        ? `M ${mapT(0)} ${mapV(v0Ms)} L ${mapT(predictedTurnTimeS)} ${mapV(0)} L ${mapT(6)} ${mapV(0)}`
        : graphPrediction === 'instant-flip'
          ? `M ${mapT(0)} ${mapV(v0Ms)} L ${mapT(0.15)} ${mapV(-v0Ms)} L ${mapT(6)} ${mapV(-v0Ms)}`
          : '';

  const handleReset = () => {
    setRunning(false);
    setRunningTransfer(false);
    if (activeTab === 'reversal-lab') {
      setT(0);
      setPausedAtTurn(false);
      setPauseAnswer(null);
      setInspectedEvidence(false);
    } else {
      setTTransfer(0);
    }
  };

  return (
    <div
      className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-3 shadow-xs sm:p-4 dark:border-[#243A52] dark:bg-[#122234]"
      data-testid="phys-cart-reversal"
    >
      {/* Compact Workbench Mode Tabs + Reset */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 border-b border-[#E5DFD2] pb-2 dark:border-[#1D3045]">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('reversal-lab');
              setRunningTransfer(false);
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'reversal-lab'
                ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                : 'bg-[#F6F2E9] text-[#42586E] hover:bg-[#EFE9DC] dark:bg-[#0B1623] dark:text-[#A5B8CB] dark:hover:bg-[#182C42]'
            }`}
            data-testid="tab-cart-reversal"
          >
            1. 2 kg Cart Reversal Lab
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('early-release');
              setRunning(false);
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'early-release'
                ? 'bg-[#C47A14] text-white dark:bg-[#F59E0B] dark:text-[#0B1623]'
                : 'bg-[#F6F2E9] text-[#42586E] hover:bg-[#EFE9DC] dark:bg-[#0B1623] dark:text-[#A5B8CB] dark:hover:bg-[#182C42]'
            }`}
            data-testid="tab-cart-early-release"
          >
            2. Release Force Early
          </button>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-lg border border-[#DDD5C5] bg-[#F6F2E9] px-2 py-1 text-xs font-medium text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      {/* STAGE FIRST: Live Motion Track + Moving Cart + Force & Velocity Arrows */}
      <div className="mb-2 rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] p-2.5 sm:p-3 dark:border-[#243A52] dark:bg-[#0B1623]">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          <span className="font-mono font-semibold text-[#42586E] dark:text-[#A5B8CB]">
            LIVE TRACK ·{' '}
            {frictionOn && activeTab === 'reversal-lab'
              ? 'Friction ON (μ = 0.08)'
              : 'Frictionless (μ = 0)'}
          </span>
          <span
            className="font-mono font-semibold tabular-nums text-[#10253A] dark:text-[#F3EFE6]"
            data-testid="cart-live-readout"
          >
            t = {state.t.toFixed(1)} s · x = {state.x.toFixed(2)} m · v ={' '}
            {state.v >= 0 ? '+' : ''}
            {state.v.toFixed(2)} m/s
          </span>
        </div>

        <svg
          viewBox="0 0 640 108"
          className="h-20 w-full sm:h-28"
          role="img"
          aria-label="2 kg cart on horizontal track with velocity and force arrows"
        >
          {/* Subtle grid hairlines */}
          {[-2, 0, 2, 4, 6, 8, 10].map((mMark) => {
            const tx = mapTrackX(mMark);
            return (
              <g key={mMark}>
                <line
                  x1={tx}
                  y1="14"
                  x2={tx}
                  y2="78"
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeWidth="1"
                />
                <line x1={tx} y1="78" x2={tx} y2="85" stroke="#64748B" strokeWidth="1.5" />
                <text
                  x={tx}
                  y="99"
                  textAnchor="middle"
                  className="fill-[#42586E] dark:fill-[#A5B8CB] text-[10.5px] font-mono"
                >
                  {mMark}m
                </text>
              </g>
            );
          })}

          {/* Track rail */}
          <line x1="28" y1="78" x2="612" y2="78" stroke="#475569" strokeWidth="3" strokeLinecap="round" />

          {/* Cart body (Odyssey deep teal) */}
          <rect
            x={cartSvgX - 28}
            y="44"
            width="56"
            height="27"
            rx="5"
            fill="#0F766E"
            stroke="#10253A"
            strokeWidth="2"
          />
          <text
            x={cartSvgX}
            y="61"
            textAnchor="middle"
            className="fill-white text-[11px] font-mono font-bold"
          >
            2 kg
          </text>
          <circle cx={cartSvgX - 15} cy="74" r="4.5" fill="#10253A" stroke="#F6F2E9" strokeWidth="1.2" />
          <circle cx={cartSvgX + 15} cy="74" r="4.5" fill="#10253A" stroke="#F6F2E9" strokeWidth="1.2" />

          {/* Velocity arrow (Emerald/Teal above cart) */}
          {Math.abs(state.v) > 0.05 ? (
            <g>
              <line
                x1={cartSvgX}
                y1="29"
                x2={cartSvgX + state.v * 26}
                y2="29"
                stroke="#059669"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <polygon
                points={
                  state.v > 0
                    ? `${cartSvgX + state.v * 26 + 8},29 ${cartSvgX + state.v * 26 - 2},24 ${cartSvgX + state.v * 26 - 2},34`
                    : `${cartSvgX + state.v * 26 - 8},29 ${cartSvgX + state.v * 26 + 2},24 ${cartSvgX + state.v * 26 + 2},34`
                }
                fill="#059669"
              />
              <text
                x={cartSvgX + state.v * 11}
                y="16"
                textAnchor="middle"
                className="fill-[#047857] dark:fill-[#34D399] text-[11px] font-mono font-bold"
              >
                v = {state.v > 0 ? '+' : ''}
                {state.v.toFixed(1)} m/s
              </text>
            </g>
          ) : (
            <text
              x={cartSvgX}
              y="22"
              textAnchor="middle"
              className="fill-[#B45309] dark:fill-[#FBBF24] text-[11px] font-mono font-bold"
            >
              v = 0.0 m/s (Turning Point)
            </text>
          )}

          {/* Force arrow (Coral/Rose pulling left) */}
          {Math.abs(state.netForceN) > 0.05 && (
            <g>
              <line
                x1={cartSvgX - 31}
                y1="57"
                x2={cartSvgX - 31 + state.netForceN * 26}
                y2="57"
                stroke="#E11D48"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <polygon
                points={
                  state.netForceN < 0
                    ? `${cartSvgX - 31 + state.netForceN * 26 - 8},57 ${cartSvgX - 31 + state.netForceN * 26 + 2},52 ${cartSvgX - 31 + state.netForceN * 26 + 2},62`
                    : `${cartSvgX - 31 + state.netForceN * 26 + 8},57 ${cartSvgX - 31 + state.netForceN * 26 - 2},52 ${cartSvgX - 31 + state.netForceN * 26 - 2},62`
                }
                fill="#E11D48"
              />
              <text
                x={Math.max(78, cartSvgX - 36)}
                y="45"
                textAnchor="end"
                className="fill-[#BE123C] dark:fill-[#FB7185] text-[11px] font-mono font-bold"
              >
                F = {state.netForceN.toFixed(1)} N
              </text>
            </g>
          )}
        </svg>

        {/* Playback Controls directly attached to the Live Track */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[#E5DFD2] pt-2.5 dark:border-[#1D3045]">
          {activeTab === 'reversal-lab' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (t >= maxTimeS) setT(0);
                  if (pausedAtTurn) {
                    setInspectedEvidence(true);
                    setPausedAtTurn(false);
                  }
                  setRunning((r) => !r);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                data-testid="cart-run-btn"
              >
                {running ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                {running
                  ? 'Pause'
                  : pausedAtTurn
                    ? 'Resume Past t = 3.0 s'
                    : t > 0
                      ? 'Continue'
                      : 'Run Experiment'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setT(3.0);
                  setPausedAtTurn(true);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#C47A14]/50 bg-[#FEF7EC] px-3 py-1.5 text-xs font-semibold text-[#B45309] hover:bg-[#FDEBC8] dark:border-[#F59E0B]/45 dark:bg-[#451A03]/45 dark:text-[#FBBF24]"
                data-testid="cart-jump-3s"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" /> Pause at t = 3.0 s (v = 0)
              </button>
              <input
                type="range"
                aria-label="Scrub cart time"
                min={0}
                max={maxTimeS}
                step={0.1}
                value={t}
                onChange={(e) => {
                  setRunning(false);
                  setT(Number(e.target.value));
                }}
                className="odyssey-slider min-w-[120px] flex-1"
              />
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  if (tTransfer >= maxTimeS) setTTransfer(0);
                  setRunningTransfer((r) => !r);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#C47A14] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#B45309] dark:bg-[#F59E0B] dark:text-[#0B1623]"
                data-testid="transfer-run-btn"
              >
                {runningTransfer ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                {runningTransfer ? 'Pause' : 'Run Early-Release Test'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunningTransfer(false);
                  setTTransfer(5.0);
                }}
                className="min-h-[38px] rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] px-3 py-1.5 text-xs font-semibold text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6]"
                data-testid="transfer-jump-5s"
              >
                Inspect t = 5.0 s
              </button>
              <input
                type="range"
                aria-label="Scrub early release time"
                min={0}
                max={maxTimeS}
                step={0.1}
                value={tTransfer}
                onChange={(e) => {
                  setRunningTransfer(false);
                  setTTransfer(Number(e.target.value));
                }}
                className="odyssey-slider min-w-[120px] flex-1"
              />
            </>
          )}
        </div>
      </div>

      {/* Auto-Pause at t = 3.0 s Interactive Inquiry Box (right under the track when active) */}
      {activeTab === 'reversal-lab' && pausedAtTurn && (
        <div
          className="mb-3 rounded-xl border border-[#C47A14]/55 bg-[#FEF7EC] p-3.5 text-xs dark:border-[#F59E0B]/45 dark:bg-[#1A2D42]"
          data-testid="cart-pause-prompt"
        >
          <div className="mb-2 font-bold text-[#10253A] dark:text-[#F3EFE6]">
            Paused at t = 3.0 s (v = 0.0 m/s): Which way will the cart move next, and what tells you?
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {(
              [
                ['left', 'Moves LEFT — force arrow is still −2 N left & graph slope is −1 m/s²'],
                ['stay', 'Stays at REST forever because velocity reached zero'],
                ['right', 'Continues RIGHT because it started going right'],
              ] as const
            ).map(([ans, lbl]) => (
              <button
                key={ans}
                type="button"
                onClick={() => {
                  setPauseAnswer(ans);
                  if (ans === 'left') setInspectedEvidence(true);
                }}
                className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors ${
                  pauseAnswer === ans
                    ? ans === 'left'
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[#E11D48] bg-[#E11D48] text-white'
                    : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6]'
                }`}
                data-testid={`pause-choice-${ans}`}
              >
                {lbl}
              </button>
            ))}
          </div>
          {pauseAnswer && (
            <div
              className="mt-2 flex items-start gap-1.5 text-[11px] font-medium text-[#10253A] dark:text-[#F3EFE6]"
              data-testid="pause-feedback"
            >
              {pauseAnswer === 'left' ? (
                <>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span>
                    Evidence confirmed! Even though v = 0 for an instant, the red force arrow still pulls −2.0 N left and the v(t) slope stays −1.0 m/s². Click <strong>Resume Past t = 3.0 s</strong> to watch velocity turn negative.
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" aria-hidden="true" />
                  <span>
                    Look at the live red force arrow on the cart and the slope of v(t): the −2.0 N leftward force did not shut off at v = 0. What must a leftward net force do to a stationary cart?
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Synchronized Velocity vs Time Graph + Live Evidence & Equations */}
      <div className="mb-2 grid gap-2 md:grid-cols-[1.35fr_0.85fr]">
        <div className="rounded-xl border border-[#243A52] bg-[#10253A] p-2.5 text-[#F3EFE6]">
          <div className="mb-0.5 flex items-center justify-between text-[11px] font-semibold text-[#A5B8CB]">
            <span>Velocity Graph v(t)</span>
            <span className="font-mono text-[#2DD4BF]" data-testid="cart-slope-readout">
              Slope dv/dt = {state.velocitySlopeMs2.toFixed(1)} m/s²
            </span>
          </div>
          <svg
            viewBox="0 0 390 154"
            className="h-24 w-full sm:h-32"
            role="img"
            aria-label="Velocity versus time graph"
          >
            <line x1="44" y1="78" x2="368" y2="78" stroke="#64748B" strokeWidth="1.5" />
            <line x1="44" y1="18" x2="44" y2="140" stroke="#64748B" strokeWidth="1.5" />
            {[4, 2, 0, -2, -4].map((vTick) => (
              <g key={vTick}>
                <line
                  x1="40"
                  y1={mapV(vTick)}
                  x2="366"
                  y2={mapV(vTick)}
                  stroke="#1E3650"
                  strokeWidth="1"
                />
                <text
                  x="36"
                  y={mapV(vTick) + 3}
                  textAnchor="end"
                  className="fill-[#A5B8CB] text-[9px] font-mono"
                >
                  {vTick > 0 ? `+${vTick}` : vTick}
                </text>
              </g>
            ))}
            {[0, 1, 2, 3, 4, 5, 6].map((tTick) => (
              <text
                key={tTick}
                x={mapT(tTick)}
                y="150"
                textAnchor="middle"
                className="fill-[#A5B8CB] text-[9px] font-mono"
              >
                {tTick}s
              </text>
            ))}

            {activeTab === 'reversal-lab' && predictedPathD && (
              <path
                d={predictedPathD}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeDasharray="5 4"
                opacity="0.9"
              />
            )}

            {activeTab === 'early-release' && (
              <line
                x1={mapT(releaseTimeS)}
                y1="18"
                x2={mapT(releaseTimeS)}
                y2="140"
                stroke="#F59E0B"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            )}

            {actualPathD && (
              <path d={actualPathD} fill="none" stroke="#2DD4BF" strokeWidth="3" />
            )}

            <circle
              cx={mapT(curTime)}
              cy={mapV(state.v)}
              r="5"
              fill="#F59E0B"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Synchronized Live Evidence & Equation Box */}
        <div className="flex flex-col justify-between rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] p-2.5 text-xs dark:border-[#243A52] dark:bg-[#0B1623]">
          <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px] md:block md:space-y-1.5">
            <div className="rounded bg-[#FCFBF7] px-1.5 py-1 md:flex md:justify-between md:bg-transparent md:p-0 dark:bg-[#122234] md:dark:bg-transparent">
              <span className="block text-[10px] text-[#42586E] md:inline md:text-[11px] dark:text-[#A5B8CB]">Net Force:</span>
              <span className="font-bold text-[#BE123C] dark:text-[#FB7185]" data-testid="cart-force-val">
                {state.netForceN.toFixed(1)} N
              </span>
            </div>
            <div className="rounded bg-[#FCFBF7] px-1.5 py-1 md:flex md:justify-between md:bg-transparent md:p-0 dark:bg-[#122234] md:dark:bg-transparent">
              <span className="block text-[10px] text-[#42586E] md:inline md:text-[11px] dark:text-[#A5B8CB]">Accel F/m:</span>
              <span className="font-bold text-[#10253A] dark:text-[#F3EFE6]" data-testid="cart-accel-val">
                {state.a.toFixed(1)} m/s²
              </span>
            </div>
            <div className="rounded bg-[#FCFBF7] px-1.5 py-1 md:flex md:justify-between md:bg-transparent md:p-0 dark:bg-[#122234] md:dark:bg-transparent">
              <span className="block text-[10px] text-[#42586E] md:inline md:text-[11px] dark:text-[#A5B8CB]">Velocity:</span>
              <span className="font-bold text-[#0F766E] dark:text-[#2DD4BF]" data-testid="cart-vel-val">
                {state.v >= 0 ? '+' : ''}
                {state.v.toFixed(1)} m/s
              </span>
            </div>
          </div>

          {activeTab === 'reversal-lab' && (
            <button
              type="button"
              onClick={() => {
                setFrictionOn((f) => !f);
                setT(0);
                setRunning(false);
                setPausedAtTurn(false);
              }}
              className={`mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                frictionOn
                  ? 'border-[#C47A14] bg-[#FEF7EC] text-[#B45309] dark:border-[#F59E0B] dark:bg-[#451A03]/50 dark:text-[#FBBF24]'
                  : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6]'
              }`}
              data-testid="toggle-cart-friction"
            >
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              {frictionOn
                ? 'Friction ON (μ = 0.08)'
                : 'Test Assumption: Add Track Friction'}
            </button>
          )}
        </div>
      </div>

      {/* Compact Prediction Strip (Tab 1) or Release-Time Controls (Tab 2) */}
      {activeTab === 'reversal-lab' ? (
        <div className="mb-2 rounded-xl border border-[#DDD5C5] bg-[#F6F2E9]/80 p-2.5 dark:border-[#243A52] dark:bg-[#0B1623]">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
            <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
              Predict v(t) graph shape:
            </span>
            <span className="font-mono text-[11px] text-[#0F766E] dark:text-[#2DD4BF]">
              a = F / m = −1.0 m/s²
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['down-linear', 'Linear through 0 into −v'],
                ['stops-flat', 'Slopes to 0 & stays flat'],
                ['instant-flip', 'Jumps +3 to −3 m/s'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setGraphPrediction(id);
                  setPredictionLocked(true);
                }}
                className={`rounded-lg border px-2 py-1.5 text-left text-[10.5px] sm:text-[11px] font-medium leading-tight transition-colors ${
                  graphPrediction === id
                    ? 'border-[#C47A14] bg-[#C47A14] text-white dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0B1623]'
                    : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] hover:border-[#0F766E] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6]'
                }`}
                data-testid={`predict-graph-${id}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="cart-turn-pred" className="font-medium text-[#42586E] dark:text-[#A5B8CB]">
              Predicted reversal time (v = 0):
            </label>
            <div className="flex items-center gap-2">
              <input
                id="cart-turn-pred"
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={predictedTurnTimeS}
                onChange={(e) => {
                  setPredictedTurnTimeS(Number(e.target.value));
                  setPredictionLocked(true);
                }}
                className="odyssey-slider w-28"
                data-testid="predict-turn-slider"
              />
              <span
                className="font-mono font-bold text-[#B45309] dark:text-[#FBBF24]"
                data-testid="predict-turn-val"
              >
                t = {predictedTurnTimeS.toFixed(1)} s
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-3 rounded-xl border border-[#C47A14]/45 bg-[#FEF7EC] p-3 dark:border-[#F59E0B]/40 dark:bg-[#1A2D42]">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#10253A] dark:text-[#F3EFE6]">
              Transfer Challenge · Switch OFF the −2 N force BEFORE the cart stops
            </span>
            <span className="font-mono font-semibold text-[#B45309] dark:text-[#FBBF24]">
              Release at t = {releaseTimeS.toFixed(1)} s (while v = +
              {(v0Ms - releaseTimeS).toFixed(1)} m/s)
            </span>
          </div>
          <div className="mb-2.5 flex items-center gap-3">
            <label htmlFor="cart-release-time" className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
              Force release time:
            </label>
            <input
              id="cart-release-time"
              type="range"
              min={0.5}
              max={2.5}
              step={0.5}
              value={releaseTimeS}
              onChange={(e) => {
                setReleaseTimeS(Number(e.target.value));
                setTTransfer(0);
                setRunningTransfer(false);
              }}
              className="odyssey-slider flex-1"
              data-testid="release-time-slider"
            />
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {(
              [
                ['constant-right', 'Keeps coasting right at constant velocity forever'],
                ['still-stops', 'Still slows down and stops at t = 3 s'],
                ['reverses-left', 'Reverses direction left once released'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTransferPrediction(id)}
                className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium ${
                  transferPrediction === id
                    ? 'border-[#C47A14] bg-[#C47A14] text-white dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0B1623]'
                    : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6]'
                }`}
                data-testid={`transfer-pred-${id}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Diagnostic Summary Footer */}
      <div
        className="rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] p-3 text-xs text-[#42586E] dark:border-[#1D3045] dark:bg-[#0B1623] dark:text-[#A5B8CB]"
        data-testid="cart-diagnostic"
      >
        {activeTab === 'reversal-lab' ? (
          predictionLocked && t >= 4 ? (
            <span>
              <strong className="text-[#0F766E] dark:text-[#2DD4BF]">Evidence Check:</strong> From 0–3 s, velocity pointed right (+) while acceleration pointed left (−), so the cart slowed smoothly to 0 at t = 3.0 s, then reversed left. Same constant slope (−1 m/s²) the whole time.
            </span>
          ) : (
            <span>
              <strong className="text-[#10253A] dark:text-[#F3EFE6]">Notice the vectors:</strong> Velocity (green) tells you <em>which way the cart is moving right now</em>. Net force &amp; acceleration (red) tell you <em>which way velocity is changing</em>.
            </span>
          )
        ) : (
          <span>
            <strong className="text-[#B45309] dark:text-[#FBBF24]">Early-Release Result:</strong> Because the −2 N force shut off at t = {releaseTimeS.toFixed(1)} s while v was still +{(v0Ms - releaseTimeS).toFixed(1)} m/s, net force drops to 0 N, acceleration becomes 0 m/s², and the v(t) graph turns flat—the cart coasts right forever without reversing.
          </span>
        )}
      </div>
    </div>
  );
};
