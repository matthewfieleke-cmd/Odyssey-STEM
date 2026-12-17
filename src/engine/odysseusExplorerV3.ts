/**
 * Odysseus Explorer v3 animation controller (`gestureRevision === 3`), exact reference
 * implementation of `approachSpeed`, `explorerState`, and `createExplorer`, plus pure
 * body-frame focus and static-geometry clearance helpers shared by both the Great Hall
 * and Subject Chambers.
 *
 * Asset contract for `Odysseus-Explorer-v3.glb`:
 *   - `Odysseus` node `userData.gestureRevision === 3`
 *   - 61 skin joints, 1 skinned body mesh (`SkinnedMesh`), 7 facial morph targets
 *     (`Curious`, `Smile`, `Blink`, `LookRight`, `LookLeft`, `Scrunch`, `LookUp`)
 *   - Separate animated `SunStaff`, `RightHandSocket`, `Head`, and emissive `SunCore`
 *   - 7 in-place clips: `Idle`, `Walk` (1.40 m / 1.40 s), `Explore` (1.58 m / 1.04 s),
 *     `IdleBeard` (6.4 s), `IdleStaff` (4.2 s), `IdleHat` (10 s), `IdleBack` (6.8 s)
 */

import * as THREE from 'three';
import {
  GREAT_HALL_ARCHWAYS,
  HALL_NAVE_HALF_WIDTH_X,
  type GreatHallArchwaySpec,
} from './greatHallMath';
import {
  CHAMBER_CARD_PLINTH_COLLISION_RADIUS_M,
  CHAMBER_PORTAL_JAMB_COLLISION_RADIUS_M,
  CHAMBER_PORTAL_JAMB_OFFSET_X_M,
  CHAMBER_RETURN_ARCH_X,
  CHAMBER_RETURN_ARCH_Z,
  CHAMBER_WALKABLE_RADIUS_M,
  getSubjectPerimeterMonumentObstacles,
  getSubjectVaultPierObstacles,
  type ChamberCardWorldNode,
} from './subjectChamberMath';

export type Gesture = 'IdleBeard' | 'IdleStaff' | 'IdleHat' | 'IdleBack';
export type Focus = { id: string; right: number; up: number }; // radians from body forward

export type Frame = {
  dt: number;
  distance: number; // post-collision ground distance this tick in model meters
  steering: boolean; // input, queued travel, turning or an immediate cancel request
  busy: boolean; // UI, transition, or other interaction
  focus?: Focus; // a deliberately targeted, visible archway or point of interest
  arrived?: boolean; // one tick on reaching the selected point
  hatClear?: boolean; // free radius 1.12 m, height 2.2 m from the soles
  wideClear: boolean; // at least 1.7 m around the player and 3.05 m vertically from the soles
  reducedMotion?: boolean;
  testOnce?: Gesture; // optional developer event, one tick
};

export interface ExplorerSample {
  phase: number;
  fast: number;
  stride: number;
  clock: number;
  gesture: Gesture | undefined;
  g: number;
  weight: number;
  yaw: number;
  pitch: number;
  roll: number;
  face: {
    Curious: number;
    Smile: number;
    Blink: number;
    LookRight: number;
    LookLeft: number;
  };
}

export interface ExplorerPlayer {
  update: (f: Frame) => ExplorerSample | undefined;
  desiredSpeed: (
    dt: number,
    intent01: number,
    remaining?: number,
    measured?: boolean
  ) => number;
  dispose: () => void;
}

export const ODYSSEUS_EXPLORER_V3_FILENAME = 'Odysseus-Explorer-v3.glb';
export const ODYSSEUS_EXPLORER_V3_REVISION = 3;
export const ODYSSEUS_EXPLORER_V3_EXPECTED_JOINT_COUNT = 61;
export const ODYSSEUS_EXPLORER_V3_EXPECTED_SKINNED_MESH_COUNT = 1;
export const ODYSSEUS_EXPLORER_V3_GESTURES: readonly Gesture[] = [
  'IdleBeard',
  'IdleStaff',
  'IdleHat',
  'IdleBack',
] as const;
export const ODYSSEUS_EXPLORER_V3_BASE_CLIPS = ['Idle', 'Walk', 'Explore'] as const;
export const ODYSSEUS_EXPLORER_V3_ALL_CLIPS = [
  'Idle',
  'Walk',
  'Explore',
  'IdleBeard',
  'IdleStaff',
  'IdleHat',
  'IdleBack',
] as const;
export const ODYSSEUS_EXPLORER_V3_MORPH_NAMES = [
  'Curious',
  'Smile',
  'Blink',
  'LookRight',
  'LookLeft',
  'Scrunch',
  'LookUp',
] as const;

