/**
 * Pure, deterministic hardware simulator for Odyssey's Computer Engineering Capstone (CE6.7):
 * "Build the hardware for an Odyssey field station"
 *
 * Models:
 * 1. Continuous analog temperature environment with injectable brief temperature spike
 * 2. 4-stage hardware pipeline: Sensor+ADC -> 1-min Sampler -> Fixed Memory Slots (minute, temp_c) -> Threshold Comparator & LED
 * 3. Fixed memory-slot tradeoff: history duration (slots * interval) vs. catching brief spikes,
 *    plus optional hardware threshold interrupt latch!
 */

export interface FieldStationHardwareConfig {
  sensorAdcWired: boolean;
  samplerTimerWired: boolean;
  memoryLoggerWired: boolean;
  comparatorLedWired: boolean;
  thresholdC: number;
  memorySlots: number; // e.g., 8
  samplingIntervalMin: 1 | 2 | 4 | 8;
  interruptLatchEnabled: boolean;
  spikeStartMin: number;
  spikeDurationMin: number;
  spikePeakC: number;
}

export interface MemorySlotRecord {
  slotIndex: number;
  minute: number;
  temperature_c: number;
  adcCode: number;
  overThreshold: boolean;
}

export interface MinuteTraceRecord {
  minute: number;
  trueTempC: number;
  sensorVoltageV: number;
  adcCode: number; // 0..255 mapping 0..50°C
  adcBinary: string;
  quantizedTempC: number;
  sampledThisMinute: boolean;
  storedSlotIndex: number | null;
  ledLit: boolean;
  interruptFired: boolean;
}

export interface FieldStationSimulationResult {
  timeline: MinuteTraceRecord[];
  memorySlots: (MemorySlotRecord | null)[];
  totalMinutesSimulated: number;
  historyCapacityMinutes: number;
  spikeOccurred: boolean;
  spikeCapturedInMemory: boolean;
  spikeCaughtByInterrupt: boolean;
  ledTriggeredAtLeastOnce: boolean;
  diagnosticHint: string;
}

export function temperatureToVoltage(tempC: number): number {
  // Linear 0°C -> 0.0V, 50°C -> 5.0V (0.1 V per °C)
  const clamped = Math.max(0, Math.min(50, tempC));
  return Number((clamped * 0.1).toFixed(2));
}

export function voltageToAdc8Bit(voltageV: number): { code: number; binary: string; quantizedC: number } {
  const clamped = Math.max(0, Math.min(5, voltageV));
  const code = Math.min(255, Math.round((clamped / 5) * 255));
  const binary = code.toString(2).padStart(8, '0');
  const quantizedC = Number(((code / 255) * 50).toFixed(1));
  return { code, binary, quantizedC };
}

/**
 * Evaluates true environmental temperature at any fractional or integer minute `t`.
 * Baseline gently drifts around 18–20°C; brief spike lifts temperature to `spikePeakC`
 * during [spikeStartMin, spikeStartMin + spikeDurationMin).
 */
export function evaluateEnvironmentTempC(
  t: number,
  spikeStartMin: number,
  spikeDurationMin: number,
  spikePeakC: number
): number {
  const baseline = 18.5 + 1.2 * Math.sin(t * 0.25);
  if (t >= spikeStartMin && t < spikeStartMin + spikeDurationMin) {
    return Number(spikePeakC.toFixed(1));
  }
  return Number(baseline.toFixed(1));
}

