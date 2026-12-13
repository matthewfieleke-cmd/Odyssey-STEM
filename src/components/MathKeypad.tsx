import React, { useMemo } from 'react';
import { Delete } from 'lucide-react';
import {
  buildMathKeypadLayout,
  type KeypadAction,
} from '../engine/mathKeypadModel';

interface MathKeypadProps {
  customKeypad?: readonly string[];
  /** Selectable unit options (1 required unit + plausible distractors) for unit-bearing questions. */
  unitOptions?: readonly string[];
  /** Currently selected unit on the answer field, if any. */
  selectedUnit?: string | null;
  disabled?: boolean;
  onAction: (action: KeypadAction) => void;
}

const DIGIT_KEY_CLASS =
  'flex min-h-[40px] sm:min-h-[44px] items-center justify-center rounded-xl border border-[#D4C6B0] bg-[#FBF7F0] font-mono text-[17px] font-bold tabular-nums text-[#16364E] shadow-[0_1px_0_rgba(22,54,78,0.08)] transition-all duration-100 hover:border-[#225D58] hover:bg-[#F4ECE0] active:translate-y-[1px] active:bg-[#EAE0CE] disabled:opacity-50 select-none';

const OP_KEY_CLASS =
  'flex min-h-[40px] sm:min-h-[44px] items-center justify-center rounded-xl border border-[#CBBCA4] bg-[#EFE6D7] font-mono text-[16px] font-bold text-[#16364E] shadow-[0_1px_0_rgba(22,54,78,0.06)] transition-all duration-100 hover:border-[#225D58] hover:bg-[#E7DCCA] active:translate-y-[1px] active:bg-[#DFD2BC] disabled:opacity-50 select-none';

const ACTION_KEY_CLASS =
  'flex min-h-[40px] sm:min-h-[44px] items-center justify-center rounded-xl border border-[#CBBCA4] bg-[#E8DFCE] font-mono text-[14px] font-bold text-[#334E63] shadow-[0_1px_0_rgba(22,54,78,0.06)] transition-all duration-100 hover:border-[#B84316]/60 hover:bg-[#E5D7C3] hover:text-[#16364E] active:translate-y-[1px] disabled:opacity-50 select-none';

const EQUALS_KEY_CLASS =
  'col-span-2 flex min-h-[40px] sm:min-h-[44px] items-center justify-center rounded-xl border border-[#1E534E] bg-[#225D58] font-mono text-[18px] font-bold text-[#FBF7F0] shadow-[0_1px_0_rgba(22,54,78,0.16)] transition-all duration-100 hover:bg-[#194A46] active:translate-y-[1px] disabled:opacity-50 select-none';

const SYMBOL_KEY_CLASS =
  'flex min-h-[34px] sm:min-h-[38px] flex-1 items-center justify-center rounded-lg border border-[#CBBCA4] bg-[#F4ECE0] px-2 font-mono text-[13px] font-bold text-[#225D58] transition-all duration-100 hover:border-[#225D58] hover:bg-[#E4EFEA] active:translate-y-[1px] disabled:opacity-50 select-none';

function formatKeyLabel(token: string): string {
  if (token === 'pi') return 'π';
  if (token === 'sqrt(') return '√(';
  if (token === '*') return '×';
  if (token === '-') return '−';
  return token;
}

/**
 * Tactile on-screen calculator & unit keypad designed for effortless phone math
 * (including live `=` evaluation and selectable unit buttons) without relying
 * on the system soft keyboard.
 */
