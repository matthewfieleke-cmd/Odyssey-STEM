import * as THREE from 'three';

/**
 * Dedicated isolated Three.js layer reserved exclusively for 2x2 offscreen VBO/PSO warmup draws.
 * Normal scene geometry stays on layer 0, so rendering with a camera on layer 31 draws ONLY
 * the single queued target mesh while inheriting the exact live scene lights, fog, and IBL.
 */
export const EXTERIOR_WARMUP_LAYER = 31;

const STANDARD_TEXTURE_SLOTS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'alphaMap',
  'bumpMap',
  'specularMap',
  'specularColorMap',
  'specularIntensityMap',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
  'sheenColorMap',
  'sheenRoughnessMap',
  'transmissionMap',
  'thicknessMap',
  'lightMap',
  'displacementMap',
  'envMap',
  'iridescenceMap',
  'iridescenceThicknessMap',
  'anisotropyMap',
  'gradientMap',
  'matcap',
] as const;

const SHADOW_SIDE_MAP: Record<number, THREE.Side> = {
  [THREE.FrontSide]: THREE.BackSide,
  [THREE.BackSide]: THREE.FrontSide,
  [THREE.DoubleSide]: THREE.DoubleSide,
};

export interface ExteriorGpuPrewarmerOptions {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.Camera;
  readonly shadowCamera: THREE.Camera | null;
  readonly useRealtimeShadows: boolean;
  readonly roots: readonly THREE.Object3D[];
  readonly enabled?: boolean;
}

export interface ExteriorGpuPrewarmerStepOptions {
  readonly budgetMs?: number;
  readonly maxTextures?: number;
  readonly maxCompiles?: number;
  readonly maxDraws?: number;
  readonly compileToDrawFrameDelay?: number;
  readonly allowOffscreenDraw?: boolean;
  /** Interval (in step calls) for passive background scans of newly mounted GLB children. */
  readonly periodicScanInterval?: number;
}

export interface ExteriorGpuPrewarmerStats {
  readonly texturesUploaded: number;
  readonly meshesCompiled: number;
  readonly shadowMeshesCompiled: number;
  readonly meshesDrawn: number;
  readonly pendingTextures: number;
  readonly pendingCompiles: number;
  readonly pendingDraws: number;
  readonly idle: boolean;
}

export interface ExteriorGpuPrewarmer {
  markDirty: () => void;
  step: (opts?: ExteriorGpuPrewarmerStepOptions) => ExteriorGpuPrewarmerStats;
  reset: () => void;
  getStats: () => ExteriorGpuPrewarmerStats;
  dispose: () => void;
}

interface PendingDrawEntry {
  readonly obj: THREE.Object3D;
  readonly sig: string;
  readonly readyFrame: number;
}

interface WarmupXrRenderTarget extends THREE.WebGLRenderTarget {
  isXRRenderTarget?: boolean;
}

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/**
 * Extracts every unique `THREE.Texture` referenced by standard PBR material slots and
 * custom `ShaderMaterial` uniforms (including array uniforms).
 */
export function collectMaterialTextures(material: THREE.Material, out: THREE.Texture[]): void {
  const matRec = material as unknown as Record<string, unknown>;
  for (let i = 0; i < STANDARD_TEXTURE_SLOTS.length; i++) {
    const candidate = matRec[STANDARD_TEXTURE_SLOTS[i]];
    if (candidate && (candidate as THREE.Texture).isTexture) {
      out.push(candidate as THREE.Texture);
    }
  }
  const uniforms = matRec.uniforms as Record<string, { value?: unknown }> | undefined;
  if (uniforms && typeof uniforms === 'object') {
    for (const key in uniforms) {
      const val = uniforms[key]?.value;
      if (!val) continue;
      if ((val as THREE.Texture).isTexture) {
        out.push(val as THREE.Texture);
      } else if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) {
          const item = val[i];
          if (item && (item as THREE.Texture).isTexture) {
            out.push(item as THREE.Texture);
          }
        }
      }
    }
  }
}

