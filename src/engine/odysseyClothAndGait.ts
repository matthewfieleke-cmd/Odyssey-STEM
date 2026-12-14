/**
 * Pure, deterministic Human Heel-to-Toe Skeletal Gait Kinematics & Zero-GC Verlet Robe Cloth
 * Physics for 3D Odysseus.
 *
 * Coordinate Convention (Odysseus local space, facing `-Z` at `rotation.y = 0`):
 *   • `+X` = Odysseus's Right, `-X` = Left
 *   • `+Y` = Up (`y = 0` is ground flagstones)
 *   • `-Z` = Forward (facing direction), `+Z` = Backward (behind Odysseus)
 *   • Right-hand rule around `+X` (`rotation.x`):
 *       - For a downward-hanging limb `(0, -L, 0)`:
 *           `rotation.x > 0` swings the limb FORWARD (`z' = -L * sin(theta) < 0`)
 *           `rotation.x < 0` swings the limb BACKWARD (`z' = -L * sin(theta) > 0`)
 *       - Therefore anatomical human knee flexion (`kneeFlexRad >= 0`, bending strictly BACKWARD)
 *         maps to `shinBone.rotation.x = -kneeFlexRad <= 0` (zero hyperextension).
 *       - For a forward-pointing foot `(0, 0, -F)`:
 *           `rotation.x > 0` lifts the toe UP (`+Y`, heel-strike dorsiflexion)
 *           `rotation.x < 0` points the toe DOWN (`-Y`, push-off plantarflexion)
 */

export interface LimbGaitAngles {
  /** Hip flexion (`> 0` forward toward `-Z`, `< 0` backward toward `+Z`) in radians */
  hipPitchRad: number;
  /** Subtle hip abduction/adduction (`rotation.z`) in radians */
  hipRollRad: number;
  /** Strictly non-negative knee flexion (`>= 0`); apply as `shin.rotation.x = -kneeFlexRad` */
  kneeFlexRad: number;
  /** Ankle pitch (`> 0` toe-up dorsiflexion on heel-strike, `< 0` toe-down push-off) */
  anklePitchRad: number;
}

export interface NaturalHumanGaitSample {
  leftLeg: LimbGaitAngles;
  rightLeg: LimbGaitAngles;
  /** Vertical pelvis displacement (`m`) with realistic double-support dip & mid-stance rise */
  pelvisBobY: number;
  /** Lateral weight shift (`m`, `-X` over left stance leg, `+X` over right stance leg) */
  pelvisSwayX: number;
  /** Frontal pelvis list (`rotation.z` rad) */
  pelvisRollZ: number;
  /** Transverse pelvis rotation (`rotation.y` rad) advancing with the swing hip */
  pelvisYawY: number;
  /** Upper thoracic counter-rotation (`rotation.y` rad, opposing pelvisYawY) */
  chestCounterYawY: number;
  /** Forward athletic torso inclination (`rotation.x` rad; note `< 0` leans `+Y` spine toward `-Z` forward!) */
  spineForwardTiltX: number;
  /** Left arm shoulder swing (`> 0` swings arm forward `-Z`) & elbow bend (`>= 0`) */
  leftShoulderPitchRad: number;
  leftElbowFlexRad: number;
  /** Right staff-carrying arm shoulder swing & elbow bend (`>= 0`) */
  rightShoulderPitchRad: number;
  rightElbowFlexRad: number;
}

