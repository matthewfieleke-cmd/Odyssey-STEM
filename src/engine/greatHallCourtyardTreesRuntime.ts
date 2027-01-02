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
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  applyGlbTextureBudget,
  createSequentialGlbLoaderQueue,
  disposeTextureAndImage,
  type SequentialGlbLoaderQueue,
} from './glbTextureBudget';
import { COURTYARD_TREES } from './greatHallCourtyardMath';
import { getOuterCountrysideY } from './greatHallCourtyardGeometry';
import { OUTER_COUNTRYSIDE_TREES } from './abbeyFloraColliders';

interface TreeInstancePlacement {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly scale: number;
  readonly seed: number;
}

/**
 * Heritage Cotswold Apple Orchard planted outside the East Cathedral wall & along the sunlit
 * East Abbey slope directly beneath the Golden Eagle's cathedral flight corridor & East Belfry view!
 * Every tree stays >= 3.2 m clear of the East dry-stone pasture wall (`[29.5,36] -> [44,-46]`).
 */
export const APPLE_ORCHARD_TREES: ReadonlyArray<{
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly seed: number;
}> = [
  // Sheltered Abbey East Paddock strip (between East Cloister wall `x=24` and East dry-stone wall)
  { x: 28.4, z: 6.0, scale: 0.96, seed: 701 },
  { x: 28.8, z: -4.0, scale: 1.02, seed: 709 },
  { x: 29.2, z: -14.0, scale: 0.98, seed: 719 },
  { x: 29.6, z: -24.0, scale: 1.04, seed: 727 },
  { x: 30.0, z: -34.0, scale: 0.97, seed: 733 },
  // Main Sunlit Cotswold Apple Orchard (3 contour-aligned rows east of the dry-stone wall!)
  // Row 1 (`xWall + 4.8 m`)
  { x: 35.4, z: 30.0, scale: 1.00, seed: 739 },
  { x: 37.0, z: 21.0, scale: 0.95, seed: 743 },
  { x: 38.6, z: 12.0, scale: 1.04, seed: 751 },
  { x: 40.2, z: 3.0, scale: 0.98, seed: 757 },
  { x: 41.8, z: -6.0, scale: 1.02, seed: 761 },
  { x: 43.4, z: -15.0, scale: 0.96, seed: 769 },
  { x: 45.0, z: -24.0, scale: 1.03, seed: 773 },
  // Row 2 (`+8.2 m` east)
  { x: 43.6, z: 30.0, scale: 1.03, seed: 787 },
  { x: 45.2, z: 21.0, scale: 0.97, seed: 797 },
  { x: 46.8, z: 12.0, scale: 1.01, seed: 809 },
  { x: 48.4, z: 3.0, scale: 0.96, seed: 811 },
  { x: 50.0, z: -6.0, scale: 1.05, seed: 821 },
  { x: 51.6, z: -15.0, scale: 0.99, seed: 823 },
  { x: 53.2, z: -24.0, scale: 1.02, seed: 827 },
  // Row 3 (`+16.4 m` east)
  { x: 51.8, z: 30.0, scale: 0.98, seed: 829 },
  { x: 53.4, z: 21.0, scale: 1.04, seed: 839 },
  { x: 55.0, z: 12.0, scale: 0.97, seed: 853 },
  { x: 56.6, z: 3.0, scale: 1.02, seed: 857 },
  { x: 58.2, z: -6.0, scale: 0.96, seed: 859 },
  { x: 59.8, z: -15.0, scale: 1.03, seed: 863 },
  { x: 61.4, z: -24.0, scale: 1.00, seed: 877 },
];

export interface GreatHallCourtyardTreesOptions {
  readonly treesBasePath: string;
  readonly dracoDecoderPath?: string;
  readonly glbQueue?: SequentialGlbLoaderQueue;
  readonly lowPoly: boolean;
  readonly isMobile: boolean;
  readonly maxAnisotropy: number;
  readonly colorTexCap?: number;
  readonly detailTexCap?: number;
  readonly disableMipmaps?: boolean;
  readonly outerTreeStride?: number;
  readonly onReady?: () => void;
}

