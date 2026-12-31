/**
 * Pure, DOM-free release asset constants, binary/HTTP response validation (guarding against
 * HTTP errors, SPA HTML 200 fallbacks, Git LFS text pointers, and malformed GLBs), and a
 * deterministic single-flight loader state machine for the permanent default `Odysseus-Explorer-v4.glb`.
 */

import { inspectGlbArrayBuffer, type GlbPreflightResult } from './glbPreviewUtils';

export const ODYSSEUS_V5_ASSET_REL_PATH = 'assets/models/Odysseus-Explorer-v5-rev4.glb';
export const APPROVED_ODYSSEUS_V5_FILE_NAME = 'Odysseus-Explorer-v5-rev4.glb';
export const APPROVED_ODYSSEUS_V5_BYTE_LENGTH = 19_326_408;
export const APPROVED_ODYSSEUS_V5_SHA256 =
  '734e68dbb55b94ab113800a365383f75f8715a6c59f1b5e384199875362273ed';

export const ODYSSEUS_MOBILE_V5_REL_PATH = 'assets/models/Odysseus-Mobile-v5-rev4.glb';
export const APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME = 'Odysseus-Mobile-v5-rev4.glb';
export const APPROVED_ODYSSEUS_MOBILE_V5_BYTE_LENGTH = 7_412_928;
export const APPROVED_ODYSSEUS_MOBILE_V5_SHA256 =
  '6e3071c5a6856849f16c0d58a01a3de52899977999d89c154c4db5972292120b';

export const ODYSSEUS_FIRE_TV_LITE_REL_PATH = 'assets/models/Odysseus-FireTV-Lite.glb';
export const APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME = 'Odysseus-FireTV-Lite.glb';
export const APPROVED_ODYSSEUS_FIRE_TV_LITE_BYTE_LENGTH = 4860380;
export const APPROVED_ODYSSEUS_FIRE_TV_LITE_SHA256 =
  'b7cbdcfff92fde34ed72975c5efb058e7c3d0329f1f3bcb025821fa3e3f8a469';

export const ODYSSEUS_V4_ASSET_REL_PATH = 'assets/models/Odysseus-Explorer-v4.glb';
export const APPROVED_ODYSSEUS_V4_FILE_NAME = 'Odysseus-Explorer-v4.glb';
export const APPROVED_ODYSSEUS_V4_BYTE_LENGTH = 14_375_112;
export const APPROVED_ODYSSEUS_V4_SHA256 =
  '37e2b8fedf60f8a62934fc1767a3ca52f871b4369201d63caf1c322fb216ed6c';

const GLB_MAGIC_LE = 0x46546c67; // 'glTF'

export type BundledGlbFetchFailureReason =
  | 'http-error'
  | 'empty-body'
  | 'html-fallback'
  | 'git-lfs-pointer'
  | 'invalid-glb'
  | 'size-mismatch'
  | 'sha256-mismatch';

export interface BundledGlbFetchMeta {
  status?: number;
  ok?: boolean;
  contentType?: string | null;
  url?: string;
  fileName?: string;
  allowDraco?: boolean;
  allowKtx2?: boolean;
}

export type BundledGlbPayloadValidation =
  | {
      ok: true;
      preflight: Extract<GlbPreflightResult, { ok: true }>;
    }
  | {
      ok: false;
      reason: BundledGlbFetchFailureReason;
      message: string;
      details: string[];
    };

export type ServedReleasePayloadValidation =
  | {
      ok: true;
      byteLength: number;
      sha256: string;
      preflight: Extract<GlbPreflightResult, { ok: true }>;
    }
  | {
      ok: false;
      reason: BundledGlbFetchFailureReason;
      message: string;
      details: string[];
      actualByteLength: number;
      actualSha256: string | null;
    };

function decodeLeadingAsciiSnippet(buffer: ArrayBuffer, maxBytes = 256): string {
  if (!buffer || buffer.byteLength === 0) return '';
  const slice = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, maxBytes));
  return new TextDecoder('utf-8', { fatal: false }).decode(slice).trimStart();
}

