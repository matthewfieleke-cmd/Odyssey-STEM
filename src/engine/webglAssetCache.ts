import * as THREE from 'three';

/**
 * Bounded LRU cache for procedural canvases and shared architectural textures so navigating
 * between the Great Hall and Subject Chambers avoids redundant main-thread 2K canvas repaints,
 * repeated image decodes, and duplicate GPU texture allocations.
 */
export interface LruCacheEntry<V> {
  key: string;
  value: V;
}

export class BoundedLruCache<V> {
  private readonly maxEntries: number;
  private readonly map = new Map<string, V>();
  private readonly onEvict?: (value: V, key: string) => void;

  constructor(maxEntries: number, onEvict?: (value: V, key: string) => void) {
    this.maxEntries = Math.max(1, maxEntries);
    this.onEvict = onEvict;
  }

  get(key: string): V | undefined {
    const val = this.map.get(key);
    if (val === undefined) return undefined;
    // Refresh recency
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  set(key: string, value: V): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    }
    this.map.set(key, value);
    while (this.map.size > this.maxEntries) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey === undefined) break;
      const oldestVal = this.map.get(oldestKey)!;
      this.map.delete(oldestKey);
      this.onEvict?.(oldestVal, oldestKey);
    }
  }

  has(key: string): boolean {
    return this.map.has(key);
  }

  get size(): number {
    return this.map.size;
  }

  clear(): void {
    if (this.onEvict) {
      for (const [k, v] of this.map.entries()) {
        this.onEvict(v, k);
      }
    }
    this.map.clear();
  }
}

interface CachedDomeRecord {
  canvas: HTMLCanvasElement;
  includesVista: boolean;
}

// Keep up to 4 most-recently visited Subject Chamber 2048x1024 dome canvases warm in memory (~32 MB CPU RAM max)
const subjectDomeCanvasCache = new BoundedLruCache<CachedDomeRecord>(4);

export function getOrPaintCachedSubjectDomeCanvas(
  subjectId: string,
  vistaImg: HTMLImageElement | null,
  paintFn: (canvas: HTMLCanvasElement) => void
): HTMLCanvasElement {
  const hasVista = Boolean(vistaImg && vistaImg.complete && vistaImg.naturalWidth > 0);
  const existing = subjectDomeCanvasCache.get(subjectId);
  if (existing) {
    if (!hasVista || existing.includesVista) {
      return existing.canvas;
    }
    // Upgrade existing fallback dome canvas in-place once the real panorama finishes decoding
    paintFn(existing.canvas);
    existing.includesVista = true;
    return existing.canvas;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  paintFn(canvas);
  subjectDomeCanvasCache.set(subjectId, { canvas, includesVista: hasVista });
  return canvas;
}

const decodedImageCache = new BoundedLruCache<HTMLImageElement>(16);

/**
 * Loads an architectural texture image once per URL and caches the decoded HTMLImageElement
 * so subsequent Great Hall / Subject Chamber mounts bind immediately on frame 0 without refetching.
 */
export function loadCachedImageElement(
  url: string,
  onReady: (img: HTMLImageElement) => void
): void {
  const cached = decodedImageCache.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    onReady(cached);
    return;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.onload = () => {
    if (img.naturalWidth > 0) {
      decodedImageCache.set(url, img);
      onReady(img);
    }
  };
  img.src = url;
}

let cachedHealedApseCanvas: HTMLCanvasElement | null = null;
let cachedHealedApseUrl: string | null = null;

export function getOrBuildCachedApseCanvas(
  url: string,
  img: HTMLImageElement,
  paintFn: (canvas: HTMLCanvasElement, sourceImg: HTMLImageElement) => void
): HTMLCanvasElement {
  if (cachedHealedApseCanvas && cachedHealedApseUrl === url) {
    return cachedHealedApseCanvas;
  }
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 768;
  paintFn(c, img);
  cachedHealedApseCanvas = c;
  cachedHealedApseUrl = url;
  return c;
}

/**
 * Creates a reusable 1x1 neutral white sRGB DataTexture so materials that receive async textures
 * compile WITH `USE_MAP` from frame 0 — swapping `material.map = loadedTex` later then requires
 * ZERO `material.needsUpdate = true` shader recompiles!
 */
export function createPlaceholderWhiteTexture(hexColor = 0xffffff): THREE.DataTexture {
  const r = (hexColor >> 16) & 0xff;
  const g = (hexColor >> 8) & 0xff;
  const b = hexColor & 0xff;
  const data = new Uint8Array([r, g, b, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
