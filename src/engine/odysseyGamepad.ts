/**
 * Pure, zero-DOM Dual-Stick Gamepad Sampler for Amazon Luna, Xbox Wireless, and Standard W3C
 * Gamepads across Desktop, Tablet, and Amazon Fire TV.
 *
 * Standard W3C Mapping (used by Amazon Luna Controller & Xbox One / Series X|S on Fire TV & Web):
 *   • Left Stick (`axes[0]`, `axes[1]`): 360° camera-relative movement (`moveRight`, `moveForward`)
 *   • Right Stick (`axes[2]`, `axes[3]`): 360° camera yaw & vertical pitch (`lookRight`, `lookUp`),
 *     or 3D Subtopic Monolith Quaternion Spin while holding `LT` (btn 6) or `X` (btn 2)
 *   • Sprint Boost: `L3` (btn 10), `LB` (btn 4), `RB` (btn 5), or `RT` (btn 7)
 *   • `A` (btn 0): Start Odyssey / Auto-Glide Aimed Portal / Conjure Sigil / Dive into Focused Card
 *   • `B` (btn 1): Return to Great Hall / Exit
 *   • `X` (btn 2): Hold to Spin Focused 3D Card with Right Stick
 *   • `Y` (btn 3) or `Menu/Start` (btn 9): Toggle Bottom Controls Dock
 *   • `D-Pad Left / Right` (btn 14 / 15): Cycle Focus Across Conjured 3D Subtopic Monoliths
 *   • `D-Pad Up / Down` (btn 12 / 13): Secondary forward/back step support for Fire TV remotes
 */

export interface GamepadButtonLike {
  readonly pressed: boolean;
  readonly value?: number;
}

export interface GamepadLike {
  readonly connected?: boolean;
  readonly id?: string;
  readonly mapping?: string;
  readonly axes: readonly number[];
  readonly buttons: readonly GamepadButtonLike[];
}

export interface OdysseyGamepadButtonTracker {
  a: boolean;
  b: boolean;
  x: boolean;
  y: boolean;
  start: boolean;
  dpadUp: boolean;
  dpadDown: boolean;
  dpadLeft: boolean;
  dpadRight: boolean;
}

export interface OdysseyGamepadSample {
  connected: boolean;
  controllerLabel: 'Luna' | 'Xbox' | 'Gamepad' | null;
  /** Left Stick X (`-1` left .. `+1` right), radial-deadzoned & response-curved */
  moveRight: number;
  /** Left Stick Forward (`-1` backward .. `+1` forward; inverted from raw `-Y` up) */
  moveForward: number;
  /** Right Stick X (`-1` look left .. `+1` look right) */
  lookRight: number;
  /** Right Stick Up (`-1` look down .. `+1` look up; inverted from raw `-Y` up) */
  lookUp: number;
  /** Held sprint boost (`L3`, `LB`, `RB`, or `RT`) */
  sprintHeld: boolean;
  /** Held 3D card-spin modifier (`LT` or `X`) */
  cardSpinHeld: boolean;
  /** Edge-triggered single-frame button presses (`true` only on the press frame) */
  justPressed: OdysseyGamepadButtonTracker;
  /** Updated held button state to pass into the next frame's `sampleOdysseyGamepad` call */
  tracker: OdysseyGamepadButtonTracker;
}

export const STICK_RADIAL_DEADZONE = 0.16;

export function createOdysseyGamepadTracker(): OdysseyGamepadButtonTracker {
  return {
    a: false,
    b: false,
    x: false,
    y: false,
    start: false,
    dpadUp: false,
    dpadDown: false,
    dpadLeft: false,
    dpadRight: false,
  };
}

/**
 * Applies a smooth radial deadzone with a blended linear + cubic precision response curve
 * so subtle stick deflections allow delicate aiming/walking while full deflection hits `1.0`.
 */
export function applyRadialStickDeadzone(
  rawX: number,
  rawY: number,
  deadzone = STICK_RADIAL_DEADZONE
): { x: number; y: number; magnitude: number } {
  const x = Number.isFinite(rawX) ? rawX : 0;
  const y = Number.isFinite(rawY) ? rawY : 0;
  const mag = Math.hypot(x, y);
  if (mag <= deadzone) {
    return { x: 0, y: 0, magnitude: 0 };
  }
  const clampedMag = Math.min(1, mag);
  const norm = (clampedMag - deadzone) / Math.max(1e-5, 1 - deadzone);
  // Blended linear (65%) + cubic (35%) Tears-of-the-Kingdom stick response curve
  const curved = norm * 0.65 + norm * norm * norm * 0.35;
  const scale = curved / mag;
  return {
    x: Math.max(-1, Math.min(1, x * scale)),
    y: Math.max(-1, Math.min(1, y * scale)),
    magnitude: curved,
  };
}