export const EXPLORER_HAT_CLEAR_RADIUS_M = 1.12;
export const EXPLORER_HAT_CLEAR_HEIGHT_M = 2.2;
export const EXPLORER_WIDE_CLEAR_RADIUS_M = 1.7;
export const EXPLORER_WIDE_CLEAR_HEIGHT_M = 3.05;
export const EXPLORER_EYE_HEIGHT_MODEL_M = 1.62;
export const EXPLORER_FOCUS_MAX_RIGHT_RAD = 1.18;

const sat = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const a = sat(x);
  return a * a * (3 - 2 * a);
};
const damp = (a: number, b: number, dt: number, tau: number) =>
  a + (b - a) * -Math.expm1(-dt / tau);
const limit = (x: number, m: number) => Math.max(-m, Math.min(m, x));

// Use this helper only when the controller has no equivalent smoothing.
// Both inputs are unsigned ground speeds in model meters per second.
export function approachSpeed(speed: number, target: number, dt: number) {
  if (!(dt > 0) || !Number.isFinite(dt)) return speed;
  return Math.max(0, speed + Math.max(-5.5 * dt, Math.min(4.5 * dt, target - speed)));
}

// One instance per active Odysseus. Call desiredSpeed before movement, then sample after it.
export function explorerState(seconds: Record<Gesture, number>, random = Math.random) {
  let hold = 0,
    clock = 0,
    idle = 0,
    phase = 0,
    moving = 0,
    fast = 0;
  let last: Gesture | undefined,
    gesture: Gesture | undefined,
    g = 0,
    exit = 0;
  let next = 13 + random() * 9,
    count = 0,
    gate = 0;
  let focusId = '',
    dwell = 0,
    attention = 0,
    smile = 0,
    glance = 0;
  let yaw = 0,
    pitch = 0,
    roll = 0,
    brow = 0.19,
    warmth = 0.178;
  let blinkIn = 1.6 + random() * 3.1,
    blinkTime = 1;

  function desiredSpeed(dt: number, intent01: number, remaining = Infinity, measured = false) {
    if (!(dt > 0) || !Number.isFinite(dt)) return 0;
    const input = sat(intent01);
    hold = input > 0 ? hold + dt : 0;
    const far = Number.isFinite(remaining) ? ease((remaining - 0.32) / 1.36) : ease((hold - 0.16) / 0.39);
    const cruise = measured ? 1 : 1 + 0.52 * far;
    return Math.min(cruise * input, Math.sqrt(2 * 5.5 * Math.max(0, remaining)));
  }

  function sample(f: Frame): ExplorerSample | undefined {
    const dt = f.dt;
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    const m = Number.isFinite(f.distance) ? Math.max(0, f.distance) : 0,
      speed = m / dt;
    clock += dt;
    fast = damp(fast, ease((speed - 1.02) / 0.45), dt, 0.085);
    phase = (phase + m / (1.4 + 0.18 * fast)) % 1;
    moving = sat(moving + (speed >= 0.022 ? 1 : -1) * (dt / 0.17));
    const stride = ease(moving);
    const quiet = !f.busy && !f.steering && speed < 0.022 && !f.reducedMotion;
    if (!quiet && idle > 0 && !gesture) next = 13 + random() * 9;
    idle = quiet ? idle + dt : 0;
    gate = Math.max(0, gate - dt);
    if (!gesture && quiet && moving === 0 && (f.testOnce || idle >= next)) {
      let pick = f.testOnce;
      if (!pick) {
        const options: Gesture[] = ['IdleBeard', 'IdleBeard', 'IdleStaff', 'IdleStaff'];
        if (count > 0 && gate <= 0) {
          if (f.hatClear ?? f.wideClear) options.push('IdleHat');
          if (f.wideClear) options.push('IdleBack');
        }
        const choices = options.filter((k) => k !== last);
        pick = choices[Math.floor(random() * choices.length)];
      }
      if (pick && (pick !== 'IdleBack' || f.wideClear) && (pick !== 'IdleHat' || (f.hatClear ?? f.wideClear))) {
        gesture = pick;
        g = 0;
        exit = 0;
        last = pick;
        count++;
        if (pick === 'IdleHat' || pick === 'IdleBack') gate = 70;
      }
    }
    if (gesture) {
      const len = seconds[gesture];
      if (!exit && (!quiet || (gesture === 'IdleBack' && !f.wideClear) || (gesture === 'IdleHat' && !(f.hatClear ?? f.wideClear)))) {
        // Follow the authored path back to the nearest rest pose.
        exit = (g < len * 0.5 ? -1 : 1) * Math.min(4.5, Math.max(1.7, Math.min(g, len - g) / 0.78));
      }
      g += dt * (exit || 1);
      if (g <= 0 || g >= len) {
        gesture = undefined;
        g = exit = idle = 0;
        next = 21 + random() * 22;
      }
    }
    const weight = gesture ? ease(Math.min(g, seconds[gesture] - g) / 0.19) : 0;
    const focus = f.focus && !f.busy && Math.abs(f.focus.right) < 1.18 ? f.focus : undefined;
    if ((focus?.id || '') !== focusId) {
      focusId = focus?.id || '';
      dwell = 0;
    }
    const prev = dwell;
    dwell = focus ? dwell + dt : 0;
    if (prev < 0.28 && dwell >= 0.28 && attention <= 0 && !gesture && !f.reducedMotion) attention = 1.85;
    if (f.arrived && !f.busy && !f.reducedMotion && !gesture) smile = 1.9;
    const pulse = (left: number, total: number) => ease((total - left) / 0.24) * ease(left / 0.79);
    const notice = pulse(attention, 1.85),
      pleased = pulse(smile, 1.9);
    attention = Math.max(0, attention - dt);
    smile = Math.max(0, smile - dt);
    const direct = focus && dwell > 0.2 && !f.reducedMotion ? 1 : 0;
    const strength = direct * (1 - weight) * (1 - 0.45 * stride) * (0.46 + 0.54 * ease((3.8 - dwell) / 1.4));
    const side = limit(focus?.right || 0, 0.75),
      up = limit(focus?.up || 0, 0.45);
    const still = f.reducedMotion || f.busy;
    yaw = damp(yaw, -limit(side * 0.65, 0.29) * strength, dt, 0.22);
    pitch = damp(pitch, limit(up * 0.76, 0.14) * strength, dt, 0.22);
    roll = damp(roll, limit(-side * 0.12, 0.055) * strength * notice, dt, 0.27);
    glance = damp(glance, still ? 0 : limit(side * 1.8 * strength, 0.93), dt, 0.07);
    brow = damp(brow, still ? 0.16 : 0.18 + 0.023 * Math.sin(0.91 * clock) + 0.49 * notice * (1 - weight), dt, 0.14);
    warmth = damp(warmth, still ? 0.15 : 0.17 + 0.025 * Math.sin(0.67 * clock) + 0.33 * pleased, dt, 0.2);
    blinkIn -= dt;
    if (blinkIn <= 0) {
      blinkTime = 0;
      blinkIn = 2.8 + random() * 4.9;
    }
    const blink = ease(blinkTime / 0.073) * ease((0.19 - blinkTime) / 0.108);
    blinkTime += dt;
    return {
      phase,
      fast,
      stride,
      clock,
      gesture,
      g,
      weight,
      yaw: yaw * (1 - weight),
      pitch: pitch * (1 - weight),
      roll: roll * (1 - weight),
      face: {
        Curious: Math.min(0.83, brow) * (1 - 0.82 * blink),
        Smile: Math.min(0.68, warmth) * (1 - 0.47 * blink),
        Blink: blink,
        LookRight: Math.max(0, glance) * (1 - blink),
        LookLeft: Math.max(0, -glance) * (1 - blink),
      },
    };
  }
  return { desiredSpeed, sample };
}

