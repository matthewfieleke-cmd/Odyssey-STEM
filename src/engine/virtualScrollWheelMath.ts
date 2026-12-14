/**
 * Pure Flywheel Kinematics, Discrete Haptic Detent Solver, and 3D Cylindrical
 * Knurl Ridge Projection for Odyssey's Mobile Right-Edge Virtual Haptic Scroll Wheel.
 *
 * Replicates the effortless continuous forward/backward feel of a precision desktop
 * mouse scroll wheel under the right thumb:
 *   • Roll thumb UP (`deltaPxY < 0`)   -> positive forward flight thrust into space
 *   • Roll thumb DOWN (`deltaPxY > 0`) -> negative reverse flight thrust out of space
 *   • Flick & release                  -> silky exponential flywheel momentum coasting
 *   • Touch while spinning             -> instant catch-to-brake tactile stop
 *   • Discrete angular detents         -> crisp haptic & machined click ticks
 */

import { clamp } from './spatialRoomMath';

export const WHEEL_DRUM_RADIUS_PX = 64;
export const WHEEL_DETENT_STEP_RAD = 0.2094395; // π / 15 -> 30 detents per full revolution (~13.4px thumb travel per tick)
export const WHEEL_MAX_OMEGA_RAD_S = 28;
export const WHEEL_FRICTION_LAMBDA = 2.65;
export const WHEEL_STOP_EPSILON_RAD_S = 0.08;
export const WHEEL_THRUST_UNITS_PER_RAD = 440;

/**
 * Calibrated thrust scale & brisk stopping damping for 3D on-foot character walking
 * (Great Hall & Subject Chambers), converting pixel-flight thrust units (440/rad) into
 * natural meter-scale walking units (~0.96 units per 64px thumb stroke ≈ 2.2m walk,
 * ~0.28m for an 8px micro-nudge) with prompt stop on thumb release.
 */
export const WALKING_WHEEL_THRUST_SCALE = 1 / 560;
export const WALKING_WHEEL_FRICTION_LAMBDA = 12.0;
export const WALKING_WHEEL_RELEASE_CUTOFF_RAD_S = 8.5;
export const WALKING_WHEEL_MAX_COAST_OMEGA_RAD_S = 10.0;

export interface VirtualWheelModeOptions {
  /** True when driving on-foot 3D character locomotion rather than cosmic card flight. */
  walkingMode?: boolean;
}

export interface VirtualScrollWheelState {
  /** Cumulative angular rotation of the wheel drum (radians). Positive = rolled upward/forward. */
  angleRad: number;
  /** Live angular velocity (rad/s). */
  omegaRadPerSec: number;
  /** True while the user's thumb is actively holding/dragging the wheel. */
  isDragging: boolean;
  /** Integer detent slot index `Math.floor(angleRad / WHEEL_DETENT_STEP_RAD)` for tick detection. */
  lastDetentIndex: number;
  /** Normalized visual activity [0..1] for subtle rim sheen illumination. */
  glowEnergy01: number;
}

export interface VirtualWheelStepOutput {
  /** Signed 3D camera thrust units emitted during this step (>0 forward, <0 backward). */
  thrustUnits: number;
  /** Number of discrete haptic detent notches crossed during this step (0..6). */
  detentTicks: number;
  /** Normalized angular speed [0..1] for scaling haptic/audio tick crispness. */
  speedNorm01: number;
  /** True if the wheel is still spinning or glowing and needs another animation frame. */
  isActive: boolean;
}

export interface ProjectedWheelKnurlRidge {
  id: number;
  /** Normalized vertical position along the visible drum face [0..1] (0 = top rim, 1 = bottom rim). */
  yNorm01: number;
  /** Foreshortened visual thickness/prominence [0..1] (`cos(theta)`: 1 at center equator, 0 at top/bottom poles). */
  foreshorten01: number;
  /** Specular highlight intensity [0..1] peaking just above the drum equator. */
  specular01: number;
  /** True every 5th ridge for a subtle major machined index groove. */
  isMajorGroove: boolean;
}

export function createVirtualScrollWheelState(): VirtualScrollWheelState {
  return {
    angleRad: 0,
    omegaRadPerSec: 0,
    isDragging: false,
    lastDetentIndex: 0,
    glowEnergy01: 0,
  };
}

