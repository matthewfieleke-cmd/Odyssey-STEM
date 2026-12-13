/**
 * Pure 3D Hydrostatic Rigid-Body ("Stone Sphere on Water") Spin Physics Engine
 * for Odyssey's Volumetric Subtopic & Lesson Monolith Cards.
 *
 * Design Invariants:
 *   1. Locked Center of Mass: Cards NEVER translate in X or Y; all pointer input maps
 *      purely to 3D orientation (`Quat`) and 3D angular velocity (`Vec3Spin`) around
 *      each card's fixed center of mass.
 *   2. Gimbal-Lock-Free Virtual Arcball + Off-Center Corner Torque (`p × F`):
 *      Dragging across the center rolls the monolith purely along the swipe axis;
 *      swiping near a corner applies an off-center lever arm that induces natural 3D
 *      tilt/roll wobble.
 *   3. Kugel-Fountain Hydrostatic Inertia & Momentum Clash:
 *      Modeled after a massive polished granite sphere floating on a thin film of
 *      pressurized water — stiction-free laminar glide, compounding velocity when
 *      pumped repeatedly in the same direction, and tangible frictional resistance
 *      (`slipIntensity`) when braking or swiping against an active spin.
 *   4. Smooth Upright Magnetic Settle:
 *      Once a free spin coasts down to very low angular velocity, a critically damped
 *      geodesic quaternion spring guides the monolith gently back to its readable
 *      front-facing orientation with zero snap or bounce.
 */

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface Vec3Spin {
  x: number;
  y: number;
  z: number;
}

export interface CardSpinBodyState {
  /** Unit quaternion representing 3D spin around center of mass (identity at rest). */
  q: Quat;
  /** World/viewer-space angular velocity vector (rad/s). */
  omega: Vec3Spin;
  /** Smoothed pointer velocity (px/s) while grabbed. */
  fingerVelX: number;
  fingerVelY: number;
  /** True while an active pointer owns this card. */
  isGrabbed: boolean;
  /** Smoothly damped sightline depth clearance [0..1] (zero X/Y shift). */
  grabLift: number;
  /** Instantaneous opposing-momentum resistance [0..1] for haptics & water-shear audio. */
  slipIntensity: number;
  /** Normalized high-speed overdrive level [0..1] driving prismatic halo & Odie celebration. */
  overdrive: number;
  /** Normalized kinetic spin energy [0..1] for rim luminosity & golden-path ripples. */
  spinEnergy: number;
  /** Continuous phase accumulator (radians) for rhythmic Odie head-bobbing & sheen sweep. */
  cumulativeSpinRad: number;
  /** Specular sheen sweep angle (degrees) across front/rear glass & beveled walls. */
  sheenAngleDeg: number;
  /** True if card was spinning fast when pointer went down (turns quick tap into a brake!). */
  wasFastAtGrab: boolean;
  /** Sign of dominant spin at start of current opposing push (-1, 0, or +1) to detect zero-crossings. */
  clashInitialAxis: Vec3Spin | null;
  clashZeroCrossed: boolean;
  /** Tracks whether overdrive was already active in the current high-speed burst. */
  overdriveLatched: boolean;
  /** Tracks whether card reached meaningful spin before coasting to upright settle. */
  hadSignificantSpin: boolean;
  /** One-frame event flags consumed by haptics, audio, golden ribbon, and Odie. */
  crossedZeroOnClash: boolean;
  enteredOverdrive: boolean;
  settledDetent: boolean;
  /** Prevents double-integrating orientation on frames where 1-to-1 slow arcball drag rotated `q` directly. */
  directDragAppliedThisStep: boolean;
}

export interface CardPointerDragInput {
  dxPx: number;
  dyPx: number;
  dtSec: number;
  /** Normalized pointer offset from card center [-1..1] (+X right, +Y down). */
  localNx: number;
  localNy: number;
  cardWidthPx: number;
  cardHeightPx: number;
  reducedMotion?: boolean;
}

