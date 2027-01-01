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
  ABBEYFORD_DRY_STONE_WALLS,
  ABBEYFORD_VILLAGE_CLUSTER,
  ABBEYFORD_VILLAGE_INN,
  ABBEYFORD_VILLAGE_PROPS,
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
  }
): AnimatedHearthFireRig {
  const rigGroup = new THREE.Group();
  rigGroup.name = config?.name ?? 'CottageAnimatedHearthFire';
  const pos = config?.position ?? [-4.53, 0.16, -0.23];
  rigGroup.position.set(pos[0], pos[1], pos[2]);
  if (config?.rotationY) rigGroup.rotation.y = config.rotationY;
  if (config?.scale) rigGroup.scale.setScalar(config.scale);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const uTime = { value: 0 };

  // 1. Pulsing incandescent charcoal & glowing ash ember mound
  const emberGeo = new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  emberGeo.scale(0.62, 0.34, 1.38);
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
        vec2 p = vLocal.xz * 7.5;
        float n1 = noise(p);
        float n2 = noise(p * 2.4 + vec2(uTime * 0.18, -uTime * 0.14));
        float radial = 1.0 - smoothstep(0.05, 0.62, length(vec2(vLocal.x * 1.9, vLocal.z * 0.85)));
        float breathe = 0.78 + 0.22 * sin(uTime * 2.3 + n1 * 5.2);
        float crack = smoothstep(0.28, 0.78, n1 * 0.6 + n2 * 0.4) * radial * breathe;
        vec3 ash = vec3(0.09, 0.06, 0.05);
        vec3 cherry = vec3(0.82, 0.16, 0.03);
        vec3 molten = vec3(1.55, 0.62, 0.10);
        vec3 col = mix(ash, cherry, smoothstep(0.08, 0.55, crack));
        col = mix(col, molten, smoothstep(0.48, 0.92, crack));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  mats.push(emberMat);
  const emberMesh = new THREE.Mesh(emberGeo, emberMat);
  emberMesh.position.set(0, 0.01, 0);
  rigGroup.add(emberMesh);

  // 2. Charred split oak firewood logs nestled naturally on the iron grate
  const logMat = new THREE.MeshStandardMaterial({
    color: 0x241710,
    emissive: 0x6e1f05,
    emissiveIntensity: 0.48,
    roughness: 0.94,
    metalness: 0.02,
  });
  mats.push(logMat);
  const logConfigs: ReadonlyArray<{
    pos: readonly [number, number, number];
    rot: readonly [number, number, number];
    rad: number;
    len: number;
  }> = [
    { pos: [-0.05, 0.12, -0.10], rot: [Math.PI * 0.48, 0.12, 0.18], rad: 0.068, len: 0.78 },
    { pos: [0.05, 0.15, 0.12], rot: [Math.PI * 0.52, -0.22, -0.15], rad: 0.062, len: 0.74 },
    { pos: [-0.01, 0.22, -0.02], rot: [Math.PI * 0.42, 0.42, 0.28], rad: 0.054, len: 0.64 },
  ];
  for (const lc of logConfigs) {
    const lg = new THREE.CylinderGeometry(lc.rad * 0.88, lc.rad, lc.len, 8);
    geos.push(lg);
    const lm = new THREE.Mesh(lg, logMat);
    lm.position.set(lc.pos[0], lc.pos[1], lc.pos[2]);
    lm.rotation.set(lc.rot[0], lc.rot[1], lc.rot[2]);
    rigGroup.add(lm);
  }

  // 3. Layered volumetric curling tongues of fire (`THREE.ShaderMaterial`, organic FBM flame dynamics)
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
        // Gentle rising flame sway & flicker tip curl
        float sway = sin(uTime * (5.2 + fract(aPhase * 1.37) * 2.4) + aPhase * 6.283 + h * 3.8) * 0.075 * h * h;
        float twist = cos(uTime * 4.1 + aPhase * 4.3 + h * 2.6) * 0.045 * h;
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
        for (int i = 0; i < 3; i++) {
          v += a * noise(p);
          p = p * 2.08 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float speed = 2.6 + fract(vPhase * 2.13) * 1.1;
        vec2 nUv = vec2(vUv.x * 2.8 + vPhase * 5.7, vUv.y * 3.2 - uTime * speed);
        float turb = fbm(nUv);

        // Teardrop tapered flame silhouette pinched organically near tip
        float xDist = abs(vUv.x - 0.5) * 2.0;
        float widthAtY = mix(0.88, 0.06, pow(vUv.y, 0.72));
        float warp = (turb - 0.5) * (0.28 + 0.42 * vUv.y);
        float shape = 1.0 - smoothstep(widthAtY * 0.28, widthAtY, xDist + warp);
        float baseSoft = smoothstep(0.0, 0.14, vUv.y);
        float tipFade = 1.0 - smoothstep(0.56, 1.0, vUv.y + (0.45 - turb) * 0.35);
        float intensity = clamp(shape * baseSoft * tipFade * (0.78 + 0.45 * turb), 0.0, 1.0);
        if (intensity < 0.02) discard;

        // Physically inspired blackbody hearth fire ramp: incandescent white-gold base -> rich amber -> crimson licks
        float heat = clamp(intensity * (1.28 - vUv.y * 0.82) + (turb - 0.42) * 0.25, 0.0, 1.0);
        vec3 deepRed = vec3(0.95, 0.18, 0.02);
        vec3 amber = vec3(1.35, 0.54, 0.06);
        vec3 goldCore = vec3(1.65, 1.28, 0.62);
        vec3 col = mix(deepRed, amber, smoothstep(0.15, 0.62, heat));
        col = mix(col, goldCore, smoothstep(0.58, 0.94, heat));

        gl_FragColor = vec4(col * intensity, intensity * 0.88);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  mats.push(flameMat);

  const tongueCount = lowPoly ? 8 : 14;
  for (let i = 0; i < tongueCount; i++) {
    const frac = tongueCount > 1 ? i / (tongueCount - 1) : 0.5;
    const isCenter = Math.abs(frac - 0.5) < 0.26;
    const w = (isCenter ? 0.28 : 0.21) + (i % 3) * 0.035;
    const h = (isCenter ? 0.62 : 0.44) + ((i * 7) % 5) * 0.045;
    const plane = new THREE.PlaneGeometry(w, h, 2, 6);
    plane.translate(0, h * 0.5, 0);
    const vCount = plane.getAttribute('position').count;
    const phases = new Float32Array(vCount).fill((i * 0.371) % 1.0);
    plane.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geos.push(plane);

    const mesh = new THREE.Mesh(plane, flameMat);
    const zOff = (frac - 0.5) * 0.82 + Math.sin(i * 2.3) * 0.05;
    const xOff = ((i % 2 === 0 ? -1 : 1) * 0.055) + Math.cos(i * 1.9) * 0.03;
    const yOff = 0.08 + (isCenter ? 0.04 : 0.0);
    mesh.position.set(xOff, yOff, zOff);
    // Crossed radial angles so flame tongues look thick and volumetric from every room viewpoint!
    mesh.rotation.y = (i % 2 === 0 ? 0.35 : -0.35) + ((i * 0.83) % Math.PI);
    rigGroup.add(mesh);
  }

  // 4. Rising glowing fireplace sparks drifting upward toward the stone chimney breast
  const SPARK_COUNT = lowPoly ? 10 : 24;
  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  geos.push(sparkGeo);
  const sparkMat = new THREE.PointsMaterial({
    color: 0xffb84d,
    size: 0.042,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  mats.push(sparkMat);
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.frustumCulled = false;
  rigGroup.add(sparkPoints);

  // 5. Dancing warm hearth PointLight (zero shadow cost!) casting living firelight across the room
  let hearthLight: THREE.PointLight | null = null;
  if (!lowPoly) {
    hearthLight = new THREE.PointLight(0xffa44c, 2.7, 9.5, 1.45);
    hearthLight.position.set(0.42, 0.92, 0.02);
    hearthLight.castShadow = false;
    rigGroup.add(hearthLight);
  }

  const update = (elapsedSec: number) => {
    uTime.value = elapsedSec;
    const posAttr = sparkGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < SPARK_COUNT; i++) {
      const seed = (i + 1) * 1.6180339;
      const cycle = (elapsedSec * (0.42 + (i % 5) * 0.09) + seed) % 1.0;
      const sx = Math.sin(elapsedSec * 2.4 + seed * 3.1) * (0.08 + cycle * 0.10);
      const sy = 0.18 + cycle * 1.32;
      const sz = Math.cos(seed * 7.3) * 0.34 + Math.cos(elapsedSec * 1.9 + seed * 4.2) * (0.06 + cycle * 0.12);
      posAttr.setXYZ(i, sx, sy, sz);
    }
    posAttr.needsUpdate = true;

    if (hearthLight) {
      const flicker =
        Math.sin(elapsedSec * 7.3) * 0.28 +
        Math.sin(elapsedSec * 13.7 + 1.1) * 0.16 +
        Math.cos(elapsedSec * 21.1) * 0.09;
      hearthLight.intensity = 2.65 + flicker;
      hearthLight.position.set(
        0.42 + Math.sin(elapsedSec * 6.4) * 0.03,
        0.92 + Math.cos(elapsedSec * 9.1) * 0.025,
        0.02 + Math.sin(elapsedSec * 5.2 + 0.7) * 0.04
      );
    }
  };

  update(0);

  return {
    group: rigGroup,
    update,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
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

  const clearMountedAssets = () => {
    if (disposeFingerpostLabels) {
      disposeFingerpostLabels();
      disposeFingerpostLabels = null;
    }
    mountedPastureGates.length = 0;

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
    priority = 3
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

        // Stabilize corner stone quoins & stone window casings (`DressedStoneAndOak`) cleanly ahead of
        // `CottageExterior` ashlar so mobile depth buffers show ZERO corner quoin flicker!
        const dressedObj = scene.getObjectByName('DressedStoneAndOak') as THREE.Mesh | null;
        if (dressedObj && dressedObj.isMesh) {
          const mats = Array.isArray(dressedObj.material) ? dressedObj.material : [dressedObj.material];
          for (const mat of mats) {
            if (!mat) continue;
            mat.polygonOffset = true;
            mat.polygonOffsetFactor = -0.75;
            mat.polygonOffsetUnits = -1.25;
            mat.needsUpdate = true;
          }
        }

        // Replace static boxy yellow hearth firebox wedges with our living animated Cotswold stone fireplace!
        stripStaticHearthFireboxTriangles(scene);
        animatedHearthFire = createAnimatedCottageHearthFire(opts.lowPoly);
        scene.add(animatedHearthFire.group);

        // Warm zero-shadow-cost study candlelight fill illuminating the writing table corner!
        if (!opts.lowPoly) {
          const deskCandleLight = new THREE.PointLight(0xffd28e, 1.15, 5.5, 1.6);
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
          // Lift +0.20 m (`buriedTo = -0.30 m` -> base remains seated 10 cm firmly in turf while raising lowest blade cleanly!)
          signInst.position.set(sx, getOuterCountrysideY(sx, sz) + 0.20, sz);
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
      }
    );

    // 4. Phase 3 Walkable "The Sun & Owl" Village Inn (`AbbeyfordVillageInn.glb`, Priority 2 — manifests baked in `abbeyfordVillageMath.ts`)
    void loadGlbDirect(gen, PHASE3_VILLAGE_ASSET_PATHS.innGlb, 2, (gltf) => {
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

      // Mount our living animated Cotswold hearth fire squarely in the Inn's empty firebox `[0, 0.62, -3.27]`!
      // Firebox faces `+Z` (into the tea room) -> rotate hearth rig `-Math.PI * 0.5` so front light projects `+Z`!
      const [hx, hy, hz] = ABBEYFORD_VILLAGE_INN.hearthFireAnchorLocal;
      villageInnHearthFire = createAnimatedCottageHearthFire(opts.lowPoly, {
        name: 'VillageInnAnimatedHearthFire',
        position: [hx, hy - 0.12, hz],
        rotationY: -Math.PI * 0.5,
        scale: 1.08,
      });
      scene.add(villageInnHearthFire.group);

      // Warm zero-shadow interior lantern fill lighting across the tea counter & reading nook
      if (!opts.lowPoly) {
        const teaCounterLight = new THREE.PointLight(0xffcc7e, 1.35, 8.5, 1.5);
        teaCounterLight.position.set(-4.2, 2.2, 0.0);
        teaCounterLight.castShadow = false;
        scene.add(teaCounterLight);

        const readingNookLight = new THREE.PointLight(0xffd28e, 1.15, 7.5, 1.5);
        readingNookLight.position.set(3.8, 2.2, 0.4);
        readingNookLight.castShadow = false;
        scene.add(readingNookLight);
      }

      villageInnDoorLeaf = scene.getObjectByName(ABBEYFORD_VILLAGE_INN.door.nodeName) ?? null;
      villageInnDoorOpen01 = 0;
      villageInnDoorTarget01 = 0;
      applyVillageInnDoorAngle();
      villageInnRoot = scene;
      group.add(scene);
      opts.onPropsLoaded?.(true);
    });

    // 5. Phase 3 Abbeyford Village Cluster (`CotswoldVillageCluster.glb` — cottages, barn, open lychgate, dry-stone walls, Priority 2)
    void loadGlbDirect(gen, PHASE3_VILLAGE_ASSET_PATHS.clusterGlb, 2, (gltf) => {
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

    // 6. Phase 3 Abbeyford Village Props (`AbbeyfordVillageProps.glb` — market cross, backed benches, fingerpost, lantern, trough, cart, Priority 2)
    void loadGlbDirect(gen, PHASE3_VILLAGE_ASSET_PATHS.propsGlb, 2, (gltf) => {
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
      if (lanternInst && !opts.lowPoly) {
        const [lx, ly, lz] = ABBEYFORD_VILLAGE_PROPS.lanternPost.lightAnchorLocal;
        const streetLight = new THREE.PointLight(0xffcb78, 1.55, 11.0, 1.6);
        streetLight.position.set(lx, ly, lz);
        streetLight.castShadow = false;
        lanternInst.add(streetLight);
      }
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
      opts.onPropsLoaded?.(true);
    });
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
    villageInnReady: Boolean(villageInnRoot),
    villageInnDoorOpen01,
    villageInnDoorMoving:
      Boolean(villageInnRoot) && Math.abs(villageInnDoorOpen01 - villageInnDoorTarget01) > 1e-4,
    villageClusterMounted: Boolean(villageClusterRoot),
    villagePropsMounted: Boolean(villagePropsRoot),
  });

  const update = (dtSec: number, actorX?: number, actorZ?: number) => {
    const dt = Math.min(0.08, Math.max(0, dtSec));

    // 1. Animate Brook Cottage AND "The Sun & Owl" Village Inn living stone hearth fires!
    if (animatedHearthFire || villageInnHearthFire) {
      hearthClockSec += dt;
      animatedHearthFire?.update(hearthClockSec);
      villageInnHearthFire?.update(hearthClockSec + 1.7);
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
    setVillageInnDoorOpen,
    getVillageInnDoorState,
    getWalkOptions,
    update,
    dispose,
  };
}
