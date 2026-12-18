import React, { useEffect, useMemo, useState } from 'react';
import type { ChemLakeCalibrationConfig } from '../../../types/curriculum';
import {
  CACL2_MOLAR_CONDUCTIVITY,
  LAKE_UNKNOWN_CONDUCTIVITY,
  LAKE_UNKNOWN_NACL_MOL_L,
  NACL_MOLAR_CONDUCTIVITY,
  checkLakeCalibrationEstimate,
  evaluateDifferentSaltComparison,
  fitLinearCalibration,
  measureSaltConductivity,
  type CalibrationPoint,
} from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemLakeCalibrationConfig;
}

const STANDARD_CONCENTRATIONS = [0.0, 0.025, 0.05, 0.1, 0.15];

export const ChemLakeCalibrationWidget: React.FC<Props> = ({ config }) => {
  const [activeTab, setActiveTab] = useState<'nacl-calibration' | 'different-salt'>(
    config.initialTab ?? 'nacl-calibration'
  );

  // Tab 1: Calibration & Unknown Lake Sample
  const [selectedStdM, setSelectedStdM] = useState(0.05);
  const [recordedPoints, setRecordedPoints] = useState<CalibrationPoint[]>([
    { molarityMolL: 0.0, conductivityMsCm: 0.0 },
  ]);
  const [unknownMeasured, setUnknownMeasured] = useState(false);
  const [userEstimateM, setUserEstimateM] = useState(0.05);
  const [estimateChecked, setEstimateChecked] = useState(false);

  // Tab 2: Different Dissolved Salt Challenge (CaCl2)
  const [saltBMeasured, setSaltBMeasured] = useState(false);
  const [diffSaltChoice, setDiffSaltChoice] = useState<
    'same-molarity' | 'equiv-only' | 'probe-broken' | null
  >(null);

  const fit = useMemo(() => fitLinearCalibration(recordedPoints), [recordedPoints]);
  const estimateCheck = useMemo(
    () => checkLakeCalibrationEstimate(userEstimateM),
    [userEstimateM]
  );
  const diffSaltData = useMemo(() => evaluateDifferentSaltComparison(), []);

  const [measuringIdx, setMeasuringIdx] = useState<number | null>(null);

  const recordStandard = (m: number) => {
    const cond = measureSaltConductivity('NaCl', m);
    setRecordedPoints((prev) => {
      if (prev.some((p) => Math.abs(p.molarityMolL - m) < 0.0001)) return prev;
      return [...prev, { molarityMolL: m, conductivityMsCm: cond }].sort(
        (a, b) => a.molarityMolL - b.molarityMolL
      );
    });
  };

  useEffect(() => {
    if (measuringIdx === null) return;
    if (measuringIdx >= STANDARD_CONCENTRATIONS.length) {
      setMeasuringIdx(null);
      return;
    }
    const timer = window.setTimeout(() => {
      const m = STANDARD_CONCENTRATIONS[measuringIdx];
      setSelectedStdM(m);
      recordStandard(m);
      setMeasuringIdx((idx) =>
        idx !== null && idx + 1 < STANDARD_CONCENTRATIONS.length ? idx + 1 : null
      );
    }, 240);
    return () => window.clearTimeout(timer);
  }, [measuringIdx]);

  const recordAllStandards = () => {
    if (measuringIdx !== null) {
      setMeasuringIdx(null);
      return;
    }
    const allRecorded = recordedPoints.length >= STANDARD_CONCENTRATIONS.length;
    if (allRecorded) {
      const firstM = STANDARD_CONCENTRATIONS[0];
      setSelectedStdM(firstM);
      setRecordedPoints([
        {
          molarityMolL: firstM,
          conductivityMsCm: measureSaltConductivity('NaCl', firstM),
        },
      ]);
      setMeasuringIdx(1);
      return;
    }
    const nextUnrecordedIdx = STANDARD_CONCENTRATIONS.findIndex(
      (m) => !recordedPoints.some((p) => Math.abs(p.molarityMolL - m) < 0.0001)
    );
    if (nextUnrecordedIdx === -1) return;
    const immediateM = STANDARD_CONCENTRATIONS[nextUnrecordedIdx];
    setSelectedStdM(immediateM);
    recordStandard(immediateM);
    if (nextUnrecordedIdx + 1 < STANDARD_CONCENTRATIONS.length) {
      setMeasuringIdx(nextUnrecordedIdx + 1);
    }
  };

  return (
    <div
      className="rounded-xl border border-emerald-300/70 bg-[#FAF9F6] p-3 sm:p-4 dark:border-emerald-800/60 dark:bg-[#0E1117]"
      data-testid="chem-lake-calibration"
    >
      {/* Header & Tabs */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Odyssey Lake Station Conductivity Lab (25 °C)
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-[11px] text-zinc-600 sm:text-xs dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Lake calibration capstone tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'nacl-calibration'}
            data-testid="tab-lake-calibration"
            onClick={() => setActiveTab('nacl-calibration')}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'nacl-calibration'
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            1. NaCl Calibration
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'different-salt'}
            data-testid="tab-lake-diff-salt"
            onClick={() => setActiveTab('different-salt')}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              activeTab === 'different-salt'
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            2. Different Salt (CaCl₂)
          </button>
        </div>
      </div>

      {activeTab === 'nacl-calibration' ? (
        <div className="space-y-2">
          {/* Standard Preparation Controls */}
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold text-zinc-900 sm:text-xs dark:text-zinc-100">
                Step 1 · Measure NaCl Reference Standards (25 °C)
              </div>
              <button
                type="button"
                data-testid="btn-measure-all-standards"
                onClick={recordAllStandards}
                className="text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
              >
                {measuringIdx !== null ? 'Pause Measuring' : 'Measure All 5'}
              </button>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              {STANDARD_CONCENTRATIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedStdM(m)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    selectedStdM === m
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {m.toFixed(3)} M
                </button>
              ))}
              <button
                type="button"
                data-testid="btn-record-standard"
                onClick={() => recordStandard(selectedStdM)}
                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Record {selectedStdM.toFixed(3)} M
              </button>
            </div>
          </div>

          {/* Calibration Graph + Data Table */}
          <div className="grid gap-2.5 md:grid-cols-2">
            <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex items-center justify-between text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                <span>Calibration Curve (κ vs [NaCl])</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-300">
                  {fit.isValidCalibration ? `κ = ${fit.slopeMsPerM} · [NaCl]` : 'Need ≥ 2 points'}
                </span>
              </div>

              <svg viewBox="0 0 300 175" className="mt-1 h-32 w-full rounded bg-slate-50 sm:h-40 dark:bg-[#0B0E14]">
                {/* Axes */}
                <line x1="38" y1="145" x2="282" y2="145" stroke="#64748B" strokeWidth="1.2" />
                <line x1="38" y1="14" x2="38" y2="145" stroke="#64748B" strokeWidth="1.2" />

                {/* Y ticks (0 to 18 mS/cm) */}
                {[0, 6, 12, 18].map((val) => {
                  const y = 145 - (val / 18) * 124;
                  return (
                    <g key={val}>
                      <line x1="38" y1={y} x2="282" y2={y} stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="0.7" />
                      <text x="33" y={y + 3} textAnchor="end" fontSize="8.5" fill="#64748B" fontFamily="monospace">
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* X ticks (0 to 0.15 mol/L) */}
                {[0, 0.05, 0.1, 0.15].map((m) => {
                  const x = 38 + (m / 0.15) * 234;
                  return (
                    <text key={m} x={x} y="157" textAnchor="middle" fontSize="8.5" fill="#64748B" fontFamily="monospace">
                      {m.toFixed(2)}
                    </text>
                  );
                })}

                {/* Best fit line */}
                {fit.isValidCalibration && (
                  <line
                    x1="38"
                    y1={145 - (fit.interceptMs / 18) * 124}
                    x2={38 + 234}
                    y2={145 - ((fit.slopeMsPerM * 0.15 + fit.interceptMs) / 18) * 124}
                    stroke="#059669"
                    strokeWidth="2"
                  />
                )}

                {/* Unknown horizontal reference line */}
                {unknownMeasured && (
                  <>
                    <line
                      x1="38"
                      y1={145 - (LAKE_UNKNOWN_CONDUCTIVITY / 18) * 124}
                      x2={38 + (LAKE_UNKNOWN_NACL_MOL_L / 0.15) * 234}
                      y2={145 - (LAKE_UNKNOWN_CONDUCTIVITY / 18) * 124}
                      stroke="#D97706"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <line
                      x1={38 + (LAKE_UNKNOWN_NACL_MOL_L / 0.15) * 234}
                      y1={145 - (LAKE_UNKNOWN_CONDUCTIVITY / 18) * 124}
                      x2={38 + (LAKE_UNKNOWN_NACL_MOL_L / 0.15) * 234}
                      y2="145"
                      stroke="#D97706"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <circle
                      cx={38 + (LAKE_UNKNOWN_NACL_MOL_L / 0.15) * 234}
                      cy={145 - (LAKE_UNKNOWN_CONDUCTIVITY / 18) * 124}
                      r="5"
                      fill="#D97706"
                    />
                    <text
                      x={46 + (LAKE_UNKNOWN_NACL_MOL_L / 0.15) * 234}
                      y={142 - (LAKE_UNKNOWN_CONDUCTIVITY / 18) * 124}
                      fontSize="8.5"
                      fill="#B45309"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      Lake: 7.02 mS/cm
                    </text>
                  </>
                )}

                {/* Recorded Standard Points */}
                {recordedPoints.map((pt) => {
                  const cx = 38 + (pt.molarityMolL / 0.15) * 234;
                  const cy = 145 - (pt.conductivityMsCm / 18) * 124;
                  return (
                    <circle
                      key={pt.molarityMolL}
                      cx={cx}
                      cy={cy}
                      r="4.2"
                      fill="#059669"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                  );
                })}

                <text x="160" y="170" textAnchor="middle" fontSize="8.5" fill="#475569">
                  [NaCl] (mol/L)
                </text>
                <text x="12" y="80" textAnchor="middle" fontSize="8.5" fill="#475569" transform="rotate(-90 12 80)">
                  κ (mS/cm)
                </text>
              </svg>
            </div>

            {/* Unknown Sample Measurement & Calibration Estimate */}
            <div className="min-w-0 space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Step 2 · Measure Odyssey Lake Station Water Sample
              </div>

              <div className="rounded-md bg-[#FAF9F6] p-2 font-mono text-[11px] text-zinc-700 dark:bg-[#0E1117] dark:text-zinc-300">
                <div className="font-bold text-zinc-500">Recorded Standards ({recordedPoints.length}/5):</div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                  {recordedPoints.map((pt) => (
                    <span key={pt.molarityMolL}>
                      {pt.molarityMolL.toFixed(3)} M → {pt.conductivityMsCm.toFixed(2)} mS/cm
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                data-testid="btn-measure-unknown"
                onClick={() => setUnknownMeasured(true)}
                className="w-full rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
              >
                {unknownMeasured
                  ? `Lake Sample Reading: ${LAKE_UNKNOWN_CONDUCTIVITY.toFixed(2)} mS/cm (25 °C)`
                  : 'Dip Probe Into Unknown Lake Sample'}
              </button>

              {unknownMeasured && (
                <div className="space-y-2 border-t border-[#ECEAE4] pt-2.5 dark:border-[#242B37]">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Your Calibrated [NaCl] Estimate:{' '}
                    <span className="font-mono text-emerald-700 dark:text-emerald-300">
                      {userEstimateM.toFixed(3)} mol/L
                    </span>
                    <input
                      type="range"
                      data-testid="unknown-estimate-slider"
                      min={0.01}
                      max={0.14}
                      step={0.005}
                      value={userEstimateM}
                      onChange={(e) => {
                        setUserEstimateM(Number(e.target.value));
                        setEstimateChecked(false);
                      }}
                      className="mt-1 w-full accent-emerald-600"
                    />
                  </label>
                  <button
                    type="button"
                    data-testid="btn-check-estimate"
                    onClick={() => setEstimateChecked(true)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Check Calibration Estimate
                  </button>

                  {estimateChecked && (
                    <div
                      data-testid="calibration-verdict"
                      className={`rounded-lg p-2.5 text-xs ${
                        estimateCheck.withinTolerance
                          ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : 'bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-200'
                      }`}
                    >
                      {estimateCheck.withinTolerance ? (
                        <span>
                          <strong>Calibration Verified!</strong> 7.02 mS/cm ÷ 108 mS·cm⁻¹/M ={' '}
                          <strong className="font-mono">0.065 mol/L</strong> (assuming the dissolved salt is pure NaCl).
                        </span>
                      ) : (
                        <span>
                          Check the line: divide 7.02 mS/cm by the slope (~{NACL_MOLAR_CONDUCTIVITY} mS/cm per M) to estimate [NaCl].
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: DIFFERENT DISSOLVED SALT CHALLENGE (CaCl2) */
        <div className="space-y-3">
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                Surprise Second Sample: Road-Salt Runoff (CaCl₂) vs Lake NaCl Sample
              </div>
              <button
                type="button"
                data-testid="btn-measure-salt-b"
                onClick={() => setSaltBMeasured(true)}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                {saltBMeasured ? 'Sample B Measured: 7.02 mS/cm' : 'Measure Mystery Runoff Sample B'}
              </button>
            </div>

            {saltBMeasured && (
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div className="min-w-0 rounded-lg border border-emerald-400/40 bg-emerald-50/40 p-3 dark:border-emerald-800/60 dark:bg-emerald-950/20">
                  <div className="font-mono text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    Sample A: 0.065 mol/L NaCl
                  </div>
                  <div className="mt-1 font-mono text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Conductivity = {diffSaltData.naclConductivity.toFixed(2)} mS/cm
                  </div>
                  <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                    Dissociates into <strong>2 ions</strong> per formula (<span className="font-mono">Na⁺ + Cl⁻</span>, slope ≈ {NACL_MOLAR_CONDUCTIVITY} mS·cm⁻¹/M).
                  </p>
                </div>

                <div className="min-w-0 rounded-lg border border-amber-400/50 bg-amber-50/50 p-3 dark:border-amber-800/60 dark:bg-amber-950/20">
                  <div className="font-mono text-xs font-bold text-amber-900 dark:text-amber-200">
                    Sample B: {diffSaltData.cacl2Molarity.toFixed(3)} mol/L CaCl₂ (Less than half the molarity!)
                  </div>
                  <div className="mt-1 font-mono text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Conductivity = {diffSaltData.cacl2Conductivity.toFixed(2)} mS/cm
                  </div>
                  <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                    Dissociates into <strong>3 ions</strong> with a <strong>2+ charge</strong> (<span className="font-mono">Ca²⁺ + 2 Cl⁻</span>, slope ≈ {CACL2_MOLAR_CONDUCTIVITY} mS·cm⁻¹/M)—so {diffSaltData.cacl2Molarity.toFixed(3)} M matches 0.065 M NaCl!
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Evidence & Limits Question */}
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Both samples read 7.02 mS/cm! What does your NaCl calibration curve still support—and what can it NOT tell you?
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                data-testid="diff-salt-choice-molarity"
                onClick={() => setDiffSaltChoice('same-molarity')}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs ${
                  diffSaltChoice === 'same-molarity'
                    ? 'border-emerald-600 bg-emerald-50 font-semibold dark:bg-emerald-950/40'
                    : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                Sample B must also be 0.065 mol/L because conductivity is identical.
              </button>
              <button
                type="button"
                data-testid="diff-salt-choice-equiv"
                onClick={() => setDiffSaltChoice('equiv-only')}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs ${
                  diffSaltChoice === 'equiv-only'
                    ? 'border-emerald-600 bg-emerald-50 font-semibold dark:bg-emerald-950/40'
                    : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                It confirms mobile ions equal to 0.065 M NaCl-equivalent, NOT true molarity or salt identity—we need an ion-specific test (e.g., flame/ion test).
              </button>
              <button
                type="button"
                data-testid="diff-salt-choice-broken"
                onClick={() => setDiffSaltChoice('probe-broken')}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs ${
                  diffSaltChoice === 'probe-broken'
                    ? 'border-emerald-600 bg-emerald-50 font-semibold dark:bg-emerald-950/40'
                    : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                The conductivity probe must be broken and unusable.
              </button>
            </div>

            {diffSaltChoice && (
              <div
                data-testid="diff-salt-verdict"
                className={`mt-2.5 rounded-lg p-2.5 text-xs leading-relaxed ${
                  diffSaltChoice === 'equiv-only'
                    ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-200'
                }`}
              >
                {diffSaltChoice === 'equiv-only'
                  ? 'Exact scientific reasoning! A conductivity probe sums ALL mobile ion charges regardless of identity. Your NaCl curve still gives a valid "NaCl-equivalent conductivity" (0.065 M eq), but proving true molarity requires identifying the dissolved ions first (e.g., carbonate precipitation for Ca²⁺, flame test, or ion chromatography).'
                  : 'Re-check the particle view: the probe works properly, but CaCl₂ releases 3 ions (including doubly charged Ca²⁺) per formula unit, so 0.030 M CaCl₂ carries as much current as 0.065 M NaCl! Conductivity alone cannot identify which salt is dissolved.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
