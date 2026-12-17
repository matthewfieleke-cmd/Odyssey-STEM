import React, { useEffect, useRef, useState } from 'react';
import { Download, RefreshCw, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useTvSpatialNavigation } from '../hooks/useTvSpatialNavigation';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] px-2.5 py-1 text-xs font-semibold text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0 dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Install App
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] px-2.5 py-1 text-xs font-medium text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0 dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        {compact ? 'Install' : isIOS ? 'Install on iOS' : 'Install Offline App'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1623]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 shadow-xl dark:border-[#243A52] dark:bg-[#122234]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="./pwa-192x192.png?v=4"
                  alt="Odyssey app icon"
                  className="h-11 w-11 shrink-0 rounded-[11px] shadow-sm ring-1 ring-[#10253A]/10 dark:ring-white/10"
                />
                <div>
                  <h3
                    id="pwa-guide-title"
                    className="font-display text-lg font-bold leading-snug text-[#10253A] dark:text-[#F3EFE6]"
                  >
                    Install Odyssey
                  </h3>
                  <p className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
                    Add to Home Screen for offline learning
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close installation guide"
                className="rounded-lg p-1 text-[#42586E] hover:bg-[#EFE9DC] hover:text-[#10253A] dark:text-[#A5B8CB] dark:hover:bg-[#182C42] dark:hover:text-[#F3EFE6]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
              <p>
                Odyssey caches lessons and interactive labs locally so you can keep investigating even without internet access.
              </p>
              <div className="rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] p-3.5 dark:border-[#1D3045] dark:bg-[#0B1623]">
                <div className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                  iPhone &amp; iPad (Safari)
                </div>
                <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs">
                  <li>
                    Tap the <Share className="inline h-3.5 w-3.5 align-text-bottom" aria-hidden="true" />{' '}
                    <strong>Share</strong> icon in Safari’s toolbar.
                  </li>
                  <li>
                    Scroll down and select <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong>Add</strong> to launch Odyssey full-screen offline.
                  </li>
                </ol>
              </div>
              <div className="rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] p-3.5 dark:border-[#1D3045] dark:bg-[#0B1623]">
                <div className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                  Desktop Chrome / Edge &amp; Android
                </div>
                <p className="mt-1 text-xs">
                  Click the install icon in your browser’s address bar (or browser menu →{' '}
                  <strong>Install Odyssey</strong>).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#0F766E] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

function isOfflineTestQueryEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('offlineTest') === '1';
  } catch {
    return false;
  }
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(() =>
    isOfflineTestQueryEnabled()
  );
  const [dismissedModal, setDismissedModal] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const effectivelyOffline = !isOnline || simulatedOffline;

  // Reset modal dismissal whenever connectivity is restored
  useEffect(() => {
    if (!effectivelyOffline) {
      setDismissedModal(false);
      setRetryNotice(null);
      setRetrying(false);
    }
  }, [effectivelyOffline]);

  const showModal = effectivelyOffline && !dismissedModal;

  useTvSpatialNavigation({
    containerRef: dialogRef,
    enabled: showModal,
    onBack: () => setDismissedModal(true),
    focusResetKey: showModal ? 'offline-open' : 'offline-closed',
    preferredFocusSelector: '[data-testid="offline-retry-btn"]',
  });

  if (!effectivelyOffline) return null;

  const handleRetryConnection = async () => {
    setRetrying(true);
    setRetryNotice(null);
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setRetryNotice('Still offline — check your Wi-Fi connection and try again.');
        return;
      }
      const res = await fetch('./privacy.html', {
        method: 'HEAD',
        cache: 'no-store',
      });
      if (res.ok) {
        setSimulatedOffline(false);
        setDismissedModal(false);
        return;
      }
      setRetryNotice('Could not reach Odyssey yet — please try again in a moment.');
    } catch {
      setRetryNotice('Still offline — check your Wi-Fi connection and try again.');
    } finally {
      setRetrying(false);
    }
  };

  if (showModal) {
    return (
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="odyssey-offline-title"
        data-testid="offline-connection-dialog"
        className="fixed inset-0 z-[70] flex items-center justify-center bg-[#070B13]/88 p-6 tv-safe-frame"
      >
        <div className="w-full max-w-md rounded-2xl border border-[#F3C979]/30 bg-[#101826] p-6 text-[#F8F4EC] shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F3C979]/35 bg-[#F3C979]/12 text-[#F3C979]">
              <WifiOff className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="odyssey-offline-title"
                className="font-display text-lg font-bold leading-snug text-[#FBF6EA]"
              >
                No Internet Connection
              </h2>
              <p className="text-xs text-[#CBD5E1]">
                Check your Wi-Fi to load new worlds and videos
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
            Odyssey lost its network connection. You can retry connecting now, or continue
            exploring lessons already cached on this device.
          </p>

          {retryNotice && (
            <p
              role="status"
              data-testid="offline-retry-status"
              className="mt-3 rounded-xl border border-[#F3C979]/30 bg-[#F3C979]/10 px-3 py-2 text-xs font-medium text-[#FDE68A]"
            >
              {retryNotice}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              data-testid="offline-continue-btn"
              onClick={() => setDismissedModal(true)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/18 bg-white/8 px-4 py-2 text-xs font-semibold text-[#E2E8F0] transition-colors hover:bg-white/14 active:scale-95"
            >
              Continue Offline
            </button>
            <button
              type="button"
              data-testid="offline-retry-btn"
              disabled={retrying}
              onClick={() => {
                void handleRetryConnection();
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#F3C979]/55 bg-[#1A5653] px-4 py-2 text-xs font-semibold text-[#FBF6EA] transition-colors hover:bg-[#226B67] disabled:opacity-60 active:scale-95"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{retrying ? 'Checking…' : 'Retry Connection'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      role="status"
      data-testid="offline-corner-badge"
      onClick={() => setDismissedModal(false)}
      className="fixed bottom-4 left-safe z-50 flex items-center gap-2 rounded-lg border border-[#F3C979]/40 bg-[#101826]/92 px-3.5 py-2 text-xs font-semibold text-[#FDE68A] shadow-lg transition-colors hover:bg-[#182438] tv-safe-x tv-safe-bottom"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Offline Mode · Tap to reconnect</span>
    </button>
  );
};
