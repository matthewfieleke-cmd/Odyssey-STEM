/**
 * Development-only in-memory session store for the local GLB character test (`#/dev/hall-glb-test`).
 *
 * Guarantees:
 *   - Bytes remain strictly in memory for the current browser session ONLY (zero uploads,
 *     zero persistent URLs, zero localStorage/sessionStorage writes).
 *   - Parses the selected GLB ONCE and retains the validated Three.js template scene,
 *     `AnimationClip[]`, and inspection report above the changing stage components so
 *     Great Hall <-> Subject Chamber navigation mounts synchronously via `SkeletonUtils.clone`
 *     BEFORE the first visible draw (zero async re-parse gap, zero legacy wizard flash!).
 *   - `clearDevGlbSessionFile()` (`Restore Original`) and `exitDevGlbSession()` (`Exit`) immediately
 *     release all in-memory buffers/templates and increment `generation` so any in-flight parse
 *     cancels cleanly.
 */

import type * as THREE from 'three';
import type {
  AnimationDiagnostic,
  RawBoundsSummary,
  RightHandSocketDiagnostic,
  SkinDiagnostic,
  SkinnedMeshDiagnostic,
} from './glbPreviewUtils';
import type { HallWalkGlbContractReport } from './greatHallGlbWalkTest';

export interface ParsedLocalGlbTemplate {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  rawBounds: RawBoundsSummary;
  skins: SkinDiagnostic[];
  skinnedMeshes: SkinnedMeshDiagnostic[];
  animationDiagnostics: AnimationDiagnostic[];
  rightHandSocket: RightHandSocketDiagnostic;
  contract: HallWalkGlbContractReport;
  dispose: () => void;
}

export interface CachedLocalGlbAsset {
  fileName: string;
  fileSizeBytes: number;
  buffer: ArrayBuffer;
  parsedTemplate?: ParsedLocalGlbTemplate | null;
}

export interface DevGlbSessionState {
  sessionActive: boolean;
  cachedAsset: CachedLocalGlbAsset | null;
  userEnabled: boolean;
  /** Developer-only rollback flag set by `Restore Original` inside `#/dev/hall-glb-test` (`false` outside dev test). */
  forceLegacyOriginal: boolean;
  /** `null` means use the loaded model's default pace (`false` for Explorer v3/v4, `true` for Long-Stride). */
  measuredPaceOverride: boolean | null;
  characterScale: number;
  generation: number;
}

const listeners = new Set<() => void>();

let state: DevGlbSessionState = {
  sessionActive: false,
  cachedAsset: null,
  userEnabled: true,
  forceLegacyOriginal: false,
  measuredPaceOverride: null,
  characterScale: 1.0,
  generation: 0,
};

function disposeTemplateSafe(asset: CachedLocalGlbAsset | null): void {
  if (!asset?.parsedTemplate) return;
  try {
    asset.parsedTemplate.dispose();
  } catch {
    // Ignore teardown errors
  }
}

function notify(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function isDevGlbSessionActive(): boolean {
  return state.sessionActive;
}

/**
 * Synchronously returns true when an active validated Odysseus v4 (`gestureRevision === 4`)
 * template is selected for this session. Used on stage mount BEFORE the first draw / prewarm
 * to guarantee `hideLegacy` runs immediately with zero legacy wizard flash.
 */
export function isDevGlbV4SessionActive(): boolean {
  const contract = state.cachedAsset?.parsedTemplate?.contract;
  return Boolean(
    state.sessionActive &&
      state.userEnabled &&
      (contract?.isExplorerV4 || contract?.isExplorerV5)
  );
}

export function getDevGlbSessionState(): Readonly<DevGlbSessionState> {
  return state;
}

export function activateDevGlbSession(): void {
  if (state.sessionActive) return;
  state = {
    ...state,
    sessionActive: true,
  };
  notify();
}

export function setDevGlbSessionAsset(
  fileName: string,
  fileSizeBytes: number,
  buffer: ArrayBuffer,
  parsedTemplate?: ParsedLocalGlbTemplate | null
): number {
  const prevAsset = state.cachedAsset;
  const nextGen = state.generation + 1;
  state = {
    ...state,
    sessionActive: true,
    cachedAsset: {
      fileName,
      fileSizeBytes,
      buffer,
      parsedTemplate: parsedTemplate ?? null,
    },
    userEnabled: true,
    forceLegacyOriginal: false,
    measuredPaceOverride: null,
    generation: nextGen,
  };
  if (prevAsset && prevAsset.parsedTemplate !== parsedTemplate) {
    disposeTemplateSafe(prevAsset);
  }
  notify();
  return nextGen;
}

export function setDevGlbSessionUserEnabled(enabled: boolean): void {
  const next = Boolean(enabled);
  if (state.userEnabled === next) return;
  state = {
    ...state,
    userEnabled: next,
  };
  notify();
}

export function setDevGlbSessionMeasuredPace(enabled: boolean): void {
  const next = Boolean(enabled);
  if (state.measuredPaceOverride === next) return;
  state = {
    ...state,
    measuredPaceOverride: next,
  };
  notify();
}

export function setDevGlbSessionUniformScale(scale: number): void {
  if (!Number.isFinite(scale)) return;
  const clamped = Math.max(0.5, Math.min(2.0, scale));
  if (Math.abs(state.characterScale - clamped) < 1e-6) return;
  state = {
    ...state,
    characterScale: clamped,
  };
  notify();
}

/**
 * Clears the active in-memory GLB asset and resets test overrides (`Restore Original`),
 * while keeping the dev test session panel open so the user can pick another `.glb`.
 */
export function clearDevGlbSessionFile(): number {
  const prevAsset = state.cachedAsset;
  const nextGen = state.generation + 1;
  state = {
    ...state,
    cachedAsset: null,
    userEnabled: true,
    forceLegacyOriginal: true,
    measuredPaceOverride: null,
    characterScale: 1.0,
    generation: nextGen,
  };
  disposeTemplateSafe(prevAsset);
  notify();
  return nextGen;
}

/**
 * Ends the dev test session completely (`Exit`), releasing all in-memory bytes and
 * parsed templates and invalidating any pending async loads.
 */
export function exitDevGlbSession(): number {
  const prevAsset = state.cachedAsset;
  const nextGen = state.generation + 1;
  state = {
    sessionActive: false,
    cachedAsset: null,
    userEnabled: true,
    forceLegacyOriginal: false,
    measuredPaceOverride: null,
    characterScale: 1.0,
    generation: nextGen,
  };
  disposeTemplateSafe(prevAsset);
  notify();
  return nextGen;
}

export function subscribeDevGlbSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
