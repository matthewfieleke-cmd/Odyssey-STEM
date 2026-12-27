import { hasEnteredWorldInSession } from '../engine/odieReturnToHall';

export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  if (import.meta.env.DEV) {
    // Prevent stale-while-revalidate caching of live Vite dev modules in Preview
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => Promise.all(registrations.map((reg) => reg.unregister())))
      .catch(() => {});
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => {});
    }
    return;
  }

  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Never interrupt an active Odyssey gameplay session (especially mid-return to the Great Hall)
    // with a sudden forced page reload; `sw.js` already serves HTML/JS/CSS network-first on next load.
    if (!hadController || refreshing || hasEnteredWorldInSession()) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((reg) => {
        const promptWaitingWorker = (worker: ServiceWorker | null) => {
          if (worker && !hasEnteredWorldInSession()) {
            worker.postMessage({ type: 'SKIP_WAITING' });
          }
        };

        if (reg.waiting && navigator.serviceWorker.controller) {
          promptWaitingWorker(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              promptWaitingWorker(installing);
            }
          });
        });

        void reg.update().catch(() => {});

        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {
        // Silently ignore in environments where SW registration is restricted (e.g. non-HTTPS non-localhost)
      });
  });
}