function hasBinaryGltfMagic(buffer: ArrayBuffer): boolean {
  if (!buffer || buffer.byteLength < 4) return false;
  return new DataView(buffer).getUint32(0, true) === GLB_MAGIC_LE;
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function computeSha256HexFallback(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const len = bytes.length;
  const bitLenHi = Math.floor((len * 8) / 0x100000000);
  const bitLenLo = (len * 8) >>> 0;
  const paddedLen = ((len + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[len] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(paddedLen - 8, bitLenHi, false);
  dv.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = dv.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const w15 = w[i - 15]!;
      const w2 = w[i - 2]!;
      const s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
      const s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i]! + w[i]!) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

/**
 * Computes the lowercase hex SHA-256 digest of an `ArrayBuffer` using native WebCrypto
 * (`crypto.subtle.digest`) whenever available, with a pure-TS fallback for non-secure origins.
 */
export async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto?.subtle?.digest) {
    try {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', buffer);
      const bytes = new Uint8Array(digest);
      let out = '';
      for (let i = 0; i < bytes.length; i++) {
        out += bytes[i]!.toString(16).padStart(2, '0');
      }
      return out;
    } catch {
      // Fall back to deterministic pure-TS SHA-256
    }
  }
  return computeSha256HexFallback(buffer);
}

/**
 * Validates a fetched `.glb` response payload before passing bytes to `GLTFLoader.parseAsync`.
 * Explicitly catches deceptive HTTP 200 responses such as SPA `index.html` fallbacks or
 * Git LFS text pointers (`version https://git-lfs.github.com/spec/v1`) so missing binaries
 * never fail silently or poison caches.
 */
export function validateBundledGlbFetchPayload(
  buffer: ArrayBuffer | null | undefined,
  meta?: BundledGlbFetchMeta
): BundledGlbPayloadValidation {
  const label = meta?.fileName || APPROVED_ODYSSEUS_V4_FILE_NAME;
  const status = meta?.status;
  const httpFailed =
    meta?.ok === false || (typeof status === 'number' && (status < 200 || status >= 300));
  if (httpFailed) {
    const codeLabel = typeof status === 'number' ? `HTTP ${status}` : 'network error';
    return {
      ok: false,
      reason: 'http-error',
      message: `Could not download ${label} (${codeLabel}).`,
      details: meta?.url ? [`URL: ${meta.url}`] : [],
    };
  }

  if (!buffer || buffer.byteLength === 0) {
    return {
      ok: false,
      reason: 'empty-body',
      message: `${label} returned an empty response (0 bytes).`,
      details: meta?.url ? [`URL: ${meta.url}`] : [],
    };
  }

  if (!hasBinaryGltfMagic(buffer)) {
    const snippet = decodeLeadingAsciiSnippet(buffer, 256);
    const lowerSnippet = snippet.toLowerCase();
    const contentType = (meta?.contentType ?? '').toLowerCase();

    if (
      lowerSnippet.startsWith('version https://git-lfs.github.com/spec/v1') ||
      (lowerSnippet.includes('git-lfs.github.com/spec/v1') && lowerSnippet.includes('oid sha256:'))
    ) {
      return {
        ok: false,
        reason: 'git-lfs-pointer',
        message: `${label} is a Git LFS text pointer rather than the binary model.`,
        details: [`Bundle the actual ${label} binary instead of a Git LFS pointer.`],
      };
    }

    if (
      contentType.includes('text/html') ||
      lowerSnippet.startsWith('<!doctype') ||
      lowerSnippet.startsWith('<html') ||
      lowerSnippet.startsWith('<head') ||
      lowerSnippet.startsWith('<body') ||
      lowerSnippet.startsWith('<!--')
    ) {
      return {
        ok: false,
        reason: 'html-fallback',
        message: `${label} is missing (server returned an HTML page instead of a binary .glb).`,
        details: meta?.url ? [`Requested asset: ${meta.url}`] : [],
      };
    }
  }

  const preflight = inspectGlbArrayBuffer(buffer, {
    allowDraco: Boolean(meta?.allowDraco),
    allowKtx2: Boolean(meta?.allowKtx2),
  });
  if (!preflight.ok) {
    return {
      ok: false,
      reason: 'invalid-glb',
      message: preflight.message,
      details: preflight.details ?? [],
    };
  }

  return {
    ok: true,
    preflight,
  };
}

/**
 * Strictly verifies the served HTTP response payload for an approved Odysseus release binary
 * (`Odysseus-Explorer-v5-rev4.glb`, `Odysseus-Mobile-v5-rev4.glb`, `Odysseus-FireTV-Lite.glb`,
 * or `Odysseus-Explorer-v4.glb`), checking HTTP status, binary glTF structure, exact byte size,
 * and exact SHA-256 checksum.
 */
