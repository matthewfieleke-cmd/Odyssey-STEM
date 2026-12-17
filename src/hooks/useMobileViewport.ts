import { useEffect, useState } from 'react';
import { getFireTvProfile } from '../engine/fireTvProfile';
import {
  classifyMobileViewport,
  type MobileViewportClassification,
} from '../engine/mobileLandscapeLayout';

function readCurrentMobileViewport(): MobileViewportClassification {
  if (typeof window === 'undefined') {
    return classifyMobileViewport({
      width: 1440,
      height: 810,
      coarsePointer: false,
      maxTouchPoints: 0,
      isFireTv: false,
    });
  }
  const coarsePointer = Boolean(
    window.matchMedia?.('(pointer: coarse)').matches ||
      window.matchMedia?.('(any-pointer: coarse)').matches
  );
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  return classifyMobileViewport({
    width: window.innerWidth,
    height: window.innerHeight,
    coarsePointer,
    maxTouchPoints,
    isFireTv: getFireTvProfile().isFireTv,
  });
}

/**
 * Subscribes to viewport resize, orientationchange, and pointer-capability changes
 * so components adapt live when a phone rotates between portrait and horizontal landscape.
 */
export function useMobileViewport(): MobileViewportClassification {
  const [viewport, setViewport] = useState<MobileViewportClassification>(() =>
    readCurrentMobileViewport()
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => {
      const next = readCurrentMobileViewport();
      setViewport((prev) =>
        prev.isTouchDevice === next.isTouchDevice &&
        prev.isPhoneSize === next.isPhoneSize &&
        prev.isMobilePortrait === next.isMobilePortrait &&
        prev.isMobileLandscape === next.isMobileLandscape &&
        prev.showTouchControls === next.showTouchControls &&
        prev.showLandscapeThumbstick === next.showLandscapeThumbstick
          ? prev
          : next
      );
    };

    let orientTimer: number | null = null;
    const onOrientationChange = () => {
      sync();
      if (orientTimer !== null) window.clearTimeout(orientTimer);
      orientTimer = window.setTimeout(sync, 120);
    };

    sync();
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', onOrientationChange);
    window.visualViewport?.addEventListener('resize', sync);
    window.screen?.orientation?.addEventListener?.('change', onOrientationChange);
    const mq = window.matchMedia?.('(pointer: coarse)');
    mq?.addEventListener?.('change', sync);

    return () => {
      if (orientTimer !== null) window.clearTimeout(orientTimer);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', onOrientationChange);
      window.visualViewport?.removeEventListener('resize', sync);
      window.screen?.orientation?.removeEventListener?.('change', onOrientationChange);
      mq?.removeEventListener?.('change', sync);
    };
  }, []);

  return viewport;
}
