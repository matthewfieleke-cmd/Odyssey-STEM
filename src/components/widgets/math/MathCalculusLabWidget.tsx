import React, { useMemo, useState } from 'react';
import type { MathCalculusLabConfig } from '../../../types/curriculum';
import {
  computeRiemannSum,
  evalCalcAntiderivative,
  evalCalcCurve,
  evalCalcDerivative,
  type CalcCurveId,
} from '../../../engine/mathCourseSimulations';

interface MathCalculusLabWidgetProps {
  config: MathCalculusLabConfig;
  accentColor: string;
}

export const MathCalculusLabWidget: React.FC<MathCalculusLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  const initialCurve: CalcCurveId =
    config.curveFamily === 'cubic' ||
    config.curveFamily === 'sine' ||
    config.curveFamily === 'exp'
      ? config.curveFamily
      : 'quadratic';

  const [baseCurve, setBaseCurve] = useState<CalcCurveId>(initialCurve);
  const [x0, setX0] = useState<number>(config.initialX ?? 1.5);
  const [delta, setDelta] = useState<number>(config.initialDelta ?? 0.8);
  const [rectangles, setRectangles] = useState<number>(config.initialRectangles ?? 8);
  const [method, setMethod] = useState<'left' | 'midpoint' | 'right'>(
    config.initialMethod ?? 'midpoint'
  );
  const [limitKind, setLimitKind] = useState<'removable-hole' | 'jump' | 'smooth'>(
    config.curveFamily === 'jump'
      ? 'jump'
      : config.curveFamily === 'removable-hole'
        ? 'removable-hole'
        : 'removable-hole'
  );

  const lower = config.lowerBound ?? 0;
  const upper = config.upperBound ?? 3;

  const riemann = useMemo(
    () => computeRiemannSum(baseCurve, lower, upper, rectangles, method),
    [baseCurve, lower, upper, rectangles, method]
  );

  const svgW = 380;
  const svgH = 240;
  const padL = 38;
  const padR = 14;
  const plotW = svgW - padL - padR;

  // Limit function evaluation around x = 2
  const evalLimitFn = (x: number) => {
    if (limitKind === 'removable-hole') {
      // (x^2 - 4)/(x - 2) = x + 2 for x != 2, hole at (2, 4), defined dot at (2, 1.5)
      return x + 2;
    }
    if (limitKind === 'jump') {
      return x < 2 ? 0.5 * x + 1 : 0.5 * x + 2.5;
    }
    return 0.5 * x * x + 1;
  };

  // Optimization function: f(x) = -x^3 + 3x^2 + 1 on [-0.5, 3.2], max at x=2 (f=5), min at x=0 (f=1)
  const evalOptFn = (x: number) => -x * x * x + 3 * x * x + 1;
  const evalOptDeriv = (x: number) => -3 * x * x + 6 * x;
  const evalOptSecond = (x: number) => -6 * x + 6;

  return (
    <div
      data-testid="math-calculus-lab-widget"
      className="rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E1D6C3] pb-3">
        <div>
          <div className="font-mono text-xs font-semibold text-[#225D58]">
            {config.mode === 'limit-continuity' && 'Limit & Continuity Microscope (x → 2)'}
            {config.mode === 'derivative-tangent' &&
              'Secant-to-Tangent & Linked Derivative Graph'}
            {config.mode === 'optimization' &&
              'Critical Points, Tangent Slope & Concavity Lab'}
            {config.mode === 'riemann-integral' &&
              'Riemann Sum & Definite Integral Explorer'}
            {config.mode === 'ftc-accumulator' &&
              'Fundamental Theorem of Calculus: Area Accumulator'}
          </div>
          <div className="mt-0.5 font-mono text-lg font-bold text-[#16364E] sm:text-xl">
            {config.mode === 'limit-continuity' &&
              (limitKind === 'jump'
                ? 'Left limit = 2.000 ≠ Right limit = 3.500 (Jump)'
                : limitKind === 'removable-hole'
                  ? 'lim_{x→2} (x² − 4)/(x − 2) = 4.000'
                  : 'lim_{x→2} (0.5x² + 1) = 3.000 (Continuous)')}
            {config.mode === 'derivative-tangent' &&
              (() => {
                const sec =
                  (evalCalcCurve(baseCurve, x0 + delta) - evalCalcCurve(baseCurve, x0)) /
                  delta;
                const tan = evalCalcDerivative(baseCurve, x0);
                return `Secant Δy/Δx = ${sec.toFixed(3)} → f′(${x0}) = ${tan.toFixed(3)}`;
              })()}
            {config.mode === 'optimization' &&
              `f′(${x0.toFixed(1)}) = ${evalOptDeriv(x0).toFixed(2)} · f″(${x0.toFixed(1)}) = ${evalOptSecond(x0).toFixed(2)}`}
            {config.mode === 'riemann-integral' &&
              `S_${riemann.rectangles} (${method}) = ${riemann.riemannSum.toFixed(3)} · Exact ∫ = ${riemann.exactIntegral.toFixed(3)}`}
            {config.mode === 'ftc-accumulator' &&
              (() => {
                const area =
                  evalCalcAntiderivative(baseCurve, x0) -
                  evalCalcAntiderivative(baseCurve, 0);
                const height = evalCalcCurve(baseCurve, x0);
                return `A(${x0.toFixed(2)}) = ∫₀ˣ f(t) dt = ${area.toFixed(3)} · A′(x) = f(x) = ${height.toFixed(3)}`;
              })()}
          </div>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#476072]">
          {config.mode === 'riemann-integral' && (
            <span>Error |S_N − Exact| = {riemann.absError.toFixed(4)}</span>
          )}
          {config.mode === 'derivative-tangent' && <span>Δx = {delta.toFixed(2)}</span>}
          {config.mode === 'limit-continuity' && <span>2 ± {delta.toFixed(2)}</span>}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.95fr]">
        {/* Interactive Calculus Canvas */}
        <div className="overflow-hidden rounded-xl bg-[#F4ECE0] p-2.5">
          {config.mode === 'limit-continuity' && (
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="Limit approaching x equals 2 from left and right"
            >
              {(() => {
                const xMin = 0;
                const xMax = 4;
                const yMin = 0;
                const yMax = 6;
                const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
                const toY = (y: number) => 16 + ((yMax - y) / (yMax - yMin)) * 198;
                const xL = 2 - delta;
                const xR = 2 + delta;
                const yL = evalLimitFn(xL);
                const yR = evalLimitFn(xR);

                return (
                  <>
                    {/* δ corridor */}
                    <rect
                      x={toX(xL)}
                      y="16"
                      width={Math.max(2, toX(xR) - toX(xL))}
                      height="198"
                      fill="#225D58"
                      fillOpacity="0.09"
                    />
                    <line x1={padL} y1={toY(0)} x2={svgW - padR} y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />
                    <line x1={toX(0)} y1="16" x2={toX(0)} y2="214" stroke="#64748B" strokeWidth="1.5" />
                    <line x1={toX(2)} y1="16" x2={toX(2)} y2="214" stroke="#94A3B8" strokeDasharray="4 3" />

                    {/* Left branch */}
                    <path
                      d={Array.from({ length: 50 }, (_, i) => {
                        const x = (1.98 * i) / 49;
                        return `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(evalLimitFn(x)).toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth="2.8"
                    />
                    {/* Right branch */}
                    <path
                      d={Array.from({ length: 50 }, (_, i) => {
                        const x = 2.02 + (1.98 * i) / 49;
                        return `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(evalLimitFn(x)).toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth="2.8"
                    />

                    {/* Hole or Jump markers at x = 2 */}
                    {limitKind === 'removable-hole' && (
                      <>
                        <circle cx={toX(2)} cy={toY(4)} r="5.5" fill="#F4ECE0" stroke="#D95826" strokeWidth="2.2" />
                        <circle cx={toX(2)} cy={toY(1.5)} r="4.5" fill="#D95826" />
                      </>
                    )}
                    {limitKind === 'jump' && (
                      <>
                        <circle cx={toX(2)} cy={toY(2)} r="5" fill="#F4ECE0" stroke={accentColor} strokeWidth="2" />
                        <circle cx={toX(2)} cy={toY(3.5)} r="5" fill={accentColor} />
                      </>
                    )}

                    {/* Left & Right approaching probes */}
                    <circle cx={toX(xL)} cy={toY(yL)} r="4.8" fill="#0284C7" stroke="#FFF" strokeWidth="1.4" />
                    <circle cx={toX(xR)} cy={toY(yR)} r="4.8" fill="#D95826" stroke="#FFF" strokeWidth="1.4" />
                    <text x={toX(2)} y="230" textAnchor="middle" className="fill-[#16364E] font-mono text-[10px] font-bold">
                      x = 2
                    </text>
                  </>
                );
              })()}
            </svg>
          )}

          {(config.mode === 'derivative-tangent' || config.mode === 'ftc-accumulator') && (
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="Synchronized function and calculus rate graph"
            >
              {(() => {
                const xMin = -1;
                const xMax = 3.5;
                const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
                // Top plot: y in [0, 6] mapped to [12, 110]
                const toTopY = (y: number) => 110 - (y / 6.2) * 94;
                // Bottom plot: y in [-2, 8] mapped to [152, 228] so title at y=132 stays clear
                const toBotY = (y: number) => 210 - (y / 7.2) * 58;

                const fx0 = evalCalcCurve(baseCurve, x0);
                const dfx0 = evalCalcDerivative(baseCurve, x0);
                const fx1 = evalCalcCurve(baseCurve, x0 + delta);
                const secSlope = (fx1 - fx0) / delta;

                return (
                  <>
                    {/* Top Axes */}
                    <line x1={padL} y1={toTopY(0)} x2={svgW - padR} y2={toTopY(0)} stroke="#64748B" strokeWidth="1.4" />
                    <line x1={toX(0)} y1="12" x2={toX(0)} y2="116" stroke="#64748B" strokeWidth="1.4" />

                    {/* FTC Shaded Area from 0 to x0 */}
                    {config.mode === 'ftc-accumulator' && x0 > 0 && (
                      <path
                        d={`M ${toX(0).toFixed(1)} ${toTopY(0).toFixed(1)} ${Array.from(
                          { length: 45 },
                          (_, i) => {
                            const tx = (x0 * i) / 44;
                            return `L ${toX(tx).toFixed(1)} ${toTopY(evalCalcCurve(baseCurve, tx)).toFixed(1)}`;
                          }
                        ).join(' ')} L ${toX(x0).toFixed(1)} ${toTopY(0).toFixed(1)} Z`}
                        fill="#225D58"
                        fillOpacity="0.22"
                      />
                    )}

                    {/* Top f(x) curve */}
                    <path
                      d={Array.from({ length: 90 }, (_, i) => {
                        const tx = xMin + ((xMax - xMin) * i) / 89;
                        return `${i === 0 ? 'M' : 'L'} ${toX(tx).toFixed(1)} ${toTopY(
                          evalCalcCurve(baseCurve, tx)
                        ).toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth="2.5"
                    />

                    {/* Tangent & Secant on derivative mode */}
                    {config.mode === 'derivative-tangent' && (
                      <>
                        <line
                          x1={toX(x0 - 0.9)}
                          y1={toTopY(fx0 - 0.9 * dfx0)}
                          x2={toX(x0 + 0.9)}
                          y2={toTopY(fx0 + 0.9 * dfx0)}
                          stroke="#059669"
                          strokeWidth="2"
                        />
                        <line
                          x1={toX(x0)}
                          y1={toTopY(fx0)}
                          x2={toX(x0 + delta)}
                          y2={toTopY(fx1)}
                          stroke="#D95826"
                          strokeWidth="2"
                          strokeDasharray="4 3"
                        />
                        <circle cx={toX(x0 + delta)} cy={toTopY(fx1)} r="4" fill="#D95826" />
                        <text x={padL + 6} y="24" className="fill-[#16364E] font-mono text-[9.5px] font-bold">
                          Top: y = f(x) · Slope = {secSlope.toFixed(2)} → {dfx0.toFixed(2)}
                        </text>
                      </>
                    )}
                    {config.mode === 'ftc-accumulator' && (
                      <text x={padL + 6} y="24" className="fill-[#16364E] font-mono text-[9.5px] font-bold">
                        Top: Rate curve f(t), height f({x0.toFixed(1)}) = {fx0.toFixed(2)}
                      </text>
                    )}

                    <circle cx={toX(x0)} cy={toTopY(fx0)} r="4.8" fill={accentColor} stroke="#FFF" strokeWidth="1.4" />

                    {/* Vertical alignment guide */}
                    <line x1={toX(x0)} y1={toTopY(fx0)} x2={toX(x0)} y2="226" stroke="#94A3B8" strokeDasharray="3 3" />

                    {/* Bottom Plot: Either f'(x) or A(x) = ∫₀ˣ f(t) dt */}
                    <line x1={padL} y1={toBotY(0)} x2={svgW - padR} y2={toBotY(0)} stroke="#64748B" strokeWidth="1.4" />
                    <line x1={toX(0)} y1="130" x2={toX(0)} y2="226" stroke="#64748B" strokeWidth="1.4" />
                    <path
                      d={Array.from({ length: 90 }, (_, i) => {
                        const tx = xMin + ((xMax - xMin) * i) / 89;
                        const by =
                          config.mode === 'derivative-tangent'
                            ? evalCalcDerivative(baseCurve, tx)
                            : evalCalcAntiderivative(baseCurve, tx) -
                              evalCalcAntiderivative(baseCurve, 0);
                        return `${i === 0 ? 'M' : 'L'} ${toX(tx).toFixed(1)} ${toBotY(by).toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#D95826"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx={toX(x0)}
                      cy={toBotY(
                        config.mode === 'derivative-tangent'
                          ? dfx0
                          : evalCalcAntiderivative(baseCurve, x0) -
                              evalCalcAntiderivative(baseCurve, 0)
                      )}
                      r="4.8"
                      fill="#D95826"
                      stroke="#FFF"
                      strokeWidth="1.4"
                    />
                    <text x={padL + 6} y="132" className="fill-[#B84316] font-mono text-[9.5px] font-bold">
                      {config.mode === 'derivative-tangent'
                        ? 'Bottom: Derivative function y = f′(x)'
                        : 'Bottom: Accumulated Area A(x) — its slope equals f(x)!'}
                    </text>
                  </>
                );
              })()}
            </svg>
          )}

          {config.mode === 'optimization' && (
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="Optimization curve showing critical points where derivative is zero"
            >
              {(() => {
                const xMin = -0.6;
                const xMax = 3.2;
                const yMin = -1;
                const yMax = 6.2;
                const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
                const toY = (y: number) => 16 + ((yMax - y) / (yMax - yMin)) * 198;
                const y0 = evalOptFn(x0);
                const m0 = evalOptDeriv(x0);
                return (
                  <>
                    <line x1={padL} y1={toY(0)} x2={svgW - padR} y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />
                    <line x1={toX(0)} y1="16" x2={toX(0)} y2="214" stroke="#64748B" strokeWidth="1.5" />
                    <path
                      d={Array.from({ length: 90 }, (_, i) => {
                        const tx = xMin + ((xMax - xMin) * i) / 89;
                        return `${i === 0 ? 'M' : 'L'} ${toX(tx).toFixed(1)} ${toY(evalOptFn(tx)).toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke={accentColor}
                      strokeWidth="2.8"
                    />
                    {/* Tangent line at x0 */}
                    <line
                      x1={toX(x0 - 0.65)}
                      y1={toY(y0 - 0.65 * m0)}
                      x2={toX(x0 + 0.65)}
                      y2={toY(y0 + 0.65 * m0)}
                      stroke={Math.abs(m0) < 0.08 ? '#059669' : '#D95826'}
                      strokeWidth="2.5"
                    />
                    <circle cx={toX(0)} cy={toY(1)} r="4.2" fill="#0284C7" />
                    <circle cx={toX(2)} cy={toY(5)} r="4.2" fill="#059669" />
                    <circle cx={toX(x0)} cy={toY(y0)} r="5.2" fill="#D95826" stroke="#FFF" strokeWidth="1.5" />
                  </>
                );
              })()}
            </svg>
          )}

          {config.mode === 'riemann-integral' && (
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label={`Riemann sum with ${rectangles} rectangles`}
            >
              {(() => {
                const xMin = -0.3;
                const xMax = 3.4;
                const yMin = 0;
                const yMax = 6;
                const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
                const toY = (y: number) => 16 + ((yMax - y) / (yMax - yMin)) * 198;
                const dx = (upper - lower) / rectangles;

                return (
                  <>
                    <line x1={padL} y1={toY(0)} x2={svgW - padR} y2={toY(0)} stroke="#64748B" strokeWidth="1.5" />
                    <line x1={toX(0)} y1="16" x2={toX(0)} y2="214" stroke="#64748B" strokeWidth="1.5" />

                    {/* Riemann Rectangles */}
                    {Array.from({ length: rectangles }, (_, i) => {
                      const rx = lower + i * dx;
                      const sampleX =
                        method === 'left'
                          ? rx
                          : method === 'right'
                            ? rx + dx
                            : rx + 0.5 * dx;
                      const ry = Math.max(0, evalCalcCurve(baseCurve, sampleX));
                      const xSvg = toX(rx);
                      const wSvg = Math.max(1, toX(rx + dx) - xSvg);
                      const ySvg = toY(ry);
                      return (
                        <rect
                          key={i}
                          x={xSvg}
                          y={ySvg}
                          width={wSvg}
                          height={Math.max(0, toY(0) - ySvg)}
                          fill="#225D58"
                          fillOpacity="0.24"
                          stroke="#225D58"
                          strokeWidth={rectangles > 30 ? 0.5 : 1.1}
                        />
                      );
                    })}

                    {/* Exact curve on top */}
                    <path
                      d={Array.from({ length: 90 }, (_, i) => {
                        const tx = xMin + ((xMax - xMin) * i) / 89;
                        return `${i === 0 ? 'M' : 'L'} ${toX(tx).toFixed(1)} ${toY(
                          evalCalcCurve(baseCurve, tx)
                        ).toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#D95826"
                      strokeWidth="2.6"
                    />
                  </>
                );
              })()}
            </svg>
          )}
        </div>

        {/* Control Deck */}
        <div className="flex flex-col justify-start gap-3.5 rounded-xl bg-[#F4ECE0] p-3.5">
          {(config.mode === 'derivative-tangent' ||
            config.mode === 'riemann-integral' ||
            config.mode === 'ftc-accumulator') && (
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'quadratic' as const, label: 'Quadratic' },
                { id: 'cubic' as const, label: 'Cubic' },
                { id: 'sine' as const, label: 'Sine' },
                { id: 'exp' as const, label: 'Exp' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setBaseCurve(c.id)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                    baseCurve === c.id
                      ? 'border-[#225D58] bg-[#225D58] text-white'
                      : 'border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E] hover:border-[#225D58]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
          {config.mode === 'limit-continuity' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'removable-hole' as const, label: 'Removable Hole' },
                  { id: 'jump' as const, label: 'Step Jump' },
                  { id: 'smooth' as const, label: 'Continuous' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLimitKind(opt.id)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      limitKind === opt.id
                        ? 'border-[#225D58] bg-[#225D58] text-white'
                        : 'border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="lim-delta">Distance from x = 2 (δ)</label>
                  <span className="font-bold tabular-nums">{delta.toFixed(2)}</span>
                </div>
                <input
                  id="lim-delta"
                  type="range"
                  min={0.02}
                  max={1.2}
                  step={0.02}
                  value={delta}
                  onChange={(e) => setDelta(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div className="space-y-1 border-t border-[#DFD4C2] pt-2.5 font-mono text-xs tabular-nums text-[#16364E]">
                <div className="text-[#0284C7]">
                  Left f({(2 - delta).toFixed(2)}) = {evalLimitFn(2 - delta).toFixed(3)}
                </div>
                <div className="text-[#B84316]">
                  Right f({(2 + delta).toFixed(2)}) = {evalLimitFn(2 + delta).toFixed(3)}
                </div>
              </div>
            </div>
          )}

          {config.mode === 'derivative-tangent' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="calc-x0">Point of Tangency (x₀)</label>
                  <span className="font-bold tabular-nums">{x0.toFixed(1)}</span>
                </div>
                <input
                  id="calc-x0"
                  type="range"
                  min={-0.5}
                  max={2.5}
                  step={0.1}
                  value={x0}
                  onChange={(e) => setX0(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="calc-delta">Step Interval (Δx = h)</label>
                  <span className="font-bold tabular-nums">{delta.toFixed(2)}</span>
                </div>
                <input
                  id="calc-delta"
                  type="range"
                  min={0.02}
                  max={1.2}
                  step={0.02}
                  value={delta}
                  onChange={(e) => setDelta(Number(e.target.value))}
                  className="mt-1 w-full accent-[#D95826]"
                />
              </div>
              <div className="border-t border-[#DFD4C2] pt-2 font-mono text-xs text-[#334E63]">
                Shrink Δx → 0.02: the dashed secant locks onto the green tangent, and its slope plots directly on f′(x) below.
              </div>
            </div>
          )}

          {config.mode === 'optimization' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="opt-x">Test Position (x)</label>
                  <span className="font-bold tabular-nums">{x0.toFixed(1)}</span>
                </div>
                <input
                  id="opt-x"
                  type="range"
                  min={-0.4}
                  max={2.8}
                  step={0.1}
                  value={x0}
                  onChange={(e) => setX0(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setX0(0)}
                  className="rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                >
                  x = 0 (Local Min)
                </button>
                <button
                  type="button"
                  onClick={() => setX0(1)}
                  className="rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                >
                  x = 1 (Inflection)
                </button>
                <button
                  type="button"
                  onClick={() => setX0(2)}
                  className="rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                >
                  x = 2 (Local Max)
                </button>
              </div>
              <div className="border-t border-[#DFD4C2] pt-2 font-mono text-xs tabular-nums text-[#16364E]">
                Height f(x) = {evalOptFn(x0).toFixed(2)} ·{' '}
                {evalOptSecond(x0) < -0.1
                  ? 'Concave Down (f″ < 0)'
                  : evalOptSecond(x0) > 0.1
                    ? 'Concave Up (f″ > 0)'
                    : 'Inflection Point (f″ = 0)'}
              </div>
            </div>
          )}

          {config.mode === 'riemann-integral' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="riemann-n">Number of Rectangles (N)</label>
                  <span className="font-bold tabular-nums">
                    N = {rectangles} (Δx = {riemann.dx})
                  </span>
                </div>
                <input
                  id="riemann-n"
                  type="range"
                  min={2}
                  max={60}
                  step={2}
                  value={rectangles}
                  onChange={(e) => setRectangles(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div className="flex gap-1.5">
                {(['left', 'midpoint', 'right'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={`flex-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold capitalize whitespace-nowrap shrink-0 ${
                      method === m
                        ? 'border-[#225D58] bg-[#225D58] text-white'
                        : 'border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="border-t border-[#DFD4C2] pt-2 font-mono text-xs tabular-nums text-[#334E63]">
                As N grows, Δx shrinks toward dx and every rule converges to ∫₀³ f(x) dx ={' '}
                {riemann.exactIntegral.toFixed(4)}.
              </div>
            </div>
          )}

          {config.mode === 'ftc-accumulator' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="ftc-x">Upper Bound (x)</label>
                  <span className="font-bold tabular-nums">x = {x0.toFixed(2)}</span>
                </div>
                <input
                  id="ftc-x"
                  type="range"
                  min={0}
                  max={3}
                  step={0.1}
                  value={Math.max(0, x0)}
                  onChange={(e) => setX0(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div className="border-t border-[#DFD4C2] pt-2.5 font-mono text-xs leading-relaxed text-[#334E63]">
                Sweeping x right adds a thin slice of height f(x). Therefore the rate at which area A(x) grows is the curve height f(x) itself: d/dx ∫₀ˣ f(t) dt = f(x).
              </div>
            </div>
          )}
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-2.5 text-xs text-[#476072]">{config.promptHint}</p>
      )}
    </div>
  );
};
