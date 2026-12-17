import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useMobileViewport } from '../hooks/useMobileViewport';

const DISMISS_STORAGE_KEY = 'odyssey-landscape-prompt-dismissed';

function readDismissed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeDismissed(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(DISMISS_STORAGE_KEY, '1');
  } catch {
    // Ignore storage restriction in private mode
  }
}

/** Custom lightweight SVG icon showing a phone rotating gently to horizontal orientation. */
const RotatePhoneIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Subtle rotation arc arrow */}
    <path
      d="M19.5 6.2A8.5 8.5 0 0 1 22.8 12"
      stroke="#2DD4BF"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M20.6 10.6L22.9 12.4L24.4 9.9"
      stroke="#2DD4BF"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Gently tilting phone silhouette */}
    <g className="odyssey-rotate-phone-glyph">
      <rect
        x="7"
        y="6"
        width="10"
        height="16"
        rx="2.2"
        stroke="#F3C979"
        strokeWidth="1.7"
        fill="rgba(243, 201, 121, 0.1)"
      />
      <line
        x1="10.5"
        y1="19.3"
        x2="13.5"
        y2="19.3"
        stroke="#F3C979"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

export interface MobileLandscapePromptProps {
  /**
   * - `curtain`: quiet inline hint on the Title Curtain before playback starts.
   * - `floating`: compact dismissible top banner inside portrait 3D worlds that
   *   vanishes automatically the instant the user rotates their phone horizontal.
   */
  variant: 'curtain' | 'floating';
  /** Optional guard to hide during overlays or transitions. */
  hidden?: boolean;
}

export const MobileLandscapePrompt: React.FC<MobileLandscapePromptProps> = ({
  variant,
  hidden = false,
}) => {
  const { isMobilePortrait } = useMobileViewport();
  const [dismissed, setDismissed] = useState<boolean>(() => readDismissed());

  // If the user rotates into landscape and later rotates back to portrait, respect dismissal for this session
  useEffect(() => {
    if (!isMobilePortrait) return;
    setDismissed(readDismissed());
  }, [isMobilePortrait]);

  if (hidden || !isMobilePortrait) {
    return null;
  }

  if (variant === 'curtain') {
    return (
      <div
        data-testid="mobile-landscape-curtain-hint"
        className="mt-4 inline-flex max-w-xs items-center gap-2.5 rounded-xl border border-[#F3C979]/30 bg-[#110D0A]/82 px-3.5 py-2 text-left text-xs text-[#E6DEC8] shadow-[0_8px_22px_rgba(0,0,0,0.55)]"
      >
        <RotatePhoneIcon className="h-6 w-6 shrink-0" />
        <span className="leading-snug">
          Turn your phone sideways for widescreen cinema and two-thumb controls.
        </span>
      </div>
    );
  }

  if (dismissed) {
    return null;
  }

  return (
    <div
      data-testid="mobile-landscape-floating-prompt"
      data-hall-hud="true"
      data-spatial-hud="true"
      data-chamber-hud="true"
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-[56px] z-30 flex justify-center px-3"
    >
      <div className="pointer-events-auto flex max-w-[336px] items-center gap-2 rounded-xl border border-[#F3C979]/35 bg-[#0E0B08]/92 py-1.5 pr-1.5 pl-3 text-xs text-[#FBF6EA] shadow-[0_12px_28px_rgba(0,0,0,0.72)]">
        <RotatePhoneIcon className="h-5 w-5 shrink-0" />
        <span className="min-w-0 leading-tight text-[#E8DFCE]">
          Turn phone sideways for widescreen &amp; thumbstick controls
        </span>
        <button
          type="button"
          data-testid="dismiss-landscape-prompt-btn"
          onClick={(e) => {
            e.stopPropagation();
            writeDismissed();
            setDismissed(true);
          }}
          aria-label="Dismiss rotate sideways tip"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#C8BFA8] transition-colors hover:bg-white/10 hover:text-[#FBF6EA] active:scale-95"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
