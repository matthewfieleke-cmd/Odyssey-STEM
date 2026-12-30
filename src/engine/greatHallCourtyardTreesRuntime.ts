/**
 * GPU-Instanced Museum-Grade Courtyard Tree Runtime (`OakTree.glb` & `CypressTree.glb`).
 *
 * Loads both Draco-compressed hero abbey trees lazily on Desktop & Mobile/iPad (`!lowPoly`)
 * using Three.js `GLTFLoader` + self-hosted `DRACOLoader`, rendering all 12 trees across the
 * walled courtyard & North Apse orchard in just 4 GPU `InstancedMesh` draw calls!
 *
 * Highlights matching `Abbey-Trees.pdf` specifications:
 *   • Model scale kept cleanly at `1.0` (roots extend `8 cm` below `y = 0` for airtight grounding)
 *   • Per-instance deterministic Y-rotation (`tree.seed * 1.37`) so every silhouette reads uniquely
 *   • Custom `uv1` tip-weighted breeze sway shader applied strictly to `OakFoliage` & `CypressFoliage`
 *     (`uv1.x`: 0 at branch attachment -> 1 at leaf tip; `uv1.y`: per-spray phase offset)
 *   • Alpha-tested `customDepthMaterial` (`alphaTest: 0.45`) on foliage so afternoon sunlight casts
 *     lacy dappled oak & cypress shadows across the Cotswold flagstones!
 */

import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { COURTYARD_TREES } from './greatHallCourtyardMath';
import { getOuterCountrysideY } from './greatHallCourtyardGeometry';

interface TreeInstancePlacement {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly scale: number;
  readonly seed: number;
}

/**
 * Curated semi-open English Cotswold near-countryside oak groves & slender cypresses
 * outside all four abbey walls (flanking the winding South lane without blocking the open
 * valley sightline, and peeking picturesquely above the West, East, and North abbey walls!).
 */
const OUTER_COUNTRYSIDE_TREES: ReadonlyArray<{
  readonly kind: 'oak' | 'cypress';
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly seed: number;
}> = [
  // South Cotswold valley lane flanks (`z = 46..84m` — frames the winding lane & dry-stone walls right through the gate!)
  { kind: 'oak', x: -11.5, z: 48.0, scale: 1.12, seed: 211 },
  { kind: 'oak', x: 14.5, z: 51.0, scale: 1.18, seed: 223 },
  { kind: 'oak', x: -4.8, z: 66.5, scale: 1.26, seed: 233 },
  { kind: 'oak', x: -24.5, z: 62.0, scale: 1.18, seed: 227 },
  { kind: 'oak', x: 25.5, z: 68.0, scale: 1.22, seed: 229 },
  { kind: 'oak', x: 17.5, z: 82.0, scale: 1.26, seed: 239 },
  { kind: 'cypress', x: -8.6, z: 45.2, scale: 1.00, seed: 241 },
  { kind: 'cypress', x: 10.6, z: 46.8, scale: 1.04, seed: 251 },
  // West rolling abbey meadows (`x = -29..-48m` — crowns peeking gracefully over the West wall!)
  { kind: 'oak', x: -30.5, z: 26.5, scale: 1.10, seed: 257 },
  { kind: 'oak', x: -35.0, z: 6.5, scale: 1.16, seed: 263 },
  { kind: 'oak', x: -32.0, z: -15.5, scale: 1.06, seed: 269 },
  { kind: 'oak', x: -37.5, z: -38.0, scale: 1.18, seed: 271 },
  { kind: 'cypress', x: -28.0, z: -4.5, scale: 1.04, seed: 277 },
  // East rolling abbey meadows (`x = +29..+48m` — crowns peeking gracefully over the East wall!)
  { kind: 'oak', x: 31.5, z: 28.0, scale: 1.12, seed: 281 },
  { kind: 'oak', x: 36.5, z: 8.5, scale: 1.18, seed: 283 },
  { kind: 'oak', x: 32.5, z: -14.0, scale: 1.08, seed: 293 },
  { kind: 'oak', x: 38.0, z: -39.5, scale: 1.20, seed: 307 },
  { kind: 'cypress', x: 28.5, z: -2.0, scale: 1.02, seed: 311 },
  // North Apse distant orchard groves (`z = -56..-76m` — framing the North wall horizon!)
  { kind: 'oak', x: -20.5, z: -58.5, scale: 1.14, seed: 313 },
  { kind: 'oak', x: 6.5, z: -64.0, scale: 1.20, seed: 317 },
  { kind: 'oak', x: 24.5, z: -57.0, scale: 1.12, seed: 331 },
  { kind: 'cypress', x: -7.5, z: -56.5, scale: 0.98, seed: 337 },
];