// Pass the loaded GLTF scene, never the controller or the camera.
export function createExplorer(root: THREE.Object3D, clips: THREE.AnimationClip[]): ExplorerPlayer {
  function clip(name: string) {
    const c = clips.find((item) => item.name === name);
    if (!c) throw new Error('Missing Odysseus clip ' + name);
    return c;
  }
  const gestures: Gesture[] = ['IdleBeard', 'IdleStaff', 'IdleHat', 'IdleBack'];
  const lengths = {} as Record<Gesture, number>;
  for (const k of gestures) lengths[k] = clip(k).duration;
  const avatar = root.getObjectByName('Odysseus');
  let face: THREE.SkinnedMesh | undefined;
  root.traverse((obj) => {
    const skin = obj as THREE.SkinnedMesh;
    if (skin.isSkinnedMesh && skin.morphTargetDictionary?.Curious !== undefined) face = skin;
  });
  const head = root.getObjectByName('Head');
  const staff = root.getObjectByName('SunStaff');
  const socket = root.getObjectByName('RightHandSocket');
  if (
    !avatar ||
    !face?.morphTargetInfluences ||
    !face.morphTargetDictionary ||
    !head ||
    !staff ||
    !socket ||
    !staff.parent
  )
    throw new Error('Incomplete Odysseus rig');
  const weights = face.morphTargetInfluences,
    dict = face.morphTargetDictionary;
  // Keep the clip's numbers separate from gaze and blinking during navigation.
  const names = ['Curious', 'Smile', 'Blink', 'LookRight', 'LookLeft', 'Scrunch', 'LookUp'];
  if (weights.length !== 7 || names.some((k) => dict[k] === undefined))
    throw new Error('Missing v3 facial controls');
  const neutral = weights.slice(),
    animated = weights.slice();
  function restoreExpression() {
    for (let i = 0; i < weights.length; i++) weights[i] = animated[i]!;
  }
  const isLeg = (k: THREE.KeyframeTrack) => /^(Pelvis|(?:Left|Right)(?:Robe|Hem|Thigh|Shin|Foot))/.test(k.name);
  for (const name of gestures) {
    if (!clip(name).tracks.some((t) => t.name.includes('morphTargetInfluences')))
      throw new Error('Missing facial track in ' + name);
  }
  for (const name of ['Idle', 'Walk', 'Explore']) clip(name);
  const mixer = new THREE.AnimationMixer(root);
  const state = explorerState(lengths);
  function action(c: THREE.AnimationClip, legs: boolean) {
    const part = new THREE.AnimationClip(
      c.name + (legs ? 'Lower' : 'Upper'),
      c.duration,
      c.tracks.filter((k) => isLeg(k) === legs)
    );
    const a = mixer.clipAction(part);
    a.play();
    a.paused = true;
    a.setEffectiveWeight(0);
    return a;
  }
  const base = ['Idle', 'Walk', 'Explore'].map((k) => ({
    name: k,
    legs: action(clip(k), true),
    upper: action(clip(k), false),
    len: clip(k).duration,
  }));
  const extra = gestures.map((k) => ({ name: k, upper: action(clip(k), false), legs: action(clip(k), true) }));
  // Restore the last mixer pose before the next evaluation. Three may skip
  // writing a property if the underlying sample has stayed the same.
  const nativeHead = head.quaternion.clone();
  const nativePos = staff.position.clone(),
    nativeRot = staff.quaternion.clone();
  function restorePose() {
    head!.quaternion.copy(nativeHead);
    staff!.position.copy(nativePos);
    staff!.quaternion.copy(nativeRot);
    restoreExpression();
  }
  const offset = new THREE.Quaternion(),
    euler = new THREE.Euler();
  const tip = new THREE.Vector3(),
    hold = new THREE.Vector3();
  const staffParent = staff.parent;
  const localGrip = new THREE.Quaternion(),
    parentFrame = new THREE.Quaternion();
  function update(f: Frame) {
    const s = state.sample(f);
    if (!s) return;
    restorePose();
    const w = [1 - s.stride, s.stride * (1 - s.fast), s.stride * s.fast];
    base.forEach(({ name, legs, upper, len }, i) => {
      legs.time = upper.time = name === 'Idle' ? s.clock % len : s.phase * len;
      legs.setEffectiveWeight(w[i]! * (i === 0 ? 1 - s.weight : 1));
      upper.setEffectiveWeight(w[i]! * (1 - s.weight));
    });
    for (const { name, upper, legs } of extra) {
      legs.time = upper.time = s.gesture === name ? s.g : 0;
      legs.setEffectiveWeight(s.gesture === name ? (1 - s.stride) * s.weight : 0);
      upper.setEffectiveWeight(s.gesture === name ? s.weight : 0);
    }
    // The actions are paused. Their times come from the phase and one-shot clocks.
    mixer.update(f.dt);
    nativePos.copy(staff!.position);
    nativeRot.copy(staff!.quaternion);
    for (let i = 0; i < weights.length; i++) animated[i] = weights[i]!;
    nativeHead.copy(head!.quaternion);
    head!.quaternion.multiply(offset.setFromEuler(euler.set(s.pitch, s.yaw, s.roll, 'YXZ')));
    for (const [key, value] of Object.entries(s.face)) {
      const i = dict[key];
      if (i !== undefined) {
        // Mixer has already blended the gesture with the mesh's neutral weights.
        weights[i] = sat(animated[i]! + (1 - s.weight) * (value - neutral[i]!));
      }
    }
    // Correct only minor blend offsets. The clip controls staff orientation.
    socket!.getWorldPosition(hold);
    staffParent.worldToLocal(hold);
    if (s.gesture === 'IdleHat') {
      socket!.getWorldQuaternion(localGrip);
      staffParent.getWorldQuaternion(parentFrame);
      localGrip.premultiply(parentFrame.invert());
      staff!.quaternion.slerp(localGrip, s.weight * s.stride);
    }
    staff!.position.copy(hold);
    tip.set(0, -1.2, 0).applyQuaternion(staff!.quaternion).add(hold);
    if (tip.y < 0) staff!.position.y -= tip.y;
    return s;
  }
  update({ dt: 1e-5, distance: 0, steering: false, busy: false, wideClear: false });
  function dispose() {
    restorePose();
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
  }
  return { update, desiredSpeed: state.desiredSpeed, dispose };
}

