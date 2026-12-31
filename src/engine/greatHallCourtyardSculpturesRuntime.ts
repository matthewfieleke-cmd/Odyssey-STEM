/**
 * GPU-Instanced Museum-Grade Abbey Courtyard Flora & Gothic Stonework Runtime:
 *   • `WallIvy.glb`        (`WallIvyMesh`, 960 5-lobed leaves draping UP & OVER the Y = 3.73m stone coping!)
 *   • `BoxwoodHedge.glb`   (`BoxwoodHedgeMesh`, 2.00m organic hand-sheared boxwood parterre borders)
 *   • `EnglishFlowers.glb` (`EnglishRoseCluster`, `EnglishLavenderCluster`, `FoxgloveDelphiniumCluster`)
 *   • `AbbeyShrubs.glb`    (`EnglishHydrangeaBush`, `EnglishLaurelShrub`, `WoodlandFernCluster`)
 *   • `GothicPinnacle.glb` (`GothicPinnacleMesh`, pierced 4-arch tabernacle + 8 crocketed ridges + spout)
 *
 * All 9 sculpted meshes render in just 9 GPU `InstancedMesh` draw calls on Desktop & Mobile/iPad (`!lowPoly`),
 * while Fire TV (`lowPoly`) gracefully retains the ultra-lean procedural fallbacks with zero GLB overhead.
 */

import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  applyGlbTextureBudget,
  createSequentialGlbLoaderQueue,
  disposeTextureAndImage,
  type SequentialGlbLoaderQueue,
} from './glbTextureBudget';
import {
  COURTYARD_NORTH_WALL_Z,
  COURTYARD_PARTERRE_BEDS,
  COURTYARD_SOUTH_WALL_Z,
  COURTYARD_TREES,
  COURTYARD_WALL_HALF_X,
  type CourtyardParterreBedSpec,
} from './greatHallCourtyardMath';
import {
  ABBEY_VALLEY_BRIDGE,
  ABBEY_VALLEY_FORK,
  getOuterCountrysideY,
  getOuterMeadowBrookZ,
  getSouthLaneCenterX,
  isInsideBrookCottageFootprint,
  isNearCottageFootpath,
  worldToAbbeyBridgeLocal,
} from './abbeyValleyMath';
import { EXTERIOR_PINNACLE_PLACEMENTS } from './greatHallExteriorGeometry';
import {
  COURTYARD_RABBIT_MEADOW_CLUSTERS,
  type RabbitMeadowFloraKind,
} from './greatHallWildlifeMath';
import { SOUTH_GATE_SPEC } from './southGateKeyMath';

export interface GreatHallCourtyardSculpturesOptions {
  readonly modelsBasePath: string;
  readonly dracoDecoderPath?: string;
  readonly glbQueue?: SequentialGlbLoaderQueue;
  readonly lowPoly: boolean;
  readonly isMobile: boolean;
  readonly maxAnisotropy: number;
  readonly colorTexCap?: number;
  readonly detailTexCap?: number;
  readonly disableMipmaps?: boolean;
  readonly onIvyReady?: () => void;
  readonly onHedgesReady?: () => void;
  readonly onFlowersReady?: () => void;
  readonly onShrubsReady?: () => void;
  readonly onPinnaclesReady?: () => void;
}

