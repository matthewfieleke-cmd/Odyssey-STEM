import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { recordWebglContextLossStepDown } from '../engine/fireTvProfile';
import {
  WEBGL_CONTEXT_STALL_TIMEOUT_MS,
  createInitialContextLossRetryState,
  reduceWebglContextLossState,
  type ContextLossRetryState,
} from '../engine/webglContextRecovery';

export function useWebglContextRecovery() {
  const [state, setState] = useState<ContextLossRetryState>(() =>
    createInitialContextLossRetryState()
  );
  const [stageRemountKey, setStageRemountKey] = useState(0);

  const handleContextLossChange = useCallback((lost: boolean) => {
    if (lost) {
      // Automatically step down Auto graphics tier on crash recovery to prevent mobile Jetsam crash loops!
      recordWebglContextLossStepDown();
    }
    setState((prev) => reduceWebglContextLossState(prev, lost ? 'lost' : 'restored'));
  }, []);

  const handleManualReload = useCallback(() => {
    setState((prev) => reduceWebglContextLossState(prev, 'manual-reload'));
    setStageRemountKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const handleQualityChange = () => {
      setState(createInitialContextLossRetryState());
      setStageRemountKey((k) => k + 1);
    };
    window.addEventListener('odyssey:graphics-quality-changed', handleQualityChange);
    return () => {
      window.removeEventListener('odyssey:graphics-quality-changed', handleQualityChange);
    };
  }, []);

  useEffect(() => {
    if (!state.contextLost || !state.shouldScheduleAutoRemount) return;
    const timerId = window.setTimeout(() => {
      setState((prev) => reduceWebglContextLossState(prev, 'auto-remount-triggered'));
      setStageRemountKey((k) => k + 1);
    }, WEBGL_CONTEXT_STALL_TIMEOUT_MS);
    return () => {
      window.clearTimeout(timerId);
    };
  }, [state.contextLost, state.shouldScheduleAutoRemount]);

  return {
    contextLossState: state,
    stageRemountKey,
    handleContextLossChange,
    handleManualReload,
  };
}

export interface WebglContextRecoveryOverlayProps {
  visible: boolean;
  exhaustedAutoRetries: boolean;
  onReload: () => void;
}

export const WebglContextRecoveryOverlay: React.FC<WebglContextRecoveryOverlayProps> = ({
  visible,
  exhaustedAutoRetries,
  onReload,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="webgl-context-recovery-overlay"
      className="absolute inset-0 z-[45] flex flex-col items-center justify-center bg-[#090D16]/94 px-6 text-center text-[#F8F3E8]"
    >
      <div className="flex max-w-sm flex-col items-center rounded-2xl border border-[#F3C979]/35 bg-[#121622]/96 px-6 py-6 shadow-[0_24px_60px_rgba(0,0,0,0.78)]">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#F3C979]/40 bg-[#1B2233] text-[#F3C979]">
          <RefreshCw
            className={exhaustedAutoRetries ? 'h-5 w-5' : 'h-5 w-5 animate-spin'}
            aria-hidden="true"
          />
        </div>
        <h2 className="font-display text-lg font-bold tracking-tight text-[#FBF6EA]">
          {exhaustedAutoRetries ? '3D graphics paused' : 'Restoring 3D scene…'}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
          {exhaustedAutoRetries
            ? 'Your device temporarily reclaimed graphics memory. Tap below to reload the 3D scene.'
            : 'Your device paused graphics memory briefly. Rebuilding the 3D scene automatically.'}
        </p>
        <button
          type="button"
          data-testid="webgl-context-reload-btn"
          onClick={onReload}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F3C979]/70 bg-[#D99B38] px-5 py-2.5 text-sm font-semibold text-[#090D16] transition-colors hover:bg-[#F3C979] focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none active:scale-95"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Reload Scene</span>
        </button>
      </div>
    </div>
  );
};
