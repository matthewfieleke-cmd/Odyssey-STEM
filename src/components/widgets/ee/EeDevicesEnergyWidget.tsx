import React, { useMemo, useState } from 'react';
import { CheckCircle2, Cpu, Zap } from 'lucide-react';
import type { EeDevicesEnergyConfig } from '../../../types/curriculum';
import {
  evaluateDcMotor,
  evaluateDiodeSeriesCircuit,
  evaluateIdealTransformer,
  evaluateOpAmpFeedback,
} from '../../../engine/eeCourseSimulations';

interface EeDevicesEnergyWidgetProps {
  config: EeDevicesEnergyConfig;
}

export const EeDevicesEnergyWidget: React.FC<EeDevicesEnergyWidgetProps> = ({ config }) => {
  // Diode Knee vs AC Bridge Rectifier & Smoothing Capacitor
  const [diodeTab, setDiodeTab] = useState<'dc-knee' | 'bridge-rectifier'>(
    (config.initialVin ?? 5) >= 8 ? 'bridge-rectifier' : 'dc-knee'
  );
  const [diodeVs, setDiodeVs] = useState(config.initialVin ?? 5.0);
  const [diodeR, setDiodeR] = useState(220);
  const [acPeakV, setAcPeakV] = useState(config.initialVin && config.initialVin >= 5 ? config.initialVin : 9.0);
  const [smoothingCapOn, setSmoothingCapOn] = useState(false);
  const [rectLoadOhm, setRectLoadOhm] = useState(100);

  // Transistor Switch vs Linear Amplifier
  const [transistorMode, setTransistorMode] = useState<'switch' | 'amplifier'>(
    config.initialVin !== undefined && config.initialVin <= 2.0 ? 'amplifier' : 'switch'
  );
  const [vGate, setVGate] = useState(
    config.initialVin !== undefined && config.initialVin > 2.0 ? config.initialVin : 3.3
  );
  const [ampBiasVin, setAmpBiasVin] = useState(
    config.initialVin !== undefined && config.initialVin <= 2.0 ? config.initialVin : 1.5
  );
  const [ampWigglePeak, setAmpWigglePeak] = useState(0.15);

  // Op-Amp Feedback
  const [rFeedbackK, setRFeedbackK] = useState(0); // 0 => unity buffer (G=1)
  const [rGroundK, setRGroundK] = useState(10);
  const [opAmpVin, setOpAmpVin] = useState(3.0);

  // Transformer & Motor
  const [energySubTab, setEnergySubTab] = useState<'transformer' | 'motor'>(
    config.initialVin === 12 ? 'motor' : 'transformer'
  );
  const [turnsRatio, setTurnsRatio] = useState(0.2); // 5:1 step-down
  const [motorRpmFrac, setMotorRpmFrac] = useState(0.75);

  const diode = useMemo(() => evaluateDiodeSeriesCircuit(diodeVs, diodeR, 0.7), [diodeVs, diodeR]);
  const opAmp = useMemo(
    () => evaluateOpAmpFeedback(opAmpVin, rFeedbackK, rGroundK, 6.0),
    [opAmpVin, rFeedbackK, rGroundK]
  );
  const xfmr = useMemo(() => evaluateIdealTransformer(120, turnsRatio, 12), [turnsRatio]);
  const motor = useMemo(() => evaluateDcMotor(12, 2.0, motorRpmFrac), [motorRpmFrac]);

  // Full-wave bridge rectifier + 1,000 µF reservoir capacitor model (60 Hz -> f_ripple = 120 Hz)
  const rectPeakOutV = Math.max(0, Number((acPeakV - 1.4).toFixed(2)));
  const rectLoadCurrentA = rectPeakOutV / Math.max(10, rectLoadOhm);
  const capFarads = 0.001; // 1,000 µF
  const rawRippleV = smoothingCapOn
    ? Math.min(rectPeakOutV, rectLoadCurrentA / (120 * capFarads))
    : rectPeakOutV;
  const avgDcOutV = smoothingCapOn
    ? Math.max(0, rectPeakOutV - rawRippleV / 2)
    : Number(((2 * rectPeakOutV) / Math.PI).toFixed(2));

  // Switch-mode MOSFET (12 V load, 24 Ω -> 0.50 A max, Vth = 1.5 V)
  const switchSupplyV = 12.0;
  const switchLoadOhm = 24.0;
  const switchRegion =
    vGate < 1.2
      ? 'Cutoff (Fully OFF)'
      : vGate < 3.0
        ? 'Half-On Active (Hot!)'
        : 'Saturated (Cool Switch ON)';
  const switchLoadCurrentA =
    vGate < 1.2
      ? 0
      : vGate < 3.0
        ? Number((((vGate - 1.2) / 1.8) * 0.48).toFixed(2))
        : 0.49;
  const switchDropV =
    vGate < 1.2
      ? switchSupplyV
      : Math.max(0.2, Number((switchSupplyV - switchLoadCurrentA * switchLoadOhm).toFixed(2)));
  const switchHeatW = Number((switchDropV * switchLoadCurrentA).toFixed(2));

  // Amplifier-mode stage (+5.0 V V_CC rail, gain |A_v| = 10x around V_in = 1.50 V -> Q-point 2.50 V)
  const ampVcc = 5.0;
  const ampGain = 10;
  const qPointOutV = Math.max(0, Math.min(ampVcc, 2.5 - (ampBiasVin - 1.5) * 4));
  const idealOutMaxV = qPointOutV + ampGain * ampWigglePeak;
  const idealOutMinV = qPointOutV - ampGain * ampWigglePeak;
  const clippedTop = idealOutMaxV > ampVcc;
  const clippedBottom = idealOutMinV < 0;
  const ampClipped = clippedTop || clippedBottom;
  const actualOutMaxV = Math.min(ampVcc, idealOutMaxV);
  const actualOutMinV = Math.max(0, idealOutMinV);

  const rectifierWavePoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60; // 2 full 120 Hz bumps
      const phase = t * 2 * Math.PI;
      const pulse = Math.abs(Math.sin(phase)) * rectPeakOutV;
      let v = pulse;
      if (smoothingCapOn && rectPeakOutV > 0) {
        const halfCyclePos = (t * 2) % 1; // 0..1 between peaks at 0.25 and 0.75
        const distSinceCrest = (halfCyclePos - 0.25 + 1) % 1;
        const envelope = Math.max(0, rectPeakOutV - rawRippleV * distSinceCrest);
        v = Math.max(pulse, envelope);
      }
      const x = (8 + (i / 60) * 244).toFixed(1);
      const y = (50 - (v / 15) * 42).toFixed(1);
      pts.push(`${x},${y}`);
    }
    return pts.join(' ');
  }, [rectPeakOutV, smoothingCapOn, rawRippleV]);

  const ampOutputWavePoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const theta = (i / 60) * 4 * Math.PI;
      const rawV = qPointOutV - ampGain * ampWigglePeak * Math.sin(theta);
      const clampedV = Math.max(0, Math.min(ampVcc, rawV));
      const x = (8 + (i / 60) * 244).toFixed(1);
      const y = (50 - (clampedV / ampVcc) * 42).toFixed(1);
      pts.push(`${x},${y}`);
    }
    return pts.join(' ');
  }, [qPointOutV, ampWigglePeak]);

  return (
    <div
      className="rounded-xl border border-amber-300/70 bg-amber-50/35 p-3.5 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-devices-energy-widget"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] font-bold text-amber-800 dark:text-amber-300">
            Virtual Electronics Workbench · Active Devices &amp; Energy Conversion
          </div>
          {config.promptHint && (
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>
      </div>

      {config.mode === 'diode-rectifier' && (
        <div className="space-y-2.5 rounded-lg border border-[#E6E4DD] bg-white p-3 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setDiodeTab('dc-knee')}
              className={`rounded-lg border px-2.5 py-1 font-semibold whitespace-nowrap ${
                diodeTab === 'dc-knee'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              DC Diode Knee (0.7 V)
            </button>
            <button
              type="button"
              onClick={() => setDiodeTab('bridge-rectifier')}
              className={`rounded-lg border px-2.5 py-1 font-semibold whitespace-nowrap ${
                diodeTab === 'bridge-rectifier'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Full-Wave Bridge &amp; Smoothing Capacitor
            </button>
          </div>

          {diodeTab === 'dc-knee' ? (
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block">
                  <div className="flex justify-between">
                    <span>Input Voltage (V_in)</span>
                    <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                      {diodeVs.toFixed(1)} V
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={9}
                    step={0.1}
                    value={diodeVs}
                    onChange={(e) => setDiodeVs(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between">
                    <span>Series Resistor R</span>
                    <span className="font-mono font-bold tabular-nums">{diodeR} Ω</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1000}
                    step={20}
                    value={diodeR}
                    onChange={(e) => setDiodeR(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Diode State</div>
                  <div
                    className={`font-bold ${
                      diode.isConducting
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-zinc-500'
                    }`}
                  >
                    {diode.isConducting
                      ? 'FORWARD ON (~0.7 V)'
                      : diodeVs < 0
                        ? 'REVERSE BLOCKED'
                        : 'BELOW 0.7 V KNEE'}
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Current I</div>
                  <div className="text-sm font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    {diode.currentMa} mA
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">V across R</div>
                  <div className="font-bold tabular-nums">{diode.vResistorV} V</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Diode Heat</div>
                  <div className="font-bold tabular-nums">{diode.pDiodeMw} mW</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid items-center gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <button
                  type="button"
                  data-testid="smoothing-cap-toggle"
                  aria-pressed={smoothingCapOn}
                  onClick={() => setSmoothingCapOn((prev) => !prev)}
                  className={`flex min-h-[38px] w-full items-center justify-center rounded-lg border px-3 py-1.5 font-semibold whitespace-nowrap transition-colors ${
                    smoothingCapOn
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-amber-400 bg-amber-50 text-amber-950'
                  }`}
                >
                  {smoothingCapOn
                    ? 'Smoothing Capacitor: ON (1,000 µF Reservoir)'
                    : 'Smoothing Capacitor: OFF (Toggle ON to Smooth)'}
                </button>

                <label className="block">
                  <div className="flex justify-between">
                    <span>AC Peak Input (V_in)</span>
                    <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                      {acPeakV.toFixed(1)} V
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={15}
                    step={0.5}
                    value={acPeakV}
                    onChange={(e) => setAcPeakV(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between">
                    <span>Load Resistance (R_load)</span>
                    <span className="font-mono font-bold tabular-nums">{rectLoadOhm} Ω</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={400}
                    step={20}
                    value={rectLoadOhm}
                    onChange={(e) => setRectLoadOhm(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <svg
                  viewBox="0 0 260 58"
                  className="h-14 w-full rounded border border-zinc-200 bg-[#FAF9F6] dark:border-zinc-700 dark:bg-[#0E1117]"
                  role="img"
                  aria-label="Rectified output waveform"
                >
                  <line x1="8" y1="50" x2="252" y2="50" stroke="#94A3B8" strokeWidth="1" />
                  <polyline
                    fill="none"
                    stroke={smoothingCapOn ? '#059669' : '#D97706'}
                    strokeWidth="2.2"
                    points={rectifierWavePoints}
                  />
                </svg>

                <div className="grid grid-cols-3 gap-1.5 font-mono">
                  <div className="rounded bg-[#FAF9F6] p-1.5 text-center dark:bg-[#0E1117]">
                    <div className="text-[10px] text-zinc-500">DC Ceiling</div>
                    <div className="font-bold tabular-nums">{rectPeakOutV.toFixed(1)} V</div>
                  </div>
                  <div className="rounded bg-[#FAF9F6] p-1.5 text-center dark:bg-[#0E1117]">
                    <div className="text-[10px] text-zinc-500">Avg DC</div>
                    <div className="font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      {avgDcOutV.toFixed(2)} V
                    </div>
                  </div>
                  <div className="rounded bg-[#FAF9F6] p-1.5 text-center dark:bg-[#0E1117]">
                    <div className="text-[10px] text-zinc-500">Ripple ΔV</div>
                    <div className="font-bold tabular-nums text-amber-800 dark:text-amber-300">
                      {rawRippleV.toFixed(2)} V_pp
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {config.mode === 'transistor-switch-amp' && (
        <div className="space-y-2.5 rounded-lg border border-[#E6E4DD] bg-white p-3 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTransistorMode('switch')}
                className={`rounded-lg border px-2.5 py-1 font-semibold whitespace-nowrap ${
                  transistorMode === 'switch'
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                Switch Mode
              </button>
              <button
                type="button"
                onClick={() => setTransistorMode('amplifier')}
                className={`rounded-lg border px-2.5 py-1 font-semibold whitespace-nowrap ${
                  transistorMode === 'amplifier'
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                Amplifier Mode
              </button>
            </div>
            <span className="font-mono text-[11px] text-zinc-500">
              {transistorMode === 'switch'
                ? '12 V Load · 0.50 A Max'
                : 'V_CC = 5.0 V · Gain |A_v| = 10×'}
            </span>
          </div>

          {transistorMode === 'switch' ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setVGate(0)}
                  className="rounded border border-zinc-300 bg-zinc-50 px-2 py-1 font-semibold whitespace-nowrap hover:bg-zinc-100"
                >
                  Fully OFF (0 V)
                </button>
                <button
                  type="button"
                  onClick={() => setVGate(2.1)}
                  className="rounded border border-amber-300 bg-amber-50 px-2 py-1 font-semibold whitespace-nowrap text-amber-900 hover:bg-amber-100"
                >
                  Half-On (2.1 V)
                </button>
                <button
                  type="button"
                  onClick={() => setVGate(3.3)}
                  className="rounded border border-emerald-300 bg-emerald-50 px-2 py-1 font-semibold whitespace-nowrap text-emerald-900 hover:bg-emerald-100"
                >
                  Fully ON (3.3 V)
                </button>
              </div>

              <label className="block">
                <div className="flex justify-between">
                  <span>Gate Control Voltage (V_GS)</span>
                  <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    {vGate.toFixed(2)} V
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5}
                  step={0.1}
                  value={vGate}
                  onChange={(e) => setVGate(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>

              <div className="grid grid-cols-3 gap-2 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">State</div>
                  <div className="font-bold text-amber-800 dark:text-amber-300">{switchRegion}</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">V_switch · I_load</div>
                  <div className="font-bold tabular-nums">
                    {switchDropV.toFixed(1)} V · {switchLoadCurrentA.toFixed(2)} A
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Switch Heat P_switch</div>
                  <div
                    className={`text-sm font-bold tabular-nums ${
                      switchHeatW > 0.5 ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {switchHeatW.toFixed(2)} W
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid items-center gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block">
                  <div className="flex justify-between">
                    <span>DC Bias Input (V_in)</span>
                    <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                      {ampBiasVin.toFixed(2)} V (Q = {qPointOutV.toFixed(1)} V)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={2.0}
                    step={0.05}
                    value={ampBiasVin}
                    onChange={(e) => setAmpBiasVin(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between">
                    <span>Small-Signal Input Wiggle (±V_peak)</span>
                    <span className="font-mono font-bold tabular-nums">
                      ±{ampWigglePeak.toFixed(2)} V
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.45}
                    step={0.05}
                    value={ampWigglePeak}
                    onChange={(e) => setAmpWigglePeak(Number(e.target.value))}
                    className="w-full accent-amber-600"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <svg
                  viewBox="0 0 260 58"
                  className="h-14 w-full rounded border border-zinc-200 bg-[#FAF9F6] dark:border-zinc-700 dark:bg-[#0E1117]"
                  role="img"
                  aria-label="Amplifier output waveform between 0 V and 5 V rails"
                >
                  <line x1="8" y1="8" x2="252" y2="8" stroke="#94A3B8" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1="8" y1="50" x2="252" y2="50" stroke="#94A3B8" strokeDasharray="3 3" strokeWidth="1" />
                  <polyline
                    fill="none"
                    stroke={ampClipped ? '#E11D48' : '#059669'}
                    strokeWidth="2.2"
                    points={ampOutputWavePoints}
                  />
                </svg>

                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="rounded bg-[#FAF9F6] p-1.5 text-center dark:bg-[#0E1117]">
                    <div className="text-[10px] text-zinc-500">Output Swing</div>
                    <div className="font-bold tabular-nums">
                      {actualOutMinV.toFixed(1)}–{actualOutMaxV.toFixed(1)} V
                    </div>
                  </div>
                  <div className="rounded bg-[#FAF9F6] p-1.5 text-center dark:bg-[#0E1117]">
                    <div className="text-[10px] text-zinc-500">Rail Headroom</div>
                    <div
                      className={`font-bold ${
                        ampClipped ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {ampClipped ? 'CLIPPED AT RAILS!' : 'CLEAN 10× GAIN'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {config.mode === 'opamp-feedback' && (
        <div className="space-y-2.5 rounded-lg border border-[#E6E4DD] bg-white p-3 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100">
            <Cpu className="h-4 w-4 text-amber-600" />
            Op-Amp Negative Feedback: Solving Divider Loading Without Wasting Current
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block">
                <div className="flex justify-between">
                  <span>Input Voltage (V_in)</span>
                  <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    {opAmpVin.toFixed(2)} V
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={4.5}
                  step={0.25}
                  value={opAmpVin}
                  onChange={(e) => setOpAmpVin(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
              <label className="block">
                <div className="flex justify-between">
                  <span>Feedback Resistor R_f (0 kΩ = Unity Buffer)</span>
                  <span className="font-mono font-bold tabular-nums">{rFeedbackK} kΩ</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={5}
                  value={rFeedbackK}
                  onChange={(e) => setRFeedbackK(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
              <label className="block">
                <div className="flex justify-between">
                  <span>Ground Resistor R_g</span>
                  <span className="font-mono font-bold tabular-nums">{rGroundK} kΩ</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={20}
                  step={5}
                  value={rGroundK}
                  onChange={(e) => setRGroundK(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Closed-Loop Gain</div>
                  <div className="text-sm font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    1 + R_f/R_g = {opAmp.nonInvertingGain}×
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Op-Amp V_out (0–6 V)</div>
                  <div
                    className={`text-sm font-bold tabular-nums ${
                      opAmp.saturated
                        ? 'text-rose-600'
                        : 'text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {opAmp.nonInvertingVoutV.toFixed(2)} V {opAmp.saturated ? '(CLIPPED!)' : ''}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-emerald-300/70 bg-emerald-50/70 p-2 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                <div className="flex items-center gap-1 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Buffer Comparison (1 kΩ/1 kΩ Divider → 1 kΩ Load):
                </div>
                <div className="mt-1">
                  Unbuffered divider sagged to <strong>{opAmp.unbufferedVoutV.toFixed(2)} V</strong>.
                  With a unity-gain op-amp buffer (R_f = 0), V_out holds{' '}
                  <strong className="font-mono">{opAmp.bufferedVoutV.toFixed(2)} V</strong> while
                  drawing only{' '}
                  <strong className="font-mono">{opAmp.bufferedDividerMa.toFixed(2)} mA</strong>!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {config.mode === 'transformer-motor' && (
        <div className="space-y-2.5 rounded-lg border border-[#E6E4DD] bg-white p-3 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setEnergySubTab('transformer')}
              className={`rounded-lg border px-3 py-1 font-semibold whitespace-nowrap ${
                energySubTab === 'transformer'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Ideal AC Transformer (120 V_rms)
            </button>
            <button
              type="button"
              onClick={() => setEnergySubTab('motor')}
              className={`rounded-lg border px-3 py-1 font-semibold whitespace-nowrap ${
                energySubTab === 'motor'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              DC Motor Back-EMF (12 V, R_a = 2 Ω)
            </button>
          </div>

          {energySubTab === 'transformer' ? (
            <div className="space-y-2">
              <label className="block">
                <div className="flex justify-between">
                  <span>Turns Ratio (N_s / N_p) into 12 Ω Load</span>
                  <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    {turnsRatio.toFixed(2)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={turnsRatio}
                  onChange={(e) => setTurnsRatio(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
              <div className="grid grid-cols-3 gap-2 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">V_secondary</div>
                  <div className="text-sm font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    {xfmr.vSecondaryV} V
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">I_pri → I_sec</div>
                  <div className="font-bold tabular-nums">
                    {xfmr.iPrimaryA} A → {xfmr.iSecondaryA} A
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Conserved Power</div>
                  <div className="text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {xfmr.powerW} W
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block">
                <div className="flex justify-between">
                  <span>Shaft Speed (% of No-Load RPM — Drag to 0% to Stall!)</span>
                  <span className="font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    {Math.round(motorRpmFrac * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.95}
                  step={0.05}
                  value={motorRpmFrac}
                  onChange={(e) => setMotorRpmFrac(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
              <div className="grid grid-cols-2 gap-2 font-mono sm:grid-cols-4">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Back-EMF</div>
                  <div className="font-bold tabular-nums">{motor.backEmfV} V</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Armature Current</div>
                  <div
                    className={`font-bold tabular-nums ${
                      motor.iArmatureA > 4
                        ? 'text-rose-600'
                        : 'text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {motor.iArmatureA} A
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Mech Out / Heat</div>
                  <div className="font-bold tabular-nums">
                    {motor.mechanicalPowerOutW}W / {motor.copperHeatLossW}W
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Efficiency</div>
                  <div className="font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {motor.efficiencyPct}%
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11.5px] text-zinc-600 dark:text-zinc-400">
                <Zap className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                At 0% speed, back-EMF vanishes so current spikes to 6.0 A and 100% of input becomes copper heat!
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