// ============================================================================
// BODY-LOCAL FOCUS & STATIC GEOMETRY CLEARANCE HELPERS (SHARED BY BOTH STAGES)
// ============================================================================

/**
 * Transforms a world-space target position into Odysseus's unanimated body frame
 * (`+X` right, `+Y` up, `-Z` forward, yaw `wizardBodyYaw` about `+Y`) from eye level.
 * Returns `undefined` if the target is too close or outside the forward cone (`|right| >= 1.18 rad`).
 */
export function computeBodyLocalFocus(params: {
  wizardX: number;
  wizardZ: number;
  wizardBodyYaw: number;
  unitsPerModelMeter: number;
  targetId: string;
  targetX: number;
  targetY: number;
  targetZ: number;
}): Focus | undefined {
  const { wizardX, wizardZ, wizardBodyYaw, unitsPerModelMeter, targetId, targetX, targetY, targetZ } = params;
  if (!targetId) return undefined;
  const eyeY = EXPLORER_EYE_HEIGHT_MODEL_M * Math.max(0.1, unitsPerModelMeter);
  const wx = targetX - wizardX;
  const wy = targetY - eyeY;
  const wz = targetZ - wizardZ;
  const horiz = Math.hypot(wx, wz);
  if (!Number.isFinite(horiz) || horiz < 0.25) return undefined;

  const cosY = Math.cos(wizardBodyYaw);
  const sinY = Math.sin(wizardBodyYaw);
  // Body local frame: +X right = (cosY, 0, -sinY), -Z forward = (-sinY, 0, -cosY)
  const dx = wx * cosY - wz * sinY;
  const fwd = -wx * sinY - wz * cosY;
  const right = Math.atan2(dx, fwd);
  if (!Number.isFinite(right) || Math.abs(right) >= EXPLORER_FOCUS_MAX_RIGHT_RAD) {
    return undefined;
  }
  const up = Math.atan2(wy, Math.hypot(dx, fwd));
  return { id: targetId, right, up: Number.isFinite(up) ? up : 0 };
}