export interface GreatHallCourtyardTreesOptions {
  readonly treesBasePath: string;
  readonly dracoDecoderPath?: string;
  readonly lowPoly: boolean;
  readonly isMobile: boolean;
  readonly maxAnisotropy: number;
  readonly onReady?: () => void;
}

export interface GreatHallCourtyardTreesRuntime {
  readonly group: THREE.Group;
  readonly isLoaded: () => boolean;
  readonly startLoading: () => void;
  readonly update: (timeSec: number, reducedMotion: boolean) => void;
  readonly dispose: () => void;
}

interface ExtractedTreeParts {
  barkGeo: THREE.BufferGeometry;
  barkMat: THREE.MeshStandardMaterial;
  foliageGeo: THREE.BufferGeometry;
  foliageMat: THREE.MeshStandardMaterial;
}

function extractTreeParts(gltf: GLTF, maxAnisotropy: number): ExtractedTreeParts | null {
  let barkMesh: THREE.Mesh | null = null;
  let foliageMesh: THREE.Mesh | null = null;

  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const nameLower = `${obj.name} ${(obj.material as THREE.Material | undefined)?.name ?? ''}`.toLowerCase();
    if (nameLower.includes('foliage') || nameLower.includes('leaf')) {
      foliageMesh = obj;
    } else if (nameLower.includes('bark') || nameLower.includes('trunk')) {
      barkMesh = obj;
    } else if (!barkMesh) {
      barkMesh = obj;
    } else if (!foliageMesh) {
      foliageMesh = obj;
    }
  });

  if (!barkMesh || !foliageMesh) return null;

  const prepMesh = (
    mesh: THREE.Mesh,
    isFoliage: boolean
  ): { geo: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial } => {
    const geo = mesh.geometry.clone();
    // Bake node transform cleanly into geometry if not identity
    if (!mesh.matrixWorld.equals(new THREE.Matrix4())) {
      geo.applyMatrix4(mesh.matrixWorld);
    }
    const rawMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const mat =
      rawMat instanceof THREE.MeshStandardMaterial
        ? rawMat.clone()
        : new THREE.MeshStandardMaterial({
            color: isFoliage ? 0x4b6c32 : 0x5c4b3c,
            roughness: isFoliage ? 0.78 : 0.91,
            metalness: 0.0,
          });

    mat.metalness = 0.0;
    if (mat.map) {
      mat.map.colorSpace = THREE.SRGBColorSpace;
      mat.map.anisotropy = Math.min(8, maxAnisotropy);
      mat.map.needsUpdate = true;
    }
    if (mat.normalMap) {
      mat.normalMap.anisotropy = Math.min(8, maxAnisotropy);
      mat.normalMap.needsUpdate = true;
    }
    if (isFoliage) {
      mat.alphaTest = 0.45;
      mat.transparent = false;
      mat.side = THREE.DoubleSide;
    } else {
      mat.alphaTest = 0;
      mat.transparent = false;
      mat.side = THREE.FrontSide;
    }
    return { geo, mat };
  };

  const bark = prepMesh(barkMesh, false);
  const foliage = prepMesh(foliageMesh, true);
  return {
    barkGeo: bark.geo,
    barkMat: bark.mat,
    foliageGeo: foliage.geo,
    foliageMat: foliage.mat,
  };
}

