/**
 * Odysseus Explorer v4 (`gestureRevision === 4`) reference animation, travel,
 * archway selection, and single-avatar dissolve view binding module.
 *
 * Asset contract for `Odysseus-Explorer-v4.glb`:
 *   - `Odysseus` node `userData.gestureRevision === 4`
 *   - 61 skin joints, `OdysseusSkin` skinned mesh with 7 facial shapes
 *     (`Curious`, `Smile`, `Blink`, `LookRight`, `LookLeft`, `Scrunch`, `LookUp`)
 *   - `SunStaff`, `SunCore`, `RightHandSocket`, `Head`
 *   - 9 in-place animation clips:
 *       `Idle` (4.35 s), `Walk` (1.40 m / 1.40 s), `Explore` (1.62 m / 0.90 s),
 *       `IdleStaff` (3.4 s), `IdleBeard` (5.45 s), `IdleHat` (9 s), `IdleBack` (5.85 s),
 *       `StaffConjure` (2 s, peak at 1 s), `TransfigureSpread` (2 s, peak at 1 s)
 */

import * as THREE from 'three';

export const ODYSSEUS_EXPLORER_V4_FILENAME = 'Odysseus-Explorer-v4.glb';
export const ODYSSEUS_EXPLORER_V4_REVISION = 4;
export const ODYSSEUS_EXPLORER_V4_EXPECTED_JOINT_COUNT = 61;
export const ODYSSEUS_EXPLORER_V4_EXPECTED_SKINNED_MESH_COUNT = 1;
export const ODYSSEUS_EXPLORER_V4_SKIN_NAME = 'OdysseusSkin';
export const ODYSSEUS_EXPLORER_V4_GESTURES: readonly Gesture[] = [
  'IdleBeard',
  'IdleStaff',
  'IdleHat',
  'IdleBack',
] as const;
export const ODYSSEUS_EXPLORER_V4_INTERACTION_CLIPS = [
  'StaffConjure',
  'TransfigureSpread',
] as const;
export const ODYSSEUS_EXPLORER_V4_ALL_CLIPS = [
  'Idle',
  'Walk',
  'Explore',
  'IdleBeard',
  'IdleStaff',
  'IdleHat',
  'IdleBack',
  'StaffConjure',
  'TransfigureSpread',
] as const;
export const ODYSSEUS_EXPLORER_V4_MORPH_NAMES = [
  'Curious',
  'Smile',
  'Blink',
  'LookRight',
  'LookLeft',
  'Scrunch',
  'LookUp',
] as const;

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
  staffRaise01?: number;
  transfigureSpread01?: number;
  testOnce?: Gesture; // optional developer event, one tick
};

export type ExplorerV4Sample = {
  phase: number;
  fast: number;
  stride: number;
  clock: number;
  gesture: Gesture | undefined;
  g: number;
  weight: number;
  idleWeight: number;
  cast: number;
  wing: number;
  raise: number;
  spread: number;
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
};

export type ExplorerV4Player = {
  update: (f: Frame) => ExplorerV4Sample | undefined;
  dispose: () => void;
};

export type TravelController = ReturnType<typeof createTravel>;
export type ExplorerViewBinding = ReturnType<typeof bindExplorerView>;

const sat = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const a = sat(x);
  return a * a * (3 - 2 * a);
};
const damp = (a: number, b: number, dt: number, tau: number) =>
  a + (b - a) * -Math.expm1(-dt / tau);
const limit = (x: number, m: number) => Math.max(-m, Math.min(m, x));

// One intent per simulation step. x,z are a desired world heading, never the rendered yaw.
// In wheel mode x,z point FORWARD. For a path, remaining is to its stopping point in meters.
export type Motion = {
  dt: number;
  now: number;
  mode: 'drive' | 'goal' | 'wheel' | 'stop';
  x: number;
  z: number;
  amount?: number;
  remaining?: number;
  turning?: boolean;
  measured?: boolean;
  approach?: number; // distance to the entrance zone only when intentionally approaching it
  maxPace?: number; // optional brisk walk/sprint pace override (defaults to 1.8 when omitted)
};

