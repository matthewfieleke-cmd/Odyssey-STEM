import * as THREE from 'three';

const TEXTURE_MATERIAL_KEYS = [
  'map',
  'alphaMap',
  'aoMap',
  'bumpMap',
  'displacementMap',
  'emissiveMap',
  'envMap',
  'lightMap',
  'metalnessMap',
  'normalMap',
  'roughnessMap',
  'specularMap',
] as const;

export interface WebglContextRecoveryOptions {
  canvas: EventTarget;
  isDisposed: () => boolean;
  onLost: () => void;
  onRestored: () => void;
}

export interface WebglContextRecoveryController {
  readonly isLost: () => boolean;
  readonly detach: () => void;
}

/**
 * Attaches `webglcontextlost` and `webglcontextrestored` handlers to a WebGL canvas.
 * Calls `preventDefault()` on loss so browsers (especially mobile Safari & Chrome)
 * are allowed to restore the GPU context instead of killing the canvas permanently,
 * and guarantees clean detachment before intentional `forceContextLoss()` during unmount.
 */
export function attachWebglContextRecovery(
  options: WebglContextRecoveryOptions
): WebglContextRecoveryController {
  const { canvas, isDisposed, onLost, onRestored } = options;
  let lost = false;
  let detached = false;

  const handleLost = (ev: Event) => {
    ev.preventDefault();
    if (detached || isDisposed()) return;
    if (lost) return;
    lost = true;
    onLost();
  };

  const handleRestored = () => {
    if (detached || isDisposed()) return;
    if (!lost) return;
    lost = false;
    onRestored();
  };

  canvas.addEventListener('webglcontextlost', handleLost, false);
  canvas.addEventListener('webglcontextrestored', handleRestored, false);

  return {
    isLost: () => lost,
    detach: () => {
      if (detached) return;
      detached = true;
      canvas.removeEventListener('webglcontextlost', handleLost, false);
      canvas.removeEventListener('webglcontextrestored', handleRestored, false);
    },
  };
}

/**
 * Marks every texture and material currently in a Three.js scene graph with `needsUpdate = true`
 * so `CanvasTexture`s, loaded images, and GLB textures re-upload cleanly after a WebGL context restore.
 */
export function markSceneGpuResourcesNeedsUpdate(root: THREE.Object3D): {
  materialsUpdated: number;
  texturesUpdated: number;
} {
  const seenMaterials = new Set<THREE.Material>();
  const seenTextures = new Set<THREE.Texture>();

  const markTexture = (value: unknown) => {
    if (!value || typeof value !== 'object') return;
    const tex = value as THREE.Texture;
    if (!tex.isTexture || seenTextures.has(tex)) return;
    seenTextures.add(tex);
    tex.needsUpdate = true;
  };

  const markMaterial = (mat: THREE.Material | null | undefined) => {
    if (!mat || seenMaterials.has(mat)) return;
    seenMaterials.add(mat);
    const rec = mat as unknown as Record<string, unknown>;
    for (const key of TEXTURE_MATERIAL_KEYS) {
      markTexture(rec[key]);
    }
    mat.needsUpdate = true;
  };

  root.traverse((obj) => {
    const withMat = obj as { material?: THREE.Material | THREE.Material[] };
    if (!withMat.material) return;
    if (Array.isArray(withMat.material)) {
      for (const m of withMat.material) {
        markMaterial(m);
      }
    } else {
      markMaterial(withMat.material);
    }
  });

  if ((root as THREE.Scene).isScene) {
    const scene = root as THREE.Scene;
    markTexture(scene.environment);
    markTexture(scene.background);
  }

  return {
    materialsUpdated: seenMaterials.size,
    texturesUpdated: seenTextures.size,
  };
}

export interface ContextLossRetryState {
  contextLost: boolean;
  autoRetryCount: number;
  exhaustedAutoRetries: boolean;
  shouldScheduleAutoRemount: boolean;
}

export const WEBGL_CONTEXT_AUTO_REMOUNT_LIMIT = 2;
export const WEBGL_CONTEXT_STALL_TIMEOUT_MS = 2800;

/**
 * Pure state-transition helper for mobile WebGL context-loss fallback recovery
 * (when a browser fires `webglcontextlost` but stalls before firing `webglcontextrestored`).
 */
export function reduceWebglContextLossState(
  prev: ContextLossRetryState,
  event: 'lost' | 'restored' | 'auto-remount-triggered' | 'manual-reload',
  maxAutoRetries = WEBGL_CONTEXT_AUTO_REMOUNT_LIMIT
): ContextLossRetryState {
  if (event === 'restored') {
    return {
      contextLost: false,
      autoRetryCount: 0,
      exhaustedAutoRetries: false,
      shouldScheduleAutoRemount: false,
    };
  }
  if (event === 'manual-reload') {
    return {
      contextLost: false,
      autoRetryCount: 0,
      exhaustedAutoRetries: false,
      shouldScheduleAutoRemount: false,
    };
  }
  if (event === 'auto-remount-triggered') {
    const nextCount = prev.autoRetryCount + 1;
    return {
      contextLost: false,
      autoRetryCount: nextCount,
      exhaustedAutoRetries: nextCount >= maxAutoRetries,
      shouldScheduleAutoRemount: false,
    };
  }
  // event === 'lost'
  const canAutoRetry = prev.autoRetryCount < maxAutoRetries;
  return {
    contextLost: true,
    autoRetryCount: prev.autoRetryCount,
    exhaustedAutoRetries: !canAutoRetry,
    shouldScheduleAutoRemount: canAutoRetry,
  };
}

export function createInitialContextLossRetryState(): ContextLossRetryState {
  return {
    contextLost: false,
    autoRetryCount: 0,
    exhaustedAutoRetries: false,
    shouldScheduleAutoRemount: false,
  };
}
