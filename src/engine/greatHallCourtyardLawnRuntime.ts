/**
 * Runtime loader and per-frame GPU renderer for the Abbey Courtyard sculpted 3D mown lawn
 * (`public/assets/models/courtyard/AbbeyLawnGrass.glb`) and its color-matched seamless
 * top-down PBR ground bake (`public/assets/textures/courtyard/abbey_lawn_{albedo,normal,orm}`).
 *
 * Architecture:
 *   • Three opaque, double-sided instanced LOD tiers (`LawnPatchHero`, `LawnPatchMid`, `LawnPatchFar`)
 *     built from a single shared Draco GLB (372 KB) with zero alpha-cutout overdraw and smooth
 *     per-blade vertical retraction beneath the topsoil (`transformed = mix(base, transformed, coverage)`).
 *   • Live world-snapped sliding `GrassContact` RGBA8 `DataTexture` (2.5–3.5 cm/texel) driven by
 *     rabbits (all 4 paws + loafing belly), grounded squirrels, Peacock (feet + train brush),
 *     foraging robins, and Odysseus's boots — 100% WebGL2 & mobile Safari/Android compatible
 *     with exact-zero rest encoding (`127 / 255` -> `0.000000`).
 *   • Tier-aware VRAM budgets (`ultra`, `high`, `balanced`, `lite`): downscales ground textures
 *     on mobile/Fire TV, caps visible instance buffers cleanly, and integrates with Phase 2
 *     courtyard zone streaming (`startLoading()` / `unload()`).
 */

import * as THREE from 'three';
import { getOuterCountrysideY } from './abbeyValleyMath';
import {
  ABBEY_LAWN_GROUND_REPEAT_M,
  COURTYARD_LAWN_PATCH_Y,
  CourtyardLawnContactField,
  LAWN_CONTACT_MAX_DIR,
  buildCourtyardLawnContactPads,
  createAbbeyValleyMeadowLawnScatterStepper,
  getAbbeyLawnQualityConfig,
  scatterInteriorCourtyardLawnPatches,
  type AbbeyLawnPatchTierSpec,
  type AbbeyLawnQualityConfig,
  type AbbeyValleyLawnScatterStepper,
  type LawnContactActorsSnapshot,
  type LawnContactPad,
  type LawnPatchPlacement,
} from './courtyardLawnContactMath';
import type { GraphicsQualityTier } from './fireTvProfile';
import { COURTYARD_SOUTH_WALL_Z } from './greatHallCourtyardMath';
import {
  createSequentialGlbLoaderQueue,
  disposeTextureAndImage,
  type SequentialGlbLoaderQueue,
} from './glbTextureBudget';

export interface AbbeyLawnGroundTextureSet {
  readonly map: THREE.Texture;
  readonly normalMap: THREE.Texture | null;
  readonly ormMap: THREE.Texture | null;
  readonly contactFieldTexture: THREE.DataTexture | null;
  readonly contactFieldRect: THREE.Vector4;
}

export interface GreatHallCourtyardLawnRuntimeOptions {
  readonly modelsBasePath?: string;
  readonly texturesBasePath?: string;
  readonly dracoDecoderPath?: string;
  readonly glbQueue?: SequentialGlbLoaderQueue;
  readonly tier: GraphicsQualityTier;
  readonly maxAnisotropy?: number;
  readonly receiveShadows?: boolean;
  /** Called once the matching seamless PBR ground textures are loaded & VRAM-budgeted. */
  readonly onGroundTexturesReady?: (textures: AbbeyLawnGroundTextureSet) => void;
  /** Called once the 3D `AbbeyLawnGrass.glb` batches are mounted (safe to dispose procedural grass). */
  readonly on3DLawnReady?: () => void;
  /** Called when zone eviction releases the 3D lawn & ground textures. */
  readonly onUnloaded?: () => void;
}

export interface GreatHallCourtyardLawnRuntime {
  readonly group: THREE.Group;
  readonly startLoading: () => void;
  readonly unload: () => void;
  readonly update: (
    timeSec: number,
    dtSec: number,
    camera: THREE.Camera,
    focusWorldXZ: { readonly x: number; readonly z: number },
    actors: LawnContactActorsSnapshot,
    reducedMotion: boolean
  ) => void;
  readonly dispose: () => void;
}