export function createTravel() {
  let speed = 0,
    lastX = 0,
    lastZ = 0,
    queue = 0,
    lastAt = -Infinity,
    peak = 0,
    falling = 0,
    recent = 0;
  let muted = false;
  let previous: Motion['mode'] = 'stop';
  function reset() {
    speed = lastX = lastZ = queue = peak = falling = recent = 0;
    previous = 'stop';
    lastAt = -Infinity;
    muted = false;
  }
  // Drain late momentum events from the same scroll burst after arrival or a turn.
  function brakeWheel() {
    if (recent !== 0) muted = true;
    queue = speed = 0;
  }
  // Call once from the input handler. Use the same monotonic seconds as step().
  function wheel(meters: number, now: number) {
    if (!Number.isFinite(meters) || !Number.isFinite(now) || !meters) return;
    const a = Math.abs(meters),
      dir = Math.sign(meters);
    if (now - lastAt > 0.115 || now < lastAt || dir * recent < 0) reset();
    if (muted) {
      lastAt = now;
      return;
    }
    const prev = Math.abs(recent);
    falling = a < prev * 0.97 ? falling + 1 : a > prev * 1.2 ? 0 : falling;
    recent = meters;
    lastAt = now;
    peak = Math.max(peak, a);
    // Ignore a dwindling trackpad tail. A fresh burst or reversal takes effect immediately.
    if (falling >= 3 && a < 0.34 * peak) {
      brakeWheel();
      return;
    }
    if (a > prev * 1.4) peak = a;
    queue = dir * Math.min(0.105, Math.abs(queue) + a);
  }
  function step(m: Motion) {
    const dt = m.dt,
      roll = m.mode === 'wheel',
      path = m.mode === 'goal';
    const len = Math.hypot(m.x, m.z);
    const stop = () => {
      if (muted || previous === 'wheel') {
        brakeWheel();
        previous = 'stop';
      } else reset();
      return { x: 0, z: 0, meters: 0 };
    };
    if (
      !Number.isFinite(dt) ||
      dt <= 0 ||
      !Number.isFinite(m.now) ||
      !(len > 1e-6) ||
      !Number.isFinite(len) ||
      m.mode === 'stop'
    )
      return stop();
    if (roll && m.turning) {
      brakeWheel();
      return stop();
    }
    if (!roll && recent !== 0 && !muted) brakeWheel();
    if (roll && (!queue || m.now - lastAt > 0.085 || m.now < lastAt)) {
      // Remember tail detection until the next event even when the queue is empty.
      speed = 0;
      return { x: 0, z: 0, meters: 0 };
    }
    const sign = roll ? Math.sign(queue) : 1;
    const x = (m.x * sign) / len,
      z = (m.z * sign) / len;
    const dot = lastX * x + lastZ * z;
    if (previous !== m.mode || dot < 0.25) speed = 0;
    previous = m.mode;
    lastX = x;
    lastZ = z;
    const left = path ? (m.remaining ?? 0) : roll ? Math.abs(queue) : Infinity;
    const input = sat(m.amount ?? 1);
    if (!(left > 1e-6) || (path && !Number.isFinite(left)) || !(input > 0)) return stop();
    const customPace =
      !m.measured && m.maxPace !== undefined && Number.isFinite(m.maxPace) && m.maxPace > 0
        ? m.maxPace
        : undefined;
    let pace = m.measured ? 1 : (customPace ?? 1.8);
    // Only slow down at the chosen entrance, never while passing adjacent archways.
    if (m.approach !== undefined && Number.isFinite(m.approach))
      pace = Math.min(pace, 0.88 + 0.92 * ease((m.approach - 0.1) / 0.68));
    if (path) {
      const pathCap = customPace !== undefined ? Math.max(0.8, customPace * 0.55) : 0.8;
      pace = Math.min(
        pace,
        pathCap + (pace - pathCap) * ease((left - 0.09) / 0.68),
        Math.sqrt(2 * 16 * left)
      );
    }
    const target = pace * input;
    if (speed === 0) speed = Math.min(target, customPace !== undefined ? Math.max(0.48, pace * 0.34) : 0.48);
    const accel = customPace !== undefined && pace > 1.8 ? Math.max(10, pace * 5.2) : 10;
    speed = Math.min(target, speed + accel * dt);
    const meters = Math.min(left, speed * dt);
    if (roll) queue = sign * Math.max(0, left - meters);
    if (path && meters >= left - 1e-6) reset();
    return { x: x * meters, z: z * meters, meters };
  }
  return { step, reset, wheel, brakeWheel };
}

// Only pass currently usable archways. Preserve ordinary look selection away from a pad.
export function archwayChoice(
  current: string | undefined,
  lookedAt: string | undefined,
  usable: readonly { id: string; insidePad: boolean; distance: number }[]
) {
  let best: string | undefined,
    near = Infinity;
  for (const door of usable) {
    if (!door.insidePad) continue;
    if (door.id === current) return current;
    if (door.distance < near) {
      best = door.id;
      near = door.distance;
    }
  }
  return best ?? lookedAt;
}

