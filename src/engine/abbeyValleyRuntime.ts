/**
 * Phase 2 Abbey Valley Streaming & Hero Asset Drop-In Runtime.
 *
 * Designed for zero-friction drop-in integration of the 3 Phase 2 valley GLBs + manifests:
 *   1. `public/assets/models/courtyard/CotswoldBrookCottage.glb` + `.meta.json`
 *   2. `public/assets/models/courtyard/WalkableCotswoldBridge.glb` + `.meta.json`
 *   3. `public/assets/models/courtyard/AbbeyValleyProps.glb` + `.meta.json`
 *
 * Safety & Mobile Memory Discipline:
 *   • Probes each `.meta.json` first and validates `application/json` content-type so missing
 *     future assets NEVER trigger GLTFLoader HTML-parse errors or noisy failures before delivery.
 *   • Keeps the sealed exterior `CotswoldStoneBarn` and `CotswoldStoneBridge` proxies active until
 *     their respective walkable hero GLBs finish loading, then swaps atomically with zero flash.
 *   • Releases GPU geometries, materials, and textures cleanly on `unload()` (when returning deep
 *     into the Great Hall on constrained mobile/Fire TV devices) while preserving safe fallback.
 */

import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  ABBEY_VALLEY_BENCHES,
  ABBEY_VALLEY_BRIDGE,
  ABBEY_VALLEY_COTTAGE,
  ABBEY_VALLEY_FORK,
  getOuterCountrysideY,
  type AbbeyValleyWalkOptions,
  type BridgeDeckSample,
  type ValleyBoxCollider2D,
} from './abbeyValleyMath';
import {
  applyGlbTextureBudget,
  disposeTextureAndImage,
  type SequentialGlbLoaderQueue,
} from './glbTextureBudget';

export const PHASE2_VALLEY_ASSET_PATHS = {
  cottageGlb: 'CotswoldBrookCottage.glb',
  cottageMeta: 'CotswoldBrookCottage.meta.json',
  bridgeGlb: 'WalkableCotswoldBridge.glb',
  bridgeMeta: 'WalkableCotswoldBridge.meta.json',
  propsGlb: 'AbbeyValleyProps.glb',
  propsMeta: 'AbbeyValleyProps.meta.json',
} as const;

export interface ParsedCottageMeta {
  readonly interiorBounds: ValleyBoxCollider2D;
  readonly furnitureObstacles: readonly ValleyBoxCollider2D[];
  readonly doorClosedRad: number;
  readonly doorOpenRad: number;
}

export interface ParsedBridgeMeta {
  readonly deckSamples: readonly BridgeDeckSample[];
}

export interface ParsedValleyPropsMeta {
  readonly pastureGateOpenRad: number;
}

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function parseBox2D(raw: unknown): ValleyBoxCollider2D | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (isFiniteNum(o.minX) && isFiniteNum(o.maxX) && isFiniteNum(o.minZ) && isFiniteNum(o.maxZ)) {
    if (o.maxX > o.minX && o.maxZ > o.minZ) {
      return { minX: o.minX, maxX: o.maxX, minZ: o.minZ, maxZ: o.maxZ };
    }
  }
  return null;
}

/** Pure defensive parser for `CotswoldBrookCottage.meta.json`. */
export function parseCottageMetaJson(raw: unknown): ParsedCottageMeta {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const interiorBounds =
    parseBox2D(o.interiorBounds) ??
    parseBox2D(o.interiorFloorBounds) ??
    ABBEY_VALLEY_COTTAGE.defaultInteriorBounds;
  const furnitureObstacles: ValleyBoxCollider2D[] = [];
  const rawFurn = Array.isArray(o.furnitureObstacles)
    ? o.furnitureObstacles
    : Array.isArray(o.obstacles)
      ? o.obstacles
      : [];
  for (const item of rawFurn) {
    const parsed = parseBox2D(item);
    if (parsed) furnitureObstacles.push(parsed);
  }
  const doorObj = o.door && typeof o.door === 'object' ? (o.door as Record<string, unknown>) : {};
  const doorClosedRad = isFiniteNum(doorObj.closedAngleRad) ? doorObj.closedAngleRad : 0;
  const doorOpenRad = isFiniteNum(doorObj.openAngleRad) ? doorObj.openAngleRad : (95 * Math.PI) / 180;
  return {
    interiorBounds,
    furnitureObstacles,
    doorClosedRad,
    doorOpenRad,
  };
}

