/**
 * Lazy-Loaded Draco GLB Wildlife Runtime for the Abbey Courtyard:
 *   • 1 Hero Indian Peacock (`assets/models/wildlife/Peacock.glb`, subtle iridescent Fresnel sheen)
 *   • 2–3 Active Eurasian Red Squirrels (`assets/models/wildlife/Squirrel.glb` via `SkeletonUtils.clone`)
 *   • 3–6 Active European Robins (`assets/models/wildlife/Songbird.glb` via `SkeletonUtils.clone`)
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
  createCourtyardSquirrels,
  createCourtyardSongbirds,
  createInitialPeacockState,
  stepPeacockState,
  stepSongbirdState,
  stepSquirrelState,
  type PeacockAgentState,
  type SongbirdAgentState,
  type SquirrelAgentState,
  type WildlifeOdysseusContext,
} from './greatHallWildlifeMath';

export interface CourtyardWildlifeRuntimeOptions {
  readonly basePath?: string;
  readonly dracoDecoderPath?: string;
  readonly glbQueue?: SequentialGlbLoaderQueue;
  /** Prefer GPU-native 1024px `*.ktx2.glb` wildlife assets on constrained tiers (fallback to `.glb`). */
  readonly useKtx2Variants?: boolean;
  readonly isFireTv: boolean;
  readonly isMobile: boolean;
  readonly castShadows: boolean;
  readonly squirrelCount?: number;
  readonly songbirdCount?: number;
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
  isPeacockInsideHall: () => boolean;
  isLoaded: () => boolean;
  getLoadedCount: () => number;
  /** Returns all currently visible courtyard/hall wildlife actors for Tap-to-Focus picking. */
  getInspectableTargets: () => InspectableWildlifeDescriptor[];
  /** Returns the latest live world center of a focused wildlife actor by ID, or null if not visible. */
  getTargetPositionById: (id: string) => { x: number; y: number; z: number } | null;
  dispose: () => void;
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

