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
  abbeyCottageLocalToWorld,
  getOuterCountrysideY,
  type AbbeyValleyWalkOptions,
  type BridgeDeckSample,
  type BridgeHalfWidthSample,
  type ValleyBoxCollider2D,
} from './abbeyValleyMath';
import {
  ABBEYFORD_DRY_STONE_WALLS,
  ABBEYFORD_VILLAGE_CLUSTER,
  ABBEYFORD_VILLAGE_INN,
  ABBEYFORD_VILLAGE_PROPS,
  villageInnLocalToWorld,
} from './abbeyfordVillageMath';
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

export const PHASE3_VILLAGE_ASSET_PATHS = {
  innGlb: 'AbbeyfordVillageInn.glb',
  innMeta: 'AbbeyfordVillageInn.meta.json',
  clusterGlb: 'CotswoldVillageCluster.glb',
  clusterMeta: 'CotswoldVillageCluster.meta.json',
  propsGlb: 'AbbeyfordVillageProps.glb',
  propsMeta: 'AbbeyfordVillageProps.meta.json',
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
  /** Pre-allocated scene-level PointLight pool (6 slots) so mounting valley GLBs never mutates NUM_POINT_LIGHTS! */
  readonly sharedPointLightPool?: readonly THREE.PointLight[];
  readonly onCottageLoaded?: (loaded: boolean) => void;
  readonly onBridgeLoaded?: (loaded: boolean) => void;
  readonly onPropsLoaded?: (loaded: boolean) => void;
}

export interface AbbeyValleyRuntime {
  readonly group: THREE.Group;
  readonly startLoading: () => void;
  readonly promoteVillagePriority: () => void;
  readonly unload: () => void;
  readonly setCottageDoorOpen: (open: boolean) => void;
  readonly getCottageDoorState: () => {
    readonly ready: boolean;
    readonly open: boolean;
    readonly open01: number;
    readonly moving: boolean;
  };
  readonly setVillageInnDoorOpen: (open: boolean) => void;
  readonly getVillageInnDoorState: () => {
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

interface AnimatedHearthFireRig {
  readonly group: THREE.Group;
  readonly update: (elapsedSec: number) => void;
  readonly dispose: () => void;
}

/**
 * Removes ONLY the static angular yellow ember/flame triangles inside Brook Cottage's stone firebox
 * (`x < -3.8 && y < 1.0`) from `HearthAndCandlelight`, leaving the mantel candle (`y ~ 2.77`),
 * writing-desk candle (`x ~ 3.02`), and front porch lanterns (`z ~ 3.30`) 100% intact!
 */
function stripStaticHearthFireboxTriangles(cottageScene: THREE.Object3D): void {
  const hearthMesh = cottageScene.getObjectByName('HearthAndCandlelight') as THREE.Mesh | null;
  if (!hearthMesh || !hearthMesh.isMesh || !hearthMesh.geometry) return;
  const geo = hearthMesh.geometry;
  const pos = geo.getAttribute('position') as THREE.BufferAttribute | undefined;
  const idx = geo.index;
  if (!pos || !idx) return;
  const kept: number[] = [];
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i);
    const b = idx.getX(i + 1);
    const c = idx.getX(i + 2);
    const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
    const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    if (cx < -3.8 && cy < 1.0) continue;
    kept.push(a, b, c);
  }
  if (kept.length !== idx.count) {
    geo.setIndex(kept);
    geo.computeBoundingSphere();
  }
}

/**
 * Builds a rich, living animated Cotswold stone fireplace rig (reused for both Brook Cottage's
 * stone firebox AND "The Sun & Owl" Village Inn hearth!):
 *   • Incandescent pulsing oak-charcoal ember bed (`ShaderMaterial`)
 *   • Charred split oak firewood logs nestled on the iron fire-dog grate
 *   • 14 layered volumetric curling tongues of flame (`ShaderMaterial`, organic upward FBM curl & hot white-gold core)
 *   • 24 rising floating golden chimney sparks (`THREE.Points`)
 *   • Dancing warm hearth `PointLight` (zero shadow cost!) casting living firelight across the flagstones & rug
 */
