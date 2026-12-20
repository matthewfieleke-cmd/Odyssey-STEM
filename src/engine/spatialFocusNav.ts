/**
 * Pure, zero-DOM Spatial Focus Navigation Math for Amazon Fire TV Remote,
 * Amazon Luna Controller, Xbox Wireless Controller, and Keyboard D-Pad UI Navigation.
 *
 * Implements Android TV Leanback-style directional candidate scoring so every 2D lesson,
 * quiz option list, MathKeypad grid, modal sheet, and interactive simulation slider
 * can be operated smoothly from a couch with zero mouse cursor required.
 */

export type SpatialDirection = 'up' | 'down' | 'left' | 'right';

export interface SpatialRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface SpatialCandidate<T = unknown> {
  id: T;
  rect: SpatialRect;
}

function centerX(r: SpatialRect): number {
  return (r.left + r.right) * 0.5;
}

function centerY(r: SpatialRect): number {
  return (r.top + r.bottom) * 0.5;
}

function overlapSpan(aMin: number, aMax: number, bMin: number, bMax: number): number {
  return Math.max(0, Math.min(aMax, bMax) - Math.max(aMin, bMin));
}

/**
 * Selects the best next focusable control in `direction` starting from `currentRect`.
 * Returns `null` if no candidate lies in that cardinal direction.
 */
export function findNextSpatialFocusTarget<T>(
  currentRect: SpatialRect,
  candidates: readonly SpatialCandidate<T>[],
  direction: SpatialDirection
): T | null {
  const curCx = centerX(currentRect);
  const curCy = centerY(currentRect);

  let bestId: T | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const cand of candidates) {
    const r = cand.rect;
    if (r.width <= 0 || r.height <= 0) continue;

    const candCx = centerX(r);
    const candCy = centerY(r);
    const dx = candCx - curCx;
    const dy = candCy - curCy;

    let primaryDist = 0;
    let secondaryDist = 0;
    let orthoOverlap = 0;

    if (direction === 'right') {
      if (dx <= 2 || r.right <= currentRect.right + 1) continue;
      primaryDist = Math.max(0, r.left - currentRect.right) + dx * 0.35;
      secondaryDist = Math.abs(dy);
      orthoOverlap = overlapSpan(currentRect.top, currentRect.bottom, r.top, r.bottom);
    } else if (direction === 'left') {
      if (dx >= -2 || r.left >= currentRect.left - 1) continue;
      primaryDist = Math.max(0, currentRect.left - r.right) + Math.abs(dx) * 0.35;
      secondaryDist = Math.abs(dy);
      orthoOverlap = overlapSpan(currentRect.top, currentRect.bottom, r.top, r.bottom);
    } else if (direction === 'down') {
      if (dy <= 2 || r.bottom <= currentRect.bottom + 1) continue;
      primaryDist = Math.max(0, r.top - currentRect.bottom) + dy * 0.35;
      secondaryDist = Math.abs(dx);
      orthoOverlap = overlapSpan(currentRect.left, currentRect.right, r.left, r.right);
    } else {
      // 'up'
      if (dy >= -2 || r.top >= currentRect.top - 1) continue;
      primaryDist = Math.max(0, currentRect.top - r.bottom) + Math.abs(dy) * 0.35;
      secondaryDist = Math.abs(dx);
      orthoOverlap = overlapSpan(currentRect.left, currentRect.right, r.left, r.right);
    }

    // Strongly favor candidates sharing the same visual row/column band (Leanback feel)
    const secondaryWeight = orthoOverlap > 4 ? 1.05 : 2.6;
    const bandPenalty = orthoOverlap > 4 ? 0 : 48;
    const score = primaryDist + secondaryDist * secondaryWeight + bandPenalty;

    if (score < bestScore) {
      bestScore = score;
      bestId = cand.id;
    }
  }

  return bestId;
}

/**
 * Computes the next numeric value when stepping an `<input type="range">` via D-Pad or Stick.
 */
export function computeSliderStepValue(params: {
  value: number;
  min: number;
  max: number;
  step?: string | number | null;
  deltaSign: -1 | 1;
}): number {
  const min = Number.isFinite(params.min) ? params.min : 0;
  const max = Number.isFinite(params.max) && params.max > min ? params.max : min + 100;
  const current = Number.isFinite(params.value) ? params.value : min;
  const span = max - min;

  let stepSize = 1;
  if (params.step === 'any' || params.step == null || params.step === '') {
    stepSize = span / 20;
  } else {
    const parsed = typeof params.step === 'number' ? params.step : Number.parseFloat(params.step);
    stepSize = Number.isFinite(parsed) && parsed > 0 ? parsed : span / 20;
  }

  // If step is ultra-fine relative to range (e.g., 0.01 across 0..100), jump ~5% so TV users don't tap 1000 times
  if (span / stepSize > 40) {
    const coarseSteps = Math.max(1, Math.round(span / 20 / stepSize));
    stepSize = coarseSteps * stepSize;
  }

  const rawNext = current + params.deltaSign * stepSize;
  const clamped = Math.max(min, Math.min(max, rawNext));
  // Round cleanly to avoid floating-point tails like 0.30000000000000004
  return Number(clamped.toFixed(6));
}