interface SpatialCell {
  readonly cx: number;
  readonly cz: number;
  readonly ids: number[];
  distSq: number;
}

interface LawnTierBatch {
  readonly spec: AbbeyLawnPatchTierSpec;
  readonly batch: THREE.InstancedMesh;
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.MeshStandardMaterial;
  readonly poses: THREE.Matrix4[];
  readonly binMap: Map<string, SpatialCell>;
  readonly cells: SpatialCell[];
  readonly valleyStepper: AbbeyValleyLawnScatterStepper;
  readonly radius: number;
  readonly minSq: number;
  readonly maxSq: number;
  readonly capacity: number;
  readonly lastIndices: Int32Array;
  readonly timeUniform: { value: number };
  readonly windUniform: { value: THREE.Vector2 };
  readonly contactRectUniform: { value: THREE.Vector4 };
}

function downscaleTextureToCap(
  tex: THREE.Texture,
  maxEdge: number,
  isColor: boolean
): THREE.Texture {
  if (typeof document === 'undefined' || maxEdge <= 0) return tex;
  const img = tex.image as { width?: number; height?: number } | undefined;
  const w = img?.width ?? 0;
  const h = img?.height ?? 0;
  if (!(w > maxEdge || h > maxEdge) || w <= 0 || h <= 0) return tex;

  const scale = maxEdge / Math.max(w, h);
  const nw = Math.max(16, Math.round(w * scale));
  const nh = Math.max(16, Math.round(h * scale));
  const canvas = document.createElement('canvas');
  canvas.width = nw;
  canvas.height = nh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return tex;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tex.image as CanvasImageSource, 0, 0, nw, nh);

  // Release original larger HTMLImageElement/ImageBitmap immediately to save RAM
  try {
    const raw = tex.image as { close?: () => void };
    if (typeof raw?.close === 'function') raw.close();
  } catch {
    // Ignore
  }
  tex.image = canvas;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

async function loadConfiguredLawnTexture(
  loader: THREE.TextureLoader,
  url: string,
  maxEdge: number,
  isColor: boolean,
  anisotropy: number
): Promise<THREE.Texture | null> {
  try {
    const tex = await loader.loadAsync(url);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.channel = 0;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.max(1, anisotropy);
    downscaleTextureToCap(tex, maxEdge, isColor);
    return tex;
  } catch {
    return null;
  }
}

function findNamedMesh(root: THREE.Object3D, name: string): THREE.Mesh | null {
  let found: THREE.Mesh | null = null;
  root.traverse((obj) => {
    if (!found && obj instanceof THREE.Mesh && obj.name === name) {
      found = obj;
    }
  });
  return found;
}

function disposeGltfSceneResources(root: THREE.Object3D): void {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) geos.add(obj.geometry);
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of list) {
        if (m) mats.add(m);
      }
    }
  });
  geos.forEach((g) => {
    try {
      g.dispose();
    } catch {
      // Ignore
    }
  });
  mats.forEach((m) => {
    try {
      m.dispose();
    } catch {
      // Ignore
    }
  });
}

const _lawnUpVec = new THREE.Vector3(0, 1, 0);
const _lawnNormVec = new THREE.Vector3();
const _lawnSlopeQuat = new THREE.Quaternion();
const _lawnYawQuat = new THREE.Quaternion();
const _lawnPosVec = new THREE.Vector3();
const _lawnUnitScale = new THREE.Vector3(1, 1, 1);

