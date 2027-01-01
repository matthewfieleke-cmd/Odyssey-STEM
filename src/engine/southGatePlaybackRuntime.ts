/**
 * South Gate Key & Two-Leaf Gate Playback Runtime (TypeScript integration of `SouthGatePlayback.mjs`
 * and the three verified `.events.json` choreography manifests at commit `3c9ba80`).
 *
 * Keeps all 3 pinned base Odysseus GLBs untouched: loads the 3 meshless animation-only GLBs
 * (`Odysseus-AcceptKey.glb`, `Odysseus-KeyBeltActions.glb`, `Odysseus-UseSouthGateKey.glb`),
 * discards their empty skeleton scenes after extracting `gltf.animations`, and drives the live
 * actor's existing `AnimationMixer` with exact monotonic `crossedContactEvents` handoffs!
 */

import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import type { SequentialGlbLoaderQueue } from './glbTextureBudget';
import type { SouthGateRigState } from './greatHallCourtyardGeometry';
import {
  SOUTH_GATE_SPEC,
  crossedContactEvents,
  type KeyContactMarker,
} from './southGateKeyMath';
import type { MountedSouthGateKeyKit } from './southGateKeyPropRuntime';

export type SouthGateKeyClipName =
  | 'AcceptKey'
  | 'DrawKey'
  | 'StowKey'
  | 'UseKeyUnlock'
  | 'PushSouthGateLeft'
  | 'LiftSouthGateDropBolt'
  | 'PushSouthGateRight';

export type SouthGateContactEventName =
  | 'accept'
  | 'draw'
  | 'stow'
  | 'insert'
  | 'turnStart'
  | 'deadboltFree'
  | 'turnReturn'
  | 'withdraw'
  | 'pushContact'
  | 'pushRelease'
  | 'leverGrip'
  | 'dropBoltFree'
  | 'leverRelease';

export type CurveKnot = readonly [number, number];

export interface SouthGateRigMutableState {
  deadboltRetract01: number;
  leftOpen01: number;
  dropBoltLift01: number;
  rightOpen01: number;
}

export interface SouthGateClipSpec {
  readonly name: SouthGateKeyClipName;
  readonly duration: number;
  readonly stanceId?: 'unlock' | 'pushLeft' | 'liftDropBolt' | 'pushRight';
  readonly stance?: { readonly x: number; readonly y: number; readonly z: number; readonly yawRad: number };
  readonly requires?: Partial<Record<keyof SouthGateRigMutableState, number>>;
  readonly lock?: {
    readonly faceInLeftLeaf: readonly [number, number, number];
    readonly startQuaternion: readonly [number, number, number, number];
  };
  readonly presentedKeyActorLocal?: {
    readonly m: readonly [number, number, number];
    readonly xyzw: readonly [number, number, number, number];
  };
  readonly events: readonly KeyContactMarker<SouthGateContactEventName>[];
  readonly curves?: {
    readonly insertionM?: readonly CurveKnot[];
    readonly turnRad?: readonly CurveKnot[];
    readonly deadboltRetract01?: readonly CurveKnot[];
    readonly leftOpen01?: readonly CurveKnot[];
    readonly dropBoltLift01?: readonly CurveKnot[];
    readonly rightOpen01?: readonly CurveKnot[];
  };
}

export const SOUTH_GATE_CLOSED_STATE: Readonly<SouthGateRigMutableState> = Object.freeze({
  deadboltRetract01: 0,
  leftOpen01: 0,
  dropBoltLift01: 0,
  rightOpen01: 0,
});

export const SOUTH_GATE_OPEN_STATE: Readonly<SouthGateRigMutableState> = Object.freeze({
  deadboltRetract01: 1,
  leftOpen01: 1,
  dropBoltLift01: 1,
  rightOpen01: 1,
});

/** Staging Z mark where Idle SunStaff (406 mm forward reach) stays clear of the closed South Gate during DrawKey/StowKey. */
export const SOUTH_GATE_STAGING_Z = 38.68;