function switchActorClip<TClip extends string>(
  actor: AnimatedActorInstance<TClip>,
  nextClip: TClip,
  fadeSec = 0.22
): void {
  if (actor.activeClip === nextClip) return;
  const nextAction = actor.actions.get(nextClip);
  if (!nextAction) return;
  const prevAction = actor.activeClip ? actor.actions.get(actor.activeClip) : undefined;
  nextAction.reset();
  nextAction.enabled = true;
  nextAction.setEffectiveWeight(1);
  nextAction.play();
  if (prevAction && prevAction !== nextAction) {
    prevAction.crossFadeTo(nextAction, fadeSec, false);
  }
  actor.activeClip = nextClip;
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
  const squirrelCount = opts.squirrelCount ?? (opts.isFireTv ? 3 : opts.isMobile ? 6 : 8);
  const songbirdCount = opts.songbirdCount ?? (opts.isFireTv ? 3 : opts.isMobile ? 4 : 6);
  const peacockColorCap = opts.peacockColorCap ?? (opts.isFireTv ? 512 : opts.isMobile ? 1024 : 2048);
  const peacockDetailCap = opts.peacockDetailCap ?? (opts.isFireTv ? 0 : opts.isMobile ? 256 : 2048);
  const smallWildlifeColorCap = opts.smallWildlifeColorCap ?? (opts.isFireTv ? 256 : opts.isMobile ? 512 : 2048);
  const smallWildlifeDetailCap = opts.smallWildlifeDetailCap ?? (opts.isFireTv ? 0 : opts.isMobile ? 256 : 2048);
  const maxAniso = opts.maxAnisotropy ?? (opts.isFireTv ? 1 : opts.isMobile ? 4 : 16);
  const disableMipmaps = opts.disableMipmaps ?? opts.isFireTv;

  const peacockState: PeacockAgentState = createInitialPeacockState();
  const squirrelStates: SquirrelAgentState[] = createCourtyardSquirrels(squirrelCount);
  const songbirdStates: SongbirdAgentState[] = createCourtyardSongbirds(songbirdCount);

  let peacockActor: AnimatedActorInstance<PeacockAgentState['clip']> | null = null;
  const squirrelActors: Array<AnimatedActorInstance<SquirrelAgentState['clip']>> = [];
  const songbirdActors: Array<AnimatedActorInstance<SongbirdAgentState['clip']>> = [];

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

  const loadModelWithKtx2Fallback = async (stem: string, priority: number): Promise<GLTF | null> => {
    if (opts.useKtx2Variants) {
      const ktx2 = await glbQueue.load(`${basePath}${stem}.ktx2.glb`, priority);
      if (ktx2 || disposed) return ktx2;
    }
    return glbQueue.load(`${basePath}${stem}.glb`, priority);
  };

  const disposeGltfResources = (gltf: GLTF) => {
    const seenTex = new Set<THREE.Texture>();
    gltf.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m) continue;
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
    peacockActor?.mixer.stopAllAction();
    peacockActor = null;
    for (const a of squirrelActors) a.mixer.stopAllAction();
    squirrelActors.length = 0;
    for (const a of songbirdActors) a.mixer.stopAllAction();
    songbirdActors.length = 0;
    group.clear();
    for (const gltf of loadedGltfs) {
      disposeGltfResources(gltf);
    }
    loadedGltfs.length = 0;
  };

  const getLoadedCount = () =>
    (peacockActor ? 1 : 0) + squirrelActors.length + songbirdActors.length;

  const ensureLoaded = () => {
    if (loadStarted || disposed) return;
    loadStarted = true;
    const gen = ++loadGen;

    void (async () => {
      // Load sequentially through the shared single-worker Draco+KTX2 queue (~250 MB -> ~18.6 MB KTX2 on mobile!).
      const peacockGltf = await loadModelWithKtx2Fallback('Peacock', 12);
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

      const squirrelGltf = await loadModelWithKtx2Fallback('Squirrel', 14);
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
        loadedGltfs.push(squirrelGltf);
        const oneShots = new Set(['AlertLook']);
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
          actor.root.rotation.set(sq.pitchRad, sq.yawRad, 0);
          actor.root.scale.setScalar(sq.scale);
          switchActorClip(actor, sq.clip, 0);
          group.add(actor.root);
          squirrelActors.push(actor);
        }
        loaded = true;
        setOutdoorVisible(lastOutdoorVisible);
        opts.onLoaded?.();
      }

      const songbirdGltf = await loadModelWithKtx2Fallback('Songbird', 16);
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
        const oneShots = new Set(['Peck', 'TakeOff', 'Land']);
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
          switchActorClip(actor, b.clip, 0);
          group.add(actor.root);
          songbirdActors.push(actor);
        }
      }

      loaded = getLoadedCount() > 0;
      if (loaded) {
        setOutdoorVisible(lastOutdoorVisible);
        opts.onLoaded?.();
      } else {
        // Allow retry if a transient network/sandbox error blocked all three files
        window.setTimeout(() => {
          if (!disposed && !loaded && gen === loadGen) {
            loadStarted = false;
          }
        }, 2500);
      }
    })();
  };

  let lastOutdoorVisible = false;
  const isPeacockInsideHall = () => peacockState.z < 3.55;
  const setOutdoorVisible = (outdoorVisible: boolean) => {
    lastOutdoorVisible = outdoorVisible;
    const peacockVisible = outdoorVisible || isPeacockInsideHall();
    if (peacockActor) {
      peacockActor.root.visible = peacockVisible;
    }
    for (let i = 0; i < squirrelActors.length; i++) {
      squirrelActors[i].root.visible = outdoorVisible;
    }
    for (let i = 0; i < songbirdActors.length; i++) {
      songbirdActors[i].root.visible = outdoorVisible;
    }
    group.visible = peacockVisible || outdoorVisible;
  };

  const stepActorMixerWithLod = <TClip extends string>(
    actor: AnimatedActorInstance<TClip>,
    x: number,
    y: number,
    z: number,
    simDt: number,
    cameraCtx: WildlifeCameraContext | undefined,
    isHero: boolean,
    baseVisible: boolean
  ) => {
    if (!baseVisible) {
      actor.root.visible = false;
      return;
    }
    if (!cameraCtx) {
      actor.root.visible = true;
      actor.mixer.update(simDt);
      return;
    }
    const dx = x - cameraCtx.camX;
    const dy = y - cameraCtx.camY;
    const dz = z - cameraCtx.camZ;
    const distM = Math.hypot(dx, dy, dz);
    const horizDist = Math.hypot(dx, dz);
    const forwardDot =
      horizDist > 1e-3 ? (dx * cameraCtx.fwdX + dz * cameraCtx.fwdZ) / horizDist : 1;

    // Distance-cull distant non-hero wildlife beyond 46m (or higher when optically zoomed in)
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
      // Off-camera or very far: skip skeletal bone uploads until back in view
      actor.accumDtSec = 0;
    }
  };

  const update = (
    dtSec: number,
    odysseus: WildlifeOdysseusContext,
    reducedMotion: boolean,
    cameraCtx?: WildlifeCameraContext
  ) => {
    if (disposed || !loaded) return;
    const simDt = reducedMotion ? 0 : Math.min(0.1, Math.max(0, dtSec));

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
        peacockVisible
      );
    }

    if (lastOutdoorVisible) {
      for (let i = 0; i < squirrelActors.length; i++) {
        const sq = squirrelStates[i];
        const actor = squirrelActors[i];
        stepSquirrelState(sq, simDt, odysseus, squirrelStates);
        actor.root.position.set(sq.x, sq.y, sq.z);
        actor.root.rotation.set(sq.pitchRad, sq.yawRad, 0);
        switchActorClip(actor, sq.clip, 0.14);
        stepActorMixerWithLod(actor, sq.x, sq.y, sq.z, simDt, cameraCtx, false, true);
      }

      for (let i = 0; i < songbirdActors.length; i++) {
        const b = songbirdStates[i];
        const actor = songbirdActors[i];
        stepSongbirdState(b, simDt, odysseus, i);
        actor.root.position.set(b.x, b.y, b.z);
        actor.root.rotation.set(b.pitchRad, b.yawRad, b.bankRad);
        switchActorClip(actor, b.clip, 0.12);
        stepActorMixerWithLod(actor, b.x, b.y, b.z, simDt, cameraCtx, false, true);
      }
    }
    group.visible = lastOutdoorVisible || isPeacockInsideHall();
  };

  const getInspectableTargets = (): InspectableWildlifeDescriptor[] => {
    const out: InspectableWildlifeDescriptor[] = [];
    if (peacockActor && peacockActor.root.visible) {
      out.push({
        id: 'wildlife:peacock',
        label: 'Indian Peacock',
        x: peacockState.x,
        y: peacockState.y + 0.54,
        z: peacockState.z,
        pickRadiusM: 0.92,
        idealDistM: 2.25,
        minDistM: 1.0,
        maxDistM: 7.5,
      });
    }
    if (lastOutdoorVisible) {
      for (let i = 0; i < squirrelActors.length; i++) {
        if (!squirrelActors[i].root.visible) continue;
        const sq = squirrelStates[i];
        out.push({
          id: `wildlife:squirrel:${sq.id}`,
          label: 'Eurasian Red Squirrel',
          x: sq.x,
          y: sq.y + 0.16,
          z: sq.z,
          pickRadiusM: 0.46,
          idealDistM: 1.05,
          minDistM: 0.44,
          maxDistM: 5.5,
        });
      }
      for (let i = 0; i < songbirdActors.length; i++) {
        if (!songbirdActors[i].root.visible) continue;
        const b = songbirdStates[i];
        out.push({
          id: `wildlife:songbird:${b.id}`,
          label: 'European Robin',
          x: b.x,
          y: b.y + 0.12,
          z: b.z,
          pickRadiusM: 0.40,
          idealDistM: 0.78,
          minDistM: 0.36,
          maxDistM: 4.5,
        });
      }
    }
    return out;
  };

  const getTargetPositionById = (id: string): { x: number; y: number; z: number } | null => {
    if (id === 'wildlife:peacock') {
      if (!peacockActor || !peacockActor.root.visible) return null;
      return { x: peacockState.x, y: peacockState.y + 0.54, z: peacockState.z };
    }
    if (!lastOutdoorVisible) return null;
    if (id.startsWith('wildlife:squirrel:')) {
      const sqId = id.slice('wildlife:squirrel:'.length);
      for (let i = 0; i < squirrelActors.length; i++) {
        if (squirrelStates[i].id === sqId && squirrelActors[i].root.visible) {
          const sq = squirrelStates[i];
          return { x: sq.x, y: sq.y + 0.16, z: sq.z };
        }
      }
      return null;
    }
    if (id.startsWith('wildlife:songbird:')) {
      const bId = id.slice('wildlife:songbird:'.length);
      for (let i = 0; i < songbirdActors.length; i++) {
        if (songbirdStates[i].id === bId && songbirdActors[i].root.visible) {
          const b = songbirdStates[i];
          return { x: b.x, y: b.y + 0.12, z: b.z };
        }
      }
      return null;
    }
    return null;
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
    isPeacockInsideHall,
    isLoaded: () => loaded,
    getLoadedCount,
    getInspectableTargets,
    getTargetPositionById,
    dispose,
  };
}
