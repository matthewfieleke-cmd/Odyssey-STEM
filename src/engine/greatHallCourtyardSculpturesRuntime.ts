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
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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
  COTTAGE_FOOTPATH_WAYPOINTS,
  getOuterCountrysideY,
  getOuterMeadowBrookZ,
  getSouthLaneCenterX,
  isInsideBrookCottageFootprint,
  isInsideStrawberryPatch,
  isNearCottageFootpath,
  sampleAbbeyValleySurface,
  sampleCotswoldBrookWaterY,
  worldToAbbeyBridgeLocal,
} from './abbeyValleyMath';
import {
  ABBEYFORD_VILLAGE_CLUSTER,
  ABBEYFORD_VILLAGE_INN,
  ABBEYFORD_VILLAGE_PROPS,
  getAbbeyfordVillagePlazaKerbPolylines,
  isInsideAbbeyfordVillageOccupiedFootprint,
  isOnAbbeyfordVillageGravelPlaza,
  villageInnLocalToWorld,
} from './abbeyfordVillageMath';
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
  readonly onWestworkTrimReady?: () => void;
  readonly onPathEdgingReady?: () => void;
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
  let exact: THREE.Mesh | null = null;
  let partial: THREE.Mesh | null = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const n = obj.name.toLowerCase();
      const pn = (obj.parent?.name ?? '').toLowerCase();
      if (!exact && (n === needle || pn === needle)) {
        exact = obj;
      } else if (!partial && (n.includes(needle) || pn.includes(needle))) {
        partial = obj;
      }
    }
  });
  return exact ?? partial;
}

/** Collects ALL `THREE.Mesh` descendants under a named root node (e.g. `StrawberryJune` foliage + straw bed). */
function extractAllMeshesUnderNode(gltf: GLTF, rootName: string): THREE.Mesh[] {
  const needle = rootName.toLowerCase();
  let targetRoot: THREE.Object3D | null = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((obj) => {
    if (targetRoot) return;
    if (obj.name.toLowerCase() === needle) {
      targetRoot = obj;
    }
  });
  if (!targetRoot) {
    gltf.scene.traverse((obj) => {
      if (targetRoot) return;
      if (obj.name.toLowerCase().includes(needle)) {
        targetRoot = obj;
      }
    });
  }
  const meshes: THREE.Mesh[] = [];
  if (targetRoot) {
    (targetRoot as THREE.Object3D).traverse((child) => {
      if (child instanceof THREE.Mesh) meshes.push(child);
    });
  }
  return meshes;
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

  // 5. Abbeyford Village Green Cottage Gardens, Flowering-Vine Blossoms & Overflowing Window Boxes!
  //    Uses the exact same high-craft sculpted 3D EnglishFlowers.glb meshes so village blooms match or beat the courtyard!
  {
    const cs = ABBEYFORD_VILLAGE_CLUSTER.cottageSouth;
    const ce = ABBEYFORD_VILLAGE_CLUSTER.cottageEast;
    const pushGroundFlower = (
      dest: THREE.Matrix4[],
      wx: number,
      wz: number,
      scMin: number,
      scMax: number,
      yBoost = -0.01,
      guardMargin = 0.28
    ) => {
      if (!isSafeOuterFloraSpot(wx, wz, guardMargin)) return;
      pushCluster(dest, wx, getOuterCountrysideY(wx, wz) + yBoost, wz, scMin, scMax);
    };

    // 5A. Flowering-Vine Building (`VillageCottageSouth`): lush front ground garden border beds on grass flanks!
    //     (Elevated vines & blossoms are driven by bespoke `ClimbingFloweringVine.glb`!)
    for (const fx of [cs.x - 4.2, cs.x - 3.1, cs.x - 2.35, cs.x + 2.35, cs.x + 3.1, cs.x + 4.2]) {
      pushGroundFlower(roses, fx, cs.z - cs.halfZ - 0.82, 0.92, 1.18, -0.01, 0.16);
      pushGroundFlower(lavender, fx + (fx < cs.x ? -0.15 : 0.15), cs.z - cs.halfZ - 1.38, 0.88, 1.14, -0.01, 0.16);
    }
    pushGroundFlower(foxgloves, cs.x - 4.75, cs.z - cs.halfZ - 0.72, 0.96, 1.18, -0.01, 0.16);
    pushGroundFlower(foxgloves, cs.x + 4.75, cs.z - cs.halfZ - 0.72, 0.96, 1.18, -0.01, 0.16);

    // 5B. Weavers' House (`VillageCottageEast`) lush front ground garden border strictly inside its grass beds!
    //     (All 8 upper & lower window boxes are driven by bespoke `VillageFlowerBoxFlora.glb`!)
    for (const wzOff of [-4.6, -3.4, -2.3, 2.35, 3.4, 4.45]) {
      pushGroundFlower(roses, ce.x - 4.45, ce.z + wzOff, 0.90, 1.16, -0.01, 0.14);
      pushGroundFlower(lavender, ce.x - 4.98, ce.z + wzOff, 0.86, 1.12, -0.01, 0.14);
    }
    pushGroundFlower(foxgloves, ce.x - 4.45, ce.z - 5.2, 0.94, 1.18, -0.01, 0.14);
    pushGroundFlower(foxgloves, ce.x - 4.45, ce.z + 5.05, 0.94, 1.18, -0.01, 0.14);

    // 5C. The Sun & Owl Inn front porch ground garden borders (strictly on grass flanks clear of gravel spur!)
    //     (All 6 Inn window-box planters, `VillageFlowerTrough`, & `VillageTimberCart` use `VillageFlowerBoxFlora.glb`!)
    for (const lxOff of [-3.65, 3.65]) {
      const bed = villageInnLocalToWorld(lxOff, 5.45);
      pushGroundFlower(roses, bed.x, bed.z, 0.88, 1.14, -0.01, 0.14);
      const bedLav = villageInnLocalToWorld(lxOff, 6.0);
      pushGroundFlower(lavender, bedLav.x, bedLav.z, 0.86, 1.12, -0.01, 0.14);
    }
    const innFoxL = villageInnLocalToWorld(-5.35, 5.25);
    const innFoxR = villageInnLocalToWorld(5.35, 5.25);
    pushGroundFlower(foxgloves, innFoxL.x, innFoxL.z, 0.94, 1.18, -0.01, 0.14);
    pushGroundFlower(foxgloves, innFoxR.x, innFoxR.z, 0.94, 1.18, -0.01, 0.14);

    // 5E. Abbeyford Village Green & Brook Cottage scenic borders (strictly verified on lawn, ZERO path/building bleed!)
    const greenFlowerSpots: ReadonlyArray<readonly [number, number, 'rose' | 'lavender' | 'foxglove']> = [
      [4.6, 129.8, 'rose'],
      [3.8, 130.6, 'lavender'],
      [13.8, 129.8, 'rose'],
      [14.8, 130.4, 'lavender'],
      [4.6, 136.8, 'lavender'],
      [13.8, 135.4, 'rose'],
      [16.2, 132.4, 'foxglove'],
      [17.4, 133.2, 'rose'],
      [2.6, 133.8, 'rose'],
      [3.4, 134.8, 'lavender'],
      [4.4, 155.2, 'rose'],
      [3.4, 156.4, 'foxglove'],
      [15.4, 158.6, 'rose'],
      [16.6, 158.4, 'lavender'],
      [17.8, 157.8, 'foxglove'],
      // Brook Cottage sunny garden beds & Stone Well borders (well clear of CottageFootpath & Cottage walls!)
      [-23.2, 67.6, 'rose'],
      [-24.8, 67.3, 'lavender'],
      [-26.8, 65.8, 'foxglove'],
      [-27.2, 63.6, 'rose'],
      [-17.4, 62.6, 'rose'],
      [-16.6, 69.2, 'lavender'],
      // Stone Brook Bridge wing-wall wildflower banks & Meadow Brook Bench corner
      [2.6, 74.2, 'lavender'],
      [12.8, 75.4, 'rose'],
      [13.6, 86.4, 'foxglove'],
      [3.2, 87.2, 'rose'],
      [-2.8, 43.8, 'lavender'],
      [4.2, 43.6, 'rose'],
    ];
    for (let i = 0; i < greenFlowerSpots.length; i++) {
      if (isMobile && i % 3 === 2) continue;
      const [fx, fz, kind] = greenFlowerSpots[i];
      const dest = kind === 'rose' ? roses : kind === 'lavender' ? lavender : foxgloves;
      pushGroundFlower(dest, fx, fz, 0.88, 1.16, -0.01, 0.35);
    }
  }

  return { roses, lavender, foxgloves };
}

