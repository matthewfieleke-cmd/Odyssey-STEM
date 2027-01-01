/**
 * Lazy-Loaded Draco GLB Wildlife Runtime for the Abbey Courtyard:
 *   • 1 Hero Indian Peacock (`assets/models/wildlife/Peacock.glb`, subtle iridescent Fresnel sheen)
 *   • 2–4 Active Eurasian Red Squirrels (`assets/models/wildlife/Squirrel.glb` via `SkeletonUtils.clone`)
 *     + real sculpted 3D fallen oak acorns that squirrels collect, nibble, and carry up into branches
 *   • 3–6 Active European Robins (`assets/models/wildlife/Songbird.glb` via `SkeletonUtils.clone`)
 *     + scenic Abbey flight tours, mid-air anti-overlap, and garden-soil earthworm foraging
 *
 * Loads lazily ONLY once the entrance doors begin opening or Odysseus enters the courtyard,
 * keeping initial Great Hall startup & Fire Stick interior VRAM overhead strictly ZERO!
 */

import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {
  applyGlbTextureBudget,
  createSequentialGlbLoaderQueue,
  disposeTextureAndImage,
  type SequentialGlbLoaderQueue,
} from './glbTextureBudget';
import {
  createValleyEagleState,
  stepValleyEagleState,
  VALLEY_EAGLE_PERCHES,
  VALLEY_EAGLE_SPEC,
  type ValleyEagleClipName,
  type ValleyEagleState,
} from './abbeyfordVillageMath';
import {
  createCourtyardAcorns,
  createCourtyardBees,
  createCourtyardRabbits,
  createCourtyardSongbirds,
  createCourtyardSquirrels,
  createInitialPeacockState,
  resetWildlifeTransientForaging,
  stepCourtyardAcorns,
  stepCourtyardBees,
  stepPeacockState,
  stepRabbitState,
  stepSongbirdState,
  stepSquirrelState,
  type CourtyardAcornState,
  type CourtyardBeeState,
  type PeacockAgentState,
  type RabbitAgentState,
  type SongbirdAgentState,
  type SquirrelAgentState,
  type WildlifeOdysseusContext,
} from './greatHallWildlifeMath';

export interface CourtyardWildlifeRuntimeOptions {
  readonly basePath?: string;
  readonly dracoDecoderPath?: string;
  readonly glbQueue?: SequentialGlbLoaderQueue;
  /** Prefer GPU-native 1024px `*.ktx2.glb` wildlife assets on constrained tiers (Peacock only; Songbird/Squirrel bypass v1 KTX2). */
  readonly useKtx2Variants?: boolean;
  readonly isFireTv: boolean;
  readonly isMobile: boolean;
  readonly castShadows: boolean;
  readonly squirrelCount?: number;
  readonly rabbitCount?: number;
  readonly songbirdCount?: number;
  readonly beeCount?: number;
  readonly peacockColorCap?: number;
  readonly peacockDetailCap?: number;
  readonly smallWildlifeColorCap?: number;
  readonly smallWildlifeDetailCap?: number;
  readonly maxAnisotropy?: number;
  readonly disableMipmaps?: boolean;
  readonly onLoaded?: () => void;
}

export interface WildlifeCameraContext {
  readonly camX: number;
  readonly camY: number;
  readonly camZ: number;
  /** Unit XZ horizontal forward direction of camera. */
  readonly fwdX: number;
  readonly fwdZ: number;
  /** Active optical telephoto zoom factor (`1.0 .. 4.0`) so zoomed-in distant wildlife animates at full 60 Hz. */
  readonly opticalZoomFactor?: number;
  /** Currently Tap-to-Focused target ID (never distance-culled or LOD-throttled during takeoff/flight). */
  readonly focusedTargetId?: string | null;
}

export interface InspectableWildlifeDescriptor {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Generous world pick radius (meters) so tiny robins & squirrels are effortless to tap on touch screens. */
  readonly pickRadiusM: number;
  readonly idealDistM: number;
  readonly minDistM: number;
  readonly maxDistM: number;
}

export interface WildlifeTargetKinematics {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yawRad: number;
  /** Settled perch facing yaw (radians) while landing or perched so lookout camera aligns to the exact perch vista. */
  readonly perchYawRad?: number;
  /** Optional perched camera orbit distance override (meters). */
  readonly perchCameraDistM?: number;
  /** Optional perched camera pitch override (radians). */
  readonly perchCameraPitchRad?: number;
  /** Optional vertical look-point offset (meters over vista ray). */
  readonly perchLookDownOffsetY?: number;
  readonly pitchRad: number;
  readonly isFlying: boolean;
  /** True when the focused Peacock or interior-touring Robin is currently inside the Great Hall nave. */
  readonly isInsideHall?: boolean;
  /** True while a robin is perched on a cathedral wall ledge or interior balustrade overlooking a vista. */
  readonly isWallBackedPerch?: boolean;
  /** True for miniature bumblebees so the camera switches to true tiny-scale macro perspective! */
  readonly macroScale?: boolean;
  /** Eye height above the target's anchor center when in Animal First-Person. */
  readonly eyeOffsetY: number;
  /** Forward offset along animal heading so Animal First-Person sits cleanly at the eyes/beak. */
  readonly eyeForwardM: number;
}

export type WildlifeAnimLodMode = 'full' | 'half' | 'paused';

/**
 * Pure LOD classifier throttling skeletal AnimationMixer skinning work for distant or
 * off-camera courtyard wildlife while keeping logical AI positions stepping smoothly:
 *   • `'full'`   — close-up / hero actor in front of camera (60 Hz)
 *   • `'half'`   — mid-distance (`18–34m`) in front of camera (accumulated ~25 Hz)
 *   • `'paused'` — far (`> 36m`) or behind the camera (`dot < -0.25 && dist > 10m`)
 */
export function computeWildlifeAnimLodMode(
  distM: number,
  forwardDot: number,
  isHero: boolean
): WildlifeAnimLodMode {
  const nearThresh = isHero ? 24 : 18;
  const farThresh = isHero ? 44 : 36;
  if (distM > farThresh) return 'paused';
  if (distM > 10 && forwardDot < -0.25) return 'paused';
  if (distM <= nearThresh) return 'full';
  return 'half';
}

interface AnimatedActorInstance<TClip extends string> {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Map<TClip, THREE.AnimationAction>;
  activeClip: TClip | null;
  accumDtSec: number;
  /** Optional procedural earthworm mesh attached to robin beak when native v2 worm bone is absent. */
  wormMesh?: THREE.Mesh | null;
}

export interface CourtyardWildlifeRuntime {
  readonly group: THREE.Group;
  ensureLoaded: () => void;
  unload: () => void;
  update: (
    dtSec: number,
    odysseus: WildlifeOdysseusContext,
    reducedMotion: boolean,
    cameraCtx?: WildlifeCameraContext
  ) => void;
  setOutdoorVisible: (outdoorVisible: boolean) => void;
  /** Hides a specific wildlife actor's mesh while keeping its AI & kinematics live (used in Animal First-Person). */
  setHiddenTargetId: (id: string | null) => void;
  isPeacockInsideHall: () => boolean;
  /** True while any European Robin is flying through the open doorway or touring inside the Great Hall. */
  hasBirdInsideHall: () => boolean;
  isLoaded: () => boolean;
  getLoadedCount: () => number;
  /** Returns all currently visible courtyard/hall wildlife actors for Tap-to-Focus picking. */
  getInspectableTargets: () => InspectableWildlifeDescriptor[];
  /** Returns the latest live world center of a focused wildlife actor by ID, or null if unavailable. */
  getTargetPositionById: (id: string) => { x: number; y: number; z: number } | null;
  /** Returns full live 3D kinematics (position, heading, pitch, flight state, FPS eye offset) for a focused animal. */
  getTargetKinematicsById: (id: string) => WildlifeTargetKinematics | null;
  /** Returns live read-only wildlife state slices driving courtyard lawn blade contact deformation. */
  getLawnContactActors: () => {
    readonly rabbits: readonly RabbitAgentState[];
    readonly squirrels: readonly SquirrelAgentState[];
    readonly peacock: PeacockAgentState;
    readonly songbirds: readonly SongbirdAgentState[];
  };
  dispose: () => void;
}

/**
 * Runtime symmetry repair for `Squirrel.glb` v1 `ForageNibble`:
 * Detects when the right forearm/elbow/wrist has an un-mirrored inward kink (`> 20°` angular
 * asymmetry vs the clean left arm) and mirrors `Sq_ArmR`, `Sq_ElbowR`, and `Sq_WristR` cleanly
 * across the sagittal YZ plane (`pos.x -> -x`, `quat -> [qx, -qy, -qz, qw]` with continuous
 * hemisphere signs) so both paws cradle and gently turn the acorn symmetrically.
 * Automatically steps aside if `Squirrel.glb` v2 already ships with clean right-arm symmetry!
 */
