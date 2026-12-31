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

interface AnimatedActorInstance<TClip extends string> {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Map<TClip, THREE.AnimationAction>;
  activeClip: TClip | null;
}

export interface CourtyardWildlifeRuntime {
  readonly group: THREE.Group;
  ensureLoaded: () => void;
  update: (dtSec: number, odysseus: WildlifeOdysseusContext, reducedMotion: boolean) => void;
  setOutdoorVisible: (outdoorVisible: boolean) => void;
  isPeacockInsideHall: () => boolean;
  isLoaded: () => boolean;
  getLoadedCount: () => number;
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
  return { root, mixer, actions, activeClip: null };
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

  const ownsQueue = !opts.glbQueue;
  const glbQueue =
    opts.glbQueue ??
    createSequentialGlbLoaderQueue({
      dracoDecoderPath: opts.dracoDecoderPath ?? './draco/',
      yieldBetweenLoads: true,
    });
  const loadedGltfs: GLTF[] = [];

  const getLoadedCount = () =>
    (peacockActor ? 1 : 0) + squirrelActors.length + songbirdActors.length;

  const ensureLoaded = () => {
    if (loadStarted || disposed) return;
    loadStarted = true;

    void (async () => {
      // Load sequentially through the shared single-worker Draco queue & downscale 2K animal PBR
      // textures BEFORE first WebGL upload (~250 MB -> ~24 MB on mobile!).
      const peacockGltf = await glbQueue.load(`${basePath}Peacock.glb`, 12);
      if (disposed) return;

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

      const squirrelGltf = await glbQueue.load(`${basePath}Squirrel.glb`, 14);
      if (disposed) return;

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

      const songbirdGltf = await glbQueue.load(`${basePath}Songbird.glb`, 16);
      if (disposed) return;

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
          if (!disposed && !loaded) {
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

  const update = (
    dtSec: number,
    odysseus: WildlifeOdysseusContext,
    reducedMotion: boolean
  ) => {
    if (disposed || !loaded) return;
    const simDt = reducedMotion ? 0 : Math.min(0.1, Math.max(0, dtSec));

    if (peacockActor) {
      stepPeacockState(peacockState, simDt, odysseus);
      peacockActor.root.position.set(peacockState.x, peacockState.y, peacockState.z);
      peacockActor.root.rotation.y = peacockState.yawRad;
      switchActorClip(peacockActor, peacockState.clip, 0.24);
      peacockActor.mixer.update(simDt);
      peacockActor.root.visible = lastOutdoorVisible || isPeacockInsideHall();
    }

    if (lastOutdoorVisible) {
      for (let i = 0; i < squirrelActors.length; i++) {
        const sq = squirrelStates[i];
        const actor = squirrelActors[i];
        stepSquirrelState(sq, simDt, odysseus);
        actor.root.position.set(sq.x, sq.y, sq.z);
        actor.root.rotation.set(sq.pitchRad, sq.yawRad, 0);
        switchActorClip(actor, sq.clip, 0.14);
        actor.mixer.update(simDt);
      }

      for (let i = 0; i < songbirdActors.length; i++) {
        const b = songbirdStates[i];
        const actor = songbirdActors[i];
        stepSongbirdState(b, simDt, odysseus, i);
        actor.root.position.set(b.x, b.y, b.z);
        actor.root.rotation.set(b.pitchRad, b.yawRad, b.bankRad);
        switchActorClip(actor, b.clip, 0.12);
        actor.mixer.update(simDt);
      }
    }
    group.visible = lastOutdoorVisible || isPeacockInsideHall();
  };

  const dispose = () => {
    disposed = true;
    peacockActor?.mixer.stopAllAction();
    for (const a of squirrelActors) a.mixer.stopAllAction();
    for (const a of songbirdActors) a.mixer.stopAllAction();
    for (const gltf of loadedGltfs) {
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            if (!m) continue;
            const std = m as THREE.MeshStandardMaterial;
            disposeTextureAndImage(std.map);
            disposeTextureAndImage(std.normalMap);
            disposeTextureAndImage(std.roughnessMap);
            disposeTextureAndImage(std.metalnessMap);
            disposeTextureAndImage(std.aoMap);
            disposeTextureAndImage(std.emissiveMap);
            m.dispose();
          }
        }
      });
    }
    loadedGltfs.length = 0;
    if (ownsQueue) glbQueue.dispose();
  };

  return {
    group,
    ensureLoaded,
    update,
    setOutdoorVisible,
    isPeacockInsideHall,
    isLoaded: () => loaded,
    getLoadedCount,
    dispose,
  };
}