const TV_BACK_KEYS = new Set([
  'Escape',
  'BrowserBack',
  'GoBack',
  'XF86Back',
  'AndroidBack',
  'Back',
]);

const TV_SELECT_KEYS = new Set(['Enter', 'Select', 'Accept', 'DPadCenter']);

/**
 * Returns true if a KeyboardEvent key represents a Fire TV Remote / Android TV Back press.
 */
export function isTvBackKey(key: string, isTextEntryFocused = false): boolean {
  if (TV_BACK_KEYS.has(key)) return true;
  if (key === 'Backspace' && !isTextEntryFocused) return true;
  return false;
}

/**
 * Returns true if a KeyboardEvent key represents a Fire TV Remote Select / OK press.
 */
export function isTvSelectKey(key: string): boolean {
  return TV_SELECT_KEYS.has(key);
}

/**
 * Maps standard keyboard / Fire TV Remote arrow keys to a spatial focus direction.
 */
export function mapKeyToSpatialDirection(key: string): SpatialDirection | null {
  switch (key) {
    case 'ArrowUp':
    case 'DPadUp':
    case 'Up':
      return 'up';
    case 'ArrowDown':
    case 'DPadDown':
    case 'Down':
      return 'down';
    case 'ArrowLeft':
    case 'DPadLeft':
    case 'Left':
      return 'left';
    case 'ArrowRight':
    case 'DPadRight':
    case 'Right':
      return 'right';
    default:
      return null;
  }
}

const KNOWN_3D_MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyQ',
  'KeyE',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'ShiftLeft',
  'ShiftRight',
]);

/**
 * Normalizes a DOM KeyboardEvent `(key, code)` pair into a canonical movement code.
 * Crucial on Amazon Fire TV / Android TV WebViews where Bluetooth/IR/CEC remote D-pad
 * KeyEvents often carry `scanCode == 0`, producing `e.code === ""` or `"Unidentified"`
 * while `e.key` is `"ArrowUp"`, `"DPadUp"`, or `"Up"`.
 */
export function resolve3dMovementKeyCode(key: string, code: string): string | null {
  if (code && KNOWN_3D_MOVEMENT_CODES.has(code)) {
    return code;
  }
  switch (key) {
    case 'ArrowUp':
    case 'DPadUp':
    case 'Up':
      return 'ArrowUp';
    case 'ArrowDown':
    case 'DPadDown':
    case 'Down':
      return 'ArrowDown';
    case 'ArrowLeft':
    case 'DPadLeft':
    case 'Left':
      return 'ArrowLeft';
    case 'ArrowRight':
    case 'DPadRight':
    case 'Right':
      return 'ArrowRight';
    case 'w':
    case 'W':
      return 'KeyW';
    case 'a':
    case 'A':
      return 'KeyA';
    case 's':
    case 'S':
      return 'KeyS';
    case 'd':
    case 'D':
      return 'KeyD';
    case 'q':
    case 'Q':
      return 'KeyQ';
    case 'e':
    case 'E':
      return 'KeyE';
    case 'PageUp':
      return 'PageUp';
    case 'PageDown':
      return 'PageDown';
    case 'Shift':
      return 'ShiftLeft';
    default:
      return null;
  }
}

export interface DirectionalRepeatState {
  activeDir: SpatialDirection | null;
  heldMs: number;
  sinceLastFireMs: number;
}

export function createDirectionalRepeatState(): DirectionalRepeatState {
  return { activeDir: null, heldMs: 0, sinceLastFireMs: 0 };
}

/**
 * Smooth console-grade directional repeat cadence (fires on initial press, waits 300ms,
 * then repeats every 115ms while held).
 */
export function stepDirectionalRepeat(
  state: DirectionalRepeatState,
  inputDir: SpatialDirection | null,
  dtMs: number
): { firedDir: SpatialDirection | null; nextState: DirectionalRepeatState } {
  if (!inputDir) {
    return {
      firedDir: null,
      nextState: { activeDir: null, heldMs: 0, sinceLastFireMs: 0 },
    };
  }

  if (state.activeDir !== inputDir) {
    return {
      firedDir: inputDir,
      nextState: { activeDir: inputDir, heldMs: 0, sinceLastFireMs: 0 },
    };
  }

  const heldMs = state.heldMs + dtMs;
  const sinceLastFireMs = state.sinceLastFireMs + dtMs;
  const INITIAL_DELAY_MS = 300;
  const REPEAT_INTERVAL_MS = 115;

  if (heldMs >= INITIAL_DELAY_MS && sinceLastFireMs >= REPEAT_INTERVAL_MS) {
    return {
      firedDir: inputDir,
      nextState: { activeDir: inputDir, heldMs, sinceLastFireMs: 0 },
    };
  }

  return {
    firedDir: null,
    nextState: { activeDir: inputDir, heldMs, sinceLastFireMs },
  };
}