function attachUv1WindShader(
  mat: THREE.MeshStandardMaterial,
  windTimeUniform: { value: number },
  windAmp: number
): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTreeWindTime = windTimeUniform;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
#ifndef USE_UV1
attribute vec2 uv1;
#endif
uniform float uTreeWindTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float treeInstPhase = instanceMatrix[3][0] * 0.31 + instanceMatrix[3][2] * 0.27;
        #else
          float treeInstPhase = 0.0;
        #endif
        float tipWeight = clamp(uv1.x, 0.0, 1.0);
        float sprayPhase = uv1.y * 6.2831853 + treeInstPhase;
        float gust = sin(uTreeWindTime * 1.45 + treeInstPhase) * 0.65 + sin(uTreeWindTime * 0.62 + treeInstPhase * 0.5) * 0.35;
        float flutter = sin(uTreeWindTime * 3.15 + sprayPhase);
        float amp = ${windAmp.toFixed(4)} * tipWeight;
        transformed.x += (gust * 0.72 + flutter * 0.30) * amp;
        transformed.z += cos(uTreeWindTime * 1.18 + sprayPhase * 0.7) * 0.62 * amp;
        transformed.y += sin(uTreeWindTime * 2.35 + sprayPhase) * amp * 0.20;`
      );
  };
  mat.customProgramCacheKey = () => `abbey-tree-uv1-wind-${windAmp.toFixed(4)}`;
}

function createTreeInstancedPair(
  label: string,
  parts: ExtractedTreeParts,
  placements: readonly TreeInstancePlacement[],
  windTimeUniform: { value: number },
  windAmp: number,
  enableShadows: boolean,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const pairGroup = new THREE.Group();
  pairGroup.name = `${label}InstancedGroup`;

  const dummy = new THREE.Object3D();
  const matrices: THREE.Matrix4[] = placements.map((tree) => {
    dummy.position.set(tree.x, tree.y, tree.z);
    // Keep orientation deterministic (and unique per tree!) so silhouettes never look cloned
    dummy.rotation.set(0, (tree.seed * 1.37) % (Math.PI * 2), 0);
    dummy.scale.set(tree.scale, tree.scale, tree.scale);
    dummy.updateMatrix();
    return dummy.matrix.clone();
  });

  // 1. Anchored Bark InstancedMesh
  const barkInst = new THREE.InstancedMesh(parts.barkGeo, parts.barkMat, matrices.length);
  barkInst.name = `${label}BarkInstanced`;
  for (let i = 0; i < matrices.length; i++) barkInst.setMatrixAt(i, matrices[i]);
  barkInst.instanceMatrix.needsUpdate = true;
  barkInst.castShadow = enableShadows;
  barkInst.receiveShadow = enableShadows;
  barkInst.frustumCulled = false;
  pairGroup.add(barkInst);
  disposables.push(parts.barkGeo, parts.barkMat);
  if (parts.barkMat.map) disposables.push(parts.barkMat.map);
  if (parts.barkMat.normalMap) disposables.push(parts.barkMat.normalMap);

  // 2. Wind-Animated Foliage InstancedMesh with alpha-tested shadow depth material!
  if (parts.foliageGeo.attributes.uv1) {
    attachUv1WindShader(parts.foliageMat, windTimeUniform, windAmp);
  }
  const foliageInst = new THREE.InstancedMesh(parts.foliageGeo, parts.foliageMat, matrices.length);
  foliageInst.name = `${label}FoliageInstanced`;
  for (let i = 0; i < matrices.length; i++) foliageInst.setMatrixAt(i, matrices[i]);
  foliageInst.instanceMatrix.needsUpdate = true;
  foliageInst.castShadow = enableShadows;
  foliageInst.receiveShadow = enableShadows;
  foliageInst.frustumCulled = false;

  if (enableShadows && parts.foliageMat.map) {
    const depthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: parts.foliageMat.map,
      alphaTest: 0.45,
    });
    foliageInst.customDepthMaterial = depthMat;
    disposables.push(depthMat);
  }
  pairGroup.add(foliageInst);
  disposables.push(parts.foliageGeo, parts.foliageMat);
  if (parts.foliageMat.map) disposables.push(parts.foliageMat.map);
  if (parts.foliageMat.normalMap) disposables.push(parts.foliageMat.normalMap);

  return pairGroup;
}

/**
 * Creates a lazy GPU-instanced Courtyard & Near-Countryside Trees runtime that renders all
 * interior abbey trees + outer Cotswold meadow groves in just 4 `InstancedMesh` draw calls!
 */
export function createGreatHallCourtyardTreesRuntime(
  opts: GreatHallCourtyardTreesOptions
): GreatHallCourtyardTreesRuntime {
  const group = new THREE.Group();
  group.name = 'CourtyardHeroTreesGLB';
  const windTimeUniform = { value: 0 };
  const disposables: Array<{ dispose: () => void }> = [];

  let started = false;
  let loaded = false;
  let disposed = false;

  const basePath = opts.treesBasePath.endsWith('/') ? opts.treesBasePath : `${opts.treesBasePath}/`;
  const activeOuterTrees = opts.isMobile
    ? OUTER_COUNTRYSIDE_TREES.filter((_, idx) => idx % 2 === 0 || idx < 6)
    : OUTER_COUNTRYSIDE_TREES;

  const oakPlacements: TreeInstancePlacement[] = [
    ...COURTYARD_TREES.filter((t) => t.kind === 'oak').map((t) => ({
      x: t.x,
      y: 0.06,
      z: t.z,
      scale: 1.0,
      seed: t.seed,
    })),
    ...activeOuterTrees
      .filter((t) => t.kind === 'oak')
      .map((t) => ({
        x: t.x,
        y: getOuterCountrysideY(t.x, t.z) - 0.06,
        z: t.z,
        scale: t.scale,
        seed: t.seed,
      })),
  ];
  const cypressPlacements: TreeInstancePlacement[] = [
    ...COURTYARD_TREES.filter((t) => t.kind === 'cypress').map((t) => ({
      x: t.x,
      y: 0.06,
      z: t.z,
      scale: 1.0,
      seed: t.seed,
    })),
    ...activeOuterTrees
      .filter((t) => t.kind === 'cypress')
      .map((t) => ({
        x: t.x,
        y: getOuterCountrysideY(t.x, t.z) - 0.06,
        z: t.z,
        scale: t.scale,
        seed: t.seed,
      })),
  ];

  const startLoading = () => {
    if (started || disposed || opts.lowPoly) return;
    started = true;

    const draco = new DRACOLoader();
    draco.setDecoderPath(opts.dracoDecoderPath ?? './draco/');
    draco.setWorkerLimit(1);
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    const loadOne = (url: string) =>
      new Promise<GLTF>((resolve, reject) => {
        loader.load(url, resolve, undefined, reject);
      });

    Promise.all([loadOne(`${basePath}OakTree.glb`), loadOne(`${basePath}CypressTree.glb`)])
      .then(([oakGltf, cypressGltf]) => {
        if (disposed) {
          draco.dispose();
          return;
        }
        const enableShadows = !opts.lowPoly && !opts.isMobile;
        const oakParts = extractTreeParts(oakGltf, opts.maxAnisotropy);
        const cypressParts = extractTreeParts(cypressGltf, opts.maxAnisotropy);

        if (oakParts && oakPlacements.length > 0) {
          group.add(
            createTreeInstancedPair('Oak', oakParts, oakPlacements, windTimeUniform, 0.068, enableShadows, disposables)
          );
        }
        if (cypressParts && cypressPlacements.length > 0) {
          group.add(
            createTreeInstancedPair(
              'Cypress',
              cypressParts,
              cypressPlacements,
              windTimeUniform,
              0.046,
              enableShadows,
              disposables
            )
          );
        }

        // Release temporary GLTF source geometries & decoder worker cleanly
        for (const gltf of [oakGltf, cypressGltf]) {
          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry.dispose();
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              for (const m of mats) m.dispose();
            }
          });
        }
        draco.dispose();

        if (oakParts && cypressParts) {
          loaded = true;
          opts.onReady?.();
        }
      })
      .catch((err) => {
        draco.dispose();
        console.warn('[Odyssey] Courtyard hero trees failed to load; keeping procedural trees:', err);
      });
  };

  return {
    group,
    isLoaded: () => loaded,
    startLoading,
    update: (timeSec: number, reducedMotion: boolean) => {
      if (!loaded) return;
      windTimeUniform.value = reducedMotion ? 0 : timeSec;
    },
    dispose: () => {
      disposed = true;
      for (const d of disposables) d.dispose();
      disposables.length = 0;
    },
  };
}