/** Safe standing courtyard return spot inside `COURTYARD_WALK_MAX_Z = 37.04` after opening or interrupting the gate. */
export const SOUTH_GATE_SAFE_APPROACH = Object.freeze({
  x: 0.0,
  z: 36.65,
  yawRad: Math.PI,
});

export const SOUTH_GATE_ANIMATION_GLB_REL_PATHS = [
  'animations/Odysseus-AcceptKey.glb',
  'animations/Odysseus-KeyBeltActions.glb',
  'animations/Odysseus-UseSouthGateKey.glb',
] as const;

export const SOUTH_GATE_KEY_CLIPS: Readonly<Record<SouthGateKeyClipName, SouthGateClipSpec>> = Object.freeze({
  AcceptKey: {
    name: 'AcceptKey',
    duration: 3.4,
    presentedKeyActorLocal: {
      m: [-0.233, 1.273, -0.347],
      xyzw: [0.02635906, 0.993866801, 0.042023748, 0.098833122],
    },
    events: [
      { event: 'accept', timeSec: 0.7 },
      { event: 'stow', timeSec: 2.45 },
    ],
  },
  DrawKey: {
    name: 'DrawKey',
    duration: 1.25,
    events: [{ event: 'draw', timeSec: 0.55 }],
  },
  StowKey: {
    name: 'StowKey',
    duration: 1.3,
    events: [{ event: 'stow', timeSec: 0.7 }],
  },
  UseKeyUnlock: {
    name: 'UseKeyUnlock',
    duration: 2.55,
    stanceId: 'unlock',
    stance: { x: 0.02, y: 0, z: 38.76, yawRad: Math.PI },
    lock: {
      faceInLeftLeaf: [-2.7, 1.1, -0.1],
      startQuaternion: [0.5, -0.5, 0.5, -0.5],
    },
    events: [
      { event: 'insert', timeSec: 0.65 },
      { event: 'turnStart', timeSec: 0.9 },
      { event: 'deadboltFree', timeSec: 1.3 },
      { event: 'turnReturn', timeSec: 1.65 },
      { event: 'withdraw', timeSec: 1.9 },
    ],
    curves: {
      insertionM: [
        [0.65, 0],
        [0.9, 0.05],
        [1.65, 0.05],
        [1.9, 0],
      ],
      turnRad: [
        [0.9, 0],
        [1.3, Math.PI / 2],
        [1.32, Math.PI / 2],
        [1.65, 0],
      ],
      deadboltRetract01: [
        [0.9, 0],
        [1.3, 1],
      ],
    },
  },
  PushSouthGateLeft: {
    name: 'PushSouthGateLeft',
    duration: 1.16,
    stanceId: 'pushLeft',
    stance: { x: 0.06, y: 0, z: 38.94, yawRad: Math.PI },
    requires: { deadboltRetract01: 1 },
    events: [
      { event: 'pushContact', timeSec: 0.43 },
      { event: 'pushRelease', timeSec: 0.55 },
    ],
    curves: {
      leftOpen01: [
        [0.43, 0],
        [0.55, 0.012],
        [1.16, 1],
      ],
    },
  },
  LiftSouthGateDropBolt: {
    name: 'LiftSouthGateDropBolt',
    duration: 1.6,
    stanceId: 'liftDropBolt',
    stance: { x: -0.24, y: 0, z: 38.86, yawRad: Math.PI },
    requires: { deadboltRetract01: 1, leftOpen01: 1 },
    events: [
      { event: 'leverGrip', timeSec: 0.45 },
      { event: 'dropBoltFree', timeSec: 1.1 },
      { event: 'leverRelease', timeSec: 1.16 },
    ],
    curves: {
      dropBoltLift01: [
        [0.45, 0],
        [1.1, 1],
      ],
    },
  },
  PushSouthGateRight: {
    name: 'PushSouthGateRight',
    duration: 1.16,
    stanceId: 'pushRight',
    stance: { x: -0.36, y: 0, z: 38.94, yawRad: Math.PI },
    requires: { deadboltRetract01: 1, leftOpen01: 1, dropBoltLift01: 1 },
    events: [
      { event: 'pushContact', timeSec: 0.43 },
      { event: 'pushRelease', timeSec: 0.55 },
    ],
    curves: {
      rightOpen01: [
        [0.43, 0],
        [0.55, 0.012],
        [1.16, 1],
      ],
    },
  },
});