function repairSquirrelForageRightArm(animations: readonly THREE.AnimationClip[]): void {
  const forage = animations.find((a) => a.name === 'ForageNibble');
  if (!forage) return;

  const findTrack = (name: string) => forage.tracks.find((t) => t.name === name);
  const elbowL = findTrack('Sq_ElbowL.quaternion');
  const elbowR = findTrack('Sq_ElbowR.quaternion');
  if (!elbowL || !elbowR) return;

  // Measure peak asymmetry on Sq_ElbowR vs YZ-mirrored Sq_ElbowL
  const sampleCount = Math.min(elbowL.values.length, elbowR.values.length) >> 2;
  let maxAsymDeg = 0;
  for (let k = 0; k < sampleCount; k++) {
    const o = k * 4;
    const mx = elbowL.values[o];
    const my = -elbowL.values[o + 1];
    const mz = -elbowL.values[o + 2];
    const mw = elbowL.values[o + 3];
    const dot = Math.abs(
      mx * elbowR.values[o] +
        my * elbowR.values[o + 1] +
        mz * elbowR.values[o + 2] +
        mw * elbowR.values[o + 3]
    );
    const deg = (2 * Math.acos(Math.min(1, dot)) * 180) / Math.PI;
    if (deg > maxAsymDeg) maxAsymDeg = deg;
  }
  if (maxAsymDeg <= 20) return;

  const mirrorQuatTrack = (leftName: string, rightName: string) => {
    const lTrack = findTrack(leftName);
    const rTrack = findTrack(rightName);
    if (!lTrack || !rTrack) return;
    const n = Math.min(lTrack.values.length, rTrack.values.length) >> 2;
    let prevX = 0;
    let prevY = 0;
    let prevZ = 0;
    let prevW = 1;
    for (let k = 0; k < n; k++) {
      const o = k * 4;
      let qx = lTrack.values[o];
      let qy = -lTrack.values[o + 1];
      let qz = -lTrack.values[o + 2];
      let qw = lTrack.values[o + 3];
      if (k > 0 && qx * prevX + qy * prevY + qz * prevZ + qw * prevW < 0) {
        qx = -qx;
        qy = -qy;
        qz = -qz;
        qw = -qw;
      }
      rTrack.values[o] = qx;
      rTrack.values[o + 1] = qy;
      rTrack.values[o + 2] = qz;
      rTrack.values[o + 3] = qw;
      prevX = qx;
      prevY = qy;
      prevZ = qz;
      prevW = qw;
    }
  };

  mirrorQuatTrack('Sq_ArmL.quaternion', 'Sq_ArmR.quaternion');
  mirrorQuatTrack('Sq_ElbowL.quaternion', 'Sq_ElbowR.quaternion');
  mirrorQuatTrack('Sq_WristL.quaternion', 'Sq_WristR.quaternion');

  // Mirror Sq_WristR.position cleanly across X with subtle 2.5mm organic alternating nut-turning cadence
  const wristPosL = findTrack('Sq_WristL.position');
  const wristPosR = findTrack('Sq_WristR.position');
  if (wristPosL && wristPosR) {
    const n = Math.min(wristPosL.values.length, wristPosR.values.length) / 3;
    const dur = Math.max(0.1, forage.duration);
    for (let k = 0; k < n; k++) {
      const o = k * 3;
      const t = wristPosR.times[k] ?? 0;
      const turnY = Math.sin((t / dur) * Math.PI * 6) * 0.0024;
      wristPosR.values[o] = Math.max(0.012, -wristPosL.values[o]);
      wristPosR.values[o + 1] = wristPosL.values[o + 1] + turnY;
      wristPosR.values[o + 2] = wristPosL.values[o + 2];
    }
  }
}

/**
 * Synthesizes `CarryHopRun`, `CarryClimb`, and `PickUpAcorn` clips when running on `Squirrel.glb` v1
 * so squirrels immediately carry the real GLB `Sq_Acorn` bone visibly in their jaws while galloping
 * and climbing oak trunks, AND gracefully yield to native v2 clips once the updated GLB arrives!
 */
function ensureSquirrelAcornCarryClips(animations: THREE.AnimationClip[]): void {
  const hasClip = (name: string) => animations.some((a) => a.name === name);

  const makeMouthCarryClone = (sourceName: string, targetName: string) => {
    if (hasClip(targetName)) return;
    const src = animations.find((a) => a.name === sourceName);
    if (!src) return;
    const cloned = src.clone();
    cloned.name = targetName;
    cloned.tracks = cloned.tracks.filter(
      (t) =>
        t.name !== 'Sq_Acorn.scale' &&
        t.name !== 'Sq_Acorn.position' &&
        t.name !== 'Sq_Acorn.quaternion'
    );
    const dur = Math.max(0.1, cloned.duration);
    // Hold the sculpted GLB acorn snugly between Sq_Jaw and Sq_Nose while galloping or climbing!
    cloned.tracks.push(
      new THREE.VectorKeyframeTrack('Sq_Acorn.position', [0, dur], [0, -0.014, -0.049, 0, -0.014, -0.049]),
      new THREE.QuaternionKeyframeTrack(
        'Sq_Acorn.quaternion',
        [0, dur],
        [0.24, 0, 0, 0.9708, 0.24, 0, 0, 0.9708]
      ),
      new THREE.VectorKeyframeTrack('Sq_Acorn.scale', [0, dur], [1.05, 1.05, 1.05, 1.05, 1.05, 1.05])
    );
    animations.push(cloned);
  };

  makeMouthCarryClone('HopRun', 'CarryHopRun');
  makeMouthCarryClone('Climb', 'CarryClimb');

  if (!hasClip('PickUpAcorn')) {
    const idle = animations.find((a) => a.name === 'Idle');
    if (idle) {
      const pick = idle.clone();
      pick.name = 'PickUpAcorn';
      pick.duration = 0.95;
      pick.tracks = pick.tracks.filter(
        (t) =>
          t.name !== 'Sq_Acorn.scale' &&
          t.name !== 'Sq_Acorn.position' &&
          t.name !== 'Sq_Neck.quaternion' &&
          t.name !== 'Sq_Head.quaternion'
      );
      const qLevel = new THREE.Quaternion();
      const qDipNeck = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.44);
      const qDipHead = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.26);
      const qLiftHead = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.14);
      pick.tracks.push(
        new THREE.QuaternionKeyframeTrack(
          'Sq_Neck.quaternion',
          [0, 0.34, 0.56, 0.95],
          [
            qLevel.x, qLevel.y, qLevel.z, qLevel.w,
            qDipNeck.x, qDipNeck.y, qDipNeck.z, qDipNeck.w,
            qDipNeck.x, qDipNeck.y, qDipNeck.z, qDipNeck.w,
            qLevel.x, qLevel.y, qLevel.z, qLevel.w,
          ]
        ),
        new THREE.QuaternionKeyframeTrack(
          'Sq_Head.quaternion',
          [0, 0.34, 0.56, 0.82, 0.95],
          [
            qLevel.x, qLevel.y, qLevel.z, qLevel.w,
            qDipHead.x, qDipHead.y, qDipHead.z, qDipHead.w,
            qDipHead.x, qDipHead.y, qDipHead.z, qDipHead.w,
            qLiftHead.x, qLiftHead.y, qLiftHead.z, qLiftHead.w,
            qLevel.x, qLevel.y, qLevel.z, qLevel.w,
          ]
        ),
        new THREE.VectorKeyframeTrack(
          'Sq_Acorn.position',
          [0, 0.42, 0.95],
          [0, -0.015, -0.05, 0, -0.015, -0.05, 0, -0.014, -0.049]
        ),
        new THREE.VectorKeyframeTrack(
          'Sq_Acorn.scale',
          [0, 0.38, 0.45, 0.95],
          [0, 0, 0, 0, 0, 0, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05]
        )
      );
      animations.push(pick);
    }
  }
}

/**
 * Builds a single crisp sculpted 3D English Oak Acorn geometry (glossy chestnut nut + scaly dark-umber
 * cupule cap + woody stem, vertex-colored in one merged buffer so all courtyard fallen acorns render in
 * ONE single `InstancedMesh` draw call!).
 */
function createSculptedFallenAcornGeometry(): THREE.BufferGeometry {
  // Lathe profile around Y (from pointed tip at y = -0.020 to woody stem top at y = +0.024)
  const profile: Array<{ r: number; y: number; col: [number, number, number] }> = [
    { r: 0.0004, y: -0.020, col: [0.22, 0.12, 0.04] }, // Nut apex tip
    { r: 0.0068, y: -0.014, col: [0.34, 0.18, 0.06] }, // Lower nut taper
    { r: 0.0108, y: -0.004, col: [0.42, 0.23, 0.08] }, // Mid glossy chestnut belly
    { r: 0.0112, y: 0.005, col: [0.38, 0.20, 0.07] },  // Upper nut entering cupule
    { r: 0.0124, y: 0.0065, col: [0.16, 0.11, 0.05] }, // Cupule rim lip
    { r: 0.0122, y: 0.013, col: [0.19, 0.13, 0.06] },  // Textured umber cupule dome
    { r: 0.0076, y: 0.0185, col: [0.15, 0.10, 0.045] },// Upper cupule crown
    { r: 0.0018, y: 0.0195, col: [0.14, 0.09, 0.04] }, // Stem base
    { r: 0.0013, y: 0.026, col: [0.16, 0.10, 0.05] },  // Woody stem tip
  ];

  const radialSegs = 10;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row < profile.length; row++) {
    const p = profile[row];
    for (let s = 0; s <= radialSegs; s++) {
      const a = (s / radialSegs) * Math.PI * 2;
      // Slight cupule scale micro-ripple for realistic texture
      const cupRipple = row >= 4 && row <= 6 ? 1 + 0.05 * Math.sin(a * 5 + row * 1.7) : 1;
      const rx = Math.cos(a) * p.r * cupRipple;
      const rz = Math.sin(a) * p.r * cupRipple;
      // Lay acorn naturally on its side along +Z so it rests realistically on courtyard lawn/gravel!
      positions.push(rx, rz + 0.011, p.y);
      const shade = 0.88 + 0.16 * Math.sin(a + 0.7);
      colors.push(p.col[0] * shade, p.col[1] * shade, p.col[2] * shade);
    }
  }

  const stride = radialSegs + 1;
  for (let row = 0; row < profile.length - 1; row++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = row * stride + s;
      const b = a + 1;
      const c = (row + 1) * stride + s;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a slender curved pink-rose earthworm mesh attached to a robin's `Skull` beak tip
 * whenever native v2 `Robin_Worm` geometry isn't present in `Songbird.glb`.
 */
function createProceduralEarthwormResources(): {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
} {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.005, -0.008, -0.008),
    new THREE.Vector3(-0.006, -0.019, -0.014),
    new THREE.Vector3(0.004, -0.031, -0.010),
    new THREE.Vector3(-0.003, -0.042, -0.004),
  ]);
  const geometry = new THREE.TubeGeometry(curve, 12, 0.0024, 6, false);
  const material = new THREE.MeshStandardMaterial({
    color: 0xc9746b,
    roughness: 0.34,
    metalness: 0.04,
  });
  return { geometry, material };
}