function createAnimatedCottageHearthFire(
  lowPoly: boolean,
  config?: {
    readonly name?: string;
    readonly position?: readonly [number, number, number];
    readonly rotationY?: number;
    readonly scale?: number;
    /** Set `false` when the host GLB already ships sculpted charred firewood on its grate (e.g. Brook Cottage!). */
    readonly includeLogs?: boolean;
    /** Vertical offset (local m) where flame tongues emerge from among the charred logs. */
    readonly flameBaseY?: number;
    /** Vertical scale of the low glowing charcoal & ash bed nestled under the grate / logs. */
    readonly emberHeightScale?: number;
    /** Optional pre-allocated scene-level PointLight to update in world space (avoids shader recompile!). */
    readonly externalLight?: THREE.PointLight | null;
  }
): AnimatedHearthFireRig {
  const rigGroup = new THREE.Group();
  rigGroup.name = config?.name ?? 'CottageAnimatedHearthFire';
  const pos = config?.position ?? [-4.563, 0.17, -0.24];
  rigGroup.position.set(pos[0], pos[1], pos[2]);
  if (config?.rotationY) rigGroup.rotation.y = config.rotationY;
  if (config?.scale) rigGroup.scale.setScalar(config.scale);

  const includeLogs = config?.includeLogs ?? false;
  const flameBaseY = config?.flameBaseY ?? (includeLogs ? 0.12 : 0.22);
  const emberHeightScale = config?.emberHeightScale ?? (includeLogs ? 0.22 : 0.20);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const uTime = { value: 0 };

  // 1. Low nestled incandescent oak-charcoal & glowing ash ember bed (never clips the iron grate or logs!)
  const emberGeo = new THREE.SphereGeometry(0.38, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52);
  emberGeo.scale(0.56, emberHeightScale, 1.32);
  geos.push(emberGeo);
  const emberMat = new THREE.ShaderMaterial({
    uniforms: { uTime },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vLocal;
      void main() {
        vUv = uv;
        vLocal = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vLocal;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 p = vLocal.xz * 8.5;
        float n1 = noise(p);
        float n2 = noise(p * 2.6 + vec2(uTime * 0.22, -uTime * 0.16));
        float n3 = noise(p * 5.2 - vec2(uTime * 0.11, uTime * 0.19));
        float radial = 1.0 - smoothstep(0.04, 0.56, length(vec2(vLocal.x * 2.1, vLocal.z * 0.88)));
        float breathe = 0.76 + 0.24 * sin(uTime * 2.6 + n1 * 5.4);
        float crack = smoothstep(0.24, 0.80, n1 * 0.48 + n2 * 0.34 + n3 * 0.18) * radial * breathe;
        vec3 ash = vec3(0.07, 0.05, 0.045);
        vec3 cherry = vec3(0.92, 0.18, 0.025);
        vec3 molten = vec3(1.85, 0.78, 0.14);
        vec3 whiteHot = vec3(2.2, 1.65, 0.75);
        vec3 col = mix(ash, cherry, smoothstep(0.06, 0.48, crack));
        col = mix(col, molten, smoothstep(0.42, 0.82, crack));
        col = mix(col, whiteHot, smoothstep(0.78, 0.98, crack));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  mats.push(emberMat);
  const emberMesh = new THREE.Mesh(emberGeo, emberMat);
  emberMesh.position.set(0, 0.006, 0);
  rigGroup.add(emberMesh);

  // 2. Sculpted charred split-oak firewood billets (ONLY for empty fireboxes like The Sun & Owl Inn!)
  if (includeLogs) {
    const logMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      emissive: 0x7c2205,
      emissiveIntensity: 0.46,
      roughness: 0.94,
      metalness: 0.02,
      flatShading: true,
    });
    mats.push(logMat);
    const logConfigs: ReadonlyArray<{
      pos: readonly [number, number, number];
      rot: readonly [number, number, number];
      rad: number;
      len: number;
      seed: number;
    }> = [
      { pos: [-0.05, 0.085, -0.10], rot: [Math.PI * 0.48, 0.14, 0.16], rad: 0.064, len: 0.74, seed: 1.7 },
      { pos: [0.055, 0.095, 0.11], rot: [Math.PI * 0.52, -0.22, -0.14], rad: 0.058, len: 0.70, seed: 4.3 },
      { pos: [-0.005, 0.165, -0.015], rot: [Math.PI * 0.42, 0.38, 0.24], rad: 0.052, len: 0.62, seed: 7.9 },
      { pos: [0.02, 0.145, -0.22], rot: [Math.PI * 0.56, -0.44, 0.19], rad: 0.044, len: 0.46, seed: 11.2 },
    ];
    for (const lc of logConfigs) {
      const lg = new THREE.CylinderGeometry(lc.rad * 0.84, lc.rad, lc.len, 7, 4);
      const posA = lg.getAttribute('position') as THREE.BufferAttribute;
      const cols = new Float32Array(posA.count * 3);
      for (let vi = 0; vi < posA.count; vi++) {
        const vx = posA.getX(vi);
        const vy = posA.getY(vi);
        const vz = posA.getZ(vi);
        // Sculpt split-wood irregular bark facets so billets never look like smooth dowels
        const splitFlat = vz > lc.rad * 0.25 ? 0.68 : 1.0;
        const barkRipple = 0.88 + 0.16 * Math.sin(vy * 14.0 + lc.seed) * Math.cos(vx * 24.0 + lc.seed * 2.1);
        posA.setXYZ(vi, vx * barkRipple, vy, vz * splitFlat * barkRipple);
        // Charred bark exterior transitioning to glowing orange-charred heartwood along the underside
        const glowSide = Math.max(0, 1.0 - (vz / Math.max(0.02, lc.rad) + 1.0) * 0.5) * (1.0 - Math.abs(vy) / (lc.len * 0.6));
        cols[vi * 3] = 0.14 + glowSide * 0.42;
        cols[vi * 3 + 1] = 0.09 + glowSide * 0.12;
        cols[vi * 3 + 2] = 0.06 + glowSide * 0.02;
      }
      lg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      lg.computeVertexNormals();
      geos.push(lg);
      const lm = new THREE.Mesh(lg, logMat);
      lm.position.set(lc.pos[0], lc.pos[1], lc.pos[2]);
      lm.rotation.set(lc.rot[0], lc.rot[1], lc.rot[2]);
      rigGroup.add(lm);
    }
  }

  // 3. Layered volumetric curling tongues of fire (`THREE.ShaderMaterial`, incandescent blue-gold core + multi-octave FBM curl)
  const flameMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime;
      varying vec2 vUv;
      varying float vPhase;
      void main() {
        vUv = uv;
        vPhase = aPhase;
        vec3 p = position;
        float h = clamp(uv.y, 0.0, 1.0);
        // Lively upward draft curl & dancing flicker tips
        float freq = 5.4 + fract(aPhase * 1.73) * 2.8;
        float sway = sin(uTime * freq + aPhase * 6.283 + h * 4.4) * 0.085 * h * h;
        float twist = cos(uTime * (freq * 0.78) + aPhase * 4.7 + h * 3.1) * 0.052 * h;
        p.x += sway;
        p.z += twist;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vPhase;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.06 + vec2(1.9, 8.7);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        float speed = 2.9 + fract(vPhase * 2.13) * 1.3;
        vec2 nUv = vec2(vUv.x * 3.1 + vPhase * 5.7, vUv.y * 3.5 - uTime * speed);
        float turb = fbm(nUv);
        float fine = fbm(nUv * 2.1 + vec2(-uTime * 0.45, -uTime * speed * 0.6));

        // Organic pinched dancing flame tongue silhouette with detached wispy licks near the top
        float xDist = abs(vUv.x - 0.5) * 2.0;
        float widthAtY = mix(0.92, 0.05, pow(vUv.y, 0.68));
        float warp = (turb - 0.5) * (0.28 + 0.48 * vUv.y) + (fine - 0.5) * 0.16 * vUv.y;
        float shape = 1.0 - smoothstep(widthAtY * 0.22, widthAtY, xDist + warp);
        float baseSoft = smoothstep(0.0, 0.12, vUv.y);
        float tipFade = 1.0 - smoothstep(0.52, 1.0, vUv.y + (0.46 - turb) * 0.42);
        float intensity = clamp(shape * baseSoft * tipFade * (0.80 + 0.52 * turb), 0.0, 1.0);
        if (intensity < 0.02) discard;

        // Physically inspired blackbody wood-fire ramp: subtle oxygen-rich blue-white base -> incandescent gold -> luminous amber -> crimson tips
        float heat = clamp(intensity * (1.34 - vUv.y * 0.86) + (turb - 0.42) * 0.28, 0.0, 1.0);
        vec3 deepRed = vec3(1.05, 0.16, 0.015);
        vec3 amber = vec3(1.52, 0.58, 0.055);
        vec3 goldCore = vec3(1.92, 1.48, 0.72);
        vec3 whiteHot = vec3(2.25, 2.05, 1.55);
        vec3 col = mix(deepRed, amber, smoothstep(0.12, 0.56, heat));
        col = mix(col, goldCore, smoothstep(0.52, 0.84, heat));
        col = mix(col, whiteHot, smoothstep(0.82, 0.98, heat));
        // Subtle blue-violet combustion hint right at the lowest oxygen-rich wood seam
        float blueSeam = (1.0 - smoothstep(0.04, 0.22, vUv.y)) * smoothstep(0.35, 0.85, intensity) * 0.28;
        col = mix(col, vec3(0.55, 0.78, 1.45), blueSeam);

        gl_FragColor = vec4(col * intensity, intensity * 0.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  mats.push(flameMat);

  const tongueCount = lowPoly ? 10 : 18;
  for (let i = 0; i < tongueCount; i++) {
    const frac = tongueCount > 1 ? i / (tongueCount - 1) : 0.5;
    const isCenter = Math.abs(frac - 0.5) < 0.28;
    const w = (isCenter ? 0.29 : 0.20) + (i % 3) * 0.032;
    const h = (isCenter ? 0.64 : 0.44) + ((i * 7) % 5) * 0.048;
    const plane = new THREE.PlaneGeometry(w, h, 2, 7);
    plane.translate(0, h * 0.5, 0);
    const vCount = plane.getAttribute('position').count;
    const phases = new Float32Array(vCount).fill((i * 0.371) % 1.0);
    plane.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geos.push(plane);

    const mesh = new THREE.Mesh(plane, flameMat);
    const zOff = (frac - 0.5) * 0.74 + Math.sin(i * 2.3) * 0.045;
    const xOff = (i % 2 === 0 ? -1 : 1) * 0.052 + Math.cos(i * 1.9) * 0.032;
    const yOff = flameBaseY + (isCenter ? 0.03 : -0.02);
    mesh.position.set(xOff, yOff, zOff);
    mesh.rotation.y = (i % 2 === 0 ? 0.38 : -0.38) + ((i * 0.89) % Math.PI);
    rigGroup.add(mesh);
  }

  // 4. Rising glowing fireplace sparks with soft circular ember shader (zero hard square GL_POINTS pixels!)
  const SPARK_COUNT = lowPoly ? 12 : 30;
  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkAlpha = new Float32Array(SPARK_COUNT);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('aAlpha', new THREE.BufferAttribute(sparkAlpha, 1));
  geos.push(sparkGeo);
  const sparkMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(24.0 / max(0.8, -mv.z), 2.0, 7.5);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float glow = smoothstep(0.5, 0.05, d);
        vec3 col = mix(vec3(1.15, 0.45, 0.06), vec3(1.85, 1.45, 0.72), glow);
        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
  });
  mats.push(sparkMat);
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.frustumCulled = false;
  rigGroup.add(sparkPoints);

  // 5. Dancing warm hearth PointLight (zero shadow cost!) casting living firelight across the room.
  // When a pre-allocated scene-level pool light is supplied, update it in world space so `NUM_POINT_LIGHTS` stays constant!
  let hearthLight: THREE.PointLight | null = null;
  let usesExternalLight = false;
  const _lightWorldScratch = new THREE.Vector3();
  if (!lowPoly) {
    if (config?.externalLight !== undefined) {
      hearthLight = config.externalLight;
      if (hearthLight) {
        usesExternalLight = true;
        hearthLight.color.setHex(0xffa44c);
        hearthLight.distance = 9.8;
        hearthLight.decay = 1.45;
        hearthLight.castShadow = false;
      }
    } else {
      hearthLight = new THREE.PointLight(0xffa44c, 2.8, 9.8, 1.45);
      hearthLight.position.set(0.42, flameBaseY + 0.78, 0.02);
      hearthLight.castShadow = false;
      rigGroup.add(hearthLight);
    }
  }

  const update = (elapsedSec: number) => {
    uTime.value = elapsedSec;
    const posAttr = sparkGeo.getAttribute('position') as THREE.BufferAttribute;
    const alphaAttr = sparkGeo.getAttribute('aAlpha') as THREE.BufferAttribute;
    for (let i = 0; i < SPARK_COUNT; i++) {
      const seed = (i + 1) * 1.6180339;
      const cycle = (elapsedSec * (0.44 + (i % 5) * 0.095) + seed) % 1.0;
      const sx = Math.sin(elapsedSec * 2.6 + seed * 3.1) * (0.08 + cycle * 0.11);
      const sy = flameBaseY + 0.08 + cycle * 1.24;
      const sz = Math.cos(seed * 7.3) * 0.32 + Math.cos(elapsedSec * 2.1 + seed * 4.2) * (0.06 + cycle * 0.12);
      posAttr.setXYZ(i, sx, sy, sz);
      alphaAttr.setX(i, Math.sin(cycle * Math.PI) * 0.92);
    }
    posAttr.needsUpdate = true;
    alphaAttr.needsUpdate = true;

    if (hearthLight) {
      const flicker =
        Math.sin(elapsedSec * 7.3) * 0.30 +
        Math.sin(elapsedSec * 13.7 + 1.1) * 0.18 +
        Math.cos(elapsedSec * 21.1) * 0.10;
      const lx = 0.42 + Math.sin(elapsedSec * 6.4) * 0.032;
      const ly = flameBaseY + 0.76 + Math.cos(elapsedSec * 9.1) * 0.028;
      const lz = 0.02 + Math.sin(elapsedSec * 5.2 + 0.7) * 0.04;
      if (usesExternalLight) {
        if (rigGroup.parent) {
          rigGroup.updateWorldMatrix(true, false);
          _lightWorldScratch.set(lx, ly, lz);
          rigGroup.localToWorld(_lightWorldScratch);
          hearthLight.position.copy(_lightWorldScratch);
          hearthLight.intensity = 2.85 + flicker;
        } else {
          hearthLight.intensity = 0;
        }
      } else {
        hearthLight.intensity = 2.85 + flicker;
        hearthLight.position.set(lx, ly, lz);
      }
    }
  };

  update(0);

  return {
    group: rigGroup,
    update,
    dispose: () => {
      if (usesExternalLight && hearthLight) {
        hearthLight.intensity = 0;
      }
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

interface AnimatedChimneySmokeRig {
  readonly mesh: THREE.InstancedMesh;
  readonly update: (elapsedSec: number) => void;
  readonly dispose: () => void;
}

/**
 * Builds a single-draw-call GPU-billboarded billowing woodsmoke plume rising gently from a stone chimney flue
 * and drifting downwind with the warm late-afternoon Cotswold breeze (`+X / -Z` toward the valley haze).
 */
export function createChimneySmokePlume(
  name: string,
  flueWorldPos: readonly [number, number, number],
  lowPoly: boolean,
  opts?: {
    readonly riseHeightM?: number;
    readonly driftX?: number;
    readonly driftZ?: number;
    readonly opacity?: number;
    readonly phaseOffset?: number;
  }
): AnimatedChimneySmokeRig {
  const puffCount = lowPoly ? 8 : 16;
  const riseHeightM = opts?.riseHeightM ?? 7.4;
  const driftX = opts?.driftX ?? 4.2;
  const driftZ = opts?.driftZ ?? -2.6;
  const opacity = opts?.opacity ?? 0.34;
  const phaseOffset = opts?.phaseOffset ?? 0;

  const baseQuad = new THREE.PlaneGeometry(1, 1);
  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.index = baseQuad.index;
  instGeo.attributes.position = baseQuad.attributes.position;
  instGeo.attributes.uv = baseQuad.attributes.uv;
  baseQuad.dispose();

  const seeds = new Float32Array(puffCount * 4);
  for (let i = 0; i < puffCount; i++) {
    const frac = i / puffCount;
    seeds[i * 4 + 0] = (frac + phaseOffset) % 1.0; // lifecycle offset [0..1]
    seeds[i * 4 + 1] = ((i * 0.6180339 + phaseOffset * 3.1) % 1.0) * Math.PI * 2; // swirl angle
    seeds[i * 4 + 2] = 0.84 + ((i * 37) % 100) * 0.0034; // puff size multiplier
    seeds[i * 4 + 3] = ((i * 53) % 100) * 0.0628; // initial UV rotation
  }
  instGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  instGeo.instanceCount = puffCount;

  const uTime = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime,
        uFluePos: { value: new THREE.Vector3(flueWorldPos[0], flueWorldPos[1], flueWorldPos[2]) },
        uRise: { value: riseHeightM },
        uDrift: { value: new THREE.Vector2(driftX, driftZ) },
        uOpacity: { value: opacity },
      },
    ]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute vec4 aSeed;
      uniform float uTime;
      uniform vec3 uFluePos;
      uniform float uRise;
      uniform vec2 uDrift;
      varying vec2 vUv;
      varying float vAge;
      varying float vRot;
      varying float vSeed;

      void main() {
        vUv = uv;
        float cycleSpeed = 0.095;
        float age = fract(aSeed.x + uTime * cycleSpeed);
        vAge = age;
        vRot = aSeed.w + age * 1.45;
        vSeed = aSeed.y;

        // Rising thermal plume bending gently downwind in the late-afternoon breeze
        float bend = pow(age, 1.38);
        float curlX = sin(age * 5.2 + aSeed.y + uTime * 0.65) * (0.14 + age * 0.58);
        float curlZ = cos(age * 4.4 + aSeed.y * 1.3 - uTime * 0.55) * (0.14 + age * 0.52);
        vec3 centerWorld = uFluePos + vec3(
          uDrift.x * bend + curlX,
          uRise * pow(age, 0.86),
          uDrift.y * bend + curlZ
        );

        float size = mix(0.32, 2.25, pow(age, 0.72)) * aSeed.z;
        vec4 mvCenter = viewMatrix * vec4(centerWorld, 1.0);
        mvCenter.xy += position.xy * size;
        vec4 mvPosition = mvCenter;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vAge;
      varying float vRot;
      varying float vSeed;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }
      float vNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 c = vUv - vec2(0.5);
        float ca = cos(vRot);
        float sa = sin(vRot);
        vec2 rc = vec2(c.x * ca - c.y * sa, c.x * sa + c.y * ca);
        float rad = length(c) * 2.0;
        float billow =
          vNoise(rc * 3.6 + vec2(vSeed, vAge * 1.8)) * 0.62 +
          vNoise(rc * 7.2 - vec2(vAge * 2.4, vSeed * 1.7)) * 0.38;
        float softDisc = 1.0 - smoothstep(0.18, 0.96, rad + (0.48 - billow) * 0.44);
        float fadeIn = smoothstep(0.0, 0.10, vAge);
        float fadeOut = 1.0 - smoothstep(0.42, 1.0, vAge);
        float alpha = softDisc * fadeIn * fadeOut * uOpacity * (0.72 + 0.42 * billow);
        if (alpha < 0.008) discard;

        // Warm late-afternoon sunlit ivory-gold smoke tops + soft cool Cotswold slate-blue shadows!
        float sunLit = clamp(0.52 - c.x * 0.65 + c.y * 0.55 + (billow - 0.5) * 0.25, 0.0, 1.0);
        vec3 shadowCol = vec3(0.52, 0.55, 0.60);
        vec3 litCol = vec3(0.92, 0.87, 0.80);
        vec3 col = mix(shadowCol, litCol, sunLit);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });

  // CRITICAL: THREE.UniformsUtils.merge deep-clones `{ value: 0 }`, so re-bind the live `uTime` reference!
  mat.uniforms.uTime = uTime;

  // Use InstancedMesh wrapper with identity matrices so Three.js renders `puffCount` instanced quads in 1 draw call
  const mesh = new THREE.InstancedMesh(instGeo, mat, puffCount);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  const idMat = new THREE.Matrix4();
  for (let i = 0; i < puffCount; i++) {
    mesh.setMatrixAt(i, idMat);
  }
  mesh.instanceMatrix.needsUpdate = true;

  return {
    mesh,
    update: (elapsedSec: number) => {
      uTime.value = elapsedSec;
    },
    dispose: () => {
      mesh.dispose();
      instGeo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Eliminates windowsill depth-buffer z-fighting on `CotswoldBrookCottage.glb` without modifying
 * the authored GLB binary:
 *   • Raises the 9 exterior dressed-stone sill caps (`DressedStoneAndOak`, originally only 6.45 mm
 *     above the horizontal reveal slab) by `+18 mm` -> `24.45 mm` watertight separation.
 *   • Raises the 9 interior oak sill caps (`CottageInterior`, originally only 12.95 mm above the
 *     reveal slab) by `+20 mm` -> `32.95 mm` watertight separation.
 *   • Every corner duplicate on each sill top cap shifts identically, keeping all sill boxes
 *     100% watertight and well below the window muntins/glazing (`+80 mm` above reveal).
 */
export function stabilizeBrookCottageWindowSills(scene: THREE.Object3D): {
  exteriorSillVertsLifted: number;
  interiorSillVertsLifted: number;
  interiorWallTrimStabilized: number;
} {
  let exteriorSillVertsLifted = 0;
  let interiorSillVertsLifted = 0;
  let interiorWallTrimStabilized = 0;

  const liftSillMesh = (
    meshName: string,
    deltaY: number,
    predicate: (x: number, y: number, z: number) => boolean
  ): number => {
    const obj = scene.getObjectByName(meshName) as THREE.Mesh | null;
    if (!obj || !obj.isMesh || !obj.geometry) return 0;
    const pos = obj.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (!pos) return 0;
    let moved = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (predicate(x, y, z)) {
        pos.setY(i, y + deltaY);
        moved++;
      }
    }
    if (moved > 0) {
      pos.needsUpdate = true;
      obj.geometry.computeBoundingBox();
      obj.geometry.computeBoundingSphere();
    }
    return moved;
  };

  // Exterior dressed-stone sill caps (2 back, 2 front, 4 side, 1 east attic gable -> 108 verts)
  exteriorSillVertsLifted = liftSillMesh('DressedStoneAndOak', 0.018, (x, y, z) => {
    if (Math.abs(y - 0.98645) < 0.002 && z <= -2.75) return true;
    if (Math.abs(y - 1.02645) < 0.002 && z >= 2.75) return true;
    if (Math.abs(y - 1.15645) < 0.002 && Math.abs(x) >= 5.25) return true;
    if (Math.abs(y - 4.42645) < 0.002 && x >= 5.25) return true;
    return false;
  });

  // Interior oak sill caps (2 back, 2 front, 4 side, 1 east attic gable -> 108 verts)
  interiorSillVertsLifted = liftSillMesh('CottageInterior', 0.02, (x, y, z) => {
    if (Math.abs(y - 0.99295) < 0.002 && z <= -2.35 && z >= -2.72) return true;
    if (Math.abs(y - 1.03295) < 0.002 && z >= 2.35 && z <= 2.72) return true;
    if (Math.abs(y - 1.16295) < 0.002 && Math.abs(x) >= 4.88 && Math.abs(x) <= 5.25) return true;
    if (Math.abs(y - 4.43295) < 0.002 && x >= 4.88 && x <= 5.25) return true;
    return false;
  });

  // Eliminate upper wall-plate / truss corbel z-fighting against interior lime plaster (`|z| = 2.5300` vs
  // timber backs at `2.5270..2.5290` and gable beams at `|x| = 5.0540` vs `5.0600`), PLUS rebate the
  // 0.0 mm coplanar interior window lintel bottom edges (`y = 2.63, 2.79, 2.80, 5.73`) cleanly `-14 mm`!
  const intObj = scene.getObjectByName('CottageInterior') as THREE.Mesh | null;
  if (intObj && intObj.isMesh && intObj.geometry) {
    const pos = intObj.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (pos) {
      let moved = 0;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const absZ = Math.abs(z);
        const absX = Math.abs(x);
        // 1. Embed front/back eaves wall-plate & truss corbel back faces 18 mm into the 44 cm stone wall
        if (y >= 3.6 && absZ >= 2.526 && absZ <= 2.5296) {
          pos.setZ(i, Math.sign(z) * 2.548);
          moved++;
          continue;
        }
        // 2. Embed east/west attic gable beam back faces 14 mm into the 44 cm gable stone wall
        if (y >= 4.25 && absX >= 5.052 && absX <= 5.058) {
          pos.setX(i, Math.sign(x) * 5.074);
          moved++;
          continue;
        }
        // 3. Rebate 0 mm coplanar interior oak window header lintels cleanly -14 mm below DressedStoneAndOak reveals
        if (
          (Math.abs(y - 2.79) < 0.002 && z >= 2.44 && z <= 2.62) ||
          (Math.abs(y - 2.8) < 0.002 && z <= -2.44 && z >= -2.62) ||
          (Math.abs(y - 2.63) < 0.002 && absX >= 4.95 && absX <= 5.16) ||
          (Math.abs(y - 5.73) < 0.002 && x >= 4.95 && x <= 5.16)
        ) {
          pos.setY(i, y - 0.014);
          moved++;
        }
      }
      if (moved > 0) {
        pos.needsUpdate = true;
        intObj.geometry.computeBoundingBox();
        intObj.geometry.computeBoundingSphere();
        interiorWallTrimStabilized = moved;
      }
    }
  }

  return { exteriorSillVertsLifted, interiorSillVertsLifted, interiorWallTrimStabilized };
}

/**
 * Replaces the flat plank-like `LogStack` (`indices 13155..17259`) and `CharredFirewood`
 * (`indices 11811..12459`) inside `CotswoldBrookCottage.glb`'s `CottageInterior` mesh with
 * sculpted organic round, half-split, and wedge bark-covered oak firewood logs (with pale split
 * heartwood faces and annular growth-ring cut ends facing `+X` into the parlor) plus 4 charred,
 * ember-veined round hearth logs crisscrossed on the iron fire grate.
 */
export function upgradeBrookCottageFirewoodLogs(
  scene: THREE.Object3D,
  isMobile: boolean
): { strippedIndices: number; logCount: number } {
  const intObj = scene.getObjectByName('CottageInterior') as THREE.Mesh | null;
  let strippedIndices = 0;

  if (intObj && intObj.isMesh && intObj.geometry) {
    const idxAttr = intObj.geometry.getIndex();
    // Exact verified index spans from CotswoldBrookCottage.meta.json:
    //   CharredFirewood: firstIndex 11811, indexCount 648  (11811..12459)
    //   LogStack:        firstIndex 13155, indexCount 4104 (13155..17259)
    const CHARRED_START = 11811;
    const CHARRED_END = 11811 + 648;
    const STACK_START = 13155;
    const STACK_END = 13155 + 4104;
    if (idxAttr && idxAttr.count >= STACK_END) {
      const src = idxAttr.array;
      const keepCount = src.length - (CHARRED_END - CHARRED_START) - (STACK_END - STACK_START);
      const dst = src instanceof Uint32Array ? new Uint32Array(keepCount) : new Uint16Array(keepCount);
      let w = 0;
      for (let i = 0; i < src.length; i++) {
        if ((i >= CHARRED_START && i < CHARRED_END) || (i >= STACK_START && i < STACK_END)) {
          strippedIndices++;
          continue;
        }
        dst[w++] = src[i];
      }
      intObj.geometry.setIndex(new THREE.BufferAttribute(dst, 1));
      intObj.geometry.computeBoundingSphere();
    }
  }

  // Deterministic PRNG for bark ridges, grain rings & natural log stagger
  const makeRand = (seed: number) => {
    let s = seed | 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const texSize = isMobile ? 128 : 256;
  const makeCanvasTex = (
    draw: (ctx: CanvasRenderingContext2D, sz: number) => void,
    isColor = true
  ): THREE.CanvasTexture | null => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = texSize;
    c.height = texSize;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    draw(ctx, texSize);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // 1. Furrowed English oak bark albedo + bump
  const barkMap = makeCanvasTex((ctx, sz) => {
    const r = makeRand(4109);
    ctx.fillStyle = '#3b2b1e';
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 160; i++) {
      const y = r() * sz;
      const h = 1.5 + r() * 4.5;
      const tone = Math.floor(34 + r() * 44);
      ctx.fillStyle = `rgb(${tone + 18}, ${tone + 6}, ${Math.max(12, tone - 6)})`;
      ctx.fillRect(0, y, sz, h);
    }
    // Deep irregular horizontal bark furrows along log length (U = length, V = circumference)
    for (let i = 0; i < 95; i++) {
      const y = r() * sz;
      ctx.strokeStyle = r() > 0.35 ? 'rgba(20,13,8,0.65)' : 'rgba(98,86,68,0.38)';
      ctx.lineWidth = 1 + r() * 2.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= sz; x += sz / 8) {
        ctx.lineTo(x, y + (r() - 0.5) * 5.5);
      }
      ctx.stroke();
    }
  }, true);

  // 2. Freshly split pale oak heartwood grain
  const splitMap = makeCanvasTex((ctx, sz) => {
    const r = makeRand(4127);
    ctx.fillStyle = '#c59d6c';
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 140; i++) {
      const y = r() * sz;
      const h = 1 + r() * 3.2;
      const dark = r() > 0.45;
      ctx.fillStyle = dark ? 'rgba(138, 96, 54, 0.24)' : 'rgba(226, 198, 152, 0.26)';
      ctx.fillRect(0, y, sz, h);
    }
    // Subtle dark heartwood streaks & check lines
    for (let i = 0; i < 28; i++) {
      const y = r() * sz;
      ctx.strokeStyle = 'rgba(95, 62, 34, 0.28)';
      ctx.lineWidth = 0.9 + r() * 1.3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(sz, y + (r() - 0.5) * 4);
      ctx.stroke();
    }
  }, true);

  // 3. Cross-cut oak annular growth rings end-grain
  const endGrainMap = makeCanvasTex((ctx, sz) => {
    const r = makeRand(4153);
    const half = sz * 0.5;
    ctx.fillStyle = '#3a291c';
    ctx.fillRect(0, 0, sz, sz);
    // Warm sapwood outer disc
    ctx.fillStyle = '#cfa876';
    ctx.beginPath();
    ctx.arc(half, half, half * 0.92, 0, Math.PI * 2);
    ctx.fill();
    // Darker golden heartwood core
    ctx.fillStyle = '#b1804c';
    ctx.beginPath();
    ctx.arc(half, half, half * 0.68, 0, Math.PI * 2);
    ctx.fill();
    // Concentric organic annular rings
    for (let ring = 4; ring < half * 0.90; ring += Math.max(2.5, sz / 42)) {
      ctx.strokeStyle = ring < half * 0.66 ? 'rgba(94, 58, 28, 0.42)' : 'rgba(134, 92, 52, 0.34)';
      ctx.lineWidth = 1.0 + r() * 0.9;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.25) {
        const wob = 1 + Math.sin(a * 3 + ring * 0.3) * 0.035 + (r() - 0.5) * 0.025;
        const px = half + Math.cos(a) * ring * wob;
        const py = half + Math.sin(a) * ring * wob;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    // Natural radial drying checks from pith
    for (let c = 0; c < 4; c++) {
      const ang = r() * Math.PI * 2;
      const len = half * (0.28 + r() * 0.52);
      ctx.strokeStyle = 'rgba(46, 26, 12, 0.68)';
      ctx.lineWidth = 1.2 + r() * 1.1;
      ctx.beginPath();
      ctx.moveTo(half, half);
      ctx.lineTo(half + Math.cos(ang) * len, half + Math.sin(ang) * len);
      ctx.stroke();
    }
  }, true);

  // 4. Charred hearth log alligator-char albedo + glowing ember crack map
  const charredMap = makeCanvasTex((ctx, sz) => {
    const r = makeRand(4177);
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 200; i++) {
      const x = r() * sz;
      const y = r() * sz;
      const w = 6 + r() * 18;
      const h = 4 + r() * 10;
      const v = Math.floor(14 + r() * 26);
      ctx.fillStyle = `rgb(${v + 4}, ${v}, ${Math.max(8, v - 2)})`;
      ctx.fillRect(x, y, w, h);
    }
    // Ash-grey highlights on upper char scales
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = 'rgba(130, 122, 114, 0.20)';
      ctx.fillRect(r() * sz, r() * sz, 4 + r() * 12, 2 + r() * 5);
    }
  }, true);

  const emberCrackMap = makeCanvasTex((ctx, sz) => {
    const r = makeRand(4199);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 42; i++) {
      const y = r() * sz;
      const x0 = r() * sz * 0.7;
      const len = sz * (0.15 + r() * 0.45);
      ctx.strokeStyle = r() > 0.4 ? 'rgba(255, 115, 22, 0.85)' : 'rgba(255, 190, 62, 0.78)';
      ctx.lineWidth = 1.0 + r() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + len * 0.5, y + (r() - 0.5) * 6);
      ctx.lineTo(x0 + len, y + (r() - 0.5) * 8);
      ctx.stroke();
    }
  }, true);

  const barkMat = new THREE.MeshStandardMaterial({
    color: barkMap ? 0xffffff : 0x433022,
    map: barkMap,
    roughness: 0.93,
    metalness: 0.02,
  });
  const endGrainMat = new THREE.MeshStandardMaterial({
    color: endGrainMap ? 0xffffff : 0xc69f6f,
    map: endGrainMap,
    roughness: 0.86,
    metalness: 0.02,
  });
  const splitHeartMat = new THREE.MeshStandardMaterial({
    color: splitMap ? 0xffffff : 0xcba474,
    map: splitMap,
    roughness: 0.84,
    metalness: 0.02,
  });
  const charredMat = new THREE.MeshStandardMaterial({
    color: charredMap ? 0xffffff : 0x1b1715,
    map: charredMap,
    emissive: new THREE.Color(0xff5210),
    emissiveMap: emberCrackMap,
    emissiveIntensity: 1.35,
    roughness: 0.95,
    metalness: 0.02,
  });

  /**
   * Builds a natural gnarled firewood log oriented along the X axis (`[-len/2 .. +len/2]`)
   * with multi-material groups: `0 = bark`, `1 = annular end-grain`, `2 = split pale heartwood`.
   */
  const buildOrganicLogGeo = (
    kind: 'round' | 'half' | 'wedge',
    radius: number,
    length: number,
    seed: number
  ): THREE.BufferGeometry => {
    const r = makeRand(seed);
    const arcSpan = kind === 'round' ? Math.PI * 2 : kind === 'half' ? Math.PI : Math.PI * 0.62;
    const arcSegs = kind === 'round' ? 11 : kind === 'half' ? 7 : 5;
    const lenSegs = 4;
    const bendY = (r() - 0.5) * radius * 0.24;
    const bendZ = (r() - 0.5) * radius * 0.24;
    const taperEnd = 0.88 + r() * 0.22;

    const ringOffsets: number[] = [];
    for (let j = 0; j <= arcSegs; j++) {
      ringOffsets.push(1.0 + (r() - 0.5) * 0.16);
    }
    if (kind === 'round') ringOffsets[arcSegs] = ringOffsets[0];

    const positions: number[] = [];
    const uvs: number[] = [];
    const barkIdx: number[] = [];
    const endIdx: number[] = [];
    const splitIdx: number[] = [];

    const pushVert = (x: number, y: number, z: number, u: number, v: number): number => {
      const idx = positions.length / 3;
      positions.push(x, y, z);
      uvs.push(u, v);
      return idx;
    };

    const profilePt = (li: number, ai: number): [number, number, number] => {
      const t = li / lenSegs;
      const x = (t - 0.5) * length;
      const sag = Math.sin(t * Math.PI);
      const rad = radius * (1 + (taperEnd - 1) * t) * ringOffsets[ai];
      const ang = (ai / arcSegs) * arcSpan - arcSpan * 0.5;
      const knot = 1 + Math.sin(t * 9.4 + ang * 2.7 + seed) * 0.045;
      return [x, Math.sin(ang) * rad * knot + bendY * sag, Math.cos(ang) * rad * knot + bendZ * sag];
    };

    // 1. Curved outer bark shell (material 0)
    const barkGrid: number[][] = [];
    for (let li = 0; li <= lenSegs; li++) {
      const row: number[] = [];
      for (let ai = 0; ai <= arcSegs; ai++) {
        const [px, py, pz] = profilePt(li, ai);
        row.push(pushVert(px, py, pz, li / lenSegs, ai / arcSegs));
      }
      barkGrid.push(row);
    }
    for (let li = 0; li < lenSegs; li++) {
      for (let ai = 0; ai < arcSegs; ai++) {
        const a = barkGrid[li][ai];
        const b = barkGrid[li + 1][ai];
        const c = barkGrid[li + 1][ai + 1];
        const d = barkGrid[li][ai + 1];
        barkIdx.push(a, c, b, a, d, c);
      }
    }

    // 2. Flat split heartwood faces for 'half' & 'wedge' logs (material 2)
    if (kind === 'half') {
      const sGrid: number[][] = [];
      for (let li = 0; li <= lenSegs; li++) {
        const p0 = profilePt(li, 0);
        const p1 = profilePt(li, arcSegs);
        sGrid.push([
          pushVert(p0[0], p0[1], p0[2], li / lenSegs, 0),
          pushVert(p1[0], p1[1], p1[2], li / lenSegs, 1),
        ]);
      }
      for (let li = 0; li < lenSegs; li++) {
        const a = sGrid[li][0];
        const b = sGrid[li + 1][0];
        const c = sGrid[li + 1][1];
        const d = sGrid[li][1];
        splitIdx.push(a, b, c, a, c, d);
      }
    } else if (kind === 'wedge') {
      // Two angled split faces meeting at the central pith
      const addWedgeSide = (edgeAi: number, flip: boolean) => {
        const g: number[][] = [];
        for (let li = 0; li <= lenSegs; li++) {
          const t = li / lenSegs;
          const x = (t - 0.5) * length;
          const sag = Math.sin(t * Math.PI);
          const pe = profilePt(li, edgeAi);
          g.push([
            pushVert(x, bendY * sag, bendZ * sag, t, 0),
            pushVert(pe[0], pe[1], pe[2], t, 1),
          ]);
        }
        for (let li = 0; li < lenSegs; li++) {
          const a = g[li][0];
          const b = g[li + 1][0];
          const c = g[li + 1][1];
          const d = g[li][1];
          if (flip) splitIdx.push(a, c, b, a, d, c);
          else splitIdx.push(a, b, c, a, c, d);
        }
      };
      addWedgeSide(0, false);
      addWedgeSide(arcSegs, true);
    }

    // 3. Cross-cut annular ring end caps at -X and +X (material 1)
    const addCap = (li: number, isPosX: boolean) => {
      const t = li / lenSegs;
      const x = (t - 0.5) * length;
      const centerIdx = pushVert(x, 0, 0, 0.5, 0.5);
      const rim: number[] = [];
      for (let ai = 0; ai <= arcSegs; ai++) {
        const [px, py, pz] = profilePt(li, ai);
        const u = 0.5 + (pz / (radius * 2.15));
        const v = 0.5 + (py / (radius * 2.15));
        rim.push(pushVert(px, py, pz, u, v));
      }
      for (let ai = 0; ai < arcSegs; ai++) {
        if (isPosX) endIdx.push(centerIdx, rim[ai], rim[ai + 1]);
        else endIdx.push(centerIdx, rim[ai + 1], rim[ai]);
      }
    };
    addCap(0, false);
    addCap(lenSegs, true);

    const allIndices = [...barkIdx, ...endIdx, ...splitIdx];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(allIndices);
    geo.clearGroups();
    geo.addGroup(0, barkIdx.length, 0);
    geo.addGroup(barkIdx.length, endIdx.length, 1);
    if (splitIdx.length > 0) {
      geo.addGroup(barkIdx.length + endIdx.length, splitIdx.length, 2);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const logsGroup = new THREE.Group();
  logsGroup.name = 'BrookCottageAuthenticFirewoodLogs';

  // Build 4 reusable sculpted oak firewood prototypes so draw calls stay lean and silhouettes look hand-split!
  const protoRound = buildOrganicLogGeo('round', 0.068, 0.64, 5101);
  const protoThickRound = buildOrganicLogGeo('round', 0.080, 0.66, 5113);
  const protoHalfSplit = buildOrganicLogGeo('half', 0.078, 0.64, 5129);
  const protoWedgeSplit = buildOrganicLogGeo('wedge', 0.082, 0.62, 5147);
  const protoCharred = buildOrganicLogGeo('round', 0.072, 0.78, 5167);

  const stackMats = [barkMat, endGrainMat, splitHeartMat];
  const charredMats = [charredMat, charredMat, charredMat];

  // Authentic stacked oak firewood pile (`X ∈ [-4.95..-4.22], Y ∈ [0.0..0.64], Z ∈ [1.14..1.84]`)
  // Cut ends face `+X` into the cottage room so the viewer sees real round & split oak billets!
  interface LogPlacement {
    readonly proto: THREE.BufferGeometry;
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly rx: number;
    readonly ry: number;
    readonly rz: number;
    readonly sx: number;
    readonly sy: number;
    readonly sz: number;
  }
  const stackPlacements: readonly LogPlacement[] = [
    // Row 1 (grounded cleanly on hearth stone floor, y ≈ 0.065..0.080)
    { proto: protoThickRound, x: -4.58, y: 0.076, z: 1.24, rx: 0.35, ry: 0.04, rz: 0.01, sx: 1.02, sy: 0.96, sz: 1.00 },
    { proto: protoHalfSplit,  x: -4.55, y: 0.056, z: 1.39, rx: -1.52, ry: -0.05, rz: 0.0, sx: 1.00, sy: 1.02, sz: 1.04 },
    { proto: protoRound,      x: -4.60, y: 0.069, z: 1.54, rx: 1.15, ry: 0.03, rz: -0.01, sx: 1.05, sy: 1.02, sz: 0.98 },
    { proto: protoThickRound, x: -4.56, y: 0.077, z: 1.70, rx: 2.40, ry: -0.04, rz: 0.01, sx: 0.98, sy: 0.98, sz: 1.02 },
    // Row 2 (nestled in the saddles of Row 1, y ≈ 0.175..0.195)
    { proto: protoHalfSplit,  x: -4.56, y: 0.175, z: 1.29, rx: 1.62, ry: -0.06, rz: 0.01, sx: 1.03, sy: 0.96, sz: 1.02 },
    { proto: protoWedgeSplit, x: -4.59, y: 0.172, z: 1.45, rx: 0.52, ry: 0.05, rz: -0.01, sx: 1.04, sy: 1.02, sz: 1.00 },
    { proto: protoRound,      x: -4.55, y: 0.184, z: 1.61, rx: -0.78, ry: -0.03, rz: 0.01, sx: 0.99, sy: 1.04, sz: 1.01 },
    { proto: protoHalfSplit,  x: -4.60, y: 0.178, z: 1.74, rx: -1.48, ry: 0.04, rz: -0.01, sx: 0.96, sy: 0.95, sz: 0.96 },
    // Row 3 (y ≈ 0.285..0.310)
    { proto: protoRound,      x: -4.59, y: 0.290, z: 1.24, rx: 0.85, ry: 0.05, rz: 0.01, sx: 1.00, sy: 0.98, sz: 1.00 },
    { proto: protoThickRound, x: -4.55, y: 0.296, z: 1.39, rx: 2.10, ry: -0.04, rz: 0.0, sx: 1.03, sy: 0.96, sz: 0.98 },
    { proto: protoHalfSplit,  x: -4.57, y: 0.288, z: 1.54, rx: 1.46, ry: 0.06, rz: -0.01, sx: 1.02, sy: 1.00, sz: 1.04 },
    { proto: protoWedgeSplit, x: -4.58, y: 0.294, z: 1.69, rx: -0.64, ry: -0.05, rz: 0.01, sx: 0.98, sy: 1.00, sz: 0.98 },
    // Row 4 (y ≈ 0.400..0.425)
    { proto: protoHalfSplit,  x: -4.56, y: 0.398, z: 1.31, rx: -1.58, ry: -0.05, rz: 0.01, sx: 1.00, sy: 0.98, sz: 1.02 },
    { proto: protoRound,      x: -4.59, y: 0.412, z: 1.47, rx: 1.72, ry: 0.04, rz: -0.01, sx: 1.04, sy: 1.00, sz: 1.00 },
    { proto: protoHalfSplit,  x: -4.56, y: 0.405, z: 1.63, rx: 1.52, ry: -0.06, rz: 0.01, sx: 0.98, sy: 0.96, sz: 1.00 },
    // Row 5 (natural pyramidal crown, y ≈ 0.510..0.530)
    { proto: protoWedgeSplit, x: -4.58, y: 0.506, z: 1.38, rx: 0.42, ry: 0.07, rz: 0.01, sx: 0.98, sy: 0.96, sz: 0.98 },
    { proto: protoRound,      x: -4.56, y: 0.516, z: 1.54, rx: -1.25, ry: -0.06, rz: -0.01, sx: 1.00, sy: 0.96, sz: 0.98 },
  ];

  for (let i = 0; i < stackPlacements.length; i++) {
    const p = stackPlacements[i];
    const m = new THREE.Mesh(p.proto, stackMats);
    m.position.set(p.x, p.y, p.z);
    m.rotation.set(p.rx, p.ry, p.rz);
    m.scale.set(p.sx, p.sy, p.sz);
    m.castShadow = !isMobile;
    m.receiveShadow = true;
    logsGroup.add(m);
  }

  // 4 Sculpted charred, ember-crusted burning oak logs crisscrossed on the iron hearth grate
  // (centered at `[-4.563, 0.30..0.48, -0.24]` spanning along the firebox opening Z ∈ [-0.74..+0.26])
  const hearthLogs: ReadonlyArray<LogPlacement> = [
    { proto: protoCharred, x: -4.64, y: 0.33, z: -0.25, rx: 0.25, ry: Math.PI * 0.5 + 0.08, rz: 0.04, sx: 1.12, sy: 1.05, sz: 1.05 },
    { proto: protoCharred, x: -4.48, y: 0.32, z: -0.22, rx: 1.85, ry: Math.PI * 0.5 - 0.10, rz: -0.03, sx: 1.06, sy: 0.98, sz: 1.00 },
    { proto: protoCharred, x: -4.56, y: 0.42, z: -0.34, rx: 0.92, ry: Math.PI * 0.5 + 0.34, rz: 0.16, sx: 0.92, sy: 0.92, sz: 0.92 },
    { proto: protoCharred, x: -4.55, y: 0.43, z: -0.10, rx: -1.10, ry: Math.PI * 0.5 - 0.38, rz: -0.18, sx: 0.88, sy: 0.88, sz: 0.90 },
  ];
  for (let i = 0; i < hearthLogs.length; i++) {
    const p = hearthLogs[i];
    const m = new THREE.Mesh(p.proto, charredMats);
    m.position.set(p.x, p.y, p.z);
    m.rotation.set(p.rx, p.ry, p.rz);
    m.scale.set(p.sx, p.sy, p.sz);
    m.castShadow = false;
    m.receiveShadow = false;
    logsGroup.add(m);
  }

  scene.add(logsGroup);
  return { strippedIndices, logCount: stackPlacements.length + hearthLogs.length };
}

/**
 * Seats the back valley vertices of the front entrance porch roof in `AbbeyfordVillageInn.glb`
 * (`InnStoneSlate`) cleanly onto the true mathematical roof-valley intersection so the porch
 * gable's dark slate underside strips stop poking through the Inn's interior timber ceiling
 * rafters while staying seamlessly sealed against the exterior main roof slope.
 */
export function trimInnPorchSlateIntrusion(scene: THREE.Object3D): number {
  const slateObj = scene.getObjectByName('InnStoneSlate') as THREE.Mesh | null;
  if (!slateObj || !slateObj.isMesh || !slateObj.geometry) return 0;
  const pos = slateObj.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
  if (!pos) return 0;

  let adjusted = 0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Porch gable back ridge vertex `(0, 5.758 / 5.577, 2.920)` — was 13–24 cm behind the main roof valley
    if (Math.abs(x) < 0.05 && Math.abs(z - 2.92) < 0.05 && y > 5.45 && y < 5.82) {
      pos.setZ(i, y > 5.66 ? 3.04 : 3.16);
      adjusted++;
      continue;
    }
    // Porch gable valley shoulder `(±1.426, 4.261 / 4.080, 4.398)` — push forward onto main roof slope
    if (Math.abs(Math.abs(x) - 1.426) < 0.05 && Math.abs(z - 4.398) < 0.05 && y > 3.95 && y < 4.35) {
      pos.setZ(i, y > 4.17 ? 4.62 : 4.68);
      adjusted++;
    }
  }
  if (adjusted > 0) {
    pos.needsUpdate = true;
    slateObj.geometry.computeBoundingBox();
    slateObj.geometry.computeBoundingSphere();
  }
  return adjusted;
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
  let animatedHearthFire: AnimatedHearthFireRig | null = null;
  let hearthClockSec = 0;
  let cottageDoorTarget01 = 0;
  let cottageDoorOpen01 = 0;

  let bridgeRoot: THREE.Object3D | null = null;
  let bridgeMeta: ParsedBridgeMeta | null = null;

  let propsRoot: THREE.Group | null = null;
  let propsSourceScene: THREE.Object3D | null = null;
  let propsMeta: ParsedValleyPropsMeta | null = null;
  let disposeFingerpostLabels: (() => void) | null = null;
  const mountedPastureGates: MountedPastureGate[] = [];

  // Phase 3 Abbeyford Village runtime state
  let villageInnRoot: THREE.Object3D | null = null;
  let villageInnDoorLeaf: THREE.Object3D | null = null;
  let villageInnHearthFire: AnimatedHearthFireRig | null = null;
  let villageInnDoorTarget01 = 0;
  let villageInnDoorOpen01 = 0;

  let villageClusterRoot: THREE.Group | null = null;
  let villageClusterSourceScene: THREE.Object3D | null = null;

  let villagePropsRoot: THREE.Group | null = null;
  let villagePropsSourceScene: THREE.Object3D | null = null;
  const chimneySmokePlumes: AnimatedChimneySmokeRig[] = [];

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
        const meshNameLower = m.name.toLowerCase();
        const isAshlarBackdrop =
          meshNameLower.includes('ashlar') ||
          meshNameLower === 'cottageexterior' ||
          meshNameLower === 'innlimestone';
        const needsAntiFlickerOffset =
          !isAshlarBackdrop &&
          (meshNameLower.includes('joinery') ||
            meshNameLower.includes('glass') ||
            meshNameLower.includes('window') ||
            meshNameLower.includes('sill') ||
            meshNameLower.includes('mullion') ||
            meshNameLower.includes('sunandowl') ||
            meshNameLower.includes('sign'));
        let hasTransparent = false;
        for (const mat of mats) {
          if (!mat) continue;
          const std = mat as THREE.MeshStandardMaterial;
          if (std.transparent) {
            hasTransparent = true;
          }
          const matNameLower = (std.name ?? '').toLowerCase();
          if (isAshlarBackdrop) {
            // Push exterior ashlar masonry cleanly behind quoins, stone casings, joinery, and windowsills
            std.polygonOffset = true;
            std.polygonOffsetFactor = 1.25;
            std.polygonOffsetUnits = 2.5;
            std.needsUpdate = true;
          } else if (
            needsAntiFlickerOffset ||
            matNameLower.includes('joinery') ||
            matNameLower.includes('casement') ||
            matNameLower.includes('glass') ||
            matNameLower.includes('window') ||
            matNameLower.includes('sill') ||
            matNameLower.includes('sign')
          ) {
            std.polygonOffset = true;
            std.polygonOffsetFactor = -1.25;
            std.polygonOffsetUnits = -2.5;
            std.needsUpdate = true;
          }
        }
        // Exclude cottage/inn clear leaded window glazing from opaque shadow casting so sunlight enters cleanly!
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

  const applyVillageInnDoorAngle = () => {
    if (!villageInnDoorLeaf) return;
    const smooth =
      villageInnDoorOpen01 * villageInnDoorOpen01 * (3 - 2 * villageInnDoorOpen01);
    villageInnDoorLeaf.rotation.y =
      ABBEYFORD_VILLAGE_INN.door.closedAngleRad +
      (ABBEYFORD_VILLAGE_INN.door.openAngleRad - ABBEYFORD_VILLAGE_INN.door.closedAngleRad) * smooth;
  };

  const lightPool = opts.sharedPointLightPool ?? null;
  const _poolPosScratch = new THREE.Vector3();

  const getPoolLight = (slot: number): THREE.PointLight | null | undefined => {
    if (!lightPool) return undefined;
    return lightPool[slot] ?? null;
  };

  const zeroPoolLights = () => {
    if (!lightPool) return;
    for (let i = 0; i < lightPool.length; i++) {
      lightPool[i].intensity = 0;
    }
  };

  const bindStaticPointLight = (
    slot: number,
    parentObj: THREE.Object3D,
    localX: number,
    localY: number,
    localZ: number,
    colorHex: number,
    intensity: number,
    distance: number,
    decay: number
  ) => {
    if (opts.lowPoly) return;
    if (lightPool) {
      const pooled = lightPool[slot];
      if (!pooled) return;
      parentObj.updateWorldMatrix(true, false);
      _poolPosScratch.set(localX, localY, localZ);
      parentObj.localToWorld(_poolPosScratch);
      pooled.color.setHex(colorHex);
      pooled.distance = distance;
      pooled.decay = decay;
      pooled.castShadow = false;
      pooled.position.copy(_poolPosScratch);
      pooled.intensity = intensity;
      return;
    }
    const localLight = new THREE.PointLight(colorHex, intensity, distance, decay);
    localLight.position.set(localX, localY, localZ);
    localLight.castShadow = false;
    parentObj.add(localLight);
  };

  const clearMountedAssets = () => {
    zeroPoolLights();
    if (disposeFingerpostLabels) {
      disposeFingerpostLabels();
      disposeFingerpostLabels = null;
    }
    mountedPastureGates.length = 0;
    for (const plume of chimneySmokePlumes) {
      plume.mesh.removeFromParent();
      plume.dispose();
    }
    chimneySmokePlumes.length = 0;

    if (animatedHearthFire) {
      animatedHearthFire.group.removeFromParent();
      animatedHearthFire.dispose();
      animatedHearthFire = null;
    }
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

    // Phase 3 Abbeyford Village cleanup
    if (villageInnHearthFire) {
      villageInnHearthFire.group.removeFromParent();
      villageInnHearthFire.dispose();
      villageInnHearthFire = null;
    }
    if (villageInnRoot) {
      group.remove(villageInnRoot);
      disposeSceneResources(villageInnRoot);
      villageInnRoot = null;
      villageInnDoorLeaf = null;
      villageInnDoorTarget01 = 0;
      villageInnDoorOpen01 = 0;
    }
    if (villageClusterRoot) {
      group.remove(villageClusterRoot);
      villageClusterRoot = null;
    }
    if (villageClusterSourceScene) {
      disposeSceneResources(villageClusterSourceScene);
      villageClusterSourceScene = null;
    }
    if (villagePropsRoot) {
      group.remove(villagePropsRoot);
      villagePropsRoot = null;
    }
    if (villagePropsSourceScene) {
      disposeSceneResources(villagePropsSourceScene);
      villagePropsSourceScene = null;
    }
  };

  const loadSingleAsset = async (
    gen: number,
    metaFile: string,
    glbFile: string,
    onLoaded: (metaRaw: unknown, gltf: GLTF) => void,
    priority = 4
  ): Promise<void> => {
    const metaRaw = await fetchOptionalJson(`${basePath}${metaFile}`);
    if (disposed || gen !== loadGen || metaRaw === null) return;
    try {
      const gltf = await opts.glbQueue.load(`${basePath}${glbFile}`, priority);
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

  const loadGlbDirect = async (
    gen: number,
    glbFile: string,
    priority: number,
    onLoaded: (gltf: GLTF) => void
  ): Promise<void> => {
    try {
      const gltf = await opts.glbQueue.load(`${basePath}${glbFile}`, priority);
      if (!gltf) return;
      if (disposed || gen !== loadGen) {
        disposeSceneResources(gltf.scene);
        return;
      }
      onLoaded(gltf);
    } catch {
      // Optional asset failed or was aborted during unload.
    }
  };

  let villagePromoted = false;

  const promoteVillagePriority = () => {
    if (disposed || villagePromoted) return;
    villagePromoted = true;
    opts.glbQueue.promotePriority(
      (url) =>
        url.includes(PHASE3_VILLAGE_ASSET_PATHS.innGlb) ||
        url.includes(PHASE3_VILLAGE_ASSET_PATHS.clusterGlb) ||
        url.includes(PHASE3_VILLAGE_ASSET_PATHS.propsGlb),
      2
    );
  };

  const startLoading = () => {
    if (disposed || loadStarted) return;
    loadStarted = true;
    villagePromoted = false;
    const gen = ++loadGen;

    // 1. Walkable Cotswold Stone Brook Bridge (`WalkableCotswoldBridge.glb`, Priority 4)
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
      },
      4
    );

    // 2. Walkable Cotswold Brook Cottage (`CotswoldBrookCottage.glb`, Priority 4)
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

        // `CottageExterior` ashlar already uses positive polygonOffset (+1.25 / +2.5) via `configureMeshes`,
        // keeping corner quoins & casings cleanly ahead of ashlar without pulling `DressedStoneAndOak`'s
        // window reveal up through `CottageInterior`'s oak sill! Lift all 9 exterior & interior sill caps
        // cleanly away from the reveal slab so windowsills show ZERO z-fighting at any view distance.
        stabilizeBrookCottageWindowSills(scene);
        upgradeBrookCottageFirewoodLogs(scene, opts.isMobile);
        const dressedObj = scene.getObjectByName('DressedStoneAndOak') as THREE.Mesh | null;

        // Revised `CotswoldBrookCottage.glb` ships with 3 sculpted charred firewood logs on its iron grate (`includeLogs: false`)!
        // Seat the glowing coal/ash bed cleanly on `emberBedAnchor [-4.563, 0.17, -0.24]` and let volumetric flames rise through the logs!
        stripStaticHearthFireboxTriangles(scene);
        animatedHearthFire = createAnimatedCottageHearthFire(opts.lowPoly, {
          position: [-4.563, 0.17, -0.24],
          includeLogs: false,
          emberHeightScale: 0.20,
          flameBaseY: 0.22,
          externalLight: getPoolLight(0),
        });
        scene.add(animatedHearthFire.group);

        cottageDoorLeaf = scene.getObjectByName('CottageDoorLeaf') ?? null;
        cottageDoorOpen01 = 0;
        cottageDoorTarget01 = 0;
        applyCottageDoorAngle();
        cottageRoot = scene;
        group.add(scene);

        // Compute exact Brook Cottage west chimney pot flue top strictly inside the west hearth/chimney
        // column (`X ∈ [-5.65..-4.05], Z ∈ [-1.60..+1.15]`) so roof ridge tiles along `X ∈ [-5.7..+5.7]`
        // NEVER pull the smoke emitter into the middle of the slate roof!
        const fallbackFlue = abbeyCottageLocalToWorld(-4.89, -0.24);
        let flueWorld: [number, number, number] = [
          fallbackFlue.x,
          ABBEY_VALLEY_COTTAGE.baseY + 7.38,
          fallbackFlue.z,
        ];
        if (dressedObj && dressedObj.isMesh && dressedObj.geometry) {
          const posAttr = dressedObj.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
          if (posAttr) {
            let maxWestChimneyY = -Infinity;
            for (let vi = 0; vi < posAttr.count; vi++) {
              const vx = posAttr.getX(vi);
              const vy = posAttr.getY(vi);
              const vz = posAttr.getZ(vi);
              if (vx >= -5.68 && vx <= -4.02 && vz >= -1.65 && vz <= 1.25 && vy >= 6.85) {
                if (vy > maxWestChimneyY) maxWestChimneyY = vy;
              }
            }
            if (maxWestChimneyY > 6.85) {
              let sx = 0;
              let sy = 0;
              let sz = 0;
              let count = 0;
              const topCutY = maxWestChimneyY - 0.08;
              for (let vi = 0; vi < posAttr.count; vi++) {
                const vx = posAttr.getX(vi);
                const vy = posAttr.getY(vi);
                const vz = posAttr.getZ(vi);
                if (vx >= -5.68 && vx <= -4.02 && vz >= -1.65 && vz <= 1.25 && vy >= topCutY) {
                  sx += vx;
                  sy += vy;
                  sz += vz;
                  count++;
                }
              }
              if (count > 0) {
                // Force full descendant world-matrix sync so dressedObj.localToWorld uses the rotated/translated cottage transform!
                scene.updateMatrixWorld(true);
                const flueVec = new THREE.Vector3(sx / count, maxWestChimneyY + 0.06, sz / count);
                dressedObj.localToWorld(flueVec);
                flueWorld = [flueVec.x, flueVec.y, flueVec.z];
              }
            }
          }
        }
        const cottageSmoke = createChimneySmokePlume('BrookCottageChimneySmoke', flueWorld, opts.lowPoly, {
          riseHeightM: 7.8,
          driftX: 4.4,
          driftZ: -2.6,
          opacity: 0.36,
          phaseOffset: 0.13,
        });
        cottageSmoke.update(hearthClockSec);
        group.add(cottageSmoke.mesh);
        chimneySmokePlumes.push(cottageSmoke);

        // Bind pooled study candlelight fill AFTER `scene` joins `group` so world transforms resolve cleanly!
        bindStaticPointLight(1, scene, 3.55, 1.45, -1.75, 0xffd28e, 1.15, 5.5, 1.6);
        animatedHearthFire.update(hearthClockSec);
        opts.onCottageLoaded?.(true);
      },
      4
    );

    // 3. Abbey Valley Trail Props (`AbbeyValleyProps.glb` — single shared atlas, 5 draw calls, Priority 4)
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
          // Revised `AbbeyValleyProps.glb` natively has `bladeMinY = 2.340 m` and `buriedTo = -0.30 m` -> seat flush at grade!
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

        // 3D. Two Brookside Timber Benches ONLY (`valley-brook-east` & `valley-cottage-garden`, exact `0.480 m` seat height)
        const benchTemplate = src.getObjectByName('BrooksideTimberBench');
        if (benchTemplate) {
          for (const b of ABBEY_VALLEY_BENCHES) {
            if (b.id !== 'valley-brook-east' && b.id !== 'valley-cottage-garden') continue;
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
      },
      4
    );

    // 4. Phase 3 Walkable "The Sun & Owl" Village Inn (`AbbeyfordVillageInn.glb`, Priority 6 — promoted to 2 on valley approach!)
    void loadGlbDirect(gen, PHASE3_VILLAGE_ASSET_PATHS.innGlb, 6, (gltf) => {
      const scene = gltf.scene;
      scene.name = 'AbbeyfordVillageInnHero';
      scene.position.set(
        ABBEYFORD_VILLAGE_INN.centerX,
        ABBEYFORD_VILLAGE_INN.baseY,
        ABBEYFORD_VILLAGE_INN.centerZ
      );
      scene.rotation.set(0, ABBEYFORD_VILLAGE_INN.rotationYRad, 0);
      scene.scale.setScalar(1);
      configureMeshes(scene, { skipTransparentShadows: true });
      trimInnPorchSlateIntrusion(scene);

      // Mount our living animated Cotswold hearth fire squarely ON the Inn's carved firebox floor `[0, 0.62, -3.27]`!
      // Firebox faces `+Z` (into the tea room) -> rotate hearth rig `-Math.PI * 0.5` so front light projects `+Z`!
      const [hx, hy, hz] = ABBEYFORD_VILLAGE_INN.hearthFireAnchorLocal;
      villageInnHearthFire = createAnimatedCottageHearthFire(opts.lowPoly, {
        name: 'VillageInnAnimatedHearthFire',
        position: [hx, hy, hz],
        rotationY: -Math.PI * 0.5,
        scale: 1.04,
        includeLogs: true,
        emberHeightScale: 0.22,
        flameBaseY: 0.11,
        externalLight: getPoolLight(2),
      });
      scene.add(villageInnHearthFire.group);

      villageInnDoorLeaf = scene.getObjectByName(ABBEYFORD_VILLAGE_INN.door.nodeName) ?? null;
      villageInnDoorOpen01 = 0;
      villageInnDoorTarget01 = 0;
      applyVillageInnDoorAngle();
      villageInnRoot = scene;
      group.add(scene);

      // Single gentle billowing woodsmoke plume rising from "The Sun & Owl" centered rear hearth chimney
      // (`primaryFlueTop = [0, 10.69, -3.27]` directly above the single parlor fireplace — no other stacks or cottages!)
      const [flueLx, flueLy, flueLz] = ABBEYFORD_VILLAGE_INN.primaryFlueTopLocal;
      const innFlueWorld = villageInnLocalToWorld(flueLx, flueLz);
      const innSmoke = createChimneySmokePlume(
        'VillageInnChimneySmokeMain',
        [innFlueWorld.x, ABBEYFORD_VILLAGE_INN.baseY + flueLy + 0.03, innFlueWorld.z],
        opts.lowPoly,
        {
          riseHeightM: 8.2,
          driftX: 4.5,
          driftZ: -2.7,
          opacity: 0.34,
          phaseOffset: 0.27,
        }
      );
      innSmoke.update(hearthClockSec);
      group.add(innSmoke.mesh);
      chimneySmokePlumes.push(innSmoke);

      // Warm zero-shadow interior lantern fill lighting across the tea counter & reading nook (from pre-allocated pool!)
      bindStaticPointLight(3, scene, -4.2, 2.2, 0.0, 0xffcc7e, 1.35, 8.5, 1.5);
      bindStaticPointLight(4, scene, 3.8, 2.2, 0.4, 0xffd28e, 1.15, 7.5, 1.5);
      villageInnHearthFire.update(hearthClockSec + 1.7);
      opts.onPropsLoaded?.(true);
    });

    // 5. Phase 3 Abbeyford Village Cluster (`CotswoldVillageCluster.glb` — cottages, barn, open lychgate, dry-stone walls, Priority 6)
    void loadGlbDirect(gen, PHASE3_VILLAGE_ASSET_PATHS.clusterGlb, 6, (gltf) => {
      const src = gltf.scene;
      configureMeshes(src, { skipTransparentShadows: true });
      villageClusterSourceScene = src;

      const container = new THREE.Group();
      container.name = 'AbbeyfordVillageClusterHero';

      const placeChild = (name: string, x: number, y: number, z: number, rotY: number) => {
        const tpl = src.getObjectByName(name);
        if (!tpl) return;
        const inst = tpl.clone(true);
        inst.name = `${name}_Mounted`;
        inst.position.set(x, y, z);
        inst.rotation.set(0, rotY, 0);
        inst.scale.setScalar(1);
        container.add(inst);
      };

      placeChild(
        ABBEYFORD_VILLAGE_CLUSTER.cottageEast.nodeName,
        ABBEYFORD_VILLAGE_CLUSTER.cottageEast.x,
        ABBEYFORD_VILLAGE_CLUSTER.cottageEast.y,
        ABBEYFORD_VILLAGE_CLUSTER.cottageEast.z,
        ABBEYFORD_VILLAGE_CLUSTER.cottageEast.rotY
      );
      placeChild(
        ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.nodeName,
        ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.x,
        ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.y,
        ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.z,
        ABBEYFORD_VILLAGE_CLUSTER.cottageSouth.rotY
      );
      placeChild(
        ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.nodeName,
        ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.x,
        ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.y,
        ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.z,
        ABBEYFORD_VILLAGE_CLUSTER.stoneBarn.rotY
      );
      placeChild(
        ABBEYFORD_VILLAGE_CLUSTER.lychgate.nodeName,
        ABBEYFORD_VILLAGE_CLUSTER.lychgate.x,
        ABBEYFORD_VILLAGE_CLUSTER.lychgate.y,
        ABBEYFORD_VILLAGE_CLUSTER.lychgate.z,
        ABBEYFORD_VILLAGE_CLUSTER.lychgate.rotY
      );

      const wallTpl = src.getObjectByName('VillageDryStoneWallSegment');
      if (wallTpl) {
        for (let wi = 0; wi < ABBEYFORD_DRY_STONE_WALLS.length; wi++) {
          const w = ABBEYFORD_DRY_STONE_WALLS[wi];
          const inst = wallTpl.clone(true);
          inst.name = `VillageDryStoneWall_${wi}`;
          const wy = w.y ?? getOuterCountrysideY(w.x, w.z);
          inst.position.set(w.x, wy, w.z);
          inst.rotation.set(0, w.rotY, 0);
          inst.scale.setScalar(1);
          container.add(inst);
        }
      }

      villageClusterRoot = container;
      group.add(container);
      opts.onPropsLoaded?.(true);
    });

    // 6. Phase 3 Abbeyford Village Props (`AbbeyfordVillageProps.glb` — market cross, backed benches, fingerpost, lantern, trough, cart, Priority 6)
    void loadGlbDirect(gen, PHASE3_VILLAGE_ASSET_PATHS.propsGlb, 6, (gltf) => {
      const src = gltf.scene;
      configureMeshes(src, { skipTransparentShadows: true });
      villagePropsSourceScene = src;

      const container = new THREE.Group();
      container.name = 'AbbeyfordVillagePropsHero';

      const placeProp = (name: string, x: number, y: number, z: number, rotY: number): THREE.Object3D | null => {
        const tpl = src.getObjectByName(name);
        if (!tpl) return null;
        const inst = tpl.clone(true);
        inst.name = `${name}_Mounted`;
        inst.position.set(x, y, z);
        inst.rotation.set(0, rotY, 0);
        inst.scale.setScalar(1);
        container.add(inst);
        return inst;
      };

      placeProp(
        ABBEYFORD_VILLAGE_PROPS.marketCross.nodeName,
        ABBEYFORD_VILLAGE_PROPS.marketCross.x,
        ABBEYFORD_VILLAGE_PROPS.marketCross.y,
        ABBEYFORD_VILLAGE_PROPS.marketCross.z,
        ABBEYFORD_VILLAGE_PROPS.marketCross.rotY
      );
      placeProp(
        ABBEYFORD_VILLAGE_PROPS.fingerpost.nodeName,
        ABBEYFORD_VILLAGE_PROPS.fingerpost.x,
        getOuterCountrysideY(ABBEYFORD_VILLAGE_PROPS.fingerpost.x, ABBEYFORD_VILLAGE_PROPS.fingerpost.z),
        ABBEYFORD_VILLAGE_PROPS.fingerpost.z,
        ABBEYFORD_VILLAGE_PROPS.fingerpost.rotY
      );
      const lanternInst = placeProp(
        ABBEYFORD_VILLAGE_PROPS.lanternPost.nodeName,
        ABBEYFORD_VILLAGE_PROPS.lanternPost.x,
        getOuterCountrysideY(ABBEYFORD_VILLAGE_PROPS.lanternPost.x, ABBEYFORD_VILLAGE_PROPS.lanternPost.z),
        ABBEYFORD_VILLAGE_PROPS.lanternPost.z,
        ABBEYFORD_VILLAGE_PROPS.lanternPost.rotY
      );
      placeProp(
        ABBEYFORD_VILLAGE_PROPS.flowerTrough.nodeName,
        ABBEYFORD_VILLAGE_PROPS.flowerTrough.x,
        ABBEYFORD_VILLAGE_PROPS.flowerTrough.y,
        ABBEYFORD_VILLAGE_PROPS.flowerTrough.z,
        ABBEYFORD_VILLAGE_PROPS.flowerTrough.rotY
      );
      placeProp(
        ABBEYFORD_VILLAGE_PROPS.timberCart.nodeName,
        ABBEYFORD_VILLAGE_PROPS.timberCart.x,
        ABBEYFORD_VILLAGE_PROPS.timberCart.y,
        ABBEYFORD_VILLAGE_PROPS.timberCart.z,
        ABBEYFORD_VILLAGE_PROPS.timberCart.rotY
      );

      const villageBenchTpl = src.getObjectByName('VillageTimberBench');
      if (villageBenchTpl) {
        for (const vb of ABBEYFORD_VILLAGE_PROPS.benches) {
          const bInst = villageBenchTpl.clone(true);
          bInst.name = `VillageBench_${vb.id}`;
          bInst.position.set(vb.x, getOuterCountrysideY(vb.x, vb.z), vb.z);
          bInst.rotation.set(0, vb.modelRotY, 0);
          bInst.scale.setScalar(1);
          container.add(bInst);
        }
      }

      villagePropsRoot = container;
      group.add(container);

      if (lanternInst) {
        const [lx, ly, lz] = ABBEYFORD_VILLAGE_PROPS.lanternPost.lightAnchorLocal;
        bindStaticPointLight(5, lanternInst, lx, ly, lz, 0xffcb78, 1.55, 11.0, 1.6);
      }
      opts.onPropsLoaded?.(true);
    });
  };

  const unload = () => {
    loadGen += 1;
    loadStarted = false;
    villagePromoted = false;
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

  const setVillageInnDoorOpen = (open: boolean) => {
    if (!villageInnRoot) return;
    villageInnDoorTarget01 = open ? 1 : 0;
  };

  const getVillageInnDoorState = () => ({
    ready: Boolean(villageInnRoot),
    open: villageInnDoorTarget01 >= 0.5,
    open01: villageInnDoorOpen01,
    moving: Boolean(villageInnRoot) && Math.abs(villageInnDoorOpen01 - villageInnDoorTarget01) > 1e-4,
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
    pastureGateAnglesRad:
      mountedPastureGates.length > 0
        ? mountedPastureGates.map((g) => g.currentRad)
        : undefined,
    villageInnReady: Boolean(villageInnRoot),
    villageInnDoorOpen01,
    villageInnDoorMoving:
      Boolean(villageInnRoot) && Math.abs(villageInnDoorOpen01 - villageInnDoorTarget01) > 1e-4,
    villageClusterMounted: Boolean(villageClusterRoot),
    villagePropsMounted: Boolean(villagePropsRoot),
  });

  const update = (dtSec: number, actorX?: number, actorZ?: number) => {
    const dt = Math.min(0.08, Math.max(0, dtSec));

    // 1. Animate Brook Cottage & "The Sun & Owl" living hearth fires AND billowing chimney smoke plumes!
    if (animatedHearthFire || villageInnHearthFire || chimneySmokePlumes.length > 0) {
      hearthClockSec += dt;
      animatedHearthFire?.update(hearthClockSec);
      villageInnHearthFire?.update(hearthClockSec + 1.7);
      for (let i = 0; i < chimneySmokePlumes.length; i++) {
        chimneySmokePlumes[i].update(hearthClockSec);
      }
    }

    // 2. Smoothly swing `CottageDoorLeaf` (`0° -> -100°` outward over ~1.18 s weighty oak arc)
    if (cottageRoot && Math.abs(cottageDoorOpen01 - cottageDoorTarget01) > 1e-4) {
      const rate = 0.85;
      if (cottageDoorOpen01 < cottageDoorTarget01) {
        cottageDoorOpen01 = Math.min(cottageDoorTarget01, cottageDoorOpen01 + dt * rate);
      } else {
        cottageDoorOpen01 = Math.max(cottageDoorTarget01, cottageDoorOpen01 - dt * rate);
      }
      applyCottageDoorAngle();
    }

    // 2B. Smoothly swing `VillageInnDoorLeaf` (`0° -> +95°` inward over ~1.18 s warm oak arc)
    if (villageInnRoot && Math.abs(villageInnDoorOpen01 - villageInnDoorTarget01) > 1e-4) {
      const rate = 0.85;
      if (villageInnDoorOpen01 < villageInnDoorTarget01) {
        villageInnDoorOpen01 = Math.min(villageInnDoorTarget01, villageInnDoorOpen01 + dt * rate);
      } else {
        villageInnDoorOpen01 = Math.max(villageInnDoorTarget01, villageInnDoorOpen01 - dt * rate);
      }
      applyVillageInnDoorAngle();
    }

    // 3. Smoothly swing both 5-bar oak pasture gates welcomingly open to +90° as Odysseus approaches!
    if (mountedPastureGates.length > 0 && Number.isFinite(actorX) && Number.isFinite(actorZ)) {
      const openRad = Math.min((95 * Math.PI) / 180, Math.max(0, propsMeta?.pastureGateOpenRad ?? Math.PI * 0.5));
      const ajarRad = (14 * Math.PI) / 180;
      const swingSpeed = 2.8; // rad/s -> opens 76° in 0.47 s well before Odysseus reaches the gate posts!
      for (let i = 0; i < mountedPastureGates.length; i++) {
        const g = mountedPastureGates[i];
        const dist = Math.hypot((actorX as number) - g.worldX, (actorZ as number) - g.worldZ);
        const targetRad = dist <= 11.5 ? openRad : ajarRad;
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
    promoteVillagePriority,
    unload,
    setCottageDoorOpen,
    getCottageDoorState,
    setVillageInnDoorOpen,
    getVillageInnDoorState,
    getWalkOptions,
    update,
    dispose,
  };
}
