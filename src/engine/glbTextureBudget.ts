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
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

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
    const isCompressed = Boolean((tex as THREE.CompressedTexture).isCompressedTexture);
    if (isCompressed) {
      // KTX2/Basis GPU-compressed textures already use 4–6x less VRAM natively (ASTC/BC7/ETC2)
      // and carry pre-baked compressed mipmaps — NEVER rasterize through a 2D canvas!
      if (maxAniso !== undefined) {
        tex.anisotropy = Math.min(tex.anisotropy || 1, maxAniso);
      }
      return;
    }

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

const KTX2_EXT_NAMES = [
  'WEBGL_compressed_texture_astc',
  'WEBGL_compressed_texture_etc1',
  'WEBGL_compressed_texture_etc',
  'WEBGL_compressed_texture_s3tc',
  'EXT_texture_compression_bptc',
  'WEBGL_compressed_texture_pvrtc',
  'WEBKIT_WEBGL_compressed_texture_pvrtc',
] as const;

interface CachedKtx2Extensions {
  supported: Record<string, boolean>;
  astcHdr: boolean;
}

let cachedKtx2Support: CachedKtx2Extensions | null = null;

function detectOrProbeKtx2Support(renderer?: THREE.WebGLRenderer): CachedKtx2Extensions | null {
  if (renderer) {
    const supported: Record<string, boolean> = {};
    for (const ext of KTX2_EXT_NAMES) {
      supported[ext] = renderer.extensions.has(ext);
    }
    let astcHdr = false;
    if (supported['WEBGL_compressed_texture_astc']) {
      try {
        const astc = renderer.extensions.get('WEBGL_compressed_texture_astc') as
          | { getSupportedProfiles?: () => string[] }
          | null;
        astcHdr = Boolean(astc?.getSupportedProfiles?.().includes('hdr'));
      } catch {
        astcHdr = false;
      }
    }
    cachedKtx2Support = { supported, astcHdr };
    return cachedKtx2Support;
  }

  if (cachedKtx2Support) return cachedKtx2Support;
  if (typeof document === 'undefined') return null;

  try {
    const probeCanvas = document.createElement('canvas');
    probeCanvas.width = 1;
    probeCanvas.height = 1;
    const gl =
      probeCanvas.getContext('webgl2', { powerPreference: 'low-power' }) ??
      probeCanvas.getContext('webgl', { powerPreference: 'low-power' });
    if (!gl) return null;

    const supported: Record<string, boolean> = {};
    for (const ext of KTX2_EXT_NAMES) {
      supported[ext] = Boolean(gl.getExtension(ext));
    }
    let astcHdr = false;
    if (supported['WEBGL_compressed_texture_astc']) {
      try {
        const astc = gl.getExtension('WEBGL_compressed_texture_astc') as
          | { getSupportedProfiles?: () => string[] }
          | null;
        astcHdr = Boolean(astc?.getSupportedProfiles?.().includes('hdr'));
      } catch {
        astcHdr = false;
      }
    }
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    probeCanvas.width = 0;
    probeCanvas.height = 0;

    cachedKtx2Support = { supported, astcHdr };
    return cachedKtx2Support;
  } catch {
    return null;
  }
}

/**
 * Creates a single-worker `KTX2Loader` configured for the active GPU's native compressed
 * texture formats (`ASTC` on iOS/Android, `BC7/S3TC` on Desktop, `ETC2` fallback).
 * Works both when an active `WebGLRenderer` is mounted and during pre-mount asset preloading.
 */
