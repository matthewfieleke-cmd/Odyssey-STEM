import React, { useState } from 'react';
import { AlertTriangle, Lock, Unlock } from 'lucide-react';
import type { VaultLockConfig } from '../../../types/curriculum';
import { evaluateVaultCircuit } from '../../../engine/explorerSimulations';

interface VaultLockWidgetProps {
  config: VaultLockConfig;
  accentColor: string;
}

export const VaultLockWidget: React.FC<VaultLockWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [a, setA] = useState<0 | 1>(config.initialA);
  const [b, setB] = useState<0 | 1>(config.initialB);
  const [c, setC] = useState<0 | 1>(config.initialC);

  const state = evaluateVaultCircuit(a, b, c);
  const wireOn = accentColor;
  const wireOff = '#94A3B8';
  const alarmWire = '#E11D48';

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="vault-lock-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mission Toy · Hardware Vault Logic Board
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {state.status === 'unlocked'
              ? 'Vault Door Unlocked!'
              : state.status === 'alarm'
                ? 'ALARM TRIGGERED!'
                : 'Vault Locked'}
          </div>
        </div>

        <div
          data-testid="vault-status-pill"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            state.status === 'unlocked'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : state.status === 'alarm'
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                : 'bg-[#F4F3EE] text-zinc-700 dark:bg-[#242B37] dark:text-zinc-300'
          }`}
        >
          {state.status === 'unlocked' && <Unlock className="h-3.5 w-3.5" />}
          {state.status === 'alarm' && <AlertTriangle className="h-3.5 w-3.5" />}
          {state.status === 'locked' && <Lock className="h-3.5 w-3.5" />}
          <span>
            {state.status === 'unlocked'
              ? 'OPEN · SAFE'
              : state.status === 'alarm'
                ? 'SIREN ON'
                : 'SEALED'}
          </span>
        </div>
      </div>

      {/* Live Gate Propagation SVG */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 220"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Vault logic circuit: Keycard A is ${a}, Fingerprint B is ${b}, Laser C is ${c}. Vault is ${state.status}.`}
        >
          {/* Wires from inputs to gates */}
          <path d="M 96 42 H 168" stroke={a ? wireOn : wireOff} strokeWidth={a ? 3 : 2} />
          <path d="M 96 96 H 168" stroke={b ? wireOn : wireOff} strokeWidth={b ? 3 : 2} />
          {/* Branch from A & B down to Alarm OR check */}
          <path d="M 134 42 V 181 H 224" fill="none" stroke={a ? wireOn : wireOff} strokeWidth="1.6" strokeDasharray="3 3" />
          <path d="M 148 96 V 190 H 224" fill="none" stroke={b ? wireOn : wireOff} strokeWidth="1.6" strokeDasharray="3 3" />
          {/* Wire from C to NOT gate and Alarm */}
          <path d="M 96 152 H 168" stroke={c ? alarmWire : wireOff} strokeWidth={c ? 3 : 2} />
          <path d="M 120 152 V 199 H 224" fill="none" stroke={c ? alarmWire : wireOff} strokeWidth="1.8" />

          {/* Input Badges */}
          {[
            { y: 26, label: `A: Key (${a})`, on: a === 1, danger: false },
            { y: 80, label: `B: Print (${b})`, on: b === 1, danger: false },
            { y: 136, label: `C: Laser (${c})`, on: c === 1, danger: true },
          ].map((inp) => (
            <g key={inp.label}>
              <rect
                x="12"
                y={inp.y}
                width="84"
                height="32"
                rx="8"
                fill={inp.on ? (inp.danger ? alarmWire : wireOn) : '#FFFFFF'}
                stroke={inp.on ? (inp.danger ? alarmWire : wireOn) : '#94A3B8'}
                strokeWidth="1.8"
                className={inp.on ? '' : 'dark:fill-[#161B22]'}
              />
              <text
                x="54"
                y={inp.y + 20}
                textAnchor="middle"
                className={`font-mono text-[10.5px] font-bold ${
                  inp.on ? 'fill-white' : 'fill-zinc-700 dark:fill-zinc-300'
                }`}
              >
                {inp.label}
              </text>
            </g>
          ))}

          {/* Gate 1: AND (A & B) */}
          <rect
            x="168"
            y="42"
            width="86"
            height="54"
            rx="10"
            className="fill-white dark:fill-[#161B22]"
            stroke={state.andOut ? wireOn : '#64748B'}
            strokeWidth="2"
          />
          <text x="211" y="65" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">
            AND
          </text>
          <text x="211" y="83" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            Out: {state.andOut}
          </text>

          {/* Gate 2: NOT (C) */}
          <rect
            x="168"
            y="126"
            width="86"
            height="42"
            rx="10"
            className="fill-white dark:fill-[#161B22]"
            stroke={state.notOut ? '#059669' : '#64748B'}
            strokeWidth="2"
          />
          <text x="211" y="145" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">
            NOT C
          </text>
          <text x="211" y="160" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            Out: {state.notOut}
          </text>

          {/* Wires to Final Vault AND Gate */}
          <path d="M 254 69 H 302 V 82 H 318" fill="none" stroke={state.andOut ? wireOn : wireOff} strokeWidth={state.andOut ? 3 : 2} />
          <path d="M 254 147 H 302 V 104 H 318" fill="none" stroke={state.notOut ? '#059669' : wireOff} strokeWidth={state.notOut ? 3 : 2} />

          {/* Final Vault AND Gate */}
          <rect
            x="318"
            y="66"
            width="76"
            height="56"
            rx="10"
            className="fill-white dark:fill-[#161B22]"
            stroke={state.vaultOpen ? '#059669' : '#64748B'}
            strokeWidth="2.2"
          />
          <text x="356" y="90" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">
            AND
          </text>
          <text x="356" y="108" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            Vault: {state.vaultOpen ? 1 : 0}
          </text>

          {/* Output to Vault Box */}
          <path d="M 394 94 H 422" stroke={state.vaultOpen ? '#059669' : wireOff} strokeWidth="2.8" />
          <rect
            x="422"
            y="68"
            width="86"
            height="52"
            rx="10"
            fill={state.vaultOpen ? '#059669' : '#E2E8F0'}
            className={state.vaultOpen ? '' : 'dark:fill-[#242B37]'}
          />
          <text
            x="465"
            y="91"
            textAnchor="middle"
            className={`font-display text-xs font-bold ${
              state.vaultOpen ? 'fill-white' : 'fill-zinc-700 dark:fill-zinc-300'
            }`}
          >
            VAULT
          </text>
          <text
            x="465"
            y="108"
            textAnchor="middle"
            className={`font-mono text-[10px] font-bold ${
              state.vaultOpen ? 'fill-emerald-100' : 'fill-zinc-500 dark:fill-zinc-400'
            }`}
          >
            {state.vaultOpen ? 'OPEN' : 'LOCKED'}
          </text>

          {/* Bottom Alarm Circuit: (A OR B) AND C */}
          <rect
            x="224"
            y="174"
            width="212"
            height="32"
            rx="8"
            fill={state.alarmTriggered ? '#E11D48' : '#FFFFFF'}
            stroke={state.alarmTriggered ? '#E11D48' : '#94A3B8'}
            strokeWidth="1.8"
            className={state.alarmTriggered ? '' : 'dark:fill-[#161B22]'}
          />
          <text
            x="330"
            y="194"
            textAnchor="middle"
            className={`font-mono text-[9.5px] font-bold ${
              state.alarmTriggered ? 'fill-white' : 'fill-zinc-600 dark:fill-zinc-300'
            }`}
          >
            ALARM (A OR B) &amp; C: {state.alarmTriggered ? 'ON!' : 'OFF'}
          </text>
        </svg>
      </div>

      {/* 3 Big Touch-Friendly Security Switch Toggles */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <button
          type="button"
          data-testid="vault-switch-a"
          aria-pressed={a === 1}
          onClick={() => setA(a === 1 ? 0 : 1)}
          style={a === 1 ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
          className={`min-h-[54px] rounded-xl border px-2.5 py-2 text-center transition-colors ${
            a === 1
              ? 'text-white'
              : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200'
          }`}
        >
          <div className="font-mono text-xs font-bold">A: Keycard</div>
          <div className="mt-0.5 text-[11px] opacity-90">{a === 1 ? 'ON (1)' : 'OFF (0)'}</div>
        </button>

        <button
          type="button"
          data-testid="vault-switch-b"
          aria-pressed={b === 1}
          onClick={() => setB(b === 1 ? 0 : 1)}
          style={b === 1 ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
          className={`min-h-[54px] rounded-xl border px-2.5 py-2 text-center transition-colors ${
            b === 1
              ? 'text-white'
              : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200'
          }`}
        >
          <div className="font-mono text-xs font-bold">B: Print</div>
          <div className="mt-0.5 text-[11px] opacity-90">{b === 1 ? 'ON (1)' : 'OFF (0)'}</div>
        </button>

        <button
          type="button"
          data-testid="vault-switch-c"
          aria-pressed={c === 1}
          onClick={() => setC(c === 1 ? 0 : 1)}
          className={`min-h-[54px] rounded-xl border px-2.5 py-2 text-center transition-colors ${
            c === 1
              ? 'border-rose-600 bg-rose-600 text-white'
              : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200'
          }`}
        >
          <div className="font-mono text-xs font-bold">C: Laser</div>
          <div className="mt-0.5 text-[11px] opacity-90">{c === 1 ? 'ARMED (1)' : 'OFF (0)'}</div>
        </button>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          {config.promptHint}
        </p>
      )}
    </div>
  );
};
