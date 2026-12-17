/**
 * Pure, DOM-free release asset constants, binary/HTTP response validation (guarding against
 * HTTP errors, SPA HTML 200 fallbacks, Git LFS text pointers, and malformed GLBs), and a
 * deterministic single-flight loader state machine for the permanent default `Odysseus-Explorer-v4.glb`.
 */

import { inspectGlbArrayBuffer, type GlbPreflightResult } from './glbPreviewUtils';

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
  | 'invalid-glb';

export interface BundledGlbFetchMeta {
  status?: number;
  ok?: boolean;
  contentType?: string | null;
  url?: string;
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

function decodeLeadingAsciiSnippet(buffer: ArrayBuffer, maxBytes = 256): string {
  if (!buffer || buffer.byteLength === 0) return '';
  const slice = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, maxBytes));
  return new TextDecoder('utf-8', { fatal: false }).decode(slice).trimStart();
}

function hasBinaryGltfMagic(buffer: ArrayBuffer): boolean {
  if (!buffer || buffer.byteLength < 4) return false;
  return new DataView(buffer).getUint32(0, true) === GLB_MAGIC_LE;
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
  const status = meta?.status;
  const httpFailed =
    meta?.ok === false || (typeof status === 'number' && (status < 200 || status >= 300));
  if (httpFailed) {
    const codeLabel = typeof status === 'number' ? `HTTP ${status}` : 'network error';
    return {
      ok: false,
      reason: 'http-error',
      message: `Could not download ${APPROVED_ODYSSEUS_V4_FILE_NAME} (${codeLabel}).`,
      details: meta?.url ? [`URL: ${meta.url}`] : [],
    };
  }

  if (!buffer || buffer.byteLength === 0) {
    return {
      ok: false,
      reason: 'empty-body',
      message: `${APPROVED_ODYSSEUS_V4_FILE_NAME} returned an empty response (0 bytes).`,
      details: [],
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
        message: `${APPROVED_ODYSSEUS_V4_FILE_NAME} is a Git LFS text pointer rather than the binary model.`,
        details: ['Bundle the actual 14,375,112-byte .glb binary instead of a Git LFS pointer.'],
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
        message: `${APPROVED_ODYSSEUS_V4_FILE_NAME} is missing (server returned an HTML page instead of a binary .glb).`,
        details: meta?.url ? [`Requested asset: ${meta.url}`] : [],
      };
    }
  }

  const preflight = inspectGlbArrayBuffer(buffer);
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
 *   3. Transitions cleanly to `'error'` on failure without poisoning future retries (`retry()` forces `forceReload: true`).
 */
export function createSingleFlightAssetController<T>(
  loader: (url: string, options: { forceReload: boolean }) => Promise<T>,
  onDisposeValue?: (val: T) => void
): SingleFlightAssetController<T> {
  const listeners = new Set<() => void>();
  let readyValue: T | null = null;
  let inFlightPromise: Promise<T> | null = null;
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
    const forceReload = Boolean(options?.forceReload);
    if (!forceReload && readyValue !== null && state.status === 'ready') {
      return Promise.resolve(readyValue);
    }
    if (!forceReload && inFlightPromise !== null) {
      return inFlightPromise;
    }

    const gen = ++activeGeneration;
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
        inFlightPromise = null;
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
      inFlightPromise = null;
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