export function simulateFieldStationHardware(
  cfg: FieldStationHardwareConfig,
  totalMinutes = 32
): FieldStationSimulationResult {
  const slots: (MemorySlotRecord | null)[] = Array.from({ length: cfg.memorySlots }, () => null);
  let writePointer = 0;
  let interruptLatched = false;
  let spikeCapturedInMemory = false;
  let ledTriggeredAtLeastOnce = false;
  const timeline: MinuteTraceRecord[] = [];

  for (let m = 0; m < totalMinutes; m++) {
    const trueTempC = evaluateEnvironmentTempC(
      m,
      cfg.spikeStartMin,
      cfg.spikeDurationMin,
      cfg.spikePeakC
    );
    const sensorVoltageV = cfg.sensorAdcWired ? temperatureToVoltage(trueTempC) : 0;
    const adc = cfg.sensorAdcWired
      ? voltageToAdc8Bit(sensorVoltageV)
      : { code: 0, binary: '00000000', quantizedC: 0 };

    // Check continuous sub-minute spike within [m, m+1) for hardware interrupt comparator
    const spikeInThisMinute =
      cfg.spikeStartMin < m + 1 && cfg.spikeStartMin + cfg.spikeDurationMin > m;
    const peakInMinute = spikeInThisMinute ? Math.max(trueTempC, cfg.spikePeakC) : trueTempC;

    const sampledThisMinute =
      cfg.samplerTimerWired && m % cfg.samplingIntervalMin === 0;

    let storedSlotIndex: number | null = null;
    if (sampledThisMinute && cfg.sensorAdcWired && cfg.memoryLoggerWired) {
      const over = adc.quantizedC >= cfg.thresholdC;
      const slotIdx = writePointer % cfg.memorySlots;
      slots[slotIdx] = {
        slotIndex: slotIdx,
        minute: m,
        temperature_c: adc.quantizedC,
        adcCode: adc.code,
        overThreshold: over,
      };
      writePointer++;
      storedSlotIndex = slotIdx;
      if (over && trueTempC >= cfg.thresholdC - 0.3) {
        spikeCapturedInMemory = true;
      }
    }

    let interruptFired = false;
    if (
      cfg.interruptLatchEnabled &&
      cfg.sensorAdcWired &&
      cfg.comparatorLedWired &&
      peakInMinute >= cfg.thresholdC
    ) {
      interruptFired = true;
      interruptLatched = true;
    }

    const sampledOverThreshold =
      sampledThisMinute && cfg.sensorAdcWired && adc.quantizedC >= cfg.thresholdC;
    const ledLit =
      cfg.comparatorLedWired &&
      cfg.sensorAdcWired &&
      (sampledOverThreshold || interruptLatched);

    if (ledLit) ledTriggeredAtLeastOnce = true;

    timeline.push({
      minute: m,
      trueTempC,
      sensorVoltageV,
      adcCode: adc.code,
      adcBinary: adc.binary,
      quantizedTempC: adc.quantizedC,
      sampledThisMinute,
      storedSlotIndex,
      ledLit,
      interruptFired,
    });
  }

  const historyCapacityMinutes = cfg.memorySlots * cfg.samplingIntervalMin;
  const spikeOccurred = cfg.spikePeakC >= cfg.thresholdC && cfg.spikeDurationMin > 0;

  let diagnosticHint = '';
  if (!cfg.sensorAdcWired) {
    diagnosticHint =
      'Probe TP1 (Sensor/ADC): Output is stuck at 0.00 V / 00000000 because the Sensor + ADC block is disconnected.';
  } else if (!cfg.samplerTimerWired) {
    diagnosticHint =
      'Probe TP2 (Sampler Clock): ADC is reading live voltages, but no timer ticks are triggering samples.';
  } else if (!cfg.memoryLoggerWired) {
    diagnosticHint =
      'Probe TP3 (Memory Bus): Sampler ticks are firing, but the Memory Logger is disconnected — RAM slots stay empty.';
  } else if (!cfg.comparatorLedWired) {
    diagnosticHint =
      'Probe TP4 (Comparator/LED): Samples are saved in RAM, but the Threshold Comparator & Indicator LED are disconnected.';
  } else if (!spikeOccurred) {
    diagnosticHint = `Your spike peak (${cfg.spikePeakC.toFixed(1)}°C) is below the alert threshold (${cfg.thresholdC.toFixed(1)}°C). Lower the threshold or raise the spike peak to test the alert.`;
  } else if (!spikeCapturedInMemory && !interruptLatched) {
    diagnosticHint = `Sampling every ${cfg.samplingIntervalMin} min covered ${historyCapacityMinutes} min of history, but the brief ${cfg.spikeDurationMin}-min spike slipped right between samples! Try faster sampling (1 min) OR enable the Hardware Threshold Interrupt Latch.`;
  } else if (!spikeCapturedInMemory && interruptLatched) {
    diagnosticHint = `Periodic RAM samples missed the brief spike (saving memory for ${historyCapacityMinutes} min of history), yet the Hardware Interrupt caught it immediately and lit the Alert LED!`;
  } else {
    diagnosticHint = `Full pipeline verified! Spike traced from Sensor (${temperatureToVoltage(cfg.spikePeakC)} V) -> 8-bit ADC -> RAM slot -> Alert LED ON.`;
  }

  return {
    timeline,
    memorySlots: slots,
    totalMinutesSimulated: totalMinutes,
    historyCapacityMinutes,
    spikeOccurred,
    spikeCapturedInMemory,
    spikeCaughtByInterrupt: interruptLatched,
    ledTriggeredAtLeastOnce,
    diagnosticHint,
  };
}