/** Pure defensive parser for `WalkableCotswoldBridge.meta.json`. */
export function parseBridgeMetaJson(raw: unknown): ParsedBridgeMeta {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawSamples = Array.isArray(o.deckSamples) ? o.deckSamples : [];
  const deckSamples: BridgeDeckSample[] = [];
  for (const item of rawSamples) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (isFiniteNum(rec.x) && isFiniteNum(rec.y)) {
      deckSamples.push({ x: rec.x, y: rec.y });
    }
  }
  deckSamples.sort((a, b) => a.x - b.x);
  return { deckSamples };
}

/** Pure defensive parser for `AbbeyValleyProps.meta.json`. */
export function parseValleyPropsMetaJson(raw: unknown): ParsedValleyPropsMeta {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const gateObj =
    o.pastureGate && typeof o.pastureGate === 'object'
      ? (o.pastureGate as Record<string, unknown>)
      : {};
  const pastureGateOpenRad = isFiniteNum(gateObj.openAngleRad)
    ? gateObj.openAngleRad
    : (85 * Math.PI) / 180;
  return { pastureGateOpenRad };
}

async function fetchOptionalJson(url: string): Promise<unknown | null> {
  if (typeof fetch !== 'function') return null;
  try {
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') ?? '').toLowerCase();
    if (!ct.includes('json') && !ct.includes('text/plain')) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

function disposeSceneResources(root: THREE.Object3D): void {
  const seenMats = new Set<THREE.Material>();
  const seenTex = new Set<THREE.Texture>();
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        if (!mat || seenMats.has(mat)) continue;
        seenMats.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
        for (const tex of [std.map, std.normalMap, std.roughnessMap, std.metalnessMap, std.aoMap, std.emissiveMap]) {
          if (tex && !seenTex.has(tex)) {
            seenTex.add(tex);
            disposeTextureAndImage(tex);
          }
        }
        mat.dispose();
      }
    }
  });
}

export interface AbbeyValleyRuntimeOptions {
  readonly modelsBasePath: string;
  readonly glbQueue: SequentialGlbLoaderQueue;
  readonly lowPoly: boolean;
  readonly isMobile: boolean;
  readonly maxAnisotropy: number;
  readonly colorTexCap?: number;
  readonly detailTexCap?: number;
  readonly disableMipmaps?: boolean;
  readonly onCottageLoaded?: (loaded: boolean) => void;
  readonly onBridgeLoaded?: (loaded: boolean) => void;
  readonly onPropsLoaded?: (loaded: boolean) => void;
}

export interface AbbeyValleyRuntime {
  readonly group: THREE.Group;
  readonly startLoading: () => void;
  readonly unload: () => void;
  readonly setCottageDoorOpen: (open: boolean) => void;
  readonly getCottageDoorState: () => {
    readonly ready: boolean;
    readonly open: boolean;
    readonly open01: number;
  };
  readonly getWalkOptions: () => AbbeyValleyWalkOptions;
  readonly update: (dtSec: number) => void;
  readonly dispose: () => void;
}

/**
 * Creates the Phase 2 Abbey Valley streaming runtime.
 * Mounts hero cottage, hero bridge, and valley trail props cleanly once delivered while keeping
 * existing courtyard proxies untouched until each corresponding asset succeeds.
 */
