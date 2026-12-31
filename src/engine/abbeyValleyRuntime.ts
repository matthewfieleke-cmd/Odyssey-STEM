/**
 * Phase 2 Abbey Valley Streaming & Hero Asset Drop-In Runtime.
 *
 * Mounts the 3 Khronos-validated Phase 2 valley GLBs + manifests from
 * `public/assets/models/courtyard/`:
 *   1. `CotswoldBrookCottage.glb` + `.meta.json` (walkable interior, `-100°` outward oak door, 6 furniture boxes)
 *   2. `WalkableCotswoldBridge.glb` + `.meta.json` (11 m humpback stone bridge, 45-point deck & parapet flare tables)
 *   3. `AbbeyValleyProps.glb` + `.meta.json` (2 swinging 5-bar oak pasture gates, runtime-labeled fingerpost, 2 benches, stone well)
 *
 * Safety & Mobile Memory Discipline:
 *   • Probes each `.meta.json` first and validates `application/json` content-type so missing
 *     assets never trigger HTML-parse errors.
 *   • Keeps the sealed exterior `CotswoldStoneBarn` and `CotswoldStoneBridge` proxies active until
 *     their respective walkable hero GLBs finish loading, then swaps atomically with zero flash.
 *   • Clones individual trail props sharing one atlas material/geometry (and only clones the single
 *     `CarvedOakSign` material for runtime fingerpost lettering, disposed cleanly on unload/dispose).
 *   • Excludes cottage window glazing from shadow casting so warm sunlight enters the room cleanly.
 */

import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  ABBEY_VALLEY_BENCHES,
  ABBEY_VALLEY_BRIDGE,
  ABBEY_VALLEY_COTTAGE,
  ABBEY_VALLEY_FORK,
  ABBEY_VALLEY_PASTURE_GATES,
  getOuterCountrysideY,
  type AbbeyValleyWalkOptions,
  type BridgeDeckSample,
  type BridgeHalfWidthSample,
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
  readonly doorPassRangeX: readonly [number, number];
}

export interface ParsedBridgeMeta {
  readonly deckSamples: readonly BridgeDeckSample[];
  readonly innerHalfWidthSamples: readonly BridgeHalfWidthSample[];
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
  // Flat 2D box format `{ minX, maxX, minZ, maxZ }`
  if (isFiniteNum(o.minX) && isFiniteNum(o.maxX) && isFiniteNum(o.minZ) && isFiniteNum(o.maxZ)) {
    if (o.maxX > o.minX && o.maxZ > o.minZ) {
      return { minX: o.minX, maxX: o.maxX, minZ: o.minZ, maxZ: o.maxZ };
    }
    return null;
  }
  // Delivered 3D AABB tuple format `{ min: [x, y, z], max: [x, y, z] }`
  if (Array.isArray(o.min) && Array.isArray(o.max) && o.min.length >= 3 && o.max.length >= 3) {
    const [minX, , minZ] = o.min as unknown[];
    const [maxX, , maxZ] = o.max as unknown[];
    if (isFiniteNum(minX) && isFiniteNum(maxX) && isFiniteNum(minZ) && isFiniteNum(maxZ)) {
      if (maxX > minX && maxZ > minZ) {
        return { minX, maxX, minZ, maxZ };
      }
    }
  }
  return null;
}