export interface GreatHallCourtyardTreesRuntime {
  readonly group: THREE.Group;
  readonly isLoaded: () => boolean;
  readonly startLoading: () => void;
  readonly unload: () => void;
  readonly update: (timeSec: number, reducedMotion: boolean) => void;
  readonly dispose: () => void;
}

interface ExtractedTreeParts {
  barkGeo: THREE.BufferGeometry;
  barkMat: THREE.MeshStandardMaterial;
  foliageGeo: THREE.BufferGeometry;
  foliageMat: THREE.MeshStandardMaterial;
  fruitGeo?: THREE.BufferGeometry;
  fruitMat?: THREE.MeshStandardMaterial;
}

function extractTreeParts(
  gltf: GLTF,
  maxAnisotropy: number,
  colorTexCap: number,
  detailTexCap: number,
  disableMipmaps: boolean
): ExtractedTreeParts | null {
  applyGlbTextureBudget(gltf.scene, {
    maxColorSize: colorTexCap,
    maxDetailSize: detailTexCap,
    maxAnisotropy: Math.min(8, maxAnisotropy),
    disableMipmaps,
  });

  let barkMesh: THREE.Mesh | null = null;
  let foliageMesh: THREE.Mesh | null = null;
  let fruitMesh: THREE.Mesh | null = null;

  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const nameLower = `${obj.name} ${(obj.material as THREE.Material | undefined)?.name ?? ''}`.toLowerCase();
    if (nameLower.includes('fruit') || nameLower.includes('blossom')) {
      fruitMesh = obj;
    } else if (nameLower.includes('foliage') || nameLower.includes('leaf') || nameLower.includes('canopy')) {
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
    role: 'bark' | 'foliage' | 'fruit'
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
            color: role === 'foliage' ? 0x4b6c32 : role === 'fruit' ? 0xb52b27 : 0x5c4b3c,
            roughness: role === 'foliage' ? 0.78 : role === 'fruit' ? 0.34 : 0.91,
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
    if (role === 'foliage') {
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

  const bark = prepMesh(barkMesh, 'bark');
  const foliage = prepMesh(foliageMesh, 'foliage');
  const fruit = fruitMesh ? prepMesh(fruitMesh, 'fruit') : null;
  return {
    barkGeo: bark.geo,
    barkMat: bark.mat,
    foliageGeo: foliage.geo,
    foliageMat: foliage.mat,
    fruitGeo: fruit?.geo,
    fruitMat: fruit?.mat,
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
  disposables: Array<{ dispose: () => void }>,
  trackedTextures: Set<THREE.Texture>,
  scaleYMult = 1.0
): THREE.Group {
  const pairGroup = new THREE.Group();
  pairGroup.name = `${label}InstancedGroup`;

  const dummy = new THREE.Object3D();
  const matrices: THREE.Matrix4[] = placements.map((tree) => {
    dummy.position.set(tree.x, tree.y, tree.z);
    // Keep orientation deterministic (and unique per tree!) so silhouettes never look cloned
    dummy.rotation.set(0, (tree.seed * 1.37) % (Math.PI * 2), 0);
    dummy.scale.set(tree.scale, tree.scale * scaleYMult, tree.scale);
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
  disposables.push(parts.barkGeo, parts.barkMat, barkInst);
  if (parts.barkMat.map) trackedTextures.add(parts.barkMat.map);
  if (parts.barkMat.normalMap) trackedTextures.add(parts.barkMat.normalMap);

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
  disposables.push(parts.foliageGeo, parts.foliageMat, foliageInst);
  if (parts.foliageMat.map) trackedTextures.add(parts.foliageMat.map);
  if (parts.foliageMat.normalMap) trackedTextures.add(parts.foliageMat.normalMap);

  // 3. Optional Instanced Fruit / Blossoms Mesh (e.g., dedicated `AppleTree.glb` apples!)
  if (parts.fruitGeo && parts.fruitMat) {
    const fruitInst = new THREE.InstancedMesh(parts.fruitGeo, parts.fruitMat, matrices.length);
    fruitInst.name = `${label}FruitInstanced`;
    for (let i = 0; i < matrices.length; i++) fruitInst.setMatrixAt(i, matrices[i]);
    fruitInst.instanceMatrix.needsUpdate = true;
    fruitInst.castShadow = false;
    fruitInst.receiveShadow = enableShadows;
    fruitInst.frustumCulled = false;
    pairGroup.add(fruitInst);
    disposables.push(parts.fruitGeo, parts.fruitMat, fruitInst);
    if (parts.fruitMat.map) trackedTextures.add(parts.fruitMat.map);
    if (parts.fruitMat.normalMap) trackedTextures.add(parts.fruitMat.normalMap);
  }

  return pairGroup;
}

/**
 * Builds an immediate single-draw-call GPU `InstancedMesh` of glossy crimson & golden-russet
 * Cotswold apples suspended across the outer orchard tree crowns when dedicated `AppleTree.glb`
 * has not yet been dropped in. Disposed automatically if `AppleTree.glb` replaces the fallback!
 */
function createOrchardFallbackApplesMesh(
  placements: readonly TreeInstancePlacement[],
  scaleYMult: number,
  disposables: Array<{ dispose: () => void }>
): THREE.InstancedMesh {
  const applesPerTree = 16;
  const totalCount = placements.length * applesPerTree;
  const appleGeo = new THREE.IcosahedronGeometry(0.115, 1);
  appleGeo.scale(1.0, 0.92, 1.0);
  const appleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.32,
    metalness: 0.04,
  });
  const inst = new THREE.InstancedMesh(appleGeo, appleMat, totalCount);
  inst.name = 'AppleOrchardFallbackFruit';
  inst.castShadow = false;
  inst.receiveShadow = false;
  inst.frustumCulled = false;

  const palette = [
    new THREE.Color(0xc42824), // deep crimson heritage apple
    new THREE.Color(0xd9442a), // sunlit red-orange pippin
    new THREE.Color(0xa61e1c), // dark Cox's crimson
    new THREE.Color(0xd9a83c), // golden russet pippin
  ];
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let ti = 0; ti < placements.length; ti++) {
    const t = placements[ti];
    const baseYaw = (t.seed * 1.37) % (Math.PI * 2);
    const crownCenterY = t.y + 4.35 * t.scale * scaleYMult;
    const crownRX = 2.65 * t.scale;
    const crownRY = 1.45 * t.scale * scaleYMult;
    for (let ai = 0; ai < applesPerTree; ai++) {
      const h1 = Math.sin(t.seed * 12.9898 + ai * 78.233) * 43758.5453;
      const r1 = h1 - Math.floor(h1);
      const h2 = Math.sin(t.seed * 39.346 + ai * 11.135) * 24634.6345;
      const r2 = h2 - Math.floor(h2);
      const h3 = Math.sin(t.seed * 73.156 + ai * 52.235) * 18462.1234;
      const r3 = h3 - Math.floor(h3);
      const ang = baseYaw + (ai / applesPerTree) * Math.PI * 2 + (r1 - 0.5) * 0.42;
      const elev = -0.28 + r2 * 0.88; // mostly mid-to-upper sunlit canopy
      const rad = (0.68 + r3 * 0.34) * Math.cos(elev * 0.72);
      const ax = t.x + Math.cos(ang) * crownRX * rad;
      const ay = crownCenterY + Math.sin(elev) * crownRY;
      const az = t.z + Math.sin(ang) * crownRX * rad;
      dummy.position.set(ax, ay, az);
      dummy.rotation.set((r1 - 0.5) * 0.4, ang, (r2 - 0.5) * 0.4);
      const s = 0.88 + r3 * 0.36;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      inst.setColorAt(idx, palette[(ti + ai) % palette.length]);
      idx++;
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  disposables.push(appleGeo, appleMat, inst);
  return inst;
}

/**
 * Creates a lazy GPU-instanced Courtyard & Near-Countryside Trees runtime that renders all
 * interior abbey trees + outer Cotswold meadow groves + the East Abbey Apple Orchard!
 */
export function createGreatHallCourtyardTreesRuntime(
  opts: GreatHallCourtyardTreesOptions
): GreatHallCourtyardTreesRuntime {
  const group = new THREE.Group();
  group.name = 'CourtyardHeroTreesGLB';
  const windTimeUniform = { value: 0 };
  const disposables: Array<{ dispose: () => void }> = [];
  const trackedTextures = new Set<THREE.Texture>();

  let started = false;
  let loaded = false;
  let disposed = false;

  const basePath = opts.treesBasePath.endsWith('/') ? opts.treesBasePath : `${opts.treesBasePath}/`;
  const stride = Math.max(1, opts.outerTreeStride ?? (opts.isMobile ? 2 : 1));
  const activeOuterTrees =
    stride === 1
      ? OUTER_COUNTRYSIDE_TREES
      : OUTER_COUNTRYSIDE_TREES.filter((_, idx) => idx % stride === 0 || idx < 4);
  const activeOrchardTrees =
    stride === 1
      ? APPLE_ORCHARD_TREES
      : APPLE_ORCHARD_TREES.filter((_, idx) => idx % stride === 0 || idx < 5);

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
        y: getOuterCountrysideY(t.x, t.z) - (Math.hypot(t.x, t.z) > 65 ? 0.28 : 0.06),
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
        y: getOuterCountrysideY(t.x, t.z) - (Math.hypot(t.x, t.z) > 65 ? 0.28 : 0.06),
        z: t.z,
        scale: t.scale,
        seed: t.seed,
      })),
  ];
  const appleOrchardPlacements: TreeInstancePlacement[] = activeOrchardTrees.map((t) => ({
    x: t.x,
    y: getOuterCountrysideY(t.x, t.z) - 0.06,
    z: t.z,
    scale: t.scale,
    seed: t.seed,
  }));

  let loadGen = 0;

  const disposeGltfShell = (gltf: GLTF, disposeTextures = false) => {
    const seenTex = new Set<THREE.Texture>();
    gltf.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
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
          m.dispose();
        }
      }
    });
  };

  const releaseLoadedResources = () => {
    loadGen += 1;
    started = false;
    loaded = false;
    glbQueue.cancelPending((url) => url.startsWith(basePath));
    group.clear();
    trackedTextures.forEach((tex) => disposeTextureAndImage(tex));
    trackedTextures.clear();
    for (const d of disposables) {
      try {
        d.dispose();
      } catch {
        // Ignore
      }
    }
    disposables.length = 0;
  };

  const startLoading = () => {
    if (started || disposed || opts.lowPoly) return;
    started = true;
    const gen = ++loadGen;

    void (async () => {
      const enableShadows = !opts.lowPoly && !opts.isMobile;
      let oakOk = false;
      let cypressOk = false;
      let oakPartsForOrchardFallback: ExtractedTreeParts | null = null;
      let orchardFallbackGroup: THREE.Group | null = null;

      // Load Oak then Cypress strictly sequentially via shared single-worker queue (zero parallel decode RAM spike!)
      const oakGltf = await glbQueue.load(`${basePath}OakTree.glb`, 1);
      if (disposed || gen !== loadGen) {
        if (oakGltf) disposeGltfShell(oakGltf, true);
        return;
      }
      if (oakGltf) {
        const oakParts = extractTreeParts(
          oakGltf,
          opts.maxAnisotropy,
          colorTexCap,
          detailTexCap,
          disableMipmaps
        );
        if (oakParts && oakPlacements.length > 0) {
          oakPartsForOrchardFallback = oakParts;
          group.add(
            createTreeInstancedPair(
              'Oak',
              oakParts,
              oakPlacements,
              windTimeUniform,
              0.068,
              enableShadows,
              disposables,
              trackedTextures
            )
          );
          oakOk = true;
        }
        disposeGltfShell(oakGltf, !oakOk);
      }

      const cypressGltf = await glbQueue.load(`${basePath}CypressTree.glb`, 2);
      if (disposed || gen !== loadGen) {
        if (cypressGltf) disposeGltfShell(cypressGltf, true);
        return;
      }
      if (cypressGltf) {
        const cypressParts = extractTreeParts(
          cypressGltf,
          opts.maxAnisotropy,
          colorTexCap,
          detailTexCap,
          disableMipmaps
        );
        if (cypressParts && cypressPlacements.length > 0) {
          group.add(
            createTreeInstancedPair(
              'Cypress',
              cypressParts,
              cypressPlacements,
              windTimeUniform,
              0.046,
              enableShadows,
              disposables,
              trackedTextures
            )
          );
          cypressOk = true;
        }
        disposeGltfShell(cypressGltf, !cypressOk);
      }

      // Mount immediate heritage Apple Orchard fallback using compact orchard-scaled crowns + glossy crimson/gold apples,
      // then automatically upgrade in place if dedicated `AppleTree.glb` is present!
      if (oakPartsForOrchardFallback && appleOrchardPlacements.length > 0 && !disposed && gen === loadGen) {
        const orchardScalePlacements = appleOrchardPlacements.map((p) => ({
          ...p,
          scale: p.scale * 0.54,
        }));
        const fallbackParts: ExtractedTreeParts = {
          barkGeo: oakPartsForOrchardFallback.barkGeo.clone(),
          barkMat: oakPartsForOrchardFallback.barkMat.clone(),
          foliageGeo: oakPartsForOrchardFallback.foliageGeo.clone(),
          foliageMat: oakPartsForOrchardFallback.foliageMat.clone(),
        };
        fallbackParts.foliageMat.color.setHex(0xdcf0b6);
        orchardFallbackGroup = createTreeInstancedPair(
          'AppleOrchardFallback',
          fallbackParts,
          orchardScalePlacements,
          windTimeUniform,
          0.056,
          enableShadows,
          disposables,
          trackedTextures,
          0.88
        );
        orchardFallbackGroup.add(
          createOrchardFallbackApplesMesh(orchardScalePlacements, 0.88, disposables)
        );
        group.add(orchardFallbackGroup);
      }

      if (oakOk && cypressOk && !disposed && gen === loadGen) {
        loaded = true;
        opts.onReady?.();
      }

      // Dedicated `AppleTree.glb` heritage orchard (Priority 3, swaps cleanly over fallback!)
      if (appleOrchardPlacements.length > 0 && !disposed && gen === loadGen) {
        const appleGltf = await glbQueue.load(`${basePath}AppleTree.glb`, 3).catch(() => null);
        if (disposed || gen !== loadGen) {
          if (appleGltf) disposeGltfShell(appleGltf, true);
          return;
        }
        if (appleGltf) {
          const appleParts = extractTreeParts(
            appleGltf,
            opts.maxAnisotropy,
            colorTexCap,
            detailTexCap,
            disableMipmaps
          );
          if (appleParts) {
            if (orchardFallbackGroup && orchardFallbackGroup.parent) {
              orchardFallbackGroup.parent.remove(orchardFallbackGroup);
              orchardFallbackGroup = null;
            }
            group.add(
              createTreeInstancedPair(
                'AppleOrchard',
                appleParts,
                appleOrchardPlacements,
                windTimeUniform,
                0.056,
                enableShadows,
                disposables,
                trackedTextures
              )
            );
          }
          disposeGltfShell(appleGltf, !appleParts);
        }
      }
    })();
  };

  return {
    group,
    isLoaded: () => loaded,
    startLoading,
    unload: () => {
      if (disposed) return;
      releaseLoadedResources();
    },
    update: (timeSec: number, reducedMotion: boolean) => {
      if (!loaded) return;
      windTimeUniform.value = reducedMotion ? 0 : timeSec;
    },
    dispose: () => {
      disposed = true;
      releaseLoadedResources();
      if (ownsQueue) glbQueue.dispose();
    },
  };
}