export async function verifyServedOdysseusReleasePayload(
  buffer: ArrayBuffer | null | undefined,
  meta: BundledGlbFetchMeta | undefined,
  expected: {
    fileName: string;
    byteLength: number;
    sha256: string;
  }
): Promise<ServedReleasePayloadValidation> {
  const isV5Family =
    expected.fileName === APPROVED_ODYSSEUS_V5_FILE_NAME ||
    expected.fileName === APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME;
  const baseCheck = validateBundledGlbFetchPayload(buffer, {
    ...meta,
    fileName: expected.fileName,
    allowDraco: meta?.allowDraco ?? isV5Family,
    allowKtx2: meta?.allowKtx2 ?? expected.fileName === APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
  });
  if (!baseCheck.ok) {
    return {
      ...baseCheck,
      actualByteLength: buffer?.byteLength ?? 0,
      actualSha256: null,
    };
  }

  const validBuf = buffer!;
  if (validBuf.byteLength !== expected.byteLength) {
    return {
      ok: false,
      reason: 'size-mismatch',
      message: `${expected.fileName} size mismatch at ${meta?.url ?? expected.fileName}: expected ${expected.byteLength} bytes, got ${validBuf.byteLength} bytes.`,
      details: meta?.url ? [`Path: ${meta.url}`] : [],
      actualByteLength: validBuf.byteLength,
      actualSha256: null,
    };
  }

  const sha256 = await computeSha256Hex(validBuf);
  if (sha256 !== expected.sha256.toLowerCase()) {
    return {
      ok: false,
      reason: 'sha256-mismatch',
      message: `${expected.fileName} SHA-256 mismatch at ${meta?.url ?? expected.fileName}: expected ${expected.sha256}, got ${sha256}.`,
      details: meta?.url ? [`Path: ${meta.url}`] : [],
      actualByteLength: validBuf.byteLength,
      actualSha256: sha256,
    };
  }

  return {
    ok: true,
    byteLength: validBuf.byteLength,
    sha256,
    preflight: baseCheck.preflight,
  };
}

export type BundledAssetLoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface BundledAssetLoadState {
  status: BundledAssetLoadStatus;
  errorMessage: string | null;
  errorDetails: string[];
  attemptCount: number;
}

export interface SingleFlightAssetController<T> {
  getState: () => Readonly<BundledAssetLoadState>;
  getReadyValueSync: () => T | null;
  ensureLoaded: (url: string, options?: { forceReload?: boolean }) => Promise<T>;
  retry: (url: string) => Promise<T>;
  subscribe: (listener: () => void) => () => void;
  /** Test-only reset hook. */
  resetForTests: () => void;
}

/**
 * Creates a session-scoped single-flight loader that:
 *   1. Deduplicates concurrent `ensureLoaded` calls across intro preloading, Great Hall, and Subject Chambers.
 *   2. Caches the resolved template in memory so room changes mount synchronously (`getReadyValueSync()`) with zero network downloads.
 *   3. Cleanly swaps & disposes the cached template if the requested asset URL changes (e.g. toggling Graphics Quality).
 *   4. Transitions cleanly to `'error'` on failure without poisoning future retries (`retry()` forces `forceReload: true`).
 */
