import React, { useState } from 'react';
import { CeFieldStationHwConfig } from '../../../types/curriculum';
import {
  simulateFieldStationHardware,
  FieldStationHardwareConfig,
} from '../../../engine/ceFieldStationHardware';
import {
  Cpu,
  Flame,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Activity,
  BellRing,
} from 'lucide-react';

interface Props {
  config: CeFieldStationHwConfig;
}

export const CeFieldStationHwWidget: React.FC<Props> = ({ config }) => {
  const [activeTab, setActiveTab] = useState<'assemble-trace' | 'memory-tradeoff'>(
    config.initialTab ?? 'assemble-trace'
  );

  const [hw, setHw] = useState<FieldStationHardwareConfig>({
    sensorAdcWired: true,
    samplerTimerWired: true,
    memoryLoggerWired: true,
    comparatorLedWired: true,
    thresholdC: config.initialThresholdC ?? 28,
    memorySlots: config.memorySlots ?? 8,
    samplingIntervalMin: 1,
    interruptLatchEnabled: false,
    spikeStartMin: 6,
    spikeDurationMin: 2,
    spikePeakC: 34,
  });

  const [inspectMinute, setInspectMinute] = useState<number>(6);

  const sim = simulateFieldStationHardware(hw, 32);
  const frame = sim.timeline[Math.min(inspectMinute, sim.timeline.length - 1)];

  const handleInjectBriefSpike = () => {
    setHw((prev) => ({
      ...prev,
      spikeStartMin: 6,
      spikeDurationMin: 2,
      spikePeakC: 36,
    }));
    setInspectMinute(6);
  };

  const handleReset = () => {
    setHw({
      sensorAdcWired: true,
      samplerTimerWired: true,
      memoryLoggerWired: true,
      comparatorLedWired: true,
      thresholdC: config.initialThresholdC ?? 28,
      memorySlots: config.memorySlots ?? 8,
      samplingIntervalMin: activeTab === 'memory-tradeoff' ? 4 : 1,
      interruptLatchEnabled: false,
      spikeStartMin: 6,
      spikeDurationMin: 2,
      spikePeakC: 34,
    });
    setInspectMinute(6);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-field-station-hw">
      {/* Top Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('assemble-trace');
              setHw((s) => ({ ...s, samplingIntervalMin: 1 }));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'assemble-trace'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            data-testid="tab-field-assemble"
          >
            1. Assemble &amp; Trace Signal
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('memory-tradeoff');
              setHw((s) => ({
                ...s,
                sensorAdcWired: true,
                samplerTimerWired: true,
                memoryLoggerWired: true,
                comparatorLedWired: true,
                samplingIntervalMin: 4,
              }));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'memory-tradeoff'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            data-testid="tab-field-tradeoff"
          >
            2. 8-Slot Memory Tradeoff
          </button>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {activeTab === 'assemble-trace' ? (
        <div>
          {/* 4 Hardware Blocks Wiring Toggles */}
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Hardware Pipeline Blocks (Click to Wire / Disconnect &amp; Probe Faults)
          </div>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {(
              [
                ['sensorAdcWired', '1. Temp Sensor + 8-bit ADC'],
                ['samplerTimerWired', '2. 1-Min Timer & Sampler'],
                ['memoryLoggerWired', '3. RAM Logger (min, temp)'],
                ['comparatorLedWired', '4. Comparator & Alert LED'],
              ] as const
            ).map(([key, label]) => {
              const wired = hw[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setHw((s) => ({ ...s, [key]: !s[key] }))}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                    wired
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-rose-50 border-rose-300 text-rose-900'
                  }`}
                >
                  <span className="truncate">{label}</span>
                  <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-mono ${wired ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                    {wired ? 'WIRED' : 'OPEN'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Inject Spike + Threshold Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <label htmlFor="ce-hw-thresh">Alert Threshold (°C)</label>
                <span className="font-mono text-indigo-700">{hw.thresholdC} °C</span>
              </div>
              <input
                id="ce-hw-thresh"
                type="range"
                min={20}
                max={42}
                value={hw.thresholdC}
                onChange={(e) => setHw((s) => ({ ...s, thresholdC: Number(e.target.value) }))}
                className="w-full accent-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleInjectBriefSpike}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                data-testid="inject-temp-spike"
              >
                <Flame className="w-3.5 h-3.5" /> Inject 36°C Spike (Min 6)
              </button>
            </div>
          </div>

          {/* Minute Scrubber */}
          <div className="mb-4">
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <label htmlFor="ce-hw-min">Probe Signal at Minute t</label>
              <span className="font-mono text-indigo-700">
                t = {frame.minute} min · True Env = {frame.trueTempC}°C
              </span>
            </div>
            <input
              id="ce-hw-min"
              type="range"
              min={0}
              max={15}
              value={inspectMinute}
              onChange={(e) => setInspectMinute(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          {/* 4 Live Test Point Probes (TP1 -> TP4) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            <div className="bg-slate-900 text-white rounded-lg p-2.5">
              <div className="text-[10px] uppercase text-slate-400">TP1 · Sensor</div>
              <div className="text-base font-mono font-bold text-indigo-300" data-testid="tp1-voltage">
                {frame.sensorVoltageV.toFixed(2)} V
              </div>
              <div className="text-[10px] text-slate-400">0.1 V / °C</div>
            </div>
            <div className="bg-slate-900 text-white rounded-lg p-2.5">
              <div className="text-[10px] uppercase text-slate-400">TP2 · 8-Bit ADC</div>
              <div className="text-xs font-mono font-bold text-emerald-300 mt-0.5" data-testid="tp2-adc">
                {frame.adcBinary}
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                code {frame.adcCode} ({frame.quantizedTempC}°C)
              </div>
            </div>
            <div className="bg-slate-900 text-white rounded-lg p-2.5">
              <div className="text-[10px] uppercase text-slate-400">TP3 · RAM Bus</div>
              <div className="text-xs font-mono font-bold text-amber-300 mt-0.5" data-testid="tp3-ram">
                {frame.storedSlotIndex !== null
                  ? `Slot[${frame.storedSlotIndex}]`
                  : 'Idle'}
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                ({frame.minute}m, {frame.quantizedTempC}°C)
              </div>
            </div>
            <div
              className={`rounded-lg p-2.5 border ${
                frame.ledLit
                  ? 'bg-rose-600 text-white border-rose-700'
                  : 'bg-slate-100 text-slate-700 border-slate-300'
              }`}
              data-testid="tp4-led"
            >
              <div className="text-[10px] uppercase opacity-80">TP4 · Alert LED</div>
              <div className="text-base font-mono font-bold mt-0.5">
                {frame.ledLit ? 'LED ON!' : 'OFF'}
              </div>
              <div className="text-[10px] opacity-80">≥ {hw.thresholdC}°C</div>
            </div>
          </div>

          {/* Diagnostic Probe Verdict */}
          <div
            className={`text-xs rounded-lg p-3 border flex items-start gap-2 ${
              sim.ledTriggeredAtLeastOnce && sim.spikeCapturedInMemory
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
            data-testid="field-hw-diagnostic"
          >
            {sim.ledTriggeredAtLeastOnce && sim.spikeCapturedInMemory ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            )}
            <span>{sim.diagnosticHint}</span>
          </div>
        </div>
      ) : (
        /* Tab 2: Fixed 8-Slot Memory Budget & Sampling Interval Tradeoff */
        <div>
          <div className="text-xs text-slate-700 mb-3">
            <strong>Hardware Constraint:</strong> Your field station has exactly{' '}
            <strong>{hw.memorySlots} RAM slots</strong>. A brief 2-minute heat spike (34°C) hits at{' '}
            <strong>minute 6–7</strong>. Adjust the sampling interval and observe the tradeoff between{' '}
            <strong>history window</strong> and <strong>spike capture</strong>.
          </div>

          {/* Sampling interval buttons */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {([1, 2, 4, 8] as const).map((interval) => (
              <button
                key={interval}
                type="button"
                onClick={() => setHw((s) => ({ ...s, samplingIntervalMin: interval }))}
                className={`py-2 px-2 rounded-lg text-xs font-mono font-bold border transition-colors ${
                  hw.samplingIntervalMin === interval
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                data-testid={`sample-interval-${interval}`}
              >
                Every {interval}m
                <div className={`text-[10px] font-normal ${hw.samplingIntervalMin === interval ? 'text-indigo-100' : 'text-slate-500'}`}>
                  {hw.memorySlots * interval}m history
                </div>
              </button>
            ))}
          </div>

          {/* Hardware Interrupt Latch Toggle */}
          <div className="flex items-center justify-between gap-2 bg-indigo-50/70 border border-indigo-200 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2 text-xs text-indigo-950">
              <BellRing className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                <strong>Hardware Threshold Interrupt Latch</strong> (catches brief spikes between timer samples)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHw((s) => ({ ...s, interruptLatchEnabled: !s.interruptLatchEnabled }))}
              className={`px-3 py-1.5 rounded-md text-xs font-bold shrink-0 ${
                hw.interruptLatchEnabled
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-300'
              }`}
              data-testid="toggle-interrupt-latch"
            >
              {hw.interruptLatchEnabled ? 'ENABLED' : 'OFF'}
            </button>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center">
              <div className="text-[10px] font-semibold uppercase text-slate-500">History Window</div>
              <div className="text-lg font-mono font-bold text-indigo-900" data-testid="tradeoff-history">
                {sim.historyCapacityMinutes} min
              </div>
            </div>
            <div
              className={`border rounded-lg p-2.5 text-center ${
                sim.spikeCapturedInMemory ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div className="text-[10px] font-semibold uppercase text-slate-600">Logged in RAM?</div>
              <div className="text-sm font-mono font-bold mt-1" data-testid="tradeoff-ram-caught">
                {sim.spikeCapturedInMemory ? 'CAPTURED' : 'MISSED'}
              </div>
            </div>
            <div
              className={`border rounded-lg p-2.5 text-center ${
                sim.ledTriggeredAtLeastOnce ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div className="text-[10px] font-semibold uppercase text-slate-600">Alert LED Fired?</div>
              <div className="text-sm font-mono font-bold mt-1" data-testid="tradeoff-led-fired">
                {sim.ledTriggeredAtLeastOnce ? 'YES (ON)' : 'NO (SILENT)'}
              </div>
            </div>
          </div>

          {/* 8 RAM Slots Table (4x2) */}
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            8 Hardware RAM Slots — Format: (minute, temperature_c)
          </div>
          <div className="grid grid-cols-4 gap-1.5 mb-4">
            {sim.memorySlots.map((slot, i) => (
              <div
                key={i}
                className={`rounded-lg border p-2 text-center font-mono text-[11px] ${
                  slot?.overThreshold
                    ? 'bg-rose-50 border-rose-400 text-rose-900 font-bold'
                    : slot
                      ? 'bg-slate-50 border-slate-200 text-slate-800'
                      : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                }`}
              >
                <div className="text-[9px] text-slate-500">Slot {i}</div>
                {slot ? `(${slot.minute}m, ${slot.temperature_c}°)` : 'empty'}
              </div>
            ))}
          </div>

          <div className="text-xs rounded-lg p-3 bg-slate-50 border border-slate-200 text-slate-700 flex items-start gap-2">
            <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-indigo-600" />
            <span data-testid="tradeoff-diagnostic">{sim.diagnosticHint}</span>
          </div>
        </div>
      )}
    </div>
  );
};