export const MathKeypad: React.FC<MathKeypadProps> = ({
  customKeypad,
  unitOptions = [],
  selectedUnit = null,
  disabled = false,
  onAction,
}) => {
  const { extraSymbols } = useMemo(
    () => buildMathKeypadLayout(customKeypad),
    [customKeypad]
  );

  const renderDigit = (digit: string) => (
    <button
      key={digit}
      type="button"
      disabled={disabled}
      data-testid={`math-key-${digit}`}
      onClick={() => onAction({ type: 'insert', token: digit })}
      className={DIGIT_KEY_CLASS}
    >
      {digit}
    </button>
  );

  const renderOperator = (token: string, ariaLabel: string, testIdSuffix: string) => (
    <button
      key={testIdSuffix}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      data-testid={`math-key-${testIdSuffix}`}
      onClick={() => onAction({ type: 'insert', token })}
      className={OP_KEY_CLASS}
    >
      {formatKeyLabel(token)}
    </button>
  );

  return (
    <div
      role="group"
      aria-label="Calculator and unit keypad"
      data-testid="math-keypad"
      className="space-y-1.5 rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/80 p-2 sm:p-2.5"
    >
      {extraSymbols.length > 0 && (
        <div className="flex items-center gap-1.5" data-testid="math-keypad-symbols">
          {extraSymbols.map((sym) => (
            <button
              key={sym}
              type="button"
              disabled={disabled}
              aria-label={`Insert ${sym}`}
              onClick={() => onAction({ type: 'insert', token: sym })}
              className={SYMBOL_KEY_CLASS}
            >
              {formatKeyLabel(sym)}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-5 gap-1.5">
        {renderDigit('7')}
        {renderDigit('8')}
        {renderDigit('9')}
        {renderOperator('/', 'Divide or fraction', 'div')}
        <button
          type="button"
          disabled={disabled}
          aria-label="Backspace"
          data-testid="math-key-backspace"
          onClick={() => onAction({ type: 'backspace' })}
          className={ACTION_KEY_CLASS}
        >
          <Delete className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
        </button>

        {renderDigit('4')}
        {renderDigit('5')}
        {renderDigit('6')}
        {renderOperator('×', 'Multiply', 'mul')}
        {renderOperator('+', 'Plus', 'plus')}

        {renderDigit('1')}
        {renderDigit('2')}
        {renderDigit('3')}
        {renderOperator('-', 'Minus or negative', 'minus')}
        {renderOperator('%', 'Percent', 'pct')}

        <button
          type="button"
          disabled={disabled}
          aria-label="Clear answer"
          data-testid="math-key-clear"
          onClick={() => onAction({ type: 'clear' })}
          className={ACTION_KEY_CLASS}
        >
          C
        </button>
        {renderDigit('0')}
        {renderOperator('.', 'Decimal point', 'dot')}
        <button
          type="button"
          disabled={disabled}
          aria-label="Calculate expression"
          data-testid="math-key-equals"
          onClick={() => onAction({ type: 'evaluate' })}
          className={EQUALS_KEY_CLASS}
        >
          =
        </button>
      </div>

      {unitOptions.length > 0 && (
        <div
          data-testid="math-keypad-units"
          className="flex items-center gap-1.5 border-t border-[#DFD4C2] pt-1.5"
        >
          <span className="shrink-0 font-mono text-[11px] font-semibold text-[#476072] pr-0.5">
            Unit
          </span>
          <div className="grid flex-1 grid-cols-4 gap-1.5">
            {unitOptions.map((unit) => {
              const isSelected = selectedUnit === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  aria-label={`Select unit ${unit}`}
                  data-testid={`math-unit-${unit}`}
                  onClick={() => onAction({ type: 'select-unit', unit })}
                  className={`flex min-h-[36px] sm:min-h-[38px] items-center justify-center truncate rounded-lg border px-1.5 font-mono text-[12px] sm:text-[13px] font-bold transition-all duration-100 active:translate-y-[1px] disabled:opacity-50 select-none ${
                    isSelected
                      ? 'border-[#1E534E] bg-[#225D58] text-[#FBF7F0] shadow-[0_1px_0_rgba(22,54,78,0.16)]'
                      : 'border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E] hover:border-[#225D58] hover:bg-[#E4EFEA]'
                  }`}
                >
                  <span className="truncate">{unit}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
