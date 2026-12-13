import React, { useMemo, useState } from 'react';
import type { MathTrigUnitCircleConfig } from '../../../types/curriculum';
import {
  computeUnitCircleState,
  solveLawOfCosinesTriangle,
} from '../../../engine/mathCourseSimulations';

interface MathTrigUnitCircleWidgetProps {
  config: MathTrigUnitCircleConfig;
  accentColor: string;
}

const SPECIAL_ANGLES: Record<number, string> = {
  0: '0',
  30: 'π/6',
  45: 'π/4',
  60: 'π/3',
  90: 'π/2',
  120: '2π/3',
  135: '3π/4',
  150: '5π/6',
  180: 'π',
  210: '7π/6',
  225: '5π/4',
  240: '4π/3',
  270: '3π/2',
  300: '5π/3',
  315: '7π/4',
  330: '11π/6',
  360: '2π',
};

export const MathTrigUnitCircleWidget: React.FC<MathTrigUnitCircleWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [angleDeg, setAngleDeg] = useState<number>(config.initialAngleDeg ?? 45);
  const [amp, setAmp] = useState<number>(config.initialAmplitude ?? 1.5);
  const [freq, setFreq] = useState<number>(config.initialFrequency ?? 1);
  const [phaseDeg, setPhaseDeg] = useState<number>(config.initialPhaseDeg ?? 0);
  const [sideA, setSideA] = useState<number>(config.initialSideA ?? 5);
  const [sideB, setSideB] = useState<number>(config.initialSideB ?? 6);

  const unitState = useMemo(() => computeUnitCircleState(angleDeg), [angleDeg]);
  const triState = useMemo(
    () => solveLawOfCosinesTriangle(sideA, sideB, Math.max(20, Math.min(150, angleDeg))),
    [sideA, sideB, angleDeg]
  );

  const exactRadLabel =
    SPECIAL_ANGLES[angleDeg] ?? `${(angleDeg / 180).toFixed(2)}π`;

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    const phaseRad = (phaseDeg * Math.PI) / 180;
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * 2 * Math.PI;
      const y = amp * Math.sin(freq * t + phaseRad);
      const sx = 34 + (i / 160) * 326;
      const sy = 120 - y * 36;
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [amp, freq, phaseDeg]);

  const refSinePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * 2 * Math.PI;
      const sx = 34 + (i / 160) * 326;
      const sy = 120 - Math.sin(t) * 36;
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  return (
    <div
      data-testid="math-trig-unit-circle-widget"
      className="rounded-2xl border border-[#D4C6B0] bg-[#FBF7F0] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E1D6C3] pb-3">
        <div>
          <div className="font-mono text-xs font-semibold text-[#225D58]">
            {config.mode === 'unit-circle'
              ? 'Synchronized Unit Circle & Sine Projection'
              : config.mode === 'wave-lab'
                ? 'Harmonic Wave Explorer'
                : 'Law of Sines & Cosines Triangle Lab'}
          </div>
          <div className="mt-0.5 font-mono text-lg font-bold text-[#16364E] sm:text-xl">
            {config.mode === 'unit-circle' &&
              `θ = ${angleDeg}° (${exactRadLabel} rad) · (cos θ, sin θ) = (${unitState.cos.toFixed(3)}, ${unitState.sin.toFixed(3)})`}
            {config.mode === 'wave-lab' &&
              `y(t) = ${amp}·sin(${freq}t ${phaseDeg >= 0 ? `+ ${phaseDeg}°` : `− ${Math.abs(phaseDeg)}°`})`}
            {config.mode === 'triangle-laws' &&
              `c = √(a² + b² − 2ab·cos C) = ${triState.c}`}
          </div>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#476072]">
          {config.mode === 'unit-circle' && (
            <span>
              Quadrant {unitState.quadrant} · cos²θ + sin²θ = 1.000
            </span>
          )}
          {config.mode === 'wave-lab' && (
            <span>
              Period T = {(2 / freq).toFixed(2)}π · Peak ±{amp}
            </span>
          )}
          {config.mode === 'triangle-laws' && (
            <span>
              Area = {triState.area} · sin(C)/c = {triState.sineLawRatio}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_0.95fr]">
        {/* Interactive Visual Stage */}
        <div className="overflow-hidden rounded-xl bg-[#F4ECE0] p-2.5">
          {config.mode === 'unit-circle' && (
            <svg
              viewBox="0 0 380 236"
              className="h-auto w-full select-none"
              role="img"
              aria-label={`Unit circle at ${angleDeg} degrees`}
            >
              {/* Left: Unit Circle centered at (102, 118), radius 72 */}
              <line x1="20" y1="118" x2="184" y2="118" stroke="#64748B" strokeWidth="1.4" />
              <line x1="102" y1="36" x2="102" y2="200" stroke="#64748B" strokeWidth="1.4" />
              <circle
                cx="102"
                cy="118"
                r="72"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.8"
              />
              {(() => {
                const rad = (angleDeg * Math.PI) / 180;
                const px = 102 + 72 * Math.cos(rad);
                const py = 118 - 72 * Math.sin(rad);
                const waveX = 204 + (angleDeg / 360) * 156;
                return (
                  <>
                    {/* Cosine horizontal leg */}
                    <line
                      x1="102"
                      y1="118"
                      x2={px}
                      y2="118"
                      stroke="#0284C7"
                      strokeWidth="3"
                    />
                    {/* Sine vertical leg */}
                    <line
                      x1={px}
                      y1="118"
                      x2={px}
                      y2={py}
                      stroke="#D95826"
                      strokeWidth="3"
                    />
                    {/* Radius r = 1 */}
                    <line
                      x1="102"
                      y1="118"
                      x2={px}
                      y2={py}
                      stroke={accentColor}
                      strokeWidth="2.4"
                    />
                    {/* Horizontal projection dashed line across to unrolled sine wave */}
                    <line
                      x1={px}
                      y1={py}
                      x2={waveX}
                      y2={py}
                      stroke="#D95826"
                      strokeWidth="1.3"
                      strokeDasharray="4 3"
                    />
                    <circle cx={px} cy={py} r="5" fill={accentColor} stroke="#FFF" strokeWidth="1.5" />

                    {/* Right: Unrolled sin(θ) curve from 0 to 2π */}
                    <line x1="204" y1="118" x2="364" y2="118" stroke="#64748B" strokeWidth="1.4" />
                    <line x1="204" y1="42" x2="204" y2="194" stroke="#64748B" strokeWidth="1.4" />
                    <path
                      d={Array.from({ length: 73 }, (_, i) => {
                        const deg = i * 5;
                        const sx = 204 + (deg / 360) * 156;
                        const sy = 118 - 72 * Math.sin((deg * Math.PI) / 180);
                        return `${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke="#D95826"
                      strokeWidth="2.4"
                    />
                    <circle
                      cx={waveX}
                      cy={py}
                      r="4.8"
                      fill="#D95826"
                      stroke="#FFF"
                      strokeWidth="1.5"
                    />
                    <text x="204" y="214" className="fill-[#476072] font-mono text-[9.5px]">
                      0
                    </text>
                    <text x="282" y="214" textAnchor="middle" className="fill-[#476072] font-mono text-[9.5px]">
                      π
                    </text>
                    <text x="360" y="214" textAnchor="end" className="fill-[#476072] font-mono text-[9.5px]">
                      2π
                    </text>
                  </>
                );
              })()}
            </svg>
          )}

          {config.mode === 'wave-lab' && (
            <svg
              viewBox="0 0 380 236"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Harmonic sine wave graph"
            >
              <line x1="34" y1="120" x2="362" y2="120" stroke="#64748B" strokeWidth="1.5" />
              <line x1="34" y1="22" x2="34" y2="218" stroke="#64748B" strokeWidth="1.5" />
              {[-2, -1, 1, 2].map((gy) => (
                <g key={gy}>
                  <line
                    x1="34"
                    y1={120 - gy * 36}
                    x2="360"
                    y2={120 - gy * 36}
                    stroke="#DFD4C2"
                    strokeWidth="1"
                  />
                  <text
                    x="27"
                    y={123 - gy * 36}
                    textAnchor="end"
                    className="fill-[#476072] font-mono text-[9.5px]"
                  >
                    {gy}
                  </text>
                </g>
              ))}
              <path
                d={refSinePath}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.8"
                strokeDasharray="4 4"
              />
              <path d={wavePath} fill="none" stroke={accentColor} strokeWidth="2.8" />
              <text x="197" y="228" textAnchor="middle" className="fill-[#476072] font-mono text-[9.5px]">
                t = π
              </text>
              <text x="358" y="228" textAnchor="end" className="fill-[#476072] font-mono text-[9.5px]">
                t = 2π
              </text>
            </svg>
          )}

          {config.mode === 'triangle-laws' && (
            <svg
              viewBox="0 0 380 236"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Oblique triangle for Law of Sines and Cosines"
            >
              {(() => {
                const clampedC = Math.max(20, Math.min(150, angleDeg));
                const radC = (clampedC * Math.PI) / 180;
                const scale = 20;
                const cx = 90;
                const cy = 192;
                const bx = cx + sideA * scale;
                const by = cy;
                const ax = cx + sideB * scale * Math.cos(radC);
                const ay = cy - sideB * scale * Math.sin(radC);
                return (
                  <>
                    <polygon
                      points={`${cx},${cy} ${bx},${by} ${ax},${ay}`}
                      fill="#225D58"
                      fillOpacity="0.12"
                      stroke={accentColor}
                      strokeWidth="2.6"
                    />
                    {/* Altitude h = b sin C */}
                    <line
                      x1={ax}
                      y1={ay}
                      x2={ax}
                      y2={cy}
                      stroke="#D95826"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={(cx + bx) / 2}
                      y={cy + 18}
                      textAnchor="middle"
                      className="fill-[#16364E] font-mono text-[11px] font-bold"
                    >
                      a = {sideA}
                    </text>
                    <text
                      x={(cx + ax) / 2 - 14}
                      y={(cy + ay) / 2}
                      textAnchor="end"
                      className="fill-[#16364E] font-mono text-[11px] font-bold"
                    >
                      b = {sideB}
                    </text>
                    <text
                      x={(bx + ax) / 2 + 12}
                      y={(by + ay) / 2 - 4}
                      className="fill-[#D95826] font-mono text-[11px] font-bold"
                    >
                      c = {triState.c}
                    </text>
                    <text
                      x={cx + 22}
                      y={cy - 8}
                      className="fill-[#225D58] font-mono text-[10.5px] font-bold"
                    >
                      C = {clampedC}°
                    </text>
                  </>
                );
              })()}
            </svg>
          )}
        </div>

        {/* Controls & Live Readout Panel */}
        <div className="flex flex-col justify-between gap-3 rounded-xl bg-[#F4ECE0] p-3.5">
          {config.mode === 'unit-circle' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="trig-angle">Angle θ (degrees)</label>
                  <span className="font-bold tabular-nums">
                    {angleDeg}° ({exactRadLabel})
                  </span>
                </div>
                <input
                  id="trig-angle"
                  type="range"
                  min={0}
                  max={360}
                  step={15}
                  value={angleDeg}
                  onChange={(e) => setAngleDeg(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[30, 45, 60, 90, 135, 180, 240, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setAngleDeg(deg)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      angleDeg === deg
                        ? 'border-[#225D58] bg-[#225D58] text-white'
                        : 'border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E] hover:border-[#225D58]'
                    }`}
                  >
                    {SPECIAL_ANGLES[deg]} ({deg}°)
                  </button>
                ))}
              </div>

              <div className="space-y-1 border-t border-[#DFD4C2] pt-2.5 font-mono text-xs tabular-nums text-[#16364E]">
                <div className="text-[#0284C7]">cos θ (horizontal x) = {unitState.cos.toFixed(4)}</div>
                <div className="text-[#B84316]">sin θ (vertical y) = {unitState.sin.toFixed(4)}</div>
                <div>
                  tan θ (slope y/x) ={' '}
                  {unitState.tan === null ? 'undefined (vertical)' : unitState.tan.toFixed(4)}
                </div>
              </div>
            </div>
          )}

          {config.mode === 'wave-lab' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="wave-amp">Amplitude (A)</label>
                  <span className="font-bold tabular-nums">{amp.toFixed(1)}</span>
                </div>
                <input
                  id="wave-amp"
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.5}
                  value={amp}
                  onChange={(e) => setAmp(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="wave-freq">Angular Frequency (ω)</label>
                  <span className="font-bold tabular-nums">{freq} cycles / 2π</span>
                </div>
                <input
                  id="wave-freq"
                  type="range"
                  min={0.5}
                  max={4}
                  step={0.5}
                  value={freq}
                  onChange={(e) => setFreq(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="wave-phase">Phase Shift (φ)</label>
                  <span className="font-bold tabular-nums">{phaseDeg}°</span>
                </div>
                <input
                  id="wave-phase"
                  type="range"
                  min={-180}
                  max={180}
                  step={45}
                  value={phaseDeg}
                  onChange={(e) => setPhaseDeg(Number(e.target.value))}
                  className="mt-1 w-full accent-[#D95826]"
                />
              </div>
            </div>
          )}

          {config.mode === 'triangle-laws' && (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="tri-a">Side a</label>
                  <span className="font-bold tabular-nums">{sideA} units</span>
                </div>
                <input
                  id="tri-a"
                  type="range"
                  min={3}
                  max={8}
                  step={0.5}
                  value={sideA}
                  onChange={(e) => setSideA(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="tri-b">Side b</label>
                  <span className="font-bold tabular-nums">{sideB} units</span>
                </div>
                <input
                  id="tri-b"
                  type="range"
                  min={3}
                  max={7}
                  step={0.5}
                  value={sideB}
                  onChange={(e) => setSideB(Number(e.target.value))}
                  className="mt-1 w-full accent-[#225D58]"
                />
              </div>
              <div>
                <div className="flex justify-between font-mono text-xs text-[#16364E]">
                  <label htmlFor="tri-c">Included Angle C</label>
                  <span className="font-bold tabular-nums">
                    {Math.max(20, Math.min(150, angleDeg))}°
                  </span>
                </div>
                <input
                  id="tri-c"
                  type="range"
                  min={20}
                  max={150}
                  step={5}
                  value={Math.max(20, Math.min(150, angleDeg))}
                  onChange={(e) => setAngleDeg(Number(e.target.value))}
                  className="mt-1 w-full accent-[#D95826]"
                />
              </div>
              <div className="border-t border-[#DFD4C2] pt-2 font-mono text-xs text-[#334E63]">
                Set C = 90° to watch −2ab·cos(90°) vanish into the classic Pythagorean Theorem!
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
