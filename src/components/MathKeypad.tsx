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
  /** Compact height calibration for side-by-side mobile landscape layout. */
  compact?: boolean;
  /** Hide the bottom unit strip when the parent renders unit buttons in an adjacent column. */
  hideUnits?: boolean;
  onAction: (action: KeypadAction) => void;
}

function formatKeyLabel(token: string): string {
  if (token === 'pi') return 'π';
  if (token === 'sqrt(') return '√(';
  if (token === '*') return '×';
  if (token === '/') return '÷';
  if (token === '-') return '−';
  return token;
}

/**
 * Tactile on-screen calculator & unit keypad using standard 4-column phone-calculator
 * ergonomics (`÷ × − +` down the right edge, `7-8-9 / 4-5-6 / 1-2-3 / 0-.` numpad,
 * prominent `=` key, and `touch-manipulation` to eliminate iOS Safari tap delay & zoom).
 */
export const MathKeypad: React.FC<MathKeypadProps> = ({
  customKeypad,
  unitOptions = [],
  selectedUnit = null,
  disabled = false,
  compact = false,
  hideUnits = false,
  onAction,
}) => {
  const { extraSymbols } = useMemo(
    () => buildMathKeypadLayout(customKeypad),
    [customKeypad]
  );

  const keyHeight = compact ? 'min-h-[38px]' : 'min-h-[44px] sm:min-h-[46px]';
  const digitClass = `flex ${keyHeight} touch-manipulation items-center justify-center rounded-xl border border-[#D4C6B0] bg-[#FBF7F0] font-mono ${
    compact ? 'text-[16px]' : 'text-[18px]'
  } font-bold tabular-nums text-[#16364E] shadow-[0_1px_0_rgba(22,54,78,0.08)] transition-all duration-100 hover:border-[#225D58] hover:bg-[#F4ECE0] active:translate-y-[1px] active:scale-[0.97] active:bg-[#EAE0CE] disabled:opacity-50 select-none`;

  const opClass = `flex ${keyHeight} touch-manipulation items-center justify-center rounded-xl border border-[#CBBCA4] bg-[#EAE0CE] font-mono ${
    compact ? 'text-[17px]' : 'text-[19px]'
  } font-bold text-[#16364E] shadow-[0_1px_0_rgba(22,54,78,0.07)] transition-all duration-100 hover:border-[#225D58] hover:bg-[#E1D4BE] active:translate-y-[1px] active:scale-[0.97] active:bg-[#D8C8AE] disabled:opacity-50 select-none`;

  const utilityClass = `flex ${keyHeight} touch-manipulation items-center justify-center rounded-xl border border-[#CBBCA4] bg-[#EFE6D7] font-mono ${
    compact ? 'text-[14px]' : 'text-[15px]'
  } font-bold text-[#334E63] shadow-[0_1px_0_rgba(22,54,78,0.06)] transition-all duration-100 hover:border-[#225D58] hover:bg-[#E5D7C3] hover:text-[#16364E] active:translate-y-[1px] active:scale-[0.97] disabled:opacity-50 select-none`;

  const clearClass = `flex ${keyHeight} touch-manipulation items-center justify-center rounded-xl border border-[#D95826]/35 bg-[#FBECE5] font-mono ${
    compact ? 'text-[14px]' : 'text-[15px]'
  } font-bold text-[#B84316] shadow-[0_1px_0_rgba(184,67,22,0.08)] transition-all duration-100 hover:border-[#B84316]/65 hover:bg-[#F7DFD3] active:translate-y-[1px] active:scale-[0.97] disabled:opacity-50 select-none`;

  const equalsClass = `col-span-2 flex ${keyHeight} touch-manipulation items-center justify-center rounded-xl border border-[#1E534E] bg-[#225D58] font-mono ${
    compact ? 'text-[18px]' : 'text-[20px]'
  } font-bold text-[#FBF7F0] shadow-[0_1px_0_rgba(22,54,78,0.16)] transition-all duration-100 hover:bg-[#194A46] active:translate-y-[1px] active:scale-[0.98] disabled:opacity-50 select-none`;

  const symbolClass = `flex ${
    compact ? 'min-h-[32px]' : 'min-h-[36px] sm:min-h-[38px]'
  } flex-1 touch-manipulation items-center justify-center rounded-lg border border-[#CBBCA4] bg-[#FBF7F0] px-2 font-mono text-[13px] font-bold text-[#225D58] transition-all duration-100 hover:border-[#225D58] hover:bg-[#E4EFEA] active:translate-y-[1px] disabled:opacity-50 select-none`;

  const renderDigit = (digit: string) => (
    <button
      key={digit}
      type="button"
      disabled={disabled}
      data-testid={`math-key-${digit}`}
      onClick={() => onAction({ type: 'insert', token: digit })}
      className={digitClass}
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
      className={opClass}
    >
      {formatKeyLabel(token)}
    </button>
  );

  return (
    <div
      role="group"
      aria-label="Calculator and unit keypad"
      data-testid="math-keypad"
      className={`rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/90 ${
        compact ? 'space-y-1 p-1.5' : 'space-y-1.5 p-2 sm:p-2.5'
      }`}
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
              className={symbolClass}
            >
              {formatKeyLabel(sym)}
            </button>
          ))}
        </div>
      )}

      {/* Standard 4-Column Calculator Layout: C / ⌫ / % / ÷, then 7-8-9 ×, 4-5-6 −, 1-2-3 +, 0 . = */}
      <div className={`grid grid-cols-4 ${compact ? 'gap-1' : 'gap-1.5'}`}>
        <button
          type="button"
          disabled={disabled}
          aria-label="Clear answer"
          data-testid="math-key-clear"
          onClick={() => onAction({ type: 'clear' })}
          className={clearClass}
        >
          C
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label="Backspace"
          data-testid="math-key-backspace"
          onClick={() => onAction({ type: 'backspace' })}
          className={utilityClass}
        >
          <Delete className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label="Percent"
          data-testid="math-key-pct"
          onClick={() => onAction({ type: 'insert', token: '%' })}
          className={utilityClass}
        >
          %
        </button>
        {renderOperator('÷', 'Divide or fraction', 'div')}

        {renderDigit('7')}
        {renderDigit('8')}
        {renderDigit('9')}
        {renderOperator('×', 'Multiply', 'mul')}

        {renderDigit('4')}
        {renderDigit('5')}
        {renderDigit('6')}
        {renderOperator('-', 'Minus or negative', 'minus')}

        {renderDigit('1')}
        {renderDigit('2')}
        {renderDigit('3')}
        {renderOperator('+', 'Plus', 'plus')}

        {renderDigit('0')}
        <button
          type="button"
          disabled={disabled}
          aria-label="Decimal point"
          data-testid="math-key-dot"
          onClick={() => onAction({ type: 'insert', token: '.' })}
          className={digitClass}
        >
          .
        </button>
        <button
          type="button"
          disabled={disabled}
          aria-label="Calculate expression"
          data-testid="math-key-equals"
          onClick={() => onAction({ type: 'evaluate' })}
          className={equalsClass}
        >
          =
        </button>
      </div>

      {!hideUnits && unitOptions.length > 0 && (
        <div
          data-testid="math-keypad-units"
          className="flex items-center gap-1.5 border-t border-[#DFD4C2] pt-1.5"
        >
          <span className="shrink-0 pr-0.5 font-mono text-[11px] font-semibold text-[#476072]">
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
                  className={`flex min-h-[38px] touch-manipulation items-center justify-center truncate rounded-lg border px-1.5 font-mono text-[12px] font-bold transition-all duration-100 active:translate-y-[1px] disabled:opacity-50 select-none sm:text-[13px] ${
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