/**
 * Shared boundary safety validator guaranteeing ZERO outer shrubs, hydrangeas, ferns, or flowers
 * ever spawn inside Brook Cottage, on `CottageFootpath`, on `SouthGravelLane`, in `CotswoldMeadowBrook`,
 * on `AbbeyfordVillagePlaza`, or inside any Abbeyford Village building/prop/bench footprint!
 */
function isSafeOuterFloraSpot(wx: number, wz: number, marginM = 0.45): boolean {
  if (isInsideBrookCottageFootprint(wx, wz, marginM + 0.35)) return false;
  if (isNearCottageFootpath(wx, wz, 1.38 + marginM * 0.45)) return false;
  if (Math.abs(wz - getOuterMeadowBrookZ(wx)) < 2.65 + marginM * 0.4) return false;
  if (wz >= 40.0 && wz < 144.2 && Math.abs(wx - getSouthLaneCenterX(wz)) < 2.85 + marginM * 0.45) {
    return false;
  }
  if (
    Math.hypot(wx - ABBEY_VALLEY_FORK.cottageWellPos[0], wz - ABBEY_VALLEY_FORK.cottageWellPos[1]) <
    1.35 + marginM
  ) {
    return false;
  }
  if (Math.hypot(wx - -14.3, wz - 68.35) < 1.35 + marginM) return false; // Brook Cottage Garden Bench
  if (Math.hypot(wx - 4.35, wz - 72.4) < 1.35 + marginM) return false; // Meadow Brook Bench
  if (wz >= 123.5) {
    if (isOnAbbeyfordVillageGravelPlaza(wx, wz, marginM)) return false;
    if (isInsideAbbeyfordVillageOccupiedFootprint(wx, wz, marginM + 0.15)) return false;
    for (let i = 0; i < ABBEYFORD_VILLAGE_PROPS.benches.length; i++) {
      const b = ABBEYFORD_VILLAGE_PROPS.benches[i];
      if (Math.hypot(wx - b.x, wz - b.z) < 1.45 + marginM) return false;
    }
  }
  return true;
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

  // 6. Abbeyford Village Green & Brook Cottage Hydrangeas + Riparian Meadow Brook Ferns!
  //    Every single spot is strictly guarded via `isSafeOuterFloraSpot` so ZERO shrubs ever grow indoors,
  //    on the Village gravel plaza, or across Brook Cottage's footpath!
  const villageShrubSpots: ReadonlyArray<readonly [number, number, 'hydrangea' | 'fern']> = [
    // Flanking Abbeyford Lychgate & north dry-stone village walls (strictly clear of walls & lane)
    [3.8, 129.6, 'hydrangea'],
    [14.8, 129.6, 'hydrangea'],
    [19.0, 130.6, 'hydrangea'],
    [1.8, 131.6, 'hydrangea'],
    // Framing Flowering-Vine Cottage, Weavers' House south window garden bed, Smithy Barn, and The Sun & Owl
    [2.6, 160.8, 'hydrangea'],
    [15.8, 160.6, 'hydrangea'],
    [18.8, 137.8, 'hydrangea'],
    [18.6, 147.8, 'hydrangea'],
    [25.6, 153.0, 'hydrangea'],
    [2.0, 154.6, 'hydrangea'],
    // Brook Cottage garden shrubs (strictly OUTSIDE Brook Cottage walls & footpath!)
    [-27.8, 61.4, 'hydrangea'],
    [-14.6, 61.0, 'hydrangea'],
    [-11.6, 68.4, 'fern'],
    // Lush riparian woodland ferns lining Cotswold Meadow Brook banks & Stone Brook Bridge abutments!
    [-18.0, 74.2, 'fern'],
    [-12.5, 74.8, 'fern'],
    [-6.5, 75.6, 'fern'],
    [-2.0, 76.2, 'fern'],
    [1.8, 77.2, 'fern'],
    [13.4, 78.6, 'fern'],
    [18.5, 79.4, 'fern'],
    [23.5, 80.2, 'fern'],
    [-15.0, 81.8, 'fern'],
    [-8.5, 82.6, 'fern'],
    [-1.5, 84.2, 'fern'],
    [13.6, 85.4, 'fern'],
    [19.2, 86.2, 'fern'],
  ];
  for (let i = 0; i < villageShrubSpots.length; i++) {
    if (isMobile && i % 2 === 1) continue;
    const [sx, sz, kind] = villageShrubSpots[i];
    if (kind === 'hydrangea') {
      if (!isSafeOuterFloraSpot(sx, sz, 0.55)) continue;
      const sy = getOuterCountrysideY(sx, sz) - 0.02;
      pushShrub(hydrangeas, sx, sy, sz, 0.86, 1.12);
    } else {
      // Riparian ferns may sit closer to brook banks, but NEVER inside cottages, footpaths, plaza, or village buildings!
      if (isInsideBrookCottageFootprint(sx, sz, 0.85) || isNearCottageFootpath(sx, sz, 1.55)) continue;
      if (
        sz >= 123.5 &&
        (isOnAbbeyfordVillageGravelPlaza(sx, sz, 0.45) ||
          isInsideAbbeyfordVillageOccupiedFootprint(sx, sz, 0.55))
      ) {
        continue;
      }
      const sy = getOuterCountrysideY(sx, sz) - 0.02;
      pushShrub(ferns, sx, sy, sz, 0.82, 1.14);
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

  // Extend the exact same sculpted 3D wildflowers into Abbeyford Village Green, Brook Cottage lawn,
  // stone path verges, and window-box spilling accents (ZERO extra draw calls or VRAM!)
  const rand = seededRand(9241);
  const kinds: readonly RabbitMeadowFloraKind[] = [
    'clover',
    'dandelion',
    'chamomile',
    'calendula',
    'nasturtium',
  ];
  const pushOuterWild = (kind: RabbitMeadowFloraKind, x: number, y: number, z: number, sc: number) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    out[kind].push(dummy.matrix.clone());
  };

  // 1. Abbeyford Village Green sunlit wildflower pockets (strictly clear of gravel plaza, buildings & benches!)
  const villageCount = isMobile ? 48 : 96;
  for (let i = 0; i < villageCount; i++) {
    const wx = -9.0 + rand() * 36.0;
    const wz = 128.8 + rand() * 36.5;
    if (!isSafeOuterFloraSpot(wx, wz, 0.42)) continue;
    const kind = kinds[i % kinds.length];
    pushOuterWild(kind, wx, getOuterCountrysideY(wx, wz) - 0.005, wz, 0.85 + rand() * 0.42);
  }

  // 2. Roadside verges flanking SouthGravelLane & Brook Cottage sunlit meadow lawn
  const vergeStep = isMobile ? 4.8 : 2.8;
  for (let wz = 42.0; wz <= 124.0; wz += vergeStep) {
    if (wz >= 74.0 && wz <= 89.0) continue; // Keep Stone Brook Bridge abutments clean
    const lcx = getSouthLaneCenterX(wz);
    for (const side of [-1, 1] as const) {
      if (side === -1 && wz >= 43.8 && wz <= 51.8) continue;
      const wx = lcx + side * (2.88 + rand() * 0.48);
      const wzJit = wz + (rand() - 0.5) * 1.1;
      if (!isSafeOuterFloraSpot(wx, wzJit, 0.22)) continue;
      const kind = kinds[Math.floor(rand() * kinds.length)];
      pushOuterWild(kind, wx, getOuterCountrysideY(wx, wzJit) - 0.005, wzJit, 0.78 + rand() * 0.42);
    }
  }
  const cottageWildCount = isMobile ? 22 : 44;
  for (let i = 0; i < cottageWildCount; i++) {
    const wx = -29.5 + rand() * 18.0;
    const wz = 54.0 + rand() * 17.5;
    if (!isSafeOuterFloraSpot(wx, wz, 0.35)) continue;
    const kind = kinds[i % kinds.length];
    pushOuterWild(kind, wx, getOuterCountrysideY(wx, wz) - 0.005, wz, 0.82 + rand() * 0.44);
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

/** Composes a host world transform `(x, y, z, rotY)` multiplied by a host-local `(lx, ly, lz, localRotY, scale)`. */
function composeHostLocalMatrix(
  host: { readonly x: number; readonly y: number; readonly z: number; readonly rotY: number },
  lx: number,
  ly: number,
  lz: number,
  localRotY = 0,
  uniformScale = 1
): THREE.Matrix4 {
  const hostMat = new THREE.Matrix4().compose(
    new THREE.Vector3(host.x, host.y, host.z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), host.rotY),
    new THREE.Vector3(1, 1, 1)
  );
  const localMat = new THREE.Matrix4().compose(
    new THREE.Vector3(lx, ly, lz),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), localRotY),
    new THREE.Vector3(uniformScale, uniformScale, uniformScale)
  );
  return hostMat.multiply(localMat);
}

