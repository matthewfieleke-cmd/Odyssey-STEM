import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface AcquireSharedRendererOptions {
  container: HTMLElement;
  isSoftwareGl: boolean;
  canvasTestId?: string;
  toneMappingExposure: number;
  shadowMapEnabled: boolean;
  shadowMapType?: THREE.ShadowMapType;
  clearColor?: number;
  clearAlpha?: number;
  preserveDrawingBuffer?: boolean;
}

interface PooledRendererEntry {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  roomEnvRT: THREE.WebGLRenderTarget | null;
  precompiledTags: Set<string>;
  activeOwnerToken: symbol | null;
}

let hardwareEntry: PooledRendererEntry | null = null;
let softwareEntry: PooledRendererEntry | null = null;

function createRendererEntry(opts: AcquireSharedRendererOptions): PooledRendererEntry {
  const renderer = new THREE.WebGLRenderer({
    antialias: !opts.isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
    preserveDrawingBuffer: opts.preserveDrawingBuffer ?? false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  return {
    renderer,
    isSoftwareGl: opts.isSoftwareGl,
    roomEnvRT: null,
    precompiledTags: new Set<string>(),
    activeOwnerToken: null,
  };
}

function getPoolSlot(isSoftwareGl: boolean): PooledRendererEntry | null {
  return isSoftwareGl ? softwareEntry : hardwareEntry;
}

function setPoolSlot(isSoftwareGl: boolean, entry: PooledRendererEntry | null): void {
  if (isSoftwareGl) {
    softwareEntry = entry;
  } else {
    hardwareEntry = entry;
  }
}

function isContextUsable(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    return Boolean(gl && !gl.isContextLost());
  } catch {
    return false;
  }
}

export interface SharedRendererLease {
  readonly renderer: THREE.WebGLRenderer;
  readonly token: symbol;
  readonly reused: boolean;
  readonly getRoomEnvironmentTexture: (allowSoftwareGl?: boolean) => THREE.Texture | null;
  readonly invalidateForContextLoss: () => void;
  readonly hasPrecompiledTag: (tag: string) => boolean;
  readonly markPrecompiledTag: (tag: string) => void;
  readonly release: (opts?: { forceDestroy?: boolean }) => void;
}

/**
 * Acquires the single persistent WebGLRenderer shared across the Great Hall and all 8 Subject Chambers.
 * Keeping one warm WebGL context alive eliminates overlapping-context VRAM spikes on mobile Safari/Chrome,
 * preserves Odysseus v4's uploaded textures in GPU memory across room transitions, and reuses compiled
 * shader programs and the RoomEnvironment PMREM cubemap.
 */
export function acquireSharedWebglRenderer(
  opts: AcquireSharedRendererOptions
): SharedRendererLease {
  let entry = getPoolSlot(opts.isSoftwareGl);
  let reused = false;

  if (entry && isContextUsable(entry.renderer)) {
    reused = true;
  } else {
    if (entry) {
      disposeEntryCompletely(entry);
    }
    entry = createRendererEntry(opts);
    setPoolSlot(opts.isSoftwareGl, entry);
  }

  const token = Symbol('SharedWebglRendererOwner');
  entry.activeOwnerToken = token;

  const { renderer } = entry;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.toneMappingExposure;
  renderer.setPixelRatio(
    opts.isSoftwareGl ? 1 : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)
  );
  renderer.shadowMap.enabled = opts.shadowMapEnabled && !opts.isSoftwareGl;
  if (opts.shadowMapType !== undefined) {
    renderer.shadowMap.type = opts.shadowMapType;
  }
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  if (opts.clearColor !== undefined) {
    renderer.setClearColor(opts.clearColor, opts.clearAlpha ?? 1);
  }

  const w = Math.max(320, opts.container.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280));
  const h = Math.max(240, opts.container.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 800));
  renderer.setSize(w, h, false);

  const canvas = renderer.domElement;
  if (opts.canvasTestId) {
    canvas.setAttribute('data-testid', opts.canvasTestId);
  } else {
    canvas.removeAttribute('data-testid');
  }
  if (canvas.parentElement !== opts.container) {
    opts.container.appendChild(canvas);
  }

  const capturedEntry = entry;

  return {
    renderer,
    token,
    reused,
    getRoomEnvironmentTexture: (allowSoftwareGl = false) => {
      if (capturedEntry.isSoftwareGl && !allowSoftwareGl) return null;
      if (capturedEntry.roomEnvRT) {
        return capturedEntry.roomEnvRT.texture;
      }
      try {
        const pmrem = new THREE.PMREMGenerator(capturedEntry.renderer);
        const roomEnv = new RoomEnvironment();
        capturedEntry.roomEnvRT = pmrem.fromScene(roomEnv, 0.04);
        roomEnv.dispose();
        pmrem.dispose();
        return capturedEntry.roomEnvRT.texture;
      } catch {
        return null;
      }
    },
    invalidateForContextLoss: () => {
      if (capturedEntry.roomEnvRT) {
        try {
          capturedEntry.roomEnvRT.dispose();
        } catch {
          // Ignore stale render target on lost context
        }
        capturedEntry.roomEnvRT = null;
      }
      capturedEntry.precompiledTags.clear();
    },
    hasPrecompiledTag: (tag: string) => capturedEntry.precompiledTags.has(tag),
    markPrecompiledTag: (tag: string) => {
      capturedEntry.precompiledTags.add(tag);
    },
    release: (releaseOpts) => {
      const currentEntry = getPoolSlot(capturedEntry.isSoftwareGl);
      const isStillOwner = capturedEntry.activeOwnerToken === token;
      if (isStillOwner) {
        capturedEntry.activeOwnerToken = null;
      }

      if (releaseOpts?.forceDestroy) {
        if (currentEntry === capturedEntry) {
          setPoolSlot(capturedEntry.isSoftwareGl, null);
        }
        disposeEntryCompletely(capturedEntry);
        return;
      }

      // Only detach the canvas if no newer view has already taken ownership of the persistent canvas!
      if (isStillOwner && canvas.parentElement === opts.container) {
        opts.container.removeChild(canvas);
      }
    },
  };
}

function disposeEntryCompletely(entry: PooledRendererEntry): void {
  if (entry.roomEnvRT) {
    try {
      entry.roomEnvRT.dispose();
    } catch {
      // Ignore
    }
    entry.roomEnvRT = null;
  }
  entry.precompiledTags.clear();
  try {
    entry.renderer.dispose();
    entry.renderer.forceContextLoss();
  } catch {
    // Ignore
  }
  const el = entry.renderer.domElement;
  if (el.parentElement) {
    el.parentElement.removeChild(el);
  }
}