export interface GreatHallCourtyardSculpturesRuntime {
  readonly group: THREE.Group;
  readonly startLoading: () => void;
  readonly unload: () => void;
  /** Hides the sealed `CotswoldStoneBarn` proxy once walkable `CotswoldBrookCottage.glb` mounts. */
  readonly setHeroCottageLoaded: (loaded: boolean) => void;
  /** Hides the exterior-only `CotswoldStoneBridge` proxy once walkable `WalkableCotswoldBridge.glb` mounts. */
  readonly setHeroBridgeLoaded: (loaded: boolean) => void;
  readonly update: (timeSec: number, reducedMotion: boolean) => void;
  readonly dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = (seed | 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Exact gently domed garden loam mound height matching `greatHallCourtyardGeometry.ts` 1-to-1. */
function getParterreMoundY(bed: CourtyardParterreBedSpec, x: number, z: number): number {
  const cx = (bed.minX + bed.maxX) * 0.5;
  const cz = (bed.minZ + bed.maxZ) * 0.5;
  const halfW = Math.max(0.5, (bed.maxX - bed.minX) * 0.5 - 0.24);
  const halfD = Math.max(0.5, (bed.maxZ - bed.minZ) * 0.5 - 0.24);
  const nx = Math.min(1, Math.abs(x - cx) / halfW);
  const nz = Math.min(1, Math.abs(z - cz) / halfD);
  const dome = Math.cos(nx * Math.PI * 0.5) * Math.cos(nz * Math.PI * 0.5);
  return 0.14 + Math.max(0, dome) * 0.14;
}

function configureStandardMaterial(
  rawMat: THREE.Material | THREE.Material[],
  opts: {
    alphaTest: number;
    doubleSided: boolean;
    maxAnisotropy: number;
    fallbackColor: number;
    roughnessBoost?: number;
  }
): THREE.MeshStandardMaterial {
  const src = Array.isArray(rawMat) ? rawMat[0] : rawMat;
  const mat =
    src instanceof THREE.MeshStandardMaterial
      ? src.clone()
      : new THREE.MeshStandardMaterial({
          color: opts.fallbackColor,
          roughness: 0.78,
          metalness: 0.0,
        });

  mat.metalness = 0.0;
  if (opts.roughnessBoost !== undefined) {
    mat.roughness = Math.min(0.95, Math.max(0.35, mat.roughness * opts.roughnessBoost));
  }
  mat.transparent = false;
  mat.alphaTest = opts.alphaTest;
  mat.side = opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide;

  const aniso = Math.min(8, opts.maxAnisotropy);
  if (mat.map) {
    mat.map.colorSpace = THREE.SRGBColorSpace;
    mat.map.anisotropy = aniso;
    mat.map.needsUpdate = true;
  }
  if (mat.normalMap) {
    mat.normalMap.anisotropy = aniso;
    mat.normalMap.needsUpdate = true;
  }
  if (mat.roughnessMap) {
    mat.roughnessMap.anisotropy = aniso;
    mat.roughnessMap.needsUpdate = true;
  }
  // CRITICAL: `uv1` stores wind weight/phase on botanical GLBs — lock `aoMap` strictly to UV channel 0!
  if (mat.aoMap) {
    mat.aoMap.channel = 0;
    mat.aoMap.anisotropy = aniso;
    mat.aoMap.needsUpdate = true;
  }
  return mat;
}

/**
 * Independent per-leaf / per-stem breeze shader driven by baked `TEXCOORD_1` (`uv1`):
 *   • `uv1.x`: attachment-to-tip wind weight (`0` anchored -> `1` free tip)
 *   • `uv1.y`: randomized per-leaf / per-stem phase `[0..1]` so leaves flutter independently
 *              instead of swaying rigidly as one sheet!
 */
function attachIndependentPlantWindShader(
  mat: THREE.MeshStandardMaterial,
  windTimeUniform: { value: number },
  primaryAmp: number,
  flutterAmp: number,
  cacheTag: string
): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSculptWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
#ifndef USE_UV1
attribute vec2 uv1;
#endif
uniform float uSculptWindTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float instSeed = instanceMatrix[3][0] * 0.43 + instanceMatrix[3][2] * 0.37;
        #else
          float instSeed = 0.0;
        #endif
        float tipW = clamp(uv1.x, 0.0, 1.0);
        float leafPhase = uv1.y * 6.2831853 + instSeed;
        float sway = sin(uSculptWindTime * 1.55 + instSeed + uv1.y * 1.65) * 0.65
                   + sin(uSculptWindTime * 0.72 + instSeed * 0.5) * 0.35;
        float flutterA = sin(uSculptWindTime * 3.75 + leafPhase);
        float flutterB = cos(uSculptWindTime * 5.15 - leafPhase * 1.37);
        float pAmp = ${primaryAmp.toFixed(4)} * tipW;
        float fAmp = ${flutterAmp.toFixed(4)} * tipW;
        transformed.x += sway * pAmp + flutterA * fAmp;
        transformed.z += cos(uSculptWindTime * 1.28 + leafPhase * 0.65) * pAmp * 0.75 + flutterB * fAmp * 0.85;
        transformed.y += (flutterA * 0.55 - flutterB * 0.45) * fAmp * 0.45;`
      );
  };
  mat.customProgramCacheKey = () => `abbey-sculpt-wind-${cacheTag}`;
}

function buildMaskedDepthMaterial(mat: THREE.MeshStandardMaterial): THREE.MeshDepthMaterial {
  return new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: mat.map ?? null,
    alphaTest: mat.alphaTest,
  });
}

function extractFirstMesh(gltf: GLTF): THREE.Mesh | null {
  let found: THREE.Mesh | null = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((obj) => {
    if (!found && obj instanceof THREE.Mesh) {
      found = obj;
    }
  });
  return found;
}

function extractMeshUnderNode(gltf: GLTF, nameFragment: string): THREE.Mesh | null {
  const needle = nameFragment.toLowerCase();
  let found: THREE.Mesh | null = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((obj) => {
    if (found) return;
    if (obj instanceof THREE.Mesh) {
      const parentName = obj.parent?.name ?? '';
      if (obj.name.toLowerCase().includes(needle) || parentName.toLowerCase().includes(needle)) {
        found = obj;
      }
    }
  });
  return found;
}

function cloneBakedGeometry(mesh: THREE.Mesh): THREE.BufferGeometry {
  const geo = mesh.geometry.clone();
  if (!mesh.matrixWorld.equals(new THREE.Matrix4())) {
    geo.applyMatrix4(mesh.matrixWorld);
  }
  return geo;
}

/**
 * Generates wall-bay-aligned over-the-coping `WallIvy.glb` transforms around all 4 abbey perimeter walls:
 *   • Origin sits strictly at `Y = 3.73m` on the inner stone coping corner (`0.12m` overhang inside wall face)
 *   • Local `+Z` points inward into the courtyard so woody branches run `0.78m` back over the stone coping!
 *   • Cleanly avoids every `7.4m`-spaced abbey wall stone buttress pier!
 */
function buildWallIvyMatrices(isMobile: boolean): THREE.Matrix4[] {
  const rand = seededRand(4157);
  const dummy = new THREE.Object3D();
  const out: THREE.Matrix4[] = [];

  const TOP_COPING_Y = 3.73;
  const HX_INNER = COURTYARD_WALL_HALF_X - 0.12; // 20.88m inner coping face
  const NZ_INNER = COURTYARD_NORTH_WALL_Z + 0.12; // -46.38m
  const SZ_INNER = COURTYARD_SOUTH_WALL_Z - 0.12; // +38.88m

  // Clear bay centers between `7.4m`-spaced West/East abbey wall piers (starting at `NZ + 2.0 = -44.5m`)
  // Bays: [-40.8, -33.4, -26.0, -18.6, -11.2, -3.8, +3.6, +11.0, +18.4, +25.8, +33.2]
  const flankBayZs = [-40.8, -33.4, -26.0, -18.6, -11.2, -3.8, 3.6, 11.0, 18.4, 25.8, 33.2];
  const activeFlankBays = isMobile
    ? [3.6, 11.0, 18.4, 25.8, 33.2, -11.2, -26.0] // Hero courtyard + flank walk bays on mobile
    : flankBayZs;

  for (const bz of activeFlankBays) {
    // West Abbey Wall (`+Z` local -> `+X` into courtyard)
    const wJitter = (rand() - 0.5) * 1.6;
    dummy.position.set(-HX_INNER, TOP_COPING_Y, bz + wJitter);
    dummy.rotation.set(0, Math.PI * 0.5, 0);
    dummy.scale.set(0.92 + rand() * 0.28, 0.86 + rand() * 0.26, 1.0);
    dummy.updateMatrix();
    out.push(dummy.matrix.clone());

    // East Abbey Wall (`+Z` local -> `-X` into courtyard)
    const eJitter = (rand() - 0.5) * 1.6;
    dummy.position.set(HX_INNER, TOP_COPING_Y, bz + eJitter);
    dummy.rotation.set(0, -Math.PI * 0.5, 0);
    dummy.scale.set(0.92 + rand() * 0.28, 0.86 + rand() * 0.26, 1.0);
    dummy.updateMatrix();
    out.push(dummy.matrix.clone());
  }

  // South Courtyard Wall clear bays between gate pier (`±3.66m`), piers (`±9.5m`, `±15.8m`), and corners (`±21.0m`)
  const southXs = isMobile ? [-12.65, -6.6, 6.6, 12.65] : [-18.5, -12.65, -6.6, 6.6, 12.65, 18.5];
  for (const sx of southXs) {
    dummy.position.set(sx + (rand() - 0.5) * 0.7, TOP_COPING_Y, SZ_INNER);
    dummy.rotation.set(0, Math.PI, 0);
    dummy.scale.set(0.90 + rand() * 0.24, 0.86 + rand() * 0.24, 1.0);
    dummy.updateMatrix();
    out.push(dummy.matrix.clone());
  }

  // North Apse Orchard Wall clear bays strictly between `7.5m`-spaced piers (`-15, -7.5, 0, +7.5, +15`)
  const northXs = isMobile
    ? [-11.25, -3.75, 3.75, 11.25]
    : [-18.0, -11.25, -3.75, 3.75, 11.25, 18.0];
  for (const nx of northXs) {
    dummy.position.set(nx + (rand() - 0.5) * 0.9, TOP_COPING_Y, NZ_INNER);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(0.92 + rand() * 0.24, 0.85 + rand() * 0.25, 1.0);
    dummy.updateMatrix();
    out.push(dummy.matrix.clone());
  }

  return out;
}

/**
 * Generates exact modular `BoxwoodHedge.glb` transforms framing all 4 English parterre beds
 * (`2.00m` base length along X, `0.58m` width along Z, `0.62m` height, seamless 90° miter corners!).
 */
function buildBoxwoodHedgeMatrices(): THREE.Matrix4[] {
  const dummy = new THREE.Object3D();
  const out: THREE.Matrix4[] = [];
  const HEDGE_BASE_LEN = 2.0;
  const HEDGE_HALF_W = 0.29;
  const KERB_OFFSET = 0.22 + 0.04 + HEDGE_HALF_W; // 0.55m from outer kerb edge to hedge centerline
  const BASE_Y = 0.14; // Grounded cleanly in the mounded dark soil rim right inside the 0.24m limestone kerb

  let segIdx = 0;
  for (const bed of COURTYARD_PARTERRE_BEDS) {
    const cx0 = bed.minX + KERB_OFFSET;
    const cx1 = bed.maxX - KERB_OFFSET;
    const cz0 = bed.minZ + KERB_OFFSET;
    const cz1 = bed.maxZ - KERB_OFFSET;

    // 1. North & South horizontal runs (spanning corner-to-corner including corner width `±0.29m`)
    const runStartX = cx0 - HEDGE_HALF_W;
    const runEndX = cx1 + HEDGE_HALF_W;
    const totalLenX = runEndX - runStartX;
    const countX = Math.max(2, Math.round(totalLenX / HEDGE_BASE_LEN));
    const stepX = totalLenX / countX;
    const scaleX = stepX / HEDGE_BASE_LEN;

    for (const hz of [cz0, cz1]) {
      for (let i = 0; i < countX; i++) {
        const mx = runStartX + (i + 0.5) * stepX;
        dummy.position.set(mx, BASE_Y, hz);
        // Alternate 0 / PI flip so adjoining segments read organically varied
        dummy.rotation.set(0, (segIdx++ % 2 === 0 ? 0 : Math.PI), 0);
        dummy.scale.set(scaleX, 1.0, 1.0);
        dummy.updateMatrix();
        out.push(dummy.matrix.clone());
      }
    }

    // 2. West & East vertical runs meeting cleanly flush against the inner faces of the North/South hedges
    const runStartZ = cz0 + HEDGE_HALF_W;
    const runEndZ = cz1 - HEDGE_HALF_W;
    const totalLenZ = runEndZ - runStartZ;
    const countZ = Math.max(2, Math.round(totalLenZ / HEDGE_BASE_LEN));
    const stepZ = totalLenZ / countZ;
    const scaleZ = stepZ / HEDGE_BASE_LEN;

    for (const hx of [cx0, cx1]) {
      for (let i = 0; i < countZ; i++) {
        const mz = runStartZ + (i + 0.5) * stepZ;
        dummy.position.set(hx, BASE_Y, mz);
        dummy.rotation.set(0, Math.PI * 0.5 + (segIdx++ % 2 === 0 ? 0 : Math.PI), 0);
        dummy.scale.set(scaleZ, 1.0, 1.0);
        dummy.updateMatrix();
        out.push(dummy.matrix.clone());
      }
    }
  }
  return out;
}

/**
 * Generates tiered English Abbey botanical flowerbed plantings for all 3 true-3D flower species:
 *   • Tall `FoxgloveDelphiniumCluster` spires crowning the center spine of each mounded bed
 *   • Billowing cupped `EnglishRoseCluster` shrub roses mid-bed
 *   • Fragrant `EnglishLavenderCluster` bordering just inside the clipped boxwood hedges
 *   • Subtle sunlit abbey wall border accents so zero 2D flower cards remain anywhere!
 */
function buildEnglishFlowerMatrices(isMobile: boolean): {
  roses: THREE.Matrix4[];
  lavender: THREE.Matrix4[];
  foxgloves: THREE.Matrix4[];
} {
  const rand = seededRand(7331);
  const dummy = new THREE.Object3D();
  const roses: THREE.Matrix4[] = [];
  const lavender: THREE.Matrix4[] = [];
  const foxgloves: THREE.Matrix4[] = [];

  const scaleBoost = isMobile ? 1.12 : 1.0;

  const pushCluster = (
    dest: THREE.Matrix4[],
    x: number,
    y: number,
    z: number,
    scMin: number,
    scMax: number
  ) => {
    const sc = (scMin + rand() * (scMax - scMin)) * scaleBoost;
    dummy.position.set(x, y - 0.02, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc * (0.92 + rand() * 0.16), sc);
    dummy.updateMatrix();
    dest.push(dummy.matrix.clone());
  };

  for (const bed of COURTYARD_PARTERRE_BEDS) {
    const inMinX = bed.minX + 1.02;
    const inMaxX = bed.maxX - 1.02;
    const inMinZ = bed.minZ + 1.02;
    const inMaxZ = bed.maxZ - 1.02;
    const cx = (bed.minX + bed.maxX) * 0.5;
    const cz = (bed.minZ + bed.maxZ) * 0.5;
    const spanX = inMaxX - inMinX;
    const spanZ = inMaxZ - inMinZ;

    // 1. Central elevated spine: tall blue delphiniums & blush foxglove spires (`1.08m`)
    const foxCols = isMobile ? 4 : 6;
    for (let i = 0; i < foxCols; i++) {
      const fx = inMinX + ((i + 0.5) / foxCols) * spanX + (rand() - 0.5) * 0.55;
      const fz = cz + (rand() - 0.5) * (spanZ * 0.36);
      pushCluster(foxgloves, fx, getParterreMoundY(bed, fx, fz), fz, 0.88, 1.16);
    }

    // 2. Lush mid-bed billows: cupped David Austin English shrub roses (two staggered rows!)
    const roseCols = isMobile ? 4 : 6;
    for (const rowSign of [-1, 1] as const) {
      for (let i = 0; i < roseCols; i++) {
        // Keep slight organic rhythm so every bed has balanced variety matching its palette
        if (isMobile && (i + (rowSign > 0 ? 1 : 0)) % 3 === 2) continue;
        const rx = inMinX + ((i + 0.5) / roseCols) * spanX + (rand() - 0.5) * 0.45;
        const rz = cz + rowSign * (spanZ * 0.26) + (rand() - 0.5) * 0.42;
        pushCluster(roses, rx, getParterreMoundY(bed, rx, rz), rz, 0.94, 1.24);
      }
    }

    // 3. Outer fragrant lavender border framing all 4 sides right inside the clipped boxwood hedge!
    const lavColsX = isMobile ? 4 : 6;
    for (const edgeZ of [inMinZ + 0.22, inMaxZ - 0.22]) {
      for (let i = 0; i < lavColsX; i++) {
        if (isMobile && i % 2 === 1 && edgeZ === inMaxZ - 0.22) continue;
        const lx = inMinX + ((i + 0.5) / lavColsX) * spanX + (rand() - 0.5) * 0.35;
        const lz = edgeZ + (rand() - 0.5) * 0.22;
        pushCluster(lavender, lx, getParterreMoundY(bed, lx, lz), lz, 0.92, 1.22);
      }
    }
    const lavColsZ = isMobile ? 2 : 3;
    for (const edgeX of [inMinX + 0.24, inMaxX - 0.24]) {
      for (let i = 0; i < lavColsZ; i++) {
        const lx = edgeX + (rand() - 0.5) * 0.20;
        const lz = inMinZ + ((i + 0.5) / lavColsZ) * spanZ + (rand() - 0.5) * 0.28;
        pushCluster(lavender, lx, getParterreMoundY(bed, lx, lz), lz, 0.90, 1.18);
      }
    }

    // Fill center crown pockets with a pair of extra roses so beds read lush & continuous with zero bare patches
    for (let k = 0; k < (isMobile ? 2 : 3); k++) {
      const rx = cx + (k - 1) * (spanX * 0.28) + (rand() - 0.5) * 0.4;
      const rz = cz + (rand() - 0.5) * 0.5;
      pushCluster(roses, rx, getParterreMoundY(bed, rx, rz), rz, 0.96, 1.22);
    }
  }

  // 4. Tasteful sunlit Abbey Wall border accents (flanking East/West & North Apse walls!)
  const wallZs = isMobile ? [12.5, 27.5] : [6.5, 13.5, 26.5, 32.5];
  for (const sgn of [-1, 1] as const) {
    const wx = sgn * (COURTYARD_WALL_HALF_X - 0.78);
    for (let i = 0; i < wallZs.length; i++) {
      const wz = wallZs[i] + (rand() - 0.5) * 0.8;
      if (i % 2 === 0) {
        pushCluster(roses, wx, 0.02, wz, 0.88, 1.12);
      } else {
        pushCluster(lavender, wx, 0.02, wz, 0.90, 1.16);
      }
    }
  }
  // North Apse border roses & lavender nestled cleanly inside the North wall bed beside the hydrangeas
  const northFlowerXs = isMobile ? [-4.8, 4.8] : [-12.0, -4.8, 4.8, 12.0];
  for (let i = 0; i < northFlowerXs.length; i++) {
    const nx = northFlowerXs[i] + (rand() - 0.5) * 0.5;
    if (i % 2 === 0) {
      pushCluster(roses, nx, 0.02, COURTYARD_NORTH_WALL_Z + 0.96, 0.90, 1.14);
    } else {
      pushCluster(lavender, nx, 0.02, COURTYARD_NORTH_WALL_Z + 0.96, 0.92, 1.16);
    }
  }

  return { roses, lavender, foxgloves };
}

/**
 * Generates lush, naturalistic English abbey shrubbery borders (`AbbeyShrubs.glb`):
 *   • `EnglishHydrangeaBush`: billowing blue/lavender/ivory mophead hydrangeas along North, East, West & South abbey walls
 *   • `EnglishLaurelShrub`: lush evergreen border shrubs interwoven between hydrangeas PLUS sculpted countryside
 *     hedgerows hugging the dry-stone walls flanking the winding South Cotswold lane outside the wrought-iron gate!
 *   • `WoodlandFernCluster`: arched 3D woodland fern rosettes tucked in front of wall borders, beneath mature oaks,
 *     and framing the sunny outer dry-stone lane verges!
 */
function buildAbbeyShrubMatrices(isMobile: boolean): {
  hydrangeas: THREE.Matrix4[];
  laurels: THREE.Matrix4[];
  ferns: THREE.Matrix4[];
} {
  const rand = seededRand(5209);
  const dummy = new THREE.Object3D();
  const hydrangeas: THREE.Matrix4[] = [];
  const laurels: THREE.Matrix4[] = [];
  const ferns: THREE.Matrix4[] = [];

  const isTooCloseToTree = (x: number, z: number, pad = 1.45): boolean => {
    for (const t of COURTYARD_TREES) {
      if (Math.hypot(x - t.x, z - t.z) < (t.kind === 'oak' ? 1.08 : 0.68) + pad) return true;
    }
    return false;
  };

  const pushShrub = (
    dest: THREE.Matrix4[],
    x: number,
    y: number,
    z: number,
    scMin: number,
    scMax: number,
    hStretchMin = 0.90,
    hStretchMax = 1.14
  ) => {
    const sc = scMin + rand() * (scMax - scMin);
    const scY = sc * (hStretchMin + rand() * (hStretchMax - hStretchMin));
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(sc, scY, sc);
    dummy.updateMatrix();
    dest.push(dummy.matrix.clone());
  };

  // 1. North Apse Abbey Wall Border (`z = -45.55m`, framing BOTH sides of the recessed North Bench Alcove!)
  const northHydXs = isMobile ? [-16.6, -9.8, -3.1, 3.1, 9.8, 16.6] : [-17.4, -13.6, -9.8, -6.2, -3.0, 3.0, 6.2, 9.8, 13.6, 17.4];
  for (let i = 0; i < northHydXs.length; i++) {
    const nx = northHydXs[i] + (rand() - 0.5) * 0.45;
    if (i % 2 === 0) {
      pushShrub(hydrangeas, nx, -0.015, COURTYARD_NORTH_WALL_Z + 0.92, 0.88, 1.12);
    } else {
      pushShrub(laurels, nx, -0.015, COURTYARD_NORTH_WALL_Z + 0.88, 0.84, 1.08);
    }
    // Arching woodland fern nestled softly along the front border edge of alternating shrubs
    if (!isMobile || i % 2 === 0) {
      pushShrub(ferns, nx + (rand() - 0.5) * 0.75, -0.015, COURTYARD_NORTH_WALL_Z + 1.24, 0.78, 1.05);
    }
  }

  // 2. West & East Abbey Perimeter Wall Borders (`|x| = 20.10m`, strictly clear of cross-walk stubs & tree pits!)
  const flankZs = isMobile
    ? [-39.5, -28.5, -14.5, -3.5, 11.5, 26.5, 32.8]
    : [-41.2, -35.8, -30.2, -24.5, -14.2, -9.0, -3.2, 3.6, 11.6, 15.0, 25.0, 29.4, 32.8];
  for (const sgn of [-1, 1] as const) {
    for (let i = 0; i < flankZs.length; i++) {
      const fz = flankZs[i] + (rand() - 0.5) * 0.55;
      if (fz > 16.9 && fz < 23.1) continue; // Keep West/East cross-walk stubs clean
      const fx = sgn * (COURTYARD_WALL_HALF_X - 0.88);
      if (isTooCloseToTree(fx, fz, 0.95)) continue;
      if ((i + (sgn > 0 ? 1 : 0)) % 2 === 0) {
        pushShrub(hydrangeas, fx, -0.015, fz, 0.84, 1.08);
      } else {
        pushShrub(laurels, fx, -0.015, fz, 0.80, 1.04);
      }
      if (!isMobile || i % 2 === 0) {
        const fernX = sgn * (COURTYARD_WALL_HALF_X - 1.24);
        const fernZ = fz + (rand() - 0.5) * 0.9;
        if (!isTooCloseToTree(fernX, fernZ, 0.85)) {
          pushShrub(ferns, fernX, -0.015, fernZ, 0.72, 0.98);
        }
      }
    }
  }

  // 3. South Gate Corner Abbey Wall Borders (`z = 38.12m`, framing the wrought-iron countryside gate!)
  const southXs = isMobile ? [-13.2, -7.8, 7.8, 13.2] : [-14.2, -10.8, -7.6, 7.6, 10.8, 14.2];
  for (let i = 0; i < southXs.length; i++) {
    const sx = southXs[i] + (rand() - 0.5) * 0.4;
    if (i % 2 === 0) {
      pushShrub(hydrangeas, sx, -0.015, COURTYARD_SOUTH_WALL_Z - 0.88, 0.84, 1.08);
    } else {
      pushShrub(laurels, sx, -0.015, COURTYARD_SOUTH_WALL_Z - 0.86, 0.82, 1.06);
    }
    pushShrub(ferns, sx + (rand() - 0.5) * 0.6, -0.015, COURTYARD_SOUTH_WALL_Z - 1.24, 0.74, 0.96);
  }

  // 4. Shaded Woodland Fern Accents tucked beside the outer Cathedral Flank Bays (sunlit grass pockets between piers!)
  const bayFernZs = isMobile ? [-27.4, -14.6] : [-30.6, -24.2, -17.8, -11.4];
  for (const sgn of [-1, 1] as const) {
    for (const bz of bayFernZs) {
      pushShrub(ferns, sgn * 12.95, -0.015, bz + (rand() - 0.5) * 1.1, 0.70, 0.94);
    }
  }

  // 5. Outer English Cotswold Countryside Hedgerows hugging BOTH the South country lane AND all
  //    cross-pasture dry-stone walls so zero bare dark hedgerow blobs appear from bird's-eye altitude!
  const laneStep = isMobile ? 6.4 : 4.0;
  for (let wz = 42.2; wz <= 86.0; wz += laneStep) {
    const lcx = getSouthLaneCenterX(wz);
    const lcxN = getSouthLaneCenterX(wz + 0.5);
    const inv = 1 / Math.hypot(lcxN - lcx, 0.5);
    const nx = 0.5 * inv;
    const nz = -(lcxN - lcx) * inv;
    for (const side of [-1, 1] as const) {
      // Keep the West-side South Gate leaf swing envelope (`tip -2.155, 42.06`) completely clear of shrubs!
      if (side === -1 && wz < SOUTH_GATE_SPEC.westLaneWallSafeStartZ + 0.6) continue;
      // Keep the Phase 2 cottage footpath branch (`Z = 44.8..50.8`) completely clear on the west lane margin!
      if (
        side === -1 &&
        wz >= ABBEY_VALLEY_FORK.westLaneWallGapMinZ - 0.8 &&
        wz <= ABBEY_VALLEY_FORK.westLaneWallGapMaxZ + 0.8
      ) {
        continue;
      }
      const off = side * (4.75 + rand() * 0.70);
      const hx = lcx + nx * off + (rand() - 0.5) * 0.45;
      const hz = wz + nz * off + (rand() - 0.5) * 0.45;
      // Keep clear of the sunlit Cotswold meadow brook channel, bridge abutments, cottage footpath & cottage footprint!
      if (Math.abs(hz - getOuterMeadowBrookZ(hx)) < 3.6) continue;
      if (Math.abs(worldToAbbeyBridgeLocal(hx, hz).lx) < ABBEY_VALLEY_BRIDGE.halfSpanX + 1.4) continue;
      if (isNearCottageFootpath(hx, hz, 2.85) || isInsideBrookCottageFootprint(hx, hz, 1.1)) continue;
      const hy = getOuterCountrysideY(hx, hz);
      pushShrub(laurels, hx, hy - 0.02, hz, 1.06, 1.44, 0.92, 1.24);
      if (wz <= 56.0 && (!isMobile || side === 1)) {
        const fOff = side * 3.12;
        const fx = lcx + nx * fOff;
        const fz = wz + nz * fOff + (rand() - 0.5) * 0.8;
        if (fz < SOUTH_GATE_SPEC.westLaneWallSafeStartZ + 0.6 && Math.abs(fx) < 3.45) continue;
        if (isNearCottageFootpath(fx, fz, 2.55) || isInsideBrookCottageFootprint(fx, fz, 0.9)) continue;
        pushShrub(ferns, fx, getOuterCountrysideY(fx, fz) - 0.02, fz, 0.80, 1.08);
      }
    }
  }
  const outerWallRuns: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
    [[-3.7, 50.0], ABBEY_VALLEY_FORK.pastureWallSplitEastEnd],
    [ABBEY_VALLEY_FORK.pastureWallSplitWestStart, [-36.0, 57.0], [-58.0, 61.0]],
    [[9.8, 54.0], [24.0, 56.5], [44.0, 62.0], [66.0, 66.0]],
    [[-29.5, 36.0], [-33.0, 12.0], [-38.0, -16.0], [-44.0, -44.0]],
    [[29.5, 36.0], [34.0, 10.0], [39.0, -18.0], [44.0, -46.0]],
    [[-44.0, -60.0], [-16.0, -62.5], [16.0, -61.5], [44.0, -59.0]],
  ];
  const wallHedgeStep = isMobile ? 7.2 : 4.2;
  for (let wi = 0; wi < outerWallRuns.length; wi++) {
    const pts = outerWallRuns[wi];
    for (let si = 0; si < pts.length - 1; si++) {
      const [x0, z0] = pts[si];
      const [x1, z1] = pts[si + 1];
      const segLen = Math.hypot(x1 - x0, z1 - z0);
      const count = Math.max(1, Math.floor(segLen / wallHedgeStep));
      const yaw = Math.atan2(x1 - x0, z1 - z0);
      const perpX = Math.cos(yaw);
      const perpZ = -Math.sin(yaw);
      for (let k = 0; k < count; k++) {
        const frac = (k + 0.5) / count;
        const sideOff = (wi === 3 || wi === 5 ? -1 : 1) * (1.15 + rand() * 0.45);
        const hx = x0 + (x1 - x0) * frac + perpX * sideOff;
        const hz = z0 + (z1 - z0) * frac + perpZ * sideOff;
        if (isNearCottageFootpath(hx, hz, 3.0) || isInsideBrookCottageFootprint(hx, hz, 1.2)) continue;
        const hy = getOuterCountrysideY(hx, hz);
        pushShrub(laurels, hx, hy - 0.04, hz, 1.12, 1.56, 0.90, 1.28);
      }
    }
  }

  return { hydrangeas, laurels, ferns };
}

function buildCotswoldCountrysideMatrices(isMobile: boolean): {
  hedgerows: THREE.Matrix4[];
  barns: THREE.Matrix4[];
  bridges: THREE.Matrix4[];
  gates: THREE.Matrix4[];
} {
  const dummy = new THREE.Object3D();
  const hedgerows: THREE.Matrix4[] = [];
  const barns: THREE.Matrix4[] = [];
  const bridges: THREE.Matrix4[] = [];
  const gates: THREE.Matrix4[] = [];

  // 1. Scenic Hawthorn Hedgerow runs along outer dry-stone walls & lane margins (`4.80m` segment spaced `4.5m` apart)
  //    Opened cleanly across the Phase 2 cottage footpath corridor & cottage pasture gate at BOTH desktop and mobile densities!
  const wallRuns: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
    [[-6.0, 50.4], [-11.5, 51.35]],
    [[-22.2, 53.6], [-36.0, 57.0], [-48.0, 59.4]],
    [[11.0, 54.4], [28.0, 57.6], [54.0, 63.6]],
    [[-30.5, 34.0], [-34.0, 10.0], [-39.0, -18.0], [-44.5, -42.0]],
    [[30.5, 34.0], [35.0, 8.0], [40.0, -20.0], [44.5, -44.0]],
    [[-38.0, -60.5], [-12.0, -62.5], [14.0, -61.5], [38.0, -59.5]],
  ];
  const segStep = isMobile ? 7.6 : 4.5;
  for (let wi = 0; wi < wallRuns.length; wi++) {
    const pts = wallRuns[wi];
    for (let si = 0; si < pts.length - 1; si++) {
      const [x0, z0] = pts[si];
      const [x1, z1] = pts[si + 1];
      const dx = x1 - x0;
      const dz = z1 - z0;
      const segLen = Math.hypot(dx, dz);
      const count = Math.max(1, Math.round(segLen / segStep));
      const yaw = Math.atan2(-dz, dx);
      for (let k = 0; k < count; k++) {
        const frac = (k + 0.5) / count;
        const hx = x0 + dx * frac;
        const hz = z0 + dz * frac;
        if (Math.abs(hz - getOuterMeadowBrookZ(hx)) < 3.4) continue;
        if (isNearCottageFootpath(hx, hz, 3.2) || isInsideBrookCottageFootprint(hx, hz, 1.4)) continue;
        const hy = getOuterCountrysideY(hx, hz);
        dummy.position.set(hx, hy, hz);
        dummy.rotation.set(0, yaw, 0);
        // Slightly widen X scale on mobile stride so segments still knit cleanly without gaps
        dummy.scale.set(isMobile ? 1.62 : 1.04, 1.0 + ((k + wi) % 3) * 0.06, 1.04);
        dummy.updateMatrix();
        hedgerows.push(dummy.matrix.clone());
      }
    }
  }

  // 2. Historic Cotswold Stone Tithe Barn proxy (automatically hidden once walkable `CotswoldBrookCottage.glb` mounts!)
  {
    const bx = -20.5;
    const bz = 62.0;
    const by = getOuterCountrysideY(bx, bz);
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, 0.34, 0);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    barns.push(dummy.matrix.clone());
  }

  // 3. Exterior-only Stone Bridge proxy (automatically hidden once walkable `WalkableCotswoldBridge.glb` mounts!)
  {
    let crossZ = 75.5;
    for (let it = 0; it < 5; it++) {
      crossZ = getOuterMeadowBrookZ(getSouthLaneCenterX(crossZ));
    }
    const crossX = getSouthLaneCenterX(crossZ);
    const lcxN = getSouthLaneCenterX(crossZ + 0.5);
    const laneYaw = Math.atan2(lcxN - crossX, 0.5);
    const bridgeY = getOuterCountrysideY(crossX, crossZ) + 0.14;
    dummy.position.set(crossX, bridgeY, crossZ);
    dummy.rotation.set(0, laneYaw - Math.PI * 0.5, 0);
    dummy.scale.setScalar(1.12);
    dummy.updateMatrix();
    bridges.push(dummy.matrix.clone());
  }

  // 4. Weathered 5-bar English Oak Pasture Gates (`3.60m` along X) framing distant paddocks.
  //    Note: `(-16.2, 55.8)` is kept open for Phase 2 cottage footpath passage until `AbbeyValleyProps.glb`'s
  //    `OpenablePastureGate` mounts in its place!
  for (const [gx, gz, gyaw] of [
    [-28.5, 42.5, 0.22],
    [29.5, 44.0, -0.28],
  ] as const) {
    dummy.position.set(gx, getOuterCountrysideY(gx, gz), gz);
    dummy.rotation.set(0, gyaw, 0);
    dummy.scale.setScalar(1.0);
    dummy.updateMatrix();
    gates.push(dummy.matrix.clone());
  }

  return { hedgerows, barns, bridges, gates };
}

function buildRabbitMeadowFloraMatrices(
  isMobile: boolean
): Record<RabbitMeadowFloraKind, THREE.Matrix4[]> {
  const dummy = new THREE.Object3D();
  const out: Record<RabbitMeadowFloraKind, THREE.Matrix4[]> = {
    clover: [],
    dandelion: [],
    chamomile: [],
    calendula: [],
    nasturtium: [],
  };
  for (let i = 0; i < COURTYARD_RABBIT_MEADOW_CLUSTERS.length; i++) {
    const c = COURTYARD_RABBIT_MEADOW_CLUSTERS[i];
    if (isMobile && !c.mobileKeep) continue;
    // Per Abbey-Wildlife.pdf Page 4: all stems reach -0.021m below soil level; place root strictly at terrain height y=0!
    dummy.position.set(c.x, 0, c.z);
    dummy.rotation.set(0, c.yawRad, 0);
    dummy.scale.setScalar(c.scale);
    dummy.updateMatrix();
    out[c.kind].push(dummy.matrix.clone());
  }
  return out;
}

function buildGothicPinnacleMatrices(): THREE.Matrix4[] {
  const dummy = new THREE.Object3D();
  const out: THREE.Matrix4[] = [];
  for (const p of EXTERIOR_PINNACLE_PLACEMENTS) {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.yawRad, 0);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    out.push(dummy.matrix.clone());
  }
  return out;
}

function createInstancedLayer(
  name: string,
  geo: THREE.BufferGeometry,
  mat: THREE.MeshStandardMaterial,
  matrices: readonly THREE.Matrix4[],
  castShadow: boolean,
  receiveShadow: boolean,
  customDepthMat?: THREE.Material
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, mat, matrices.length);
  mesh.name = name;
  for (let i = 0; i < matrices.length; i++) {
    mesh.setMatrixAt(i, matrices[i]);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  mesh.frustumCulled = false;
  if (customDepthMat) {
    mesh.customDepthMaterial = customDepthMat;
  }
  return mesh;
}

export function createGreatHallCourtyardSculpturesRuntime(
  opts: GreatHallCourtyardSculpturesOptions
): GreatHallCourtyardSculpturesRuntime {
  const group = new THREE.Group();
  group.name = 'GreatHallCourtyardHeroSculptures';

  const windTimeUniform = { value: 0 };
  const disposables = new Set<{ dispose: () => void }>();
  const trackedTextures = new Set<THREE.Texture>();
  let loadStarted = false;
  let disposed = false;
  let loadGen = 0;
  let heroCottageLoaded = false;
  let heroBridgeLoaded = false;
  let barnProxyMesh: THREE.InstancedMesh | null = null;
  let bridgeProxyMesh: THREE.InstancedMesh | null = null;

  const basePath = opts.modelsBasePath.endsWith('/') ? opts.modelsBasePath : `${opts.modelsBasePath}/`;
  const colorTexCap = opts.colorTexCap ?? (opts.isMobile ? 512 : 2048);
  const detailTexCap = opts.detailTexCap ?? (opts.isMobile ? 256 : 2048);
  const disableMipmaps = opts.disableMipmaps ?? false;

  const ownsQueue = !opts.glbQueue;
  const glbQueue =
    opts.glbQueue ??
    createSequentialGlbLoaderQueue({
      dracoDecoderPath: opts.dracoDecoderPath ?? './draco/',
      yieldBetweenLoads: true,
    });

  const trackMaterialTextures = (mat: THREE.MeshStandardMaterial) => {
    for (const tex of [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.aoMap]) {
      if (tex) trackedTextures.add(tex);
    }
  };

  const disposeGltfTemplate = (gltf: GLTF, disposeTextures = false) => {
    const seenTex = new Set<THREE.Texture>();
    gltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (disposeTextures && m instanceof THREE.MeshStandardMaterial) {
            for (const tex of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap]) {
              if (tex && !seenTex.has(tex)) {
                seenTex.add(tex);
                disposeTextureAndImage(tex);
              }
            }
          }
          m?.dispose();
        }
      }
    });
  };

  const releaseLoadedResources = () => {
    loadGen += 1;
    loadStarted = false;
    barnProxyMesh = null;
    bridgeProxyMesh = null;
    glbQueue.cancelPending((url) => url.startsWith(basePath));
    group.clear();
    trackedTextures.forEach((tex) => disposeTextureAndImage(tex));
    trackedTextures.clear();
    for (const d of disposables) {
      try {
        d.dispose();
      } catch {
        // ignore
      }
    }
    disposables.clear();
  };

  const startLoading = () => {
    // Keep Fire TV / Lite (`lowPoly`) on its ultra-lean procedural fallback so VRAM & FPS stay rock-solid!
    if (loadStarted || disposed || opts.lowPoly) return;
    loadStarted = true;
    const gen = ++loadGen;

    const castShadows = !opts.isMobile;
    const receiveShadows = true;

    const budgetOpts = {
      maxColorSize: colorTexCap,
      maxDetailSize: detailTexCap,
      maxAnisotropy: Math.min(8, opts.maxAnisotropy),
      disableMipmaps,
    };

    // Load all 5 sculpted courtyard GLBs strictly sequentially via ONE shared Draco+KTX2 worker (eliminates the
    // +150 MB parallel decode spike on iOS Safari and auto-disposes both WASM workers once finished!).
    void (async () => {
      // 1. Carved High-Gothic Crocketed Tabernacle Pinnacles (`GothicPinnacle.glb` -> 1 OPAQUE InstancedMesh)
      {
        const gltf = await glbQueue.load(`${basePath}GothicPinnacle.glb`, 3);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const srcMesh = extractFirstMesh(gltf);
          if (!srcMesh) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const geo = cloneBakedGeometry(srcMesh);
            const mat = configureStandardMaterial(srcMesh.material, {
              alphaTest: 0,
              doubleSided: false,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0xc1b094,
            });
            trackMaterialTextures(mat);
            disposeGltfTemplate(gltf);
            const matrices = buildGothicPinnacleMatrices();
            const inst = createInstancedLayer('CathedralHeroGothicPinnacles', geo, mat, matrices, castShadows, receiveShadows);
            group.add(inst);
            disposables.add(geo);
            disposables.add(mat);
            disposables.add(inst);
            opts.onPinnaclesReady?.();
          }
        }
      }

      // 2. Organic Hand-Sheared English Boxwood Parterre Hedges (`BoxwoodHedge.glb` -> 1 InstancedMesh)
      {
        const gltf = await glbQueue.load(`${basePath}BoxwoodHedge.glb`, 4);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const srcMesh = extractFirstMesh(gltf);
          if (!srcMesh) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const geo = cloneBakedGeometry(srcMesh);
            const mat = configureStandardMaterial(srcMesh.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x355926,
            });
            trackMaterialTextures(mat);
            disposeGltfTemplate(gltf);
            attachIndependentPlantWindShader(mat, windTimeUniform, 0.004, 0.008, 'boxwood-v1');
            const depthMat = buildMaskedDepthMaterial(mat);
            const matrices = buildBoxwoodHedgeMatrices();
            const inst = createInstancedLayer('CourtyardHeroBoxwoodHedges', geo, mat, matrices, castShadows, receiveShadows, depthMat);
            group.add(inst);
            disposables.add(geo);
            disposables.add(mat);
            disposables.add(depthMat);
            disposables.add(inst);
            opts.onHedgesReady?.();
          }
        }
      }

      // 3. Three True-3D English Botanical Flower Clusters (`EnglishFlowers.glb` -> 3 OPAQUE InstancedMeshes)
      {
        const gltf = await glbQueue.load(`${basePath}EnglishFlowers.glb`, 5);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const roseMesh = extractMeshUnderNode(gltf, 'EnglishRose');
          const lavMesh = extractMeshUnderNode(gltf, 'EnglishLavender');
          const foxMesh = extractMeshUnderNode(gltf, 'FoxgloveDelphinium');
          if (!roseMesh && !lavMesh && !foxMesh) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const { roses, lavender, foxgloves } = buildEnglishFlowerMatrices(opts.isMobile);
            const sampleMatSrc = (roseMesh ?? lavMesh ?? foxMesh)!.material;
            const sharedFlowerMat = configureStandardMaterial(sampleMatSrc, {
              alphaTest: 0,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x8b6eb5,
            });
            trackMaterialTextures(sharedFlowerMat);
            attachIndependentPlantWindShader(sharedFlowerMat, windTimeUniform, 0.026, 0.013, 'english-flowers-v1');
            disposables.add(sharedFlowerMat);

            let mountedAny = false;
            if (roseMesh && roses.length > 0) {
              const geo = cloneBakedGeometry(roseMesh);
              const inst = createInstancedLayer('CourtyardHeroEnglishRoses', geo, sharedFlowerMat, roses, castShadows, receiveShadows);
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
            if (lavMesh && lavender.length > 0) {
              const geo = cloneBakedGeometry(lavMesh);
              const inst = createInstancedLayer('CourtyardHeroEnglishLavender', geo, sharedFlowerMat, lavender, castShadows, receiveShadows);
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
            if (foxMesh && foxgloves.length > 0) {
              const geo = cloneBakedGeometry(foxMesh);
              const inst = createInstancedLayer('CourtyardHeroFoxgloveDelphinium', geo, sharedFlowerMat, foxgloves, castShadows, receiveShadows);
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
            disposeGltfTemplate(gltf);
            if (mountedAny) {
              opts.onFlowersReady?.();
            }
          }
        }
      }

      // 4. Three Sculpted English Abbey Shrubs & Woodland Ferns (`AbbeyShrubs.glb` -> 3 MASK InstancedMeshes)
      {
        const gltf = await glbQueue.load(`${basePath}AbbeyShrubs.glb`, 6);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const hydMesh = extractMeshUnderNode(gltf, 'EnglishHydrangea');
          const laurelMesh = extractMeshUnderNode(gltf, 'EnglishLaurel');
          const fernMesh = extractMeshUnderNode(gltf, 'WoodlandFern');
          if (!hydMesh && !laurelMesh && !fernMesh) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const { hydrangeas, laurels, ferns } = buildAbbeyShrubMatrices(opts.isMobile);
            const sampleMatSrc = (hydMesh ?? laurelMesh ?? fernMesh)!.material;
            const sharedShrubMat = configureStandardMaterial(sampleMatSrc, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x355c2b,
            });
            trackMaterialTextures(sharedShrubMat);
            attachIndependentPlantWindShader(sharedShrubMat, windTimeUniform, 0.014, 0.016, 'abbey-shrubs-v1');
            const depthMat = buildMaskedDepthMaterial(sharedShrubMat);
            disposables.add(sharedShrubMat);
            disposables.add(depthMat);

            let mountedAny = false;
            if (hydMesh && hydrangeas.length > 0) {
              const geo = cloneBakedGeometry(hydMesh);
              const inst = createInstancedLayer(
                'CourtyardHeroHydrangeas',
                geo,
                sharedShrubMat,
                hydrangeas,
                castShadows,
                receiveShadows,
                depthMat
              );
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
            if (laurelMesh && laurels.length > 0) {
              const geo = cloneBakedGeometry(laurelMesh);
              const inst = createInstancedLayer(
                'CourtyardHeroLaurels',
                geo,
                sharedShrubMat,
                laurels,
                castShadows,
                receiveShadows,
                depthMat
              );
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
            if (fernMesh && ferns.length > 0) {
              const geo = cloneBakedGeometry(fernMesh);
              const inst = createInstancedLayer(
                'CourtyardHeroWoodlandFerns',
                geo,
                sharedShrubMat,
                ferns,
                castShadows,
                receiveShadows,
                depthMat
              );
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
            disposeGltfTemplate(gltf);
            if (mountedAny) {
              opts.onShrubsReady?.();
            }
          }
        }
      }

      // 5. Over-the-Coping 3D English Wall Ivy (`WallIvy.glb` -> 1 InstancedMesh)
      {
        const gltf = await glbQueue.load(`${basePath}WallIvy.glb`, 7);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const srcMesh = extractFirstMesh(gltf);
          if (!srcMesh) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const geo = cloneBakedGeometry(srcMesh);
            const mat = configureStandardMaterial(srcMesh.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x2c4b22,
            });
            trackMaterialTextures(mat);
            disposeGltfTemplate(gltf);
            // Tiny primary sway (0.008m keeps woody stems hugging the stone coping) + lively per-leaf flutter (0.018m)!
            attachIndependentPlantWindShader(mat, windTimeUniform, 0.008, 0.018, 'wall-ivy-v1');
            const depthMat = buildMaskedDepthMaterial(mat);
            const matrices = buildWallIvyMatrices(opts.isMobile);
            const inst = createInstancedLayer('CourtyardHeroWallIvy', geo, mat, matrices, castShadows, receiveShadows, depthMat);
            group.add(inst);
            disposables.add(geo);
            disposables.add(mat);
            disposables.add(depthMat);
            disposables.add(inst);
            opts.onIvyReady?.();
          }
        }
      }

      // 6. Five Rabbit-Safe English Meadow Flora Clusters (`RabbitGardenFlora.glb` -> 5 MASK InstancedMeshes sharing 1 atlas!)
      {
        const gltf = await glbQueue.load(`${basePath}RabbitGardenFlora.glb`, 8);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const speciesSpecs: ReadonlyArray<{
            kind: RabbitMeadowFloraKind;
            nodeFragment: string;
            layerName: string;
          }> = [
            { kind: 'clover', nodeFragment: 'CloverPatchCluster', layerName: 'CourtyardMeadowClover' },
            { kind: 'dandelion', nodeFragment: 'DandelionCluster', layerName: 'CourtyardMeadowDandelions' },
            { kind: 'chamomile', nodeFragment: 'ChamomileDaisyCluster', layerName: 'CourtyardMeadowChamomileDaisies' },
            { kind: 'calendula', nodeFragment: 'CalendulaMarigoldCluster', layerName: 'CourtyardMeadowCalendulaMarigolds' },
            { kind: 'nasturtium', nodeFragment: 'NasturtiumCluster', layerName: 'CourtyardMeadowNasturtiums' },
          ];

          const extracted = speciesSpecs.map((spec) => ({
            spec,
            mesh: extractMeshUnderNode(gltf, spec.nodeFragment),
          }));
          const firstValid = extracted.find((e) => e.mesh !== null)?.mesh ?? null;
          if (!firstValid) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const byKind = buildRabbitMeadowFloraMatrices(opts.isMobile);
            const sharedMeadowMat = configureStandardMaterial(firstValid.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x4c7a38,
            });
            trackMaterialTextures(sharedMeadowMat);
            // UV0 maps AbbeyMeadow PBR atlas; UV1 drives gentle independent meadow breeze & petal flutter!
            attachIndependentPlantWindShader(sharedMeadowMat, windTimeUniform, 0.015, 0.014, 'rabbit-meadow-flora-v1');
            const depthMat = buildMaskedDepthMaterial(sharedMeadowMat);
            disposables.add(sharedMeadowMat);
            disposables.add(depthMat);

            for (const { spec, mesh } of extracted) {
              const mats = byKind[spec.kind];
              if (!mesh || mats.length === 0) continue;
              const geo = cloneBakedGeometry(mesh);
              const inst = createInstancedLayer(
                spec.layerName,
                geo,
                sharedMeadowMat,
                mats,
                castShadows,
                receiveShadows,
                depthMat
              );
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
            }
            disposeGltfTemplate(gltf);
          }
        }
      }

      // 7. Optional Scenic Cotswold Countryside Pack (`CotswoldCountryside.glb` — activates automatically once added!)
      {
        const gltf = await glbQueue.load(`${basePath}CotswoldCountryside.glb`, 17);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          applyGlbTextureBudget(gltf.scene, budgetOpts);
          const matsByKind = buildCotswoldCountrysideMatrices(opts.isMobile);
          const hedgeMesh = extractMeshUnderNode(gltf, 'HawthornHedgerowSegment');
          const barnMesh = extractMeshUnderNode(gltf, 'CotswoldStoneBarn');
          const bridgeMesh = extractMeshUnderNode(gltf, 'CotswoldStoneBridge');
          const gateMesh = extractMeshUnderNode(gltf, 'CotswoldPastureGate');
          let mountedAny = false;

          if (hedgeMesh && matsByKind.hedgerows.length > 0) {
            const geo = cloneBakedGeometry(hedgeMesh);
            const mat = configureStandardMaterial(hedgeMesh.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x3b5c2c,
            });
            trackMaterialTextures(mat);
            if (geo.attributes.uv1) {
              attachIndependentPlantWindShader(mat, windTimeUniform, 0.018, 0.016, 'cotswold-hawthorn-v1');
            }
            const depthMat = buildMaskedDepthMaterial(mat);
            const inst = createInstancedLayer(
              'CotswoldHawthornHedgerows',
              geo,
              mat,
              matsByKind.hedgerows,
              false,
              receiveShadows,
              depthMat
            );
            group.add(inst);
            disposables.add(geo);
            disposables.add(mat);
            disposables.add(depthMat);
            disposables.add(inst);
            mountedAny = true;
          }

          const archSpecs: ReadonlyArray<{
            mesh: THREE.Mesh | null;
            mats: THREE.Matrix4[];
            name: string;
          }> = [
            { mesh: barnMesh, mats: matsByKind.barns, name: 'CotswoldStoneBarn' },
            { mesh: bridgeMesh, mats: matsByKind.bridges, name: 'CotswoldStoneBridge' },
            { mesh: gateMesh, mats: matsByKind.gates, name: 'CotswoldPastureGates' },
          ];
          const firstArch = archSpecs.find((s) => s.mesh !== null)?.mesh ?? null;
          if (firstArch) {
            const sharedStoneMat = configureStandardMaterial(firstArch.material, {
              alphaTest: 0,
              doubleSided: false,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0xa8926e,
            });
            trackMaterialTextures(sharedStoneMat);
            disposables.add(sharedStoneMat);
            for (const s of archSpecs) {
              if (!s.mesh || s.mats.length === 0) continue;
              const geo = cloneBakedGeometry(s.mesh);
              const inst = createInstancedLayer(
                s.name,
                geo,
                sharedStoneMat,
                s.mats,
                castShadows,
                receiveShadows
              );
              if (s.name === 'CotswoldStoneBarn') {
                barnProxyMesh = inst;
                inst.visible = !heroCottageLoaded;
              } else if (s.name === 'CotswoldStoneBridge') {
                bridgeProxyMesh = inst;
                inst.visible = !heroBridgeLoaded;
              }
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
          }
          disposeGltfTemplate(gltf, !mountedAny);
          if (mountedAny) {
            opts.onShrubsReady?.();
          }
        }
      }
    })();
  };

  return {
    group,
    startLoading,
    unload: () => {
      if (disposed) return;
      releaseLoadedResources();
    },
    setHeroCottageLoaded: (loaded: boolean) => {
      heroCottageLoaded = loaded;
      if (barnProxyMesh) barnProxyMesh.visible = !loaded;
    },
    setHeroBridgeLoaded: (loaded: boolean) => {
      heroBridgeLoaded = loaded;
      if (bridgeProxyMesh) bridgeProxyMesh.visible = !loaded;
    },
    update: (timeSec: number, reducedMotion: boolean) => {
      windTimeUniform.value = reducedMotion ? 0 : timeSec;
    },
    dispose: () => {
      disposed = true;
      releaseLoadedResources();
      if (ownsQueue) glbQueue.dispose();
    },
  };
}