/**
 * Engages thumb contact on the wheel. If the flywheel was coasting rapidly,
 * brakes it immediately and reports `caughtFastSpin = true` for a cushioned tactile catch pulse.
 */
export function grabVirtualScrollWheel(
  state: VirtualScrollWheelState
): { caughtFastSpin: boolean; previousSpeedRadS: number } {
  const previousSpeedRadS = Math.abs(state.omegaRadPerSec);
  const caughtFastSpin = !state.isDragging && previousSpeedRadS > 3.2;
  state.isDragging = true;
  state.omegaRadPerSec = 0;
  state.glowEnergy01 = Math.max(state.glowEnergy01, 0.72);
  return { caughtFastSpin, previousSpeedRadS };
}

function consumeDetentCrossings(state: VirtualScrollWheelState): number {
  const nextIdx = Math.floor(state.angleRad / WHEEL_DETENT_STEP_RAD);
  const crossed = Math.abs(nextIdx - state.lastDetentIndex);
  state.lastDetentIndex = nextIdx;
  return Math.min(6, crossed);
}

/**
 * Applies a vertical thumb drag increment (`deltaPxY`: negative = thumb moves UP = forward flight;
 * positive = thumb moves DOWN = reverse flight).
 */
export function dragVirtualScrollWheel(
  state: VirtualScrollWheelState,
  deltaPxY: number,
  dtSec: number,
  options?: VirtualWheelModeOptions
): VirtualWheelStepOutput {
  if (!state.isDragging) {
    state.isDragging = true;
  }
  const safeDt = clamp(dtSec || 0.016, 0.004, 0.08);
  // Rolling thumb UP (deltaPxY < 0) rotates wheel positively -> forward thrust (> 0)
  const dAngle = -deltaPxY / WHEEL_DRUM_RADIUS_PX;
  state.angleRad += dAngle;

  const instOmega = clamp(
    dAngle / safeDt,
    -WHEEL_MAX_OMEGA_RAD_S,
    WHEEL_MAX_OMEGA_RAD_S
  );
  // Smooth velocity estimation so flick-release feels solid and never jittery
  state.omegaRadPerSec = state.omegaRadPerSec * 0.36 + instOmega * 0.64;

  const detentTicks = consumeDetentCrossings(state);
  const speedNorm01 = clamp(Math.abs(state.omegaRadPerSec) / 16, 0, 1);
  state.glowEnergy01 = clamp(0.68 + speedNorm01 * 0.32, 0, 1);

  const rawThrust = clamp(
    dAngle * WHEEL_THRUST_UNITS_PER_RAD,
    -640,
    640
  );
  const thrustUnits = options?.walkingMode
    ? rawThrust * WALKING_WHEEL_THRUST_SCALE
    : rawThrust;

  return {
    thrustUnits,
    detentTicks,
    speedNorm01,
    isActive: true,
  };
}

/**
 * Releases thumb contact, letting the wheel coast smoothly on flywheel inertia if flicked.
 */
export function releaseVirtualScrollWheel(
  state: VirtualScrollWheelState,
  options?: VirtualWheelModeOptions
): void {
  state.isDragging = false;
  const cutoff = options?.walkingMode
    ? WALKING_WHEEL_RELEASE_CUTOFF_RAD_S
    : 0.85;
  if (Math.abs(state.omegaRadPerSec) < cutoff) {
    state.omegaRadPerSec = 0;
  } else {
    const maxOmega = options?.walkingMode
      ? WALKING_WHEEL_MAX_COAST_OMEGA_RAD_S
      : WHEEL_MAX_OMEGA_RAD_S;
    state.omegaRadPerSec = clamp(state.omegaRadPerSec, -maxOmega, maxOmega);
  }
}

/**
 * Advances free-coasting flywheel momentum when not actively dragged, emitting continuous
 * damped camera thrust and decelerating haptic detent ticks until settling cleanly to rest.
 */