function appendPlacementsToBatch(
  placements: readonly LawnPatchPlacement[],
  poses: THREE.Matrix4[],
  binMap: Map<string, SpatialCell>,
  cells: SpatialCell[]
): void {
  for (let i = 0; i < placements.length; i++) {
    const p = placements[i];
    const py = p.y ?? COURTYARD_LAWN_PATCH_Y;
    let m: THREE.Matrix4;
    if (p.nx !== undefined && p.ny !== undefined && p.nz !== undefined) {
      _lawnNormVec.set(p.nx, p.ny, p.nz).normalize();
      _lawnSlopeQuat.setFromUnitVectors(_lawnUpVec, _lawnNormVec);
      _lawnYawQuat.setFromAxisAngle(_lawnUpVec, p.yawRad);
      _lawnSlopeQuat.multiply(_lawnYawQuat);
      _lawnPosVec.set(p.x, py, p.z);
      m = new THREE.Matrix4().compose(_lawnPosVec, _lawnSlopeQuat, _lawnUnitScale);
    } else {
      m = new THREE.Matrix4().makeRotationY(p.yawRad).setPosition(p.x, py, p.z);
    }
    const poseIdx = poses.length;
    poses.push(m);
    const bx = Math.floor(p.x * 0.5);
    const bz = Math.floor(p.z * 0.5);
    const key = `${bx},${bz}`;
    let cell = binMap.get(key);
    if (!cell) {
      cell = { cx: bx * 2 + 1, cz: bz * 2 + 1, ids: [], distSq: 0 };
      binMap.set(key, cell);
      cells.push(cell);
    }
    cell.ids.push(poseIdx);
  }
}

function yieldOneAnimationFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function buildTierBatch(
  sourceMesh: THREE.Mesh,
  spec: AbbeyLawnPatchTierSpec,
  groundAlbedo: THREE.Texture | null,
  contactTex: THREE.DataTexture | null,
  contactRect: THREE.Vector4,
  receiveShadows: boolean
): LawnTierBatch | null {
  const interiorPlacements = scatterInteriorCourtyardLawnPatches(
    spec.spacingM,
    spec.edgeMarginM,
    spec.seed
  );
  const valleyStepper = createAbbeyValleyMeadowLawnScatterStepper(
    spec.spacingM,
    spec.edgeMarginM,
    spec.seed
  );
  if (interiorPlacements.length === 0 && valleyStepper.done) return null;

  const poses: THREE.Matrix4[] = [];
  const binMap = new Map<string, SpatialCell>();
  const cells: SpatialCell[] = [];
  appendPlacementsToBatch(interiorPlacements, poses, binMap, cells);

  const geo = sourceMesh.geometry.clone();
  const baseMat = Array.isArray(sourceMesh.material)
    ? sourceMesh.material[0]
    : sourceMesh.material;
  const mat =
    baseMat instanceof THREE.MeshStandardMaterial
      ? baseMat.clone()
      : new THREE.MeshStandardMaterial({
          color: 0xffffff,
          vertexColors: true,
          roughness: 0.89,
          metalness: 0.0,
          side: THREE.DoubleSide,
        });
  mat.vertexColors = true;
  mat.side = THREE.DoubleSide;
  mat.roughness = 0.89;
  mat.metalness = 0.0;
  mat.alphaTest = 0;
  mat.transparent = false;

  const timeUniform = { value: 0 };
  const windUniform = { value: new THREE.Vector2(0.008, 0.004) };
  const contactRectUniform = { value: contactRect };
  const hasContact = contactTex !== null;
  const hasAlbedo = groundAlbedo !== null;

  const repeatInv = (1 / ABBEY_LAWN_GROUND_REPEAT_M).toFixed(6);
  const maxDirLit = LAWN_CONTACT_MAX_DIR.toFixed(4);

  mat.customProgramCacheKey = () =>
    `abbey-lawn-r187-v1-${hasContact ? 1 : 0}-${hasAlbedo ? 1 : 0}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.lawnBand = {
      value: new THREE.Vector4(spec.band[0], spec.band[1], spec.band[2], spec.band[3]),
    };
    shader.uniforms.lawnTime = timeUniform;
    shader.uniforms.lawnWind = windUniform;
    if (groundAlbedo) {
      shader.uniforms.lawnAlbedo = { value: groundAlbedo };
    }
    if (contactTex) {
      shader.uniforms.lawnField = { value: contactTex };
      shader.uniforms.lawnRect = contactRectUniform;
    }

    const vertDecl = /* glsl */ `
#ifndef USE_UV1
  attribute vec2 uv1;
#endif
#ifndef USE_UV2
  attribute vec2 uv2;
#endif
uniform vec4 lawnBand;
uniform float lawnTime;
uniform vec2 lawnWind;
varying vec4 vLawn;
${hasAlbedo ? 'uniform sampler2D lawnAlbedo;' : ''}
${hasContact ? 'uniform sampler2D lawnField;\nuniform vec4 lawnRect;' : ''}
`;

    // Sample contact field & blade world root once right after beginnormal_vertex so flattened
    // grass normals tilt naturally upward toward the sky AND reuse the sample in begin_vertex!
    shader.vertexShader =
      vertDecl +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          /* glsl */ `
#include <beginnormal_vertex>
vec3 lawnBase = vec3(uv1.x, -0.003, uv1.y);
#ifdef USE_INSTANCING
  vec2 lawnWorldRoot = (modelMatrix * instanceMatrix * vec4(lawnBase, 1.0)).xz;
#else
  vec2 lawnWorldRoot = (modelMatrix * vec4(lawnBase, 1.0)).xz;
#endif
float lawnDist = distance(lawnWorldRoot, cameraPosition.xz);
vec2 lawnBandW = lawnBand.yw - lawnBand.xz;
vec2 lawnStart = lawnBand.xz + lawnBandW * 0.66 * uv2.y;
vec2 lawnGate = smoothstep(lawnStart, lawnStart + lawnBandW * 0.34, vec2(lawnDist));
float lawnCoverage = lawnGate.x * (1.0 - lawnGate.y);

float lawnPressure = 0.0;
vec2 lawnBendXZ = vec2(0.0);
float lawnContactAO = 0.0;
${
  hasContact
    ? /* glsl */ `
vec2 lawnFieldUV = (lawnWorldRoot - lawnRect.xy) / lawnRect.zw;
if (all(greaterThanEqual(lawnFieldUV, vec2(0.0))) && all(lessThanEqual(lawnFieldUV, vec2(1.0)))) {
  vec4 lawnFieldSample = textureLod(lawnField, lawnFieldUV, 0.0);
  lawnPressure = clamp(lawnFieldSample.r, 0.0, 1.0);
  lawnBendXZ = (lawnFieldSample.gb * (255.0 / 127.0) - 1.0) * ${maxDirLit};
  lawnContactAO = clamp(lawnFieldSample.a, 0.0, 1.0);
}
`
    : ''
}
// Pressed blades flatten toward horizontal, catching warm late-afternoon sky sheen naturally
objectNormal = normalize(mix(objectNormal, vec3(0.0, 1.0, 0.0), 0.78 * uv.y * lawnPressure));
`
        )
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
#include <begin_vertex>
vLawn = vec4(uv, lawnDist, lawnContactAO);
${
  hasAlbedo
    ? /* glsl */ `
#if defined( USE_COLOR_ALPHA ) || defined( USE_COLOR )
  float lawnFarMix = smoothstep(0.95, 4.7, lawnDist);
  vec3 lawnTurf = textureLod(lawnAlbedo, lawnWorldRoot * vec2(1.0, -1.0) * ${repeatInv}, 2.0).rgb;
  vColor.rgb = mix(vColor.rgb, lawnTurf, lawnFarMix * 0.64);
#endif
`
    : ''
}
float lawnV = uv.y;
vec2 lawnBreeze = lawnWind * (0.7 + 0.3 * sin(6.283185 * uv2.y + 2.4 * lawnTime + dot(lawnWorldRoot, vec2(2.0, 1.3))));
vec2 lawnMoveXZ = lawnV * lawnV * (0.60 * uv2.x * lawnBendXZ + (1.0 - lawnPressure) * lawnBreeze);
vec3 lawnDelta = vec3(lawnMoveXZ.x, -0.88 * uv2.x * lawnV * lawnPressure, lawnMoveXZ.y);
#ifdef USE_INSTANCING
  transformed += transpose(mat3(instanceMatrix)) * lawnDelta;
#else
  transformed += lawnDelta;
#endif
// Retract entire blade smoothly beneath the topsoil as a unit (zero alpha, zero dithering!)
transformed = mix(lawnBase, transformed, lawnCoverage);
`
        );

    // Fragment shader: macro rib/edge light sculpting, subtle contact belly shadow, and
    // upward skylight normal preservation on back-facing leaf triangles (zero black grass!).
    shader.fragmentShader =
      'varying vec4 vLawn;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
