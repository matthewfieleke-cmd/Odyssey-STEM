import React, { useEffect, useState } from 'react';
import type { CircuitSandboxConfig } from '../../types/curriculum';
import { evaluateCircuit } from '../../engine/simulations';

interface CircuitSandboxWidgetProps {
  config: CircuitSandboxConfig;
  accentColor: string;
}

export const CircuitSandboxWidget: React.FC<CircuitSandboxWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [voltage, setVoltage] = useState(config.initialVoltage);
  const [r1, setR1] = useState(config.initialR1);
  const [r2, setR2] = useState(config.initialR2 ?? 100);
  const [phase, setPhase] = useState(0);

  const isDivider = config.mode === 'voltage-divider';
  const metrics = evaluateCircuit(voltage, r1, isDivider ? r2 : 0);

  // Subtle electron/charge drift visualization synchronized to current magnitude
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const speed = Math.min(2.2, Math.max(0.08, metrics.currentMilliAmp / 120));
      setPhase((p) => (p + dt * speed) % 1);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [metrics.currentMilliAmp]);

  // Helper to sample points along the rectangular circuit loop
  const loopPoint = (t: number): { x: number; y: number } => {
    const wrapped = ((t % 1) + 1) % 1;
    // Loop box: left=70, right=410, top=42, bottom=172
    const w = 340;
    const h = 130;
    const perim = 2 * (w + h);
    let d = wrapped * perim;
    if (d < w) return { x: 70 + d, y: 42 };
    d -= w;
    if (d < h) return { x: 410, y: 42 + d };
    d -= h;
    if (d < w) return { x: 410 - d, y: 172 };
    d -= w;
    return { x: 70, y: 172 - d };
  };

  const electronOffsets = Array.from({ length: 14 }, (_, i) => (i / 14 + phase) % 1);

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="circuit-sandbox-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {isDivider ? 'Series Voltage Divider Lab' : 'Ohm’s Law & Electron Drift Lab'}
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            I = {metrics.currentMilliAmp.toFixed(1)} mA
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setVoltage(config.initialVoltage);
            setR1(config.initialR1);
            if (config.initialR2 !== undefined) setR2(config.initialR2);
          }}
          className="text-xs font-medium text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Reset
        </button>
      </div>

      {/* Animated Circuit SVG */}
      <div className="overflow-hidden rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 215"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Interactive circuit with ${voltage} volts and ${metrics.totalResistanceOhm} ohms total resistance, producing ${metrics.currentMilliAmp.toFixed(1)} milliamps`}
        >
          {/* Main rectangular copper conductor */}
          <rect
            x="70"
            y="42"
            width="340"
            height="130"
            rx="12"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="3.2"
          />

          {/* Animated charge carriers */}
          {electronOffsets.map((t, idx) => {
            const pt = loopPoint(t);
            return (
              <circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r="4.2"
                fill={accentColor}
                opacity="0.88"
              />
            );
          })}

          {/* Voltage Source (Left) */}
          <rect
            x="40"
            y="78"
            width="60"
            height="58"
            rx="8"
            className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-300"
            strokeWidth="2"
          />
          <text
            x="70"
            y="102"
            textAnchor="middle"
            className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100"
          >
            {voltage} V
          </text>
          <text
            x="70"
            y="120"
            textAnchor="middle"
            className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
          >
            DC Source
          </text>

          {/* Resistor R1 (Top) */}
          <rect
            x="196"
            y="24"
            width="92"
            height="36"
            rx="7"
            className="fill-white stroke-amber-600 dark:fill-[#161B22] dark:stroke-amber-400"
            strokeWidth="2"
          />
          <text
            x="242"
            y="46"
            textAnchor="middle"
            className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100"
          >
            R₁ = {r1} Ω
          </text>

          {/* Resistor R2 (Right) if voltage divider, else Load Ammeter */}
          {isDivider ? (
            <>
              <rect
                x="364"
                y="78"
                width="92"
                height="58"
                rx="7"
                className="fill-white stroke-emerald-600 dark:fill-[#161B22] dark:stroke-emerald-400"
                strokeWidth="2"
              />
              <text
                x="410"
                y="103"
                textAnchor="middle"
                className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100"
              >
                R₂ = {r2} Ω
              </text>
              <text
                x="410"
                y="121"
                textAnchor="middle"
                className="fill-emerald-700 font-mono text-[11px] font-semibold dark:fill-emerald-400"
              >
                Vout = {metrics.vOutV.toFixed(2)} V
              </text>
              {/* Vout tap marker */}
              <circle cx="410" cy="42" r="5" fill="#059669" />
              <line x1="410" y1="42" x2="466" y2="42" stroke="#059669" strokeWidth="2" strokeDasharray="3 2" />
              <text x="472" y="46" className="fill-emerald-700 font-mono text-xs font-bold dark:fill-emerald-400">
                Vout
              </text>
            </>
          ) : (
            <g>
              <rect
                x="362"
                y="82"
                width="96"
                height="50"
                rx="8"
                className="fill-white stroke-zinc-400 dark:fill-[#161B22] dark:stroke-zinc-600"
                strokeWidth="1.6"
              />
              <text
                x="410"
                y="103"
                textAnchor="middle"
                className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
              >
                Ammeter
              </text>
              <text
                x="410"
                y="120"
                textAnchor="middle"
                className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100"
              >
                {metrics.currentMilliAmp.toFixed(1)} mA
              </text>
            </g>
          )}

          {/* Ground label */}
          <text
            x="242"
            y="194"
            textAnchor="middle"
            className="fill-zinc-500 font-mono text-[11px] dark:fill-zinc-400"
          >
            Return Path (0 V Reference)
          </text>
        </svg>
      </div>

      {/* Live Metrics Strip */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Current (I)</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {metrics.currentMilliAmp.toFixed(1)} mA
          </div>
        </div>
        <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Power (P = VI)</div>
          <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {metrics.powerWatt.toFixed(2)} W
          </div>
        </div>
        {isDivider ? (
          <div className="col-span-2 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
              Divider Output Vout = V · R₂/(R₁+R₂)
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {metrics.vOutV.toFixed(2)} V{' '}
              <span className="text-xs font-normal text-zinc-500 dark:text-zinc-400">
                ({Math.round((r2 / (r1 + r2)) * 100)}% of {voltage} V)
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Electron Drift</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {metrics.driftVelocityMmPerSec.toFixed(4)} mm/s
              </div>
            </div>
            <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">EM Field Speed</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                {Math.round(metrics.fieldSpeedFractionOfC * 100)}% c
              </div>
            </div>
          </>
        )}
      </div>

      {/* Controls */}
      <div className={`mt-4 grid gap-4 ${isDivider ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="circuit-v-slider" className="font-medium text-zinc-700 dark:text-zinc-300">
              Supply Voltage
            </label>
            <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {voltage} V
            </span>
          </div>
          <input
            id="circuit-v-slider"
            type="range"
            min={3}
            max={24}
            step={1}
            value={voltage}
            onChange={(e) => setVoltage(parseInt(e.target.value, 10))}
            style={{ '--slider-accent': accentColor } as React.CSSProperties}
            className="odyssey-slider w-full"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="circuit-r1-slider" className="font-medium text-zinc-700 dark:text-zinc-300">
              Resistance R₁
            </label>
            <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {r1} Ω
            </span>
          </div>
          <input
            id="circuit-r1-slider"
            type="range"
            min={20}
            max={500}
            step={10}
            value={r1}
            onChange={(e) => setR1(parseInt(e.target.value, 10))}
            style={{ '--slider-accent': accentColor } as React.CSSProperties}
            className="odyssey-slider w-full"
          />
        </div>

        {isDivider && (
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <label htmlFor="circuit-r2-slider" className="font-medium text-zinc-700 dark:text-zinc-300">
                Resistance R₂
              </label>
              <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {r2} Ω
              </span>
            </div>
            <input
              id="circuit-r2-slider"
              type="range"
              min={20}
              max={500}
              step={10}
              value={r2}
              onChange={(e) => setR2(parseInt(e.target.value, 10))}
              style={{ '--slider-accent': '#059669' } as React.CSSProperties}
              className="odyssey-slider w-full"
            />
          </div>
        )}
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