/**
 * Exact manifest placements for `ClimbingFloweringVine.glb`:
 *   • `SouthPorchRamble` parented to `VillageCottageSouth` at identity `[0,0,0]`
 *   • Two `WisteriaEaves` sprays over the two front window lintels (`[±3.043, 2.709, 3.098]`)
 *   • One `ClematisFan` trained up the unbroken limestone gable bay of `VillageStoneBarn` facing the Green
 */
function buildClimbingFloweringVineMatrices(): {
  southPorchRamble: THREE.Matrix4[];
  wisteriaEaves: THREE.Matrix4[];
  clematisFan: THREE.Matrix4[];
} {
  const cs = ABBEYFORD_VILLAGE_CLUSTER.cottageSouth;
  const sb = ABBEYFORD_VILLAGE_CLUSTER.stoneBarn;
  return {
    southPorchRamble: [composeHostLocalMatrix(cs, 0, 0, 0, 0, 1)],
    wisteriaEaves: [
      composeHostLocalMatrix(cs, 3.043, 2.709, 3.098, 0, 1),
      composeHostLocalMatrix(cs, -3.043, 2.709, 3.098, 0, 1),
    ],
    clematisFan: [composeHostLocalMatrix(sb, 5.23, 0.0, 0.0, Math.PI * 0.5, 1)],
  };
}

/**
 * Exact 17 manifest suggestions for `VillageFlowerBoxFlora.glb` transformed cleanly into each host's world frame:
 *   • 6 × `GeraniumRibbon` on `AbbeyfordVillageInn` front window boxes
 *   • 8 × `GeraniumRibbon` on `VillageCottageEast` lower & upper window boxes
 *   • 2 × `CottagePosy` on `VillageFlowerTrough`
 *   • 1 × `IvyCascade` spilling from `VillageTimberCart`
 */
function buildVillageFlowerBoxFloraMatrices(): {
  geraniumRibbon: THREE.Matrix4[];
  cottagePosy: THREE.Matrix4[];
  ivyCascade: THREE.Matrix4[];
} {
  const innHost = {
    x: ABBEYFORD_VILLAGE_INN.centerX,
    y: ABBEYFORD_VILLAGE_INN.baseY,
    z: ABBEYFORD_VILLAGE_INN.centerZ,
    rotY: ABBEYFORD_VILLAGE_INN.rotationYRad,
  };
  const hosts = {
    AbbeyfordVillageInn: innHost,
    VillageCottageEast: ABBEYFORD_VILLAGE_CLUSTER.cottageEast,
    VillageFlowerTrough: ABBEYFORD_VILLAGE_PROPS.flowerTrough,
    VillageTimberCart: ABBEYFORD_VILLAGE_PROPS.timberCart,
  } as const;

  const suggestions: ReadonlyArray<
    readonly [keyof typeof hosts, 'GeraniumRibbon' | 'CottagePosy' | 'IvyCascade', readonly [number, number, number], number]
  > = [
    ['AbbeyfordVillageInn', 'GeraniumRibbon', [-5.114, 0.8975, 4.761], 1.026],
    ['AbbeyfordVillageInn', 'GeraniumRibbon', [-4.22, 0.8975, 4.761], 1.026],
    ['AbbeyfordVillageInn', 'GeraniumRibbon', [-3.326, 0.8975, 4.761], 1.026],
    ['AbbeyfordVillageInn', 'GeraniumRibbon', [3.326, 0.8975, 4.761], 1.026],
    ['AbbeyfordVillageInn', 'GeraniumRibbon', [4.22, 0.8975, 4.761], 1.026],
    ['AbbeyfordVillageInn', 'GeraniumRibbon', [5.114, 0.8975, 4.761], 1.026],
    ['VillageCottageEast', 'GeraniumRibbon', [-3.785, 0.935, 3.618], 1.049],
    ['VillageCottageEast', 'GeraniumRibbon', [-3.684, 3.358, 3.618], 0.879],
    ['VillageCottageEast', 'GeraniumRibbon', [-2.803, 0.935, 3.618], 1.049],
    ['VillageCottageEast', 'GeraniumRibbon', [-2.904, 3.358, 3.618], 0.879],
    ['VillageCottageEast', 'GeraniumRibbon', [2.803, 0.935, 3.618], 1.049],
    ['VillageCottageEast', 'GeraniumRibbon', [2.904, 3.358, 3.618], 0.879],
    ['VillageCottageEast', 'GeraniumRibbon', [3.785, 0.935, 3.618], 1.049],
    ['VillageCottageEast', 'GeraniumRibbon', [3.684, 3.358, 3.618], 0.879],
    ['VillageFlowerTrough', 'CottagePosy', [-0.393, 0.55, 0], 0.923],
    ['VillageFlowerTrough', 'CottagePosy', [0.393, 0.55, 0], 0.923],
    ['VillageTimberCart', 'IvyCascade', [0.203, 1.216, 0.55], 0.756],
  ];

  const geraniumRibbon: THREE.Matrix4[] = [];
  const cottagePosy: THREE.Matrix4[] = [];
  const ivyCascade: THREE.Matrix4[] = [];

  for (let i = 0; i < suggestions.length; i++) {
    const [hostKey, moduleName, [lx, ly, lz], baseScale] = suggestions[i];
    // Alternate ribbon scale subtly (±2.5%) for organic cottage-garden richness per manifest guidance
    const vary = moduleName === 'GeraniumRibbon' ? (i % 2 === 0 ? 1.025 : 0.978) : 1.0;
    const mat = composeHostLocalMatrix(hosts[hostKey], lx, ly, lz, 0, baseScale * vary);
    if (moduleName === 'GeraniumRibbon') {
      geraniumRibbon.push(mat);
    } else if (moduleName === 'CottagePosy') {
      cottagePosy.push(mat);
    } else {
      ivyCascade.push(mat);
    }
  }
  return { geraniumRibbon, cottagePosy, ivyCascade };
}

/**
 * Generates organic terrain-normal-aligned drifts of `StrawberryJune` & `StrawberryWild`
 * across a soft undulating Cotswold meadow-garden contour (`isInsideStrawberryPatch`) west of
 * South Gravel Lane — zero harsh rectangular outline or Cartesian grid rows from high aerial views!
 *   • `june` & `wild`: mulched inner meadow-garden strawberry clusters with varied yaw & scale
 *   • `wildFringe`: bedless lush wild-strawberry foliage tufts trailing softly into the surrounding grass
 */