export function createAbbeyValleyRuntime(opts: AbbeyValleyRuntimeOptions): AbbeyValleyRuntime {
  const group = new THREE.Group();
  group.name = 'AbbeyValleyPhase2HeroGroup';

  const basePath = opts.modelsBasePath.endsWith('/') ? opts.modelsBasePath : `${opts.modelsBasePath}/`;
  let disposed = false;
  let loadStarted = false;
  let loadGen = 0;

  let cottageRoot: THREE.Object3D | null = null;
  let cottageDoorLeaf: THREE.Object3D | null = null;
  let cottageMeta: ParsedCottageMeta | null = null;
  let cottageDoorTarget01 = 0;
  let cottageDoorOpen01 = 0;

  let bridgeRoot: THREE.Object3D | null = null;
  let bridgeMeta: ParsedBridgeMeta | null = null;

  let propsRoot: THREE.Group | null = null;

  const configureScene = (root: THREE.Object3D) => {
    applyGlbTextureBudget(root, {
      maxColorSize: opts.colorTexCap ?? (opts.lowPoly ? 512 : opts.isMobile ? 1024 : 2048),
      maxDetailSize: opts.detailTexCap ?? (opts.lowPoly ? 0 : opts.isMobile ? 512 : 1024),
      maxAnisotropy: opts.maxAnisotropy,
      disableMipmaps: opts.disableMipmaps ?? opts.lowPoly,
    });
    const cast = !opts.lowPoly && !opts.isMobile;
    const receive = !opts.lowPoly;
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = cast;
        obj.receiveShadow = receive;
      }
    });
  };

  const releaseAll = () => {
    loadGen += 1;
    loadStarted = false;
    opts.glbQueue.cancelPending(
      (url) =>
        url.endsWith(PHASE2_VALLEY_ASSET_PATHS.cottageGlb) ||
        url.endsWith(PHASE2_VALLEY_ASSET_PATHS.bridgeGlb) ||
        url.endsWith(PHASE2_VALLEY_ASSET_PATHS.propsGlb)
    );
    if (cottageRoot) {
      disposeSceneResources(cottageRoot);
      cottageRoot.removeFromParent();
      cottageRoot = null;
      cottageDoorLeaf = null;
      cottageMeta = null;
      cottageDoorOpen01 = 0;
      cottageDoorTarget01 = 0;
      opts.onCottageLoaded?.(false);
    }
    if (bridgeRoot) {
      disposeSceneResources(bridgeRoot);
      bridgeRoot.removeFromParent();
      bridgeRoot = null;
      bridgeMeta = null;
      opts.onBridgeLoaded?.(false);
    }
    if (propsRoot) {
      disposeSceneResources(propsRoot);
      propsRoot.removeFromParent();
      propsRoot = null;
      opts.onPropsLoaded?.(false);
    }
  };

  const startLoading = () => {
    if (disposed || loadStarted) return;
    loadStarted = true;
    const gen = ++loadGen;

    void (async () => {
      // 1. Walkable Cotswold Stone Brook Bridge (`WalkableCotswoldBridge.glb`)
      const rawBridgeMeta = await fetchOptionalJson(`${basePath}${PHASE2_VALLEY_ASSET_PATHS.bridgeMeta}`);
      if (disposed || gen !== loadGen) return;
      if (rawBridgeMeta) {
        try {
          const gltf: GLTF | null = await opts.glbQueue.load(
            `${basePath}${PHASE2_VALLEY_ASSET_PATHS.bridgeGlb}`,
            18
          );
          if (disposed || gen !== loadGen) {
            if (gltf) disposeSceneResources(gltf.scene);
            return;
          }
          if (gltf) {
            configureScene(gltf.scene);
            const root = gltf.scene;
            root.name = 'HeroWalkableCotswoldBridge';
            root.position.set(
              ABBEY_VALLEY_BRIDGE.centerX,
              ABBEY_VALLEY_BRIDGE.baseY,
              ABBEY_VALLEY_BRIDGE.centerZ
            );
            root.rotation.set(0, ABBEY_VALLEY_BRIDGE.rotationYRad, 0);
            group.add(root);
            bridgeRoot = root;
            bridgeMeta = parseBridgeMetaJson(rawBridgeMeta);
            opts.onBridgeLoaded?.(true);
          }
        } catch {
          // Keep procedural/proxy bridge active on transient failure
        }
      }

      // 2. Walkable Cotswold Brook Cottage (`CotswoldBrookCottage.glb`)
      const rawCottageMeta = await fetchOptionalJson(`${basePath}${PHASE2_VALLEY_ASSET_PATHS.cottageMeta}`);
      if (disposed || gen !== loadGen) return;
      if (rawCottageMeta) {
        try {
          const gltf: GLTF | null = await opts.glbQueue.load(
            `${basePath}${PHASE2_VALLEY_ASSET_PATHS.cottageGlb}`,
            19
          );
          if (disposed || gen !== loadGen) {
            if (gltf) disposeSceneResources(gltf.scene);
            return;
          }
          if (gltf) {
            configureScene(gltf.scene);
            const root = gltf.scene;
            root.name = 'HeroCotswoldBrookCottage';
            root.position.set(
              ABBEY_VALLEY_COTTAGE.centerX,
              ABBEY_VALLEY_COTTAGE.baseY,
              ABBEY_VALLEY_COTTAGE.centerZ
            );
            root.rotation.set(0, ABBEY_VALLEY_COTTAGE.rotationYRad, 0);
            cottageDoorLeaf = root.getObjectByName('CottageDoorLeaf') ?? null;
            cottageMeta = parseCottageMetaJson(rawCottageMeta);
            if (cottageDoorLeaf) {
              cottageDoorLeaf.rotation.y = cottageMeta.doorClosedRad;
            }
            group.add(root);
            cottageRoot = root;
            opts.onCottageLoaded?.(true);
          }
        } catch {
          // Keep sealed CotswoldStoneBarn exterior proxy active on failure
        }
      }

      // 3. Abbey Valley Trail & Openable Pasture Gate Props (`AbbeyValleyProps.glb`)
      const rawPropsMeta = await fetchOptionalJson(`${basePath}${PHASE2_VALLEY_ASSET_PATHS.propsMeta}`);
      if (disposed || gen !== loadGen) return;
      if (rawPropsMeta) {
        try {
          const gltf: GLTF | null = await opts.glbQueue.load(
            `${basePath}${PHASE2_VALLEY_ASSET_PATHS.propsGlb}`,
            20
          );
          if (disposed || gen !== loadGen) {
            if (gltf) disposeSceneResources(gltf.scene);
            return;
          }
          if (gltf) {
            configureScene(gltf.scene);
            const parsedProps = parseValleyPropsMetaJson(rawPropsMeta);
            const mountedProps = new THREE.Group();
            mountedProps.name = 'HeroAbbeyValleyProps';

            const gateNode = gltf.scene.getObjectByName('OpenablePastureGate');
            if (gateNode) {
              const gateInst = gateNode.clone(true);
              const [gx, gz] = ABBEY_VALLEY_FORK.pastureGateCenter;
              gateInst.position.set(gx, getOuterCountrysideY(gx, gz), gz);
              gateInst.rotation.set(0, ABBEY_VALLEY_FORK.pastureGateYawRad, 0);
              const leaf = gateInst.getObjectByName('PastureGateLeaf');
              if (leaf) {
                leaf.rotation.y = parsedProps.pastureGateOpenRad;
              }
              mountedProps.add(gateInst);
            }

            const signNode = gltf.scene.getObjectByName('ValleyFingerpostSign');
            if (signNode) {
              const signInst = signNode.clone(true);
              const [sx, sz] = ABBEY_VALLEY_FORK.fingerpostPos;
              signInst.position.set(sx, getOuterCountrysideY(sx, sz), sz);
              signInst.rotation.set(0, 0.25, 0);
              mountedProps.add(signInst);
            }

            const wellNode = gltf.scene.getObjectByName('CottageStoneWell');
            if (wellNode) {
              const wellInst = wellNode.clone(true);
              const [wx, wz] = ABBEY_VALLEY_FORK.cottageWellPos;
              wellInst.position.set(wx, getOuterCountrysideY(wx, wz), wz);
              wellInst.rotation.set(0, 0.42, 0);
              mountedProps.add(wellInst);
            }

            const benchNode = gltf.scene.getObjectByName('BrooksideTimberBench');
            if (benchNode) {
              for (const b of ABBEY_VALLEY_BENCHES) {
                const bInst = benchNode.clone(true);
                bInst.position.set(b.x, getOuterCountrysideY(b.x, b.z), b.z);
                bInst.rotation.set(0, b.facingYawRad, 0);
                mountedProps.add(bInst);
              }
            }

            group.add(mountedProps);
            propsRoot = mountedProps;
            opts.onPropsLoaded?.(true);
          }
        } catch {
          // Non-fatal if props pack is not yet delivered
        }
      }
    })();
  };

  return {
    group,
    startLoading,
    unload: () => {
      if (disposed) return;
      releaseAll();
    },
    setCottageDoorOpen: (open: boolean) => {
      if (!cottageRoot) return;
      cottageDoorTarget01 = open ? 1 : 0;
    },
    getCottageDoorState: () => ({
      ready: cottageRoot !== null,
      open: cottageDoorTarget01 >= 0.5,
      open01: cottageDoorOpen01,
    }),
    getWalkOptions: (): AbbeyValleyWalkOptions => ({
      cottageInteriorReady: cottageRoot !== null,
      cottageDoorOpen01,
      cottageInteriorBounds: cottageMeta?.interiorBounds ?? null,
      cottageFurnitureObstacles: cottageMeta?.furnitureObstacles ?? null,
      bridgeDeckSamples: bridgeMeta?.deckSamples.length ? bridgeMeta.deckSamples : null,
      valleyPropsMounted: propsRoot !== null,
    }),
    update: (dtSec: number) => {
      if (cottageDoorLeaf && cottageMeta && Math.abs(cottageDoorOpen01 - cottageDoorTarget01) > 1e-4) {
        const dt = Math.min(0.1, Math.max(0, dtSec));
        const rate = 1 / 0.95;
        if (cottageDoorTarget01 > cottageDoorOpen01) {
          cottageDoorOpen01 = Math.min(1, cottageDoorOpen01 + dt * rate);
        } else {
          cottageDoorOpen01 = Math.max(0, cottageDoorOpen01 - dt * rate);
        }
        const eased = cottageDoorOpen01 * cottageDoorOpen01 * (3 - 2 * cottageDoorOpen01);
        cottageDoorLeaf.rotation.y =
          cottageMeta.doorClosedRad + (cottageMeta.doorOpenRad - cottageMeta.doorClosedRad) * eased;
      }
    },
    dispose: () => {
      disposed = true;
      releaseAll();
    },
  };
}