function isBtnDown(buttons: readonly GamepadButtonLike[], index: number, threshold = 0.45): boolean {
  const b = buttons[index];
  if (!b) return false;
  if (b.pressed) return true;
  return typeof b.value === 'number' && b.value >= threshold;
}

function classifyControllerLabel(id: string | undefined): 'Luna' | 'Xbox' | 'Gamepad' {
  if (!id) return 'Gamepad';
  if (/luna/i.test(id)) return 'Luna';
  if (/xbox|xinput|microsoft/i.test(id)) return 'Xbox';
  return 'Gamepad';
}

/**
 * Samples the active dual-stick gamepad (prioritizing standard-mapped Luna / Xbox controllers
 * when multiple HID devices are enumerated on Fire TV or desktop).
 */
export function sampleOdysseyGamepad(
  gamepads: ReadonlyArray<GamepadLike | null | undefined> | null | undefined,
  prevTracker: OdysseyGamepadButtonTracker
): OdysseyGamepadSample {
  if (!gamepads || gamepads.length === 0) {
    const empty = createOdysseyGamepadTracker();
    return {
      connected: false,
      controllerLabel: null,
      moveRight: 0,
      moveForward: 0,
      lookRight: 0,
      lookUp: 0,
      sprintHeld: false,
      cardSpinHeld: false,
      justPressed: empty,
      tracker: empty,
    };
  }

  let chosen: GamepadLike | null = null;
  let bestScore = -1;
  for (let i = 0; i < gamepads.length; i++) {
    const pad = gamepads[i];
    if (!pad || pad.connected === false) continue;
    let score = 1;
    if (pad.mapping === 'standard') score += 4;
    if (pad.id && /luna|xbox|xinput/i.test(pad.id)) score += 6;
    if (pad.axes.length >= 4) score += 2;
    if (score > bestScore) {
      bestScore = score;
      chosen = pad;
    }
  }

  if (!chosen) {
    const empty = createOdysseyGamepadTracker();
    return {
      connected: false,
      controllerLabel: null,
      moveRight: 0,
      moveForward: 0,
      lookRight: 0,
      lookUp: 0,
      sprintHeld: false,
      cardSpinHeld: false,
      justPressed: empty,
      tracker: empty,
    };
  }

  const leftStick = applyRadialStickDeadzone(chosen.axes[0] ?? 0, chosen.axes[1] ?? 0);
  const rightStick = applyRadialStickDeadzone(chosen.axes[2] ?? 0, chosen.axes[3] ?? 0);

  const btns = chosen.buttons ?? [];
  const aDown = isBtnDown(btns, 0);
  const bDown = isBtnDown(btns, 1);
  const xDown = isBtnDown(btns, 2);
  const yDown = isBtnDown(btns, 3);
  const lbDown = isBtnDown(btns, 4);
  const rbDown = isBtnDown(btns, 5);
  const ltDown = isBtnDown(btns, 6, 0.35);
  const rtDown = isBtnDown(btns, 7, 0.35);
  const startDown = isBtnDown(btns, 9);
  const l3Down = isBtnDown(btns, 10);
  const dpadUpDown = isBtnDown(btns, 12);
  const dpadDownDown = isBtnDown(btns, 13);
  const dpadLeftDown = isBtnDown(btns, 14);
  const dpadRightDown = isBtnDown(btns, 15);

  const dpadForward = (dpadUpDown ? 1 : 0) - (dpadDownDown ? 1 : 0);
  const moveRight = leftStick.x;
  const moveForward = Math.max(-1, Math.min(1, -leftStick.y + dpadForward * 0.85));

  const nextTracker: OdysseyGamepadButtonTracker = {
    a: aDown,
    b: bDown,
    x: xDown,
    y: yDown,
    start: startDown,
    dpadUp: dpadUpDown,
    dpadDown: dpadDownDown,
    dpadLeft: dpadLeftDown,
    dpadRight: dpadRightDown,
  };

  const justPressed: OdysseyGamepadButtonTracker = {
    a: aDown && !prevTracker.a,
    b: bDown && !prevTracker.b,
    x: xDown && !prevTracker.x,
    y: yDown && !prevTracker.y,
    start: startDown && !prevTracker.start,
    dpadUp: dpadUpDown && !prevTracker.dpadUp,
    dpadDown: dpadDownDown && !prevTracker.dpadDown,
    dpadLeft: dpadLeftDown && !prevTracker.dpadLeft,
    dpadRight: dpadRightDown && !prevTracker.dpadRight,
  };

  return {
    connected: true,
    controllerLabel: classifyControllerLabel(chosen.id),
    moveRight,
    moveForward,
    lookRight: rightStick.x,
    lookUp: -rightStick.y,
    sprintHeld: l3Down || lbDown || rbDown || rtDown,
    cardSpinHeld: ltDown || xDown,
    justPressed,
    tracker: nextTracker,
  };
}