const _worldZAxis = new THREE.Vector3(0, 0, 1);

/** Hermite smoothstep evaluation over monotonically ordered `[timeSec, value]` knots. */
export function sampleSouthGateCurve(knots: readonly CurveKnot[], t: number): number {
  if (!Number.isFinite(t)) throw new Error('Expected a finite clip time');
  if (knots.length === 0) return 0;
  if (t <= knots[0]![0]) return knots[0]![1];
  for (let i = 1; i < knots.length; i++) {
    const [a, v] = knots[i - 1]!;
    const [b, w] = knots[i]!;
    if (t <= b) {
      const denom = b - a;
      if (denom <= 1e-9) return w;
      const u = (t - a) / denom;
      return v + (w - v) * u * u * (3 - 2 * u);
    }
  }
  return knots[knots.length - 1]![1];
}

/** Stately, heavy wrought-iron South Gate leaf swing duration per wing (seconds) after `pushContact`. */
export const SOUTH_GATE_LEAF_SWING_DURATION_SEC = 2.65;

/**
 * C¹ heavy wrought-iron gate swing envelope `[0..1]` over `durationSec` (default `2.65 s`):
 *   • Slow breakaway over the first `0.12 s` (`~0.012` at `pushRelease`, matching Odysseus's hand contact!)
 *   • Smooth heavy-iron swing through mid-arc (peaking around `t ≈ 0.38 * duration`)
 *   • Long, dignified inertial coast softly settling to `1.0` (`75°` open) with zero velocity snap!
 */
export function sampleHeavyIronGateSwing01(
  elapsedSec: number,
  durationSec = SOUTH_GATE_LEAF_SWING_DURATION_SEC
): number {
  if (!Number.isFinite(elapsedSec) || elapsedSec <= 0) return 0;
  if (!Number.isFinite(durationSec) || durationSec <= 1e-6) return 1;
  if (elapsedSec >= durationSec) return 1;
  const u = elapsedSec / durationSec;
  const p = 1 - Math.pow(1 - u, 1.45);
  return p * p * (3 - 2 * p);
}

/** Poses `SouthGateLeft`'s `LockTipTarget` child along its insertion travel and `+90°` turn about `+Z`. */
export function poseSouthGateLockTarget(
  target: THREE.Object3D,
  clip: SouthGateClipSpec,
  t: number
): void {
  const rig = clip.lock;
  if (!rig || !clip.curves?.insertionM || !clip.curves?.turnRad) return;
  target.position.set(rig.faceInLeftLeaf[0], rig.faceInLeftLeaf[1], rig.faceInLeftLeaf[2]);
  target.position.z += sampleSouthGateCurve(clip.curves.insertionM, t);
  target.quaternion.set(
    rig.startQuaternion[0],
    rig.startQuaternion[1],
    rig.startQuaternion[2],
    rig.startQuaternion[3]
  );
  target.rotateOnWorldAxis(_worldZAxis, sampleSouthGateCurve(clip.curves.turnRad, t));
  target.updateMatrixWorld(true);
}

