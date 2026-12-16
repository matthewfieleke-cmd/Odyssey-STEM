/**
 * Isolated, development-only imperative Three.js stage for inspecting local self-contained `.glb`
 * character files and their embedded glTF `AnimationClip`s.
 *
 * Strictly separate from Odyssey gameplay:
 *   - Does NOT run procedural gait (`evaluateNaturalHumanGait`), `updateOdysseus3DRig`,
 *     `VerletRobeClothSim`, or `applyEmissiveDissolveShader`.
 *   - Uses `GLTFLoader` from `three/addons/loaders/GLTFLoader.js` with `parseAsync` on local
 *     `ArrayBuffer` bytes only, rejecting external resource fetches.
 *   - Uses a single `THREE.AnimationMixer` per loaded model, advancing time once per frame in seconds.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  computeCameraPresetPose,
  evaluateTestFileContract,
  inspectGlbArrayBuffer,
  isAllowedLocalGltfResourceUrl,
  isOdysseusTestFilename,
  type AnimationDiagnostic,
  type CameraPreset,
  type OdysseusTestCheckReport,
  type RawBoundsSummary,
  type RightHandSocketDiagnostic,
  type SkinDiagnostic,
  type SkinnedMeshDiagnostic,
} from './glbPreviewUtils';

export interface LoadedGlbDiagnostics {
  fileName: string;
  fileSizeBytes: number;
  generator: string | null;
  assetVersion: string;
  extensionsUsed: string[];
  rawBounds: RawBoundsSummary;
  skins: SkinDiagnostic[];
  skinnedMeshes: SkinnedMeshDiagnostic[];
  animations: AnimationDiagnostic[];
  rightHandSocket: RightHandSocketDiagnostic;
  testContract: OdysseusTestCheckReport;
  isStaticModel: boolean;
}

export interface GlbPlaybackSnapshot {
  mode: 'empty' | 'bind-pose' | 'static' | 'clip';
  activeClipIndex: number | null;
  activeClipName: string | null;
  isPlaying: boolean;
  currentTimeSec: number;
  durationSec: number;
}

export interface GlbPreviewStageCallbacks {
  onPlaybackChange?: (snapshot: GlbPlaybackSnapshot) => void;
}

export interface GlbPreviewStageHandle {
  loadLocalGlbFile: (file: File) => Promise<LoadedGlbDiagnostics>;
  clearModel: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
  selectClipByName: (clipName: string, clipIndexFallback?: number) => void;
  setPlaying: (playing: boolean) => void;
  replayClip: () => void;
  scrubToTime: (timeSec: number) => void;
  jumpToPercent: (percent01: number) => void;
  enterBindPose: () => void;
  setShowRightHandAxes: (visible: boolean) => void;
  setFutureFileFlip180: (enabled: boolean) => void;
  dispose: () => void;
}

interface SavedNodeBindTransform {
  node: THREE.Object3D;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  scale: THREE.Vector3;
  morphInfluences: number[] | null;
}

interface LoadedModelRuntime {
  fileName: string;
  modelRoot: THREE.Group;
  gltfScene: THREE.Object3D;
  rawBounds: RawBoundsSummary;
  clips: THREE.AnimationClip[];
  mixer: THREE.AnimationMixer | null;
  activeAction: THREE.AnimationAction | null;
  activeClipIndex: number | null;
  activeClipName: string | null;
  skeletons: THREE.Skeleton[];
  bindTransforms: SavedNodeBindTransform[];
  rightHandSocket: THREE.Object3D | null;
  rightHandAxesHelper: THREE.AxesHelper | null;
  isOdysseusTestFile: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function disposeMaterialTextures(material: THREE.Material): void {
  const matRecord = material as unknown as Record<string, unknown>;
  for (const value of Object.values(matRecord)) {
    if (value && typeof value === 'object' && (value as THREE.Texture).isTexture) {
      (value as THREE.Texture).dispose();
    }
  }
}

function disposeObjectSubtree(root: THREE.Object3D): void {
  const seenGeometries = new Set<THREE.BufferGeometry>();
  const seenMaterials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const meshLike = obj as THREE.Mesh;
    if (meshLike.geometry && !seenGeometries.has(meshLike.geometry)) {
      seenGeometries.add(meshLike.geometry);
      meshLike.geometry.dispose();
    }
    const rawMat = meshLike.material;
    if (Array.isArray(rawMat)) {
      for (const m of rawMat) {
        if (m && !seenMaterials.has(m)) {
          seenMaterials.add(m);
          disposeMaterialTextures(m);
          m.dispose();
        }
      }
    } else if (rawMat && !seenMaterials.has(rawMat)) {
      seenMaterials.add(rawMat);
      disposeMaterialTextures(rawMat);
      rawMat.dispose();
    }
  });
}

function measureRawBounds(root: THREE.Object3D): RawBoundsSummary {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const meshBox = new THREE.Box3();

  // Compute tight bounds across all meshes, using computeBoundingBox() on SkinnedMeshes
  // so bind-pose skinning matrices are respected accurately.
  root.traverse((obj) => {
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      const skinned = obj as THREE.SkinnedMesh;
      skinned.computeBoundingBox();
      if (skinned.boundingBox) {
        meshBox.copy(skinned.boundingBox).applyMatrix4(skinned.matrixWorld);
        box.union(meshBox);
      }
    } else if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (!mesh.geometry.boundingBox) {
        mesh.geometry.computeBoundingBox();
      }
      if (mesh.geometry.boundingBox) {
        meshBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
        box.union(meshBox);
      }
    }
  });

  if (box.isEmpty()) {
    box.setFromObject(root);
  }

  if (box.isEmpty()) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      size: { x: 0, y: 0, z: 0 },
      center: { x: 0, y: 0, z: 0 },
      isEmpty: true,
    };
  }

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  return {
    min: { x: box.min.x, y: box.min.y, z: box.min.z },
    max: { x: box.max.x, y: box.max.y, z: box.max.z },
    size: { x: size.x, y: size.y, z: size.z },
    center: { x: center.x, y: center.y, z: center.z },
    isEmpty: false,
  };
}

function normalizeParseError(err: unknown): Error {
  const raw = err instanceof Error ? err.message : String(err);
  if (/DRACOLoader|KHR_draco_mesh_compression/i.test(raw)) {
    return new Error(
      'Draco mesh compression is not supported in this local-only preview. Re-export the .glb without Draco compression.'
    );
  }
  if (/MeshoptDecoder|EXT_meshopt_compression/i.test(raw)) {
    return new Error(
      'Meshopt compression is not supported in this local-only preview. Re-export the .glb without Meshopt compression.'
    );
  }
  if (/KTX2Loader|KHR_texture_basisu/i.test(raw)) {
    return new Error(
      'KTX2 / BasisU texture compression is not supported in this local-only preview. Re-export with embedded PNG/JPEG/WebP textures.'
    );
  }
  return err instanceof Error ? err : new Error(raw);
}

/**
 * Mounts an isolated Three.js studio preview inside `container`.
 * Safe across React Strict Mode double-mounts and overlapping async file selections.
 */
