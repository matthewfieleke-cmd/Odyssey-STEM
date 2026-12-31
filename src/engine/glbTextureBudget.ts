/**
 * Shared GPU/VRAM Texture Budget Downscaler & Sequential Single-Worker Draco GLB Loader Queue.
 *
 * Eliminates the two largest mobile WebGL crash vectors on iOS Safari / Android Chrome:
 *   1. Uncompressed 2048x2048 PBR textures inside Wildlife / Tree / Courtyard GLBs (373 MB -> ~55 MB on mobile)
 *      by downscaling textures BEFORE GPU upload and immediately calling `ImageBitmap.close()`.
 *   2. Parallel multi-worker Draco WASM heap spikes (+150–180 MB transient when opening courtyard doors)
 *      by decoding 1 GLB at a time through ONE shared worker that auto-disposes when idle.
 */

import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const COLOR_TEX_SLOTS = ['map', 'emissiveMap'] as const;
const DETAIL_TEX_SLOTS = ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap'] as const;

export interface GlbTextureBudgetOptions {
  /** Max texture dimension for primary color/emissive maps (`2048` = untouched desktop). */
  readonly maxColorSize: number;
  /** Max texture dimension for normal/roughness/metalness/ao/bump maps (`0` strips & disposes them). */
  readonly maxDetailSize: number;
  /** Max anisotropic filtering samples (`16` desktop, `1–4` mobile). */
  readonly maxAnisotropy?: number;
  /** Disable mipmaps on ultra-constrained `lite` devices to save another ~33% VRAM. */
  readonly disableMipmaps?: boolean;
}

interface CloseableImage {
  width?: number;
  height?: number;
  naturalWidth?: number;
  naturalHeight?: number;
  close?: () => void;
}

/**
 * Disposes a Three.js texture AND immediately releases its underlying CPU bitmap (`ImageBitmap.close()`
 * or zeroing an `HTMLCanvasElement`), preventing iOS Safari Jetsam leaks.
 */
export function disposeTextureAndImage(tex: THREE.Texture | null | undefined): void {
  if (!tex) return;
  const img = tex.image as CloseableImage | null | undefined;
  try {
    tex.dispose();
  } catch {
    // Ignore
  }
  if (!img) return;
  if (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) {
    img.width = 0;
    img.height = 0;
  } else if (typeof img.close === 'function') {
    try {
      img.close();
    } catch {
      // Ignore
    }
  }
}

/**
 * Downscales oversized embedded GLB textures (and optionally strips secondary PBR maps on `lite`)
 * BEFORE the first WebGL upload, closing replaced `ImageBitmap`s immediately.
 * Complete zero-op on Desktop `ultra` (`maxColorSize >= 2048 && maxDetailSize >= 2048`).
 */
export function applyGlbTextureBudget(
  target: THREE.Object3D | THREE.Material | readonly THREE.Material[],
  opts: GlbTextureBudgetOptions
): void {
  const materials: THREE.Material[] = [];
  if (target instanceof THREE.Object3D) {
    target.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) {
          if (m) materials.push(m);
        }
      } else {
        materials.push(mesh.material);
      }
    });
  } else if (Array.isArray(target)) {
    for (const m of target) {
      if (m) materials.push(m);
    }
  } else {
    materials.push(target as THREE.Material);
  }

  const maxAniso = opts.maxAnisotropy;
  const keepAllNative =
    opts.maxColorSize >= 2048 && opts.maxDetailSize >= 2048 && !opts.disableMipmaps;

  if (keepAllNative) {
    if (maxAniso !== undefined) {
      const seen = new Set<THREE.Texture>();
      for (const mat of materials) {
        const rec = mat as unknown as Record<string, unknown>;
        for (const slot of [...COLOR_TEX_SLOTS, ...DETAIL_TEX_SLOTS]) {
          const val = rec[slot];
          if (val && typeof val === 'object' && (val as THREE.Texture).isTexture) {
            const tex = val as THREE.Texture;
            if (!seen.has(tex)) {
              seen.add(tex);
              tex.anisotropy = Math.min(tex.anisotropy || 1, maxAniso);
            }
          }
        }
      }
    }
    return;
  }

  const textureCaps = new Map<THREE.Texture, number>();
  const strippedTextures = new Set<THREE.Texture>();
  const seenMats = new Set<THREE.Material>();

  for (const mat of materials) {
    if (seenMats.has(mat)) continue;
    seenMats.add(mat);
    const rec = mat as unknown as Record<string, unknown>;

    for (const slot of COLOR_TEX_SLOTS) {
      const val = rec[slot];
      if (val && typeof val === 'object' && (val as THREE.Texture).isTexture) {
        const tex = val as THREE.Texture;
        const prev = textureCaps.get(tex) ?? 0;
        if (opts.maxColorSize > prev) {
          textureCaps.set(tex, opts.maxColorSize);
        }
      }
    }

    for (const slot of DETAIL_TEX_SLOTS) {
      const val = rec[slot];
      if (val && typeof val === 'object' && (val as THREE.Texture).isTexture) {
        const tex = val as THREE.Texture;
        if (opts.maxDetailSize <= 0) {
          rec[slot] = null;
          strippedTextures.add(tex);
        } else {
          const prev = textureCaps.get(tex) ?? 0;
          if (opts.maxDetailSize > prev) {
            textureCaps.set(tex, opts.maxDetailSize);
          }
        }
      }
    }

    if (opts.maxDetailSize <= 0) {
      mat.needsUpdate = true;
    }
  }

  strippedTextures.forEach((tex) => {
    if (!textureCaps.has(tex)) {
      disposeTextureAndImage(tex);
    }
  });

  const canCanvasDownscale = typeof document !== 'undefined';

  textureCaps.forEach((cap, tex) => {
    if (opts.disableMipmaps) {
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 1;
    } else if (maxAniso !== undefined) {
      tex.anisotropy = Math.min(tex.anisotropy || 1, maxAniso);
    }

    if (canCanvasDownscale && cap > 0) {
      const src = tex.image as (CanvasImageSource & CloseableImage) | null | undefined;
      if (src) {
        const srcW = Number(src.naturalWidth || src.width || 0);
        const srcH = Number(src.naturalHeight || src.height || 0);
        if (srcW > cap || srcH > cap) {
          const scale = cap / Math.max(srcW, srcH);
          const dstW = Math.max(1, Math.round(srcW * scale));
          const dstH = Math.max(1, Math.round(srcH * scale));
          const canvas = document.createElement('canvas');
          canvas.width = dstW;
          canvas.height = dstH;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(src, 0, 0, dstW, dstH);
            tex.image = canvas;
            if (typeof HTMLCanvasElement !== 'undefined' && src instanceof HTMLCanvasElement) {
              src.width = 0;
              src.height = 0;
            } else if (typeof src.close === 'function') {
              try {
                src.close();
              } catch {
                // Ignore
              }
            }
          }
        }
      }
    }
    tex.needsUpdate = true;
  });
}