/** Advances mutable South Gate latch/hinge channels from the clip curves while enforcing latch prerequisites. */
export function syncSouthGateFromClip(
  state: SouthGateRigMutableState,
  setSouthGateState: (next: SouthGateRigState) => void,
  clip: SouthGateClipSpec,
  t: number
): void {
  if (clip.requires) {
    for (const [k, requiredVal] of Object.entries(clip.requires) as Array<
      [keyof SouthGateRigMutableState, number]
    >) {
      if (state[k] !== requiredVal) {
        throw new Error(`${clip.name} requires ${k} = ${requiredVal} (got ${state[k]})`);
      }
    }
  }
  const curves = clip.curves;
  if (curves) {
    if (curves.deadboltRetract01) {
      state.deadboltRetract01 = sampleSouthGateCurve(curves.deadboltRetract01, t);
    }
    if (curves.leftOpen01) {
      state.leftOpen01 = sampleSouthGateCurve(curves.leftOpen01, t);
    }
    if (curves.dropBoltLift01) {
      state.dropBoltLift01 = sampleSouthGateCurve(curves.dropBoltLift01, t);
    }
    if (curves.rightOpen01) {
      state.rightOpen01 = sampleSouthGateCurve(curves.rightOpen01, t);
    }
  }
  setSouthGateState({ ...state });
}

/**
 * Advances a single South Gate Key clip from `prev` to `now` (monotone clip-local seconds,
 * initializing `prev = -1`), seeking the actor & lock frame at EVERY crossed contact marker
 * BEFORE swapping key parents so low-FPS ticks never drop or drift a handoff.
 */
export function advanceSouthGateClip(opts: {
  readonly clip: SouthGateClipSpec;
  readonly prev: number;
  readonly now: number;
  readonly seek: (timeSec: number) => void;
  readonly kit: MountedSouthGateKeyKit;
  readonly lockTarget?: THREE.Object3D | null;
  readonly state?: SouthGateRigMutableState;
  readonly setSouthGateState?: (next: SouthGateRigState) => void;
  readonly onMarker?: (event: SouthGateContactEventName, timeSec: number) => void;
}): number {
  const { clip, prev, now, seek, kit, lockTarget, state, setSouthGateState, onMarker } = opts;
  if (!Number.isFinite(prev) || !Number.isFinite(now) || now < prev) {
    throw new Error('Non-monotone South Gate clip clock');
  }
  const to = Math.min(clip.duration, Math.max(0, now));
  const applyAt = (t: number) => {
    seek(t);
    if (clip.lock && lockTarget) {
      poseSouthGateLockTarget(lockTarget, clip, t);
    }
    if (clip.stance && state && setSouthGateState) {
      syncSouthGateFromClip(state, setSouthGateState, clip, t);
    }
  };
  for (const { event, timeSec } of crossedContactEvents(clip.events, prev, to)) {
    applyAt(timeSec);
    switch (event) {
      case 'accept':
        kit.accept();
        break;
      case 'draw':
        kit.draw();
        break;
      case 'insert':
        if (lockTarget) kit.insert(lockTarget);
        break;
      case 'withdraw':
        kit.withdraw();
        break;
      case 'stow':
        kit.stow();
        break;
      default:
        break;
    }
    onMarker?.(event, timeSec);
  }
  applyAt(to);
  return to;
}

/**
 * Reduced-motion / Fire TV Lite / authoritative reload settle helper.
 * Applies stowed belt visibility and committed closed/open South Gate state in a single atomic call.
 */
export function settleSouthGateAndKey(opts: {
  readonly kit: MountedSouthGateKeyKit | null;
  readonly state: SouthGateRigMutableState;
  readonly setSouthGateState: (next: SouthGateRigState) => void;
  readonly earned: boolean;
  readonly unlocked: boolean;
  readonly presentationPending?: boolean;
}): void {
  const { kit, state, setSouthGateState, earned, unlocked, presentationPending = false } = opts;
  if (unlocked && !earned) {
    throw new Error('South Gate cannot be settled open without earned key');
  }
  if (kit) {
    if (earned && (!presentationPending || unlocked)) {
      kit.stow();
    } else {
      kit.restore(false);
    }
  }
  Object.assign(state, unlocked ? SOUTH_GATE_OPEN_STATE : SOUTH_GATE_CLOSED_STATE);
  setSouthGateState({ ...state });
}

export interface SouthGateProximityStatus {
  readonly near: boolean;
  readonly distToPlaneM: number;
  readonly facingGate: boolean;
}