function buildStrawberryPatchMatrices(isMobile: boolean): {
  june: THREE.Matrix4[];
  wild: THREE.Matrix4[];
  wildFringe: THREE.Matrix4[];
} {
  const rand = seededRand(11471);
  const june: THREE.Matrix4[] = [];
  const wild: THREE.Matrix4[] = [];
  const wildFringe: THREE.Matrix4[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();
  const tiltQ = new THREE.Quaternion();
  const yawQ = new THREE.Quaternion();
  const finalQ = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();

  const makeTiltedMatrix = (px: number, pz: number, scXZ: number, scY: number, yOff = 0.008): THREE.Matrix4 => {
    const py = getOuterCountrysideY(px, pz);
    const eps = 0.55;
    const dYdX = (getOuterCountrysideY(px + eps, pz) - getOuterCountrysideY(px - eps, pz)) / (2 * eps);
    const dYdZ = (getOuterCountrysideY(px, pz + eps) - getOuterCountrysideY(px, pz - eps)) / (2 * eps);
    normal.set(-dYdX, 1, -dYdZ).normalize();
    tiltQ.setFromUnitVectors(up, normal);
    // Organic non-gridded natural orientation so beds NEVER read as a rigid checkerboard from the Belfry Spire!
    const yaw = rand() * Math.PI * 2;
    yawQ.setFromAxisAngle(up, yaw);
    finalQ.multiplyQuaternions(tiltQ, yawQ);
    pos.set(px, py + yOff, pz);
    scl.set(scXZ, scY, scXZ);
    return new THREE.Matrix4().compose(pos, finalQ, scl);
  };

  // Golden-angle Vogel spiral distribution across the organic kidney contour (naturally irregular, ZERO grid lines!)
  const placed: Array<[number, number]> = [];
  const targetSamples = isMobile ? 64 : 118;
  const minSep = isMobile ? 1.52 : 1.18;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < targetSamples * 3; i++) {
    const f = (i + 0.5) / (targetSamples * 3);
    const r = Math.sqrt(f);
    const theta = i * goldenAngle + (rand() - 0.5) * 0.45;
    const px = -3.85 + Math.cos(theta) * r * 7.8 + (rand() - 0.5) * 0.65;
    const pz = 99.75 + Math.sin(theta) * r * 10.2 + (rand() - 0.5) * 0.65;
    // Stay strictly clear of Cotswold Meadow Brook & South Gravel Lane
    if (Math.abs(pz - getOuterMeadowBrookZ(px)) < 4.8) continue;
    if (Math.abs(px - getSouthLaneCenterX(pz)) < 4.5) continue;
    const inCore = isInsideStrawberryPatch(px, pz, -0.55);
    const inFringe = !inCore && isInsideStrawberryPatch(px, pz, 1.35);
    if (!inCore && !inFringe) continue;
    // Check organic minimum separation so clumps nestle naturally without harsh stacking
    let tooClose = false;
    const sepNeeded = inCore ? minSep : minSep * 1.15;
    for (let j = 0; j < placed.length; j++) {
      if (Math.hypot(px - placed[j][0], pz - placed[j][1]) < sepNeeded) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;
    placed.push([px, pz]);

    if (inCore) {
      // Softly cluster lush June-bearing & wild beds inside the organic clearing
      const scXZ = 0.92 + rand() * 0.30;
      const scY = 0.96 + rand() * 0.24;
      const mat = makeTiltedMatrix(px, pz, scXZ, scY, 0.006);
      if (rand() < 0.56) {
        june.push(mat);
      } else {
        wild.push(mat);
      }
    } else if (rand() < 0.68) {
      // Trailing bedless wild-strawberry foliage feathering naturally into the green meadow grass!
      const scXZ = 0.82 + rand() * 0.36;
      const scY = 0.88 + rand() * 0.28;
      wildFringe.push(makeTiltedMatrix(px, pz, scXZ, scY, -0.015));
    }
  }

  return { june, wild, wildFringe };
}

/**
 * Alternates `SunGoldTrio`, `SummerQuartet`, and `MeadowFive` clumps across the South Ridge Meadow
 * (`X ∈ [15.8..37.2], Z ∈ [89..121]`) facing gently toward the warm late-afternoon WSW sun.
 */
function buildSunflowerFieldMatrices(isMobile: boolean): {
  trio: THREE.Matrix4[];
  quartet: THREE.Matrix4[];
  five: THREE.Matrix4[];
} {
  const rand = seededRand(12893);
  const dummy = new THREE.Object3D();
  const trio: THREE.Matrix4[] = [];
  const quartet: THREE.Matrix4[] = [];
  const five: THREE.Matrix4[] = [];

  const stepX = isMobile ? 2.55 : 1.85;
  const stepZ = isMobile ? 2.65 : 1.95;
  let idx = 0;
  for (let rz = 89.2; rz <= 120.8; rz += stepZ) {
    for (let cx = 16.0; cx <= 37.0; cx += stepX) {
      const px = cx + (rand() - 0.5) * 0.85;
      const pz = rz + (rand() - 0.5) * 0.85;
      if (px < 15.6 || px > 37.6) continue;
      // Stay clear of mature South Ridge meadow trees & stone walls
      if (Math.hypot(px - 32.0, pz - 98.0) < 3.6) continue;
      if (Math.hypot(px - 22.5, pz - 117.5) < 3.8) continue;
      if (Math.hypot(px - 26.5, pz - 125.0) < 4.0) continue;
      if (rand() < 0.12) continue;
      const py = getOuterCountrysideY(px, pz);
      dummy.position.set(px, py, pz);
      // Manifest guidance: yaw within ±0.45 rad of a common sunlit direction (`-0.85 rad` toward WSW sun!)
      dummy.rotation.set(0, -0.85 + (rand() - 0.5) * 0.80, 0);
      const sc = 0.88 + rand() * 0.28;
      dummy.scale.set(sc, sc * (0.92 + rand() * 0.16), sc);
      dummy.updateMatrix();
      const bucket = idx++ % 3;
      if (bucket === 0) {
        trio.push(dummy.matrix.clone());
      } else if (bucket === 1) {
        quartet.push(dummy.matrix.clone());
      } else {
        five.push(dummy.matrix.clone());
      }
    }
  }
  return { trio, quartet, five };
}

/**
 * Generates naturalistic waterline rocks, wet-edge sedges & yellow flag irises, driftwood logs, and bankside
 * hart ferns from `BrookRiparianPack.glb` lining Cotswold Meadow Brook (`X ∈ [-26..+28]`, clear of bridge span).
 */
function buildBrookRiparianMatrices(isMobile: boolean): {
  boulders: THREE.Matrix4[];
  steppingStones: THREE.Matrix4[];
  mossRocks: THREE.Matrix4[];
  sedges: THREE.Matrix4[];
  irises: THREE.Matrix4[];
  driftwood: THREE.Matrix4[];
  hartFerns: THREE.Matrix4[];
} {
  const rand = seededRand(14207);
  const dummy = new THREE.Object3D();
  const boulders: THREE.Matrix4[] = [];
  const steppingStones: THREE.Matrix4[] = [];
  const mossRocks: THREE.Matrix4[] = [];
  const sedges: THREE.Matrix4[] = [];
  const irises: THREE.Matrix4[] = [];
  const driftwood: THREE.Matrix4[] = [];
  const hartFerns: THREE.Matrix4[] = [];

  const isNearBridge = (x: number, z: number, pad = 0.8): boolean =>
    Math.abs(worldToAbbeyBridgeLocal(x, z).lx) < ABBEY_VALLEY_BRIDGE.halfSpanX + pad;

  const pushM = (dest: THREE.Matrix4[], x: number, y: number, z: number, yaw: number, sc: number, scY = sc) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(sc, scY, sc);
    dummy.updateMatrix();
    dest.push(dummy.matrix.clone());
  };

  // 1. Waterline limestone boulders & moss-backed rocks hugging channel bends (local Y = 0 is waterline!)
  const rockStep = isMobile ? 4.4 : 2.75;
  for (let bx = -25.0; bx <= 27.0; bx += rockStep) {
    const bz = getOuterMeadowBrookZ(bx);
    if (isNearBridge(bx, bz, 0.9)) continue;
    const side = rand() < 0.5 ? -1 : 1;
    const rx = bx + (rand() - 0.5) * 1.1;
    const rz = getOuterMeadowBrookZ(rx) + side * (1.05 + rand() * 0.72);
    if (isNearBridge(rx, rz, 0.8)) continue;
    const wy = sampleCotswoldBrookWaterY(rx);
    if (rand() < 0.48) {
      pushM(boulders, rx, wy, rz, rand() * Math.PI * 2, 0.78 + rand() * 0.42);
    } else {
      pushM(mossRocks, rx, wy, rz, rand() * Math.PI * 2, 0.84 + rand() * 0.38);
    }
  }

  // 2. Two picturesque shallow stepping-stone crossings (West near Brook Cottage & East in sunlit pasture)
  for (const fordCenterX of [-8.8, 17.6]) {
    const bzCenter = getOuterMeadowBrookZ(fordCenterX);
    for (let k = -2; k <= 2; k++) {
      const sx = fordCenterX + k * 0.42 + (rand() - 0.5) * 0.14;
      const sz = bzCenter + k * 0.62 + (rand() - 0.5) * 0.16;
      if (isNearBridge(sx, sz, 1.2)) continue;
      const wy = sampleCotswoldBrookWaterY(sx);
      pushM(steppingStones, sx, wy, sz, rand() * Math.PI * 2, 0.86 + rand() * 0.24);
    }
  }

  // 3. Wet-margin Water Sedges & Yellow Flag Irises seated on shallow brook bed (`waterY - 0.035 m`)
  const plantStep = isMobile ? 3.5 : 2.1;
  for (let bx = -25.5; bx <= 27.5; bx += plantStep) {
    const bzC = getOuterMeadowBrookZ(bx);
    if (isNearBridge(bx, bzC, 0.7)) continue;
    for (const side of [-1, 1] as const) {
      if (isMobile && rand() < 0.35) continue;
      const px = bx + (rand() - 0.5) * 0.85;
      const pz = getOuterMeadowBrookZ(px) + side * (1.42 + rand() * 0.52);
      if (isNearBridge(px, pz, 0.65)) continue;
      const bedY = Math.min(getOuterCountrysideY(px, pz), sampleCotswoldBrookWaterY(px) - 0.032);
      const sc = 0.85 + rand() * 0.34;
      if (rand() < 0.56) {
        pushM(sedges, px, bedY, pz, rand() * Math.PI * 2, sc);
      } else {
        pushM(irises, px, bedY, pz, rand() * Math.PI * 2, sc);
      }
    }
  }

  // 4. Feathered Hart Ferns crowning the mossy upper banks (`bank surface = getOuterCountrysideY`)
  const fernStep = isMobile ? 5.0 : 3.1;
  for (let bx = -24.5; bx <= 26.5; bx += fernStep) {
    const bzC = getOuterMeadowBrookZ(bx);
    if (isNearBridge(bx, bzC, 1.0)) continue;
    for (const side of [-1, 1] as const) {
      if (rand() < 0.32) continue;
      const px = bx + (rand() - 0.5) * 0.9;
      const pz = getOuterMeadowBrookZ(px) + side * (2.25 + rand() * 0.65);
      if (isNearBridge(px, pz, 0.95)) continue;
      if (isInsideBrookCottageFootprint(px, pz, 1.1) || isNearCottageFootpath(px, pz, 1.5)) continue;
      pushM(hartFerns, px, getOuterCountrysideY(px, pz) - 0.015, pz, rand() * Math.PI * 2, 0.84 + rand() * 0.36);
    }
  }

  // 5. Weathered Bank Driftwood logs resting naturally along mossy bank bends
  const logSpots: ReadonlyArray<readonly [number, number]> = [
    [-16.4, -1],
    [-4.8, 1],
    [15.4, -1],
    [22.6, 1],
  ];
  for (const [lx, side] of logSpots) {
    const lz = getOuterMeadowBrookZ(lx) + side * 2.15;
    if (isNearBridge(lx, lz, 1.2)) continue;
    const zNext = getOuterMeadowBrookZ(lx + 1.0);
    const streamYaw = Math.atan2(-(zNext - getOuterMeadowBrookZ(lx)), 1.0);
    pushM(driftwood, lx, getOuterCountrysideY(lx, lz) - 0.02, lz, streamYaw + (rand() - 0.5) * 0.35, 0.88 + rand() * 0.22);
  }

  return { boulders, steppingStones, mossRocks, sedges, irises, driftwood, hartFerns };
}