#include <color_fragment>
float lawnCenter = 1.0 - smoothstep(0.0, 0.19, abs(vLawn.x - 0.5));
float lawnEdge = smoothstep(0.30, 0.50, abs(vLawn.x - 0.5));
float lawnMacro = 1.0 - smoothstep(0.25, 1.45, vLawn.z);
float lawnRootLight = 0.62 + 0.38 * smoothstep(0.18, 0.74, vLawn.y);
diffuseColor.rgb *= mix(1.0, lawnRootLight * (1.0 + lawnCenter * 0.09 + lawnEdge * 0.12), lawnMacro);
diffuseColor.rgb *= mix(1.0, 0.56, vLawn.w * (1.0 - 0.32 * vLawn.y));
`
        )
        .replace(
          '#include <normal_fragment_begin>',
          /* glsl */ `
#include <normal_fragment_begin>
#ifdef DOUBLE_SIDED
normal *= faceDirection;
normal = normalize(mix(normal, viewMatrix[1].xyz, 0.58 * smoothstep(0.8, 4.8, vLawn.z)));
#endif
`
        );
  };

  const radius =
    typeof sourceMesh.userData?.radius === 'number' && Number.isFinite(sourceMesh.userData.radius)
      ? sourceMesh.userData.radius
      : spec.meshName === 'LawnPatchHero'
        ? 0.28
        : spec.meshName === 'LawnPatchMid'
          ? 0.45
          : 0.65;

  const capacity = Math.max(1, spec.maxVisibleInstances);
  const batch = new THREE.InstancedMesh(geo, mat, capacity);
  batch.name = `${spec.meshName}Instances`;
  batch.count = 0;
  batch.frustumCulled = false;
  batch.receiveShadow = receiveShadows;
  batch.castShadow = false;
  batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const boundR = radius + 0.04;
  const minR = Math.max(0, spec.band[0] - boundR);
  const maxR = spec.band[3] + boundR;

  return {
    spec,
    batch,
    geometry: geo,
    material: mat,
    poses,
    binMap,
    cells,
    valleyStepper,
    radius: boundR,
    minSq: minR * minR,
    maxSq: maxR * maxR,
    capacity,
    lastIndices: new Int32Array(capacity).fill(-1),
    timeUniform,
    windUniform,
    contactRectUniform,
  };
}

export function createGreatHallCourtyardLawnRuntime(
  opts: GreatHallCourtyardLawnRuntimeOptions
): GreatHallCourtyardLawnRuntime {
  const group = new THREE.Group();
  group.name = 'AbbeyCourtyardMownLawnRuntime';

  const config: AbbeyLawnQualityConfig = getAbbeyLawnQualityConfig(opts.tier);
  const modelsBase = (opts.modelsBasePath ?? './assets/models/courtyard/').replace(/\/?$/, '/');
  const texturesBase = (opts.texturesBasePath ?? './assets/textures/courtyard/').replace(/\/?$/, '/');
  const anisotropy = Math.max(1, opts.maxAnisotropy ?? 4);
  const receiveShadows = opts.receiveShadows ?? true;

  const ownsQueue = !opts.glbQueue;
  const glbQueue =
    opts.glbQueue ??
    createSequentialGlbLoaderQueue({
      dracoDecoderPath: opts.dracoDecoderPath ?? './draco/',
      yieldBetweenLoads: true,
    });

  const texLoader = new THREE.TextureLoader();

  // Persistent sliding local GrassContact field (allocated only when 3D blades + contact enabled)
  const contactField =
    config.enable3DBlades && config.contactGridSize > 0
      ? new CourtyardLawnContactField(config.contactGridSize, config.contactSpanM)
      : null;
  let contactTex: THREE.DataTexture | null = null;
  const contactRect = new THREE.Vector4(0, 0, Math.max(1, config.contactSpanM), Math.max(1, config.contactSpanM));
  if (contactField) {
    contactTex = new THREE.DataTexture(
      contactField.rgba,
      contactField.size,
      contactField.size,
      THREE.RGBAFormat,
      THREE.UnsignedByteType
    );
    contactTex.colorSpace = THREE.NoColorSpace;
    contactTex.magFilter = THREE.LinearFilter;
    contactTex.minFilter = THREE.LinearFilter;
    contactTex.generateMipmaps = false;
    contactTex.wrapS = THREE.ClampToEdgeWrapping;
    contactTex.wrapT = THREE.ClampToEdgeWrapping;
    contactTex.flipY = false;
    contactTex.needsUpdate = true;
  }

  let groundAlbedoTex: THREE.Texture | null = null;
  let groundNormalTex: THREE.Texture | null = null;
  let groundOrmTex: THREE.Texture | null = null;
  let batches: LawnTierBatch[] = [];

  let loadingStarted = false;
  let loadGen = 0;
  let disposed = false;

  // Reusable per-frame scratch objects (zero per-frame heap allocations)
  const _frustum = new THREE.Frustum();
  const _projView = new THREE.Matrix4();
  const _eye = new THREE.Vector3();
  const _fwd = new THREE.Vector3();
  const _lastEye = new THREE.Vector3(Infinity, Infinity, Infinity);
  const _lastFwd = new THREE.Vector3(0, 0, 0);
  const _sphere = new THREE.Sphere();
  const _contactPads: LawnContactPad[] = [];
  const _visibleCells: SpatialCell[] = [];
  let forceCull = true;

  const releaseLoadedResources = () => {
    loadGen++;
    loadingStarted = false;
    forceCull = true;
    _lastEye.set(Infinity, Infinity, Infinity);
    for (let i = 0; i < batches.length; i++) {
      const b = batches[i];
      b.batch.removeFromParent();
      try {
        b.batch.dispose();
      } catch {
        // Ignore
      }
      try {
        b.geometry.dispose();
      } catch {
        // Ignore
      }
      try {
        b.material.dispose();
      } catch {
        // Ignore
      }
    }
    batches = [];
    group.clear();

    if (groundAlbedoTex) {
      disposeTextureAndImage(groundAlbedoTex);
      groundAlbedoTex = null;
    }
    if (groundNormalTex) {
      disposeTextureAndImage(groundNormalTex);
      groundNormalTex = null;
    }
    if (groundOrmTex) {
      disposeTextureAndImage(groundOrmTex);
      groundOrmTex = null;
    }
    if (contactField) {
      contactField.resetToRest();
      if (contactTex) contactTex.needsUpdate = true;
    }
  };

  const startLoading = () => {
    if (disposed || loadingStarted) return;
    loadingStarted = true;
    const gen = ++loadGen;

    void (async () => {
      // 1. Load seamless tileable PBR ground textures matched to `AbbeyLawnGrass.glb`
      const albedo = await loadConfiguredLawnTexture(
        texLoader,
        `${texturesBase}abbey_lawn_albedo.jpg`,
        config.groundAlbedoCap,
        true,
        anisotropy
      );
      if (disposed || gen !== loadGen) {
        if (albedo) disposeTextureAndImage(albedo);
        return;
      }

      let normal: THREE.Texture | null = null;
      let orm: THREE.Texture | null = null;
      if (config.groundDetailCap > 0) {
        const [loadedNormal, loadedOrm] = await Promise.all([
          loadConfiguredLawnTexture(
            texLoader,
            `${texturesBase}abbey_lawn_normal.png`,
            config.groundDetailCap,
            false,
            anisotropy
          ),
          loadConfiguredLawnTexture(
            texLoader,
            `${texturesBase}abbey_lawn_orm.jpg`,
            config.groundDetailCap,
            false,
            anisotropy
          ),
        ]);
        if (disposed || gen !== loadGen) {
          if (albedo) disposeTextureAndImage(albedo);
          if (loadedNormal) disposeTextureAndImage(loadedNormal);
          if (loadedOrm) disposeTextureAndImage(loadedOrm);
          return;
        }
        normal = loadedNormal;
        orm = loadedOrm;
      }

      groundAlbedoTex = albedo;
      groundNormalTex = normal;
      groundOrmTex = orm;

      if (albedo) {
        opts.onGroundTexturesReady?.({
          map: albedo,
          normalMap: normal,
          ormMap: orm,
          contactFieldTexture: contactTex,
          contactFieldRect: contactRect,
        });
      }

      if (!config.enable3DBlades || config.tiers.length === 0) {
        return;
      }

      // 2. Load Draco-compressed `AbbeyLawnGrass.glb` sequentially through shared queue (priority 4)
      const gltf = await glbQueue.load(`${modelsBase}AbbeyLawnGrass.glb`, 2);
      if (disposed || gen !== loadGen) {
        if (gltf) disposeGltfSceneResources(gltf.scene);
        return;
      }
      if (!gltf) return;

      const built: LawnTierBatch[] = [];
      for (let i = 0; i < config.tiers.length; i++) {
        if (i > 0) {
          await yieldOneAnimationFrame();
          if (disposed || gen !== loadGen) break;
        }
        const spec = config.tiers[i];
        const srcMesh = findNamedMesh(gltf.scene, spec.meshName);
        if (!srcMesh) continue;
        const tierBatch = buildTierBatch(
          srcMesh,
          spec,
          groundAlbedoTex,
          contactTex,
          contactRect,
          receiveShadows
        );
        if (tierBatch) {
          group.add(tierBatch.batch);
          built.push(tierBatch);
        }
      }

      disposeGltfSceneResources(gltf.scene);

      if (disposed || gen !== loadGen) {
        for (const b of built) {
          b.batch.removeFromParent();
          b.batch.dispose();
          b.geometry.dispose();
          b.material.dispose();
        }
        return;
      }

      batches = built;
      forceCull = true;
      if (batches.length > 0) {
        opts.on3DLawnReady?.();
      }
    })();
  };

  const _valleyChunkScratch: LawnPatchPlacement[] = [];

  const update = (
    timeSec: number,
    dtSec: number,
    camera: THREE.Camera,
    focusWorldXZ: { readonly x: number; readonly z: number },
    actors: LawnContactActorsSnapshot,
    reducedMotion: boolean
  ) => {
    if (disposed) return;

    camera.updateWorldMatrix(true, false);
    _eye.setFromMatrixPosition(camera.matrixWorld);

    // 1. Step live GrassContact field (skip when camera is high aerial > 6.5m above local ground where Hero blades retract)
    if (contactField && contactTex) {
      const eyeGroundY =
        _eye.z > COURTYARD_SOUTH_WALL_Z ? getOuterCountrysideY(_eye.x, _eye.z) : 0;
      if (_eye.y - eyeGroundY < 6.5) {
        // Center contact window on the focused target when close, otherwise blend toward camera look-ahead
        const distFocus = Math.hypot(focusWorldXZ.x - _eye.x, focusWorldXZ.z - _eye.z);
        const cx = distFocus <= config.contactSpanM * 0.45 ? focusWorldXZ.x : _eye.x;
        const cz = distFocus <= config.contactSpanM * 0.45 ? focusWorldXZ.z : _eye.z;
        buildCourtyardLawnContactPads(actors, _contactPads);
        const stepDt = reducedMotion ? 0 : Math.min(0.1, Math.max(0, dtSec));
        contactField.step(cx, cz, _contactPads, stepDt);
        contactRect.set(contactField.minX, contactField.minZ, contactField.spanM, contactField.spanM);
        if (contactField.isDirty) {
          contactTex.needsUpdate = true;
          contactField.clearDirty();
        }
      } else if (contactField.activeCellCount > 0) {
        contactField.resetToRest();
        contactTex.needsUpdate = true;
        contactField.clearDirty();
      }
    }

    if (batches.length === 0) return;

    // 1B. Lazily stream Abbey Valley & Abbeyford Village 3D lawn patches in <= 3.2 ms slices once
    // Odysseus or the camera approaches the South Gate (`z > 20`), eliminating the courtyard door-open freeze!
    if (focusWorldXZ.z > 20 || _eye.z > 20) {
      const sliceStartMs = typeof performance !== 'undefined' ? performance.now() : 0;
      const frameBudgetMs = 3.2;
      for (let bi = 0; bi < batches.length; bi++) {
        const b = batches[bi];
        if (b.valleyStepper.done) continue;
        const elapsed =
          typeof performance !== 'undefined' ? performance.now() - sliceStartMs : 0;
        const remaining = frameBudgetMs - elapsed;
        if (remaining <= 0.25 && bi > 0) break;
        _valleyChunkScratch.length = 0;
        const added = b.valleyStepper.stepRows(
          _valleyChunkScratch,
          48,
          Math.max(0.6, remaining)
        );
        if (added > 0) {
          appendPlacementsToBatch(_valleyChunkScratch, b.poses, b.binMap, b.cells);
          forceCull = true;
        }
      }
      _valleyChunkScratch.length = 0;
    }

    // 2. Gentle late-afternoon English courtyard breeze (suppressed smoothly under contact pressure in GLSL)
    const t = reducedMotion ? 0 : timeSec;
    const breezeX = reducedMotion ? 0 : 0.0075 + 0.0038 * Math.sin(t * 0.52);
    const breezeZ = reducedMotion ? 0 : 0.0042 + 0.0028 * Math.cos(t * 0.39 + 1.1);

    for (let i = 0; i < batches.length; i++) {
      batches[i].timeUniform.value = t;
      batches[i].windUniform.value.set(breezeX, breezeZ);
    }

    // 3. Re-cull visible Hero/Mid/Far instances only when camera moved or rotated meaningfully
    camera.getWorldDirection(_fwd);
    const movedSq = _eye.distanceToSquared(_lastEye);
    const fwdDot = _fwd.dot(_lastFwd);
    if (!forceCull && movedSq < 0.0012 && fwdDot > 0.99985) {
      return;
    }
    forceCull = false;
    _lastEye.copy(_eye);
    _lastFwd.copy(_fwd);

    _projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projView);

    const eyeX = _eye.x;
    const eyeZ = _eye.z;

    for (let bi = 0; bi < batches.length; bi++) {
      const b = batches[bi];
      _sphere.radius = b.radius;
      const center = _sphere.center;
      const cells = b.cells;
      const maxSq = b.maxSq;
      const minSq = b.minSq;
      const poses = b.poses;
      const cap = b.capacity;

      // Coarse 2 m spatial bin filter, sorted closest-first so near blades always win capacity
      _visibleCells.length = 0;
      for (let ci = 0; ci < cells.length; ci++) {
        const cell = cells[ci];
        const dx = Math.max(0, Math.abs(cell.cx - eyeX) - 1.0);
        const dz = Math.max(0, Math.abs(cell.cz - eyeZ) - 1.0);
        const dSq = dx * dx + dz * dz;
        if (dSq > maxSq) continue;
        cell.distSq = dSq;
        _visibleCells.push(cell);
      }
      if (_visibleCells.length > 1) {
        _visibleCells.sort((a, c) => a.distSq - c.distSq);
      }

      let count = 0;
      let changed = false;
      const last = b.lastIndices;

      outer: for (let ci = 0; ci < _visibleCells.length; ci++) {
        const ids = _visibleCells[ci].ids;
        for (let k = 0; k < ids.length; k++) {
          const idx = ids[k];
          const pose = poses[idx];
          const e = pose.elements;
          const px = e[12];
          const py = e[13];
          const pz = e[14];
          const d2 = (px - eyeX) * (px - eyeX) + (pz - eyeZ) * (pz - eyeZ);
          if (d2 < minSq || d2 > maxSq) continue;
          center.set(px, py, pz);
          if (!_frustum.intersectsSphere(_sphere)) continue;

          if (last[count] !== idx) {
            last[count] = idx;
            b.batch.setMatrixAt(count, pose);
            changed = true;
          }
          count++;
          if (count >= cap) break outer;
        }
      }

      b.batch.count = count;
      if (changed && count > 0) {
        b.batch.instanceMatrix.clearUpdateRanges();
        b.batch.instanceMatrix.addUpdateRange(0, count * 16);
        b.batch.instanceMatrix.needsUpdate = true;
      }
    }
  };

  return {
    group,
    startLoading,
    unload: () => {
      if (disposed) return;
      releaseLoadedResources();
      opts.onUnloaded?.();
    },
    update,
    dispose: () => {
      disposed = true;
      releaseLoadedResources();
      if (contactTex) {
        contactTex.dispose();
        contactTex = null;
      }
      if (ownsQueue) glbQueue.dispose();
    },
  };
}
