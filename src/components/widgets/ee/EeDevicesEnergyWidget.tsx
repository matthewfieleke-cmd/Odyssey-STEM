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
  // Diode
  const [diodeVs, setDiodeVs] = useState(config.initialVin ?? 3.3);
  const [diodeR, setDiodeR] = useState(220);

  // Transistor Switch vs Amp
  const [vGate, setVGate] = useState(2.2);

  // Op-Amp Feedback
  const [rFeedbackK, setRFeedbackK] = useState(0); // 0 => unity buffer (G=1)
  const [rGroundK, setRGroundK] = useState(10);
  const [opAmpVin, setOpAmpVin] = useState(3.0);

  // Transformer & Motor
  const [energySubTab, setEnergySubTab] = useState<'transformer' | 'motor'>('transformer');
  const [turnsRatio, setTurnsRatio] = useState(0.2); // 5:1 step-down
  const [motorRpmFrac, setMotorRpmFrac] = useState(0.75);

  const diode = useMemo(() => evaluateDiodeSeriesCircuit(diodeVs, diodeR, 0.7), [diodeVs, diodeR]);
  const opAmp = useMemo(
    () => evaluateOpAmpFeedback(opAmpVin, rFeedbackK, rGroundK, 6.0),
    [opAmpVin, rFeedbackK, rGroundK]
  );
  const xfmr = useMemo(() => evaluateIdealTransformer(120, turnsRatio, 12), [turnsRatio]);
  const motor = useMemo(() => evaluateDcMotor(12, 2.0, motorRpmFrac), [motorRpmFrac]);

  // Simple MOSFET switch/amplifier model (Vth = 1.5 V, Rdson = 2 Ω at Vgs >= 4 V)
  const mosfetRegion =
    vGate < 1.5 ? 'Cutoff (OFF)' : vGate < 3.2 ? 'Active / Linear Amplifier' : 'Saturation (Hard ON Switch)';
  const iDrainMa =
    vGate < 1.5 ? 0 : vGate < 3.2 ? Math.round(((vGate - 1.5) / 1.7) * 50) : 50;
  const vDrainV = Math.max(0.1, 5.0 - (iDrainMa / 1000) * 100);

  return (
    <div
      className="rounded-xl border border-amber-300/70 bg-amber-50/35 p-4 dark:border-amber-800/60 dark:bg-amber-950/15"
      data-testid="ee-devices-energy-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            Virtual Electronics Workbench · Active Devices &amp; Energy Conversion
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {config.promptHint ??
              'Explore nonlinear p-n junctions, transistor control, op-amp negative feedback, and electromagnetic conversion.'}
          </p>
        </div>
      </div>

      {config.mode === 'diode-rectifier' && (
        <div className="grid gap-3 md:grid-cols-2 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="space-y-2.5">
            <div className="font-bold text-zinc-900 dark:text-zinc-100">
              Silicon Diode Model (V_f = 0.70 V threshold) + Series Resistor
            </div>
            <label className="block">
              <div className="flex justify-between">
                <span>Source Voltage (V_s)</span>
                <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{diodeVs.toFixed(1)} V</span>
              </div>
              <input type="range" min={-2} max={9} step={0.1} value={diodeVs} onChange={(e) => setDiodeVs(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
            <label className="block">
              <div className="flex justify-between">
                <span>Current-Limiting Resistor R</span>
                <span className="font-mono font-bold">{diodeR} Ω</span>
              </div>
              <input type="range" min={100} max={1000} step={20} value={diodeR} onChange={(e) => setDiodeR(Number(e.target.value))} className="w-full accent-amber-600" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2 font-mono">
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Diode State</div>
              <div className={`font-bold ${diode.isConducting ? 'text-emerald-700 dark:text-emerald-300' : 'text-zinc-500'}`}>
                {diode.isConducting ? 'FORWARD ON' : diodeVs < 0 ? 'REVERSE BLOCKED' : 'BELOW 0.7 V'}
              </div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Current I</div>
              <div className="text-sm font-bold text-amber-800 dark:text-amber-300">{diode.currentMa} mA</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">V across R</div>
              <div className="font-bold">{diode.vResistorV} V</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Diode Heat</div>
              <div className="font-bold">{diode.pDiodeMw} mW</div>
            </div>
          </div>
        </div>
      )}

      {config.mode === 'transistor-switch-amp' && (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="font-bold text-zinc-900 dark:text-zinc-100">
            N-Channel MOSFET Workbench (5.0 V Rail, 100 Ω Drain Load, V_th = 1.5 V)
          </div>
          <label className="block">
            <div className="flex justify-between">
              <span>Gate Control Voltage (V_GS)</span>
              <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{vGate.toFixed(2)} V</span>
            </div>
            <input type="range" min={0} max={5} step={0.1} value={vGate} onChange={(e) => setVGate(Number(e.target.value))} className="w-full accent-amber-600" />
          </label>
          <div className="grid grid-cols-3 gap-2 font-mono">
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Region</div>
              <div className="font-bold text-amber-800 dark:text-amber-300">{mosfetRegion}</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Drain Current I_D</div>
              <div className="text-sm font-bold">{iDrainMa} mA</div>
            </div>
            <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
              <div className="text-[10px] text-zinc-500">Output Node V_D</div>
              <div className="text-sm font-bold">{vDrainV.toFixed(2)} V</div>
            </div>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400">
            Sweep V_GS from 0 V to 5 V: between 1.5 V and 3.2 V, small gate changes produce huge inverted swings at V_D (amplification); at 0 V or 5 V it acts as a low-loss digital switch!
          </p>
        </div>
      )}

      {config.mode === 'opamp-feedback' && (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100">
            <Cpu className="h-4 w-4 text-amber-600" />
            Op-Amp Negative Feedback: Solving E2.6’s Divider Loading Problem Without Wasting 31 mA!
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block">
                <div className="flex justify-between">
                  <span>Input Voltage (V_in)</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{opAmpVin.toFixed(2)} V</span>
                </div>
                <input type="range" min={0.5} max={4.5} step={0.25} value={opAmpVin} onChange={(e) => setOpAmpVin(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>
              <label className="block">
                <div className="flex justify-between">
                  <span>Feedback Resistor R_f (0 kΩ = Unity Buffer)</span>
                  <span className="font-mono font-bold">{rFeedbackK} kΩ</span>
                </div>
                <input type="range" min={0} max={30} step={5} value={rFeedbackK} onChange={(e) => setRFeedbackK(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>
              <label className="block">
                <div className="flex justify-between">
                  <span>Ground Resistor R_g</span>
                  <span className="font-mono font-bold">{rGroundK} kΩ</span>
                </div>
                <input type="range" min={5} max={20} step={5} value={rGroundK} onChange={(e) => setRGroundK(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Closed-Loop Gain</div>
                  <div className="text-sm font-bold text-amber-800 dark:text-amber-300">
                    1 + R_f/R_g = {opAmp.nonInvertingGain}×
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Op-Amp V_out (0–6 V)</div>
                  <div className={`text-sm font-bold ${opAmp.saturated ? 'text-rose-600' : 'text-emerald-700 dark:text-emerald-300'}`}>
                    {opAmp.nonInvertingVoutV.toFixed(2)} V {opAmp.saturated ? '(CLIPPED!)' : ''}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-emerald-300/70 bg-emerald-50/70 p-2.5 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                <div className="flex items-center gap-1 font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  E2.6 Buffer Comparison (1 kΩ/1 kΩ Divider → 1 kΩ Load):
                </div>
                <div className="mt-1">
                  Unbuffered divider sagged to <strong>{opAmp.unbufferedVoutV.toFixed(2)} V</strong>. With a unity-gain op-amp buffer (R_f = 0), the divider sees ~0 nA load current, holding{' '}
                  <strong className="font-mono">{opAmp.bufferedVoutV.toFixed(2)} V</strong> while drawing only{' '}
                  <strong className="font-mono">{opAmp.bufferedDividerMa.toFixed(2)} mA</strong> in the divider!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {config.mode === 'transformer-motor' && (
        <div className="space-y-3 rounded-lg border border-[#E6E4DD] bg-white p-3.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setEnergySubTab('transformer')}
              className={`rounded-lg border px-3 py-1 font-semibold ${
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
              className={`rounded-lg border px-3 py-1 font-semibold ${
                energySubTab === 'motor'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              DC Motor Back-EMF (12 V, R_a = 2 Ω)
            </button>
          </div>

          {energySubTab === 'transformer' ? (
            <div className="space-y-2.5">
              <label className="block">
                <div className="flex justify-between">
                  <span>Turns Ratio (N_s / N_p) into 12 Ω Load</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{turnsRatio.toFixed(2)}×</span>
                </div>
                <input type="range" min={0.1} max={1.0} step={0.05} value={turnsRatio} onChange={(e) => setTurnsRatio(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>
              <div className="grid grid-cols-3 gap-2 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">V_secondary</div>
                  <div className="text-sm font-bold text-amber-800 dark:text-amber-300">{xfmr.vSecondaryV} V</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">I_pri → I_sec</div>
                  <div className="font-bold">{xfmr.iPrimaryA} A → {xfmr.iSecondaryA} A</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Conserved Power</div>
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{xfmr.powerW} W</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <label className="block">
                <div className="flex justify-between">
                  <span>Shaft Speed (% of No-Load RPM — Drag to 0% to Stall!)</span>
                  <span className="font-mono font-bold text-amber-800 dark:text-amber-300">{Math.round(motorRpmFrac * 100)}%</span>
                </div>
                <input type="range" min={0} max={0.95} step={0.05} value={motorRpmFrac} onChange={(e) => setMotorRpmFrac(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono">
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Back-EMF</div>
                  <div className="font-bold">{motor.backEmfV} V</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Armature Current</div>
                  <div className={`font-bold ${motor.iArmatureA > 4 ? 'text-rose-600' : 'text-amber-800 dark:text-amber-300'}`}>
                    {motor.iArmatureA} A
                  </div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Mech Out / Heat</div>
                  <div className="font-bold">{motor.mechanicalPowerOutW}W / {motor.copperHeatLossW}W</div>
                </div>
                <div className="rounded bg-[#FAF9F6] p-2 dark:bg-[#0E1117]">
                  <div className="text-[10px] text-zinc-500">Efficiency</div>
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">{motor.efficiencyPct}%</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11.5px] text-zinc-600 dark:text-zinc-400">
                <Zap className="h-3.5 w-3.5 text-amber-600" />
                Notice why stalled motors overheat: at 0% speed, back-EMF vanishes so current spikes to 6.0 A and 100% of electrical power becomes copper heat!
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