/**
 * Returns true when a texture's backing image/data is decoded and safe to upload via `initTexture`.
 */
export function isTextureReadyForUpload(tex: THREE.Texture): boolean {
  const compressed = tex as THREE.CompressedTexture;
  if (compressed.isCompressedTexture) {
    return Array.isArray(compressed.mipmaps) && compressed.mipmaps.length > 0;
  }
  const img = tex.image as
    | {
        complete?: boolean;
        naturalWidth?: number;
        width?: number;
        height?: number;
        data?: ArrayBufferView | null;
      }
    | null
    | undefined;
  if (!img) return false;
  if ('complete' in img && 'naturalWidth' in img) {
    return Boolean(img.complete) && (img.naturalWidth ?? 0) > 0;
  }
  if ('data' in img && img.data) {
    return (img.width ?? 0) > 0 && (img.height ?? 0) > 0;
  }
  if (typeof img.width === 'number' && typeof img.height === 'number') {
    return img.width > 0 && img.height > 0;
  }
  return true;
}

function isTextureStillLoading(tex: THREE.Texture): boolean {
  const img = tex.image as { complete?: boolean } | null | undefined;
  return Boolean(img && 'complete' in img && img.complete === false);
}

function isRenderableObject(obj: THREE.Object3D): obj is THREE.Mesh | THREE.Points | THREE.Line | THREE.Sprite {
  const anyObj = obj as THREE.Mesh & THREE.Points & THREE.Line & THREE.Sprite;
  return Boolean(
    (anyObj.isMesh || anyObj.isPoints || anyObj.isLine || anyObj.isSprite) &&
      anyObj.geometry &&
      anyObj.material
  );
}

function isAttachedToScene(obj: THREE.Object3D, scene: THREE.Scene): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur === scene) return true;
    cur = cur.parent;
  }
  return false;
}

function isEffectivelyVisible(obj: THREE.Object3D, scene: THREE.Scene): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    if (cur === scene) return true;
    cur = cur.parent;
  }
  return false;
}

function computeObjectMaterialSig(obj: THREE.Object3D): string {
  const mesh = obj as THREE.Mesh;
  const mat = mesh.material;
  let sig = obj.castShadow ? 'S:' : 'N:';
  if (Array.isArray(mat)) {
    for (let i = 0; i < mat.length; i++) {
      const m = mat[i];
      if (!m) continue;
      sig += `${m.id}@${m.version},`;
    }
  } else if (mat) {
    sig += `${mat.id}@${mat.version}`;
  }
  if (mesh.customDepthMaterial) {
    sig += `|D:${mesh.customDepthMaterial.id}@${mesh.customDepthMaterial.version}`;
  }
  return sig;
}

function configureShadowDepthProxy(
  depthMat: THREE.MeshDepthMaterial,
  srcMat: THREE.Material
): void {
  const std = srcMat as THREE.MeshStandardMaterial & {
    shadowSide?: THREE.Side | null;
    alphaToCoverage?: boolean;
    clipShadows?: boolean;
    clippingPlanes?: THREE.Plane[] | null;
    clipIntersection?: boolean;
    displacementMap?: THREE.Texture | null;
    displacementScale?: number;
    displacementBias?: number;
    wireframe?: boolean;
  };
  const nextAlphaMap = std.alphaMap ?? null;
  const nextMap = std.map ?? null;
  const nextAlphaTest = std.alphaToCoverage === true ? 0.5 : (std.alphaTest ?? 0);
  const nextDisplacementMap = std.displacementMap ?? null;
  const nextClipShadows = Boolean(std.clipShadows);
  const nextSide =
    std.shadowSide !== undefined && std.shadowSide !== null
      ? std.shadowSide
      : (SHADOW_SIDE_MAP[srcMat.side] ?? THREE.BackSide);

  const definesChanged =
    Boolean(depthMat.alphaMap) !== Boolean(nextAlphaMap) ||
    Boolean(depthMat.map) !== Boolean(nextMap) ||
    depthMat.alphaTest > 0 !== nextAlphaTest > 0 ||
    Boolean(depthMat.displacementMap) !== Boolean(nextDisplacementMap) ||
    depthMat.clipShadows !== nextClipShadows;

  depthMat.visible = srcMat.visible;
  depthMat.wireframe = Boolean(std.wireframe);
  depthMat.side = nextSide;
  depthMat.alphaMap = nextAlphaMap;
  depthMat.alphaTest = nextAlphaTest;
  depthMat.map = nextMap;
  depthMat.clipShadows = nextClipShadows;
  depthMat.clippingPlanes = std.clippingPlanes ?? null;
  depthMat.clipIntersection = Boolean(std.clipIntersection);
  depthMat.displacementMap = nextDisplacementMap;
  depthMat.displacementScale = std.displacementScale ?? 1;
  depthMat.displacementBias = std.displacementBias ?? 0;
  if (definesChanged) {
    depthMat.needsUpdate = true;
  }
}