/** Pure defensive parser for `CotswoldBrookCottage.meta.json`. */
export function parseCottageMetaJson(raw: unknown): ParsedCottageMeta {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const walkObj =
    o.walkableInterior && typeof o.walkableInterior === 'object'
      ? (o.walkableInterior as Record<string, unknown>)
      : null;
  const interiorBounds =
    parseBox2D(walkObj?.aabb) ??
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
  const doorClosedRad = isFiniteNum(doorObj.closedAngleRad)
    ? doorObj.closedAngleRad
    : ABBEY_VALLEY_COTTAGE.defaultDoorClosedRad;
  const doorOpenRad = isFiniteNum(doorObj.openAngleRad)
    ? doorObj.openAngleRad
    : ABBEY_VALLEY_COTTAGE.defaultDoorOpenRad;

  let doorPassRangeX: readonly [number, number] = [
    ABBEY_VALLEY_COTTAGE.defaultDoorway.passMinX,
    ABBEY_VALLEY_COTTAGE.defaultDoorway.passMaxX,
  ];
  if (
    Array.isArray(doorObj.fullOpenCorridorX) &&
    doorObj.fullOpenCorridorX.length >= 2 &&
    isFiniteNum(doorObj.fullOpenCorridorX[0]) &&
    isFiniteNum(doorObj.fullOpenCorridorX[1]) &&
    doorObj.fullOpenCorridorX[1] > doorObj.fullOpenCorridorX[0]
  ) {
    doorPassRangeX = [doorObj.fullOpenCorridorX[0], doorObj.fullOpenCorridorX[1]];
  }

  return {
    interiorBounds,
    furnitureObstacles,
    doorClosedRad,
    doorOpenRad,
    doorPassRangeX,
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

  const rawWidths = Array.isArray(o.innerHalfWidthZ) ? o.innerHalfWidthZ : [];
  const innerHalfWidthSamples: BridgeHalfWidthSample[] = [];
  for (const item of rawWidths) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (isFiniteNum(rec.x) && isFiniteNum(rec.z)) {
      innerHalfWidthSamples.push({ x: rec.x, z: rec.z });
    }
  }
  innerHalfWidthSamples.sort((a, b) => a.x - b.x);

  return { deckSamples, innerHalfWidthSamples };
}

