import React, { useMemo, useState } from 'react';
import type { MathMatrixVectorLabConfig } from '../../../types/curriculum';
import {
  analyzeMatrix2x2,
  computeBayesPosterior,
  computeVector2DMetrics,
  solveLinearSystem2x2,
} from '../../../engine/mathCourseSimulations';

interface MathMatrixVectorLabWidgetProps {
  config: MathMatrixVectorLabConfig;
  accentColor: string;
}

export const MathMatrixVectorLabWidget: React.FC<MathMatrixVectorLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [ux, setUx] = useState<number>(config.initialUx ?? 3);
  const [uy, setUy] = useState<number>(config.initialUy ?? 1);
  const [vx, setVx] = useState<number>(config.initialVx ?? 1);
  const [vy, setVy] = useState<number>(config.initialVy ?? 2);

  const [mat, setMat] = useState<[number, number, number, number]>(
    config.initialMatrix ?? [1.5, 0.5, 0, 1]
  );

  // Linear system: y = m1*x + b1 => -m1*x + 1*y = b1
  const [m1, setM1] = useState<number>(1);
  const [b1, setB1] = useState<number>(1);
  const [m2, setM2] = useState<number>(-0.5);
  const [b2, setB2] = useState<number>(4);

  const [baseRate, setBaseRate] = useState<number>(config.initialBaseRatePct ?? 2);
  const [sensitivity, setSensitivity] = useState<number>(config.initialSensitivityPct ?? 95);
  const [falsePos, setFalsePos] = useState<number>(config.initialFalsePositivePct ?? 5);

  const vecMetrics = useMemo(() => computeVector2DMetrics(ux, uy, vx, vy), [ux, uy, vx, vy]);
  const matMetrics = useMemo(
    () => analyzeMatrix2x2(mat[0], mat[1], mat[2], mat[3]),
    [mat]
  );
  const sysMetrics = useMemo(
    () => solveLinearSystem2x2(-m1, 1, b1, -m2, 1, b2),
    [m1, b1, m2, b2]
  );
  const bayes = useMemo(
    () => computeBayesPosterior(baseRate, sensitivity, falsePos, 1000),
    [baseRate, sensitivity, falsePos]
  );

  const svgW = 380;
  const svgH = 236;
  const toPlaneX = (x: number) => 190 + x * 28;
  const toPlaneY = (y: number) => 118 - y * 28;

  return (
    <div
      data-testid="math-matrix-vector-lab-widget"
      className="rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E1D6C3] pb-3">
        <div>
          <div className="font-mono text-xs font-semibold text-[#225D58]">
            {config.mode === 'vector-2d' && '2D Vector Addition & Dot Product Lab'}
            {config.mode === 'matrix-transform' &&
              '2×2 Linear Transformation & Determinant Area Lab'}
            {config.mode === 'linear-system' &&
              'System of Linear Equations Intersection Lab'}
            {config.mode === 'bayes-grid' &&
              '1,000-Person Conditional Probability & Bayes Cohort'}
          </div>
          <div className="mt-0.5 font-mono text-lg font-bold text-[#16364E] sm:text-xl">
            {config.mode === 'vector-2d' &&
              `u + v = (${vecMetrics.sumX}, ${vecMetrics.sumY}) · u · v = ${vecMetrics.dot}`}
            {config.mode === 'matrix-transform' &&
              `det(A) = (${mat[0]})(${mat[3]}) − (${mat[1]})(${mat[2]}) = ${matMetrics.det}`}
            {config.mode === 'linear-system' &&
              (sysMetrics.status === 'unique'
                ? `Intersection: (${sysMetrics.x}, ${sysMetrics.y})`
                : sysMetrics.status === 'parallel'
                  ? 'Parallel Lines · Zero Solutions (det = 0)'
                  : 'Identical Line · Infinitely Many Solutions')}
            {config.mode === 'bayes-grid' &&
              `Posterior P(Condition | +Test) = ${bayes.posteriorPct}%`}
          </div>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#476072]">
          {config.mode === 'vector-2d' && <span>Angle θ = {vecMetrics.angleDeg}°</span>}
          {config.mode === 'matrix-transform' && (
            <span>
              Area ×{matMetrics.areaScale} · {matMetrics.orientation}
            </span>
          )}
          {config.mode === 'bayes-grid' && (
            <span>
              {bayes.truePositives} true + vs {bayes.falsePositives} false +
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.95fr]">
        {/* Visual Stage */}
        <div className="overflow-hidden rounded-xl bg-[#F4ECE0] p-2.5">
          {(config.mode === 'vector-2d' ||
            config.mode === 'matrix-transform' ||
            config.mode === 'linear-system') && (
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="2D vector and matrix coordinate stage"
            >
              {/* Base grid */}
              {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((g) => (
                <g key={g}>
                  <line
                    x1={toPlaneX(g)}
                    y1="8"
                    x2={toPlaneX(g)}
                    y2="228"
                    stroke={g === 0 ? '#64748B' : '#DFD4C2'}
                    strokeWidth={g === 0 ? 1.5 : 0.9}
                  />
                  {g >= -3 && g <= 3 && (
                    <line
                      x1="14"
                      y1={toPlaneY(g)}
                      x2="366"
                      y2={toPlaneY(g)}
                      stroke={g === 0 ? '#64748B' : '#DFD4C2'}
                      strokeWidth={g === 0 ? 1.5 : 0.9}
                    />
                  )}
                </g>
              ))}

              {config.mode === 'vector-2d' && (
                <>
                  {/* Parallelogram tip-to-tail */}
                  <polygon
                    points={`${toPlaneX(0)},${toPlaneY(0)} ${toPlaneX(ux)},${toPlaneY(uy)} ${toPlaneX(ux + vx)},${toPlaneY(uy + vy)} ${toPlaneX(vx)},${toPlaneY(vy)}`}
                    fill="#225D58"
                    fillOpacity="0.1"
                    stroke="#94A3B8"
                    strokeDasharray="3 3"
                  />
                  {/* Vector u */}
                  <line
                    x1={toPlaneX(0)}
                    y1={toPlaneY(0)}
                    x2={toPlaneX(ux)}
                    y2={toPlaneY(uy)}
                    stroke="#0284C7"
                    strokeWidth="3"
                  />
                  {/* Vector v */}
                  <line
                    x1={toPlaneX(0)}
                    y1={toPlaneY(0)}
                    x2={toPlaneX(vx)}
                    y2={toPlaneY(vy)}
                    stroke="#D95826"
                    strokeWidth="3"
                  />
                  {/* Resultant u + v */}
                  <line
                    x1={toPlaneX(0)}
                    y1={toPlaneY(0)}
                    x2={toPlaneX(ux + vx)}
                    y2={toPlaneY(uy + vy)}
                    stroke={accentColor}
                    strokeWidth="3.2"
                  />
                  <circle cx={toPlaneX(ux)} cy={toPlaneY(uy)} r="4.5" fill="#0284C7" />
                  <circle cx={toPlaneX(vx)} cy={toPlaneY(vy)} r="4.5" fill="#D95826" />
                  <circle cx={toPlaneX(ux + vx)} cy={toPlaneY(uy + vy)} r="5" fill={accentColor} stroke="#FFF" strokeWidth="1.5" />
                </>
              )}

              {config.mode === 'matrix-transform' && (
                <>
                  {/* Unit square reference */}
                  <polygon
                    points={`${toPlaneX(0)},${toPlaneY(0)} ${toPlaneX(1)},${toPlaneY(0)} ${toPlaneX(1)},${toPlaneY(1)} ${toPlaneX(0)},${toPlaneY(1)}`}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                  {/* Transformed parallelogram */}
                  <polygon
                    points={`${toPlaneX(0)},${toPlaneY(0)} ${toPlaneX(mat[0])},${toPlaneY(mat[2])} ${toPlaneX(mat[0] + mat[1])},${toPlaneY(mat[2] + mat[3])} ${toPlaneX(mat[1])},${toPlaneY(mat[3])}`}
                    fill={matMetrics.det >= 0 ? '#225D58' : '#D95826'}
                    fillOpacity="0.22"
                    stroke={matMetrics.det >= 0 ? '#225D58' : '#D95826'}
                    strokeWidth="2.2"
                  />
                  {/* Transformed i-hat (column 1) */}
                  <line
                    x1={toPlaneX(0)}
                    y1={toPlaneY(0)}
                    x2={toPlaneX(mat[0])}
                    y2={toPlaneY(mat[2])}
                    stroke="#0284C7"
                    strokeWidth="3.2"
                  />
                  {/* Transformed j-hat (column 2) */}
                  <line
                    x1={toPlaneX(0)}
                    y1={toPlaneY(0)}
                    x2={toPlaneX(mat[1])}
                    y2={toPlaneY(mat[3])}
                    stroke="#D95826"
                    strokeWidth="3.2"
                  />
                  <text
                    x={toPlaneX(mat[0]) + 6}
                    y={toPlaneY(mat[2]) - 4}
                    className="fill-[#0284C7] font-mono text-[10px] font-bold"
                  >
                    T(î)=({mat[0]},{mat[2]})
                  </text>
                  <text
                    x={toPlaneX(mat[1]) + 6}
                    y={toPlaneY(mat[3]) - 4}
                    className="fill-[#B84316] font-mono text-[10px] font-bold"
                  >
                    T(ĵ)=({mat[1]},{mat[3]})
                  </text>
                </>
              )}

              {config.mode === 'linear-system' && (
                <>
                  <line
                    x1={toPlaneX(-6)}
                    y1={toPlaneY(m1 * -6 + b1)}
                    x2={toPlaneX(6)}
                    y2={toPlaneY(m1 * 6 + b1)}
                    stroke={accentColor}
                    strokeWidth="2.6"
                  />
                  <line
                    x1={toPlaneX(-6)}
                    y1={toPlaneY(m2 * -6 + b2)}
                    x2={toPlaneX(6)}
                    y2={toPlaneY(m2 * 6 + b2)}
                    stroke="#D95826"
                    strokeWidth="2.6"
                  />
                  {sysMetrics.status === 'unique' &&
                    sysMetrics.x !== undefined &&
                    sysMetrics.y !== undefined && (
                      <circle
                        cx={toPlaneX(sysMetrics.x)}
                        cy={toPlaneY(sysMetrics.y)}
                        r="5.5"
                        fill="#059669"
                        stroke="#FFF"
                        strokeWidth="1.8"
                      />
                    )}
                </>
              )}
            </svg>
          )}

          {config.mode === 'bayes-grid' && (
            <div className="space-y-2.5 p-2">
              <div className="font-mono text-xs font-semibold text-[#16364E]">
                Out of 1,000 People Tested: Who Triggered the Positive Alarm?
              </div>
              {/* Stacked proportional bar of all positive tests */}
              <div className="overflow-hidden rounded-xl border border-[#CBBCA4] bg-[#FBF7F0] p-3">
                <div className="flex h-10 w-full overflow-hidden rounded-lg">
                  <div
                    style={{
                      width: `${Math.max(4, bayes.posteriorPct)}%`,
                    }}
                    className="flex items-center justify-center bg-[#225D58] font-mono text-xs font-bold text-white"
                  >
                    {bayes.truePositives}
                  </div>
                  <div className="flex flex-1 items-center justify-center bg-[#D95826] font-mono text-xs font-bold text-white">
                    {bayes.falsePositives}
                  </div>
                </div>
                <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums">
                  <span className="font-semibold text-[#225D58]">
                    True Positives: {bayes.truePositives} ({bayes.posteriorPct}%)
                  </span>
                  <span className="font-semibold text-[#B84316]">
                    False Positives: {bayes.falsePositives} (
                    {(100 - bayes.posteriorPct).toFixed(1)}%)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div className="rounded-lg bg-[#FBF7F0] p-2.5">
                  <div className="text-[#476072]">Have Condition ({baseRate}%)</div>
                  <div className="mt-0.5 font-bold text-[#16364E]">
                    {bayes.truePositives} +test · {bayes.falseNegatives} missed
                  </div>
                </div>
                <div className="rounded-lg bg-[#FBF7F0] p-2.5">
                  <div className="text-[#476072]">No Condition ({100 - baseRate}%)</div>
                  <div className="mt-0.5 font-bold text-[#16364E]">
                    {bayes.falsePositives} false + · {bayes.trueNegatives} clear
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sliders & Presets */}
        <div className="flex flex-col justify-between gap-3 rounded-xl bg-[#F4ECE0] p-3.5">
          {config.mode === 'vector-2d' && (
            <div className="space-y-2.5">
              {[
                { id: 'ux', label: 'uₓ (Blue)', val: ux, set: setUx },
                { id: 'uy', label: 'uᵧ (Blue)', val: uy, set: setUy },
                { id: 'vx', label: 'vₓ (Coral)', val: vx, set: setVx },
                { id: 'vy', label: 'vᵧ (Coral)', val: vy, set: setVy },
              ].map((s) => (
                <div key={s.id}>
                  <div className="flex justify-between font-mono text-xs text-[#16364E]">
                    <label htmlFor={`vec-${s.id}`}>{s.label}</label>
                    <span className="font-bold tabular-nums">{s.val}</span>
                  </div>
                  <input
                    id={`vec-${s.id}`}
                    type="range"
                    min={-3}
                    max={3}
                    step={0.5}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="mt-0.5 w-full accent-[#225D58]"
                  />
                </div>
              ))}
              <div className="border-t border-[#DFD4C2] pt-2 font-mono text-xs tabular-nums text-[#334E63]">
                ‖u‖ = {vecMetrics.magU} · ‖v‖ = {vecMetrics.magV} ·{' '}
                {Math.abs(vecMetrics.dot) < 1e-4
                  ? 'Perpendicular (u · v = 0)'
                  : vecMetrics.dot > 0
                    ? 'Acute (u · v > 0)'
                    : 'Obtuse (u · v < 0)'}
              </div>
            </div>
          )}

          {config.mode === 'matrix-transform' && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { idx: 0, label: 'a (îₓ)' },
                  { idx: 1, label: 'b (ĵₓ)' },
                  { idx: 2, label: 'c (îᵧ)' },
                  { idx: 3, label: 'd (ĵᵧ)' },
                ].map((cell) => (
                  <div key={cell.idx}>
                    <div className="flex justify-between font-mono text-[11px] text-[#16364E]">
                      <label htmlFor={`mat-${cell.idx}`}>{cell.label}</label>
                      <span className="font-bold tabular-nums">{mat[cell.idx]}</span>
                    </div>
                    <input
                      id={`mat-${cell.idx}`}
                      type="range"
                      min={-2}
                      max={2}
                      step={0.5}
                      value={mat[cell.idx]}
                      onChange={(e) => {
                        const next: [number, number, number, number] = [...mat];
                        next[cell.idx] = Number(e.target.value);
                        setMat(next);
                      }}
                      className="w-full accent-[#225D58]"
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { label: 'Identity', m: [1, 0, 0, 1] as [number, number, number, number] },
                  { label: '90° Rotate', m: [0, -1, 1, 0] as [number, number, number, number] },
                  { label: 'Shear', m: [1, 1.5, 0, 1] as [number, number, number, number] },
                  { label: 'Collapse (det=0)', m: [2, 1, 1, 0.5] as [number, number, number, number] },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setMat(p.m)}
                    className="rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2 py-1 font-mono text-[11px] font-semibold text-[#16364E] hover:border-[#225D58] whitespace-nowrap shrink-0"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {config.mode === 'linear-system' && (
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#225D58]">
                  <label htmlFor="sys-m1">Line 1: y = {m1}x + {b1} (slope m₁)</label>
                  <span className="font-bold tabular-nums">{m1}</span>
                </div>
                <input
                  id="sys-m1"
                  type="range"
                  min={-2}
                  max={2}
                  step={0.5}
                  value={m1}
                  onChange={(e) => setM1(Number(e.target.value))}
                  className="w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#225D58]">
                  <label htmlFor="sys-b1">Line 1 Intercept (b₁)</label>
                  <span className="font-bold tabular-nums">{b1}</span>
                </div>
                <input
                  id="sys-b1"
                  type="range"
                  min={-3}
                  max={4}
                  step={1}
                  value={b1}
                  onChange={(e) => setB1(Number(e.target.value))}
                  className="w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#B84316]">
                  <label htmlFor="sys-m2">Line 2: y = {m2}x + {b2} (slope m₂)</label>
                  <span className="font-bold tabular-nums">{m2}</span>
                </div>
                <input
                  id="sys-m2"
                  type="range"
                  min={-2}
                  max={2}
                  step={0.5}
                  value={m2}
                  onChange={(e) => setM2(Number(e.target.value))}
                  className="w-full accent-[#D95826]"
                />
              </div>
            </div>
          )}

          {config.mode === 'bayes-grid' && (
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="bayes-prior">Prior Base Rate P(A)</label>
                  <span className="font-bold tabular-nums">{baseRate}%</span>
                </div>
                <input
                  id="bayes-prior"
                  type="range"
                  min={1}
                  max={50}
                  step={1}
                  value={baseRate}
                  onChange={(e) => setBaseRate(Number(e.target.value))}
                  className="w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="bayes-sens">Sensitivity P(+ | A)</label>
                  <span className="font-bold tabular-nums">{sensitivity}%</span>
                </div>
                <input
                  id="bayes-sens"
                  type="range"
                  min={60}
                  max={99}
                  step={1}
                  value={sensitivity}
                  onChange={(e) => setSensitivity(Number(e.target.value))}
                  className="w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="bayes-fp">False-Positive Rate P(+ | ¬A)</label>
                  <span className="font-bold tabular-nums">{falsePos}%</span>
                </div>
                <input
                  id="bayes-fp"
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={falsePos}
                  onChange={(e) => setFalsePos(Number(e.target.value))}
                  className="w-full accent-[#D95826]"
                />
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