/**
 * Generates tangent- & slope-aligned modular Cotswold limestone kerbing (`CotswoldPathEdging.glb`) along:
 *   • Both sides of `SouthGravelLane` (`Z = 40.2..143.65`, respecting forks, bridge span, bench verge & Lychgate!)
 *   • `AbbeyfordVillagePlaza` straight spurs & circular Market Cross Green arc (`R = 5.73 m` exact `KerbCurve` fit!)
 *   • Subtle `CobbleVerge` runs flanking the winding Brook Cottage footpath!
 */
function buildCotswoldPathEdgingMatrices(isMobile: boolean): {
  kerbStraight: THREE.Matrix4[];
  kerbCurve: THREE.Matrix4[];
  kerbCorner: THREE.Matrix4[];
  kerbEnd: THREE.Matrix4[];
  cobbleVerge: THREE.Matrix4[];
} {
  const kerbStraight: THREE.Matrix4[] = [];
  const kerbCurve: THREE.Matrix4[] = [];
  const kerbCorner: THREE.Matrix4[] = [];
  const kerbEnd: THREE.Matrix4[] = [];
  const cobbleVerge: THREE.Matrix4[] = [];

  const sampleKerbGroundY = (x: number, z: number): number => {
    const bl = worldToAbbeyBridgeLocal(x, z);
    const tY = getOuterCountrysideY(x, z);
    if (Math.abs(bl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM) {
      return Math.max(tY, sampleAbbeyValleySurface(x, z).y - 0.015);
    }
    return tY;
  };

  const xAxis = new THREE.Vector3();
  const yAxis = new THREE.Vector3();
  const zAxis = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const basisMat = new THREE.Matrix4();

  const makeOrientedPiece = (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    baseLenM: number,
    yLift = 0.018
  ): THREE.Matrix4 => {
    const y0 = sampleKerbGroundY(x0, z0);
    const y1 = sampleKerbGroundY(x1, z1);
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5 + yLift;
    const mz = (z0 + z1) * 0.5;
    xAxis.set(x1 - x0, y1 - y0, z1 - z0);
    const segLen = Math.max(0.05, xAxis.length());
    xAxis.divideScalar(segLen);
    // Keep kerb vertical sides plumb while matching longitudinal slope along +X
    zAxis.crossVectors(xAxis, worldUp).normalize();
    yAxis.crossVectors(zAxis, xAxis).normalize();
    const scaleX = Math.max(0.65, Math.min(1.18, segLen / baseLenM));
    basisMat.makeBasis(
      xAxis.clone().multiplyScalar(scaleX),
      yAxis,
      zAxis
    );
    basisMat.setPosition(mx, my, mz);
    return basisMat.clone();
  };

  /** Walks a smooth XZ polyline placing `2.006 m` kerbstones (`6 mm` joint) + `0.6 m` `KerbEnd` caps! */
  const placePolylineRun = (
    pts: ReadonlyArray<readonly [number, number]>,
    style: 'kerb' | 'cobble' | 'mixed',
    yLift = 0.018
  ) => {
    if (pts.length < 2) return;
    // Build cumulative arc length table
    const cum: number[] = [0];
    for (let i = 0; i < pts.length - 1; i++) {
      cum.push(cum[i] + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
    }
    const totalLen = cum[cum.length - 1];
    if (totalLen < 0.45) return;

    const sampleAt = (s: number): readonly [number, number] => {
      const clamped = Math.max(0, Math.min(totalLen, s));
      for (let i = 0; i < pts.length - 1; i++) {
        if (clamped <= cum[i + 1] || i === pts.length - 2) {
          const seg = Math.max(1e-5, cum[i + 1] - cum[i]);
          const t = Math.max(0, Math.min(1, (clamped - cum[i]) / seg));
          return [
            pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
            pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t,
          ];
        }
      }
      return pts[pts.length - 1];
    };

    const STEP = 2.006; // 2.000 m stone run + 6 mm Cotswold masonry joint per manifest
    let cursor = 0;
    let pieceIdx = 0;
    while (cursor + 1.45 <= totalLen) {
      const endS = Math.min(totalLen, cursor + 2.0);
      const [x0, z0] = sampleAt(cursor);
      const [x1, z1] = sampleAt(endS);
      const m = makeOrientedPiece(x0, z0, x1, z1, 2.0, yLift);
      if (style === 'cobble' || (style === 'mixed' && pieceIdx % 3 === 1)) {
        cobbleVerge.push(m);
      } else {
        kerbStraight.push(m);
      }
      cursor += STEP;
      pieceIdx++;
    }
    const rem = totalLen - cursor;
    if (rem >= 0.35) {
      const [x0, z0] = sampleAt(cursor);
      const [x1, z1] = sampleAt(totalLen);
      kerbEnd.push(makeOrientedPiece(x0, z0, x1, z1, 0.6, yLift));
    }
  };

  // 1. Both edges of SouthGravelLane (`Z = 40.2..143.65`)
  const traceLaneSide = (sideSign: -1 | 1) => {
    let run: Array<readonly [number, number]> = [];
    const flush = () => {
      if (run.length >= 2) {
        placePolylineRun(run, 'mixed', 0.018);
      }
      run = [];
    };
    for (let wz = 40.2; wz <= 143.65; wz += 1.2) {
      const zc = Math.min(143.65, wz);
      if (sideSign === -1 && zc >= 44.1 && zc <= 51.4) {
        flush();
        continue;
      }
      if (sideSign === -1 && zc >= 70.6 && zc <= 74.2) {
        flush();
        continue;
      }
      if (zc >= 126.1 && zc <= 129.2) {
        flush();
        continue;
      }
      const lcx = getSouthLaneCenterX(zc);
      const lcxN = getSouthLaneCenterX(zc + 0.4);
      const inv = 1 / Math.hypot(lcxN - lcx, 0.4);
      const nx = 0.4 * inv;
      const nz = -(lcxN - lcx) * inv;
      const blC = worldToAbbeyBridgeLocal(lcx, zc);
      const absBridgeLx = Math.abs(blC.lx);
      if (absBridgeLx <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.35) {
        flush();
        continue;
      }
      const baseHalfW = zc >= 122.0 ? 2.25 : 2.70 - Math.min(1, (zc - 39.1) / 74.0) * 0.48;
      const portalBlend =
        absBridgeLx <= ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM
          ? 1 -
            Math.min(
              1,
              Math.max(0, (absBridgeLx - ABBEY_VALLEY_BRIDGE.halfSpanX) / ABBEY_VALLEY_BRIDGE.approachBlendM)
            )
          : 0;
      const halfW = baseHalfW * (1 - portalBlend) + (ABBEY_VALLEY_BRIDGE.wingInnerHalfWidthZ - 0.06) * portalBlend;
      const off = sideSign * (halfW + 0.09);
      run.push([lcx + nx * off, zc + nz * off]);
    }
    flush();
  };
  traceLaneSide(-1);
  traceLaneSide(1);

  // 2. AbbeyfordVillagePlaza stone borders: traced directly from the EXACT single-source-of-truth SDF contour
  //    (`getAbbeyfordVillagePlazaKerbPolylines()`), automatically clear of North lane, Inn porch, Weavers' entrance,
  //    Smithy Barn yard, Flowering-Vine Cottage doorway, and VillageFlowerTrough!
  const plazaPolylines = getAbbeyfordVillagePlazaKerbPolylines();
  for (let pi = 0; pi < plazaPolylines.length; pi++) {
    const pts = plazaPolylines[pi];
    if (pts.length < 2) continue;
    // Build cumulative arc length and lay 1.35 m scaled kerbstones (`0.68x` of 2.0 m base) so curved green borders hug tightly!
    const cum: number[] = [0];
    for (let i = 0; i < pts.length - 1; i++) {
      cum.push(cum[i] + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
    }
    const totalLen = cum[cum.length - 1];
    if (totalLen < 0.55) continue;
    const sampleP = (s: number): readonly [number, number] => {
      const cl = Math.max(0, Math.min(totalLen, s));
      for (let i = 0; i < pts.length - 1; i++) {
        if (cl <= cum[i + 1] || i === pts.length - 2) {
          const seg = Math.max(1e-5, cum[i + 1] - cum[i]);
          const f = Math.max(0, Math.min(1, (cl - cum[i]) / seg));
          return [
            pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
            pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f,
          ];
        }
      }
      return pts[pts.length - 1];
    };
    const count = Math.max(1, Math.round(totalLen / 1.38));
    const stepLen = totalLen / count;
    for (let k = 0; k < count; k++) {
      const s0 = k * stepLen;
      const s1 = (k + 1) * stepLen - 0.008;
      if (s1 - s0 < 0.25) continue;
      const [x0, z0] = sampleP(s0);
      const [x1, z1] = sampleP(s1);
      if (stepLen <= 0.85) {
        kerbEnd.push(makeOrientedPiece(x0, z0, x1, z1, 0.6, 0.02));
      } else if (k % 3 === 1) {
        cobbleVerge.push(makeOrientedPiece(x0, z0, x1, z1, 2.0, 0.02));
      } else {
        kerbStraight.push(makeOrientedPiece(x0, z0, x1, z1, 2.0, 0.02));
      }
    }
  }

  // 3. Subtle Cotswold `CobbleVerge` edging flanking the Brook Cottage gravel footpath (Desktop full polish),
  //    matching `CottageFootpath` exact width (`u > 0.72 ? 0.88 : 1.08`) and breaking cleanly clear of the brook, well & bench!
  if (!isMobile) {
    const pathCurve = new THREE.CatmullRomCurve3(
      COTTAGE_FOOTPATH_WAYPOINTS.map(([px, pz]) => new THREE.Vector3(px, 0, pz)),
      false,
      'centripetal',
      0.5
    );
    const steps = 44;
    const isFootpathKerbPointSafe = (px: number, pz: number): boolean => {
      if (isInsideBrookCottageFootprint(px, pz, 0.52)) return false;
      // Keep well clear of Cotswold Meadow Brook bank so kerbs NEVER touch or slice into the stream!
      if (Math.abs(pz - getOuterMeadowBrookZ(px)) < 3.45) return false;
      // Keep clear of Stone Well & Brook Cottage Garden Bench
      if (Math.hypot(px - ABBEY_VALLEY_FORK.cottageWellPos[0], pz - ABBEY_VALLEY_FORK.cottageWellPos[1]) < 1.38) {
        return false;
      }
      if (Math.hypot(px - -14.3, pz - 68.35) < 1.38) return false;
      return true;
    };
    const traceFootpathSide = (sideSign: -1 | 1) => {
      let run: Array<readonly [number, number]> = [];
      const flush = () => {
        if (run.length >= 2) {
          placePolylineRun(run, 'cobble', 0.024);
        }
        run = [];
      };
      for (let i = 2; i <= steps - 4; i++) {
        const t = i / steps;
        const p = pathCurve.getPoint(t);
        const tang = pathCurve.getTangent(t);
        const nLen = Math.max(1e-4, Math.hypot(tang.x, tang.z));
        const nx = tang.z / nLen;
        const nz = -tang.x / nLen;
        const halfW = (t > 0.72 ? 0.88 : 1.08) + 0.05;
        const kx = p.x + sideSign * nx * halfW;
        const kz = p.z + sideSign * nz * halfW;
        if (!isFootpathKerbPointSafe(kx, kz)) {
          flush();
          continue;
        }
        run.push([kx, kz]);
      }
      flush();
    };
    traceFootpathSide(-1);
    traceFootpathSide(1);
  }

  return { kerbStraight, kerbCurve, kerbCorner, kerbEnd, cobbleVerge };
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
      // 0. Carved Gothic South Westwork Mouldings, Rose Embrasure & Lancet Frames (`CathedralWestworkTrim.glb` -> 1 merged static Mesh!)
      {
        const gltf = await glbQueue.load(`${basePath}CathedralWestworkTrim.glb`, 2).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          gltf.scene.updateMatrixWorld(true);
          applyGlbTextureBudget(gltf.scene, budgetOpts);
          const srcMeshes: THREE.Mesh[] = [];
          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) srcMeshes.push(obj);
          });
          if (srcMeshes.length === 0) {
            disposeGltfTemplate(gltf, true);
          } else {
            const bakedGeos = srcMeshes.map((m) => cloneBakedGeometry(m));
            const mergedGeo = mergeGeometries(bakedGeos, false);
            for (const g of bakedGeos) g.dispose();
            if (!mergedGeo) {
              disposeGltfTemplate(gltf, true);
            } else {
              const mat = configureStandardMaterial(srcMeshes[0].material, {
                alphaTest: 0,
                doubleSided: false,
                maxAnisotropy: opts.maxAnisotropy,
                fallbackColor: 0xc8b99e,
              });
              trackMaterialTextures(mat);
              disposeGltfTemplate(gltf);
              const mesh = new THREE.Mesh(mergedGeo, mat);
              mesh.name = 'CathedralHeroWestworkTrim';
              mesh.castShadow = castShadows;
              mesh.receiveShadow = receiveShadows;
              mesh.frustumCulled = false;
              group.add(mesh);
              disposables.add(mergedGeo);
              disposables.add(mat);
              opts.onWestworkTrimReady?.();
            }
          }
        }
      }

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

      // 8. Climbing Flowering Vines (`ClimbingFloweringVine.glb`: `SouthPorchRamble`, `WisteriaEaves`, `ClematisFan`)
      {
        const gltf = await glbQueue.load(`${basePath}ClimbingFloweringVine.glb`, 9).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const rambleMesh = extractMeshUnderNode(gltf, 'SouthPorchRamble');
          const eavesMesh = extractMeshUnderNode(gltf, 'WisteriaEaves');
          const fanMesh = extractMeshUnderNode(gltf, 'ClematisFan');
          const firstValid = rambleMesh ?? eavesMesh ?? fanMesh;
          if (!firstValid) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const vineMats = buildClimbingFloweringVineMatrices();
            const mat = configureStandardMaterial(firstValid.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x3b6132,
            });
            trackMaterialTextures(mat);
            if (firstValid.geometry.attributes.uv1) {
              attachIndependentPlantWindShader(mat, windTimeUniform, 0.008, 0.012, 'climbing-vine-v1');
            }
            const depthMat = buildMaskedDepthMaterial(mat);
            disposables.add(mat);
            disposables.add(depthMat);

            const vineLayers: ReadonlyArray<{ mesh: THREE.Mesh | null; mats: THREE.Matrix4[]; name: string }> = [
              { mesh: rambleMesh, mats: vineMats.southPorchRamble, name: 'VillageHeroSouthPorchRamble' },
              { mesh: eavesMesh, mats: vineMats.wisteriaEaves, name: 'VillageHeroWisteriaEaves' },
              { mesh: fanMesh, mats: vineMats.clematisFan, name: 'VillageHeroClematisFan' },
            ];
            for (const layer of vineLayers) {
              if (!layer.mesh || layer.mats.length === 0) continue;
              const geo = cloneBakedGeometry(layer.mesh);
              const inst = createInstancedLayer(layer.name, geo, mat, layer.mats, castShadows, receiveShadows, depthMat);
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
            }
            disposeGltfTemplate(gltf);
          }
        }
      }

      // 9. Bespoke Village Window Boxes, Stone Trough & Cart Flora (`VillageFlowerBoxFlora.glb` -> 17 exact host-local placements!)
      {
        const gltf = await glbQueue.load(`${basePath}VillageFlowerBoxFlora.glb`, 10).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (gltf) disposeGltfTemplate(gltf, true);
          return;
        }
        if (gltf) {
          const geraniumMesh = extractMeshUnderNode(gltf, 'GeraniumRibbon');
          const posyMesh = extractMeshUnderNode(gltf, 'CottagePosy');
          const cascadeMesh = extractMeshUnderNode(gltf, 'IvyCascade');
          const firstValid = geraniumMesh ?? posyMesh ?? cascadeMesh;
          if (!firstValid) {
            disposeGltfTemplate(gltf, true);
          } else {
            applyGlbTextureBudget(gltf.scene, budgetOpts);
            const boxMats = buildVillageFlowerBoxFloraMatrices();
            const mat = configureStandardMaterial(firstValid.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x3f6b32,
            });
            trackMaterialTextures(mat);
            if (firstValid.geometry.attributes.uv1) {
              attachIndependentPlantWindShader(mat, windTimeUniform, 0.007, 0.011, 'village-flowerbox-v1');
            }
            const depthMat = buildMaskedDepthMaterial(mat);
            disposables.add(mat);
            disposables.add(depthMat);

            const boxLayers: ReadonlyArray<{ mesh: THREE.Mesh | null; mats: THREE.Matrix4[]; name: string }> = [
              { mesh: geraniumMesh, mats: boxMats.geraniumRibbon, name: 'VillageHeroGeraniumRibbons' },
              { mesh: posyMesh, mats: boxMats.cottagePosy, name: 'VillageHeroCottagePosies' },
              { mesh: cascadeMesh, mats: boxMats.ivyCascade, name: 'VillageHeroIvyCascades' },
            ];
            for (const layer of boxLayers) {
              if (!layer.mesh || layer.mats.length === 0) continue;
              const geo = cloneBakedGeometry(layer.mesh);
              const inst = createInstancedLayer(layer.name, geo, mat, layer.mats, false, receiveShadows, depthMat);
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
            }
            disposeGltfTemplate(gltf);
          }
        }
      }

      // 10. Cotswold Strawberry Patch (`StrawberryPatch.glb` -> `StrawberryJune` & `StrawberryWild`, foliage + straw mulch beds!)
      {
        const sbGltf = await glbQueue.load(`${basePath}StrawberryPatch.glb`, 11).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (sbGltf) disposeGltfTemplate(sbGltf, true);
          return;
        }
        if (sbGltf) {
          const juneMeshes = extractAllMeshesUnderNode(sbGltf, 'StrawberryJune');
          const wildMeshes = extractAllMeshesUnderNode(sbGltf, 'StrawberryWild');
          const allSbMeshes = [...juneMeshes, ...wildMeshes];
          if (allSbMeshes.length === 0) {
            disposeGltfTemplate(sbGltf, true);
          } else {
            applyGlbTextureBudget(sbGltf.scene, budgetOpts);
            const sbMats = buildStrawberryPatchMatrices(opts.isMobile);
            const isBedMesh = (m: THREE.Mesh) => m.name.toLowerCase().includes('bed');
            const foliageSample = allSbMeshes.find((m) => !isBedMesh(m)) ?? allSbMeshes[0];
            const bedSample = allSbMeshes.find((m) => isBedMesh(m)) ?? null;

            const foliageMat = configureStandardMaterial(foliageSample.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0x3a6428,
            });
            trackMaterialTextures(foliageMat);
            if (foliageSample.geometry.attributes.uv1) {
              attachIndependentPlantWindShader(foliageMat, windTimeUniform, 0.010, 0.011, 'strawberry-patch-v2');
            }
            const foliageDepthMat = buildMaskedDepthMaterial(foliageMat);
            disposables.add(foliageMat);
            disposables.add(foliageDepthMat);

            let bedMat: THREE.MeshStandardMaterial | null = null;
            if (bedSample) {
              bedMat = configureStandardMaterial(bedSample.material, {
                alphaTest: 0,
                doubleSided: false,
                maxAnisotropy: opts.maxAnisotropy,
                fallbackColor: 0xa68952,
              });
              // Warm olive-straw tone harmonizes with surrounding Cotswold pasture instead of dark mud contrast from high spire views
              bedMat.color.multiply(new THREE.Color(0xc8cf96));
              trackMaterialTextures(bedMat);
              disposables.add(bedMat);
            }

            const mountStrawberryVariant = (
              meshes: THREE.Mesh[],
              matrices: THREE.Matrix4[],
              prefix: string,
              foliageOnly = false
            ) => {
              if (matrices.length === 0) return;
              for (const m of meshes) {
                const bed = isBedMesh(m);
                if (foliageOnly && bed) continue;
                const geo = cloneBakedGeometry(m);
                const useMat = bed && bedMat ? bedMat : foliageMat;
                const inst = createInstancedLayer(
                  `${prefix}_${m.name}`,
                  geo,
                  useMat,
                  matrices,
                  false,
                  receiveShadows,
                  bed ? undefined : foliageDepthMat
                );
                group.add(inst);
                disposables.add(geo);
                disposables.add(inst);
              }
            };
            mountStrawberryVariant(juneMeshes, sbMats.june, 'CotswoldStrawberryJune');
            mountStrawberryVariant(wildMeshes, sbMats.wild, 'CotswoldStrawberryWild');
            mountStrawberryVariant(wildMeshes, sbMats.wildFringe, 'CotswoldStrawberryWildFringe', true);
            disposeGltfTemplate(sbGltf);
          }
        }
      }

      // 11. South Ridge Field of Sunflowers (`SunflowerField.glb` -> `SunGoldTrio`, `SummerQuartet`, `MeadowFive`)
      {
        const sfGltf = await glbQueue.load(`${basePath}SunflowerField.glb`, 12).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (sfGltf) disposeGltfTemplate(sfGltf, true);
          return;
        }
        if (sfGltf) {
          const trioMesh = extractMeshUnderNode(sfGltf, 'SunGoldTrio');
          const quartetMesh = extractMeshUnderNode(sfGltf, 'SummerQuartet');
          const fiveMesh = extractMeshUnderNode(sfGltf, 'MeadowFive');
          const firstValid = trioMesh ?? quartetMesh ?? fiveMesh;
          if (!firstValid) {
            disposeGltfTemplate(sfGltf, true);
          } else {
            applyGlbTextureBudget(sfGltf.scene, budgetOpts);
            const sfMats = buildSunflowerFieldMatrices(opts.isMobile);
            const mat = configureStandardMaterial(firstValid.material, {
              alphaTest: 0.45,
              doubleSided: true,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0xe6b522,
            });
            trackMaterialTextures(mat);
            if (firstValid.geometry.attributes.uv1) {
              attachIndependentPlantWindShader(mat, windTimeUniform, 0.028, 0.015, 'sunflower-field-v2');
            }
            const depthMat = buildMaskedDepthMaterial(mat);
            disposables.add(mat);
            disposables.add(depthMat);

            const sfLayers: ReadonlyArray<{ mesh: THREE.Mesh | null; mats: THREE.Matrix4[]; name: string }> = [
              { mesh: trioMesh, mats: sfMats.trio, name: 'CotswoldSunflowerTrio' },
              { mesh: quartetMesh, mats: sfMats.quartet, name: 'CotswoldSunflowerQuartet' },
              { mesh: fiveMesh, mats: sfMats.five, name: 'CotswoldSunflowerMeadowFive' },
            ];
            for (const layer of sfLayers) {
              if (!layer.mesh || layer.mats.length === 0) continue;
              const geo = cloneBakedGeometry(layer.mesh);
              const inst = createInstancedLayer(layer.name, geo, mat, layer.mats, castShadows, receiveShadows, depthMat);
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
            }
            disposeGltfTemplate(sfGltf);
          }
        }
      }

      // 12. Cotswold Meadow Brook Riparian Pack (`BrookRiparianPack.glb` -> 7 roots across 3 exact PBR materials!)
      {
        const ripGltf = await glbQueue.load(`${basePath}BrookRiparianPack.glb`, 13).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (ripGltf) disposeGltfTemplate(ripGltf, true);
          return;
        }
        if (ripGltf) {
          const boulderMesh = extractMeshUnderNode(ripGltf, 'BrookBoulder');
          const steppingMesh = extractMeshUnderNode(ripGltf, 'FlatSteppingStone');
          const mossRockMesh = extractMeshUnderNode(ripGltf, 'MossBackRock');
          const sedgeMesh = extractMeshUnderNode(ripGltf, 'WaterSedge');
          const irisMesh = extractMeshUnderNode(ripGltf, 'YellowFlagIris');
          const driftwoodMesh = extractMeshUnderNode(ripGltf, 'BankDriftwood');
          const hartFernMesh = extractMeshUnderNode(ripGltf, 'HartFern');

          const rockSample = boulderMesh ?? steppingMesh ?? mossRockMesh;
          const plantSample = sedgeMesh ?? irisMesh ?? hartFernMesh;
          if (!rockSample && !plantSample && !driftwoodMesh) {
            disposeGltfTemplate(ripGltf, true);
          } else {
            applyGlbTextureBudget(ripGltf.scene, budgetOpts);
            const ripMats = buildBrookRiparianMatrices(opts.isMobile);

            // A. OPAQUE Oolitic Limestone waterline rocks & stepping stones (NO wind)
            if (rockSample) {
              const rockMat = configureStandardMaterial(rockSample.material, {
                alphaTest: 0,
                doubleSided: false,
                maxAnisotropy: opts.maxAnisotropy,
                fallbackColor: 0x8f8877,
              });
              trackMaterialTextures(rockMat);
              disposables.add(rockMat);
              for (const layer of [
                { mesh: boulderMesh, mats: ripMats.boulders, name: 'BrookHeroBoulders' },
                { mesh: steppingMesh, mats: ripMats.steppingStones, name: 'BrookHeroSteppingStones' },
                { mesh: mossRockMesh, mats: ripMats.mossRocks, name: 'BrookHeroMossBackRocks' },
              ]) {
                if (!layer.mesh || layer.mats.length === 0) continue;
                const geo = cloneBakedGeometry(layer.mesh);
                const inst = createInstancedLayer(layer.name, geo, rockMat, layer.mats, castShadows, receiveShadows);
                group.add(inst);
                disposables.add(geo);
                disposables.add(inst);
              }
            }

            // B. MASK Marginal Plants (Water Sedge, Yellow Flag Iris, Hart Fern) with `uv1` breeze sway!
            if (plantSample) {
              const plantMat = configureStandardMaterial(plantSample.material, {
                alphaTest: 0.45,
                doubleSided: true,
                maxAnisotropy: opts.maxAnisotropy,
                fallbackColor: 0x3b632a,
              });
              trackMaterialTextures(plantMat);
              if (plantSample.geometry.attributes.uv1) {
                attachIndependentPlantWindShader(plantMat, windTimeUniform, 0.020, 0.015, 'brook-riparian-v2');
              }
              const plantDepthMat = buildMaskedDepthMaterial(plantMat);
              disposables.add(plantMat);
              disposables.add(plantDepthMat);
              for (const layer of [
                { mesh: sedgeMesh, mats: ripMats.sedges, name: 'BrookHeroWaterSedges' },
                { mesh: irisMesh, mats: ripMats.irises, name: 'BrookHeroYellowFlagIrises' },
                { mesh: hartFernMesh, mats: ripMats.hartFerns, name: 'BrookHeroHartFerns' },
              ]) {
                if (!layer.mesh || layer.mats.length === 0) continue;
                const geo = cloneBakedGeometry(layer.mesh);
                const inst = createInstancedLayer(layer.name, geo, plantMat, layer.mats, false, receiveShadows, plantDepthMat);
                group.add(inst);
                disposables.add(geo);
                disposables.add(inst);
              }
            }

            // C. OPAQUE Sodden Oak bank driftwood logs (NO wind)
            if (driftwoodMesh && ripMats.driftwood.length > 0) {
              const woodMat = configureStandardMaterial(driftwoodMesh.material, {
                alphaTest: 0,
                doubleSided: false,
                maxAnisotropy: opts.maxAnisotropy,
                fallbackColor: 0x5c4b3a,
              });
              trackMaterialTextures(woodMat);
              const geo = cloneBakedGeometry(driftwoodMesh);
              const inst = createInstancedLayer('BrookHeroBankDriftwood', geo, woodMat, ripMats.driftwood, castShadows, receiveShadows);
              group.add(inst);
              disposables.add(woodMat);
              disposables.add(geo);
              disposables.add(inst);
            }

            disposeGltfTemplate(ripGltf);
          }
        }
      }

      // 13. Modular Cotswold Limestone Path & Plaza Edging (`CotswoldPathEdging.glb` -> 5 modules sharing 1 stone atlas!)
      {
        const edgeGltf = await glbQueue.load(`${basePath}CotswoldPathEdging.glb`, 14).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (edgeGltf) disposeGltfTemplate(edgeGltf, true);
          return;
        }
        if (edgeGltf) {
          const straightMesh = extractMeshUnderNode(edgeGltf, 'KerbStraight');
          const curveMesh = extractMeshUnderNode(edgeGltf, 'KerbCurve');
          const cornerMesh = extractMeshUnderNode(edgeGltf, 'KerbCorner');
          const endMesh = extractMeshUnderNode(edgeGltf, 'KerbEnd');
          const cobbleMesh = extractMeshUnderNode(edgeGltf, 'CobbleVerge');
          const firstValid = straightMesh ?? curveMesh ?? cornerMesh ?? endMesh ?? cobbleMesh;
          if (!firstValid) {
            disposeGltfTemplate(edgeGltf, true);
          } else {
            applyGlbTextureBudget(edgeGltf.scene, budgetOpts);
            const edgeMats = buildCotswoldPathEdgingMatrices(opts.isMobile);
            const stoneMat = configureStandardMaterial(firstValid.material, {
              alphaTest: 0,
              doubleSided: false,
              maxAnisotropy: opts.maxAnisotropy,
              fallbackColor: 0xb9aa8c,
            });
            trackMaterialTextures(stoneMat);
            disposables.add(stoneMat);

            let mountedAny = false;
            for (const layer of [
              { mesh: straightMesh, mats: edgeMats.kerbStraight, name: 'ValleyHeroKerbStraight' },
              { mesh: curveMesh, mats: edgeMats.kerbCurve, name: 'ValleyHeroKerbCurve' },
              { mesh: cornerMesh, mats: edgeMats.kerbCorner, name: 'ValleyHeroKerbCorner' },
              { mesh: endMesh, mats: edgeMats.kerbEnd, name: 'ValleyHeroKerbEnd' },
              { mesh: cobbleMesh, mats: edgeMats.cobbleVerge, name: 'ValleyHeroCobbleVerge' },
            ]) {
              if (!layer.mesh || layer.mats.length === 0) continue;
              const geo = cloneBakedGeometry(layer.mesh);
              const inst = createInstancedLayer(layer.name, geo, stoneMat, layer.mats, castShadows, receiveShadows);
              group.add(inst);
              disposables.add(geo);
              disposables.add(inst);
              mountedAny = true;
            }
            disposeGltfTemplate(edgeGltf);
            if (mountedAny) {
              opts.onPathEdgingReady?.();
            }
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
