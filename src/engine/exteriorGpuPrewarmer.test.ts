import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  EXTERIOR_WARMUP_LAYER,
  collectMaterialTextures,
  createExteriorGpuPrewarmer,
  isTextureReadyForUpload,
} from './exteriorGpuPrewarmer';

interface RecordedCompile {
  object: THREE.Object3D;
  material: THREE.Material | THREE.Material[];
  camera: THREE.Camera;
  targetScene: THREE.Scene | null;
  renderTarget: THREE.WebGLRenderTarget | null;
}

interface RecordedDraw {
  scene: THREE.Scene;
  camera: THREE.Camera;
  renderTarget: THREE.WebGLRenderTarget | null;
  shadowAutoUpdate: boolean;
  shadowNeedsUpdate: boolean;
  background: THREE.Scene['background'];
  matrixAuto: boolean;
  visibleMeshLayers: Map<THREE.Object3D, number>;
  instCount: number | null;
}

function createMockRenderer(opts: { throwOnRender?: boolean } = {}) {
  let currentRt: THREE.WebGLRenderTarget | null = null;
  const uploadedTextures: THREE.Texture[] = [];
  const compiles: RecordedCompile[] = [];
  const draws: RecordedDraw[] = [];

  const mock = {
    outputColorSpace: THREE.SRGBColorSpace,
    autoClear: true,
    shadowMap: {
      enabled: true,
      autoUpdate: true,
      needsUpdate: true,
    },
    getContext: () => ({
      isContextLost: () => false,
    }),
    getRenderTarget: () => currentRt,
    setRenderTarget: (rt: THREE.WebGLRenderTarget | null) => {
      currentRt = rt;
    },
    initTexture: (tex: THREE.Texture) => {
      uploadedTextures.push(tex);
    },
    compile: (object: THREE.Object3D, camera: THREE.Camera, targetScene: THREE.Scene | null = null) => {
      const mat = (object as THREE.Mesh).material;
      compiles.push({
        object,
        material: mat,
        camera,
        targetScene,
        renderTarget: currentRt,
      });
      return new Set<THREE.Material>();
    },
    render: (scene: THREE.Scene, camera: THREE.Camera) => {
      if (opts.throwOnRender) {
        throw new Error('simulated driver warmup error');
      }
      const visibleMeshLayers = new Map<THREE.Object3D, number>();
      let instCount: number | null = null;
      scene.traverseVisible((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj.layers.test(camera.layers)) {
          visibleMeshLayers.set(obj, obj.layers.mask);
          if ((obj as THREE.InstancedMesh).isInstancedMesh) {
            instCount = (obj as THREE.InstancedMesh).count;
          }
        }
      });
      draws.push({
        scene,
        camera,
        renderTarget: currentRt,
        shadowAutoUpdate: mock.shadowMap.autoUpdate,
        shadowNeedsUpdate: mock.shadowMap.needsUpdate,
        background: scene.background,
        matrixAuto: scene.matrixWorldAutoUpdate,
        visibleMeshLayers,
        instCount,
      });
    },
  };

  return {
    renderer: mock as unknown as THREE.WebGLRenderer,
    uploadedTextures,
    compiles,
    draws,
  };
}