const TWO_PI = Math.PI * 2;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function wrapTwoPi(rad: number): number {
  const m = rad % TWO_PI;
  return m < 0 ? m + TWO_PI : m;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates a single leg's asymmetric human heel-to-toe cycle for normalized cycle phase `u in [0, 1)`:
 *   • `u = 0.00`: Heel strike (thigh forward, knee nearly extended, ankle dorsiflexed toe-up)
 *   • `u = 0.00..0.18`: Loading response (stance knee cushions weight, foot rolls flat to floor)
 *   • `u = 0.18..0.46`: Mid-stance to terminal stance (body rides forward over planted foot)
 *   • `u = 0.46..0.60`: Pre-swing & Toe-off (ankle plantarflexes toe-down, knee begins flexing)
 *   • `u = 0.60..0.86`: Mid-swing (knee flexes deeply backward so boot clears stone flagstones)
 *   • `u = 0.86..1.00`: Terminal swing (shin extends smoothly forward into heel strike)
 */
function evaluateSingleLegCycle(
  u: number,
  amp: number,
  sprint: number,
  sideSign: -1 | 1
): LimbGaitAngles {
  const rad = u * TWO_PI;
  const hipForwardMax = (0.44 + sprint * 0.28) * amp;
  const hipBackwardMax = (0.38 + sprint * 0.26) * amp;

  // Asymmetric hip curve: slightly brisker forward swing, grounded linear stance sweep
  const rawCos = Math.cos(rad);
  const skew = -0.14 * Math.sin(rad * 2);
  const hipWave = rawCos + skew;
  const hipPitchRad =
    hipWave >= 0 ? hipWave * hipForwardMax : hipWave * hipBackwardMax;

  // Stance weight-acceptance knee cushion (peaks around u = 0.13)
  const loadingFlex =
    Math.exp(-Math.pow((u - 0.13) / 0.085, 2)) * (0.16 + sprint * 0.08);

  // Swing-phase knee flexion (rises during toe-off u = 0.48, peaks at mid-swing u = 0.71, extends by u = 0.97)
  const swingRise = smoothstep(0.42, 0.68, u);
  const swingExtend = 1 - smoothstep(0.73, 0.98, u);
  const swingBell = swingRise * swingExtend;
  const swingFlex = swingBell * (0.74 + sprint * 0.36);

  // Subtle baseline micro-flex so knees never lock mechanically rigid even at idle
  const idleMicroFlex = 0.035;
  const kneeFlexRad = Math.max(0, idleMicroFlex + (loadingFlex + swingFlex) * amp);

  // Heel-to-toe ankle articulation:
  //   1) Heel-strike dorsiflexion (toe lifted `+0.24 rad` around u = 0.96..0.04)
  const distToStrike = Math.min(u, 1 - u);
  const heelStrikeDorsi =
    Math.exp(-Math.pow(distToStrike / 0.09, 2)) * (0.24 + sprint * 0.06);
  //   2) Late-stance ankle dorsiflexion as shin rolls over planted foot (u ~ 0.36)
  const rollOverDorsi =
    Math.exp(-Math.pow((u - 0.35) / 0.1, 2)) * 0.11;
  //   3) Toe push-off plantarflexion (toe points down `-0.34 rad` around u = 0.54)
  const toeOffPlantar =
    -Math.exp(-Math.pow((u - 0.54) / 0.085, 2)) * (0.32 + sprint * 0.14);
  //   4) Mid-swing toe clearance dorsiflexion (u ~ 0.78)
  const swingClearDorsi =
    Math.exp(-Math.pow((u - 0.78) / 0.11, 2)) * 0.12;

  const anklePitchRad =
    (heelStrikeDorsi + rollOverDorsi + toeOffPlantar + swingClearDorsi) * amp;

  // Subtle frontal hip roll matching stance weight transfer
  const hipRollRad = -sideSign * Math.sin(rad) * 0.032 * amp;

  return {
    hipPitchRad,
    hipRollRad,
    kneeFlexRad,
    anklePitchRad,
  };
}

/**
 * Computes coordinated full-body natural human gait kinematics synced to `stridePhaseRad`.
 * Note: `stridePhaseRad = 0` corresponds to neutral mid-crossing; we offset by `-π/2` so
 * `sin(stridePhaseRad) = +1` aligns with Left Heel Strike (`uL = 0`) and footstep audio triggers!
 */
export function evaluateNaturalHumanGait(
  stridePhaseRad: number,
  strideAmplitude01: number,
  sprintBlend01: number
): NaturalHumanGaitSample {
  const amp = clamp01(strideAmplitude01);
  const sprint = clamp01(sprintBlend01);

  // Align uL = 0 (Left Heel Strike) with stridePhaseRad = +π/2 (where sin(phase) = +1)
  const uL = wrapTwoPi(stridePhaseRad - Math.PI * 0.5) / TWO_PI;
  const uR = (uL + 0.5) % 1;

  const leftLeg = evaluateSingleLegCycle(uL, amp, sprint, -1);
  const rightLeg = evaluateSingleLegCycle(uR, amp, sprint, 1);

  // Double-frequency vertical pelvis bob: highest at mid-stance (`u = 0.25, 0.75`), lowest at double-support heel strike (`u = 0.0, 0.5`)
  const bobWave = 0.5 - 0.5 * Math.cos(uL * TWO_PI * 2);
  const pelvisBobY = (bobWave - 0.35) * (0.044 + sprint * 0.034) * amp;

  // Lateral weight shift over stance foot (`-X` during left stance `uL in 0..0.5`, `+X` during right stance)
  const pelvisSwayX = -Math.sin(uL * TWO_PI) * (0.022 + sprint * 0.008) * amp;
  const pelvisRollZ = Math.sin(uL * TWO_PI) * (0.042 + sprint * 0.018) * amp;

  // Transverse hip lead & thoracic counter-rotation (classic natural human contrapposto)
  const pelvisYawY = -Math.cos(uL * TWO_PI) * (0.075 + sprint * 0.045) * amp;
  const chestCounterYawY = Math.cos(uL * TWO_PI) * (0.095 + sprint * 0.055) * amp;

  // Note: For an upward `+Y` spine bone `(0, +L, 0)`, `Rx(theta)` gives `z' = +L * sin(theta)`.
  // So leaning the upper body FORWARD toward `-Z` requires NEGATIVE `rotation.x`!
  const spineForwardTiltX = -amp * (0.068 + sprint * 0.125);

  // Contra-lateral arm swing: Left arm swings forward (`+pitch`) when Right leg swings forward (`uR ~ 0 -> uL ~ 0.5`)
  const contraWave = -Math.cos(uL * TWO_PI); // +1 when uL = 0.5 (Right heel strike)
  const leftArmSwing = contraWave * (0.34 + sprint * 0.26) * amp;
  const rightArmSwing = -contraWave * (0.19 + sprint * 0.16) * amp;

  const leftShoulderPitchRad = 0.04 + leftArmSwing;
  const leftElbowFlexRad =
    0.22 + (0.14 + sprint * 0.24) * amp + Math.max(0, leftArmSwing) * 0.25;

  // Right arm carries the gnarled Golden Sun-Staff forward with damped stride cadence
  const rightShoulderPitchRad = 0.38 + rightArmSwing;
  const rightElbowFlexRad = 0.56 + Math.max(0, rightArmSwing) * 0.18;

  return {
    leftLeg,
    rightLeg,
    pelvisBobY,
    pelvisSwayX,
    pelvisRollZ,
    pelvisYawY,
    chestCounterYawY,
    spineForwardTiltX,
    leftShoulderPitchRad,
    leftElbowFlexRad,
    rightShoulderPitchRad,
    rightElbowFlexRad,
  };
}

// ============================================================================
// REAL-TIME ZERO-GC VERLET ROBE & SOLAR-EMBROIDERED CLOAK CLOTH SIMULATION
// ============================================================================

export interface RobeClothStepInput {
  dtSec: number;
  /** Normalized walking/jogging speed `0..1` */
  forwardSpeed01: number;
  /** Sprint boost blend `0..1` */
  sprintBlend01: number;
  /** Angular yaw turn rate (`rad/s`, positive = turning left, negative = turning right) */
  yawVelocityRadPerSec: number;
  /** Gait phase (`rad`) for striding boot-kick waves along the lower velvet hem */
  stridePhaseRad: number;
  /** Ambient time (`s`) for gentle cathedral air breath when standing still */
  idleTimeSec: number;
  /** Staff invocation / Odie transfiguration uplift `0..1` */
  magicLift01: number;
  /** Left & right hip pitch angles (`rad`) so striding thighs push the lower robe realistically */
  leftHipPitchRad: number;
  rightHipPitchRad: number;
  /** Real-time shoulder bone translation offsets (`m`) so pinned collar tracks forward spine lean & stride bob */
  shoulderShiftX?: number;
  shoulderBobY?: number;
  shoulderShiftZ?: number;
}

/**
 * Simulates Odysseus's voluminous U-draped spruce-velvet back & flank outer robe in character-local
 * space (`y = 0` at ground, shoulders at `y = 1.32m`, hem at `y = 0.10m`, wrapping around `+Z` back
 * and `±X` flanks).
 *
 * Pre-allocates flat `Float32Array` buffers so per-frame `step()` allocates ZERO heap objects.
 */
export class VerletRobeClothSim {
  public readonly cols: number;
  public readonly rows: number;
  public readonly particleCount: number;
  /** Current positions `[x0, y0, z0, x1, y1, z1, ...]` in character-local meters */
  public readonly pos: Float32Array;
  private readonly prevPos: Float32Array;
  private readonly restPos: Float32Array;
  private readonly invMass: Float32Array;
  private readonly hRestLen: Float32Array;
  private readonly vRestLen: Float32Array;

  constructor(cols = 15, rows = 13) {
    this.cols = cols;
    this.rows = rows;
    this.particleCount = cols * rows;
    this.pos = new Float32Array(this.particleCount * 3);
    this.prevPos = new Float32Array(this.particleCount * 3);
    this.restPos = new Float32Array(this.particleCount * 3);
    this.invMass = new Float32Array(this.particleCount);
    this.hRestLen = new Float32Array((cols - 1) * rows);
    this.vRestLen = new Float32Array(cols * (rows - 1));

    this.initRestDrape();
  }

  private initRestDrape(): void {
    const { cols, rows } = this;
    // U-shaped wrap angle around the back: `theta = 0` is center spine (`+Z`),
    // `theta = -0.68π` wraps around Left flank (`-X, -Z`), `theta = +0.68π` wraps around Right flank (`+X, -Z`)
    const maxWrapAngle = Math.PI * 0.66;
    const topY = 1.275;
    const bottomY = 0.11;

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1); // 0 at shoulders, 1 at ankle hem
      const y = topY - v * (topY - bottomY);
      const collarTaper = Math.min(1, v / 0.26);
      const radiusX = 0.21 + Math.pow(v, 0.88) * 0.26;
      const radiusZ = 0.166 + Math.pow(v, 0.9) * 0.274;
      const zOffset = 0.008 + collarTaper * 0.02;

      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1); // 0 left lapel edge .. 0.5 center back spine .. 1 right lapel edge
        const theta = (u - 0.5) * 2 * maxWrapAngle;
        // Deep tailored vertical velvet flute folds (tapered smoothly to 0 at neck/shoulder seam)
        const flute = Math.cos(theta * 7.0) * 0.015 * collarTaper * (0.2 + v * 0.8);
        const rx = (radiusX + flute) * Math.sin(theta);
        const rz = (radiusZ + flute) * Math.cos(theta) + zOffset;

        const idx = r * cols + c;
        const i3 = idx * 3;
        this.restPos[i3] = rx;
        this.restPos[i3 + 1] = y;
        this.restPos[i3 + 2] = rz;

        this.pos[i3] = rx;
        this.pos[i3 + 1] = y;
        this.pos[i3 + 2] = rz;

        this.prevPos[i3] = rx;
        this.prevPos[i3 + 1] = y;
        this.prevPos[i3 + 2] = rz;

        // Top shoulder mantle row is pinned (`invMass = 0`); second row is heavier velvet collar
        this.invMass[idx] = r === 0 ? 0 : r === 1 ? 0.45 : 0.75 + v * 0.45;
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = (r * cols + c) * 3;
        const b = (r * cols + c + 1) * 3;
        this.hRestLen[r * (cols - 1) + c] = Math.hypot(
          this.restPos[b] - this.restPos[a],
          this.restPos[b + 1] - this.restPos[a + 1],
          this.restPos[b + 2] - this.restPos[a + 2]
        );
      }
    }

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols; c++) {
        const a = (r * cols + c) * 3;
        const b = ((r + 1) * cols + c) * 3;
        this.vRestLen[r * cols + c] = Math.hypot(
          this.restPos[b] - this.restPos[a],
          this.restPos[b + 1] - this.restPos[a + 1],
          this.restPos[b + 2] - this.restPos[a + 2]
        );
      }
    }
  }

  public step(input: RobeClothStepInput): void {
    const dt = Math.max(0.004, Math.min(0.033, input.dtSec));
    const dtSq = dt * dt;
    const speed = clamp01(input.forwardSpeed01);
    const sprint = clamp01(input.sprintBlend01);
    const magic = clamp01(input.magicLift01);
    const yawVel = Math.max(-6, Math.min(6, input.yawVelocityRadPerSec));

    const { cols, rows, pos, prevPos, restPos, invMass } = this;
    // Heavy velvet damping (`0.88` retains rich momentum without jittering)
    const damping = 0.875;

    // 1. Verlet integration with gravity, forward wind billow, angular turn swirl & velvet rest memory
    for (let r = 1; r < rows; r++) {
      const v = r / (rows - 1);
      const billowWeight = v * v;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const w = invMass[idx];
        if (w <= 0) continue;

        const i3 = idx * 3;
        const px = pos[i3];
        const py = pos[i3 + 1];
        const pz = pos[i3 + 2];

        const vx = (px - prevPos[i3]) * damping;
        const vy = (py - prevPos[i3 + 1]) * damping;
        const vz = (pz - prevPos[i3 + 2]) * damping;

        prevPos[i3] = px;
        prevPos[i3 + 1] = py;
        prevPos[i3 + 2] = pz;

        const u = c / (cols - 1);
        // Aerodynamic backward billow (`+Z`) as Odysseus walks/jogs/sprints forward (`-Z`)
        const strideFlutter =
          Math.sin(input.stridePhaseRad * 2 + u * 4.2 - v * 2.4) *
          (0.65 + sprint * 0.85) *
          speed;
        const idleDraft =
          Math.sin(input.idleTimeSec * 1.65 + u * 3.1) * 0.14;
        const windZ =
          ((2.45 + sprint * 3.2) * speed + strideFlutter + idleDraft + magic * 2.8) *
          billowWeight;

        // Centrifugal lateral swirl (`±X` & tangential `Z`) when turning 360°
        const swirlX = -yawVel * (0.95 + v * 1.25) * (0.35 + pz * 1.15);
        const swirlOutX =
          (u - 0.5) * (Math.abs(yawVel) * 0.55 + magic * 2.6) * billowWeight;

        // Soft tailored velvet shape memory tracking upper-body forward lean so shoulder cloth stays beneath hair
        const shoulderFollow = 1 - v;
        const targetRestX = restPos[i3] + (input.shoulderShiftX ?? 0) * shoulderFollow;
        const targetRestY = restPos[i3 + 1] + (input.shoulderBobY ?? 0) * shoulderFollow;
        const targetRestZ = restPos[i3 + 2] + (input.shoulderShiftZ ?? 0) * shoulderFollow;

        const springK = r <= 2 ? 18.0 : 5.2 - Math.min(2.6, speed * 2.2);
        const ax = (targetRestX - px) * springK + swirlX + swirlOutX;
        const ay =
          -7.4 +
          (speed * (1.1 + sprint * 1.35) + magic * 4.5) * billowWeight +
          (targetRestY - py) * (springK * 0.45);
        const az = (targetRestZ - pz) * springK + windZ;

        pos[i3] = px + vx + ax * dtSq;
        pos[i3 + 1] = py + vy + ay * dtSq;
        pos[i3 + 2] = pz + vz + az * dtSq;
      }
    }

    // 2. Distance constraint relaxation + anatomical leg/torso collision (3 fast zero-GC passes)
    const leftStrideBackZ = Math.max(0, -Math.sin(input.leftHipPitchRad) * 0.55);
    const rightStrideBackZ = Math.max(0, -Math.sin(input.rightHipPitchRad) * 0.55);

    const shX = input.shoulderShiftX ?? 0;
    const shY = input.shoulderBobY ?? 0;
    const shZ = input.shoulderShiftZ ?? 0;

    for (let iter = 0; iter < 3; iter++) {
      // Pin row 0 strictly to dynamic shoulder mantle anchors (follows spine lean & stride bob!)
      for (let c = 0; c < cols; c++) {
        const i3 = c * 3;
        pos[i3] = restPos[i3] + shX;
        pos[i3 + 1] = restPos[i3 + 1] + shY;
        pos[i3 + 2] = restPos[i3 + 2] + shZ;
      }

      // Vertical warp threads (structural fabric length — prevents vertical stretching)
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols; c++) {
          const idxA = r * cols + c;
          const idxB = (r + 1) * cols + c;
          const wA = invMass[idxA];
          const wB = invMass[idxB];
          const wSum = wA + wB;
          if (wSum <= 0) continue;

          const a3 = idxA * 3;
          const b3 = idxB * 3;
          const dx = pos[b3] - pos[a3];
          const dy = pos[b3 + 1] - pos[a3 + 1];
          const dz = pos[b3 + 2] - pos[a3 + 2];
          const dist = Math.hypot(dx, dy, dz) || 1e-6;
          const rest = this.vRestLen[r * cols + c];
          const diff = (dist - rest) / (dist * wSum);

          if (wA > 0) {
            pos[a3] += dx * diff * wA;
            pos[a3 + 1] += dy * diff * wA;
            pos[a3 + 2] += dz * diff * wA;
          }
          if (wB > 0) {
            pos[b3] -= dx * diff * wB;
            pos[b3 + 1] -= dy * diff * wB;
            pos[b3 + 2] -= dz * diff * wB;
          }
        }
      }

      // Horizontal weft threads
      for (let r = 1; r < rows; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const idxA = r * cols + c;
          const idxB = r * cols + c + 1;
          const wA = invMass[idxA];
          const wB = invMass[idxB];
          const wSum = wA + wB;
          if (wSum <= 0) continue;

          const a3 = idxA * 3;
          const b3 = idxB * 3;
          const dx = pos[b3] - pos[a3];
          const dy = pos[b3 + 1] - pos[a3 + 1];
          const dz = pos[b3 + 2] - pos[a3 + 2];
          const dist = Math.hypot(dx, dy, dz) || 1e-6;
          const rest = this.hRestLen[r * (cols - 1) + c];
          const diff = ((dist - rest) * 0.92) / (dist * wSum);

          pos[a3] += dx * diff * wA;
          pos[a3 + 1] += dy * diff * wA;
          pos[a3 + 2] += dz * diff * wA;
          pos[b3] -= dx * diff * wB;
          pos[b3 + 1] -= dy * diff * wB;
          pos[b3 + 2] -= dz * diff * wB;
        }
      }

      // Body, inner tunic & striding boot collision hull + stone floor clearance (`y >= 0.055m`)
      for (let r = 1; r < rows; r++) {
        const v = r / (rows - 1);
        for (let c = 0; c < cols; c++) {
          const i3 = (r * cols + c) * 3;
          let px = pos[i3];
          let py = pos[i3 + 1];
          let pz = pos[i3 + 2];

          // Never drag below limestone flagstones
          if (py < 0.06) py = 0.06;

          const minR = 0.17 + Math.pow(v, 0.8) * 0.2;
          const stridingPushZ =
            px < 0
              ? leftStrideBackZ * v * 0.55
              : rightStrideBackZ * v * 0.55;
          const centerZ = 0.01 + shZ * (1 - v) + stridingPushZ;
          const relZ = pz - centerZ;
          const radial = Math.hypot(px * 0.92, relZ);
          if (radial < minR) {
            const scale = minR / Math.max(1e-5, radial);
            px *= scale;
            pz = centerZ + relZ * scale;
          }

          pos[i3] = px;
          pos[i3 + 1] = py;
          pos[i3 + 2] = pz;
        }
      }
    }
  }
}