export function createSingleFlightAssetController<T>(
  loader: (url: string, options: { forceReload: boolean }) => Promise<T>,
  onDisposeValue?: (val: T) => void
): SingleFlightAssetController<T> {
  const listeners = new Set<() => void>();
  let readyValue: T | null = null;
  let readyUrl: string | null = null;
  let inFlightPromise: Promise<T> | null = null;
  let inFlightUrl: string | null = null;
  let activeGeneration = 0;

  let state: BundledAssetLoadState = {
    status: 'idle',
    errorMessage: null,
    errorDetails: [],
    attemptCount: 0,
  };

  const notify = () => {
    listeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore subscriber errors
      }
    });
  };

  const ensureLoaded = (url: string, options?: { forceReload?: boolean }): Promise<T> => {
    const urlChanged =
      (readyUrl !== null && readyUrl !== url) ||
      (inFlightUrl !== null && inFlightUrl !== url);
    const forceReload = Boolean(options?.forceReload) || urlChanged;
    if (!forceReload && readyValue !== null && state.status === 'ready') {
      return Promise.resolve(readyValue);
    }
    if (!forceReload && inFlightPromise !== null) {
      return inFlightPromise;
    }

    const gen = ++activeGeneration;
    inFlightUrl = url;
    state = {
      status: 'loading',
      errorMessage: null,
      errorDetails: [],
      attemptCount: state.attemptCount + 1,
    };
    notify();

    const p = loader(url, { forceReload }).then(
      (val) => {
        if (gen !== activeGeneration) {
          onDisposeValue?.(val);
          if (inFlightPromise !== null) return inFlightPromise;
          throw new Error('Load superseded by a newer request.');
        }
        const prev = readyValue;
        readyValue = val;
        readyUrl = url;
        inFlightPromise = null;
        inFlightUrl = null;
        if (prev && prev !== val) {
          onDisposeValue?.(prev);
        }
        state = {
          ...state,
          status: 'ready',
          errorMessage: null,
          errorDetails: [],
        };
        notify();
        return val;
      },
      (err: unknown) => {
        if (gen !== activeGeneration) {
          if (inFlightPromise !== null) return inFlightPromise;
          throw err;
        }
        inFlightPromise = null;
        inFlightUrl = null;
        const msg =
          err instanceof Error
            ? err.message
            : typeof err === 'string'
              ? err
              : 'Failed to load Odysseus v4 character model.';
        const details =
          err &&
          typeof err === 'object' &&
          'details' in err &&
          Array.isArray((err as { details?: unknown }).details)
            ? ((err as { details: unknown[] }).details.filter(
                (d): d is string => typeof d === 'string'
              ))
            : [];
        state = {
          ...state,
          status: 'error',
          errorMessage: msg,
          errorDetails: details,
        };
        notify();
        throw err;
      }
    );

    inFlightPromise = p;
    return p;
  };

  return {
    getState: () => state,
    getReadyValueSync: () => readyValue,
    ensureLoaded,
    retry: (url: string) => ensureLoaded(url, { forceReload: true }),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    resetForTests: () => {
      activeGeneration += 1;
      const prev = readyValue;
      readyValue = null;
      readyUrl = null;
      inFlightPromise = null;
      inFlightUrl = null;
      state = {
        status: 'idle',
        errorMessage: null,
        errorDetails: [],
        attemptCount: 0,
      };
      if (prev) {
        onDisposeValue?.(prev);
      }
      notify();
    },
  };
}

/** Per-attempt network download timeout for the 14.4 MB bundled Odysseus v4 GLB. */
export const ODYSSEUS_V4_FETCH_TIMEOUT_MS = 25_000;

/** Maximum time allowed for Three.js GLTFLoader.parseAsync before surfacing a retryable error. */
export const ODYSSEUS_V4_PARSE_TIMEOUT_MS = 20_000;

export class BundledGlbTimeoutError extends Error {
  public readonly isTimeout = true;
  constructor(message: string) {
    super(message);
    this.name = 'BundledGlbTimeoutError';
  }
}

/**
 * Races an async operation against a bounded timer and invokes `onTimeout` (e.g., `AbortController.abort()`)
 * if the timer elapses first, guaranteeing the caller never hangs indefinitely on stalled streams.
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage: string,
  onTimeout?: () => void
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timerId = setTimeout(() => {
      if (settled) return;
      settled = true;
      try {
        onTimeout?.();
      } catch {
        // Ignore abort callback errors
      }
      reject(new BundledGlbTimeoutError(timeoutMessage));
    }, Math.max(1, timeoutMs));

    promise.then(
      (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timerId);
        resolve(value);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timerId);
        reject(err);
      }
    );
  });
}

/**
 * Distinguishes transient network/stream/timeout errors (safe to auto-retry once silently)
 * from deterministic payload errors (HTTP 404, SPA HTML fallback, Git LFS pointer, corrupt GLB).
 */
export function isTransientGlbLoadError(err: unknown): boolean {
  if (err instanceof BundledGlbTimeoutError) return true;
  if (!err || typeof err !== 'object') return false;
  const maybe = err as { transient?: boolean; name?: string; message?: string };
  if (maybe.transient === true) return true;
  if (maybe.name === 'AbortError') return true;
  const msg = typeof maybe.message === 'string' ? maybe.message.toLowerCase() : '';
  return (
    msg.includes('timed out') ||
    msg.includes('network error') ||
    msg.includes('interrupted download') ||
    msg.includes('failed to fetch') ||
    msg.includes('load failed')
  );
}

/**
 * Executes an async asset load with up to 1 silent automatic retry on transient failures
 * (such as mobile 5G handoffs or stalled streams) before propagating the error cleanly to the UI.
 */
export async function runWithSingleSilentRetry<T>(
  fn: (attempt: { attemptIndex: number; isRetry: boolean }) => Promise<T>,
  shouldRetry: (err: unknown) => boolean = isTransientGlbLoadError
): Promise<T> {
  try {
    return await fn({ attemptIndex: 0, isRetry: false });
  } catch (firstErr) {
    if (!shouldRetry(firstErr)) {
      throw firstErr;
    }
    return await fn({ attemptIndex: 1, isRetry: true });
  }
}