/** Pure defensive parser for `AbbeyValleyProps.meta.json`. */
export function parseValleyPropsMetaJson(raw: unknown): ParsedValleyPropsMeta {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const propsObj =
    o.props && typeof o.props === 'object' ? (o.props as Record<string, unknown>) : {};
  const openGateObj =
    propsObj.OpenablePastureGate && typeof propsObj.OpenablePastureGate === 'object'
      ? (propsObj.OpenablePastureGate as Record<string, unknown>)
      : {};
  const leafObj =
    openGateObj.leaf && typeof openGateObj.leaf === 'object'
      ? (openGateObj.leaf as Record<string, unknown>)
      : {};
  const legacyGateObj =
    o.pastureGate && typeof o.pastureGate === 'object'
      ? (o.pastureGate as Record<string, unknown>)
      : {};
  const pastureGateOpenRad = isFiniteNum(leafObj.preferredOpenRad)
    ? leafObj.preferredOpenRad
    : isFiniteNum(legacyGateObj.openAngleRad)
      ? legacyGateObj.openAngleRad
      : Math.PI * 0.5;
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

/**
 * Paints crisp Georgia serif trail lettering (`Abbey`, `Brook Cottage`, `Stone Bridge`) into
 * `ValleyFingerpostSign`'s three reserved atlas slots (`SignBladeNorth`, `SignBladeWest`, `SignBladeSouth`),
 * matching `integration/props.mjs` while keeping the entire sign at 1 single draw call.
 */
function paintFingerpostLabels(
  sign: THREE.Object3D,
  labels: { North: string; West: string; South: string },
  canvasSize: 256 | 512 | 1024
): (() => void) | null {
  if (typeof document === 'undefined') return null;
  const mesh = sign.getObjectByName('CarvedOakSign') as THREE.Mesh | null;
  if (!mesh || !mesh.isMesh) return null;
  const original = mesh.material as THREE.MeshStandardMaterial | undefined;
  const image = original?.map?.image as CanvasImageSource | undefined;
  if (!original || !image) return null;

  const rows: Array<{
    key: 'North' | 'West' | 'South';
    rect: [number, number, number, number];
    size: [number, number];
  }> = [];
  for (const key of ['North', 'West', 'South'] as const) {
    const frame = sign.getObjectByName(`SignBlade${key}`);
    const ud = frame?.userData as
      | {
          labelSurface?: boolean;
          atlasTopLeftPixels?: [number, number, number, number];
          size?: [number, number];
        }
      | undefined;
    if (!ud?.labelSurface || !ud.atlasTopLeftPixels || !ud.size) return null;
    rows.push({ key, rect: ud.atlasTopLeftPixels, size: ud.size });
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  ctx.drawImage(image, 0, 0, canvasSize, canvasSize);
  ctx.save();
  ctx.scale(canvasSize / 1024, canvasSize / 1024);
  ctx.fillStyle = '#291b11';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { key, rect, size } of rows) {
    const text = labels[key];
    if (!text) continue;
    const [x, y, w, h] = rect;
    const [physW, physH] = size;
    const physicalWidth = (h * physW) / Math.max(1e-5, physH);
    ctx.save();
    ctx.translate(x + w * 0.5, y + h * 0.5);
    ctx.scale(w / Math.max(1e-5, physicalWidth), 1);
    ctx.font = 'bold 51px Georgia, serif';
    const measured = Math.max(1, ctx.measureText(text).width);
    const fitted = Math.min(51, (51 * physicalWidth * 0.94) / measured);
    ctx.font = `bold ${fitted}px Georgia, serif`;
    ctx.fillText(text, 0, 1, physicalWidth * 0.94);
    ctx.restore();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  if (original.map) {
    texture.anisotropy = original.map.anisotropy;
    texture.wrapS = original.map.wrapS;
    texture.wrapT = original.map.wrapT;
  }
  texture.needsUpdate = true;

  const material = original.clone();
  material.map = texture;
  mesh.material = material;

  return () => {
    if (mesh.material === material) mesh.material = original;
    material.dispose();
    texture.dispose();
  };
}

function disposeSceneResources(root: THREE.Object3D): void {
  const seenGeos = new Set<THREE.BufferGeometry>();
  const seenMats = new Set<THREE.Material>();
  const seenTex = new Set<THREE.Texture>();
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      if (m.geometry && !seenGeos.has(m.geometry)) {
        seenGeos.add(m.geometry);
        m.geometry.dispose();
      }
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        if (!mat || seenMats.has(mat)) continue;
        seenMats.add(mat);
        const std = mat as THREE.MeshStandardMaterial;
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
    readonly moving: boolean;
  };
  readonly getWalkOptions: () => AbbeyValleyWalkOptions;
  readonly update: (dtSec: number, actorX?: number, actorZ?: number) => void;
  readonly dispose: () => void;
}

interface MountedPastureGate {
  readonly worldX: number;
  readonly worldZ: number;
  readonly leaf: THREE.Object3D;
  currentRad: number;
}

/**
 * Creates the Phase 2 Abbey Valley streaming runtime.
 * Mounts hero Brook Cottage, hero Walkable Stone Bridge, and Valley Trail Props seamlessly while
 * keeping existing courtyard proxies active until each corresponding GLB succeeds.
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
  let propsSourceScene: THREE.Object3D | null = null;
  let propsMeta: ParsedValleyPropsMeta | null = null;
  let disposeFingerpostLabels: (() => void) | null = null;
  const mountedPastureGates: MountedPastureGate[] = [];

  const configureMeshes = (root: THREE.Object3D, options?: { skipTransparentShadows?: boolean }) => {
    const texOpts = {
      maxColorSize: opts.colorTexCap ?? (opts.isMobile ? 512 : 1024),
      maxDetailSize: opts.detailTexCap ?? (opts.isMobile ? 256 : 512),
      maxAnisotropy: opts.maxAnisotropy,
      disableMipmaps: Boolean(opts.disableMipmaps),
    };
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        let hasTransparent = false;
        for (const mat of mats) {
          if (mat && (mat as THREE.MeshStandardMaterial).transparent) {
            hasTransparent = true;
          }
        }
        // Exclude cottage clear leaded window glazing from opaque shadow casting so sunlight enters cleanly!
        m.castShadow = !opts.lowPoly && !(options?.skipTransparentShadows && hasTransparent);
        m.receiveShadow = !opts.lowPoly && !hasTransparent;
      }
    });
    applyGlbTextureBudget(root, texOpts);
  };

  const applyCottageDoorAngle = () => {
    if (!cottageDoorLeaf || !cottageMeta) return;
    const smooth =
      cottageDoorOpen01 * cottageDoorOpen01 * (3 - 2 * cottageDoorOpen01);
    cottageDoorLeaf.rotation.y =
      cottageMeta.doorClosedRad + (cottageMeta.doorOpenRad - cottageMeta.doorClosedRad) * smooth;
  };

  const clearMountedAssets = () => {
    if (disposeFingerpostLabels) {
      disposeFingerpostLabels();
      disposeFingerpostLabels = null;
    }
    mountedPastureGates.length = 0;

    if (cottageRoot) {
      group.remove(cottageRoot);
      disposeSceneResources(cottageRoot);
      cottageRoot = null;
      cottageDoorLeaf = null;
      cottageMeta = null;
      cottageDoorTarget01 = 0;
      cottageDoorOpen01 = 0;
      opts.onCottageLoaded?.(false);
    }
    if (bridgeRoot) {
      group.remove(bridgeRoot);
      disposeSceneResources(bridgeRoot);
      bridgeRoot = null;
      bridgeMeta = null;
      opts.onBridgeLoaded?.(false);
    }
    if (propsRoot) {
      group.remove(propsRoot);
      propsRoot = null;
      opts.onPropsLoaded?.(false);
    }
    if (propsSourceScene) {
      disposeSceneResources(propsSourceScene);
      propsSourceScene = null;
      propsMeta = null;
    }
  };

  const loadSingleAsset = async (
    gen: number,
    metaFile: string,
    glbFile: string,
    onLoaded: (metaRaw: unknown, gltf: GLTF) => void
  ): Promise<void> => {
    const metaRaw = await fetchOptionalJson(`${basePath}${metaFile}`);
    if (disposed || gen !== loadGen || metaRaw === null) return;
    try {
      const gltf = await opts.glbQueue.load(`${basePath}${glbFile}`);
      if (!gltf) return;
      if (disposed || gen !== loadGen) {
        disposeSceneResources(gltf.scene);
        return;
      }
      onLoaded(metaRaw, gltf);
    } catch {
      // Optional asset failed or was aborted during unload; keep procedural/proxy fallback cleanly.
    }
  };

  const startLoading = () => {
    if (disposed || loadStarted) return;
    loadStarted = true;
    const gen = ++loadGen;

    // 1. Walkable Cotswold Stone Brook Bridge (`WalkableCotswoldBridge.glb`)
    void loadSingleAsset(
      gen,
      PHASE2_VALLEY_ASSET_PATHS.bridgeMeta,
      PHASE2_VALLEY_ASSET_PATHS.bridgeGlb,
      (metaRaw, gltf) => {
        bridgeMeta = parseBridgeMetaJson(metaRaw);
        const scene = gltf.scene;
        scene.name = 'WalkableCotswoldBridgeHero';
        scene.position.set(
          ABBEY_VALLEY_BRIDGE.centerX,
          ABBEY_VALLEY_BRIDGE.baseY,
          ABBEY_VALLEY_BRIDGE.centerZ
        );
        scene.rotation.set(0, ABBEY_VALLEY_BRIDGE.rotationYRad, 0);
        scene.scale.setScalar(1);
        configureMeshes(scene);
        bridgeRoot = scene;
        group.add(scene);
        opts.onBridgeLoaded?.(true);
      }
    );

    // 2. Walkable Cotswold Brook Cottage (`CotswoldBrookCottage.glb`)
    void loadSingleAsset(
      gen,
      PHASE2_VALLEY_ASSET_PATHS.cottageMeta,
      PHASE2_VALLEY_ASSET_PATHS.cottageGlb,
      (metaRaw, gltf) => {
        cottageMeta = parseCottageMetaJson(metaRaw);
        const scene = gltf.scene;
        scene.name = 'CotswoldBrookCottageHero';
        scene.position.set(
          ABBEY_VALLEY_COTTAGE.centerX,
          ABBEY_VALLEY_COTTAGE.baseY,
          ABBEY_VALLEY_COTTAGE.centerZ
        );
        scene.rotation.set(0, ABBEY_VALLEY_COTTAGE.rotationYRad, 0);
        scene.scale.setScalar(1);
        configureMeshes(scene, { skipTransparentShadows: true });

        // Warm zero-shadow-cost hearth & study candlelight fill illuminating the flagstone interior!
        if (!opts.lowPoly) {
          const hearthLight = new THREE.PointLight(0xffb463, 2.4, 9.0, 1.5);
          hearthLight.position.set(-4.15, 1.15, -0.2);
          hearthLight.castShadow = false;
          scene.add(hearthLight);

          const deskCandleLight = new THREE.PointLight(0xffd28e, 1.1, 5.5, 1.6);
          deskCandleLight.position.set(3.55, 1.45, -1.75);
          deskCandleLight.castShadow = false;
          scene.add(deskCandleLight);
        }

        cottageDoorLeaf = scene.getObjectByName('CottageDoorLeaf') ?? null;
        cottageDoorOpen01 = 0;
        cottageDoorTarget01 = 0;
        applyCottageDoorAngle();
        cottageRoot = scene;
        group.add(scene);
        opts.onCottageLoaded?.(true);
      }
    );

    // 3. Abbey Valley Trail Props (`AbbeyValleyProps.glb` — single shared atlas, 5 draw calls)
    void loadSingleAsset(
      gen,
      PHASE2_VALLEY_ASSET_PATHS.propsMeta,
      PHASE2_VALLEY_ASSET_PATHS.propsGlb,
      (metaRaw, gltf) => {
        propsMeta = parseValleyPropsMetaJson(metaRaw);
        const src = gltf.scene;
        configureMeshes(src);
        propsSourceScene = src;

        const container = new THREE.Group();
        container.name = 'AbbeyValleyPropsHero';

        // 3A. Two Openable 3.20 m 5-Bar English Oak Pasture Gates (`fork-gate` & `cottage-gate`)
        const gateTemplate = src.getObjectByName('OpenablePastureGate');
        if (gateTemplate) {
          const initialAjarRad = (14 * Math.PI) / 180;
          for (const gSpec of ABBEY_VALLEY_PASTURE_GATES) {
            const gateInst = gateTemplate.clone(true);
            gateInst.name = `PastureGate_${gSpec.id}`;
            const [gx, , gz] = gSpec.position;
            gateInst.position.set(gx, getOuterCountrysideY(gx, gz), gz);
            gateInst.rotation.set(0, gSpec.rotationY, 0);
            const leaf = gateInst.getObjectByName('PastureGateLeaf');
            if (leaf) {
              leaf.rotation.y = initialAjarRad;
              mountedPastureGates.push({
                worldX: gx,
                worldZ: gz,
                leaf,
                currentRad: initialAjarRad,
              });
            }
            container.add(gateInst);
          }
        }

        // 3B. Carved Oak 3-Blade Fingerpost (`North: Abbey`, `West: Brook Cottage`, `South: Stone Bridge`)
        const signTemplate = src.getObjectByName('ValleyFingerpostSign');
        if (signTemplate) {
          const signInst = signTemplate.clone(true);
          const [sx, sz] = ABBEY_VALLEY_FORK.fingerpostPos;
          signInst.position.set(sx, getOuterCountrysideY(sx, sz), sz);
          // Rotation Y = 0 aligns `SignBladeNorth` (-Z), `SignBladeWest` (-X), `SignBladeSouth` (+Z) with true world directions!
          signInst.rotation.set(0, 0, 0);
          disposeFingerpostLabels = paintFingerpostLabels(
            signInst,
            {
              North: 'Abbey',
              West: 'Brook Cottage',
              South: 'Stone Bridge',
            },
            opts.isMobile ? 512 : 1024
          );
          container.add(signInst);
        }

        // 3C. Shingled Cotswold Stone Well on the sunny SE cottage garden lawn
        const wellTemplate = src.getObjectByName('CottageStoneWell');
        if (wellTemplate) {
          const wellInst = wellTemplate.clone(true);
          const [wx, wz] = ABBEY_VALLEY_FORK.cottageWellPos;
          wellInst.position.set(wx, getOuterCountrysideY(wx, wz), wz);
          wellInst.rotation.set(0, 0.55, 0);
          container.add(wellInst);
        }

        // 3D. Two Brookside Timber Benches (`front = +Z`, exact `0.480 m` seat height)
        const benchTemplate = src.getObjectByName('BrooksideTimberBench');
        if (benchTemplate) {
          for (const b of ABBEY_VALLEY_BENCHES) {
            const bInst = benchTemplate.clone(true);
            bInst.name = `ValleyBench_${b.id}`;
            bInst.position.set(b.x, getOuterCountrysideY(b.x, b.z), b.z);
            // `BrooksideTimberBench` faces local `+Z`, whereas `facingYawRad` follows courtyard `-Z` convention
            bInst.rotation.set(0, b.facingYawRad + Math.PI, 0);
            container.add(bInst);
          }
        }

        propsRoot = container;
        group.add(container);
        opts.onPropsLoaded?.(true);
      }
    );
  };

  const unload = () => {
    loadGen += 1;
    loadStarted = false;
    clearMountedAssets();
  };

  const setCottageDoorOpen = (open: boolean) => {
    if (!cottageRoot) return;
    cottageDoorTarget01 = open ? 1 : 0;
  };

  const getCottageDoorState = () => ({
    ready: Boolean(cottageRoot),
    open: cottageDoorTarget01 >= 0.5,
    open01: cottageDoorOpen01,
    moving: Boolean(cottageRoot) && Math.abs(cottageDoorOpen01 - cottageDoorTarget01) > 1e-4,
  });

  const getWalkOptions = (): AbbeyValleyWalkOptions => ({
    cottageInteriorReady: Boolean(cottageRoot),
    cottageDoorOpen01,
    cottageDoorMoving:
      Boolean(cottageRoot) && Math.abs(cottageDoorOpen01 - cottageDoorTarget01) > 1e-4,
    cottageInteriorBounds: cottageMeta?.interiorBounds ?? null,
    cottageFurnitureObstacles: cottageMeta?.furnitureObstacles ?? null,
    cottageDoorPassRangeX: cottageMeta?.doorPassRangeX ?? null,
    bridgeDeckSamples: bridgeMeta?.deckSamples ?? null,
    bridgeInnerHalfWidthSamples: bridgeMeta?.innerHalfWidthSamples ?? null,
    valleyPropsMounted: Boolean(propsRoot),
  });

  const update = (dtSec: number, actorX?: number, actorZ?: number) => {
    const dt = Math.min(0.08, Math.max(0, dtSec));

    // 1. Smoothly swing `CottageDoorLeaf` (`0° -> -100°` outward over ~1.18 s weighty oak arc)
    if (cottageRoot && Math.abs(cottageDoorOpen01 - cottageDoorTarget01) > 1e-4) {
      const rate = 0.85;
      if (cottageDoorOpen01 < cottageDoorTarget01) {
        cottageDoorOpen01 = Math.min(cottageDoorTarget01, cottageDoorOpen01 + dt * rate);
      } else {
        cottageDoorOpen01 = Math.max(cottageDoorTarget01, cottageDoorOpen01 - dt * rate);
      }
      applyCottageDoorAngle();
    }

    // 2. Smoothly swing both 5-bar oak pasture gates welcomingly open to +90° as Odysseus approaches!
    if (mountedPastureGates.length > 0 && Number.isFinite(actorX) && Number.isFinite(actorZ)) {
      const openRad = Math.min((95 * Math.PI) / 180, Math.max(0, propsMeta?.pastureGateOpenRad ?? Math.PI * 0.5));
      const ajarRad = (14 * Math.PI) / 180;
      const swingSpeed = 2.1; // rad/s -> opens 76° in 0.63 s well before Odysseus reaches the gate posts!
      for (let i = 0; i < mountedPastureGates.length; i++) {
        const g = mountedPastureGates[i];
        const dist = Math.hypot((actorX as number) - g.worldX, (actorZ as number) - g.worldZ);
        const targetRad = dist <= 9.5 ? openRad : ajarRad;
        if (Math.abs(g.currentRad - targetRad) > 1e-4) {
          if (g.currentRad < targetRad) {
            g.currentRad = Math.min(targetRad, g.currentRad + dt * swingSpeed);
          } else {
            g.currentRad = Math.max(targetRad, g.currentRad - dt * swingSpeed * 0.65);
          }
          g.leaf.rotation.y = g.currentRad;
        }
      }
    }
  };

  const dispose = () => {
    disposed = true;
    unload();
  };

  return {
    group,
    startLoading,
    unload,
    setCottageDoorOpen,
    getCottageDoorState,
    getWalkOptions,
    update,
    dispose,
  };
}