export function createGlbPreviewStage(
  container: HTMLElement,
  callbacks: GlbPreviewStageCallbacks = {}
): GlbPreviewStageHandle {
  const isSoftwareGl = detectSoftwareWebGL();
  let isDisposed = false;
  let loadGeneration = 0;

  // Ensure clean container (guards against any leftover canvas in Strict Mode edge cases)
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }

  const initWidth = Math.max(1, container.clientWidth || window.innerWidth || 960);
  const initHeight = Math.max(1, container.clientHeight || window.innerHeight || 640);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initWidth, initHeight, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.dataset.testid = 'glb-preview-canvas';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b2029);
  scene.fog = new THREE.Fog(0x1b2029, 18, 48);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRenderTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Neutral studio lighting rig (balanced so -Z front face, sides, and +Z rear are all clear & accurate)
  const hemiLight = new THREE.HemisphereLight(0xf3f6fa, 0x3b4250, 0.9);
  hemiLight.position.set(0, 12, 0);
  scene.add(hemiLight);

  const frontKeyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  frontKeyLight.position.set(2.4, 4.2, -3.8);
  if (!isSoftwareGl) {
    frontKeyLight.castShadow = true;
    frontKeyLight.shadow.mapSize.set(1024, 1024);
    frontKeyLight.shadow.camera.near = 0.5;
    frontKeyLight.shadow.camera.far = 16;
    frontKeyLight.shadow.camera.left = -3.5;
    frontKeyLight.shadow.camera.right = 3.5;
    frontKeyLight.shadow.camera.top = 4.0;
    frontKeyLight.shadow.camera.bottom = -1.5;
    frontKeyLight.shadow.bias = -0.0005;
    frontKeyLight.shadow.normalBias = 0.02;
  }
  scene.add(frontKeyLight);

  const rearFillLight = new THREE.DirectionalLight(0xdde6f2, 0.72);
  rearFillLight.position.set(-2.6, 3.0, 3.6);
  scene.add(rearFillLight);

  const sideRimLight = new THREE.DirectionalLight(0xfff6ea, 0.45);
  sideRimLight.position.set(-3.5, 2.2, -1.2);
  scene.add(sideRimLight);

  // Ground grid at y = 0 + shadow-receiving matte floor slightly below (offset by 0.004m to prevent Z-fighting)
  const gridHelper = new THREE.GridHelper(10, 20, 0x64748b, 0x334155);
  gridHelper.position.y = 0;
  scene.add(gridHelper);

  const groundPlaneGeo = new THREE.PlaneGeometry(16, 16);
  const groundPlaneMat = new THREE.ShadowMaterial({ opacity: 0.28 });
  const groundPlane = new THREE.Mesh(groundPlaneGeo, groundPlaneMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.004;
  groundPlane.receiveShadow = !isSoftwareGl;
  scene.add(groundPlane);

  // Camera starts on negative Z side looking toward origin (+Z)
  const defaultBounds: RawBoundsSummary = {
    min: { x: -0.45, y: 0, z: -0.35 },
    max: { x: 0.45, y: 1.98, z: 0.35 },
    size: { x: 0.9, y: 1.98, z: 0.7 },
    center: { x: 0, y: 0.99, z: 0 },
    isEmpty: false,
  };
  const camera = new THREE.PerspectiveCamera(42, initWidth / initHeight, 0.02, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.enableRotate = true;
  controls.maxPolarAngle = Math.PI * 0.96;

  let loaded: LoadedModelRuntime | null = null;
  let isPlaying = false;
  let bindPoseActive = false;
  let showRightHandAxes = true;
  let futureFileFlip180 = false;
  let currentPreset: CameraPreset = 'front';

  const applyCameraPreset = (preset: CameraPreset, bounds: RawBoundsSummary) => {
    currentPreset = preset;
    const width = Math.max(1, container.clientWidth || initWidth);
    const height = Math.max(1, container.clientHeight || initHeight);
    const aspect = width / height;

    // Default front side is -Z (looking toward +Z face of -Z-forward odysseus-test.glb).
    // No 180-degree correction is ever applied to odysseus-test.glb.
    const pose = computeCameraPresetPose(bounds, preset, camera.fov, aspect, -1);

    camera.near = pose.near;
    camera.far = pose.far;
    camera.updateProjectionMatrix();

    camera.position.set(pose.position.x, pose.position.y, pose.position.z);
    controls.target.set(pose.target.x, pose.target.y, pose.target.z);
    controls.minDistance = pose.minDistance;
    controls.maxDistance = pose.maxDistance;
    controls.update();
    requestRender();
  };

  // Frame loop management:
  // - GPU: standard requestAnimationFrame loop while alive.
  // - Software WebGL: on-demand requestRender() when static/paused, and afterDraw() pacing when animating.
  let rafId = 0;
  let timeoutId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastFrameMs = performance.now();
  let lastPlaybackEmitMs = 0;

  const buildPlaybackSnapshot = (): GlbPlaybackSnapshot => {
    if (!loaded) {
      return {
        mode: 'empty',
        activeClipIndex: null,
        activeClipName: null,
        isPlaying: false,
        currentTimeSec: 0,
        durationSec: 0,
      };
    }
    if (bindPoseActive) {
      return {
        mode: 'bind-pose',
        activeClipIndex: loaded.activeClipIndex,
        activeClipName: loaded.activeClipName,
        isPlaying: false,
        currentTimeSec: 0,
        durationSec:
          loaded.activeClipIndex !== null && loaded.clips[loaded.activeClipIndex]
            ? loaded.clips[loaded.activeClipIndex].duration
            : 0,
      };
    }
    if (loaded.clips.length === 0 || !loaded.activeAction || loaded.activeClipIndex === null) {
      return {
        mode: 'static',
        activeClipIndex: null,
        activeClipName: null,
        isPlaying: false,
        currentTimeSec: 0,
        durationSec: 0,
      };
    }
    const clip = loaded.clips[loaded.activeClipIndex];
    const durationSec = clip ? clip.duration : 0;
    const rawTime = loaded.activeAction.time;
    const wrappedTime =
      durationSec > 1e-6 ? ((rawTime % durationSec) + durationSec) % durationSec : 0;
    // Keep exact endpoint when scrubbed right to duration
    const displayTime =
      !isPlaying && Math.abs(rawTime - durationSec) < 1e-4 ? durationSec : wrappedTime;
    return {
      mode: 'clip',
      activeClipIndex: loaded.activeClipIndex,
      activeClipName: loaded.activeClipName,
      isPlaying,
      currentTimeSec: displayTime,
      durationSec,
    };
  };

  const emitPlaybackState = (force = false) => {
    if (isDisposed || !callbacks.onPlaybackChange) return;
    const now = performance.now();
    if (!force && now - lastPlaybackEmitMs < 65) return;
    lastPlaybackEmitMs = now;
    callbacks.onPlaybackChange(buildPlaybackSnapshot());
  };

  const scheduleAfterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    } else {
      timeoutId = window.setTimeout(cb, 80);
    }
  };

  const renderOnce = (advanceMixer: boolean) => {
    if (isDisposed) return;
    const nowMs = performance.now();
    const dtSec = Math.min(0.1, Math.max(0, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    if (
      advanceMixer &&
      loaded &&
      loaded.mixer &&
      loaded.activeAction &&
      isPlaying &&
      !bindPoseActive
    ) {
      // Advance AnimationMixer time strictly ONCE per frame in seconds
      loaded.mixer.update(dtSec);
      emitPlaybackState(false);
    }

    controls.update();
    renderer.render(scene, camera);
  };

  const requestRender = () => {
    if (isDisposed) return;
    if (!isSoftwareGl) return; // GPU runs continuous rAF loop
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    rafId = window.requestAnimationFrame(() => {
      if (isDisposed) return;
      renderDirty = false;
      const activelyAnimating = Boolean(loaded && loaded.mixer && isPlaying && !bindPoseActive);
      renderOnce(activelyAnimating);
      scheduleAfterDraw(() => {
        renderBusy = false;
        if (isDisposed) return;
        const stillAnimating = Boolean(loaded && loaded.mixer && isPlaying && !bindPoseActive);
        if (renderDirty || stillAnimating) {
          requestRender();
        }
      });
    });
  };

  const onControlsChange = () => {
    if (isSoftwareGl) {
      requestRender();
    }
  };
  controls.addEventListener('change', onControlsChange);

  const gpuTick = () => {
    if (isDisposed) return;
    renderOnce(true);
    rafId = window.requestAnimationFrame(gpuTick);
  };

  // Handle container resizes cleanly
  const handleResize = () => {
    if (isDisposed) return;
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (isSoftwareGl) requestRender();
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  resizeObserver?.observe(container);
  window.addEventListener('resize', handleResize);

  // Start with neutral empty scene framed on -Z
  applyCameraPreset('front', defaultBounds);
  if (isSoftwareGl) {
    requestRender();
  } else {
    lastFrameMs = performance.now();
    rafId = window.requestAnimationFrame(gpuTick);
  }

  const disposeLoadedModel = () => {
    if (!loaded) return;
    if (loaded.rightHandAxesHelper) {
      loaded.rightHandAxesHelper.removeFromParent();
      loaded.rightHandAxesHelper.geometry.dispose();
      const mat = loaded.rightHandAxesHelper.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat.dispose();
      loaded.rightHandAxesHelper = null;
    }
    if (loaded.mixer) {
      loaded.mixer.stopAllAction();
      loaded.mixer.uncacheRoot(loaded.gltfScene);
      loaded.mixer = null;
    }
    loaded.activeAction = null;
    scene.remove(loaded.modelRoot);
    disposeObjectSubtree(loaded.modelRoot);
    loaded = null;
    isPlaying = false;
    bindPoseActive = false;
  };

  const restoreBindPoseTransforms = (runtime: LoadedModelRuntime) => {
    if (runtime.mixer) {
      runtime.mixer.stopAllAction();
    }
    runtime.activeAction = null;
    for (const saved of runtime.bindTransforms) {
      saved.node.position.copy(saved.position);
      saved.node.quaternion.copy(saved.quaternion);
      saved.node.scale.copy(saved.scale);
      const mesh = saved.node as THREE.Mesh;
      if (saved.morphInfluences && mesh.morphTargetInfluences) {
        for (let i = 0; i < saved.morphInfluences.length; i++) {
          mesh.morphTargetInfluences[i] = saved.morphInfluences[i];
        }
      }
    }
    for (const skeleton of runtime.skeletons) {
      skeleton.pose();
    }
    runtime.modelRoot.updateMatrixWorld(true);
  };

  const activateClip = (runtime: LoadedModelRuntime, clipIndex: number, autoPlay: boolean) => {
    if (!runtime.mixer || clipIndex < 0 || clipIndex >= runtime.clips.length) return;
    const clip = runtime.clips[clipIndex];

    // Stop all other actions cleanly and reset bind transforms before starting the selected clip
    restoreBindPoseTransforms(runtime);

    const action = runtime.mixer.clipAction(clip);
    action.reset();
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.clampWhenFinished = false;
    action.setEffectiveWeight(1);
    action.setEffectiveTimeScale(1);
    action.play();
    action.time = 0;

    // Evaluate frame 0 pose immediately without advancing time
    runtime.mixer.update(0);
    runtime.modelRoot.updateMatrixWorld(true);

    runtime.activeAction = action;
    runtime.activeClipIndex = clipIndex;
    runtime.activeClipName = clip.name;
    bindPoseActive = false;
    isPlaying = autoPlay;
    lastFrameMs = performance.now();
    emitPlaybackState(true);
    requestRender();
  };

  const loadLocalGlbFile = async (file: File): Promise<LoadedGlbDiagnostics> => {
    const thisGen = ++loadGeneration;

    // 1. Read local bytes strictly via File.arrayBuffer()
    const arrayBuffer = await file.arrayBuffer();
    if (isDisposed || thisGen !== loadGeneration) {
      throw new Error('Cancelled superseded load.');
    }

    // 2. Strict local preflight: verify GLB binary, reject external URIs & unsupported compression
    const preflight = inspectGlbArrayBuffer(arrayBuffer);
    if (!preflight.ok) {
      const detailSuffix =
        preflight.details && preflight.details.length > 0
          ? ` (${preflight.details.join(', ')})`
          : '';
      throw new Error(`${preflight.message}${detailSuffix}`);
    }

    // 3. Configure GLTFLoader with defense-in-depth LoadingManager blocking external URLs
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url: string) => {
      if (!isAllowedLocalGltfResourceUrl(url)) {
        throw new Error(
          `Blocked external resource request ("${url}"). Only self-contained local .glb files are permitted.`
        );
      }
      return url;
    });

    const loader = new GLTFLoader(manager);
    let gltf: GLTF;
    try {
      gltf = await loader.parseAsync(arrayBuffer, '');
    } catch (err) {
      throw normalizeParseError(err);
    }

    // 4. Guard against React Strict Mode unmount or a newer file selection completing later
    if (isDisposed || thisGen !== loadGeneration) {
      disposeObjectSubtree(gltf.scene);
      throw new Error('Cancelled superseded load.');
    }

    // 5. Replace any previously loaded preview model cleanly
    disposeLoadedModel();

    const gltfScene = gltf.scene;
    const isTestFile = isOdysseusTestFilename(file.name);
    if (isTestFile) {
      // Strictly never apply a 180-degree correction to odysseus-test.glb
      futureFileFlip180 = false;
    }

    const modelRoot = new THREE.Group();
    modelRoot.name = 'GlbPreviewModelRoot';
    // Uniform scale (1,1,1) — never nonuniformly scale the character
    modelRoot.scale.set(1, 1, 1);
    modelRoot.rotation.y = !isTestFile && futureFileFlip180 ? Math.PI : 0;
    modelRoot.add(gltfScene);
    scene.add(modelRoot);

    // Enable clean shadows on GPU while preserving authored glTF materials (NO dissolve shader!)
    const bindTransforms: SavedNodeBindTransform[] = [];
    const uniqueSkeletonMap = new Map<THREE.Skeleton, { skinIndex: number; meshNames: string[] }>();
    const skinnedMeshes: SkinnedMeshDiagnostic[] = [];
    let rightHandSocketNode: THREE.Object3D | null = null;

    gltfScene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      const morphCopy =
        mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 0
          ? [...mesh.morphTargetInfluences]
          : null;
      bindTransforms.push({
        node: obj,
        position: obj.position.clone(),
        quaternion: obj.quaternion.clone(),
        scale: obj.scale.clone(),
        morphInfluences: morphCopy,
      });

      if (obj.name === 'RightHandSocket' && !rightHandSocketNode) {
        rightHandSocketNode = obj;
      }

      if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
        const skinned = obj as THREE.SkinnedMesh;
        skinned.castShadow = !isSoftwareGl;
        skinned.receiveShadow = !isSoftwareGl;
        skinned.frustumCulled = false;

        const geom = skinned.geometry;
        const posAttr = geom.getAttribute('position');
        const vertexCount = posAttr ? posAttr.count : 0;
        const triangleCount = geom.index
          ? Math.floor(geom.index.count / 3)
          : Math.floor(vertexCount / 3);
        const jointCount = skinned.skeleton ? skinned.skeleton.bones.length : 0;

        skinnedMeshes.push({
          name: skinned.name || '(unnamed SkinnedMesh)',
          jointCount,
          vertexCount,
          triangleCount,
        });

        if (skinned.skeleton) {
          const existing = uniqueSkeletonMap.get(skinned.skeleton);
          if (existing) {
            existing.meshNames.push(skinned.name || '(unnamed SkinnedMesh)');
          } else {
            uniqueSkeletonMap.set(skinned.skeleton, {
              skinIndex: uniqueSkeletonMap.size,
              meshNames: [skinned.name || '(unnamed SkinnedMesh)'],
            });
          }
        }
      } else if (mesh.isMesh) {
        mesh.castShadow = !isSoftwareGl;
        mesh.receiveShadow = !isSoftwareGl;
      }
    });

    // Measure raw bounds BEFORE any camera framing or rotation offset
    const savedRotY = modelRoot.rotation.y;
    modelRoot.rotation.y = 0;
    const rawBounds = measureRawBounds(gltfScene);
    modelRoot.rotation.y = savedRotY;
    modelRoot.updateMatrixWorld(true);

    const skeletons: THREE.Skeleton[] = [];
    const skins: SkinDiagnostic[] = [];
    for (const [skeleton, meta] of uniqueSkeletonMap.entries()) {
      skeletons.push(skeleton);
      skins.push({
        skinIndex: meta.skinIndex,
        jointCount: skeleton.bones.length,
        meshNames: meta.meshNames,
        jointNames: skeleton.bones.map((b) => b.name || '(unnamed bone)'),
      });
    }

    const clips = Array.isArray(gltf.animations) ? gltf.animations : [];
    const animationDiagnostics: AnimationDiagnostic[] = clips.map((clip, index) => ({
      index,
      name: clip.name || `(unnamed clip ${index})`,
      durationSec: clip.duration,
      trackCount: clip.tracks.length,
    }));

    // Attach small toggleable AxesHelper directly onto RightHandSocket when present
    let rightHandAxesHelper: THREE.AxesHelper | null = null;
    let rightHandSocketDiag: RightHandSocketDiagnostic = {
      present: false,
      nodeName: null,
      parentName: null,
      worldPosition: null,
    };

    if (rightHandSocketNode) {
      const socketObj = rightHandSocketNode as THREE.Object3D;
      const wp = new THREE.Vector3();
      socketObj.getWorldPosition(wp);
      rightHandSocketDiag = {
        present: true,
        nodeName: socketObj.name,
        parentName: socketObj.parent ? socketObj.parent.name || socketObj.parent.type : null,
        worldPosition: { x: wp.x, y: wp.y, z: wp.z },
      };

      const axesLength = Math.max(0.12, Math.min(0.24, (rawBounds.size.y || 1.98) * 0.1));
      rightHandAxesHelper = new THREE.AxesHelper(axesLength);
      rightHandAxesHelper.name = 'RightHandSocketAxesHelper';
      rightHandAxesHelper.visible = showRightHandAxes;
      socketObj.add(rightHandAxesHelper);
    }

    // Create exactly ONE AnimationMixer for this preview instance
    const mixer = new THREE.AnimationMixer(gltfScene);

    loaded = {
      fileName: file.name,
      modelRoot,
      gltfScene,
      rawBounds,
      clips,
      mixer,
      activeAction: null,
      activeClipIndex: null,
      activeClipName: null,
      skeletons,
      bindTransforms,
      rightHandSocket: rightHandSocketNode,
      rightHandAxesHelper,
      isOdysseusTestFile: isTestFile,
    };

    // Frame model uniformly from negative Z looking toward the face
    applyCameraPreset('front', rawBounds);

    if (clips.length > 0) {
      // Prefer 'Idle' if present by exact name; otherwise start with clip 0
      const idleIdx = clips.findIndex((c) => c.name === 'Idle');
      activateClip(loaded, idleIdx >= 0 ? idleIdx : 0, true);
    } else {
      bindPoseActive = false;
      isPlaying = false;
      emitPlaybackState(true);
      requestRender();
    }

    const testContract = evaluateTestFileContract(
      file.name,
      skins,
      animationDiagnostics,
      rightHandSocketDiag.present
    );

    return {
      fileName: file.name,
      fileSizeBytes: file.size,
      generator: preflight.generator,
      assetVersion: preflight.assetVersion,
      extensionsUsed: preflight.extensionsUsed,
      rawBounds,
      skins,
      skinnedMeshes,
      animations: animationDiagnostics,
      rightHandSocket: rightHandSocketDiag,
      testContract,
      isStaticModel: clips.length === 0,
    };
  };

  return {
    loadLocalGlbFile,
    clearModel: () => {
      loadGeneration++;
      disposeLoadedModel();
      applyCameraPreset('front', defaultBounds);
      emitPlaybackState(true);
      requestRender();
    },
    setCameraPreset: (preset: CameraPreset) => {
      applyCameraPreset(preset, loaded ? loaded.rawBounds : defaultBounds);
    },
    selectClipByName: (clipName: string, clipIndexFallback?: number) => {
      if (!loaded || loaded.clips.length === 0) return;
      const byExactName = THREE.AnimationClip.findByName(loaded.clips, clipName);
      let idx = byExactName ? loaded.clips.indexOf(byExactName) : -1;
      if (idx < 0 && typeof clipIndexFallback === 'number') {
        idx = clipIndexFallback;
      }
      if (idx >= 0) {
        activateClip(loaded, idx, true);
      }
    },
    setPlaying: (playing: boolean) => {
      if (!loaded || loaded.clips.length === 0) return;
      if (bindPoseActive) {
        const targetIdx = loaded.activeClipIndex ?? 0;
        activateClip(loaded, targetIdx, playing);
        return;
      }
      isPlaying = playing;
      lastFrameMs = performance.now();
      emitPlaybackState(true);
      requestRender();
    },
    replayClip: () => {
      if (!loaded || loaded.clips.length === 0) return;
      const targetIdx = loaded.activeClipIndex ?? 0;
      activateClip(loaded, targetIdx, true);
    },
    scrubToTime: (timeSec: number) => {
      if (!loaded || !loaded.mixer || loaded.clips.length === 0) return;
      if (bindPoseActive || !loaded.activeAction) {
        const targetIdx = loaded.activeClipIndex ?? 0;
        activateClip(loaded, targetIdx, false);
      }
      if (!loaded.activeAction || loaded.activeClipIndex === null) return;
      const duration = loaded.clips[loaded.activeClipIndex]?.duration ?? 0;
      const clamped = Math.max(0, Math.min(duration, timeSec));
      isPlaying = false;
      loaded.activeAction.time = clamped;
      loaded.mixer.update(0);
      loaded.modelRoot.updateMatrixWorld(true);
      emitPlaybackState(true);
      requestRender();
    },
    jumpToPercent: (percent01: number) => {
      if (!loaded || !loaded.mixer || loaded.clips.length === 0) return;
      if (bindPoseActive || !loaded.activeAction) {
        const targetIdx = loaded.activeClipIndex ?? 0;
        activateClip(loaded, targetIdx, false);
      }
      if (!loaded.activeAction || loaded.activeClipIndex === null) return;
      const duration = loaded.clips[loaded.activeClipIndex]?.duration ?? 0;
      const targetTime = Math.max(0, Math.min(duration, duration * percent01));
      isPlaying = false;
      loaded.activeAction.time = targetTime;
      loaded.mixer.update(0);
      loaded.modelRoot.updateMatrixWorld(true);
      emitPlaybackState(true);
      requestRender();
    },
    enterBindPose: () => {
      if (!loaded) return;
      restoreBindPoseTransforms(loaded);
      bindPoseActive = true;
      isPlaying = false;
      emitPlaybackState(true);
      requestRender();
    },
    setShowRightHandAxes: (visible: boolean) => {
      showRightHandAxes = visible;
      if (loaded?.rightHandAxesHelper) {
        loaded.rightHandAxesHelper.visible = visible;
        requestRender();
      }
    },
    setFutureFileFlip180: (enabled: boolean) => {
      // Never allow 180-degree flip on odysseus-test.glb
      if (loaded?.isOdysseusTestFile) {
        futureFileFlip180 = false;
        loaded.modelRoot.rotation.y = 0;
        requestRender();
        return;
      }
      futureFileFlip180 = enabled;
      if (loaded) {
        loaded.modelRoot.rotation.y = enabled ? Math.PI : 0;
        loaded.modelRoot.updateMatrixWorld(true);
        applyCameraPreset(currentPreset, loaded.rawBounds);
      }
    },
    dispose: () => {
      isDisposed = true;
      loadGeneration++;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      disposeLoadedModel();
      scene.remove(gridHelper);
      gridHelper.geometry.dispose();
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach((m) => m.dispose());
      } else {
        gridHelper.material.dispose();
      }
      scene.remove(groundPlane);
      groundPlaneGeo.dispose();
      groundPlaneMat.dispose();
      envRenderTarget.dispose();
      scene.environment = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
