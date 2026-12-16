import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, RotateCw } from 'lucide-react';
import type { BundledAssetLoadStatus } from '../engine/odysseusV4Release';

export interface OdysseusAvatarCoverProps {
  /** True while the transition cover must remain opaque (until Odysseus v4 is mounted and ready). */
  visible: boolean;
  status: BundledAssetLoadStatus;
  errorMessage: string | null;
  onRetry: () => void;
  onBackToHall?: () => void;
}

/**
 * World-matched warm obsidian-gold transition cover & retry surface for the permanent default
 * `Odysseus-Explorer-v4.glb` character.
 *
 * - Keeps the viewport covered (zero flash of the legacy procedural wizard, zero partial room pop)
 *   whenever the bundled v4 character is still downloading/parsing on cold entry, refresh,
 *   skipped intro, direct room URL, or cold lesson return.
 * - Delays the loading caption by 220ms so synchronous in-memory template clones across room
 *   transitions never flash loading text.
 * - Provides an accessible world-styled Retry action (plus optional Return to Great Hall) if the
 *   model request fails, returns an HTML fallback, or hits a Git LFS pointer.
 */
export const OdysseusAvatarCover: React.FC<OdysseusAvatarCoverProps> = ({
  visible,
  status,
  errorMessage,
  onRetry,
  onBackToHall,
}) => {
  const [keepMounted, setKeepMounted] = useState<boolean>(visible);
  const [showLoadingCaption, setShowLoadingCaption] = useState<boolean>(false);

  useEffect(() => {
    if (visible) {
      setKeepMounted(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setKeepMounted(false);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible || status === 'error' || status === 'ready') {
      setShowLoadingCaption(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setShowLoadingCaption(true);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [visible, status]);

  if (!visible && !keepMounted) {
    return null;
  }

  const isError = visible && status === 'error';

  return (
    <div
      data-testid={isError ? 'odysseus-avatar-retry-overlay' : 'odysseus-avatar-loading-cover'}
      data-avatar-cover-status={status}
      aria-hidden={!visible}
      style={{
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: visible ? 'none' : 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        background:
          'radial-gradient(circle at 50% 48%, rgba(36, 27, 16, 1) 0%, rgba(9, 13, 22, 1) 74%)',
      }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6 py-8 text-center select-none"
    >
      {isError ? (
        <div
          role="alert"
          className="flex w-full max-w-md flex-col items-center rounded-2xl border border-[#F3C979]/35 bg-[#120E0A]/95 px-6 py-6 text-[#FBF6EA] shadow-[0_20px_50px_rgba(0,0,0,0.82)]"
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#F3C979]/40 bg-[#241B10]">
            <AlertTriangle className="h-5 w-5 text-[#F3C979]" aria-hidden="true" />
          </div>

          <h2 className="font-display text-lg font-bold tracking-tight text-[#FBF6EA] sm:text-xl">
            Unable to Load Odysseus
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-[#D6CEC0] sm:text-sm">
            {errorMessage ||
              'The Odysseus character model could not be loaded. Check your connection and try again.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              data-testid="odysseus-avatar-retry-btn"
              onClick={onRetry}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#F3C979]/70 bg-[#1A5653] px-5 py-2 text-xs font-semibold whitespace-nowrap text-[#FBF6EA] shadow-[0_10px_24px_rgba(0,0,0,0.65)] transition-colors hover:border-[#F3C979] hover:bg-[#226B67] focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none active:scale-95 sm:text-sm"
            >
              <RotateCw className="h-4 w-4 text-[#F3C979]" aria-hidden="true" />
              <span>Retry Loading Odysseus</span>
            </button>

            {onBackToHall && (
              <button
                type="button"
                data-testid="odysseus-avatar-back-btn"
                onClick={onBackToHall}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium whitespace-nowrap text-[#E6DEC8] transition-colors hover:border-[#F3C979]/45 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
                <span>Return to Great Hall</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        visible &&
        showLoadingCaption && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center gap-2.5 text-[#F3C979]"
          >
            <div
              aria-hidden="true"
              className="h-7 w-7 animate-spin rounded-full border-2 border-[#F3C979]/25 border-t-[#F3C979]"
            />
            <p className="font-display text-sm font-medium tracking-wide text-[#FBF6EA]/90">
              Summoning Odysseus…
            </p>
          </div>
        )
      )}
    </div>
  );
};
