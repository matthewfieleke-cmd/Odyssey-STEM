import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, RotateCw } from 'lucide-react';
import type { CaesarCipherConfig } from '../../../types/curriculum';
import { caesarDecodeText } from '../../../engine/explorerSimulations';

interface CaesarCipherWidgetProps {
  config: CaesarCipherConfig;
  accentColor: string;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const CaesarCipherWidget: React.FC<CaesarCipherWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [shift, setShift] = useState(0);
  const decoded = caesarDecodeText(config.ciphertext, shift);
  const isCracked =
    decoded.trim().toUpperCase() === config.expectedPlaintext.trim().toUpperCase();

  const adjustShift = (delta: number) => {
    setShift((prev) => ((prev + delta) % 26 + 26) % 26);
  };

  // Show a crisp sample of 8 letters on the wheel pair
  const sampleLetters = ['A', 'B', 'C', 'D', 'E', 'T', 'H', 'S'];

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="caesar-cipher-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mission Toy · Caesar Cipher Decoder Wheel
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Shift Key: −{shift}
          </div>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            isCracked
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-[#F4F3EE] text-zinc-600 dark:bg-[#242B37] dark:text-zinc-300'
          }`}
        >
          {isCracked ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Message Cracked!</span>
            </>
          ) : (
            <>
              <RotateCw className="h-3.5 w-3.5" />
              <span>Keep Tuning Shift</span>
            </>
          )}
        </div>
      </div>

      {/* Intercepted Ciphertext vs Live Decoded Spy Message */}
      <div className="mt-4 space-y-2.5 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Intercepted Secret Message
          </div>
          <div className="mt-1 break-words font-mono text-sm tracking-widest text-zinc-500 dark:text-zinc-400">
            {config.ciphertext}
          </div>
        </div>

        <div className="border-t border-[#ECEAE4] pt-3 dark:border-[#242B37]">
          <div
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: isCracked ? '#059669' : accentColor }}
          >
            Live Decoded Output (Shift −{shift})
          </div>
          <div
            data-testid="caesar-decoded-output"
            className={`mt-1 break-words font-mono text-base font-bold tracking-wider sm:text-lg ${
              isCracked
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-zinc-900 dark:text-zinc-100'
            }`}
          >
            {decoded}
          </div>
        </div>
      </div>

      {/* Compact Letter-Mapping Strip */}
      <div className="mt-3 grid grid-cols-8 gap-1.5 text-center font-mono text-xs">
        {sampleLetters.map((plain) => {
          const cipherChar =
            ALPHABET[(ALPHABET.indexOf(plain) + shift) % 26];
          return (
            <div
              key={plain}
              className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] py-1.5 dark:border-[#242B37] dark:bg-[#0E1117]"
            >
              <div className="text-[10px] text-zinc-400">{cipherChar}</div>
              <div className="text-[9px] text-zinc-400">↓</div>
              <div
                className="font-bold"
                style={{ color: isCracked ? '#059669' : accentColor }}
              >
                {plain}
              </div>
            </div>
          );
        })}
      </div>

      {/* Touch-friendly +/- & Slider */}
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          aria-label="Decrease cipher shift"
          onClick={() => adjustShift(-1)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Minus className="h-4 w-4" />
        </button>

        <div className="flex-1">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Shift 0</span>
            <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
              Key = {shift}
            </span>
            <span>Shift 25</span>
          </div>
          <input
            type="range"
            min={0}
            max={25}
            step={1}
            value={shift}
            aria-label="Caesar cipher shift key"
            onChange={(e) => setShift(Number(e.target.value))}
            className="mt-1.5 w-full accent-teal-600"
          />
        </div>

        <button
          type="button"
          aria-label="Increase cipher shift"
          onClick={() => adjustShift(1)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Plus className="h-4 w-4" />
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
