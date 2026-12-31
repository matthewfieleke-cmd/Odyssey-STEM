/**
 * Clean WebGL Stage Handoff Barrier for Great Hall <-> Subject Chamber Transitions.
 *
 * On mobile Safari / iOS WebKit, unmounting one `THREE.WebGLRenderer` and mounting the next
 * inside the exact same React commit causes BOTH WebGL2 contexts (framebuffers, depth buffers,
 * shadow maps, and skybox textures) to overlap in GPU memory until the next browser composite
 * turn — creating a momentary 2x VRAM spike that triggers Jetsam tab kills.
 *
 * Calling `notifyWebglStageDisposed()` at the end of a stage's teardown and awaiting
 * `waitForWebglStageHandoff()` before creating the incoming `WebGLRenderer` inserts a tiny
 * 2-frame (~32ms) GPU reclamation barrier on VRAM-constrained tiers (0ms no-op on Desktop Ultra).
 */

const RECENT_DISPOSAL_WINDOW_MS = 320;
const CONSTRAINED_HANDOFF_FRAMES = 2;

let lastWebglStageDisposedAtMs = 0;

function nowTimestampMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function nextAnimationFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

/**
 * Records that an outgoing WebGL stage has finished calling `renderer.dispose()`,
 * `renderer.forceContextLoss()`, and removing its `<canvas>` from the DOM.
 */
export function notifyWebglStageDisposed(nowMs = nowTimestampMs()): void {
  lastWebglStageDisposedAtMs = nowMs;
}

/** Pure helper for tests & handoff scheduling. */
export function computeRequiredHandoffFrames(opts: {
  readonly isConstrainedVram: boolean;
  readonly nowMs?: number;
  readonly lastDisposedAtMs?: number;
}): number {
  if (!opts.isConstrainedVram) return 0;
  const last = opts.lastDisposedAtMs ?? lastWebglStageDisposedAtMs;
  if (last <= 0) return 0;
  const now = opts.nowMs ?? nowTimestampMs();
  const elapsed = now - last;
  if (elapsed < 0 || elapsed > RECENT_DISPOSAL_WINDOW_MS) return 0;
  return CONSTRAINED_HANDOFF_FRAMES;
}

/**
 * Yields `CONSTRAINED_HANDOFF_FRAMES` animation frames after an outgoing WebGL context teardown
 * on VRAM-constrained devices so the GPU process reclaims old textures/framebuffers first.
 */
export async function waitForWebglStageHandoff(opts: {
  readonly isConstrainedVram: boolean;
  readonly isCancelled?: () => boolean;
}): Promise<void> {
  const frames = computeRequiredHandoffFrames({ isConstrainedVram: opts.isConstrainedVram });
  for (let i = 0; i < frames; i++) {
    if (opts.isCancelled?.()) return;
    await nextAnimationFrame();
  }
}

/** Test-only reset helper. */
export function resetWebglStageHandoffForTests(): void {
  lastWebglStageDisposedAtMs = 0;
}