function buildActorInstance<TClip extends string>(
  templateScene: THREE.Object3D,
  animations: readonly THREE.AnimationClip[],
  castShadows: boolean,
  oneShotClips: ReadonlySet<string>
): AnimatedActorInstance<TClip> {
  const root = SkeletonUtils.clone(templateScene);
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = castShadows;
      mesh.receiveShadow = castShadows;
      mesh.frustumCulled = false;
    }
  });
  const mixer = new THREE.AnimationMixer(root);
  const actions = new Map<TClip, THREE.AnimationAction>();
  for (const clip of animations) {
    const action = mixer.clipAction(clip);
    if (oneShotClips.has(clip.name)) {
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
    } else {
      action.setLoop(THREE.LoopRepeat, Infinity);
    }
    actions.set(clip.name as TClip, action);
  }
  return { root, mixer, actions, activeClip: null, accumDtSec: 0 };
}

function resolveFallbackClip<TClip extends string>(
  actions: ReadonlyMap<TClip, THREE.AnimationAction>,
  desired: TClip
): { clip: TClip; timeScale: number } | null {
  if (actions.has(desired)) return { clip: desired, timeScale: 1.0 };
  const map: Record<string, { clip: string; timeScale: number }> = {
    GlideSoar: { clip: 'Fly', timeScale: 0.36 },
    ListenTilt: { clip: 'PerchedIdle', timeScale: 0.85 },
    TugWorm: { clip: 'Peck', timeScale: 1.15 },
    EatWorm: { clip: 'PerchedIdle', timeScale: 1.1 },
    CarryHopRun: { clip: 'HopRun', timeScale: 1.0 },
    CarryClimb: { clip: 'Climb', timeScale: 1.0 },
    PickUpAcorn: { clip: 'ForageNibble', timeScale: 1.1 },
  };
  const fb = map[desired];
  if (fb && actions.has(fb.clip as TClip)) {
    return { clip: fb.clip as TClip, timeScale: fb.timeScale };
  }
  return null;
}

function switchActorClip<TClip extends string>(
  actor: AnimatedActorInstance<TClip>,
  nextClip: TClip,
  fadeSec = 0.22,
  startAtTimeSec?: number
): void {
  const resolved = resolveFallbackClip(actor.actions, nextClip);
  if (!resolved) return;
  const nextAction = actor.actions.get(resolved.clip);
  if (!nextAction) return;
  nextAction.timeScale = resolved.timeScale;
  if (actor.activeClip === resolved.clip) return;
  const prevAction = actor.activeClip ? actor.actions.get(actor.activeClip) : undefined;
  nextAction.reset();
  if (typeof startAtTimeSec === 'number' && Number.isFinite(startAtTimeSec)) {
    nextAction.time = startAtTimeSec;
  }
  nextAction.enabled = true;
  nextAction.setEffectiveWeight(1);
  nextAction.play();
  if (prevAction && prevAction !== nextAction) {
    prevAction.crossFadeTo(nextAction, fadeSec, false);
  }
  actor.activeClip = resolved.clip;
}

/**
 * Synchronizes `Fly` (`0.320 s`) <-> `GlideSoar` (`1.40 s`) at `Fly` playhead `0.220 s` per Abbey-Wildlife.pdf
 * so wings extend seamlessly into a glide and resume flapping at the exact matching wingbeat phase!
 */
function switchSongbirdClip(
  actor: AnimatedActorInstance<SongbirdAgentState['clip']>,
  desired: SongbirdAgentState['clip']
): void {
  const hasNativeGlide = actor.actions.has('GlideSoar');
  if (!hasNativeGlide) {
    switchActorClip(actor, desired, 0.12);
    return;
  }

  const cur = actor.activeClip;
  if (desired === 'GlideSoar' && cur === 'Fly') {
    const flyAct = actor.actions.get('Fly');
    const phase = flyAct ? flyAct.time % 0.32 : 0.22;
    // Wait until Fly playhead reaches the 0.220s level-wing join point before entering GlideSoar
    if (phase < 0.195 || phase > 0.275) return;
    switchActorClip(actor, 'GlideSoar', 0.06, 0);
    return;
  }

  if (cur === 'GlideSoar') {
    if (desired === 'Fly') {
      const glideAct = actor.actions.get('GlideSoar');
      // Let complete 1.40s glide cycle finish, then resume Fly right at 0.220s offset!
      if (glideAct && glideAct.time < 1.34) return;
      switchActorClip(actor, 'Fly', 0.06, 0.22);
      return;
    }
    if (desired === 'GlideSoar') {
      const glideAct = actor.actions.get('GlideSoar');
      // If a full 1.40s glide finishes while still cruising, cleanly re-enter Fly at 0.220s for a wingbeat burst
      if (glideAct && glideAct.time >= 1.36) {
        switchActorClip(actor, 'Fly', 0.06, 0.22);
      }
      return;
    }
  }

  const fadeSec =
    desired === 'EatWorm'
      ? 0.04
      : desired === 'TakeOff' || (cur === 'TakeOff' && desired === 'Fly')
        ? 0.06
        : 0.12;
  switchActorClip(actor, desired, fadeSec);
}

function enhancePeacockIridescence(sceneRoot: THREE.Object3D, isFireTv: boolean): void {
  if (isFireTv) return;
  sceneRoot.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      const std = m as THREE.MeshStandardMaterial;
      if (!std.isMeshStandardMaterial) continue;
      if (
        std.name.includes('Lapis') ||
        std.name.includes('Emerald') ||
        std.name.includes('gorget') ||
        std.name.includes('train')
      ) {
        std.roughness = Math.min(std.roughness, 0.34);
        std.metalness = Math.max(std.metalness, 0.28);
        std.envMapIntensity = 1.15;
        std.needsUpdate = true;
      }
    }
  });
}