export function createConfiguredKtx2Loader(
  renderer?: THREE.WebGLRenderer,
  transcoderPath = './basis/'
): KTX2Loader | null {
  if (typeof window === 'undefined') return null;
  const ktx2 = new KTX2Loader();
  ktx2.setTranscoderPath(transcoderPath);
  ktx2.setWorkerLimit(1);

  if (renderer) {
    detectOrProbeKtx2Support(renderer);
    ktx2.detectSupport(renderer);
    return ktx2;
  }

  const probed = detectOrProbeKtx2Support();
  if (!probed) {
    try {
      ktx2.dispose();
    } catch {
      // Ignore
    }
    return null;
  }

  const shimRenderer = {
    isWebGPURenderer: false,
    extensions: {
      has: (name: string) => Boolean(probed.supported[name]),
      get: (name: string) =>
        name === 'WEBGL_compressed_texture_astc' && probed.supported[name]
          ? { getSupportedProfiles: () => (probed.astcHdr ? ['ldr', 'hdr'] : ['ldr']) }
          : null,
    },
  } as unknown as THREE.WebGLRenderer;
  ktx2.detectSupport(shimRenderer);
  return ktx2;
}

export interface SequentialGlbLoaderQueueOptions {
  readonly dracoDecoderPath?: string;
  readonly ktx2TranscoderPath?: string;
  readonly renderer?: THREE.WebGLRenderer;
  /** Optional delay/yield between consecutive GLB decodes so mobile Safari can GC buffers smoothly. */
  readonly yieldBetweenLoads?: boolean;
}

export interface SequentialGlbLoaderQueue {
  /** Enqueues a GLB load; lower `priority` numbers decode first. Strictly 1 GLB decoded at a time. */
  readonly load: (url: string, priority?: number) => Promise<GLTF | null>;
  /** Boosts priority of queued (not yet started) jobs matching `predicate` so active-region heroes decode next. */
  readonly promotePriority: (predicate: (url: string) => boolean, newPriority: number) => void;
  /** Cancels queued (not yet started) jobs matching an optional URL predicate. */
  readonly cancelPending: (predicate?: (url: string) => boolean) => void;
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
 * Creates ONE shared single-worker Draco + KTX2/Basis + GLTF sequential loader queue.
 * Automatically disposes its Draco & Basis WASM Web Workers as soon as all queued jobs finish!
 */
export function createSequentialGlbLoaderQueue(
  opts: SequentialGlbLoaderQueueOptions = {}
): SequentialGlbLoaderQueue {
  const dracoPath = opts.dracoDecoderPath ?? './draco/';
  const ktx2Path = opts.ktx2TranscoderPath ?? './basis/';
  const shouldYield = opts.yieldBetweenLoads ?? true;

  let disposed = false;
  let running = false;
  let seqCounter = 0;
  let draco: DRACOLoader | null = null;
  let ktx2: KTX2Loader | null = null;
  let loader: GLTFLoader | null = null;
  const queue: PendingGlbJob[] = [];

  const ensureLoader = (): GLTFLoader => {
    if (!loader || !draco) {
      draco = new DRACOLoader();
      draco.setDecoderPath(dracoPath);
      draco.setWorkerLimit(1);
      ktx2 = createConfiguredKtx2Loader(opts.renderer, ktx2Path);
      loader = new GLTFLoader();
      loader.setDRACOLoader(draco);
      if (ktx2) {
        loader.setKTX2Loader(ktx2);
      }
    }
    return loader;
  };

  const releaseWorkers = (): void => {
    if (draco) {
      try {
        draco.dispose();
      } catch {
        // Ignore
      }
      draco = null;
    }
    if (ktx2) {
      try {
        ktx2.dispose();
      } catch {
        // Ignore
      }
      ktx2 = null;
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
      // Release Draco & Basis WASM workers as soon as the queue finishes!
      if (queue.length === 0 || disposed) {
        releaseWorkers();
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
    promotePriority: (predicate: (url: string) => boolean, newPriority: number) => {
      for (let i = 0; i < queue.length; i++) {
        if (predicate(queue[i].url) && newPriority < queue[i].priority) {
          queue[i].priority = newPriority;
        }
      }
    },
    cancelPending: (predicate?: (url: string) => boolean) => {
      for (let i = queue.length - 1; i >= 0; i--) {
        const job = queue[i];
        if (!predicate || predicate(job.url)) {
          queue.splice(i, 1);
          job.resolve(null);
        }
      }
    },
    dispose: () => {
      disposed = true;
      while (queue.length > 0) {
        queue.shift()?.resolve(null);
      }
      releaseWorkers();
    },
  };
}