// Exact Great Hall static geometry anchors matching `greatHallWebglStage.ts`
const HALL_PHYSICAL_BACK_WALL_Z = 2.85;
const HALL_PHYSICAL_APSE_WALL_Z = -63.4;
const HALL_PHYSICAL_VAULT_CLEAR_HEIGHT_M = 13.15;
const HALL_PIER_Z_POSITIONS = [3.1, 0.5, -6.5, -20.5, -34.5, -48.5, -62.5] as const;
const HALL_PIER_X_ABS = 6.6;
const HALL_PIER_PLINTH_RADIUS_M = 0.96;
const HALL_BAY_OUTER_WALL_X_ABS = 7.2;
const HALL_BAY_OPENING_HALF_Z = 2.45;

/**
 * Checks whether a vertical cylinder of `(radiusModelM, heightModelM)` above soles (`y = 0`)
 * is clear of Great Hall walls, clustered Gothic piers, portal jambs, and vault ceiling.
 * Excludes the avatar itself and the floor.
 */
function isGreatHallCylinderClear(
  wizardX: number,
  wizardZ: number,
  radiusWorldM: number,
  heightWorldM: number
): boolean {
  if (!Number.isFinite(wizardX) || !Number.isFinite(wizardZ)) return false;
  if (heightWorldM > HALL_PHYSICAL_VAULT_CLEAR_HEIGHT_M) return false;

  // End walls (grand oak entrance doors at +2.85m, far apse wall at -63.4m)
  if (HALL_PHYSICAL_BACK_WALL_Z - wizardZ < radiusWorldM) return false;
  if (wizardZ - HALL_PHYSICAL_APSE_WALL_Z < radiusWorldM) return false;

  // Clustered Gothic piers at (±6.6, pz), plinth radius 0.96m
  const pierMinDist = HALL_PIER_PLINTH_RADIUS_M + radiusWorldM;
  for (let i = 0; i < HALL_PIER_Z_POSITIONS.length; i++) {
    const pz = HALL_PIER_Z_POSITIONS[i];
    if (Math.hypot(wizardX - HALL_PIER_X_ABS, wizardZ - pz) < pierMinDist) return false;
    if (Math.hypot(wizardX + HALL_PIER_X_ABS, wizardZ - pz) < pierMinDist) return false;
  }

  // Side walls / portal bay alcoves: outside portal openings the masonry wall stands at |x| = 5.55m;
  // inside an open portal bay, the outer portal sill sits at |x| = 7.2m and jamb returns at |z - archZ| = 2.15m.
  const absX = Math.abs(wizardX);
  let insideOpenBay: GreatHallArchwaySpec | null = null;
  for (let i = 0; i < GREAT_HALL_ARCHWAYS.length; i++) {
    const arch = GREAT_HALL_ARCHWAYS[i];
    if (
      Math.abs(wizardZ - arch.worldZ) <= HALL_BAY_OPENING_HALF_Z &&
      ((arch.side === 'left' && wizardX < 0) || (arch.side === 'right' && wizardX > 0))
    ) {
      insideOpenBay = arch;
      break;
    }
  }

  if (insideOpenBay) {
    // Check outer portal plane
    if (HALL_BAY_OUTER_WALL_X_ABS - absX < radiusWorldM) return false;
    // If stepped past the nave wall line, also check bay side jamb returns & arch springline
    if (absX + radiusWorldM > HALL_NAVE_HALF_WIDTH_X) {
      const distToBayJambZ = HALL_BAY_OPENING_HALF_Z - Math.abs(wizardZ - insideOpenBay.worldZ);
      if (distToBayJambZ < radiusWorldM) return false;
      // Pointed portal arch curves inward above y = 2.8m near the outer threshold
      if (heightWorldM > 2.8 && absX > HALL_NAVE_HALF_WIDTH_X) return false;
    }
  } else {
    if (HALL_NAVE_HALF_WIDTH_X - absX < radiusWorldM) return false;
  }

  return true;
}