/**
 * Pure standing proximity predicate for offering the South Gate action in the courtyard.
 * True when Odysseus is standing on the courtyard floor between the South stone piers (`|x| <= 2.65 m`),
 * within the South Gate approach zone (`Z in [35.24, 39.28]`, covering up to `1.80 m` back from the
 * `COURTYARD_WALK_MAX_Z = 37.04 m` courtyard walk stop), and facing generally toward the gate (`+Z`, within ~63°).
 */
export function evaluateSouthGateProximity(input: {
  readonly floorLevel: string;
  readonly wizardX: number;
  readonly wizardZ: number;
  readonly wizardBodyYaw: number;
  readonly seated: boolean;
}): SouthGateProximityStatus {
  const { floorLevel, wizardX, wizardZ, wizardBodyYaw, seated } = input;
  const distToPlaneM = Math.max(0, SOUTH_GATE_SPEC.gatePlaneZ - wizardZ);
  if (
    floorLevel !== 'courtyard' ||
    seated ||
    !Number.isFinite(wizardX) ||
    !Number.isFinite(wizardZ) ||
    !Number.isFinite(wizardBodyYaw)
  ) {
    return { near: false, distToPlaneM, facingGate: false };
  }
  // Canonical forward vector is (-sin(yaw), -cos(yaw)); gate lies along +Z => dot = -cos(yaw)
  const facingDot = -Math.cos(wizardBodyYaw);
  const facingGate = facingDot >= 0.45;
  const betweenPiers = Math.abs(wizardX) <= 2.65;
  const approachMinZ = Math.min(SOUTH_GATE_SPEC.gatePlaneZ - SOUTH_GATE_SPEC.promptOfferDistM, 35.24);
  const withinDist = wizardZ >= approachMinZ && wizardZ <= SOUTH_GATE_SPEC.gatePlaneZ;
  return {
    near: betweenPiers && withinDist && facingGate,
    distToPlaneM,
    facingGate,
  };
}

export interface LoadedSouthGateKeyAssets {
  readonly keyScene: THREE.Group;
  readonly keeperScene: THREE.Group;
  readonly clips: THREE.AnimationClip[];
}

/**
 * Loads `SouthGateKey.glb`, `BeltKeeper.glb`, and the three meshless animation-only GLBs
 * through the shared sequential GLB loader queue. Empty skeleton scenes in the animation GLBs
 * are discarded immediately after extracting their `AnimationClip` arrays.
 */
export async function loadSouthGateKeyAssets(opts: {
  readonly modelsBasePath: string;
  readonly glbQueue: SequentialGlbLoaderQueue;
}): Promise<LoadedSouthGateKeyAssets> {
  const prefix = opts.modelsBasePath.endsWith('/') ? opts.modelsBasePath : `${opts.modelsBasePath}/`;
  const [keyGltf, keeperGltf, acceptGltf, beltGltf, useGltf] = await Promise.all([
    opts.glbQueue.load(`${prefix}props/SouthGateKey.glb`, 0),
    opts.glbQueue.load(`${prefix}props/BeltKeeper.glb`, 0),
    opts.glbQueue.load(`${prefix}${SOUTH_GATE_ANIMATION_GLB_REL_PATHS[0]}`, 0),
    opts.glbQueue.load(`${prefix}${SOUTH_GATE_ANIMATION_GLB_REL_PATHS[1]}`, 0),
    opts.glbQueue.load(`${prefix}${SOUTH_GATE_ANIMATION_GLB_REL_PATHS[2]}`, 0),
  ] as [
    Promise<GLTF | null>,
    Promise<GLTF | null>,
    Promise<GLTF | null>,
    Promise<GLTF | null>,
    Promise<GLTF | null>,
  ]);

  if (!keyGltf || !keeperGltf) {
    throw new Error('SouthGateKey or BeltKeeper load cancelled');
  }
  const clips: THREE.AnimationClip[] = [
    ...(acceptGltf?.animations ?? []),
    ...(beltGltf?.animations ?? []),
    ...(useGltf?.animations ?? []),
  ];
  return {
    keyScene: keyGltf.scene,
    keeperScene: keeperGltf.scene,
    clips,
  };
}
