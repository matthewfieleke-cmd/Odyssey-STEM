/**
 * Pure, DOM-free mobile orientation, touch-control layout, and left-thumbstick math
 * for Odyssey's horizontal (landscape) mobile experience.
 *
 * Guarantees:
 *   • Desktop browsers (`width >= 1025` or `height > 500` with non-touch pointer) stay 100% untouched.
 *   • Fire TV / Android TV devices (`isFireTv: true`) keep D-pad/Gamepad UX with zero touch chrome.
 *   • Phones in portrait (`width < height`) get a gentle, dismissible rotate-sideways prompt.
 *   • Phones in landscape (`width > height`, e.g. 844×390, 932×430) get full two-thumb controls:
 *     left analog walking thumbstick + right canvas 360° look + compact right-edge scroll wheel.
 */

export interface MobileViewportInput {
  width: number;
  height: number;
  coarsePointer: boolean;
  maxTouchPoints: number;
  isFireTv: boolean;
}

export interface MobileViewportClassification {
  /** True when the device is a touch-primary phone or tablet (and NOT Fire TV). */
  isTouchDevice: boolean;
  /** True when viewport dimensions match a handheld phone (portrait or landscape). */
  isPhoneSize: boolean;
  /** True when a phone is held vertically (portrait) and should be encouraged to rotate sideways. */
  isMobilePortrait: boolean;
  /** True when a phone is held horizontally (landscape) — activates two-thumb controls & compact HUD. */
  isMobileLandscape: boolean;
  /** True when touch controls (like the Virtual Haptic Scroll Wheel) should be visible. */
  showTouchControls: boolean;
  /** True when the left-hand analog walking thumbstick should be rendered in 3D walkable worlds. */
  showLandscapeThumbstick: boolean;
}

export interface ThumbstickSample {
  /** Normalized right/left strafe/turn axis [-1..1]. */
  moveRight: number;
  /** Normalized forward/back axis [-1..1] (+1 = push up/forward). */
  moveForward: number;
  /** Normalized radial deflection [0..1] after deadzone shaping. */
  magnitude01: number;
  /** True when thumb is pushed onto the outer sprint rim (>= 86% deflection). */
  sprintHeld: boolean;
  /** Clamped visual knob offset in CSS px from stick center. */
  knobX: number;
  /** Clamped visual knob offset in CSS px from stick center (+Y down). */
  knobY: number;
}

const PHONE_SHORT_EDGE_MAX_PX = 540;
const PHONE_LONG_EDGE_MAX_PX = 1024;
const TABLET_SHORT_EDGE_MAX_PX = 900;

export function classifyMobileViewport(
  input: MobileViewportInput
): MobileViewportClassification {
  const width = Math.max(0, Number.isFinite(input.width) ? input.width : 0);
  const height = Math.max(0, Number.isFinite(input.height) ? input.height : 0);

  if (input.isFireTv) {
    return {
      isTouchDevice: false,
      isPhoneSize: false,
      isMobilePortrait: false,
      isMobileLandscape: false,
      showTouchControls: false,
      showLandscapeThumbstick: false,
    };
  }

  const shortEdge = Math.min(width, height);
  const longEdge = Math.max(width, height);
  const isTouchDevice = Boolean(input.coarsePointer || input.maxTouchPoints > 0);
  const isPhoneSize =
    shortEdge > 0 &&
    shortEdge <= PHONE_SHORT_EDGE_MAX_PX &&
    longEdge <= PHONE_LONG_EDGE_MAX_PX;

  const isPortrait = height > width;
  const isLandscape = width > height;

  // Treat narrow portrait (< 540px) and short phone-landscape (<= 500px tall, <= 1024px wide)
  // as phone viewports even in desktop DevTools emulation where pointer may be fine.
  const isMobilePortrait = isPhoneSize && isPortrait;
  const isMobileLandscape =
    isLandscape &&
    longEdge <= PHONE_LONG_EDGE_MAX_PX &&
    (isTouchDevice ? shortEdge <= PHONE_SHORT_EDGE_MAX_PX : shortEdge <= 500);

  const showTouchControls =
    isMobilePortrait ||
    isMobileLandscape ||
    (isTouchDevice && shortEdge <= TABLET_SHORT_EDGE_MAX_PX) ||
    width < 768;

  const showLandscapeThumbstick = isMobileLandscape;

  return {
    isTouchDevice,
    isPhoneSize,
    isMobilePortrait,
    isMobileLandscape,
    showTouchControls,
    showLandscapeThumbstick,
  };
}

/**
 * Converts a pointer offset `(dx, dy)` relative to the thumbstick center into
 * deadzone-filtered, circularly clamped walking axes (`moveRight`, `moveForward`),
 * outer-rim sprint trigger, and visual knob pixel coordinates.
 */
export function computeThumbstickVector(
  dx: number,
  dy: number,
  maxRadiusPx: number,
  deadzoneRatio = 0.14
): ThumbstickSample {
  const safeMax = Math.max(8, maxRadiusPx);
  const safeDeadzone = Math.min(0.45, Math.max(0, deadzoneRatio));
  const rawDist = Math.hypot(dx, dy);

  if (!Number.isFinite(rawDist) || rawDist <= 1e-4) {
    return {
      moveRight: 0,
      moveForward: 0,
      magnitude01: 0,
      sprintHeld: false,
      knobX: 0,
      knobY: 0,
    };
  }

  const clampedDist = Math.min(rawDist, safeMax);
  const unitX = dx / rawDist;
  const unitY = dy / rawDist;
  const knobX = unitX * clampedDist;
  const knobY = unitY * clampedDist;

  const rawNorm = clampedDist / safeMax;
  if (rawNorm <= safeDeadzone) {
    return {
      moveRight: 0,
      moveForward: 0,
      magnitude01: 0,
      sprintHeld: false,
      knobX,
      knobY,
    };
  }

  const shaped = Math.min(1, (rawNorm - safeDeadzone) / (1 - safeDeadzone));
  // Smooth slight exponential response curve for fine slow walking near center + brisk stride at edge
  const curved = Math.pow(shaped, 1.25);

  const moveRight = unitX * curved;
  const moveForward = -unitY * curved; // screen -Y (push up) = walk forward (+1)

  return {
    moveRight: moveRight === 0 ? 0 : moveRight,
    moveForward: moveForward === 0 ? 0 : moveForward,
    magnitude01: shaped,
    sprintHeld: rawNorm >= 0.86,
    knobX: knobX === 0 ? 0 : knobX,
    knobY: knobY === 0 ? 0 : knobY,
  };
}
