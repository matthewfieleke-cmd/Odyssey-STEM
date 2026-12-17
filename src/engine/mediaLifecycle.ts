/**
 * Background Media & Web Audio Lifecycle Manager for Fire TV / Mobile / Desktop.
 *
 * Amazon Appstore Fire TV QA strictly requires that ALL audio and video playback pause
 * immediately when the user presses the Fire TV Home button or backgrounds the app,
 * and resume cleanly when returning to the foreground.
 */

export interface SuspendableAudioContext {
  state: 'suspended' | 'running' | 'closed' | string;
  suspend: () => Promise<void>;
  resume: () => Promise<void>;
}

export interface PausableMediaElement {
  paused: boolean;
  ended: boolean;
  dataset: Record<string, string | undefined>;
  pause: () => void;
  play: () => Promise<void> | void;
}

export interface MediaLifecycleController {
  onBackground: () => void;
  onForeground: () => void;
  getSuspendedAudioCount: () => number;
  getPausedMediaCount: () => number;
}

const BG_PAUSED_ATTR = 'odysseyBgPaused';

/**
 * Pure, testable controller that suspends running AudioContexts & pauses playing HTMLMediaElements
 * when backgrounded, and resumes ONLY the ones it paused when foregrounded again.
 */
export function createMediaLifecycleController(deps: {
  getAudioContexts: () => Iterable<SuspendableAudioContext>;
  getMediaElements: () => Iterable<PausableMediaElement>;
}): MediaLifecycleController {
  const suspendedByLifecycle = new Set<SuspendableAudioContext>();
  const pausedByLifecycle = new Set<PausableMediaElement>();

  const onBackground = () => {
    for (const ctx of deps.getAudioContexts()) {
      if (ctx.state === 'running') {
        suspendedByLifecycle.add(ctx);
        try {
          void ctx.suspend().catch(() => {});
        } catch {
          // Ignore already-closed or restricted AudioContext errors
        }
      }
    }

    for (const el of deps.getMediaElements()) {
      if (!el.paused && !el.ended) {
        el.dataset[BG_PAUSED_ATTR] = 'true';
        pausedByLifecycle.add(el);
        try {
          el.pause();
        } catch {
          // Ignore detached media elements
        }
      }
    }
  };

  const onForeground = () => {
    for (const ctx of Array.from(suspendedByLifecycle)) {
      suspendedByLifecycle.delete(ctx);
      if (ctx.state === 'suspended') {
        try {
          void ctx.resume().catch(() => {});
        } catch {
          // Ignore autoplay-gated resume failures until next user gesture
        }
      }
    }

    for (const el of Array.from(pausedByLifecycle)) {
      pausedByLifecycle.delete(el);
      if (el.dataset[BG_PAUSED_ATTR] === 'true') {
        delete el.dataset[BG_PAUSED_ATTR];
        if (el.paused && !el.ended) {
          try {
            const res = el.play();
            if (res && typeof (res as Promise<void>).catch === 'function') {
              void (res as Promise<void>).catch(() => {});
            }
          } catch {
            // Ignore autoplay restriction if user navigated away before return
          }
        }
      }
    }
  };

  return {
    onBackground,
    onForeground,
    getSuspendedAudioCount: () => suspendedByLifecycle.size,
    getPausedMediaCount: () => pausedByLifecycle.size,
  };
}

const registeredAudioContexts = new Set<SuspendableAudioContext>();

/**
 * Registers an app AudioContext so it automatically suspends when the Fire TV app
 * is backgrounded (Home button / app switch) and resumes cleanly when foregrounded.
 */
export function registerManagedAudioContext(ctx: SuspendableAudioContext | null): void {
  if (!ctx) return;
  for (const existing of Array.from(registeredAudioContexts)) {
    if (existing.state === 'closed') {
      registeredAudioContexts.delete(existing);
    }
  }
  registeredAudioContexts.add(ctx);
}

/**
 * Clears the background-paused marker on a video/audio element if the app intentionally
 * finishes or dismisses that playback while hidden.
 */
export function clearBackgroundPausedMarker(el: HTMLMediaElement | null | undefined): void {
  if (!el) return;
  delete el.dataset[BG_PAUSED_ATTR];
}

/**
 * Attaches global visibilitychange / pagehide / pageshow / freeze / resume listeners
 * to pause all audio and video immediately when backgrounded (Fire TV Home button).
 */
export function attachGlobalMediaLifecycle(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const controller = createMediaLifecycleController({
    getAudioContexts: () => registeredAudioContexts,
    getMediaElements: () =>
      Array.from(document.querySelectorAll<HTMLMediaElement>('video, audio')),
  });

  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      controller.onBackground();
    } else {
      controller.onForeground();
    }
  };

  const handlePageHide = () => {
    controller.onBackground();
  };

  const handlePageShow = () => {
    if (document.visibilityState === 'visible') {
      controller.onForeground();
    }
  };

  document.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('pagehide', handlePageHide);
  window.addEventListener('pageshow', handlePageShow);
  document.addEventListener('freeze', handlePageHide);
  document.addEventListener('resume', handlePageShow);

  return () => {
    document.removeEventListener('visibilitychange', handleVisibility);
    window.removeEventListener('pagehide', handlePageHide);
    window.removeEventListener('pageshow', handlePageShow);
    document.removeEventListener('freeze', handlePageHide);
    document.removeEventListener('resume', handlePageShow);
  };
}
