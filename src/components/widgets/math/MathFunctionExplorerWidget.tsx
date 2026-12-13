import React, { useMemo, useState } from 'react';
import type { MathFunctionExplorerConfig } from '../../../types/curriculum';
import { analyzeQuadraticVertexForm } from '../../../engine/mathCourseSimulations';

interface MathFunctionExplorerWidgetProps {
  config: MathFunctionExplorerConfig;
  accentColor: string;
}

export const MathFunctionExplorerWidget: React.FC<MathFunctionExplorerWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [a, setA] = useState<number>(config.initialA ?? 1);
  const [h, setH] = useState<number>(config.initialH ?? 1);
  const [k, setK] = useState<number>(config.initialK ?? -2);
  const [base, setBase] = useState<number>(config.initialBase ?? 2);
  const [probeX, setProbeX] = useState<number>(1.5);
  const [asymX, setAsymX] = useState<number>(config.initialAsymptoteX ?? 1);
  const [r1, setR1] = useState<number>(config.initialRoots?.[0] ?? -2);
  const [r2, setR2] = useState<number>(config.initialRoots?.[1] ?? 0);
  const [r3, setR3] = useState<number>(config.initialRoots?.[2] ?? 2);

  const xMin = -5;
  const xMax = 5;
  const yMin = -6;
  const yMax = 6;
  const svgW = 380;
  const svgH = 240;
  const padL = 38;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

  const quadState = useMemo(
    () => analyzeQuadraticVertexForm(a === 0 ? 0.5 : a, h, k),
    [a, h, k]
  );

  const buildPath = (fn: (x: number) => number | null, minX = xMin, maxX = xMax) => {
    const segments: string[] = [];
    let penDown = false;
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const x = minX + ((maxX - minX) * i) / steps;
      const y = fn(x);
      if (y === null || !Number.isFinite(y) || y < yMin - 3 || y > yMax + 3) {
        penDown = false;
        continue;
      }
      const cx = toX(x).toFixed(1);
      const cy = toY(Math.max(yMin - 0.5, Math.min(yMax + 0.5, y))).toFixed(1);
      segments.push(`${penDown ? 'L' : 'M'} ${cx} ${cy}`);
      penDown = true;
    }
    return segments.join(' ');
  };

  const safeA = a === 0 ? 0.5 : a;

  const primaryPath = useMemo(() => {
    if (config.mode === 'quadratic' || config.mode === 'function-transform') {
      return buildPath((x) => safeA * (x - h) * (x - h) + k);
    }
    if (config.mode === 'polynomial') {
      return buildPath((x) => 0.35 * safeA * (x - r1) * (x - r2) * (x - r3));
    }
    if (config.mode === 'exp-log') {
      return buildPath((x) => Math.pow(base, x));
    }
    // rational: y = (k * x + 1) / (x - asymX) -> horizontal asymptote y = a, vertical x = asymX: y = a + k / (x - asymX)
    const numShift = k === 0 ? 1 : k;
    return buildPath((x) =>
      Math.abs(x - asymX) < 0.08 ? null : a + numShift / (x - asymX)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.mode, safeA, a, h, k, base, asymX, r1, r2, r3]);

  const secondaryPath = useMemo(() => {
    if (config.mode === 'function-transform') {
      return buildPath((x) => x * x);
    }
    if (config.mode === 'exp-log' && Math.abs(base - 1) > 0.08) {
      return buildPath((x) => (x <= 0.04 ? null : Math.log(x) / Math.log(base)), 0.04, xMax);
    }
    return '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.mode, base]);

  const headerEquation = useMemo(() => {
    const fmtSign = (val: number) => (val >= 0 ? `+ ${val}` : `− ${Math.abs(val)}`);
    if (config.mode === 'quadratic' || config.mode === 'function-transform') {
      const hPart = h === 0 ? 'x²' : `(x ${h > 0 ? `− ${h}` : `+ ${Math.abs(h)}`})²`;
      const kPart = k === 0 ? '' : ` ${fmtSign(k)}`;
      return `f(x) = ${safeA === 1 ? '' : safeA === -1 ? '−' : safeA}${hPart}${kPart}`;
    }
    if (config.mode === 'polynomial') {
      const factor = (r: number) =>
        r === 0 ? 'x' : `(x ${r > 0 ? `− ${r}` : `+ ${Math.abs(r)}`})`;
      return `P(x) = ${(0.35 * safeA).toFixed(2)}${factor(r1)}${factor(r2)}${factor(r3)}`;
    }
    if (config.mode === 'exp-log') {
      const bText = Math.abs(base - Math.E) < 0.02 ? 'e' : base.toFixed(2);
      return `y = ${bText}ˣ  and  y = log_${bText}(x)`;
    }
    const numShift = k === 0 ? 1 : k;
    const den = asymX === 0 ? 'x' : `x ${asymX > 0 ? `− ${asymX}` : `+ ${Math.abs(asymX)}`}`;
    return `R(x) = ${a} ${numShift >= 0 ? '+' : '−'} ${Math.abs(numShift)} / (${den})`;
  }, [config.mode, safeA, a, h, k, base, asymX, r1, r2, r3]);

  const expY = Number(Math.pow(base, probeX).toFixed(3));

  return (
    <div
      data-testid="math-function-explorer-widget"
      className="rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E1D6C3] pb-3">
        <div>
          <div className="font-mono text-xs font-semibold text-[#225D58]">
            {config.mode === 'quadratic'
              ? 'Quadratic & Discriminant Lab'
              : config.mode === 'function-transform'
                ? 'Function Transformation Lab'
                : config.mode === 'polynomial'
                  ? 'Cubic Roots & End-Behavior Lab'
                  : config.mode === 'exp-log'
                    ? 'Exponential & Inverse Logarithm Mirror'
                    : 'Rational Asymptote Explorer'}
          </div>
          <div className="mt-0.5 font-mono text-lg font-bold text-[#16364E] sm:text-xl">
            {headerEquation}
          </div>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#476072]">
          {config.mode === 'quadratic' && (
            <span>
              Vertex ({h}, {k}) · Δ = {quadState.discriminant.toFixed(1)} ·{' '}
              {quadState.rootCount} real {quadState.rootCount === 1 ? 'root' : 'roots'}
            </span>
          )}
          {config.mode === 'function-transform' && (
            <span>
              shift ({h >= 0 ? `+${h}` : h}, {k >= 0 ? `+${k}` : k}) · scale a = {safeA}
            </span>
          )}
          {config.mode === 'polynomial' && (
            <span>
              roots: {r1}, {r2}, {r3}
            </span>
          )}
          {config.mode === 'exp-log' && (
            <span>
              ({probeX}, {expY}) ↔ ({expY}, {probeX})
            </span>
          )}
          {config.mode === 'rational' && (
            <span>
              VA: x = {asymX} · HA: y = {a}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.95fr]">
        {/* Interactive Coordinate Stage */}
        <div className="overflow-hidden rounded-xl bg-[#F4ECE0] p-2.5">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label={`Coordinate graph of ${headerEquation}`}
          >
            <defs>
              <clipPath id="fn-explorer-clip">
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {/* Gridlines */}
            {[-4, -2, 0, 2, 4].map((gx) => (
              <g key={`gx-${gx}`}>
                <line
                  x1={toX(gx)}
                  y1={padT}
                  x2={toX(gx)}
                  y2={svgH - padB}
                  stroke={gx === 0 ? '#64748B' : '#DFD4C2'}
                  strokeWidth={gx === 0 ? 1.6 : 1}
                />
                <text
                  x={toX(gx)}
                  y={svgH - 8}
                  textAnchor="middle"
                  className="fill-[#476072] font-mono text-[9.5px]"
                >
                  {gx}
                </text>
              </g>
            ))}
            {[-4, -2, 0, 2, 4].map((gy) => (
              <g key={`gy-${gy}`}>
                <line
                  x1={padL}
                  y1={toY(gy)}
                  x2={svgW - padR}
                  y2={toY(gy)}
                  stroke={gy === 0 ? '#64748B' : '#DFD4C2'}
                  strokeWidth={gy === 0 ? 1.6 : 1}
                />
                <text
                  x={padL - 7}
                  y={toY(gy) + 3}
                  textAnchor="end"
                  className="fill-[#476072] font-mono text-[9.5px]"
                >
                  {gy}
                </text>
              </g>
            ))}

            <g clipPath="url(#fn-explorer-clip)">
              {/* Mirror line y = x for exp-log */}
              {config.mode === 'exp-log' && (
                <line
                  x1={toX(xMin)}
                  y1={toY(xMin)}
                  x2={toX(xMax)}
                  y2={toY(xMax)}
                  stroke="#94A3B8"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                />
              )}

              {/* Asymptotes for rational mode */}
              {config.mode === 'rational' && (
                <>
                  <line
                    x1={toX(asymX)}
                    y1={padT}
                    x2={toX(asymX)}
                    y2={svgH - padB}
                    stroke="#D95826"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                  />
                  <line
                    x1={padL}
                    y1={toY(a)}
                    x2={svgW - padR}
                    y2={toY(a)}
                    stroke="#0284C7"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                  />
                </>
              )}

              {/* Axis of symmetry for quadratic */}
              {(config.mode === 'quadratic' || config.mode === 'function-transform') && (
                <line
                  x1={toX(h)}
                  y1={padT}
                  x2={toX(h)}
                  y2={svgH - padB}
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
              )}

              {/* Secondary / parent / inverse curve */}
              {secondaryPath && (
                <path
                  d={secondaryPath}
                  fill="none"
                  stroke="#D95826"
                  strokeWidth="2.2"
                  strokeDasharray={config.mode === 'function-transform' ? '5 4' : undefined}
                />
              )}

              {/* Primary curve */}
              <path
                d={primaryPath}
                fill="none"
                stroke={accentColor}
                strokeWidth="2.8"
              />

              {/* Quadratic Vertex & Real Roots */}
              {(config.mode === 'quadratic' || config.mode === 'function-transform') && (
                <>
                  <circle
                    cx={toX(h)}
                    cy={toY(k)}
                    r="5"
                    fill="#D95826"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  {quadState.realRoots.map((rt, idx) => (
                    <circle
                      key={idx}
                      cx={toX(rt)}
                      cy={toY(0)}
                      r="4.5"
                      fill={accentColor}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  ))}
                </>
              )}

              {/* Polynomial roots */}
              {config.mode === 'polynomial' &&
                [r1, r2, r3].map((rt, idx) => (
                  <circle
                    key={idx}
                    cx={toX(rt)}
                    cy={toY(0)}
                    r="4.5"
                    fill="#D95826"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                ))}

              {/* Exp-Log mirrored points */}
              {config.mode === 'exp-log' && expY <= yMax && (
                <>
                  <line
                    x1={toX(probeX)}
                    y1={toY(expY)}
                    x2={toX(expY)}
                    y2={toY(probeX)}
                    stroke="#64748B"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  <circle
                    cx={toX(probeX)}
                    cy={toY(expY)}
                    r="4.8"
                    fill={accentColor}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  {Math.abs(base - 1) > 0.08 && expY <= xMax && (
                    <circle
                      cx={toX(expY)}
                      cy={toY(probeX)}
                      r="4.8"
                      fill="#D95826"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  )}
                </>
              )}
            </g>
          </svg>
        </div>

        {/* Parameter Sliders & Live Readouts */}
        <div className="flex flex-col justify-between gap-3 rounded-xl bg-[#F4ECE0] p-3.5">
          {(config.mode === 'quadratic' || config.mode === 'function-transform') && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="fn-slider-a">Vertical Stretch / Concavity (a)</label>
                  <span className="font-bold tabular-nums">{safeA}</span>
                </div>
                <input
                  id="fn-slider-a"
                  type="range"
                  min={-2}
                  max={2}
                  step={0.5}
                  value={a}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setA(next === 0 ? 0.5 : next);
                  }}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="fn-slider-h">Horizontal Shift (h)</label>
                  <span className="font-bold tabular-nums">{h}</span>
                </div>
                <input
                  id="fn-slider-h"
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={h}
                  onChange={(e) => setH(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="fn-slider-k">Vertical Shift (k)</label>
                  <span className="font-bold tabular-nums">{k}</span>
                </div>
                <input
                  id="fn-slider-k"
                  type="range"
                  min={-4}
                  max={4}
                  step={0.5}
                  value={k}
                  onChange={(e) => setK(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
            </div>
          )}

          {config.mode === 'polynomial' && (
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="poly-a">Leading Sign &amp; Scale</label>
                  <span className="font-bold tabular-nums">{(0.35 * safeA).toFixed(2)}</span>
                </div>
                <input
                  id="poly-a"
                  type="range"
                  min={-2}
                  max={2}
                  step={1}
                  value={a}
                  onChange={(e) => setA(Number(e.target.value) === 0 ? 1 : Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              {[
                { id: 'r1', label: 'Root r₁', val: r1, set: setR1 },
                { id: 'r2', label: 'Root r₂', val: r2, set: setR2 },
                { id: 'r3', label: 'Root r₃', val: r3, set: setR3 },
              ].map((item) => (
                <div key={item.id}>
                  <div className="flex justify-between font-mono text-xs text-[#16364E]">
                    <label htmlFor={`poly-${item.id}`}>{item.label}</label>
                    <span className="font-bold tabular-nums">{item.val}</span>
                  </div>
                  <input
                    id={`poly-${item.id}`}
                    type="range"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={item.val}
                    onChange={(e) => item.set(Number(e.target.value))}
                    className="mt-1 w-full accent-[#D95826]"
                  />
                </div>
              ))}
            </div>
          )}

          {config.mode === 'exp-log' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="exp-base">Growth Base (b)</label>
                  <span className="font-bold tabular-nums">
                    {Math.abs(base - Math.E) < 0.02 ? 'e ≈ 2.72' : base.toFixed(2)}
                  </span>
                </div>
                <input
                  id="exp-base"
                  type="range"
                  min={0.5}
                  max={3.5}
                  step={0.25}
                  value={base}
                  onChange={(e) => setBase(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
                <div className="mt-1.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBase(0.5)}
                    className="rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                  >
                    b = 0.5 (Decay)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBase(2)}
                    className="rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                  >
                    b = 2
                  </button>
                  <button
                    type="button"
                    onClick={() => setBase(Number(Math.E.toFixed(4)))}
                    className="rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                  >
                    b = e
                  </button>
                </div>
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="exp-probe">Input x</label>
                  <span className="font-bold tabular-nums">{probeX}</span>
                </div>
                <input
                  id="exp-probe"
                  type="range"
                  min={-2}
                  max={2}
                  step={0.5}
                  value={probeX}
                  onChange={(e) => setProbeX(Number(e.target.value))}
                  className="mt-1 w-full accent-[#D95826]"
                />
              </div>
            </div>
          )}

          {config.mode === 'rational' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="rat-va">Vertical Asymptote (x = c)</label>
                  <span className="font-bold tabular-nums">x = {asymX}</span>
                </div>
                <input
                  id="rat-va"
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={asymX}
                  onChange={(e) => setAsymX(Number(e.target.value))}
                  className="mt-1 w-full accent-[#D95826]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="rat-ha">Horizontal Asymptote (y = a)</label>
                  <span className="font-bold tabular-nums">y = {a}</span>
                </div>
                <input
                  id="rat-ha"
                  type="range"
                  min={-3}
                  max={3}
                  step={0.5}
                  value={a}
                  onChange={(e) => setA(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0284C7]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="rat-k">Numerator Scale (k)</label>
                  <span className="font-bold tabular-nums">{k === 0 ? 1 : k}</span>
                </div>
                <input
                  id="rat-k"
                  type="range"
                  min={-3}
                  max={3}
                  step={1}
                  value={k === 0 ? 1 : k}
                  onChange={(e) => setK(Number(e.target.value) === 0 ? 1 : Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
            </div>
          )}

          {/* Contextual Live Readout Footer */}
          <div className="border-t border-[#DFD4C2] pt-2.5 font-mono text-xs leading-relaxed text-[#334E63]">
            {config.mode === 'quadratic' && (
              <div>
                Standard: {quadState.a}x² {quadState.b >= 0 ? '+' : '−'}{' '}
                {Math.abs(quadState.b)}x {quadState.c >= 0 ? '+' : '−'}{' '}
                {Math.abs(quadState.c)}
                <br />
                {quadState.rootCount > 0 ? (
                  <span className="font-semibold text-[#225D58]">
                    Real roots: x = {quadState.realRoots.join(', ')}
                  </span>
                ) : (
                  <span className="font-semibold text-[#B84316]">
                    Complex roots: x = {quadState.complexRootText}
                  </span>
                )}
              </div>
            )}
            {config.mode === 'function-transform' && (
              <div>
                Dashed: parent y = x² · Solid: shifted to vertex ({h}, {k}) with vertical scale{' '}
                {safeA}.
              </div>
            )}
            {config.mode === 'polynomial' && (
              <div>
                As x → +∞, P(x) → {safeA > 0 ? '+∞' : '−∞'} · As x → −∞, P(x) →{' '}
                {safeA > 0 ? '−∞' : '+∞'}.
              </div>
            )}
            {config.mode === 'exp-log' && (
              <div>
                Teal: bˣ ({base > 1 ? 'growth' : base < 1 ? 'decay' : 'constant'}) · Coral:
                inverse log_b(x) reflected across y = x.
              </div>
            )}
            {config.mode === 'rational' && (
              <div>
                Undefined at x = {asymX} (division by zero); approaches y = {a} as |x| → ∞.
              </div>
            )}
          </div>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-2.5 text-xs text-[#476072]">{config.promptHint}</p>
      )}
    </div>
  );
};