export function stepVirtualScrollWheel(
  state: VirtualScrollWheelState,
  dtSec: number,
  options?: VirtualWheelModeOptions
): VirtualWheelStepOutput {
  const dt = clamp(dtSec || 0.016, 0.001, 0.064);

  if (state.isDragging) {
    // Decay residual omega if thumb is held stationary on the wheel
    state.omegaRadPerSec *= Math.exp(-14 * dt);
    const speedNorm01 = clamp(Math.abs(state.omegaRadPerSec) / 16, 0, 1);
    return {
      thrustUnits: 0,
      detentTicks: 0,
      speedNorm01,
      isActive: true,
    };
  }

  if (Math.abs(state.omegaRadPerSec) <= WHEEL_STOP_EPSILON_RAD_S) {
    state.omegaRadPerSec = 0;
    state.glowEnergy01 *= Math.exp(-5.5 * dt);
    if (state.glowEnergy01 < 0.01) state.glowEnergy01 = 0;
    return {
      thrustUnits: 0,
      detentTicks: 0,
      speedNorm01: 0,
      isActive: state.glowEnergy01 > 0,
    };
  }

  const frictionLambda = options?.walkingMode
    ? WALKING_WHEEL_FRICTION_LAMBDA
    : WHEEL_FRICTION_LAMBDA;
  const decay = Math.exp(-frictionLambda * dt);
  const nextOmega = state.omegaRadPerSec * decay;
  const avgOmega = (state.omegaRadPerSec + nextOmega) * 0.5;
  const dAngle = avgOmega * dt;

  state.angleRad += dAngle;
  state.omegaRadPerSec =
    Math.abs(nextOmega) <= WHEEL_STOP_EPSILON_RAD_S ? 0 : nextOmega;

  const detentTicks = consumeDetentCrossings(state);
  const speedNorm01 = clamp(Math.abs(state.omegaRadPerSec) / 16, 0, 1);
  state.glowEnergy01 = clamp(0.28 + speedNorm01 * 0.72, 0, 1);

  const rawThrust = clamp(
    dAngle * WHEEL_THRUST_UNITS_PER_RAD * 0.92,
    -580,
    580
  );
  const thrustUnits = options?.walkingMode
    ? rawThrust * WALKING_WHEEL_THRUST_SCALE
    : rawThrust;

  return {
    thrustUnits,
    detentTicks,
    speedNorm01,
    isActive:
      Math.abs(state.omegaRadPerSec) > 0 || state.glowEnergy01 > 0.01,
  };
}

/**
 * Projects 3D cylindrical knurl ridges onto the front-facing [-π/2 .. +π/2] arc of the thumb wheel.
 * Rolling upward (`angleRad` increasing) moves ridges smoothly toward the top rim (`yNorm01 -> 0`)
 * with true `sin(theta)` cylindrical spacing and `cos(theta)` edge foreshortening.
 */
export function projectVirtualWheelRidges(
  angleRad: number,
  totalDrumRidges = 28
): ProjectedWheelKnurlRidge[] {
  const safeCount = Math.max(12, totalDrumRidges);
  const step = (Math.PI * 2) / safeCount;
  const wrappedBase = ((angleRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const ridges: ProjectedWheelKnurlRidge[] = [];

  for (let i = 0; i < safeCount; i++) {
    // theta = 0 at drum equator; negative = upper half; positive = lower half.
    // Increasing angleRad shifts ridges upward (theta decreases).
    let theta = i * step - wrappedBase;
    while (theta > Math.PI) theta -= Math.PI * 2;
    while (theta < -Math.PI) theta += Math.PI * 2;

    if (theta <= -Math.PI * 0.485 || theta >= Math.PI * 0.485) {
      continue;
    }

    const yNorm01 = (1 + Math.sin(theta)) * 0.5;
    const foreshorten01 = Math.max(0, Math.cos(theta));
    // Subtle overhead instrument light peaking slightly above center (theta ≈ -0.24 rad)
    const specDelta = theta + 0.24;
    const specular01 = Math.exp(-specDelta * specDelta * 5.2) * foreshorten01;

    ridges.push({
      id: i,
      yNorm01: Number(yNorm01.toFixed(4)),
      foreshorten01: Number(foreshorten01.toFixed(4)),
      specular01: Number(specular01.toFixed(4)),
      isMajorGroove: i % 5 === 0,
    });
  }

  ridges.sort((a, b) => a.yNorm01 - b.yNorm01);
  return ridges;
}