export function createCourtyardWildlifeRuntime(
  opts: CourtyardWildlifeRuntimeOptions
): CourtyardWildlifeRuntime {
  const group = new THREE.Group();
  group.name = 'CourtyardActiveWildlife';

  const basePath = (opts.basePath ?? './assets/models/wildlife/').replace(/\/?$/, '/');
  // Equal roster of Squirrels & European Wild Rabbits (`6 desktop / 4 mobile / 2 Fire TV`) + 24/14/8 Bumblebees!
  const squirrelCount = opts.squirrelCount ?? (opts.isFireTv ? 2 : opts.isMobile ? 4 : 6);
  const rabbitCount = opts.rabbitCount ?? squirrelCount;
  const songbirdCount = opts.songbirdCount ?? (opts.isFireTv ? 3 : opts.isMobile ? 4 : 6);
  const beeCount = opts.beeCount ?? (opts.isFireTv ? 8 : opts.isMobile ? 14 : 24);
  const peacockColorCap = opts.peacockColorCap ?? (opts.isFireTv ? 512 : opts.isMobile ? 1024 : 2048);
  const peacockDetailCap = opts.peacockDetailCap ?? (opts.isFireTv ? 0 : opts.isMobile ? 256 : 2048);
  const smallWildlifeColorCap = opts.smallWildlifeColorCap ?? (opts.isFireTv ? 256 : opts.isMobile ? 512 : 2048);
  const smallWildlifeDetailCap = opts.smallWildlifeDetailCap ?? (opts.isFireTv ? 0 : opts.isMobile ? 256 : 2048);
  const maxAniso = opts.maxAnisotropy ?? (opts.isFireTv ? 1 : opts.isMobile ? 4 : 16);
  const disableMipmaps = opts.disableMipmaps ?? opts.isFireTv;

  const peacockState: PeacockAgentState = createInitialPeacockState();
  const eagleState: ValleyEagleState = createValleyEagleState(0.1, 16);
  const squirrelStates: SquirrelAgentState[] = createCourtyardSquirrels(squirrelCount);
  const rabbitStates: RabbitAgentState[] = createCourtyardRabbits(rabbitCount);
  const acornStates: CourtyardAcornState[] = createCourtyardAcorns();
  const songbirdStates: SongbirdAgentState[] = createCourtyardSongbirds(songbirdCount);
  const beeStates: CourtyardBeeState[] = createCourtyardBees(beeCount);

  let peacockActor: AnimatedActorInstance<PeacockAgentState['clip']> | null = null;
  let eagleActor: AnimatedActorInstance<ValleyEagleClipName> | null = null;
  const squirrelActors: Array<AnimatedActorInstance<SquirrelAgentState['clip']>> = [];
  const rabbitActors: Array<AnimatedActorInstance<RabbitAgentState['clip']>> = [];
  const songbirdActors: Array<AnimatedActorInstance<SongbirdAgentState['clip']>> = [];

  // Shared instanced fallen oak acorns (`OakAcorn.glb`, upgraded smoothly over procedural fallback) & optional fallback worm
  let acornMesh: THREE.InstancedMesh | null = null;
  let acornGeo: THREE.BufferGeometry | null = null;
  let acornMat: THREE.MeshStandardMaterial | null = null;
  let acornFromGlb = false;
  let wormGeo: THREE.BufferGeometry | null = null;
  let wormMat: THREE.MeshStandardMaterial | null = null;
  const acornDummy = new THREE.Object3D();

  // GPU-Instanced Pollinating Bumblebee Swarm (`Bumblebee.glb` — STRICTLY 2 draw calls total: Body + Wings!)
  let beeBodyMesh: THREE.InstancedMesh | null = null;
  let beeWingsMesh: THREE.InstancedMesh | null = null;
  let beeBodyGeo: THREE.BufferGeometry | null = null;
  let beeWingsGeo: THREE.BufferGeometry | null = null;
  let beeBodyMat: THREE.MeshStandardMaterial | null = null;
  let beeWingsMat: THREE.MeshStandardMaterial | null = null;
  const beeWingTimeUniform = { value: 0 };
  const beeDummy = new THREE.Object3D();
  beeDummy.rotation.order = 'YXZ';

  let hiddenTargetId: string | null = null;
  let loadStarted = false;
  let loaded = false;
  let disposed = false;
  let loadGen = 0;

  const ownsQueue = !opts.glbQueue;
  const glbQueue =
    opts.glbQueue ??
    createSequentialGlbLoaderQueue({
      dracoDecoderPath: opts.dracoDecoderPath ?? './draco/',
      yieldBetweenLoads: true,
    });
  const loadedGltfs: GLTF[] = [];

  const syncAcornInstances = () => {
    if (!acornMesh) return;
    const visibleScale = acornFromGlb ? 1.58 : 1.38;
    for (let i = 0; i < acornStates.length; i++) {
      const a = acornStates[i];
      acornDummy.position.set(a.x, a.y, a.z);
      acornDummy.rotation.set(0, a.yawRad, 0);
      if (a.available) {
        acornDummy.scale.setScalar(visibleScale);
      } else {
        acornDummy.scale.setScalar(0.0001);
      }
      acornDummy.updateMatrix();
      acornMesh.setMatrixAt(i, acornDummy.matrix);
    }
    acornMesh.instanceMatrix.needsUpdate = true;
  };

  const syncBeeInstances = () => {
    if (!beeBodyMesh && !beeWingsMesh) return;
    for (let i = 0; i < beeStates.length; i++) {
      const bee = beeStates[i];
      const isHiddenForFp = hiddenTargetId === `wildlife:bee:${bee.id}`;
      beeDummy.position.set(bee.x, bee.y, bee.z);
      beeDummy.rotation.set(bee.pitchRad, bee.yawRad, 0);
      beeDummy.scale.setScalar(isHiddenForFp ? 0.0001 : bee.scale);
      beeDummy.updateMatrix();
      beeBodyMesh?.setMatrixAt(i, beeDummy.matrix);
      beeWingsMesh?.setMatrixAt(i, beeDummy.matrix);
    }
    if (beeBodyMesh) beeBodyMesh.instanceMatrix.needsUpdate = true;
    if (beeWingsMesh) beeWingsMesh.instanceMatrix.needsUpdate = true;
  };

  const disposeBeeResources = () => {
    if (beeBodyMesh) {
      if (beeBodyMesh.parent) beeBodyMesh.parent.remove(beeBodyMesh);
      beeBodyMesh.dispose();
      beeBodyMesh = null;
    }
    if (beeWingsMesh) {
      if (beeWingsMesh.parent) beeWingsMesh.parent.remove(beeWingsMesh);
      beeWingsMesh.dispose();
      beeWingsMesh = null;
    }
    beeBodyGeo?.dispose();
    beeBodyGeo = null;
    beeWingsGeo?.dispose();
    beeWingsGeo = null;
    for (const mat of [beeBodyMat, beeWingsMat]) {
      if (!mat) continue;
      for (const tex of [mat.map, mat.normalMap, mat.roughnessMap, mat.aoMap]) {
        if (tex) disposeTextureAndImage(tex);
      }
      mat.dispose();
    }
    beeBodyMat = null;
    beeWingsMat = null;
  };

  const attachBumblebeeWingBuzzShader = (mat: THREE.MeshStandardMaterial) => {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uBeeWingTime = beeWingTimeUniform;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
#ifndef USE_UV1
attribute vec2 uv1;
#endif
uniform float uBeeWingTime;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
            float beeSeed = instanceMatrix[3][0] * 11.7 + instanceMatrix[3][2] * 7.3;
          #else
            float beeSeed = 0.0;
          #endif
          float wingSpanT = clamp(uv1.x, 0.0, 1.0);
          float sideSign = mix(-1.0, 1.0, step(0.5, uv1.y));
          float stroke = sin(uBeeWingTime * 112.0 + beeSeed);
          float flapAng = stroke * 0.78 * wingSpanT;
          float cA = cos(flapAng);
          float sA = sin(flapAng);
          float hx = transformed.x;
          float hy = transformed.y;
          transformed.x = hx * cA - hy * sA * sideSign;
          transformed.y = hx * sA * sideSign + hy * cA;
          transformed.z += cos(uBeeWingTime * 112.0 + beeSeed) * 0.0026 * wingSpanT;`
        );
    };
    mat.customProgramCacheKey = () => 'abbey-bumblebee-uv1-wing-buzz-v1';
  };

  const mountBumblebeeSwarmFromGlb = (beeGltf: GLTF) => {
    if (beeStates.length === 0) return;
    beeGltf.scene.updateMatrixWorld(true);
    let bodySrc: THREE.Mesh | null = null;
    let wingsSrc: THREE.Mesh | null = null;
    beeGltf.scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (obj.name.includes('Wing') || obj.name.includes('wing')) {
        wingsSrc = obj;
      } else if (!bodySrc || obj.name.includes('Body')) {
        bodySrc = obj;
      }
    });
    if (!bodySrc && !wingsSrc) return;
    disposeBeeResources();

    const prepBeeMat = (srcMat: THREE.Material | THREE.Material[], isWings: boolean): THREE.MeshStandardMaterial => {
      const raw = Array.isArray(srcMat) ? srcMat[0] : srcMat;
      const mat =
        raw instanceof THREE.MeshStandardMaterial
          ? raw.clone()
          : new THREE.MeshStandardMaterial({
              color: isWings ? 0xeef6ff : 0xd8a62a,
              roughness: isWings ? 0.16 : 0.78,
              metalness: 0.0,
            });
      if (mat.map) {
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.anisotropy = Math.min(8, maxAniso);
      }
      // Lock AO strictly to UV0 so TEXCOORD_1 (`uv1`) drives wing stroke exclusively!
      if (mat.aoMap) {
        mat.aoMap.channel = 0;
      }
      if (isWings) {
        mat.transparent = true;
        mat.depthWrite = false;
        mat.side = THREE.DoubleSide;
        // CRITICAL per Cotswold-Field-Guide.pdf: keep transparent DoubleSide wings strictly 1 draw call!
        (mat as THREE.MeshStandardMaterial & { forceSinglePass?: boolean }).forceSinglePass = true;
        attachBumblebeeWingBuzzShader(mat);
      }
      mat.needsUpdate = true;
      return mat;
    };

    if (bodySrc) {
      const src = bodySrc as THREE.Mesh;
      const geo = src.geometry.clone();
      if (!src.matrixWorld.equals(new THREE.Matrix4())) geo.applyMatrix4(src.matrixWorld);
      beeBodyGeo = geo;
      beeBodyMat = prepBeeMat(src.material, false);
      beeBodyMesh = new THREE.InstancedMesh(beeBodyGeo, beeBodyMat, beeStates.length);
      beeBodyMesh.name = 'CourtyardBumblebeeBodies';
      beeBodyMesh.castShadow = false;
      beeBodyMesh.receiveShadow = false;
      beeBodyMesh.frustumCulled = false;
      beeBodyMesh.visible = lastOutdoorVisible;
      group.add(beeBodyMesh);
    }

    if (wingsSrc) {
      const src = wingsSrc as THREE.Mesh;
      const geo = src.geometry.clone();
      if (!src.matrixWorld.equals(new THREE.Matrix4())) geo.applyMatrix4(src.matrixWorld);
      beeWingsGeo = geo;
      beeWingsMat = prepBeeMat(src.material, true);
      beeWingsMesh = new THREE.InstancedMesh(beeWingsGeo, beeWingsMat, beeStates.length);
      beeWingsMesh.name = 'CourtyardBumblebeeWings';
      beeWingsMesh.castShadow = false;
      beeWingsMesh.receiveShadow = false;
      beeWingsMesh.frustumCulled = false;
      beeWingsMesh.visible = lastOutdoorVisible;
      group.add(beeWingsMesh);
    }

    syncBeeInstances();
  };

  const disposeAcornResources = () => {
    if (acornMesh) {
      if (acornMesh.parent) acornMesh.parent.remove(acornMesh);
      acornMesh.dispose();
      acornMesh = null;
    }
    acornGeo?.dispose();
    acornGeo = null;
    if (acornMat) {
      if (acornFromGlb) {
        for (const tex of [acornMat.map, acornMat.normalMap, acornMat.roughnessMap, acornMat.aoMap]) {
          if (tex) disposeTextureAndImage(tex);
        }
      }
      acornMat.dispose();
      acornMat = null;
    }
    acornFromGlb = false;
  };

  const ensureAcornMeshCreated = () => {
    if (acornMesh || acornStates.length === 0) return;
    acornGeo = createSculptedFallenAcornGeometry();
    acornMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.42,
      metalness: 0.04,
    });
    acornFromGlb = false;
    acornMesh = new THREE.InstancedMesh(acornGeo, acornMat, acornStates.length);
    acornMesh.name = 'CourtyardFallenOakAcorns';
    acornMesh.castShadow = opts.castShadows && !opts.isMobile;
    acornMesh.receiveShadow = opts.castShadows;
    acornMesh.frustumCulled = false;
    syncAcornInstances();
    group.add(acornMesh);
  };

  const upgradeAcornMeshFromGlb = (acornGltf: GLTF) => {
    if (acornStates.length === 0) return;
    acornGltf.scene.updateMatrixWorld(true);
    let srcMesh: THREE.Mesh | null = null;
    acornGltf.scene.traverse((obj) => {
      if (!srcMesh && obj instanceof THREE.Mesh) {
        srcMesh = obj;
      }
    });
    if (!srcMesh) return;
    const meshRef = srcMesh as THREE.Mesh;
    const bakedGeo = meshRef.geometry.clone();
    if (!meshRef.matrixWorld.equals(new THREE.Matrix4())) {
      bakedGeo.applyMatrix4(meshRef.matrixWorld);
    }
    const rawMat = Array.isArray(meshRef.material) ? meshRef.material[0] : meshRef.material;
    const nextMat =
      rawMat instanceof THREE.MeshStandardMaterial
        ? rawMat.clone()
        : new THREE.MeshStandardMaterial({ color: 0x7b4c24, roughness: 0.48, metalness: 0.0 });
    nextMat.metalness = 0.0;
    if (nextMat.map) {
      nextMat.map.colorSpace = THREE.SRGBColorSpace;
      nextMat.map.anisotropy = Math.min(8, maxAniso);
    }

    disposeAcornResources();
    acornGeo = bakedGeo;
    acornMat = nextMat;
    acornFromGlb = true;
    acornMesh = new THREE.InstancedMesh(acornGeo, acornMat, acornStates.length);
    acornMesh.name = 'CourtyardFallenOakAcorns';
    acornMesh.castShadow = opts.castShadows && !opts.isMobile;
    acornMesh.receiveShadow = opts.castShadows;
    acornMesh.frustumCulled = false;
    acornMesh.visible = lastOutdoorVisible;
    syncAcornInstances();
    group.add(acornMesh);
  };

  const loadModelWithKtx2Fallback = async (
    stem: string,
    priority: number,
    allowKtx2 = true
  ): Promise<GLTF | null> => {
    if (allowKtx2 && opts.useKtx2Variants) {
      const ktx2 = await glbQueue.load(`${basePath}${stem}.ktx2.glb`, priority);
      if (ktx2 || disposed) return ktx2;
    }
    return glbQueue.load(`${basePath}${stem}.glb`, priority);
  };

  const disposeGltfResources = (gltf: GLTF, disposeTextures = true) => {
    const seenTex = new Set<THREE.Texture>();
    gltf.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m) continue;
          if (disposeTextures) {
            const std = m as THREE.MeshStandardMaterial;
            for (const tex of [
              std.map,
              std.normalMap,
              std.roughnessMap,
              std.metalnessMap,
              std.aoMap,
              std.emissiveMap,
            ]) {
              if (tex && !seenTex.has(tex)) {
                seenTex.add(tex);
                disposeTextureAndImage(tex);
              }
            }
          }
          m.dispose();
        }
      }
    });
  };

  const releaseLoadedActors = () => {
    loadGen += 1;
    loadStarted = false;
    loaded = false;
    glbQueue.cancelPending((url) => url.startsWith(basePath));
    resetWildlifeTransientForaging(squirrelStates, acornStates, songbirdStates, rabbitStates);
    peacockActor?.mixer.stopAllAction();
    peacockActor = null;
    eagleActor?.mixer.stopAllAction();
    eagleActor = null;
    for (const a of squirrelActors) a.mixer.stopAllAction();
    squirrelActors.length = 0;
    for (const a of rabbitActors) a.mixer.stopAllAction();
    rabbitActors.length = 0;
    for (const a of songbirdActors) a.mixer.stopAllAction();
    songbirdActors.length = 0;
    disposeAcornResources();
    disposeBeeResources();
    wormGeo?.dispose();
    wormGeo = null;
    wormMat?.dispose();
    wormMat = null;
    group.clear();
    for (const gltf of loadedGltfs) {
      disposeGltfResources(gltf);
    }
    loadedGltfs.length = 0;
  };

  const getLoadedCount = () =>
    (peacockActor ? 1 : 0) +
    (eagleActor ? 1 : 0) +
    squirrelActors.length +
    rabbitActors.length +
    songbirdActors.length +
    (beeBodyMesh ? beeStates.length : 0);

  const ensureLoaded = () => {
    if (loadStarted || disposed) return;
    loadStarted = true;
    const gen = ++loadGen;

    ensureAcornMeshCreated();

    // Hero Soaring Golden Eagle (`ValleyEagle.glb` — 2.05 m wingspan, 6 skeletal clips, 509 m world circuit!):
    // Enqueued independently at Priority 2 so it never waits behind 14 MB of ground courtyard wildlife!
    void (async () => {
      const eagleGltf = await loadModelWithKtx2Fallback('ValleyEagle', 2, false);
      if (disposed || gen !== loadGen) {
        if (eagleGltf) disposeGltfResources(eagleGltf);
        return;
      }
      if (eagleGltf) {
        applyGlbTextureBudget(eagleGltf.scene, {
          maxColorSize: peacockColorCap,
          maxDetailSize: peacockDetailCap,
          maxAnisotropy: maxAniso,
          disableMipmaps,
        });
        loadedGltfs.push(eagleGltf);
        const eagleRoot = eagleGltf.scene;
        eagleRoot.name = 'ValleyGoldenEagleHero';
        eagleRoot.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            // Conservative 1.6 m clip-blend envelope: disable tight rest-pose frustum culling so wingtips never pop!
            mesh.frustumCulled = false;
          }
        });
        const mixer = new THREE.AnimationMixer(eagleRoot);
        const actions = new Map<ValleyEagleClipName, THREE.AnimationAction>();
        const eagleOneShots = new Set(['Land', 'TakeOff']);
        for (const clip of eagleGltf.animations) {
          const action = mixer.clipAction(clip);
          if (eagleOneShots.has(clip.name)) {
            action.setLoop(THREE.LoopOnce, 1);
            action.clampWhenFinished = true;
          } else {
            action.setLoop(THREE.LoopRepeat, Infinity);
          }
          actions.set(clip.name as ValleyEagleClipName, action);
        }
        const actor: AnimatedActorInstance<ValleyEagleClipName> = {
          root: eagleRoot,
          mixer,
          actions,
          activeClip: null,
          accumDtSec: 0,
        };
        actor.root.position.set(eagleState.x, eagleState.y, eagleState.z);
        actor.root.rotation.set(0, eagleState.modelYawRad, 0);
        switchActorClip(actor, eagleState.clip, 0);
        group.add(actor.root);
        eagleActor = actor;
        loaded = true;
        setOutdoorVisible(lastOutdoorVisible);
        opts.onLoaded?.();
      }
    })();

    void (async () => {
      // 1. Hero Indian Peacock (keeps KTX2 variant on constrained mobile tiers!)
      const peacockGltf = await loadModelWithKtx2Fallback('Peacock', 12, true);
      if (disposed || gen !== loadGen) {
        if (peacockGltf) disposeGltfResources(peacockGltf);
        return;
      }

      if (peacockGltf) {
        applyGlbTextureBudget(peacockGltf.scene, {
          maxColorSize: peacockColorCap,
          maxDetailSize: peacockDetailCap,
          maxAnisotropy: maxAniso,
          disableMipmaps,
        });
        loadedGltfs.push(peacockGltf);
        enhancePeacockIridescence(peacockGltf.scene, opts.isFireTv);
        const actor = buildActorInstance<PeacockAgentState['clip']>(
          peacockGltf.scene,
          peacockGltf.animations,
          opts.castShadows,
          new Set(['Peck', 'FanOpen', 'FanClose'])
        );
        actor.root.name = 'CourtyardHeroPeacock';
        actor.root.position.set(peacockState.x, peacockState.y, peacockState.z);
        actor.root.rotation.y = peacockState.yawRad;
        switchActorClip(actor, peacockState.clip, 0);
        group.add(actor.root);
        peacockActor = actor;
        loaded = true;
        setOutdoorVisible(lastOutdoorVisible);
        opts.onLoaded?.();
      }

      // 2. Hero Fallen Oak Acorn (`OakAcorn.glb`)
      const acornGltf = await loadModelWithKtx2Fallback('OakAcorn', 13, false);
      if (disposed || gen !== loadGen) {
        if (acornGltf) disposeGltfResources(acornGltf);
        return;
      }
      if (acornGltf) {
        applyGlbTextureBudget(acornGltf.scene, {
          maxColorSize: smallWildlifeColorCap,
          maxDetailSize: smallWildlifeDetailCap,
          maxAnisotropy: maxAniso,
          disableMipmaps,
        });
        upgradeAcornMeshFromGlb(acornGltf);
        disposeGltfResources(acornGltf, false);
      }

      // 3. Eurasian Red Squirrels (`Squirrel.glb` v2)
      const squirrelGltf = await loadModelWithKtx2Fallback('Squirrel', 14, false);
      if (disposed || gen !== loadGen) {
        if (squirrelGltf) disposeGltfResources(squirrelGltf);
        return;
      }

      if (squirrelGltf) {
        applyGlbTextureBudget(squirrelGltf.scene, {
          maxColorSize: smallWildlifeColorCap,
          maxDetailSize: smallWildlifeDetailCap,
          maxAnisotropy: maxAniso,
          disableMipmaps,
        });
        repairSquirrelForageRightArm(squirrelGltf.animations);
        ensureSquirrelAcornCarryClips(squirrelGltf.animations);
        loadedGltfs.push(squirrelGltf);
        const oneShots = new Set(['AlertLook', 'PickUpAcorn']);
        for (let i = 0; i < squirrelStates.length; i++) {
          const sq = squirrelStates[i];
          const actor = buildActorInstance<SquirrelAgentState['clip']>(
            squirrelGltf.scene,
            squirrelGltf.animations,
            opts.castShadows,
            oneShots
          );
          actor.root.name = sq.id;
          actor.root.rotation.order = 'YXZ';
          actor.root.position.set(sq.x, sq.y, sq.z);
          if (sq.hasSurfaceQuat) {
            actor.root.quaternion.set(sq.qx, sq.qy, sq.qz, sq.qw);
          } else {
            actor.root.rotation.set(sq.pitchRad, sq.yawRad, 0);
          }
          actor.root.scale.setScalar(sq.scale);
          switchActorClip(actor, sq.clip, 0);
          group.add(actor.root);
          squirrelActors.push(actor);
        }
        loaded = true;
        setOutdoorVisible(lastOutdoorVisible);
        opts.onLoaded?.();
      }

      // 4. European Wild Rabbits (`Rabbit.glb`)
      const rabbitGltf = await loadModelWithKtx2Fallback('Rabbit', 15, false);
      if (disposed || gen !== loadGen) {
        if (rabbitGltf) disposeGltfResources(rabbitGltf);
        return;
      }

      if (rabbitGltf) {
        applyGlbTextureBudget(rabbitGltf.scene, {
          maxColorSize: smallWildlifeColorCap,
          maxDetailSize: smallWildlifeDetailCap,
          maxAnisotropy: maxAniso,
          disableMipmaps,
        });
        loadedGltfs.push(rabbitGltf);
        const oneShots = new Set(['StandAlert', 'GroomFace']);
        for (let i = 0; i < rabbitStates.length; i++) {
          const rb = rabbitStates[i];
          const actor = buildActorInstance<RabbitAgentState['clip']>(
            rabbitGltf.scene,
            rabbitGltf.animations,
            opts.castShadows,
            oneShots
          );
          actor.root.name = rb.id;
          actor.root.rotation.order = 'YXZ';
          actor.root.position.set(rb.x, rb.y, rb.z);
          actor.root.rotation.set(0, rb.yawRad, 0);
          actor.root.scale.setScalar(rb.scale);
          switchActorClip(actor, rb.clip, 0);
          group.add(actor.root);
          rabbitActors.push(actor);
        }
        loaded = true;
        setOutdoorVisible(lastOutdoorVisible);
        opts.onLoaded?.();
      }

      // 5. European Robins (`Songbird.glb` v2)
      const songbirdGltf = await loadModelWithKtx2Fallback('Songbird', 16, false);
      if (disposed || gen !== loadGen) {
        if (songbirdGltf) disposeGltfResources(songbirdGltf);
        return;
      }

      if (songbirdGltf) {
        applyGlbTextureBudget(songbirdGltf.scene, {
          maxColorSize: smallWildlifeColorCap,
          maxDetailSize: smallWildlifeDetailCap,
          maxAnisotropy: maxAniso,
          disableMipmaps,
        });
        loadedGltfs.push(songbirdGltf);
        const hasNativeWorm = Boolean(
          songbirdGltf.scene.getObjectByName('Robin_Worm') ||
            songbirdGltf.scene.getObjectByName('Worm')
        );
        if (!hasNativeWorm && !wormGeo) {
          const wormRes = createProceduralEarthwormResources();
          wormGeo = wormRes.geometry;
          wormMat = wormRes.material;
        }
        const oneShots = new Set(['Peck', 'TakeOff', 'Land', 'TugWorm', 'EatWorm', 'GlideSoar']);
        for (let i = 0; i < songbirdStates.length; i++) {
          const b = songbirdStates[i];
          const actor = buildActorInstance<SongbirdAgentState['clip']>(
            songbirdGltf.scene,
            songbirdGltf.animations,
            opts.castShadows,
            oneShots
          );
          actor.root.name = b.id;
          actor.root.rotation.order = 'YXZ';
          actor.root.position.set(b.x, b.y, b.z);
          actor.root.rotation.set(b.pitchRad, b.yawRad, b.bankRad);
          if (!hasNativeWorm && wormGeo && wormMat) {
            const skull = actor.root.getObjectByName('Skull') ?? actor.root;
            const worm = new THREE.Mesh(wormGeo, wormMat);
            worm.name = 'RobinProceduralWorm';
            worm.position.set(0, -0.003, -0.024);
            worm.visible = false;
            worm.castShadow = false;
            worm.frustumCulled = false;
            skull.add(worm);
            actor.wormMesh = worm;
          }
          switchSongbirdClip(actor, b.clip);
          group.add(actor.root);
          songbirdActors.push(actor);
        }
      }

      // 6. Pollinating Bumblebee Swarm (`Bumblebee.glb` — 308 KB, strictly 2 GPU instanced draws!)
      const beeGltf = await loadModelWithKtx2Fallback('Bumblebee', 17, false);
      if (disposed || gen !== loadGen) {
        if (beeGltf) disposeGltfResources(beeGltf);
        return;
      }
      if (beeGltf) {
        applyGlbTextureBudget(beeGltf.scene, {
          maxColorSize: Math.min(512, smallWildlifeColorCap),
          maxDetailSize: Math.min(512, smallWildlifeDetailCap),
          maxAnisotropy: maxAniso,
          disableMipmaps,
        });
        mountBumblebeeSwarmFromGlb(beeGltf);
        disposeGltfResources(beeGltf, false);
      }

      loaded = getLoadedCount() > 0;
      if (loaded) {
        setOutdoorVisible(lastOutdoorVisible);
        opts.onLoaded?.();
      } else {
        window.setTimeout(() => {
          if (!disposed && !loaded && gen === loadGen) {
            loadStarted = false;
          }
        }, 2500);
      }
    })();
  };

  let lastOutdoorVisible = false;
  const isPeacockInsideHall = () =>
    peacockState.z < 3.55 && Math.abs(peacockState.x) < 12.16 && peacockState.z > -35.25;
  const hasBirdInsideHall = () =>
    songbirdStates.some((b) => b.isInsideCathedral || b.doorFlightStage !== null);

  const setOutdoorVisible = (outdoorVisible: boolean) => {
    if (lastOutdoorVisible && !outdoorVisible) {
      resetWildlifeTransientForaging(squirrelStates, acornStates, songbirdStates, rabbitStates);
      syncAcornInstances();
      for (let i = 0; i < songbirdActors.length; i++) {
        if (songbirdStates[i].isInsideCathedral || songbirdStates[i].doorFlightStage !== null) continue;
        switchSongbirdClip(songbirdActors[i], songbirdStates[i].clip);
        if (songbirdActors[i].wormMesh) songbirdActors[i].wormMesh!.visible = false;
      }
      for (let i = 0; i < squirrelActors.length; i++) {
        switchActorClip(squirrelActors[i], squirrelStates[i].clip, 0);
      }
    }
    lastOutdoorVisible = outdoorVisible;
    const peacockVisible = (outdoorVisible || isPeacockInsideHall()) && hiddenTargetId !== 'wildlife:peacock';
    if (peacockActor) {
      peacockActor.root.visible = peacockVisible;
    }
    if (eagleActor) {
      eagleActor.root.visible = outdoorVisible && hiddenTargetId !== 'wildlife:eagle';
    }
    if (acornMesh) {
      acornMesh.visible = outdoorVisible;
    }
    if (beeBodyMesh) {
      beeBodyMesh.visible = outdoorVisible;
    }
    if (beeWingsMesh) {
      beeWingsMesh.visible = outdoorVisible;
    }
    for (let i = 0; i < squirrelActors.length; i++) {
      const id = `wildlife:squirrel:${squirrelStates[i].id}`;
      squirrelActors[i].root.visible = outdoorVisible && hiddenTargetId !== id;
    }
    for (let i = 0; i < rabbitActors.length; i++) {
      const id = `wildlife:rabbit:${rabbitStates[i].id}`;
      rabbitActors[i].root.visible = outdoorVisible && hiddenTargetId !== id;
    }
    for (let i = 0; i < songbirdActors.length; i++) {
      const b = songbirdStates[i];
      const id = `wildlife:songbird:${b.id}`;
      const birdInside = b.isInsideCathedral || b.doorFlightStage !== null;
      songbirdActors[i].root.visible = (outdoorVisible || birdInside) && hiddenTargetId !== id;
    }
    group.visible = outdoorVisible || isPeacockInsideHall() || hasBirdInsideHall();
  };

  const setHiddenTargetId = (id: string | null) => {
    if (hiddenTargetId === id) return;
    hiddenTargetId = id;
    setOutdoorVisible(lastOutdoorVisible);
  };

  const stepActorMixerWithLod = <TClip extends string>(
    actor: AnimatedActorInstance<TClip>,
    x: number,
    y: number,
    z: number,
    simDt: number,
    cameraCtx: WildlifeCameraContext | undefined,
    isHero: boolean,
    baseVisible: boolean,
    forceHiddenForFps = false,
    isFocused = false
  ) => {
    if (!baseVisible) {
      actor.root.visible = false;
      return;
    }
    if (forceHiddenForFps) {
      actor.root.visible = false;
      return;
    }
    if (!cameraCtx || isFocused) {
      actor.root.visible = true;
      const stepDt = simDt + actor.accumDtSec;
      actor.accumDtSec = 0;
      actor.mixer.update(stepDt);
      return;
    }
    const dx = x - cameraCtx.camX;
    const dy = y - cameraCtx.camY;
    const dz = z - cameraCtx.camZ;
    const distM = Math.hypot(dx, dy, dz);
    const horizDist = Math.hypot(dx, dz);
    const forwardDot =
      horizDist > 1e-3 ? (dx * cameraCtx.fwdX + dz * cameraCtx.fwdZ) / horizDist : 1;

    const zoomScale = Math.max(1, cameraCtx.opticalZoomFactor ?? 1);
    if (!isHero && distM > 46 * Math.min(2, zoomScale)) {
      actor.root.visible = false;
      return;
    }
    actor.root.visible = true;

    const effectiveLodDist = distM / zoomScale;
    const lod = computeWildlifeAnimLodMode(effectiveLodDist, forwardDot, isHero);
    if (lod === 'full') {
      const stepDt = simDt + actor.accumDtSec;
      actor.accumDtSec = 0;
      actor.mixer.update(stepDt);
    } else if (lod === 'half') {
      actor.accumDtSec += simDt;
      if (actor.accumDtSec >= 0.04) {
        actor.mixer.update(actor.accumDtSec);
        actor.accumDtSec = 0;
      }
    } else {
      actor.accumDtSec = 0;
    }
  };

  let wormWiggleTime = 0;

  const update = (
    dtSec: number,
    odysseus: WildlifeOdysseusContext,
    reducedMotion: boolean,
    cameraCtx?: WildlifeCameraContext
  ) => {
    if (disposed || (!loaded && !acornMesh)) return;
    const simDt = reducedMotion ? 0 : Math.min(0.1, Math.max(0, dtSec));
    wormWiggleTime += simDt;
    const focusedId = cameraCtx?.focusedTargetId ?? null;

    if (peacockActor) {
      stepPeacockState(peacockState, simDt, odysseus);
      peacockActor.root.position.set(peacockState.x, peacockState.y, peacockState.z);
      peacockActor.root.rotation.y = peacockState.yawRad;
      switchActorClip(peacockActor, peacockState.clip, 0.24);
      const peacockVisible = lastOutdoorVisible || isPeacockInsideHall();
      stepActorMixerWithLod(
        peacockActor,
        peacockState.x,
        peacockState.y,
        peacockState.z,
        simDt,
        cameraCtx,
        true,
        peacockVisible,
        hiddenTargetId === 'wildlife:peacock',
        focusedId === 'wildlife:peacock'
      );
    }

    if (lastOutdoorVisible) {
      if (eagleActor) {
        stepValleyEagleState(eagleState, simDt);
        eagleActor.root.position.set(eagleState.x, eagleState.y, eagleState.z);
        // Manifest contract: BankLeft/BankRight/DiveSwoop already include authored roll & pitch — ONLY apply heading yaw!
        eagleActor.root.rotation.set(0, eagleState.modelYawRad, 0);
        const eagleFadeSec =
          eagleState.clip === 'Land' ||
          eagleState.clip === 'TakeOff' ||
          eagleActor.activeClip === 'Land' ||
          eagleActor.activeClip === 'TakeOff'
            ? 0.14
            : 0.45;
        switchActorClip(eagleActor, eagleState.clip, eagleFadeSec);
        eagleActor.root.visible = hiddenTargetId !== 'wildlife:eagle';
        if (eagleActor.root.visible || focusedId === 'wildlife:eagle') {
          eagleActor.mixer.update(simDt);
        }
      }

      stepCourtyardAcorns(acornStates, simDt);

      for (let i = 0; i < squirrelActors.length; i++) {
        const sq = squirrelStates[i];
        const actor = squirrelActors[i];
        const sqTargetId = `wildlife:squirrel:${sq.id}`;
        stepSquirrelState(sq, simDt, odysseus, squirrelStates, acornStates);
        actor.root.position.set(sq.x, sq.y, sq.z);
        if (sq.hasSurfaceQuat) {
          actor.root.quaternion.set(sq.qx, sq.qy, sq.qz, sq.qw);
        } else {
          actor.root.rotation.set(sq.pitchRad, sq.yawRad, 0);
        }
        switchActorClip(actor, sq.clip, 0.14);
        stepActorMixerWithLod(
          actor,
          sq.x,
          sq.y,
          sq.z,
          simDt,
          cameraCtx,
          false,
          true,
          hiddenTargetId === sqTargetId,
          focusedId === sqTargetId
        );
      }

      for (let i = 0; i < rabbitActors.length; i++) {
        const rb = rabbitStates[i];
        const actor = rabbitActors[i];
        const rbTargetId = `wildlife:rabbit:${rb.id}`;
        stepRabbitState(rb, simDt, odysseus, rabbitStates);
        actor.root.position.set(rb.x, rb.y, rb.z);
        actor.root.rotation.set(0, rb.yawRad, 0);
        switchActorClip(actor, rb.clip, 0.16);
        stepActorMixerWithLod(
          actor,
          rb.x,
          rb.y,
          rb.z,
          simDt,
          cameraCtx,
          false,
          true,
          hiddenTargetId === rbTargetId,
          focusedId === rbTargetId
        );
      }

      if (acornMesh) {
        acornMesh.visible = true;
        syncAcornInstances();
      }

      if (beeBodyMesh || beeWingsMesh) {
        beeWingTimeUniform.value += simDt;
        stepCourtyardBees(beeStates, simDt);
        if (beeBodyMesh) beeBodyMesh.visible = true;
        if (beeWingsMesh) beeWingsMesh.visible = true;
        syncBeeInstances();
      }
    } else {
      if (eagleActor) eagleActor.root.visible = false;
      if (beeBodyMesh) beeBodyMesh.visible = false;
      if (beeWingsMesh) beeWingsMesh.visible = false;
    }

    // Step outdoor songbirds when courtyard is visible AND always keep indoor-touring robins alive!
    for (let i = 0; i < songbirdActors.length; i++) {
      const b = songbirdStates[i];
      const actor = songbirdActors[i];
      const birdTargetId = `wildlife:songbird:${b.id}`;
      const birdInside = b.isInsideCathedral || b.doorFlightStage !== null;
      if (!lastOutdoorVisible && !birdInside) {
        actor.root.visible = false;
        continue;
      }
      stepSongbirdState(b, simDt, odysseus, i, songbirdStates);
      actor.root.position.set(b.x, b.y, b.z);
      const rollRad = b.state === 'forage-listen' ? b.listenTiltRad : b.bankRad;
      actor.root.rotation.set(b.pitchRad, b.yawRad, rollRad);
      switchSongbirdClip(actor, b.clip);
      if (actor.wormMesh) {
        if (b.wormVisible01 > 0.02) {
          actor.wormMesh.visible = true;
          const lenS = 0.25 + b.wormVisible01 * 0.95;
          actor.wormMesh.scale.set(1.0, lenS, 1.0);
          actor.wormMesh.rotation.z = Math.sin(wormWiggleTime * 16.5 + i * 2.1) * 0.34;
          actor.wormMesh.rotation.x = Math.cos(wormWiggleTime * 11.2 + i) * 0.18;
        } else {
          actor.wormMesh.visible = false;
        }
      }
      stepActorMixerWithLod(
        actor,
        b.x,
        b.y,
        b.z,
        simDt,
        cameraCtx,
        birdInside,
        lastOutdoorVisible || birdInside,
        hiddenTargetId === birdTargetId,
        focusedId === birdTargetId
      );
    }

    group.visible = lastOutdoorVisible || isPeacockInsideHall() || hasBirdInsideHall();
  };

  const getInspectableTargets = (): InspectableWildlifeDescriptor[] => {
    const out: InspectableWildlifeDescriptor[] = [];
    if (peacockActor && (peacockActor.root.visible || hiddenTargetId === 'wildlife:peacock')) {
      out.push({
        id: 'wildlife:peacock',
        label: 'Indian Peacock',
        x: peacockState.x,
        y: peacockState.y + 0.54,
        z: peacockState.z,
        pickRadiusM: 0.92,
        idealDistM: 2.05,
        minDistM: 0.92,
        maxDistM: 7.5,
      });
    }
    if (lastOutdoorVisible) {
      if (eagleActor && (eagleActor.root.visible || hiddenTargetId === 'wildlife:eagle')) {
        const isPerched = eagleState.mode === 'perched';
        out.push({
          id: 'wildlife:eagle',
          label: 'Golden Eagle',
          x: eagleState.x,
          y: eagleState.y + VALLEY_EAGLE_SPEC.cameraFollowAnchor[1],
          z: eagleState.z,
          // Extra-generous pick sphere (`3.8 m` soaring / `1.65 m` perched) so tapping the eagle high overhead or on a spire is effortless!
          pickRadiusM: isPerched ? 1.65 : 3.8,
          idealDistM: isPerched ? 2.85 : 2.95,
          minDistM: 1.45,
          maxDistM: 8.5,
        });
      }
      for (let i = 0; i < squirrelActors.length; i++) {
        const sq = squirrelStates[i];
        const targetId = `wildlife:squirrel:${sq.id}`;
        if (!squirrelActors[i].root.visible && hiddenTargetId !== targetId) continue;
        out.push({
          id: targetId,
          label: 'Eurasian Red Squirrel',
          x: sq.x,
          y: sq.y + 0.16,
          z: sq.z,
          pickRadiusM: 0.46,
          idealDistM: 0.88,
          minDistM: 0.42,
          maxDistM: 5.5,
        });
      }
      for (let i = 0; i < rabbitActors.length; i++) {
        const rb = rabbitStates[i];
        const targetId = `wildlife:rabbit:${rb.id}`;
        if (!rabbitActors[i].root.visible && hiddenTargetId !== targetId) continue;
        out.push({
          id: targetId,
          label: 'European Wild Rabbit',
          x: rb.x,
          y: rb.y + 0.20,
          z: rb.z,
          pickRadiusM: 0.50,
          idealDistM: 0.94,
          minDistM: 0.44,
          maxDistM: 5.5,
        });
      }
      // Pollinating Buff-Tailed Bumblebees: generous pick radius (`0.34m`) for easy tapping,
      // true miniature macro orbit (`9.5cm` away -> flower petals tower overhead!) & First-Person "Be the Bee"!
      if (beeBodyMesh || beeWingsMesh) {
        for (let i = 0; i < beeStates.length; i++) {
          const bee = beeStates[i];
          out.push({
            id: `wildlife:bee:${bee.id}`,
            label: 'Buff-Tailed Bumblebee',
            x: bee.x,
            y: bee.y,
            z: bee.z,
            pickRadiusM: 0.34,
            idealDistM: 0.095,
            minDistM: 0.045,
            maxDistM: 0.90,
          });
        }
      }
    }
    // Robins are focusable outdoors AND while touring inside the Great Hall!
    for (let i = 0; i < songbirdActors.length; i++) {
      const b = songbirdStates[i];
      const targetId = `wildlife:songbird:${b.id}`;
      const birdInside = b.isInsideCathedral || b.doorFlightStage !== null;
      if (!lastOutdoorVisible && !birdInside) continue;
      if (!songbirdActors[i].root.visible && hiddenTargetId !== targetId) continue;
      out.push({
        id: targetId,
        label: 'European Robin',
        x: b.x,
        y: b.y + 0.11,
        z: b.z,
        pickRadiusM: 0.44,
        // Keep chase camera strictly ~2.5 ft (0.76m) from the robin even throughout scenic flights!
        idealDistM: 0.76,
        minDistM: 0.42,
        maxDistM: 4.2,
      });
    }
    return out;
  };

  const getTargetKinematicsById = (id: string): WildlifeTargetKinematics | null => {
    if (id === 'wildlife:eagle') {
      if (!eagleActor || !lastOutdoorVisible) return null;
      const isPerched = eagleState.mode === 'perched';
      const activePerch = isPerched ? VALLEY_EAGLE_PERCHES[eagleState.targetPerchIdx] : null;
      return {
        x: eagleState.x,
        y: eagleState.y + VALLEY_EAGLE_SPEC.cameraFollowAnchor[1],
        z: eagleState.z,
        yawRad: eagleState.cameraYawRad,
        perchYawRad: activePerch?.cameraYawRad,
        perchCameraDistM: activePerch?.perchCameraDistM,
        perchCameraPitchRad: activePerch?.perchCameraPitchRad,
        pitchRad: eagleState.pitchRad,
        isFlying: !isPerched,
        isInsideHall: false,
        isWallBackedPerch: false,
        macroScale: false,
        eyeOffsetY: 0.14,
        eyeForwardM: 0.44,
      };
    }
    if (id === 'wildlife:peacock') {
      if (!peacockActor) return null;
      const inside = isPeacockInsideHall();
      if (!lastOutdoorVisible && !inside) return null;
      return {
        x: peacockState.x,
        y: peacockState.y + 0.54,
        z: peacockState.z,
        yawRad: peacockState.yawRad,
        pitchRad: 0,
        isFlying: false,
        isInsideHall: inside,
        isWallBackedPerch: false,
        macroScale: false,
        eyeOffsetY: 0.24,
        eyeForwardM: 0.22,
      };
    }
    if (id.startsWith('wildlife:songbird:')) {
      const bId = id.slice('wildlife:songbird:'.length);
      for (let i = 0; i < songbirdActors.length; i++) {
        if (songbirdStates[i].id === bId) {
          const b = songbirdStates[i];
          const birdInside = b.isInsideCathedral || b.doorFlightStage !== null;
          if (!lastOutdoorVisible && !birdInside) return null;
          return {
            x: b.x,
            y: b.y + 0.11,
            z: b.z,
            yawRad: b.yawRad,
            perchYawRad: b.perchTargetYawRad ?? undefined,
            perchCameraDistM: b.perchCameraDistM,
            perchCameraPitchRad: b.perchCameraPitchRad,
            perchLookDownOffsetY: b.perchLookDownOffsetY,
            pitchRad: b.pitchRad,
            isFlying: b.state === 'fly' || b.state === 'takeoff',
            isInsideHall: b.isInsideCathedral,
            isWallBackedPerch: b.isWallBackedPerch,
            macroScale: false,
            eyeOffsetY: 0.05,
            eyeForwardM: 0.08,
          };
        }
      }
      return null;
    }
    if (!lastOutdoorVisible) return null;
    if (id.startsWith('wildlife:bee:')) {
      if (!beeBodyMesh && !beeWingsMesh) return null;
      const beeId = id.slice('wildlife:bee:'.length);
      for (let i = 0; i < beeStates.length; i++) {
        if (beeStates[i].id === beeId) {
          const bee = beeStates[i];
          return {
            x: bee.x,
            y: bee.y,
            z: bee.z,
            yawRad: bee.yawRad,
            pitchRad: bee.pitchRad,
            isFlying: true,
            isInsideHall: false,
            isWallBackedPerch: false,
            macroScale: true,
            eyeOffsetY: 0.008,
            eyeForwardM: 0.016,
          };
        }
      }
      return null;
    }
    if (id.startsWith('wildlife:squirrel:')) {
      const sqId = id.slice('wildlife:squirrel:'.length);
      for (let i = 0; i < squirrelActors.length; i++) {
        if (squirrelStates[i].id === sqId) {
          const sq = squirrelStates[i];
          return {
            x: sq.x,
            y: sq.y + 0.16,
            z: sq.z,
            yawRad: sq.yawRad,
            pitchRad: sq.pitchRad,
            isFlying: false,
            isInsideHall: false,
            isWallBackedPerch: false,
            macroScale: false,
            eyeOffsetY: 0.08,
            eyeForwardM: 0.12,
          };
        }
      }
      return null;
    }
    if (id.startsWith('wildlife:rabbit:')) {
      const rbId = id.slice('wildlife:rabbit:'.length);
      for (let i = 0; i < rabbitActors.length; i++) {
        if (rabbitStates[i].id === rbId) {
          const rb = rabbitStates[i];
          return {
            x: rb.x,
            y: rb.y + 0.20,
            z: rb.z,
            yawRad: rb.yawRad,
            pitchRad: 0,
            isFlying: false,
            isInsideHall: false,
            isWallBackedPerch: false,
            macroScale: false,
            eyeOffsetY: 0.08,
            eyeForwardM: 0.14,
          };
        }
      }
      return null;
    }
    return null;
  };

  const getTargetPositionById = (id: string): { x: number; y: number; z: number } | null => {
    const k = getTargetKinematicsById(id);
    return k ? { x: k.x, y: k.y, z: k.z } : null;
  };

  const dispose = () => {
    disposed = true;
    releaseLoadedActors();
    if (ownsQueue) glbQueue.dispose();
  };

  return {
    group,
    ensureLoaded,
    unload: () => {
      if (disposed) return;
      releaseLoadedActors();
    },
    update,
    setOutdoorVisible,
    setHiddenTargetId,
    isPeacockInsideHall,
    hasBirdInsideHall,
    isLoaded: () => loaded,
    getLoadedCount,
    getInspectableTargets,
    getTargetPositionById,
    getTargetKinematicsById,
    getLawnContactActors: () => ({
      rabbits: rabbitStates,
      squirrels: squirrelStates,
      peacock: peacockState,
      songbirds: songbirdStates,
    }),
    dispose,
  };
}