/**
 * Incrementally uploads textures, compiles main & shadow-depth GLSL programs (leveraging
 * `KHR_parallel_shader_compile`), and warms VBOs / `InstancedBufferAttribute` / `SkinnedMesh`
 * bone textures & GPU pipeline state objects across hidden exterior & wildlife subtrees while
 * Odysseus is inside the Great Hall — eliminating the multi-second freeze when opening the door.
 */
export function createExteriorGpuPrewarmer(
  opts: ExteriorGpuPrewarmerOptions
): ExteriorGpuPrewarmer {
  const { renderer, scene, camera, shadowCamera, useRealtimeShadows, roots } = opts;
  const enabled = opts.enabled ?? true;

  let disposed = false;
  let dirty = true;
  let frameCounter = 0;
  let lastScanFrame = -1000;

  let texturesUploaded = 0;
  let meshesCompiled = 0;
  let shadowMeshesCompiled = 0;
  let meshesDrawn = 0;

  let uploadedTexVersions = new WeakMap<THREE.Texture, number>();
  let compiledObjSig = new WeakMap<THREE.Object3D, string>();
  let drawnObjSig = new WeakMap<THREE.Object3D, string>();

  const textureQueue: THREE.Texture[] = [];
  const queuedTexSet = new Set<THREE.Texture>();

  const compileQueue: THREE.Object3D[] = [];
  const queuedCompileSet = new Set<THREE.Object3D>();

  const drawQueue: PendingDrawEntry[] = [];
  const queuedDrawSet = new Set<THREE.Object3D>();

  let cachedSceneLights: THREE.Light[] = [];

  let mainWarmupRt: WarmupXrRenderTarget | null = null;
  let depthWarmupRt: THREE.WebGLRenderTarget | null = null;
  let shadowDepthProxyMat: THREE.MeshDepthMaterial | null = null;
  const emptyShadowScene = new THREE.Scene();
  const warmupCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 40);
  warmupCamera.layers.set(EXTERIOR_WARMUP_LAYER);

  const _texScratch: THREE.Texture[] = [];
  const _stackScratch: THREE.Object3D[] = [];
  const _worldPosScratch = new THREE.Vector3();
  const _identityMat = new THREE.Matrix4();
  const _savedInstSlot0 = new Float32Array(16);

  const ensureMainWarmupRt = (): WarmupXrRenderTarget => {
    if (!mainWarmupRt) {
      const rt = new THREE.WebGLRenderTarget(2, 2, {
        depthBuffer: true,
        stencilBuffer: false,
      }) as WarmupXrRenderTarget;
      rt.texture.colorSpace = renderer.outputColorSpace;
      // Matches Three.js WebGLRenderer's exact canvas toneMapping & outputColorSpace shader keys
      // while using a standard RGBA8 render target (zero duplicate shader variants!).
      rt.isXRRenderTarget = true;
      mainWarmupRt = rt;
    } else if (mainWarmupRt.texture.colorSpace !== renderer.outputColorSpace) {
      mainWarmupRt.texture.colorSpace = renderer.outputColorSpace;
    }
    return mainWarmupRt;
  };

  const ensureDepthWarmupRt = (): THREE.WebGLRenderTarget => {
    if (!depthWarmupRt) {
      depthWarmupRt = new THREE.WebGLRenderTarget(2, 2, {
        depthBuffer: true,
        stencilBuffer: false,
      });
    }
    return depthWarmupRt;
  };

  const ensureShadowDepthProxyMat = (): THREE.MeshDepthMaterial => {
    if (!shadowDepthProxyMat) {
      shadowDepthProxyMat = new THREE.MeshDepthMaterial();
    }
    return shadowDepthProxyMat;
  };

  const refreshSceneLights = () => {
    cachedSceneLights = [];
    _stackScratch.length = 0;
    _stackScratch.push(scene);
    while (_stackScratch.length > 0) {
      const node = _stackScratch.pop()!;
      if (!node.visible) continue;
      if ((node as THREE.Light).isLight) {
        cachedSceneLights.push(node as THREE.Light);
      }
      const children = node.children;
      for (let i = 0; i < children.length; i++) {
        _stackScratch.push(children[i]);
      }
    }
  };

  const enqueueMaterialTextures = (mat: THREE.Material) => {
    _texScratch.length = 0;
    collectMaterialTextures(mat, _texScratch);
    for (let i = 0; i < _texScratch.length; i++) {
      const tex = _texScratch[i];
      if (uploadedTexVersions.get(tex) === tex.version) continue;
      if (!queuedTexSet.has(tex)) {
        queuedTexSet.add(tex);
        textureQueue.push(tex);
      }
    }
    _texScratch.length = 0;
  };

  const scanRoots = (allowOffscreenDraw: boolean) => {
    dirty = false;
    lastScanFrame = frameCounter;
    refreshSceneLights();

    _stackScratch.length = 0;
    for (let r = 0; r < roots.length; r++) {
      if (roots[r]) _stackScratch.push(roots[r]);
    }

    while (_stackScratch.length > 0) {
      const node = _stackScratch.pop()!;
      const children = node.children;
      for (let i = 0; i < children.length; i++) {
        _stackScratch.push(children[i]);
      }
      if (!isRenderableObject(node)) continue;

      const mat = node.material;
      if (Array.isArray(mat)) {
        for (let i = 0; i < mat.length; i++) {
          if (mat[i]) enqueueMaterialTextures(mat[i]);
        }
      } else if (mat) {
        enqueueMaterialTextures(mat);
      }
      const customDepth = (node as THREE.Mesh).customDepthMaterial;
      if (useRealtimeShadows && node.castShadow && customDepth) {
        enqueueMaterialTextures(customDepth);
      }

      const sig = computeObjectMaterialSig(node);
      if (compiledObjSig.get(node) !== sig) {
        if (!queuedCompileSet.has(node)) {
          queuedCompileSet.add(node);
          compileQueue.push(node);
        }
      } else if (drawnObjSig.get(node) !== sig) {
        if (!allowOffscreenDraw && isEffectivelyVisible(node, scene)) {
          // Already live-rendered on screen while outdoors; no redundant offscreen draw needed.
          drawnObjSig.set(node, sig);
        } else if (!queuedDrawSet.has(node)) {
          queuedDrawSet.add(node);
          drawQueue.push({ obj: node, sig, readyFrame: frameCounter });
        }
      }
    }
  };

  const compileShadowDepthForMesh = (mesh: THREE.Mesh) => {
    if (!useRealtimeShadows || !shadowCamera || !mesh.isMesh || !mesh.castShadow) return;
    const prevRt = renderer.getRenderTarget();
    const origMat = mesh.material;
    const depthRt = ensureDepthWarmupRt();
    try {
      renderer.setRenderTarget(depthRt);
      if (mesh.customDepthMaterial) {
        mesh.material = mesh.customDepthMaterial;
        renderer.compile(mesh, shadowCamera, emptyShadowScene);
      } else {
        const proxy = ensureShadowDepthProxyMat();
        if (Array.isArray(origMat)) {
          const seenVariants = new Set<string>();
          for (let i = 0; i < origMat.length; i++) {
            const m = origMat[i];
            if (!m || !m.visible) continue;
            const std = m as THREE.MeshStandardMaterial;
            const vKey = `${m.side}|${Boolean(std.map)}|${Boolean(std.alphaMap)}|${std.alphaTest > 0}|${Boolean(std.displacementMap)}`;
            if (seenVariants.has(vKey)) continue;
            seenVariants.add(vKey);
            configureShadowDepthProxy(proxy, m);
            mesh.material = proxy;
            renderer.compile(mesh, shadowCamera, emptyShadowScene);
          }
        } else if (origMat && origMat.visible) {
          configureShadowDepthProxy(proxy, origMat);
          mesh.material = proxy;
          renderer.compile(mesh, shadowCamera, emptyShadowScene);
        }
      }
      shadowMeshesCompiled += 1;
    } catch {
      // Non-fatal: real shadow pass will compile cleanly on demand if skipped.
    } finally {
      mesh.material = origMat;
      renderer.setRenderTarget(prevRt);
    }
  };

  const drawSingleMeshOffscreen = (obj: THREE.Object3D): boolean => {
    const prevRt = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevShadowAutoUpdate = renderer.shadowMap.autoUpdate;
    const prevShadowNeedsUpdate = renderer.shadowMap.needsUpdate;
    const prevBg = scene.background;
    const prevMatrixAuto = scene.matrixWorldAutoUpdate;
    const prevLayersMask = obj.layers.mask;
    const prevFrustumCulled = obj.frustumCulled;

    // Save & temporarily unhide ONLY the exact ancestor chain from obj -> scene (never siblings).
    const hiddenChain: THREE.Object3D[] = [];
    let cur: THREE.Object3D | null = obj;
    while (cur && cur !== scene) {
      if (!cur.visible) {
        hiddenChain.push(cur);
        cur.visible = true;
      }
      cur = cur.parent;
    }

    // Temporarily enable layer 31 on active scene lights so shader parameters match live canvas 1:1.
    const lightSavedMasks: number[] = new Array(cachedSceneLights.length);
    for (let i = 0; i < cachedSceneLights.length; i++) {
      const light = cachedSceneLights[i];
      lightSavedMasks[i] = light.layers.mask;
      light.layers.enable(EXTERIOR_WARMUP_LAYER);
    }

    // Handle zero-count InstancedMesh (e.g. AbbeyLawnGrass tiers before first frustum cull) so its
    // instanced shader PSO & VBO still warm cleanly before the courtyard door opens!
    const inst = obj as THREE.InstancedMesh;
    let patchedZeroCountInst = false;
    if (inst.isInstancedMesh && inst.count === 0 && inst.instanceMatrix && inst.instanceMatrix.count > 0) {
      const arr = inst.instanceMatrix.array as Float32Array;
      for (let k = 0; k < 16; k++) {
        _savedInstSlot0[k] = arr[k];
      }
      inst.setMatrixAt(0, _identityMat);
      inst.count = 1;
      inst.instanceMatrix.needsUpdate = true;
      patchedZeroCountInst = true;
    }

    let drewOk = false;
    try {
      obj.updateWorldMatrix(true, false);
      const skinned = obj as THREE.SkinnedMesh;
      if (skinned.isSkinnedMesh && skinned.skeleton && skinned.skeleton.bones.length > 0) {
        let boneRoot: THREE.Object3D = skinned.skeleton.bones[0];
        while (
          boneRoot.parent &&
          boneRoot.parent !== scene &&
          !roots.includes(boneRoot.parent) &&
          boneRoot !== obj.parent
        ) {
          boneRoot = boneRoot.parent;
        }
        boneRoot.updateMatrixWorld(true);
      }

      _worldPosScratch.setFromMatrixPosition(obj.matrixWorld);
      if (!Number.isFinite(_worldPosScratch.x) || !Number.isFinite(_worldPosScratch.y) || !Number.isFinite(_worldPosScratch.z)) {
        _worldPosScratch.set(0, 0, 0);
      }
      warmupCamera.position.set(_worldPosScratch.x, _worldPosScratch.y + 0.35, _worldPosScratch.z + 2.2);
      warmupCamera.lookAt(_worldPosScratch);
      warmupCamera.updateMatrixWorld(true);

      obj.layers.set(EXTERIOR_WARMUP_LAYER);
      obj.frustumCulled = false;
      scene.background = null;
      scene.matrixWorldAutoUpdate = false;
      renderer.autoClear = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = false;

      const rt = ensureMainWarmupRt();
      renderer.setRenderTarget(rt);
      renderer.render(scene, warmupCamera);
      drewOk = true;
    } catch {
      // Non-fatal: skip driver-specific warmup failures safely.
    } finally {
      renderer.setRenderTarget(prevRt);
      renderer.autoClear = prevAutoClear;
      renderer.shadowMap.autoUpdate = prevShadowAutoUpdate;
      renderer.shadowMap.needsUpdate = prevShadowNeedsUpdate;
      scene.background = prevBg;
      scene.matrixWorldAutoUpdate = prevMatrixAuto;
      obj.layers.mask = prevLayersMask;
      obj.frustumCulled = prevFrustumCulled;
      if (patchedZeroCountInst) {
        const arr = inst.instanceMatrix.array as Float32Array;
        for (let k = 0; k < 16; k++) {
          arr[k] = _savedInstSlot0[k];
        }
        inst.count = 0;
        inst.instanceMatrix.needsUpdate = true;
      }
      for (let i = 0; i < cachedSceneLights.length; i++) {
        cachedSceneLights[i].layers.mask = lightSavedMasks[i];
      }
      for (let i = hiddenChain.length - 1; i >= 0; i--) {
        hiddenChain[i].visible = false;
      }
    }
    return drewOk;
  };

  const getStats = (): ExteriorGpuPrewarmerStats => ({
    texturesUploaded,
    meshesCompiled,
    shadowMeshesCompiled,
    meshesDrawn,
    pendingTextures: textureQueue.length,
    pendingCompiles: compileQueue.length,
    pendingDraws: drawQueue.length,
    idle: textureQueue.length === 0 && compileQueue.length === 0 && drawQueue.length === 0 && !dirty,
  });

  const step = (stepOpts: ExteriorGpuPrewarmerStepOptions = {}): ExteriorGpuPrewarmerStats => {
    if (disposed || !enabled) return getStats();
    try {
      const gl = renderer.getContext?.();
      if (gl && typeof gl.isContextLost === 'function' && gl.isContextLost()) {
        return getStats();
      }
    } catch {
      return getStats();
    }

    frameCounter += 1;
    const budgetMs = stepOpts.budgetMs ?? 2.2;
    const maxTextures = stepOpts.maxTextures ?? 2;
    const maxCompiles = stepOpts.maxCompiles ?? 2;
    const maxDraws = stepOpts.maxDraws ?? 1;
    const compileToDrawFrameDelay = stepOpts.compileToDrawFrameDelay ?? 3;
    const allowOffscreenDraw = stepOpts.allowOffscreenDraw ?? true;
    const periodicScanInterval = stepOpts.periodicScanInterval ?? 12;

    const startMs = nowMs();

    if (dirty || frameCounter - lastScanFrame >= periodicScanInterval) {
      scanRoots(allowOffscreenDraw);
    }

    // Stage 1: Incremental GPU texture + mipmap upload (`renderer.initTexture`)
    let uploadedThisStep = 0;
    while (
      textureQueue.length > 0 &&
      uploadedThisStep < maxTextures &&
      nowMs() - startMs < budgetMs
    ) {
      const tex = textureQueue.shift()!;
      queuedTexSet.delete(tex);
      if (uploadedTexVersions.get(tex) === tex.version) continue;
      if (!isTextureReadyForUpload(tex)) {
        if (isTextureStillLoading(tex)) {
          dirty = true;
        }
        continue;
      }
      try {
        renderer.initTexture(tex);
        uploadedTexVersions.set(tex, tex.version);
        texturesUploaded += 1;
        uploadedThisStep += 1;
      } catch {
        // Ignore disposed or unsupported texture gracefully.
      }
    }

    // Stage 2 & 3: Main-pass shader + shadow-map depth shader compilation (parallel off-thread via KHR_parallel_shader_compile)
    let compiledThisStep = 0;
    while (
      compileQueue.length > 0 &&
      compiledThisStep < maxCompiles &&
      nowMs() - startMs < budgetMs
    ) {
      const obj = compileQueue.shift()!;
      queuedCompileSet.delete(obj);
      if (!isAttachedToScene(obj, scene)) continue;
      const sig = computeObjectMaterialSig(obj);
      if (compiledObjSig.get(obj) === sig) continue;

      const prevRt = renderer.getRenderTarget();
      try {
        if (prevRt !== null) {
          renderer.setRenderTarget(null);
        }
        renderer.compile(obj, camera, scene);
      } catch {
        // Non-fatal
      } finally {
        if (prevRt !== null) {
          renderer.setRenderTarget(prevRt);
        }
      }

      if ((obj as THREE.Mesh).isMesh && obj.castShadow && useRealtimeShadows) {
        compileShadowDepthForMesh(obj as THREE.Mesh);
      }

      compiledObjSig.set(obj, sig);
      meshesCompiled += 1;
      compiledThisStep += 1;

      if (drawnObjSig.get(obj) !== sig) {
        if (!allowOffscreenDraw && isEffectivelyVisible(obj, scene)) {
          drawnObjSig.set(obj, sig);
        } else if (!queuedDrawSet.has(obj)) {
          queuedDrawSet.add(obj);
          drawQueue.push({
            obj,
            sig,
            readyFrame: frameCounter + compileToDrawFrameDelay,
          });
        }
      }
    }

    // Stage 4: Single-mesh 2x2 offscreen draw to upload VBOs, instance buffers, SkinnedMesh boneTexture,
    // and finalize GPU driver PSOs AFTER background parallel shader compilation has had frames to settle!
    let drawnThisStep = 0;
    if (allowOffscreenDraw && textureQueue.length === 0) {
      while (
        drawQueue.length > 0 &&
        drawnThisStep < maxDraws &&
        nowMs() - startMs < budgetMs
      ) {
        const next = drawQueue[0];
        if (next.readyFrame > frameCounter) {
          break;
        }
        drawQueue.shift();
        queuedDrawSet.delete(next.obj);
        if (!isAttachedToScene(next.obj, scene)) continue;
        const currentSig = computeObjectMaterialSig(next.obj);
        if (drawnObjSig.get(next.obj) === currentSig) continue;

        if (drawSingleMeshOffscreen(next.obj)) {
          drawnObjSig.set(next.obj, currentSig);
          meshesDrawn += 1;
          drawnThisStep += 1;
        }
      }
    }

    return getStats();
  };

  const reset = () => {
    uploadedTexVersions = new WeakMap<THREE.Texture, number>();
    compiledObjSig = new WeakMap<THREE.Object3D, string>();
    drawnObjSig = new WeakMap<THREE.Object3D, string>();
    textureQueue.length = 0;
    queuedTexSet.clear();
    compileQueue.length = 0;
    queuedCompileSet.clear();
    drawQueue.length = 0;
    queuedDrawSet.clear();
    dirty = true;
  };

  const dispose = () => {
    disposed = true;
    reset();
    if (mainWarmupRt) {
      mainWarmupRt.dispose();
      mainWarmupRt = null;
    }
    if (depthWarmupRt) {
      depthWarmupRt.dispose();
      depthWarmupRt = null;
    }
    if (shadowDepthProxyMat) {
      shadowDepthProxyMat.dispose();
      shadowDepthProxyMat = null;
    }
  };

  return {
    markDirty: () => {
      dirty = true;
    },
    step,
    reset,
    getStats,
    dispose,
  };
}