export function computeGreatHallClearance(
  wizardX: number,
  wizardZ: number,
  unitsPerModelMeter = 1.0
): { hatClear: boolean; wideClear: boolean } {
  const s = Number.isFinite(unitsPerModelMeter) && unitsPerModelMeter > 0.1 ? unitsPerModelMeter : 1.0;
  return {
    hatClear: isGreatHallCylinderClear(
      wizardX,
      wizardZ,
      EXPLORER_HAT_CLEAR_RADIUS_M * s,
      EXPLORER_HAT_CLEAR_HEIGHT_M * s
    ),
    wideClear: isGreatHallCylinderClear(
      wizardX,
      wizardZ,
      EXPLORER_WIDE_CLEAR_RADIUS_M * s,
      EXPLORER_WIDE_CLEAR_HEIGHT_M * s
    ),
  };
}

// Subject Chamber elevated card monolith geometry bounds (`chamber3dMonolithCards.ts` / `subjectChamberMath.ts`)
const CHAMBER_CARD_BOTTOM_Y_M = 2.25;
const CHAMBER_CARD_HORIZONTAL_RADIUS_M = 1.05;
const CHAMBER_PORTAL_ARCH_SOFFIT_Y_M = 4.2;

function isSubjectChamberCylinderClear(
  wizardX: number,
  wizardZ: number,
  radiusWorldM: number,
  heightWorldM: number,
  conjuredCardNodes?: readonly ChamberCardWorldNode[],
  subjectId?: string
): boolean {
  if (!Number.isFinite(wizardX) || !Number.isFinite(wizardZ)) return false;

  // Circular stone terrace boundary
  const distFromCenter = Math.hypot(wizardX, wizardZ);
  if (CHAMBER_WALKABLE_RADIUS_M - distFromCenter < radiusWorldM) return false;

  // Freestanding Return Portal stone jamb columns at (±2.05, +13.2)
  const jambMinDist = CHAMBER_PORTAL_JAMB_COLLISION_RADIUS_M + radiusWorldM;
  if (
    Math.hypot(
      wizardX - (CHAMBER_RETURN_ARCH_X - CHAMBER_PORTAL_JAMB_OFFSET_X_M),
      wizardZ - CHAMBER_RETURN_ARCH_Z
    ) < jambMinDist
  ) {
    return false;
  }
  if (
    Math.hypot(
      wizardX - (CHAMBER_RETURN_ARCH_X + CHAMBER_PORTAL_JAMB_OFFSET_X_M),
      wizardZ - CHAMBER_RETURN_ARCH_Z
    ) < jambMinDist
  ) {
    return false;
  }

  // Return Portal overhead lintel if height exceeds arch soffit directly in doorway
  if (
    heightWorldM > CHAMBER_PORTAL_ARCH_SOFFIT_Y_M &&
    Math.abs(wizardX - CHAMBER_RETURN_ARCH_X) < CHAMBER_PORTAL_JAMB_OFFSET_X_M + radiusWorldM &&
    Math.abs(wizardZ - CHAMBER_RETURN_ARCH_Z) < 0.75 + radiusWorldM
  ) {
    return false;
  }

  // Conjured card sculpted stone lecterns (`0.76m` stone base) and overhead floating monoliths (`y >= 2.25m`, `r = 1.05m`)
  if (conjuredCardNodes && conjuredCardNodes.length > 0) {
    const plinthMinDist = 0.76 + radiusWorldM;
    const monolithMinDist = CHAMBER_CARD_HORIZONTAL_RADIUS_M + radiusWorldM;
    const hitsElevatedMonolith = heightWorldM >= CHAMBER_CARD_BOTTOM_Y_M;
    for (let i = 0; i < conjuredCardNodes.length; i++) {
      const node = conjuredCardNodes[i];
      const d = Math.hypot(wizardX - node.worldX, wizardZ - node.worldZ);
      if (d < plinthMinDist) return false;
      if (hitsElevatedMonolith && d < monolithMinDist) return false;
    }
  }

  // 10 Perimeter Hero Monuments
  const monuments = getSubjectPerimeterMonumentObstacles(subjectId);
  for (let i = 0; i < monuments.length; i++) {
    const m = monuments[i];
    if (Math.hypot(wizardX - m.worldX, wizardZ - m.worldZ) < m.footprintRadiusM + radiusWorldM) {
      return false;
    }
  }

  // 8 Observatory Vault Buttress Piers
  const piers = getSubjectVaultPierObstacles();
  for (let i = 0; i < piers.length; i++) {
    const p = piers[i];
    if (Math.hypot(wizardX - p.worldX, wizardZ - p.worldZ) < p.footprintRadiusM + radiusWorldM) {
      return false;
    }
  }

  return true;
}

export function computeSubjectChamberClearance(
  wizardX: number,
  wizardZ: number,
  unitsPerModelMeter = 1.0,
  conjuredCardNodes?: readonly ChamberCardWorldNode[],
  subjectId?: string
): { hatClear: boolean; wideClear: boolean } {
  const s = Number.isFinite(unitsPerModelMeter) && unitsPerModelMeter > 0.1 ? unitsPerModelMeter : 1.0;
  return {
    hatClear: isSubjectChamberCylinderClear(
      wizardX,
      wizardZ,
      EXPLORER_HAT_CLEAR_RADIUS_M * s,
      EXPLORER_HAT_CLEAR_HEIGHT_M * s,
      conjuredCardNodes,
      subjectId
    ),
    wideClear: isSubjectChamberCylinderClear(
      wizardX,
      wizardZ,
      EXPLORER_WIDE_CLEAR_RADIUS_M * s,
      EXPLORER_WIDE_CLEAR_HEIGHT_M * s,
      conjuredCardNodes,
      subjectId
    ),
  };
}