const fade = (x: number) => {
  const t = sat(x);
  return sat(t * t * t * (10 + t * (-15 + 6 * t)));
};
const towards = (a: number, b: number, d: number) => a + limit(b - a, d);

export function explorerState(seconds: Record<Gesture, number>, random = Math.random) {
  let raise = 0,
    spread = 0,
    clock = 0,
    idle = 0,
    phase = 0,
    moving = 0,
    fast = 0;
  let last: Gesture | undefined,
    gesture: Gesture | undefined,
    g = 0,
    rate = 1,
    returning = 0;
  const gestures: Gesture[] = ['IdleBeard', 'IdleStaff', 'IdleHat', 'IdleBack'];
  const interval = () => 30 + 5 * random();
  let next = interval();
  let remaining = gestures.slice();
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
  function sample(f: Frame): ExplorerV4Sample | undefined {
    const dt = f.dt;
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    const m = Number.isFinite(f.distance) ? Math.max(0, f.distance) : 0,
      speed = m / dt;
    clock += dt;
    const wishRaise = sat(f.staffRaise01 || 0),
      wishSpread = sat(f.transfigureSpread01 || 0);
    // Follow the native curves. Ease discrete state changes without delaying player input.
    raise = towards(raise, wishRaise, dt / 0.38);
    spread = towards(spread, wishSpread, dt / 0.36);
    const wing = fade(spread / 0.42),
      cast = (1 - wing) * fade(raise / 0.42);
    const busy = f.busy || raise > 0 || spread > 0;
    fast = damp(fast, ease((speed - 1) / 0.69), dt, 0.066);
    phase = (phase + m / (1.4 + 0.22 * fast)) % 1;
    moving = towards(moving, speed > 0.012 ? 1 : 0, dt / (speed > 0.012 ? 0.125 : 0.175));
    const stride = ease(moving);
    const quiet = !busy && !f.steering && speed < 0.012 && !f.reducedMotion;
    if (!quiet && idle > 0) next = interval();
    idle = quiet ? idle + dt : 0;
    if (!gesture && quiet && moving === 0 && (f.testOnce || idle + 1e-9 >= next)) {
      const safe = (k: Gesture) =>
        (k !== 'IdleHat' || (f.hatClear ?? f.wideClear)) &&
        (k !== 'IdleBack' || f.wideClear);
      let pick = f.testOnce;
      if (!pick) {
        const eligible = (k: Gesture) => k !== last && safe(k);
        let choices = remaining.filter(eligible);
        if (!choices.length) {
          remaining = gestures.slice();
          choices = remaining.filter(eligible);
        }
        if (choices.length) pick = choices[Math.floor(random() * choices.length)];
      }
      if (pick && safe(pick)) {
        if (!f.testOnce) remaining = remaining.filter((k) => k !== pick);
        gesture = pick;
        last = pick;
        g = 0;
        rate = 1;
        returning = 0;
        idle = 0;
        next = interval();
      }
    }
    if (gesture) {
      const len = seconds[gesture];
      if (
        !returning &&
        (!quiet ||
          (gesture === 'IdleBack' && !f.wideClear) ||
          (gesture === 'IdleHat' && !(f.hatClear ?? f.wideClear)))
      ) {
        // Smoothly change velocity along the existing path. Legs are free immediately.
        returning = (g < len * 0.5 ? -1 : 1) * Math.min(2.35, 1 + Math.min(g, len - g) * 0.76);
      }
      if (returning) rate = towards(rate, returning, dt * 13);
      g += dt * rate;
      if (g <= 0 || g >= len || wing + cast >= 0.999999) {
        gesture = undefined;
        g = returning = 0;
      }
    }
    const span = gesture === 'IdleStaff' ? 0.59 : 0.46;
    const gw = gesture ? fade(g / span) * fade((seconds[gesture] - g) / span) : 0;
    const idleWeight = gw * Math.max(0, 1 - wing - cast);
    const weight = sat(idleWeight + cast + wing);
    const focus = f.focus && !busy && Math.abs(f.focus.right) < 1.18 ? f.focus : undefined;
    if ((focus?.id || '') !== focusId) {
      focusId = focus?.id || '';
      dwell = 0;
    }
    const prev = dwell;
    dwell = focus ? dwell + dt : 0;
    if (prev < 0.28 && dwell >= 0.28 && attention <= 0 && !gesture && !f.reducedMotion)
      attention = 1.85;
    if (f.arrived && !busy && !f.reducedMotion && !gesture) smile = 1.9;
    const pulse = (left: number, total: number) =>
      ease((total - left) / 0.24) * ease(left / 0.79);
    const notice = pulse(attention, 1.85),
      pleased = pulse(smile, 1.9);
    attention = Math.max(0, attention - dt);
    smile = Math.max(0, smile - dt);
    const direct = focus && dwell > 0.2 && !f.reducedMotion ? 1 : 0;
    const strength =
      direct * (1 - weight) * (1 - 0.45 * stride) * (0.46 + 0.54 * ease((3.8 - dwell) / 1.4));
    const side = limit(focus?.right || 0, 0.75),
      up = limit(focus?.up || 0, 0.45);
    const still = f.reducedMotion || busy;
    yaw = damp(yaw, -limit(side * 0.69, 0.32) * strength, dt, 0.17);
    pitch = damp(pitch, limit(up * 0.8, 0.16) * strength, dt, 0.18);
    roll = damp(roll, limit(-side * 0.12, 0.055) * strength * notice, dt, 0.27);
    glance = damp(glance, still ? 0 : limit(side * 1.8 * strength, 0.93), dt, 0.07);
    brow = damp(
      brow,
      still
        ? 0.16
        : 0.225 + 0.029 * Math.sin(1.06 * clock) + 0.079 * stride + 0.5 * notice * (1 - weight),
      dt,
      0.14
    );
    warmth = damp(
      warmth,
      still ? 0.15 : 0.213 + 0.028 * Math.sin(0.74 * clock) + 0.043 * stride + 0.36 * pleased,
      dt,
      0.2
    );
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
      idleWeight,
      cast,
      wing,
      raise,
      spread,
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
  return { sample };
}

// Pass the loaded GLTF scene, never the controller or the camera.
export function createExplorer(root: THREE.Object3D, clips: THREE.AnimationClip[]): ExplorerV4Player {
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
    avatar?.userData.gestureRevision !== 4 ||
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
    throw new Error('Missing v4 facial controls');
  const neutral = weights.slice(),
    animated = weights.slice();
  function restoreExpression() {
    for (let i = 0; i < weights.length; i++) weights[i] = animated[i]!;
  }
  const isLeg = (k: THREE.KeyframeTrack) =>
    /^(Pelvis|(?:Left|Right)(?:Robe|Hem|Thigh|Shin|Foot))/.test(k.name);
  for (const name of [...gestures, 'StaffConjure', 'TransfigureSpread']) {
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
  const extra = [...gestures, 'StaffConjure', 'TransfigureSpread'].map((k) => ({
    name: k,
    len: clip(k).duration,
    upper: action(clip(k), false),
    legs: action(clip(k), true),
  }));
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
    for (const { name, upper, legs, len } of extra) {
      // Both interaction clips reach their peak at the midpoint. Game progress
      // samples the first half in either direction, including a held peak.
      let time = 0,
        weight = 0;
      if (name === 'StaffConjure') {
        time = 0.5 * len * s.raise;
        weight = s.cast;
      } else if (name === 'TransfigureSpread') {
        time = 0.5 * len * s.spread;
        weight = s.wing;
      } else if (s.gesture === name) {
        time = s.g;
        weight = s.idleWeight;
      }
      legs.time = upper.time = time;
      legs.setEffectiveWeight((1 - s.stride) * weight);
      upper.setEffectiveWeight(weight);
    }
    // The actions are paused. Their times come from the phase and one-shot clocks.
    mixer.update(0);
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
      staff!.quaternion.slerp(localGrip, s.idleWeight * s.stride);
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
  return { update, dispose };
}

// Install once on the displayed clone before first render. Pass dedicated visual roots.
// The stage owns Odie's existing dissolve, timing, FX and path.
export function hideLegacy(roots: readonly THREE.Object3D[]) {
  for (const obj of roots) obj.visible = false;
}

export type ViewConfig = {
  avatar: THREE.Object3D;
  bird: THREE.Object3D;
  legacy: readonly THREE.Object3D[];
  patch?: (material: THREE.MeshStandardMaterial) => void;
  setWizardCut?: (amountGone: number, clock: number) => void;
  setBirdCut: (amountGone: number, clock: number) => void;
  setSunStrength?: (amountVisible: number) => void;
};

export function bindExplorerView(c: ViewConfig) {
  const { avatar, bird, legacy } = c;
  hideLegacy(legacy);
  const native = !!c.patch && !!c.setWizardCut;
  const originals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  const copies = new Map<THREE.Material, THREE.Material>();
  const shadows = new Map<THREE.Mesh, boolean>();
  function clone(src: THREE.Material) {
    let mat = copies.get(src);
    if (!mat) {
      mat = src.clone();
      copies.set(src, mat);
      const pbr = mat as THREE.MeshStandardMaterial;
      if (native && pbr.isMeshStandardMaterial) c.patch!(pbr);
      else {
        // Fallback for a material without the shader. Keep this same geometry.
        mat.transparent = true;
        mat.depthWrite = false;
      }
      mat.needsUpdate = true;
    }
    return mat;
  }
  function dispose() {
    originals.forEach((original, m) => {
      m.material = original;
      m.castShadow = shadows.get(m)!;
    });
    copies.forEach((mat) => mat.dispose());
    originals.clear();
    copies.clear();
    shadows.clear();
  }
  try {
    avatar.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      originals.set(mesh, mesh.material);
      shadows.set(mesh, mesh.castShadow);
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(clone)
        : clone(mesh.material);
    });
  } catch (err) {
    dispose();
    throw err;
  }
  function present(odie01: number, clock: number, onStage = true) {
    // 0 = Odysseus, 1 = Odie. One cut value controls both sides in both directions.
    const p = sat(odie01 || 0);
    hideLegacy(legacy);
    if (native) c.setWizardCut!(p, clock);
    c.setBirdCut(1 - p, clock);
    copies.forEach((mat, src) => {
      if (!native || !(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial)
        mat.opacity = src.opacity * (1 - p);
    });
    shadows.forEach((cast, mesh) => {
      mesh.castShadow = cast && p === 0 && onStage;
    });
    c.setSunStrength?.(onStage ? 1 - p : 0);
    avatar.visible = onStage && p < 1;
    bird.visible = onStage && p > 0;
  }
  return { present, dispose };
}

/**
 * Pure helper mapping Subject Chamber in-world dive/return timeline progress to
 * the single complementary `odie01` reveal cut (`0` = fully visible Odysseus,
 * `1` = fully visible Odie) for `bindExplorerView.present(odie01, clock, onStage)`.
 */
export function computeExplorerV4DiveOdie01(rawT01: number): number {
  const t = sat(rawT01);
  if (t <= 0.16) return 0;
  if (t >= 0.47) return 1;
  return ease((t - 0.16) / (0.47 - 0.16));
}

export function computeExplorerV4ReturnOdie01(rawT01: number): number {
  const t = sat(rawT01);
  if (t <= 0.44) return 1;
  if (t >= 0.77) return 0;
  return 1 - ease((t - 0.44) / (0.77 - 0.44));
}

export type GroundState = {
  wizardX: number;
  wizardZ: number;
  targetWizardX: number;
  targetWizardZ: number;
};

export interface V4TouchRouteOpts {
  isTouchWheel?: boolean;
  isDesktopWheel?: boolean;
  sprintHeld?: boolean;
}

export interface V4TouchRoute {
  push: (units: number, opts?: V4TouchRouteOpts) => void;
  afterNavigation: () => void;
  end: (clearManualTarget: boolean) => void;
  readonly active: boolean;
}

/**
 * Separates mobile virtual thumb-wheel & desktop scroll-wheel target glide ownership
 * from custom v4 travel so wheel input runs through the smooth damped target navigation
 * while keeping Odysseus v4 as the sole visible animated player.
 */
export function createV4TouchRoute(
  nav: GroundState,
  clearV4Input: () => void,
  originalTouchThrust: (units: number, opts?: V4TouchRouteOpts) => void
): V4TouchRoute {
  let ownsMove = false;

  function push(units: number, opts?: V4TouchRouteOpts) {
    if (!Number.isFinite(units) || units === 0) return;
    if (!ownsMove) {
      // Clear only stale v4 commands. Keep the original navigation target intact.
      clearV4Input();
      ownsMove = true;
    }
    originalTouchThrust(units, opts);
  }

  function afterNavigation() {
    if (
      ownsMove &&
      Math.hypot(nav.targetWizardX - nav.wizardX, nav.targetWizardZ - nav.wizardZ) < 0.000001
    ) {
      ownsMove = false;
    }
  }

  // Call before a different input takes over. Keep a scripted target if one has taken over.
  function end(clearManualTarget: boolean) {
    if (ownsMove && clearManualTarget) {
      nav.targetWizardX = nav.wizardX;
      nav.targetWizardZ = nav.wizardZ;
    }
    ownsMove = false;
  }

  return {
    push,
    afterNavigation,
    end,
    get active() {
      return ownsMove;
    },
  };
}