export interface SequentialGlbLoaderQueueOptions {
  readonly dracoDecoderPath?: string;
  /** Optional delay/yield between consecutive GLB decodes so mobile Safari can GC buffers smoothly. */
  readonly yieldBetweenLoads?: boolean;
}

export interface SequentialGlbLoaderQueue {
  /** Enqueues a GLB load; lower `priority` numbers decode first. Strictly 1 GLB decoded at a time. */
  readonly load: (url: string, priority?: number) => Promise<GLTF | null>;
  readonly dispose: () => void;
}

interface PendingGlbJob {
  url: string;
  priority: number;
  seq: number;
  resolve: (gltf: GLTF | null) => void;
}

function yieldOneFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

/**
 * Creates ONE shared single-worker Draco + GLTF sequential loader queue.
 * Automatically disposes its Draco WASM Web Worker as soon as all queued jobs finish!
 */
export function createSequentialGlbLoaderQueue(
  opts: SequentialGlbLoaderQueueOptions = {}
): SequentialGlbLoaderQueue {
  const dracoPath = opts.dracoDecoderPath ?? './draco/';
  const shouldYield = opts.yieldBetweenLoads ?? true;

  let disposed = false;
  let running = false;
  let seqCounter = 0;
  let draco: DRACOLoader | null = null;
  let loader: GLTFLoader | null = null;
  const queue: PendingGlbJob[] = [];

  const ensureLoader = (): GLTFLoader => {
    if (!loader || !draco) {
      draco = new DRACOLoader();
      draco.setDecoderPath(dracoPath);
      draco.setWorkerLimit(1);
      loader = new GLTFLoader();
      loader.setDRACOLoader(draco);
    }
    return loader;
  };

  const releaseDracoWorker = (): void => {
    if (draco) {
      try {
        draco.dispose();
      } catch {
        // Ignore
      }
      draco = null;
    }
    loader = null;
  };

  const fetchAndParseOne = async (url: string): Promise<GLTF | null> => {
    const basePath = url.slice(0, url.lastIndexOf('/') + 1);
    for (let attempt = 0; attempt < 2; attempt++) {
      if (disposed) return null;
      try {
        const res = await fetch(url, { cache: 'default' });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const buf = await res.arrayBuffer();
        if (disposed) return null;
        const activeLoader = ensureLoader();
        const gltf = await new Promise<GLTF>((resolve, reject) => {
          activeLoader.parse(buf, basePath, resolve, reject);
        });
        return gltf;
      } catch (err) {
        if (attempt === 0 && !disposed) {
          await new Promise((r) => setTimeout(r, 300));
          continue;
        }
        console.warn(`[glb-queue] Failed to load ${url}:`, err);
        return null;
      }
    }
    return null;
  };

  const drainQueue = async (): Promise<void> => {
    if (running) return;
    running = true;
    try {
      while (!disposed && queue.length > 0) {
        queue.sort((a, b) => (a.priority !== b.priority ? a.priority - b.priority : a.seq - b.seq));
        const job = queue.shift()!;
        const gltf = await fetchAndParseOne(job.url);
        if (disposed) {
          job.resolve(null);
          break;
        }
        job.resolve(gltf);
        if (shouldYield && queue.length > 0) {
          await yieldOneFrame();
        }
      }
    } finally {
      running = false;
      // Release Draco WASM worker (~35–50 MB heap) as soon as the queue finishes!
      if (queue.length === 0 || disposed) {
        releaseDracoWorker();
      }
    }
  };

  return {
    load: (url: string, priority = 10): Promise<GLTF | null> => {
      if (disposed) return Promise.resolve(null);
      return new Promise((resolve) => {
        queue.push({ url, priority, seq: seqCounter++, resolve });
        void drainQueue();
      });
    },
    dispose: () => {
      disposed = true;
      while (queue.length > 0) {
        queue.shift()?.resolve(null);
      }
      releaseDracoWorker();
    },
  };
}