function makeReadyDataTexture(): THREE.DataTexture {
  const tex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

test('collectMaterialTextures extracts standard PBR maps and ShaderMaterial uniform textures', () => {
  const albedo = makeReadyDataTexture();
  const normal = makeReadyDataTexture();
  const uniformTex = makeReadyDataTexture();
  const arrayTex = makeReadyDataTexture();

  const pbr = new THREE.MeshStandardMaterial({ map: albedo, normalMap: normal });
  const pbrOut: THREE.Texture[] = [];
  collectMaterialTextures(pbr, pbrOut);
  assert.ok(pbrOut.includes(albedo));
  assert.ok(pbrOut.includes(normal));

  const shader = new THREE.ShaderMaterial({
    uniforms: {
      uField: { value: uniformTex },
      uExtra: { value: [arrayTex] },
    },
  });
  const shaderOut: THREE.Texture[] = [];
  collectMaterialTextures(shader, shaderOut);
  assert.ok(shaderOut.includes(uniformTex));
  assert.ok(shaderOut.includes(arrayTex));

  pbr.dispose();
  shader.dispose();
  albedo.dispose();
  normal.dispose();
  uniformTex.dispose();
  arrayTex.dispose();
});

test('isTextureReadyForUpload distinguishes decoded images from in-flight HTML images', () => {
  const readyData = makeReadyDataTexture();
  assert.equal(isTextureReadyForUpload(readyData), true);

  const loadingTex = new THREE.Texture({ complete: false, naturalWidth: 0 } as unknown as HTMLImageElement);
  assert.equal(isTextureReadyForUpload(loadingTex), false);

  const decodedTex = new THREE.Texture({ complete: true, naturalWidth: 1024 } as unknown as HTMLImageElement);
  assert.equal(isTextureReadyForUpload(decodedTex), true);

  readyData.dispose();
  loadingTex.dispose();
  decodedTex.dispose();
});

test('ExteriorGpuPrewarmer warms hidden exterior GLBs (textures, main & shadow depth shaders, and 2x2 VBO/PSO draws) and restores all scene/renderer state', () => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x112233);
  const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
  scene.add(sunLight);

  const exteriorGroup = new THREE.Group();
  exteriorGroup.visible = false;
  scene.add(exteriorGroup);

  const hiddenSibling = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial()
  );
  hiddenSibling.visible = false;
  exteriorGroup.add(hiddenSibling);

  const albedoTex = makeReadyDataTexture();
  const customDepthMat = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: albedoTex,
    alphaTest: 0.45,
  });

  // Zero-count InstancedMesh simulating AbbeyLawnGrass before first frustum cull
  const lawnMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshStandardMaterial({ map: albedoTex }),
    4
  );
  lawnMesh.count = 0;
  lawnMesh.castShadow = true;
  lawnMesh.customDepthMaterial = customDepthMat;
  exteriorGroup.add(lawnMesh);

  // Standard shadow-casting mesh without customDepthMaterial
  const cottageMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial()
  );
  cottageMesh.castShadow = true;
  exteriorGroup.add(cottageMesh);

  const camera = new THREE.PerspectiveCamera(50, 1.5, 0.1, 100);
  const shadowCamera = sunLight.shadow.camera;
  const { renderer, uploadedTextures, compiles, draws } = createMockRenderer();

  const prewarmer = createExteriorGpuPrewarmer({
    renderer,
    scene,
    camera,
    shadowCamera,
    useRealtimeShadows: true,
    roots: [exteriorGroup],
  });

  // Run enough frames for texture upload + main/shadow shader compile + 2-frame parallel delay + 2x2 draws
  for (let f = 0; f < 10; f++) {
    prewarmer.step({
      budgetMs: 50,
      maxTextures: 2,
      maxCompiles: 2,
      maxDraws: 1,
      compileToDrawFrameDelay: 2,
      allowOffscreenDraw: true,
    });
  }

  const stats = prewarmer.getStats();
  assert.equal(stats.idle, true, 'Prewarmer should drain completely to idle');
  assert.equal(uploadedTextures.length, 1, 'Unique albedo texture should be uploaded exactly once');
  assert.equal(stats.meshesCompiled, 3, 'All 3 hidden exterior meshes should be compiled');
  assert.equal(stats.shadowMeshesCompiled, 2, 'Both shadow-casting meshes should compile shadow depth shaders');
  assert.equal(stats.meshesDrawn, 3, 'All 3 meshes should complete 2x2 VBO/PSO warmup draw');

  // Verify customDepthMaterial compiled against linear (non-XR) depth render target + empty scene
  const customDepthCompile = compiles.find((c) => c.object === lawnMesh && c.material === customDepthMat);
  assert.ok(customDepthCompile, 'customDepthMaterial must be explicitly compiled for shadow map pass');
  assert.ok(customDepthCompile!.renderTarget !== null, 'Shadow depth compile must bind non-null linear RT');
  assert.notEqual(customDepthCompile!.targetScene, scene, 'Shadow depth compile must use empty scene (no lights/fog)');

  // Verify main-pass compile ran against null render target (live canvas) and full scene
  const lawnMainCompile = compiles.find((c) => c.object === lawnMesh && c.material === lawnMesh.material);
  assert.ok(lawnMainCompile, 'Main-pass shader must be compiled');
  assert.equal(lawnMainCompile!.renderTarget, null, 'Main-pass compile must target default canvas (null RT)');
  assert.equal(lawnMainCompile!.targetScene, scene, 'Main-pass compile must use live scene lights/fog');

  // Verify zero-count InstancedMesh temporarily drew with count=1 on layer 31 and restored count=0 afterwards
  const lawnDraw = draws.find((d) => d.visibleMeshLayers.has(lawnMesh));
  assert.ok(lawnDraw, 'Zero-count InstancedMesh must execute 2x2 warmup draw');
  assert.equal(lawnDraw!.instCount, 1, 'Zero-count InstancedMesh must temporarily render count=1 for PSO warmup');
  assert.equal(lawnDraw!.visibleMeshLayers.size, 1, '2x2 offscreen warmup must draw strictly one isolated mesh');
  assert.equal(lawnDraw!.visibleMeshLayers.get(lawnMesh), (1 << EXTERIOR_WARMUP_LAYER) >>> 0);
  assert.equal(lawnDraw!.shadowAutoUpdate, false, 'Offscreen draw must not re-render live shadow map');
  assert.equal(
    (lawnDraw!.renderTarget as THREE.WebGLRenderTarget & { isXRRenderTarget?: boolean })?.isXRRenderTarget,
    true,
    '2x2 main warmup RT must match canvas toneMapping & outputColorSpace via isXRRenderTarget'
  );

  // Verify ALL mutated scene/object/renderer state was restored cleanly
  assert.equal(exteriorGroup.visible, false, 'Hidden exterior group must stay hidden');
  assert.equal(hiddenSibling.visible, false, 'Hidden sibling must stay hidden');
  assert.equal(lawnMesh.count, 0, 'Zero-count InstancedMesh count must restore to 0');
  assert.equal(lawnMesh.layers.mask, 1, 'Target mesh must restore to layer 0');
  assert.equal(sunLight.layers.mask, 1, 'Scene light must restore to layer 0');
  assert.equal(renderer.getRenderTarget(), null, 'Renderer render target must restore to null');
  assert.equal(renderer.shadowMap.autoUpdate, true, 'shadowMap.autoUpdate must restore');
  assert.ok(scene.background instanceof THREE.Color, 'scene.background must restore');

  // Newly mounted GLB mesh + swapped texture triggers incremental re-warmup after markDirty()
  const lateTex = makeReadyDataTexture();
  const lateMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 8, 8),
    new THREE.MeshStandardMaterial({ map: lateTex })
  );
  exteriorGroup.add(lateMesh);
  prewarmer.markDirty();
  for (let f = 0; f < 6; f++) {
    prewarmer.step({ budgetMs: 50, compileToDrawFrameDelay: 1 });
  }
  assert.equal(uploadedTextures.includes(lateTex), true, 'Late-arriving GLB texture must be pre-uploaded');
  assert.equal(prewarmer.getStats().meshesDrawn, 4, 'Late-arriving GLB mesh must be pre-warmed');

  // Context restore reset re-queues resources cleanly
  prewarmer.reset();
  prewarmer.step({ budgetMs: 50, maxTextures: 10, maxCompiles: 10 });
  assert.ok(prewarmer.getStats().meshesCompiled > 4, 'reset() must re-compile exterior resources after context restore');

  prewarmer.dispose();
  albedoTex.dispose();
  lateTex.dispose();
  customDepthMat.dispose();
});

test('ExteriorGpuPrewarmer restores every scene & object property even if offscreen warmup render throws', () => {
  const scene = new THREE.Scene();
  const light = new THREE.HemisphereLight(0xffffff, 0x333333, 1);
  scene.add(light);

  const root = new THREE.Group();
  root.visible = false;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
  mesh.frustumCulled = true;
  root.add(mesh);
  scene.add(root);

  const camera = new THREE.PerspectiveCamera(50, 1.5, 0.1, 100);
  const { renderer } = createMockRenderer({ throwOnRender: true });
  const prewarmer = createExteriorGpuPrewarmer({
    renderer,
    scene,
    camera,
    shadowCamera: null,
    useRealtimeShadows: false,
    roots: [root],
  });

  for (let f = 0; f < 5; f++) {
    prewarmer.step({ budgetMs: 50, compileToDrawFrameDelay: 1 });
  }

  assert.equal(root.visible, false);
  assert.equal(mesh.layers.mask, 1);
  assert.equal(mesh.frustumCulled, true);
  assert.equal(light.layers.mask, 1);
  assert.equal(renderer.getRenderTarget(), null);

  prewarmer.dispose();
});
