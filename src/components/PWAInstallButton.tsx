import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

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
                  src="./pwa-192x192.png?v=3"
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

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-[#C47A14]/40 bg-[#C47A14] px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Offline Mode · Cached lessons active</span>
    </div>
  );
};