/** Speed above which tapping a spinning card acts as a cushioned hand-brake rather than opening a lesson. */
export const BRAKE_TAP_SPEED_THRESHOLD = 3.2;

/** Angular speed (rad/s) where high-speed prismatic halo & Odie's overdrive celebration awaken (~1.95 rev/s). */
export const OVERDRIVE_SPEED_THRESHOLD = 12.2;

/** Maximum angular speed cap (rad/s) when repeatedly pumping a heavy monolith (~3.6 rev/s). */
export const MAX_ANGULAR_SPEED = 22.8;

const SPIN_SURFACE_GAIN = 1.56;
const CORNER_WOBBLE_GAIN = 1.92;
const PUMP_COMPOUND_GAIN = 0.44;
const CLASH_REF_SLIP_SPEED = 11.5;

/** Laminar hydrostatic water drag (1/s): weighty smooth glide between balanced glass & heavy stone. */
const HIGH_SPEED_WATER_DRAG = 0.94;
const LOW_SPEED_SETTLE_DRAG = 1.85;

/** Upright geodesic settle spring constants (engaged gently only at low angular speeds). */
const UPRIGHT_ENGAGE_SPEED = 2.6;
const UPRIGHT_SPRING_STIFFNESS = 11.5;
const UPRIGHT_SPRING_DAMPING = 5.4;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function dampScalar(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function createIdentityQuat(): Quat {
  return { x: 0, y: 0, z: 0, w: 1 };
}

export function normalizeQuat(q: Quat): Quat {
  const len = Math.hypot(q.x, q.y, q.z, q.w);
  if (len < 1e-8) return { x: 0, y: 0, z: 0, w: 1 };
  const inv = 1 / len;
  return {
    x: q.x * inv,
    y: q.y * inv,
    z: q.z * inv,
    w: q.w * inv,
  };
}

/** Hamilton quaternion product `a ⊗ b` (applies rotation `b` first, then `a` in viewer space). */
export function multiplyQuat(a: Quat, b: Quat): Quat {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

export function quatFromAxisAngle(ax: number, ay: number, az: number, angleRad: number): Quat {
  const len = Math.hypot(ax, ay, az);
  if (len < 1e-8 || Math.abs(angleRad) < 1e-8) {
    return { x: 0, y: 0, z: 0, w: 1 };
  }
  const half = angleRad * 0.5;
  const s = Math.sin(half) / len;
  return {
    x: ax * s,
    y: ay * s,
    z: az * s,
    w: Math.cos(half),
  };
}

/**
 * Builds the exact quaternion matching CSS `rotateZ(rollDeg) rotateY(rotYDeg) rotateX(rotXDeg)`
 * used for each card's resting inward gallery cant inside the 3D spatial room.
 */
export function quatFromGalleryCantDeg(
  rotXDeg: number,
  rotYDeg: number,
  rollZDeg: number
): Quat {
  const degToRad = Math.PI / 180;
  const qx = quatFromAxisAngle(1, 0, 0, rotXDeg * degToRad);
  const qy = quatFromAxisAngle(0, 1, 0, rotYDeg * degToRad);
  const qz = quatFromAxisAngle(0, 0, 1, rollZDeg * degToRad);
  return normalizeQuat(multiplyQuat(qz, multiplyQuat(qy, qx)));
}

/**
 * Converts a unit quaternion into a column-major CSS `matrix3d(...)` string
 * matching the W3C CSS Transforms Level 2 right-handed 3D coordinate specification.
 */
export function quatToCssMatrix3d(qIn: Quat): string {
  const q = normalizeQuat(qIn);
  const { x, y, z, w } = q;

  const xx = x * x;
  const yy = y * y;
  const zz = z * z;
  const xy = x * y;
  const xz = x * z;
  const yz = y * z;
  const wx = w * x;
  const wy = w * y;
  const wz = w * z;

  const r00 = 1 - 2 * (yy + zz);
  const r01 = 2 * (xy - wz);
  const r02 = 2 * (xz + wy);

  const r10 = 2 * (xy + wz);
  const r11 = 1 - 2 * (xx + zz);
  const r12 = 2 * (yz - wx);

  const r20 = 2 * (xz - wy);
  const r21 = 2 * (yz + wx);
  const r22 = 1 - 2 * (xx + yy);

  const f = (n: number) => (Math.abs(n) < 1e-5 ? '0' : n.toFixed(5));

  // Column-major order: [col0, col1, col2, col3]
  return `matrix3d(${f(r00)},${f(r10)},${f(r20)},0,${f(r01)},${f(r11)},${f(r21)},0,${f(r02)},${f(r12)},${f(r22)},0,0,0,0,1)`;
}

/** Returns angular distance in radians [0..π] from upright identity orientation. */
export function getTiltAngleFromUprightRad(q: Quat): number {
  const absW = clamp(Math.abs(q.w), 0, 1);
  return 2 * Math.acos(absW);
}

/** Returns the z-component of the card's front normal (+1 = front facing viewer, -1 = rear face showing). */
export function getFrontNormalZ(qIn: Quat): number {
  const q = normalizeQuat(qIn);
  return 1 - 2 * (q.x * q.x + q.y * q.y);
}

export function getAngularSpeed(body: CardSpinBodyState): number {
  return Math.hypot(body.omega.x, body.omega.y, body.omega.z);
}

export function createCardSpinBodyState(): CardSpinBodyState {
  return {
    q: createIdentityQuat(),
    omega: { x: 0, y: 0, z: 0 },
    fingerVelX: 0,
    fingerVelY: 0,
    isGrabbed: false,
    grabLift: 0,
    slipIntensity: 0,
    overdrive: 0,
    spinEnergy: 0,
    cumulativeSpinRad: 0,
    sheenAngleDeg: 132,
    wasFastAtGrab: false,
    clashInitialAxis: null,
    clashZeroCrossed: false,
    overdriveLatched: false,
    hadSignificantSpin: false,
    crossedZeroOnClash: false,
    enteredOverdrive: false,
    settledDetent: false,
    directDragAppliedThisStep: false,
  };
}

/**
 * Engages pointer contact on a floating monolith card.
 * If the card is already spinning rapidly, palm contact immediately begins cushioned
 * hydrostatic braking and records `wasFastAtGrab = true` so a quick tap brakes the spin
 * rather than accidentally launching the lesson.
 */
export function beginCardGrab(body: CardSpinBodyState): {
  caughtFastSpin: boolean;
  initialSpeed: number;
} {
  const speed = getAngularSpeed(body);
  const caughtFastSpin = speed >= BRAKE_TAP_SPEED_THRESHOLD;

  body.isGrabbed = true;
  body.fingerVelX = 0;
  body.fingerVelY = 0;
  body.wasFastAtGrab = caughtFastSpin;
  body.crossedZeroOnClash = false;
  body.enteredOverdrive = false;
  body.settledDetent = false;
  body.directDragAppliedThisStep = false;

  if (caughtFastSpin) {
    // Immediate cushioned palm-catch impulse (~16% momentum absorbed into the hand on contact)
    const absorb = 0.84;
    body.omega.x *= absorb;
    body.omega.y *= absorb;
    body.omega.z *= absorb;
    body.slipIntensity = clamp(speed / CLASH_REF_SLIP_SPEED, 0.22, 1);
    body.clashInitialAxis = {
      x: body.omega.x / speed,
      y: body.omega.y / speed,
      z: body.omega.z / speed,
    };
    body.clashZeroCrossed = false;
  } else {
    body.slipIntensity = 0;
    body.clashInitialAxis = null;
    body.clashZeroCrossed = false;
  }

  return { caughtFastSpin, initialSpeed: speed };
}

/**
 * Releases pointer contact so the heavy monolith glides freely on its hydrostatic water film.
 */
export function endCardGrab(body: CardSpinBodyState): void {
  body.isGrabbed = false;
  body.fingerVelX = 0;
  body.fingerVelY = 0;
  body.slipIntensity = 0;
  body.clashInitialAxis = null;
  body.directDragAppliedThisStep = false;
}

/**
 * Smoothly levels a card toward upright identity (used when launching into a Subtopic/Lesson).
 */
export function dampCardTowardUpright(body: CardSpinBodyState, dtSec: number, rate = 16): void {
  body.omega.x *= Math.exp(-rate * dtSec);
  body.omega.y *= Math.exp(-rate * dtSec);
  body.omega.z *= Math.exp(-rate * dtSec);
  const signW = body.q.w >= 0 ? 1 : -1;
  const blend = 1 - Math.exp(-rate * dtSec);
  body.q = normalizeQuat({
    x: body.q.x * (1 - blend),
    y: body.q.y * (1 - blend),
    z: body.q.z * (1 - blend),
    w: body.q.w + (signW - body.q.w) * blend,
  });
}

/**
 * Applies a pointer drag movement onto the virtual sphere of a card:
 *   • Maps `(localNx, localNy)` onto the front hemisphere of radius `R`
 *   • Computes 3D surface torque `p × v_finger` (naturally coupling off-center corner swipes into 3D wobble!)
 *   • Enforces heavy stone-on-water rotational inertia:
 *       - Slow deliberate drags rotate smoothly 1-to-1 around center of mass in any 3D direction
 *       - Co-directional flicks pump and compound angular momentum
 *       - Counter-directional swipes fight existing momentum through frictional slip (`slipIntensity`)
 *         before crossing zero (`crossedZeroOnClash`) and reversing!
 */
export function applyCardPointerDrag(
  body: CardSpinBodyState,
  input: CardPointerDragInput
): void {
  const dt = clamp(input.dtSec, 0.003, 0.064);
  const w = Math.max(80, input.cardWidthPx);
  const h = Math.max(64, input.cardHeightPx);

  // Virtual kugel sphere radius anchored at card's 3D center of mass
  const R = Math.max(48, Math.hypot(w, h) * 0.44);

  const rx = clamp(input.localNx, -1.15, 1.15) * (w * 0.5);
  const ry = clamp(input.localNy, -1.15, 1.15) * (h * 0.5);
  const rPlanarSq = rx * rx + ry * ry;
  const rz = Math.sqrt(Math.max(R * R * 0.24, R * R - rPlanarSq * 0.7));

  const rawVx = clamp(input.dxPx / dt, -3400, 3400);
  const rawVy = clamp(input.dyPx / dt, -3400, 3400);

  // Smooth raw touch jitter while keeping immediate finger responsiveness
  body.fingerVelX = dampScalar(body.fingerVelX, rawVx, 42, dt);
  body.fingerVelY = dampScalar(body.fingerVelY, rawVy, 42, dt);

  const vfx = body.fingerVelX;
  const vfy = body.fingerVelY;
  const fingerSpeedPx = Math.hypot(vfx, vfy);

  // Corner factor [0..1] emphasizes off-center 3D wobble when swiping near corners/edges
  const cornerFactor = clamp(Math.hypot(input.localNx, input.localNy) / 1.1, 0, 1.2);
  const invR2 = 1 / (R * R);

  // World-space desired angular velocity from `p × v_finger`
  let desiredX = -rz * vfy * invR2 * SPIN_SURFACE_GAIN;
  let desiredY = rz * vfx * invR2 * SPIN_SURFACE_GAIN;
  let desiredZ =
    (rx * vfy - ry * vfx) * invR2 * CORNER_WOBBLE_GAIN * (0.45 + cornerFactor * 0.75);

  const maxCap = input.reducedMotion ? 9.5 : MAX_ANGULAR_SPEED;
  const currentSpeed = getAngularSpeed(body);
  const desiredSpeed = Math.hypot(desiredX, desiredY, desiredZ);

  const dotOmegaDesired =
    body.omega.x * desiredX + body.omega.y * desiredY + body.omega.z * desiredZ;

  body.crossedZeroOnClash = false;

  if (currentSpeed > 1.8 && dotOmegaDesired < -0.9) {
    // ── CASE A: Counter-Spin Momentum Clash (Fighting the Heavy Stone Sphere!) ──
    if (!body.clashInitialAxis) {
      body.clashInitialAxis = {
        x: body.omega.x / currentSpeed,
        y: body.omega.y / currentSpeed,
        z: body.omega.z / currentSpeed,
      };
      body.clashZeroCrossed = false;
    }

    const diffX = desiredX - body.omega.x;
    const diffY = desiredY - body.omega.y;
    const diffZ = desiredZ - body.omega.z;
    const diffMag = Math.hypot(diffX, diffY, diffZ) || 1;

    // Calibrated braking torque: resists firmly on initial contact (~110ms of tactile slip),
    // bleeds momentum across zero mid-swipe, then lets follow-through whip in reverse!
    const clashAccel = 48 + clamp(fingerSpeedPx / 28, 0, 72);
    const maxStep = clashAccel * dt;
    const stepScale = Math.min(1, maxStep / diffMag);

    body.omega.x += diffX * stepScale;
    body.omega.y += diffY * stepScale;
    body.omega.z += diffZ * stepScale;

    body.slipIntensity = clamp(diffMag / (CLASH_REF_SLIP_SPEED * 1.45), 0.2, 1);

    if (body.clashInitialAxis && !body.clashZeroCrossed) {
      const projAlongInitial =
        body.omega.x * body.clashInitialAxis.x +
        body.omega.y * body.clashInitialAxis.y +
        body.omega.z * body.clashInitialAxis.z;
      if (projAlongInitial <= 0.2) {
        body.clashZeroCrossed = true;
        body.crossedZeroOnClash = true;
      }
    }
  } else if (!body.clashInitialAxis && fingerSpeedPx < 560 && currentSpeed < 6.5) {
    // ── CASE B: Slow Zero-Gravity 1-to-1 Sphere Manipulation Around Center of Mass ──
    // Direct incremental arcball rotation so slow drags track the fingertip in every 3D direction
    // with zero lag or gimbal lock, while storing matching release velocity without double-counting.
    const dOmegaX = -rz * input.dyPx * invR2 * SPIN_SURFACE_GAIN;
    const dOmegaY = rz * input.dxPx * invR2 * SPIN_SURFACE_GAIN;
    const dOmegaZ =
      (rx * input.dyPx - ry * input.dxPx) *
      invR2 *
      CORNER_WOBBLE_GAIN *
      (0.45 + cornerFactor * 0.75);

    const dAngle = Math.hypot(dOmegaX, dOmegaY, dOmegaZ);
    if (dAngle > 1e-6) {
      const dq = quatFromAxisAngle(dOmegaX, dOmegaY, dOmegaZ, dAngle);
      body.q = normalizeQuat(multiplyQuat(dq, body.q));
      body.cumulativeSpinRad += dAngle;
      body.directDragAppliedThisStep = true;
    }
    body.omega.x = dampScalar(body.omega.x, desiredX * 0.78, 18, dt);
    body.omega.y = dampScalar(body.omega.y, desiredY * 0.78, 18, dt);
    body.omega.z = dampScalar(body.omega.z, desiredZ * 0.78, 18, dt);
    body.slipIntensity = dampScalar(body.slipIntensity, 0, 14, dt);
    return;
  } else {
    // ── CASE C: Deliberate Shove or Co-Directional Pumping of the Heavy Slab ──
    if (
      currentSpeed > 2.8 &&
      dotOmegaDesired > 0 &&
      desiredSpeed > currentSpeed * 0.58 &&
      !input.reducedMotion
    ) {
      // Pumping in the same direction compounds angular momentum like pushing a zoo water sphere!
      desiredX = body.omega.x + desiredX * PUMP_COMPOUND_GAIN;
      desiredY = body.omega.y + desiredY * PUMP_COMPOUND_GAIN;
      desiredZ = body.omega.z + desiredZ * PUMP_COMPOUND_GAIN;
    }

    // Heavy rotational inertia coupling (stiction-free but weighty acceleration)
    const couplingLambda = currentSpeed < desiredSpeed ? 12.4 : 7.8;
    body.omega.x = dampScalar(body.omega.x, desiredX, couplingLambda, dt);
    body.omega.y = dampScalar(body.omega.y, desiredY, couplingLambda, dt);
    body.omega.z = dampScalar(body.omega.z, desiredZ, couplingLambda, dt);

    if (
      body.clashInitialAxis &&
      !body.clashZeroCrossed &&
      body.omega.x * body.clashInitialAxis.x +
        body.omega.y * body.clashInitialAxis.y +
        body.omega.z * body.clashInitialAxis.z <=
        0.2
    ) {
      body.clashZeroCrossed = true;
      body.crossedZeroOnClash = true;
    }

    const residualSlip = Math.hypot(
      desiredX - body.omega.x,
      desiredY - body.omega.y,
      desiredZ - body.omega.z
    );
    body.slipIntensity = dampScalar(
      body.slipIntensity,
      clamp((residualSlip - 3.5) / 16, 0, 0.48),
      12,
      dt
    );
  }

  // Enforce smooth angular speed ceiling
  const nextSpeed = getAngularSpeed(body);
  if (nextSpeed > maxCap) {
    const scale = maxCap / nextSpeed;
    body.omega.x *= scale;
    body.omega.y *= scale;
    body.omega.z *= scale;
  }
}

/**
 * Steps a card's 3D quaternion orientation, hydrostatic water damping, palm-hold braking,
 * overdrive halo state, and low-speed magnetic upright settle by `dtSec` seconds.
 */
export function stepCardSpinPhysics(
  body: CardSpinBodyState,
  dtSec: number,
  options: { reducedMotion?: boolean } = {}
): void {
  const dt = clamp(dtSec, 0, 0.064);
  if (dt <= 0) return;

  const skipIntegrationFromDirectDrag = body.directDragAppliedThisStep;
  body.directDragAppliedThisStep = false;
  body.enteredOverdrive = false;
  body.settledDetent = false;

  // Smooth depth-clearance lift while grabbed (strictly along sightline — zero X/Y drift!)
  body.grabLift = dampScalar(body.grabLift, body.isGrabbed ? 1 : 0, 15, dt);

  let speed = getAngularSpeed(body);
  if (speed > 3.0) {
    body.hadSignificantSpin = true;
  }

  if (body.isGrabbed) {
    // When holding a finger still on a spinning stone sphere, palm friction brakes it smoothly
    const fingerSpeed = Math.hypot(body.fingerVelX, body.fingerVelY);
    if (fingerSpeed < 55 && speed > 0.25) {
      const palmBrake = Math.exp(-7.6 * dt);
      body.omega.x *= palmBrake;
      body.omega.y *= palmBrake;
      body.omega.z *= palmBrake;
      body.slipIntensity = clamp(speed / CLASH_REF_SLIP_SPEED, 0.12, 0.92);

      if (body.clashInitialAxis && !body.clashZeroCrossed && speed * palmBrake < 0.45) {
        body.clashZeroCrossed = true;
        body.crossedZeroOnClash = true;
      }
    } else {
      body.fingerVelX *= Math.exp(-18 * dt);
      body.fingerVelY *= Math.exp(-18 * dt);
    }
  } else {
    body.slipIntensity = dampScalar(body.slipIntensity, 0, 14, dt);

    // 1. Laminar hydrostatic water-bearing drag (smooth long glide at speed, gentle cushion near stop)
    const speedBlend = clamp(speed / 4.2, 0, 1);
    const baseDrag =
      LOW_SPEED_SETTLE_DRAG + (HIGH_SPEED_WATER_DRAG - LOW_SPEED_SETTLE_DRAG) * speedBlend;
    const effectiveDrag = options.reducedMotion ? baseDrag * 1.9 : baseDrag;
    const decay = Math.exp(-effectiveDrag * dt);
    body.omega.x *= decay;
    body.omega.y *= decay;
    body.omega.z *= decay;

    // 2. Gentle geodesic magnetic upright settle once spin slows near rest
    speed = getAngularSpeed(body);
    if (speed < UPRIGHT_ENGAGE_SPEED) {
      const engage = 1 - speed / UPRIGHT_ENGAGE_SPEED;
      const engageSmooth = engage * engage * (3 - 2 * engage);

      // Canonicalize `q.w >= 0` so shortest geodesic arc returns to the readable FRONT face `(0,0,0,+1)`
      if (body.q.w < 0) {
        body.q.x = -body.q.x;
        body.q.y = -body.q.y;
        body.q.z = -body.q.z;
        body.q.w = -body.q.w;
      }

      const sinHalf = Math.hypot(body.q.x, body.q.y, body.q.z);
      if (sinHalf > 1e-4) {
        const tiltAngle = 2 * Math.atan2(sinHalf, body.q.w);
        const invSin = 1 / sinHalf;
        const rx = -body.q.x * invSin;
        const ry = -body.q.y * invSin;
        const rz = -body.q.z * invSin;

        const springAccel = UPRIGHT_SPRING_STIFFNESS * tiltAngle * engageSmooth;
        body.omega.x += (rx * springAccel - body.omega.x * UPRIGHT_SPRING_DAMPING * engageSmooth) * dt;
        body.omega.y += (ry * springAccel - body.omega.y * UPRIGHT_SPRING_DAMPING * engageSmooth) * dt;
        body.omega.z += (rz * springAccel - body.omega.z * UPRIGHT_SPRING_DAMPING * engageSmooth) * dt;

        if (tiltAngle < 0.018 && speed < 0.08) {
          body.q = createIdentityQuat();
          body.omega.x = 0;
          body.omega.y = 0;
          body.omega.z = 0;
          if (body.hadSignificantSpin) {
            body.hadSignificantSpin = false;
            body.settledDetent = true;
          }
        }
      } else if (speed < 0.05) {
        body.q = createIdentityQuat();
        body.omega.x = 0;
        body.omega.y = 0;
        body.omega.z = 0;
      }
    }
  }

  // Integrate orientation quaternion `q_next = dq(omega * dt) ⊗ q` (unless already rotated 1-to-1)
  speed = getAngularSpeed(body);
  if (speed > 1e-5) {
    if (!skipIntegrationFromDirectDrag) {
      const stepAngle = speed * dt;
      const dq = quatFromAxisAngle(body.omega.x, body.omega.y, body.omega.z, stepAngle);
      body.q = normalizeQuat(multiplyQuat(dq, body.q));
      body.cumulativeSpinRad += stepAngle;
    }

    // Drive dynamic specular sheen sweep direction from active rotation vector
    const rawSheenRad = Math.atan2(-body.omega.x, body.omega.y);
    const targetSheenDeg = ((rawSheenRad * 180) / Math.PI + 360) % 360;
    body.sheenAngleDeg =
      (targetSheenDeg + (body.cumulativeSpinRad * 57.2958) % 360) % 360;
  }

  // Update smooth normalized spin energy & high-speed overdrive envelope
  const targetEnergy = clamp(speed / OVERDRIVE_SPEED_THRESHOLD, 0, 1);
  body.spinEnergy = dampScalar(body.spinEnergy, targetEnergy, 14, dt);

  const rawOverdrive = options.reducedMotion
    ? 0
    : clamp((speed - OVERDRIVE_SPEED_THRESHOLD * 0.86) / (MAX_ANGULAR_SPEED - OVERDRIVE_SPEED_THRESHOLD * 0.86), 0, 1);
  body.overdrive = dampScalar(body.overdrive, rawOverdrive, 10, dt);

  if (!options.reducedMotion && speed >= OVERDRIVE_SPEED_THRESHOLD && !body.overdriveLatched) {
    body.overdriveLatched = true;
    body.enteredOverdrive = true;
  } else if (speed < OVERDRIVE_SPEED_THRESHOLD * 0.62) {
    body.overdriveLatched = false;
  }
}
